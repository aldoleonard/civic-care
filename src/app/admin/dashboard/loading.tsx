import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboardLoading() {
  return (
    <div className="min-h-screen bg-zinc-50 p-6 lg:p-8">
      <div className="mx-auto max-w-[1440px] space-y-5">
        <div className="space-y-2">
          <Skeleton className="h-7 w-80" />
          <Skeleton className="h-4 w-[420px]" />
        </div>

        {/* Row 1: 4 KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg border border-zinc-200 bg-white p-4 space-y-2.5"
            >
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </div>

        {/* Row 2: 7/5 Surveillance Split */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 space-y-3 xl:col-span-7">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-[390px] w-full" />
          </div>
          <div className="rounded-lg border border-zinc-200 bg-white p-5 space-y-4 xl:col-span-5">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="mx-auto h-48 w-48 rounded-full" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-7 w-full" />
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: 6/6 Charts */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 space-y-3 lg:col-span-6">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-[280px] w-full" />
          </div>
          <div className="rounded-lg border border-zinc-200 bg-white p-5 space-y-3 lg:col-span-6">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-[280px] w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
