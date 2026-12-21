export const SESSION_COOKIE = "painel_session";

export function criarSessaoLocal(email: string) {
  // Placeholder: sessão local até a API expor autenticação real.
  const payload = btoa(JSON.stringify({ email, ts: Date.now() }));
  document.cookie = `${SESSION_COOKIE}=${payload}; path=/; max-age=${60 * 60 * 8}; SameSite=Lax`;
}

export function encerrarSessaoLocal() {
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0`;
}
