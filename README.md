# Your Marketplace — AI-Native Marketplace (Frontend Prototype)

Prototype marketplace modern dengan **AI sebagai Admin Assistant** — kelola seluruh
toko cukup lewat percakapan. Murni **frontend demo untuk proposal**: semua data mock,
tanpa backend/database. Semua "aksi AI" memutasi state Zustand agar terasa seperti CRUD
sungguhan.

Gaya visual mengadopsi DNA desain template **uNFT / Cosmic** (Poppins + DM Sans, radius
8/16/24/pill, soft shadow, hover-overlay card, dark/light via CSS variables), dengan
palet **e-commerce**: primary emerald `#059669` + aksen oranye `#f97316` untuk flash sale.

## Tech Stack
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Radix UI
(shadcn-style) · Framer Motion · Zustand · Recharts · TanStack Table · next-themes ·
sonner · cmdk · Lucide.

## Menjalankan
```bash
npm install
npm run dev      # http://localhost:3000
# produksi:
npm run build && npm start
```

## Struktur
- `app/(customer)/` — storefront: landing, search, product detail, cart, checkout
  (+ shipping calculator), payment simulation, order history.
- `app/admin/` — dashboard, orders, products (CRUD), customers, inventory, marketing,
  analytics (18 chart), reports, settings, **AI Assistant**, **AI Architecture**.
- `components/ui/` — primitives shadcn-style. `components/{customer,admin,ai,shared}/`.
- `lib/mock/` — data seeded deterministik (200 produk, 100 order, 50 customer, dst).
- `lib/store/` — Zustand: `data-store` (source of truth, dimutasi admin & AI),
  `cart-store`, `orders-store`, `ai-store`, `ui-store`.
- `lib/ai/` — `intents.ts` (parser prompt→tool) + `use-assistant.ts` (animasi tool-call).

## Coba Fitur AI
Buka **/admin/assistant**, ketik / klik quick action:
- "Tambahkan produk baru Aura Smart Lamp harga 250rb" → produk baru muncul di katalog
- "Buat voucher 30%" · "Produk paling laris" · "Barang hampir habis" · "Analisa performa toko"

Command Palette: **Ctrl/⌘ + K**. Toggle tema: tombol bulan/matahari di header.

> Catatan: seluruh flow AI (LLM → LangChain → Tool Calling → Database) **disimulasikan
> di frontend**. Struktur kode disiapkan agar mudah dihubungkan ke LLM & DB production.
