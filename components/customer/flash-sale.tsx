"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import type { Product } from "@/types";
import { ProductCard } from "./product-card";

function Segment({ value }: { value: number }) {
  return (
    <span className="flex h-9 min-w-9 items-center justify-center rounded-md bg-white/20 px-2 font-heading text-sm font-bold tabular-nums text-white">
      {String(value).padStart(2, "0")}
    </span>
  );
}

export function FlashSale({ products }: { products: Product[] }) {
  const [left, setLeft] = useState<{ h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    const end = Date.now() + 5 * 3600_000 + 42 * 60_000; // ~5h42m from mount
    const tick = () => {
      const diff = Math.max(0, end - Date.now());
      setLeft({
        h: Math.floor(diff / 3600_000),
        m: Math.floor((diff % 3600_000) / 60_000),
        s: Math.floor((diff % 60_000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="container-page mt-14">
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-sale px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white/20">
              <Zap className="h-5 w-5 fill-white text-white" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white">Flash Sale</h2>
              <p className="text-sm text-white/85">Diskon spesial, waktu terbatas!</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-white/90">Berakhir dalam</span>
            {left && (
              <div className="flex items-center gap-1">
                <Segment value={left.h} />
                <span className="font-bold text-white">:</span>
                <Segment value={left.m} />
                <span className="font-bold text-white">:</span>
                <Segment value={left.s} />
              </div>
            )}
          </div>
        </div>
        <div className="bg-sale-soft/40 p-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {products.slice(0, 5).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-5 text-center">
            <Link href="/search?flash=1" className="text-sm font-medium text-sale hover:underline">
              Lihat semua Flash Sale →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
