import { apiFetch } from "@/lib/api-client";

export interface VerifyCodeResponse {
  token: string;
  tokenType: string;
  expiraEmUtc: string;
  email: string;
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

export function logout() {
  return apiFetch<void>("/auth/logout", { method: "POST" });
}
