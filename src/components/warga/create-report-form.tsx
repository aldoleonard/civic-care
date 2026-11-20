"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  Send,
  Trash2,
} from "lucide-react";
import type { CategoryDomain } from "@prisma/client";
import { createReportSchema } from "@/lib/validations/report";
import { createCitizenReportAction } from "@/actions/report-actions";
import { LocationPickerWrapper } from "@/components/maps/location-picker-wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

export interface CreateReportFormProps {
  categories: Array<{ id: string; name: string; domain: CategoryDomain }>;
  districts: Array<{
    id: string;
    name: string;
    code: string;
    centerLat: number;
    centerLng: number;
  }>;
}

export function CreateReportForm({
  categories,
  districts,
}: CreateReportFormProps) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? "");
  const [districtId, setDistrictId] = React.useState(districts[0]?.id ?? "");
  const [addressDetail, setAddressDetail] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [latitude, setLatitude] = React.useState(
    districts[0]?.centerLat ?? -6.7400
  );
  const [longitude, setLongitude] = React.useState(
    districts[0]?.centerLng ?? 108.5100
  );
  const [flyToTrigger, setFlyToTrigger] = React.useState(0);

  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const fileInputRef = React.useRef<HTMLInputElement>(null);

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
      setFileError("Format file tidak didukung. Gunakan JPG, PNG, atau WEBP");
      return;
    }

    if (picked.size > MAX_BYTES) {
      setFile(null);
      setFileError("Ukuran file maksimal adalah 2MB");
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
      setFileError("Foto bukti lapangan wajib diunggah (JPG/PNG/WEBP, maks 2MB).");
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
      className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12"
      noValidate
    >
      {/* Left 7 cols: Form Fields */}
      <Card className="lg:col-span-7">
        <CardHeader className="border-b border-zinc-200/80 pb-4">
          <CardTitle className="text-base font-semibold text-zinc-950">
            Detail Kasus Kesehatan Lingkungan
          </CardTitle>
          <CardDescription>
            Jangan mencantumkan NIK atau data rekam medis pribadi. Laporan
            digunakan untuk pemetaan dan pengendalian risiko berbasis wilayah.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 pt-5">
          {formError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label
              htmlFor="reportTitle"
              className="text-xs font-medium text-zinc-700"
            >
              Judul Laporan <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="reportTitle"
              disabled={isPending}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-h-11 rounded-md border-zinc-200 shadow-none focus-visible:ring-teal-700"
              placeholder="Contoh: Jalan berlubang di koridor Sumber atau genangan jentik DBD"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="reportCategory"
                className="text-xs font-medium text-zinc-700"
              >
                Kategori Layanan &amp; Domain{" "}
                <span className="text-rose-600">*</span>
              </Label>
              <select
                id="reportCategory"
                disabled={isPending}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex min-h-11 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus-visible:border-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/20"
              >
                <option value="">Pilih kategori...</option>
                <optgroup label="Infrastruktur Publik">
                  {categories
                    .filter((cat) => cat.domain === "INFRASTRUCTURE")
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Kesehatan & Sanitasi">
                  {categories
                    .filter((cat) => cat.domain === "HEALTH_SANITATION")
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="reportDistrict"
                className="text-xs font-medium text-zinc-700"
              >
                Kecamatan Kabupaten Cirebon{" "}
                <span className="text-rose-600">*</span>
              </Label>
              <select
                id="reportDistrict"
                disabled={isPending}
                value={districtId}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="flex min-h-11 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus-visible:border-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/20"
              >
                <option value="">Pilih kecamatan...</option>
                {districts.map((dist) => (
                  <option key={dist.id} value={dist.id}>
                    {dist.name} ({dist.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="reportAddress"
              className="text-xs font-medium text-zinc-700"
            >
              Detail Alamat / Patokan Lokasi (Opsional)
            </Label>
            <Input
              id="reportAddress"
              disabled={isPending}
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
              className="min-h-11 rounded-md border-zinc-200 shadow-none focus-visible:ring-teal-700"
              placeholder="Contoh: Jl. Sunan Drajat Gang Mawar RT 04/02, Sumber"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="reportDescription"
              className="text-xs font-medium text-zinc-700"
            >
              Deskripsi Kondisi Lapangan{" "}
              <span className="text-rose-600">*</span>
            </Label>
            <Textarea
              id="reportDescription"
              rows={5}
              disabled={isPending}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kondisi genangan/polusi/risiko penyakit, perkiraan jumlah warga terdampak di sekitar lokasi, dan sejak kapan terjadi (minimal 20 karakter)..."
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-zinc-200/80 pt-4 sm:flex-row sm:justify-end">
            <Link href="/warga/dashboard" className="w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                className="min-h-11 w-full"
              >
                Batal
              </Button>
            </Link>
            <Button
              type="submit"
              variant="primary"
              disabled={isPending}
              className="min-h-11 w-full sm:w-auto"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Mengirim Laporan...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Kirim Laporan</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Right 5 cols: Sticky Kabupaten Cirebon Map Picker + 2MB Dropzone */}
      <div className="space-y-4 lg:sticky lg:top-20 lg:col-span-5">
        <Card>
          <CardHeader className="border-b border-zinc-200/80 pb-3.5">
            <CardTitle className="text-sm font-semibold text-zinc-950">
              Titik Lokasi Peta Kabupaten Cirebon
            </CardTitle>
            <CardDescription>
              Pilih kecamatan untuk fokus otomatis, lalu klik peta atau seret
              pin ke titik lokasi persis.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <LocationPickerWrapper
              latitude={latitude}
              longitude={longitude}
              flyToTrigger={flyToTrigger}
              onChange={(lat, lng, shouldFly) => {
                setLatitude(lat);
                setLongitude(lng);
                if (shouldFly) {
                  setFlyToTrigger((prev) => prev + 1);
                }
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-zinc-200/80 pb-3.5">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-semibold text-zinc-950">
                Foto Bukti Lapangan <span className="text-rose-600">*</span>
              </CardTitle>
              <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                {file
                  ? `${(file.size / (1024 * 1024)).toFixed(2)} / 2.00 MB`
                  : "Maks 2.00 MB"}
              </span>
            </div>
            <CardDescription>
              Format JPG, PNG, atau WEBP dengan ukuran maksimal 2MB.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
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
              <div className="overflow-hidden rounded-lg border border-zinc-200">
                <div className="relative aspect-[16/10] bg-zinc-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Pratinjau foto bukti warga"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-zinc-200 bg-zinc-50 px-3 py-2 text-xs">
                  <span className="truncate font-medium text-zinc-700">
                    {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      handleFilePick(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="inline-flex min-h-8 items-center gap-1 rounded-md px-2 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="citizenEvidenceInput"
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-8 text-center transition-colors ${
                  fileError
                    ? "border-rose-300 bg-rose-50/50"
                    : "border-zinc-300 bg-zinc-50/70 hover:border-teal-600 hover:bg-teal-50/30"
                }`}
              >
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-500">
                  <ImagePlus className="h-4 w-4" />
                </div>
                <p className="text-xs font-medium text-zinc-900">
                  Klik untuk unggah foto kondisi lapangan
                </p>
                <p className="mt-1 font-mono text-[11px] text-zinc-500">
                  JPG, PNG, WEBP • Maksimal 2.00 MB
                </p>
              </label>
            )}

            {fileError && (
              <p className="text-xs font-medium text-rose-600">{fileError}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
