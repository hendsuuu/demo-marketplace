import type {
  Category,
  Customer,
  CustomerSegment,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductStatus,
  Review,
  Courier,
  PaymentMethod,
} from "@/types";
import {
  CATEGORIES,
  CITIES,
  daysAgo,
  FIRST_NAMES,
  GRADIENTS,
  LAST_NAMES,
  makeRng,
  STREETS,
} from "./seed";
import { CATALOG, CATEGORY_POOLS, type CatalogEntry } from "./product-images";

const rng = makeRng(20260704);

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// --------------------------------------------------------------------------
// Categories
// --------------------------------------------------------------------------
export const categories: Category[] = CATEGORIES.map((c, i) => ({
  id: `cat-${i + 1}`,
  name: c.name,
  slug: slugify(c.name),
  icon: c.icon,
  color: c.color,
  productCount: 0, // filled after products
}));

// --------------------------------------------------------------------------
// Products (200)
// --------------------------------------------------------------------------
const REVIEW_COMMENTS = [
  "Barang sesuai deskripsi, kualitas mantap!",
  "Pengiriman cepat, packing rapi. Recommended seller.",
  "Worth it banget dengan harganya. Puas!",
  "Produknya bagus tapi agak lama sampai.",
  "Sudah langganan di sini, gak pernah kecewa.",
  "Kualitas premium, akan beli lagi.",
  "Mantap, sesuai ekspektasi. Terima kasih.",
  "Bagus, cuma warnanya sedikit beda dari foto.",
];

function makeReviews(productId: string, count: number, avgRating: number): Review[] {
  const list: Review[] = [];
  for (let i = 0; i < count; i++) {
    const first = rng.pick(FIRST_NAMES);
    list.push({
      id: `rev-${productId}-${i}`,
      productId,
      author: `${first} ${rng.pick(LAST_NAMES)[0]}.`,
      avatarSeed: `${first}${i}`,
      rating: Math.max(3, Math.min(5, Math.round(avgRating + rng.int(-1, 1)))),
      comment: rng.pick(REVIEW_COMMENTS),
      date: daysAgo(rng.int(1, 120)),
    });
  }
  return list;
}

export const products: Product[] = [];
export const reviews: Review[] = [];

// Brand fallback untuk katalog tanpa brand (mis. groceries)
const FALLBACK_BRAND: Record<string, string> = {
  groceries: "SegarMart",
  "kitchen-accessories": "KitchenPro",
  furniture: "HomeLiving",
  "home-decoration": "HomeLiving",
  "sports-accessories": "SportGear",
  motorcycle: "MotoParts",
  vehicle: "AutoZone",
  "womens-jewellery": "Luxe",
  tops: "DailyWear",
};

// USD -> IDR yang dibulatkan rapi
function toIDR(usd: number): number {
  const raw = usd * 16_000;
  const step = raw >= 2_000_000 ? 50_000 : raw >= 200_000 ? 10_000 : 1_000;
  return Math.max(5_000, Math.round(raw / step) * step);
}

let pIndex = 0;

function pushProduct(cat: Category, entry: CatalogEntry, series: number) {
  pIndex++;
  const id = `prod-${pIndex}`;
  const name = series > 1 ? `${entry.title} Series ${series}` : entry.title;
  const brand = entry.brand || FALLBACK_BRAND[entry.dj] || "Original";
  const price = toIDR(entry.usd);
  const hasDiscount = rng.bool(0.55);
  const discountPct = hasDiscount ? rng.int(5, 60) : 0;
  const compareAtPrice = hasDiscount
    ? Math.round(price / (1 - discountPct / 100) / 1000) * 1000
    : null;
  const rating = +rng.float(3.8, 5).toFixed(1);
  const reviewCount = rng.int(0, 480);
  const sold = rng.int(0, 5200);
  const stock = rng.bool(0.08) ? 0 : rng.int(1, 320);
  const statusRoll = rng.next();
  const status: ProductStatus =
    statusRoll > 0.92 ? "draft" : statusRoll > 0.88 ? "archived" : "active";

  products.push({
    id,
    name,
    slug: slugify(name) + "-" + pIndex,
    sku: `SKU-${cat.name.slice(0, 3).toUpperCase()}-${String(pIndex).padStart(4, "0")}`,
    categoryId: cat.id,
    categoryName: cat.name,
    brand,
    price,
    compareAtPrice,
    discountPct,
    stock,
    rating,
    reviewCount,
    sold,
    description: `${name} original dari ${brand} — kualitas terbaik di kelasnya. Dilengkapi garansi resmi dan telah dipercaya ribuan pelanggan. Cocok untuk kebutuhan harian maupun sebagai hadiah.`,
    tags: [cat.name, brand, hasDiscount ? "Promo" : "Reguler"],
    variants: [
      { name: "Varian", options: rng.picks(["Hitam", "Putih", "Navy", "Cream", "Merah", "Hijau"], rng.int(2, 4)) },
    ],
    gradient: GRADIENTS[cat.color],
    glyph: cat.icon,
    image: entry.image,
    status,
    featured: rng.bool(0.18),
    flashSale: hasDiscount && discountPct >= 30 && rng.bool(0.5),
    createdAt: daysAgo(rng.int(1, 300)),
  });

  cat.productCount++;
  if (reviewCount > 0) {
    reviews.push(...makeReviews(id, Math.min(6, Math.ceil(reviewCount / 60)), rating));
  }
}

// Satu produk per entri katalog — nama, brand, harga & foto selalu cocok.
for (const cat of categories) {
  const pool = CATEGORY_POOLS[cat.color] ?? [];
  for (const ci of pool) pushProduct(cat, CATALOG[ci], 1);
}

// Top-up ke 200 produk dari katalog Elektronik (varian "Series 2")
const extraPool = CATEGORY_POOLS.blue ?? [];
let extra = 0;
while (products.length < 200 && extraPool.length > 0) {
  pushProduct(categories[0], CATALOG[extraPool[extra % extraPool.length]], 2);
  extra++;
}

// --------------------------------------------------------------------------
// Customers (50)
// --------------------------------------------------------------------------
function segmentFor(orders: number, spent: number, lastDays: number): CustomerSegment {
  if (lastDays > 90) return "At Risk";
  if (spent > 15_000_000 || orders > 12) return "VIP";
  if (orders <= 1) return "New";
  return "Regular";
}

export const customers: Customer[] = Array.from({ length: 50 }, (_, i) => {
  const first = rng.pick(FIRST_NAMES);
  const last = rng.pick(LAST_NAMES);
  const loc = rng.pick(CITIES);
  const totalOrders = rng.int(1, 24);
  const totalSpent = totalOrders * rng.round(150_000, 2_500_000, 1000);
  const lastDays = rng.int(1, 160);
  return {
    id: `cust-${i + 1}`,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@mail.com`,
    phone: `08${rng.int(11, 89)}${rng.int(10000000, 99999999)}`,
    avatarSeed: `${first}${last}${i}`,
    city: loc.city,
    province: loc.province,
    segment: segmentFor(totalOrders, totalSpent, lastDays),
    totalOrders,
    totalSpent,
    lastOrderDate: daysAgo(lastDays),
    joinedDate: daysAgo(rng.int(160, 720)),
  };
});

// --------------------------------------------------------------------------
// Orders (100)
// --------------------------------------------------------------------------
const STATUS_WEIGHTS: [OrderStatus, number][] = [
  ["Delivered", 0.4],
  ["Shipping", 0.15],
  ["Packing", 0.12],
  ["Paid", 0.13],
  ["Waiting", 0.1],
  ["Cancelled", 0.1],
];
const PAYMENTS: PaymentMethod[] = [
  "QRIS", "Virtual Account", "Bank Transfer", "E-Wallet", "COD",
];
const COURIERS: Courier[] = ["JNE", "J&T", "SiCepat", "AnterAja"];

function pickStatus(): OrderStatus {
  const r = rng.next();
  let acc = 0;
  for (const [s, w] of STATUS_WEIGHTS) {
    acc += w;
    if (r <= acc) return s;
  }
  return "Delivered";
}

const activeProducts = products.filter((p) => p.status === "active");

export const orders: Order[] = Array.from({ length: 100 }, (_, i) => {
  const cust = rng.pick(customers);
  const itemCount = rng.int(1, 4);
  const chosen = rng.picks(activeProducts, itemCount);
  const items: OrderItem[] = chosen.map((p) => ({
    productId: p.id,
    name: p.name,
    price: p.price,
    qty: rng.int(1, 3),
    glyph: p.glyph,
    gradient: p.gradient,
    image: p.image,
  }));
  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  const shipping = rng.pick([0, 10_000, 15_000, 20_000, 25_000]);
  const discount = rng.bool(0.4) ? rng.round(5_000, 50_000, 1000) : 0;
  const total = subtotal + shipping - discount;
  const daysBack = rng.int(0, 90);
  const loc = rng.pick(CITIES);
  return {
    id: `order-${i + 1}`,
    code: `INV/2026/${String(1000 + i)}`,
    customerId: cust.id,
    customerName: cust.name,
    items,
    subtotal,
    shipping,
    discount,
    total,
    status: pickStatus(),
    paymentMethod: rng.pick(PAYMENTS),
    courier: rng.pick(COURIERS),
    address: {
      name: cust.name,
      phone: cust.phone,
      street: `${rng.pick(STREETS)} No. ${rng.int(1, 120)}`,
      city: loc.city,
      province: loc.province,
      postalCode: String(rng.int(10000, 99999)),
    },
    createdAt: daysAgo(daysBack),
  };
}).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

// Helpers ------------------------------------------------------------------
export function getProduct(id: string) {
  return products.find((p) => p.id === id);
}
export function reviewsFor(productId: string) {
  return reviews.filter((r) => r.productId === productId);
}
