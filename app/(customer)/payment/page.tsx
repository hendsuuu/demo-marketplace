"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Copy, ShieldCheck, Clock } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/lib/store/cart-store";
import { useMyOrdersStore } from "@/lib/store/orders-store";
import { useDataStore } from "@/lib/store/data-store";
import { useHydrated } from "@/lib/use-hydrated";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatIDR } from "@/lib/format";
import { NOW } from "@/lib/mock/seed";
import type { Order } from "@/types";

export default function PaymentPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const cart = useCartStore();
  const addMyOrder = useMyOrdersStore((s) => s.addMyOrder);
  const addOrder = useDataStore((s) => s.addOrder);

  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [orderCode, setOrderCode] = useState("");
  const [left, setLeft] = useState(15 * 60);

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [done]);

  if (!hydrated) return <div className="container-page py-8"><Skeleton className="h-96" /></div>;

  const method = cart.paymentMethod ?? "QRIS";
  const total = cart.total();

  if (cart.items.length === 0 && !done) {
    return (
      <div className="container-page py-24 text-center">
        <p className="text-body">Tidak ada pembayaran yang tertunda.</p>
        <Link href="/search"><Button className="mt-4">Belanja</Button></Link>
      </div>
    );
  }

  const simulateSuccess = () => {
    setProcessing(true);
    setTimeout(() => {
      const code = `INV/2026/${1200 + Math.floor(Math.random() * 800)}`;
      const order: Order = {
        id: `order-${Date.now()}`,
        code,
        customerId: "cust-me",
        customerName: cart.address.name || "Kamu",
        items: cart.items.map((i) => ({
          productId: i.productId, name: i.name, price: i.price, qty: i.qty, glyph: i.glyph, gradient: i.gradient, image: i.image,
        })),
        subtotal: cart.subtotal(),
        shipping: cart.shipping,
        discount: cart.voucherDiscount,
        total,
        status: "Paid",
        paymentMethod: method,
        courier: cart.courier ?? "JNE",
        address: {
          name: cart.address.name || "Kamu",
          phone: cart.address.phone || "-",
          street: cart.address.street || "-",
          city: cart.address.city || "-",
          province: cart.address.province || "-",
          postalCode: cart.address.postalCode || "-",
        },
        createdAt: NOW.toISOString(),
      };
      addMyOrder(order);
      addOrder(order);
      cart.setLastOrder(order);
      cart.clear();
      setOrderCode(code);
      setProcessing(false);
      setDone(true);
      toast.success("Pembayaran berhasil!", { description: code });
    }, 1600);
  };

  if (done) {
    return (
      <div className="container-page flex flex-col items-center py-20 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}>
          <CheckCircle2 className="h-20 w-20 text-success" />
        </motion.div>
        <h1 className="mt-6 text-2xl font-bold text-heading">Pembayaran Berhasil!</h1>
        <p className="mt-2 text-body">Pesanan <span className="font-semibold text-heading">{orderCode}</span> sedang diproses.</p>
        <div className="mt-8 flex gap-3">
          <Link href="/orders"><Button size="lg">Lihat Pesanan Saya</Button></Link>
          <Link href="/search"><Button size="lg" variant="secondary">Lanjut Belanja</Button></Link>
        </div>
      </div>
    );
  }

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-lg">
        <div className="rounded-lg border border-border bg-surface p-8 text-center shadow-[var(--shadow-card)]">
          <div className="inline-flex items-center gap-2 rounded-pill bg-warning/10 px-3 py-1.5 text-sm font-medium text-warning">
            <Clock className="h-4 w-4" /> Selesaikan dalam {mm}:{ss}
          </div>

          <h1 className="mt-5 text-lg font-semibold text-heading">Pembayaran via {method}</h1>
          <div className="mt-1 text-3xl font-bold text-heading">{formatIDR(total)}</div>

          {/* Method-specific visual */}
          <div className="mt-6">
            {method === "QRIS" && (
              <div className="mx-auto flex h-52 w-52 items-center justify-center rounded-lg border border-border bg-surface-2">
                <QrPattern />
              </div>
            )}
            {method !== "QRIS" && (
              <div className="rounded-md bg-surface-2 p-5">
                <p className="text-xs text-muted">{method === "COD" ? "Bayar saat barang tiba" : "Nomor Pembayaran"}</p>
                <div className="mt-2 flex items-center justify-center gap-2">
                  <span className="font-heading text-xl font-bold tracking-wider text-heading">
                    {method === "COD" ? "CASH ON DELIVERY" : "8808 2211 4455 9900"}
                  </span>
                  {method !== "COD" && (
                    <button onClick={() => { navigator.clipboard?.writeText("8808221144559900"); toast("Nomor disalin"); }} className="text-muted hover:text-primary">
                      <Copy className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted">
            <ShieldCheck className="h-4 w-4 text-success" /> Transaksi aman & terenkripsi
          </div>

          <Button size="lg" className="mt-6 w-full" onClick={simulateSuccess} disabled={processing}>
            {processing ? "Memproses pembayaran..." : "Simulate Payment Success"}
          </Button>
          <p className="mt-3 text-xs text-muted">Tombol simulasi — demo prototype tanpa transaksi nyata.</p>
        </div>
      </div>
    </div>
  );
}

function QrPattern() {
  // deterministic pseudo-QR
  const cells = Array.from({ length: 144 }, (_, i) => ((i * 73) % 5 === 0 || (i * 31) % 7 === 0));
  return (
    <div className="grid grid-cols-12 gap-0.5 p-2">
      {cells.map((on, i) => (
        <div key={i} className={on ? "h-3 w-3 bg-heading" : "h-3 w-3"} />
      ))}
    </div>
  );
}
