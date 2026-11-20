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
import { formatCoordinates } from "@/lib/status-meta";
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
      centerLat: -6.74,
      centerLng: 108.51,
      isActive: true,
    },
  });

  const openCreateDialog = () => {
    setEditingItem(null);
    setDialogError(null);
    reset({
      name: "",
      code: "",
      centerLat: -6.74,
      centerLng: 108.51,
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
        text: result.message ?? "Wilayah kecamatan berhasil disimpan.",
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
          Koordinat pusat kecamatan digunakan untuk pemusatan peta (fly-to zoom
          14) di Kabupaten Cirebon. Nonaktifkan wilayah secara aman melalui
          sakelar status.
        </p>
        <Button variant="primary" size="sm" onClick={openCreateDialog}>
          <Plus className="h-4 w-4" />
          <span>Tambah Kecamatan</span>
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

      {/* Desktop Official shadcn/ui Table */}
      <div className="hidden overflow-hidden rounded-lg border border-zinc-200/80 bg-white md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-zinc-50/80 hover:bg-zinc-50/80">
              <TableHead className="px-4 text-xs">Kode Kecamatan</TableHead>
              <TableHead className="px-4 text-xs">Nama Kecamatan</TableHead>
              <TableHead className="px-4 text-xs">
                Koordinat Pusat (GPS)
              </TableHead>
              <TableHead className="px-4 text-xs">Total Kasus</TableHead>
              <TableHead className="px-4 text-xs">Status</TableHead>
              <TableHead className="px-4 text-right text-xs">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {districts.map((dist) => (
              <TableRow key={dist.id}>
                <TableCell className="whitespace-nowrap px-4 py-3.5">
                  <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-xs font-semibold text-zinc-800">
                    {dist.code}
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 font-medium text-zinc-950">
                  {dist.name}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-zinc-600">
                    <MapPin className="h-3.5 w-3.5 text-teal-700" />
                    {formatCoordinates(dist.centerLat, dist.centerLng)}
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-zinc-900">
                  {dist.reportCount} kasus
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5">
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
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(dist)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="space-y-3 md:hidden">
        {districts.map((dist) => (
          <div
            key={dist.id}
            className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="inline-flex rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-800">
                  {dist.code}
                </span>
                <p className="text-sm font-semibold text-zinc-950">
                  {dist.name}
                </p>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-zinc-700">
                {dist.reportCount} kasus
              </span>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-zinc-600">
              <MapPin className="h-3.5 w-3.5 text-teal-700" />
              <span>{formatCoordinates(dist.centerLat, dist.centerLng)}</span>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-zinc-200/80 pt-3">
              <div className="flex items-center gap-2">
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

              <Button
                variant="outline"
                size="sm"
                className="min-h-10"
                onClick={() => openEditDialog(dist)}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
            </div>
          </div>
        ))}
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
                ? "Edit Kecamatan Kabupaten Cirebon"
                : "Tambah Kecamatan Baru"}
            </DialogTitle>
            <DialogDescription>
              Masukkan kode wilayah unik dan titik koordinat pusat kecamatan di
              Kabupaten Cirebon (Latitude -90..90, Longitude -180..180).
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
                <Label
                  htmlFor="distCode"
                  className="text-xs font-medium text-zinc-700"
                >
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
                <Label
                  htmlFor="distName"
                  className="text-xs font-medium text-zinc-700"
                >
                  Nama Kecamatan <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="distName"
                  disabled={isPending}
                  placeholder="Contoh: Kecamatan Weru"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs text-rose-600">{errors.name.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="centerLat"
                  className="text-xs font-medium text-zinc-700"
                >
                  Center Latitude <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="centerLat"
                  type="number"
                  step="any"
                  disabled={isPending}
                  className="font-mono text-xs tabular-nums"
                  placeholder="-6.740000"
                  {...register("centerLat")}
                />
                {errors.centerLat && (
                  <p className="text-xs text-rose-600">
                    {errors.centerLat.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="centerLng"
                  className="text-xs font-medium text-zinc-700"
                >
                  Center Longitude <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="centerLng"
                  type="number"
                  step="any"
                  disabled={isPending}
                  className="font-mono text-xs tabular-nums"
                  placeholder="108.510000"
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
                  <span>
                    {editingItem ? "Simpan Perubahan" : "Buat Kecamatan"}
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
