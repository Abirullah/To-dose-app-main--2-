import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="group inline-flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
      style={{
        background: isDark
          ? "linear-gradient(135deg, rgba(251, 191, 36, 0.22), rgba(245, 158, 11, 0.12))"
          : "linear-gradient(135deg, rgba(15, 23, 42, 0.08), rgba(255, 255, 255, 0.85))",
        border: isDark
          ? "1px solid rgba(251, 191, 36, 0.25)"
          : "1px solid rgba(15, 23, 42, 0.08)",
        color: isDark ? "#fbbf24" : "#0f172a",
      }}
      aria-label="Toggle dark mode"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
    >
      {isDark ? (
        <svg
          className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="M4.93 4.93l1.41 1.41" />
          <path d="M17.66 17.66l1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="M6.34 17.66l-1.41 1.41" />
          <path d="M19.07 4.93l-1.41 1.41" />
        </svg>
      ) : (
        <svg
          className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
          <path d="M17.5 8.5h.01" />
        </svg>
      )}
    </button>
  );
}
