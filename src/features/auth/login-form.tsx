"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { salvarSessao, destinoPadrao } from "@/lib/session";
import { requestLoginCode, verifyLoginCode } from "./api";
import { ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [etapa, setEtapa] = useState<"email" | "codigo">("email");
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [erros, setErros] = useState<{ email?: string; codigo?: string }>({});

  const next = searchParams.get("next");

  async function pedirCodigo(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    const novosErros: typeof erros = {};
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      novosErros.email = "Informe um e-mail válido.";
    }
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    setEnviando(true);
    try {
      await requestLoginCode(email);
      setEtapa("codigo");
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Falha ao enviar código. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  async function confirmarCodigo(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!/^\d{6}$/.test(codigo)) {
      setErros({ codigo: "Informe o código de 6 dígitos." });
      return;
    }
    setErros({});

    setEnviando(true);
    try {
      const sessao = await verifyLoginCode(email, codigo);
      salvarSessao(sessao.token, sessao.email, sessao.role);
      router.push(next ?? destinoPadrao(sessao.role));
      router.refresh();
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Código inválido. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  if (etapa === "codigo") {
    return (
      <form onSubmit={confirmarCodigo} className="space-y-4">
        <p className="text-sm text-zinc-600">
          Enviamos um código de acesso para <strong>{email}</strong>.
        </p>
        <Field label="Código de acesso" error={erros.codigo}>
          <Input
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
          />
        </Field>
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <Button type="submit" className="w-full" disabled={enviando || codigo.length !== 6}>
          {enviando ? "Verificando..." : "Entrar"}
        </Button>
        <button
          type="button"
          className="w-full text-center text-xs text-zinc-500 underline"
          onClick={() => {
            setEtapa("email");
            setCodigo("");
            setErro(null);
          }}
        >
          Usar outro e-mail
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={pedirCodigo} className="space-y-4">
      <Field label="E-mail" error={erros.email}>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@empresa.com"
          autoComplete="email"
        />
      </Field>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      <Button type="submit" className="w-full" disabled={enviando}>
        {enviando ? "Enviando..." : "Receber código de acesso"}
      </Button>
      <p className="text-center text-xs text-zinc-500">
        Login sem senha: enviaremos um código para o seu e-mail.{" "}
        <a href="/signup" className="text-laranja-600 underline">
          Criar conta de cliente
        </a>
      </p>
    </form>
  );
}
