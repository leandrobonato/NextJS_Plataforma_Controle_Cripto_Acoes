import Image from "next/image";
import Link from "next/link";
import { getCryptoMarkets } from "@/lib/api/coingecko";
import { CRYPTO_LIST_SIZE } from "@/lib/constants";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import { MarketDataError } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ErrorCard } from "@/components/ui/ErrorCard";
import { PercentBadge } from "@/components/ui/PercentBadge";
import { SparklineChart } from "@/components/charts/SparklineChart";

export async function CryptoTableSection({ limit = CRYPTO_LIST_SIZE }: { limit?: number }) {
  let markets;
  try {
    markets = await getCryptoMarkets(limit);
  } catch (error) {
    const message =
      error instanceof MarketDataError ? error.message : "Erro inesperado ao buscar dados.";
    return <ErrorCard title="Criptomoedas indisponíveis" message={message} />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Criptomoedas em destaque</CardTitle>
        <Link href="/cripto" className="text-xs font-medium text-brand hover:underline">
          Ver todas →
        </Link>
      </CardHeader>
      <CardContent className="overflow-x-auto px-0 pb-0">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-y border-border text-left text-xs text-muted">
              <th className="px-5 py-2 font-medium">#</th>
              <th className="px-2 py-2 font-medium">Nome</th>
              <th className="px-2 py-2 font-medium text-right">Preço</th>
              <th className="px-2 py-2 font-medium text-right">24h</th>
              <th className="px-2 py-2 font-medium text-right">Cap. de mercado</th>
              <th className="px-5 py-2 font-medium text-right">7 dias</th>
            </tr>
          </thead>
          <tbody>
            {markets.map((coin) => (
              <tr
                key={coin.id}
                className="border-b border-border last:border-0 hover:bg-surface-hover"
              >
                <td className="px-5 py-3 text-muted">{coin.marketCapRank ?? "—"}</td>
                <td className="px-2 py-3">
                  <Link href={`/cripto/${coin.id}`} className="flex items-center gap-2">
                    <Image
                      src={coin.image}
                      alt=""
                      width={22}
                      height={22}
                      className="rounded-full"
                      unoptimized
                    />
                    <span className="font-medium text-foreground">{coin.name}</span>
                    <span className="uppercase text-muted">{coin.symbol}</span>
                  </Link>
                </td>
                <td className="px-2 py-3 text-right tabular-nums">
                  {formatCurrency(coin.currentPrice)}
                </td>
                <td className="px-2 py-3 text-right">
                  <PercentBadge value={coin.priceChangePercentage24h} />
                </td>
                <td className="px-2 py-3 text-right tabular-nums text-muted">
                  {formatCompactCurrency(coin.marketCap)}
                </td>
                <td className="px-5 py-3">
                  <div className="ml-auto">
                    <SparklineChart
                      data={coin.sparkline7d}
                      positive={(coin.priceChangePercentage7d ?? 0) >= 0}
                    />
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
