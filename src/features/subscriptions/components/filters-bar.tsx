"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input, Select } from "@/components/ui/field";
import { usePlanos } from "../hooks";

export interface SubscriptionFilters {
  status: string;
  planoId: string;
  busca: string;
}

export function useSubscriptionFilters(): [SubscriptionFilters, (patch: Partial<SubscriptionFilters>) => void] {
  const searchParams = useSearchParams();
  const router = useRouter();

  const filters: SubscriptionFilters = {
    status: searchParams.get("status") ?? "",
    planoId: searchParams.get("plano") ?? "",
    busca: searchParams.get("q") ?? "",
  };

  function update(patch: Partial<SubscriptionFilters>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries({ ...filters, ...patch })) {
      const param = key === "planoId" ? "plano" : key === "busca" ? "q" : key;
      if (value) params.set(param, value);
      else params.delete(param);
    }
    router.replace(`?${params.toString()}`);
  }

  return [filters, update];
}

export function FiltersBar() {
  const [filters, update] = useSubscriptionFilters();
  const { data: planos } = usePlanos();
  const [buscaInput, setBuscaInput] = useState(filters.busca);

  useEffect(() => setBuscaInput(filters.busca), [filters.busca]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (buscaInput !== filters.busca) update({ busca: buscaInput });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buscaInput]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="w-64">
        <Input
          placeholder="Buscar por cliente ou e-mail..."
          value={buscaInput}
          onChange={(e) => setBuscaInput(e.target.value)}
        />
      </div>
      <Select
        className="w-44"
        value={filters.status}
        onChange={(e) => update({ status: e.target.value })}
      >
        <option value="">Todos os status</option>
        <option value="Ativa">Ativa</option>
        <option value="Cancelada">Cancelada</option>
      </Select>
      <Select
        className="w-48"
        value={filters.planoId}
        onChange={(e) => update({ planoId: e.target.value })}
      >
        <option value="">Todos os planos</option>
        {(planos ?? []).map((p) => (
          <option key={p.id} value={p.id}>
            {p.nome}
          </option>
        ))}
      </Select>
      {(filters.status || filters.planoId || filters.busca) && (
        <button
          className="text-sm text-laranja-700 hover:underline"
          onClick={() => {
            setBuscaInput("");
            update({ status: "", planoId: "", busca: "" });
          }}
        >
          Limpar filtros
        </button>
      )}
    </div>
  );
}
