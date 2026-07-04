"use client";

import { useMemo } from "react";
import { AlertTriangle, PackageX, Warehouse as WarehouseIcon, Truck } from "lucide-react";
import { useDataStore } from "@/lib/store/data-store";
import { suppliers, warehouses } from "@/lib/mock/misc";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { ChartCard } from "@/components/admin/charts";
import { ProductThumb } from "@/components/shared/product-thumb";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function InventoryPage() {
  const products = useDataStore((s) => s.products);

  const { low, out } = useMemo(() => ({
    low: products.filter((p) => p.stock > 0 && p.stock <= 10),
    out: products.filter((p) => p.stock === 0),
  }), [products]);

  const totalUnits = products.reduce((s, p) => s + p.stock, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Inventaris" description="Pantau stok, gudang, dan supplier" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Unit Stok" value={formatNumber(totalUnits)} icon={WarehouseIcon} tint="primary" />
        <StatCard label="Stok Menipis" value={formatNumber(low.length)} icon={AlertTriangle} tint="orange" hint="≤ 10 unit" />
        <StatCard label="Stok Habis" value={formatNumber(out.length)} icon={PackageX} tint="pink" />
        <StatCard label="Supplier Aktif" value={formatNumber(suppliers.length)} icon={Truck} tint="blue" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Low stock */}
        <ChartCard title="Stok Menipis" subtitle="Perlu segera restock">
          <div className="space-y-3">
            {low.slice(0, 6).map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <ProductThumb image={p.image} className="h-10 w-10 rounded-md" />
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-1 text-sm font-medium text-heading">{p.name}</div>
                  <div className="text-xs text-muted">{p.sku}</div>
                </div>
                <Badge variant="warning">Sisa {p.stock}</Badge>
              </div>
            ))}
            {low.length === 0 && <p className="py-6 text-center text-sm text-body">Semua stok aman ✓</p>}
          </div>
        </ChartCard>

        {/* Out of stock */}
        <ChartCard title="Stok Habis" subtitle="Tidak tersedia untuk dijual">
          <div className="space-y-3">
            {out.slice(0, 6).map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <ProductThumb image={p.image} className="h-10 w-10 rounded-md opacity-60" />
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-1 text-sm font-medium text-heading">{p.name}</div>
                  <div className="text-xs text-muted">{p.sku}</div>
                </div>
                <Badge variant="danger">Habis</Badge>
              </div>
            ))}
            {out.length === 0 && <p className="py-6 text-center text-sm text-body">Tidak ada yang habis ✓</p>}
          </div>
        </ChartCard>
      </div>

      {/* Warehouses */}
      <ChartCard title="Kapasitas Gudang" subtitle="Utilisasi per lokasi">
        <div className="grid gap-4 sm:grid-cols-2">
          {warehouses.map((w) => {
            const pct = Math.round((w.used / w.capacity) * 100);
            return (
              <div key={w.id} className="rounded-md border border-border p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-heading">{w.name}</div>
                  <span className={cn("text-sm font-semibold", pct > 85 ? "text-danger" : pct > 60 ? "text-sale" : "text-success")}>{pct}%</span>
                </div>
                <div className="mt-1 text-xs text-muted">{formatNumber(w.used)} / {formatNumber(w.capacity)} unit</div>
                <Progress value={pct} className="mt-2" indicatorClassName={cn(pct > 85 ? "bg-danger" : pct > 60 ? "bg-sale" : "bg-success")} />
              </div>
            );
          })}
        </div>
      </ChartCard>

      {/* Suppliers */}
      <ChartCard title="Supplier" subtitle="Mitra distribusi">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Supplier</TableHead>
              <TableHead>Kota</TableHead>
              <TableHead>Produk</TableHead>
              <TableHead>On-Time Rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {suppliers.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="text-body">{s.city}</TableCell>
                <TableCell className="text-body">{s.productsSupplied}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress value={s.onTimeRate} className="w-24" />
                    <span className="text-sm font-medium text-heading">{s.onTimeRate}%</span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ChartCard>
    </div>
  );
}
