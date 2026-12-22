import { Suspense } from "react";
import { SignupForm } from "@/features/auth/signup-form";

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-marrom-900 via-marrom-800 to-laranja-900 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-laranja-600">Criar conta</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Portal do cliente — assine um plano e acompanhe suas faturas
          </p>
        </div>
        <Suspense>
          <SignupForm />
        </Suspense>
      </div>
    </div>
  );
}
