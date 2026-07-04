"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Minus, Plus, ShoppingCart, Heart, Share2, ShieldCheck, Truck,
  RotateCcw, Store, ChevronRight, Zap, Star,
} from "lucide-react";
import { toast } from "sonner";
import { useDataStore } from "@/lib/store/data-store";
import { reviewsFor } from "@/lib/mock/data";
import { useCartStore } from "@/lib/store/cart-store";
import { ProductThumb } from "@/components/shared/product-thumb";
import { StarRating } from "@/components/shared/star-rating";
import { GradientAvatar } from "@/components/shared/gradient-avatar";
import { ProductCard } from "@/components/customer/product-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatIDR, formatNumber, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const TRUST = [
  { icon: ShieldCheck, label: "100% Original" },
  { icon: Truck, label: "Gratis Ongkir" },
  { icon: RotateCcw, label: "Garansi 7 Hari" },
];

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const products = useDataStore((s) => s.products);
  const product = products.find((p) => p.id === id);
  const addItem = useCartStore((s) => s.addItem);

  const [qty, setQty] = useState(1);
  const [variantSel, setVariantSel] = useState<Record<string, string>>({});
  const [activeImg, setActiveImg] = useState(0);

  const reviews = useMemo(() => (product ? reviewsFor(product.id) : []), [product]);
  const similar = useMemo(
    () =>
      product
        ? products
            .filter((p) => p.categoryId === product.categoryId && p.id !== product.id && p.status === "active")
            .slice(0, 5)
        : [],
    [products, product]
  );

  if (!product) {
    return (
      <div className="container-page py-24 text-center">
        <p className="text-body">Produk tidak ditemukan.</p>
        <Link href="/search"><Button className="mt-4">Kembali ke pencarian</Button></Link>
      </div>
    );
  }

  const addToCart = (buyNow = false) => {
    if (product.stock === 0) return toast.error("Stok habis");
    addItem(
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        glyph: product.glyph,
        gradient: product.gradient,
        image: product.image,
        stock: product.stock,
        variant: Object.values(variantSel).join(" / ") || undefined,
      },
      qty
    );
    if (buyNow) router.push("/cart");
    else toast.success("Ditambahkan ke keranjang", { description: `${qty}× ${product.name}` });
  };

  return (
    <div className="container-page py-8">
      {/* breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-muted">
        <Link href="/" className="hover:text-primary">Beranda</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/search?category=${product.categoryName}`} className="hover:text-primary">{product.categoryName}</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-body">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ProductThumb
              image={product.image}
              alt={product.name}
              className="aspect-square w-full rounded-lg"
            />
          </motion.div>
          <div className="mt-4 flex gap-3">
            {[0, 1, 2, 3].map((i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={cn(
                  "h-20 w-20 overflow-hidden rounded-md border-2 transition",
                  activeImg === i ? "border-primary" : "border-border"
                )}
              >
                <ProductThumb image={product.image} className="h-full w-full" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{product.brand}</Badge>
            {product.flashSale && <Badge variant="sale"><Zap className="h-3 w-3" /> Flash Sale</Badge>}
          </div>
          <h1 className="mt-3 text-2xl font-bold text-heading lg:text-3xl">{product.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <StarRating value={product.rating} showValue />
            <span className="text-muted">|</span>
            <span className="text-body">{formatNumber(product.reviewCount)} ulasan</span>
            <span className="text-muted">|</span>
            <span className="text-body">{formatNumber(product.sold)} terjual</span>
          </div>

          <div className="mt-5 rounded-md bg-surface-2 p-5">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-heading">{formatIDR(product.price)}</span>
              {product.compareAtPrice && (
                <>
                  <span className="text-base text-muted line-through">{formatIDR(product.compareAtPrice)}</span>
                  <Badge variant="sale">-{product.discountPct}%</Badge>
                </>
              )}
            </div>
          </div>

          {/* Variants */}
          <div className="mt-6 space-y-5">
            {product.variants.map((v) => (
              <div key={v.name}>
                <span className="text-sm font-medium text-heading">{v.name}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {v.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setVariantSel((s) => ({ ...s, [v.name]: opt }))}
                      className={cn(
                        "rounded-pill border px-4 py-2 text-sm transition",
                        variantSel[v.name] === opt
                          ? "border-primary bg-primary-soft text-primary"
                          : "border-border text-body hover:border-primary/40"
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Quantity + stock */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center rounded-pill border border-border">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-10 w-10 items-center justify-center text-body hover:text-heading">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-medium text-heading">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="flex h-10 w-10 items-center justify-center text-body hover:text-heading">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <span className={cn("text-sm", product.stock <= 10 ? "text-sale font-medium" : "text-body")}>
              {product.stock === 0 ? "Stok habis" : `Stok: ${product.stock}`}
            </span>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" variant="secondary" className="flex-1 gap-2" onClick={() => addToCart(false)} disabled={product.stock === 0}>
              <ShoppingCart className="h-5 w-5" /> Keranjang
            </Button>
            <Button size="lg" className="flex-1" onClick={() => addToCart(true)} disabled={product.stock === 0}>
              Beli Sekarang
            </Button>
            <Button size="icon" variant="outline" onClick={() => toast("Ditambahkan ke wishlist")}>
              <Heart className="h-5 w-5" />
            </Button>
            <Button size="icon" variant="outline" onClick={() => toast("Link produk disalin")}>
              <Share2 className="h-5 w-5" />
            </Button>
          </div>

          {/* Trust */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            {TRUST.map((t) => (
              <div key={t.label} className="flex items-center gap-2 rounded-md bg-surface-2 px-3 py-2.5 text-xs font-medium text-body">
                <t.icon className="h-4 w-4 text-primary" /> {t.label}
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-md border border-border p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-pill bg-primary-soft text-primary">
              <Store className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <div className="text-sm font-semibold text-heading">{product.brand} Official Store</div>
              <div className="flex items-center gap-1 text-xs text-muted"><Star className="h-3 w-3 fill-warning text-warning" /> 4.9 · Online 24 jam · Respon cepat</div>
            </div>
            <Button variant="secondary" size="sm">Kunjungi</Button>
          </div>
        </div>
      </div>

      {/* Description + Reviews */}
      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <h2 className="text-xl font-bold text-heading">Deskripsi Produk</h2>
          <p className="mt-4 leading-relaxed text-body">{product.description}</p>
          <ul className="mt-4 space-y-2 text-sm text-body">
            <li>• SKU: {product.sku}</li>
            <li>• Kategori: {product.categoryName}</li>
            <li>• Brand: {product.brand}</li>
            <li>• Kondisi: Baru</li>
          </ul>

          <Separator className="my-8" />

          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-heading">Ulasan Pembeli</h2>
            <StarRating value={product.rating} showValue size={18} />
          </div>
          <div className="mt-6 space-y-5">
            {reviews.length === 0 && <p className="text-sm text-body">Belum ada ulasan untuk produk ini.</p>}
            {reviews.map((r) => (
              <div key={r.id} className="flex gap-3">
                <GradientAvatar seed={r.avatarSeed} name={r.author} className="h-10 w-10 shrink-0 text-xs" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-heading">{r.author}</span>
                    <span className="text-xs text-muted">· {formatDate(r.date)}</span>
                  </div>
                  <StarRating value={r.rating} size={12} className="mt-1" />
                  <p className="mt-1.5 text-sm text-body">{r.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* rating summary */}
        <aside>
          <div className="sticky top-24 rounded-md border border-border bg-surface p-6 text-center shadow-[var(--shadow-card)]">
            <div className="text-4xl font-bold text-heading">{product.rating.toFixed(1)}</div>
            <StarRating value={product.rating} size={18} className="mt-2 justify-center" />
            <p className="mt-1 text-sm text-muted">{formatNumber(product.reviewCount)} ulasan</p>
            <Separator className="my-4" />
            {[5, 4, 3, 2, 1].map((s) => (
              <div key={s} className="flex items-center gap-2 py-1 text-xs text-body">
                <span className="w-3">{s}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-pill bg-surface-2">
                  <div className="h-full rounded-pill bg-warning" style={{ width: `${s >= 4 ? 70 - (5 - s) * 25 : 8}%` }} />
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Similar */}
      {similar.length > 0 && (
        <div className="mt-14">
          <h2 className="mb-6 text-xl font-bold text-heading">Produk Serupa</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
