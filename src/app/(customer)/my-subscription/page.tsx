"use client";

import { useMeAssinatura, useCancelarMeAssinatura } from "@/features/me/hooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatarData, formatarMoeda } from "@/lib/format";
import { statusAssinaturaTone } from "@/lib/types";
import { useState } from "react";

export default function MySubscriptionPage() {
  const { data: assinatura, isLoading, isError, error, refetch } = useMeAssinatura();
  const cancelar = useCancelarMeAssinatura();
  const [confirmando, setConfirmando] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (isError) {
    const status = (error as { status?: number }).status;
    return (
      <Card className="p-8 text-center">
        <h2 className="text-lg font-semibold text-zinc-900">
          {status === 404 ? "Você ainda não tem uma assinatura" : "Erro ao carregar assinatura"}
        </h2>
        <p className="mt-2 text-sm text-zinc-500">
          {status === 404
            ? "Escolha um plano para começar."
            : "Não foi possível carregar seus dados. Tente novamente."}
        </p>
        <div className="mt-4 flex justify-center gap-2">
          {status === 404 ? (
            <a href="/my-plans">
              <Button>Ver planos</Button>
            </a>
          ) : (
            <Button variant="secondary" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          )}
        </div>
      </Card>
    );
  }

  if (!assinatura) return null;

  const ativa = assinatura.status === "Ativa";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-zinc-900">Minha assinatura</h1>
        <p className="text-sm text-zinc-500">Detalhes do seu plano atual</p>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-zinc-900">{assinatura.planoNome}</h2>
              <Badge tone={statusAssinaturaTone(assinatura.status)}>{assinatura.status}</Badge>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-zinc-500">Valor mensal</dt>
                <dd className="font-medium text-zinc-900">{formatarMoeda(assinatura.precoMensal)}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Início</dt>
                <dd className="font-medium text-zinc-900">{formatarData(assinatura.dataInicioUtc)}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">
                  {assinatura.status === "Cancelada" ? "Cancelada em" : "Próximo vencimento"}
                </dt>
                <dd className="font-medium text-zinc-900">
                  {formatarData(
                    assinatura.status === "Cancelada"
                      ? assinatura.dataCancelamentoUtc
                      : // vencimento da primeira cobrança = início + 1 mês
                        new Date(
                          new Date(assinatura.dataInicioUtc).setMonth(
                            new Date(assinatura.dataInicioUtc).getMonth() + 1
                          )
                        ).toISOString()
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {ativa && (
          <div className="mt-6 border-t border-zinc-100 pt-4">
            {!confirmando ? (
              <Button variant="danger" onClick={() => setConfirmando(true)}>
                Cancelar assinatura
              </Button>
            ) : (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-800">
                  Tem certeza? O cancelamento é imediato e você perderá o acesso ao plano.
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    disabled={cancelar.isPending}
                    onClick={() => cancelar.mutate(undefined, { onSettled: () => setConfirmando(false) })}
                  >
                    {cancelar.isPending ? "Cancelando..." : "Confirmar cancelamento"}
                  </Button>
                  <Button variant="secondary" onClick={() => setConfirmando(false)}>
                    Voltar
                  </Button>
                </div>
              </div>
            )}
            {cancelar.isError && (
              <p className="mt-2 text-sm text-red-600">
                Falha ao cancelar: {(cancelar.error as Error).message}
              </p>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
