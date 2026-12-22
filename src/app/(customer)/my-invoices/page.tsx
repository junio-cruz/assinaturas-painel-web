"use client";

import { useMeCobrancas, usePagarCobranca } from "@/features/me/hooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatarData, formatarMoeda } from "@/lib/format";
import { StatusCobranca, STATUS_COBRANCA_LABEL, statusCobrancaTone } from "@/lib/types";

export default function MyInvoicesPage() {
  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useMeCobrancas();
  const pagar = usePagarCobranca();

  const cobrancas = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-zinc-900">Minhas faturas</h1>
        <p className="text-sm text-zinc-500">Histórico de cobranças da sua assinatura</p>
      </div>

      <Card className="overflow-hidden">
        {isLoading && <Skeleton className="m-4 h-40 w-auto" />}

        {isError && (
          <div className="p-8 text-center">
            <p className="text-sm text-zinc-600">Não foi possível carregar suas faturas.</p>
            <Button variant="secondary" className="mt-3" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          </div>
        )}

        {!isLoading && !isError && cobrancas.length === 0 && (
          <p className="p-8 text-center text-sm text-zinc-500">
            Nenhuma fatura encontrada. Ao assinar um plano, a primeira cobrança é gerada automaticamente.
          </p>
        )}

        {cobrancas.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-xs uppercase text-zinc-500">
                  <th className="px-4 py-3">Vencimento</th>
                  <th className="px-4 py-3">Valor</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Pago em</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {cobrancas.map((c) => (
                  <tr key={c.id} className="border-b border-zinc-100 last:border-0">
                    <td className="px-4 py-3 text-zinc-700">{formatarData(c.vencimentoUtc)}</td>
                    <td className="px-4 py-3 font-medium text-zinc-900">{formatarMoeda(c.valor)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={statusCobrancaTone(c.status)}>
                        {STATUS_COBRANCA_LABEL[c.status] ?? c.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{formatarData(c.pagoEmUtc)}</td>
                    <td className="px-4 py-3 text-right">
                      {c.status === StatusCobranca.Pendente && (
                        <Button
                          variant="secondary"
                          disabled={pagar.isPending}
                          onClick={() => pagar.mutate(c.id)}
                        >
                          {pagar.isPending ? "Processando..." : "Simular pagamento"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {hasNextPage && (
          <div className="border-t border-zinc-100 p-3 text-center">
            <Button
              variant="ghost"
              disabled={isFetchingNextPage}
              onClick={() => void fetchNextPage()}
            >
              {isFetchingNextPage ? "Carregando..." : "Carregar mais"}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
