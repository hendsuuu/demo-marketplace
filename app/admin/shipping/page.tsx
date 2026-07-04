"use client";

import { useState } from "react";
import {
  Truck, MapPin, Store, Zap, Bike, Package, Globe, CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { ChartCard } from "@/components/admin/charts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const PROVINCES = [
  "DKI Jakarta", "Jawa Barat", "Jawa Tengah", "Jawa Timur",
  "DI Yogyakarta", "Banten", "Bali", "Sumatera Utara", "Sulawesi Selatan",
];

type Courier = {
  id: string;
  name: string;
  desc: string;
  eta: string;
  type: "reguler" | "instan";
  icon: LucideIcon;
  active: boolean;
};

const INITIAL_COURIERS: Courier[] = [
  { id: "jne", name: "JNE", desc: "Reguler, YES, OKE — jangkauan nasional", eta: "2–3 hari", type: "reguler", icon: Package, active: true },
  { id: "jnt", name: "J&T Express", desc: "Pengiriman cepat ke seluruh Indonesia", eta: "2–4 hari", type: "reguler", icon: Truck, active: true },
  { id: "sicepat", name: "SiCepat", desc: "BEST & Reguler, gratis pickup", eta: "1–2 hari", type: "reguler", icon: Zap, active: true },
  { id: "anteraja", name: "AnterAja", desc: "Reguler & same day", eta: "2–3 hari", type: "reguler", icon: Truck, active: true },
  { id: "pos", name: "Pos Indonesia", desc: "Nasional & internasional", eta: "3–5 hari", type: "reguler", icon: Globe, active: false },
  { id: "ninja", name: "Ninja Xpress", desc: "Jangkauan luas, harga hemat", eta: "2–4 hari", type: "reguler", icon: Package, active: false },
  { id: "gosend", name: "GoSend Instant", desc: "Kurir instan dalam kota", eta: "1–3 jam", type: "instan", icon: Bike, active: true },
  { id: "grab", name: "GrabExpress", desc: "Same day & instant dalam kota", eta: "1–3 jam", type: "instan", icon: Bike, active: false },
];

export default function ShippingPage() {
  const [couriers, setCouriers] = useState<Courier[]>(INITIAL_COURIERS);
  const [loc, setLoc] = useState({
    storeName: "Your Marketplace Store",
    province: "DKI Jakarta",
    city: "Jakarta Selatan",
    address: "Jl. Sudirman No. 45, Kebayoran Baru",
    postal: "12190",
  });

  const activeCount = couriers.filter((c) => c.active).length;
  const instanCount = couriers.filter((c) => c.active && c.type === "instan").length;
  const regulerCount = couriers.filter((c) => c.active && c.type === "reguler").length;

  const toggle = (id: string) => {
    setCouriers((cur) => {
      const next = cur.map((c) => (c.id === id ? { ...c, active: !c.active } : c));
      const c = next.find((x) => x.id === id)!;
      if (c.active) toast.success(`${c.name} diaktifkan`);
      else toast(`${c.name} dinonaktifkan`);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Jasa Pengiriman" description="Atur lokasi toko & kurir yang aktif untuk pelanggan" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Kurir Aktif" value={String(activeCount)} icon={Truck} tint="primary" />
        <StatCard label="Kurir Reguler" value={String(regulerCount)} icon={Package} tint="blue" />
        <StatCard label="Kurir Instan" value={String(instanCount)} icon={Zap} tint="orange" />
        <StatCard label="Jangkauan" value="34 Provinsi" icon={Globe} tint="violet" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* Store origin location */}
        <ChartCard title="Lokasi Toko (Asal Pengiriman)" subtitle="Titik awal perhitungan ongkir">
          <div className="mb-4 flex items-center gap-3 rounded-md bg-surface-2 p-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-on-primary">
              <Store className="h-5 w-5" />
            </span>
            <div className="text-sm">
              <div className="font-medium text-heading">{loc.city}</div>
              <div className="text-xs text-muted">{loc.province}</div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Nama Toko</Label>
              <Input value={loc.storeName} onChange={(e) => setLoc({ ...loc, storeName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Provinsi</Label>
              <Select value={loc.province} onValueChange={(v) => setLoc({ ...loc, province: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{PROVINCES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Kota / Kabupaten</Label>
              <Input value={loc.city} onChange={(e) => setLoc({ ...loc, city: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Alamat Lengkap</Label>
              <Input value={loc.address} onChange={(e) => setLoc({ ...loc, address: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Kode Pos</Label>
              <Input value={loc.postal} onChange={(e) => setLoc({ ...loc, postal: e.target.value })} />
            </div>
            <Button className="w-full gap-2" onClick={() => toast.success("Lokasi toko disimpan")}>
              <MapPin className="h-4 w-4" /> Simpan Lokasi
            </Button>
          </div>
        </ChartCard>

        {/* Active couriers */}
        <ChartCard title="Jasa Pengiriman" subtitle={`${activeCount} dari ${couriers.length} kurir aktif`}
          action={<Badge variant="success">{activeCount} Aktif</Badge>}>
          <div className="space-y-2.5">
            {couriers.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-3 rounded-md border border-border p-3.5 transition-colors data-[on=true]:border-primary/30 data-[on=true]:bg-primary-soft/30"
                data-on={c.active}
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md ${c.active ? "bg-primary text-on-primary" : "bg-surface-2 text-muted"}`}>
                  <c.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-heading">{c.name}</span>
                    <Badge variant={c.type === "instan" ? "sale" : "secondary"} className="text-[10px]">
                      {c.type === "instan" ? "Instan" : "Reguler"}
                    </Badge>
                  </div>
                  <div className="line-clamp-1 text-xs text-muted">{c.desc}</div>
                  <div className="mt-0.5 text-xs text-body">Estimasi: {c.eta}</div>
                </div>
                <Switch checked={c.active} onCheckedChange={() => toggle(c.id)} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-md bg-surface-2 p-3 text-xs text-body">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
            Kurir yang aktif akan muncul sebagai pilihan pengiriman saat pelanggan checkout.
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
