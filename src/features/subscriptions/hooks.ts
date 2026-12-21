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
    queryKey: ["subscriptions", "paginado"],
    queryFn: ({ pageParam }) =>
      fetchAssinaturas({ limit: PAGE_SIZE, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useTodasAssinaturas() {
  return useQuery({
    queryKey: ["subscriptions", "todos"],
    queryFn: () => fetchTodasAssinaturas(),
  });
}

export function useAssinaturaPorId(id: string) {
  return useQuery({
    queryKey: ["subscriptions", "todos"],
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
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    },
  });
}

export function useCancelarAssinatura() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelarAssinatura,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["cobrancas"] });
    },
  });
}
