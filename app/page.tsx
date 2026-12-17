"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Building2,
  ClipboardCheck,
  GraduationCap,
  MessageSquare,
  PlayCircle,
  Radio,
  Trophy,
  Users,
} from "lucide-react";
import AdminShell from "@/app/components/AdminShell";
import { adminRequest } from "@/lib/api";

interface DashboardData {
  overview: {
    users: { total: number; active: number };
    institutions?: { total: number; active: number; verified: number };
    courses: { total: number; published: number };
    exams: { total: number; published: number };
    mockTests: { total: number; published: number };
    videoClasses?: { total: number; published: number };
    liveSessions?: { total: number; liveNow: number };
    attempts: number;
    enrollments: number;
    contactMessages: { total: number; new: number };
    franchiseInquiries: { total: number; new: number };
  };
  recentUsers: Array<{
    id: number;
    name: string;
    email: string;
    role: string;
    status: string;
    created_at: string;
  }>;
  recentAttempts: Array<{
    id: number;
    score: number;
    total_marks: number;
    user_name: string;
    mock_test_title: string;
    submitted_at: string;
  }>;
  recentContacts: Array<{
    id: number;
    name: string;
    email: string;
    subject: string;
    status: string;
    created_at: string;
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminRequest<{ success: boolean; data: DashboardData }>("/admin/dashboard")
      .then((res) => setData(res.data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load dashboard.")
      );
  }, []);

  const stats = data
    ? [
        {
          label: "Total Users",
          value: data.overview.users.total,
          sub: `${data.overview.users.active} active`,
          icon: Users,
          href: "/users",
        },
        {
          label: "Courses",
          value: data.overview.courses.total,
          sub: `${data.overview.courses.published} published • ${data.overview.enrollments} enrollments`,
          icon: BookOpen,
          href: "/courses",
        },
        {
          label: "Exams",
          value: data.overview.exams.total,
          sub: `${data.overview.exams.published} published`,
          icon: GraduationCap,
          href: "/exams",
        },
        {
          label: "Mock Tests",
          value: data.overview.mockTests.total,
          sub: `${data.overview.attempts} total attempts`,
          icon: ClipboardCheck,
          href: "/mock-tests",
        },
        {
          label: "Institutions",
          value: data.overview.institutions?.total || 0,
          sub: `${data.overview.institutions?.verified || 0} verified`,
          icon: Building2,
          href: "/institutions",
        },
        {
          label: "Video Classes",
          value: data.overview.videoClasses?.total || 0,
          sub: `${data.overview.videoClasses?.published || 0} published`,
          icon: PlayCircle,
          href: "/classes",
        },
        {
          label: "Live Sessions",
          value: data.overview.liveSessions?.total || 0,
          sub: `${data.overview.liveSessions?.liveNow || 0} live now`,
          icon: Radio,
          href: "/live-sessions",
        },
        {
          label: "Inquiries",
          value:
            data.overview.contactMessages.total +
            data.overview.franchiseInquiries.total,
          sub: `${
            data.overview.contactMessages.new +
            data.overview.franchiseInquiries.new
          } unread`,
          icon: MessageSquare,
          href: "/inquiries",
        },
      ]
    : [];

  return (
    <AdminShell
      title="Dashboard Overview"
      subtitle="Live platform metrics from your MySQL database"
    >
      {error && (
        <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {!data ? (
        <p className="text-sm text-slate-400">Loading analytics...</p>
      ) : (
        <div className="space-y-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="rounded-2xl border border-[#263449] bg-[#111827] p-5 hover:border-blue-500/40 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">
                    {s.label}
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <s.icon size={18} />
                  </div>
                </div>
                <p className="text-3xl font-extrabold text-white mt-3">
                  {s.value}
                </p>
                <p className="text-xs text-slate-400 mt-1">{s.sub}</p>
              </Link>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <section className="rounded-2xl border border-[#263449] bg-[#111827] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-white flex items-center gap-2">
                  <Users size={17} className="text-blue-400" /> Recent Users
                </h2>
                <Link href="/users" className="text-xs font-bold text-blue-400">
                  View all
                </Link>
              </div>
              <div className="space-y-3">
                {data.recentUsers.length === 0 ? (
                  <p className="text-xs text-slate-400">No users yet.</p>
                ) : (
                  data.recentUsers.map((u) => (
                    <div
                      key={u.id}
                      className="rounded-xl border border-[#263449] bg-[#0B1020] p-3 flex items-center justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">
                          {u.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {u.email}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold uppercase px-2 py-1 rounded-md bg-blue-500/10 text-blue-400">
                        {u.role}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-[#263449] bg-[#111827] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-white flex items-center gap-2">
                  <Trophy size={17} className="text-amber-400" /> Recent Attempts
                </h2>
                <Link
                  href="/mock-tests"
                  className="text-xs font-bold text-blue-400"
                >
                  Manage tests
                </Link>
              </div>
              <div className="space-y-3">
                {data.recentAttempts.length === 0 ? (
                  <p className="text-xs text-slate-400">No attempts yet.</p>
                ) : (
                  data.recentAttempts.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-[#263449] bg-[#0B1020] p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">
                          {a.mock_test_title}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {a.user_name}
                        </p>
                      </div>
                      <span className="text-xs font-extrabold text-emerald-400 shrink-0">
                        {a.score}/{a.total_marks}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-[#263449] bg-[#111827] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-white flex items-center gap-2">
                  <MessageSquare size={17} className="text-emerald-400" /> Latest
                  Inquiries
                </h2>
                <Link
                  href="/inquiries"
                  className="text-xs font-bold text-blue-400"
                >
                  View all
                </Link>
              </div>
              <div className="space-y-3">
                {data.recentContacts.length === 0 ? (
                  <p className="text-xs text-slate-400">No inquiries yet.</p>
                ) : (
                  data.recentContacts.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-[#263449] bg-[#0B1020] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-white truncate">
                          {c.subject}
                        </p>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-300">
                          {c.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 truncate">
                        {c.name} ({c.email})
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
