"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/skeleton";
import { formatarData } from "@/lib/format";
import { statusAssinaturaTone } from "@/lib/types";
import { useAssinaturasPaginadas, useClientes, usePlanos } from "../hooks";
import { useSubscriptionFilters } from "./filters-bar";

export function SubscriptionsTable() {
  const query = useAssinaturasPaginadas();
  const { data: clientes } = useClientes();
  const { data: planos } = usePlanos();
  const [filters] = useSubscriptionFilters();

  const clienteMap = useMemo(
    () => new Map((clientes ?? []).map((c) => [c.id, c])),
    [clientes]
  );
  const planoMap = useMemo(
    () => new Map((planos ?? []).map((p) => [p.id, p])),
    [planos]
  );

  const itens = useMemo(() => {
    const todos = query.data?.pages.flatMap((p) => p.items) ?? [];
    const busca = filters.busca.trim().toLowerCase();

    return todos
      .filter((a) => {
        if (filters.status && a.status !== filters.status) return false;
        if (filters.planoId && a.planoId !== filters.planoId) return false;
        if (busca) {
          const cliente = clienteMap.get(a.clienteId);
          const texto = `${cliente?.nome ?? ""} ${cliente?.email ?? ""}`.toLowerCase();
          if (!texto.includes(busca)) return false;
        }
        return true;
      })
      .sort((a, b) => b.dataInicioUtc.localeCompare(a.dataInicioUtc));
  }, [query.data, filters, clienteMap]);

  if (query.isPending) {
    return (
      <Card>
        <TableSkeleton />
      </Card>
    );
  }

  if (query.isError) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-red-600">
          Não foi possível carregar as assinaturas.
        </p>
        <Button variant="secondary" className="mt-4" onClick={() => query.refetch()}>
          Tentar novamente
        </Button>
      </Card>
    );
  }

  if (itens.length === 0 && !query.hasNextPage) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm font-medium text-zinc-700">Nenhuma assinatura encontrada</p>
        <p className="mt-1 text-sm text-zinc-500">
          Ajuste os filtros ou crie uma nova assinatura.
        </p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Plano</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Início</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {itens.map((a) => {
              const cliente = clienteMap.get(a.clienteId);
              const plano = planoMap.get(a.planoId);
              return (
                <tr key={a.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-zinc-900">
                      {cliente?.nome ?? "—"}
                    </div>
                    <div className="text-xs text-zinc-500">{cliente?.email ?? a.clienteId}</div>
                  </td>
                  <td className="px-4 py-3 text-zinc-700">{plano?.nome ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge tone={statusAssinaturaTone(a.status)}>{a.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{formatarData(a.dataInicioUtc)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/subscriptions/${a.id}`}
                      className="text-sm font-medium text-laranja-700 hover:underline"
                    >
                      Detalhes
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-100 px-4 py-3">
        <span className="text-xs text-zinc-500">
          {itens.length} assinatura(s) carregada(s)
          {query.isFetchingNextPage ? " · carregando..." : ""}
        </span>
        {query.hasNextPage && (
          <Button
            variant="secondary"
            disabled={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          >
            Carregar mais
          </Button>
        )}
      </div>
    </Card>
  );
}
