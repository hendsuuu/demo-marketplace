"use client";

import { useState } from "react";
import Link from "next/link";
import { Package, ChevronRight, Truck } from "lucide-react";
import { useMyOrdersStore } from "@/lib/store/orders-store";
import { useHydrated } from "@/lib/use-hydrated";
import { ProductThumb } from "@/components/shared/product-thumb";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { formatIDR, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const TABS: (OrderStatus | "Semua")[] = [
  "Semua", "Waiting", "Paid", "Packing", "Shipping", "Delivered", "Cancelled",
];
const TAB_LABEL: Record<string, string> = {
  Semua: "Semua", Waiting: "Menunggu", Paid: "Dibayar", Packing: "Dikemas",
  Shipping: "Dikirim", Delivered: "Selesai", Cancelled: "Batal",
};

export default function OrdersPage() {
  const hydrated = useHydrated();
  const myOrders = useMyOrdersStore((s) => s.myOrders);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Semua");

  const filtered = tab === "Semua" ? myOrders : myOrders.filter((o) => o.status === tab);

  if (!hydrated) {
    return <div className="container-page py-8 space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>;
  }

  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-2xl font-bold text-heading">Pesanan Saya</h1>

      <div className="mb-6 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((t) => {
          const count = t === "Semua" ? myOrders.length : myOrders.filter((o) => o.status === t).length;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-pill px-4 py-2 text-sm font-medium transition",
                tab === t ? "bg-primary text-on-primary" : "bg-surface-2 text-body hover:text-heading"
              )}
            >
              {TAB_LABEL[t]}
              <span className={cn("rounded-pill px-1.5 text-xs", tab === t ? "bg-white/20" : "bg-surface")}>{count}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Belum ada pesanan"
          description="Pesanan yang kamu buat akan muncul di sini."
          action={<Link href="/search"><Button>Mulai Belanja</Button></Link>}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((o) => (
            <div key={o.id} className="rounded-md border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary-soft text-primary"><Package className="h-4 w-4" /></span>
                  <div>
                    <div className="text-sm font-semibold text-heading">{o.code}</div>
                    <div className="text-xs text-muted">{formatDateTime(o.createdAt)}</div>
                  </div>
                </div>
                <OrderStatusBadge status={o.status} />
              </div>

              <Separator className="my-4" />

              <div className="space-y-3">
                {o.items.slice(0, 2).map((it, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <ProductThumb image={it.image} className="h-12 w-12 shrink-0 rounded-md" />
                    <div className="flex-1">
                      <div className="line-clamp-1 text-sm text-heading">{it.name}</div>
                      <div className="text-xs text-muted">{it.qty} × {formatIDR(it.price)}</div>
                    </div>
                  </div>
                ))}
                {o.items.length > 2 && <p className="text-xs text-muted">+{o.items.length - 2} produk lainnya</p>}
              </div>

              <Separator className="my-4" />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <Truck className="h-3.5 w-3.5" /> {o.courier} · {o.paymentMethod}
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm">
                    <span className="text-muted">Total: </span>
                    <span className="font-bold text-heading">{formatIDR(o.total)}</span>
                  </div>
                  <Button variant="secondary" size="sm" className="gap-1">
                    Detail <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
