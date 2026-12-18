import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  actions?: ReactNode;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  actions,
}: SectionHeadingProps) {
  const center = align === "center";

  return (
    <div
      className={[
        "flex flex-col gap-5",
        center
          ? "items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between",
      ].join(" ")}
    >
      <div className={center ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow ? (
          <p className="mb-3 text-sm font-semibold tracking-wide text-brand uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-base leading-7 text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}
