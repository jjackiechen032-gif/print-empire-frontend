import { NavLink, useLocation } from "react-router";
import { motion } from "motion/react";

const steps = [
  {
    num: "I",
    label: "热搜早知道",
    sub: "Trend Discovery",
    path: "/",
    exact: true,
  },
  {
    num: "II",
    label: "热搜词复核",
    sub: "Trend Verification",
    path: "/concept",
  },
  {
    num: "III",
    label: "聚焦提示词",
    sub: "Prompt Focus",
    path: "/studio",
  },
  {
    num: "IV",
    label: "印花作品展",
    sub: "Asset Gallery",
    path: "/museum",
  },
  {
    num: "V",
    label: "出发大航海",
    sub: "Auto-Publish",
    path: "/voyage",
  },
];

export function Sidebar() {
  const location = useLocation();

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location.pathname === "/";
    return location.pathname === path;
  };

  return (
    <aside
      className="fixed left-5 top-5 bottom-5 w-[260px] flex flex-col z-50"
      style={{
        background: "rgba(250, 248, 245, 0.96)",
        borderRadius: "24px",
        boxShadow:
          "0 4px 48px rgba(45, 39, 39, 0.10), 0 1px 4px rgba(45, 39, 39, 0.06)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(139, 154, 70, 0.10)",
      }}
    >
      {/* Logo */}
      <div className="px-7 pt-8 pb-6">
        <div className="flex items-center gap-2.5 mb-1">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "#2D2727" }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M2 2h4v10H2zM8 2h4v5H8zM8 9h4v3H8z"
                fill="#E5E1DA"
              />
            </svg>
          </div>
          <span
            style={{
              fontSize: "20px",
              fontWeight: 600,
              color: "#2D2727",
              letterSpacing: "0.01em",
            }}
          >
            PrintEmpire
          </span>
        </div>
        <p
          style={{
            fontSize: "10px",
            color: "#A27B5C",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            marginLeft: "34px",
          }}
        >
          印花帝国指挥部
        </p>
      </div>

      {/* Divider */}
      <div
        className="mx-6 mb-6"
        style={{ height: "1px", background: "rgba(45, 39, 39, 0.07)" }}
      />

      {/* Campaign label */}
      <div className="px-7 mb-3">
        <p
          style={{
            fontSize: "9px",
            letterSpacing: "0.20em",
            textTransform: "uppercase",
            color: "#A27B5C",
          }}
        >
          Active Campaign
        </p>
        <p
          className="mt-1"
          style={{
            fontSize: "14px",
            fontWeight: 500,
            color: "#2D2727",
            fontStyle: "italic",
          }}
        >
          品客作品
        </p>
      </div>

      {/* Steps nav */}
      <nav className="flex-1 px-4 space-y-1">
        {steps.map((step) => {
          const active = isActive(step.path, step.exact);
          return (
            <NavLink key={step.path} to={step.path} end={step.exact}>
              <motion.div
                whileHover={{ x: 2 }}
                transition={{ duration: 0.15 }}
                className="relative flex items-center gap-3.5 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200"
                style={{
                  background: active
                    ? "rgba(139, 154, 70, 0.10)"
                    : "transparent",
                  border: active
                    ? "1px solid rgba(139, 154, 70, 0.18)"
                    : "1px solid transparent",
                }}
              >
                {/* Step number badge */}
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    background: active ? "#8B9A46" : "rgba(45, 39, 39, 0.06)",
                    transition: "background 0.2s",
                  }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: 600,
                      color: active ? "#FAF8F5" : "#A27B5C",
                    }}
                  >
                    {step.num}
                  </span>
                </div>

                {/* Labels */}
                <div className="flex-1 min-w-0">
                  <p
                    style={{
                      fontSize: "13px",
                      fontWeight: active ? 500 : 400,
                      color: active ? "#2D2727" : "#5a5252",
                      lineHeight: 1.2,
                    }}
                  >
                    {step.label}
                  </p>
                  <p
                    className="mt-0.5"
                    style={{
                      fontSize: "10px",
                      color: active ? "#8B9A46" : "#b0a8a4",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {step.sub}
                  </p>
                </div>

                {/* Active dot */}
                {active && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: "#8B9A46" }}
                  />
                )}
              </motion.div>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-4 pb-6 pt-4">
        <div
          className="mx-2 mb-4"
          style={{ height: "1px", background: "rgba(45, 39, 39, 0.07)" }}
        />

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 px-2 mb-4">
          <div
            className="rounded-xl p-3"
            style={{ background: "rgba(139, 154, 70, 0.08)" }}
          >
            <p
              style={{
                fontSize: "20px",
                fontWeight: 600,
                color: "#2D2727",
                lineHeight: 1,
              }}
            >
              24
            </p>
            <p
              className="mt-1"
              style={{
                fontSize: "9px",
                color: "#8B9A46",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              POD
            </p>
          </div>
          <div
            className="rounded-xl p-3"
            style={{ background: "rgba(162, 123, 92, 0.08)" }}
          >
            <p
              style={{
                fontSize: "20px",
                fontWeight: 600,
                color: "#2D2727",
                lineHeight: 1,
              }}
            >
              6
            </p>
            <p
              className="mt-1"
              style={{
                fontSize: "9px",
                color: "#A27B5C",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              印花流水线
            </p>
          </div>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-2.5 px-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "#2D2727" }}
          >
            <span
              style={{
                fontSize: "14px",
                color: "#E5E1DA",
              }}
            >
              J
            </span>
          </div>
          <div>
            <p
              style={{
                fontSize: "12px",
                fontWeight: 500,
                color: "#2D2727",
                lineHeight: 1.2,
              }}
            >
              Jackie
            </p>
            <p
              style={{
                fontSize: "10px",
                color: "#A27B5C",
              }}
            >
              印花帝国
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
