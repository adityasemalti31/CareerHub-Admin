"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Building2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlayCircle,
  Radio,
  Users,
  X,
} from "lucide-react";
import {
  adminRequest,
  clearAdminSession,
  getAdminToken,
  getAdminUser,
  saveAdminSession,
  type AdminUser,
} from "@/lib/api";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Institutions", href: "/institutions", icon: Building2 },
  { label: "Video Classes", href: "/classes", icon: PlayCircle },
  { label: "Live Sessions", href: "/live-sessions", icon: Radio },
  { label: "Courses", href: "/courses", icon: BookOpen },
  { label: "Exams", href: "/exams", icon: GraduationCap },
  { label: "Mock Tests", href: "/mock-tests", icon: ClipboardCheck },
  { label: "Users", href: "/users", icon: Users },
  { label: "Content", href: "/content", icon: FileText },
  { label: "Inquiries", href: "/inquiries", icon: MessageSquare },
];

export default function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const token = getAdminToken();
    const cached = getAdminUser();
    if (!token) {
      router.replace("/login");
      return;
    }
    if (cached) setAdmin(cached);

    adminRequest<{ success: boolean; user: AdminUser }>("/auth/me", { token })
      .then((res) => {
        if (res.user.role !== "admin") {
          clearAdminSession();
          router.replace("/login");
          return;
        }
        saveAdminSession(token, res.user);
        setAdmin(res.user);
      })
      .catch(() => {
        clearAdminSession();
        router.replace("/login");
      })
      .finally(() => setChecking(false));
  }, [router]);

  const handleLogout = () => {
    clearAdminSession();
    router.push("/login");
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#0B1020] flex items-center justify-center text-sm text-slate-400">
        Verifying admin session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1020] text-slate-100 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#111827] border-r border-[#263449] flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-[#263449]">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/25">
              <GraduationCap size={22} className="text-white" />
            </div>
            <div>
              <p className="text-base font-extrabold text-white tracking-tight">
                Career<span className="text-blue-400">Hub</span>
              </p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-blue-400">
                Super Admin LMS
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : "text-slate-300 hover:bg-[#172338] hover:text-white"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#263449]">
          <div className="mb-3 px-2">
            <p className="text-xs font-bold text-white truncate">
              {admin?.name || "Admin"}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {admin?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#263449] bg-[#0B1020] py-2.5 text-xs font-bold text-slate-300 hover:border-red-500/40 hover:text-red-400 transition"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-[#0B1020]/90 backdrop-blur-xl border-b border-[#263449] px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#263449] bg-[#111827] text-slate-300"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-slate-400 mt-0.5 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
