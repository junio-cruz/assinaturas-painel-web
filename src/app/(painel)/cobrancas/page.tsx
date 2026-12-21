"use client";

import { Suspense } from "react";
import { CobrancasTable } from "@/features/cobrancas/components/cobrancas-table";

export default function CobrancasPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-zinc-900">Cobranças</h1>
        <p className="text-sm text-zinc-500">
          Acompanhe o status dos pagamentos das assinaturas
        </p>
      </div>
      <Suspense>
        <CobrancasTable />
      </Suspense>
    </div>
  );
}
