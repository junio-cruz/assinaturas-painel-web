import { PlansTable } from "@/features/plans/components/plans-table";

export default function PlansPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-zinc-900">Planos</h1>
        <p className="text-sm text-zinc-500">
          Catálogo de planos disponíveis para assinatura
        </p>
      </div>
      <PlansTable />
    </div>
  );
}
