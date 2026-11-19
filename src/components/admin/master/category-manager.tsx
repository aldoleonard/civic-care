"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Construction,
  Lightbulb,
  CloudRain,
  Trash2,
  Trees,
  ShieldAlert,
  Droplets,
  Wrench,
  Plus,
  Pencil,
  Loader2,
  CheckCircle2,
  AlertCircle,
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

export interface CategoryRecordItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string;
  isActive: boolean;
  reportCount: number;
}

const ICON_MAP: Record<
  CuratedCivicIcon,
  React.ComponentType<{ className?: string }>
> = {
  Construction,
  Lightbulb,
  CloudRain,
  Trash2,
  Trees,
  ShieldAlert,
  Droplets,
  Wrench,
};

function renderCivicIcon(iconName: string, className = "h-4 w-4") {
  const IconComp =
    ICON_MAP[iconName as CuratedCivicIcon] ?? ShieldAlert;
  return <IconComp className={className} />;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function CategoryManager({
  categories,
}: {
  categories: CategoryRecordItem[];
}) {
  const router = useRouter();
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
      description: "",
      icon: "Construction",
      isActive: true,
    },
  });

  const selectedIcon = watch("icon");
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
      description: "",
      icon: "Construction",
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs text-zinc-500">
          Nonaktifkan kategori dengan sakelar status alih-alih menghapus fisik
          agar integritas riwayat laporan tetap terjaga.
        </p>
        <Button variant="primary" size="sm" onClick={openCreateDialog}>
          <Plus className="h-4 w-4" />
          <span>Tambah Kategori</span>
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
              <th className="px-4 py-3 font-medium">Ikon &amp; Nama Kategori</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3 font-medium">Total Laporan</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/70">
            {categories.map((cat) => (
              <tr
                key={cat.id}
                className="transition-colors hover:bg-zinc-50/70"
              >
                <td className="px-4 py-3.5">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-700">
                      {renderCivicIcon(cat.icon)}
                    </div>
                    <div>
                      <p className="font-medium text-zinc-950">{cat.name}</p>
                      {cat.description && (
                        <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-zinc-500">
                          {cat.description}
                        </p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-zinc-600">
                  {cat.slug}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-zinc-900">
                  {cat.reportCount} tiket
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <Switch
                      checked={cat.isActive}
                      disabled={togglingId === cat.id}
                      label={`Toggle status ${cat.name}`}
                      onCheckedChange={(checked) => handleToggle(cat, checked)}
                    />
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        cat.isActive
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-zinc-200 bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {cat.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(cat)}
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

      {/* Create / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => !isPending && setDialogOpen(open)}
      >
        <DialogContent onClose={() => !isPending && setDialogOpen(false)}>
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit Kategori Infrastruktur" : "Tambah Kategori Baru"}
            </DialogTitle>
            <DialogDescription>
              Kategori yang aktif akan langsung muncul sebagai pilihan pada
              formulir pelaporan warga.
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
            <div className="space-y-1.5">
              <Label htmlFor="catName" className="text-xs font-medium text-zinc-700">
                Nama Kategori <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="catName"
                disabled={isPending}
                placeholder="Contoh: Saluran Air & Pipa PDAM"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-rose-600">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="catSlug" className="text-xs font-medium text-zinc-700">
                Slug URL (Unik) <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="catSlug"
                disabled={isPending}
                className="font-mono text-xs"
                placeholder="saluran-air-pdam"
                {...register("slug")}
              />
              {errors.slug && (
                <p className="text-xs text-rose-600">{errors.slug.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-zinc-700">
                Pilih Ikon Civic (Lucide) <span className="text-rose-600">*</span>
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {CURATED_CIVIC_ICONS.map((iconName) => {
                  const active = selectedIcon === iconName;
                  return (
                    <button
                      key={iconName}
                      type="button"
                      disabled={isPending}
                      onClick={() => setValue("icon", iconName)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-md border p-2 text-[11px] transition-colors ${
                        active
                          ? "border-blue-600 bg-blue-50 font-medium text-blue-700"
                          : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                      }`}
                    >
                      {renderCivicIcon(iconName, "h-4 w-4")}
                      <span className="truncate font-mono text-[10px]">
                        {iconName}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.icon && (
                <p className="text-xs text-rose-600">{errors.icon.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="catDescription"
                className="text-xs font-medium text-zinc-700"
              >
                Deskripsi Singkat (Opsional)
              </Label>
              <Textarea
                id="catDescription"
                rows={3}
                disabled={isPending}
                placeholder="Penjelasan cakupan laporan untuk kategori ini..."
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs text-rose-600">
                  {errors.description.message}
                </p>
              )}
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
                  <span>{editingItem ? "Simpan Perubahan" : "Buat Kategori"}</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
