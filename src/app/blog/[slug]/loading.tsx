export default function BlogDetailLoading() {
  return (
    <div
      className="min-h-screen bg-white"
      aria-busy="true"
      aria-label="Memuat detail buletin"
    >
      {/* Sticky Navbar Skeleton */}
      <header className="sticky top-0 z-40 border-b border-[#D8D6CC] bg-white">
        <div className="mx-auto flex h-20 max-w-[1680px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 animate-pulse rounded-full bg-[#EBF0ED]" />
            <div className="h-6 w-28 animate-pulse rounded-md bg-[#EBF0ED]" />
          </div>
          <div className="hidden items-center gap-8 lg:flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-4 w-16 animate-pulse rounded bg-[#F2F6F4]"
              />
            ))}
          </div>
          <div className="hidden items-center gap-4 lg:flex">
            <div className="h-4 w-20 animate-pulse rounded bg-[#F2F6F4]" />
            <div className="h-11 w-28 animate-pulse rounded-full bg-[#EBF0ED]" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1680px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
        {/* Top Breadcrumb + Back Link Skeleton */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4DF] pb-5">
          <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[#F2F6F4]" />
          <div className="h-5 w-36 animate-pulse rounded bg-[#EBF0ED]" />
        </div>

        {/* 12-Column Editorial Detail Skeleton */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          <div className="space-y-6 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-4">
              <div className="h-4 w-36 animate-pulse rounded bg-[#EBF0ED]" />
              <div className="h-4 w-28 animate-pulse rounded bg-[#F2F6F4]" />
              <div className="h-5 w-32 animate-pulse rounded-full bg-[#F2F6F4]" />
            </div>

            <div className="space-y-3">
              <div className="h-10 w-full max-w-2xl animate-pulse rounded-lg bg-[#EBF0ED] sm:h-12" />
              <div className="h-10 w-3/4 max-w-xl animate-pulse rounded-lg bg-[#EBF0ED] sm:h-12" />
            </div>

            <div className="space-y-2">
              <div className="h-5 w-full max-w-2xl animate-pulse rounded bg-[#F2F6F4]" />
              <div className="h-5 w-4/5 max-w-xl animate-pulse rounded bg-[#F2F6F4]" />
            </div>

            <div className="squircle-lg aspect-[16/9] w-full animate-pulse bg-[#EBF0ED]" />

            <div className="max-w-[68ch] space-y-3 pt-2">
              <div className="h-4 w-full animate-pulse rounded bg-[#F2F6F4]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#F2F6F4]" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-[#F2F6F4]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#F2F6F4]" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-[#F2F6F4]" />
            </div>
          </div>

          {/* Sticky Sidebar Skeleton */}
          <aside className="space-y-8 lg:col-span-4">
            <div className="squircle-xl space-y-4 bg-[#0E261E] p-7">
              <div className="h-7 w-4/5 animate-pulse rounded-md bg-[#1C4336]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#17382D]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[#17382D]" />
              <div className="mt-4 h-12 w-full animate-pulse rounded-full bg-[#1B614B]/70" />
            </div>

            <div className="space-y-4">
              <div className="h-6 w-36 animate-pulse rounded bg-[#EBF0ED]" />
              <div className="divide-y divide-[#DCE4DF] border-t border-[#DCE4DF]">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="space-y-2 py-4">
                    <div className="h-3.5 w-28 animate-pulse rounded bg-[#EBF0ED]" />
                    <div className="h-5 w-full animate-pulse rounded bg-[#F2F6F4]" />
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
