"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, Search as SearchIcon, X, Zap } from "lucide-react";
import { useDataStore } from "@/lib/store/data-store";
import { categories } from "@/lib/mock/data";
import { ProductCard } from "@/components/customer/product-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { StarRating } from "@/components/shared/star-rating";
import { CategoryIcon } from "@/components/shared/category-icon";
import { formatIDR } from "@/lib/format";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;
const SORTS = [
  { value: "relevan", label: "Paling Relevan" },
  { value: "sold", label: "Terlaris" },
  { value: "newest", label: "Terbaru" },
  { value: "price-asc", label: "Harga Terendah" },
  { value: "price-desc", label: "Harga Tertinggi" },
  { value: "rating", label: "Rating Tertinggi" },
];

function SearchInner() {
  const params = useSearchParams();
  const allProducts = useDataStore((s) => s.products);

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [activeCats, setActiveCats] = useState<string[]>(
    params.get("category") ? [params.get("category")!] : []
  );
  const PRICE_CAP = 10_000_000; // di posisi maksimum = tanpa batas harga
  const [priceMax, setPriceMax] = useState(PRICE_CAP);
  const [minRating, setMinRating] = useState(0);
  const [flashOnly, setFlashOnly] = useState(params.get("flash") === "1");
  const [sort, setSort] = useState(params.get("sort") ?? "relevan");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = allProducts.filter((p) => p.status === "active");
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
      );
    }
    if (activeCats.length)
      list = list.filter((p) => {
        const cat = categories.find((c) => c.id === p.categoryId);
        return cat && activeCats.includes(cat.slug);
      });
    if (priceMax < PRICE_CAP) list = list.filter((p) => p.price <= priceMax);
    if (minRating) list = list.filter((p) => p.rating >= minRating);
    if (flashOnly) list = list.filter((p) => p.flashSale);

    switch (sort) {
      case "sold": list = [...list].sort((a, b) => b.sold - a.sold); break;
      case "newest": list = [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)); break;
      case "price-asc": list = [...list].sort((a, b) => a.price - b.price); break;
      case "price-desc": list = [...list].sort((a, b) => b.price - a.price); break;
      case "rating": list = [...list].sort((a, b) => b.rating - a.rating); break;
    }
    return list;
  }, [allProducts, query, activeCats, priceMax, minRating, flashOnly, sort]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleCat = (slug: string) => {
    setPage(1);
    setActiveCats((cur) =>
      cur.includes(slug) ? cur.filter((c) => c !== slug) : [...cur, slug]
    );
  };

  const reset = () => {
    setActiveCats([]); setPriceMax(PRICE_CAP); setMinRating(0);
    setFlashOnly(false); setQuery(""); setPage(1);
  };

  const Filters = (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold text-heading">Filter</h3>
        <button onClick={reset} className="text-xs text-primary hover:underline">
          Reset
        </button>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-medium text-heading">Kategori</h4>
        <div className="space-y-2.5">
          {categories.map((c) => (
            <label key={c.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-body">
              <Checkbox
                checked={activeCats.includes(c.slug)}
                onCheckedChange={() => toggleCat(c.slug)}
              />
              <span className="flex items-center gap-2">
                <CategoryIcon color={c.color} className="h-4 w-4 text-primary" /> {c.name}
              </span>
              <span className="ml-auto text-xs text-muted">{c.productCount}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-medium text-heading">Harga Maksimum</h4>
        <Slider
          value={[priceMax]}
          min={50_000}
          max={PRICE_CAP}
          step={50_000}
          onValueChange={(v) => { setPriceMax(v[0]); setPage(1); }}
        />
        <div className="mt-2 text-sm text-body">
          {priceMax >= PRICE_CAP ? "Semua harga" : `s.d. ${formatIDR(priceMax)}`}
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-medium text-heading">Rating Minimum</h4>
        <div className="space-y-2">
          {[4, 3, 0].map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2.5 text-sm text-body">
              <Checkbox checked={minRating === r} onCheckedChange={() => { setMinRating(r); setPage(1); }} />
              {r === 0 ? "Semua rating" : <span className="flex items-center gap-1"><StarRating value={r} size={12} /> ke atas</span>}
            </label>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-md bg-sale-soft px-3 py-2.5 text-sm font-medium text-sale">
        <Checkbox checked={flashOnly} onCheckedChange={() => { setFlashOnly((v) => !v); setPage(1); }} />
        <Zap className="h-4 w-4" /> Flash Sale saja
      </label>
    </div>
  );

  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <div className="relative max-w-2xl">
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Cari produk..."
            className="pl-11"
          />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Desktop filters */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-md border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            {Filters}
          </div>
        </aside>

        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-sm text-body">
              <span className="font-semibold text-heading">{filtered.length}</span> produk ditemukan
            </p>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" className="gap-2 lg:hidden" onClick={() => setShowFilters(true)}>
                <SlidersHorizontal className="h-4 w-4" /> Filter
              </Button>
              <Select value={sort} onValueChange={(v) => { setSort(v); setPage(1); }}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORTS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {pageItems.length === 0 ? (
            <EmptyState
              icon={SearchIcon}
              title="Produk tidak ditemukan"
              description="Coba ubah kata kunci atau reset filter pencarian."
              action={<Button onClick={reset}>Reset Filter</Button>}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {pageItems.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-1.5">
                  <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                    Sebelumnya
                  </Button>
                  {Array.from({ length: totalPages }).slice(0, 7).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i + 1)}
                      className={cn(
                        "h-9 w-9 rounded-pill text-sm font-medium transition",
                        page === i + 1 ? "bg-primary text-on-primary" : "text-body hover:bg-surface-2"
                      )}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <Button variant="secondary" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
                    Berikutnya
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-[var(--overlay)]" onClick={() => setShowFilters(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-lg bg-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-lg font-semibold text-heading">Filter</h3>
              <Button variant="ghost" size="icon-sm" onClick={() => setShowFilters(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            {Filters}
            <Button className="mt-6 w-full" onClick={() => setShowFilters(false)}>
              Terapkan ({filtered.length} produk)
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-center text-body">Memuat...</div>}>
      <SearchInner />
    </Suspense>
  );
}
