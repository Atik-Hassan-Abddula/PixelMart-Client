import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatTone = "blue" | "emerald" | "amber" | "violet" | "slate" | "rose";

const toneStyles: Record<StatTone, { icon: string; ring: string; value: string }> = {
  blue: { icon: "bg-blue-50 text-blue-600 dark:bg-blue-500/12 dark:text-blue-400", ring: "ring-blue-100 dark:ring-blue-500/10", value: "text-foreground" },
  emerald: { icon: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/12 dark:text-emerald-400", ring: "ring-emerald-100 dark:ring-emerald-500/10", value: "text-foreground" },
  amber: { icon: "bg-amber-50 text-amber-600 dark:bg-amber-500/12 dark:text-amber-400", ring: "ring-amber-100 dark:ring-amber-500/10", value: "text-foreground" },
  violet: { icon: "bg-violet-50 text-violet-600 dark:bg-violet-500/12 dark:text-violet-400", ring: "ring-violet-100 dark:ring-violet-500/10", value: "text-foreground" },
  slate: { icon: "bg-slate-100 text-slate-600 dark:bg-slate-500/12 dark:text-slate-300", ring: "ring-slate-100 dark:ring-slate-500/10", value: "text-foreground" },
  rose: { icon: "bg-rose-50 text-rose-600 dark:bg-rose-500/12 dark:text-rose-400", ring: "ring-rose-100 dark:ring-rose-500/10", value: "text-foreground" },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "blue",
  description,
  className,
}: {
  label: string;
  value: React.ReactNode;
  icon?: LucideIcon;
  tone?: StatTone;
  description?: string;
  className?: string;
}) {
  const t = toneStyles[tone];
  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="min-w-0 space-y-1.5">
          <CardDescription className="text-[13px] font-medium text-muted">{label}</CardDescription>
          <CardTitle className="min-w-0 break-words text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">{value}</CardTitle>
          {description ? <p className="text-xs leading-5 text-muted-2">{description}</p> : null}
        </div>
        {Icon ? (
          <div className={cn("inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1", t.icon, t.ring)}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        ) : null}
      </CardHeader>
    </Card>
  );
}

export function DashboardSectionCard({
  title,
  description,
  action,
  children,
  contentClassName,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  contentClassName?: string;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <CardTitle className="text-lg font-semibold tracking-tight">{title}</CardTitle>
          {description ? <CardDescription className="max-w-2xl leading-6">{description}</CardDescription> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}

export function EmptyStateCard({
  title,
  description,
  icon: Icon,
  action,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
}) {
  return (
    <div className="dg-empty rounded-2xl border border-dashed border-border-strong/80 bg-surface-muted/20 px-6 py-10 text-center">
      {Icon ? (
        <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-muted ring-1 ring-border">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      ) : null}
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function InfoItem({
  label,
  value,
  className,
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-2">{label}</p>
      <div className="mt-1.5 text-sm text-foreground">{value}</div>
    </div>
  );
}
