"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Star, Zap } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { formatIDR, formatCompact } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ProductThumb } from "@/components/shared/product-thumb";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/lib/store/cart-store";

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);

  const add = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock === 0) {
      toast.error("Stok habis");
      return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      glyph: product.glyph,
      gradient: product.gradient,
      image: product.image,
      stock: product.stock,
    });
    toast.success("Ditambahkan ke keranjang", { description: product.name });
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group relative flex flex-col overflow-hidden rounded-md border border-border bg-surface shadow-[var(--shadow-card)] transition-[border-color,box-shadow] duration-200 hover:border-primary/40 hover:shadow-[var(--shadow-pop)]"
    >
      <Link href={`/product/${product.id}`} className="block">
        <div className="relative aspect-square overflow-hidden border-b border-border/60">
          <ProductThumb
            image={product.image}
            alt={product.name}
            className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          />
          {/* top badge (diskon detail sudah tampil di blok harga) */}
          {product.flashSale && (
            <div className="absolute left-2.5 top-2.5">
              <Badge variant="sale" className="gap-1 shadow-sm">
                <Zap className="h-3 w-3 fill-white" /> Flash
              </Badge>
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-heading/40">
              <span className="rounded-pill bg-surface px-3 py-1 text-xs font-semibold text-heading">
                Stok Habis
              </span>
            </div>
          )}
          {/* hover overlay controls */}
          <div className="absolute inset-x-2.5 bottom-2.5 flex translate-y-4 items-center gap-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <button
              onClick={add}
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-pill bg-primary text-sm font-medium text-on-primary shadow-md transition hover:bg-primary-hover"
            >
              <ShoppingCart className="h-4 w-4" /> Keranjang
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                toast("Ditambahkan ke wishlist");
              }}
              className="flex h-10 w-10 items-center justify-center rounded-pill border border-border bg-surface text-body shadow-md transition hover:text-sale"
            >
              <Heart className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
          {product.brand}
        </span>
        <Link href={`/product/${product.id}`}>
          <h3 className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-heading transition-colors hover:text-primary">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-center gap-1 text-xs text-body">
          <Star className="h-3.5 w-3.5 fill-warning text-warning" />
          <span className="font-medium text-heading">{product.rating.toFixed(1)}</span>
          <span className="text-muted">·</span>
          <span>{formatCompact(product.sold)} terjual</span>
        </div>

        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-base font-bold text-heading">
              {formatIDR(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="inline-flex items-center gap-1.5">
                <span className="text-xs text-muted line-through">
                  {formatIDR(product.compareAtPrice)}
                </span>
                <span className="rounded-sm bg-sale-soft px-1 py-0.5 text-[10px] font-bold text-sale">
                  -{product.discountPct}%
                </span>
              </span>
            )}
          </div>
          {product.stock > 0 && product.stock <= 10 && (
            <div className="mt-1.5 text-xs font-medium text-sale">
              Tersisa {product.stock} lagi
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
