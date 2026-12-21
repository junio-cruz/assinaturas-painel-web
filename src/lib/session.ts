export const SESSION_COOKIE = "painel_session";
export const TOKEN_KEY = "auth_token";

export function salvarSessao(token: string, email: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem("auth_email", email);
  // Cookie apenas como flag legível pelo middleware (não carrega o token).
  document.cookie = `${SESSION_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

export function obterToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function obterEmail(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_email");
}

export function encerrarSessaoLocal() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("auth_email");
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0`;
}
