import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface/50 px-6 py-16 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-pill bg-surface-2 text-body">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-heading">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-body">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
