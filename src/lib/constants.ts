/** Lista curada de ações acompanhadas no dashboard (tickers Yahoo Finance). */
export const STOCK_WATCHLIST = [
  "AAPL",
  "MSFT",
  "GOOGL",
  "AMZN",
  "NVDA",
  "TSLA",
  "META",
  "JPM",
  "PETR4.SA",
  "VALE3.SA",
  "ITUB4.SA",
  "MGLU3.SA",
] as const;

/** Quantidade de criptomoedas exibidas na listagem principal. */
export const CRYPTO_LIST_SIZE = 20;

/** Moeda de referência usada em todas as chamadas ao CoinGecko. */
export const VS_CURRENCY = "usd";
