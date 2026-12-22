"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelarMeAssinatura,
  criarMeAssinatura,
  fetchMeAssinatura,
  fetchMeCobrancas,
  fetchMePlanos,
  pagarCobranca,
} from "./api";
import type { StatusCobranca } from "@/lib/types";

export function useMePlanos() {
  return useQuery({
    queryKey: ["me", "planos"],
    queryFn: () => fetchMePlanos({ limit: 50 }),
  });
}

export function useMeAssinatura() {
  return useQuery({
    queryKey: ["me", "assinatura"],
    queryFn: fetchMeAssinatura,
    retry: (count, err) => {
      // 404 = cliente ainda não assinou nada — não é erro de rede.
      if ((err as { status?: number }).status === 404) return false;
      return count < 2;
    },
  });
}

export function useMeCobrancas(status?: StatusCobranca) {
  return useInfiniteQuery({
    queryKey: ["me", "cobrancas", status ?? "todas"],
    queryFn: ({ pageParam }) => fetchMeCobrancas({ limit: 10, cursor: pageParam, status }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useCriarMeAssinatura() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ planoId, idempotencyKey }: { planoId: string; idempotencyKey: string }) =>
      criarMeAssinatura(planoId, idempotencyKey),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function useCancelarMeAssinatura() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (motivo?: string) => cancelarMeAssinatura(motivo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function usePagarCobranca() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cobrancaId: string) => pagarCobranca(cobrancaId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me", "cobrancas"] });
      void queryClient.invalidateQueries({ queryKey: ["me", "assinatura"] });
    },
  });
}
