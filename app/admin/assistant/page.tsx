"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Send, Sparkles, Plus, MessageSquare, Zap, History, Bot,
  Package, Ticket, BarChart3, FileText, Search, Tag, Trash2, ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { useAIStore } from "@/lib/store/ai-store";
import { useAssistant } from "@/lib/ai/use-assistant";
import { MessageContent } from "@/components/ai/message-content";
import { ToolCalls } from "@/components/ai/tool-calls";
import { suggestedPrompts } from "@/lib/mock/misc";
import { GradientAvatar } from "@/components/shared/gradient-avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

const QUICK = [
  { icon: Package, label: "Tambah Produk", prompt: "Tambahkan produk baru Aura Smart Lamp harga 250rb" },
  { icon: Ticket, label: "Buat Voucher", prompt: "Buat voucher diskon 30%" },
  { icon: BarChart3, label: "Analisa Toko", prompt: "Analisa performa toko minggu ini" },
  { icon: FileText, label: "Buat Laporan", prompt: "Generate laporan penjualan" },
  { icon: Zap, label: "Produk Laris", prompt: "Produk paling laris" },
  { icon: Search, label: "Cek Stok", prompt: "Barang apa yang hampir habis?" },
];

const RECENT_ICONS: Record<string, LucideIcon> = {
  add: Plus, price: Tag, voucher: Ticket, report: FileText, delete: Trash2,
};

function AssistantInner() {
  const params = useSearchParams();
  const { messages, conversations, recent, activeId, newConversation, selectConversation } = useAIStore();
  const { send, isBusy } = useAssistant();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const firedRef = useRef(false);

  // auto-send from ?q= (command palette / hero)
  useEffect(() => {
    const q = params.get("q");
    if (q && !firedRef.current) {
      firedRef.current = true;
      send(q);
    }
  }, [params, send]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const submit = () => {
    if (!input.trim() || isBusy) return;
    send(input);
    setInput("");
  };

  return (
    <div className="grid h-[calc(100vh-72px-2rem)] gap-4 lg:h-[calc(100vh-72px-3rem)] lg:grid-cols-[260px_1fr_280px]">
      {/* LEFT — history */}
      <aside className="hidden flex-col rounded-md border border-border bg-surface lg:flex">
        <div className="p-3">
          <Button className="w-full gap-2" onClick={newConversation}><Plus className="h-4 w-4" /> Chat Baru</Button>
        </div>
        <div className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase text-muted">
          <History className="h-3 w-3" /> Riwayat
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-2 no-scrollbar">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => selectConversation(c.id)}
              className={cn(
                "flex w-full items-start gap-2 rounded-md px-3 py-2.5 text-left text-sm transition",
                activeId === c.id ? "bg-surface-2 text-heading" : "text-body hover:bg-surface-2/60"
              )}
            >
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <div className="line-clamp-1">{c.title}</div>
                <div className="text-xs text-muted">{timeAgo(c.createdAt)}</div>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* CENTER — conversation */}
      <div className="flex flex-col overflow-hidden rounded-md border border-border bg-surface">
        <div className="flex items-center gap-3 border-b border-border px-5 py-3">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-pill bg-primary text-on-primary">
            <Bot className="h-5 w-5" />
            <span className="absolute -bottom-0 -right-0 h-3 w-3 rounded-full bg-success ring-2 ring-surface" />
          </span>
          <div>
            <div className="text-sm font-semibold text-heading">AI Assistant</div>
            <div className="text-xs text-success">● Online · siap membantu</div>
          </div>
          <span className="ml-auto rounded-pill bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">GPT-Sim</span>
        </div>

        {/* messages */}
        <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto p-5">
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}
            >
              {m.role === "assistant" ? (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-primary text-on-primary"><Bot className="h-4 w-4" /></span>
              ) : (
                <GradientAvatar seed="admin-user" name="Admin" className="h-8 w-8 shrink-0 text-[10px]" />
              )}
              <div className={cn("max-w-[80%] rounded-md px-4 py-3", m.role === "user" ? "bg-primary text-on-primary" : "bg-surface-2")}>
                {m.role === "assistant" && m.toolCalls && <ToolCalls calls={m.toolCalls} />}
                {m.content ? (
                  m.role === "user"
                    ? <p className="text-sm leading-relaxed">{m.content}</p>
                    : <MessageContent text={m.content} />
                ) : (
                  m.role === "assistant" && (!m.toolCalls?.length) && (
                    <span className="flex gap-1 py-1">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </span>
                  )
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* input */}
        <div className="border-t border-border p-4">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {suggestedPrompts.slice(0, 4).map((p) => (
              <button key={p} onClick={() => !isBusy && send(p)} disabled={isBusy}
                className="rounded-pill border border-border px-3 py-1 text-xs text-body transition hover:border-primary/40 hover:text-primary disabled:opacity-50">
                {p}
              </button>
            ))}
          </div>
          <div className="flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
              placeholder="Ketik perintah untuk AI... (mis. Tambahkan produk baru)"
              className="max-h-32 min-h-[52px] flex-1 resize-none rounded-md"
              rows={1}
            />
            <Button size="icon" className="h-[52px] w-[52px] shrink-0" onClick={submit} disabled={isBusy || !input.trim()}>
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* RIGHT — quick actions / recent */}
      <aside className="hidden flex-col gap-4 overflow-y-auto lg:flex no-scrollbar">
        <div className="rounded-md border border-border bg-surface p-4">
          <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-heading"><Zap className="h-4 w-4 text-primary" /> Quick Actions</div>
          <div className="grid grid-cols-2 gap-2">
            {QUICK.map((q) => (
              <button key={q.label} onClick={() => !isBusy && send(q.prompt)} disabled={isBusy}
                className="flex flex-col items-center gap-1.5 rounded-md border border-border p-3 text-center transition hover:border-primary/40 hover:bg-surface-2 disabled:opacity-50">
                <q.icon className="h-4 w-4 text-primary" />
                <span className="text-xs text-body">{q.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-border bg-surface p-4">
          <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-heading"><Sparkles className="h-4 w-4 text-primary" /> Suggested Prompt</div>
          <div className="space-y-1.5">
            {suggestedPrompts.slice(4).map((p) => (
              <button key={p} onClick={() => !isBusy && send(p)} disabled={isBusy}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-body transition hover:bg-surface-2 disabled:opacity-50">
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-primary" /> {p}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-border bg-surface p-4">
          <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-heading"><History className="h-4 w-4 text-primary" /> Recent Actions</div>
          <div className="space-y-2.5">
            {recent.map((r) => {
              const RIcon = RECENT_ICONS[r.icon] ?? Sparkles;
              return (
              <div key={r.id} className="flex items-start gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-surface-2 text-primary">
                  <RIcon className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-heading">{r.label}</div>
                  <div className="line-clamp-1 text-xs text-muted">{r.detail}</div>
                  <div className="text-[10px] text-muted">{timeAgo(r.time)}</div>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-body">Memuat AI Assistant...</div>}>
      <AssistantInner />
    </Suspense>
  );
}
