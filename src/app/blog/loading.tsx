import { Skeleton } from "@/components/ui/skeleton";

export default function BlogLoading() {
  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Top Navbar Placeholder */}
      <div className="h-14 border-b border-zinc-200 bg-white" />

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
        {/* Header Skeleton */}
        <div className="space-y-2.5">
          <Skeleton className="h-5 w-44 rounded-full" />
          <Skeleton className="h-8 w-80 max-w-full" />
          <Skeleton className="h-4 w-[520px] max-w-full" />
        </div>

        {/* Filter Bar Skeleton */}
        <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-3 sm:flex-row sm:items-center">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-full sm:w-56" />
        </div>

        {/* 3-Column Blog Card Grid Skeleton */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-lg border border-zinc-200 bg-white"
            >
              <Skeleton className="aspect-[16/9] w-full rounded-none" />
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-5 w-28 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-12 w-full" />
                <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
