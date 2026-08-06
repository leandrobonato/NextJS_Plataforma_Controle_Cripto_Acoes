import { getGlobalMarketStats } from "@/lib/api/coingecko";
import { formatCompactCurrency, formatPercent } from "@/lib/format";
import { MarketDataError } from "@/lib/types";
import { StatCard } from "@/components/ui/StatCard";
import { ErrorCard } from "@/components/ui/ErrorCard";
import { PercentBadge } from "@/components/ui/PercentBadge";

export async function GlobalStatsSection() {
  let stats;
  try {
    stats = await getGlobalMarketStats();
  } catch (error) {
    const message =
      error instanceof MarketDataError ? error.message : "Erro inesperado ao buscar dados.";
    return <ErrorCard title="Estatísticas globais indisponíveis" message={message} />;
  }

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        label="Cap. de mercado global"
        value={formatCompactCurrency(stats.totalMarketCapUsd)}
        sub={<PercentBadge value={stats.marketCapChangePercentage24h} />}
      />
      <StatCard label="Volume em 24h" value={formatCompactCurrency(stats.totalVolumeUsd)} />
      <StatCard
        label="Dominância BTC"
        value={formatPercent(stats.btcDominance).replace("+", "")}
      />
      <StatCard
        label="Criptomoedas ativas"
        value={stats.activeCryptocurrencies.toLocaleString("pt-BR")}
      />
    </div>
  );
}
