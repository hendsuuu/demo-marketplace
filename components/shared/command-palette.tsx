"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  LayoutDashboard, Package, ShoppingCart, Users, Boxes, Megaphone,
  BarChart3, FileText, Bot, Settings, Home, Search, Sparkles, Truck, Factory,
} from "lucide-react";
import { useUIStore } from "@/lib/store/ui-store";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const GROUPS = [
  {
    heading: "Storefront",
    items: [
      { icon: Home, label: "Beranda", href: "/" },
      { icon: Search, label: "Cari Produk", href: "/search" },
      { icon: ShoppingCart, label: "Keranjang", href: "/cart" },
      { icon: FileText, label: "Riwayat Pesanan", href: "/orders" },
    ],
  },
  {
    heading: "Admin",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
      { icon: ShoppingCart, label: "Pesanan", href: "/admin/orders" },
      { icon: Package, label: "Produk", href: "/admin/products" },
      { icon: Users, label: "Pelanggan", href: "/admin/customers" },
      { icon: Boxes, label: "Inventaris", href: "/admin/inventory" },
      { icon: Truck, label: "Jasa Pengiriman", href: "/admin/shipping" },
      { icon: Factory, label: "Supplier", href: "/admin/suppliers" },
      { icon: Megaphone, label: "Marketing", href: "/admin/marketing" },
      { icon: BarChart3, label: "Analytics", href: "/admin/analytics" },
      { icon: FileText, label: "Laporan", href: "/admin/reports" },
      { icon: Bot, label: "AI Assistant", href: "/admin/assistant" },
      { icon: Settings, label: "Pengaturan", href: "/admin/settings" },
    ],
  },
  {
    heading: "Aksi AI",
    items: [
      { icon: Sparkles, label: "Tambahkan produk baru", href: "/admin/assistant?q=Tambahkan produk baru" },
      { icon: Sparkles, label: "Produk paling laris", href: "/admin/assistant?q=Produk paling laris" },
      { icon: Sparkles, label: "Analisa performa toko", href: "/admin/assistant?q=Analisa performa toko" },
    ],
  },
];

export function CommandPalette() {
  const { commandOpen, setCommandOpen, toggleCommand } = useUIStore();
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleCommand();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [toggleCommand]);

  const go = (href: string) => {
    setCommandOpen(false);
    router.push(href);
  };

  return (
    <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
      <DialogContent className="max-w-xl overflow-hidden p-0 gap-0">
        <Command
          className="[&_[cmdk-input]]:h-14"
          filter={(value, search) =>
            value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0
          }
        >
          <div className="flex items-center gap-3 border-b border-border px-5">
            <Search className="h-5 w-5 text-muted" />
            <Command.Input
              autoFocus
              placeholder="Cari halaman atau ketik perintah AI..."
              className="h-14 w-full bg-transparent text-sm text-heading outline-none placeholder:text-muted"
            />
            <kbd className="hidden rounded-sm border border-border px-1.5 py-0.5 text-[10px] text-muted sm:block">
              ESC
            </kbd>
          </div>
          <Command.List className="max-h-[60vh] overflow-y-auto p-2">
            <Command.Empty className="py-10 text-center text-sm text-body">
              Tidak ada hasil ditemukan.
            </Command.Empty>
            {GROUPS.map((group) => (
              <Command.Group
                key={group.heading}
                heading={group.heading}
                className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-muted"
              >
                {group.items.map((item) => (
                  <Command.Item
                    key={item.href}
                    value={item.label}
                    onSelect={() => go(item.href)}
                    className="flex cursor-pointer items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-heading aria-selected:bg-surface-2"
                  >
                    <item.icon className="h-4 w-4 text-body" />
                    {item.label}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
