import type {
  AppNotification,
  Conversation,
  RecentAction,
  Supplier,
} from "@/types";
import { CITIES, daysAgo, makeRng } from "./seed";

const rng = makeRng(9090);

const SUPPLIER_NAMES = [
  "Sumber", "Mitra", "Cahaya", "Berkah", "Jaya",
  "Sentosa", "Makmur", "Prima", "Abadi",
];
export const suppliers: Supplier[] = SUPPLIER_NAMES.map((n, i) => {
  const loc = rng.pick(CITIES);
  return {
    id: `sup-${i + 1}`,
    name: `PT ${n} Distribusi`,
    contact: `08${rng.int(11, 89)}${rng.int(1000000, 9999999)}`,
    city: loc.city,
    productsSupplied: rng.int(8, 45),
    onTimeRate: rng.int(82, 99),
  };
});

const baseNotifications: Omit<AppNotification, "id">[] = [
  { type: "order", title: "Pesanan Baru", message: "INV/2026/1099 menunggu diproses", time: daysAgo(0), read: false },
  { type: "stock", title: "Stok Menipis", message: "12 produk di bawah batas minimum", time: daysAgo(0), read: false },
  { type: "ai", title: "AI Assistant", message: "Laporan mingguan telah dibuat otomatis", time: daysAgo(0), read: false },
  { type: "review", title: "Ulasan Baru", message: "Aura Wireless Earbuds Pro dapat rating 5", time: daysAgo(1), read: true },
  { type: "order", title: "Pembayaran Diterima", message: "INV/2026/1097 telah dibayar via QRIS", time: daysAgo(1), read: true },
  { type: "system", title: "Update Sistem", message: "Dashboard analytics v2 telah aktif", time: daysAgo(2), read: true },
];
export const notifications: AppNotification[] = baseNotifications.map((n, i) => ({ id: `notif-${i + 1}`, ...n }));

export const recentActions: RecentAction[] = [
  { id: "ra-1", icon: "add", label: "Tambah Produk", detail: "Aura Smartwatch Series X", time: daysAgo(0) },
  { id: "ra-2", icon: "price", label: "Update Harga", detail: "12 produk kategori Fashion", time: daysAgo(0) },
  { id: "ra-3", icon: "voucher", label: "Buat Voucher", detail: "GAJIAN25 - 25% off", time: daysAgo(1) },
  { id: "ra-4", icon: "report", label: "Generate Laporan", detail: "Penjualan Juni 2026", time: daysAgo(1) },
];

export const conversationHistory: Conversation[] = [
  {
    id: "conv-1",
    title: "Analisa performa toko",
    createdAt: daysAgo(0),
    messages: [],
  },
  {
    id: "conv-2",
    title: "Restock produk terlaris",
    createdAt: daysAgo(1),
    messages: [],
  },
  {
    id: "conv-3",
    title: "Buat kampanye Flash Sale",
    createdAt: daysAgo(2),
    messages: [],
  },
  {
    id: "conv-4",
    title: "Forecast penjualan Q3",
    createdAt: daysAgo(4),
    messages: [],
  },
];

export const suggestedPrompts = [
  "Tambahkan produk baru",
  "Update harga produk",
  "Produk paling laris bulan ini",
  "Forecast penjualan bulan depan",
  "Buat voucher diskon 25%",
  "Barang apa yang hampir habis?",
  "Cari order INV/2026/1050",
  "Analisa performa toko minggu ini",
  "Generate laporan penjualan",
];
