import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-24 text-center sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-foreground">404</h1>
      <p className="text-sm text-muted">Não encontramos o ativo ou a página que você procura.</p>
      <Link href="/" className="mt-2 text-sm font-medium text-brand hover:underline">
        Voltar ao painel
      </Link>
    </div>
  );
}
