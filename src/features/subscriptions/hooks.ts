"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  cancelarAssinatura,
  criarAssinatura,
  fetchAssinaturas,
  fetchTodosClientes,
  fetchTodosPlanos,
  fetchTodasAssinaturas,
} from "./api";

const PAGE_SIZE = 20;

export function useAssinaturasPaginadas() {
  return useInfiniteQuery({
    queryKey: ["assinaturas", "paginado"],
    queryFn: ({ pageParam }) =>
      fetchAssinaturas({ limit: PAGE_SIZE, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useTodasAssinaturas() {
  return useQuery({
    queryKey: ["assinaturas", "todos"],
    queryFn: () => fetchTodasAssinaturas(),
  });
}

export function useAssinaturaPorId(id: string) {
  return useQuery({
    queryKey: ["assinaturas", "todos"],
    queryFn: () => fetchTodasAssinaturas(),
    select: (items) => items.find((a) => a.id === id),
  });
}

export function useClientes() {
  return useQuery({ queryKey: ["clientes"], queryFn: () => fetchTodosClientes() });
}

export function usePlanos() {
  return useQuery({ queryKey: ["planos"], queryFn: () => fetchTodosPlanos() });
}

export function useCriarAssinatura() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: criarAssinatura,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assinaturas"] });
    },
  });
}

export function useCancelarAssinatura() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelarAssinatura,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assinaturas"] });
      queryClient.invalidateQueries({ queryKey: ["cobrancas"] });
    },
  });
}
