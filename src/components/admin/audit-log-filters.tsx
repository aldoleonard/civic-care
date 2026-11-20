"use client";

import * as React from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { AuditEntityType, Role } from "@prisma/client";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AUDIT_ENTITY_CONFIG, ROLE_BADGE_CONFIG } from "@/lib/status-meta";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface AuditLogFiltersProps {
  activeSearch: string;
  activeEntityType: string;
  activeRole: string;
}

const ENTITY_TYPES: AuditEntityType[] = ["REPORT", "BLOG_POST", "MASTER_DATA"];
const ROLES: Role[] = ["WARGA", "PETUGAS", "ADMIN"];

export function AuditLogFilters({
  activeSearch,
  activeEntityType,
  activeRole,
}: AuditLogFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = React.useState(activeSearch);

  React.useEffect(() => {
    setSearchValue(activeSearch);
  }, [activeSearch]);

  const updateParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("page");
      Object.entries(updates).forEach(([key, value]) => {
        if (!value || value === "ALL") {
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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateParams({ q: searchValue.trim() || null });
  };

  const hasFilters =
    Boolean(activeSearch) || Boolean(activeEntityType) || Boolean(activeRole);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-[#F4F6F3] p-3.5 lg:flex-row lg:items-center lg:justify-between">
      <form onSubmit={handleSubmit} className="flex flex-1 items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
          <Input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Cari nomor tiket (CC-...), slug buletin, atau catatan audit..."
            className="pl-10"
          />
        </div>
        <Button type="submit" variant="primary" size="default">
          Cari
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
        <div className="hidden items-center gap-1.5 text-xs font-semibold text-zinc-600 lg:flex">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#0D6E5E]" />
          <span>Filter:</span>
        </div>

        <Select
          value={activeEntityType || "ALL"}
          onValueChange={(val) =>
            updateParams({ entityType: val === "ALL" ? null : val })
          }
        >
          <SelectTrigger className="w-full lg:w-[210px]">
            <SelectValue placeholder="Semua Entitas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Entitas</SelectItem>
            {ENTITY_TYPES.map((et) => (
              <SelectItem key={et} value={et}>
                {AUDIT_ENTITY_CONFIG[et].label} ({et})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={activeRole || "ALL"}
          onValueChange={(val) =>
            updateParams({ role: val === "ALL" ? null : val })
          }
        >
          <SelectTrigger className="w-full lg:w-[195px]">
            <SelectValue placeholder="Semua Peran Aktor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Peran Aktor</SelectItem>
            {ROLES.map((role) => (
              <SelectItem key={role} value={role}>
                {ROLE_BADGE_CONFIG[role].label} ({role})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={() => {
              setSearchValue("");
              router.push(pathname);
            }}
          >
            <X className="h-4 w-4" />
            <span>Reset</span>
          </Button>
        )}
      </div>
    </div>
  );
}
