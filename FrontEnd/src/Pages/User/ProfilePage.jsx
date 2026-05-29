import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../lib/api";
import { clearAuthSession, getUserId } from "../../lib/authSession";
import { useTheme } from "../../context/ThemeContext";
import { SkeletonBlock } from "../../Components/Skeletons";

const ProfilePageSkeleton = () => (
  <div className="space-y-6 animate-page-in">
    <SkeletonBlock className="h-52 rounded-[36px]" />
    <SkeletonBlock className="h-[720px] rounded-[36px]" />
  </div>
);

export default function ProfilePage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const userId = getUserId();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  const [name, setName] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  const [pw, setPw] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/users/GetUserProfile/${userId}`);
      setProfile(data.user);
      setName(data.user?.name || "");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const form = new FormData();
      form.append("name", name);
      if (avatarFile) form.append("file", avatarFile);

      const { data } = await api.post(`/users/UpdateUserProfile/${userId}`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Profile updated successfully!");
      setProfile(data.user);
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Profile update failed");
    } finally {
      setSavingProfile(false);
    }
  };

  const updatePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirmNewPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (pw.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setSavingPassword(true);
    try {
      await api.post(`/users/UpdatePassword/${userId}`, pw);
      toast.success("Password updated successfully!");
      setPw({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Password update failed");
    } finally {
      setSavingPassword(false);
    }
  };

  const inputClass = `w-full rounded-lg px-4 py-3 text-sm outline-none transition-all ${
    isDark
      ? "bg-white/10 text-white ring-1 ring-white/20 placeholder:text-white/40 focus:ring-2 focus:ring-indigo-500"
      : "bg-gray-100 text-gray-900 ring-1 ring-gray-300 placeholder:text-gray-500 focus:ring-2 focus:ring-indigo-500"
  }`;

  const labelClass = `text-xs font-semibold ${isDark ? "text-gray-400" : "text-gray-600"}`;
  const pageSurfaceStyle = {
    background: isDark
      ? "linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.9))"
      : "linear-gradient(135deg, rgba(255, 255, 255, 0.96), rgba(248, 250, 252, 0.92))",
    boxShadow: isDark ? "0 30px 80px rgba(2, 6, 23, 0.32)" : "0 30px 80px rgba(15, 23, 42, 0.08)",
  };
  const panelStyle = {
    background: isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(255, 255, 255, 0.82)",
    boxShadow: isDark ? "0 20px 60px rgba(2, 6, 23, 0.2)" : "0 20px 60px rgba(15, 23, 42, 0.08)",
  };
  const innerSurfaceStyle = {
    background: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(15, 23, 42, 0.04)",
  };
  const profileInitial =
    profile?.name?.charAt(0)?.toUpperCase() ||
    profile?.email?.charAt(0)?.toUpperCase() ||
    "U";
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
      })
    : "Unknown";
  const signOut = () => {
    clearAuthSession();
    navigate("/AccountLogin", { replace: true });
  };

  if (loading)
    return <ProfilePageSkeleton />;
  if (!profile)
    return (
      <div
        className="rounded-[36px] p-6"
        style={pageSurfaceStyle}
      >
        <p className="text-sm" style={{ color: "var(--text-tertiary)" }}>
          Profile not found.
        </p>
      </div>
    );

  return (
    <div className="space-y-6 animate-page-in">
      <div className="relative overflow-hidden rounded-[36px]" style={pageSurfaceStyle}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_35%)]" />

        <div className="relative p-6 lg:p-8">
          <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-5">
              <div
                className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-[28px]"
                style={{
                  background: isDark ? "rgba(255,255,255,0.14)" : "rgba(99, 102, 241, 0.14)",
                }}
              >
                {avatarPreview || profile?.avatarUrl ? (
                  <img
                    src={avatarPreview || profile.avatarUrl}
                    alt="Avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-black text-white">
                    {profileInitial}
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-[0.4em] text-white/65">
                  Account profile
                </div>
                <h1 className="mt-2 truncate text-3xl font-black text-white sm:text-4xl">
                  {profile?.name || "Your profile"}
                </h1>
                <p className="mt-2 truncate text-sm text-white/75">
                  {profile?.email}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-white">
                    {profile?.verified ? "Verified account" : "Verification pending"}
                  </span>
                  <span className="rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-white">
                    Member since {memberSince}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center justify-center rounded-2xl bg-white px-4 py-3 text-sm font-black text-[#070A18] transition hover:-translate-y-0.5"
            >
              Logout
            </button>
          </header>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
            <section className="rounded-[32px] p-6" style={panelStyle}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-2xl font-black tracking-tight">
                    Basic Information
                  </h2>
                  <p className="mt-1 text-sm" style={{ color: "var(--text-tertiary)" }}>
                    Update your display name and profile image.
                  </p>
                </div>
                <span
                  className="rounded-full px-3 py-1 text-xs font-bold"
                  style={{
                    background: innerSurfaceStyle.background,
                    color: "var(--text-secondary)",
                  }}
                >
                  Profile details
                </span>
              </div>

              <form onSubmit={updateProfile} className="mt-6 space-y-5">
                <div className="grid gap-5 lg:grid-cols-[180px_1fr]">
                  <div className="space-y-3">
                    <div
                      className="grid h-40 w-full place-items-center overflow-hidden rounded-[24px]"
                      style={innerSurfaceStyle}
                    >
                      {avatarPreview || profile?.avatarUrl ? (
                        <img
                          src={avatarPreview || profile.avatarUrl}
                          alt="Avatar"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span
                          className="text-5xl font-black"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {profileInitial}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-5" style={{ color: "var(--text-tertiary)" }}>
                      PNG or JPG, max 5MB recommended. A square image works best.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="avatar" className={labelClass}>
                        Upload Avatar
                      </label>
                      <input
                        id="avatar"
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className={`mt-2 w-full rounded-2xl px-4 py-3 text-sm ${
                          isDark ? "bg-white/10 text-white" : "bg-gray-100 text-gray-900"
                        }`}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Full Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={`mt-2 ${inputClass}`}
                        placeholder="Your full name"
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Email Address</label>
                      <input
                        type="email"
                        value={profile?.email || ""}
                        disabled
                        className={`mt-2 ${inputClass} cursor-not-allowed opacity-70`}
                      />
                      <p className="mt-1 text-xs" style={{ color: "var(--text-tertiary)" }}>
                        Email cannot be changed. Contact support if needed.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex w-full items-center justify-center rounded-2xl px-4 py-3 text-sm font-black transition-all hover:-translate-y-0.5 disabled:opacity-60"
                  style={{
                    background: savingProfile
                      ? "var(--border-color)"
                      : "linear-gradient(135deg, var(--accent-color), var(--accent-hover))",
                    color: "#fff",
                  }}
                >
                  {savingProfile ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Saving...
                    </span>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </form>
            </section>

            <div className="space-y-6">
              <section className="rounded-[32px] p-6" style={panelStyle}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">
                      Account summary
                    </h2>
                    <p className="mt-1 text-sm" style={{ color: "var(--text-tertiary)" }}>
                      Quick look at your account details.
                    </p>
                  </div>
                  <span
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{
                      background: profile?.verified
                        ? "rgba(16,185,129,0.12)"
                        : "rgba(245,158,11,0.12)",
                      color: profile?.verified ? "#10b981" : "#f59e0b",
                    }}
                  >
                    {profile?.verified ? "Verified" : "Pending"}
                  </span>
                </div>

                <dl className="mt-5 space-y-3">
                  <div className="rounded-2xl px-4 py-3" style={innerSurfaceStyle}>
                    <dt className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: "var(--text-tertiary)" }}>
                      Name
                    </dt>
                    <dd className="mt-1 text-sm font-black">{profile?.name || "User"}</dd>
                  </div>
                  <div className="rounded-2xl px-4 py-3" style={innerSurfaceStyle}>
                    <dt className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: "var(--text-tertiary)" }}>
                      Email
                    </dt>
                    <dd className="mt-1 break-words text-sm font-black">
                      {profile?.email || "—"}
                    </dd>
                  </div>
                  <div className="rounded-2xl px-4 py-3" style={innerSurfaceStyle}>
                    <dt className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: "var(--text-tertiary)" }}>
                      Joined
                    </dt>
                    <dd className="mt-1 text-sm font-black">{memberSince}</dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-[32px] p-6" style={panelStyle}>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">
                      Change Password
                    </h2>
                    <p className="mt-1 text-sm" style={{ color: "var(--text-tertiary)" }}>
                      Open the section when you want to update your password.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPasswordOpen((open) => !open)}
                    className="inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-black transition hover:-translate-y-0.5"
                    style={{
                      background: passwordOpen
                        ? "var(--bg-secondary)"
                        : "linear-gradient(135deg, var(--accent-color), var(--accent-hover))",
                      color: passwordOpen ? "var(--text-primary)" : "#fff",
                    }}
                  >
                    {passwordOpen ? "Close" : "Change Password"}
                  </button>
                </div>

                {passwordOpen ? (
                  <form onSubmit={updatePassword} className="mt-5 space-y-4">
                    <div>
                      <label className={labelClass}>Current Password</label>
                      <input
                        type="password"
                        value={pw.currentPassword}
                        onChange={(e) =>
                          setPw((p) => ({ ...p, currentPassword: e.target.value }))
                        }
                        className={`mt-2 ${inputClass}`}
                        placeholder="Enter current password"
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>New Password</label>
                      <input
                        type="password"
                        value={pw.newPassword}
                        onChange={(e) =>
                          setPw((p) => ({ ...p, newPassword: e.target.value }))
                        }
                        className={`mt-2 ${inputClass}`}
                        placeholder="Enter new password"
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Confirm New Password</label>
                      <input
                        type="password"
                        value={pw.confirmNewPassword}
                        onChange={(e) =>
                          setPw((p) => ({
                            ...p,
                            confirmNewPassword: e.target.value,
                          }))
                        }
                        className={`mt-2 ${inputClass}`}
                        placeholder="Confirm new password"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="inline-flex w-full items-center justify-center rounded-2xl px-4 py-3 text-sm font-black transition-all hover:-translate-y-0.5 disabled:opacity-60"
                      style={{
                        background: savingPassword
                          ? "var(--border-color)"
                          : "linear-gradient(135deg, var(--accent-color), var(--accent-hover))",
                        color: "#fff",
                      }}
                    >
                      {savingPassword ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Updating...
                        </span>
                      ) : (
                        "Update Password"
                      )}
                    </button>
                  </form>
                ) : (
                  <div
                    className="mt-5 rounded-2xl px-4 py-4 text-sm"
                    style={{
                      background: innerSurfaceStyle.background,
                      color: "var(--text-tertiary)",
                    }}
                  >
                    Click the button above to open the password form.
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
