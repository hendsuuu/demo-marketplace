import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const COLUMNS = [
  {
    title: "Marketplace",
    links: ["Semua Produk", "Flash Sale", "Kategori", "Brand Resmi", "Best Seller"],
  },
  {
    title: "Bantuan",
    links: ["Cara Belanja", "Pembayaran", "Pengiriman", "Pengembalian", "FAQ"],
  },
  {
    title: "Perusahaan",
    links: ["Tentang Kami", "Karier", "Blog", "Kebijakan Privasi", "Syarat & Ketentuan"],
  },
];

export function CustomerFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-body">
              Marketplace tepercaya dengan ribuan produk original, harga terbaik,
              dan pengiriman cepat ke seluruh Indonesia.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-pill bg-primary-soft px-3 py-1.5 text-xs font-medium text-primary">
              <ShieldCheck className="h-3.5 w-3.5" /> 100% Original & Tepercaya
            </div>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-heading">{col.title}</h4>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l}>
                    <Link href="#" className="text-sm text-body transition-colors hover:text-primary">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 rounded-lg bg-surface-2 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="text-base font-semibold text-heading">Berlangganan newsletter</h4>
            <p className="text-sm text-body">Dapatkan promo eksklusif & update produk terbaru.</p>
          </div>
          <form className="flex gap-2">
            <Input placeholder="Email kamu" className="min-w-56" />
            <Button type="button">Langganan</Button>
          </form>
        </div>

        <div className="mt-10 grid gap-6 border-t border-border pt-8 sm:grid-cols-2">
          <div>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted">
              Metode Pembayaran
            </p>
            <div className="flex flex-wrap gap-1.5">
              {["QRIS", "Virtual Account", "E-Wallet", "Transfer Bank", "COD"].map((m) => (
                <span key={m} className="rounded-sm border border-border bg-surface-2 px-2.5 py-1 text-xs font-medium text-body">
                  {m}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted">
              Jasa Pengiriman
            </p>
            <div className="flex flex-wrap gap-1.5">
              {["JNE", "J&T Express", "SiCepat", "AnterAja"].map((m) => (
                <span key={m} className="rounded-sm border border-border bg-surface-2 px-2.5 py-1 text-xs font-medium text-body">
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-sm text-muted sm:flex-row">
          <p>© 2026 Your Marketplace. Prototype UI/UX.</p>
          <p>Dibuat dengan Next.js · Tailwind · Framer Motion</p>
        </div>
      </div>
    </footer>
  );
}
