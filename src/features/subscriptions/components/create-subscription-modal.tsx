"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { useClientes, useCriarAssinatura, usePlanos } from "../hooks";

export function CreateSubscriptionModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { data: clientes } = useClientes();
  const { data: planos } = usePlanos();
  const mutation = useCriarAssinatura();

  const [clienteId, setClienteId] = useState("");
  const [planoId, setPlanoId] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  function reset() {
    setClienteId("");
    setPlanoId("");
    setErro(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!clienteId || !planoId) {
      setErro("Selecione um cliente e um plano.");
      return;
    }

    setErro(null);
    try {
      await mutation.mutateAsync({
        clienteId,
        planoId,
        idempotencyKey: crypto.randomUUID(),
      });
      reset();
      onClose();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao criar assinatura.");
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nova assinatura"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={submit} disabled={mutation.isPending}>
            {mutation.isPending ? "Criando..." : "Criar assinatura"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Cliente">
          <Select
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
            disabled={mutation.isPending}
          >
            <option value="">Selecione um cliente</option>
            {(clientes ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome} — {c.email}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Plano">
          <Select
            value={planoId}
            onChange={(e) => setPlanoId(e.target.value)}
            disabled={mutation.isPending}
          >
            <option value="">Selecione um plano</option>
            {(planos ?? [])
              .filter((p) => p.ativo)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} — R$ {p.precoMensal.toFixed(2)}/mês
                </option>
              ))}
          </Select>
        </Field>
        {erro && <p className="text-sm text-red-600">{erro}</p>}
      </form>
    </Modal>
  );
}
