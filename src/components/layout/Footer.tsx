import { formatDate } from "@/lib/format";

/**
 * Componente de servidor não cacheado: `Date.now()` é avaliado a cada
 * requisição, evidenciando que a rota é renderizada dinamicamente (SSR)
 * e não servida de um HTML estático gerado em build time.
 */
export function Footer() {
  // eslint-disable-next-line react-hooks/purity -- deliberate: Server Component only, never memoized by React Compiler
  const renderedAt = Date.now();

  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-8 text-xs text-muted sm:px-6 lg:px-8">
        <p>
          Dados de criptomoedas via{" "}
          <a
            href="https://www.coingecko.com/"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-foreground"
          >
            CoinGecko
          </a>{" "}
          e de ações via Yahoo Finance. Uso educacional/portfólio — não constitui
          recomendação de investimento.
        </p>
        <p className="mt-2">
          Página renderizada no servidor em{" "}
          {formatDate(renderedAt, { dateStyle: "short", timeStyle: "medium" })}.
        </p>
        <p className="mt-2">
          Desenvolvido por Leandro Miozzo Bonato —{" "}
          <a
            href="https://github.com/leandrobonato"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-foreground"
          >
            github.com/leandrobonato
          </a>
        </p>
      </div>
    </footer>
  );
}
