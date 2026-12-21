"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton, TableSkeleton } from "@/components/ui/skeleton";
import { formatarMoeda } from "@/lib/format";
import { StatusCobranca } from "@/lib/types";
import { useTodasCobrancas } from "@/features/cobrancas/hooks";
import { useTodasAssinaturas } from "@/features/subscriptions/hooks";

function StatCard({
  titulo,
  valor,
  subtitulo,
  tom,
}: {
  titulo: string;
  valor: string;
  subtitulo?: string;
  tom: "laranja" | "marrom" | "red" | "zinc";
}) {
  const cores = {
    laranja: "border-laranja-500",
    marrom: "border-marrom-500",
    red: "border-red-500",
    zinc: "border-zinc-400",
  }[tom];

  return (
    <Card className={`border-l-4 ${cores} p-5`}>
      <p className="text-sm text-zinc-500">{titulo}</p>
      <p className="mt-1 text-2xl font-bold text-zinc-900">{valor}</p>
      {subtitulo && <p className="mt-1 text-xs text-zinc-500">{subtitulo}</p>}
    </Card>
  );
}

export default function DashboardPage() {
  const assinaturas = useTodasAssinaturas();
  const cobrancas = useTodasCobrancas();

  const carregando = assinaturas.isPending || cobrancas.isPending;
  const erro = assinaturas.isError || cobrancas.isError;

  const listaAssinaturas = assinaturas.data ?? [];
  const listaCobrancas = cobrancas.data ?? [];

  const ativas = listaAssinaturas.filter((a) => a.status === "Ativa").length;
  const canceladas = listaAssinaturas.filter((a) => a.status === "Cancelada").length;

  const cobrancasPendentes = listaCobrancas.filter(
    (c) => c.status === StatusCobranca.Pendente
  );
  const cobrancasComFalha = listaCobrancas.filter(
    (c) => c.status === StatusCobranca.Recusada || c.status === StatusCobranca.Estornada
  );
  const volumeFalhas = cobrancasComFalha.reduce((acc, c) => acc + c.valor, 0);
  const volumePendentes = cobrancasPendentes.reduce((acc, c) => acc + c.valor, 0);

  const ultimasCobrancas = [...listaCobrancas]
    .sort((a, b) => b.vencimentoUtc.localeCompare(a.vencimentoUtc))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">Dashboard</h1>
          <p className="text-sm text-zinc-500">
            Visão geral da plataforma de assinaturas
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/subscriptions">
            <Button variant="secondary">Ver assinaturas</Button>
          </Link>
          <Link href="/cobrancas">
            <Button variant="secondary">Ver cobranças</Button>
          </Link>
        </div>
      </div>

      {carregando ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : erro ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-red-600">
            Não foi possível carregar os indicadores.
          </p>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => {
              assinaturas.refetch();
              cobrancas.refetch();
            }}
          >
            Tentar novamente
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            titulo="Assinaturas ativas"
            valor={String(ativas)}
            subtitulo={`${listaAssinaturas.length} no total`}
            tom="laranja"
          />
          <StatCard
            titulo="Assinaturas canceladas"
            valor={String(canceladas)}
            tom="marrom"
          />
          <StatCard
            titulo="Cobranças pendentes"
            valor={String(cobrancasPendentes.length)}
            subtitulo={`${formatarMoeda(volumePendentes)} em aberto`}
            tom="zinc"
          />
          <StatCard
            titulo="Cobranças com falha"
            valor={String(cobrancasComFalha.length)}
            subtitulo={`${formatarMoeda(volumeFalhas)} recusadas/estornadas`}
            tom="red"
          />
        </div>
      )}

      <Card>
        <div className="border-b border-zinc-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-zinc-900">
            Últimas cobranças
          </h2>
        </div>
        {carregando ? (
          <TableSkeleton rows={4} cols={4} />
        ) : ultimasCobrancas.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-zinc-500">
            Nenhuma cobrança registrada ainda.
          </p>
        ) : (
          <table className="w-full text-sm">
            <tbody className="divide-y divide-zinc-100">
              {ultimasCobrancas.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3 font-mono text-xs text-zinc-500">
                    {c.id.slice(0, 8)}
                  </td>
                  <td className="px-5 py-3 font-medium text-zinc-900">
                    {formatarMoeda(c.valor)}
                  </td>
                  <td className="px-5 py-3">
                    <Badge
                      tone={
                        c.status === StatusCobranca.Paga
                          ? "success"
                          : c.status === StatusCobranca.Pendente
                            ? "warning"
                            : "danger"
                      }
                    >
                      {c.status === StatusCobranca.Paga
                        ? "Paga"
                        : c.status === StatusCobranca.Pendente
                          ? "Pendente"
                          : c.status === StatusCobranca.Recusada
                            ? "Recusada"
                            : "Estornada"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-right">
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
        )}
      </Card>
    </div>
  );
}
