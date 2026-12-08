import { ExternalLink, FileText } from "lucide-react";
import { cn } from "cn";

type DocumentLink = { label: string; href?: string | null };

export function DocumentLinks({
  documents,
  className,
  columns = 3,
  emptyLabel = "No documents available.",
}: {
  documents: DocumentLink[];
  className?: string;
  columns?: 1 | 2 | 3;
  emptyLabel?: string;
}) {
  const available = documents.filter((item): item is { label: string; href: string } => Boolean(item.href));
  if (!available.length) return <p className={cn("text-sm text-muted-foreground", className)}>{emptyLabel}</p>;

  const gridColumns = columns === 1 ? "grid-cols-1" : columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  return (
    <div className={cn(`grid gap-3 ${gridColumns}`, className)}>
      {available.map(({ label, href }) => (
        <a key={`${label}-${href}`} href={href} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-muted/20 p-4 transition-colors hover:bg-muted/50">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <FileText size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
            <span className="block truncate text-sm font-medium">{href}</span>
          </span>
          <ExternalLink size={16} className="shrink-0 text-muted-foreground" />
        </a>
      ))}
    </div>
  );
}
