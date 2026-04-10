import { Outlet } from "react-router";
import { Sidebar } from "./Sidebar";

export function Root() {
  return (
    <div
      className="min-h-screen w-full"
    >
      {/* Subtle texture overlay */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23noise)' opacity='0.025'/%3E%3C/svg%3E")`,
          zIndex: 0,
        }}
      />

      <Sidebar />

      {/* Main content */}
      <main
        className="relative z-10"
        style={{ marginLeft: "285px", padding: "24px 32px" }}
      >
        <Outlet />
      </main>
    </div>
  );
}
