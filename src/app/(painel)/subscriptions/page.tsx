"use client";

import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CreateSubscriptionModal } from "@/features/subscriptions/components/create-subscription-modal";
import { FiltersBar } from "@/features/subscriptions/components/filters-bar";
import { SubscriptionsTable } from "@/features/subscriptions/components/subscriptions-table";

export default function SubscriptionsPage() {
  const [modalAberto, setModalAberto] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">Assinaturas</h1>
          <p className="text-sm text-zinc-500">
            Gerencie as assinaturas dos clientes
          </p>
        </div>
        <Button onClick={() => setModalAberto(true)}>+ Nova assinatura</Button>
      </div>

      <Card className="p-4">
        <Suspense>
          <FiltersBar />
        </Suspense>
      </Card>

      <Suspense>
        <SubscriptionsTable />
      </Suspense>

      <CreateSubscriptionModal open={modalAberto} onClose={() => setModalAberto(false)} />
    </div>
  );
}
