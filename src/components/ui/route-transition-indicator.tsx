"use client";

import { usePathname, useSearchParams } from "next/navigation";

export function RouteTransitionIndicator() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const key = `${pathname}?${searchParams?.toString() ?? ""}`;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-[2px] overflow-hidden">
      <div key={key} className="pm-route-progress h-full w-full bg-brand shadow-[0_0_10px_rgba(37,99,235,0.45)]" />
    </div>
  );
}
