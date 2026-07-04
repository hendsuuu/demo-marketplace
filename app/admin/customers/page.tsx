"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Search, Users, Crown, UserPlus, AlertTriangle } from "lucide-react";
import type { Customer } from "@/types";
import { customers } from "@/lib/mock/data";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { DataTable } from "@/components/admin/data-table";
import { ChartCard, DonutChart } from "@/components/admin/charts";
import { GradientAvatar } from "@/components/shared/gradient-avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatIDR, formatNumber, formatDate } from "@/lib/format";
import type { BadgeProps } from "@/components/ui/badge";

const SEG_VARIANT: Record<string, BadgeProps["variant"]> = {
  VIP: "sale", Regular: "info", New: "success", "At Risk": "warning",
};

export default function CustomersPage() {
  const [search, setSearch] = useState("");

  const stats = useMemo(() => ({
    total: customers.length,
    vip: customers.filter((c) => c.segment === "VIP").length,
    nw: customers.filter((c) => c.segment === "New").length,
    risk: customers.filter((c) => c.segment === "At Risk").length,
  }), []);

  const segData = useMemo(() => {
    const map: Record<string, number> = {};
    customers.forEach((c) => (map[c.segment] = (map[c.segment] || 0) + 1));
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return customers;
    const q = search.toLowerCase();
    return customers.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  }, [search]);

  const columns: ColumnDef<Customer>[] = [
    {
      accessorKey: "name", header: "Pelanggan",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <GradientAvatar seed={row.original.avatarSeed} name={row.original.name} className="h-9 w-9 text-xs" />
          <div>
            <div className="font-medium text-heading">{row.original.name}</div>
            <div className="text-xs text-muted">{row.original.email}</div>
          </div>
        </div>
      ),
    },
    { accessorKey: "city", header: "Lokasi", cell: ({ row }) => <span className="text-sm text-body">{row.original.city}</span> },
    { accessorKey: "segment", header: "Segmen", cell: ({ getValue }) => <Badge variant={SEG_VARIANT[getValue<string>()]}>{getValue<string>()}</Badge> },
    { accessorKey: "totalOrders", header: "Order", cell: ({ getValue }) => <span className="text-sm font-medium">{getValue<number>()}</span> },
    { accessorKey: "totalSpent", header: "Lifetime Value", cell: ({ getValue }) => <span className="font-semibold text-heading">{formatIDR(getValue<number>())}</span> },
    { accessorKey: "lastOrderDate", header: "Order Terakhir", cell: ({ getValue }) => <span className="text-sm text-body">{formatDate(getValue<string>())}</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Pelanggan" description={`${customers.length} pelanggan terdaftar`} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Pelanggan" value={formatNumber(stats.total)} icon={Users} tint="primary" />
        <StatCard label="Pelanggan VIP" value={formatNumber(stats.vip)} icon={Crown} tint="orange" />
        <StatCard label="Pelanggan Baru" value={formatNumber(stats.nw)} icon={UserPlus} tint="blue" />
        <StatCard label="Berisiko Churn" value={formatNumber(stats.risk)} icon={AlertTriangle} tint="pink" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Segmentasi Pelanggan" subtitle="Distribusi per segmen">
          <DonutChart data={segData} formatter={(v) => `${v} orang`} />
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {segData.map((s, i) => (
              <span key={s.label} className="flex items-center gap-1.5 text-xs text-body">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: ["#059669", "#3b82f6", "#f97316", "#a78bfa"][i % 4] }} />
                {s.label}
              </span>
            ))}
          </div>
        </ChartCard>

        <div className="lg:col-span-2">
          <div className="mb-4 relative max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari pelanggan..." className="pl-11" />
          </div>
          <DataTable columns={columns} data={filtered} pageSize={8} />
        </div>
      </div>
    </div>
  );
}
