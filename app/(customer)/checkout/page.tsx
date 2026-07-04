"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  MapPin, Truck, CreditCard, Check, Clock, Package, Zap, Bike,
  QrCode, Building2, Wallet, Banknote, HandCoins, type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/lib/store/cart-store";
import { useHydrated } from "@/lib/use-hydrated";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductThumb } from "@/components/shared/product-thumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatIDR } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Courier, PaymentMethod } from "@/types";

const PROVINCES = [
  "DKI Jakarta", "Jawa Barat", "Jawa Tengah", "Jawa Timur",
  "DI Yogyakarta", "Banten", "Bali", "Sumatera Utara", "Sulawesi Selatan",
];

const COURIERS: { name: Courier; eta: string; base: number; Icon: LucideIcon }[] = [
  { name: "JNE", eta: "2–3 hari", base: 15_000, Icon: Package },
  { name: "J&T", eta: "2–4 hari", base: 13_000, Icon: Truck },
  { name: "SiCepat", eta: "1–2 hari", base: 18_000, Icon: Zap },
  { name: "AnterAja", eta: "2–3 hari", base: 14_000, Icon: Bike },
];

const PAYMENTS: { id: PaymentMethod; label: string; desc: string; Icon: LucideIcon }[] = [
  { id: "QRIS", label: "QRIS", desc: "Scan & bayar instan", Icon: QrCode },
  { id: "Virtual Account", label: "Virtual Account", desc: "BCA, BNI, Mandiri, BRI", Icon: Building2 },
  { id: "E-Wallet", label: "E-Wallet", desc: "GoPay, OVO, DANA, ShopeePay", Icon: Wallet },
  { id: "Bank Transfer", label: "Transfer Bank", desc: "Transfer manual", Icon: Banknote },
  { id: "COD", label: "COD", desc: "Bayar di tempat", Icon: HandCoins },
];

export default function CheckoutPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const { items, subtotal, voucherDiscount, setShipping, setAddress, setPayment, address } =
    useCartStore();

  const [province, setProvince] = useState("");
  const [courier, setCourier] = useState<Courier | null>(null);
  const [shippingCost, setShippingCost] = useState(0);
  const [payment, setPay] = useState<PaymentMethod | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", street: "", city: "", postal: "" });

  const sub = subtotal();
  const total = Math.max(0, sub + shippingCost - voucherDiscount);

  if (!hydrated) {
    return <div className="container-page py-8"><Skeleton className="h-96" /></div>;
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={Truck}
          title="Belum ada produk untuk checkout"
          description="Tambahkan produk ke keranjang terlebih dahulu."
          action={<Link href="/search"><Button>Belanja Sekarang</Button></Link>}
        />
      </div>
    );
  }

  const chooseCourier = (c: (typeof COURIERS)[number]) => {
    const cost = c.base + (province && province !== "DKI Jakarta" ? 8_000 : 0);
    setCourier(c.name);
    setShippingCost(cost);
    setShipping(c.name, cost);
  };

  const pay = () => {
    if (!form.name || !form.phone || !form.street) return toast.error("Lengkapi alamat pengiriman");
    if (!courier) return toast.error("Pilih kurir pengiriman");
    if (!payment) return toast.error("Pilih metode pembayaran");
    setAddress({ ...form, province, postalCode: form.postal });
    setPayment(payment);
    router.push("/payment");
  };

  return (
    <div className="container-page py-8">
      <h1 className="mb-8 text-2xl font-bold text-heading">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Address */}
          <Section icon={MapPin} title="Alamat Pengiriman" step={1}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama Penerima"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama lengkap" /></Field>
              <Field label="Nomor HP"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0812xxxx" /></Field>
              <Field label="Alamat Lengkap" full><Input value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} placeholder="Jalan, No, RT/RW" /></Field>
              <Field label="Provinsi">
                <Select value={province} onValueChange={setProvince}>
                  <SelectTrigger><SelectValue placeholder="Pilih provinsi" /></SelectTrigger>
                  <SelectContent>{PROVINCES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Kota / Kabupaten"><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Kota" /></Field>
              <Field label="Kode Pos"><Input value={form.postal} onChange={(e) => setForm({ ...form, postal: e.target.value })} placeholder="12345" /></Field>
            </div>
          </Section>

          {/* Shipping calculator */}
          <Section icon={Truck} title="Pilih Pengiriman" step={2}>
            <p className="mb-4 text-sm text-body">Estimasi ongkir dihitung otomatis berdasarkan lokasi tujuan.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {COURIERS.map((c) => {
                const cost = c.base + (province && province !== "DKI Jakarta" ? 8_000 : 0);
                return (
                  <button
                    key={c.name}
                    onClick={() => chooseCourier(c)}
                    className={cn(
                      "flex items-center gap-3 rounded-md border p-4 text-left transition",
                      courier === c.name ? "border-primary bg-primary-soft" : "border-border hover:border-primary/40"
                    )}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-md bg-surface-2 text-primary">
                      <c.Icon className="h-5 w-5" />
                    </span>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-heading">{c.name}</div>
                      <div className="flex items-center gap-1 text-xs text-muted"><Clock className="h-3 w-3" /> {c.eta}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-heading">{formatIDR(cost)}</div>
                      {courier === c.name && <Check className="ml-auto mt-1 h-4 w-4 text-primary" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </Section>

          {/* Payment */}
          <Section icon={CreditCard} title="Metode Pembayaran" step={3}>
            <div className="space-y-2.5">
              {PAYMENTS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPay(p.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md border p-4 text-left transition",
                    payment === p.id ? "border-primary bg-primary-soft" : "border-border hover:border-primary/40"
                  )}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-surface-2 text-primary">
                    <p.Icon className="h-5 w-5" />
                  </span>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-heading">{p.label}</div>
                    <div className="text-xs text-muted">{p.desc}</div>
                  </div>
                  <span className={cn("flex h-5 w-5 items-center justify-center rounded-full border-2", payment === p.id ? "border-primary" : "border-border")}>
                    {payment === p.id && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                  </span>
                </button>
              ))}
            </div>
          </Section>
        </div>

        {/* Summary */}
        <aside>
          <div className="sticky top-24 rounded-md border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <h3 className="font-heading font-semibold text-heading">Ringkasan Pesanan</h3>
            <div className="mt-4 max-h-56 space-y-3 overflow-y-auto pr-1">
              {items.map((i) => (
                <div key={i.productId + (i.variant ?? "")} className="flex gap-3">
                  <ProductThumb image={i.image} className="h-12 w-12 shrink-0 rounded-md" />
                  <div className="flex-1">
                    <div className="line-clamp-1 text-sm text-heading">{i.name}</div>
                    <div className="text-xs text-muted">{i.qty} × {formatIDR(i.price)}</div>
                  </div>
                  <span className="text-sm font-medium text-heading">{formatIDR(i.price * i.qty)}</span>
                </div>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="space-y-2 text-sm">
              <SumRow label="Subtotal" value={formatIDR(sub)} />
              <SumRow label="Ongkir" value={courier ? formatIDR(shippingCost) : "—"} />
              {voucherDiscount > 0 && <SumRow label="Diskon" value={`- ${formatIDR(voucherDiscount)}`} accent />}
            </div>
            <Separator className="my-4" />
            <div className="flex items-center justify-between">
              <span className="font-medium text-heading">Total</span>
              <span className="text-xl font-bold text-heading">{formatIDR(total)}</span>
            </div>
            <Button size="lg" className="mt-5 w-full" onClick={pay}>Bayar Sekarang</Button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, step, children }: { icon: React.ElementType; title: string; step: number; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-pill bg-primary-soft text-sm font-bold text-primary">{step}</span>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-heading"><Icon className="h-5 w-5 text-primary" /> {title}</h2>
      </div>
      {children}
    </div>
  );
}
function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return <div className={cn("space-y-1.5", full && "sm:col-span-2")}><Label>{label}</Label>{children}</div>;
}
function SumRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return <div className="flex justify-between"><span className="text-body">{label}</span><span className={accent ? "font-medium text-primary" : "font-medium text-heading"}>{value}</span></div>;
}
