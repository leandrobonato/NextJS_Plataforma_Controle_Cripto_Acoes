import "server-only";
import type { StockCandle, StockQuote, StockRange } from "@/lib/types";
import { MarketDataError } from "@/lib/types";

const BASE_URL = "https://query1.finance.yahoo.com/v8/finance/chart";

/**
 * A API "chart" do Yahoo Finance não é documentada oficialmente, mas não
 * exige chave de API — exige apenas um User-Agent de navegador, sem o qual
 * ela responde 429/999. Cada símbolo é uma chamada independente, então uma
 * ação com ticker inválido não derruba as demais (ver `Promise.allSettled`
 * em quem consome este módulo).
 */
async function fetchChart(
  symbol: string,
  range: StockRange,
  interval: string,
): Promise<RawChartResult> {
  const url = `${BASE_URL}/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
    },
  });

  if (!res.ok) {
    throw new MarketDataError(
      `Yahoo Finance respondeu ${res.status} para ${symbol}`,
      "yahoo-finance",
      res.status,
    );
  }

  const json = (await res.json()) as RawChartResponse;
  const result = json.chart.result?.[0];
  if (!result) {
    throw new MarketDataError(
      json.chart.error?.description ?? `Símbolo "${symbol}" não encontrado`,
      "yahoo-finance",
      404,
    );
  }
  return result;
}

interface RawChartResponse {
  chart: {
    result: RawChartResult[] | null;
    error: { code: string; description: string } | null;
  };
}

interface RawChartResult {
  meta: {
    symbol: string;
    currency: string;
    exchangeName: string;
    shortName?: string;
    longName?: string;
    regularMarketPrice: number;
    chartPreviousClose: number;
    regularMarketDayHigh: number;
    regularMarketDayLow: number;
    regularMarketVolume: number;
    fiftyTwoWeekHigh: number;
    fiftyTwoWeekLow: number;
  };
  timestamp?: number[];
  indicators: {
    quote: {
      open: (number | null)[];
      high: (number | null)[];
      low: (number | null)[];
      close: (number | null)[];
      volume: (number | null)[];
    }[];
  };
}

export async function getStockQuote(symbol: string): Promise<StockQuote> {
  const result = await fetchChart(symbol, "1mo", "1d");
  const meta = result.meta;
  const closes = (result.indicators.quote[0]?.close ?? []).filter(
    (v): v is number => v !== null,
  );

  const changeAbs = meta.regularMarketPrice - meta.chartPreviousClose;
  const changePercent = (changeAbs / meta.chartPreviousClose) * 100;

  return {
    symbol: meta.symbol,
    shortName: meta.shortName ?? meta.symbol,
    longName: meta.longName ?? meta.shortName ?? meta.symbol,
    exchange: meta.exchangeName,
    currency: meta.currency,
    regularMarketPrice: meta.regularMarketPrice,
    previousClose: meta.chartPreviousClose,
    changeAbs,
    changePercent,
    dayHigh: meta.regularMarketDayHigh,
    dayLow: meta.regularMarketDayLow,
    volume: meta.regularMarketVolume,
    fiftyTwoWeekHigh: meta.fiftyTwoWeekHigh,
    fiftyTwoWeekLow: meta.fiftyTwoWeekLow,
    trend: closes.slice(-20),
  };
}

export async function getStockQuotes(
  symbols: readonly string[],
): Promise<StockQuote[]> {
  const settled = await Promise.allSettled(symbols.map(getStockQuote));
  return settled
    .filter((r): r is PromiseFulfilledResult<StockQuote> => r.status === "fulfilled")
    .map((r) => r.value);
}

const RANGE_TO_INTERVAL: Record<StockRange, string> = {
  "5d": "15m",
  "1mo": "1d",
  "6mo": "1d",
  "1y": "1wk",
  "5y": "1wk",
};

export async function getStockCandles(
  symbol: string,
  range: StockRange,
): Promise<StockCandle[]> {
  const result = await fetchChart(symbol, range, RANGE_TO_INTERVAL[range]);
  const timestamps = result.timestamp ?? [];
  const quote = result.indicators.quote[0];
  if (!quote) return [];

  const candles: StockCandle[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const close = quote.close[i];
    if (close === null || close === undefined) continue;
    candles.push({
      timestamp: timestamps[i] * 1000,
      open: quote.open[i] ?? close,
      high: quote.high[i] ?? close,
      low: quote.low[i] ?? close,
      close,
      volume: quote.volume[i] ?? 0,
    });
  }
  return candles;
}
