"use client";

import Link from "next/link";
import { Menu, Search, Bell, Command } from "lucide-react";
import { SidebarContent } from "./sidebar";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { GradientAvatar } from "@/components/shared/gradient-avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useUIStore } from "@/lib/store/ui-store";
import { notifications } from "@/lib/mock/misc";
import { timeAgo } from "@/lib/format";

export function Topbar() {
  const toggleCommand = useUIStore((s) => s.toggleCommand);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 border-b border-border glass">
      <div className="flex h-[72px] items-center gap-3 px-4 lg:px-6">
        {/* mobile sidebar */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetHeader className="sr-only"><SheetTitle>Menu</SheetTitle></SheetHeader>
            <SidebarContent />
          </SheetContent>
        </Sheet>

        <button
          onClick={toggleCommand}
          className="flex h-11 max-w-md flex-1 items-center gap-3 rounded-pill border border-border bg-surface px-5 text-sm text-muted transition hover:border-primary/30"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Cari apa saja...</span>
          <kbd className="hidden items-center gap-1 rounded-pill border border-border bg-surface-2 px-2 py-0.5 text-[10px] sm:flex">
            <Command className="h-3 w-3" />K
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="relative flex h-11 w-11 items-center justify-center rounded-pill border border-border bg-surface-2 text-heading transition hover:bg-surface-2/60">
                <Bell className="h-5 w-5" />
                {unread > 0 && (
                  <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-sale ring-2 ring-surface" />
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Notifikasi ({unread} baru)</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.slice(0, 5).map((n) => (
                <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-0.5 py-2.5">
                  <span className="text-sm font-medium text-heading">{n.title}</span>
                  <span className="text-xs text-body">{n.message}</span>
                  <span className="text-[10px] text-muted">{timeAgo(n.time)}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-pill p-0.5 pr-3 transition hover:bg-surface-2">
                <GradientAvatar seed="admin-user" name="Admin" className="h-10 w-10 text-sm" />
                <div className="hidden text-left sm:block">
                  <div className="text-sm font-medium text-heading">Admin</div>
                  <div className="text-xs text-muted">Owner</div>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel>Akun Saya</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profil</DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/admin/settings">Pengaturan</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/">Lihat Storefront</Link></DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-danger">Keluar</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
