import React, { useState, useEffect } from "react";

// ================= 🎯 极简黑白马赛克：奋笔疾书剧场 =================
const WritingTheatre = ({ message }: { message: string }) => (
  // 🎯 核心修复：将 absolute 改为 fixed z-[100]，强行锁定在浏览器可视区域正中央
  <div className="fixed inset-0 bg-[#E5E1DB]/80 backdrop-blur-[2px] z-[100] flex flex-col items-center justify-center animate-in fade-in duration-300 font-sans">
    
    <style>
      {`
        @keyframes writeArm { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(2px, -1px); } 50% { transform: translate(0px, -2px); } 75% { transform: translate(-1px, -1px); } }
        @keyframes paperSlide { 0% { transform: translateX(0); opacity: 1; } 80% { transform: translateX(12px); opacity: 0; } 100% { transform: translateX(0); opacity: 0; } }
      `}
    </style>
    
    <div className="bg-white border border-[#E5E5E5] p-10 rounded-2xl shadow-lg flex flex-col items-center gap-8 w-[400px]">
      
      {/* 剧场画布：具象小人写作 */}
      <div className="w-[120px] h-[80px] relative">
        {/* 桌子 */}
        <div className="absolute bottom-0 left-0 w-full h-1 bg-[#2D2727]"></div>
        {/* 凳子 */}
        <div className="absolute bottom-1 left-4 w-6 h-1 bg-[#2D2727]"></div>
        <div className="absolute bottom-1 left-6 w-1 h-6 bg-[#2D2727]"></div>
        
        {/* 小人主体 (黑白极简) */}
        <div className="absolute bottom-7 left-4 w-6 h-10 flex flex-col items-center gap-0.5">
          <div className="w-5 h-5 bg-[#2D2727] rounded-sm"></div> {/* 头 */}
          <div className="w-4 h-5 bg-[#2D2727]"></div> {/* 身体 */}
        </div>
        
        {/* 纸张 (有动画) */}
        <div className="absolute bottom-7 left-14 w-10 h-12 bg-white border border-[#2D2727] p-1 flex flex-col gap-1 overflow-hidden">
          <div className="w-full h-0.5 bg-[#E5E5E5]" style={{ animation: 'paperSlide 2s infinite linear' }}></div>
          <div className="w-full h-0.5 bg-[#E5E5E5]" style={{ animation: 'paperSlide 2s infinite linear 0.2s' }}></div>
          <div className="w-full h-0.5 bg-[#E5E5E5]" style={{ animation: 'paperSlide 2s infinite linear 0.4s' }}></div>
        </div>

        {/* 写作手臂与笔 (有动画) */}
        <div className="absolute bottom-7 left-8 w-8 h-4 flex gap-0.5 items-end" style={{ animation: 'writeArm 0.4s infinite linear' }}>
          <div className="w-5 h-2 bg-[#2D2727] rounded-full"></div> {/* 手臂 */}
          <div className="w-1 h-5 bg-[#2D2727] rotate-12 origin-bottom"></div> {/* 笔 */}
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

export function Step2Concept() {
  const [trends, setTrends] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const API_BASE = "https://print-pink.zeabur.app";

  const fetchTrends = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/selected-trends`);
      const data = await res.json();
      setTrends(data || []);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchTrends(); }, []);

  // 轮询 AI 生成状态
  useEffect(() => {
    if (!isGenerating) return;
    const timer = setInterval(async () => {
      const res = await fetch(`${API_BASE}/api/crawl-status/ai_gen`);
      const { status } = await res.json();
      if (status === "completed" || status === "error") {
        setIsGenerating(false); // 关闭剧场
        fetch(`${API_BASE}/api/reset-status/ai_gen`, { method: "POST" });
        if (status === "error") {
           setErrorMessage("生成过程遇到异常，部分数据可能未成功。");
        } else {
           window.location.hash = "/studio"; // 引导去第三步
        }
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [isGenerating]);

  const toggleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? trends.map(t => t.trend_keyword) : []);
  };

  const toggleOne = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  // 启动 AI 生成
  const handleBatchGenerate = async () => {
    if (selectedIds.length === 0) return;
    setIsGenerating(true); // 🎯 开启剧场
    const selectedData = trends.filter(t => selectedIds.includes(t.trend_keyword));
    await fetch(`${API_BASE}/api/generate-prompts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ selected_keywords: selectedData })
    });
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-10 font-sans relative min-h-[600px]">
      
      {/* 🎯 错误提示 Toast */}
      {errorMessage && (
        <div className="fixed top-6 right-6 bg-[#FAF8F5] border border-red-200 text-red-600 px-5 py-3 rounded-xl shadow-lg z-[200] flex items-center gap-3 animate-in slide-in-from-top-4">
          <span className="text-lg">⚠️</span>
          <p className="text-sm font-medium">{errorMessage}</p>
          <button onClick={() => setErrorMessage(null)} className="ml-4 text-red-400 hover:text-red-600 text-lg">&times;</button>
        </div>
      )}

      {/* 🎯 写作剧场，已修复定位，现在稳居屏幕中央 */}
      {isGenerating && <WritingTheatre message="正在奋笔疾书，请休息一下，很快就好" />}

      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Step II — 情报复核与资产重构</p>
        <h1 className="text-4xl font-light mb-4 text-foreground tracking-tight">Intelligence Refinement</h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          复核从公海捕获的情报。系统将调用顶级 Gemini 引擎进行语义扩写，为下一步生产提供精准的设计脚本。
        </p>
      </div>

      <div className="bg-[#FAF8F5] rounded-2xl border border-[#E5E5E5] p-8 shadow-sm">
        <div className="flex justify-between items-center mb-6 border-b border-[#E5E5E5] pb-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#2D2727]">待处理情报池 ({trends.length})</h2>
          <button 
            onClick={handleBatchGenerate}
            disabled={selectedIds.length === 0 || isGenerating}
            className="bg-[#2D2727] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#8B9A46] disabled:opacity-30 disabled:hover:bg-[#2D2727] transition-all shadow-md"
          >
            ★ 批量重构 AI 咒语 ({selectedIds.length})
          </button>
        </div>

        <div className="border border-[#E5E5E5] rounded-xl overflow-hidden bg-white">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF8F5] text-[#8B9A46] border-b border-[#E5E5E5]">
              <tr>
                <th className="px-6 py-4 w-12 text-center">
                  <input type="checkbox" className="rounded border-gray-300 accent-[#8B9A46]" checked={trends.length > 0 && selectedIds.length === trends.length} onChange={(e) => toggleSelectAll(e.target.checked)}/>
                </th>
                <th className="px-6 py-4 font-medium text-[10px] uppercase">情报来源</th>
                <th className="px-6 py-4 font-medium text-[10px] uppercase">趋势词条</th>
                <th className="px-6 py-4 font-medium text-[10px] uppercase">入库时间</th>
                <th className="px-6 py-4 font-medium text-right text-[10px] uppercase">原始参考</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5] text-[#2D2727]">
              {trends.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-20 text-muted-foreground text-xs">复核库空空如也</td></tr>
              ) : (
                trends.map((item, i) => (
                  <tr key={i} className="hover:bg-[#FAF8F5] transition-colors group">
                    <td className="px-6 py-4 text-center">
                      <input type="checkbox" checked={selectedIds.includes(item.trend_keyword)} onChange={() => toggleOne(item.trend_keyword)} className="rounded border-gray-300 accent-[#8B9A46]"/>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 bg-[#F5F5F7] border border-[#E5E5E5] rounded text-[10px] text-[#5B7C8A] font-medium">{item.source}</span>
                    </td>
                    <td className="px-6 py-4 font-medium">{item.trend_keyword}</td>
                    <td className="px-6 py-4 text-muted-foreground font-mono text-[10px]">{item.post_date}</td>
                    <td className="px-6 py-4 text-right">
                      {item.post_url && item.post_url !== "None" ? <a href={item.post_url} target="_blank" rel="noreferrer" className="text-[#5B7C8A] underline">VIEW</a> : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}