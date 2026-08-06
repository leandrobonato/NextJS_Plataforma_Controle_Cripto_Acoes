# Design System

Definido em `src/app/globals.css` como tokens CSS (`@theme inline` do
Tailwind v4) — claro por padrão, escuro via `prefers-color-scheme: dark`
(sem toggle manual; segue a preferência do sistema operacional).

## Cores

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--color-background` | `#f7f8fa` | `#0a0b0f` | Fundo da página |
| `--color-surface` | `#ffffff` | `#14151d` | Cards, tabelas |
| `--color-surface-hover` | `#f1f2f5` | `#1b1d27` | Hover de linha/skeleton |
| `--color-border` | `#e2e4e9` | `#23252f` | Bordas de card e tabela |
| `--color-foreground` | `#12131a` | `#e8e9ed` | Texto principal |
| `--color-muted` | `#6b7080` | `#8b8f9c` | Texto secundário |
| `--color-brand` | `#6d5ef8` | `#8b7bff` | Links ativos, logo, seletor de período ativo |
| `--color-success` / `--color-success-bg` | verde | verde | Variação positiva (`<PercentBadge>`) |
| `--color-danger` / `--color-danger-bg` | vermelho | vermelho | Variação negativa, cartão de erro |

```html
<span class="bg-success-bg text-success">+2.34%</span>
<span class="bg-danger-bg text-danger">-1.02%</span>
```

## Tipografia

Fonte: **Geist Sans** (via `next/font/google`, variável `--font-geist-sans`).
Sem escala tipográfica customizada — usa a escala padrão do Tailwind
(`text-xs` a `text-2xl`). Números monetários e percentuais sempre com
`tabular-nums` para alinhar colunas em tabelas.

| Uso | Classe |
|---|---|
| Título de página (`h1`) | `text-2xl font-semibold tracking-tight` |
| Título de seção/card | `text-sm font-semibold tracking-wide` |
| Rótulo de estatística | `text-xs font-medium uppercase tracking-wide text-muted` |
| Valor de estatística | `text-xl font-semibold tabular-nums` |

## Espaçamento e grid

Escala padrão do Tailwind (múltiplos de `0.25rem`). Container principal:
`mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8`. Grades de estatísticas:
`grid grid-cols-2 gap-4 lg:grid-cols-4`.

## Border radius

| Token | Valor | Uso |
|---|---|---|
| `--radius-sm` | `0.375rem` | Badges, botões pequenos |
| `--radius-md` | `0.625rem` | Inputs, seletor de período |
| `--radius-lg` | `1rem` | (reservado para elementos maiores) |

Cards usam `rounded-lg` (classe utilitária padrão do Tailwind, não o token
`--radius-lg`) por simplicidade.

## Estados

- **Hover** de linha de tabela: `hover:bg-surface-hover`.
- **Skeleton/loading**: classe `.animate-skeleton` (pulso de opacidade
  1.6s, ver `globals.css`) sobre `bg-surface-hover`.
- **Erro**: `<ErrorCard>` — borda tracejada `border-danger/40` sobre
  `bg-danger-bg`.
- Sem estado de `disabled` — o projeto não tem formulários/inputs.

## Ícones

Nenhuma biblioteca de ícones — o projeto usa apenas texto, imagens de
logo (via API, `next/image` com `unoptimized`) e os gráficos do Recharts.

## Responsividade

Mobile-first. Tabelas usam `overflow-x-auto` com `min-w-[...]` para
permitir rolagem horizontal em telas pequenas sem quebrar o layout.
Grades de estatísticas colapsam de 4 para 2 colunas abaixo do breakpoint
`lg` (1024px).

## Como criar novos componentes mantendo a consistência

1. Reutilizar os tokens de cor (`bg-surface`, `text-muted`, `border-border`
   etc.) em vez de valores hexadecimais soltos — garante que o componente
   funcione em claro e escuro automaticamente.
2. Reaproveitar `<Card>`/`<CardHeader>`/`<CardContent>` para qualquer bloco
   novo do dashboard antes de criar um contêiner do zero (ver
   [`COMPONENTES.md`](COMPONENTES.md)).
3. Toda seção que busca dados deve seguir o padrão try/catch → `<ErrorCard>`
   das seções existentes (`CryptoTableSection`, `StocksTableSection`,
   `GlobalStatsSection`) — nunca deixar uma seção lançar um erro não tratado
   para o `error.tsx` da rota.
