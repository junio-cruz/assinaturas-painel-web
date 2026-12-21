# Assinaturas Painel Web

Painel web da **Plataforma de Assinaturas & Cobrança Resiliente**, consumindo a API `assinaturas-api` (.NET 10).

**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS v4 + TanStack Query.

## Rodando

```bash
npm install
cp .env.example .env.local   # ajuste NEXT_PUBLIC_API_URL se necessário
npm run dev                  # http://localhost:3000
```

A API precisa estar no ar (`dotnet run` na porta 5080, ou `docker compose up` na 8081 — ajuste `NEXT_PUBLIC_API_URL` conforme).

## Telas

| Rota | Descrição |
|------|-----------|
| `/login` | Login passwordless em 2 etapas (e-mail → código de 6 dígitos) |
| `/dashboard` | Cards de resumo + últimas cobranças |
| `/subscriptions` | Lista com paginação cursor, filtros por status/plano/busca (URL-synced, debounce) |
| `/subscriptions/[id]` | Detalhe: resumo, cobranças (timeline) e cancelamento |
| `/cobrancas` | Lista de cobranças com filtro por status (server-side) |
| `/plans` | Planos (somente leitura) |

## Decisões de arquitetura

- **Server State vs Client State:** toda busca à API fica no TanStack Query (`features/*/api.ts` + `hooks.ts`); filtros de UI e estado de modal ficam em `useState`/URL.
- **Paginação cursor-based:** `useInfiniteQuery` com `nextCursor` ("Carregar mais"); a API não filtra por status/plano/texto, então esses filtros são aplicados client-side sobre os itens carregados.
- **Idempotência:** criação de assinatura envia `Idempotency-Key` (`crypto.randomUUID()`) por requisição.
- **Autenticação real:** login passwordless via `POST /auth/request-code` + `/auth/verify-code` (JWT Bearer); `api-client` envia `Authorization` automaticamente e redireciona em 401; logout chama `/auth/logout` (revoga a sessão na API) + `queryClient.clear()`.
- **Trava de clique duplo:** botões de mutação desabilitam enquanto `isPending`.
- **Estados de UI:** skeleton no primeiro load, `isFetchingNextPage` no "carregar mais", empty state e error state com "Tentar novamente".

## Limitações conhecidas

- Filtros de assinatura (status/plano/busca) são client-side pois a API só suporta `clienteId` como filtro.
- Não há `GET /assinaturas/{id}` — o detalhe busca a lista completa e localiza o item.
