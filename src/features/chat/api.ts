import { obterToken } from "@/lib/session";

const AGENT_URL = process.env.NEXT_PUBLIC_AGENT_URL ?? "http://localhost:8787";

export interface ToolCallEvent {
  type: "tool_call";
  toolCallId: string;
  toolName: string;
  status: "started" | "finished" | "error";
  detail?: string;
  args?: unknown;
}

export interface ActionProposal {
  status: string;
  acao: string;
  actionId: string;
  idempotencyKey: string;
  resumo: string;
  instrucao?: string;
}

export type ChatStreamEvent =
  | { type: "token"; text: string }
  | ToolCallEvent
  | { type: "action_proposed"; action: ActionProposal }
  | { type: "done"; steps: number; promptVersionId: string }
  | { type: "error"; text: string };

export interface ConfirmResult {
  actionId: string;
  status: string;
  result?: unknown;
  error?: string | null;
}

function authHeaders(): Record<string, string> {
  const token = obterToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/** Envia mensagem e consome o stream SSE via fetch (EventSource não suporta POST). */
export async function streamChatMessage(
  payload: { threadId: string; message: string; traceId?: string },
  onEvent: (event: ChatStreamEvent) => void,
  signal?: AbortSignal
): Promise<void> {
  const response = await fetch(`${AGENT_URL}/chat/messages`, {
    method: "POST",
    headers: {
      ...authHeaders(),
      ...(payload.traceId ? { "x-trace-id": payload.traceId } : {}),
    },
    body: JSON.stringify(payload),
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    let message = `Erro ${response.status}`;
    try {
      const body = await response.json();
      message = body.erro ?? body.error ?? message;
    } catch {
      // sem corpo JSON
    }
    throw new Error(message);
  }

  if (!response.body) throw new Error("Resposta sem corpo.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let idx: number;
    while ((idx = buffer.indexOf("\n\n")) >= 0) {
      const raw = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      const event = parseSseBlock(raw);
      if (event) onEvent(event);
    }
  }
}

function parseSseBlock(block: string): ChatStreamEvent | null {
  let eventName = "";
  let data = "";
  for (const line of block.split("\n")) {
    if (line.startsWith("event:")) eventName = line.slice(6).trim();
    else if (line.startsWith("data:")) data += line.slice(5).trim();
  }
  if (!data) return null;
  try {
    const parsed = JSON.parse(data) as Record<string, unknown>;
    if (eventName === "token") return { type: "token", text: String(parsed.text ?? "") };
    if (eventName === "error") return { type: "error", text: String(parsed.text ?? "Erro desconhecido") };
    return { type: eventName, ...parsed } as ChatStreamEvent;
  } catch {
    return null;
  }
}

export async function confirmAction(actionId: string, decision: "confirm" | "reject"): Promise<ConfirmResult> {
  const response = await fetch(`${AGENT_URL}/chat/actions/${actionId}/confirm`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ decision }),
    cache: "no-store",
  });

  const body = (await response.json().catch(() => ({}))) as ConfirmResult & { error?: string };
  if (!response.ok) {
    throw new Error(body.error ?? `Erro ${response.status}`);
  }
  return body;
}
