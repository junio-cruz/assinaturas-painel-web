import { apiFetch } from "@/lib/api-client";
import type { Cobranca, Paginado, StatusCobranca } from "@/lib/types";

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

export function fetchCobrancas(params: {
  limit?: number;
  cursor?: string | null;
  status?: StatusCobranca;
  assinaturaId?: string;
}) {
  return apiFetch<Paginado<Cobranca>>(`/cobrancas${query(params)}`);
}

export async function fetchTodasCobrancas(limiteMaximoPaginas = 20) {
  const todas: Cobranca[] = [];
  let cursor: string | null = null;

  for (let i = 0; i < limiteMaximoPaginas; i++) {
    const pagina = await fetchCobrancas({ limit: 100, cursor });
    todas.push(...pagina.items);
    cursor = pagina.nextCursor;
    if (!cursor) break;
  }

  return todas;
}

export function gerarCobranca(input: {
  assinaturaId: string;
  vencimentoUtc?: string;
  idempotencyKey: string;
}) {
  return apiFetch<{ id: string }>("/cobrancas", {
    method: "POST",
    body: JSON.stringify({
      assinaturaId: input.assinaturaId,
      vencimentoUtc: input.vencimentoUtc,
    }),
    idempotencyKey: input.idempotencyKey,
  });
}
