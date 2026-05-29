import { useTheme } from "../context/ThemeContext";

const surfaceStyle = (isDark) => ({
  background: isDark ? "rgba(255, 255, 255, 0.07)" : "rgba(15, 23, 42, 0.05)",
  border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid rgba(15, 23, 42, 0.06)",
});

export const SkeletonBlock = ({ className = "" }) => {
  const { isDark } = useTheme();
  return (
    <div
      className={`animate-pulse ${className}`}
      style={surfaceStyle(isDark)}
    />
  );
};

export const SkeletonLine = ({ className = "" }) => {
  const { isDark } = useTheme();
  return (
    <div
      className={`animate-pulse rounded-full ${className}`}
      style={surfaceStyle(isDark)}
    />
  );
};

export const SkeletonCircle = ({ className = "" }) => {
  const { isDark } = useTheme();
  return (
    <div
      className={`animate-pulse rounded-full ${className}`}
      style={surfaceStyle(isDark)}
    />
  );
};

export const SkeletonCard = ({
  lines = 3,
  className = "",
  withAvatar = false,
}) => {
  const { isDark } = useTheme();

  return (
    <div
      className={`rounded-3xl p-5 ${className}`}
      style={surfaceStyle(isDark)}
    >
      <div className="flex items-start gap-4">
        {withAvatar ? <SkeletonCircle className="h-12 w-12 shrink-0" /> : null}
        <div className="min-w-0 flex-1 space-y-3">
          <SkeletonLine className="h-4 w-2/3" />
          {Array.from({ length: lines }).map((_, index) => (
            <SkeletonLine
              key={index}
              className={`h-3 ${index === lines - 1 ? "w-1/2" : "w-full"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export const SkeletonStack = ({
  count = 3,
  lines = 3,
  withAvatar = false,
  className = "",
}) => (
  <div className={`grid gap-3 ${className}`}>
    {Array.from({ length: count }).map((_, index) => (
      <SkeletonCard key={index} lines={lines} withAvatar={withAvatar} />
    ))}
  </div>
);

