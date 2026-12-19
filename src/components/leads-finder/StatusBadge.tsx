import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { OutreachEmailStatusType } from "@/components/leads-finder/constants";

interface StatusBadgeProps {
  status: OutreachEmailStatusType;
}

const STATUS_STYLES: Record<
  OutreachEmailStatusType,
  {
    label: string;
    className: string;
    icon: typeof Clock;
  }
> = {
  PENDING: {
    label: "PENDING",
    className: "bg-slate-100 text-slate-700 border-slate-200",
    icon: Clock,
  },
  SENT: {
    label: "SENT",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  FAILED: {
    label: "FAILED",
    className: "bg-rose-50 text-rose-700 border-rose-200",
    icon: XCircle,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = STATUS_STYLES[status] ?? STATUS_STYLES.PENDING;
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${meta.className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {meta.label}
    </span>
  );
}
