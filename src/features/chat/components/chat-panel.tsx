"use client";

import { useEffect, useRef, useState } from "react";
import { useChat, type UiMessage } from "../hooks";
import { Button } from "@/components/ui/button";

const SUGESTOES = [
  "Quais planos estão disponíveis?",
  "Mostre as cobranças da assinatura <id>",
  "Quero cancelar uma assinatura",
];

export function ChatPanel() {
  const { messages, isStreaming, error, send, decide } = useChat();
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    const text = input;
    setInput("");
    void send(text);
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-7rem)] max-w-3xl flex-col">
      <div className="mb-4">
        <h1 className="text-xl font-bold text-zinc-900">Assistente</h1>
        <p className="text-sm text-zinc-500">
          Consulte assinaturas, cobranças e planos. Ações sensíveis exigem sua confirmação.
        </p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-xl border border-zinc-200 bg-white p-4">
        {messages.length === 0 && (
          <div className="space-y-3 pt-8 text-center">
            <p className="text-sm text-zinc-500">Como posso ajudar?</p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGESTOES.map((s) => (
                <button
                  key={s}
                  onClick={() => void send(s)}
                  className="rounded-full border border-laranja-300 bg-laranja-50 px-3 py-1.5 text-xs text-laranja-800 hover:bg-laranja-100"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} onDecide={decide} />
        ))}

        {isStreaming && messages[messages.length - 1]?.role === "assistant" && (
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-laranja-500" />
            assistente digitando…
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pergunte sobre assinaturas, cobranças ou peça uma ação…"
          className="flex-1 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm outline-none focus:border-laranja-500 focus:ring-1 focus:ring-laranja-500"
          disabled={isStreaming}
        />
        <Button type="submit" disabled={isStreaming || !input.trim()}>
          Enviar
        </Button>
      </form>
    </div>
  );
}

function MessageBubble({
  message,
  onDecide,
}: {
  message: UiMessage;
  onDecide: (id: string, decision: "confirm" | "reject") => void;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-laranja-600 px-4 py-2.5 text-sm text-white">
          {message.content}
        </div>
      </div>
    );
  }

  if (message.role === "assistant") {
    return (
      <div className="space-y-2">
        {message.toolCalls.length > 0 && (
          <div className="space-y-1">
            {message.toolCalls.map((c) => (
              <div
                key={c.toolCallId}
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${
                  c.status === "error"
                    ? "bg-red-50 text-red-700"
                    : c.status === "finished"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-zinc-100 text-zinc-600"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    c.status === "finished" ? "bg-emerald-500" : c.status === "error" ? "bg-red-500" : "animate-pulse bg-laranja-500"
                  }`}
                />
                {c.label}
                {c.status === "error" && c.detail ? ` — ${c.detail}` : ""}
              </div>
            ))}
          </div>
        )}

        {message.content && (
          <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-800 whitespace-pre-wrap">
            {message.content}
          </div>
        )}

        {message.proposal && (
          <ProposalCard message={message} onDecide={onDecide} />
        )}
      </div>
    );
  }

  return null;
}

function ProposalCard({
  message,
  onDecide,
}: {
  message: UiMessage;
  onDecide: (id: string, decision: "confirm" | "reject") => void;
}) {
  const p = message.proposal!;
  const status = message.proposalStatus ?? "pending";

  const statusLabel: Record<string, string> = {
    pending: "Aguardando confirmação",
    confirming: "Processando…",
    confirmed: "Confirmada",
    rejected: "Rejeitada",
    failed: "Falhou",
  };

  return (
    <div className="max-w-[85%] rounded-xl border-2 border-laranja-300 bg-laranja-50 p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-laranja-800">
          Ação sensível — {p.acao === "cancel_subscription" ? "cancelamento" : "estorno"}
        </span>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
            status === "confirmed"
              ? "bg-emerald-100 text-emerald-700"
              : status === "failed"
                ? "bg-red-100 text-red-700"
                : status === "rejected"
                  ? "bg-zinc-200 text-zinc-600"
                  : "bg-amber-100 text-amber-800"
          }`}
        >
          {statusLabel[status] ?? status}
        </span>
      </div>

      <p className="text-sm text-zinc-800">{p.resumo}</p>
      <p className="mt-1 text-[11px] text-zinc-500">
        Idempotency key: <code>{p.idempotencyKey.slice(0, 8)}…</code> · Ação: <code>{p.actionId}</code>
      </p>

      {status === "pending" && (
        <div className="mt-3 flex gap-2">
          <Button
            onClick={() => onDecide(message.id, "confirm")}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            Confirmar execução
          </Button>
          <Button
            variant="secondary"
            onClick={() => onDecide(message.id, "reject")}
          >
            Rejeitar
          </Button>
        </div>
      )}

      {message.proposalResult && (
        <p className="mt-2 text-xs text-zinc-600">{message.proposalResult}</p>
      )}
    </div>
  );
}
