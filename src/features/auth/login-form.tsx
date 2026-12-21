"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { criarSessaoLocal } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<{ email?: string; senha?: string }>({});

  function submit(e: React.FormEvent) {
    e.preventDefault();

    const novosErros: typeof erros = {};
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      novosErros.email = "Informe um e-mail válido.";
    }
    if (senha.length < 6) {
      novosErros.senha = "A senha deve ter ao menos 6 caracteres.";
    }
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    // Placeholder: autenticação local até a API expor endpoint de login.
    criarSessaoLocal(email);
    router.push(searchParams.get("next") ?? "/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="E-mail" error={erros.email}>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@empresa.com"
          autoComplete="email"
        />
      </Field>
      <Field label="Senha" error={erros.senha}>
        <Input
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          placeholder="••••••"
          autoComplete="current-password"
        />
      </Field>
      <Button type="submit" className="w-full">
        Entrar
      </Button>
      <p className="text-center text-xs text-zinc-500">
        Demo: qualquer e-mail e senha válidos criam uma sessão local.
      </p>
    </form>
  );
}
