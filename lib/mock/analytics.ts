import { makeRng } from "./seed";
import { categories, products, orders, customers } from "./data";
import type { TimePoint } from "@/types";

const rng = makeRng(77123);

const MONTH_LABELS = [
  "Agu", "Sep", "Okt", "Nov", "Des", "Jan",
  "Feb", "Mar", "Apr", "Mei", "Jun", "Jul",
];

// Revenue + profit trend (12 months) --------------------------------------
export const revenueTrend: TimePoint[] = MONTH_LABELS.map((label, i) => {
  const base = 180_000_000 + i * 14_000_000 + rng.int(-20_000_000, 25_000_000);
  return {
    label,
    value: base,
    revenue: base,
    profit: Math.round(base * rng.float(0.28, 0.42)),
    orders: Math.round(base / rng.int(220_000, 320_000)),
    visitors: rng.int(38_000, 92_000),
  };
});

// Daily sales (last 30 days) ----------------------------------------------
export const dailySales: TimePoint[] = Array.from({ length: 30 }, (_, i) => {
  const value = 6_000_000 + Math.sin(i / 3) * 2_200_000 + rng.int(-1_500_000, 3_000_000);
  return { label: `${i + 1}`, value: Math.max(1_500_000, Math.round(value)) };
});

// Conversion funnel -------------------------------------------------------
export const funnel: TimePoint[] = [
  { label: "Kunjungan", value: 100_000 },
  { label: "Lihat Produk", value: 62_000 },
  { label: "Tambah ke Cart", value: 28_500 },
  { label: "Checkout", value: 14_200 },
  { label: "Pembayaran", value: 9_800 },
];

// Customer growth (cumulative) --------------------------------------------
export const customerGrowth: TimePoint[] = MONTH_LABELS.reduce<TimePoint[]>(
  (acc, label, i) => {
    const prev = i === 0 ? 1200 : (acc[i - 1].value as number);
    acc.push({ label, value: prev + rng.int(180, 640), newCustomers: rng.int(180, 640) });
    return acc;
  },
  []
);

// Top products / categories -----------------------------------------------
export const topProducts = [...products]
  .sort((a, b) => b.sold - a.sold)
  .slice(0, 8)
  .map((p) => ({ label: p.name, value: p.sold, revenue: p.sold * p.price }));

export const topCategories = categories
  .map((c) => ({
    label: c.name,
    value: products
      .filter((p) => p.categoryId === c.id)
      .reduce((s, p) => s + p.sold, 0),
  }))
  .sort((a, b) => b.value - a.value);

// Sales by province --------------------------------------------------------
const provinceAgg: Record<string, number> = {};
orders.forEach((o) => {
  provinceAgg[o.address.province] = (provinceAgg[o.address.province] || 0) + o.total;
});
export const salesByProvince: TimePoint[] = Object.entries(provinceAgg)
  .map(([label, value]) => ({ label, value }))
  .sort((a, b) => b.value - a.value);

// Payment / shipping method ------------------------------------------------
function distribution<T extends string>(keys: T[]): TimePoint[] {
  return keys.map((label) => ({ label, value: rng.int(120, 900) }));
}
export const paymentMethods = distribution([
  "QRIS", "Virtual Account", "E-Wallet", "Bank Transfer", "COD",
]);
export const shippingMethods = distribution([
  "JNE", "J&T", "SiCepat", "AnterAja",
]);

// Dashboard KPIs ----------------------------------------------------------
const totalRevenue = revenueTrend.reduce((s, r) => s + (r.revenue as number), 0);
const totalOrders = orders.length;
export const kpis = {
  revenue: revenueTrend[revenueTrend.length - 1].revenue as number,
  revenuePrev: revenueTrend[revenueTrend.length - 2].revenue as number,
  totalRevenue,
  orders: totalOrders,
  ordersGrowth: 12.4,
  customers: customers.length + 1240,
  customersGrowth: 8.7,
  conversion: 4.9,
  conversionGrowth: 0.6,
  aov: Math.round(orders.reduce((s, o) => s + o.total, 0) / orders.length),
  aovGrowth: 3.2,
  revenueGrowth:
    +(
      (((revenueTrend[11].revenue as number) - (revenueTrend[10].revenue as number)) /
        (revenueTrend[10].revenue as number)) *
      100
    ).toFixed(1),
};
