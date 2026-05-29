import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "./ThemeToggle";

const OrbBackground = ({ isDark }) => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden">
    {isDark ? (
      <>
        <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl animate-soft-float" />
        <div className="absolute top-32 -left-48 h-[420px] w-[420px] rounded-full bg-cyan-400/15 blur-3xl animate-soft-float" />
        <div className="absolute bottom-0 right-0 h-[520px] w-[520px] rounded-full bg-purple-500/15 blur-3xl animate-soft-float" />
      </>
    ) : (
      <>
        <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-indigo-200/30 blur-3xl animate-soft-float" />
        <div className="absolute top-32 -left-48 h-[420px] w-[420px] rounded-full bg-blue-200/30 blur-3xl animate-soft-float" />
        <div className="absolute bottom-0 right-0 h-[520px] w-[520px] rounded-full bg-purple-200/30 blur-3xl animate-soft-float" />
      </>
    )}
  </div>
);

export default function AuthShell({ title, subtitle, children }) {
  const { isDark } = useTheme();

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{
        background: "var(--bg-primary)",
        color: "var(--text-primary)",
      }}
    >
      <OrbBackground isDark={isDark} />

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-10">
        {/* Theme toggle - top right */}
        <div className="absolute top-4 right-4 md:top-6 md:right-6">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md animate-page-in">
          <Link to="/" className="mx-auto mb-8 flex items-center justify-center gap-3">
            <div
              className="grid h-12 w-12 place-items-center rounded-2xl font-black text-sm tracking-tight shadow-lg shadow-indigo-500/10"
              style={{
                background: "var(--accent-color)",
                color: "#fff",
              }}
            >
              TM
            </div>
            <div className="text-sm font-black tracking-tight">
              TaskMaster
            </div>
          </Link>

          <div
            className="rounded-[32px] p-6 shadow-2xl backdrop-blur-2xl sm:p-8"
            style={{
              background: isDark
                ? "rgba(255, 255, 255, 0.05)"
                : "rgba(255, 255, 255, 0.8)",
            }}
          >
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {subtitle ? (
              <p
                className="mt-2 text-sm"
                style={{ color: "var(--text-tertiary)" }}
              >
                {subtitle}
              </p>
            ) : null}

            <div className="mt-6">{children}</div>
          </div>

          <p
            className="mt-6 text-center text-xs"
            style={{ color: "var(--text-tertiary)" }}
          >
            Secure sessions • Clean UI • Fast workflows
          </p>
        </div>
      </div>
    </div>
  );
}
