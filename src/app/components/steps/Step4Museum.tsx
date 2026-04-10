import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";

type FilterKey = "all" | "apparel" | "print" | "homeware" | "accessories";

const filters: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All Pieces" },
  { key: "apparel", label: "Apparel" },
  { key: "print", label: "Wall Art" },
  { key: "homeware", label: "Homeware" },
  { key: "accessories", label: "Accessories" },
];

const API_BASE = "https://print-pink.zeabur.app";

type MuseumAsset = {
  filename: string;
};

function displayNameFromFilename(filename: string) {
  const base = filename.replace(/\.[^.]+$/, "");
  return base.replace(/_/g, " ").trim() || filename;
}

function AssetCard({
  asset,
  index,
  selected,
  onToggle,
}: {
  asset: MuseumAsset;
  index: number;
  selected: boolean;
  onToggle: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imageUrl = `${API_BASE}/api/assets/${encodeURIComponent(asset.filename)}`;
  const ext = asset.filename.includes(".")
    ? asset.filename.split(".").pop()!.toUpperCase()
    : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onToggle}
      className="relative rounded-2xl overflow-hidden cursor-pointer group"
      style={{
        boxShadow: hovered
          ? "0 16px 56px rgba(45, 39, 39, 0.16), 0 4px 16px rgba(45, 39, 39, 0.08)"
          : "0 4px 24px rgba(45, 39, 39, 0.08), 0 1px 4px rgba(45, 39, 39, 0.04)",
        transition: "box-shadow 0.3s ease, transform 0.25s ease",
        transform: hovered ? "translateY(-3px)" : "translateY(0)",
        border: selected
          ? "2px solid #8B9A46"
          : "2px solid transparent",
        background: "#FAF8F5",
      }}
    >
      <div className="relative overflow-hidden bg-[#E5E1DB]/40" style={{ aspectRatio: "3/4" }}>
        {!imgLoaded && (
          <div className="absolute inset-0 animate-pulse bg-[#D1CFC9]/30"></div>
        )}
        <img
          src={imageUrl}
          alt={displayNameFromFilename(asset.filename)}
          onLoad={() => setImgLoaded(true)}
          className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          loading="lazy"
          style={{
            transform: hovered ? "scale(1.04)" : "scale(1)",
            transition: "transform 0.5s ease",
          }}
        />

        <motion.div
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 flex flex-col justify-end p-4"
          style={{
            background:
              "linear-gradient(to top, rgba(45,39,39,0.72) 0%, rgba(45,39,39,0) 60%)",
          }}
        >
          <div className="flex gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                window.open(imageUrl, "_blank", "noopener,noreferrer");
              }}
              className="flex-1 py-2 rounded-lg text-center"
              style={{
                fontSize: "11px",
                background: "rgba(250,248,245,0.92)",
                color: "#2D2727",
                letterSpacing: "0.05em",
              }}
            >
              Preview
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
              className="flex-1 py-2 rounded-lg text-center"
              style={{
                fontSize: "11px",
                background: selected ? "#8B9A46" : "rgba(139,154,70,0.85)",
                color: "#FAF8F5",
                letterSpacing: "0.05em",
              }}
            >
              {selected ? "✓ Selected" : "Select"}
            </button>
          </div>
        </motion.div>

        {ext && (
          <div
            className="absolute top-3 left-3 px-2.5 py-1 rounded-lg"
            style={{
              fontSize: "9px",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              background: "#5B7C8A",
              color: "#FAF8F5",
            }}
          >
            {ext}
          </div>
        )}

        {!selected && (
          <div
            className="absolute top-3 right-3 w-2 h-2 rounded-full"
            style={{
              background: "#8B9A46",
              boxShadow: `0 0 0 3px rgba(250,248,245,0.85)`,
            }}
          />
        )}
      </div>

      <div className="p-4">
        <h3
          style={{
            fontSize: "16px",
            fontWeight: 500,
            color: "#2D2727",
            fontStyle: "italic",
            lineHeight: 1.2,
            marginBottom: "2px",
            wordBreak: "break-word",
          }}
        >
          {displayNameFromFilename(asset.filename)}
        </h3>
        <p
          style={{
            fontSize: "11px",
            color: "#A27B5C",
            marginBottom: "8px",
          }}
        >
          Local asset · {asset.filename}
        </p>
        <div className="flex items-center justify-between">
          <span
            style={{
              fontSize: "12px",
              color: "#8B9A46",
            }}
          >
            output_empire_cloud
          </span>
          <span
            className="px-2 py-0.5 rounded-md"
            style={{
              fontSize: "9px",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              background: "rgba(139,154,70,0.10)",
              color: "#8B9A46",
            }}
          >
            ready
          </span>
        </div>
      </div>

      {selected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center z-10"
          style={{ background: "#8B9A46" }}
        >
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path
              d="M1 4L4 7L9 1"
              stroke="#FAF8F5"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      )}
    </motion.div>
  );
}

export function Step4Museum() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [view, setView] = useState<"grid" | "masonry">("masonry");
  const [assets, setAssets] = useState<MuseumAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(`${API_BASE}/api/assets`);
      if (!res.ok) {
        throw new Error(`加载资产列表失败 (${res.status})`);
      }
      const data: unknown = await res.json();
      const list = Array.isArray(data)
        ? data.filter((x): x is string => typeof x === "string")
        : [];
      setAssets(list.map((filename) => ({ filename })));
    } catch (e) {
      setLoadError(
        e instanceof Error
          ? e.message
          : "无法连接本地资源服务，请确认 api.py 已启动。"
      );
      setAssets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const toggleOne = useCallback((filename: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(filename)) next.delete(filename);
      else next.add(filename);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (selected.size === assets.length && assets.length > 0) {
      setSelected(new Set());
    } else {
      setSelected(new Set(assets.map((a) => a.filename)));
    }
  }, [assets, selected.size]);

  const selectedCount = selected.size;
  const isAllSelected = assets.length > 0 && selectedCount === assets.length;

  /** 保留筛选条视觉；当前接口无类目字段，列表始终为全部本地资产 */
  const filtered = assets;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="py-6"
    >
      <div className="flex items-start justify-between mb-8">
        <div>
          <p
            style={{
              fontSize: "10px",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#A27B5C",
              marginBottom: "8px",
            }}
          >
            Step IV — 印花作品展
          </p>
          <h1
            style={{
              fontSize: "42px",
              fontWeight: 400,
              color: "#2D2727",
              lineHeight: 1.1,
              fontStyle: "italic",
            }}
          >
            The Collection Gallery
          </h1>
          <p
            className="mt-2"
            style={{
              fontSize: "13px",
              color: "#7A716E",
              maxWidth: "480px",
              lineHeight: 1.65,
            }}
          >
            本地 output_empire_cloud 已生成的作品预览。点击卡片可选中，准备进入发布流程。
          </p>
        </div>

        <div className="flex gap-4">
          {[
            { label: "Total Pieces", value: String(assets.length) },
            {
              label: "Ready",
              value: loadError ? "—" : String(assets.length),
            },
            {
              label: "Selected",
              value: String(selectedCount),
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl px-5 py-4 text-center"
              style={{
                background: "rgba(250, 248, 245, 0.85)",
                border: "1px solid rgba(45, 39, 39, 0.07)",
                boxShadow: "0 2px 16px rgba(45, 39, 39, 0.06)",
                minWidth: "90px",
              }}
            >
              <p
                style={{
                  fontSize: "28px",
                  fontWeight: 500,
                  color: "#2D2727",
                  lineHeight: 1,
                }}
              >
                {stat.value}
              </p>
              <p
                className="mt-1"
                style={{
                  fontSize: "9px",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#A27B5C",
                }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mb-7">
        <div className="flex gap-2">
          {filters.map((f) => (
            <motion.button
              key={f.key}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveFilter(f.key)}
              className="px-4 py-2 rounded-xl transition-all duration-200"
              style={{
                fontSize: "12px",
                background:
                  activeFilter === f.key
                    ? "#2D2727"
                    : "rgba(250, 248, 245, 0.85)",
                color: activeFilter === f.key ? "#E5E1DA" : "#7A716E",
                border:
                  activeFilter === f.key
                    ? "1px solid #2D2727"
                    : "1px solid rgba(45, 39, 39, 0.10)",
              }}
            >
              {f.label}
              {f.key === "all" && (
                <span
                  className="ml-2 px-1.5 py-0.5 rounded-md"
                  style={{
                    fontSize: "9px",
                    background:
                      activeFilter === f.key
                        ? "rgba(250,248,245,0.20)"
                        : "rgba(45,39,39,0.08)",
                    color:
                      activeFilter === f.key ? "#E5E1DA" : "#A27B5C",
                  }}
                >
                  {assets.length}
                </span>
              )}
            </motion.button>
          ))}
        </div>

        <div className="flex items-center">
          <button
            onClick={fetchAssets}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 mr-3 hover:bg-[#E5E1DB]"
            style={{
              fontSize: "11px",
              background: "rgba(250, 248, 245, 0.85)",
              color: "#7A716E",
              border: "1px solid rgba(45,39,39,0.07)",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={loading ? "animate-spin" : ""}>
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            Refresh
          </button>

          <div
            className="flex gap-1 p-1 rounded-xl"
            style={{
              background: "rgba(250, 248, 245, 0.85)",
              border: "1px solid rgba(45,39,39,0.07)",
            }}
          >
            {(["masonry", "grid"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className="px-3 py-1.5 rounded-lg transition-all"
                style={{
                  fontSize: "11px",
                  background: view === v ? "#2D2727" : "transparent",
                  color: view === v ? "#E5E1DA" : "#7A716E",
                  textTransform: "capitalize",
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loadError && (
        <div
          className="mb-6 rounded-2xl px-5 py-4"
          style={{
            background: "rgba(196, 92, 92, 0.08)",
            border: "1px solid rgba(196, 92, 92, 0.22)",
          }}
        >
          <p
            style={{
              fontSize: "13px",
              color: "#A04444",
              lineHeight: 1.5,
            }}
          >
            {loadError}
          </p>
        </div>
      )}

      {loading ? (
        <div
          className="flex flex-col items-center justify-center rounded-2xl py-28 px-8"
          style={{
            background: "rgba(250, 248, 245, 0.85)",
            border: "1px solid rgba(45, 39, 39, 0.07)",
            boxShadow: "0 2px 16px rgba(45, 39, 39, 0.06)",
          }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
            className="w-10 h-10 rounded-full mb-5"
            style={{
              border: "3px solid rgba(91, 124, 138, 0.25)",
              borderTopColor: "#5B7C8A",
            }}
          />
          <p
            style={{
              fontSize: "13px",
              color: "#7A716E",
              letterSpacing: "0.06em",
            }}
          >
            Loading collection…
          </p>
          <p
            className="mt-2"
            style={{
              fontSize: "11px",
              color: "#A27B5C",
            }}
          >
            Fetching assets from {API_BASE}
          </p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeFilter}-${view}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className={
              view === "masonry"
                ? "columns-2 md:columns-3 lg:columns-4 gap-5"
                : "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
            }
            style={{ columnGap: "20px" }}
          >
            {filtered.length === 0 && !loadError ? (
              <div
                className="col-span-full py-20 text-center rounded-2xl"
                style={{
                  background: "rgba(250, 248, 245, 0.85)",
                  border: "1px solid rgba(45, 39, 39, 0.07)",
                }}
              >
                <p
                  style={{
                    fontSize: "13px",
                    color: "#7A716E",
                  }}
                >
                  暂无图片文件，请检查 output_empire_cloud 目录。
                </p>
              </div>
            ) : (
              filtered.map((asset, idx) => (
                <div
                  key={asset.filename}
                  style={
                    view === "masonry"
                      ? { breakInside: "avoid", marginBottom: "20px" }
                      : {}
                  }
                >
                  <AssetCard
                    asset={asset}
                    index={idx}
                    selected={selected.has(asset.filename)}
                    onToggle={() => toggleOne(asset.filename)}
                  />
                </div>
              ))
            )}
          </motion.div>
        </AnimatePresence>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-10 flex items-center justify-between px-7 py-5 rounded-2xl"
        style={{
          background: "rgba(250, 248, 245, 0.90)",
          border: "1px solid rgba(45, 39, 39, 0.08)",
          boxShadow: "0 4px 24px rgba(45, 39, 39, 0.07)",
        }}
      >
        <div className="flex items-center gap-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(139, 154, 70, 0.12)" }}
          >
            <span
              style={{
                fontSize: "18px",
                fontWeight: 600,
                color: "#8B9A46",
              }}
            >
              {selectedCount}
            </span>
          </div>
          <div>
            <p
              style={{
                fontSize: "13px",
                fontWeight: 500,
                color: "#2D2727",
              }}
            >
              {selectedCount} pieces selected for publishing
            </p>
            <p
              style={{
                fontSize: "11px",
                color: "#A27B5C",
              }}
            >
              共 {assets.length} 件本地资产可选
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSelectAll}
            disabled={assets.length === 0 || loading}
            className="px-5 py-2.5 rounded-xl disabled:opacity-45 transition-colors"
            style={{
              fontSize: "12px",
              background: isAllSelected ? "rgba(45,39,39,0.05)" : "transparent",
              color: isAllSelected ? "#2D2727" : "#7A716E",
              border: isAllSelected ? "1px solid rgba(45, 39, 39, 0.2)" : "1px solid rgba(45, 39, 39, 0.12)",
            }}
          >
            {isAllSelected ? "Deselect All" : "Select All"}
          </button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/voyage")}
            className="px-7 py-2.5 rounded-xl flex items-center gap-2.5"
            style={{
              background: "#2D2727",
              color: "#E5E1DA",
            }}
          >
            <span
              style={{
                fontSize: "13px",
                letterSpacing: "0.04em",
              }}
            >
              出发大航海
            </span>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M7 2L11.5 7L7 12M2.5 7H11.5"
                stroke="#E5E1DA"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
