"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton, TableSkeleton } from "@/components/ui/skeleton";
import { formatarData, formatarDataHora, formatarMoeda } from "@/lib/format";
import { statusAssinaturaTone } from "@/lib/types";
import { useAssinaturaPorId, useClientes, usePlanos } from "@/features/subscriptions/hooks";
import {
  CancelSubscriptionButton,
  SubscriptionTimeline,
} from "@/features/subscriptions/components/subscription-detail";

export default function SubscriptionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: assinatura, isPending, isError, refetch } = useAssinaturaPorId(id);
  const { data: clientes } = useClientes();
  const { data: planos } = usePlanos();

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Card className="p-6">
          <TableSkeleton rows={4} cols={2} />
        </Card>
      </div>
    );
  }

  if (isError || !assinatura) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm text-red-600">
          {isError
            ? "Não foi possível carregar a assinatura."
            : "Assinatura não encontrada."}
        </p>
        <div className="mt-4 flex justify-center gap-2">
          {isError && (
            <Button variant="secondary" onClick={() => refetch()}>
              Tentar novamente
            </Button>
          )}
          <Link href="/subscriptions">
            <Button variant="ghost">Voltar para assinaturas</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const cliente = clientes?.find((c) => c.id === assinatura.clienteId);
  const plano = planos?.find((p) => p.id === assinatura.planoId);
  const cancelada = assinatura.status === "Cancelada";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/subscriptions" className="text-sm text-laranja-700 hover:underline">
            ← Assinaturas
          </Link>
          <h1 className="mt-1 text-xl font-bold text-zinc-900">
            {cliente?.nome ?? "Assinatura"}
          </h1>
        </div>
        <Badge tone={statusAssinaturaTone(assinatura.status)}>{assinatura.status}</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase text-zinc-500">
            Resumo
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500">Cliente</dt>
              <dd className="font-medium text-zinc-900">
                {cliente?.nome ?? assinatura.clienteId}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">E-mail</dt>
              <dd className="text-zinc-900">{cliente?.email ?? "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Plano</dt>
              <dd className="text-zinc-900">
                {plano ? `${plano.nome} (${formatarMoeda(plano.precoMensal)}/mês)` : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Início</dt>
              <dd className="text-zinc-900">{formatarDataHora(assinatura.dataInicioUtc)}</dd>
            </div>
            {cancelada && (
              <div className="flex justify-between">
                <dt className="text-zinc-500">Status</dt>
                <dd className="text-zinc-900">Cancelada</dd>
              </div>
            )}
          </dl>
          {!cancelada && (
            <div className="mt-5 border-t border-zinc-100 pt-4">
              <CancelSubscriptionButton assinaturaId={assinatura.id} />
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase text-zinc-500">
            Cobranças
          </h2>
          <SubscriptionTimeline assinaturaId={assinatura.id} />
        </Card>
      </div>
    </div>
  );
}
