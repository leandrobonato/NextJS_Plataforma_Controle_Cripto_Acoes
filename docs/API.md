# APIs

Este projeto não expõe uma API HTTP própria (não há `app/api/`) — todo o
fetch acontece dentro de Server Components, direto para as duas APIs
externas abaixo. Esta página documenta os dois clientes internos
(`src/lib/api/`) como se fossem a "API" do projeto.

Autenticação: **nenhuma** em ambas — as duas fontes são públicas e não
exigem chave, cadastro ou variável de ambiente.

---

## CoinGecko (`src/lib/api/coingecko.ts`)

Base: `https://api.coingecko.com/api/v3`. Toda chamada usa
`cache: "no-store"`. Em caso de `429`, as funções lançam `MarketDataError`
com uma mensagem amigável de limite de requisições.

### `getCryptoMarkets(limit: number): Promise<CryptoMarket[]>`

Lista as `limit` maiores criptomoedas por capitalização de mercado.

- **Endpoint:** `GET /coins/markets?vs_currency=usd&order=market_cap_desc&per_page={limit}&page=1&sparkline=true&price_change_percentage=24h,7d`
- **Uso:** dashboard (`/`, top 20) e listagem completa (`/cripto`, top 100).

### `getCryptoDetail(id: string): Promise<CryptoDetail>`

Detalhe de uma criptomoeda (preço, market cap, ATH, descrição).

- **Endpoint:** `GET /coins/{id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false`
- **Erros:** `MarketDataError` com `status: 404` se o `id` não existir → a
  página chama `notFound()`.

### `getCryptoMarketChart(id: string, days: "1"|"7"|"30"|"365"): Promise<ChartPoint[]>`

Série histórica de preço para o gráfico interativo.

- **Endpoint:** `GET /coins/{id}/market_chart?vs_currency=usd&days={days}`

### `getGlobalMarketStats(): Promise<GlobalMarketStats>`

Estatísticas agregadas do mercado cripto (cap. de mercado total, volume,
dominância do BTC).

- **Endpoint:** `GET /global`

---

## Yahoo Finance (`src/lib/api/yahoo-finance.ts`)

Base: `https://query1.finance.yahoo.com/v8/finance/chart`. Endpoint não
documentado oficialmente pela Yahoo, mas estável e amplamente usado —
exige apenas um header `User-Agent` de navegador (sem ele, responde
429/999). Toda chamada usa `cache: "no-store"`.

### `getStockQuote(symbol: string): Promise<StockQuote>`

Cotação atual de um ativo (preço, variação, máx./mín. do dia, 52 semanas).

- **Endpoint:** `GET /{symbol}?interval=1d&range=1mo`
- **Erros:** `MarketDataError` com `status: 404` se o símbolo não existir ou
  vier sem `chart.result` na resposta.

### `getStockQuotes(symbols: string[]): Promise<StockQuote[]>`

Busca vários símbolos em paralelo via `Promise.allSettled` — um símbolo
inválido ou fora do ar **não** derruba os demais; apenas é omitido do
resultado.

### `getStockCandles(symbol: string, range: "5d"|"1mo"|"6mo"|"1y"|"5y"): Promise<StockCandle[]>`

Série histórica OHLCV para o gráfico interativo de detalhe.

- **Endpoint:** `GET /{symbol}?interval={intervalo}&range={range}`, onde o
  intervalo é escolhido por período (`5d`→`15m`, `1mo`/`6mo`→`1d`,
  `1y`/`5y`→`1wk`) para manter o volume de pontos razoável.

---

## Convenções

- **Toda função de `lib/api/` mapeia a resposta bruta para os tipos de
  domínio de `lib/types.ts`** — nenhuma página ou componente lê o formato
  bruto do CoinGecko/Yahoo diretamente.
- **Erros tipados**: toda falha vira `MarketDataError` (`source`,
  `status?`), nunca um `Error` genérico — permite às páginas decidir entre
  `notFound()` (404) e um cartão de erro (demais casos).
- **`cache: "no-store"` em toda chamada**, propositalmente — é o que torna
  o dashboard "tempo real" (SSR dinâmico) em vez de um snapshot de build.
