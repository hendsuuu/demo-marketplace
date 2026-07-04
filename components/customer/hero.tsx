"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight, ShieldCheck, Truck, RotateCcw, Star,
  Zap, Sparkles, ChevronLeft, ChevronRight, BadgeCheck, type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { categories } from "@/lib/mock/data";
import { useDataStore } from "@/lib/store/data-store";
import { CategoryIcon } from "@/components/shared/category-icon";
import { ProductThumb } from "@/components/shared/product-thumb";
import { GRADIENTS } from "@/lib/mock/seed";
import { formatIDR } from "@/lib/format";

const FEATURES = [
  { icon: Truck, label: "Gratis Ongkir" },
  { icon: ShieldCheck, label: "100% Original" },
  { icon: RotateCcw, label: "Garansi 7 Hari" },
];

type Slide = {
  badge: { icon: LucideIcon; text: string };
  title: string;
  highlight: string;
  subtitle: string;
  ctas: { label: string; href: string; variant?: "default" | "secondary" }[];
  visual: "collage" | "discount" | "categories";
};

const SLIDES: Slide[] = [
  {
    badge: { icon: BadgeCheck, text: "Marketplace tepercaya #1" },
    title: "Belanja kebutuhanmu,",
    highlight: "semua ada di sini.",
    subtitle:
      "Ribuan produk original dari brand ternama — Apple, Chanel, Nike, dan lainnya. Harga terbaik, pengiriman cepat ke seluruh Indonesia.",
    ctas: [
      { label: "Mulai Belanja", href: "/search" },
      { label: "Lihat Promo", href: "/search?flash=1", variant: "secondary" },
    ],
    visual: "collage",
  },
  {
    badge: { icon: Zap, text: "Flash Sale setiap hari" },
    title: "Diskon spesial hingga",
    highlight: "70% hari ini.",
    subtitle:
      "Promo kilat untuk produk pilihan dengan stok terbatas. Buruan checkout sebelum kehabisan — harga terbaik cuma hari ini!",
    ctas: [
      { label: "Lihat Flash Sale", href: "/search?flash=1" },
      { label: "Semua Produk", href: "/search", variant: "secondary" },
    ],
    visual: "discount",
  },
  {
    badge: { icon: Sparkles, text: "Koleksi terbaru" },
    title: "Produk baru datang",
    highlight: "setiap minggu.",
    subtitle:
      "Jelajahi koleksi terbaru dari 10 kategori pilihan. Temukan barang yang kamu cari dengan mudah dan cepat.",
    ctas: [
      { label: "Jelajahi Produk", href: "/search?sort=newest" },
      { label: "Lihat Kategori", href: "/search", variant: "secondary" },
    ],
    visual: "categories",
  },
];

const AUTOPLAY_MS = 6000;

export function Hero() {
  const [[index, dir], setState] = useState<[number, number]>([0, 0]);
  const [paused, setPaused] = useState(false);

  const paginate = (d: number) =>
    setState(([i]) => [(i + d + SLIDES.length) % SLIDES.length, d]);
  const goTo = (i: number) => setState(([cur]) => [i, i > cur ? 1 : -1]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => paginate(1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [index, paused]);

  const slide = SLIDES[index];

  return (
    <section className="container-page pt-6 lg:pt-8">
      <div
        className="relative overflow-hidden rounded-lg border border-border bg-surface"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* subtle flat backdrop tint on the right half */}
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] bg-surface-2/60 lg:block" />

        <motion.div
          key={index}
          initial={{ opacity: 0, x: dir >= 0 ? 40 : -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="relative px-6 py-12 sm:px-12 lg:py-14"
        >
          <div className="grid min-h-[320px] items-center gap-10 lg:grid-cols-2">
            {/* left */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-pill bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
                <slide.badge.icon className="h-3.5 w-3.5" /> {slide.badge.text}
              </div>
              <h1 className="mt-5 text-4xl font-bold leading-tight text-heading sm:text-5xl">
                {slide.title}{" "}
                <span className="text-primary">{slide.highlight}</span>
              </h1>
              <p className="mt-4 max-w-md text-base text-body">{slide.subtitle}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {slide.ctas.map((c, i) => (
                  <Link key={c.href + i} href={c.href}>
                    <Button size="lg" variant={c.variant ?? "default"} className="gap-2">
                      {c.label}
                      {(!c.variant || c.variant === "default") && <ArrowRight className="h-4 w-4" />}
                    </Button>
                  </Link>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-5">
                {FEATURES.map((f) => (
                  <div key={f.label} className="flex items-center gap-2 text-sm text-body">
                    <f.icon className="h-4 w-4 text-primary" /> {f.label}
                  </div>
                ))}
              </div>
            </div>

            {/* right visual */}
            <div className="hidden lg:block">
              <Visual type={slide.visual} />
            </div>
          </div>
        </motion.div>

        {/* arrows */}
        <button
          aria-label="Sebelumnya"
          onClick={() => paginate(-1)}
          className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-pill border border-border bg-surface/90 text-heading shadow-sm transition hover:bg-surface-2 lg:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          aria-label="Berikutnya"
          onClick={() => paginate(1)}
          className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-pill border border-border bg-surface/90 text-heading shadow-sm transition hover:bg-surface-2 lg:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* dots */}
        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              aria-label={`Slide ${i + 1}`}
              onClick={() => goTo(i)}
              className={
                "h-2 rounded-pill transition-all " +
                (i === index ? "w-6 bg-primary" : "w-2 bg-border hover:bg-muted")
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Visual({ type }: { type: Slide["visual"] }) {
  const products = useDataStore((s) => s.products);

  const collage = useMemo(
    () =>
      products
        .filter((p) => p.status === "active" && p.image)
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 3),
    [products]
  );

  const flashPicks = useMemo(
    () =>
      products
        .filter((p) => p.flashSale && p.status === "active")
        .sort((a, b) => b.discountPct - a.discountPct)
        .slice(0, 2),
    [products]
  );

  if (type === "collage") {
    const [a, b, c] = collage;
    if (!a) return null;
    return (
      <div className="relative mx-auto h-80 max-w-md">
        {/* back cards */}
        {b && (
          <div className="absolute left-0 top-8 w-44 -rotate-6 overflow-hidden rounded-md border border-border bg-surface shadow-[var(--shadow-card)]">
            <ProductThumb image={b.image} alt={b.name} className="aspect-square w-full" />
            <div className="p-2.5">
              <div className="line-clamp-1 text-xs font-medium text-heading">{b.name}</div>
              <div className="text-sm font-bold text-heading">{formatIDR(b.price)}</div>
            </div>
          </div>
        )}
        {c && (
          <div className="absolute bottom-0 right-0 w-44 rotate-[5deg] overflow-hidden rounded-md border border-border bg-surface shadow-[var(--shadow-card)]">
            <ProductThumb image={c.image} alt={c.name} className="aspect-square w-full" />
            <div className="p-2.5">
              <div className="line-clamp-1 text-xs font-medium text-heading">{c.name}</div>
              <div className="text-sm font-bold text-heading">{formatIDR(c.price)}</div>
            </div>
          </div>
        )}
        {/* front card */}
        <div className="absolute left-1/2 top-0 z-10 w-52 -translate-x-1/2 overflow-hidden rounded-md border border-border bg-surface shadow-[var(--shadow-pop)]">
          <ProductThumb image={a.image} alt={a.name} className="aspect-square w-full" />
          <div className="p-3">
            <div className="line-clamp-1 text-sm font-medium text-heading">{a.name}</div>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-body">
              <Star className="h-3 w-3 fill-warning text-warning" />
              <span className="font-medium text-heading">{a.rating.toFixed(1)}</span>
              <span className="text-muted">· Terlaris</span>
            </div>
            <div className="mt-1 text-base font-bold text-heading">{formatIDR(a.price)}</div>
          </div>
        </div>
        {/* floating chip */}
        <div className="absolute -right-2 top-2 z-20 flex items-center gap-1.5 rounded-pill border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-heading shadow-[var(--shadow-card)]">
          <BadgeCheck className="h-3.5 w-3.5 text-primary" /> Original
        </div>
      </div>
    );
  }

  if (type === "discount") {
    return (
      <div className="flex items-center justify-center gap-5">
        <div className="flex h-52 w-48 flex-col items-center justify-center rounded-lg border border-border bg-sale-soft">
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-sale text-white">
            <Zap className="h-6 w-6" />
          </span>
          <div className="mt-3 text-6xl font-bold text-sale">70%</div>
          <div className="text-sm font-semibold uppercase tracking-wide text-sale">Diskon</div>
        </div>
        <div className="flex flex-col gap-4">
          {flashPicks.map((p) => (
            <div key={p.id} className="flex w-60 items-center gap-3 rounded-md border border-border bg-surface p-2.5 shadow-[var(--shadow-card)]">
              <ProductThumb image={p.image} alt={p.name} className="h-16 w-16 shrink-0 rounded-sm" />
              <div className="min-w-0">
                <div className="line-clamp-1 text-xs font-medium text-heading">{p.name}</div>
                <div className="text-sm font-bold text-heading">{formatIDR(p.price)}</div>
                <div className="flex items-center gap-1.5">
                  {p.compareAtPrice && (
                    <span className="text-[11px] text-muted line-through">{formatIDR(p.compareAtPrice)}</span>
                  )}
                  <span className="rounded-sm bg-sale-soft px-1 py-0.5 text-[10px] font-bold text-sale">-{p.discountPct}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // categories
  return (
    <div className="grid grid-cols-3 gap-3">
      {categories.slice(0, 6).map((c) => {
        const tint = GRADIENTS[c.color][1];
        return (
          <div
            key={c.id}
            className="flex flex-col items-center gap-2 rounded-lg border border-border bg-surface p-4 text-center shadow-[var(--shadow-card)]"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-md"
              style={{ background: `color-mix(in srgb, ${tint} 12%, transparent)`, color: tint }}
            >
              <CategoryIcon color={c.color} className="h-5 w-5" />
            </span>
            <span className="line-clamp-1 text-xs text-body">{c.name}</span>
          </div>
        );
      })}
    </div>
  );
}
