"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Store, User, Palette, Bell, Shield } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { ChartCard } from "@/components/admin/charts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { GradientAvatar } from "@/components/shared/gradient-avatar";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [notif, setNotif] = useState({ order: true, stock: true, marketing: false, ai: true });

  return (
    <div className="space-y-6">
      <PageHeader title="Pengaturan" description="Kelola profil, toko, dan preferensi" />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile */}
        <ChartCard title="Profil Admin" subtitle="Informasi akun">
          <div className="flex items-center gap-4">
            <GradientAvatar seed="admin-user" name="Admin" className="h-16 w-16 text-lg" />
            <Button variant="secondary" size="sm">Ganti Foto</Button>
          </div>
          <div className="mt-5 space-y-4">
            <div className="space-y-1.5"><Label>Nama</Label><Input defaultValue="Admin" /></div>
            <div className="space-y-1.5"><Label>Email</Label><Input defaultValue="admin@yourmarketplace.id" /></div>
            <div className="space-y-1.5"><Label>Nomor HP</Label><Input defaultValue="0812 3456 7890" /></div>
          </div>
          <Button className="mt-5" onClick={() => toast.success("Profil disimpan")}>Simpan</Button>
        </ChartCard>

        {/* Store */}
        <ChartCard title="Informasi Toko" subtitle="Detail marketplace">
          <div className="space-y-4">
            <div className="space-y-1.5"><Label>Nama Toko</Label><Input defaultValue="Your Marketplace" /></div>
            <div className="space-y-1.5"><Label>Deskripsi</Label><Textarea defaultValue="Marketplace AI-native pertama di Indonesia." /></div>
            <div className="space-y-1.5"><Label>Alamat</Label><Input defaultValue="Jakarta Selatan, DKI Jakarta" /></div>
          </div>
          <Button className="mt-5" onClick={() => toast.success("Info toko disimpan")}>Simpan</Button>
        </ChartCard>

        {/* Appearance */}
        <ChartCard title="Tampilan" subtitle="Tema & preferensi visual">
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-surface-2 text-primary"><Palette className="h-4 w-4" /></span>
              <div><div className="text-sm font-medium text-heading">Mode Gelap</div><div className="text-xs text-muted">Aktifkan tema gelap</div></div>
            </div>
            <Switch checked={theme === "dark"} onCheckedChange={(v) => setTheme(v ? "dark" : "light")} />
          </div>
        </ChartCard>

        {/* Notifications */}
        <ChartCard title="Notifikasi" subtitle="Atur pemberitahuan">
          <div className="space-y-1">
            {[
              { key: "order", label: "Pesanan Baru", desc: "Notifikasi saat ada order masuk" },
              { key: "stock", label: "Stok Menipis", desc: "Peringatan stok kritis" },
              { key: "marketing", label: "Marketing", desc: "Update campaign & promo" },
              { key: "ai", label: "AI Assistant", desc: "Rekomendasi & laporan AI" },
            ].map((n) => (
              <div key={n.key}>
                <div className="flex items-center justify-between py-2.5">
                  <div><div className="text-sm font-medium text-heading">{n.label}</div><div className="text-xs text-muted">{n.desc}</div></div>
                  <Switch checked={notif[n.key as keyof typeof notif]} onCheckedChange={(v) => setNotif((s) => ({ ...s, [n.key]: v }))} />
                </div>
                <Separator />
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
