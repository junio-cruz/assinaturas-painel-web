"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { encerrarSessaoLocal, obterEmail } from "@/lib/session";
import { logout as apiLogout } from "@/features/auth/api";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/my-subscription", label: "Minha assinatura" },
  { href: "/my-plans", label: "Planos" },
  { href: "/my-invoices", label: "Minhas faturas" },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const email = obterEmail();

  async function sair() {
    try {
      await apiLogout();
    } catch {
      // sessão pode já estar revogada
    }
    encerrarSessaoLocal();
    queryClient.clear();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <Link href="/my-subscription" className="text-lg font-bold text-laranja-600">
              Assinaturas
            </Link>
            <nav className="hidden items-center gap-1 sm:flex">
              {NAV.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                      active ? "bg-laranja-100 text-laranja-800" : "text-zinc-600 hover:bg-zinc-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-zinc-500 sm:inline">{email}</span>
            <Button variant="ghost" onClick={sair}>
              Sair
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 p-6">{children}</main>
    </div>
  );
}
