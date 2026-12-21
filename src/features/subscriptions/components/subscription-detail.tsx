"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { TableSkeleton } from "@/components/ui/skeleton";
import { formatarDataHora, formatarMoeda } from "@/lib/format";
import {
  STATUS_COBRANCA_LABEL,
  statusCobrancaTone,
} from "@/lib/types";
import { useCobrancasDaAssinatura } from "@/features/cobrancas/hooks";
import { useCancelarAssinatura } from "../hooks";

export function SubscriptionTimeline({ assinaturaId }: { assinaturaId: string }) {
  const query = useCobrancasDaAssinatura(assinaturaId);

  if (query.isPending) return <TableSkeleton rows={3} cols={4} />;
  if (query.isError)
    return (
      <p className="text-sm text-red-600">
        Não foi possível carregar as cobranças.{" "}
        <button className="underline" onClick={() => query.refetch()}>
          Tentar novamente
        </button>
      </p>
    );
  if (!query.data?.length)
    return <p className="text-sm text-zinc-500">Nenhuma cobrança registrada.</p>;

  return (
    <ol className="relative space-y-4 border-l-2 border-laranja-200 pl-6">
      {query.data.map((c) => (
        <li key={c.id} className="relative">
          <span
            className={`absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-white ${
              c.status === 2 ? "bg-emerald-500" : c.status === 1 ? "bg-amber-400" : "bg-red-500"
            }`}
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-zinc-900">
              {formatarMoeda(c.valor)}
            </span>
            <Badge tone={statusCobrancaTone(c.status)}>
              {STATUS_COBRANCA_LABEL[c.status] ?? c.status}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">
            Vencimento {formatarDataHora(c.vencimentoUtc)}
            {c.pagoEmUtc && ` · Pago em ${formatarDataHora(c.pagoEmUtc)}`}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function CancelSubscriptionButton({
  assinaturaId,
  desabilitado,
}: {
  assinaturaId: string;
  desabilitado?: boolean;
}) {
  const [aberto, setAberto] = useState(false);
  const mutation = useCancelarAssinatura();

  async function confirmar() {
    try {
      await mutation.mutateAsync(assinaturaId);
      setAberto(false);
    } catch {
      // erro exibido via estado da mutation na página
    }
  }

  return (
    <>
      <Button
        variant="danger"
        disabled={desabilitado || mutation.isPending}
        onClick={() => setAberto(true)}
      >
        Cancelar assinatura
      </Button>
      <Modal
        open={aberto}
        onClose={() => setAberto(false)}
        title="Cancelar assinatura"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAberto(false)}>
              Voltar
            </Button>
            <Button
              variant="danger"
              disabled={mutation.isPending}
              onClick={confirmar}
            >
              {mutation.isPending ? "Cancelando..." : "Confirmar cancelamento"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-zinc-600">
          Tem certeza que deseja cancelar esta assinatura? A ação não pode ser
          desfeita.
        </p>
        {mutation.isError && (
          <p className="mt-3 text-sm text-red-600">
            {mutation.error instanceof Error
              ? mutation.error.message
              : "Erro ao cancelar assinatura."}
          </p>
        )}
      </Modal>
    </>
  );
}
