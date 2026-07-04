"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ADMIN_NAV } from "./sidebar-nav";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center border-b border-border px-6">
        <Logo href="/admin" />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 no-scrollbar">
        {ADMIN_NAV.map((group) => (
          <div key={group.section} className="mb-6">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-muted">
              {group.section}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all",
                      active
                        ? "bg-primary text-on-primary shadow-sm"
                        : "text-body hover:bg-surface-2 hover:text-heading",
                      "highlight" in item && item.highlight && !active &&
                        "text-primary"
                    )}
                  >
                    <item.icon className="h-4.5 w-4.5 shrink-0" style={{ width: 18, height: 18 }} />
                    <span className="flex-1">{item.label}</span>
                    {"badge" in item && item.badge && (
                      <Badge variant={active ? "secondary" : "default"} className="h-5 px-1.5 text-[10px]">
                        {item.badge}
                      </Badge>
                    )}
                    {"highlight" in item && item.highlight && (
                      <Sparkles className={cn("h-3.5 w-3.5", active ? "text-on-primary" : "text-primary")} />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md bg-surface-2 px-3 py-2.5 text-sm text-body transition hover:text-heading"
        >
          ← Kembali ke Storefront
        </Link>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block">
      <div className="sticky top-0 h-screen">
        <SidebarContent />
      </div>
    </aside>
  );
}
