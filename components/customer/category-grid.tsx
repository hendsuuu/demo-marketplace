import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories } from "@/lib/mock/data";
import { GRADIENTS } from "@/lib/mock/seed";
import { CategoryIcon } from "@/components/shared/category-icon";

export function CategoryGrid() {
  return (
    <section className="container-page mt-14">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Jelajahi
          </span>
          <h2 className="mt-1 text-2xl font-bold text-heading">Kategori Populer</h2>
          <p className="mt-1 text-sm text-body">Temukan produk favoritmu di setiap kategori</p>
        </div>
        <Link
          href="/search"
          className="hidden items-center gap-1.5 rounded-pill border border-border px-4 py-2 text-sm font-medium text-heading transition hover:border-primary/40 hover:text-primary sm:flex"
        >
          Lihat semua <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {categories.map((c) => {
          const tint = GRADIENTS[c.color][1];
          return (
            <Link
              key={c.id}
              href={`/search?category=${c.slug}`}
              className="group flex flex-col items-center gap-3 rounded-md border border-border bg-surface p-5 text-center shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-[var(--shadow-pop)]"
            >
              <div
                className="flex h-14 w-14 items-center justify-center rounded-md transition-transform group-hover:scale-110"
                style={{
                  background: `color-mix(in srgb, ${tint} 12%, transparent)`,
                  color: tint,
                }}
              >
                <CategoryIcon color={c.color} className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm font-medium text-heading">{c.name}</div>
                <div className="text-xs text-muted">{c.productCount} produk</div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
