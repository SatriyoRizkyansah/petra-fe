import { cn } from "cn";
import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

type EmptyDataProps = {
  label?: string;
  className?: string;
  action?: ReactNode;
  compact?: boolean;
};

export function EmptyData({ label = "No data available", className, action, compact = false }: EmptyDataProps) {
  return (
    <div className={cn(`flex flex-col items-center justify-center overflow-hidden bg-background text-center ${compact ? "min-h-0 rounded-md p-3" : "min-h-56 rounded-xl border border-dashed border-border p-8"}`, className)} role="status">
      {!compact && <Inbox className="size-8 text-muted-foreground" aria-hidden="true" />}
      <p className={cn(compact ? "text-xs font-medium text-muted-foreground" : "mt-2 text-sm font-medium text-muted-foreground")}>{label}</p>
      {action ? <div className={compact ? "mt-1" : "mt-2"}>{action}</div> : null}
    </div>
  );
}
