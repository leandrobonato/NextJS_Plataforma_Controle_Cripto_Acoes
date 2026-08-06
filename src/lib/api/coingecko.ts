import "server-only";
import { VS_CURRENCY } from "@/lib/constants";
import type {
  ChartPoint,
  CryptoDetail,
  CryptoMarket,
  CryptoRange,
  GlobalMarketStats,
} from "@/lib/types";
import { MarketDataError } from "@/lib/types";

const BASE_URL = "https://api.coingecko.com/api/v3";

/**
 * `cache: "no-store"` força busca dinâmica a cada requisição (SSR real),
 * conforme pedido do projeto. A API pública do CoinGecko tem limite de
 * ~10-30 chamadas/min sem chave — em caso de 429, cada seção do dashboard
 * cai isoladamente no próprio estado de erro (ver `MarketDataError`).
 */
async function fetchCoinGecko<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    if (res.status === 429) {
      throw new MarketDataError(
        "Limite de requisições do CoinGecko atingido. Tente novamente em instantes.",
        "coingecko",
        429,
      );
    }
    throw new MarketDataError(
      `CoinGecko respondeu ${res.status} para ${path}`,
      "coingecko",
      res.status,
    );
  }

  return res.json() as Promise<T>;
}

interface RawCryptoMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number | null;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_percentage_24h_in_currency: number | null;
  price_change_percentage_7d_in_currency: number | null;
  sparkline_in_7d?: { price: number[] };
}

export async function getCryptoMarkets(limit: number): Promise<CryptoMarket[]> {
  const data = await fetchCoinGecko<RawCryptoMarket[]>(
    `/coins/markets?vs_currency=${VS_CURRENCY}&order=market_cap_desc&per_page=${limit}&page=1` +
      `&sparkline=true&price_change_percentage=24h,7d`,
  );

  return data.map((coin) => ({
    id: coin.id,
    symbol: coin.symbol,
    name: coin.name,
    image: coin.image,
    currentPrice: coin.current_price,
    marketCap: coin.market_cap,
    marketCapRank: coin.market_cap_rank,
    totalVolume: coin.total_volume,
    high24h: coin.high_24h,
    low24h: coin.low_24h,
    priceChangePercentage24h: coin.price_change_percentage_24h_in_currency,
    priceChangePercentage7d: coin.price_change_percentage_7d_in_currency,
    sparkline7d: coin.sparkline_in_7d?.price ?? [],
  }));
}

interface RawCryptoDetail {
  id: string;
  symbol: string;
  name: string;
  image: { large: string };
  description: { en: string };
  links: { homepage: string[] };
  market_data: {
    current_price: Record<string, number>;
    market_cap: Record<string, number>;
    market_cap_rank: number | null;
    total_volume: Record<string, number>;
    high_24h: Record<string, number>;
    low_24h: Record<string, number>;
    price_change_percentage_24h: number | null;
    price_change_percentage_7d: number | null;
    price_change_percentage_30d: number | null;
    circulating_supply: number;
    total_supply: number | null;
    max_supply: number | null;
    ath: Record<string, number>;
    ath_change_percentage: Record<string, number>;
    ath_date: Record<string, string>;
  };
}

export async function getCryptoDetail(id: string): Promise<CryptoDetail> {
  const coin = await fetchCoinGecko<RawCryptoDetail>(
    `/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false`,
  );

  const md = coin.market_data;
  return {
    id: coin.id,
    symbol: coin.symbol,
    name: coin.name,
    image: coin.image.large,
    description:
      coin.description.en?.split("\r\n")[0]?.replace(/<[^>]*>/g, "") ?? "",
    homepage: coin.links.homepage.find((url) => url) ?? null,
    currentPrice: md.current_price[VS_CURRENCY],
    marketCap: md.market_cap[VS_CURRENCY],
    marketCapRank: md.market_cap_rank,
    totalVolume: md.total_volume[VS_CURRENCY],
    high24h: md.high_24h[VS_CURRENCY],
    low24h: md.low_24h[VS_CURRENCY],
    priceChangePercentage24h: md.price_change_percentage_24h,
    priceChangePercentage7d: md.price_change_percentage_7d,
    priceChangePercentage30d: md.price_change_percentage_30d,
    circulatingSupply: md.circulating_supply,
    totalSupply: md.total_supply,
    maxSupply: md.max_supply,
    ath: md.ath[VS_CURRENCY],
    athChangePercentage: md.ath_change_percentage[VS_CURRENCY],
    athDate: md.ath_date[VS_CURRENCY],
  };
}

export async function getCryptoMarketChart(
  id: string,
  days: CryptoRange,
): Promise<ChartPoint[]> {
  const data = await fetchCoinGecko<{ prices: [number, number][] }>(
    `/coins/${id}/market_chart?vs_currency=${VS_CURRENCY}&days=${days}`,
  );

  return data.prices.map(([timestamp, value]) => ({ timestamp, value }));
}

interface RawGlobalData {
  data: {
    active_cryptocurrencies: number;
    total_market_cap: Record<string, number>;
    total_volume: Record<string, number>;
    market_cap_percentage: Record<string, number>;
    market_cap_change_percentage_24h_usd: number;
  };
}

export async function getGlobalMarketStats(): Promise<GlobalMarketStats> {
  const { data } = await fetchCoinGecko<RawGlobalData>("/global");

  return {
    totalMarketCapUsd: data.total_market_cap[VS_CURRENCY],
    totalVolumeUsd: data.total_volume[VS_CURRENCY],
    marketCapChangePercentage24h: data.market_cap_change_percentage_24h_usd,
    btcDominance: data.market_cap_percentage.btc,
    activeCryptocurrencies: data.active_cryptocurrencies,
  };
}
