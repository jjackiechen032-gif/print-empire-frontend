import React, { useState, useEffect } from "react";

type Platform = 'pinterest' | 'google' | 'instagram';

interface SelectedItem {
  platform: Platform;
  trend_keyword: string;
  data: any;
}

// 旋转加载动画组件
const LoadingOverlay = () => (
  <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center rounded-lg animate-in fade-in duration-300">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B9A46] mb-3"></div>
    <p className="text-xs text-[#5B7C8A] font-medium tracking-wide">正在深度探测中...</p>
  </div>
);

export function Step1Atelier() {
  const [pinTab, setPinTab] = useState("growing");
  const [googleMode, setGoogleMode] = useState("审美原点语义扩充");
  const [googleTarget, setGoogleTarget] = useState("");
  const [igTarget, setIgTarget] = useState("kyliejenner");
  
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  
  // 动态数据源状态
  const [pinData, setPinData] = useState<any[]>([]);
  const [googleData, setGoogleData] = useState<any[]>([]);
  const [igData, setIgData] = useState<any[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  // 爬虫运行状态追踪
  const [platformStatus, setPlatformStatus] = useState<Record<Platform, string>>({
    pinterest: 'idle',
    google: 'idle',
    instagram: 'idle'
  });

  const API_BASE = "https://print-pink.zeabur.app";

  // 1. 读取本地真实抓取数据
  const loadRawData = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks/raw`);
      const data = await res.json();
      setPinData(data.pinterest || []);
      setGoogleData(data.google || []);
      setIgData(data.instagram || []);
      
      const now = new Date();
      setLastUpdated(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`);
    } catch (e) {
      console.error("数据加载失败", e);
    }
  };

  // 初始加载
  useEffect(() => { loadRawData(); }, []);

  // 全局定时器：每 3 秒轮询任务状态
  useEffect(() => {
    const timer = setInterval(async () => {
      const platforms: Platform[] = ['pinterest', 'google', 'instagram'];
      
      for (const p of platforms) {
        try {
          const res = await fetch(`${API_BASE}/api/crawl-status/${p}`);
          const data = await res.json();
          const newStatus = data.status;

          setPlatformStatus(prev => {
            const prevStatus = prev[p];
            if (prevStatus === 'running' && newStatus === 'completed') {
              loadRawData();
              fetch(`${API_BASE}/api/reset-status/${p}`, { method: 'POST' }).catch(console.error);
              return { ...prev, [p]: 'idle' };
            }
            if (prevStatus !== newStatus && !(prevStatus === 'running' && newStatus === 'completed')) {
               return { ...prev, [p]: newStatus };
            }
            return prev;
          });
        } catch (e) {
          // 忽略轮询错误
        }
      }
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  // 动态提取 Pinterest 词条，已剥离排名，直接取干净的 trend_keyword
  const pinterestKeywords = Array.from(new Set(pinData.map(item => {
    let kw = item.trend_keyword || "";
    // 防御性清洗：防止还有旧的脏数据残留
    return kw.replace(/^Top \d+:\s*/, '').replace(/\s*\(📈.*?\)$/, ''); 
  }).filter(Boolean)));

  // 2. 触发爬虫逻辑
  const handleCrawl = async (platform: Platform, mode: string) => {
    let crawlMode = mode;
    // 当选择前两种模式时，如果不提供具体的下钻目标，后端需要能知道这是特殊模式
    if (platform === 'google') {
       if (googleMode === '官方每日热搜') {
         crawlMode = '官方每日热搜';
       } else if (googleMode === '自定义种子词') {
         crawlMode = googleTarget;
       } else {
         if (!googleTarget) {
           crawlMode = googleMode; // 如果没有选目标，直接传模式名称让后端使用默认热搜词
         } else {
           crawlMode = googleTarget; // 如果选了目标，使用该词作为种子
         }
       }
    }
    
    if (!crawlMode) { alert("请输入目标参数"); return; }
    setPlatformStatus(prev => ({ ...prev, [platform]: 'running' }));
    try {
      await fetch(`${API_BASE}/api/crawl?platform=${platform}&mode=${encodeURIComponent(crawlMode)}`, { method: 'POST' });
    } catch (error) {
      alert(`启动 ${platform} 爬虫失败，请检查 api.py 是否在运行`);
      setPlatformStatus(prev => ({ ...prev, [platform]: 'idle' }));
    }
  };

  // 3. 单项勾选逻辑
  const toggleSelect = (platform: Platform, keyword: string, rawData: any) => {
    setSelectedItems(prev => {
      const isSelected = prev.find(item => item.trend_keyword === keyword && item.platform === platform);
      if (isSelected) {
        return prev.filter(item => !(item.trend_keyword === keyword && item.platform === platform));
      } else {
        return [...prev, { platform, trend_keyword: keyword, data: rawData }];
      }
    });
  };

  // 🎯 统一的平台全选逻辑
  const handleSelectAll = (platform: Platform, isChecked: boolean, currentData: any[]) => {
    if (isChecked) {
      // 找出当前平台数据中还未被选中的项，全部加入
      const newItems = currentData
        .filter(item => !selectedItems.some(si => si.trend_keyword === item.trend_keyword && si.platform === platform))
        .map(item => ({ platform, trend_keyword: item.trend_keyword, data: item }));
      setSelectedItems(prev => [...prev, ...newItems]);
    } else {
      // 剔除所有属于该平台的选中项
      const platformKeywords = currentData.map(d => d.trend_keyword);
      setSelectedItems(prev => prev.filter(item => !(item.platform === platform && platformKeywords.includes(item.trend_keyword))));
    }
  };

  // 检查某个平台是否已全选
  const isPlatformAllSelected = (platform: Platform, currentData: any[]) => {
    if (currentData.length === 0) return false;
    return currentData.every(item => selectedItems.some(si => si.trend_keyword === item.trend_keyword && si.platform === platform));
  };

  // 4. 推流入库逻辑
  const handleCollect = async () => {
    if (selectedItems.length === 0) {
      alert("请先勾选至少一个词条");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/collect-trends`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: selectedItems.map(item => ({
            trend_keyword: item.trend_keyword,
            platform: item.platform,
            ...item.data
          }))
        })
      });
      
      const res = await response.json();
      if (res.status === "success") {
        alert(`成功将 ${res.added_count} 条新情报推入复核库！\n您可以前往【Step II - 热搜词复核】查阅。`);
        setSelectedItems([]); 
      }
    } catch (error) {
      alert("入库失败，请检查网络或后端状态");
    }
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-10 font-sans">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Step I — 全球审美视窗</p>
          <h1 className="text-4xl font-light mb-4 text-foreground tracking-tight">Trend Intelligence Nexus</h1>
          <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
            构筑全维度审美护城河。系统实时融合各平台数据，为您萃取极具商业潜力的印花灵感情报。
          </p>
          {lastUpdated && (
            <div className="mt-4 flex items-center gap-2 text-xs text-[#5B7C8A] bg-[#F5F5F7] px-3 py-1.5 rounded-full w-fit">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8B9A46] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#8B9A46]"></span>
              </span>
              数据已同步于: <span className="font-mono font-medium">{lastUpdated}</span>
              <button onClick={loadRawData} className="ml-3 text-[#2D2727] underline decoration-[#E5E5E5] underline-offset-2 hover:decoration-[#2D2727] transition-all">强制刷新</button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* ================= Pinterest ================= */}
        <div className="bg-[#FAF8F5] rounded-2xl border border-[#E5E5E5] p-6 flex flex-col gap-4 shadow-sm relative">
          <div className="flex justify-between items-center border-b border-[#E5E5E5] pb-3">
            <h2 className="text-sm font-semibold text-[#2D2727] uppercase tracking-wider">Pinterest (审美词源)</h2>
            <button 
              onClick={() => handleCrawl('pinterest', pinTab)}
              disabled={platformStatus.pinterest === 'running'}
              className="bg-[#2D2727] disabled:opacity-50 text-white text-[10px] px-3 py-1 rounded-md hover:opacity-90 transition-opacity"
            >
              启动母舰扫描
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2 text-xs">
            {[{ id: 'growing', label: '爆发潜力' }, { id: 'seasonal', label: '季节律动' }, { id: 'monthly', label: '月度风向' }, { id: 'yearly', label: '年度经典' }].map(t => (
              <button 
                key={t.id} onClick={() => setPinTab(t.id)} 
                className={`px-4 py-1.5 rounded-full transition-colors border ${pinTab === t.id ? 'bg-[#2D2727] text-white border-[#2D2727]' : 'bg-white text-[#5B7C8A] border-[#E5E5E5] hover:border-[#5B7C8A]'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="border border-[#E5E5E5] rounded-lg overflow-y-auto bg-white mt-1 max-h-[300px] relative">
            {platformStatus.pinterest === 'running' && <LoadingOverlay />}
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF8F5] text-[#8B9A46] border-b border-[#E5E5E5] sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 font-medium w-12 text-center">
                    <input 
                      type="checkbox" 
                      className="rounded border-gray-300 accent-[#8B9A46]"
                      checked={isPlatformAllSelected('pinterest', pinData)}
                      onChange={(e) => handleSelectAll('pinterest', e.target.checked, pinData)}
                    />
                  </th>
                  {/* 🎯 新增独立的排名表头 */}
                  <th className="px-4 py-3 font-medium w-16 text-center">排名</th>
                  <th className="px-4 py-3 font-medium">核心词条</th>
                  <th className="px-4 py-3 font-medium text-right">溯源</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-[#2D2727]">
                {pinData.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-6 text-muted-foreground text-xs">暂无数据，请启动扫描</td></tr>
                ) : (
                  pinData.map((item, i) => (
                    <tr key={i} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="px-4 py-3 text-center">
                        <input 
                          type="checkbox" 
                          checked={!!selectedItems.find(si => si.trend_keyword === item.trend_keyword && si.platform === 'pinterest')}
                          onChange={() => toggleSelect('pinterest', item.trend_keyword, item)}
                          className="rounded border-gray-300 accent-[#8B9A46]"
                        />
                      </td>
                      {/* 🎯 独立渲染排名列 */}
                      <td className="px-4 py-3 text-center font-mono text-[10px] text-muted-foreground">
                        {item.rank ? `Top ${item.rank}` : '-'}
                      </td>
                      {/* 🎯 渲染干净的词条 */}
                      <td className="px-4 py-3 font-medium">{item.trend_keyword}</td>
                      <td className="px-4 py-3 text-right">
                        {item.post_url && item.post_url !== "None" ? 
                          <a href={item.post_url} target="_blank" rel="noreferrer" className="text-[#5B7C8A] underline decoration-1 underline-offset-2">直达</a> 
                          : "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ================= Google Trends ================= */}
        <div className="bg-[#FAF8F5] rounded-2xl border border-[#E5E5E5] p-6 flex flex-col gap-4 shadow-sm relative">
          <div className="flex justify-between items-center border-b border-[#E5E5E5] pb-3">
            <h2 className="text-sm font-semibold text-[#2D2727] uppercase tracking-wider">Google Trends (长尾扩频)</h2>
          </div>
          
          <div className="flex flex-wrap gap-2 text-xs">
            {['审美原点语义扩充', '官方每日热搜', '自定义种子词'].map(t => (
              <button 
                key={t} onClick={() => setGoogleMode(t)} 
                className={`px-4 py-1.5 rounded-full transition-colors border ${googleMode === t ? 'bg-[#5B7C8A] text-white border-[#5B7C8A]' : 'bg-white text-[#5B7C8A] border-[#E5E5E5] hover:border-[#5B7C8A]'}`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex gap-3 mt-1 items-end">
            <div className="flex-1 flex flex-col gap-2">
              <label className="text-[10px] text-[#8B9A46] font-medium uppercase tracking-tight">
                {googleMode === '自定义种子词' ? '输入种子词' : (googleMode === '官方每日热搜' ? '每日热搜将自动捕获全局趋势' : '选择反哺深挖目标')}
              </label>
              {googleMode === '自定义种子词' ? (
                <input 
                  type="text" value={googleTarget} onChange={(e) => setGoogleTarget(e.target.value)} placeholder="例如: vintage aesthetic"
                  className="w-full bg-white border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#5B7C8A]"
                />
              ) : googleMode === '官方每日热搜' ? (
                <div className="w-full bg-[#F5F5F7] border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm text-muted-foreground flex items-center justify-between">
                  <span>全网大盘热搜</span>
                  <span className="text-[10px] bg-white px-2 py-0.5 rounded border border-[#E5E5E5]">Auto</span>
                </div>
              ) : (
                <select 
                  value={googleTarget} onChange={(e) => setGoogleTarget(e.target.value)}
                  className="w-full bg-white border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#5B7C8A]"
                >
                  <option value="">-- 请选择 --</option>
                  {pinterestKeywords.map((kw: any) => <option key={kw} value={kw}>{kw}</option>)}
                </select>
              )}
            </div>
            <button 
              onClick={() => handleCrawl('google', 'trigger')}
              disabled={platformStatus.google === 'running'}
              className="bg-[#2D2727] disabled:opacity-50 text-white px-4 py-2.5 rounded-lg text-xs font-medium hover:opacity-90 transition-opacity"
            >
              启动侦察
            </button>
          </div>

          <div className="border border-[#E5E5E5] rounded-lg overflow-y-auto bg-white mt-1 max-h-[240px] relative">
            {platformStatus.google === 'running' && <LoadingOverlay />}
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF8F5] text-[#8B9A46] border-b border-[#E5E5E5] sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 font-medium w-12 text-center">
                    <input 
                      type="checkbox" 
                      className="rounded border-gray-300 accent-[#8B9A46]"
                      checked={isPlatformAllSelected('google', googleData)}
                      onChange={(e) => handleSelectAll('google', e.target.checked, googleData)}
                    />
                  </th>
                  <th className="px-4 py-3 font-medium">拓写结果</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-[#2D2727]">
                {googleData.length === 0 ? (
                  <tr><td colSpan={2} className="text-center py-6 text-muted-foreground text-xs">暂无数据，请启动扫描</td></tr>
                ) : (
                  googleData.map((item, i) => (
                    <tr key={i} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="px-4 py-3 text-center">
                        <input 
                          type="checkbox" 
                          checked={!!selectedItems.find(si => si.trend_keyword === item.trend_keyword && si.platform === 'google')}
                          onChange={() => toggleSelect('google', item.trend_keyword, item)}
                          className="rounded border-gray-300 accent-[#8B9A46]"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium">{item.trend_keyword}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ================= Instagram ================= */}
      <div className="bg-[#FAF8F5] rounded-2xl border border-[#E5E5E5] p-6 flex flex-col gap-4 shadow-sm w-full relative">
        <div className="flex justify-between items-end border-b border-[#E5E5E5] pb-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-semibold text-[#2D2727] uppercase tracking-wider">Instagram (竞品狙击)</h2>
          </div>
          <div className="flex items-center gap-3">
            <input 
              type="text" value={igTarget} onChange={(e) => setIgTarget(e.target.value)} placeholder="输入目标账号..."
              className="bg-white border border-[#E5E5E5] rounded-lg px-3 py-1.5 text-sm w-48 focus:outline-none focus:border-[#5B7C8A]"
            />
            <button 
              onClick={() => handleCrawl('instagram', igTarget)}
              disabled={platformStatus.instagram === 'running'}
              className="bg-[#2D2727] disabled:opacity-50 text-white text-xs px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
            >
              提取爆款
            </button>
          </div>
        </div>
        
        <div className="overflow-y-auto border border-[#E5E5E5] rounded-lg bg-white mt-1 max-h-[300px] relative">
          {platformStatus.instagram === 'running' && <LoadingOverlay />}
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-[#FAF8F5] text-[#8B9A46] border-b border-[#E5E5E5] sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 font-medium w-12 text-center">
                  <input 
                    type="checkbox" 
                    className="rounded border-gray-300 accent-[#8B9A46]"
                    checked={isPlatformAllSelected('instagram', igData)}
                    onChange={(e) => handleSelectAll('instagram', e.target.checked, igData)}
                  />
                </th>
                <th className="px-4 py-3 font-medium">视觉参考</th>
                <th className="px-4 py-3 font-medium">发布时间</th>
                <th className="px-4 py-3 font-medium">文案摘要</th>
                <th className="px-4 py-3 font-medium">数据指标</th>
                <th className="px-4 py-3 font-medium text-right">动作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5] text-[#2D2727]">
              {igData.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-6 text-muted-foreground text-xs">暂无数据，请启动扫描</td></tr>
              ) : (
                igData.map((item, i) => (
                  <tr key={i} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="px-4 py-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={!!selectedItems.find(si => si.trend_keyword === item.trend_keyword && si.platform === 'instagram')}
                        onChange={() => toggleSelect('instagram', item.trend_keyword, item)}
                        className="rounded border-gray-300 accent-[#8B9A46]"
                      />
                    </td>
                    <td className="px-4 py-4">
                      {item.reference_image && item.reference_image !== "None" ? 
                        <img src={item.reference_image} alt="ref" className="w-10 h-10 object-cover rounded border border-[#E5E5E5]" /> 
                        : <div className="w-10 h-10 bg-[#F5F5F7] rounded border border-[#E5E5E5]"></div>}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">{item.post_date || "-"}</td>
                    <td className="px-4 py-4 max-w-[200px] truncate" title={item.description}>{item.description || '-'}</td>
                    <td className="px-4 py-4 font-medium">{item.trend_keyword}</td>
                    <td className="px-4 py-4 text-right">
                      {item.post_url && item.post_url !== "None" ? 
                        <a href={item.post_url} target="_blank" rel="noreferrer" className="text-[#5B7C8A] underline decoration-1 underline-offset-2">直达</a> 
                        : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= 全局操作栏 ================= */}
      <div className="bg-[#FAF8F5] rounded-2xl border border-[#E5E5E5] p-6 flex justify-between items-center shadow-sm w-full relative mt-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-[#2D2727]">
            已勾选 {selectedItems.length} 项核心资产
          </span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">跨平台情报汇总</span>
        </div>
        <button 
          onClick={handleCollect}
          className="bg-[#8B9A46] text-white px-8 py-3.5 rounded-xl text-sm font-medium hover:bg-[#7A883D] hover:shadow-md transition-all shadow-sm"
        >
          将选定资产推入复核库 (确认选择)
        </button>
      </div>
    </div>
  );
}