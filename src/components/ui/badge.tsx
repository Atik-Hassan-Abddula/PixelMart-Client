import type { HTMLAttributes } from "react";

type BadgeTone = "neutral" | "brand" | "success" | "warning" | "danger";

const toneStyles: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-muted border-border",
  brand: "bg-brand-soft text-brand-ink border-[#bfdbfe]",
  success: "bg-success-soft text-[#065f46] border-[#a7f3d0]",
  warning: "bg-warning-soft text-[#92400e] border-[#fde68a]",
  danger: "bg-danger-soft text-[#991b1b] border-[#fecaca]",
};

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
};

export function Badge({ tone = "neutral", className = "", ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-tone={tone}
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        toneStyles[tone],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
