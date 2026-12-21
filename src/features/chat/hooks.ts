"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  confirmAction,
  streamChatMessage,
  type ActionProposal,
  type ChatStreamEvent,
  type ToolCallEvent,
} from "./api";

export interface ToolCallStatus extends ToolCallEvent {
  label: string;
}

export interface UiMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  toolCalls: ToolCallStatus[];
  proposal?: ActionProposal;
  proposalStatus?: "pending" | "confirming" | "confirmed" | "rejected" | "failed";
  proposalResult?: string;
}

const TOOL_LABELS: Record<string, string> = {
  get_subscription: "Consultando assinatura",
  find_subscriptions: "Buscando assinaturas",
  list_charges: "Listando cobranças",
  list_plans: "Listando planos",
  propose_cancel_subscription: "Preparando cancelamento",
  propose_refund: "Preparando estorno",
};

export function useChat() {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const threadIdRef = useRef<string>("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!threadIdRef.current) {
      threadIdRef.current = `thread_${crypto.randomUUID()}`;
    }
  }, []);

  const patchLastAssistant = useCallback((patch: Partial<UiMessage>) => {
    setMessages((prev) => {
      const copy = [...prev];
      const last = copy[copy.length - 1];
      if (last?.role === "assistant") copy[copy.length - 1] = { ...last, ...patch };
      return copy;
    });
  }, []);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isStreaming) return;

      setError(null);
      setIsStreaming(true);

      const userMsg: UiMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
        toolCalls: [],
      };
      const assistantMsg: UiMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
        toolCalls: [],
      };
      setMessages((prev) => [...prev, userMsg, assistantMsg]);

      abortRef.current = new AbortController();

      try {
        await streamChatMessage(
          { threadId: threadIdRef.current, message: trimmed, traceId: crypto.randomUUID() },
          (event: ChatStreamEvent) => {
            if (event.type === "token") {
              setMessages((prev) => {
                const copy = [...prev];
                const last = copy[copy.length - 1];
                if (last?.role === "assistant") {
                  copy[copy.length - 1] = { ...last, content: last.content + event.text };
                }
                return copy;
              });
            } else if (event.type === "tool_call") {
              setMessages((prev) => {
                const copy = [...prev];
                const last = copy[copy.length - 1];
                if (last?.role !== "assistant") return prev;
                const calls = [...last.toolCalls];
                const idx = calls.findIndex((c) => c.toolCallId === event.toolCallId);
                const entry: ToolCallStatus = {
                  ...event,
                  label: TOOL_LABELS[event.toolName] ?? event.toolName,
                };
                if (idx >= 0) calls[idx] = entry;
                else calls.push(entry);
                copy[copy.length - 1] = { ...last, toolCalls: calls };
                return copy;
              });
            } else if (event.type === "action_proposed") {
              patchLastAssistant({ proposal: event.action, proposalStatus: "pending" });
            } else if (event.type === "error") {
              setError(event.text);
            }
          },
          abortRef.current.signal
        );
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Falha ao contatar o agente.");
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [isStreaming, patchLastAssistant]
  );

  const decide = useCallback(
    async (messageId: string, decision: "confirm" | "reject") => {
      const msg = messages.find((m) => m.id === messageId);
      if (!msg?.proposal || msg.proposalStatus === "confirming") return;

      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, proposalStatus: "confirming" } : m))
      );

      try {
        const result = await confirmAction(msg.proposal.actionId, decision);
        const status = result.status as UiMessage["proposalStatus"];
        const resumo =
          decision === "reject"
            ? "Ação rejeitada. Nada foi executado."
            : status === "confirmed"
              ? "Ação confirmada e executada na API."
              : `Falha na execução: ${result.error ?? "erro desconhecido"}`;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId ? { ...m, proposalStatus: status, proposalResult: resumo } : m
          )
        );
      } catch (err) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  proposalStatus: "failed",
                  proposalResult: err instanceof Error ? err.message : "Falha ao confirmar.",
                }
              : m
          )
        );
      }
    },
    [messages]
  );

  return { messages, isStreaming, error, send, decide };
}
