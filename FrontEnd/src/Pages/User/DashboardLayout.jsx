import { NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../lib/api";
import {
  clearAuthSession,
  getAuthRemainingMs,
  getAuthToken,
  getUserId,
} from "../../lib/authSession";
import ThemeToggle from "../../Components/ThemeToggle";
import { SkeletonCircle, SkeletonLine } from "../../Components/Skeletons";

const NavItem = ({ to, label, icon }) => (
  <NavLink
    to={to}
    className={({ isActive }) => {
      const baseClasses =
        "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5";
      if (isActive) {
        return `${baseClasses} bg-gradient-to-r from-indigo-500/20 via-cyan-500/10 to-transparent text-indigo-700 dark:text-indigo-300 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/25 dark:ring-indigo-400/20`;
      }
      return `${baseClasses} text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-white/60 dark:hover:bg-white/5`;
    }}
  >
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl transition"
      style={{
        background: "var(--bg-secondary)",
      }}
    >
      {icon}
    </span>
    <span className="truncate">{label}</span>
  </NavLink>
);

const Icon = ({ path }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={path} />
  </svg>
);

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const token = getAuthToken();
  const userId = getUserId();

  const logout = useCallback(() => {
    clearAuthSession();
    navigate("/AccountLogin", { replace: true });
  }, [navigate]);

  const navItems = useMemo(
    () => [
      { to: "private", label: "Private Tasks", icon: <Icon path="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /> },
      { to: "assigned", label: "Assigned To Me", icon: <Icon path="M9 12l2 2 4-4M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /> },
      { to: "teams", label: "My Teams", icon: <Icon path="M17 20h5v-2a4 4 0 00-4-4h-1M9 20H2v-2a4 4 0 014-4h1m10-4a4 4 0 10-8 0 4 4 0 008 0z" /> },
      { to: "find-teams", label: "Find Teams", icon: <Icon path="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z" /> },
      { to: "ai", label: "AI Chat", icon: <Icon path="M12 20l9-5-9-5-9 5 9 5zM12 12V4" /> },
    ],
    []
  );

  useEffect(() => {
    if (!token || !userId) return;
    let mounted = true;

    const load = async () => {
      try {
        await api.post("/users/verify-token");
        const { data } = await api.get(`/users/GetUserProfile/${userId}`);
        if (mounted) setProfile(data.user);
      } finally {
        if (mounted) setLoadingProfile(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [token, userId]);

  useEffect(() => {
    if (!token || !userId) return;
    const ms = getAuthRemainingMs();
    if (!ms) {
      logout();
      return;
    }

    const timer = setTimeout(() => {
      logout();
    }, ms + 200);

    return () => clearTimeout(timer);
  }, [logout, token, userId]);

  const sectionTitle = useMemo(() => {
    const pathParts = location.pathname.split("/").filter(Boolean);
    const path = pathParts[pathParts.length - 1] || "private";
    const titles = {
      private: "Private Tasks",
      assigned: "Assigned Tasks",
      teams: "My Teams",
      "find-teams": "Find Teams",
      ai: "AI Chat",
      profile: "Profile",
    };
    return titles[path] || "Dashboard";
  }, [location.pathname]);

  if (!token || !userId) {
    return <Navigate to="/AccountLogin" replace state={{ from: location.pathname }} />;
  }

  return (
    <div
      className="relative min-h-screen text-primary"
      style={{
        background: "var(--bg-primary)",
        color: "var(--text-primary)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 right-0 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl animate-soft-float" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl animate-soft-float" />
      </div>

      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 h-full w-[292px] overflow-hidden transition-transform duration-300 md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          background: "var(--bg-secondary)",
          boxShadow: "12px 0 40px rgba(2, 6, 23, 0.08)",
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.15),transparent_42%)]" />
        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 p-4">
            {loadingProfile ? (
              <div className="flex min-w-0 flex-1 items-center gap-3 rounded-3xl p-2">
                <SkeletonCircle className="h-12 w-12" />
                <div className="min-w-0 flex-1 space-y-2">
                  <SkeletonLine className="h-4 w-2/3" />
                  <SkeletonLine className="h-3 w-3/4" />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  navigate("profile");
                  setSidebarOpen(false);
                }}
                className="group flex min-w-0 flex-1 items-center gap-3 rounded-3xl p-2 text-left transition hover:-translate-y-0.5 hover:bg-white/60 dark:hover:bg-white/5"
              >
                <div
                  className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl"
                  style={{ background: "var(--bg-tertiary)" }}
                >
                  {profile?.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-sm font-black">
                      {profile?.name?.charAt(0)?.toUpperCase() || "U"}
                    </span>
                  )}
                </div>

                <span className="min-w-0 flex-1 truncate text-sm font-black text-black dark:text-white">
                  {profile?.name || "User"}
                </span>
              </button>
            )}

            <button
              type="button"
              className="md:hidden rounded-2xl p-2 transition hover:bg-white/60 dark:hover:bg-white/10"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close"
            >
              <Icon path="M6 18L18 6M6 6l12 12" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4">
            <div className="space-y-2">
              {navItems.map((item) => (
                <NavItem key={item.to} to={item.to} label={item.label} icon={item.icon} />
              ))}
            </div>
          </nav>
        </div>
      </aside>

      <div className="relative md:pl-[292px]">
        <header
          className="sticky top-0 z-30 backdrop-blur-xl"
          style={{
            background: "color-mix(in srgb, var(--bg-primary) 88%, transparent)",
            boxShadow: "0 1px 0 rgba(15, 23, 42, 0.05)",
          }}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="md:hidden inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold transition hover:-translate-y-0.5"
                style={{
                  background: "var(--bg-secondary)",
                  color: "var(--text-primary)",
                }}
                onClick={() => setSidebarOpen(true)}
              >
                <Icon path="M4 6h16M4 12h16M4 18h16" />
                Menu
              </button>
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-[0.35em]" style={{ color: "var(--text-tertiary)" }}>
                  Workspace
                </div>
                <div className="truncate text-lg font-black">{sectionTitle}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <div className="text-xs font-semibold" style={{ color: "var(--text-tertiary)" }}>
                  Today
                </div>
                <div className="text-sm font-bold" style={{ color: "var(--text-secondary)" }}>
                  {new Date().toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })}
                </div>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="relative mx-auto max-w-7xl px-4 py-8 animate-page-in">
          <div className="pointer-events-none absolute inset-x-4 top-0 h-24 rounded-full bg-gradient-to-r from-indigo-500/10 via-cyan-400/10 to-transparent blur-3xl" />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
