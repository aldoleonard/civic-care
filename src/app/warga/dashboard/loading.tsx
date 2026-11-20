import { Skeleton } from "@/components/ui/skeleton";

export default function WargaDashboardLoading() {
  return (
    <div className="min-h-screen bg-[#F4F6F3] p-4 sm:p-6 lg:px-8 lg:py-6">
      <div className="w-full space-y-6">
        <div className="flex items-end justify-between">
          <div className="space-y-2">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-4 w-80" />
          </div>
          <Skeleton className="h-9 w-36" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg border border-zinc-200 bg-white p-4 space-y-2.5"
            >
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-7 w-16" />
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-5 space-y-3">
          <Skeleton className="h-5 w-44" />
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
