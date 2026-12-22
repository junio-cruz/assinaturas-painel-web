export const SESSION_COOKIE = "painel_session";
export const ROLE_COOKIE = "painel_role";
export const TOKEN_KEY = "auth_token";

export type Role = "Admin" | "Customer";

export function salvarSessao(token: string, email: string, role: Role) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem("auth_email", email);
  localStorage.setItem("auth_role", role);
  // Cookies apenas como flags legíveis pelo middleware (não carregam o token).
  document.cookie = `${SESSION_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
  document.cookie = `${ROLE_COOKIE}=${role}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

export function obterToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function obterEmail(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_email");
}

export function obterRole(): Role | null {
  if (typeof window === "undefined") return null;
  const role = localStorage.getItem("auth_role");
  return role === "Admin" || role === "Customer" ? role : null;
}

export function destinoPadrao(role: Role | null): string {
  return role === "Customer" ? "/my-subscription" : "/dashboard";
}

export function encerrarSessaoLocal() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("auth_email");
  localStorage.removeItem("auth_role");
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0`;
  document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0`;
}
