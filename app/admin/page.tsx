"use client";

import Link from "next/link";
import {
  DollarSign, ShoppingBag, Users, TrendingUp, Target, CreditCard, ArrowRight, Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { AreaTrend, BarSeries, ChartCard, HorizontalBars } from "@/components/admin/charts";
import { ProductThumb } from "@/components/shared/product-thumb";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { GradientAvatar } from "@/components/shared/gradient-avatar";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useDataStore } from "@/lib/store/data-store";
import { kpis, revenueTrend, topProducts, topCategories } from "@/lib/mock/analytics";
import { formatIDR, formatNumber, formatDate } from "@/lib/format";

export default function AdminDashboard() {
  const orders = useDataStore((s) => s.orders);
  const latest = orders.slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Ringkasan performa toko — diperbarui real-time">
        <Link href="/admin/assistant">
          <Button className="gap-2"><Sparkles className="h-4 w-4" /> Tanya AI Assistant</Button>
        </Link>
      </PageHeader>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Revenue (bln ini)" value={formatIDR(kpis.revenue, { compact: true })} delta={kpis.revenueGrowth} icon={DollarSign} tint="primary" />
        <StatCard label="Total Pesanan" value={formatNumber(kpis.orders)} delta={kpis.ordersGrowth} icon={ShoppingBag} tint="blue" />
        <StatCard label="Total Pelanggan" value={formatNumber(kpis.customers)} delta={kpis.customersGrowth} icon={Users} tint="violet" />
        <StatCard label="Conversion Rate" value={`${kpis.conversion}%`} delta={kpis.conversionGrowth} icon={Target} tint="orange" />
        <StatCard label="Avg. Order Value" value={formatIDR(kpis.aov, { compact: true })} delta={kpis.aovGrowth} icon={CreditCard} tint="pink" />
        <StatCard label="Revenue Growth (MoM)" value={`${kpis.revenueGrowth}%`} delta={kpis.revenueGrowth} icon={TrendingUp} tint="primary" />
      </div>

      {/* Revenue + Orders */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Tren Revenue & Profit" subtitle="12 bulan terakhir" className="lg:col-span-2">
          <AreaTrend
            data={revenueTrend}
            series={[
              { key: "revenue", name: "Revenue", color: "#059669" },
              { key: "profit", name: "Profit", color: "#3b82f6" },
            ]}
            formatter={(v) => formatIDR(v, { compact: true })}
          />
        </ChartCard>
        <ChartCard title="Pesanan per Bulan" subtitle="Volume transaksi">
          <BarSeries data={revenueTrend} dataKey="orders" color="#a78bfa" formatter={(v) => formatNumber(v)} />
        </ChartCard>
      </div>

      {/* Top products/categories */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Produk Terlaris" subtitle="Berdasarkan unit terjual"
          action={<Link href="/admin/products" className="text-xs text-primary hover:underline">Lihat semua</Link>}>
          <div className="space-y-3">
            {topProducts.slice(0, 5).map((p, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-surface-2 text-xs font-bold text-body">{i + 1}</span>
                <span className="line-clamp-1 flex-1 text-sm text-heading">{p.label}</span>
                <span className="text-sm font-medium text-body">{formatNumber(p.value)} unit</span>
              </div>
            ))}
          </div>
        </ChartCard>
        <ChartCard title="Kategori Teratas" subtitle="Kontribusi penjualan">
          <HorizontalBars data={topCategories.slice(0, 5)} formatter={(v) => formatNumber(v) + " unit"} />
        </ChartCard>
      </div>

      {/* Latest orders */}
      <ChartCard title="Pesanan Terbaru" subtitle={`${orders.length} total pesanan`}
        action={<Link href="/admin/orders"><Button variant="secondary" size="sm" className="gap-1">Semua <ArrowRight className="h-3.5 w-3.5" /></Button></Link>}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Pelanggan</TableHead>
              <TableHead>Produk</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {latest.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="font-medium">{o.code}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <GradientAvatar seed={o.customerId} name={o.customerName} className="h-7 w-7 text-[10px]" />
                    <span className="text-sm">{o.customerName}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <ProductThumb image={o.items[0].image} className="h-8 w-8 rounded-md" />
                    <span className="text-sm text-body">{o.items.length} produk</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-body">{formatDate(o.createdAt)}</TableCell>
                <TableCell><OrderStatusBadge status={o.status} /></TableCell>
                <TableCell className="text-right font-semibold">{formatIDR(o.total)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ChartCard>
    </div>
  );
}
