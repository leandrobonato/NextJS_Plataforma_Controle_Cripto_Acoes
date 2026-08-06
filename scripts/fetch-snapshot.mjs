// Busca uma amostra real das APIs usadas pelo dashboard e salva em dados/,
// como referência offline do formato de resposta (não é usado em runtime).
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dadosDir = path.join(projectRoot, "dados");

const STOCK_SYMBOLS = [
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
];

async function fetchCryptoSnapshot() {
  const marketsRes = await fetch(
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=true&price_change_percentage=24h,7d",
  );
  const globalRes = await fetch("https://api.coingecko.com/api/v3/global");

  return {
    fetchedAt: new Date().toISOString(),
    source: "https://www.coingecko.com/api/documentation",
    global: await globalRes.json(),
    markets: await marketsRes.json(),
  };
}

async function fetchStockSnapshot() {
  const quotes = await Promise.all(
    STOCK_SYMBOLS.map(async (symbol) => {
      const res = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1mo`,
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
          },
        },
      );
      const json = await res.json();
      return { symbol, ...json.chart.result?.[0] };
    }),
  );

  return {
    fetchedAt: new Date().toISOString(),
    source: "https://query1.finance.yahoo.com/v8/finance/chart/{symbol}",
    quotes,
  };
}

const [crypto, stocks] = await Promise.all([fetchCryptoSnapshot(), fetchStockSnapshot()]);

await writeFile(
  path.join(dadosDir, "snapshot-cripto.json"),
  JSON.stringify(crypto, null, 2),
  "utf-8",
);
await writeFile(
  path.join(dadosDir, "snapshot-acoes.json"),
  JSON.stringify(stocks, null, 2),
  "utf-8",
);

console.log("Snapshots salvos em dados/snapshot-cripto.json e dados/snapshot-acoes.json");
