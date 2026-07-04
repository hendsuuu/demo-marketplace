"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order, PaymentMethod, Courier, Address } from "@/types";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  glyph: string;
  gradient: [string, string];
  image: string;
  variant?: string;
  stock: number;
}

interface CartState {
  items: CartItem[];
  voucherCode: string | null;
  voucherDiscount: number;
  shipping: number;
  courier: Courier | null;
  address: Partial<Address>;
  paymentMethod: PaymentMethod | null;
  lastOrder: Order | null;

  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  setQty: (productId: string, qty: number, variant?: string) => void;
  clear: () => void;
  applyVoucher: (code: string) => { ok: boolean; message: string };
  setShipping: (courier: Courier, cost: number) => void;
  setAddress: (a: Partial<Address>) => void;
  setPayment: (p: PaymentMethod) => void;
  setLastOrder: (o: Order) => void;

  subtotal: () => number;
  total: () => number;
  count: () => number;
}

const VOUCHERS: Record<string, { type: "percent" | "fixed"; value: number; min: number }> = {
  GAJIAN25: { type: "percent", value: 25, min: 100_000 },
  ONGKIRGRATIS: { type: "fixed", value: 20_000, min: 50_000 },
  NEWUSER50: { type: "fixed", value: 50_000, min: 150_000 },
  WEEKEND15: { type: "percent", value: 15, min: 75_000 },
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      voucherCode: null,
      voucherDiscount: 0,
      shipping: 0,
      courier: null,
      address: {},
      paymentMethod: null,
      lastOrder: null,

      addItem: (item, qty = 1) =>
        set((s) => {
          const key = (i: CartItem) => i.productId + (i.variant ?? "");
          const target = key({ ...item, qty } as CartItem);
          const existing = s.items.find((i) => key(i) === target);
          if (existing) {
            return {
              items: s.items.map((i) =>
                key(i) === target
                  ? { ...i, qty: Math.min(i.stock, i.qty + qty) }
                  : i
              ),
            };
          }
          return { items: [...s.items, { ...item, qty }] };
        }),

      removeItem: (productId, variant) =>
        set((s) => ({
          items: s.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),

      setQty: (productId, qty, variant) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, qty: Math.max(1, Math.min(i.stock, qty)) }
              : i
          ),
        })),

      clear: () =>
        set({
          items: [],
          voucherCode: null,
          voucherDiscount: 0,
          shipping: 0,
          courier: null,
        }),

      applyVoucher: (code) => {
        const v = VOUCHERS[code.toUpperCase()];
        const sub = get().subtotal();
        if (!v) return { ok: false, message: "Kode voucher tidak valid" };
        if (sub < v.min)
          return { ok: false, message: `Min. belanja Rp${v.min.toLocaleString("id-ID")}` };
        const discount = v.type === "percent" ? Math.round((sub * v.value) / 100) : v.value;
        set({ voucherCode: code.toUpperCase(), voucherDiscount: discount });
        return { ok: true, message: `Voucher ${code.toUpperCase()} diterapkan!` };
      },

      setShipping: (courier, cost) => set({ courier, shipping: cost }),
      setAddress: (a) => set((s) => ({ address: { ...s.address, ...a } })),
      setPayment: (p) => set({ paymentMethod: p }),
      setLastOrder: (o) => set({ lastOrder: o }),

      subtotal: () => get().items.reduce((s, i) => s + i.price * i.qty, 0),
      total: () => {
        const s = get();
        return Math.max(0, s.subtotal() + s.shipping - s.voucherDiscount);
      },
      count: () => get().items.reduce((s, i) => s + i.qty, 0),
    }),
    {
      name: "ym-cart",
      partialize: (s) => ({ items: s.items }),
    }
  )
);
