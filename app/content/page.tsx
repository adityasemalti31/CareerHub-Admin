"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, X } from "lucide-react";
import AdminShell from "@/app/components/AdminShell";
import { adminRequest } from "@/lib/api";

interface CurrentAffairItem {
  id: number;
  title: string;
  category: string;
  summary: string;
  content: string;
  published_date: string;
  status: string;
}

interface StudyMaterialItem {
  id: number;
  title: string;
  type: string;
  exam_category: string;
  subject: string;
  description: string;
  resource_url: string;
  status: string;
}

export default function AdminContentPage() {
  const [tab, setTab] = useState<"affairs" | "materials">("affairs");
  const [affairs, setAffairs] = useState<CurrentAffairItem[]>([]);
  const [materials, setMaterials] = useState<StudyMaterialItem[]>([]);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [affairForm, setAffairForm] = useState({
    title: "",
    category: "National",
    summary: "",
    content: "",
    status: "published",
  });

  const [materialForm, setMaterialForm] = useState({
    title: "",
    type: "Notes",
    examCategory: "UPSC",
    subject: "",
    description: "",
    resourceUrl: "",
    status: "published",
  });

  const loadData = useCallback(async () => {
    try {
      const [aRes, mRes] = await Promise.all([
        adminRequest<{ success: boolean; data: CurrentAffairItem[] }>(
          "/admin/current-affairs?limit=100"
        ),
        adminRequest<{ success: boolean; data: StudyMaterialItem[] }>(
          "/admin/study-materials?limit=100"
        ),
      ]);
      setAffairs(aRes.data || []);
      setMaterials(mRes.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load content.");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveAffair = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest("/admin/current-affairs", {
        method: "POST",
        body: JSON.stringify(affairForm),
      });
      setModalOpen(false);
      setAffairForm({
        title: "",
        category: "National",
        summary: "",
        content: "",
        status: "published",
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save article.");
    }
  };

  const handleSaveMaterial = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest("/admin/study-materials", {
        method: "POST",
        body: JSON.stringify(materialForm),
      });
      setModalOpen(false);
      setMaterialForm({
        title: "",
        type: "Notes",
        examCategory: "UPSC",
        subject: "",
        description: "",
        resourceUrl: "",
        status: "published",
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save material.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this item?")) return;
    try {
      await adminRequest(
        tab === "affairs"
          ? `/admin/current-affairs/${id}`
          : `/admin/study-materials/${id}`,
        { method: "DELETE" }
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <AdminShell
      title="Content & Study Materials"
      subtitle="Manage Daily Current Affairs, Syllabi, Notes, and PDFs"
      actions={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
        >
          <Plus size={17} /> Add {tab === "affairs" ? "Article" : "Material"}
        </button>
      }
    >
      {error && (
        <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="flex gap-3 mb-6">
        <button
          type="button"
          onClick={() => setTab("affairs")}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold ${
            tab === "affairs"
              ? "bg-blue-600 text-white"
              : "border border-[#263449] bg-[#111827] text-slate-300"
          }`}
        >
          Current Affairs ({affairs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("materials")}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold ${
            tab === "materials"
              ? "bg-blue-600 text-white"
              : "border border-[#263449] bg-[#111827] text-slate-300"
          }`}
        >
          Study Materials ({materials.length})
        </button>
      </div>

      <div className="space-y-3">
        {tab === "affairs"
          ? affairs.map((a) => (
              <div
                key={a.id}
                className="rounded-2xl border border-[#263449] bg-[#111827] p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-bold text-blue-400 uppercase">
                    {a.category} • {String(a.published_date).slice(0, 10)}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1">
                    {a.title}
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">{a.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(a.id)}
                  className="p-2 rounded-lg border border-[#263449] text-slate-400 hover:border-red-500 hover:text-red-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          : materials.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-[#263449] bg-[#111827] p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-bold text-blue-400 uppercase">
                    {m.type} • {m.exam_category}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1">
                    {m.title}
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">{m.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(m.id)}
                  className="p-2 rounded-lg border border-[#263449] text-slate-400 hover:border-red-500 hover:text-red-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl border border-[#263449] bg-[#111827] p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-white">
                {tab === "affairs"
                  ? "Publish Current Affair"
                  : "Add Study Material"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {tab === "affairs" ? (
              <form onSubmit={handleSaveAffair} className="space-y-4">
                <input
                  required
                  placeholder="Article Title"
                  value={affairForm.title}
                  onChange={(e) =>
                    setAffairForm({ ...affairForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  required
                  placeholder="Category (National, International, Economy)"
                  value={affairForm.category}
                  onChange={(e) =>
                    setAffairForm({ ...affairForm, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Summary"
                  value={affairForm.summary}
                  onChange={(e) =>
                    setAffairForm({ ...affairForm, summary: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Full Content"
                  value={affairForm.content}
                  onChange={(e) =>
                    setAffairForm({ ...affairForm, content: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-500"
                >
                  Save Article
                </button>
              </form>
            ) : (
              <form onSubmit={handleSaveMaterial} className="space-y-4">
                <input
                  required
                  placeholder="Material Title"
                  value={materialForm.title}
                  onChange={(e) =>
                    setMaterialForm({ ...materialForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <select
                    value={materialForm.type}
                    onChange={(e) =>
                      setMaterialForm({ ...materialForm, type: e.target.value })
                    }
                    className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  >
                    <option>Syllabus</option>
                    <option>Notes</option>
                    <option>PDF</option>
                    <option>Video Class</option>
                    <option>Blog</option>
                  </select>
                  <input
                    required
                    placeholder="Exam Category (e.g. UPSC, SSC)"
                    value={materialForm.examCategory}
                    onChange={(e) =>
                      setMaterialForm({
                        ...materialForm,
                        examCategory: e.target.value,
                      })
                    }
                    className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <input
                  placeholder="Resource URL"
                  value={materialForm.resourceUrl}
                  onChange={(e) =>
                    setMaterialForm({
                      ...materialForm,
                      resourceUrl: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Description"
                  value={materialForm.description}
                  onChange={(e) =>
                    setMaterialForm({
                      ...materialForm,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-500"
                >
                  Save Material
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
