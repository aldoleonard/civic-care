"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Loader2,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  districtSchema,
  type DistrictFormInput,
} from "@/lib/validations/master-data";
import {
  createDistrictAction,
  updateDistrictAction,
  toggleDistrictStatusAction,
} from "@/actions/master-data-actions";
import { formatCoordinates } from "@/lib/status-meta";
import { cn } from "@/lib/utils";
import { LocationPickerWrapper } from "@/components/maps/location-picker-wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

export interface DistrictRecordItem {
  id: string;
  name: string;
  code: string;
  centerLat: number;
  centerLng: number;
  isActive: boolean;
  reportCount: number;
}

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

const PAGE_SIZE = 10;

function computeNextDistrictCode(districts: DistrictRecordItem[]): string {
  let maxNum = 0;
  for (const d of districts) {
    const match = /(\d+)$/.exec(d.code.trim());
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  const next = maxNum + 1;
  return `KEC-${String(next).padStart(2, "0")}`;
}

export function DistrictManager({
  districts,
}: {
  districts: DistrictRecordItem[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("ALL");
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [showManualCoords, setShowManualCoords] = React.useState(false);
  const [mapFlyTrigger, setMapFlyTrigger] = React.useState(0);
  const [editingItem, setEditingItem] =
    React.useState<DistrictRecordItem | null>(null);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [dialogError, setDialogError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const stats = React.useMemo(() => {
    let active = 0;
    let totalReports = 0;
    for (const d of districts) {
      if (d.isActive) active += 1;
      totalReports += d.reportCount;
    }
    return {
      total: districts.length,
      active,
      inactive: districts.length - active,
      totalReports,
    };
  }, [districts]);

  const filteredDistricts = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return districts.filter((d) => {
      if (statusFilter === "ACTIVE" && !d.isActive) return false;
      if (statusFilter === "INACTIVE" && d.isActive) return false;
      if (q) {
        const hay = `${d.name} ${d.code}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [districts, statusFilter, query]);

  React.useEffect(() => {
    setPage(1);
  }, [statusFilter, query]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDistricts.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleDistricts = filteredDistricts.slice(
    startIdx,
    startIdx + PAGE_SIZE
  );
  const rangeStart = filteredDistricts.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(
    startIdx + visibleDistricts.length,
    filteredDistricts.length
  );

  const hasFilters = statusFilter !== "ALL" || Boolean(query.trim());

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<DistrictFormInput>({
    resolver: zodResolver(districtSchema),
    defaultValues: {
      name: "",
      code: "",
      centerLat: -6.74,
      centerLng: 108.51,
      isActive: true,
    },
  });

  const watchedLat = Number(watch("centerLat"));
  const watchedLng = Number(watch("centerLng"));
  const safeLat = Number.isFinite(watchedLat) ? watchedLat : -6.74;
  const safeLng = Number.isFinite(watchedLng) ? watchedLng : 108.51;

  const openCreateDialog = () => {
    setEditingItem(null);
    setDialogError(null);
    setShowManualCoords(false);
    reset({
      name: "",
      code: computeNextDistrictCode(districts),
      centerLat: -6.74,
      centerLng: 108.51,
      isActive: true,
    });
    setMapFlyTrigger((n) => n + 1);
    setDialogOpen(true);
  };

  const openEditDialog = (item: DistrictRecordItem) => {
    setEditingItem(item);
    setDialogError(null);
    setShowManualCoords(false);
    reset({
      name: item.name,
      code: item.code,
      centerLat: item.centerLat,
      centerLng: item.centerLng,
      isActive: item.isActive,
    });
    setMapFlyTrigger((n) => n + 1);
    setDialogOpen(true);
  };

  const handleCopyCoords = async (dist: DistrictRecordItem) => {
    try {
      await navigator.clipboard.writeText(
        formatCoordinates(dist.centerLat, dist.centerLng)
      );
      setCopiedId(dist.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const onSubmit = (values: DistrictFormInput) => {
    setDialogError(null);
    setFeedback(null);

    startTransition(async () => {
      const result = editingItem
        ? await updateDistrictAction(editingItem.id, values)
        : await createDistrictAction(values);

      if (!result.success) {
        setDialogError(result.error ?? "Gagal menyimpan wilayah.");
        return;
      }

      setDialogOpen(false);
      setFeedback({
        type: "success",
        text: result.message ?? "Wilayah kecamatan berhasil disimpan.",
      });
      router.refresh();
    });
  };

  const handleToggle = async (
    item: DistrictRecordItem,
    nextActive: boolean
  ) => {
    setFeedback(null);
    setTogglingId(item.id);
    const result = await toggleDistrictStatusAction(item.id, nextActive);
    setTogglingId(null);

    if (!result.success) {
      setFeedback({
        type: "error",
        text: result.error ?? "Gagal mengubah status wilayah.",
      });
      return;
    }

    setFeedback({
      type: "success",
      text: result.message ?? "Status wilayah diperbarui.",
    });
    router.refresh();
  };

  const statusTabs: Array<{
    key: StatusFilter;
    label: string;
    count: number;
  }> = [
    { key: "ALL", label: "Semua", count: stats.total },
    { key: "ACTIVE", label: "Aktif", count: stats.active },
    { key: "INACTIVE", label: "Nonaktif", count: stats.inactive },
  ];

  const paginationBar = (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-[#EEF2EF] bg-white px-5 py-4 sm:flex-row sm:px-6">
      <p className="text-sm tabular-nums text-[#4A5550]">
        Menampilkan{" "}
        <strong className="font-semibold text-[#18201D]">
          {rangeStart}-{rangeEnd}
        </strong>{" "}
        dari{" "}
        <strong className="font-semibold text-[#18201D]">
          {filteredDistricts.length}
        </strong>{" "}
        wilayah
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman wilayah"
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
            Master Wilayah Kecamatan
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-[1.6] text-[#4A5550] sm:gap-x-2 sm:text-base sm:leading-[1.6]">
            <span className="tabular-nums">{stats.active} kecamatan aktif</span>
            <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
              ·
            </span>
            <span className="tabular-nums">{stats.inactive} nonaktif</span>
            <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
              ·
            </span>
            <span className="tabular-nums">
              {stats.totalReports} laporan tercatat
            </span>
          </p>
        </div>

        <Button
          type="button"
          variant="default"
          onClick={openCreateDialog}
          className="h-11 w-full shrink-0 px-5 text-sm sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Kecamatan</span>
        </Button>
      </div>

      {/* Clean Segmented Status Control + Search + iOS Squircle Table */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Filter Status Wilayah"
            className="civic-scrollbar-none flex w-full items-center gap-1 overflow-x-auto rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1 sm:w-fit sm:max-w-full"
          >
            {statusTabs.map((tab) => {
              const isSelected = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setStatusFilter(tab.key)}
                  className={cn(
                    "inline-flex h-9 flex-1 shrink-0 items-center justify-center gap-2 rounded-full px-3 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:flex-none sm:px-4",
                    isSelected
                      ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                      : "font-medium text-[#4A5550] hover:text-[#18201D]"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "text-xs font-semibold leading-none tabular-nums",
                      isSelected ? "text-[#1B614B]" : "text-[#6B7671]"
                    )}
                  >
                    {tab.count}
                  </span>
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
                placeholder="Cari nama atau kode kecamatan..."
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
                  setStatusFilter("ALL");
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

        {visibleDistricts.length === 0 ? (
          <div className="squircle-lg flex flex-col items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] px-6 py-16 text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#4A5550] ring-1 ring-[#DCE4DF]">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-xl font-bold text-[#18201D]">
              Tidak Ada Wilayah yang Cocok
            </h2>
            <p className="mt-1.5 max-w-[44ch] text-sm leading-[1.6] text-[#4A5550]">
              Ubah filter status atau kata kunci pencarian, atau tambahkan data
              kecamatan baru.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Smooth iOS Squircle Table */}
            <div className="squircle-lg hidden overflow-hidden border border-[#DCE4DF] bg-white md:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Kode</TableHead>
                    <TableHead>Nama Kecamatan</TableHead>
                    <TableHead>Titik Pusat Peta</TableHead>
                    <TableHead>Volume</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleDistricts.map((dist) => {
                    const isCopied = copiedId === dist.id;
                    return (
                      <TableRow key={dist.id}>
                        <TableCell className="whitespace-nowrap font-mono text-[13px] font-bold text-[#14362B]">
                          {dist.code}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-sm font-semibold text-[#18201D]">
                          {dist.name}
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <MapPin
                              className="h-4 w-4 shrink-0 text-[#1B614B]"
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[13px] tabular-nums text-[#4A5550]">
                              {formatCoordinates(dist.centerLat, dist.centerLng)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyCoords(dist)}
                              title="Salin koordinat"
                              aria-label={`Salin koordinat ${dist.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#6B7671] transition-colors hover:bg-[#F4F7F5] hover:text-[#1B614B]"
                            >
                              {isCopied ? (
                                <Check
                                  className="h-3.5 w-3.5 text-[#1B614B]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Copy
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          </div>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-sm font-semibold tabular-nums text-[#18201D]">
                          {dist.reportCount}{" "}
                          <span className="font-normal text-[#4A5550]">
                            laporan
                          </span>
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <Switch
                              checked={dist.isActive}
                              disabled={togglingId === dist.id}
                              label={`Ubah status ${dist.name}`}
                              onCheckedChange={(checked) =>
                                handleToggle(dist, checked)
                              }
                            />
                            <span
                              className={cn(
                                "text-sm font-semibold",
                                dist.isActive
                                  ? "text-[#14362B]"
                                  : "text-[#6B7671]"
                              )}
                            >
                              {dist.isActive ? "Aktif" : "Nonaktif"}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() => openEditDialog(dist)}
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
                {visibleDistricts.map((dist) => (
                  <div key={dist.id} className="space-y-3 py-5 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[13px] font-bold text-[#14362B]">
                        {dist.code}
                      </span>
                      <span className="font-semibold tabular-nums text-[#4A5550]">
                        {dist.reportCount} laporan
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="text-base font-bold text-[#18201D]">
                        {dist.name}
                      </p>
                      <p className="flex items-center gap-1.5 font-mono text-[13px] tabular-nums text-[#4A5550]">
                        <MapPin
                          className="h-3.5 w-3.5 text-[#1B614B]"
                          aria-hidden="true"
                        />
                        <span>
                          {formatCoordinates(dist.centerLat, dist.centerLng)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="inline-flex items-center gap-2.5">
                        <Switch
                          checked={dist.isActive}
                          disabled={togglingId === dist.id}
                          label={`Ubah status ${dist.name}`}
                          onCheckedChange={(checked) =>
                            handleToggle(dist, checked)
                          }
                        />
                        <span
                          className={cn(
                            "text-sm font-semibold",
                            dist.isActive ? "text-[#14362B]" : "text-[#6B7671]"
                          )}
                        >
                          {dist.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openEditDialog(dist)}
                        className="civic-link-underline-tight text-sm font-semibold text-[#1B614B] hover:text-[#144B3A]"
                      >
                        Edit Wilayah
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {paginationBar}
            </div>
          </>
        )}
      </section>

      {/* Create / Edit District Dialog with Interactive Map Pin Picker */}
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
                    ? "Edit Wilayah Kecamatan"
                    : "Tambah Kecamatan Baru"}
                </DialogTitle>
                <DialogDescription className="text-[15px] leading-[1.6] text-[#4A5550]">
                  Tulis nama kecamatan lalu klik langsung titik pusat wilayahnya
                  pada peta di bawah ini.
                </DialogDescription>
              </DialogHeader>

              {dialogError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{dialogError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-2 sm:col-span-2">
                    <Label
                      htmlFor="distName"
                      className="text-sm font-semibold text-[#18201D]"
                    >
                      Nama Kecamatan <span className="text-[#DC2626]">*</span>
                    </Label>
                    <Input
                      id="distName"
                      disabled={isPending}
                      placeholder="Contoh: Kecamatan Weru"
                      {...register("name")}
                    />
                    {errors.name && (
                      <p className="text-sm font-medium text-[#B91C1C]">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 sm:col-span-1">
                    <Label
                      htmlFor="distCode"
                      className="text-sm font-semibold text-[#18201D]"
                    >
                      Kode Wilayah <span className="text-[#DC2626]">*</span>
                    </Label>
                    <Input
                      id="distCode"
                      disabled={isPending}
                      className="font-mono text-sm uppercase"
                      placeholder="KEC-41"
                      {...register("code")}
                    />
                    {errors.code && (
                      <p className="text-sm font-medium text-[#B91C1C]">
                        {errors.code.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Human-Friendly Visual Map Picker Instead of Raw Lat/Lng */}
                <div className="space-y-2.5">
                  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                    <Label className="text-sm font-semibold text-[#18201D]">
                      Titik Pusat Wilayah di Peta{" "}
                      <span className="text-[#DC2626]">*</span>
                    </Label>
                    <button
                      type="button"
                      onClick={() => setShowManualCoords((prev) => !prev)}
                      className="civic-link-underline-tight inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap text-sm font-semibold text-[#1B614B] hover:text-[#144B3A] sm:self-auto"
                    >
                      <SlidersHorizontal
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      <span>
                        {showManualCoords
                          ? "Sembunyikan Koordinat"
                          : "Input Koordinat Manual"}
                      </span>
                    </button>
                  </div>

                  <LocationPickerWrapper
                    latitude={safeLat}
                    longitude={safeLng}
                    flyToTrigger={mapFlyTrigger}
                    compact
                    onChange={(lat, lng, shouldFly) => {
                      setValue("centerLat", Number(lat.toFixed(6)), {
                        shouldValidate: true,
                      });
                      setValue("centerLng", Number(lng.toFixed(6)), {
                        shouldValidate: true,
                      });
                      if (shouldFly) setMapFlyTrigger((n) => n + 1);
                    }}
                  />

                  {showManualCoords && (
                    <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="centerLat"
                          className="text-sm font-medium text-[#4A5550]"
                        >
                          Koordinat Lintang (Latitude)
                        </Label>
                        <Input
                          id="centerLat"
                          type="number"
                          step="any"
                          disabled={isPending}
                          className="font-mono text-sm tabular-nums"
                          placeholder="-6.740000"
                          {...register("centerLat")}
                        />
                        {errors.centerLat && (
                          <p className="text-sm font-medium text-[#B91C1C]">
                            {errors.centerLat.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label
                          htmlFor="centerLng"
                          className="text-sm font-medium text-[#4A5550]"
                        >
                          Koordinat Bujur (Longitude)
                        </Label>
                        <Input
                          id="centerLng"
                          type="number"
                          step="any"
                          disabled={isPending}
                          className="font-mono text-sm tabular-nums"
                          placeholder="108.510000"
                          {...register("centerLng")}
                        />
                        {errors.centerLng && (
                          <p className="text-sm font-medium text-[#B91C1C]">
                            {errors.centerLng.message}
                          </p>
                        )}
                      </div>
                    </div>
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
                    {editingItem ? "Simpan Perubahan" : "Simpan Kecamatan"}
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
