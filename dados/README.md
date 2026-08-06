# dados/

Amostra real das respostas das APIs usadas pelo dashboard, capturada em
`fetchedAt` (ver dentro de cada arquivo). Gerada por
[`scripts/fetch-snapshot.mjs`](../scripts/fetch-snapshot.mjs):

```bash
node scripts/fetch-snapshot.mjs
```

- **`snapshot-cripto.json`** — resposta de `/coins/markets` (top 20) e
  `/global` da API pública do [CoinGecko](https://www.coingecko.com/api/documentation).
- **`snapshot-acoes.json`** — resposta de `/v8/finance/chart/{symbol}` do
  Yahoo Finance para a lista curada de ações do painel.

Esses arquivos são apenas referência do formato de dados — a aplicação **não
lê nada desta pasta em runtime**; todas as páginas buscam dados ao vivo a
cada requisição (SSR dinâmico, ver [`docs/ARQUITETURA.md`](../docs/ARQUITETURA.md)).
