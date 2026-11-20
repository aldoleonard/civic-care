"use client";

import * as React from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { CategoryDomain } from "@prisma/client";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORY_DOMAIN_CONFIG } from "@/lib/status-meta";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface BlogFiltersProps {
  categories: Array<{ id: string; name: string; domain?: CategoryDomain }>;
  activeDomain: string;
  activeCategoryId: string;
  activeSearch: string;
}

const DOMAIN_PILLS: Array<{ key: "" | CategoryDomain; label: string }> = [
  { key: "", label: "Semua Domain" },
  {
    key: "INFRASTRUCTURE",
    label: CATEGORY_DOMAIN_CONFIG.INFRASTRUCTURE.filterLabel,
  },
  {
    key: "HEALTH_SANITATION",
    label: CATEGORY_DOMAIN_CONFIG.HEALTH_SANITATION.filterLabel,
  },
];

export function BlogFilters({
  categories,
  activeDomain,
  activeCategoryId,
  activeSearch,
}: BlogFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = React.useState(activeSearch);

  React.useEffect(() => {
    setQuery(activeSearch);
  }, [activeSearch]);

  const updateParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (!value) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, router, searchParams]
  );

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateParams({ q: query.trim() || null });
  };

  const visibleCategories = React.useMemo(() => {
    if (!activeDomain) return categories;
    return categories.filter((c) => !c.domain || c.domain === activeDomain);
  }, [categories, activeDomain]);

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari buletin peringatan penyakit, mitigasi infrastruktur, atau keamanan..."
            className="min-h-11 rounded-md border-zinc-200 bg-white pl-9 shadow-none focus-visible:ring-teal-700 sm:min-h-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="submit"
            variant="primary"
            className="min-h-11 flex-1 sm:min-h-10 sm:flex-none"
          >
            Cari Buletin
          </Button>
          {(activeSearch || activeDomain || activeCategoryId) && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setQuery("");
                router.push(pathname);
              }}
              className="min-h-11 sm:min-h-10"
            >
              <X className="h-4 w-4" />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </form>

      {/* Domain Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {DOMAIN_PILLS.map((pill) => {
          const isActive = activeDomain === pill.key;
          return (
            <button
              key={pill.key || "ALL"}
              type="button"
              onClick={() =>
                updateParams({ domain: pill.key || null, categoryId: null })
              }
              className={cn(
                "min-h-9 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700",
                isActive
                  ? "border-teal-700 bg-teal-700 text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
              )}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => updateParams({ categoryId: null })}
          className={cn(
            "min-h-9 shrink-0 rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700",
            !activeCategoryId
              ? "border-zinc-900 bg-zinc-900 text-white"
              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
          )}
        >
          Semua Topik
        </button>

        {visibleCategories.map((cat) => {
          const active = activeCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParams({ categoryId: cat.id })}
              className={cn(
                "min-h-9 shrink-0 rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700",
                active
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
              )}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
