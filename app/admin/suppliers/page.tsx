"use client";

import { useMemo, useState } from "react";
import {
  Factory, Plus, Search, MapPin, Phone, Package, Trash2, Star, TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import type { Supplier } from "@/types";
import { suppliers as seedSuppliers } from "@/lib/mock/misc";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { GradientAvatar } from "@/components/shared/gradient-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

let counter = 100;

export default function SuppliersPage() {
  const [list, setList] = useState<Supplier[]>(seedSuppliers);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Supplier | null>(null);
  const [form, setForm] = useState({ name: "", city: "", contact: "", products: "" });

  const filtered = useMemo(() => {
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter((s) => s.name.toLowerCase().includes(q) || s.city.toLowerCase().includes(q));
  }, [list, search]);

  const stats = useMemo(() => {
    const totalProducts = list.reduce((s, x) => s + x.productsSupplied, 0);
    const avgOnTime = list.length
      ? Math.round(list.reduce((s, x) => s + x.onTimeRate, 0) / list.length)
      : 0;
    const best = [...list].sort((a, b) => b.onTimeRate - a.onTimeRate)[0];
    return { total: list.length, totalProducts, avgOnTime, best };
  }, [list]);

  const add = () => {
    if (!form.name.trim()) return toast.error("Nama supplier wajib diisi");
    const supplier: Supplier = {
      id: `sup-${++counter}`,
      name: form.name.trim(),
      contact: form.contact || "08xxxxxxxxxx",
      city: form.city || "Jakarta",
      productsSupplied: Number(form.products) || 0,
      onTimeRate: 90,
    };
    setList((cur) => [supplier, ...cur]);
    toast.success("Supplier ditambahkan", { description: supplier.name });
    setForm({ name: "", city: "", contact: "", products: "" });
    setOpen(false);
  };

  const remove = () => {
    if (toDelete) {
      setList((cur) => cur.filter((s) => s.id !== toDelete.id));
      toast.success("Supplier dihapus", { description: toDelete.name });
      setToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Supplier" description="Kelola mitra pemasok produk toko">
        <Button className="gap-2" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Tambah Supplier
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Supplier" value={formatNumber(stats.total)} icon={Factory} tint="primary" />
        <StatCard label="Produk Disuplai" value={formatNumber(stats.totalProducts)} icon={Package} tint="blue" />
        <StatCard label="Rata-rata On-Time" value={`${stats.avgOnTime}%`} icon={TrendingUp} tint="orange" />
        <StatCard label="Supplier Terbaik" value={stats.best ? `${stats.best.onTimeRate}%` : "-"} icon={Star} tint="violet" hint={stats.best?.name} />
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari supplier atau kota..." className="pl-11" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Factory} title="Tidak ada supplier" description="Tambahkan mitra pemasok untuk mulai." action={<Button onClick={() => setOpen(true)}>Tambah Supplier</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => (
            <div key={s.id} className="group rounded-md border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-start gap-3">
                <GradientAvatar seed={s.id} name={s.name} className="h-11 w-11 shrink-0 text-sm" />
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-1 font-semibold text-heading">{s.name}</div>
                  <div className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                    <MapPin className="h-3 w-3" /> {s.city}
                  </div>
                </div>
                <button
                  onClick={() => setToDelete(s)}
                  className="text-muted opacity-0 transition hover:text-danger group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-body">
                <Phone className="h-3.5 w-3.5 text-muted" /> {s.contact}
              </div>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-body">
                <Package className="h-3.5 w-3.5 text-muted" /> {s.productsSupplied} produk disuplai
              </div>

              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-body">On-Time Delivery</span>
                  <span className={cn("font-semibold", s.onTimeRate >= 95 ? "text-success" : s.onTimeRate >= 85 ? "text-heading" : "text-sale")}>
                    {s.onTimeRate}%
                  </span>
                </div>
                <Progress
                  value={s.onTimeRate}
                  indicatorClassName={cn(s.onTimeRate >= 95 ? "bg-success" : s.onTimeRate >= 85 ? "bg-primary" : "bg-sale")}
                />
              </div>

              <div className="mt-3">
                <Badge variant={s.onTimeRate >= 95 ? "success" : s.onTimeRate >= 85 ? "info" : "warning"}>
                  {s.onTimeRate >= 95 ? "Sangat Baik" : s.onTimeRate >= 85 ? "Baik" : "Perlu Perhatian"}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Supplier</DialogTitle>
            <DialogDescription>Tambahkan mitra pemasok baru untuk toko.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="space-y-1.5">
              <Label>Nama Supplier</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="cth. PT Sumber Rejeki" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Kota</Label>
                <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Jakarta" />
              </div>
              <div className="space-y-1.5">
                <Label>Jumlah Produk</Label>
                <Input type="number" value={form.products} onChange={(e) => setForm({ ...form, products: e.target.value })} placeholder="20" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Kontak</Label>
              <Input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="0812xxxxxxx" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={add}>Tambah</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={!!toDelete} onOpenChange={(v) => !v && setToDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Hapus supplier?</DialogTitle>
            <DialogDescription>
              Supplier <span className="font-medium text-heading">{toDelete?.name}</span> akan dihapus dari daftar.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setToDelete(null)}>Batal</Button>
            <Button variant="destructive" onClick={remove}>Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
