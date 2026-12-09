"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Edit2, Plus, Search, Trash2, X } from "lucide-react";
import AdminShell from "@/app/components/AdminShell";
import { adminRequest } from "@/lib/api";

interface ExamItem {
  id: number;
  name: string;
  short: string;
  slug: string;
  category: string;
  description: string;
  level: string;
  subjects: string;
  tags: string[];
  color: string;
  popular: boolean;
  status: string;
}

const emptyForm = {
  name: "",
  short: "",
  category: "Government",
  description: "",
  level: "Graduate",
  subjects: "",
  tags: "",
  color: "blue",
  popular: false,
  status: "published",
};

export default function AdminExamsPage() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadExams = useCallback(async () => {
    try {
      setLoading(true);
      const q = search.trim()
        ? `?limit=100&search=${encodeURIComponent(search.trim())}`
        : "?limit=100";
      const res = await adminRequest<{ success: boolean; data: ExamItem[] }>(
        `/admin/exams${q}`
      );
      setExams(res.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load exams.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (ex: ExamItem) => {
    setEditingId(ex.id);
    setForm({
      name: ex.name,
      short: ex.short,
      category: ex.category,
      description: ex.description,
      level: ex.level,
      subjects: ex.subjects,
      tags: (ex.tags || []).join(", "),
      color: ex.color || "blue",
      popular: ex.popular,
      status: ex.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      const payload = {
        ...form,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      if (editingId) {
        await adminRequest(`/admin/exams/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await adminRequest("/admin/exams", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await loadExams();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save exam.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this exam?")) return;
    try {
      await adminRequest(`/admin/exams/${id}`, { method: "DELETE" });
      await loadExams();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <AdminShell
      title="Exams Management"
      subtitle="Manage Government, Engineering, and Private & IT exams"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
        >
          <Plus size={17} /> Add Exam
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
          placeholder="Search exams..."
          className="w-full rounded-xl border border-[#263449] bg-[#111827] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

      <div className="rounded-2xl border border-[#263449] bg-[#111827] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#263449] text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-4">Exam</th>
              <th className="px-5 py-4">Category</th>
              <th className="px-5 py-4">Level</th>
              <th className="px-5 py-4">Popular</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#263449]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                  Loading exams...
                </td>
              </tr>
            ) : exams.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                  No exams found.
                </td>
              </tr>
            ) : (
              exams.map((ex) => (
                <tr key={ex.id} className="hover:bg-[#172338]/40">
                  <td className="px-5 py-4">
                    <p className="font-bold text-white">
                      {ex.name} ({ex.short})
                    </p>
                    <p className="text-xs text-slate-400">{ex.subjects}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-300">{ex.category}</td>
                  <td className="px-5 py-4 text-slate-300">{ex.level}</td>
                  <td className="px-5 py-4 text-slate-300">
                    {ex.popular ? "Yes" : "No"}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                        ex.status === "published"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {ex.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(ex)}
                        className="p-2 rounded-lg border border-[#263449] text-slate-300 hover:border-blue-500 hover:text-blue-400"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ex.id)}
                        className="p-2 rounded-lg border border-[#263449] text-slate-300 hover:border-red-500 hover:text-red-400"
                      >
                        <Trash2 size={15} />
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
                {editingId ? "Edit Exam" : "Create Exam"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Exam Name
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Short Code
                  </label>
                  <input
                    required
                    value={form.short}
                    onChange={(e) => setForm({ ...form, short: e.target.value })}
                    placeholder="UPSC"
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  >
                    <option>Government</option>
                    <option>Engineering</option>
                    <option>Private & IT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Level
                  </label>
                  <input
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value })}
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="published">published</option>
                    <option value="draft">draft</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Subjects
                </label>
                <input
                  value={form.subjects}
                  onChange={(e) =>
                    setForm({ ...form, subjects: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <input
                  type="checkbox"
                  checked={form.popular}
                  onChange={(e) =>
                    setForm({ ...form, popular: e.target.checked })
                  }
                />
                Mark as Popular Exam
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#263449] px-4 py-2.5 text-sm font-bold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
                >
                  {saving ? "Saving..." : "Save Exam"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
