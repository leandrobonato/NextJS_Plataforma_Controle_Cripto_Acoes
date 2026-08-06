# Painel de Controle Analítico de Cripto & Ações

Dashboard financeiro construído em **Next.js 16 (App Router)** que exibe cotações
de criptomoedas e ações **atualizadas a cada acesso**, com dados buscados no
servidor a cada requisição e uma interface que nunca trava esperando a rede:
enquanto os widgets pesados carregam, o layout já está de pé com esqueletos de
carregamento no lugar.

> Peça de portfólio — projeto nº 2 de uma série de dashboards Next.js.
> Uso educacional: os dados são reais, mas o painel **não é uma recomendação
> de investimento**.

---

## O que este projeto demonstra

| Recurso do Next.js | Onde | Por quê |
|---|---|---|
| **Dynamic Rendering (SSR)** | Toda página faz `fetch` sem cache (`cache: "no-store"`) a cada requisição | Cotações "ao vivo" de verdade, não uma foto congelada em build time |
| **Streaming + `<Suspense>`** | Cada seção do dashboard (estatísticas globais, tabela de cripto, tabela de ações, gráfico) é um limite de Suspense independente | Uma seção lenta ou fora do ar nunca trava as outras — o layout aparece instantaneamente |
| **Skeleton loaders** | `loading.tsx` por rota + fallbacks de `<Suspense>` desenhados no formato exato do conteúdo final | Sensação de carregamento "vivo", sem saltos de layout (CLS) |
| **Rotas dinâmicas** | `/cripto/[id]` e `/acoes/[symbol]` | Página de detalhe com histórico de preço para qualquer ativo |
| **Resiliência por seção** | Cada seção captura o próprio erro (`try/catch`) e renderiza um cartão de erro isolado | Rate limit da API de cripto não derruba a seção de ações, e vice-versa |

## Stack

| Camada | Tecnologia | Motivo |
|---|---|---|
| Framework | Next.js 16 (App Router, Turbopack) | SSR + streaming nativos, roteamento por arquivos |
| Linguagem | TypeScript | Tipagem de ponta a ponta, do fetch ao componente |
| Estilo | Tailwind CSS v4 | Design system em tokens CSS, tema claro/escuro automático |
| Gráficos | Recharts | Gráficos de área interativos (histórico de preço) e sparklines |
| Dados de cripto | [CoinGecko](https://www.coingecko.com/api/documentation) (API pública, sem chave) | Cobertura ampla, sem necessidade de cadastro |
| Dados de ações | Yahoo Finance (endpoint de gráfico, sem chave) | Cobre tanto tickers dos EUA quanto da B3 (`.SA`) |

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Nenhuma variável de
ambiente ou chave de API é necessária — as duas fontes de dados usadas são
públicas e não exigem cadastro.

```bash
npm run build   # build de produção
npm run start   # roda o build de produção
npm run lint    # ESLint
```

## Estrutura

```
src/
  app/                  # Rotas (App Router)
    page.tsx            # Dashboard principal
    cripto/              # Listagem e detalhe de criptomoedas
    acoes/                # Listagem e detalhe de ações
  components/
    dashboard/           # Seções de dados (server components, async)
    charts/               # Gráfico de preço, sparkline, seletor de período
    ui/                    # Primitivos visuais (card, badge, skeleton...)
    layout/                # Header e footer
  lib/
    api/                  # Clientes CoinGecko e Yahoo Finance
    types.ts, format.ts, constants.ts
dados/                  # Amostra real das respostas das APIs (referência)
scripts/                # Script utilitário que gera a amostra em dados/
docs/                   # Documentação técnica detalhada
```

Documentação técnica completa (arquitetura, APIs, design system e
componentes) em [`docs/`](docs/).

## Fontes de dados

- **Criptomoedas**: API pública do CoinGecko, sem autenticação. Sujeita a um
  limite de requisições por minuto — se atingido, a seção de cripto exibe um
  aviso amigável em vez de derrubar o restante da página.
- **Ações**: endpoint de gráfico do Yahoo Finance (não documentado
  oficialmente, mas amplamente usado por não exigir chave). Lista curada de
  12 ativos (tecnologia dos EUA + blue chips da B3).

## Autor

Desenvolvido por **Leandro Miozzo Bonato** — 14 anos em desenvolvimento de
sistemas e bancos de dados (Oracle, PL/SQL, sistemas fiscais/ERP), hoje
também em ciência de dados e machine learning (pós-graduação em andamento
na PUC-Rio). Este painel usa a base de HTML5/CSS3/JavaScript e integração
com APIs REST construída ao longo da carreira, aplicada aqui a um projeto
front-end completo em React/Next.js.

- GitHub: [github.com/leandrobonato](https://github.com/leandrobonato)
- LinkedIn: [linkedin.com/in/leandro-miozzo-bonato](https://linkedin.com/in/leandro-miozzo-bonato)

## Aviso legal

Dados fornecidos por CoinGecko e Yahoo Finance para fins educacionais e de
demonstração de portfólio. Preços podem estar atrasados ou indisponíveis
temporariamente. Este projeto **não constitui recomendação de investimento**.
