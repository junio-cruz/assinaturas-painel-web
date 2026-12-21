"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";
import { TableSkeleton } from "@/components/ui/skeleton";
import { formatarMoeda } from "@/lib/format";
import { usePlanos } from "@/features/subscriptions/hooks";

export function PlansTable() {
  const query = usePlanos();
  const [busca, setBusca] = useState("");
  const [filtroAtivo, setFiltroAtivo] = useState("");

  const itens = useMemo(() => {
    const todos = query.data ?? [];
    const termo = busca.trim().toLowerCase();
    return todos
      .filter((p) => {
        if (termo && !p.nome.toLowerCase().includes(termo)) return false;
        if (filtroAtivo === "ativo" && !p.ativo) return false;
        if (filtroAtivo === "inativo" && p.ativo) return false;
        return true;
      })
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }, [query.data, busca, filtroAtivo]);

  if (query.isPending) {
    return (
      <Card>
        <TableSkeleton rows={4} cols={4} />
      </Card>
    );
  }

  if (query.isError) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-red-600">Não foi possível carregar os planos.</p>
        <button
          className="mt-4 rounded-lg bg-zinc-200 px-4 py-2 text-sm"
          onClick={() => query.refetch()}
        >
          Tentar novamente
        </button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="w-64">
          <Input
            placeholder="Buscar por nome..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <Select
          className="w-44"
          value={filtroAtivo}
          onChange={(e) => setFiltroAtivo(e.target.value)}
        >
          <option value="">Todos</option>
          <option value="ativo">Ativos</option>
          <option value="inativo">Inativos</option>
        </Select>
      </div>

      {itens.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-medium text-zinc-700">Nenhum plano encontrado</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">Preço mensal</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {itens.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3 font-medium text-zinc-900">{p.nome}</td>
                    <td className="px-4 py-3 text-zinc-700">
                      {formatarMoeda(p.precoMensal)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={p.ativo ? "success" : "neutral"}>
                        {p.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
