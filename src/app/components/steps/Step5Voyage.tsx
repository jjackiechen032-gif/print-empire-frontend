import React, { useState, useEffect } from "react";

interface TaskAsset {
  id: number;
  trend_source: string;
  cn_description?: string;
  positive_prompt?: string;
  filename?: string; // 加入可选字段
}

export function Step5Voyage() {
  const [assets, setAssets] = useState<TaskAsset[]>([]);
  const [selectedAssets, setSelectedAssets] = useState<number[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["pinterest"]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [progress, setProgress] = useState(0);

  const API_BASE = "https://print-pink.zeabur.app";

  // 1. 获取任务数据 (直接从本地已生成的图片池中获取，而不再是从 task 队列获取)
  useEffect(() => {
    fetch(`${API_BASE}/api/assets`)
      .then(res => res.json())
      .then(data => {
        // data 是 ['Top_38_pink_nails.png', 'Top_5_green_nails.png', ...]
        const validAssets = Array.isArray(data) ? data : [];
        // 过滤掉带 _nobg 后缀的图，只展示主图
        const mainAssets = validAssets.filter(f => !f.includes('_nobg'));
        
        // 转换为与之前兼容的 TaskAsset 格式
        const formattedAssets = mainAssets.map((filename, index) => {
          // 'Top_38_pink_nails.png' -> 'Top 38 pink nails'
          const rawName = filename.replace(/\.[^/.]+$/, ""); // 去掉扩展名
          const displayName = rawName.replace(/_/g, " "); // 替换下划线为空格
          return {
            id: index + 1,
            trend_source: displayName,
            filename: filename // 存储真实的文件名
          };
        });
        setAssets(formattedAssets);
      })
      .catch(err => console.error("获取任务失败:", err));
  }, []);

  // 因为现在直接使用了真实文件名，我们可以抛弃复杂的正则和兜底匹配
  const getCleanFileName = (source: string, filename?: string) => {
    if (filename) return filename; // 如果有直接提供 filename，直接用
    if (!source) return "unknown.png";
    return source.replace(/^Top \d+:\s*/i, '').replace(/[^\w\s\-\u4e00-\u9fa5]/g, '').trim().replace(/\s+/g, '_').toLowerCase().substring(0, 50) + ".png";
  };

  const toggleAsset = (id: number) => {
    setSelectedAssets(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]);
  };

  const selectAll = () => setSelectedAssets(assets.map(a => a.id));

  // 2. 调用后端启动发布协议
  const handleStartVoyage = async () => {
    if (selectedAssets.length === 0 || selectedPlatforms.length === 0) return;
    
    setIsPublishing(true);
    setProgress(5);

    const tasksToPublish = assets.filter(a => selectedAssets.includes(a.id));
    
    try {
      // 触发真实后端接口
      const response = await fetch(`${API_BASE}/api/start-voyage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          // 还原为原版脚本期待的数组内容
          selected_tasks: tasksToPublish.map(t => ({ trend_source: t.trend_source })),
          platforms: selectedPlatforms
        })
      });

      if (response.ok) {
        // 🎯 核心修复 2：模拟真实的非阻塞进度，等待后端返回
        const interval = setInterval(async () => {
          setProgress(prev => {
            if (prev >= 90) {
              clearInterval(interval);
              setIsPublishing(false);
              setProgress(100);
              alert("🚀 任务已全自动移交 AdsPower 矩阵！\n请观察终端日志，稍后发布成功的数据将被自动归档。");
              setSelectedAssets([]);
              setSelectedPlatforms([]);
              return 100;
            }
            return prev + 15;
          });
        }, 800);
      } else {
        throw new Error("接口返回错误状态");
      }
    } catch (error) {
      alert("❌ 无法连接到发布引擎，请检查 api.py 是否包含 /api/start-voyage 接口。");
      setIsPublishing(false);
      setProgress(0);
    }
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-10 font-sans text-[#2D2727]">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Step V — 航海家计划</p>
        <h1 className="text-4xl font-light mb-4 tracking-tight">Grand Distribution Voyage</h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          作品展复核完成。现在启动母舰自动发布协议，将选定的语义资产推送到全球主流电商与审美社区频道。
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* 资产挑选网格 */}
        <div className="xl:col-span-2 bg-[#FAF8F5] rounded-2xl border border-[#E5E5E5] p-6 shadow-sm">
          <div className="flex justify-between items-center border-b border-[#E5E5E5] pb-4 mb-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider">待发布资产库 ({assets.length})</h2>
            <div className="flex gap-3 text-xs">
              <button onClick={selectAll} className="text-[#5B7C8A] underline decoration-1 underline-offset-2">全选</button>
              <button onClick={() => setSelectedAssets([])} className="text-muted-foreground underline decoration-1 underline-offset-2">取消</button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            {assets.length === 0 ? (
               <div className="col-span-full text-center py-20 text-muted-foreground text-sm">
                 暂无待发布资产。
               </div>
            ) : (
              assets.map(asset => {
                const cleanName = getCleanFileName(asset.trend_source, asset.filename);
                const isSelected = selectedAssets.includes(asset.id);
                
                return (
                  <div 
                    key={asset.id} 
                    onClick={() => toggleAsset(asset.id)}
                    className={`relative group rounded-lg border-2 aspect-square overflow-hidden cursor-pointer transition-all ${isSelected ? 'border-[#8B9A46] shadow-md' : 'border-[#E5E5E5] hover:border-[#8B9A46]'}`}
                  >
                    {/* 🎯 核心修复：直接使用后端返回的确切图片文件名 */}
                    <img 
                      src={`${API_BASE}/api/assets/${encodeURIComponent(cleanName)}`} 
                      alt={asset.trend_source}
                      className="w-full h-full object-cover bg-[#F5F5F7]"
                      onError={(e) => { 
                        const target = e.target as HTMLImageElement;
                        // 这里不再做疯狂的兜底猜测，直接显示占位图或默认文字，保证绝对稳定
                        if (!target.src.includes('placeholder.com')) {
                          target.src = `https://via.placeholder.com/300?text=${encodeURIComponent(asset.trend_source)}`;
                        }
                      }}
                    />
                    
                    <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                      <div className="w-8 h-8 bg-[#8B9A46] rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg">✓</div>
                    </div>
                    
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pt-8 pointer-events-none">
                      <p className="text-white text-xs font-medium truncate drop-shadow-md" title={asset.trend_source}>
                        {asset.trend_source}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 渠道与控制 */}
        <div className="xl:col-span-1 flex flex-col gap-6">
          <div className="bg-[#FAF8F5] rounded-2xl border border-[#E5E5E5] p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wider border-b border-[#E5E5E5] pb-4 mb-5">目标分发渠道</h2>
            <div className="flex flex-col gap-3">
              {['Pinterest', 'Instagram', 'Etsy', 'Shopify'].map(p => (
                <label key={p} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPlatforms.includes(p.toLowerCase()) ? 'bg-white border-[#8B9A46] shadow-sm' : 'bg-[#F5F5F7]/50 border-[#E5E5E5]'}`}>
                  <input 
                    type="checkbox" 
                    checked={selectedPlatforms.includes(p.toLowerCase())}
                    onChange={() => setSelectedPlatforms(prev => prev.includes(p.toLowerCase()) ? prev.filter(i => i !== p.toLowerCase()) : [...prev, p.toLowerCase()])}
                    className="w-4 h-4 accent-[#8B9A46]"
                  />
                  <span className="text-sm font-medium">{p}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border-2 border-[#8B9A46] p-6 shadow-lg flex flex-col gap-5">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-muted-foreground uppercase tracking-wider">发布进度</span>
              <span className="text-2xl font-mono font-light text-[#2D2727]">{progress}%</span>
            </div>
            <div className="w-full h-2.5 bg-[#F5F5F7] rounded-full overflow-hidden border border-[#E5E5E5]">
              <div className="h-full bg-[#8B9A46] transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>

            <button 
              onClick={handleStartVoyage}
              disabled={isPublishing || selectedAssets.length === 0 || selectedPlatforms.length === 0}
              className={`w-full text-white px-6 py-3.5 rounded-lg text-sm font-medium transition-all ${isPublishing || selectedAssets.length === 0 || selectedPlatforms.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#2D2727] hover:bg-[#8B9A46] shadow-md'}`}
            >
              {isPublishing ? '母舰正在分发...' : '启动公海发布协议'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}