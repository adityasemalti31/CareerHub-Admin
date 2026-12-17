"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Shield, Trash2 } from "lucide-react";
import AdminShell from "@/app/components/AdminShell";
import { adminRequest, type AdminUser } from "@/lib/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const q = search.trim()
        ? `?limit=100&search=${encodeURIComponent(search.trim())}`
        : "?limit=100";
      const res = await adminRequest<{ success: boolean; data: AdminUser[] }>(
        `/admin/users${q}`
      );
      setUsers(res.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const updateUserField = async (
    id: number,
    patch: Partial<{ role: string; status: string }>
  ) => {
    try {
      setError("");
      await adminRequest(`/admin/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const deleteUser = async (id: number) => {
    if (!confirm("Delete this user account?")) return;
    try {
      setError("");
      await adminRequest(`/admin/users/${id}`, { method: "DELETE" });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <AdminShell
      title="Users Management"
      subtitle="Manage student & admin roles and account access"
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
          placeholder="Search users by name or email..."
          className="w-full rounded-xl border border-[#263449] bg-[#111827] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

      <div className="rounded-2xl border border-[#263449] bg-[#111827] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#263449] text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-4">User</th>
              <th className="px-5 py-4">Role</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#263449]">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-[#172338]/40">
                  <td className="px-5 py-4">
                    <p className="font-bold text-white flex items-center gap-2">
                      {u.name}
                      {u.role === "admin" && (
                        <Shield size={14} className="text-blue-400" />
                      )}
                    </p>
                    <p className="text-xs text-slate-400">{u.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        updateUserField(u.id, { role: e.target.value })
                      }
                      className="rounded-lg border border-[#263449] bg-[#0B1020] px-2.5 py-1.5 text-xs font-bold text-white"
                    >
                      <option value="student">student</option>
                      <option value="institution">institution</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={u.status}
                      onChange={(e) =>
                        updateUserField(u.id, { status: e.target.value })
                      }
                      className={`rounded-lg border border-[#263449] bg-[#0B1020] px-2.5 py-1.5 text-xs font-bold ${
                        u.status === "active"
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      <option value="active">active</option>
                      <option value="blocked">blocked</option>
                    </select>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => deleteUser(u.id)}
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
    </AdminShell>
  );
}
