"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Edit2, ListVideo, Plus, Search, Trash2, X } from "lucide-react";
import AdminShell from "@/app/components/AdminShell";
import { adminRequest } from "@/lib/api";

interface VideoClassRow {
  id: number;
  institutionName: string;
  title: string;
  subject: string;
  category: string;
  instructor: string;
  description: string;
  level: string;
  durationLabel: string;
  lessonsCount: number;
  status: string;
}

interface LectureRow {
  id: number;
  title: string;
  videoUrl: string;
  durationMinutes: number;
  sortOrder: number;
}

const emptyClass = {
  title: "",
  subject: "General Studies",
  category: "Government",
  instructor: "Career Hub Faculty",
  description: "",
  level: "Beginner",
  durationLabel: "20 Hours",
  status: "published",
};

export default function AdminVideoClassesPage() {
  const [classes, setClasses] = useState<VideoClassRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyClass);

  const [lecturesClass, setLecturesClass] = useState<VideoClassRow | null>(null);
  const [lectures, setLectures] = useState<LectureRow[]>([]);
  const [lecForm, setLecForm] = useState({
    title: "",
    videoUrl: "",
    durationMinutes: 25,
  });

  const loadClasses = useCallback(async () => {
    try {
      setLoading(true);
      const q = search.trim()
        ? `?limit=100&search=${encodeURIComponent(search.trim())}`
        : "?limit=100";
      const res = await adminRequest<{
        success: boolean;
        data: VideoClassRow[];
      }>(`/admin/classes${q}`);
      setClasses(res.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load video classes."
      );
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const handleSaveClass = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await adminRequest(`/admin/classes/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await adminRequest("/admin/classes", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      setModalOpen(false);
      await loadClasses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    }
  };

  const handleDeleteClass = async (id: number) => {
    if (!confirm("Delete this video class and all its lectures?")) return;
    await adminRequest(`/admin/classes/${id}`, { method: "DELETE" });
    await loadClasses();
  };

  const openLectures = async (cls: VideoClassRow) => {
    setLecturesClass(cls);
    const res = await adminRequest<{ success: boolean; data: LectureRow[] }>(
      `/admin/classes/${cls.id}/lectures`
    );
    setLectures(res.data || []);
  };

  const handleAddLecture = async (e: FormEvent) => {
    e.preventDefault();
    if (!lecturesClass) return;
    await adminRequest(`/admin/classes/${lecturesClass.id}/lectures`, {
      method: "POST",
      body: JSON.stringify({ ...lecForm, sortOrder: lectures.length + 1 }),
    });
    setLecForm({ title: "", videoUrl: "", durationMinutes: 25 });
    await openLectures(lecturesClass);
    await loadClasses();
  };

  const handleDeleteLecture = async (lectureId: number) => {
    if (!lecturesClass) return;
    await adminRequest(`/admin/lectures/${lectureId}`, { method: "DELETE" });
    await openLectures(lecturesClass);
    await loadClasses();
  };

  return (
    <AdminShell
      title="Video Lecture Classes"
      subtitle="Manage video courses and upload lecture playlists across CareerHub & institutions"
      actions={
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm(emptyClass);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
        >
          <Plus size={17} /> Add Video Class
        </button>
      }
    >
      {error && (
        <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="mb-6 relative max-w-md">
        <Search
          size={17}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search video classes..."
          className="w-full rounded-xl border border-[#263449] bg-[#111827] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

      <div className="rounded-2xl border border-[#263449] bg-[#111827] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#263449] text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-4">Video Class</th>
              <th className="px-5 py-4">Institution</th>
              <th className="px-5 py-4">Lectures</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#263449]">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                  Loading video classes...
                </td>
              </tr>
            ) : (
              classes.map((c) => (
                <tr key={c.id} className="hover:bg-[#172338]/40">
                  <td className="px-5 py-4">
                    <p className="font-bold text-white">{c.title}</p>
                    <p className="text-xs text-slate-400">
                      {c.category} • {c.subject} • {c.instructor}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-slate-300 text-xs">
                    {c.institutionName}
                  </td>
                  <td className="px-5 py-4 text-slate-300">{c.lessonsCount}</td>
                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-500/10 text-emerald-400">
                      {c.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openLectures(c)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 text-xs font-bold text-blue-300"
                      >
                        <ListVideo size={14} /> Lectures
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(c.id);
                          setForm({
                            title: c.title,
                            subject: c.subject,
                            category: c.category,
                            instructor: c.instructor,
                            description: c.description,
                            level: c.level,
                            durationLabel: c.durationLabel,
                            status: c.status,
                          });
                          setModalOpen(true);
                        }}
                        className="p-2 rounded-lg border border-[#263449] text-slate-300"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteClass(c.id)}
                        className="p-2 rounded-lg border border-[#263449] text-slate-300 hover:text-red-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl border border-[#263449] bg-[#111827] p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-white">
                {editingId ? "Edit Video Class" : "Create Video Class"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveClass} className="space-y-4">
              <input
                required
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Subject"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                >
                  <option>Government</option>
                  <option>Engineering</option>
                  <option>Private & IT</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Instructor"
                  value={form.instructor}
                  onChange={(e) =>
                    setForm({ ...form, instructor: e.target.value })
                  }
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  placeholder="Duration (e.g. 25 Hours)"
                  value={form.durationLabel}
                  onChange={(e) =>
                    setForm({ ...form, durationLabel: e.target.value })
                  }
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white"
              >
                Save Video Class
              </button>
            </form>
          </div>
        </div>
      )}

      {lecturesClass && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#263449] bg-[#111827] p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-white">
                Lectures: {lecturesClass.title}
              </h2>
              <button type="button" onClick={() => setLecturesClass(null)}>
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleAddLecture}
              className="rounded-xl border border-[#263449] bg-[#0B1020] p-4 space-y-3 mb-5"
            >
              <input
                required
                placeholder="Lecture Title"
                value={lecForm.title}
                onChange={(e) =>
                  setLecForm({ ...lecForm, title: e.target.value })
                }
                className="w-full rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-[1fr_110px] gap-3">
                <input
                  required
                  placeholder="YouTube / Vimeo / MP4 URL"
                  value={lecForm.videoUrl}
                  onChange={(e) =>
                    setLecForm({ ...lecForm, videoUrl: e.target.value })
                  }
                  className="rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
                />
                <input
                  type="number"
                  value={lecForm.durationMinutes}
                  onChange={(e) =>
                    setLecForm({
                      ...lecForm,
                      durationMinutes: Number(e.target.value),
                    })
                  }
                  className="rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
              >
                Add Video Lecture
              </button>
            </form>

            <div className="space-y-2.5">
              {lectures.map((l, idx) => (
                <div
                  key={l.id}
                  className="rounded-xl border border-[#263449] bg-[#0B1020] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {idx + 1}. {l.title}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {l.durationMinutes} min • {l.videoUrl}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteLecture(l.id)}
                    className="p-2 rounded-lg border border-[#263449] text-slate-400 hover:text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
