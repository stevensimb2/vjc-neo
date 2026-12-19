"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck, Loader2 } from "lucide-react";

interface AdminTopBarProps {
  email: string;
}

export default function AdminTopBar({ email }: AdminTopBarProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
      <div className="flex items-center gap-2 text-xs text-slate-600">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#10B981]/10 text-[#10B981]">
          <ShieldCheck className="h-3.5 w-3.5" />
        </span>
        <span>Masuk sebagai</span>
        <span className="font-semibold text-[#0F172A]">{email}</span>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
      >
        {loggingOut ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <LogOut className="h-3.5 w-3.5" />
        )}
        <span>Keluar</span>
      </button>
    </div>
  );
}
