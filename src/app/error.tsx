"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-24 text-center sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold text-foreground">Algo deu errado</h1>
      <p className="max-w-md text-sm text-muted">{error.message}</p>
      <button
        onClick={reset}
        className="mt-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground"
      >
        Tentar novamente
      </button>
    </div>
  );
}
