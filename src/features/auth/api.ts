import { apiFetch } from "@/lib/api-client";
import type { Role } from "@/lib/session";

export interface VerifyCodeResponse {
  token: string;
  tokenType: string;
  expiraEmUtc: string;
  email: string;
  role: Role;
  clienteId: string | null;
}

export function requestLoginCode(email: string) {
  return apiFetch<{ eventoId: string; expiraEmUtc: string; status: string }>(
    "/auth/request-code",
    { method: "POST", body: JSON.stringify({ email }) }
  );
}

export function verifyLoginCode(email: string, codigo: string) {
  return apiFetch<VerifyCodeResponse>("/auth/verify-code", {
    method: "POST",
    body: JSON.stringify({ email, codigo }),
  });
}

export function register(nome: string, email: string) {
  return apiFetch<{ usuarioId: string; clienteId: string; email: string; role: Role; status: string }>(
    "/auth/register",
    { method: "POST", body: JSON.stringify({ nome, email }) }
  );
}

export function logout() {
  return apiFetch<void>("/auth/logout", { method: "POST" });
}
