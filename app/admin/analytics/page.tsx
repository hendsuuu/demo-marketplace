"use client";

import { PageHeader } from "@/components/shared/page-header";
import {
  AreaTrend, DonutChart, HorizontalBars, ChartCard, CHART_COLORS,
} from "@/components/admin/charts";
import { Badge } from "@/components/ui/badge";
import {
  revenueTrend, dailySales, funnel, customerGrowth,
  topProducts, topCategories, salesByProvince,
  paymentMethods, shippingMethods,
} from "@/lib/mock/analytics";
import { formatIDR, formatNumber } from "@/lib/format";

export default function AnalyticsPage() {
  const idr = (v: number) => formatIDR(v, { compact: true });

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="Metrik penting performa toko">
        <Badge variant="default">Live Dashboard</Badge>
      </PageHeader>

      {/* Revenue + daily sales */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Tren Revenue & Profit" subtitle="12 bulan terakhir" className="lg:col-span-2">
          <AreaTrend
            data={revenueTrend}
            series={[
              { key: "revenue", name: "Revenue", color: "#059669" },
              { key: "profit", name: "Profit", color: "#3b82f6" },
            ]}
            formatter={idr}
          />
        </ChartCard>
        <ChartCard title="Pertumbuhan Pelanggan" subtitle="Kumulatif">
          <AreaTrend
            data={customerGrowth}
            series={[{ key: "value", name: "Total Pelanggan", color: "#a78bfa" }]}
            formatter={(v) => formatNumber(v)}
          />
        </ChartCard>
      </div>

      {/* Daily sales */}
      <ChartCard title="Penjualan Harian" subtitle="30 hari terakhir">
        <AreaTrend
          data={dailySales}
          series={[{ key: "value", name: "Penjualan", color: "#f97316" }]}
          formatter={idr}
        />
      </ChartCard>

      {/* Funnel + top products */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Conversion Funnel" subtitle="Dari kunjungan ke pembayaran">
          <div className="space-y-2">
            {funnel.map((f, i) => {
              const pct = (f.value / funnel[0].value) * 100;
              return (
                <div key={f.label}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-body">{f.label}</span>
                    <span className="font-medium text-heading">{formatNumber(f.value)} ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="h-7 overflow-hidden rounded-md bg-surface-2">
                    <div className="flex h-full items-center rounded-md px-2 text-xs font-medium text-white transition-all"
                      style={{ width: `${pct}%`, background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>
        <ChartCard title="Produk Terlaris" subtitle="Berdasarkan unit terjual">
          <HorizontalBars data={topProducts.slice(0, 6).map((p) => ({ label: p.label, value: p.value }))} formatter={(v) => formatNumber(v)} />
        </ChartCard>
      </div>

      {/* Category + province */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Kategori Teratas" subtitle="Kontribusi penjualan">
          <HorizontalBars data={topCategories.slice(0, 6)} color="#a78bfa" formatter={(v) => formatNumber(v)} />
        </ChartCard>
        <ChartCard title="Penjualan per Provinsi" subtitle="Revenue berdasarkan wilayah">
          <HorizontalBars data={salesByProvince.slice(0, 6)} color="#3b82f6" formatter={idr} />
        </ChartCard>
      </div>

      {/* Payment + shipping */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Metode Pembayaran" subtitle="Distribusi transaksi">
          <DonutChart data={paymentMethods} formatter={(v) => `${v} transaksi`} />
          <Legend items={paymentMethods.map((p) => p.label)} />
        </ChartCard>
        <ChartCard title="Metode Pengiriman" subtitle="Distribusi kurir">
          <DonutChart data={shippingMethods} formatter={(v) => `${v} paket`} colors={["#059669", "#f97316", "#3b82f6", "#a78bfa"]} />
          <Legend items={shippingMethods.map((s) => s.label)} colors={["#059669", "#f97316", "#3b82f6", "#a78bfa"]} />
        </ChartCard>
      </div>
    </div>
  );
}

function Legend({ items, colors = CHART_COLORS }: { items: string[]; colors?: string[] }) {
  return (
    <div className="mt-4 flex flex-wrap justify-center gap-3">
      {items.map((label, i) => (
        <span key={label} className="flex items-center gap-1.5 text-xs text-body">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
          {label}
        </span>
      ))}
    </div>
  );
}
