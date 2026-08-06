/** Domínio compartilhado entre os provedores de cripto (CoinGecko) e ações (Yahoo Finance). */

export interface CryptoMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  currentPrice: number;
  marketCap: number;
  marketCapRank: number | null;
  totalVolume: number;
  high24h: number;
  low24h: number;
  priceChangePercentage24h: number | null;
  priceChangePercentage7d: number | null;
  sparkline7d: number[];
}

export interface CryptoDetail {
  id: string;
  symbol: string;
  name: string;
  image: string;
  description: string;
  homepage: string | null;
  currentPrice: number;
  marketCap: number;
  marketCapRank: number | null;
  totalVolume: number;
  high24h: number;
  low24h: number;
  priceChangePercentage24h: number | null;
  priceChangePercentage7d: number | null;
  priceChangePercentage30d: number | null;
  circulatingSupply: number;
  totalSupply: number | null;
  maxSupply: number | null;
  ath: number;
  athChangePercentage: number;
  athDate: string;
}

export interface ChartPoint {
  timestamp: number;
  value: number;
}

export type CryptoRange = "1" | "7" | "30" | "365";

export interface StockQuote {
  symbol: string;
  shortName: string;
  longName: string;
  exchange: string;
  currency: string;
  regularMarketPrice: number;
  previousClose: number;
  changeAbs: number;
  changePercent: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  trend: number[];
}

export type StockRange = "5d" | "1mo" | "6mo" | "1y" | "5y";

export interface StockCandle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface GlobalMarketStats {
  totalMarketCapUsd: number;
  totalVolumeUsd: number;
  marketCapChangePercentage24h: number;
  btcDominance: number;
  activeCryptocurrencies: number;
}

export class MarketDataError extends Error {
  constructor(
    message: string,
    public readonly source: "coingecko" | "yahoo-finance",
    public readonly status?: number,
  ) {
    super(message);
    this.name = "MarketDataError";
  }
}
