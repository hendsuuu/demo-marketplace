import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/",
  className,
  compact = false,
}: {
  href?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5 group", className)}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary shadow-sm transition-transform group-hover:scale-105">
        <span className="text-lg font-bold font-heading">Y</span>
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-sale ring-2 ring-surface" />
      </span>
      {!compact && (
        <span className="whitespace-nowrap text-xl font-bold font-heading text-heading tracking-tight">
          Your Marketplace
        </span>
      )}
    </Link>
  );
}
