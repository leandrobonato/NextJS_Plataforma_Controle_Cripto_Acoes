# Componentes

## Seções de dados (`src/components/dashboard/`)

Server components assíncronos — buscam dados diretamente (não recebem
dados via props) e tratam o próprio erro.

### `GlobalStatsSection`

**Objetivo:** grade de 4 estatísticas globais do mercado cripto (cap. de
mercado, volume 24h, dominância BTC, nº de criptomoedas ativas).

**Quando usar:** no topo do dashboard principal (`/`).

**Props:** nenhuma.

**Exemplo:**
```tsx
<Suspense fallback={<SkeletonStatCards />}>
  <GlobalStatsSection />
</Suspense>
```

### `CryptoTableSection`

**Objetivo:** tabela de criptomoedas com logo, preço, variação 24h, cap. de
mercado e sparkline de 7 dias; cada linha linka para `/cripto/[id]`.

**Props:** `limit?: number` (padrão `CRYPTO_LIST_SIZE` = 20; a página
`/cripto` usa `limit={100}`).

**Quando NÃO usar:** para exibir uma única moeda — usar a página de
detalhe (`/cripto/[id]`) diretamente.

### `StocksTableSection`

**Objetivo:** tabela da watchlist de ações (`STOCK_WATCHLIST`), com preço,
variação e sparkline de tendência; linka para `/acoes/[symbol]`.

**Props:** nenhuma (a lista de símbolos é fixa em `lib/constants.ts`).

---

## Gráficos (`src/components/charts/`) — Client Components

### `PriceChart`

**Objetivo:** gráfico de área interativo (linha + gradiente) para o
histórico de preço de um ativo, com tooltip mostrando data e valor
formatado na moeda correta.

**Props:**

| Prop | Tipo | Obrigatória | Padrão | Descrição |
|---|---|---|---|---|
| `data` | `{ timestamp: number; value: number }[]` | sim | — | Série histórica, ordenada por tempo |
| `currency` | `string` | não | `"USD"` | Moeda usada na formatação do tooltip/eixo Y |
| `height` | `number` | não | `320` | Altura do gráfico em px |

**Quando NÃO usar:** para mostrar variação inline em uma tabela — usar
`SparklineChart`.

**Componentes relacionados:** `SparklineChart`, `RangeSelector`.

### `SparklineChart`

**Objetivo:** mini gráfico de linha sem eixos, para dentro de uma célula de
tabela (tendência de 7 dias/preço recente).

**Props:** `data: number[]` (obrigatória), `positive: boolean` (obrigatória
— define a cor verde/vermelho da linha).

### `RangeSelector`

**Objetivo:** grupo de botões (na verdade `<Link>`) para trocar o período do
gráfico via query string (`?range=`), preservando a filosofia "estado na
URL" do projeto — não é um `<select>` controlado por `useState`.

**Props:** `basePath: string`, `options: { value: string; label: string }[]`,
`active: string`.

---

## Primitivos de UI (`src/components/ui/`)

| Componente | Objetivo |
|---|---|
| `Card` / `CardHeader` / `CardTitle` / `CardContent` | Contêiner padrão de bloco do dashboard |
| `StatCard` | Card de estatística única (rótulo + valor + `sub` opcional) |
| `PercentBadge` | Badge verde/vermelho para variação percentual (`value: number \| null`) |
| `ErrorCard` | Cartão de erro isolado por seção (`title?`, `message`) |
| `Skeleton`, `SkeletonTableRows`, `SkeletonStatCards`, `SkeletonChart` | Blocos de carregamento no formato do conteúdo real |

**Padrões de nomenclatura:** componentes em PascalCase, um arquivo por
componente (exceto variantes de `Skeleton`, agrupadas no mesmo arquivo por
serem triviais e sempre usadas juntas); props em camelCase; nenhum
componente de UI busca dados — isso é responsabilidade exclusiva das seções
em `components/dashboard/`.
