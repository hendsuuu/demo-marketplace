"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingCart, Menu, LayoutDashboard, Command } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import { useCartStore } from "@/lib/store/cart-store";
import { useUIStore } from "@/lib/store/ui-store";
import { categories } from "@/lib/mock/data";
import { CategoryIcon } from "@/components/shared/category-icon";

const NAV = [
  { label: "Beranda", href: "/" },
  { label: "Semua Produk", href: "/search" },
  { label: "Flash Sale", href: "/search?flash=1" },
];

function useCartCount() {
  return useCartStore((s) => s.items.reduce((a, i) => a + i.qty, 0));
}

export function CustomerHeader() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const count = useCartCount();
  const toggleCommand = useUIStore((s) => s.toggleCommand);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border glass">
      <div className="container-page flex h-[72px] items-center gap-4">
        {/* Mobile menu */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-0">
            <SheetHeader>
              <SheetTitle>
                <Logo />
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="rounded-md px-3 py-2.5 text-sm font-medium text-heading hover:bg-surface-2"
                >
                  {n.label}
                </Link>
              ))}
              <div className="my-2 h-px bg-border" />
              <p className="px-3 py-1 text-xs font-semibold uppercase text-muted">Kategori</p>
              {categories.slice(0, 6).map((c) => (
                <Link
                  key={c.id}
                  href={`/search?category=${c.slug}`}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-body hover:bg-surface-2"
                >
                  <CategoryIcon color={c.color} className="h-4 w-4 text-primary" /> {c.name}
                </Link>
              ))}
              <Link href="/admin" className="mt-2 rounded-md bg-primary px-3 py-2.5 text-center text-sm font-medium text-on-primary">
                Masuk Admin Dashboard
              </Link>
            </nav>
          </SheetContent>
        </Sheet>

        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-pill px-3 py-2 text-sm font-medium text-body transition-colors hover:text-heading hover:bg-surface-2"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submit} className="relative ml-auto hidden max-w-md flex-1 md:flex">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari produk, brand, atau kategori..."
            className="pl-11 pr-20"
          />
          <button
            type="button"
            onClick={toggleCommand}
            className="absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-pill border border-border bg-surface-2 px-2 py-1 text-[10px] text-muted lg:flex"
          >
            <Command className="h-3 w-3" />K
          </button>
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => router.push("/search")}>
            <Search className="h-5 w-5" />
          </Button>
          <ThemeToggle />
          <Link href="/cart" className="relative">
            <Button variant="secondary" size="icon">
              <ShoppingCart className="h-5 w-5" />
            </Button>
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-pill bg-sale px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          <Link href="/admin" className="hidden sm:block">
            <Button size="sm" className="gap-2">
              <LayoutDashboard className="h-4 w-4" /> Admin
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
