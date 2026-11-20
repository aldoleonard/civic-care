import { Skeleton } from "@/components/ui/skeleton";

export default function PetugasQueueLoading() {
  return (
    <div className="min-h-screen bg-[#F4F6F3] p-4 sm:p-6 lg:px-8 lg:py-6">
      <div className="w-full space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-72" />
          <Skeleton className="h-4 w-96" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg border border-zinc-200 bg-white p-4 space-y-2"
            >
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-7 w-14" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-5 space-y-4">
          <div className="flex gap-2 border-b border-zinc-200 pb-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-28" />
            ))}
          </div>
          <Skeleton className="h-12 w-full" />
          <div className="space-y-2.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
