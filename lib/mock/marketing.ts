import type { Voucher } from "@/types";
import { daysAgo, NOW } from "./seed";

function daysAhead(days: number): string {
  const d = new Date(NOW);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

const baseVouchers: Omit<Voucher, "id">[] = [
  { code: "GAJIAN25", type: "percent", value: 25, minSpend: 100_000, quota: 1000, used: 642, expiresAt: daysAhead(12), active: true },
  { code: "ONGKIRGRATIS", type: "fixed", value: 20_000, minSpend: 50_000, quota: 5000, used: 3120, expiresAt: daysAhead(30), active: true },
  { code: "NEWUSER50", type: "fixed", value: 50_000, minSpend: 150_000, quota: 2000, used: 1890, expiresAt: daysAhead(60), active: true },
  { code: "FLASH70", type: "percent", value: 70, minSpend: 300_000, quota: 200, used: 200, expiresAt: daysAgo(2), active: false },
  { code: "WEEKEND15", type: "percent", value: 15, minSpend: 75_000, quota: 3000, used: 1204, expiresAt: daysAhead(4), active: true },
  { code: "CASHBACK10", type: "percent", value: 10, minSpend: 200_000, quota: 1500, used: 430, expiresAt: daysAhead(20), active: true },
];
export const vouchers: Voucher[] = baseVouchers.map((v, i) => ({ id: `vc-${i + 1}`, ...v }));

export const banners = [
  { id: "bn-1", title: "Flash Sale 7.7", subtitle: "Diskon hingga 70%", color: "orange", active: true },
  { id: "bn-2", title: "Gratis Ongkir", subtitle: "Min. belanja 50rb", color: "green", active: true },
  { id: "bn-3", title: "New Arrival", subtitle: "Koleksi terbaru bulan ini", color: "blue", active: true },
  { id: "bn-4", title: "Cashback 10%", subtitle: "Semua kategori elektronik", color: "violet", active: false },
];
