"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Role } from "@prisma/client";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  createManagedUserSchema,
  type CreateManagedUserInput,
} from "@/lib/validations/user-admin";
import {
  createManagedUserAction,
  toggleUserActiveAction,
  updateUserRoleAction,
} from "@/actions/user-actions";
import { ROLE_BADGE_CONFIG, formatDateTimeWIB } from "@/lib/status-meta";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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

export interface ManagedUserItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  isActive: boolean;
  totpEnabled: boolean;
  createdAt: string;
  reportsCreatedCount: number;
  reportsHandledCount: number;
  blogPostsCount: number;
}

type RoleFilter = "ALL" | Role;

const PAGE_SIZE = 10;

const ROLE_DOT_COLORS: Record<Role, string> = {
  ADMIN: "#14362B",
  PETUGAS: "#C48329",
  WARGA: "#1B614B",
};

const ROLE_OPTIONS: Array<{
  value: Role;
  label: string;
  hint: string;
  dotColor: string;
}> = [
  {
    value: "PETUGAS",
    label: "Petugas Lapangan",
    hint: "Verifikasi laporan, SLA, dan unggah bukti selesai",
    dotColor: "#C48329",
  },
  {
    value: "ADMIN",
    label: "Admin",
    hint: "Akses penuh surveilans, buletin, master, dan audit",
    dotColor: "#14362B",
  },
  {
    value: "WARGA",
    label: "Warga",
    hint: "Pelapor publik dengan akses portal pengaduan",
    dotColor: "#1B614B",
  },
];

function formatShortName(raw: string): string {
  return raw.replace(/\s*\([^)]*\)\s*/g, "").trim() || raw;
}

function getInitials(name: string): string {
  const parts = formatShortName(name).split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function UserManager({
  users,
  currentAdminId,
}: {
  users: ManagedUserItem[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [roleFilter, setRoleFilter] = React.useState<RoleFilter>("ALL");
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);

  const [createOpen, setCreateOpen] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [roleDialogUser, setRoleDialogUser] =
    React.useState<ManagedUserItem | null>(null);
  const [selectedNewRole, setSelectedNewRole] = React.useState<Role>("PETUGAS");

  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [dialogError, setDialogError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const counts = React.useMemo(() => {
    let admin = 0;
    let petugas = 0;
    let warga = 0;
    for (const u of users) {
      if (u.role === "ADMIN") admin += 1;
      else if (u.role === "PETUGAS") petugas += 1;
      else warga += 1;
    }
    return { ALL: users.length, ADMIN: admin, PETUGAS: petugas, WARGA: warga };
  }, [users]);

  const filteredUsers = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (q) {
        const hay = `${u.name} ${u.email} ${u.phone ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, roleFilter, query]);

  React.useEffect(() => {
    setPage(1);
  }, [roleFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleUsers = filteredUsers.slice(startIdx, startIdx + PAGE_SIZE);
  const rangeStart = filteredUsers.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + visibleUsers.length, filteredUsers.length);

  const hasFilters = roleFilter !== "ALL" || Boolean(query.trim());

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateManagedUserInput>({
    resolver: zodResolver(createManagedUserSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      role: "PETUGAS",
      password: "",
    },
  });

  const watchedRole = watch("role");

  const openCreateDialog = () => {
    setDialogError(null);
    setShowPassword(false);
    reset({
      name: "",
      email: "",
      phone: "",
      role: "PETUGAS",
      password: "",
    });
    setCreateOpen(true);
  };

  const openRoleDialog = (target: ManagedUserItem) => {
    setDialogError(null);
    setRoleDialogUser(target);
    setSelectedNewRole(target.role);
  };

  const [togglingId, setTogglingId] = React.useState<string | null>(null);

  const handleToggleActive = (target: ManagedUserItem, nextActive: boolean) => {
    setFeedback(null);
    setTogglingId(target.id);
    startTransition(async () => {
      try {
        const result = await toggleUserActiveAction(target.id, nextActive);
        if (!result.success) {
          setFeedback({
            type: "error",
            text: result.error ?? "Gagal mengubah status akun.",
          });
          return;
        }
        setFeedback({
          type: "success",
          text: result.message ?? "Status akun diperbarui.",
        });
        router.refresh();
      } finally {
        setTogglingId(null);
      }
    });
  };

  const onCreateSubmit = (values: CreateManagedUserInput) => {
    setDialogError(null);
    setFeedback(null);
    startTransition(async () => {
      const result = await createManagedUserAction(values);
      if (!result.success) {
        setDialogError(result.error ?? "Gagal membuat akun pengguna.");
        return;
      }
      setCreateOpen(false);
      setFeedback({
        type: "success",
        text: result.message ?? "Akun pengguna berhasil dibuat.",
      });
      router.refresh();
    });
  };

  const onUpdateRoleConfirm = () => {
    if (!roleDialogUser) return;
    setDialogError(null);
    setFeedback(null);
    startTransition(async () => {
      const result = await updateUserRoleAction({
        userId: roleDialogUser.id,
        role: selectedNewRole,
      });
      if (!result.success) {
        setDialogError(result.error ?? "Gagal memperbarui peran.");
        return;
      }
      setRoleDialogUser(null);
      setFeedback({
        type: "success",
        text: result.message ?? "Peran pengguna diperbarui.",
      });
      router.refresh();
    });
  };

  const roleTabs: Array<{ key: RoleFilter; label: string }> = [
    { key: "ALL", label: "Semua" },
    { key: "ADMIN", label: "Admin" },
    { key: "PETUGAS", label: "Petugas" },
    { key: "WARGA", label: "Warga" },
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
          {filteredUsers.length}
        </strong>{" "}
        pengguna
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman pengguna"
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
      {/* Direct-to-Work Page Heading (No Repetitive 4-Card Stat Strip) */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4DF] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-4xl">
            Kelola Pengguna &amp; Akses
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-[1.6] text-[#4A5550] sm:gap-x-2 sm:text-base sm:leading-[1.6]">
            <span>{counts.ADMIN} admin</span>
            <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
              ·
            </span>
            <span>{counts.PETUGAS} petugas lapangan</span>
            <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
              ·
            </span>
            <span>{counts.WARGA} warga terdaftar</span>
          </p>
        </div>

        <Button
          type="button"
          variant="default"
          onClick={openCreateDialog}
          className="h-11 w-full shrink-0 px-5 text-sm sm:w-auto"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Pengguna</span>
        </Button>
      </div>

      {/* Filter Toolbar */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Filter Peran Pengguna"
            className="civic-scrollbar-none flex w-full items-center gap-1 overflow-x-auto rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1 sm:w-fit sm:max-w-full"
          >
            {roleTabs.map((tab) => {
              const isSelected = roleFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setRoleFilter(tab.key)}
                  className={cn(
                    "inline-flex h-9 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:flex-none sm:gap-2 sm:px-4",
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
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:min-w-[360px]">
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
                placeholder="Cari nama, email, atau nomor HP..."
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
                  setRoleFilter("ALL");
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

        {visibleUsers.length === 0 ? (
          <div className="squircle-lg flex flex-col items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] px-6 py-16 text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#4A5550] ring-1 ring-[#DCE4DF]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-xl font-bold text-[#18201D]">
              Tidak Ada Pengguna yang Cocok
            </h2>
            <p className="mt-1.5 max-w-[44ch] text-sm leading-[1.6] text-[#4A5550]">
              Ubah filter peran atau kata kunci pencarian, atau tambahkan akun
              petugas baru.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Smooth iOS Squircle Table */}
            <div className="squircle-lg hidden overflow-hidden border border-[#DCE4DF] bg-white md:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Pengguna</TableHead>
                    <TableHead>Peran</TableHead>
                    <TableHead>Kontak</TableHead>
                    <TableHead>Aktivitas</TableHead>
                    <TableHead>Terdaftar</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleUsers.map((u) => {
                    const roleCfg = ROLE_BADGE_CONFIG[u.role];
                    const dotColor = ROLE_DOT_COLORS[u.role];
                    const isSelf = u.id === currentAdminId;
                    const activityLabel =
                      u.role === "PETUGAS"
                        ? `${u.reportsHandledCount} ditangani`
                        : u.role === "ADMIN"
                          ? `${u.blogPostsCount} buletin`
                          : `${u.reportsCreatedCount} laporan`;

                    return (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 shrink-0">
                              <AvatarFallback className="bg-[#E7EFEA] text-xs font-bold text-[#14362B]">
                                {getInitials(u.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="flex items-center gap-2 text-sm font-semibold text-[#18201D]">
                                <span className="truncate">
                                  {formatShortName(u.name)}
                                </span>
                                {isSelf && (
                                  <span className="text-xs font-medium text-[#1B614B]">
                                    (Anda)
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-sm text-[#4A5550]">
                                {u.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#18201D]">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                              style={{ backgroundColor: dotColor }}
                            />
                            <span>{roleCfg.label}</span>
                          </span>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-sm tabular-nums text-[#4A5550]">
                          {u.phone ?? "Belum diisi"}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-sm font-medium tabular-nums text-[#18201D]">
                          {activityLabel}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-sm tabular-nums text-[#4A5550]">
                          {formatDateTimeWIB(u.createdAt)}
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <Switch
                              checked={u.isActive}
                              disabled={isSelf || togglingId === u.id}
                              label={`Ubah status ${formatShortName(u.name)}`}
                              onCheckedChange={(checked) =>
                                handleToggleActive(u, checked)
                              }
                            />
                            <span
                              className={cn(
                                "text-sm font-semibold",
                                u.isActive
                                  ? "text-[#14362B]"
                                  : "text-[#6B7671]"
                              )}
                            >
                              {u.isActive ? "Aktif" : "Nonaktif"}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          {isSelf ? (
                            <span className="text-sm text-[#6B7671]">
                              Akun Anda
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => openRoleDialog(u)}
                              className="civic-link-underline-tight inline-flex items-center text-sm font-semibold text-[#1B614B] hover:text-[#144B3A] disabled:opacity-50"
                            >
                              Ubah Peran
                            </button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {paginationBar}
            </div>

            {/* Mobile Smooth iOS Squircle Card List */}
            <div className="squircle-lg overflow-hidden border border-[#DCE4DF] bg-white md:hidden">
              <div className="divide-y divide-[#EEF2EF] px-5">
                {visibleUsers.map((u) => {
                  const roleCfg = ROLE_BADGE_CONFIG[u.role];
                  const dotColor = ROLE_DOT_COLORS[u.role];
                  const isSelf = u.id === currentAdminId;

                  return (
                    <div key={u.id} className="space-y-3 py-5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar className="h-9 w-9 shrink-0">
                            <AvatarFallback className="bg-[#E7EFEA] text-xs font-bold text-[#14362B]">
                              {getInitials(u.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#18201D]">
                              {formatShortName(u.name)}
                            </p>
                            <p className="truncate text-[#4A5550]">{u.email}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                          <span
                            aria-hidden="true"
                            className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span>{roleCfg.label}</span>
                        </span>
                        <span className="tabular-nums text-[#4A5550]">
                          {u.phone ?? "Tanpa no. HP"}
                        </span>
                      </div>

                      {!isSelf && (
                        <div className="flex items-center justify-between gap-3 border-t border-[#EEF2EF] pt-3">
                          <div className="inline-flex items-center gap-2.5">
                            <Switch
                              checked={u.isActive}
                              disabled={togglingId === u.id}
                              label={`Ubah status ${formatShortName(u.name)}`}
                              onCheckedChange={(checked) =>
                                handleToggleActive(u, checked)
                              }
                            />
                            <span
                              className={cn(
                                "text-sm font-semibold",
                                u.isActive
                                  ? "text-[#14362B]"
                                  : "text-[#6B7671]"
                              )}
                            >
                              {u.isActive ? "Aktif" : "Nonaktif"}
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isPending}
                            onClick={() => openRoleDialog(u)}
                            className="min-h-10 border-[#DCE4DF] px-4 text-sm"
                          >
                            Ubah Peran
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {paginationBar}
            </div>
          </>
        )}
      </section>

      {/* Create Managed User Dialog */}
      <Dialog
        open={createOpen}
        onOpenChange={(open) => !isPending && setCreateOpen(open)}
        maxWidthClass="max-w-2xl"
        mobileFullscreen
      >
        <DialogContent
          onClose={() => !isPending && setCreateOpen(false)}
          mobileFullscreen
          className="flex flex-col p-0 sm:block sm:p-0"
        >
          <form
            onSubmit={handleSubmit(onCreateSubmit)}
            className="flex min-h-full flex-col justify-between"
            noValidate
          >
            <div className="space-y-5 px-6 py-6 sm:px-7">
              <DialogHeader className="border-b border-[#DCE4DF] pb-4">
                <DialogTitle className="text-2xl text-[#18201D]">
                  Tambah Pengguna Baru
                </DialogTitle>
                <DialogDescription className="text-[15px] leading-[1.6] text-[#4A5550]">
                  Buat akun Petugas Lapangan atau Admin baru secara resmi dan
                  aman.
                </DialogDescription>
              </DialogHeader>

              {dialogError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{dialogError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-5">
                {/* Role Selector */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-[#18201D]">
                    Peran Akun <span className="text-[#DC2626]">*</span>
                  </Label>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {ROLE_OPTIONS.map((opt) => {
                      const active = watchedRole === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            setValue("role", opt.value, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            "squircle-md flex min-h-[76px] flex-col items-start justify-center border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1B614B]",
                            active
                              ? "border-[#1B614B] bg-[#E7EFEA]/55"
                              : "border-[#DCE4DF] bg-white hover:border-[#C5D6CC]"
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
                          <span className="mt-1 text-xs leading-snug text-[#4A5550]">
                            {opt.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label
                      htmlFor="newUserName"
                      className="text-sm font-semibold text-[#18201D]"
                    >
                      Nama Lengkap <span className="text-[#DC2626]">*</span>
                    </Label>
                    <Input
                      id="newUserName"
                      disabled={isPending}
                      placeholder="Contoh: Dedi Kurniawan"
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
                      htmlFor="newUserEmail"
                      className="text-sm font-semibold text-[#18201D]"
                    >
                      Alamat Email <span className="text-[#DC2626]">*</span>
                    </Label>
                    <Input
                      id="newUserEmail"
                      type="email"
                      disabled={isPending}
                      placeholder="petugas.tim2@civiccare.id"
                      {...register("email")}
                    />
                    {errors.email && (
                      <p className="text-sm font-medium text-[#B91C1C]">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label
                      htmlFor="newUserPhone"
                      className="text-sm font-semibold text-[#18201D]"
                    >
                      Nomor Telepon{" "}
                      <span className="font-normal text-[#6B7671]">
                        (Opsional)
                      </span>
                    </Label>
                    <Input
                      id="newUserPhone"
                      type="tel"
                      disabled={isPending}
                      placeholder="0812-xxxx-xxxx"
                      {...register("phone")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="newUserPassword"
                      className="text-sm font-semibold text-[#18201D]"
                    >
                      Kata Sandi Awal <span className="text-[#DC2626]">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="newUserPassword"
                        type={showPassword ? "text" : "password"}
                        disabled={isPending}
                        placeholder="Min 8 karakter, huruf besar & angka"
                        className="pr-11"
                        {...register("password")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword
                            ? "Sembunyikan kata sandi"
                            : "Lihat kata sandi"
                        }
                        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#4A5550] hover:bg-[#F4F7F5]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-sm font-medium text-[#B91C1C]">
                        {errors.password.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:py-4">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setCreateOpen(false)}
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
                  <span>Buat Akun</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Update Role Dialog */}
      <Dialog
        open={Boolean(roleDialogUser)}
        onOpenChange={(open) => !isPending && !open && setRoleDialogUser(null)}
        maxWidthClass="max-w-lg"
        mobileFullscreen
      >
        <DialogContent
          onClose={() => !isPending && setRoleDialogUser(null)}
          mobileFullscreen
          className="flex flex-col p-0 sm:block sm:p-0"
        >
          <div className="flex min-h-full flex-col justify-between">
            <div className="space-y-5 px-6 py-6 sm:px-7">
              <DialogHeader className="border-b border-[#DCE4DF] pb-4">
                <DialogTitle className="text-2xl text-[#18201D]">
                  Ubah Peran Pengguna
                </DialogTitle>
                <DialogDescription className="text-[15px] leading-[1.6] text-[#4A5550]">
                  Pilih hak akses baru untuk{" "}
                  <strong className="font-semibold text-[#18201D]">
                    {roleDialogUser ? formatShortName(roleDialogUser.name) : ""}
                  </strong>
                  . Perubahan tercatat di Log Audit.
                </DialogDescription>
              </DialogHeader>

              {dialogError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{dialogError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2.5">
                {ROLE_OPTIONS.map((opt) => {
                  const active = selectedNewRole === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isPending}
                      onClick={() => setSelectedNewRole(opt.value)}
                      className={cn(
                        "squircle-md flex w-full flex-col items-start border px-4 py-3.5 text-left transition-colors",
                        active
                          ? "border-[#1B614B] bg-[#E7EFEA]/55"
                          : "border-[#DCE4DF] bg-white hover:border-[#C5D6CC]"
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
                      <span className="mt-1 text-sm text-[#4A5550]">
                        {opt.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <DialogFooter className="pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:py-4">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setRoleDialogUser(null)}
                className="min-h-11 border-[#DCE4DF] bg-white px-6 text-sm text-[#18201D]"
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="default"
                disabled={isPending}
                onClick={onUpdateRoleConfirm}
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
                  <span>Simpan Peran</span>
                )}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
