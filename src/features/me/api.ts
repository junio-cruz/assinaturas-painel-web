import { apiFetch } from "@/lib/api-client";
import type { Cobranca, Paginado, Plano, StatusCobranca } from "@/lib/types";

export interface AssinaturaDetalhe {
  id: string;
  clienteId: string;
  clienteNome: string;
  clienteEmail: string;
  planoId: string;
  planoNome: string;
  precoMensal: number;
  status: string;
  dataInicioUtc: string;
  dataCancelamentoUtc: string | null;
  versao: number;
}

export interface CriarAssinaturaResult {
  assinaturaId: string;
  clienteId: string;
  planoId: string;
  status: number;
  dataInicioUtc: string;
  primeiraCobrancaId: string | null;
}

export interface PagarResult {
  cobrancaId: string;
  status: StatusCobranca;
  pagoEmUtc: string;
}

function query(params: Record<string, string | number | undefined | null>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export function fetchMePlanos(params: { limit?: number; cursor?: string | null } = {}) {
  return apiFetch<Paginado<Plano>>(`/me/planos${query({ limit: params.limit ?? 20, cursor: params.cursor })}`);
}

export function fetchMeAssinatura() {
  return apiFetch<AssinaturaDetalhe>("/me/assinatura");
}

export function criarMeAssinatura(planoId: string, idempotencyKey: string) {
  return apiFetch<CriarAssinaturaResult>("/me/assinatura", {
    method: "POST",
    body: JSON.stringify({ planoId }),
    idempotencyKey,
  });
}

export function cancelarMeAssinatura(motivo?: string) {
  return apiFetch<void>(`/me/assinatura/cancel${motivo ? `?motivo=${encodeURIComponent(motivo)}` : ""}`, {
    method: "POST",
    idempotencyKey: crypto.randomUUID(),
  });
}

export function fetchMeCobrancas(params: {
  limit?: number;
  cursor?: string | null;
  status?: StatusCobranca;
} = {}) {
  return apiFetch<Paginado<Cobranca>>(
    `/me/cobrancas${query({ limit: params.limit ?? 20, cursor: params.cursor, status: params.status })}`
  );
}

export function pagarCobranca(cobrancaId: string) {
  return apiFetch<PagarResult>(`/me/cobrancas/${cobrancaId}/pagar`, { method: "POST" });
}
