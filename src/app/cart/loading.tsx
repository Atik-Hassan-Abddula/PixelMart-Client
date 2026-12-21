import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingCart() {
  return (
    <div className="container-shell py-10 sm:py-14" aria-busy="true" aria-live="polite">
      <div className="max-w-3xl">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="mt-3 h-10 w-40" />
        <Skeleton className="mt-3 h-5 w-full max-w-xl" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <div className="flex gap-4">
                <Skeleton className="h-24 w-32 rounded-lg" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-border bg-surface p-6">
          <Skeleton className="h-6 w-32" />
          <div className="mt-5 space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
          <Skeleton className="mt-6 h-11 w-full" />
        </div>
      </div>
    </div>
  );
}
