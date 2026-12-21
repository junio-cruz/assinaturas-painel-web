"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { encerrarSessaoLocal } from "@/lib/session";
import { logout as apiLogout } from "@/features/auth/api";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/subscriptions", label: "Assinaturas" },
  { href: "/cobrancas", label: "Cobranças" },
  { href: "/plans", label: "Planos" },
  { href: "/chat", label: "Assistente" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  async function logout() {
    try {
      await apiLogout();
    } catch {
      // Sessão já pode estar expirada/revogada; encerramos localmente de qualquer forma.
    }
    encerrarSessaoLocal();
    queryClient.clear();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 flex-col bg-marrom-900 text-marrom-100">
        <div className="border-b border-marrom-800 px-5 py-5">
          <span className="text-lg font-bold text-laranja-400">Assinaturas</span>
          <span className="block text-xs text-marrom-300">Painel de cobrança</span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-laranja-600 text-white"
                    : "text-marrom-200 hover:bg-marrom-800 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-marrom-800 p-3">
          <Button variant="ghost" className="w-full justify-start text-marrom-200 hover:bg-marrom-800 hover:text-white" onClick={logout}>
            Sair
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-zinc-200 bg-white px-6">
          <span className="text-sm text-zinc-500">
            Plataforma de Assinaturas &amp; Cobrança
          </span>
          <span className="rounded-full bg-laranja-100 px-3 py-1 text-xs font-medium text-laranja-800">
            Admin
          </span>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
