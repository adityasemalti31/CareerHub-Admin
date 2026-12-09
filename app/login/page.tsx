"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, LockKeyhole, Mail, ArrowRight } from "lucide-react";
import { adminRequest, saveAdminSession, type AdminUser } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      setSubmitting(true);
      const res = await adminRequest<{
        success: boolean;
        token: string;
        user: AdminUser;
      }>("/auth/login", {
        method: "POST",
        token: null,
        body: JSON.stringify({ email, password, rememberMe: true }),
      });

      if (res.user.role !== "admin") {
        setError("Access denied. This account does not have admin privileges.");
        return;
      }

      saveAdminSession(res.token, res.user);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0B1020] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#263449] bg-[#111827] p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/25">
            <GraduationCap size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white">
              Career<span className="text-blue-400">Hub</span> Admin
            </h1>
            <p className="text-xs text-slate-400">Sign in to manage platform</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-2">
              Admin Email
            </label>
            <div className="relative">
              <Mail
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@careerhub.com"
                className="w-full rounded-xl border border-[#263449] bg-[#0B1020] py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-2">
              Password
            </label>
            <div className="relative">
              <LockKeyhole
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-[#263449] bg-[#0B1020] py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-semibold text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            {submitting ? "Signing In..." : "Sign In to Admin Panel"}
            <ArrowRight size={17} />
          </button>
        </form>
      </div>
    </main>
  );
}
