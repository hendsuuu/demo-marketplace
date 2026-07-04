import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label, value, delta, icon: Icon, tint = "primary", hint,
}: {
  label: string;
  value: string;
  delta?: number;
  icon: LucideIcon;
  tint?: "primary" | "blue" | "orange" | "violet" | "pink";
  hint?: string;
}) {
  const tints: Record<string, string> = {
    primary: "bg-primary-soft text-primary",
    blue: "bg-[color-mix(in_srgb,#3b82f6_14%,transparent)] text-info",
    orange: "bg-sale-soft text-sale",
    violet: "bg-[color-mix(in_srgb,#a78bfa_16%,transparent)] text-[#8b5cf6]",
    pink: "bg-[color-mix(in_srgb,#ec4899_14%,transparent)] text-[#ec4899]",
  };
  const up = (delta ?? 0) >= 0;

  return (
    <div className="rounded-md border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)]">
      <div className="flex items-start justify-between">
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-md", tints[tint])}>
          <Icon className="h-5 w-5" />
        </span>
        {delta !== undefined && (
          <span className={cn(
            "flex items-center gap-0.5 rounded-pill px-2 py-1 text-xs font-semibold",
            up ? "bg-[color-mix(in_srgb,var(--success)_14%,transparent)] text-success"
               : "bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] text-danger"
          )}>
            {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="mt-4">
        <div className="text-2xl font-bold text-heading">{value}</div>
        <div className="mt-1 text-sm text-body">{label}</div>
        {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
      </div>
    </div>
  );
}
