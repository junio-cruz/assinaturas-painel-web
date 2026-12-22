"use client";

import { useState } from "react";
import { useMePlanos, useCriarMeAssinatura, useMeAssinatura } from "@/features/me/hooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatarMoeda } from "@/lib/format";

export default function MyPlansPage() {
  const { data, isLoading, isError, refetch } = useMePlanos();
  const { data: assinatura } = useMeAssinatura();
  const criar = useCriarMeAssinatura();
  const [assinado, setAssinado] = useState<string | null>(null);

  const jaAssinou = assinatura?.status === "Ativa";

  async function assinar(planoId: string) {
    setAssinado(planoId);
    try {
      await criar.mutateAsync({ planoId, idempotencyKey: crypto.randomUUID() });
    } finally {
      setAssinado(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-zinc-900">Planos</h1>
        <p className="text-sm text-zinc-500">Escolha um plano e comece agora</p>
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-44 w-full" />
          ))}
        </div>
      )}

      {isError && (
        <Card className="p-8 text-center">
          <p className="text-sm text-zinc-600">Não foi possível carregar os planos.</p>
          <Button variant="secondary" className="mt-3" onClick={() => void refetch()}>
            Tentar novamente
          </Button>
        </Card>
      )}

      {data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((plano) => (
            <Card key={plano.id} className="flex flex-col p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-zinc-900">{plano.nome}</h2>
                {!plano.ativo && <Badge tone="neutral">Inativo</Badge>}
              </div>
              <p className="mt-3 text-3xl font-bold text-laranja-600">
                {formatarMoeda(plano.precoMensal)}
                <span className="text-sm font-normal text-zinc-500">/mês</span>
              </p>
              <div className="mt-6 flex-1" />
              <Button
                className="w-full"
                disabled={!plano.ativo || jaAssinou || criar.isPending || assinado === plano.id}
                onClick={() => void assinar(plano.id)}
              >
                {assinado === plano.id
                  ? "Assinando..."
                  : jaAssinou
                    ? "Você já tem uma assinatura ativa"
                    : criar.isPending
                      ? "Processando..."
                      : "Assinar"}
              </Button>
              {criar.isError && (
                <p className="mt-2 text-xs text-red-600">{(criar.error as Error).message}</p>
              )}
            </Card>
          ))}
          {data.items.length === 0 && (
            <Card className="col-span-full p-8 text-center text-sm text-zinc-500">
              Nenhum plano disponível no momento.
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
