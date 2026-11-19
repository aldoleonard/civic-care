# AGENT_RULES.md — CivicCare Engineering Constitution

> **BINDING GOVERNANCE DIRECTIVE:** Dokumen ini adalah konstitusi rekayasa perangkat lunak yang bersifat **mengikat secara mutlak** bagi seluruh AI Coding Agent yang membangun, memodifikasi, atau merefaktor kode pada repositori **CivicCare** (Phase 1 hingga Phase 5). Setiap pelanggaran terhadap aturan di bawah ini dianggap sebagai cacat implementasi (*blocking defect*) dan harus diperbaiki sebelum fase dinyatakan selesai.

---

## 1. Source of Truth & Pre-Coding Protocol

Sebelum membuat atau memodifikasi berkas apa pun di setiap fase, AI Coding Agent **WAJIB** membaca dan memverifikasi silang tiga dokumen sumber kebenaran berikut:

1. **`PRD.md`** — Aturan bisnis, daftar rute, matriks izin RBAC (`ALLOW`/`DENY`), spesifikasi skema validasi, dan *acceptance criteria*.
2. **`DESIGN_SYSTEM.md`** — Arsitektur *Unified Shadcn Sidebar Dashboard Shell*, estetika *Swiss-Tech Craft* (1px hairline borders, zero heavy shadows), token warna semantik 5 status, dan aturan tipografi `font-mono tabular-nums`.
3. **`prisma/schema.prisma`** — Sumber kebenaran tertinggi untuk nama model, nama kolom, enum, tipe data, dan relasi database.

### Aturan Sinkronisasi Schema-First (Anti-Halusinasi Field)
- **DILARANG** mengarang field database, nilai enum, atau fitur tambahan di luar `PRD.md` dan `prisma/schema.prisma`.
- Selalu gunakan nama field eksak yang didefinisikan di `prisma/schema.prisma` saat menulis query Prisma, Zod schema, maupun komponen UI:
  - `Role`: `WARGA | PETUGAS | ADMIN`
  - `ReportStatus`: `SUBMITTED | VERIFIED | IN_PROGRESS | RESOLVED | REJECTED`
  - `User`: `id`, `name`, `email`, `passwordHash`, `role`, `phone` (relasi: `reportsCreated`, `reportsHandled`, `auditLogs`).
  - `Category`: `id`, `name`, `slug`, `description`, `icon`, `isActive`.
  - `District`: `id`, `name`, `code`, `centerLat`, `centerLng`, `isActive`.
  - `Report`: `id`, `ticketNumber`, `title`, `description`, `status`, `latitude`, `longitude`, `addressDetail`, `evidenceImageUrl`, `resolutionImageUrl`, `resolutionNote`, `rejectionReason`, `reporterId`, `assignedOfficerId`, `categoryId`, `districtId`, `verifiedAt`, `inProgressAt`, `resolvedAt`, `rejectedAt`, `createdAt`, `updatedAt`.
  - `AuditLog`: `id`, `reportId`, `actorId`, `action`, `previousStatus`, `newStatus`, `note`, `createdAt`.
- Apabila terdapat perbedaan penamaan kecil antara draf teks `PRD.md` dan `prisma/schema.prisma` (mis. `addressDetail` vs `address`, `evidenceImageUrl` vs `reportImageUrl`, `User.name` vs `fullName`, `Category.icon` vs `iconName`), **`prisma/schema.prisma` selalu menjadi otoritas final pada level kode**.

---

## 2. TypeScript & Next.js App Router Discipline

### 2.1 Strict TypeScript Enforcement
- Konfigurasi `"strict": true` di `tsconfig.json` bersifat permanen dan tidak boleh dilonggarkan.
- **DILARANG KERAS** menggunakan `any`, `@ts-ignore`, `@ts-expect-error`, atau *double casting* tidak aman (`as unknown as ...`) pada logika bisnis.
- Seluruh tipe data wajib diturunkan dari:
  - Tipe bawaan `@prisma/client` (`Role`, `ReportStatus`, `Prisma.ReportGetPayload<...>`).
  - Inferensi skema Zod (`z.infer<typeof schema>`).
  - Augmentasi modul Auth.js di `src/types/next-auth.d.ts`.

### 2.2 React Server Components (RSC) by Default
- Semua berkas `page.tsx` dan `layout.tsx` **WAJIB** berbentuk React Server Components secara default untuk mengeksekusi query Prisma secara langsung dan aman di sisi server.
- Direktif `"use client"` **HANYA** diizinkan pada komponen daun (*leaf interactive components*): formulir (`react-hook-form`), dialog/modal aksi, komponen peta Leaflet, grafik Recharts, filter interaktif, dan kontrol toggle Sidebar.
- Jangan pernah meneruskan objek `Date` non-serializable atau field sensitif (`passwordHash`) dari Server Component ke Client Component tanpa serialisasi/seleksi eksplisit (`select` / `omit`).

### 2.3 Clean Architecture & Folder Boundaries
Pertahankan batas tanggung jawab direktori berikut tanpa mencampuradukkan *concern*:

| Direktori | Tanggung Jawab Eksklusif | Larangan |
| :--- | :--- | :--- |
| `src/app/*` | Rute halaman (`page.tsx`), `layout.tsx`, `loading.tsx`, dan *Route Handlers* minimal (`/api/auth/*`, `/api/upload`). | Jangan meletakkan logika validasi FSM atau utilitas kompleks langsung di dalam `page.tsx`. |
| `src/actions/*` | Next.js Server Actions (`"use server"`) untuk seluruh mutasi data (`auth-actions.ts`, `report-actions.ts`, `master-data-actions.ts`). | Jangan mengekspor helper non-async atau melewatkan `requireRole()` & Zod validation. |
| `src/components/ui/*` | Primitif komponen `shadcn/ui` yang dapat digunakan ulang (`button`, `card`, `dialog`, `sheet`, `badge`, `table`, `skeleton`, dll.). | Jangan mengimpor Prisma, Auth, atau logika domain CivicCare di sini. |
| `src/components/layout/*` | Unified Dashboard Shell (`AppSidebar`, `DashboardHeader`, `DynamicBreadcrumb`, `PublicNavbar`). | Jangan membuat layout sidebar terpisah/berbeda gaya antar peran. |
| `src/components/maps/*` | Komponen peta Leaflet yang terisolasi dan aman SSR (`*MapClient.tsx` + wrapper `next/dynamic`). | Jangan pernah mengimpor `leaflet` di luar direktori ini. |
| `src/lib/*` | Prisma singleton (`prisma.ts`), Auth guards (`auth-guard.ts`), layanan unggah berkas (`upload.ts`), skema Zod (`validations/*`), dan mesin status FSM (`ticket-fsm.ts`). | Jangan meletakkan JSX komponen UI di dalam `src/lib/*`. |

---

## 3. UI & Design Consistency Guardrails

Setiap halaman dan komponen **WAJIB** mematuhi `DESIGN_SYSTEM.md` (*Familiar Shadcn UX Ergonomics, Elevated Swiss-Tech Craft*):

1. **Unified Dashboard Shell:** Seluruh rute `/warga/*`, `/petugas/*`, dan `/admin/*` wajib dibungkus dalam **Unified Shadcn Collapsible Sidebar Shell** (`w-60` expanded / `w-16` collapsed / mobile `Sheet`) dengan **Top Sticky Header** (`h-14`, `border-b border-zinc-200 bg-white/95 backdrop-blur`) berisi tombol toggle sidebar, *dynamic breadcrumb*, dan CTA kontekstual peran.
2. **Larangan Bayangan Berat & Gradien AI:**
   - **DILARANG** memakai `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl` pada kartu, KPI card, atau kontainer tabel. Gunakan batas tipis `1px` (`border border-zinc-200` / `border-zinc-200/80`) di atas kanvas `bg-zinc-50` dengan permukaan kartu `bg-white`.
   - **DILARANG** memakai gradien ungu/biru dekoratif, *glowing blobs*, atau *hero section* marketing berlebihan.
   - Patuhi disiplin radius: `rounded-lg` (kartu/panel/modal), `rounded-md` (tombol/input/menu), `rounded-full` (khusus titik status, avatar, dan *pill badge*).
3. **Konsistensi Token Semantik 5 Status:**
   Wajib memusatkan definisi warna status pada satu konstanta bersama (mis. `src/lib/status-config.ts`) yang digunakan serempak di `StatusBadge`, `StateMachineStepper`, pin `Leaflet`, dan grafik `Recharts`:
   - `SUBMITTED`: `bg-zinc-100 text-zinc-700 border-zinc-300` | Hex `#71717a`
   - `VERIFIED`: `bg-sky-50 text-sky-700 border-sky-200` | Hex `#0284c7`
   - `IN_PROGRESS`: `bg-amber-50 text-amber-800 border-amber-200` (dot `animate-pulse`) | Hex `#d97706`
   - `RESOLVED`: `bg-emerald-50 text-emerald-700 border-emerald-200` | Hex `#059669`
   - `REJECTED`: `bg-rose-50 text-rose-700 border-rose-200` | Hex `#e11d48`
4. **Wajib Monospace Telemetry (`font-mono tabular-nums`):**
   Selalu gunakan `font-mono tabular-nums` untuk nomor tiket (`CC-YYYYMMDD-XXXX`), koordinat GPS (`toFixed(6)`), angka & persentase KPI, timestamp audit log, counter antrean, dan indikator ukuran berkas.
5. **Bahasa Antarmuka (Bahasa Indonesia Natural):**
   Seluruh label UI, pesan error validasi Zod, tombol aksi, *empty state*, pesan dialog konfirmasi, dan notifikasi *toast* **WAJIB** ditulis dalam Bahasa Indonesia yang jelas, ringkas, dan natural.

---

## 4. Critical Leaflet & SSR Crash Prevention Rules

Pustaka `leaflet` mengakses objek global `window` dan `document` saat modul dimuat. Pelanggaran aturan berikut akan memecahkan `next build` dan SSR (`ReferenceError: window is not defined`):

1. **Larangan Impor Langsung:** **JANGAN PERNAH** mengimpor `leaflet`, `react-leaflet`, atau CSS-nya langsung di dalam Server Component maupun Client Component yang dirender secara sinkron oleh `page.tsx`.
2. **Pola Wajib `next/dynamic` Wrapper:** Setiap peta harus dipisah menjadi dua berkas di `src/components/maps/`:
   - `*-client.tsx` (`"use client"`): berisi implementasi `MapContainer`, `TileLayer`, `Marker`, `Popup`, dan `import "leaflet/dist/leaflet.css"`.
   - `*-map.tsx` (wrapper ekspor): memuat berkas client menggunakan:
     ```tsx
     const MapClient = dynamic(() => import("./xxx-client"), {
       ssr: false,
       loading: () => <MapSkeleton className="h-[380px]" />,
     });
     ```
     Tinggi skeleton (`h-[...]`) wajib persis sama dengan tinggi kontainer peta agar bebas *layout shift* (CLS).
3. **Custom `L.divIcon` SVG Pins (Larangan Default PNG Marker):**
   - **DILARANG** mengandalkan ikon marker PNG bawaan Leaflet (`marker-icon.png` / `marker-shadow.png`) yang sering rusak (404) saat *bundling* Next.js.
   - **WAJIB** membuat helper `createStatusPinIcon(status: ReportStatus)` menggunakan `L.divIcon` dengan SVG inline berwarna sesuai 5 hex status di `DESIGN_SYSTEM.md` (`#71717a`, `#0284c7`, `#d97706`, `#059669`, `#e11d48`).

---

## 5. Database, Finite State Machine (FSM) & Audit Trail Invariants

### 5.1 Singleton Prisma Client
- **SELALU** impor instance database melalui `import { prisma } from "@/lib/prisma"`.
- **DILARANG** menuliskan `new PrismaClient()` di dalam Server Actions, Route Handlers, atau Server Components (satu-satunya pengecualian adalah skrip CLI `prisma/seed.ts`).

### 5.2 Deterministic State Machine Guard (`src/lib/ticket-fsm.ts`)
Seluruh logika transisi status wajib dipusatkan di `src/lib/ticket-fsm.ts` dan dipanggil di sisi server sebelum menyentuh database:

| Status Asal | Status Tujuan yang Diizinkan | Role Diizinkan | Field Wajib | Timestamp Milestone |
| :--- | :--- | :--- | :--- | :--- |
| `SUBMITTED` | `VERIFIED` | `PETUGAS`, `ADMIN` | `note` (opsional / default) | `verifiedAt: new Date()` |
| `SUBMITTED` | `REJECTED` *(Terminal)* | `PETUGAS`, `ADMIN` | `rejectionReason` (`>= 10` karakter) | `rejectedAt: new Date()` |
| `VERIFIED` | `IN_PROGRESS` | `PETUGAS`, `ADMIN` | `note` (`>= 5` karakter) | `inProgressAt: new Date()` |
| `IN_PROGRESS` | `RESOLVED` *(Terminal)* | `PETUGAS`, `ADMIN` | `resolutionImageUrl` + `resolutionNote` (`>= 15` karakter) | `resolvedAt: new Date()` |
| `RESOLVED` | *(Tidak ada — Immutable)* | — | — | — |
| `REJECTED` | *(Tidak ada — Immutable)* | — | — | — |

- Percobaan lompatan status ilegal (mis. `SUBMITTED -> RESOLVED`, `VERIFIED -> REJECTED`) atau percobaan mengubah tiket `RESOLVED`/`REJECTED` **WAJIB** ditolak secara deterministik dengan pesan error Bahasa Indonesia dan kode status error yang jelas (`400`/`422` pada Route Handler atau `{ success: false, code: "INVALID_STATE_TRANSITION", error: "..." }` pada Server Action).

### 5.3 Atomic Prisma Transactions (`prisma.$transaction`)
- **SETIAP** pembuatan tiket baru (`createReportAction`) dan **SETIAP** perubahan status laporan (`verify`, `reject`, `startProgress`, `resolve`) **WAJIB** dibungkus dalam satu transaksi atomik `await prisma.$transaction(async (tx) => { ... })`.
- Di dalam transaksi transisi status:
  1. Baca ulang record terkini (`const report = await tx.report.findUnique({ where: { id } })`) untuk mencegah *race condition*.
  2. Validasi transisi menggunakan `assertValidTransition(report.status, targetStatus)`.
  3. Perbarui `tx.report.update(...)` beserta timestamp milestone yang sesuai (`verifiedAt`, `inProgressAt`, `resolvedAt`, atau `rejectedAt`) dan `assignedOfficerId`.
  4. Buat baris baru di `tx.auditLog.create(...)` dengan `reportId`, `actorId`, `action` (`"TICKET_CREATED"` atau `"STATUS_TRANSITION"`), `previousStatus`, `newStatus`, dan `note`.
- **DILARANG** menyediakan operasi `update` atau `delete` pada tabel `AuditLog`. Jejak audit bersifat *append-only* dan *immutable*.

---

## 6. Security, Defense-in-Depth RBAC & Local Upload Rules

### 6.1 Dual-Layer RBAC (Defense-in-Depth)
1. **Layer 1 (Edge Route Guard):** `src/middleware.ts` memproteksi prefix `/warga/*`, `/petugas/*`, dan `/admin/*` menggunakan `authConfig` yang *Edge-safe* (bebas impor Prisma/`bcryptjs`).
2. **Layer 2 (Server Execution Guard):** Setiap Server Component terproteksi, Server Action (`src/actions/*`), dan Route Handler (`src/app/api/*`) **WAJIB** memanggil `await requireRole([...])` dari `src/lib/auth-guard.ts` pada baris paling awal sebelum memproses input atau menyentuh database.
3. Untuk rute milik pribadi warga (mis. melihat atau membatasi kepemilikan jika diperlukan), selalu gunakan `session.user.id` dari sesi server—**jangan pernah** mempercayai `reporterId` atau `actorId` yang dikirim dari payload klien.

### 6.2 Dual Client-Server Zod Validation
- Seluruh skema validasi disimpan terpusat di `src/lib/validations/*` (mis. `auth.ts`, `report.ts`, `master-data.ts`).
- Skema yang sama persis **WAJIB** dipakai di sisi klien (`zodResolver(schema)` pada React Hook Form) **dan** dijalankan ulang dengan `schema.safeParse(input)` di dalam Server Action / Route Handler.

### 6.3 Local File Upload Security (`src/lib/upload.ts`)
- Direktori penyimpanan mutlak:
  - Bukti awal laporan warga: `public/uploads/reports/` (URL publik: `/uploads/reports/<uuid>.<ext>`).
  - Bukti penyelesaian petugas: `public/uploads/resolutions/` (URL publik: `/uploads/resolutions/<uuid>.<ext>`).
- **Validasi Server Wajib (Tidak Boleh Hanya di Klien):**
  1. **MIME Type Whitelist:** Hanya mengizinkan `image/jpeg`, `image/png`, dan `image/webp`. Tolak `.svg`, `.pdf`, `.gif`, `.exe`, atau tipe lain untuk unggahan pengguna.
  2. **Magic Bytes Check:** Verifikasi header biner awal `Buffer` (`FF D8 FF` untuk JPEG, `89 50 4E 47` untuk PNG, `52 49 46 46 ... 57 45 42 50` untuk WEBP) untuk mencegah pemalsuan ekstensi/MIME.
  3. **Batas Ukuran Mutlak:** Maksimal **`2MB` (`2_097_152` byte)**. Tolak berkas kosong (`0 byte`) maupun berkas `> 2_097_152` byte.
  4. **UUID Filename Sanitization (Anti-Path Traversal):** **JANGAN PERNAH** memakai `file.name` dari klien dalam *path* penyimpanan. Selalu bentuk nama baru dengan `crypto.randomUUID()` + ekstensi yang dipetakan dari MIME tervalidasi (`.jpg`, `.png`, `.webp`) dan pastikan *resolved path* berada di dalam direktori target.

---

## 7. Out-of-Scope MVP Guardrails (Strictly Forbidden)

Untuk mencegah *scope creep* dan menjaga stabilitas build MVP, AI Coding Agent **DILARANG KERAS** memasang dependensi atau menulis kode untuk fitur-fitur berikut:

- **NO Real-Time Chat / WebSockets:** Dilarang menginstal `socket.io`, `ws`, `pusher`, atau membangun fitur chat/komentar dua arah antar warga dan petugas.
- **NO Payment Gateways / Billing:** Dilarang mengintegrasikan Stripe, Midtrans, Xendit, donasi, atau pembayaran denda administratif.
- **NO External Notification Gateways:** Dilarang mengintegrasikan SMS, WhatsApp API (Twilio, Fonnte, Meta Cloud API), FCM Push Notification, atau server SMTP eksternal.
- **NO External Cloud Storage SDKs:** Dilarang menginstal AWS S3 SDK, Cloudinary, Supabase Storage, atau UploadThing. Penyimpanan gambar **100% lokal** di `public/uploads/`.
- **NO Native Mobile Code:** Dilarang membuat proyek atau berkas React Native, Flutter, iOS, atau Android.

---

## 8. Phase Completion & Verification Gate

Setiap kali AI Coding Agent menyelesaikan sebuah fase atau fitur utama, fase tersebut **BELUM BOLEH** dinyatakan selesai sebelum melewati gerbang verifikasi berikut secara berurutan:

1. **TypeScript Zero-Error Check:**
   Jalankan `npx tsc --noEmit` dan pastikan keluar dengan status `0` (nol error, nol penggunaan `any` / `@ts-ignore`).
2. **Prisma Integrity Check (bila menyentuh skema/database):**
   Jalankan `npx prisma validate` dan `npx prisma generate`.
3. **Import & SSR Safety Audit:**
   Pastikan tidak ada impor rusak (*broken imports*), tidak ada impor `leaflet` langsung di luar dynamic `ssr: false` wrapper, dan tidak ada `new PrismaClient()` di luar `src/lib/prisma.ts` / `prisma/seed.ts`.
4. **Build Verification (terutama di akhir fase UI/route baru):**
   Verifikasi `npm run build` berjalan bersih tanpa error kompilasi Next.js atau *SSR hydration crash*.
5. **Structured Completion Summary:**
   Sebelum menutup respons, rangkum secara ringkas dan transparan:
   - Daftar seluruh berkas yang dibuat atau dimodifikasi (dengan tautan clickable).
   - Hasil eksekusi perintah verifikasi (`npx tsc --noEmit`, dll.).
   - Konfirmasi pemenuhan aturan RBAC, FSM, Audit Trail, dan Design System pada fase tersebut.
