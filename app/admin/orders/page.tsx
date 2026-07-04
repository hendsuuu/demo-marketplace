"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Search, Download, Eye, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { Order, OrderStatus } from "@/types";
import { useDataStore } from "@/lib/store/data-store";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/admin/data-table";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { ProductThumb } from "@/components/shared/product-thumb";
import { GradientAvatar } from "@/components/shared/gradient-avatar";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import { formatIDR, formatDateTime } from "@/lib/format";

const STATUSES: OrderStatus[] = ["Waiting", "Paid", "Packing", "Shipping", "Delivered", "Cancelled"];

export default function AdminOrdersPage() {
  const orders = useDataStore((s) => s.orders);
  const updateOrderStatus = useDataStore((s) => s.updateOrderStatus);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [detail, setDetail] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    let list = orders;
    if (statusFilter !== "all") list = list.filter((o) => o.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((o) => o.code.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q));
    }
    return list;
  }, [orders, search, statusFilter]);

  const columns: ColumnDef<Order>[] = [
    { accessorKey: "code", header: "Invoice", cell: ({ getValue }) => <span className="font-medium text-heading">{getValue<string>()}</span> },
    {
      accessorKey: "customerName", header: "Pelanggan",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <GradientAvatar seed={row.original.customerId} name={row.original.customerName} className="h-7 w-7 text-[10px]" />
          <span className="text-sm">{row.original.customerName}</span>
        </div>
      ),
    },
    { id: "items", header: "Item", cell: ({ row }) => <span className="text-sm text-body">{row.original.items.length} produk</span> },
    { accessorKey: "createdAt", header: "Tanggal", cell: ({ getValue }) => <span className="text-sm text-body">{formatDateTime(getValue<string>())}</span> },
    { accessorKey: "paymentMethod", header: "Bayar", cell: ({ getValue }) => <span className="text-sm text-body">{getValue<string>()}</span> },
    { accessorKey: "status", header: "Status", cell: ({ getValue }) => <OrderStatusBadge status={getValue<OrderStatus>()} /> },
    { accessorKey: "total", header: "Total", cell: ({ getValue }) => <span className="font-semibold">{formatIDR(getValue<number>())}</span> },
    {
      id: "actions", header: "",
      cell: ({ row }) => (
        <Button variant="ghost" size="icon-sm" onClick={() => setDetail(row.original)}><Eye className="h-4 w-4" /></Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Pesanan" description={`${orders.length} total pesanan`}>
        <Button variant="secondary" className="gap-2" onClick={() => toast.success("Data pesanan diekspor ke CSV")}>
          <Download className="h-4 w-4" /> Export
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari invoice atau pelanggan..." className="pl-11" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Semua status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="Tidak ada pesanan" description="Belum ada pesanan yang cocok dengan filter." />
      ) : (
        <DataTable columns={columns} data={filtered} pageSize={10} />
      )}

      {/* Detail drawer */}
      <Sheet open={!!detail} onOpenChange={(v) => !v && setDetail(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          {detail && (
            <>
              <SheetHeader>
                <SheetTitle>Detail Pesanan</SheetTitle>
              </SheetHeader>
              <div className="space-y-5 p-6 pt-0">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-lg font-bold text-heading">{detail.code}</span>
                  <OrderStatusBadge status={detail.status} />
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase text-muted">Ubah Status</p>
                  <Select value={detail.status} onValueChange={(v) => { updateOrderStatus(detail.id, v as OrderStatus); setDetail({ ...detail, status: v as OrderStatus }); toast.success(`Status → ${v}`); }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>

                <Separator />

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase text-muted">Pelanggan</p>
                  <div className="flex items-center gap-3">
                    <GradientAvatar seed={detail.customerId} name={detail.customerName} className="h-10 w-10 text-xs" />
                    <div>
                      <div className="text-sm font-medium text-heading">{detail.customerName}</div>
                      <div className="text-xs text-muted">{detail.address.city}, {detail.address.province}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase text-muted">Produk</p>
                  <div className="space-y-3">
                    {detail.items.map((it, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <ProductThumb image={it.image} className="h-11 w-11 rounded-md" />
                        <div className="flex-1">
                          <div className="line-clamp-1 text-sm text-heading">{it.name}</div>
                          <div className="text-xs text-muted">{it.qty} × {formatIDR(it.price)}</div>
                        </div>
                        <span className="text-sm font-medium text-heading">{formatIDR(it.price * it.qty)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2 text-sm">
                  <Row label="Subtotal" value={formatIDR(detail.subtotal)} />
                  <Row label="Ongkir" value={formatIDR(detail.shipping)} />
                  {detail.discount > 0 && <Row label="Diskon" value={`- ${formatIDR(detail.discount)}`} />}
                  <Separator className="my-1" />
                  <div className="flex justify-between text-base"><span className="font-medium text-heading">Total</span><span className="font-bold text-heading">{formatIDR(detail.total)}</span></div>
                </div>

                <Button variant="secondary" className="w-full" onClick={() => toast.success("Invoice diunduh (PDF)")}>
                  <Download className="h-4 w-4" /> Unduh Invoice
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between"><span className="text-body">{label}</span><span className="font-medium text-heading">{value}</span></div>;
}
