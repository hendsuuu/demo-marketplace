"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, Wrench } from "lucide-react";
import type { ToolCall } from "@/types";
import { cn } from "@/lib/utils";

export function ToolCalls({ calls }: { calls: ToolCall[] }) {
  if (!calls?.length) return null;
  return (
    <div className="mb-3 space-y-1.5 rounded-md border border-border bg-surface-2/50 p-3">
      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
        <Wrench className="h-3 w-3" /> Tool Calling
      </div>
      <AnimatePresence>
        {calls.map((c, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-2.5 text-sm"
          >
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                c.status === "done" ? "bg-success text-white" :
                c.status === "running" ? "bg-primary text-white" : "bg-surface-2 text-muted"
              )}
            >
              {c.status === "done" ? <Check className="h-3 w-3" strokeWidth={3} /> :
               c.status === "running" ? <Loader2 className="h-3 w-3 animate-spin" /> :
               <span className="h-1.5 w-1.5 rounded-full bg-current" />}
            </span>
            <span className="rounded-sm bg-surface px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary">
              {c.tool}
            </span>
            <span className={cn("flex-1", c.status === "pending" ? "text-muted" : "text-body")}>
              {c.label}
            </span>
            {c.status === "done" && c.result && (
              <span className="text-xs font-medium text-success">{c.result}</span>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
