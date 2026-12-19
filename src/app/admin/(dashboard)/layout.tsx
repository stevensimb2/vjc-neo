import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  FileText,
  LayoutDashboard,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import AdminTopBar from "@/components/admin/AdminTopBar";

export const dynamic = "force-dynamic";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/articles", label: "Articles", icon: FileText },
  { href: "/admin/leads-finder", label: "Leads Finder", icon: Search },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-[#0F172A]">
      <aside className="w-64 shrink-0 bg-[#0F172A] text-white flex flex-col border-r border-slate-800">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-800">
          <div className="relative h-9 w-9 overflow-hidden rounded-lg bg-[#1B0D8E] ring-1 ring-white/15 shrink-0">
            <Image
              src="/logo-vjc.png"
              alt="VJC Logo"
              fill
              sizes="36px"
              className="object-cover"
              priority
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight truncate">
              Vens Jaya Computindo
            </p>
            <p className="text-xs text-[#0EA5E9] font-medium">VJC Admin</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Admin navigation">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-[#1B0D8E] hover:text-white"
            >
              <Icon className="h-4 w-4 text-[#0EA5E9] shrink-0" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-slate-800 text-xs text-slate-400">
          <p className="font-medium text-slate-300">Support WA</p>
          <a
            href="https://wa.me/6285173038819"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#10B981] hover:underline"
          >
            +62 851 7303 8819
          </a>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <span className="text-sm font-semibold text-[#1B0D8E]">
            Vens Jaya Computindo — Admin Console
          </span>
          <Link
            href="/"
            className="text-xs font-medium text-slate-600 hover:text-[#1B0D8E] transition"
          >
            View Website
          </Link>
        </header>
        <main className="flex-1 p-6">
          <AdminTopBar email={session.email} />
          {children}
        </main>
      </div>
    </div>
  );
}
