import React, { useState, useEffect } from "react";

// ================= 🎯 极简黑白马赛克：努力作画剧场 =================
const PaintingTheatre = ({ message }: { message: string }) => (
  <div className="fixed inset-0 bg-[#E5E1DB]/80 backdrop-blur-[2px] z-[100] flex flex-col items-center justify-center animate-in fade-in duration-300 font-sans">
    
    <style>
      {`
        @keyframes paintBrush { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes canvasSpatter { 0% { opacity: 0; transform: scale(0.5); } 50% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.2); } }
      `}
    </style>
    
    <div className="bg-white border border-[#E5E5E5] p-10 rounded-2xl shadow-lg flex flex-col items-center gap-8 w-[400px]">
      
      {/* 剧场画布：具象小人作画 */}
      <div className="w-[100px] h-[100px] relative">
        {/* 画架 */}
        <div className="absolute bottom-0 left-0 w-1 h-20 bg-[#2D2727] rotate-[-15deg] origin-bottom"></div>
        <div className="absolute bottom-0 right-0 w-1 h-20 bg-[#2D2727] rotate-[15deg] origin-bottom"></div>
        <div className="absolute bottom-6 left-[-10px] w-[120px] h-1.5 bg-[#2D2727]"></div>
        
        {/* 画布 */}
        <div className="absolute bottom-8 left-1 w-20 h-24 bg-white border-2 border-[#2D2727] p-2 overflow-hidden">
          <div className="w-3 h-3 bg-[#E5E5E5] rounded-full absolute top-4 left-4" style={{ animation: 'canvasSpatter 1s infinite' }}></div>
          <div className="w-2 h-2 bg-[#E5E5E5] rounded-full absolute top-10 right-6" style={{ animation: 'canvasSpatter 1s infinite 0.3s' }}></div>
          <div className="w-4 h-4 bg-[#E5E5E5] rounded-full absolute bottom-6 left-8" style={{ animation: 'canvasSpatter 1s infinite 0.6s' }}></div>
        </div>

        {/* 小人主体 (黑白极简) */}
        <div className="absolute bottom-0 left-[90px] w-6 h-12 flex flex-col items-center gap-0.5">
          <div className="w-5 h-5 bg-[#2D2727] rounded-sm"></div>
          <div className="w-4 h-7 bg-[#2D2727]"></div>
        </div>
        
        {/* 手臂与画笔 (有动画) */}
        <div className="absolute bottom-8 left-[65px] w-10 h-3 flex gap-0.5 items-start" style={{ animation: 'paintBrush 0.5s infinite ease-in-out' }}>
          <div className="w-7 h-2 bg-[#2D2727] rounded-full"></div> {/* 手臂 */}
          <div className="w-1.5 h-6 bg-[#2D2727]"></div> {/* 笔杆 */}
          <div className="w-1.5 h-2 bg-[#FAF8F5] border border-[#2D2727] mt-5"></div> {/* 笔尖 */}
        </div>
      </div>

      {/* 极简人文话术 */}
      <div className="text-center flex flex-col gap-2 border-t border-[#F5F5F7] pt-6 w-full">
         <h3 className="text-lg font-medium text-[#2D2727] tracking-tight">{message}</h3>
         <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Intelligence Refinement Studio</span>
      </div>
    </div>
  </div>
);

interface PromptTask {
  id: number;
  trend_source: string;
  cn_description: string;
  positive_prompt: string;
  negative_prompt?: string;
}

export function Step3Studio() {
  const [tasks, setTasks] = useState<PromptTask[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isTranslating, setIsTranslating] = useState<number | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [productionStartedSuccess, setProductionStartedSuccess] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<Record<number, string>>({});
  const [isPollingProduction, setIsPollingProduction] = useState(false);
  const [isSaving, setIsSaving] = useState<Record<number, boolean>>({});

  const API_BASE = "https://print-pink.zeabur.app";
  
  const DEFAULT_NEG_PROMPT = "text, typography, letters, words, font, writing, watermark, signature, blank label, empty sign";

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks`);
      const data = await res.json();
      setTasks(data || []);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchTasks(); }, []);

  // 监听生产状态
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPollingProduction) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`${API_BASE}/api/crawl-status/production`);
          const data = await res.json();
          if (data.status === "completed" || data.status === "error") {
            setIsPollingProduction(false);
            
            // 重置后端状态
            await fetch(`${API_BASE}/api/reset-status/production`, { method: "POST" });

            if (data.status === "completed") {
              setProductionStartedSuccess("✅ 云端作画已完成！即将前往作品展...");
              setTimeout(() => {
                setProductionStartedSuccess(null);
                window.location.hash = "/museum"; // 自动跳去 Step 4
              }, 1500);
            } else {
              setProductionStartedSuccess("❌ 云端作画出现异常，请检查终端日志。");
              setTimeout(() => {
                setProductionStartedSuccess(null);
              }, 3000);
            }
          }
        } catch (e) {
          console.error("查询生产状态失败:", e);
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isPollingProduction]);

  const toggleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? tasks.map(t => t.id) : []);
  };

  const toggleOne = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleInputChange = (id: number, field: keyof PromptTask, value: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));
    setSaveStatus(prev => ({ ...prev, [id]: "" }));
  };

  const handleSave = async (task: PromptTask) => {
    setIsSaving(prev => ({ ...prev, [task.id]: true }));
    try {
      const res = await fetch(`${API_BASE}/api/save-task`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: task.id,
          cn_description: task.cn_description,
          positive_prompt: task.positive_prompt
        })
      });
      if (res.ok) {
        setSaveStatus(prev => ({ ...prev, [task.id]: "✅ 已保存" }));
        setTimeout(() => setSaveStatus(prev => ({ ...prev, [task.id]: "" })), 2000);
      } else {
        setSaveStatus(prev => ({ ...prev, [task.id]: "❌ 保存失败" }));
      }
    } catch (e) {
      setSaveStatus(prev => ({ ...prev, [task.id]: "❌ 网络异常" }));
    } finally {
      setIsSaving(prev => ({ ...prev, [task.id]: false }));
    }
  };

  const handleTranslate = async (task: PromptTask) => {
    if (!task.cn_description) return;
    setIsTranslating(task.id);
    try {
      const res = await fetch(`${API_BASE}/api/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: task.cn_description })
      });
      const data = await res.json();
      
      if (data.translated_text) {
        const updatedTask = { ...task, positive_prompt: data.translated_text };
        setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t));
        await handleSave(updatedTask);
      }
    } catch (e) { alert("AI 翻译精修失败"); } finally { setIsTranslating(null); }
  };

  const handleStartProduction = async () => {
    if (selectedIds.length === 0) return;
    setIsStarting(true);
    setProductionStartedSuccess(null);
    
    const payloadTasks = tasks
      .filter(t => selectedIds.includes(t.id))
      .map(t => {
        const cleanName = t.trend_source.replace(/[^\w\s\-\u4e00-\u9fa5]/g, '').replace(/\s+/g, '_').substring(0, 50);
        
        return {
          id: t.id,
          trend_source: t.trend_source,
          positive_prompt: t.positive_prompt,
          negative_prompt: t.negative_prompt || DEFAULT_NEG_PROMPT,
          semantic_filename: cleanName
        };
      });
    
    try {
      const res = await fetch(`${API_BASE}/api/start-production`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selected_tasks: payloadTasks })
      });
      
      if (res.ok) {
         setProductionStartedSuccess("云端努力作画中，请起身看看远方，喝一杯水");
         setIsPollingProduction(true); // 开始轮询状态
      }
    } catch (e) {
      alert("生产队列下发失败");
      setProductionStartedSuccess(null);
    } finally { setIsStarting(false); }
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-10 font-sans relative">
      
      {/* 🎯 作画剧场覆盖层 (黑白极简小人) */}
      {(isStarting || productionStartedSuccess) && <PaintingTheatre message={productionStartedSuccess || "正在挂载云端工厂入口..."} />}

      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Step III — 生产参数调试</p>
        <h1 className="text-4xl font-light mb-4 text-foreground tracking-tight">Prompt Focus & Control</h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          AI 初稿已就绪。您可在此进行人工干预与翻译重塑。确认无误后，勾选清单并一键下发至云端计算集群进行图像渲染。
        </p>
      </div>

      <div className="bg-[#FAF8F5] rounded-2xl border border-[#E5E5E5] shadow-sm flex flex-col min-h-[500px] relative">
        <div className="flex justify-between items-center p-6 border-b border-[#E5E5E5] bg-white rounded-t-2xl sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-[#2D2727]">
              <input type="checkbox" className="rounded border-gray-300 w-4 h-4 accent-[#8B9A46]" checked={tasks.length > 0 && selectedIds.length === tasks.length} onChange={(e) => toggleSelectAll(e.target.checked)}/>
              全选资产
            </label>
            <span className="text-[10px] text-muted-foreground bg-[#F5F5F7] px-2 py-1 rounded">已选: {selectedIds.length} / {tasks.length}</span>
          </div>
          <button 
            onClick={handleStartProduction}
            disabled={selectedIds.length === 0 || isStarting || !!productionStartedSuccess}
            className="bg-[#8B9A46] text-white px-8 py-2.5 rounded-lg text-sm font-medium hover:bg-[#7A883D] disabled:opacity-30 disabled:bg-[#2D2727] transition-all shadow-md flex items-center gap-2"
          >
            ▶ 启动云端生产工厂
          </button>
        </div>

        <div className="flex flex-col p-6 gap-6">
          {tasks.length === 0 ? (
             <div className="text-center py-20 text-muted-foreground">
               <p className="mb-2">暂无待处理提示词任务</p>
               <p className="text-[10px]">请先在 Step II 执行【批量生成 AI 咒语】</p>
             </div>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className={`bg-white border ${selectedIds.includes(task.id) ? 'border-[#8B9A46] shadow-sm' : 'border-[#E5E5E5] hover:border-[#5B7C8A]'} rounded-xl p-5 transition-all flex gap-4`}>
                <div className="flex flex-col items-center gap-3 w-12 pt-2 border-r border-[#E5E5E5] pr-4">
                  <input type="checkbox" checked={selectedIds.includes(task.id)} onChange={() => toggleOne(task.id)} className="rounded border-gray-300 w-5 h-5 accent-[#8B9A46]"/>
                </div>
                <div className="flex-1 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase text-[#8B9A46] font-semibold tracking-wider">趋势母体</span>
                      <span className="text-sm font-medium text-[#2D2727] bg-[#FAF8F5] px-2 py-0.5 rounded">{task.trend_source}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-mono">Task ID: {task.id}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">中文设计脚本</label>
                      <textarea value={task.cn_description} onChange={(e) => handleInputChange(task.id, 'cn_description', e.target.value)} className="w-full h-24 p-3 bg-[#FAF8F5] border border-[#E5E5E5] rounded-lg text-sm text-[#2D2727] focus:outline-none focus:border-[#8B9A46] resize-none leading-relaxed"/>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">机器绘图指令</label>
                      <textarea value={task.positive_prompt} onChange={(e) => handleInputChange(task.id, 'positive_prompt', e.target.value)} className="w-full h-24 p-3 bg-[#F9FAFB] border border-[#E5E5E5] rounded-lg text-xs font-mono text-[#5B7C8A] focus:outline-none focus:border-[#8B9A46] resize-none leading-relaxed"/>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-[#F5F5F7]">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleTranslate(task)} disabled={isTranslating === task.id} className="text-[10px] text-white bg-[#5B7C8A] hover:bg-[#4A6773] disabled:opacity-50 px-3 py-1.5 rounded flex items-center gap-1">
                        {isTranslating === task.id ? '⚡ 正在重塑...' : '✦ AI 审美重塑'}
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      {saveStatus[task.id] && <span className="text-[10px] text-[#8B9A46] font-medium">{saveStatus[task.id]}</span>}
                      <button onClick={() => handleSave(task)} disabled={isSaving[task.id]} className="text-[10px] border border-[#E5E5E5] text-[#2D2727] hover:bg-[#FAF8F5] disabled:opacity-50 px-4 py-1.5 rounded transition-colors flex items-center gap-1">
                        {isSaving[task.id] ? <span className="animate-spin inline-block w-3 h-3 border-[1.5px] border-[#2D2727] border-t-transparent rounded-full"></span> : null}
                        {isSaving[task.id] ? '保存中...' : '保存更改'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}