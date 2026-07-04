"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order } from "@/types";
import { orders as seedOrders } from "@/lib/mock/data";

interface MyOrdersState {
  myOrders: Order[];
  addMyOrder: (o: Order) => void;
}

// Seed with a few sample orders so history is never empty on first visit.
const sampleHistory = seedOrders.slice(0, 3);

export const useMyOrdersStore = create<MyOrdersState>()(
  persist(
    (set) => ({
      myOrders: sampleHistory,
      addMyOrder: (o) => set((s) => ({ myOrders: [o, ...s.myOrders] })),
    }),
    { name: "ym-my-orders" }
  )
);
