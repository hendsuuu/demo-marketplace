"use client";

import { useMemo, useState } from "react";
import { Ticket, ImageIcon, Zap, Plus, BadgePercent, Tag } from "lucide-react";
import { toast } from "sonner";
import { useDataStore } from "@/lib/store/data-store";
import { banners } from "@/lib/mock/marketing";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { ChartCard } from "@/components/admin/charts";
import { ProductThumb } from "@/components/shared/product-thumb";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatIDR, formatNumber } from "@/lib/format";

export default function MarketingPage() {
  const vouchers = useDataStore((s) => s.vouchers);
  const addVoucher = useDataStore((s) => s.addVoucher);
  const products = useDataStore((s) => s.products);

  const flashProducts = useMemo(
    () => products.filter((p) => p.flashSale && p.status === "active"),
    [products]
  );
  const totalUsed = vouchers.reduce((s, v) => s + v.used, 0);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ code: "", type: "percent", value: "", minSpend: "" });

  const submit = () => {
    if (!form.code.trim()) return toast.error("Kode voucher wajib diisi");
    addVoucher({
      code: form.code.toUpperCase().replace(/\s/g, ""),
      type: form.type as "percent" | "fixed",
      value: Number(form.value) || 0,
      minSpend: Number(form.minSpend) || 0,
      quota: 1000,
    });
    toast.success(`Voucher ${form.code.toUpperCase()} dibuat`);
    setForm({ code: "", type: "percent", value: "", minSpend: "" });
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Marketing" description="Kelola voucher, banner promosi & flash sale">
        <Button className="gap-2" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Buat Voucher
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Voucher Aktif" value={formatNumber(vouchers.filter((v) => v.active).length)} icon={Ticket} tint="orange" />
        <StatCard label="Total Klaim Voucher" value={formatNumber(totalUsed)} icon={BadgePercent} tint="primary" />
        <StatCard label="Banner Tayang" value={formatNumber(banners.filter((b) => b.active).length)} icon={ImageIcon} tint="blue" />
        <StatCard label="Produk Flash Sale" value={formatNumber(flashProducts.length)} icon={Zap} tint="pink" />
      </div>

      <Tabs defaultValue="voucher">
        <TabsList>
          <TabsTrigger value="voucher">Voucher</TabsTrigger>
          <TabsTrigger value="banner">Banner</TabsTrigger>
          <TabsTrigger value="flash">Flash Sale</TabsTrigger>
        </TabsList>

        {/* Vouchers */}
        <TabsContent value="voucher">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vouchers.map((v) => (
              <div key={v.id} className="relative overflow-hidden rounded-md border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
                <div className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-background" />
                <div className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-background" />
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-heading text-lg font-bold text-heading">
                    <Tag className="h-4 w-4 text-primary" /> {v.code}
                  </span>
                  <Badge variant={v.active ? "success" : "secondary"}>{v.active ? "Aktif" : "Nonaktif"}</Badge>
                </div>
                <div className="mt-2 text-2xl font-bold text-primary">
                  {v.type === "percent" ? `${v.value}%` : formatIDR(v.value, { compact: true })}
                  <span className="ml-1 text-sm font-normal text-muted">OFF</span>
                </div>
                <div className="mt-1 text-xs text-muted">Min. belanja {formatIDR(v.minSpend, { compact: true })}</div>
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-body">
                    <span>Terpakai {formatNumber(v.used)}</span>
                    <span>{formatNumber(v.quota)}</span>
                  </div>
                  <Progress value={(v.used / v.quota) * 100} indicatorClassName="bg-sale" />
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Banners */}
        <TabsContent value="banner">
          <div className="grid gap-4 sm:grid-cols-2">
            {banners.map((b) => {
              const tints: Record<string, string> = {
                orange: "bg-sale-soft text-sale",
                green: "bg-primary-soft text-primary",
                blue: "bg-[color-mix(in_srgb,#3b82f6_12%,transparent)] text-info",
                violet: "bg-[color-mix(in_srgb,#a78bfa_16%,transparent)] text-[#8b5cf6]",
              };
              return (
                <div key={b.id} className="overflow-hidden rounded-md border border-border">
                  <div className={`flex items-center justify-between p-6 ${tints[b.color]}`}>
                    <div>
                      <div className="font-heading text-xl font-bold">{b.title}</div>
                      <div className="text-sm opacity-80">{b.subtitle}</div>
                    </div>
                    <ImageIcon className="h-8 w-8 opacity-40" />
                  </div>
                  <div className="flex items-center justify-between bg-surface px-4 py-3">
                    <Badge variant={b.active ? "success" : "secondary"}>{b.active ? "Tayang" : "Draft"}</Badge>
                    <Button variant="ghost" size="sm" onClick={() => toast("Editor banner (dummy)")}>Edit</Button>
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* Flash Sale */}
        <TabsContent value="flash">
          <ChartCard title="Produk Flash Sale Aktif" subtitle={`${flashProducts.length} produk sedang promo kilat`}>
            {flashProducts.length === 0 ? (
              <p className="py-8 text-center text-sm text-body">Belum ada produk flash sale.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {flashProducts.slice(0, 12).map((p) => (
                  <div key={p.id} className="overflow-hidden rounded-md border border-border">
                    <div className="relative">
                      <ProductThumb image={p.image} className="aspect-square w-full" />
                      <Badge variant="sale" className="absolute left-2 top-2 gap-1">
                        <Zap className="h-3 w-3" /> -{p.discountPct}%
                      </Badge>
                    </div>
                    <div className="p-3">
                      <div className="line-clamp-1 text-sm font-medium text-heading">{p.name}</div>
                      <div className="mt-1 flex items-baseline gap-1.5">
                        <span className="text-sm font-bold text-heading">{formatIDR(p.price)}</span>
                        {p.compareAtPrice && (
                          <span className="text-xs text-muted line-through">{formatIDR(p.compareAtPrice)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ChartCard>
        </TabsContent>
      </Tabs>

      {/* Create voucher dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Buat Voucher Baru</DialogTitle>
            <DialogDescription>Voucher langsung aktif dan bisa dipakai pelanggan saat checkout.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="space-y-1.5">
              <Label>Kode Voucher</Label>
              <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="cth. GAJIAN25" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Tipe</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percent">Persentase (%)</SelectItem>
                    <SelectItem value="fixed">Nominal (Rp)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{form.type === "percent" ? "Diskon (%)" : "Diskon (Rp)"}</Label>
                <Input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder={form.type === "percent" ? "25" : "50000"} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Min. Belanja (Rp)</Label>
              <Input type="number" value={form.minSpend} onChange={(e) => setForm({ ...form, minSpend: e.target.value })} placeholder="100000" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={submit}>Buat Voucher</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
