"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Radio, Trash2, X } from "lucide-react";
import AdminShell from "@/app/components/AdminShell";
import { adminRequest } from "@/lib/api";

interface LiveSessionRow {
  id: number;
  institutionName: string;
  title: string;
  subject: string;
  category: string;
  hostName: string;
  scheduledAt: string;
  durationMinutes: number;
  meetingUrl: string;
  meetingRoomCode: string;
  status: string;
  participantsCount: number;
}

export default function AdminLiveSessionsPage() {
  const [sessions, setSessions] = useState<LiveSessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    subject: "Live Doubt Session",
    category: "Government",
    hostName: "Career Hub Mentor",
    scheduledAt: new Date(Date.now() + 3600000).toISOString().slice(0, 16),
    durationMinutes: 60,
    meetingUrl: "",
    status: "scheduled",
  });

  const loadSessions = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminRequest<{
        success: boolean;
        data: LiveSessionRow[];
      }>("/admin/live-sessions?limit=100");
      setSessions(res.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load live sessions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest("/admin/live-sessions", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setModalOpen(false);
      await loadSessions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create live session."
      );
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await adminRequest(`/admin/live-sessions/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed.");
    }
  };

  const deleteSession = async (id: number) => {
    if (!confirm("Delete this live session?")) return;
    await adminRequest(`/admin/live-sessions/${id}`, { method: "DELETE" });
    await loadSessions();
  };

  return (
    <AdminShell
      title="Live Sessions Management"
      subtitle="Schedule live classes, start broadcasts, and monitor participant counts"
      actions={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
        >
          <Plus size={17} /> Schedule Session
        </button>
      }
    >
      {error && (
        <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <p className="text-sm text-slate-400">Loading live sessions...</p>
        ) : sessions.length === 0 ? (
          <p className="text-sm text-slate-400">No live sessions scheduled.</p>
        ) : (
          sessions.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border border-[#263449] bg-[#111827] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                      s.status === "live"
                        ? "bg-red-500/15 text-red-300"
                        : "bg-blue-500/10 text-blue-300"
                    }`}
                  >
                    <Radio size={11} className="inline mr-1" />
                    {s.status}
                  </span>
                  <span className="text-xs text-slate-400">
                    {s.institutionName} • Room {s.meetingRoomCode}
                  </span>
                </div>
                <h2 className="text-base font-extrabold text-white mt-2">
                  {s.title}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Host: {s.hostName} • {new Date(s.scheduledAt).toLocaleString()} •{" "}
                  {s.participantsCount} registered
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {s.status !== "live" && s.status !== "ended" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(s.id, "live")}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Go Live
                  </button>
                )}
                {s.status === "live" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(s.id, "ended")}
                    className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    End Session
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteSession(s.id)}
                  className="p-2 rounded-lg border border-[#263449] text-slate-400 hover:text-red-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#263449] bg-[#111827] p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-white">
                Schedule Live Session
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <input
                required
                placeholder="Session Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Host Name"
                  value={form.hostName}
                  onChange={(e) =>
                    setForm({ ...form, hostName: e.target.value })
                  }
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                >
                  <option>Government</option>
                  <option>Engineering</option>
                  <option>Private & IT</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="datetime-local"
                  required
                  value={form.scheduledAt}
                  onChange={(e) =>
                    setForm({ ...form, scheduledAt: e.target.value })
                  }
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3 py-2.5 text-xs text-white"
                />
                <input
                  type="number"
                  value={form.durationMinutes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      durationMinutes: Number(e.target.value),
                    })
                  }
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <input
                placeholder="Meeting URL (optional)"
                value={form.meetingUrl}
                onChange={(e) =>
                  setForm({ ...form, meetingUrl: e.target.value })
                }
                className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white"
              >
                Create Live Session
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
