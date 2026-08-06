import Link from "next/link";

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function RangeSelector({
  basePath,
  options,
  active,
}: {
  basePath: string;
  options: { value: string; label: string }[];
  active: string;
}) {
  return (
    <div className="flex gap-1 rounded-md border border-border bg-background p-1">
      {options.map((option) => (
        <Link
          key={option.value}
          href={`${basePath}?range=${option.value}`}
          scroll={false}
          className={cx(
            "rounded-sm px-2.5 py-1 text-xs font-medium transition-colors",
            option.value === active
              ? "bg-brand text-brand-foreground"
              : "text-muted hover:bg-surface-hover hover:text-foreground",
          )}
        >
          {option.label}
        </Link>
      ))}
    </div>
  );
}
