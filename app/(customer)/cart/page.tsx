"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingCart, Tag, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/lib/store/cart-store";
import { useHydrated } from "@/lib/use-hydrated";
import { ProductThumb } from "@/components/shared/product-thumb";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatIDR } from "@/lib/format";

export default function CartPage() {
  const hydrated = useHydrated();
  const { items, setQty, removeItem, applyVoucher, voucherCode, voucherDiscount, subtotal } =
    useCartStore();
  const [code, setCode] = useState("");

  const sub = subtotal();
  const shippingEst = items.length ? 15_000 : 0;
  const total = Math.max(0, sub + shippingEst - voucherDiscount);

  if (!hydrated) {
    return (
      <div className="container-page py-8">
        <Skeleton className="h-8 w-48" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-64" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <h1 className="mb-8 text-2xl font-bold text-heading">Keranjang Belanja</h1>
        <EmptyState
          icon={ShoppingCart}
          title="Keranjang kamu kosong"
          description="Yuk mulai belanja dan temukan produk favoritmu!"
          action={<Link href="/search"><Button>Jelajahi Produk</Button></Link>}
        />
      </div>
    );
  }

  const apply = () => {
    const res = applyVoucher(code);
    res.ok ? toast.success(res.message) : toast.error(res.message);
  };

  return (
    <div className="container-page py-8">
      <h1 className="mb-8 text-2xl font-bold text-heading">
        Keranjang Belanja <span className="text-body">({items.length})</span>
      </h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Items */}
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.productId + (item.variant ?? "")}
              className="flex gap-4 rounded-md border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
            >
              <ProductThumb image={item.image} alt={item.name} className="h-24 w-24 shrink-0 rounded-md" />
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link href={`/product/${item.productId}`} className="font-medium text-heading hover:text-primary">
                      {item.name}
                    </Link>
                    {item.variant && <p className="text-xs text-muted">{item.variant}</p>}
                  </div>
                  <button onClick={() => removeItem(item.productId, item.variant)} className="text-muted transition hover:text-danger">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center rounded-pill border border-border">
                    <button onClick={() => setQty(item.productId, item.qty - 1, item.variant)} className="flex h-8 w-8 items-center justify-center text-body hover:text-heading">
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium text-heading">{item.qty}</span>
                    <button onClick={() => setQty(item.productId, item.qty + 1, item.variant)} className="flex h-8 w-8 items-center justify-center text-body hover:text-heading">
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="font-bold text-heading">{formatIDR(item.price * item.qty)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside>
          <div className="sticky top-24 space-y-4">
            <div className="rounded-md border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
              <h3 className="font-heading font-semibold text-heading">Punya kode voucher?</h3>
              <div className="mt-3 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="GAJIAN25" className="pl-10" />
                </div>
                <Button variant="secondary" onClick={apply}>Pakai</Button>
              </div>
              {voucherCode && (
                <p className="mt-2 text-xs font-medium text-primary">✓ {voucherCode} diterapkan</p>
              )}
              <p className="mt-2 text-xs text-muted">Coba: GAJIAN25, ONGKIRGRATIS, WEEKEND15</p>
            </div>

            <div className="rounded-md border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
              <h3 className="font-heading font-semibold text-heading">Ringkasan Belanja</h3>
              <div className="mt-4 space-y-2.5 text-sm">
                <Row label="Subtotal" value={formatIDR(sub)} />
                <Row label="Estimasi Ongkir" value={formatIDR(shippingEst)} />
                {voucherDiscount > 0 && <Row label="Diskon Voucher" value={`- ${formatIDR(voucherDiscount)}`} accent />}
              </div>
              <Separator className="my-4" />
              <div className="flex items-center justify-between">
                <span className="font-medium text-heading">Total</span>
                <span className="text-xl font-bold text-heading">{formatIDR(total)}</span>
              </div>
              <Link href="/checkout">
                <Button size="lg" className="mt-5 w-full gap-2">
                  Lanjut ke Checkout <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-body">{label}</span>
      <span className={accent ? "font-medium text-primary" : "font-medium text-heading"}>{value}</span>
    </div>
  );
}
