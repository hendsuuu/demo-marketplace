"use client";

import { create } from "zustand";
import type { Order, OrderStatus, Product, Voucher } from "@/types";
import { products as seedProducts, orders as seedOrders, customers } from "@/lib/mock/data";
import { vouchers as seedVouchers } from "@/lib/mock/marketing";
import { GRADIENTS, NOW } from "@/lib/mock/seed";
import { ALL_IMAGES, IMAGE_POOLS } from "@/lib/mock/product-images";

let idCounter = 9000;
const nextId = (prefix: string) => `${prefix}-${++idCounter}`;

interface DataState {
  products: Product[];
  orders: Order[];
  vouchers: Voucher[];

  // Product CRUD
  addProduct: (p: Partial<Product>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Pricing
  updatePrice: (id: string, price: number) => void;

  // Orders
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  addOrder: (o: Order) => void;

  // Vouchers
  addVoucher: (v: Partial<Voucher>) => Voucher;
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export const useDataStore = create<DataState>((set, get) => ({
  products: seedProducts,
  orders: seedOrders,
  vouchers: seedVouchers,

  addProduct: (p) => {
    const id = nextId("prod");
    const name = p.name ?? "Produk Baru";
    const product: Product = {
      id,
      name,
      slug: slugify(name) + "-" + id,
      sku: p.sku ?? `SKU-NEW-${id.toUpperCase()}`,
      categoryId: p.categoryId ?? "cat-1",
      categoryName: p.categoryName ?? "Elektronik",
      brand: p.brand ?? "Aura",
      price: p.price ?? 100_000,
      compareAtPrice: p.compareAtPrice ?? null,
      discountPct: p.discountPct ?? 0,
      stock: p.stock ?? 50,
      rating: p.rating ?? 5,
      reviewCount: 0,
      sold: 0,
      description: p.description ?? `${name} — produk baru yang ditambahkan.`,
      tags: p.tags ?? ["Baru"],
      variants: p.variants ?? [{ name: "Warna", options: ["Hitam", "Putih"] }],
      gradient: p.gradient ?? GRADIENTS.green,
      glyph: p.glyph ?? "🆕",
      image: p.image ?? ALL_IMAGES[idCounter % ALL_IMAGES.length],
      status: p.status ?? "active",
      featured: p.featured ?? false,
      flashSale: p.flashSale ?? false,
      createdAt: NOW.toISOString(),
    };
    set((s) => ({ products: [product, ...s.products] }));
    return product;
  },

  updateProduct: (id, patch) =>
    set((s) => ({
      products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })),

  deleteProduct: (id) =>
    set((s) => ({ products: s.products.filter((p) => p.id !== id) })),

  updatePrice: (id, price) =>
    set((s) => ({
      products: s.products.map((p) => (p.id === id ? { ...p, price } : p)),
    })),

  updateOrderStatus: (id, status) =>
    set((s) => ({
      orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    })),

  addOrder: (o) => set((s) => ({ orders: [o, ...s.orders] })),

  addVoucher: (v) => {
    const voucher: Voucher = {
      id: nextId("vc"),
      code: v.code ?? "PROMO",
      type: v.type ?? "percent",
      value: v.value ?? 10,
      minSpend: v.minSpend ?? 0,
      quota: v.quota ?? 1000,
      used: 0,
      expiresAt: v.expiresAt ?? NOW.toISOString(),
      active: true,
    };
    set((s) => ({ vouchers: [voucher, ...s.vouchers] }));
    return voucher;
  },
}));

export { customers };
