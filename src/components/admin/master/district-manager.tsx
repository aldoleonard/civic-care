"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MapPin,
  Plus,
  Pencil,
  Loader2,
  CheckCircle2,
  AlertCircle,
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
import { formatCoordinates } from "@/lib/status-config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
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

export function DistrictManager({
  districts,
}: {
  districts: DistrictRecordItem[];
}) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingItem, setEditingItem] =
    React.useState<DistrictRecordItem | null>(null);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [dialogError, setDialogError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DistrictFormInput>({
    resolver: zodResolver(districtSchema),
    defaultValues: {
      name: "",
      code: "",
      centerLat: -6.1865,
      centerLng: 106.8283,
      isActive: true,
    },
  });

  const openCreateDialog = () => {
    setEditingItem(null);
    setDialogError(null);
    reset({
      name: "",
      code: "",
      centerLat: -6.1865,
      centerLng: 106.8283,
      isActive: true,
    });
    setDialogOpen(true);
  };

  const openEditDialog = (item: DistrictRecordItem) => {
    setEditingItem(item);
    setDialogError(null);
    reset({
      name: item.name,
      code: item.code,
      centerLat: item.centerLat,
      centerLng: item.centerLng,
      isActive: item.isActive,
    });
    setDialogOpen(true);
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
        text: result.message ?? "Wilayah berhasil disimpan.",
      });
      router.refresh();
    });
  };

  const handleToggle = async (item: DistrictRecordItem, nextActive: boolean) => {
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs text-zinc-500">
          Koordinat pusat wilayah digunakan sebagai acuan pemetaan spasial.
          Gunakan sakelar status untuk menonaktifkan wilayah secara aman.
        </p>
        <Button variant="primary" size="sm" onClick={openCreateDialog}>
          <Plus className="h-4 w-4" />
          <span>Tambah Wilayah</span>
        </Button>
      </div>

      {feedback && (
        <Alert
          variant={feedback.type === "success" ? "success" : "destructive"}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}

      <div className="overflow-x-auto rounded-lg border border-zinc-200/80 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200/80 bg-zinc-50/80 text-xs text-zinc-500">
              <th className="px-4 py-3 font-medium">Kode Wilayah</th>
              <th className="px-4 py-3 font-medium">Nama Kecamatan / Wilayah</th>
              <th className="px-4 py-3 font-medium">Koordinat Pusat (GPS)</th>
              <th className="px-4 py-3 font-medium">Total Laporan</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/70">
            {districts.map((dist) => (
              <tr
                key={dist.id}
                className="transition-colors hover:bg-zinc-50/70"
              >
                <td className="whitespace-nowrap px-4 py-3.5">
                  <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-xs font-semibold text-zinc-800">
                    {dist.code}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 font-medium text-zinc-950">
                  {dist.name}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-zinc-600">
                    <MapPin className="h-3.5 w-3.5 text-blue-600" />
                    {formatCoordinates(dist.centerLat, dist.centerLng)}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-zinc-900">
                  {dist.reportCount} tiket
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <Switch
                      checked={dist.isActive}
                      disabled={togglingId === dist.id}
                      label={`Toggle status ${dist.name}`}
                      onCheckedChange={(checked) => handleToggle(dist, checked)}
                    />
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        dist.isActive
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-zinc-200 bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {dist.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(dist)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit District Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => !isPending && setDialogOpen(open)}
      >
        <DialogContent onClose={() => !isPending && setDialogOpen(false)}>
          <DialogHeader>
            <DialogTitle>
              {editingItem
                ? "Edit Wilayah / Kecamatan"
                : "Tambah Wilayah / Kecamatan Baru"}
            </DialogTitle>
            <DialogDescription>
              Masukkan kode wilayah unik dan titik koordinat pusat (Latitude
              -90..90, Longitude -180..180).
            </DialogDescription>
          </DialogHeader>

          {dialogError && (
            <Alert variant="destructive" className="mt-3">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{dialogError}</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-4 space-y-4"
            noValidate
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-1">
                <Label htmlFor="distCode" className="text-xs font-medium text-zinc-700">
                  Kode <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="distCode"
                  disabled={isPending}
                  className="font-mono text-xs uppercase"
                  placeholder="KEC-06"
                  {...register("code")}
                />
                {errors.code && (
                  <p className="text-xs text-rose-600">{errors.code.message}</p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="distName" className="text-xs font-medium text-zinc-700">
                  Nama Wilayah <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="distName"
                  disabled={isPending}
                  placeholder="Contoh: Kecamatan Menteng"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs text-rose-600">{errors.name.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="centerLat" className="text-xs font-medium text-zinc-700">
                  Center Latitude <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="centerLat"
                  type="number"
                  step="any"
                  disabled={isPending}
                  className="font-mono text-xs tabular-nums"
                  placeholder="-6.186500"
                  {...register("centerLat")}
                />
                {errors.centerLat && (
                  <p className="text-xs text-rose-600">
                    {errors.centerLat.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="centerLng" className="text-xs font-medium text-zinc-700">
                  Center Longitude <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="centerLng"
                  type="number"
                  step="any"
                  disabled={isPending}
                  className="font-mono text-xs tabular-nums"
                  placeholder="106.828300"
                  {...register("centerLng")}
                />
                {errors.centerLng && (
                  <p className="text-xs text-rose-600">
                    {errors.centerLng.message}
                  </p>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>{editingItem ? "Simpan Perubahan" : "Buat Wilayah"}</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
