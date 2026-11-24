"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { CategoryDomain } from "@prisma/client";
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Construction,
  Droplets,
  Lightbulb,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Tags,
  Trash2,
  Wind,
  X,
} from "lucide-react";
import {
  CURATED_CIVIC_ICONS,
  categorySchema,
  type CategoryFormInput,
  type CuratedCivicIcon,
} from "@/lib/validations/master-data";
import {
  createCategoryAction,
  updateCategoryAction,
  toggleCategoryStatusAction,
} from "@/actions/master-data-actions";
import { CATEGORY_DOMAIN_CONFIG } from "@/lib/status-meta";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface CategoryRecordItem {
  id: string;
  name: string;
  slug: string;
  domain: CategoryDomain;
  description: string | null;
  icon: string;
  isActive: boolean;
  reportCount: number;
}

const PAGE_SIZE = 10;

const ICON_MAP: Record<
  CuratedCivicIcon,
  { component: React.ComponentType<{ className?: string }>; label: string }
> = {
  Construction: { component: Construction, label: "Jalan" },
  Lightbulb: { component: Lightbulb, label: "Lampu" },
  CloudRain: { component: CloudRain, label: "Drainase" },
  Bug: { component: Bug, label: "Vektor" },
  Wind: { component: Wind, label: "Udara" },
  Droplets: { component: Droplets, label: "Air" },
  ShieldAlert: { component: ShieldAlert, label: "Siaga" },
  Trash2: { component: Trash2, label: "Sampah" },
};

const DOMAIN_DOT_COLORS: Record<CategoryDomain, string> = {
  INFRASTRUCTURE: "#C48329",
  HEALTH_SANITATION: "#1B614B",
};

function renderCivicIcon(iconName: string, className = "h-4 w-4") {
  const IconComp = ICON_MAP[iconName as CuratedCivicIcon]?.component ?? ShieldAlert;
  return <IconComp className={className} />;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const DOMAIN_FILTER_OPTIONS: Array<{
  key: "ALL" | CategoryDomain;
  label: string;
}> = [
  { key: "ALL", label: "Semua Domain" },
  {
    key: "INFRASTRUCTURE",
    label: CATEGORY_DOMAIN_CONFIG.INFRASTRUCTURE.filterLabel,
  },
  {
    key: "HEALTH_SANITATION",
    label: CATEGORY_DOMAIN_CONFIG.HEALTH_SANITATION.filterLabel,
  },
];

export function CategoryManager({
  categories,
}: {
  categories: CategoryRecordItem[];
}) {
  const router = useRouter();
  const [domainFilter, setDomainFilter] = React.useState<
    "ALL" | CategoryDomain
  >("ALL");
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingItem, setEditingItem] =
    React.useState<CategoryRecordItem | null>(null);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [dialogError, setDialogError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const stats = React.useMemo(() => {
    let active = 0;
    let infra = 0;
    let health = 0;
    let totalReports = 0;
    for (const c of categories) {
      if (c.isActive) active += 1;
      if (c.domain === "INFRASTRUCTURE") infra += 1;
      else health += 1;
      totalReports += c.reportCount;
    }
    return {
      total: categories.length,
      active,
      inactive: categories.length - active,
      infra,
      health,
      totalReports,
    };
  }, [categories]);

  const filteredCategories = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((c) => {
      if (domainFilter !== "ALL" && c.domain !== domainFilter) return false;
      if (q) {
        const hay = `${c.name} ${c.slug} ${c.description ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [categories, domainFilter, query]);

  React.useEffect(() => {
    setPage(1);
  }, [domainFilter, query]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleCategories = filteredCategories.slice(
    startIdx,
    startIdx + PAGE_SIZE
  );
  const rangeStart = filteredCategories.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(
    startIdx + visibleCategories.length,
    filteredCategories.length
  );

  const hasFilters = domainFilter !== "ALL" || Boolean(query.trim());

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CategoryFormInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      domain: "INFRASTRUCTURE",
      description: "",
      icon: "Construction",
      isActive: true,
    },
  });

  const selectedIcon = watch("icon");
  const selectedDomain = watch("domain");
  const nameValue = watch("name");

  React.useEffect(() => {
    if (!editingItem && dialogOpen) {
      setValue("slug", slugify(nameValue ?? ""), { shouldValidate: false });
    }
  }, [nameValue, editingItem, dialogOpen, setValue]);

  const openCreateDialog = () => {
    setEditingItem(null);
    setDialogError(null);
    reset({
      name: "",
      slug: "",
      domain:
        domainFilter === "HEALTH_SANITATION"
          ? "HEALTH_SANITATION"
          : "INFRASTRUCTURE",
      description: "",
      icon: domainFilter === "HEALTH_SANITATION" ? "Bug" : "Construction",
      isActive: true,
    });
    setDialogOpen(true);
  };

  const openEditDialog = (item: CategoryRecordItem) => {
    setEditingItem(item);
    setDialogError(null);
    const validIcon = (CURATED_CIVIC_ICONS as readonly string[]).includes(
      item.icon
    )
      ? (item.icon as CuratedCivicIcon)
      : "ShieldAlert";

    reset({
      name: item.name,
      slug: item.slug,
      domain: item.domain,
      description: item.description ?? "",
      icon: validIcon,
      isActive: item.isActive,
    });
    setDialogOpen(true);
  };

  const onSubmit = (values: CategoryFormInput) => {
    setDialogError(null);
    setFeedback(null);

    startTransition(async () => {
      const result = editingItem
        ? await updateCategoryAction(editingItem.id, values)
        : await createCategoryAction(values);

      if (!result.success) {
        setDialogError(result.error ?? "Gagal menyimpan kategori.");
        return;
      }

      setDialogOpen(false);
      setFeedback({
        type: "success",
        text: result.message ?? "Kategori berhasil disimpan.",
      });
      router.refresh();
    });
  };

  const handleToggle = async (item: CategoryRecordItem, nextActive: boolean) => {
    setFeedback(null);
    setTogglingId(item.id);
    const result = await toggleCategoryStatusAction(item.id, nextActive);
    setTogglingId(null);

    if (!result.success) {
      setFeedback({
        type: "error",
        text: result.error ?? "Gagal mengubah status kategori.",
      });
      return;
    }

    setFeedback({
      type: "success",
      text: result.message ?? "Status kategori diperbarui.",
    });
    router.refresh();
  };

  const paginationBar = (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-[#EEF2EF] bg-white px-5 py-4 sm:flex-row sm:px-6">
      <p className="text-sm tabular-nums text-[#4A5550]">
        Menampilkan{" "}
        <strong className="font-semibold text-[#18201D]">
          {rangeStart}-{rangeEnd}
        </strong>{" "}
        dari{" "}
        <strong className="font-semibold text-[#18201D]">
          {filteredCategories.length}
        </strong>{" "}
        kategori
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman kategori"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#DCE4DF] bg-white px-3.5 text-sm font-semibold text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B] disabled:cursor-not-allowed disabled:border-[#EEF2EF] disabled:bg-[#FAFBF9] disabled:text-[#9AA8A1]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              aria-current={p === safePage ? "page" : undefined}
              className={cn(
                "inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold tabular-nums transition-colors",
                p === safePage
                  ? "bg-[#1B614B] text-white"
                  : "text-[#4A5550] hover:bg-[#F4F7F5] hover:text-[#18201D]"
              )}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#DCE4DF] bg-white px-3.5 text-sm font-semibold text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B] disabled:cursor-not-allowed disabled:border-[#EEF2EF] disabled:bg-[#FAFBF9] disabled:text-[#9AA8A1]"
          >
            <span className="hidden sm:inline">Berikutnya</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Direct-to-Work Page Heading (No Repetitive 4-Column Stat Strip) */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4DF] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-4xl">
            Master Kategori Layanan
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-[1.6] text-[#4A5550] sm:gap-x-2 sm:text-base sm:leading-[1.6]">
            <span className="tabular-nums">{stats.active} kategori aktif</span>
            <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
              ·
            </span>
            <span className="tabular-nums">{stats.infra} infrastruktur</span>
            <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
              ·
            </span>
            <span className="tabular-nums">{stats.health} kesehatan</span>
            <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
              ·
            </span>
            <span className="tabular-nums">{stats.totalReports} laporan</span>
          </p>
        </div>

        <Button
          type="button"
          variant="default"
          onClick={openCreateDialog}
          className="h-11 w-full shrink-0 px-5 text-sm sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Kategori</span>
        </Button>
      </div>

      {/* Filter Bar + iOS Squircle Table Card */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Filter Domain Kategori"
            className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center"
          >
            {DOMAIN_FILTER_OPTIONS.map((opt, idx) => {
              const isActive = domainFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setDomainFilter(opt.key)}
                  className={cn(
                    "inline-flex min-h-11 items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
                    idx === 0 && "col-span-2 sm:col-span-1",
                    isActive
                      ? "border-[#1B614B] bg-[#1B614B] text-white"
                      : "border-[#DCE4DF] bg-white text-[#4A5550] hover:border-[#1B614B] hover:text-[#14362B]"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:min-w-[340px]">
            <div className="relative flex flex-1 items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#4A5550]"
                aria-hidden="true"
              />
              <input
                type="text"
                inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kategori atau slug..."
                className="squircle-md min-h-11 w-full border border-[#DCE4DF] bg-white py-2.5 pl-10 pr-10 text-base text-[#18201D] placeholder:text-[#4A5550]/75 transition-colors focus:border-[#1B614B] focus:outline-none focus:ring-1 focus:ring-[#1B614B] sm:text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setDomainFilter("ALL");
                  setQuery("");
                }}
                className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#1B614B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#144B3A] sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <Alert
            variant={feedback.type === "success" ? "success" : "destructive"}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            )}
            <AlertDescription>{feedback.text}</AlertDescription>
          </Alert>
        )}

        {visibleCategories.length === 0 ? (
          <div className="squircle-lg flex flex-col items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] px-6 py-16 text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#4A5550] ring-1 ring-[#DCE4DF]">
              <Tags className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-xl font-bold text-[#18201D]">
              Tidak Ada Kategori yang Cocok
            </h2>
            <p className="mt-1.5 max-w-[44ch] text-sm leading-[1.6] text-[#4A5550]">
              Ubah filter domain atau kata kunci pencarian, atau tambahkan
              kategori layanan baru.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Smooth iOS Squircle Table */}
            <div className="squircle-lg hidden overflow-hidden border border-[#DCE4DF] bg-white md:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Kategori Layanan</TableHead>
                    <TableHead>Domain</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Volume</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleCategories.map((cat) => {
                    const isInfra = cat.domain === "INFRASTRUCTURE";
                    const domainCfg = CATEGORY_DOMAIN_CONFIG[cat.domain];
                    const domainDot = DOMAIN_DOT_COLORS[cat.domain];

                    return (
                      <TableRow key={cat.id}>
                        <TableCell className="max-w-md">
                          <div className="flex items-start gap-3.5">
                            <span
                              className={cn(
                                "squircle-sm mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center",
                                isInfra
                                  ? "bg-[#FDF5E7] text-[#9A6316]"
                                  : "bg-[#E7EFEA] text-[#14362B]"
                              )}
                            >
                              {renderCivicIcon(cat.icon, "h-[18px] w-[18px]")}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#18201D]">
                                {cat.name}
                              </p>
                              {cat.description && (
                                <p className="mt-0.5 line-clamp-1 text-sm text-[#4A5550]">
                                  {cat.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <span className="inline-flex items-center gap-2 text-sm font-medium text-[#18201D]">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                              style={{ backgroundColor: domainDot }}
                            />
                            <span>{domainCfg.label}</span>
                          </span>
                        </TableCell>

                        <TableCell className="whitespace-nowrap font-mono text-[13px] text-[#4A5550]">
                          {cat.slug}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-sm font-semibold tabular-nums text-[#18201D]">
                          {cat.reportCount}{" "}
                          <span className="font-normal text-[#4A5550]">
                            laporan
                          </span>
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <Switch
                              checked={cat.isActive}
                              disabled={togglingId === cat.id}
                              label={`Ubah status ${cat.name}`}
                              onCheckedChange={(checked) =>
                                handleToggle(cat, checked)
                              }
                            />
                            <span
                              className={cn(
                                "text-sm font-semibold",
                                cat.isActive
                                  ? "text-[#14362B]"
                                  : "text-[#6B7671]"
                              )}
                            >
                              {cat.isActive ? "Aktif" : "Nonaktif"}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() => openEditDialog(cat)}
                            className="civic-link-underline-tight inline-flex items-center text-sm font-semibold text-[#1B614B] hover:text-[#144B3A]"
                          >
                            Edit
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {paginationBar}
            </div>

            {/* Mobile Smooth iOS Squircle List */}
            <div className="squircle-lg overflow-hidden border border-[#DCE4DF] bg-white md:hidden">
              <div className="divide-y divide-[#EEF2EF] px-5">
                {visibleCategories.map((cat) => {
                  const isInfra = cat.domain === "INFRASTRUCTURE";
                  const domainCfg = CATEGORY_DOMAIN_CONFIG[cat.domain];
                  const domainDot = DOMAIN_DOT_COLORS[cat.domain];

                  return (
                    <div key={cat.id} className="space-y-3 py-5 text-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span
                            className={cn(
                              "squircle-sm flex h-10 w-10 shrink-0 items-center justify-center",
                              isInfra
                                ? "bg-[#FDF5E7] text-[#9A6316]"
                                : "bg-[#E7EFEA] text-[#14362B]"
                            )}
                          >
                            {renderCivicIcon(cat.icon, "h-[18px] w-[18px]")}
                          </span>
                          <div>
                            <p className="text-base font-bold text-[#18201D]">
                              {cat.name}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#4A5550]">
                              <span className="inline-flex items-center gap-1.5 font-medium text-[#18201D]">
                                <span
                                  aria-hidden="true"
                                  className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                                  style={{ backgroundColor: domainDot }}
                                />
                                <span>{domainCfg.label}</span>
                              </span>
                              <span aria-hidden="true" className="text-[#9AA8A1]">
                                ·
                              </span>
                              <span className="tabular-nums">
                                {cat.reportCount} laporan
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {cat.description && (
                        <p className="text-sm leading-[1.55] text-[#4A5550]">
                          {cat.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-3 pt-1">
                        <div className="inline-flex items-center gap-2.5">
                          <Switch
                            checked={cat.isActive}
                            disabled={togglingId === cat.id}
                            label={`Ubah status ${cat.name}`}
                            onCheckedChange={(checked) =>
                              handleToggle(cat, checked)
                            }
                          />
                          <span
                            className={cn(
                              "text-sm font-semibold",
                              cat.isActive ? "text-[#14362B]" : "text-[#6B7671]"
                            )}
                          >
                            {cat.isActive ? "Aktif" : "Nonaktif"}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openEditDialog(cat)}
                          className="civic-link-underline-tight text-sm font-semibold text-[#1B614B] hover:text-[#144B3A]"
                        >
                          Edit Kategori
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {paginationBar}
            </div>
          </>
        )}
      </section>

      {/* Create / Edit Category Dialog (Consistent Inset Header + Symmetrical Footer) */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => !isPending && setDialogOpen(open)}
        maxWidthClass="max-w-2xl"
        mobileFullscreen
      >
        <DialogContent
          onClose={() => !isPending && setDialogOpen(false)}
          mobileFullscreen
          className="flex flex-col p-0 sm:block sm:p-0"
        >
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex min-h-full flex-col justify-between"
            noValidate
          >
            <div className="space-y-5 px-6 py-6 sm:px-7">
              <DialogHeader className="border-b border-[#DCE4DF] pb-4">
                <DialogTitle className="text-2xl text-[#18201D]">
                  {editingItem
                    ? "Edit Kategori Layanan"
                    : "Tambah Kategori Layanan"}
                </DialogTitle>
                <DialogDescription className="text-[15px] leading-[1.6] text-[#4A5550]">
                  Kategori aktif langsung tampil pada formulir pelaporan warga,
                  filter peta, dan pengelompokan buletin.
                </DialogDescription>
              </DialogHeader>

              {dialogError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{dialogError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-5">
                {/* Domain Card Selector */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-[#18201D]">
                    Domain Layanan <span className="text-[#DC2626]">*</span>
                  </Label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(
                      [
                        {
                          value: "INFRASTRUCTURE" as const,
                          label: "Infrastruktur Publik",
                          hint: "Jalan, jembatan, PJU, dan drainase",
                          dotColor: "#C48329",
                        },
                        {
                          value: "HEALTH_SANITATION" as const,
                          label: "Kesehatan & Sanitasi",
                          hint: "DBD, kualitas udara, air, dan limbah",
                          dotColor: "#1B614B",
                        },
                      ] as const
                    ).map((opt) => {
                      const active = selectedDomain === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            setValue("domain", opt.value, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            "squircle-md flex min-h-[68px] flex-col items-start justify-center border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1B614B]",
                            active
                              ? "border-[#1B614B] bg-[#E7EFEA]/55"
                              : "border-[#DCE4DF] bg-white hover:border-[#C5D6CC] hover:bg-[#FAFBF9]"
                          )}
                        >
                          <span className="inline-flex items-center gap-2 text-sm font-bold text-[#18201D]">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
                              style={{ backgroundColor: opt.dotColor }}
                            />
                            <span>{opt.label}</span>
                          </span>
                          <span className="mt-1 text-[13px] text-[#4A5550]">
                            {opt.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.domain && (
                    <p className="text-sm font-medium text-[#B91C1C]">
                      {errors.domain.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label
                      htmlFor="catName"
                      className="text-sm font-semibold text-[#18201D]"
                    >
                      Nama Kategori <span className="text-[#DC2626]">*</span>
                    </Label>
                    <Input
                      id="catName"
                      disabled={isPending}
                      placeholder="Contoh: Drainase & Mitigasi Banjir"
                      {...register("name")}
                    />
                    {errors.name && (
                      <p className="text-sm font-medium text-[#B91C1C]">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="catSlug"
                      className="text-sm font-semibold text-[#18201D]"
                    >
                      Slug URL <span className="text-[#DC2626]">*</span>
                    </Label>
                    <Input
                      id="catSlug"
                      disabled={isPending}
                      className="font-mono text-sm"
                      placeholder="drainase-mitigasi-banjir"
                      {...register("slug")}
                    />
                    {errors.slug && (
                      <p className="text-sm font-medium text-[#B91C1C]">
                        {errors.slug.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Curated Civic Icon Picker */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-[#18201D]">
                    Ikon Kategori <span className="text-[#DC2626]">*</span>
                  </Label>
                  <div className="grid grid-cols-4 gap-2.5">
                    {CURATED_CIVIC_ICONS.map((iconName) => {
                      const active = selectedIcon === iconName;
                      const label = ICON_MAP[iconName]?.label ?? iconName;
                      return (
                        <button
                          key={iconName}
                          type="button"
                          disabled={isPending}
                          onClick={() => setValue("icon", iconName)}
                          className={cn(
                            "squircle-md flex min-h-14 flex-col items-center justify-center gap-1 border px-2 py-2.5 text-xs font-semibold transition-colors",
                            active
                              ? "border-[#1B614B] bg-[#E7EFEA]/65 text-[#14362B]"
                              : "border-[#DCE4DF] bg-white text-[#4A5550] hover:border-[#C5D6CC] hover:text-[#18201D]"
                          )}
                        >
                          {renderCivicIcon(iconName, "h-4 w-4")}
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.icon && (
                    <p className="text-sm font-medium text-[#B91C1C]">
                      {errors.icon.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="catDescription"
                    className="text-sm font-semibold text-[#18201D]"
                  >
                    Deskripsi Singkat{" "}
                    <span className="font-normal text-[#6B7671]">
                      (Opsional)
                    </span>
                  </Label>
                  <Textarea
                    id="catDescription"
                    rows={3}
                    disabled={isPending}
                    className="min-h-[96px]"
                    placeholder="Penjelasan singkat cakupan laporan untuk kategori ini..."
                    {...register("description")}
                  />
                  {errors.description && (
                    <p className="text-sm font-medium text-[#B91C1C]">
                      {errors.description.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <DialogFooter className="pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:py-4">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setDialogOpen(false)}
                className="min-h-11 border-[#DCE4DF] bg-white px-6 text-sm text-[#18201D] hover:border-[#C5D6CC] hover:bg-[#F4F7F5]"
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="default"
                disabled={isPending}
                className="min-h-11 px-6 text-sm"
              >
                {isPending ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>
                    {editingItem ? "Simpan Perubahan" : "Simpan Kategori"}
                  </span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
