import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeletonShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat halaman dashboard"
      className="flex min-h-screen w-full bg-white text-[#18201D]"
    >
      {/* Desktop Sidebar Frame Skeleton (Matches AppSidebar 16rem Pure White Surface) */}
      <aside className="hidden w-[16rem] shrink-0 flex-col border-r border-[#DCE4DF] bg-white lg:flex">
        <div className="flex h-14 items-center gap-3 border-b border-[#DCE4DF] px-5">
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-24 rounded-full" />
            <Skeleton className="h-3 w-20 rounded-full bg-[#F4F7F5]" />
          </div>
        </div>

        <div className="flex-1 space-y-6 px-3.5 py-5">
          <div className="space-y-2">
            <Skeleton className="ml-3 h-3 w-16 rounded-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-md h-11 w-full bg-[#E7EFEA]/70" />
            <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
          </div>

          <div className="space-y-2 border-t border-[#E6ECE8] pt-5">
            <Skeleton className="ml-3 h-3 w-24 rounded-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
          </div>

          <div className="space-y-2 border-t border-[#E6ECE8] pt-5">
            <Skeleton className="ml-3 h-3 w-24 rounded-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
          </div>
        </div>

        <div className="border-t border-[#E6ECE8] p-3.5">
          <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
        </div>
      </aside>

      {/* Main Workspace Frame Skeleton (Matches DashboardShell Topbar + Padding) */}
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#DCE4DF] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center">
            <Skeleton className="-ml-1 h-8 w-8 rounded-full bg-[#F4F7F5]" />
            <div className="ml-2.5 mr-4 h-5 w-px bg-[#DCE4DF]" />
            <Skeleton className="h-4 w-36 rounded-full sm:w-48" />
          </div>

          <div className="flex items-center gap-2.5">
            <Skeleton className="h-9 w-9 rounded-full bg-[#F4F7F5]" />
            <div className="flex items-center gap-2 rounded-full border border-[#DCE4DF] bg-white p-1 pr-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="hidden h-3.5 w-20 rounded-full bg-[#F4F7F5] sm:block" />
            </div>
          </div>
        </header>

        <main className="w-full flex-1 px-4 pb-8 pt-5 sm:px-6 sm:py-6 lg:px-8 lg:py-6">
          <div className="mx-auto w-full max-w-[1360px] space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export function SurveillanceDashboardSkeleton() {
  return (
    <DashboardSkeletonShell>
      <div className="space-y-10">
        {/* Page Heading + Date Range + Pill CTA */}
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
          <div className="space-y-2.5">
            <Skeleton className="h-8 w-64 max-w-full rounded-lg sm:w-80" />
            <Skeleton className="h-4 w-64 max-w-full rounded-full bg-[#F4F7F5] sm:w-80" />
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Skeleton className="h-11 w-full rounded-full bg-[#F4F7F5] sm:w-72" />
            <Skeleton className="h-11 w-full rounded-full sm:w-44" />
          </div>
        </div>

        {/* 4-Column KPI Strip */}
        <div className="grid grid-cols-2 gap-x-5 gap-y-6 border-y border-[#DCE4DF] py-6 sm:gap-x-8 sm:gap-y-7 sm:py-7 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={`space-y-2.5 ${
                i > 0 ? "xl:border-l xl:border-[#DCE4DF] xl:pl-8" : ""
              }`}
            >
              <Skeleton className="h-3.5 w-24 rounded-full bg-[#F4F7F5] sm:w-28" />
              <Skeleton className="h-8 w-20 rounded-lg sm:h-10 sm:w-24" />
              <Skeleton className="h-3.5 w-28 rounded-full bg-[#F4F7F5] sm:w-36" />
            </div>
          ))}
        </div>

        {/* Map + Status Split */}
        <div className="grid grid-cols-1 gap-10 xl:grid-cols-12">
          <div className="space-y-4 xl:col-span-8">
            <div className="space-y-2">
              <Skeleton className="h-7 w-64 rounded-lg" />
              <Skeleton className="h-4 w-72 rounded-full bg-[#F4F7F5]" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-11 w-32 rounded-full" />
              <Skeleton className="h-11 w-36 rounded-full bg-[#F4F7F5]" />
              <Skeleton className="h-11 w-36 rounded-full bg-[#F4F7F5]" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="squircle-md h-11 w-full bg-[#F4F7F5]"
                />
              ))}
            </div>
            <Skeleton className="squircle-lg h-[380px] w-full bg-[#F4F7F5] sm:h-[460px]" />
          </div>

          <div className="space-y-6 xl:col-span-4 xl:border-l xl:border-[#DCE4DF] xl:pl-8">
            <div className="space-y-2">
              <Skeleton className="h-7 w-44 rounded-lg" />
              <Skeleton className="h-4 w-56 rounded-full bg-[#F4F7F5]" />
            </div>
            <Skeleton className="h-10 w-20 rounded-lg" />
            <Skeleton className="h-3.5 w-full rounded-full" />
            <div className="space-y-3 border-t border-[#EEF2EF] pt-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <Skeleton className="h-4 w-32 rounded-full bg-[#F4F7F5]" />
                  <Skeleton className="h-4 w-16 rounded-full bg-[#F4F7F5]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardSkeletonShell>
  );
}

export function QueueDashboardSkeleton() {
  return (
    <DashboardSkeletonShell>
      <div className="space-y-10">
        {/* Heading + Export & Verify CTAs */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2.5">
            <Skeleton className="h-8 w-64 max-w-full rounded-lg sm:w-80" />
            <Skeleton className="h-4 w-64 max-w-full rounded-full bg-[#F4F7F5] sm:w-80" />
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Skeleton className="h-11 w-full rounded-full bg-[#F4F7F5] sm:w-36" />
            <Skeleton className="h-11 w-full rounded-full sm:w-44" />
          </div>
        </div>

        {/* 4-Column KPI Strip */}
        <div className="grid grid-cols-2 gap-x-5 gap-y-6 border-y border-[#DCE4DF] py-6 sm:gap-x-8 sm:gap-y-7 sm:py-7 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={`space-y-2.5 ${
                i > 0 ? "xl:border-l xl:border-[#DCE4DF] xl:pl-8" : ""
              }`}
            >
              <Skeleton className="h-3.5 w-24 rounded-full bg-[#F4F7F5]" />
              <Skeleton className="h-8 w-16 rounded-lg sm:h-10" />
              <Skeleton className="h-3.5 w-28 rounded-full bg-[#F4F7F5]" />
            </div>
          ))}
        </div>

        {/* Filter Controls + Table Card */}
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-11 w-32 rounded-full" />
              <Skeleton className="h-11 w-36 rounded-full bg-[#F4F7F5]" />
              <Skeleton className="h-11 w-36 rounded-full bg-[#F4F7F5]" />
            </div>
            <Skeleton className="h-11 w-full rounded-full bg-[#F4F7F5] xl:w-[460px]" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
          </div>

          <TableCardSkeleton rows={7} />
        </div>
      </div>
    </DashboardSkeletonShell>
  );
}

export function ManagementTableSkeleton({
  showCta = true,
  filterStyle = "segmented",
  rows = 6,
}: {
  showCta?: boolean;
  filterStyle?: "segmented" | "pills" | "audit";
  rows?: number;
}) {
  return (
    <DashboardSkeletonShell>
      <div className="space-y-8">
        {/* Direct-to-Work Page Heading Band */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4DF] pb-6 sm:flex-row sm:items-end">
          <div className="space-y-2.5">
            <Skeleton className="h-9 w-64 max-w-full rounded-lg sm:w-80" />
            <Skeleton className="h-4 w-56 max-w-full rounded-full bg-[#F4F7F5] sm:w-72" />
          </div>
          {showCta ? (
            <Skeleton className="h-11 w-full rounded-full sm:w-44" />
          ) : (
            <Skeleton className="h-5 w-48 rounded-full bg-[#F4F7F5]" />
          )}
        </div>

        {/* Filter Toolbar */}
        <div className="space-y-6">
          {filterStyle === "audit" ? (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
                <Skeleton className="h-11 w-80 max-w-full rounded-full bg-[#F4F7F5]" />
                <div className="flex flex-wrap gap-2">
                  <Skeleton className="h-11 w-28 rounded-full" />
                  <Skeleton className="h-11 w-20 rounded-full bg-[#F4F7F5]" />
                  <Skeleton className="h-11 w-24 rounded-full bg-[#F4F7F5]" />
                  <Skeleton className="h-11 w-20 rounded-full bg-[#F4F7F5]" />
                </div>
              </div>
              <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5]" />
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              {filterStyle === "pills" ? (
                <div className="flex flex-wrap gap-2">
                  <Skeleton className="h-11 w-32 rounded-full" />
                  <Skeleton className="h-11 w-36 rounded-full bg-[#F4F7F5]" />
                  <Skeleton className="h-11 w-36 rounded-full bg-[#F4F7F5]" />
                </div>
              ) : (
                <Skeleton className="h-11 w-80 max-w-full rounded-full bg-[#F4F7F5]" />
              )}
              <Skeleton className="squircle-md h-11 w-full bg-[#F4F7F5] lg:w-[340px]" />
            </div>
          )}

          <TableCardSkeleton rows={rows} />
        </div>
      </div>
    </DashboardSkeletonShell>
  );
}

export function EditorFormSkeleton({
  showBackLink = true,
}: {
  showBackLink?: boolean;
}) {
  return (
    <DashboardSkeletonShell>
      <div className="space-y-8">
        <div className="space-y-3">
          {showBackLink && (
            <Skeleton className="h-5 w-48 rounded-full bg-[#F4F7F5]" />
          )}
          <div className="space-y-2.5">
            <Skeleton className="h-9 w-64 max-w-full rounded-lg sm:w-80" />
            <Skeleton className="h-4 w-72 max-w-full rounded-full bg-[#F4F7F5] sm:w-96" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="squircle-lg space-y-5 border border-[#DCE4DF] bg-white p-6">
              <div className="space-y-2">
                <Skeleton className="h-4 w-32 rounded-full bg-[#F4F7F5]" />
                <Skeleton className="squircle-md h-12 w-full bg-[#F4F7F5]" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-28 rounded-full bg-[#F4F7F5]" />
                <Skeleton className="squircle-md h-12 w-full bg-[#F4F7F5]" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-36 rounded-full bg-[#F4F7F5]" />
                <Skeleton className="squircle-md h-64 w-full bg-[#F4F7F5]" />
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <div className="squircle-lg space-y-4 border border-[#DCE4DF] bg-white p-6">
              <Skeleton className="h-5 w-36 rounded-full" />
              <Skeleton className="squircle-md h-40 w-full bg-[#F4F7F5]" />
              <Skeleton className="h-11 w-full rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </DashboardSkeletonShell>
  );
}

export function ReportDetailSkeleton() {
  return (
    <DashboardSkeletonShell>
      <div className="space-y-10">
        <div className="space-y-5">
          <Skeleton className="h-5 w-52 rounded-full bg-[#F4F7F5]" />
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-4 w-32 rounded-full" />
            <Skeleton className="h-4 w-28 rounded-full bg-[#F4F7F5]" />
            <Skeleton className="h-4 w-28 rounded-full bg-[#F4F7F5]" />
          </div>
          <Skeleton className="h-10 w-3/4 max-w-xl rounded-lg" />
          <Skeleton className="squircle-lg h-24 w-full bg-[#F4F7F5]" />
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Skeleton className="squircle-lg h-72 w-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-lg h-64 w-full bg-[#F4F7F5]" />
          </div>
          <div className="space-y-6 lg:col-span-4">
            <Skeleton className="squircle-lg h-56 w-full bg-[#F4F7F5]" />
            <Skeleton className="squircle-lg h-64 w-full bg-[#F4F7F5]" />
          </div>
        </div>
      </div>
    </DashboardSkeletonShell>
  );
}

export function CitizenDashboardSkeleton() {
  return (
    <DashboardSkeletonShell>
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2.5">
            <Skeleton className="h-9 w-64 max-w-full rounded-lg sm:w-80" />
            <Skeleton className="h-4 w-72 max-w-full rounded-full bg-[#F4F7F5]" />
          </div>
          <Skeleton className="h-11 w-full rounded-full sm:w-44" />
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-6 border-y border-[#DCE4DF] py-6 sm:gap-x-8 sm:gap-y-7 sm:py-7 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={`space-y-2.5 ${
                i > 0 ? "lg:border-l lg:border-[#DCE4DF] lg:pl-8" : ""
              }`}
            >
              <Skeleton className="h-3.5 w-24 rounded-full bg-[#F4F7F5]" />
              <Skeleton className="h-8 w-16 rounded-lg sm:h-10" />
              <Skeleton className="h-3.5 w-28 rounded-full bg-[#F4F7F5]" />
            </div>
          ))}
        </div>

        <TableCardSkeleton rows={5} />
      </div>
    </DashboardSkeletonShell>
  );
}

function TableCardSkeleton({ rows }: { rows: number }) {
  return (
    <div className="squircle-lg overflow-hidden border border-[#DCE4DF] bg-white">
      <div className="hidden border-b border-[#EEF2EF] bg-[#FAFBF9] px-6 py-3.5 md:flex md:items-center md:justify-between md:gap-4">
        <Skeleton className="h-3.5 w-32 rounded-full bg-[#E6ECE8]" />
        <Skeleton className="h-3.5 w-24 rounded-full bg-[#E6ECE8]" />
        <Skeleton className="h-3.5 w-28 rounded-full bg-[#E6ECE8]" />
        <Skeleton className="h-3.5 w-24 rounded-full bg-[#E6ECE8]" />
        <Skeleton className="h-3.5 w-16 rounded-full bg-[#E6ECE8]" />
      </div>

      <div className="divide-y divide-[#EEF2EF]">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 px-5 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-6"
          >
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-56 max-w-full rounded-full" />
              <Skeleton className="h-3.5 w-40 max-w-full rounded-full bg-[#F4F7F5]" />
            </div>
            <div className="flex flex-wrap items-center gap-4 md:shrink-0">
              <Skeleton className="h-4 w-24 rounded-full bg-[#F4F7F5]" />
              <Skeleton className="h-4 w-20 rounded-full bg-[#F4F7F5]" />
              <Skeleton className="h-8 w-16 rounded-full bg-[#EDF2EF]" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-[#EEF2EF] px-5 py-4 sm:flex-row sm:px-6">
        <Skeleton className="h-4 w-40 rounded-full bg-[#F4F7F5]" />
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-9 w-24 rounded-full bg-[#F4F7F5]" />
          <Skeleton className="h-9 w-9 rounded-full" />
          <Skeleton className="h-9 w-9 rounded-full bg-[#F4F7F5]" />
          <Skeleton className="h-9 w-24 rounded-full bg-[#F4F7F5]" />
        </div>
      </div>
    </div>
  );
}
