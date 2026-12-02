"use client";

import * as React from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { CategoryDomain } from "@prisma/client";
import { Check, ChevronDown, RotateCcw, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORY_DOMAIN_CONFIG } from "@/lib/status-meta";

export interface BlogFiltersProps {
  categories: Array<{ id: string; name: string; domain?: CategoryDomain }>;
  activeDomain: string;
  activeCategoryId: string;
  activeSearch: string;
  activeSort: "newest" | "oldest";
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

const SORT_OPTIONS: Array<{ value: "newest" | "oldest"; label: string }> = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
];

interface BlogFilterDropdownProps {
  ariaLabel: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
  className?: string;
}

/**
 * Matches NonBlockingFilterSelect on the landing page map pixel-for-pixel:
 * min-h-11 py-2.5 trigger, max-h-64 menu, never locks body scroll, auto-closes on scroll.
 */
function BlogFilterDropdown({
  ariaLabel,
  value,
  options,
  onChange,
  className,
}: BlogFilterDropdownProps) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selectedLabel =
    options.find((opt) => opt.value === value)?.label ?? options[0]?.label ?? "";

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleScroll = (event: Event) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        containerRef.current.contains(event.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("scroll", handleScroll, {
      passive: true,
      capture: true,
    });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("scroll", handleScroll, true);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "squircle-md flex min-h-11 w-full items-center justify-between gap-2 whitespace-nowrap border bg-white px-4 py-2.5 text-sm font-medium text-[#18201D] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
          open
            ? "border-[#1B614B]"
            : "border-[#DCE4DF] hover:border-[#1B614B]"
        )}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 text-[#4A5550] transition-transform duration-200 ease-out",
            open && "rotate-180 text-[#1B614B]"
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="squircle-md absolute right-0 top-[calc(100%+6px)] z-30 max-h-64 w-max min-w-full max-w-[min(340px,calc(100vw-2rem))] overflow-y-auto overflow-x-hidden overscroll-contain border border-[#DCE4DF] bg-white p-1.5 shadow-[0_10px_28px_-4px_rgba(14,38,30,0.14)]"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value || "ALL"}
                role="option"
                aria-selected={isSelected}
                className="w-full max-w-none"
              >
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "squircle-sm flex w-full items-center justify-between gap-3 whitespace-nowrap px-3 py-2.5 text-left text-sm font-medium transition-colors",
                    isSelected
                      ? "bg-[#E7EFEA] font-semibold text-[#14362B]"
                      : "text-[#18201D] hover:bg-[#F4F7F5]"
                  )}
                >
                  <span>{opt.label}</span>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[#1B614B]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function BlogFilters({
  categories,
  activeDomain,
  activeCategoryId,
  activeSearch,
  activeSort,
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

  const topicOptions = React.useMemo(
    () => [
      { value: "", label: "Semua Topik" },
      ...visibleCategories.map((c) => ({ value: c.id, label: c.name })),
    ],
    [visibleCategories]
  );

  const hasFilter = Boolean(
    activeSearch || activeDomain || activeCategoryId || activeSort !== "newest"
  );

  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      {/* Left: Unified Domain Pills */}
      <div className="flex flex-wrap items-center gap-2">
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
                "inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
                isActive
                  ? "border-[#1B614B] bg-[#1B614B] text-white"
                  : "border-[#DCE4DF] bg-white text-[#4A5550] hover:border-[#1B614B] hover:text-[#14362B]"
              )}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Right: Topic Dropdown + Sort Dropdown + Inline Search + Reset Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <BlogFilterDropdown
          ariaLabel="Filter topik buletin"
          value={activeCategoryId}
          options={topicOptions}
          onChange={(val) => updateParams({ categoryId: val || null })}
          className="w-full sm:w-[210px]"
        />

        <BlogFilterDropdown
          ariaLabel="Urutkan waktu terbit"
          value={activeSort}
          options={SORT_OPTIONS}
          onChange={(val) =>
            updateParams({ sort: val === "oldest" ? "oldest" : null })
          }
          className="w-full sm:w-[150px]"
        />

        {/* Compact Inline Search Form */}
        <form
          onSubmit={handleSearch}
          className="relative flex w-full items-center sm:w-[250px] xl:w-[280px]"
        >
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#4A5550]"
            aria-hidden="true"
          />
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul atau topik..."
            className="squircle-md min-h-11 w-full border border-[#DCE4DF] bg-white py-2.5 pl-10 pr-10 text-base text-[#18201D] placeholder:text-[#4A5550]/80 transition-colors focus:border-[#1B614B] focus:outline-none sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                if (activeSearch) updateParams({ q: null });
              }}
              aria-label="Hapus pencarian"
              className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </form>

        {hasFilter && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              router.push(pathname);
            }}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#1B614B] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Filter</span>
          </button>
        )}
      </div>
    </div>
  );
}
