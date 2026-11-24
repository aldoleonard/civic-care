"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ImagePlus,
  Loader2,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import type { CategoryDomain } from "@prisma/client";
import { createReportSchema } from "@/lib/validations/report";
import { createCitizenReportAction } from "@/actions/report-actions";
import { toggleReportSupportAction } from "@/actions/support-actions";
import { LocationPickerWrapper } from "@/components/maps/location-picker-wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

const DOMAIN_DOT_COLORS: Record<CategoryDomain, string> = {
  INFRASTRUCTURE: "#C48329",
  HEALTH_SANITATION: "#1B614B",
};

export interface CreateReportFormProps {
  categories: Array<{ id: string; name: string; domain: CategoryDomain }>;
  districts: Array<{
    id: string;
    name: string;
    code: string;
    centerLat: number;
    centerLng: number;
  }>;
  activeReports?: Array<{
    id: string;
    ticketNumber: string;
    title: string;
    categoryId: string;
    latitude: number;
    longitude: number;
  }>;
}

interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
  dotColor?: string;
}

interface NearbyReportMatch {
  id: string;
  ticketNumber: string;
  title: string;
  status: string;
  districtName: string;
  distanceMeters: number;
  supportCount: number;
  supportedByMe: boolean;
}

function SearchableDropdown({
  id,
  ariaLabel,
  placeholder,
  value,
  options,
  searchable = false,
  searchPlaceholder = "Cari...",
  disabled = false,
  onChange,
}: {
  id: string;
  ariaLabel: string;
  placeholder: string;
  value: string;
  options: SelectOption[];
  searchable?: boolean;
  searchPlaceholder?: string;
  disabled?: boolean;
  onChange: (nextValue: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  const visibleOptions = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.sublabel?.toLowerCase().includes(q) ?? false)
    );
  }, [options, search]);

  React.useEffect(() => {
    if (!open) {
      setSearch("");
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "squircle-md flex h-12 w-full items-center justify-between gap-2 border bg-white px-4 text-left text-base text-[#18201D] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1B614B] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm",
          open
            ? "border-[#1B614B] ring-1 ring-[#1B614B]"
            : "border-[#DCE4DF] hover:border-[#1B614B]"
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {selected?.dotColor && (
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
              style={{ backgroundColor: selected.dotColor }}
            />
          )}
          <span
            className={cn(
              "truncate font-medium",
              !selected && "font-normal text-[#4A5550]/75"
            )}
          >
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 text-[#4A5550] transition-transform duration-200",
            open && "rotate-180 text-[#1B614B]"
          )}
        />
      </button>

      {open && (
        <div className="squircle-md absolute left-0 right-0 top-[calc(100%+6px)] z-40 overflow-hidden border border-[#DCE4DF] bg-white shadow-[0_14px_34px_-6px_rgba(14,38,30,0.16)]">
          {searchable && (
            <div className="border-b border-[#EEF2EF] p-2">
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#6B7671]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  autoFocus
                  className="squircle-sm h-9 w-full border border-[#DCE4DF] bg-[#FAFBF9] pl-8 pr-3 text-sm text-[#18201D] placeholder:text-[#6B7671] focus:border-[#1B614B] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}

          <ul
            role="listbox"
            aria-label={ariaLabel}
            className="max-h-[216px] overflow-y-auto overscroll-contain p-1.5"
          >
            {visibleOptions.length === 0 ? (
              <li className="px-3 py-4 text-center text-sm text-[#6B7671]">
                Tidak ada pilihan yang cocok.
              </li>
            ) : (
              visibleOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <li
                    key={opt.value}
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
                        "squircle-sm flex h-10 w-full items-center justify-between gap-3 px-3 text-left text-sm transition-colors",
                        isSelected
                          ? "bg-[#E7EFEA] font-semibold text-[#14362B]"
                          : "font-medium text-[#18201D] hover:bg-[#F4F7F5]"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {opt.dotColor && (
                          <span
                            aria-hidden="true"
                            className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                            style={{ backgroundColor: opt.dotColor }}
                          />
                        )}
                        <span className="truncate">{opt.label}</span>
                        {opt.sublabel && (
                          <span className="shrink-0 font-mono text-xs text-[#6B7671]">
                            {opt.sublabel}
                          </span>
                        )}
                      </span>
                      {isSelected && (
                        <Check
                          className="h-4 w-4 shrink-0 text-[#1B614B]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export function CreateReportForm({
  categories,
  districts,
  activeReports = [],
}: CreateReportFormProps) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? "");
  const [districtId, setDistrictId] = React.useState(districts[0]?.id ?? "");
  const [addressDetail, setAddressDetail] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [latitude, setLatitude] = React.useState(
    districts[0]?.centerLat ?? -6.74
  );
  const [longitude, setLongitude] = React.useState(
    districts[0]?.centerLng ?? 108.51
  );
  const [flyToTrigger, setFlyToTrigger] = React.useState(0);

  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const [nearbyMatches, setNearbyMatches] = React.useState<NearbyReportMatch[]>(
    []
  );
  const [supportingId, setSupportingId] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!categoryId || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      setNearbyMatches([]);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          lat: String(latitude),
          lng: String(longitude),
          categoryId,
        });
        const res = await fetch(`/api/reports/nearby?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { matches?: NearbyReportMatch[] };
        setNearbyMatches(data.matches ?? []);
      } catch {
        // Ignore abort or transient network errors
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [categoryId, latitude, longitude]);

  const handleToggleSupport = async (reportId: string) => {
    setSupportingId(reportId);
    try {
      const res = await toggleReportSupportAction(reportId);
      if (res.success && typeof res.supportCount === "number") {
        setNearbyMatches((prev) =>
          prev.map((m) =>
            m.id === reportId
              ? {
                  ...m,
                  supportCount: res.supportCount ?? m.supportCount,
                  supportedByMe: Boolean(res.supported),
                }
              : m
          )
        );
      }
    } finally {
      setSupportingId(null);
    }
  };

  const categoryOptions: SelectOption[] = React.useMemo(
    () =>
      categories.map((cat) => ({
        value: cat.id,
        label: cat.name,
        dotColor: DOMAIN_DOT_COLORS[cat.domain],
      })),
    [categories]
  );

  const districtOptions: SelectOption[] = React.useMemo(
    () =>
      districts.map((dist) => ({
        value: dist.id,
        label: dist.name,
        sublabel: dist.code,
      })),
    [districts]
  );

  const categoryReferencePins = React.useMemo(
    () =>
      activeReports
        .filter((r) => r.categoryId === categoryId)
        .map((r) => ({
          id: r.id,
          ticketNumber: r.ticketNumber,
          title: r.title,
          latitude: r.latitude,
          longitude: r.longitude,
        })),
    [activeReports, categoryId]
  );

  const handleDistrictChange = (nextId: string) => {
    setDistrictId(nextId);
    const matched = districts.find((d) => d.id === nextId);
    if (matched) {
      setLatitude(matched.centerLat);
      setLongitude(matched.centerLng);
      setFlyToTrigger((prev) => prev + 1);
    }
  };

  const handleFilePick = (picked: File | null) => {
    setFileError(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    if (!picked) {
      setFile(null);
      return;
    }

    if (!ALLOWED_MIME.includes(picked.type)) {
      setFile(null);
      setFileError("Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.");
      return;
    }

    if (picked.size > MAX_BYTES) {
      setFile(null);
      setFileError("Ukuran file maksimal adalah 2 MB.");
      return;
    }

    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFileError(null);

    const parsed = createReportSchema.safeParse({
      title,
      categoryId,
      districtId,
      addressDetail,
      description,
      latitude,
      longitude,
    });

    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Periksa kembali isian formulir Anda."
      );
      return;
    }

    if (!file) {
      setFileError(
        "Foto bukti lapangan wajib diunggah (JPG, PNG, atau WEBP maks 2 MB)."
      );
      return;
    }

    const fd = new FormData();
    fd.append("title", parsed.data.title);
    fd.append("categoryId", parsed.data.categoryId);
    fd.append("districtId", parsed.data.districtId);
    fd.append("addressDetail", parsed.data.addressDetail ?? "");
    fd.append("description", parsed.data.description);
    fd.append("latitude", String(parsed.data.latitude));
    fd.append("longitude", String(parsed.data.longitude));
    fd.append("evidenceImage", file);

    startTransition(async () => {
      const result = await createCitizenReportAction(fd);
      if (!result.success || !result.reportId) {
        setFormError(result.error ?? "Gagal mengirim laporan.");
        return;
      }
      router.push(`/warga/laporan/${result.reportId}`);
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12"
      noValidate
    >
      {/* Left 7 Cols: Structured Editorial Form */}
      <div className="squircle-lg flex h-full flex-col gap-6 border border-[#DCE4DF] bg-white p-6 sm:p-7 lg:col-span-7">
        <div className="border-b border-[#EEF2EF] pb-5">
          <h2 className="font-display text-xl font-bold text-[#18201D]">
            Informasi Laporan
          </h2>
          <p className="mt-1 text-sm text-[#4A5550]">
            Sampaikan kondisi lapangan secara ringkas dan jelas agar petugas
            segera menindaklanjuti.
          </p>
        </div>

        <div className="border-l-2 border-[#1B614B] bg-[#F4F7F5] px-4 py-3 text-sm text-[#14362B]">
          <p className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#1B614B]" aria-hidden="true" />
            <span>Perlindungan Privasi Warga</span>
          </p>
          <p className="mt-0.5 max-w-none text-xs leading-[1.6] text-[#4A5550] sm:text-sm">
            Jangan cantumkan NIK atau rekam medis pribadi. Laporan digunakan
            untuk penanganan layanan publik dan pemetaan risiko wilayah.
          </p>
        </div>

        {formError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-5">
          <div className="space-y-2">
            <Label
              htmlFor="reportTitle"
              className="text-sm font-semibold text-[#18201D]"
            >
              Judul Laporan <span className="text-[#DC2626]">*</span>
            </Label>
            <Input
              id="reportTitle"
              disabled={isPending}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Jalan berlubang di Jl. Sumber atau genangan jentik DBD"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="reportCategory"
                className="text-sm font-semibold text-[#18201D]"
              >
                Kategori Layanan <span className="text-[#DC2626]">*</span>
              </Label>
              <SearchableDropdown
                id="reportCategory"
                ariaLabel="Pilih Kategori Layanan"
                placeholder="Pilih kategori layanan..."
                value={categoryId}
                options={categoryOptions}
                disabled={isPending}
                onChange={setCategoryId}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="reportDistrict"
                className="text-sm font-semibold text-[#18201D]"
              >
                Kecamatan <span className="text-[#DC2626]">*</span>
              </Label>
              <SearchableDropdown
                id="reportDistrict"
                ariaLabel="Pilih Kecamatan Kabupaten Cirebon"
                placeholder="Pilih kecamatan..."
                value={districtId}
                options={districtOptions}
                searchable
                searchPlaceholder="Cari 40 kecamatan Cirebon..."
                disabled={isPending}
                onChange={handleDistrictChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="reportAddress"
              className="text-sm font-semibold text-[#18201D]"
            >
              Patokan Alamat Lokasi{" "}
              <span className="font-normal text-[#6B7671]">(Opsional)</span>
            </Label>
            <Input
              id="reportAddress"
              disabled={isPending}
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
              placeholder="Contoh: Jl. Sunan Drajat Gang Mawar RT 04/02, dekat Balai Desa"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor="reportDescription"
                className="text-sm font-semibold text-[#18201D]"
              >
                Deskripsi Kondisi Lapangan{" "}
                <span className="text-[#DC2626]">*</span>
              </Label>
              <span className="text-xs tabular-nums text-[#6B7671]">
                {description.trim().length} / min 20 karakter
              </span>
            </div>
            <Textarea
              id="reportDescription"
              rows={5}
              disabled={isPending}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kondisi kerusakan atau risiko kesehatan, perkiraan dampak sekitar lokasi, dan sejak kapan terjadi..."
            />
          </div>
        </div>

        <div className="mt-auto flex flex-col-reverse gap-3 border-t border-[#EEF2EF] pt-5 sm:flex-row sm:justify-end">
          <Link href="/warga/dashboard" className="w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              className="h-11 w-full border-[#DCE4DF] bg-white px-5 text-sm text-[#0E261E] hover:border-[#C5D6CC] hover:bg-[#E7EFEA] sm:w-auto"
            >
              Batal
            </Button>
          </Link>
          <Button
            type="submit"
            variant="default"
            disabled={isPending}
            className="h-11 w-full px-6 text-sm sm:w-auto"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Mengirim Laporan...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Kirim Laporan</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Right 5 Cols: Map Location Picker + Field Evidence Dropzone */}
      <div className="flex h-full flex-col gap-6 lg:col-span-5">
        <div className="squircle-lg space-y-4 border border-[#DCE4DF] bg-white p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#18201D]">
              Titik Lokasi Peta
            </h2>
            <p className="mt-1 text-sm text-[#4A5550]">
              Pilih kecamatan untuk fokus otomatis, lalu klik peta atau geser
              pin ke lokasi persis.
            </p>
          </div>

          <LocationPickerWrapper
            latitude={latitude}
            longitude={longitude}
            flyToTrigger={flyToTrigger}
            referencePins={categoryReferencePins}
            onChange={(lat, lng, shouldFly) => {
              setLatitude(lat);
              setLongitude(lng);
              if (shouldFly) {
                setFlyToTrigger((prev) => prev + 1);
              }
            }}
          />

          {nearbyMatches.length > 0 && (
            <div className="border-l-2 border-[#C48329] bg-[#FDF9F2] px-4 py-3.5">
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C48329]"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="max-w-none text-sm font-semibold text-[#6E450F]">
                    Laporan Serupa Terdeteksi di Radius 150 Meter
                  </p>
                  <p className="mt-0.5 max-w-none text-sm leading-[1.55] text-[#7D5521]">
                    Dukung laporan warga berikut agar prioritas penanganannya
                    meningkat, atau lanjutkan mengirim laporan baru.
                  </p>
                </div>
              </div>

              <ul className="mt-3 space-y-2.5">
                {nearbyMatches.map((match) => {
                  const isBusy = supportingId === match.id;
                  return (
                    <li
                      key={match.id}
                      className="squircle-sm flex w-full max-w-none flex-col gap-3 border border-[#EEDBC1] bg-white px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="flex max-w-none flex-wrap items-center gap-2 text-xs text-[#6B7671]">
                          <span className="font-mono font-semibold tabular-nums text-[#14362B]">
                            {match.ticketNumber}
                          </span>
                          <span aria-hidden="true" className="text-[#9AA8A1]">
                            ·
                          </span>
                          <span className="tabular-nums">
                            ~{match.distanceMeters} m
                          </span>
                          <span aria-hidden="true" className="text-[#9AA8A1]">
                            ·
                          </span>
                          <span>{match.districtName}</span>
                        </p>
                        <p className="mt-0.5 max-w-none text-sm font-semibold leading-snug text-[#18201D]">
                          {match.title}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleSupport(match.id)}
                        className={cn(
                          "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] disabled:opacity-60",
                          match.supportedByMe
                            ? "border-[#1B614B] bg-[#1B614B] text-white"
                            : "border-[#DCE4DF] bg-white text-[#14362B] hover:border-[#1B614B] hover:bg-[#F2F7F4]"
                        )}
                      >
                        {isBusy ? (
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span className="tabular-nums">
                          {match.supportedByMe
                            ? `Didukung (${match.supportCount})`
                            : `Saya Juga Terdampak (${match.supportCount})`}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="squircle-lg flex flex-1 flex-col gap-4 border border-[#DCE4DF] bg-white p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#18201D]">
                Foto Bukti Lapangan <span className="text-[#DC2626]">*</span>
              </h2>
              <p className="mt-0.5 text-sm text-[#4A5550]">
                Unggah foto kondisi terkini (JPG, PNG, atau WEBP).
              </p>
            </div>
            <span className="shrink-0 text-xs font-medium tabular-nums text-[#6B7671]">
              {file
                ? `${(file.size / (1024 * 1024)).toFixed(2)} / 2 MB`
                : "Maks 2 MB"}
            </span>
          </div>

          <input
            ref={fileInputRef}
            id="citizenEvidenceInput"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={isPending}
            onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
            className="sr-only"
          />

          {previewUrl && file ? (
            <div className="squircle-md overflow-hidden border border-[#DCE4DF] bg-white">
              <div className="relative aspect-[16/10] bg-[#F4F7F5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Pratinjau foto bukti warga"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-[#EEF2EF] bg-[#FAFBF9] px-4 py-3 text-sm">
                <span className="truncate font-medium text-[#18201D]">
                  {file.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    handleFilePick(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="civic-link-underline-tight inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#B91C1C] transition-colors hover:text-[#991B1B]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="citizenEvidenceInput"
              className={cn(
                "squircle-md flex flex-1 cursor-pointer flex-col items-center justify-center border border-dashed px-5 py-9 text-center transition-colors",
                fileError
                  ? "border-[#FCA5A5] bg-[#FEF2F2]/60"
                  : "border-[#CBD5CE] bg-[#FAFBF9] hover:border-[#1B614B] hover:bg-[#F2F7F4]"
              )}
            >
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1B614B] ring-1 ring-[#DCE4DF]">
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-[#18201D]">
                Klik untuk pilih foto kondisi lapangan
              </p>
              <p className="mt-1 text-xs text-[#6B7671]">
                JPG, PNG, atau WEBP · Maksimal 2 MB
              </p>
            </label>
          )}

          {fileError && (
            <p className="text-sm font-medium text-[#B91C1C]">{fileError}</p>
          )}
        </div>
      </div>
    </form>
  );
}
