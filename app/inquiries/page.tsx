"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import AdminShell from "@/app/components/AdminShell";
import { adminRequest } from "@/lib/api";

interface ContactItem {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

interface FranchiseItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  investment_budget: string;
  message: string;
  status: string;
  created_at: string;
}

export default function AdminInquiriesPage() {
  const [tab, setTab] = useState<"contact" | "franchise">("contact");
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [franchises, setFranchises] = useState<FranchiseItem[]>([]);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [cRes, fRes] = await Promise.all([
        adminRequest<{ success: boolean; data: ContactItem[] }>(
          "/admin/inquiries/contact?limit=100"
        ),
        adminRequest<{ success: boolean; data: FranchiseItem[] }>(
          "/admin/inquiries/franchise?limit=100"
        ),
      ]);
      setContacts(cRes.data || []);
      setFranchises(fRes.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load inquiries."
      );
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateStatus = async (id: number, status: string) => {
    try {
      await adminRequest(`/admin/inquiries/${tab}/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed.");
    }
  };

  const deleteInquiry = async (id: number) => {
    if (!confirm("Delete this inquiry?")) return;
    try {
      await adminRequest(`/admin/inquiries/${tab}/${id}`, { method: "DELETE" });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <AdminShell
      title="Inquiries Management"
      subtitle="Review and resolve Contact Messages and Franchise Applications"
    >
      {error && (
        <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="flex gap-3 mb-6">
        <button
          type="button"
          onClick={() => setTab("contact")}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold ${
            tab === "contact"
              ? "bg-blue-600 text-white"
              : "border border-[#263449] bg-[#111827] text-slate-300"
          }`}
        >
          Contact Messages ({contacts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("franchise")}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold ${
            tab === "franchise"
              ? "bg-blue-600 text-white"
              : "border border-[#263449] bg-[#111827] text-slate-300"
          }`}
        >
          Franchise Inquiries ({franchises.length})
        </button>
      </div>

      <div className="space-y-4">
        {tab === "contact" ? (
          contacts.length === 0 ? (
            <p className="text-sm text-slate-400">No contact messages yet.</p>
          ) : (
            contacts.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-[#263449] bg-[#111827] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-bold text-white">{c.subject}</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {c.name} ({c.email})
                  </p>
                  <p className="text-sm text-slate-300 mt-2">{c.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={c.status}
                    onChange={(e) => updateStatus(c.id, e.target.value)}
                    className="rounded-xl border border-[#263449] bg-[#0B1020] px-3 py-2 text-xs font-bold text-white"
                  >
                    <option value="new">new</option>
                    <option value="in_progress">in_progress</option>
                    <option value="resolved">resolved</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteInquiry(c.id)}
                    className="p-2 rounded-lg border border-[#263449] text-slate-400 hover:border-red-500 hover:text-red-400"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )
        ) : franchises.length === 0 ? (
          <p className="text-sm text-slate-400">No franchise inquiries yet.</p>
        ) : (
          franchises.map((f) => (
            <div
              key={f.id}
              className="rounded-2xl border border-[#263449] bg-[#111827] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-bold text-white">
                  {f.name} — {f.city}
                  {f.state ? `, ${f.state}` : ""}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {f.email} • {f.phone}
                  {f.investment_budget ? ` • Budget: ${f.investment_budget}` : ""}
                </p>
                {f.message && (
                  <p className="text-sm text-slate-300 mt-2">{f.message}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={f.status}
                  onChange={(e) => updateStatus(f.id, e.target.value)}
                  className="rounded-xl border border-[#263449] bg-[#0B1020] px-3 py-2 text-xs font-bold text-white"
                >
                  <option value="new">new</option>
                  <option value="contacted">contacted</option>
                  <option value="approved">approved</option>
                  <option value="rejected">rejected</option>
                </select>
                <button
                  type="button"
                  onClick={() => deleteInquiry(f.id)}
                  className="p-2 rounded-lg border border-[#263449] text-slate-400 hover:border-red-500 hover:text-red-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
