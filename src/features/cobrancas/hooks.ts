"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { fetchCobrancas, fetchTodasCobrancas } from "./api";
import type { Cobranca, StatusCobranca } from "@/lib/types";

const PAGE_SIZE = 20;

export function useCobrancasPaginadas(status?: StatusCobranca) {
  return useInfiniteQuery({
    queryKey: ["cobrancas", "paginado", status ?? "todos"],
    queryFn: ({ pageParam }) =>
      fetchCobrancas({ limit: PAGE_SIZE, cursor: pageParam, status }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useTodasCobrancas() {
  return useQuery({ queryKey: ["cobrancas", "todos"], queryFn: () => fetchTodasCobrancas() });
}

export function useCobrancasDaAssinatura(assinaturaId: string) {
  return useQuery({
    queryKey: ["cobrancas", "assinatura", assinaturaId],
    queryFn: async () => {
      const todas: Cobranca[] = [];
      let cursor: string | null = null;
      for (let i = 0; i < 20; i++) {
        const pagina = await fetchCobrancas({
          limit: 100,
          cursor,
          assinaturaId,
        });
        todas.push(...pagina.items);
        cursor = pagina.nextCursor;
        if (!cursor) break;
      }
      return todas.sort(
        (a, b) =>
          new Date(b.vencimentoUtc).getTime() - new Date(a.vencimentoUtc).getTime()
      );
    },
  });
}
