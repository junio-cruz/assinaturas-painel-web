import { encerrarSessaoLocal, obterToken } from "./session";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5080";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parseError(response: Response): Promise<ApiError> {
  let message = `Erro ${response.status}`;
  try {
    const body = await response.json();
    message = body.erro ?? body.message ?? body.title ?? message;
  } catch {
    // resposta sem corpo JSON
  }
  return new ApiError(response.status, message);
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { idempotencyKey?: string } = {}
): Promise<T> {
  const { idempotencyKey, headers, ...rest } = options;

  const token = obterToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      ...headers,
    },
    cache: "no-store",
  });

  if (response.status === 401 && !path.startsWith("/auth/")) {
    if (typeof window !== "undefined") {
      encerrarSessaoLocal();
      window.location.href = "/login";
    }
    throw new ApiError(401, "Sessão expirada.");
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
