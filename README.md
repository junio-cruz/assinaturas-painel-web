# Assinaturas Painel Web

Painel web da **Plataforma de Assinaturas & Cobrança Resiliente**, consumindo a API `assinaturas-api` (.NET 10). Tem duas áreas: **portal do cliente** (self-service) e **admin** (operação + agente de IA).

**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS v4 + TanStack Query.

## Rodando

```bash
npm install
cp .env.example .env.local   # ajuste NEXT_PUBLIC_API_URL e NEXT_PUBLIC_AGENT_URL
npm run dev                  # http://localhost:3000
```

A API precisa estar no ar (`docker compose up` no repo da API → `localhost:8081`; o agente em `localhost:8787`).

## Telas

### Públicas

| Rota | Descrição |
|------|-----------|
| `/login` | Login passwordless em 2 etapas (e-mail → código de 6 dígitos) — serve Admin e Customer |
| `/signup` | Criação de conta de **cliente** (`POST /auth/register`) → já cai no portal |

### Cliente (`role=Customer`)

| Rota | Descrição |
|------|-----------|
| `/my-subscription` | Plano atual, valor, status, próximo vencimento e cancelamento com confirmação |
| `/my-plans` | Catálogo de planos ativos (`GET /me/planos`) + botão "Assinar" |
| `/my-invoices` | Faturas do próprio cliente (cursor) + "Simular pagamento" em faturas pendentes |

### Admin (`role=Admin`)

| Rota | Descrição |
|------|-----------|
| `/dashboard` | Cards de resumo + últimas cobranças |
| `/subscriptions` | Lista global com paginação cursor, filtros por status/plano/busca (URL-synced) |
| `/subscriptions/[id]` | Detalhe: resumo, cobranças (timeline) e cancelamento |
| `/cobrancas` | Lista de cobranças com filtro por status (server-side) |
| `/plans` | Planos (somente leitura) |
| `/chat` | Assistente de IA (SSE + ações sensíveis com confirmação humana) |

## Papéis e roteamento

- `verify-code` retorna `role` (`Admin`|`Customer`) + `clienteId`; o front grava em `localStorage` + cookie `painel_role`.
- Após login: **Customer → `/my-subscription`**, **Admin → `/dashboard`** (ou `?next=` se houver).
- `middleware.ts` bloqueia Customer de rotas admin (redireciona para `/my-subscription`).
- Não existe cadastro de admin pelo painel — o admin é semeado pela API (`admin@local.dev`, configurável via `Auth:AdminEmail`).

## Decisões de arquitetura

- **Server State vs Client State:** toda busca à API fica no TanStack Query (`features/*/api.ts` + `hooks.ts`); filtros de UI e estado de modal ficam em `useState`/URL.
- **Paginação cursor-based:** `useInfiniteQuery` com `nextCursor` ("Carregar mais").
- **Idempotência:** criação de assinatura/cobrança e pagamento enviam `Idempotency-Key` (`crypto.randomUUID()`) por requisição.
- **Autenticação real:** login passwordless via `POST /auth/request-code` + `/auth/verify-code` (JWT Bearer com `role`/`customerId`); `api-client` envia `Authorization` automaticamente e redireciona em 401; logout chama `/auth/logout` + `queryClient.clear()`.
- **Ownership:** nas telas do cliente, nenhum ID de recurso vai no request — a API resolve tudo pelo `customerId` do token.
- **Trava de clique duplo:** botões de mutação desabilitam enquanto `isPending`.
- **Estados de UI:** skeleton no primeiro load, `isFetchingNextPage` no "carregar mais", empty state e error state com "Tentar novamente".

## Limitações conhecidas

- Filtros de assinatura admin (status/plano/busca) são client-side pois a API só suporta `clienteId`/`email` como filtro.
- O portal do cliente mostra apenas a assinatura "atual" (a API não tem histórico de assinaturas por cliente).
