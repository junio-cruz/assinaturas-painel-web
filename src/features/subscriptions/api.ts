import { apiFetch } from "@/lib/api-client";
import type { Assinatura, Cliente, Paginado, Plano } from "@/lib/types";

function query(params: Record<string, string | number | boolean | undefined | null>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export function fetchAssinaturas(params: {
  limit?: number;
  cursor?: string | null;
  clienteId?: string;
}) {
  return apiFetch<Paginado<Assinatura>>(`/assinaturas${query(params)}`);
}

export function criarAssinatura(input: {
  clienteId: string;
  planoId: string;
  idempotencyKey: string;
}) {
  return apiFetch<{ assinaturaId: string }>("/assinaturas", {
    method: "POST",
    body: JSON.stringify({
      clienteId: input.clienteId,
      planoId: input.planoId,
    }),
    idempotencyKey: input.idempotencyKey,
  });
}

export function cancelarAssinatura(id: string) {
  return apiFetch<void>(`/assinaturas/${id}/cancelar`, { method: "DELETE" });
}

export function fetchClientes(params: { limit?: number; cursor?: string | null } = {}) {
  return apiFetch<Paginado<Cliente>>(`/clientes${query(params)}`);
}

export function criarCliente(input: { nome: string; email: string; documento?: string }) {
  return apiFetch<Cliente>("/clientes", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function fetchTodasAssinaturas(limiteMaximoPaginas = 20) {
  const todas: Assinatura[] = [];
  let cursor: string | null = null;

  for (let i = 0; i < limiteMaximoPaginas; i++) {
    const pagina = await fetchAssinaturas({ limit: 100, cursor });
    todas.push(...pagina.items);
    cursor = pagina.nextCursor;
    if (!cursor) break;
  }

  return todas;
}

export async function fetchTodosClientes(limiteMaximoPaginas = 20) {
  const todos: Cliente[] = [];
  let cursor: string | null = null;

  for (let i = 0; i < limiteMaximoPaginas; i++) {
    const pagina = await fetchClientes({ limit: 100, cursor });
    todos.push(...pagina.items);
    cursor = pagina.nextCursor;
    if (!cursor) break;
  }

  return todos;
}

export async function fetchTodosPlanos(limiteMaximoPaginas = 20) {
  const todos: Plano[] = [];
  let cursor: string | null = null;

  for (let i = 0; i < limiteMaximoPaginas; i++) {
    const pagina = await fetchPlanos({ limit: 100, cursor });
    todos.push(...pagina.items);
    cursor = pagina.nextCursor;
    if (!cursor) break;
  }

  return todos;
}

export function fetchPlanos(
  params: {
    limit?: number;
    cursor?: string | null;
    nome?: string;
    ativo?: boolean;
  } = {}
) {
  return apiFetch<Paginado<Plano>>(`/planos${query(params)}`);
}
