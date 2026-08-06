export function ErrorCard({
  title = "Não foi possível carregar os dados",
  message,
}: {
  title?: string;
  message: string;
}) {
  return (
    <div className="rounded-lg border border-dashed border-danger/40 bg-danger-bg p-6 text-center">
      <p className="text-sm font-medium text-danger">{title}</p>
      <p className="mt-1 text-xs text-muted">{message}</p>
    </div>
  );
}
