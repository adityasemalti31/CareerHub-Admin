"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Plus, Search, Trash2, X } from "lucide-react";
import AdminShell from "@/app/components/AdminShell";
import { adminRequest } from "@/lib/api";

interface InstitutionRow {
  id: number;
  name: string;
  slug: string;
  code: string;
  email: string;
  city: string;
  plan: string;
  status: string;
  is_verified: number;
  max_students: number;
  students_count: number;
  classes_count: number;
}

export default function AdminInstitutionsPage() {
  const [institutions, setInstitutions] = useState<InstitutionRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    plan: "pro",
    maxStudents: 500,
    isVerified: true,
  });

  const loadInstitutions = useCallback(async () => {
    try {
      setLoading(true);
      const q = search.trim()
        ? `?limit=100&search=${encodeURIComponent(search.trim())}`
        : "?limit=100";
      const res = await adminRequest<{
        success: boolean;
        data: InstitutionRow[];
      }>(`/admin/institutions${q}`);
      setInstitutions(res.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load institutions."
      );
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadInstitutions();
  }, [loadInstitutions]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      await adminRequest("/admin/institutions", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setModalOpen(false);
      setForm({
        name: "",
        email: "",
        phone: "",
        city: "",
        plan: "pro",
        maxStudents: 500,
        isVerified: true,
      });
      await loadInstitutions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create institution."
      );
    }
  };

  const updateInstitution = async (
    id: number,
    patch: Partial<{ plan: string; status: string; isVerified: boolean }>
  ) => {
    try {
      await adminRequest(`/admin/institutions/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      await loadInstitutions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const deleteInstitution = async (id: number) => {
    if (!confirm("Delete this institution tenant?")) return;
    try {
      await adminRequest(`/admin/institutions/${id}`, { method: "DELETE" });
      await loadInstitutions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <AdminShell
      title="Institutions (SaaS Tenants)"
      subtitle="Manage partner academies, subscription plans, invite codes, and verification"
      actions={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
        >
          <Plus size={17} /> Add Institution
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
          placeholder="Search institutions by name, code, city..."
          className="w-full rounded-xl border border-[#263449] bg-[#111827] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

      <div className="rounded-2xl border border-[#263449] bg-[#111827] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#263449] text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-4">Institution</th>
              <th className="px-5 py-4">Invite Code</th>
              <th className="px-5 py-4">Students / Classes</th>
              <th className="px-5 py-4">SaaS Plan</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Verified</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#263449]">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                  Loading institutions...
                </td>
              </tr>
            ) : institutions.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                  No institutions registered yet.
                </td>
              </tr>
            ) : (
              institutions.map((inst) => (
                <tr key={inst.id} className="hover:bg-[#172338]/40">
                  <td className="px-5 py-4">
                    <p className="font-bold text-white">{inst.name}</p>
                    <p className="text-xs text-slate-400">
                      {inst.email} {inst.city ? `• ${inst.city}` : ""}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 rounded-md bg-blue-500/10 text-blue-300 font-bold text-xs">
                      {inst.code}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-300 text-xs">
                    {inst.students_count} students • {inst.classes_count} classes
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={inst.plan}
                      onChange={(e) =>
                        updateInstitution(inst.id, { plan: e.target.value })
                      }
                      className="rounded-lg border border-[#263449] bg-[#0B1020] px-2.5 py-1.5 text-xs font-bold text-white"
                    >
                      <option value="free">free</option>
                      <option value="pro">pro</option>
                      <option value="enterprise">enterprise</option>
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={inst.status}
                      onChange={(e) =>
                        updateInstitution(inst.id, { status: e.target.value })
                      }
                      className="rounded-lg border border-[#263449] bg-[#0B1020] px-2.5 py-1.5 text-xs font-bold text-white"
                    >
                      <option value="active">active</option>
                      <option value="pending">pending</option>
                      <option value="suspended">suspended</option>
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() =>
                        updateInstitution(inst.id, {
                          isVerified: !Boolean(inst.is_verified),
                        })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold ${
                        inst.is_verified
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-slate-700/40 text-slate-400"
                      }`}
                    >
                      <CheckCircle2 size={13} />
                      {inst.is_verified ? "Verified" : "Unverified"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => deleteInstitution(inst.id)}
                      className="p-2 rounded-lg border border-[#263449] text-slate-300 hover:border-red-500 hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#263449] bg-[#111827] p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-white">
                Add SaaS Institution
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <input
                required
                placeholder="Institution Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="email"
                required
                placeholder="Official Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
                <select
                  value={form.plan}
                  onChange={(e) => setForm({ ...form, plan: e.target.value })}
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="free">Free Plan</option>
                  <option value="pro">Pro Plan</option>
                  <option value="enterprise">Enterprise Plan</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-500"
              >
                Create Institution
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
