"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { useAIStore } from "@/lib/store/ai-store";
import { resolveIntent } from "./intents";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useAssistant() {
  const {
    pushMessage,
    updateMessage,
    patchToolCall,
    addRecent,
    setBusy,
    isBusy,
  } = useAIStore();

  const send = useCallback(
    async (text: string) => {
      if (!text.trim() || useAIStore.getState().isBusy) return;

      pushMessage({ role: "user", content: text });
      setBusy(true);

      const res = resolveIntent(text);

      // Assistant "thinking" placeholder with pending tool calls
      const assistantId = pushMessage({
        role: "assistant",
        content: "",
        toolCalls: res.toolCalls.map((tc) => ({ ...tc, status: "pending" })),
      });

      await delay(500);

      // Step through each tool call: running -> done
      for (let i = 0; i < res.toolCalls.length; i++) {
        patchToolCall(assistantId, i, { status: "running" });
        await delay(650 + i * 120);
        patchToolCall(assistantId, i, {
          status: "done",
          result: res.toolCalls[i].result ?? "OK",
        });
      }

      // Apply side effects (mutate data store)
      res.apply?.();

      await delay(300);

      // Stream the reply text
      const full = res.reply;
      const chunks = full.split(/(\s+)/);
      let acc = "";
      for (let i = 0; i < chunks.length; i++) {
        acc += chunks[i];
        updateMessage(assistantId, { content: acc });
        if (i % 2 === 0) await delay(18);
      }

      if (res.recent) addRecent(res.recent);
      if (res.toast) toast.success(res.toast);

      setBusy(false);
    },
    [pushMessage, updateMessage, patchToolCall, addRecent, setBusy]
  );

  return { send, isBusy };
}
