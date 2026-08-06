import Link from "next/link";
import { getStockQuotes } from "@/lib/api/yahoo-finance";
import { STOCK_WATCHLIST } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import { MarketDataError } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ErrorCard } from "@/components/ui/ErrorCard";
import { PercentBadge } from "@/components/ui/PercentBadge";
import { SparklineChart } from "@/components/charts/SparklineChart";

export async function StocksTableSection() {
  let quotes;
  try {
    quotes = await getStockQuotes(STOCK_WATCHLIST);
  } catch (error) {
    const message =
      error instanceof MarketDataError ? error.message : "Erro inesperado ao buscar dados.";
    return <ErrorCard title="Ações indisponíveis" message={message} />;
  }

  if (quotes.length === 0) {
    return (
      <ErrorCard
        title="Ações indisponíveis"
        message="Nenhuma cotação pôde ser obtida no momento."
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ações acompanhadas</CardTitle>
        <Link href="/acoes" className="text-xs font-medium text-brand hover:underline">
          Ver todas →
        </Link>
      </CardHeader>
      <CardContent className="overflow-x-auto px-0 pb-0">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="border-y border-border text-left text-xs text-muted">
              <th className="px-5 py-2 font-medium">Ativo</th>
              <th className="px-2 py-2 font-medium">Bolsa</th>
              <th className="px-2 py-2 font-medium text-right">Preço</th>
              <th className="px-2 py-2 font-medium text-right">Variação</th>
              <th className="px-5 py-2 font-medium text-right">Tendência</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((stock) => (
              <tr
                key={stock.symbol}
                className="border-b border-border last:border-0 hover:bg-surface-hover"
              >
                <td className="px-5 py-3">
                  <Link href={`/acoes/${stock.symbol}`}>
                    <span className="font-medium text-foreground">{stock.symbol}</span>
                    <span className="ml-2 text-muted">{stock.shortName}</span>
                  </Link>
                </td>
                <td className="px-2 py-3 text-muted">{stock.exchange}</td>
                <td className="px-2 py-3 text-right tabular-nums">
                  {formatCurrency(stock.regularMarketPrice, stock.currency)}
                </td>
                <td className="px-2 py-3 text-right">
                  <PercentBadge value={stock.changePercent} />
                </td>
                <td className="px-5 py-3">
                  <div className="ml-auto">
                    <SparklineChart data={stock.trend} positive={stock.changePercent >= 0} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
