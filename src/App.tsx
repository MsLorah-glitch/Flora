import { lazy, Suspense } from "react";
import MainSite from "./components/MainSite";

// Code-split the admin dashboard into its own chunk — it's rarely visited,
// so keeping it out of the main bundle shrinks first-load JS for every
// regular visitor and improves Lighthouse performance scoring.
const AdminDashboard = lazy(() => import("./components/AdminDashboard"));

function AdminFallback() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#07111F",
        color: "#8FA3BF",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 13,
      }}
    >
      Loading admin dashboard…
    </div>
  );
}

export default function App() {
  const isAdmin = window.location.pathname.replace(/\/+$/, "") === "/admin";

  if (isAdmin) {
    return (
      <Suspense fallback={<AdminFallback />}>
        <AdminDashboard />
      </Suspense>
    );
  }

  return <MainSite />;
}
