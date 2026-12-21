"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/field";
import { TableSkeleton } from "@/components/ui/skeleton";
import { formatarData, formatarMoeda } from "@/lib/format";
import {
  STATUS_COBRANCA_LABEL,
  StatusCobranca,
  statusCobrancaTone,
} from "@/lib/types";
import { useCobrancasPaginadas } from "../hooks";
import { useAssinaturasPaginadas } from "@/features/subscriptions/hooks";

const STATUS_FILTROS: { value: string; label: string }[] = [
  { value: "", label: "Todos os status" },
  { value: String(StatusCobranca.Pendente), label: "Pendente" },
  { value: String(StatusCobranca.Paga), label: "Paga" },
  { value: String(StatusCobranca.Recusada), label: "Recusada" },
  { value: String(StatusCobranca.Estornada), label: "Estornada" },
];

export function CobrancasTable() {
  const [statusFiltro, setStatusFiltro] = useState("");
  const status = statusFiltro ? (Number(statusFiltro) as StatusCobranca) : undefined;
  const query = useCobrancasPaginadas(status);
  const assinaturasQuery = useAssinaturasPaginadas();

  const assinaturaMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const page of assinaturasQuery.data?.pages ?? []) {
      for (const a of page.items) map.set(a.id, a.id.slice(0, 8));
    }
    return map;
  }, [assinaturasQuery.data]);

  const itens = query.data?.pages.flatMap((p) => p.items) ?? [];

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
        <p className="text-sm text-red-600">Não foi possível carregar as cobranças.</p>
        <Button variant="secondary" className="mt-4" onClick={() => query.refetch()}>
          Tentar novamente
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Select
          className="w-48"
          value={statusFiltro}
          onChange={(e) => setStatusFiltro(e.target.value)}
        >
          {STATUS_FILTROS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </Select>
      </div>

      {itens.length === 0 && !query.hasNextPage ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-medium text-zinc-700">Nenhuma cobrança encontrada</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Assinatura</th>
                  <th className="px-4 py-3">Valor</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Vencimento</th>
                  <th className="px-4 py-3">Pago em</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {itens.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                      {c.id.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3 text-zinc-700">
                      {assinaturaMap.get(c.assinaturaId) ?? c.assinaturaId.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3 font-medium text-zinc-900">
                      {formatarMoeda(c.valor)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={statusCobrancaTone(c.status)}>
                        {STATUS_COBRANCA_LABEL[c.status] ?? c.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{formatarData(c.vencimentoUtc)}</td>
                    <td className="px-4 py-3 text-zinc-600">{formatarData(c.pagoEmUtc)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/subscriptions/${c.assinaturaId}`}
                        className="text-sm font-medium text-laranja-700 hover:underline"
                      >
                        Ver assinatura
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-zinc-100 px-4 py-3">
            <span className="text-xs text-zinc-500">
              {itens.length} cobrança(s) carregada(s)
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
      )}
    </div>
  );
}
