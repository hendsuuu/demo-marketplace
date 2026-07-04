"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Truck, Wallet, Ticket, Star, Flame, Sparkles } from "lucide-react";
import { Hero } from "@/components/customer/hero";
import { CategoryGrid } from "@/components/customer/category-grid";
import { FlashSale } from "@/components/customer/flash-sale";
import { ProductRow } from "@/components/customer/product-row";
import { useDataStore } from "@/lib/store/data-store";

const PROMOS = [
  {
    title: "Gratis Ongkir", sub: "Min. belanja Rp50rb", icon: Truck,
    card: "bg-primary-soft border-primary/20", iconBox: "bg-primary text-on-primary",
  },
  {
    title: "Cashback 25%", sub: "Pakai kode GAJIAN25", icon: Wallet,
    card: "bg-[color-mix(in_srgb,#3b82f6_10%,transparent)] border-info/20", iconBox: "bg-info text-white",
  },
  {
    title: "Voucher Baru", sub: "Diskon s.d. Rp50rb", icon: Ticket,
    card: "bg-sale-soft border-sale/20", iconBox: "bg-sale text-white",
  },
];

export default function LandingPage() {
  const products = useDataStore((s) => s.products);
  const active = useMemo(() => products.filter((p) => p.status === "active"), [products]);

  const flash = active.filter((p) => p.flashSale);
  const featured = active.filter((p) => p.featured);
  const bestSeller = [...active].sort((a, b) => b.sold - a.sold);
  const newArrival = [...active].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
  );

  return (
    <div className="pb-10">
      <Hero />

      {/* Promo banners — flat */}
      <section className="container-page mt-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {PROMOS.map((p) => (
            <Link
              key={p.title}
              href="/search"
              className={`flex items-center gap-4 rounded-md border p-5 transition-transform hover:-translate-y-0.5 ${p.card}`}
            >
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-md shadow-sm ${p.iconBox}`}>
                <p.icon className="h-6 w-6" />
              </span>
              <div>
                <div className="font-heading text-base font-bold text-heading">{p.title}</div>
                <div className="text-sm text-body">{p.sub}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <CategoryGrid />
      <FlashSale products={flash} />
      <ProductRow
        eyebrow="Kurasi Kami"
        title="Produk Unggulan"
        subtitle="Pilihan terbaik kurasi tim kami"
        icon={Star}
        products={featured}
        href="/search"
      />
      <ProductRow
        eyebrow="Paling Dicari"
        title="Terlaris"
        subtitle="Paling banyak dibeli pelanggan"
        icon={Flame}
        products={bestSeller}
        href="/search?sort=sold"
      />
      <ProductRow
        eyebrow="Update Mingguan"
        title="Baru Datang"
        subtitle="Koleksi terbaru minggu ini"
        icon={Sparkles}
        products={newArrival}
        href="/search?sort=newest"
      />
    </div>
  );
}
