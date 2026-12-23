"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function compactNumber(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(Math.round(value * 100) / 100);
}

export function compactMoney(value: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(Number.isFinite(value) ? value : 0);
  } catch {
    return `$${compactNumber(value)}`;
  }
}

type WidthRef<T extends HTMLElement> = { ref: React.RefObject<T | null>; width: number };

function useContainerWidth<T extends HTMLElement>(): WidthRef<T> {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(el.getBoundingClientRect().width);
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex h-full min-h-[120px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/70 bg-surface-muted/10 px-4 py-8 text-center">
      <svg viewBox="0 0 24 24" className="h-6 w-6 text-muted-2" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M4 19V5M4 19h16" strokeLinecap="round" />
        <path d="M8 15v-4M12 15V8M16 15v-6" strokeLinecap="round" />
      </svg>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

function ChartTooltip({
  x,
  y,
  width,
  children,
}: {
  x: number;
  y: number;
  width: number;
  children: React.ReactNode;
}) {
  const half = 80;
  const left = Math.min(Math.max(x, half), Math.max(half, width - half));
  return (
    <div
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-border bg-surface/95 px-2.5 py-1.5 text-xs text-foreground shadow-md backdrop-blur"
      style={{ left, top: Math.max(30, y - 8) }}
    >
      {children}
    </div>
  );
}

function ScreenReaderData({ items, format }: { items: { label: string; value: number }[]; format: (v: number) => string }) {
  return (
    <ul className="sr-only">
      {items.map((d) => (
        <li key={d.label}>{`${d.label}: ${format(d.value)}`}</li>
      ))}
    </ul>
  );
}

export type ChartDatum = { label: string; value: number };

/* ------------------------------------------------------------------ */
/* Card shells                                                         */
/* ------------------------------------------------------------------ */

export function AdminChartCard({
  title,
  description,
  children,
  className,
  footer,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  footer?: React.ReactNode;
}) {
  return (
    <Card className={cn("min-w-0", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold tracking-tight">{title}</CardTitle>
        {description ? <CardDescription className="leading-6">{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
      {footer ? <CardFooter className="pt-0 text-xs text-muted-2">{footer}</CardFooter> : null}
    </Card>
  );
}

const kpiTones: Record<string, string> = {
  blue: "bg-blue-50 text-blue-600 ring-blue-100 dark:bg-blue-500/12 dark:text-blue-400 dark:ring-blue-500/10",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/12 dark:text-emerald-400 dark:ring-emerald-500/10",
  amber: "bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/12 dark:text-amber-400 dark:ring-amber-500/10",
  violet: "bg-violet-50 text-violet-600 ring-violet-100 dark:bg-violet-500/12 dark:text-violet-400 dark:ring-violet-500/10",
  slate: "bg-slate-100 text-slate-600 ring-slate-100 dark:bg-slate-500/12 dark:text-slate-300 dark:ring-slate-500/10",
  rose: "bg-rose-50 text-rose-600 ring-rose-100 dark:bg-rose-500/12 dark:text-rose-400 dark:ring-rose-500/10",
};

const kpiBlobs: Record<string, string> = {
  blue: "bg-blue-500/15",
  emerald: "bg-emerald-500/15",
  amber: "bg-amber-500/15",
  violet: "bg-violet-500/15",
  slate: "bg-slate-400/15",
  rose: "bg-rose-500/15",
};

function MiniSparkline({ data }: { data: number[] }) {
  const w = 120;
  const h = 28;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => ({
    x: (i / Math.max(1, data.length - 1)) * w,
    y: h - ((v - min) / range) * (h - 4) - 2,
  }));
  const d = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-7 w-full text-brand" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function AdminKpiCard({
  label,
  value,
  icon: Icon,
  tone = "blue",
  description,
  sparkline,
  className,
}: {
  label: string;
  value: React.ReactNode;
  icon?: LucideIcon;
  tone?: keyof typeof kpiTones;
  description?: string;
  sparkline?: number[];
  className?: string;
}) {
  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <div aria-hidden="true" className={cn("pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full blur-2xl", kpiBlobs[tone])} />
      <CardHeader className="relative flex flex-row items-start justify-between gap-3 space-y-0 pb-3">
        <div className="min-w-0 space-y-1.5">
          <CardDescription className="text-[13px] font-medium text-muted">{label}</CardDescription>
          <CardTitle className="break-words text-2xl font-semibold tracking-tight text-foreground tabular-nums sm:text-[26px]">{value}</CardTitle>
          {description ? <p className="text-xs leading-5 text-muted-2">{description}</p> : null}
        </div>
        {Icon ? (
          <div className={cn("inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1", kpiTones[tone])}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        ) : null}
      </CardHeader>
      {sparkline && sparkline.length > 1 ? (
        <div className="relative px-6 pb-4">
          <MiniSparkline data={sparkline} />
        </div>
      ) : null}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Bar chart                                                           */
/* ------------------------------------------------------------------ */

export function GlassBarChart({
  data,
  height = 200,
  ariaLabel,
  valueFormatter = (v) => String(v),
  axisFormatter = compactNumber,
  emptyLabel = "No data available yet.",
}: {
  data: ChartDatum[];
  height?: number;
  ariaLabel: string;
  valueFormatter?: (v: number) => string;
  axisFormatter?: (v: number) => string;
  emptyLabel?: string;
}) {
  const { ref, width } = useContainerWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const w = width > 0 ? width : 360;
  const h = height;
  const pad = { top: 16, right: 8, bottom: 26, left: 42 };
  const plotW = Math.max(10, w - pad.left - pad.right);
  const plotH = h - pad.top - pad.bottom;
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = plotW / Math.max(1, data.length);
  const barW = Math.min(40, Math.max(6, step * 0.55));
  const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor(plotW / 60))));
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  if (data.length === 0) return <EmptyChart label={emptyLabel} />;

  function handleMove(event: React.PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const index = Math.floor((x - pad.left) / step);
    setActive(index >= 0 && index < data.length ? index : null);
  }

  return (
    <div ref={ref} className="relative w-full">
      <svg
        width="100%"
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={ariaLabel}
        onPointerMove={handleMove}
        onPointerLeave={() => setActive(null)}
      >
        <defs>
          <linearGradient id={`bar-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--brand)", stopOpacity: 0.95 }} />
            <stop offset="100%" style={{ stopColor: "#8b5cf6", stopOpacity: 0.55 }} />
          </linearGradient>
        </defs>
        {ticks.map((t) => {
          const y = pad.top + plotH - t * plotH;
          return (
            <g key={t}>
              <line x1={pad.left} x2={pad.left + plotW} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.1" strokeDasharray={t === 0 ? undefined : "4 5"} className="text-muted-2" />
              <text x={pad.left - 8} y={y + 3.5} textAnchor="end" className="fill-current text-[10px] text-muted-2">{axisFormatter(max * t)}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const barH = Math.max(d.value > 0 ? 3 : 0, (d.value / max) * plotH);
          const x = pad.left + step * i + (step - barW) / 2;
          const y = pad.top + plotH - barH;
          const isActive = active === i;
          return (
            <g key={`${d.label}-${i}`}>
              <rect x={x} y={y} width={barW} height={barH} rx={Math.min(6, barW / 2)} fill={`url(#bar-${uid})`} opacity={active === null || isActive ? 1 : 0.45} className="transition-opacity duration-150" />
              {i % labelEvery === 0 ? (
                <text x={x + barW / 2} y={h - 8} textAnchor="middle" className="fill-current text-[10px] text-muted-2">{d.label}</text>
              ) : null}
            </g>
          );
        })}
      </svg>
      {active !== null && data[active] ? (
        <ChartTooltip x={pad.left + step * (active + 0.5)} y={pad.top + plotH - (data[active].value / max) * plotH} width={w}>
          <span className="font-medium">{data[active].label}:</span> {valueFormatter(data[active].value)}
        </ChartTooltip>
      ) : null}
      <ScreenReaderData items={data} format={valueFormatter} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Area / line chart                                                   */
/* ------------------------------------------------------------------ */

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const t = 0.17;
    const c1x = p1.x + (p2.x - p0.x) * t;
    const c1y = p1.y + (p2.y - p0.y) * t;
    const c2x = p2.x - (p3.x - p1.x) * t;
    const c2y = p2.y - (p3.y - p1.y) * t;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export function GlassAreaChart({
  data,
  height = 220,
  ariaLabel,
  valueFormatter = (v) => String(v),
  axisFormatter = compactNumber,
  emptyLabel = "No data available yet.",
}: {
  data: ChartDatum[];
  height?: number;
  ariaLabel: string;
  valueFormatter?: (v: number) => string;
  axisFormatter?: (v: number) => string;
  emptyLabel?: string;
}) {
  const { ref, width } = useContainerWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const w = width > 0 ? width : 360;
  const h = height;
  const pad = { top: 16, right: 14, bottom: 26, left: 46 };
  const plotW = Math.max(10, w - pad.left - pad.right);
  const plotH = h - pad.top - pad.bottom;
  const max = Math.max(1, ...data.map((d) => d.value));
  const points = data.map((d, i) => ({
    x: pad.left + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW),
    y: pad.top + plotH - (d.value / max) * plotH,
  }));
  const line = smoothPath(points);
  const area = points.length > 0 ? `${line} L ${points[points.length - 1].x} ${pad.top + plotH} L ${points[0].x} ${pad.top + plotH} Z` : "";
  const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor(plotW / 64))));
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  if (data.length === 0) return <EmptyChart label={emptyLabel} />;

  function handleMove(event: React.PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    let nearest = 0;
    for (let i = 1; i < points.length; i += 1) {
      if (Math.abs(points[i].x - x) < Math.abs(points[nearest].x - x)) nearest = i;
    }
    setActive(nearest);
  }

  return (
    <div ref={ref} className="relative w-full">
      <svg
        width="100%"
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={ariaLabel}
        onPointerMove={handleMove}
        onPointerLeave={() => setActive(null)}
      >
        <defs>
          <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--brand)", stopOpacity: 0.4 }} />
            <stop offset="55%" style={{ stopColor: "#8b5cf6", stopOpacity: 0.16 }} />
            <stop offset="100%" style={{ stopColor: "#8b5cf6", stopOpacity: 0 }} />
          </linearGradient>
          <linearGradient id={`line-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: "var(--brand)" }} />
            <stop offset="100%" style={{ stopColor: "#a855f7" }} />
          </linearGradient>
        </defs>
        {ticks.map((t) => {
          const y = pad.top + plotH - t * plotH;
          return (
            <g key={t}>
              <line x1={pad.left} x2={pad.left + plotW} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.1" strokeDasharray={t === 0 ? undefined : "4 5"} className="text-muted-2" />
              <text x={pad.left - 8} y={y + 3.5} textAnchor="end" className="fill-current text-[10px] text-muted-2">{axisFormatter(max * t)}</text>
            </g>
          );
        })}
        <path d={area} fill={`url(#area-${uid})`} />
        <path d={line} fill="none" stroke={`url(#line-${uid})`} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((d, i) => (i % labelEvery === 0 ? (
          <text key={`${d.label}-${i}`} x={points[i].x} y={h - 8} textAnchor="middle" className="fill-current text-[10px] text-muted-2">{d.label}</text>
        ) : null))}
        {active !== null && points[active] ? (
          <g>
            <line x1={points[active].x} x2={points[active].x} y1={pad.top} y2={pad.top + plotH} stroke="currentColor" strokeOpacity="0.3" strokeDasharray="3 4" className="text-muted-2" />
            <circle cx={points[active].x} cy={points[active].y} r="4.5" fill="var(--brand)" stroke="var(--surface)" strokeWidth="2" />
          </g>
        ) : null}
      </svg>
      {active !== null && data[active] ? (
        <ChartTooltip x={points[active].x} y={points[active].y} width={w}>
          <span className="font-medium">{data[active].label}:</span> {valueFormatter(data[active].value)}
        </ChartTooltip>
      ) : null}
      <ScreenReaderData items={data} format={valueFormatter} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Donut chart                                                         */
/* ------------------------------------------------------------------ */

export type DonutDatum = { label: string; value: number; color?: string };

const DONUT_PALETTE = ["#3b82f6", "#8b5cf6", "#a855f7", "#f59e0b", "#ef4444", "#64748b"];

export function GlassDonutChart({
  data,
  ariaLabel,
  centerLabel = "Total",
  emptyLabel = "No distribution data available yet.",
}: {
  data: DonutDatum[];
  ariaLabel: string;
  centerLabel?: string;
  emptyLabel?: string;
}) {
  const items = data.filter((d) => d.value > 0);
  const total = items.reduce((sum, d) => sum + d.value, 0);
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  if (total === 0) return <EmptyChart label={emptyLabel} />;

  const arcLengths = items.map((d) => (d.value / total) * circumference);
  const segments = items.map((d, i) => ({
    ...d,
    color: d.color ?? DONUT_PALETTE[i % DONUT_PALETTE.length],
    dash: Math.max(0, arcLengths[i] - 2),
    offset: arcLengths.slice(0, i).reduce((sum, x) => sum + x, 0),
  }));

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" role="img" aria-label={ariaLabel}>
          <circle cx="50" cy="50" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="13" />
          {segments.map((d) => (
            <circle
              key={d.label}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={d.color}
              strokeWidth="13"
              strokeLinecap="round"
              strokeDasharray={`${d.dash} ${circumference - d.dash}`}
              strokeDashoffset={-d.offset}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-semibold tabular-nums text-foreground">{total}</span>
          <span className="text-[11px] uppercase tracking-wide text-muted-2">{centerLabel}</span>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2">
        {segments.map((d) => (
          <li key={d.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
              <span className="truncate text-muted">{d.label}</span>
            </span>
            <span className="shrink-0 font-medium tabular-nums text-foreground">{d.value}</span>
          </li>
        ))}
      </ul>
      <ul className="sr-only">
        {items.map((d) => (
          <li key={d.label}>{`${d.label}: ${d.value}`}</li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Horizontal bars                                                     */
/* ------------------------------------------------------------------ */

export function GlassHorizontalBars({
  data,
  ariaLabel,
  emptyLabel = "No data available yet.",
}: {
  data: { label: string; value: number; meta?: string }[];
  ariaLabel: string;
  emptyLabel?: string;
}) {
  if (data.length === 0) return <EmptyChart label={emptyLabel} />;
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-3" role="img" aria-label={ariaLabel}>
      {data.map((d, i) => (
        <div key={`${d.label}-${i}`} className="space-y-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm">
            <span className="min-w-0 break-words text-foreground">{d.label}</span>
            {d.meta ? <span className="shrink-0 text-xs tabular-nums text-muted-2">{d.meta}</span> : null}
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
              style={{ width: `${Math.max(3, (d.value / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
