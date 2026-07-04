"use client";

import { useMemo } from "react";
import { AlertTriangle, PackageX, Layers, Wallet } from "lucide-react";
import { useDataStore } from "@/lib/store/data-store";
import { categories } from "@/lib/mock/data";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { ChartCard, HorizontalBars } from "@/components/admin/charts";
import { ProductThumb } from "@/components/shared/product-thumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatNumber, formatIDR } from "@/lib/format";
import { toast } from "sonner";

export default function InventoryPage() {
  const products = useDataStore((s) => s.products);

  const { low, out, totalUnits, stockValue, byCategory } = useMemo(() => {
    const low = products.filter((p) => p.stock > 0 && p.stock <= 10);
    const out = products.filter((p) => p.stock === 0);
    const totalUnits = products.reduce((s, p) => s + p.stock, 0);
    const stockValue = products.reduce((s, p) => s + p.stock * p.price, 0);
    const map: Record<string, number> = {};
    products.forEach((p) => {
      map[p.categoryName] = (map[p.categoryName] || 0) + p.stock;
    });
    const byCategory = categories
      .map((c) => ({ label: c.name, value: map[c.name] || 0 }))
      .sort((a, b) => b.value - a.value);
    return { low, out, totalUnits, stockValue, byCategory };
  }, [products]);

  return (
    <div className="space-y-6">
      <PageHeader title="Inventaris" description="Pantau level stok produk toko" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Unit Stok" value={formatNumber(totalUnits)} icon={Layers} tint="primary" />
        <StatCard label="Nilai Inventaris" value={formatIDR(stockValue, { compact: true })} icon={Wallet} tint="blue" />
        <StatCard label="Stok Menipis" value={formatNumber(low.length)} icon={AlertTriangle} tint="orange" hint="≤ 10 unit" />
        <StatCard label="Stok Habis" value={formatNumber(out.length)} icon={PackageX} tint="pink" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Low stock */}
        <ChartCard title="Stok Menipis" subtitle="Perlu segera restock"
          action={<Badge variant="warning">{low.length} item</Badge>}>
          <div className="space-y-3">
            {low.slice(0, 6).map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <ProductThumb image={p.image} className="h-10 w-10 rounded-md" />
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-1 text-sm font-medium text-heading">{p.name}</div>
                  <div className="text-xs text-muted">{p.sku}</div>
                </div>
                <Badge variant="warning">Sisa {p.stock}</Badge>
                <Button variant="secondary" size="sm" onClick={() => toast.success(`Permintaan restock "${p.name}" dikirim`)}>
                  Restock
                </Button>
              </div>
            ))}
            {low.length === 0 && <p className="py-6 text-center text-sm text-body">Semua stok aman.</p>}
          </div>
        </ChartCard>

        {/* Out of stock */}
        <ChartCard title="Stok Habis" subtitle="Tidak tersedia untuk dijual"
          action={<Badge variant="danger">{out.length} item</Badge>}>
          <div className="space-y-3">
            {out.slice(0, 6).map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <ProductThumb image={p.image} className="h-10 w-10 rounded-md opacity-60" />
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-1 text-sm font-medium text-heading">{p.name}</div>
                  <div className="text-xs text-muted">{p.sku}</div>
                </div>
                <Badge variant="danger">Habis</Badge>
                <Button variant="secondary" size="sm" onClick={() => toast.success(`Permintaan restock "${p.name}" dikirim`)}>
                  Restock
                </Button>
              </div>
            ))}
            {out.length === 0 && <p className="py-6 text-center text-sm text-body">Tidak ada yang habis.</p>}
          </div>
        </ChartCard>
      </div>

      {/* Stock by category */}
      <ChartCard title="Distribusi Stok per Kategori" subtitle="Total unit tersedia per kategori">
        <HorizontalBars data={byCategory} formatter={(v) => formatNumber(v) + " unit"} />
      </ChartCard>
    </div>
  );
}
