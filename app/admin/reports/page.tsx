"use client";

import { useState } from "react";
import { FileText, FileSpreadsheet, FileDown, Sparkles, Check } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { ChartCard } from "@/components/admin/charts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatIDR } from "@/lib/format";

const PERIODS = ["Hari Ini", "7 Hari Terakhir", "30 Hari Terakhir", "Bulan Ini", "Kuartal Ini", "Tahun Ini"];
const REPORT_TYPES = ["Laporan Penjualan", "Laporan Produk", "Laporan Pelanggan", "Laporan Inventaris", "Laporan Keuangan"];

const HISTORY = [
  { name: "Laporan Penjualan Juni 2026", date: "1 Jul 2026", size: "2.4 MB", type: "PDF" },
  { name: "Laporan Produk Q2 2026", date: "30 Jun 2026", size: "1.1 MB", type: "Excel" },
  { name: "Laporan Pelanggan Mei 2026", date: "2 Jun 2026", size: "890 KB", type: "CSV" },
];

export default function ReportsPage() {
  const [period, setPeriod] = useState("Bulan Ini");
  const [type, setType] = useState("Laporan Penjualan");
  const [generating, setGenerating] = useState(false);
  const [ready, setReady] = useState(false);

  const generate = () => {
    setGenerating(true); setReady(false);
    setTimeout(() => { setGenerating(false); setReady(true); toast.success("Laporan berhasil dibuat"); }, 1800);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Laporan" description="Buat & ekspor laporan bisnis" />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Generator */}
        <ChartCard title="Generate Laporan Baru" subtitle="Pilih jenis & periode laporan">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-heading">Jenis Laporan</label>
              <Select value={type} onValueChange={(v) => { setType(v); setReady(false); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{REPORT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-heading">Periode</label>
              <Select value={period} onValueChange={(v) => { setPeriod(v); setReady(false); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{PERIODS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          <Button className="mt-4 gap-2" onClick={generate} disabled={generating}>
            <Sparkles className="h-4 w-4" /> {generating ? "Membuat laporan..." : "Generate Laporan"}
          </Button>

          <div className="mt-6">
            {generating && (
              <div className="space-y-3 rounded-md border border-border p-5">
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-24 w-full" />
                <div className="grid grid-cols-3 gap-3">
                  <Skeleton className="h-16" /><Skeleton className="h-16" /><Skeleton className="h-16" />
                </div>
              </div>
            )}

            {ready && !generating && (
              <div className="rounded-md border border-primary/30 bg-primary-soft/40 p-5">
                <div className="flex items-center gap-2 text-primary">
                  <Check className="h-5 w-5" /> <span className="font-semibold">{type} — {period}</span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <Preview label="Total Revenue" value={formatIDR(318_000_000, { compact: true })} />
                  <Preview label="Total Order" value="1.104" />
                  <Preview label="Growth" value="▲ 9.2%" />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" variant="destructive" className="gap-2" onClick={() => toast.success("Diekspor sebagai PDF")}><FileText className="h-4 w-4" /> PDF</Button>
                  <Button size="sm" className="gap-2" onClick={() => toast.success("Diekspor sebagai Excel")}><FileSpreadsheet className="h-4 w-4" /> Excel</Button>
                  <Button size="sm" variant="secondary" className="gap-2" onClick={() => toast.success("Diekspor sebagai CSV")}><FileDown className="h-4 w-4" /> CSV</Button>
                </div>
              </div>
            )}
          </div>
        </ChartCard>

        {/* History */}
        <ChartCard title="Riwayat Laporan" subtitle="Laporan yang pernah dibuat">
          <div className="space-y-3">
            {HISTORY.map((h, i) => (
              <div key={i} className="flex items-center gap-3 rounded-md border border-border p-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-surface-2 text-primary"><FileText className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-1 text-sm font-medium text-heading">{h.name}</div>
                  <div className="text-xs text-muted">{h.date} · {h.size}</div>
                </div>
                <Badge variant="secondary">{h.type}</Badge>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

function Preview({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-surface py-3 text-center">
      <div className="text-base font-bold text-heading">{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}
