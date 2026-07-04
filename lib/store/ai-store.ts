"use client";

import { create } from "zustand";
import type { ChatMessage, Conversation, RecentAction, ToolCall } from "@/types";
import { conversationHistory, recentActions } from "@/lib/mock/misc";
import { NOW } from "@/lib/mock/seed";

let msgId = 0;
const nextMsgId = () => `msg-${++msgId}`;

interface AIState {
  conversations: Conversation[];
  activeId: string;
  messages: ChatMessage[];
  recent: RecentAction[];
  isBusy: boolean;

  setBusy: (v: boolean) => void;
  newConversation: () => void;
  selectConversation: (id: string) => void;
  pushMessage: (m: Omit<ChatMessage, "id" | "timestamp">) => string;
  updateMessage: (id: string, patch: Partial<ChatMessage>) => void;
  patchToolCall: (msgId: string, index: number, patch: Partial<ToolCall>) => void;
  addRecent: (r: Omit<RecentAction, "id" | "time">) => void;
  resetMessages: () => void;
}

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Halo! Saya **AI Assistant** — asisten admin marketplace Anda. Saya bisa mengelola produk, order, pelanggan, inventaris, marketing, dan membaca analytics hanya lewat percakapan. Ada yang bisa saya bantu hari ini?",
  timestamp: NOW.toISOString(),
};

export const useAIStore = create<AIState>((set) => ({
  conversations: conversationHistory,
  activeId: conversationHistory[0]?.id ?? "conv-1",
  messages: [WELCOME],
  recent: recentActions,
  isBusy: false,

  setBusy: (v) => set({ isBusy: v }),

  newConversation: () => {
    const id = `conv-${Date.now() % 100000}`;
    set((s) => ({
      conversations: [
        { id, title: "Percakapan Baru", createdAt: NOW.toISOString(), messages: [] },
        ...s.conversations,
      ],
      activeId: id,
      messages: [WELCOME],
    }));
  },

  selectConversation: (id) => set({ activeId: id, messages: [WELCOME] }),

  pushMessage: (m) => {
    const id = nextMsgId();
    set((s) => ({
      messages: [...s.messages, { ...m, id, timestamp: NOW.toISOString() }],
    }));
    return id;
  },

  updateMessage: (id, patch) =>
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    })),

  patchToolCall: (id, index, patch) =>
    set((s) => ({
      messages: s.messages.map((m) => {
        if (m.id !== id || !m.toolCalls) return m;
        const toolCalls = m.toolCalls.map((tc, i) =>
          i === index ? { ...tc, ...patch } : tc
        );
        return { ...m, toolCalls };
      }),
    })),

  addRecent: (r) =>
    set((s) => ({
      recent: [
        { ...r, id: `ra-${Date.now() % 100000}`, time: NOW.toISOString() },
        ...s.recent,
      ].slice(0, 8),
    })),

  resetMessages: () => set({ messages: [WELCOME] }),
}));
