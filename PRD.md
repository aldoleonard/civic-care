# Product Requirements Document (PRD): CivicCare
**Spatial Public Service Complaint & Surveillance Platform**

| Atribut Dokumen | Detail Spesifikasi |
| :--- | :--- |
| **Nama Produk** | **CivicCare** |
| **Tagline** | *Transparent Geospatial Citizen Reporting & Real-Time Public Infrastructure Command Center* |
| **Versi Dokumen** | `1.0.0-MVP` (Execution-Ready Engineering Blueprint) |
| **Status** | Approved for Implementation |
| **Peran Penulis** | Principal Product Manager & Lead Software Architect |
| **Target Implementasi** | Full-Stack Web Application (Next.js App Router, TypeScript `strict: true`, PostgreSQL, Prisma, Auth.js v5, Leaflet, Recharts) |
| **Bahasa Antarmuka** | Bahasa Indonesia (UI/UX & Konten Publik) / Bahasa Inggris (Kode Sumber, Skema Database, & API) |

---

## 1. Executive Summary & Product Overview

### 1.1 Identitas Produk & Visi Strategis
**CivicCare** adalah platform web *civic-tech* terintegrasi yang dirancang untuk menjembatani pelaporan masalah infrastruktur publik berbasis geospasial oleh warga, pelacakan penyelesaian laporan secara transparan, manajemen antrean kerja petugas lapangan (*field officer dispatch queue*), serta pemantauan analitik dan pengawasan (*surveillance*) waktu nyata bagi jajaran administrator pemerintah daerah.

Secara rekayasa perangkat lunak (*software engineering*), CivicCare dibangun khusus sebagai **karya portofolio Full-Stack unggulan (*Flagship Portfolio*)** yang mendemonstrasikan kematangan arsitektur tingkat produksi, meliputi:
1. **Strict Role-Based Access Control (RBAC):** Isolasi hak akses berlapis pada level *Next.js Edge Middleware*, *Server Components*, dan *Server Actions / Route Handlers*.
2. **Deterministic Finite-State Machine (FSM):** Alur hidup tiket laporan (*ticket lifecycle*) yang dikunci secara matematis untuk mencegah lompatan status ilegal (*invalid state jumps*) atau mutasi pada tiket yang sudah berstatus terminal.
3. **Immutable Transactional Audit Trail:** Setiap perubahan status wajib dieksekusi di dalam transaksi database atomik (`prisma.$transaction`) yang secara otomatis mencatat jejak audit permanen (*who, what, when, previous state, new state, notes*).
4. **Interactive Spatial Visualization:** Pemetaan titik koordinat presisi (`latitude` & `longitude`) menggunakan Leaflet dan OpenStreetMap yang dirender secara *SSR-safe* di sisi klien.
5. **1-Click Recruiter Demo Onboarding:** Fitur autentikasi instan tanpa ketik (*zero-friction evaluation*) pada halaman `/login` yang memungkinkan perekrut atau penguji beralih peran (`WARGA`, `PETUGAS`, `ADMIN`) dalam satu klik.

---

### 1.2 Ringkasan Arsitektur Sistem Tingkat Tinggi (*High-Level Architecture*)

```
+-----------------------------------------------------------------------------------+
|                                CLIENT BROWSER LAYER                               |
|  - Next.js App Router Client Components (React 19 / TypeScript strict: true)      |
|  - React Hook Form + Shared Zod Validation Schemas                                |
|  - Dynamic Client-Only Leaflet Map Engine (next/dynamic, ssr: false)              |
|  - Recharts Responsive Analytics & shadcn/ui + Tailwind CSS (Slate/Zinc Theme)    |
+-----------------------------------------+-----------------------------------------+
                                          | HTTPS / Server Actions / Multipart Form
                                          v
+-----------------------------------------------------------------------------------+
|                        NEXT.JS EDGE & SERVER RUNTIME LAYER                        |
|  1. Middleware Guard (middleware.ts):                                             |
|     - Injeksi sesi JWT Auth.js v5 & Pengecekan Matriks RBAC per Prefix Rute       |
|  2. Application Layer (Server Actions & Route Handlers):                          |
|     - Re-verifikasi sesi & role pengguna (Defense-in-Depth)                       |
|     - Validasi payload dengan skema Zod yang identik dengan klien                 |
|     - Deterministic FSM Validator (Validasi transisi status laporan)              |
|     - Local File Storage Service (Validasi MIME & <= 2MB, UUID Sanitization)      |
+--------------------+-----------------------------------------+--------------------+
                     | Prisma Client ($transaction)            | Stream Write (fs/promises)
                     v                                         v
+----------------------------------------+   +--------------------------------------+
|      DATA PERSISTENCE LAYER (DOCKER)   |   |     LOCAL FILESYSTEM STORAGE         |
|  - PostgreSQL 16 Container             |   |  - /public/uploads/reports/*.webp    |
|  - Tabel: User, Category, District,    |   |  - /public/uploads/resolutions/*.png |
|    Report, AuditLog                    |   |  - Maksimal 2MB (2.097.152 byte)     |
+----------------------------------------+   +--------------------------------------+
```

### 1.3 Mandatory Tech Stack (Batasan Teknis Mutlak)
Seluruh implementasi kode pada tahap pembangunan aplikasi **WAJIB** mematuhi spesifikasi teknologi berikut tanpa pengecualian:
- **Framework Utama:** Next.js (App Router) dengan TypeScript mode ketat (`"strict": true` pada `tsconfig.json`, tanpa penggunaan tipe `any` implisit maupun eksplisit).
- **UI & Styling:** Tailwind CSS + komponen `shadcn/ui` + ikonografi `lucide-react`.
- **Database & ORM:** PostgreSQL 16 (dijalankan di dalam kontainer Docker melalui `docker-compose.yml`) + Prisma ORM.
- **Autentikasi & Otorisasi:** Auth.js (NextAuth v5) dengan *Credentials Provider* (`bcryptjs` untuk *hashing* kata sandi), strategi sesi JWT yang diperkaya dengan atribut `id` dan `role`, serta proteksi rute di `middleware.ts`.
- **Validasi Skema:** `zod` (skema tunggal di `src/lib/validations/` yang digunakan bersama oleh `react-hook-form` di sisi klien dan *Server Actions* / *Route Handlers* di sisi server).
- **Mesin Geospasial:** `leaflet`, `react-leaflet`, dan `@types/leaflet` dengan *tile layer* OpenStreetMap (OSM) standar, dimuat menggunakan `next/dynamic` dengan opsi `{ ssr: false }`.
- **Analitik & Visualisasi Data:** `recharts` (menggunakan `ResponsiveContainer`, `BarChart`, `PieChart` / `Cell`, `Tooltip`, dan `Legend`).
- **Penyimpanan Berkas Lokal (*File Storage*):** Penyimpanan langsung pada *filesystem* lokal di direktori `public/uploads/reports/` (foto bukti awal warga) dan `public/uploads/resolutions/` (foto bukti penyelesaian petugas). Wajib memvalidasi tipe MIME di sisi server (`image/jpeg`, `image/png`, `image/webp`) dan ukuran berkas maksimal **2MB (`2_097_152` byte)**.

### 1.4 Filosofi Desain UI/UX: *Clean Civic Tech & Modern Command Center*
Antarmuka CivicCare menghindari tampilan *template* generik dan mengadopsi arah visual **Clean Civic Tech & Modern Command Center**:
- **Palet Dasar & Kontras Tinggi:** Menggunakan skala warna netral dingin `Slate` / `Zinc` (`bg-slate-50` untuk latar belakang halaman publik/warga, `bg-white` dengan *border* tegas `border-slate-200` untuk kartu data, serta aksen utama `slate-900` dan `blue-600` untuk otoritas layanan publik).
- **Kepadatan Informasi Terstruktur (*Structured Density*):** Dashboard petugas dan admin menampilkan metrik operasional, filter cepat, koordinat monospasi (`font-mono`), dan lencana status (*status badges*) yang jelas tanpa ruang kosong berlebihan.
- **Token Warna Semantik Status Tiket:**
  - `SUBMITTED` (Menunggu Verifikasi): *Amber / Warning* (`bg-amber-100 text-amber-800 border-amber-300`)
  - `VERIFIED` (Terverifikasi): *Blue / Info* (`bg-blue-100 text-blue-800 border-blue-300`)
  - `IN_PROGRESS` (Dalam Pengerjaan): *Indigo / Active* (`bg-indigo-100 text-indigo-800 border-indigo-300`)
  - `RESOLVED` (Selesai Ditangani): *Emerald / Success* (`bg-emerald-100 text-emerald-800 border-emerald-300`)
  - `REJECTED` (Ditolak): *Rose / Destructive* (`bg-rose-100 text-rose-800 border-rose-300`)

---

## 2. Target Personas & Comprehensive RBAC Matrix

### 2.1 Profil Persona Pengguna

#### 1. `WARGA` — Pelapor & Pengawas Komunitas (*Citizen Reporter*)
- **Profil:** Masyarakat umum yang menemukan kerusakan fasilitas atau infrastruktur publik di lingkungan sekitar (jalan berlubang, lampu jalan mati, tumpukan sampah liar, saluran drainase tersumbat).
- **Tujuan Utama (*Goals*):**
  - Melaporkan titik lokasi masalah secara akurat menggunakan pin peta interaktif dan unggahan foto bukti.
  - Memantau perkembangan penanganan laporan secara transparan dari waktu ke waktu (*audit timeline*) beserta bukti foto penyelesaian dari petugas.
- **Kendala (*Pain Points*):** Birokrasi pelaporan konvensional yang rumit, ketidakjelasan tindak lanjut laporan, dan kesulitan mendeskripsikan lokasi tepat tanpa titik koordinat peta.
- **Alur Kerja Utama:** Login -> Buat Laporan Baru (Pin Lokasi + Unggah Foto) -> Pantau Riwayat & Lini Masa Tiket Pribadi -> Jelajahi Peta Publik.

#### 2. `PETUGAS` — Petugas Operasional Lapangan (*Field Officer*)
- **Profil:** Staf teknis dinas terkait (Dinas PU, Dinas Kebersihan, Dishub) yang bertugas memverifikasi laporan masuk dan mengeksekusi perbaikan di lapangan.
- **Tujuan Utama (*Goals*):**
  - Menyaring laporan yang valid (`VERIFIED`) dari laporan spam/tidak relevan (`REJECTED` dengan alasan jelas).
  - Mengelola antrean tugas berdasarkan wilayah (*District*) dan kategori kerusakan.
  - Mengunggah bukti foto hasil perbaikan dan catatan tindakan saat mengubah status menjadi `RESOLVED`.
- **Kendala (*Pain Points*):** Laporan tanpa titik koordinat yang presisi, duplikasi laporan fiktif, serta antarmuka yang sulit diakses melalui perangkat layar kecil (*mobile viewport*) saat berada di lapangan.
- **Alur Kerja Utama:** Login -> Buka Antrean Tugas (`/petugas/queue`) -> Tinjau Detail & Lokasi Peta -> Verifikasi atau Tolak Laporan -> Mulai Pengerjaan (`IN_PROGRESS`) -> Unggah Bukti Penyelesaian (`RESOLVED`).

#### 3. `ADMIN` — Supervisor Eksekutif & Analis Sistem (*Supervisor & Analyst*)
- **Profil:** Kepala Pusat Kendali Kota (*Command Center Supervisor*) atau Analis Kebijakan Publik yang memantau kinerja penanganan pengaduan secara makro dan mengelola data referensi sistem.
- **Tujuan Utama (*Goals*):**
  - Memantau indikator kinerja utama (Total Laporan, Persentase Penyelesaian / *Resolution Rate*, Rata-rata Waktu Penyelesaian) secara waktu nyata.
  - Menganalisis distribusi masalah berdasarkan kategori dan wilayah (kecamatan) melalui grafik Recharts dan peta sebaran multi-status.
  - Mengelola data master (`Category` dan `District`) serta menginspeksi tabel `AuditLog` global untuk akuntabilitas operasional.
- **Kendala (*Pain Points*):** Kurangnya visibilitas terhadap *bottleneck* penanganan laporan di wilayah tertentu dan ketiadaan jejak audit yang tahan manipulasi (*tamper-evident*).
- **Alur Kerja Utama:** Login -> Pantau Executive Surveillance Dashboard (`/admin/dashboard`) -> Kelola Data Master Kategori & Wilayah (`/admin/master-data`) -> Audit Log Aktivitas Sistem (`/admin/audit-logs`).

---

### 2.2 Comprehensive RBAC Permission Matrix

Matriks di bawah ini mendefinisikan aturan akses eksplisit (`ALLOW` / `DENY`) yang wajib ditegakkan secara serempak pada **Next.js Middleware (`src/middleware.ts`)**, **Server Component Page Guards**, dan **Server Actions / API Route Handlers**.

| Route Path / Server Action / Endpoint | Deskripsi Fitur / Modul | `PUBLIC` (Unauthenticated) | `WARGA` | `PETUGAS` | `ADMIN` | Perilaku Saat `DENY` (Redirect / HTTP Status) |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `GET /` | Landing Page & Peta Sebaran Publik Interaktif | `ALLOW` | `ALLOW` | `ALLOW` | `ALLOW` | N/A |
| `GET /reports/[id]` | Halaman Detail Laporan Publik & Lini Masa Audit | `ALLOW` | `ALLOW` | `ALLOW` | `ALLOW` | `404 Not Found` jika ID tidak ditemukan |
| `GET /login` | Halaman Autentikasi & 1-Click Demo Login | `ALLOW` | `DENY`* | `DENY`* | `DENY`* | *Redirect otomatis ke dashboard sesuai `role` aktif |
| `GET /register` | Halaman Pendaftaran Akun Warga Baru | `ALLOW` | `DENY`* | `DENY`* | `DENY`* | *Redirect otomatis ke dashboard sesuai `role` aktif |
| `GET /warga/dashboard` | Dashboard Laporan Saya & Statistik Pribadi Warga | `DENY` | `ALLOW` | `DENY` | `DENY` | Unauth -> `/login`; Wrong Role -> `403` / Home Role |
| `GET /warga/reports/new` | Formulir Buat Laporan Geospasial Baru | `DENY` | `ALLOW` | `DENY` | `DENY` | Unauth -> `/login`; Wrong Role -> `403` / Home Role |
| `GET /petugas/dashboard` | Ringkasan Beban Kerja & Antrean Prioritas Petugas | `DENY` | `DENY` | `ALLOW` | `ALLOW` | Unauth -> `/login`; `WARGA` -> `403 Forbidden` |
| `GET /petugas/queue` | Tabel Antrean Verifikasi & Penyelesaian Tiket | `DENY` | `DENY` | `ALLOW` | `ALLOW` | Unauth -> `/login`; `WARGA` -> `403 Forbidden` |
| `GET /admin/dashboard` | Executive Surveillance Command Center (KPI, Charts, Map) | `DENY` | `DENY` | `DENY` | `ALLOW` | Unauth -> `/login`; Non-Admin -> `403 Forbidden` |
| `GET /admin/master-data` | Manajemen CRUD Master `Category` & `District` | `DENY` | `DENY` | `DENY` | `ALLOW` | Unauth -> `/login`; Non-Admin -> `403 Forbidden` |
| `GET /admin/audit-logs` | Tabel Inspeksi Global `AuditLog` (Immutable Trail) | `DENY` | `DENY` | `DENY` | `ALLOW` | Unauth -> `/login`; Non-Admin -> `403 Forbidden` |
| `POST /api/upload` (atau Action `uploadFileAction`) | Unggah Berkas Bukti (`reports` / `resolutions`) | `DENY` | `ALLOW` (hanya `reports`) | `ALLOW` (hanya `resolutions`) | `ALLOW` (semua) | `401 Unauthorized` atau `403 Forbidden` |
| `Action: createReportAction` | Mutasi Pembuatan Tiket Baru (`SUBMITTED`) + AuditLog | `DENY` | `ALLOW` | `DENY` | `DENY` | `401 Unauthorized` atau `403 Forbidden` |
| `Action: verifyReportAction` | Transisi `SUBMITTED` -> `VERIFIED` + AuditLog | `DENY` | `DENY` | `ALLOW` | `ALLOW` | `401 Unauthorized` atau `403 Forbidden` |
| `Action: rejectReportAction` | Transisi `SUBMITTED` -> `REJECTED` (wajib alasan) + AuditLog | `DENY` | `DENY` | `ALLOW` | `ALLOW` | `401 Unauthorized` atau `403 Forbidden` |
| `Action: startProgressAction` | Transisi `VERIFIED` -> `IN_PROGRESS` + AuditLog | `DENY` | `DENY` | `ALLOW` | `ALLOW` | `401 Unauthorized` atau `403 Forbidden` |
| `Action: resolveReportAction` | Transisi `IN_PROGRESS` -> `RESOLVED` (wajib foto+catatan) | `DENY` | `DENY` | `ALLOW` | `ALLOW` | `401 Unauthorized` atau `403 Forbidden` |
| `Action: upsertCategoryAction` / `toggleCategoryAction` | Buat / Ubah / Nonaktifkan Master Kategori | `DENY` | `DENY` | `DENY` | `ALLOW` | `401 Unauthorized` atau `403 Forbidden` |
| `Action: upsertDistrictAction` / `toggleDistrictAction` | Buat / Ubah / Nonaktifkan Master Wilayah (District) | `DENY` | `DENY` | `DENY` | `ALLOW` | `401 Unauthorized` atau `403 Forbidden` |

---

## 3. Core User Flows & State Machine Specification

### 3.1 Alur Pengguna End-to-End (*Step-by-Step User Journeys*)

#### Alur 1: 1-Click Recruiter Onboarding & Role Switching Flow
1. Perekrut atau penguji membuka aplikasi dan mengklik tombol **"Masuk / Demo Akses"** menuju halaman `/login`.
2. Di halaman `/login`, di atas atau di samping formulir login standar, terdapat panel khusus **"Akses Evaluasi Instan (1-Click Recruiter Demo)"** yang menampilkan 3 tombol aksi dengan indikator peran yang jelas:
   - **"Login instan: Warga"** (`warga@civiccare.id`)
   - **"Login instan: Petugas"** (`petugas@civiccare.id`)
   - **"Login instan: Admin"** (`admin@civiccare.id`)
3. Saat pengguna mengklik salah satu tombol (misal: **"Login instan: Petugas"**):
   - Klien menampilkan indikator *loading spinner* pada tombol tersebut dan menonaktifkan ketiga tombol demo lainnya untuk mencegah *double-submission*.
   - Sistem memanggil fungsi `signIn("credentials", { email: "petugas@civiccare.id", password: "Password123!", redirect: false })`.
   - Setelah sesi JWT berhasil dibuat, sistem mengarahkan (*redirect*) pengguna secara otomatis ke rute default peran tersebut:
     - `WARGA` -> `/warga/dashboard`
     - `PETUGAS` -> `/petugas/queue`
     - `ADMIN` -> `/admin/dashboard`
4. Di bilah navigasi atas (*Top Navbar*), pengguna dapat melihat lencana peran aktif (`WARGA` / `PETUGAS` / `ADMIN`) dan tombol **"Keluar (Logout)"** yang langsung mengembalikan pengguna ke `/login` untuk mencoba peran lainnya dalam hitungan detik.

#### Alur 2: Citizen Geospatial Ticket Submission Flow (`WARGA`)
1. Pengguna dengan peran `WARGA` membuka `/warga/reports/new`.
2. Pengguna mengisi atribut laporan:
   - **Judul Laporan (`title`):** teks ringkas (10–120 karakter).
   - **Kategori Infrastruktur (`categoryId`):** memilih dari *dropdown* `Category` yang aktif.
   - **Wilayah / Kecamatan (`districtId`):** memilih dari *dropdown* `District` yang aktif.
   - **Alamat / Patokan Lokasi (`address`):** deskripsi teks lokasi (10–255 karakter).
   - **Deskripsi Detail Masalah (`description`):** penjelasan lengkap kondisi kerusakan (20–2000 karakter).
3. Pengguna menentukan koordinat geospasial pada komponen **Interactive Leaflet Pin Picker**:
   - Pengguna dapat mengklik titik mana pun di atas peta OpenStreetMap atau menyeret (*drag*) marker pin, maupun menekan tombol **"Gunakan Lokasi Saya (GPS Browser)"**.
   - Input `latitude` dan `longitude` diperbarui secara reaktif dan ditampilkan dalam format monospasi (contoh: `Lat: -6.208763, Lng: 106.845599`).
4. Pengguna memilih berkas foto bukti awal (`reportImage`):
   - Klien memvalidasi bahwa berkas bertipe `image/jpeg`, `image/png`, atau `image/webp` dan berukuran maksimal `2MB` (`2.097.152` byte), lalu menampilkan pratinjau gambar (*image preview*).
5. Pengguna menekan tombol **"Kirim Laporan"**:
   - Berkas gambar diunggah dan divalidasi ulang di server, disimpan dengan nama unik berbasis UUID (`public/uploads/reports/<uuid>.<ext>`).
   - Server menjalankan transaksi database `prisma.$transaction`:
     1. Menyimpan baris baru di tabel `Report` dengan status awal `SUBMITTED` dan kode referensi unik (contoh: `CC-2026-XXXX`).
     2. Menyimpan baris pertama di tabel `AuditLog` (`previousStatus: null`, `newStatus: SUBMITTED`, `actorId: session.user.id`, `note: "Laporan berhasil dibuat oleh warga."`).
6. Pengguna diarahkan ke halaman detail tiket `/reports/[id]` dengan notifikasi *toast* sukses dan melihat lini masa (*timeline*) status laporan.

#### Alur 3: Field Officer Triage, Dispatch, & Resolution Flow (`PETUGAS`)
1. Pengguna dengan peran `PETUGAS` membuka `/petugas/queue`.
2. Petugas memfilter daftar laporan berdasarkan tab status (`SUBMITTED`, `VERIFIED`, `IN_PROGRESS`), wilayah (`District`), atau kategori (`Category`).
3. **Tahap Triase (`SUBMITTED`):** Petugas membuka detail tiket berstatus `SUBMITTED`, memeriksa foto bukti warga dan posisi pin di peta mini Leaflet:
   - **Opsi A — Verifikasi:** Petugas menekan tombol **"Verifikasi Laporan"**, menambahkan catatan opsional (atau default `"Laporan telah diverifikasi dan masuk antrean penanganan lapangan."`), lalu sistem mengeksekusi transaksi atomik mengubah status menjadi `VERIFIED` (`verifiedAt = now()`) dan mencatat `AuditLog`.
   - **Opsi B — Penolakan:** Petugas menekan tombol **"Tolak Laporan"**, memunculkan modal dialog yang mewajibkan pengisian alasan penolakan (`rejectionReason`, minimal 10 karakter). Setelah disubmit, sistem mengubah status menjadi `REJECTED` (`rejectedAt = now()`) dan mencatat `AuditLog`. Tiket terkunci secara permanen (*terminal state*).
4. **Tahap Pengerjaan (`VERIFIED` -> `IN_PROGRESS`):** Saat tim tiba di lokasi, petugas menekan tombol **"Mulai Pengerjaan Lapangan"**. Sistem mengubah status menjadi `IN_PROGRESS` (`inProgressAt = now()`) dan mencatat `AuditLog`.
5. **Tahap Penyelesaian (`IN_PROGRESS` -> `RESOLVED`):** Setelah perbaikan fisik selesai:
   - Petugas menekan tombol **"Selesaikan Laporan (Upload Bukti)"**.
   - Di dalam modal penyelesaian, petugas **wajib** mengunggah foto bukti hasil perbaikan (`resolutionImage`, MIME `image/jpeg|png|webp`, maks `2MB`) dan mengisi catatan tindakan penyelesaian (`resolutionNote`, minimal 15 karakter).
   - Server memvalidasi berkas, menyimpannya ke `public/uploads/resolutions/<uuid>.<ext>`, dan mengeksekusi `prisma.$transaction` untuk memperbarui `Report` (`status = RESOLVED`, `resolutionImageUrl`, `resolutionNote`, `resolvedAt = now()`, `assignedOfficerId = session.user.id`) serta menulis entri `AuditLog` terakhir. Tiket kini berstatus terminal `RESOLVED`.

#### Alur 4: Admin Surveillance, Master Data Management, & Audit Inspection Flow (`ADMIN`)
1. Pengguna dengan peran `ADMIN` masuk ke `/admin/dashboard` (*Executive Surveillance Command Center*).
2. Admin meninjau **4 Kartu KPI Utama**:
   - **Total Laporan Masuk** (seluruh tiket di sistem).
   - **Tingkat Penyelesaian (*Resolution Rate %*)** (`(Jumlah RESOLVED / Total Laporan Non-Rejected) * 100`).
   - **Rata-rata Waktu Penyelesaian (*Avg Resolution Time*)** (rata-rata selisih jam antara `createdAt` dan `resolvedAt` untuk tiket `RESOLVED`).
   - **Laporan Aktif Menunggu Tindakan** (akumulasi tiket `SUBMITTED` + `VERIFIED` + `IN_PROGRESS`).
3. Admin menganalisis grafik **Recharts**:
   - *Bar Chart* distribusi jumlah laporan per `Category` (dengan rincian status).
   - *Bar / Composed Chart* perbandingan volume laporan per `District` (Wilayah).
   - *Pie / Donut Chart* proporsi 5 status tiket.
4. Admin berinteraksi dengan **Peta Surveillance Multi-Status**, memfilter marker di atas peta berdasarkan status atau wilayah untuk mengidentifikasi klaster masalah (*hotspot*).
5. Admin membuka `/admin/master-data` untuk menambah atau mengubah nama/kode `Category` dan `District`, serta membuka `/admin/audit-logs` untuk memeriksa catatan kronologis seluruh perubahan status di sistem.

---

### 3.2 Spesifikasi Deterministic Finite-State Machine (FSM)

#### Diagram State Machine (Mermaid)
```mermaid
stateDiagram-v2
    [*] --> SUBMITTED : WARGA membuat laporan baru\n(createReportAction)

    SUBMITTED --> VERIFIED : PETUGAS / ADMIN memverifikasi\n(verifyReportAction)
    SUBMITTED --> REJECTED : PETUGAS / ADMIN menolak\n[Wajib: rejectionReason >= 10 kar]\n(rejectReportAction)

    VERIFIED --> IN_PROGRESS : PETUGAS / ADMIN memulai pengerjaan\n(startProgressAction)

    IN_PROGRESS --> RESOLVED : PETUGAS / ADMIN menyelesaikan\n[Wajib: resolutionImageUrl + resolutionNote >= 15 kar]\n(resolveReportAction)

    REJECTED --> [*] : Terminal State (Immutable)
    RESOLVED --> [*] : Terminal State (Immutable)
```

#### Diagram Alur State Machine (ASCII Representation)
```
                                         +--------------------+
                                         |     [ CREATED ]    |
                                         +---------+----------+
                                                   |
                                      (WARGA: createReportAction)
                                                   |
                                                   v
                                         +--------------------+
                                         |     SUBMITTED      |
                                         +----+----------+----+
                                              |          |
             (PETUGAS/ADMIN: verifyReport)    |          |   (PETUGAS/ADMIN: rejectReport)
                                              |          |   [Mandatory: rejectionReason]
                                              v          v
                                   +--------------+  +--------------------+
                                   |   VERIFIED   |  |  REJECTED (FINAL)  |
                                   +------+-------+  +--------------------+
                                          |
           (PETUGAS/ADMIN: startProgress) |
                                          v
                                   +--------------+
                                   | IN_PROGRESS  |
                                   +------+-------+
                                          |
           (PETUGAS/ADMIN: resolveReport) |
          [Mandatory: resolutionImageUrl  |
                  & resolutionNote]       v
                                   +--------------------+
                                   |  RESOLVED (FINAL)  |
                                   +--------------------+
```

#### Tabel Aturan Transisi Status (*State Transition Rules Table*)

Setiap percobaan mutasi status di luar baris yang tercantum pada tabel di bawah ini (misalnya `SUBMITTED` -> `RESOLVED`, `VERIFIED` -> `REJECTED`, atau perubahan apa pun dari `RESOLVED` / `REJECTED`) **WAJIB** ditolak oleh fungsi validator FSM server dengan respons HTTP `400 Bad Request` atau `422 Unprocessable Entity` (atau objek error terstruktur `{ success: false, code: "INVALID_STATE_TRANSITION", message: "..." }` pada Server Action).

| ID Transisi | Current State (`previousStatus`) | Next State (`newStatus`) | Role yang Diizinkan | Field Payload Wajib (`Required Payload`) | Efek Samping Transaksional (`prisma.$transaction`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TR-00` | `null` (Tiket Baru) | `SUBMITTED` | `WARGA` | `title`, `description`, `categoryId`, `districtId`, `address`, `latitude`, `longitude`, `reportImageUrl` | 1. Insert `Report` (`status: SUBMITTED`, `reporterId: user.id`).<br>2. Insert `AuditLog` (`previousStatus: null`, `newStatus: SUBMITTED`, `actorId: user.id`). |
| `TR-01` | `SUBMITTED` | `VERIFIED` | `PETUGAS`, `ADMIN` | `reportId`, `note` (opsional, default disediakan sistem) | 1. Update `Report` (`status: VERIFIED`, `verifiedAt: new Date()`, `assignedOfficerId: user.id`).<br>2. Insert `AuditLog` (`previousStatus: SUBMITTED`, `newStatus: VERIFIED`, `actorId: user.id`, `note`). |
| `TR-02` | `SUBMITTED` | `REJECTED` (Terminal) | `PETUGAS`, `ADMIN` | `reportId`, `rejectionReason` (wajib string `min(10)`, `max(500)`) | 1. Update `Report` (`status: REJECTED`, `rejectionReason`, `rejectedAt: new Date()`, `assignedOfficerId: user.id`).<br>2. Insert `AuditLog` (`previousStatus: SUBMITTED`, `newStatus: REJECTED`, `actorId: user.id`, `note: rejectionReason`). |
| `TR-03` | `VERIFIED` | `IN_PROGRESS` | `PETUGAS`, `ADMIN` | `reportId`, `note` (wajib string `min(5)`, `max(500)`) | 1. Update `Report` (`status: IN_PROGRESS`, `inProgressAt: new Date()`, `assignedOfficerId: user.id`).<br>2. Insert `AuditLog` (`previousStatus: VERIFIED`, `newStatus: IN_PROGRESS`, `actorId: user.id`, `note`). |
| `TR-04` | `IN_PROGRESS` | `RESOLVED` (Terminal) | `PETUGAS`, `ADMIN` | `reportId`, `resolutionImageUrl` (wajib path valid `/uploads/resolutions/...`), `resolutionNote` (wajib string `min(15)`, `max(1000)`) | 1. Update `Report` (`status: RESOLVED`, `resolutionImageUrl`, `resolutionNote`, `resolvedAt: new Date()`, `assignedOfficerId: user.id`).<br>2. Insert `AuditLog` (`previousStatus: IN_PROGRESS`, `newStatus: RESOLVED`, `actorId: user.id`, `note: resolutionNote`). |

---

## 4. Functional Requirements (User Stories & Gherkin Acceptance Criteria)

### 4.1 Modul Autentikasi & 1-Click Recruiter Onboarding (`AUTH`)

#### `FR-AUTH-01`: Autentikasi Kredensial & Manajemen Sesi RBAC
- **User Story:** Sebagai pengguna terdaftar (`WARGA`, `PETUGAS`, atau `ADMIN`), saya ingin masuk menggunakan alamat email dan kata sandi saya sehingga sistem dapat mengenali identitas serta mengarahkan saya ke ruang kerja yang sesuai dengan peran saya.
- **Input Validation Rules (Zod `loginSchema`):**
  - `email`: `z.string().trim().email("Format email tidak valid").max(150)`
  - `password`: `z.string().min(8, "Kata sandi minimal 8 karakter").max(100)`
- **Acceptance Criteria (Gherkin):**
  - **Given** pengguna belum terautentikasi dan berada di halaman `/login`
  - **When** pengguna memasukkan `email` dan `password` yang cocok dengan data di tabel `User` (diverifikasi dengan `bcrypt.compare`)
  - **Then** Auth.js v5 menerbitkan sesi JWT yang menyimpan `user.id`, `user.name`, `user.email`, dan `user.role`, serta mengarahkan pengguna ke `/warga/dashboard` (untuk `WARGA`), `/petugas/queue` (untuk `PETUGAS`), atau `/admin/dashboard` (untuk `ADMIN`).
  - **Negative Case:** **When** pengguna memasukkan email yang tidak terdaftar atau kata sandi yang salah, **Then** sistem mengembalikan pesan error `"Email atau kata sandi tidak valid"` tanpa membocorkan apakah email tersebut terdaftar di database.

#### `FR-AUTH-02`: 1-Click Instant Demo Login (Fitur Khusus Perekrut)
- **User Story:** Sebagai perekrut teknis (*technical recruiter*) atau penguji portofolio, saya ingin masuk ke akun demo `WARGA`, `PETUGAS`, atau `ADMIN` hanya dengan satu klik tombol di halaman `/login` tanpa harus mengetik email atau kata sandi secara manual.
- **Input Validation Rules (Zod `demoLoginSchema`):**
  - `demoRole`: `z.enum(["WARGA", "PETUGAS", "ADMIN"])`
- **Acceptance Criteria (Gherkin):**
  - **Given** penguji membuka halaman `/login`
  - **Then** halaman menampilkan 3 tombol eksplisit dengan teks persis:
    1. `"Login instan: Warga"`
    2. `"Login instan: Petugas"`
    3. `"Login instan: Admin"`
  - **When** penguji mengklik `"Login instan: Admin"`
  - **Then** sistem secara otomatis mengautentikasi akun `admin@civiccare.id` dan langsung mengarahkan penguji ke `/admin/dashboard` dalam waktu kurang dari 2 detik tanpa input papan ketik.
  - **When** penguji mengklik `"Login instan: Petugas"` atau `"Login instan: Warga"`, sistem mengautentikasi `petugas@civiccare.id` atau `warga@civiccare.id` dan mengarahkan ke dashboard masing-masing.

#### `FR-AUTH-03`: Registrasi Mandiri Akun Warga (`WARGA`)
- **User Story:** Sebagai warga baru, saya ingin mendaftarkan akun di halaman `/register` agar saya dapat membuat laporan pengaduan baru.
- **Input Validation Rules (Zod `registerSchema`):**
  - `fullName`: `z.string().trim().min(3, "Nama minimal 3 karakter").max(100)`
  - `email`: `z.string().trim().toLowerCase().email("Email tidak valid").max(150)`
  - `phone`: `z.string().trim().regex(/^[0-9+\-\s]{9,16}$/, "Nomor telepon tidak valid").optional().or(z.literal(""))`
  - `password`: `z.string().min(8, "Kata sandi minimal 8 karakter").max(100)`
- **Acceptance Criteria (Gherkin):**
  - **Given** pengguna berada di `/register`
  - **When** pengguna mengirimkan data valid dengan email yang belum terdaftar
  - **Then** sistem melakukan *hashing* kata sandi menggunakan `bcryptjs` (salt rounds: `10`), menyimpan pengguna baru dengan `role: "WARGA"` secara paksa (mengabaikan manipulasi input `role` dari klien), dan mengarahkan ke halaman `/login` atau langsung masuk ke `/warga/dashboard`.
  - **Negative Case:** **When** email sudah terdaftar di database, **Then** sistem menolak pendaftaran dengan status `409 Conflict` / pesan error `"Email sudah terdaftar di sistem"`.

---

### 4.2 Modul Portal Warga (`CIT`)

#### `FR-CIT-01`: Pembuatan Laporan Geospasial dengan Pin Peta & Bukti Foto
- **User Story:** Sebagai `WARGA`, saya ingin membuat laporan kerusakan fasilitas publik lengkap dengan foto bukti dan titik koordinat di peta interaktif agar petugas lapangan mengetahui lokasi dan kondisi masalah secara akurat.
- **Input Validation Rules (Zod `createReportSchema` & File Validator):**
  - `title`: `z.string().trim().min(10, "Judul laporan minimal 10 karakter").max(120, "Judul maksimal 120 karakter")`
  - `categoryId`: `z.string().cuid("Kategori wajib dipilih")`
  - `districtId`: `z.string().cuid("Wilayah/Kecamatan wajib dipilih")`
  - `address`: `z.string().trim().min(10, "Alamat/patokan minimal 10 karakter").max(255)`
  - `description`: `z.string().trim().min(20, "Deskripsi minimal 20 karakter").max(2000)`
  - `latitude`: `z.coerce.number().min(-11.0, "Koordinat berada di luar batas wilayah Indonesia").max(6.5, "Koordinat berada di luar batas wilayah Indonesia")`
  - `longitude`: `z.coerce.number().min(95.0, "Koordinat berada di luar batas wilayah Indonesia").max(141.5, "Koordinat berada di luar batas wilayah Indonesia")`
  - `reportImage`: Objek `File` wajib ada, `file.size <= 2_097_152` (2MB), dan `file.type` wajib termasuk dalam `["image/jpeg", "image/png", "image/webp"]`.
- **Acceptance Criteria (Gherkin):**
  - **Given** pengguna `WARGA` berada di halaman `/warga/reports/new`
  - **When** pengguna memilih titik pada peta Leaflet, mengisi seluruh kolom dengan benar, melampirkan berkas `.jpg`/`.png`/`.webp` berukuran `<= 2MB`, dan menekan tombol submit
  - **Then** berkas disimpan di `public/uploads/reports/<uuid>.<ext>`, entri `Report` baru dibuat dengan status `SUBMITTED` di dalam `prisma.$transaction` bersama entri awal `AuditLog`, dan pengguna dialihkan ke halaman detail tiket.
  - **Negative Case 1 (Ukuran Berkas > 2MB):** **When** pengguna mengunggah berkas berukuran `2.5MB`, **Then** validasi klien dan server menolak berkas dengan pesan `"Ukuran berkas maksimal adalah 2MB (2.097.152 byte)"` (HTTP `413` / `400`).
  - **Negative Case 2 (Tipe MIME Ilegal):** **When** pengguna mencoba mengunggah berkas `.pdf`, `.svg`, atau `.exe`, **Then** server menolak unggahan dengan pesan `"Format berkas tidak didukung. Gunakan JPEG, PNG, atau WEBP"` (HTTP `415` / `400`).
  - **Negative Case 3 (Koordinat Kosong):** **When** pengguna belum memilih titik di peta (`latitude` atau `longitude` kosong/NaN), **Then** formulir tidak dapat dikirim dan menampilkan pesan error di bawah komponen peta.

#### `FR-CIT-02`: Pelacakan Laporan Pribadi & Lini Masa Audit (`Audit Timeline`)
- **User Story:** Sebagai `WARGA`, saya ingin melihat daftar seluruh laporan yang pernah saya kirim beserta lini masa perubahan statusnya secara kronologis sehingga saya tahu perkembangan tindak lanjut dari petugas.
- **Input Validation Rules:**
  - Filter kueri opsional: `status` (`z.enum(["ALL", "SUBMITTED", "VERIFIED", "IN_PROGRESS", "RESOLVED", "REJECTED"]).optional()`).
- **Acceptance Criteria (Gherkin):**
  - **Given** pengguna `WARGA` membuka `/warga/dashboard`
  - **Then** sistem menampilkan ringkasan jumlah tiket milik warga tersebut (Total, Menunggu/Proses, Selesai, Ditolak) dan daftar tiket yang diurutkan dari yang terbaru (`createdAt DESC`).
  - **When** warga mengklik salah satu tiket menuju `/reports/[id]`
  - **Then** halaman menampilkan foto bukti awal, titik lokasi pada peta Leaflet, serta komponen **Vertical Audit Timeline** yang merender setiap baris `AuditLog` terkait tiket tersebut (lengkap dengan nama aktor, peran aktor, status baru, waktu kejadian, dan catatan/alasan), ditambah foto bukti penyelesaian (`resolutionImageUrl`) jika tiket berstatus `RESOLVED` atau alasan penolakan (`rejectionReason`) jika berstatus `REJECTED`.

---

### 4.3 Modul Peta Publik & Transparansi (`PUB`)

#### `FR-PUB-01`: Peta Eksplorasi Laporan Publik & Filter Spasial
- **User Story:** Sebagai pengunjung umum (`PUBLIC`) atau pengguna terdaftar, saya ingin melihat peta interaktif di halaman utama (`/`) yang menampilkan titik-titik laporan infrastruktur beserta status penanganannya sehingga tercipta transparansi layanan publik.
- **Input Validation Rules (Query Filter Schema):**
  - `categoryId`: `z.string().optional()`
  - `districtId`: `z.string().optional()`
  - `status`: `z.enum(["ALL", "SUBMITTED", "VERIFIED", "IN_PROGRESS", "RESOLVED", "REJECTED"]).optional()`
- **Acceptance Criteria (Gherkin):**
  - **Given** pengunjung mengakses halaman `/`
  - **Then** halaman merender peta Leaflet (menggunakan `next/dynamic` dengan `ssr: false` tanpa error *hydration*) yang menampilkan marker laporan beserta *popup* ringkas (Kode Tiket, Judul, Kategori, Wilayah, Lencana Status, dan tautan **"Lihat Detail & Riwayat"** ke `/reports/[id]`).
  - **When** pengunjung mengubah filter Kategori, Wilayah, atau Status
  - **Then** daftar marker pada peta dan kartu laporan terbaru di bawah peta langsung diperbarui sesuai kriteria filter.

---

### 4.4 Modul Ruang Kerja Petugas Lapangan (`OFF`)

#### `FR-OFF-01`: Manajemen Antrean Tugas & Pemfilteran Multi-Dimensi
- **User Story:** Sebagai `PETUGAS`, saya ingin melihat antrean laporan masyarakat yang dapat difilter berdasarkan status (`SUBMITTED`, `VERIFIED`, `IN_PROGRESS`, `RESOLVED`, `REJECTED`), wilayah, dan kategori, sehingga saya dapat memprioritaskan pekerjaan lapangan dengan cepat.
- **Input Validation Rules:**
  - `status`: `z.enum(["ALL", "SUBMITTED", "VERIFIED", "IN_PROGRESS", "RESOLVED", "REJECTED"]).default("SUBMITTED")`
  - `districtId`: `z.string().optional()`
  - `categoryId`: `z.string().optional()`
  - `search`: `z.string().trim().max(100).optional()`
- **Acceptance Criteria (Gherkin):**
  - **Given** pengguna `PETUGAS` atau `ADMIN` mengakses `/petugas/queue`
  - **Then** sistem menampilkan tabel dan kartu antrean tiket lengkap dengan kode tiket, judul, kategori, wilayah, waktu pelaporan, lencana status, dan tombol aksi kontekstual yang menyesuaikan status tiket saat ini.
  - **Negative Case:** **Given** pengguna dengan peran `WARGA` mencoba mengakses `/petugas/queue`, **Then** middleware/guard menolak akses (`403 Forbidden` atau redirect ke `/warga/dashboard`).

#### `FR-OFF-02`: Verifikasi atau Penolakan Laporan Masuk (`SUBMITTED` -> `VERIFIED` | `REJECTED`)
- **User Story:** Sebagai `PETUGAS`, saya ingin memverifikasi laporan yang valid atau menolak laporan yang tidak valid disertai alasan penolakan wajib agar antrean pengerjaan lapangan hanya berisi laporan yang benar-benar layak ditindaklanjuti.
- **Input Validation Rules (Zod `verifyReportSchema` & `rejectReportSchema`):**
  - **Verifikasi (`verifyReportSchema`):**
    - `reportId`: `z.string().cuid()`
    - `note`: `z.string().trim().max(500).optional().default("Laporan telah diverifikasi oleh petugas dan dijadwalkan untuk penanganan lapangan.")`
  - **Penolakan (`rejectReportSchema`):**
    - `reportId`: `z.string().cuid()`
    - `rejectionReason`: `z.string().trim().min(10, "Alasan penolakan wajib diisi minimal 10 karakter").max(500)`
- **Acceptance Criteria (Gherkin):**
  - **Given** sebuah tiket memiliki status `SUBMITTED`
  - **When** `PETUGAS` mengeksekusi aksi verifikasi
  - **Then** di dalam `prisma.$transaction`, status tiket berubah menjadi `VERIFIED`, `verifiedAt` diisi waktu saat ini, dan baris `AuditLog` (`SUBMITTED` -> `VERIFIED`) tercatat.
  - **When** `PETUGAS` memilih aksi tolak dan mengirimkan `rejectionReason` sepanjang minimal 10 karakter
  - **Then** di dalam `prisma.$transaction`, status tiket berubah menjadi `REJECTED`, kolom `rejectionReason` dan `rejectedAt` terisi, dan baris `AuditLog` (`SUBMITTED` -> `REJECTED`) tercatat.
  - **Negative Case 1 (Alasan Penolakan Kosong/Pendek):** **When** `PETUGAS` mencoba menolak tiket dengan `rejectionReason` kurang dari 10 karakter, **Then** sistem menolak permintaan dengan HTTP `400` / error validasi Zod.
  - **Negative Case 2 (Pelanggaran FSM):** **When** `PETUGAS` mencoba memverifikasi atau menolak tiket yang statusnya bukan `SUBMITTED` (misal sudah `IN_PROGRESS` atau `RESOLVED`), **Then** server mengembalikan error `400 Bad Request` / `422 Unprocessable Entity` (`INVALID_STATE_TRANSITION`).

#### `FR-OFF-03`: Transisi Pengerjaan & Penyelesaian Laporan (`VERIFIED` -> `IN_PROGRESS` -> `RESOLVED`)
- **User Story:** Sebagai `PETUGAS`, saya ingin mengubah status laporan yang sudah diverifikasi menjadi sedang dikerjakan (`IN_PROGRESS`), dan kemudian menyelesaikannya (`RESOLVED`) dengan mengunggah foto bukti perbaikan serta catatan penyelesaian.
- **Input Validation Rules (Zod `startProgressSchema` & `resolveReportSchema`):**
  - **Mulai Pengerjaan (`startProgressSchema`):**
    - `reportId`: `z.string().cuid()`
    - `note`: `z.string().trim().min(5, "Catatan pengerjaan minimal 5 karakter").max(500)`
  - **Penyelesaian (`resolveReportSchema`):**
    - `reportId`: `z.string().cuid()`
    - `resolutionNote`: `z.string().trim().min(15, "Catatan penyelesaian wajib diisi minimal 15 karakter").max(1000)`
    - `resolutionImage`: Objek `File` wajib ada, ukuran `<= 2_097_152` byte (2MB), tipe MIME wajib `image/jpeg`, `image/png`, atau `image/webp`.
- **Acceptance Criteria (Gherkin):**
  - **Given** tiket berstatus `VERIFIED`
  - **When** `PETUGAS` mengeksekusi aksi mulai pengerjaan dengan catatan valid
  - **Then** status tiket berubah menjadi `IN_PROGRESS`, `inProgressAt` diperbarui, dan `AuditLog` (`VERIFIED` -> `IN_PROGRESS`) tercatat secara transaksional.
  - **Given** tiket berstatus `IN_PROGRESS`
  - **When** `PETUGAS` mengunggah foto bukti penyelesaian yang valid (`<= 2MB`, JPEG/PNG/WEBP) dan mengisi `resolutionNote` (`>= 15` karakter)
  - **Then** berkas disimpan di `public/uploads/resolutions/<uuid>.<ext>`, status tiket berubah menjadi `RESOLVED`, `resolutionImageUrl`, `resolutionNote`, dan `resolvedAt` diperbarui, serta `AuditLog` (`IN_PROGRESS` -> `RESOLVED`) tercatat di dalam satu transaksi `prisma.$transaction`.
  - **Negative Case 1 (Lompat Status / Skip State):** **When** `PETUGAS` mencoba mengubah tiket langsung dari `SUBMITTED` atau `VERIFIED` ke `RESOLVED` tanpa melewati `IN_PROGRESS`, **Then** sistem menolak dengan error `422 Unprocessable Entity` (`INVALID_STATE_TRANSITION`).
  - **Negative Case 2 (Mutasi Tiket Terminal):** **When** siapa pun mencoba mengubah status tiket yang sudah `RESOLVED` atau `REJECTED`, **Then** sistem menolak mutasi tersebut karena status bersifat terminal dan *immutable*.

---

### 4.5 Modul Admin Command Center, Master Data & Audit (`ADM`)

#### `FR-ADM-01`: Executive Surveillance Dashboard (KPI Cards, Recharts, & Multi-Status Map)
- **User Story:** Sebagai `ADMIN`, saya ingin melihat dashboard komando eksekutif yang merangkum metrik KPI utama, grafik analitik Recharts per kategori dan wilayah, serta peta sebaran seluruh laporan dengan indikator warna per status.
- **Input Validation Rules:** Tidak memerlukan input mutasi; mendukung filter rentang atau status opsional pada tampilan peta.
- **Acceptance Criteria (Gherkin):**
  - **Given** pengguna `ADMIN` membuka `/admin/dashboard`
  - **Then** halaman menampilkan:
    1. **4 Kartu KPI:** Total Laporan, Persentase Penyelesaian (*Resolution Rate %*), Rata-rata Waktu Penyelesaian (dalam satuan jam/hari), dan Jumlah Tiket Aktif (`SUBMITTED` + `VERIFIED` + `IN_PROGRESS`).
    2. **Visualisasi Recharts:**
       - Grafik Batang (*BarChart*) jumlah laporan per `Category`.
       - Grafik Batang (*BarChart*) distribusi laporan per `District` (Wilayah).
       - Grafik Lingkaran (*PieChart*) komposisi status laporan (`SUBMITTED`, `VERIFIED`, `IN_PROGRESS`, `RESOLVED`, `REJECTED`).
    3. **Peta Surveillance Multi-Status:** Komponen peta Leaflet yang menampilkan seluruh titik laporan dengan warna *pin/circle marker* berbeda sesuai status semantiknya.

#### `FR-ADM-02`: Manajemen CRUD Master Data (`Category` & `District`)
- **User Story:** Sebagai `ADMIN`, saya ingin menambah, memperbarui, atau menonaktifkan data referensi Kategori Infrastruktur (`Category`) dan Wilayah Kecamatan (`District`) agar pilihan pada formulir pelaporan selalu relevan dengan kebutuhan kota.
- **Input Validation Rules (Zod `categorySchema` & `districtSchema`):**
  - **Kategori (`categorySchema`):**
    - `name`: `z.string().trim().min(3, "Nama kategori minimal 3 karakter").max(80)`
    - `slug`: `z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung")`
    - `description`: `z.string().trim().max(255).optional()`
    - `iconName`: `z.string().trim().min(2).max(50).default("AlertTriangle")`
    - `isActive`: `z.boolean().default(true)`
  - **Wilayah (`districtSchema`):**
    - `name`: `z.string().trim().min(3, "Nama wilayah minimal 3 karakter").max(80)`
    - `code`: `z.string().trim().toUpperCase().regex(/^[A-Z0-9-]+$/, "Kode wilayah hanya boleh huruf kapital, angka, dan tanda hubung").max(20)`
    - `centerLat`: `z.coerce.number().min(-11).max(6.5)`
    - `centerLng`: `z.coerce.number().min(95).max(141.5)`
    - `isActive`: `z.boolean().default(true)`
- **Acceptance Criteria (Gherkin):**
  - **Given** `ADMIN` berada di `/admin/master-data`
  - **When** `ADMIN` menambahkan kategori atau wilayah baru dengan data valid
  - **Then** data tersimpan di database dan langsung muncul sebagai opsi pada formulir pembuatan laporan warga (`/warga/reports/new`).
  - **Negative Case (Proteksi Integritas Referensial):** **When** `ADMIN` mencoba menghapus secara fisik (*hard delete*) kategori atau wilayah yang sudah memiliki tiket laporan terkait, **Then** sistem mencegah penghapusan fisik dan mengarahkan penggunaan fitur nonaktifkan (`isActive = false`) agar riwayat laporan lama tetap utuh.

#### `FR-ADM-03`: Inspeksi Global Audit Trail (`AuditLog` Viewer)
- **User Story:** Sebagai `ADMIN`, saya ingin menginspeksi tabel catatan audit (`AuditLog`) seluruh sistem secara kronologis untuk memastikan akuntabilitas setiap petugas dan melacak histori mutasi tiket.
- **Input Validation Rules:**
  - Filter opsional: `newStatus` (`ReportStatus`), `search` (kode tiket atau nama aktor), `page` (`z.coerce.number().int().min(1).default(1)`).
- **Acceptance Criteria (Gherkin):**
  - **Given** `ADMIN` membuka `/admin/audit-logs`
  - **Then** sistem menampilkan tabel `AuditLog` yang diurutkan dari waktu terbaru (`createdAt DESC`) dengan kolom: Waktu Kejadian (`createdAt`), Kode & Judul Laporan (tautan ke `/reports/[id]`), Nama & Role Aktor (`actor.fullName`, `actor.role`), Transisi Status (`previousStatus` -> `newStatus`), serta Catatan/Alasan (`note`).
  - Seluruh entri bersifat *read-only* (tidak ada tombol edit atau hapus pada `AuditLog`).

---

## 5. Data Model & Database Schema Preview (Prisma Blueprint)

### 5.1 Gambaran Umum Entity-Relationship (ER Diagram)

```mermaid
erDiagram
    User ||--o{ Report : "melaporkan (reporter)"
    User ||--o{ Report : "menangani (assignedOfficer)"
    User ||--o{ AuditLog : "mengeksekusi (actor)"
    Category ||--o{ Report : "mengkategorikan"
    District ||--o{ Report : "berlokasi di"
    Report ||--o{ AuditLog : "memiliki jejak audit"

    User {
        string id PK "cuid()"
        string fullName
        string email UK
        string passwordHash
        string phone "nullable"
        Role role "WARGA | PETUGAS | ADMIN"
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Category {
        string id PK "cuid()"
        string name UK
        string slug UK
        string description "nullable"
        string iconName
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    District {
        string id PK "cuid()"
        string name UK
        string code UK
        float centerLat
        float centerLng
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Report {
        string id PK "cuid()"
        string ticketNumber UK "CC-2026-XXXX"
        string title
        string description
        string address
        float latitude
        float longitude
        ReportStatus status "SUBMITTED | VERIFIED | IN_PROGRESS | RESOLVED | REJECTED"
        string reportImageUrl
        string resolutionImageUrl "nullable"
        string resolutionNote "nullable"
        string rejectionReason "nullable"
        string reporterId FK
        string assignedOfficerId FK "nullable"
        string categoryId FK
        string districtId FK
        datetime verifiedAt "nullable"
        datetime inProgressAt "nullable"
        datetime resolvedAt "nullable"
        datetime rejectedAt "nullable"
        datetime createdAt
        datetime updatedAt
    }

    AuditLog {
        string id PK "cuid()"
        string reportId FK
        string actorId FK
        ReportStatus previousStatus "nullable"
        ReportStatus newStatus
        string note
        datetime createdAt
    }
```

---

### 5.2 Cetak Biru Skema Prisma (`prisma/schema.prisma`)

Kode skema di bawah ini adalah cetak biru eksak yang harus diimplementasikan pada berkas `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  WARGA
  PETUGAS
  ADMIN
}

enum ReportStatus {
  SUBMITTED
  VERIFIED
  IN_PROGRESS
  RESOLVED
  REJECTED
}

model User {
  id              String     @id @default(cuid())
  fullName        String
  email           String     @unique
  passwordHash    String
  phone           String?
  role            Role       @default(WARGA)
  isActive        Boolean    @default(true)
  createdAt       DateTime   @default(now())
  updatedAt       DateTime   @updatedAt

  reportedTickets Report[]   @relation("CitizenReports")
  assignedTickets Report[]   @relation("OfficerAssignments")
  auditLogs       AuditLog[] @relation("ActorAuditLogs")

  @@index([role])
}

model Category {
  id          String   @id @default(cuid())
  name        String   @unique
  slug        String   @unique
  description String?
  iconName    String   @default("AlertTriangle")
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  reports     Report[]
}

model District {
  id        String   @id @default(cuid())
  name      String   @unique
  code      String   @unique
  centerLat Float
  centerLng Float
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  reports   Report[]
}

model Report {
  id                 String       @id @default(cuid())
  ticketNumber       String       @unique
  title              String
  description        String       @db.Text
  address            String
  latitude           Float
  longitude          Float
  status             ReportStatus @default(SUBMITTED)
  reportImageUrl     String
  resolutionImageUrl String?
  resolutionNote     String?      @db.Text
  rejectionReason    String?      @db.Text

  reporterId         String
  reporter           User         @relation("CitizenReports", fields: [reporterId], references: [id], onDelete: Restrict)

  assignedOfficerId  String?
  assignedOfficer    User?        @relation("OfficerAssignments", fields: [assignedOfficerId], references: [id], onDelete: SetNull)

  categoryId         String
  category           Category     @relation(fields: [categoryId], references: [id], onDelete: Restrict)

  districtId         String
  district           District     @relation(fields: [districtId], references: [id], onDelete: Restrict)

  verifiedAt         DateTime?
  inProgressAt       DateTime?
  resolvedAt         DateTime?
  rejectedAt         DateTime?
  createdAt          DateTime     @default(now())
  updatedAt          DateTime     @updatedAt

  auditLogs          AuditLog[]

  @@index([status])
  @@index([categoryId])
  @@index([districtId])
  @@index([reporterId])
  @@index([createdAt(sort: Desc)])
}

model AuditLog {
  id             String        @id @default(cuid())
  reportId       String
  report         Report        @relation(fields: [reportId], references: [id], onDelete: Cascade)
  actorId        String
  actor          User          @relation("ActorAuditLogs", fields: [actorId], references: [id], onDelete: Restrict)
  previousStatus ReportStatus?
  newStatus      ReportStatus
  note           String        @db.Text
  createdAt      DateTime      @default(now())

  @@index([reportId, createdAt(sort: Asc)])
  @@index([actorId])
  @@index([createdAt(sort: Desc)])
}
```

---

### 5.3 Spesifikasi Wajib Database Seeding (`prisma/seed.ts`)

Agar aplikasi langsung terlihat hidup, kaya visual, dan siap dievaluasi oleh perekrut begitu kontainer dijalankan pertama kali, skrip `prisma/seed.ts` **WAJIB** bersifat *idempotent* (membersihkan atau melakukan *upsert* data secara aman) dan menghasilkan data awal berikut:

1. **Akun Demo Wajib (dengan Kata Sandi Seragam `Password123!` yang di-hash dengan `bcryptjs`):**
   - **Warga Demo Utama:**
     - Email: `warga@civiccare.id` | Nama: `Budi Santoso (Warga)` | Role: `WARGA`
   - **Petugas Demo Utama:**
     - Email: `petugas@civiccare.id` | Nama: `Hendub Putra, S.T. (Petugas Lapangan)` | Role: `PETUGAS`
   - **Admin Demo Utama:**
     - Email: `admin@civiccare.id` | Nama: `Dr. Ratna Wijaya, M.Si. (Supervisor Command Center)` | Role: `ADMIN`
   - *(Opsional Tambahan)* 2 akun warga pendukung dan 1 akun petugas pendukung agar variasi nama pelapor di tabel terlihat realistis.

2. **5 Kategori Infrastruktur Publik (`Category`):**
   1. `Jalan & Jembatan Rusak` (`slug: "jalan-jembatan-rusak"`, `iconName: "Construction"`)
   2. `Penerangan Jalan Umum (PJU)` (`slug: "penerangan-jalan-umum"`, `iconName: "Lightbulb"`)
   3. `Drainase & Banjir Lokal` (`slug: "drainase-banjir-lokal"`, `iconName: "CloudRain"`)
   4. `Sampah & Kebersihan Lingkungan` (`slug: "sampah-kebersihan"`, `iconName: "Trash2"`)
   5. `Fasilitas Taman & Trotoar Publik` (`slug: "taman-trotoar-publik"`, `iconName: "Trees"`)

3. **5 Wilayah Kecamatan (`District`) — Koordinat Presisi Area Jakarta Pusat & Sekitarnya:**
   1. `Kecamatan Menteng` (`code: "JKT-MTG"`, `centerLat: -6.1950`, `centerLng: 106.8322`)
   2. `Kecamatan Tanah Abang` (`code: "JKT-TNA"`, `centerLat: -6.2008`, `centerLng: 106.8116`)
   3. `Kecamatan Gambir` (`code: "JKT-GMB"`, `centerLat: -6.1702`, `centerLng: 106.8239`)
   4. `Kecamatan Kemayoran` (`code: "JKT-KMY"`, `centerLat: -6.1605`, `centerLng: 106.8525`)
   5. `Kecamatan Senen` (`code: "JKT-SNN"`, `centerLat: -6.1837`, `centerLng: 106.8467`)

4. **Minimal 16 Sampel Laporan Geospasial (`Report`) Beserta Rangkaian Historis `AuditLog`:**
   - Distribusi status laporan wajib mencakup kelima status FSM:
     - **4 laporan `SUBMITTED`** (memiliki 1 entri `AuditLog`: `null -> SUBMITTED`).
     - **3 laporan `VERIFIED`** (memiliki 2 entri `AuditLog`: `null -> SUBMITTED`, `SUBMITTED -> VERIFIED`).
     - **3 laporan `IN_PROGRESS`** (memiliki 3 entri `AuditLog`: `null -> SUBMITTED`, `SUBMITTED -> VERIFIED`, `VERIFIED -> IN_PROGRESS`).
     - **4 laporan `RESOLVED`** (memiliki 4 entri `AuditLog` lengkap hingga `IN_PROGRESS -> RESOLVED`, lengkap dengan `resolutionImageUrl`, `resolutionNote`, dan selisih waktu `createdAt` ke `resolvedAt` yang bervariasi antara 4 hingga 38 jam agar kalkulasi KPI *Average Resolution Time* akurat).
     - **2 laporan `REJECTED`** (memiliki 2 entri `AuditLog`: `null -> SUBMITTED`, `SUBMITTED -> REJECTED` lengkap dengan `rejectionReason` realistis).
   - Skrip seeder juga wajib menyiapkan berkas gambar sampel nyata (berformat `.png` atau `.webp` di `public/uploads/reports/` dan `public/uploads/resolutions/`) sehingga seluruh gambar laporan contoh dapat dimuat tanpa *broken image link*.

---

## 6. Non-Functional Requirements (NFR)

### 6.1 Keamanan & Kontrol Akses (*Security & Access Control*)
1. **Defense-in-Depth RBAC Verification:**
   - Lapis 1: `src/middleware.ts` memblokir akses tingkat rute (`/warga/*`, `/petugas/*`, `/admin/*`) berdasarkan token sesi JWT Auth.js v5.
   - Lapis 2: Setiap *Server Action* dan *Route Handler* wajib memanggil helper `requireRole(["PETUGAS", "ADMIN"])` di baris pertama eksekusi sebelum menyentuh database. Mengandalkan proteksi UI atau middleware semata dilarang keras.
2. **Keamanan Kata Sandi:**
   - Kata sandi tidak pernah disimpan dalam bentuk teks biasa (*plaintext*). Wajib menggunakan `bcryptjs` dengan *cost factor* minimal `10`.
   - Query pembacaan `User` ke sisi klien tidak boleh menyertakan kolom `passwordHash`.
3. **Keamanan Unggahan Berkas (*Path Traversal & Malicious File Prevention*):**
   - Nama berkas asli dari pengguna (`file.name`) **TIDAK BOLEH** digunakan secara langsung sebagai nama berkas penyimpanan di sistem operasi.
   - Sistem wajib menghasilkan nama berkas baru menggunakan `crypto.randomUUID()` ditambah ekstensi yang diturunkan secara ketat dari peta tipe MIME yang tervalidasi (`image/jpeg` -> `.jpg`, `image/png` -> `.png`, `image/webp` -> `.webp`).
   - Selain memeriksa `file.type`, layanan unggah wajib memeriksa *magic bytes* (header biner awal berkas: JPEG `FF D8 FF`, PNG `89 50 4E 47`, WEBP `52 49 46 46 ... 57 45 42 50`) untuk mencegah *MIME spoofing*.

### 6.2 Validasi & Integritas Data (*Validation & Data Integrity*)
1. **Dual Client-Server Zod Validation:**
   - Semua skema Zod disimpan terpusat di `src/lib/validations/`. Skema yang sama digunakan oleh `zodResolver` pada `react-hook-form` di klien dan `schema.safeParse()` di dalam *Server Actions*.
2. **Atomicity pada State Machine & Audit Trail:**
   - Seluruh operasi pembuatan laporan dan perubahan status wajib dibungkus di dalam `await prisma.$transaction(async (tx) => { ... })`.
   - Di dalam transaksi tersebut, sistem melakukan pembacaan ulang (`tx.report.findUnique`) untuk memverifikasi status terkini (`currentStatus`) sebelum menerapkan perubahan status baru dan menulis ke `tx.auditLog.create`. Jika salah satu langkah gagal, seluruh transaksi dibatalkan (*rollback*).

### 6.3 Performa, SSR Safety & Pengalaman Pengguna (*Performance & UX*)
1. **SSR-Safe Leaflet Integration:**
   - Karena pustaka `leaflet` mengakses objek global `window` saat inisialisasi modul, seluruh komponen peta (`MapPicker`, `PublicReportMap`, `AdminSurveillanceMap`, `ReportDetailMiniMap`) **WAJIB** diimpor secara dinamis menggunakan `next/dynamic(() => import(...), { ssr: false, loading: () => <MapSkeleton /> })`.
   - Aplikasi tidak boleh menghasilkan error `ReferenceError: window is not defined` saat proses `next build` maupun *Server-Side Rendering*.
2. **Responsivitas Multi-Perangkat:**
   - Antarmuka *Command Center* (`/admin/*`) dioptimalkan untuk layar desktop lebar (`1280px+`) dengan tata letak grid multi-kolom, namun tetap dapat diakses di layar tablet/ponsel.
   - Antarmuka *Field Officer* (`/petugas/*`) dan *Citizen Portal* (`/warga/*`) wajib sepenuhnya responsif (*mobile-first*) untuk penggunaan satu tangan di lapangan (`375px` hingga `1440px`).
3. **Umpan Balik Visual (*Loading & Feedback States*):**
   - Setiap tombol submit dan aksi perubahan status wajib menampilkan indikator *loading* (`Loader2` berputar dari `lucide-react`) dan menonaktifkan interaksi ganda selama proses asinkron berlangsung, diikuti dengan notifikasi *toast* yang informatif.

---

## 7. Out-of-Scope (MVP Guardrails) & Future Enhancements

> [!IMPORTANT]
> **INSTRUKSI KERAS UNTUK AI CODING AGENT (MVP GUARDRAILS):**
> Untuk menjaga fokus rekayasa, stabilitas arsitektur, dan ketepatan waktu pengerjaan MVP, AI Coding Agent **DILARANG KERAS** mengimplementasikan fitur-fitur di bawah ini pada pembangunan MVP. Seluruh kapabilitas berikut ditetapkan secara eksplisit sebagai *Post-MVP / Future Roadmap*:

1. **Real-Time Chat / Messaging Antar-Pengguna:**
   - *Out-of-Scope:* Tidak ada fitur obrolan langsung (WebSockets, Socket.io, Pusher, atau ruang komentar dua arah) antara `WARGA` dan `PETUGAS`. Komunikasi status dilakukan sepenuhnya satu arah secara terstruktur melalui catatan resmi pada `AuditLog`, `resolutionNote`, dan `rejectionReason`.
2. **Integrasi Payment Gateway, Donasi, atau Pembayaran Denda Administratif:**
   - *Out-of-Scope:* Tidak ada integrasi Midtrans, Stripe, Xendit, dompet digital, urun dana (*crowdfunding* perbaikan), maupun penagihan retribusi/denda.
3. **Gateway Notifikasi Pihak Ketiga (SMS, WhatsApp, Push Notification, Email Transaksional Eksternal):**
   - *Out-of-Scope:* Tidak ada integrasi Twilio, Fonnte, WhatsApp Business API, Firebase Cloud Messaging (FCM), atau SMTP eksternal. Seluruh pelacakan status dilakukan langsung di dalam antarmuka web CivicCare.
4. **Aplikasi Mobile Native (iOS / Android):**
   - *Out-of-Scope:* Tidak ada pembuatan kode React Native, Flutter, Kotlin, atau Swift. Akses perangkat bergerak dilayani sepenuhnya melalui *Responsive Web Design* pada aplikasi web Next.js.

### Post-MVP / Future Roadmap (Dokumentasi Pengembangan Lanjutan)
- **Fase Pasca-MVP 2.0:** Integrasi pemberitahuan otomatis melalui WhatsApp Official API dan email saat tiket warga berubah status menjadi `VERIFIED` atau `RESOLVED`.
- **Fase Pasca-MVP 2.1:** Mesin deteksi laporan duplikat berbasis radius geospasial (*PostGIS spatial query* dalam radius 50 meter dengan kategori yang sama).
- **Fase Pasca-MVP 2.2:** Ekspor laporan analitik bulanan ke format PDF dan CSV untuk rapat evaluasi pemerintah daerah.

---

## 8. Phased Development Milestones (Execution Roadmap: Phase 1 to Phase 5)

Implementasi kode aplikasi CivicCare harus dieksekusi secara berurutan mengikuti 5 fase di bawah ini. Setiap fase memiliki **Deliverables** konkret dan kriteria **Definition of Done (DoD)** yang wajib diverifikasi sebelum melangkah ke fase berikutnya.

---

### Phase 1: Environment, Docker PostgreSQL, Prisma Schema & Rich Seeder
**Tujuan:** Membangun fondasi proyek Next.js dengan TypeScript ketat, kontainer database PostgreSQL, skema database Prisma, serta data awal (*seed*) yang lengkap.

- **Deliverables:**
  1. Inisialisasi proyek Next.js (App Router) dengan TypeScript (`"strict": true`), Tailwind CSS, `shadcn/ui`, `lucide-react`, `zod`, `react-hook-form`, `@hookform/resolvers`, `bcryptjs`, `recharts`, `leaflet`, dan `react-leaflet`.
  2. Berkas `docker-compose.yml` untuk menjalankan PostgreSQL 16 (port `5432`, volume persisten) dan konfigurasi `.env` / `.env.example`.
  3. Berkas `prisma/schema.prisma` sesuai cetak biru Bab 5.2 beserta eksekusi migrasi database (`npx prisma migrate dev`).
  4. Pembuatan aset gambar sampel di `public/uploads/reports/` dan `public/uploads/resolutions/`.
  5. Berkas `prisma/seed.ts` yang mengisi 3 akun demo utama (`warga@civiccare.id`, `petugas@civiccare.id`, `admin@civiccare.id`), 5 `Category`, 5 `District`, dan minimal 16 `Report` lintas 5 status beserta histori `AuditLog` yang konsisten.
- **Definition of Done (DoD):**
  - [ ] Kontainer PostgreSQL berjalan sehat melalui `docker compose up -d`.
  - [ ] Perintah `npx prisma migrate dev` dan `npx prisma db seed` selesai dengan kode keluar `0` tanpa error.
  - [ ] Pemeriksaan database memastikan terdapat minimal 16 tiket laporan yang tersebar di status `SUBMITTED`, `VERIFIED`, `IN_PROGRESS`, `RESOLVED`, dan `REJECTED`, masing-masing memiliki entri `AuditLog` yang valid.

---

### Phase 2: Authentication, RBAC Middleware & 1-Click Demo Login
**Tujuan:** Mengimplementasikan sistem autentikasi Auth.js v5, proteksi rute berbasis peran di Middleware, serta halaman `/login` dengan fitur 1-Click Demo Login untuk perekrut.

- **Deliverables:**
  1. Konfigurasi Auth.js v5 (`src/lib/auth.ts` & `src/app/api/auth/[...nextauth]/route.ts`) dengan Credentials Provider, verifikasi `bcryptjs`, serta deklarasi tipe TypeScript (`next-auth.d.ts`) yang menyertakan `id` dan `role` (`WARGA | PETUGAS | ADMIN`) di objek `Session` dan `JWT`.
  2. Middleware otorisasi (`src/middleware.ts`) yang menegakkan matriks izin sesuai Bab 2.2.
  3. Helper otorisasi server (`src/lib/rbac.ts`) untuk memvalidasi sesi dan peran pengguna di dalam *Server Components* dan *Server Actions*.
  4. Halaman `/login` dengan formulir kredensial standar **dan** 3 tombol prominent: **"Login instan: Warga"**, **"Login instan: Petugas"**, dan **"Login instan: Admin"**.
  5. Halaman `/register` untuk pendaftaran akun warga baru, serta komponen *Top Navbar* dinamis yang menampilkan identitas pengguna, lencana peran, navigasi sesuai role, dan tombol Logout.
- **Definition of Done (DoD):**
  - [ ] Mengklik **"Login instan: Warga"**, **"Login instan: Petugas"**, dan **"Login instan: Admin"** di `/login` langsung mengautentikasi sesi dan mengarahkan ke `/warga/dashboard`, `/petugas/queue`, dan `/admin/dashboard` tanpa mengetik kredensial.
  - [ ] Percobaan akses langsung oleh `WARGA` ke `/petugas/queue` atau `/admin/dashboard` diblokir secara otomatis oleh sistem.
  - [ ] Pengguna baru dapat mendaftar di `/register` dan masuk sebagai `WARGA`.

---

### Phase 3: Core Geospatial Engine, Local File Upload Service & Citizen (`WARGA`) Portal
**Tujuan:** Membangun layanan unggah berkas lokal yang aman, komponen peta Leaflet yang *SSR-safe*, halaman publik, serta portal lengkap bagi peran `WARGA`.

- **Deliverables:**
  1. Layanan penyimpanan berkas lokal (`src/lib/upload.ts` & endpoint/action unggah) yang memvalidasi MIME (`image/jpeg`, `image/png`, `image/webp`), *magic bytes*, ukuran maksimal `2MB` (`2_097_152` byte), serta sanitasi nama berkas berbasis UUID ke `public/uploads/reports/` dan `public/uploads/resolutions/`.
  2. Komponen peta Leaflet (`src/components/maps/`) yang dibungkus dengan `next/dynamic(..., { ssr: false })`:
     - `LocationPickerMap`: Peta interaktif untuk memilih/menyeret pin koordinat `latitude` dan `longitude` + tombol deteksi geolokasi browser.
     - `PublicExploreMap`: Peta sebaran laporan multi-marker dengan *popup* detail ringkas.
     - `ReportDetailMap`: Peta mini penunjuk lokasi pada halaman detail tiket.
  3. Halaman Publik `/` (Landing Page, Statistik Ringkas, Peta Eksplorasi Publik dengan Filter Kategori/Wilayah/Status, dan Daftar Laporan Terbaru).
  4. Halaman `/warga/reports/new` (Formulir pembuatan laporan baru terintegrasi dengan Zod, `LocationPickerMap`, pratinjau gambar, dan transaksi pembuatan tiket + `AuditLog`).
  5. Halaman `/warga/dashboard` (Daftar laporan milik warga yang sedang login beserta filter status dan ringkasan statistik pribadi).
  6. Halaman `/reports/[id]` (Detail tiket lengkap, perbandingan foto bukti awal vs foto penyelesaian, peta lokasi, dan **Vertical Audit Timeline**).
- **Definition of Done (DoD):**
  - [ ] Seluruh komponen peta dirender di browser tanpa error `window is not defined` saat SSR maupun `next build`.
  - [ ] Unggahan berkas `> 2MB` atau bertipe selain JPEG/PNG/WEBP ditolak secara deterministik oleh klien dan server.
  - [ ] `WARGA` berhasil membuat laporan baru, gambar tersimpan di `public/uploads/reports/`, tiket muncul di peta publik dan `/warga/dashboard`, serta memiliki entri awal di `AuditLog`.

---

### Phase 4: Field Officer (`PETUGAS`) Queue & Strict State Machine Engine
**Tujuan:** Mengimplementasikan mesin transisi status deterministik (FSM), ruang kerja antrean petugas lapangan, serta pencatatan `AuditLog` transaksional untuk setiap aksi petugas.

- **Deliverables:**
  1. Modul validator FSM (`src/lib/fsm.ts`) yang menegakkan aturan transisi `SUBMITTED -> VERIFIED | REJECTED`, `VERIFIED -> IN_PROGRESS`, dan `IN_PROGRESS -> RESOLVED`, serta menolak mutasi pada status terminal atau lompatan status dengan HTTP `400` / `422`.
  2. *Server Actions* transaksional (`src/actions/report-transitions.ts`) menggunakan `prisma.$transaction` untuk:
     - `verifyReportAction`
     - `rejectReportAction` (memvalidasi `rejectionReason` minimal 10 karakter)
     - `startProgressAction` (memvalidasi catatan pengerjaan minimal 5 karakter)
     - `resolveReportAction` (memvalidasi unggahan foto bukti penyelesaian `<= 2MB` ke `public/uploads/resolutions/` dan `resolutionNote` minimal 15 karakter)
  3. Halaman `/petugas/dashboard` dan `/petugas/queue` dengan filter tab status, filter wilayah/kategori, pencarian kode/judul tiket, serta modal dialog interaktif untuk aksi Verifikasi, Penolakan (dengan alasan wajib), Mulai Pengerjaan, dan Penyelesaian (dengan unggah foto bukti wajib).
- **Definition of Done (DoD):**
  - [ ] `PETUGAS` dapat memproses tiket secara berurutan dari `SUBMITTED` -> `VERIFIED` -> `IN_PROGRESS` -> `RESOLVED`, atau menolak tiket `SUBMITTED` -> `REJECTED`.
  - [ ] Setiap transisi status terbukti menghasilkan baris baru di tabel `AuditLog` dalam transaksi database yang sama dan langsung terlihat pada lini masa `/reports/[id]`.
  - [ ] Percobaan melewati status (misal `SUBMITTED` -> `RESOLVED`) atau mengubah tiket yang sudah `RESOLVED` / `REJECTED` ditolak oleh server.

---

### Phase 5: Admin (`ADMIN`) Surveillance Command Center, Master Data CRUD & Final Polish
**Tujuan:** Menyelesaikan pusat kendali pengawasan eksekutif untuk `ADMIN`, manajemen CRUD data master, inspeksi `AuditLog` global, serta verifikasi kualitas menyeluruh (*end-to-end build & typecheck*).

- **Deliverables:**
  1. Halaman `/admin/dashboard` (*Executive Surveillance Command Center*):
     - Query agregasi untuk 4 kartu KPI (Total Laporan, *Resolution Rate %*, *Average Resolution Time*, dan Tiket Aktif).
     - Komponen grafik analitik Recharts (Distribusi per Kategori, Distribusi per Wilayah Kecamatan, dan Proporsi Status Tiket).
     - Peta Surveillance Multi-Status interaktif dengan legenda warna status dan filter langsung.
  2. Halaman `/admin/master-data`:
     - Antarmuka tab dan modal CRUD untuk menambah, mengubah, serta mengaktifkan/menonaktifkan `Category` dan `District` beserta validasi Zod dan proteksi integritas referensial.
  3. Halaman `/admin/audit-logs`:
     - Tabel inspeksi global `AuditLog` dengan filter status, pencarian teks (kode tiket / nama aktor), dan paginasi.
  4. Poles akhir UI/UX (*skeleton loaders*, halaman error `403` / `404` kustom, konsistensi tema *Clean Civic Tech & Modern Command Center*) dan verifikasi produksi (`npx tsc --noEmit` & `npm run build`).
- **Definition of Done (DoD):**
  - [ ] Dashboard `/admin/dashboard` menampilkan angka KPI akurat, grafik Recharts yang responsif, dan peta multi-status yang berfungsi penuh.
  - [ ] `ADMIN` dapat menambah dan memperbarui `Category` serta `District` di `/admin/master-data`, dan perubahan tersebut langsung tercermin pada formulir pelaporan warga.
  - [ ] Tabel `/admin/audit-logs` menampilkan seluruh jejak histori perubahan status secara akurat dan *read-only*.
  - [ ] Perintah `npx tsc --noEmit` dan `npm run build` berjalan sukses tanpa satu pun error TypeScript atau kegagalan kompilasi.
