import type { ToolCall } from "@/types";
import { useDataStore } from "@/lib/store/data-store";
import { customers } from "@/lib/mock/data";
import { formatIDR, formatNumber } from "@/lib/format";

export interface IntentResolution {
  intent: string;
  reply: string;
  toolCalls: ToolCall[];
  /** Runs after the tool-call animation completes; mutates stores. */
  apply?: () => void;
  recent?: { icon: string; label: string; detail: string };
  toast?: string;
}

function tc(
  tool: string,
  label: string,
  args: Record<string, string | number>,
  result?: string
): ToolCall {
  return { tool, label, args, status: "pending", result };
}

function parsePrice(text: string): number | null {
  const m = text.match(/(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?/i);
  if (!m) return null;
  let n = parseFloat(m[1].replace(/[.,]/g, ""));
  const unit = (m[2] || "").toLowerCase();
  if (unit.startsWith("rb") || unit === "ribu" || unit === "k") n *= 1_000;
  if (unit.startsWith("jt") || unit === "juta") n *= 1_000_000;
  return n;
}

export function resolveIntent(text: string): IntentResolution {
  const t = text.toLowerCase();
  const data = useDataStore.getState();

  // --- Add product -------------------------------------------------------
  if (/(tambah|buat|add).*(produk|product)/.test(t)) {
    const nameMatch = text.match(/(?:produk|product)\s+(?:baru\s+)?["“]?([^"”\n]+?)["”]?(?:\s+(?:harga|seharga|dengan)|$)/i);
    const name = nameMatch?.[1]?.trim() || "Aura Produk Baru";
    const price = parsePrice(text.replace(name, "")) ?? 199_000;
    return {
      intent: "add_product",
      reply: `Siap! Saya sudah menambahkan produk **${name}** dengan harga ${formatIDR(price)} ke katalog. Produk langsung aktif dan bisa dilihat di halaman Products serta storefront.`,
      toolCalls: [
        tc("ProductTool", "Memvalidasi data produk", { name, price }),
        tc("ProductTool", "Menyimpan ke katalog", { sku: "auto", stock: 50 }, "Produk tersimpan"),
        tc("InventoryTool", "Inisialisasi stok", { stock: 50 }, "Stok diset 50 unit"),
      ],
      apply: () => {
        useDataStore.getState().addProduct({ name, price, stock: 50 });
      },
      recent: { icon: "add", label: "Tambah Produk", detail: name },
      toast: `Produk "${name}" ditambahkan`,
    };
  }

  // --- Update price ------------------------------------------------------
  if (/(update|ubah|ganti|naik|turun).*(harga|price)/.test(t)) {
    const price = parsePrice(text) ?? 0;
    const target = data.products[0];
    return {
      intent: "update_price",
      reply: price
        ? `Harga produk **${target.name}** berhasil diperbarui menjadi ${formatIDR(price)}.`
        : `Saya perlu tahu harga barunya. Contoh: "Update harga ${target.name} jadi 250rb".`,
      toolCalls: [
        tc("ProductTool", "Mencari produk", { query: target.name }, target.name),
        tc("ProductTool", "Memperbarui harga", { from: target.price, to: price || target.price }, price ? "Harga diperbarui" : "Menunggu input"),
      ],
      apply: price
        ? () => useDataStore.getState().updatePrice(target.id, price)
        : undefined,
      recent: price ? { icon: "price", label: "Update Harga", detail: target.name } : undefined,
      toast: price ? `Harga "${target.name}" diperbarui` : undefined,
    };
  }

  // --- Delete product ----------------------------------------------------
  if (/(hapus|delete|remove).*(produk|product)/.test(t)) {
    const target = data.products.find((p) => p.status === "archived") ?? data.products[data.products.length - 1];
    return {
      intent: "delete_product",
      reply: `Produk **${target.name}** telah dihapus dari katalog. Data terkait juga sudah dibersihkan.`,
      toolCalls: [
        tc("ProductTool", "Mencari produk", { query: target.name }, target.name),
        tc("ProductTool", "Menghapus produk", { id: target.id }, "Dihapus"),
      ],
      apply: () => useDataStore.getState().deleteProduct(target.id),
      recent: { icon: "delete", label: "Hapus Produk", detail: target.name },
      toast: `Produk "${target.name}" dihapus`,
    };
  }

  // --- Best seller -------------------------------------------------------
  if (/(paling laris|terlaris|best ?seller|laku)/.test(t)) {
    const top = [...data.products].sort((a, b) => b.sold - a.sold).slice(0, 5);
    const list = top
      .map((p, i) => `${i + 1}. **${p.name}** — ${formatNumber(p.sold)} terjual (${formatIDR(p.sold * p.price, { compact: true })})`)
      .join("\n");
    return {
      intent: "best_seller",
      reply: `Berikut 5 produk paling laris saat ini:\n\n${list}\n\nProduk teratas menyumbang porsi signifikan dari total penjualan. Mau saya siapkan restock?`,
      toolCalls: [
        tc("AnalyticsTool", "Mengagregasi data penjualan", { metric: "units_sold" }),
        tc("AnalyticsTool", "Mengurutkan top produk", { limit: 5 }, `${top.length} produk`),
      ],
    };
  }

  // --- Low stock ---------------------------------------------------------
  if (/(hampir habis|stok menipis|low stock|habis|restock)/.test(t)) {
    const low = data.products.filter((p) => p.stock > 0 && p.stock <= 10).slice(0, 6);
    const out = data.products.filter((p) => p.stock === 0).length;
    const list = low.map((p) => `• **${p.name}** — sisa ${p.stock} unit`).join("\n");
    return {
      intent: "low_stock",
      reply: `Ada **${low.length}+ produk** dengan stok menipis dan **${out} produk** sudah habis:\n\n${list}\n\nSaya sarankan segera restock produk dengan penjualan tinggi.`,
      toolCalls: [
        tc("InventoryTool", "Memindai level stok", { threshold: 10 }),
        tc("InventoryTool", "Menandai stok kritis", { found: low.length }, `${low.length} item`),
      ],
    };
  }

  // --- Forecast ----------------------------------------------------------
  if (/(forecast|prediksi|ramalan|proyeksi)/.test(t)) {
    return {
      intent: "forecast",
      reply: `Berdasarkan tren 12 bulan terakhir, proyeksi bulan depan:\n\n• **Revenue**: ~${formatIDR(322_000_000, { compact: true })} (▲ 7.3%)\n• **Orders**: ~1.190 pesanan (▲ 8.1%)\n• **Confidence**: 88%\n\nMomentum positif didorong kategori Elektronik & Fashion. Lihat detail di halaman Analytics → Forecast.`,
      toolCalls: [
        tc("AnalyticsTool", "Memuat data historis", { months: 12 }),
        tc("AnalyticsTool", "Menjalankan model forecast", { model: "trend+seasonal" }),
        tc("AnalyticsTool", "Menghitung interval keyakinan", { confidence: "88%" }, "Selesai"),
      ],
    };
  }

  // --- Create voucher ----------------------------------------------------
  if (/(buat|tambah|create).*(voucher|diskon|promo|kupon)/.test(t)) {
    const pct = text.match(/(\d+)\s*%/);
    const value = pct ? parseInt(pct[1]) : 20;
    const code = `PROMO${value}`;
    return {
      intent: "create_voucher",
      reply: `Voucher **${code}** (diskon ${value}%) berhasil dibuat dan langsung aktif. Kuota 1.000, min. belanja Rp100.000. Bisa dilihat di Marketing → Voucher.`,
      toolCalls: [
        tc("MarketingTool", "Membuat kode voucher", { code, discount: `${value}%` }),
        tc("MarketingTool", "Mengaktifkan voucher", { quota: 1000 }, "Aktif"),
      ],
      apply: () =>
        useDataStore.getState().addVoucher({ code, type: "percent", value, minSpend: 100_000, quota: 1000 }),
      recent: { icon: "voucher", label: "Buat Voucher", detail: `${code} - ${value}%` },
      toast: `Voucher ${code} dibuat`,
    };
  }

  // --- Find customer -----------------------------------------------------
  if (/(cari|temukan|find).*(customer|pelanggan|pembeli)/.test(t)) {
    const top = [...customers].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 3);
    const list = top
      .map((c) => `• **${c.name}** (${c.segment}) — ${c.totalOrders} order, LTV ${formatIDR(c.totalSpent, { compact: true })}`)
      .join("\n");
    return {
      intent: "find_customer",
      reply: `Ditemukan pelanggan teratas berdasarkan lifetime value:\n\n${list}\n\nBuka halaman Customers untuk detail lengkap & segmentasi.`,
      toolCalls: [
        tc("CustomerTool", "Mencari pelanggan", { sort: "ltv" }),
        tc("CustomerTool", "Mengambil profil", { limit: 3 }, `${top.length} hasil`),
      ],
    };
  }

  // --- Find order --------------------------------------------------------
  if (/(cari|temukan|find|lacak).*(order|pesanan)|inv\//.test(t)) {
    const codeMatch = text.match(/INV\/\S+/i);
    const order = codeMatch
      ? data.orders.find((o) => o.code.toLowerCase() === codeMatch[0].toLowerCase()) ?? data.orders[0]
      : data.orders[0];
    return {
      intent: "find_order",
      reply: `Order **${order.code}** ditemukan:\n\n• Pelanggan: ${order.customerName}\n• Status: **${order.status}**\n• Total: ${formatIDR(order.total)}\n• Kurir: ${order.courier}\n• Item: ${order.items.length} produk`,
      toolCalls: [
        tc("OrderTool", "Mencari order", { code: order.code }),
        tc("OrderTool", "Mengambil detail", { id: order.id }, order.status),
      ],
    };
  }

  // --- Generate report ---------------------------------------------------
  if (/(generate|buat|bikin).*(laporan|report)/.test(t)) {
    return {
      intent: "generate_report",
      reply: `Laporan penjualan berhasil dibuat.\n\n• Periode: Juni 2026\n• Total Revenue: ${formatIDR(318_000_000, { compact: true })}\n• Total Order: 1.104\n• Growth: ▲ 9.2% MoM\n\nFile siap diunduh dalam format PDF/Excel/CSV di halaman Reports.`,
      toolCalls: [
        tc("ReportTool", "Mengumpulkan data periode", { period: "Jun 2026" }),
        tc("ReportTool", "Menyusun ringkasan", { sections: 6 }),
        tc("ReportTool", "Merender dokumen", { format: "PDF" }, "Laporan siap"),
      ],
      recent: { icon: "report", label: "Generate Laporan", detail: "Penjualan Juni 2026" },
      toast: "Laporan penjualan dibuat",
    };
  }

  // --- Analyze performance ----------------------------------------------
  if (/(analisa|analisis|performa|kinerja|analyze|insight)/.test(t)) {
    return {
      intent: "analyze",
      reply: `Ringkasan performa toko minggu ini:\n\n• **Revenue**: ${formatIDR(72_400_000, { compact: true })} (▲ 6.4%)\n• **Conversion**: 4.9% (▲ 0.6%)\n• **AOV**: ${formatIDR(287_000)}\n• **Top kategori**: Elektronik (32% share)\n\n**Insight**: traffic naik dari TikTok, tapi cart abandonment masih 51%. Saya sarankan aktifkan voucher ongkir untuk menaikkan konversi checkout.`,
      toolCalls: [
        tc("AnalyticsTool", "Mengambil metrik mingguan", { range: "7d" }),
        tc("AnalyticsTool", "Membandingkan periode", { vs: "prev_week" }),
        tc("AnalyticsTool", "Menghasilkan insight", {}, "3 insight"),
      ],
    };
  }

  // --- Fallback ----------------------------------------------------------
  return {
    intent: "fallback",
    reply: `Saya adalah AI Admin Assistant untuk marketplace ini. Saya bisa membantu mengelola produk, order, pelanggan, inventaris, marketing, dan analytics — cukup lewat percakapan.\n\nCoba minta: *"Produk paling laris"*, *"Tambahkan produk baru"*, *"Buat voucher 25%"*, atau *"Analisa performa toko"*.`,
    toolCalls: [tc("AgentTool", "Memahami permintaan", { input: text.slice(0, 40) }, "Siap membantu")],
  };
}
