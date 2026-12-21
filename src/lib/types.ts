export interface Paginado<T> {
  items: T[];
  nextCursor: string | null;
}

export interface Assinatura {
  id: string;
  clienteId: string;
  planoId: string;
  status: "Ativa" | "Cancelada" | string;
  dataInicioUtc: string;
}

export interface Cliente {
  id: string;
  nome: string;
  email: string;
  documento: string | null;
  dataCadastroUtc: string;
}

export interface Plano {
  id: string;
  nome: string;
  precoMensal: number;
  ativo: boolean;
}

export enum StatusCobranca {
  Pendente = 1,
  Paga = 2,
  Recusada = 3,
  Estornada = 4,
}

export interface Cobranca {
  id: string;
  assinaturaId: string;
  valor: number;
  status: StatusCobranca;
  vencimentoUtc: string;
  pagoEmUtc: string | null;
}

export const STATUS_COBRANCA_LABEL: Record<StatusCobranca, string> = {
  [StatusCobranca.Pendente]: "Pendente",
  [StatusCobranca.Paga]: "Paga",
  [StatusCobranca.Recusada]: "Recusada",
  [StatusCobranca.Estornada]: "Estornada",
};

export function statusCobrancaTone(status: StatusCobranca) {
  switch (status) {
    case StatusCobranca.Paga:
      return "success" as const;
    case StatusCobranca.Pendente:
      return "warning" as const;
    case StatusCobranca.Recusada:
    case StatusCobranca.Estornada:
      return "danger" as const;
    default:
      return "neutral" as const;
  }
}

export function statusAssinaturaTone(status: string) {
  return status === "Ativa" ? ("success" as const) : ("neutral" as const);
}
