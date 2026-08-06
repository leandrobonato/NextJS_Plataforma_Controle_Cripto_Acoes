import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCryptoDetail, getCryptoMarketChart } from "@/lib/api/coingecko";
import {
  formatCompactCurrency,
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatPercent,
} from "@/lib/format";
import type { CryptoRange } from "@/lib/types";
import { MarketDataError } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ErrorCard } from "@/components/ui/ErrorCard";
import { PercentBadge } from "@/components/ui/PercentBadge";
import { StatCard } from "@/components/ui/StatCard";
import { PriceChart } from "@/components/charts/PriceChart";
import { RangeSelector } from "@/components/charts/RangeSelector";
import { SkeletonChart } from "@/components/ui/Skeleton";

export const dynamic = "force-dynamic";

const RANGE_OPTIONS: { value: CryptoRange; label: string }[] = [
  { value: "1", label: "24h" },
  { value: "7", label: "7d" },
  { value: "30", label: "30d" },
  { value: "365", label: "1a" },
];

function isCryptoRange(value: string | string[] | undefined): value is CryptoRange {
  return RANGE_OPTIONS.some((option) => option.value === value);
}

export async function generateMetadata(
  props: PageProps<"/cripto/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;
  try {
    const coin = await getCryptoDetail(id);
    return { title: `${coin.name} (${coin.symbol.toUpperCase()})` };
  } catch {
    return { title: id };
  }
}

export default async function CryptoDetailPage(props: PageProps<"/cripto/[id]">) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const range = isCryptoRange(searchParams.range) ? searchParams.range : "7";

  let coin;
  try {
    coin = await getCryptoDetail(id);
  } catch (error) {
    if (error instanceof MarketDataError && error.status === 404) {
      notFound();
    }
    const message =
      error instanceof MarketDataError ? error.message : "Erro inesperado ao buscar dados.";
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorCard title="Criptomoeda indisponível" message={message} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-3">
        <Image src={coin.image} alt="" width={40} height={40} unoptimized />
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            {coin.name} <span className="text-muted uppercase">{coin.symbol}</span>
          </h1>
          <p className="text-xs text-muted">
            Rank de mercado #{coin.marketCapRank ?? "—"}
          </p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-2xl font-semibold tabular-nums text-foreground">
            {formatCurrency(coin.currentPrice)}
          </p>
          <PercentBadge value={coin.priceChangePercentage24h} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de preço</CardTitle>
          <RangeSelector
            basePath={`/cripto/${id}`}
            options={RANGE_OPTIONS}
            active={range}
          />
        </CardHeader>
        <CardContent>
          <Suspense key={range} fallback={<SkeletonChart />}>
            <CryptoChart id={id} range={range} />
          </Suspense>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Máxima 24h" value={formatCurrency(coin.high24h)} />
        <StatCard label="Mínima 24h" value={formatCurrency(coin.low24h)} />
        <StatCard label="Cap. de mercado" value={formatCompactCurrency(coin.marketCap)} />
        <StatCard label="Volume 24h" value={formatCompactCurrency(coin.totalVolume)} />
        <StatCard
          label="Oferta circulante"
          value={`${formatCompactNumber(coin.circulatingSupply)} ${coin.symbol.toUpperCase()}`}
        />
        <StatCard
          label="Oferta máxima"
          value={coin.maxSupply ? formatCompactNumber(coin.maxSupply) : "Ilimitada"}
        />
        <StatCard
          label="Máxima histórica"
          value={formatCurrency(coin.ath)}
          sub={formatDate(new Date(coin.athDate).getTime(), { dateStyle: "medium" })}
        />
        <StatCard
          label="Variação 30 dias"
          value={formatPercent(coin.priceChangePercentage30d)}
        />
      </div>

      {coin.description ? (
        <Card>
          <CardHeader>
            <CardTitle>Sobre {coin.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted">{coin.description}</p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

async function CryptoChart({ id, range }: { id: string; range: CryptoRange }) {
  let points;
  try {
    points = await getCryptoMarketChart(id, range);
  } catch (error) {
    const message =
      error instanceof MarketDataError ? error.message : "Erro inesperado ao buscar o gráfico.";
    return <ErrorCard title="Gráfico indisponível" message={message} />;
  }

  return <PriceChart data={points.map((p) => ({ timestamp: p.timestamp, value: p.value }))} />;
}
