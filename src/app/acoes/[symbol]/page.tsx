import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getStockCandles, getStockQuote } from "@/lib/api/yahoo-finance";
import { formatCompactNumber, formatCurrency, formatOrDash } from "@/lib/format";
import type { StockRange } from "@/lib/types";
import { MarketDataError } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ErrorCard } from "@/components/ui/ErrorCard";
import { PercentBadge } from "@/components/ui/PercentBadge";
import { StatCard } from "@/components/ui/StatCard";
import { PriceChart } from "@/components/charts/PriceChart";
import { RangeSelector } from "@/components/charts/RangeSelector";
import { SkeletonChart } from "@/components/ui/Skeleton";

export const dynamic = "force-dynamic";

const RANGE_OPTIONS: { value: StockRange; label: string }[] = [
  { value: "5d", label: "5d" },
  { value: "1mo", label: "1m" },
  { value: "6mo", label: "6m" },
  { value: "1y", label: "1a" },
  { value: "5y", label: "5a" },
];

function isStockRange(value: string | string[] | undefined): value is StockRange {
  return RANGE_OPTIONS.some((option) => option.value === value);
}

export async function generateMetadata(
  props: PageProps<"/acoes/[symbol]">,
): Promise<Metadata> {
  const { symbol } = await props.params;
  try {
    const quote = await getStockQuote(symbol);
    return { title: `${quote.symbol} · ${quote.shortName}` };
  } catch {
    return { title: symbol };
  }
}

export default async function StockDetailPage(props: PageProps<"/acoes/[symbol]">) {
  const { symbol } = await props.params;
  const searchParams = await props.searchParams;
  const range = isStockRange(searchParams.range) ? searchParams.range : "6mo";

  let quote;
  try {
    quote = await getStockQuote(symbol);
  } catch (error) {
    if (error instanceof MarketDataError && error.status === 404) {
      notFound();
    }
    const message =
      error instanceof MarketDataError ? error.message : "Erro inesperado ao buscar dados.";
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorCard title="Ação indisponível" message={message} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            {quote.symbol} <span className="text-muted">{quote.longName}</span>
          </h1>
          <p className="text-xs text-muted">{quote.exchange}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-2xl font-semibold tabular-nums text-foreground">
            {formatCurrency(quote.regularMarketPrice, quote.currency)}
          </p>
          <PercentBadge value={quote.changePercent} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de preço</CardTitle>
          <RangeSelector
            basePath={`/acoes/${symbol}`}
            options={RANGE_OPTIONS}
            active={range}
          />
        </CardHeader>
        <CardContent>
          <Suspense key={range} fallback={<SkeletonChart />}>
            <StockChart symbol={symbol} range={range} currency={quote.currency} />
          </Suspense>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Máxima do dia"
          value={formatOrDash(quote.dayHigh, (v) => formatCurrency(v, quote.currency))}
        />
        <StatCard
          label="Mínima do dia"
          value={formatOrDash(quote.dayLow, (v) => formatCurrency(v, quote.currency))}
        />
        <StatCard label="Fechamento anterior" value={formatCurrency(quote.previousClose, quote.currency)} />
        <StatCard label="Volume" value={formatOrDash(quote.volume, formatCompactNumber)} />
        <StatCard
          label="Máxima 52 semanas"
          value={formatOrDash(quote.fiftyTwoWeekHigh, (v) => formatCurrency(v, quote.currency))}
        />
        <StatCard
          label="Mínima 52 semanas"
          value={formatOrDash(quote.fiftyTwoWeekLow, (v) => formatCurrency(v, quote.currency))}
        />
      </div>
    </div>
  );
}

async function StockChart({
  symbol,
  range,
  currency,
}: {
  symbol: string;
  range: StockRange;
  currency: string;
}) {
  let candles;
  try {
    candles = await getStockCandles(symbol, range);
  } catch (error) {
    const message =
      error instanceof MarketDataError ? error.message : "Erro inesperado ao buscar o gráfico.";
    return <ErrorCard title="Gráfico indisponível" message={message} />;
  }

  return (
    <PriceChart
      data={candles.map((c) => ({ timestamp: c.timestamp, value: c.close }))}
      currency={currency}
    />
  );
}
