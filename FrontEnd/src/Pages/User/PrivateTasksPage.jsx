import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import api from "../../lib/api";
import { getUserId } from "../../lib/authSession";
import { useTheme } from "../../context/ThemeContext";
import { SkeletonBlock, SkeletonStack } from "../../Components/Skeletons";

const SectionTitle = ({ title, subtitle, className = "" }) => {
  return (
    <div className={`mb-6 ${className}`}>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {subtitle ? (
        <p className="mt-1 text-sm" style={{ color: "var(--text-tertiary)" }}>
          {subtitle}
        </p>
      ) : null}
    </div>
  );
};

const Chip = ({ children, tone = "default" }) => {
  const { isDark } = useTheme();
  const colors = {
    good: isDark
      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
      : "bg-emerald-100 text-emerald-700 border-emerald-300",
    warn: isDark
      ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
      : "bg-amber-100 text-amber-700 border-amber-300",
    bad: isDark
      ? "bg-rose-500/20 text-rose-300 border-rose-500/30"
      : "bg-rose-100 text-rose-700 border-rose-300",
    default: isDark
      ? "bg-gray-500/20 text-gray-300 border-gray-500/30"
      : "bg-gray-100 text-gray-700 border-gray-300",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border ${colors[tone]}`}
    >
      {children}
    </span>
  );
};

const Card = ({ children, className = "" }) => {
  const { isDark } = useTheme();
  return (
    <div
      className={`rounded-[28px] p-5 backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 ${className}`}
      style={{
        background: isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(255, 255, 255, 0.82)",
        boxShadow: isDark ? "0 20px 60px rgba(2, 6, 23, 0.2)" : "0 20px 60px rgba(15, 23, 42, 0.08)",
      }}
    >
      {children}
    </div>
  );
};

const PrivateTasksSkeleton = () => (
  <div className="space-y-6 animate-page-in">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-3">
        <SkeletonBlock className="h-10 w-56 rounded-full" />
        <SkeletonBlock className="h-4 w-80 rounded-full" />
      </div>
      <SkeletonBlock className="h-12 w-44 rounded-2xl" />
    </div>

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <SkeletonBlock className="h-28 rounded-[28px]" />
      <SkeletonBlock className="h-28 rounded-[28px]" />
      <SkeletonBlock className="h-28 rounded-[28px]" />
      <SkeletonBlock className="h-28 rounded-[28px]" />
    </div>

    <SkeletonBlock className="h-20 rounded-[28px]" />
    <SkeletonStack count={4} lines={3} />
  </div>
);

const toLocalInputValue = (dateValue) => {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

export default function PrivateTasksPage() {
  const userId = getUserId();

  const [loading, setLoading] = useState(true);
  const [collectionId, setCollectionId] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("pending");

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    workTitle: "",
    workDescription: "",
    worksComletionTime: "",
  });

  const [selected, setSelected] = useState(null);
  const [editDue, setEditDue] = useState("");

  const refresh = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/tasks/GetTasks/${userId}`);
      const doc = Array.isArray(data) ? data[0] : null;
      const list = doc?.WorkCollection ?? [];
      setCollectionId(doc?._id ?? null);
      setTasks(list);
    } catch (e) {
      toast.error(e?.response?.data?.error || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const computed = useMemo(() => {
    const now = Date.now();
    const list = tasks.map((t) => {
      const due = new Date(t.worksComletionTime).getTime();
      const isOverdue = !Number.isNaN(due) && due < now && t.worksStatus !== "completed";
      const uiStatus = isOverdue ? "missed" : t.worksStatus;
      return { ...t, __uiStatus: uiStatus };
    });

    const counts = list.reduce(
      (acc, t) => {
        acc[t.__uiStatus] = (acc[t.__uiStatus] || 0) + 1;
        return acc;
      },
      { pending: 0, "in-progress": 0, completed: 0, missed: 0 }
    );

    const filtered =
      filter === "all" ? list : list.filter((t) => t.__uiStatus === filter);

    return { list, counts, filtered };
  }, [tasks, filter]);

  const updateTask = async (task, patch) => {
    if (!collectionId) return;
    try {
      await api.put(`/tasks/UpdateTask/${userId}`, {
        TaskId: task._id,
        TaskMasterId: collectionId,
        workTitle: patch.workTitle ?? task.workTitle,
        workDescription: patch.workDescription ?? task.workDescription,
        worksComletionTime: patch.worksComletionTime ?? task.worksComletionTime,
        worksStatus: patch.worksStatus ?? task.worksStatus,
      });
      await refresh();
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.response?.data || "Update failed");
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/DeleteTask/${taskId}`);
      toast.success("Task deleted");
      setSelected(null);
      await refresh();
    } catch (e) {
      toast.error(e?.response?.data || "Delete failed");
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/tasks/AddTask/${userId}`, createForm);
      toast.success("Task created");
      setShowCreate(false);
      setCreateForm({ workTitle: "", workDescription: "", worksComletionTime: "" });
      await refresh();
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.response?.data?.message || "Create failed");
    }
  };

  return (
    <div className="space-y-6 animate-page-in">
      <section
        className="relative overflow-hidden rounded-[32px] p-6 shadow-2xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(20, 184, 166, 0.08), rgba(255, 255, 255, 0.04))",
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_32%)]" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-[0.35em]" style={{
              background: "rgba(255,255,255,0.08)",
              color: "#fff",
            }}>
              Private workspace
            </div>
            <SectionTitle
              title="Private Tasks"
              subtitle="Your personal work, polished with fast actions and clearer status views."
              className="!mb-0"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center justify-center rounded-2xl bg-white px-4 py-3 text-sm font-black text-[#070A18] transition hover:-translate-y-0.5"
          >
            + New Task
          </button>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <div className="text-xs font-semibold" style={{ color: "var(--text-tertiary)" }}>Pending</div>
          <div className="mt-1 text-2xl font-bold">{computed.counts["pending"]}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-semibold" style={{ color: "var(--text-tertiary)" }}>In Progress</div>
          <div className="mt-1 text-2xl font-bold">{computed.counts["in-progress"]}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-semibold" style={{ color: "var(--text-tertiary)" }}>Completed</div>
          <div className="mt-1 text-2xl font-bold">{computed.counts["completed"]}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-semibold" style={{ color: "var(--text-tertiary)" }}>Missed</div>
          <div className="mt-1 text-2xl font-bold">{computed.counts["missed"]}</div>
        </Card>
      </div>

      <Card className="flex items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3">
          <label htmlFor="filter" className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>Filter by:</label>
          <select
            id="filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-2xl px-4 py-2.5 text-sm outline-none transition-all"
            style={{
              background: "var(--bg-secondary)",
              color: "var(--text-primary)",
            }}
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="missed">Missed</option>
            <option value="all">All Tasks</option>
          </select>
        </div>
      </Card>

      <div className="grid gap-3">
        {loading ? (
          <PrivateTasksSkeleton />
        ) : computed.filtered.length === 0 ? (
          <Card>
            <div className="text-sm" style={{ color: "var(--text-tertiary)" }}>No tasks in this view.</div>
          </Card>
        ) : (
          computed.filtered.map((t) => {
            const status = t.__uiStatus;
            const tone =
              status === "completed"
                ? "good"
                : status === "in-progress"
                  ? "warn"
                  : status === "missed"
                    ? "bad"
                    : "default";
            return (
              <button
                key={t._id}
                type="button"
                onClick={() => {
                  setSelected(t);
                  setEditDue(toLocalInputValue(t.worksComletionTime));
                }}
                className="text-left"
              >
                <Card className="transition hover:opacity-80">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="truncate text-base font-bold">{t.workTitle}</div>
                      <div className="mt-1 line-clamp-2 text-sm" style={{ color: "var(--text-tertiary)" }}>
                        {t.workDescription}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Chip tone={tone}>{status}</Chip>
                      <div className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                        Due {new Date(t.worksComletionTime).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </Card>
              </button>
            );
          })
        )}
      </div>

      {/* Create modal */}
      {showCreate ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-[#0B1026] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-lg font-black">New Task</div>
                <div className="text-sm text-white/60">
                  Keep it clear. Keep it doable.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl bg-white/5 p-2 text-white/70 hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form className="mt-5 space-y-3" onSubmit={createTask}>
              <input
                className="w-full rounded-2xl bg-white/5 px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none placeholder:text-white/40 focus:ring-white/25"
                placeholder="Title"
                value={createForm.workTitle}
                onChange={(e) =>
                  setCreateForm((p) => ({ ...p, workTitle: e.target.value }))
                }
                required
              />
              <textarea
                className="min-h-[120px] w-full resize-none rounded-2xl bg-white/5 px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none placeholder:text-white/40 focus:ring-white/25"
                placeholder="Description"
                value={createForm.workDescription}
                onChange={(e) =>
                  setCreateForm((p) => ({ ...p, workDescription: e.target.value }))
                }
                required
              />
              <div>
                <label className="text-xs font-bold text-white/60">Due</label>
                <input
                  type="datetime-local"
                  className="mt-1 w-full rounded-2xl bg-white/5 px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-white/25"
                  value={createForm.worksComletionTime}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      worksComletionTime: e.target.value,
                    }))
                  }
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-black text-[#070A18] shadow-lg shadow-white/10 ring-1 ring-white/20 transition hover:-translate-y-0.5"
              >
                Create Task
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {/* Details modal */}
      {selected ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-3xl bg-[#0B1026] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="truncate text-xl font-black">{selected.workTitle}</div>
                <div className="mt-1 text-sm text-white/60">
                  Created {new Date(selected.createdAt).toLocaleString()}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl bg-white/5 p-2 text-white/70 hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <GlassCard className="p-4">
                  <div className="text-xs font-bold text-white/60">Description</div>
                  <div className="mt-2 whitespace-pre-wrap text-sm text-white/80">
                    {selected.workDescription}
                  </div>
                </GlassCard>
              </div>
              <div className="space-y-3">
                <GlassCard className="p-4">
                  <div className="text-xs font-bold text-white/60">Status</div>
                  <div className="mt-2">
                    <Chip
                      tone={
                        selected.__uiStatus === "completed"
                          ? "good"
                          : selected.__uiStatus === "in-progress"
                            ? "warn"
                            : selected.__uiStatus === "missed"
                              ? "bad"
                              : "default"
                      }
                    >
                      {selected.__uiStatus}
                    </Chip>
                  </div>
                </GlassCard>

                <GlassCard className="p-4">
                  <div className="text-xs font-bold text-white/60">Due</div>
                  <input
                    type="datetime-local"
                    className="mt-2 w-full rounded-2xl bg-white/5 px-3 py-2 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-white/25"
                    value={editDue}
                    onChange={(e) => setEditDue(e.target.value)}
                  />
                  <button
                    type="button"
                    className="mt-3 w-full rounded-2xl bg-white/10 px-3 py-2 text-sm font-black text-white ring-1 ring-white/10 hover:bg-white/15"
                    onClick={() =>
                      updateTask(selected, { worksComletionTime: editDue })
                        .then(() => setSelected(null))
                        .catch(() => {})
                    }
                  >
                    Update Due Date
                  </button>
                </GlassCard>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {selected.__uiStatus === "pending" ? (
                <button
                  type="button"
                  className="rounded-2xl bg-amber-500/15 px-4 py-2 text-sm font-black text-amber-100 ring-1 ring-amber-500/30 hover:bg-amber-500/20"
                  onClick={() =>
                    updateTask(selected, { worksStatus: "in-progress" }).then(() =>
                      setSelected(null)
                    )
                  }
                >
                  Start
                </button>
              ) : null}

              {selected.__uiStatus === "in-progress" ? (
                <button
                  type="button"
                  className="rounded-2xl bg-emerald-500/15 px-4 py-2 text-sm font-black text-emerald-100 ring-1 ring-emerald-500/30 hover:bg-emerald-500/20"
                  onClick={() =>
                    updateTask(selected, { worksStatus: "completed" }).then(() =>
                      setSelected(null)
                    )
                  }
                >
                  Mark Completed
                </button>
              ) : null}

              {selected.__uiStatus === "missed" ? (
                <button
                  type="button"
                  className="rounded-2xl bg-white/10 px-4 py-2 text-sm font-black text-white ring-1 ring-white/10 hover:bg-white/15"
                  onClick={() =>
                    updateTask(selected, { worksStatus: "pending" }).then(() =>
                      setSelected(null)
                    )
                  }
                >
                  Move Back To Pending
                </button>
              ) : null}

              {selected.__uiStatus !== "completed" ? (
                <button
                  type="button"
                  className="rounded-2xl bg-rose-500/15 px-4 py-2 text-sm font-black text-rose-100 ring-1 ring-rose-500/30 hover:bg-rose-500/20"
                  onClick={() => deleteTask(selected._id)}
                >
                  Delete
                </button>
              ) : (
                <button
                  type="button"
                  className="rounded-2xl bg-rose-500/15 px-4 py-2 text-sm font-black text-rose-100 ring-1 ring-rose-500/30 hover:bg-rose-500/20"
                  onClick={() => deleteTask(selected._id)}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
