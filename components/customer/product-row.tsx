import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import type { Product } from "@/types";
import { ProductCard } from "./product-card";

export function ProductRow({
  title,
  subtitle,
  eyebrow,
  icon: Icon,
  products,
  href = "/search",
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  icon?: LucideIcon;
  products: Product[];
  href?: string;
}) {
  if (products.length === 0) return null;
  return (
    <section className="container-page mt-14">
      <div className="mb-6 flex items-end justify-between">
        <div>
          {eyebrow && (
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {eyebrow}
            </span>
          )}
          <h2 className="mt-1 flex items-center gap-2 text-2xl font-bold text-heading">
            {Icon && <Icon className="h-6 w-6 text-primary" />}
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-body">{subtitle}</p>}
        </div>
        <Link
          href={href}
          className="hidden items-center gap-1.5 whitespace-nowrap rounded-pill border border-border px-4 py-2 text-sm font-medium text-heading transition hover:border-primary/40 hover:text-primary sm:flex"
        >
          Lihat semua <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {products.slice(0, 5).map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
