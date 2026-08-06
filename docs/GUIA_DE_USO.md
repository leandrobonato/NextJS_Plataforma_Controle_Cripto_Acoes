# Guia de uso

## Instalação e execução

```bash
npm install
npm run dev       # http://localhost:3000, com hot reload
```

Nenhuma variável de ambiente é necessária — as duas fontes de dados
(CoinGecko e Yahoo Finance) são públicas.

## Navegando no painel

- **`/` (Visão geral):** estatísticas globais do mercado cripto, top 20
  criptomoedas e a watchlist de ações, cada bloco carregando de forma
  independente.
- **`/cripto`:** as 100 maiores criptomoedas por capitalização de mercado.
- **`/cripto/[id]`** (ex. `/cripto/bitcoin`): preço atual, gráfico
  histórico com seletor de período (24h / 7d / 30d / 1a), máx./mín. 24h,
  cap. de mercado, oferta e máxima histórica.
- **`/acoes`:** a lista curada de 12 ações (tecnologia dos EUA + B3).
- **`/acoes/[symbol]`** (ex. `/acoes/AAPL`, `/acoes/PETR4.SA`): preço
  atual, gráfico histórico (5d / 1m / 6m / 1a / 5a), máx./mín. do dia e de
  52 semanas.

Trocar o período do gráfico (`RangeSelector`) navega para
`?range=<valor>` — a URL é compartilhável e volta exatamente no mesmo
período ao ser reaberta.

## Por que os dados "piscam" a cada acesso

O painel é renderizado no servidor **a cada requisição** (SSR dinâmico,
sem cache) — atualizar a página busca cotações novas de verdade. Isso é
proposital (ver [`ARQUITETURA.md`](ARQUITETURA.md)), mas significa que o
painel depende da disponibilidade das APIs externas a cada acesso.

## O que esperar quando uma fonte de dados falha

- **CoinGecko sem chave tem limite de requisições por minuto.** Se
  atingido, a seção de criptomoedas mostra um cartão "Criptomoedas
  indisponíveis" com a mensagem de erro — o restante da página (ações,
  header, footer) continua normal.
- **Um símbolo de ação inválido** (`/acoes/XXXXX`) leva à página 404 do
  projeto, não a uma tela em branco.
- **Um id de criptomoeda inválido** (`/cripto/xxxxx`) também leva ao 404.

## Gerando uma nova amostra de dados

```bash
node scripts/fetch-snapshot.mjs
```

Sobrescreve `dados/snapshot-cripto.json` e `dados/snapshot-acoes.json` com
uma captura atual das duas APIs (ver [`dados/README.md`](../dados/README.md)).
Não é necessário para rodar o painel — é só uma referência offline do
formato de resposta das APIs.

## Solução de problemas

| Sintoma | Causa provável | Solução |
|---|---|---|
| Seção de criptomoedas sempre com erro | Rate limit do CoinGecko (uso intenso da mesma rede/IP) | Aguardar ~1 minuto; o limite é por IP, não por usuário do app |
| `/acoes` demora mais que as outras páginas | 12 requisições ao Yahoo Finance em paralelo (`Promise.allSettled`) | Comportamento esperado; uma ação lenta/fora do ar não atrasa as demais |
| Preço de uma ação da B3 mostra "—" em vez de um valor | Yahoo Finance retorna `0` para máx./mín. quando o pregão está fechado | Tratado como "sem dado" (`formatOrDash`) em vez de exibir "R$ 0,00" |
| `npm run dev` não encontra `next` | Dependências não instaladas | Rodar `npm install` na raiz do projeto |
