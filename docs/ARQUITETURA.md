# Arquitetura

## 1. Organização das pastas

```
src/
  app/
    layout.tsx            # Layout raiz: fontes, <Header>, <Footer>
    page.tsx               # Dashboard ("/")
    error.tsx               # Error boundary global (erros de render, não de fetch)
    not-found.tsx            # 404 global (ativo/rota inexistente)
    globals.css               # Tokens de design (cores, radius) + Tailwind
    cripto/
      page.tsx                # Listagem (top 100)
      loading.tsx               # Skeleton de rota
      [id]/
        page.tsx                 # Detalhe de uma criptomoeda
        loading.tsx
    acoes/
      page.tsx                  # Listagem (watchlist curada)
      loading.tsx
      [symbol]/
        page.tsx                  # Detalhe de uma ação
        loading.tsx
  components/
    dashboard/    # Seções assíncronas que buscam dados (server components)
    charts/        # Client components: gráfico de preço, sparkline, seletor
    ui/             # Primitivos de UI sem lógica de dados
    layout/          # Header / Footer
  lib/
    api/            # Únicos módulos que sabem falar com CoinGecko / Yahoo
    types.ts          # Tipos de domínio compartilhados
    format.ts           # Formatação de moeda/número/data (Intl, pt-BR)
    constants.ts          # Watchlist de ações, tamanho da listagem de cripto
dados/            # Amostra real das respostas das APIs (não usado em runtime)
scripts/           # Script que gera a amostra em dados/
```

## 2. Fluxo de uma requisição

```
Requisição do navegador
        │
        ▼
app/.../page.tsx  (Server Component, export const dynamic = "force-dynamic")
        │
        ├── retorna imediatamente o "shell" estático (título, layout, nav)
        │
        └── <Suspense fallback={<Skeleton />}>
                  │
                  ▼
            Seção de dados (async server component, ex. CryptoTableSection)
                  │
                  ├── try { await getX() } → renderiza a UI real
                  └── catch (MarketDataError) → renderiza <ErrorCard />
```

Cada seção do dashboard é o próprio limite de streaming: o servidor envia o
HTML do shell imediatamente e, à medida que cada `fetch` no CoinGecko/Yahoo
Finance resolve, o React envia o pedaço de HTML correspondente pelo mesmo
stream HTTP (streaming SSR nativo do App Router — nenhuma biblioteca extra).
O `loading.tsx` de cada rota cobre a navegação completa (troca de rota);
os `<Suspense>` internos cobrem re-renderizações dentro da mesma página
(ex.: troca de período no gráfico via `?range=`).

## 3. Estrutura front-end

- **Server Components por padrão.** Só os componentes que realmente
  precisam de interatividade no navegador (`PriceChart`, `SparklineChart` —
  Recharts usa `ResizeObserver`/DOM) têm `"use client"`.
- **Sem gerenciador de estado global.** Todo estado que importa (período do
  gráfico, id/símbolo do ativo) vive na URL (`useSearchParams`/`params`), não
  em `useState`. Isso mantém as páginas de detalhe compartilháveis por link e
  elimina a necessidade de Context/Redux/Zustand para este escopo.
- **Roteamento por arquivo do App Router**: `/cripto/[id]` e
  `/acoes/[symbol]` são as únicas rotas dinâmicas do projeto.

## 4. Backend

Não há backend próprio — `src/lib/api/coingecko.ts` e
`src/lib/api/yahoo-finance.ts` são os dois únicos pontos de integração
externa, ambos chamados exclusivamente em Server Components (nunca no
navegador, então nenhuma chave — mesmo que houvesse uma — vazaria no bundle
do cliente). Ver [`API.md`](API.md) para o contrato de cada função.

## 5. Fluxo de dados

1. Um componente de seção (`src/components/dashboard/*Section.tsx`) chama uma
   função de `lib/api/*`.
2. A função faz `fetch(..., { cache: "no-store" })` — sempre dinâmico, nunca
   cacheado pelo Next.js — e mapeia a resposta bruta da API externa para os
   tipos de domínio em `lib/types.ts` (a página nunca vê o formato bruto do
   CoinGecko/Yahoo).
3. Erros de rede/API viram `MarketDataError` (com `status` HTTP quando
   disponível) e são pegos pela própria seção, que renderiza `<ErrorCard />`
   em vez de propagar para o `error.tsx` da rota — um erro pontual (ex. rate
   limit do CoinGecko) não derruba o restante do dashboard.
4. Um id/símbolo inexistente (`status === 404`) chama `notFound()`, que
   renderiza `app/not-found.tsx`.

## 6. Como adicionar uma nova página

1. Criar `app/<rota>/page.tsx` como Server Component.
2. Buscar dados em `lib/api/` (criar uma nova função se for uma fonte nova).
3. Envolver qualquer busca "pesada" em `<Suspense fallback={<Skeleton .../>}>`
   com um componente de seção dedicado, seguindo o padrão try/catch das
   seções existentes.
4. Adicionar `app/<rota>/loading.tsx` com um esqueleto no formato do
   conteúdo final (ver [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md)).

## 7. Como evitar dependências desnecessárias

- Antes de instalar uma biblioteca, verificar se o problema já é resolvido
  por uma API nativa do Next.js/React (`fetch`, `<Suspense>`, `URLSearchParams`
  via `searchParams`) — este projeto propositalmente não usa nenhuma
  biblioteca de data-fetching client-side (SWR/React Query) porque todo o
  fetch acontece no servidor.
- Recharts é a única dependência de UI além do Next/React/Tailwind — evitar
  adicionar uma segunda biblioteca de gráficos ou um kit de componentes
  completo (ex. shadcn/MUI) só para um caso pontual.
