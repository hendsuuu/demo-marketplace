// Deterministic PRNG so mock data is identical on server & client (no hydration
// mismatch). Never use Math.random() / Date.now() at module-eval time.

export function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed = 20260704) {
  const rand = mulberry32(seed);
  return {
    next: rand,
    int: (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min,
    float: (min: number, max: number) => rand() * (max - min) + min,
    pick: <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)],
    picks: <T>(arr: readonly T[], n: number): T[] => {
      const copy = [...arr];
      const out: T[] = [];
      for (let i = 0; i < n && copy.length; i++) {
        out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
      }
      return out;
    },
    bool: (p = 0.5) => rand() < p,
    round: (min: number, max: number, step: number) => {
      const raw = rand() * (max - min) + min;
      return Math.round(raw / step) * step;
    },
  };
}

export type Rng = ReturnType<typeof makeRng>;

// Fixed "now" for deterministic relative dates
export const NOW = new Date("2026-07-04T10:00:00");

export function daysAgo(days: number): string {
  const d = new Date(NOW);
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

// ---------------------------------------------------------------------------
// Data pools
// ---------------------------------------------------------------------------
export const CATEGORIES = [
  { name: "Elektronik", icon: "📱", color: "blue" },
  { name: "Fashion Pria", icon: "👔", color: "indigo" },
  { name: "Fashion Wanita", icon: "👗", color: "pink" },
  { name: "Kecantikan & Perawatan", icon: "💄", color: "rose" },
  { name: "Rumah Tangga", icon: "🏠", color: "amber" },
  { name: "Olahraga & Outdoor", icon: "⚽", color: "green" },
  { name: "Aksesoris & Perhiasan", icon: "⌚", color: "violet" },
  { name: "Makanan & Minuman", icon: "🍜", color: "orange" },
  { name: "Peralatan Dapur", icon: "🍳", color: "cyan" },
  { name: "Otomotif", icon: "🏍️", color: "slate" },
] as const;

export const GRADIENTS: Record<string, [string, string]> = {
  blue: ["#60a5fa", "#2563eb"],
  indigo: ["#818cf8", "#4f46e5"],
  pink: ["#f472b6", "#db2777"],
  rose: ["#fb7185", "#e11d48"],
  amber: ["#fbbf24", "#d97706"],
  green: ["#34d399", "#059669"],
  violet: ["#a78bfa", "#7c3aed"],
  orange: ["#fb923c", "#ea580c"],
  cyan: ["#22d3ee", "#0891b2"],
  slate: ["#94a3b8", "#475569"],
};

// (Nama produk kini diambil dari CATALOG di product-images.ts — selalu cocok dengan foto.)

export const BRANDS = [
  "Aura", "Aeris", "Volt", "Lumina", "Kairos", "Nordic", "Zenith",
  "Halo", "Meridian", "Pulse", "Terra", "Vireo", "Orbit", "Senja",
];

export const FIRST_NAMES = [
  "Budi", "Siti", "Andi", "Dewi", "Rizki", "Putri", "Agus", "Ayu",
  "Dimas", "Rina", "Fajar", "Maya", "Bayu", "Nadia", "Yoga", "Intan",
  "Reza", "Sinta", "Aldi", "Wulan", "Hendra", "Citra", "Ilham", "Dinda",
  "Rangga", "Tari", "Galih", "Vina", "Arif", "Lestari",
];

export const LAST_NAMES = [
  "Santoso", "Wijaya", "Pratama", "Lestari", "Nugroho", "Kusuma",
  "Halim", "Saputra", "Hartono", "Permata", "Utami", "Firmansyah",
  "Anggraini", "Setiawan", "Maharani", "Purnama", "Wibowo", "Salsabila",
];

export const CITIES: { city: string; province: string }[] = [
  { city: "Jakarta Selatan", province: "DKI Jakarta" },
  { city: "Jakarta Barat", province: "DKI Jakarta" },
  { city: "Bandung", province: "Jawa Barat" },
  { city: "Bekasi", province: "Jawa Barat" },
  { city: "Surabaya", province: "Jawa Timur" },
  { city: "Malang", province: "Jawa Timur" },
  { city: "Semarang", province: "Jawa Tengah" },
  { city: "Solo", province: "Jawa Tengah" },
  { city: "Yogyakarta", province: "DI Yogyakarta" },
  { city: "Medan", province: "Sumatera Utara" },
  { city: "Palembang", province: "Sumatera Selatan" },
  { city: "Makassar", province: "Sulawesi Selatan" },
  { city: "Denpasar", province: "Bali" },
  { city: "Tangerang", province: "Banten" },
];

export const STREETS = [
  "Jl. Merdeka", "Jl. Sudirman", "Jl. Gatot Subroto", "Jl. Diponegoro",
  "Jl. Mawar", "Jl. Melati", "Jl. Kenanga", "Jl. Anggrek", "Jl. Pahlawan",
];
