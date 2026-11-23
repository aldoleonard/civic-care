export default function BlogIndexLoading() {
  return (
    <div
      className="flex min-h-screen flex-col bg-white"
      aria-busy="true"
      aria-label="Memuat daftar buletin"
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

      <main className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
        {/* Split Header Skeleton */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4DF] pb-8 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="h-11 w-80 max-w-full animate-pulse rounded-lg bg-[#EBF0ED] sm:w-[420px]" />
            <div className="h-5 w-full max-w-xl animate-pulse rounded bg-[#F2F6F4]" />
          </div>
          <div className="h-5 w-28 animate-pulse rounded bg-[#F2F6F4]" />
        </div>

        {/* Single-Row Filter Toolbar Skeleton */}
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-2">
            <div className="h-11 w-36 animate-pulse rounded-full bg-[#EBF0ED]" />
            <div className="h-11 w-40 animate-pulse rounded-full bg-[#F2F6F4]" />
            <div className="h-11 w-40 animate-pulse rounded-full bg-[#F2F6F4]" />
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="squircle-md h-11 w-52 animate-pulse bg-[#F2F6F4]" />
            <div className="squircle-md h-11 w-36 animate-pulse bg-[#F2F6F4]" />
            <div className="squircle-md h-11 w-64 animate-pulse bg-[#F2F6F4]" />
          </div>
        </div>

        {/* Featured Lead Story Skeleton */}
        <div className="squircle-xl grid grid-cols-1 overflow-hidden border border-[#DCE4DF] bg-white lg:grid-cols-12">
          <div className="aspect-[16/10] w-full animate-pulse bg-[#EBF0ED] lg:col-span-7 lg:aspect-auto lg:min-h-[380px]" />
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="space-y-4 p-6 sm:p-8 lg:p-9">
              <div className="flex items-center justify-between">
                <div className="h-4 w-36 animate-pulse rounded bg-[#EBF0ED]" />
                <div className="h-4 w-24 animate-pulse rounded bg-[#F2F6F4]" />
              </div>
              <div className="h-8 w-full animate-pulse rounded-md bg-[#EBF0ED]" />
              <div className="h-8 w-4/5 animate-pulse rounded-md bg-[#EBF0ED]" />
              <div className="space-y-2 pt-2">
                <div className="h-4 w-full animate-pulse rounded bg-[#F2F6F4]" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-[#F2F6F4]" />
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-[#DCE4DF] px-6 py-5 sm:px-8 lg:px-9">
              <div className="h-5 w-32 animate-pulse rounded bg-[#F2F6F4]" />
              <div className="h-5 w-24 animate-pulse rounded bg-[#EBF0ED]" />
            </div>
          </div>
        </div>

        {/* 3-Column Card Grid Skeleton */}
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="squircle-lg flex flex-col overflow-hidden border border-[#DCE4DF] bg-white"
            >
              <div className="aspect-[16/10] w-full animate-pulse bg-[#EBF0ED]" />
              <div className="space-y-3.5 p-6">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-32 animate-pulse rounded bg-[#EBF0ED]" />
                  <div className="h-4 w-20 animate-pulse rounded bg-[#F2F6F4]" />
                </div>
                <div className="h-6 w-full animate-pulse rounded bg-[#EBF0ED]" />
                <div className="h-6 w-3/4 animate-pulse rounded bg-[#EBF0ED]" />
                <div className="space-y-2 pt-1">
                  <div className="h-4 w-full animate-pulse rounded bg-[#F2F6F4]" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-[#F2F6F4]" />
                </div>
                <div className="pt-2">
                  <div className="h-4 w-24 animate-pulse rounded bg-[#EBF0ED]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
