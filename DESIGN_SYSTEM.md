# Design System & UI/UX Architecture Specification: CivicCare
**Spatial Public Service Complaint & Surveillance Platform**

| Atribut Dokumen | Detail Spesifikasi |
| :--- | :--- |
| **Produk** | **CivicCare** |
| **Versi Design System** | `1.0.0` (Production-Ready Blueprint) |
| **Arah Estetika** | *Familiar Shadcn UX Ergonomics, Elevated Swiss-Tech Craft* |
| **Referensi Ergonomi** | Linear, Vercel Dashboard, Stripe Workbench, Official `shadcn/ui` Sidebar Dashboard |
| **Stack Implementasi** | Tailwind CSS + `shadcn/ui` + Lucide Icons + React-Leaflet + Recharts |
| **Lingkup Penggunaan** | Panduan tunggal (*Single Source of Truth*) untuk seluruh tampilan `/`, `/login`, `/warga/*`, `/petugas/*`, `/admin/*`, dan `/reports/[id]` |

---

## 1. Core Philosophy: "Familiar Shadcn UX Ergonomics, Elevated Swiss-Tech Craft"

CivicCare mengadopsi struktur ergonomi dashboard enterprise `shadcn/ui` yang sudah terbukti—*collapsible sidebar*, *sticky breadcrumb header*, kartu KPI presisi, tabel data yang mudah dipindai, serta dialog/drawer yang aksesibel—untuk menjamin **zero learning curve** dan **usabilitas tinggi** bagi warga, petugas lapangan, maupun administrator kota.

Namun, untuk menghindari kesan *template AI* generik, seluruh antarmuka wajib tunduk pada disiplin visual **Swiss-Tech Craft** berikut:

### 1.1 Empat Hukum Visual Mutlak (*Non-Negotiable Visual Rules*)
1. **Zero Heavy Shadows (Larangan Bayangan Tebal pada Kartu):**
   - **DILARANG** menggunakan kelas bayangan berat (`shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl`) pada kartu konten, KPI card, atau panel tabel.
   - Pemisahan kedalaman (*elevation*) dicapai melalui **1px hairline borders** (`border border-zinc-200/80` atau `border border-zinc-200`) dan kontras permukaan halus antara kanvas halaman (`bg-zinc-50/60` / `bg-zinc-50`) dengan permukaan kartu dan sidebar (`bg-white`).
   - *Pengecualian tunggal:* Elemen *floating overlay* di atas peta Leaflet (`filter bar`, `popup`), `DropdownMenu`, dan `Dialog` diperbolehkan memakai `shadow-sm` tipis sekadar untuk keterbacaan di atas tekstur peta.
2. **No Generic AI Gradients (Larangan Gradien & Dekorasi Berlebihan):**
   - **DILARANG** menggunakan gradien dekoratif ungu/biru ala *SaaS template*, *glowing blobs*, *blur orbs*, efek neon, atau *marketing hero section* raksasa yang mendorong konten utama ke bawah lipatan layar (*below the fold*).
   - Hirarki dibangun murni lewat tipografi tajam, permukaan netral bersih, batas 1px yang konsisten, dan aksen semantik yang fungsional.
3. **Architectural Radius Discipline (Disiplin Sudut Presisi):**
   - `rounded-lg` (`8px`): Kartu (`Card`), panel peta, kontainer tabel, *modal dialog*, dan *drawer/sheet* konten.
   - `rounded-md` (`6px`): Tombol (`Button`), kolom input (`Input`, `Select`, `Textarea`), item navigasi sidebar, tab filter, dan item dropdown.
   - `rounded-full`: **Hanya** untuk titik indikator status (`6px`/`8px` dot), avatar pengguna, dan *pill badge* ringkas (`StatusBadge`, *system online pill*).
   - *Dilarang* mencampur `rounded-2xl` atau `rounded-3xl` pada komponen operasional.
4. **High Scannability & Accessible UX Rhythm:**
   - **Maksimal 3 Tingkat Kontras Teks:**
     1. Primer: `text-zinc-950` (judul, angka KPI, nama entitas utama).
     2. Sekunder: `text-zinc-600` (deskripsi, isi laporan, label kolom).
     3. Tersier / Muted: `text-zinc-400` atau `text-zinc-500` (timestamp, metadata, placeholder, header tabel mikro).
   - **Ritme Spasi Konsisten:** Padding internal kartu `p-4` (`16px`) untuk kartu kompak / KPI dan `p-6` (`24px`) untuk formulir atau panel utama; jarak antar grid `gap-4` (`16px`) atau `gap-5` (`20px`).
   - **Status Interaktif Aksesibel:**
     * Hover: `hover:bg-zinc-100/80` pada item navigasi, baris tabel, dan tombol ghost/outline.
     * Keyboard Focus: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2`.
     * Loading & Empty States: Skeleton dengan dimensi persis mengikuti konten asli + *empty state* empatik disertai tombol aksi lanjutan yang jelas.

### 1.2 Matriks Guardrail (Do vs. Don't)

| Aspek | WAJIB Diterapkan (*Do*) | DILARANG Keras (*Don't*) |
| :--- | :--- | :--- |
| **Kartu & Panel** | `bg-white border border-zinc-200/80 rounded-lg` | `shadow-lg`, `shadow-xl`, `rounded-2xl`, `bg-gradient-to-br` |
| **Halaman Utama `/`** | Langsung menampilkan Peta Surveillance + Filter di atas lipatan (*above the fold*) | Hero marketing besar bergradien dengan ilustrasi generik |
| **Data Numerik & ID** | Selalu gunakan `font-mono tabular-nums` pada kode tiket, GPS, KPI, timestamp | Font proporsional biasa yang menyebabkan angka bergeser saat berubah |
| **Status Warna** | Konsisten di 5 titik (Badge, Stepper, Pin Peta, Recharts, Tab) | Memakai warna acak berbeda antara tabel dan peta |
| **Kontras Tombol** | `bg-blue-600 hover:bg-blue-700 text-white` atau `bg-zinc-900 hover:bg-zinc-800 text-white` | Gradien pelangi, tombol transparan sulit dibaca, kontras `< 4.5:1` |

---

## 2. Dashboard Shell Architecture (Shadcn Sidebar Pattern)

Seluruh halaman terproteksi (`/warga/*`, `/petugas/*`, `/admin/*`, serta `/reports/[id]` saat diakses pengguna login) menggunakan **Unified App Shell** berbasis primitif `shadcn/ui Sidebar` agar perpindahan antar peran terasa mulus dan konsisten.

### 2.1 Kerangka Spasial App Shell (Desktop & Mobile)

```
+---------------------------------------------------------------------------------------+
|  LEFT COLLAPSIBLE SIDEBAR         |  TOP STICKY HEADER (h-14 / 56px)                  |
|  Expanded: 240px (w-60)           |  border-b border-zinc-200 bg-white/95             |
|  Collapsed: 64px (w-16)           |  [Toggle] | Dashboard > Detail > CC-20261119-001  |
|  Mobile: Sheet Drawer (280px)     |                      [● Live] [+ Buat Laporan]    |
|  bg-white border-r border-zinc-200+---------------------------------------------------+
|                                   |                                                   |
|  [■] CivicCare                    |  MAIN CONTENT CANVAS                              |
|      PORTAL WARGA / COMMAND CTR   |  bg-zinc-50 min-h-[calc(100vh-56px)]              |
|  -------------------------------  |  px-4 py-5 sm:px-6 lg:px-8                        |
|                                   |  max-w-[1440px] mx-auto space-y-5                 |
|  MENU UTAMA (text-[11px] muted)   |                                                   |
|  [>] Ringkasan          (Active)  |  +-----------+ +-----------+ +-----------+ +----+ |
|  [ ] Buat Laporan                 |  | KPI Card  | | KPI Card  | | KPI Card  | |KPI | |
|  [ ] Peta Publik                  |  +-----------+ +-----------+ +-----------+ +----+ |
|                                   |                                                   |
|                                   |  +----------------------------------------------+ |
|                                   |  | Data Table / Map / Form Workspace            | |
|                                   |  | bg-white border border-zinc-200 rounded-lg   | |
|  -------------------------------  |  +----------------------------------------------+ |
|  [BS] Budi Santoso     [Logout]   |                                                   |
|       [WARGA]                     |                                                   |
+---------------------------------------------------------------------------------------+
```

### 2.2 Anatomi Left Collapsible Sidebar
- **Dimensi & Permukaan:**
  - Expanded: `w-60` (`240px`), `bg-white border-r border-zinc-200 flex flex-col justify-between transition-[width] duration-200`.
  - Collapsed (Desktop/Tablet): `w-16` (`64px`), ikon rata tengah dengan `Tooltip` di sisi kanan saat *hover*.
  - Mobile (`< 768px`): Disembunyikan dari alur utama dan dibuka melalui komponen `shadcn/ui Sheet` (`side="left"`, `w-[280px] p-0`).
- **Sidebar Header (`h-14 px-3.5 border-b border-zinc-200/80 flex items-center gap-2.5`):**
  - Logo mark CivicCare (`h-7 w-7 rounded-md bg-zinc-950 text-white flex items-center justify-center`).
  - Nama `CivicCare` (`text-sm font-semibold tracking-tight text-zinc-950`) + label *workspace* sesuai peran (`text-[11px] font-medium text-zinc-500`):
    * `WARGA`: `Portal Pelaporan Warga`
    * `PETUGAS`: `Field Officer Dispatch`
    * `ADMIN`: `Surveillance Command`
- **Role-Tailored Navigation Groups:**
  Item navigasi menggunakan kelas dasar `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors`:
  - *Default:* `text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-950`
  - *Active:* `bg-zinc-100 text-zinc-950 font-medium` (ikon berubah menjadi `text-blue-600`)

| Role | Grup Navigasi | Item Navigasi | Rute Target | Ikon Lucide |
| :--- | :--- | :--- | :--- | :--- |
| **`WARGA`** | `PORTAL WARGA` | Ringkasan | `/warga/dashboard` | `LayoutDashboard` |
| | | Buat Laporan | `/warga/lapor` | `PlusCircle` |
| | `TRANSPARANSI` | Peta Publik | `/` | `Map` |
| **`PETUGAS`** | `ANTREAN TUGAS` | Antrean Masuk | `/petugas/queue?status=SUBMITTED` | `Inbox` |
| | | Sedang Ditangani | `/petugas/queue?status=IN_PROGRESS` | `Wrench` |
| | | Riwayat Selesai | `/petugas/queue?status=RESOLVED` | `History` |
| | `REFERENSI` | Peta Publik | `/` | `Map` |
| **`ADMIN`** | `SURVEILLANCE` | Surveillance Overview | `/admin/dashboard` | `BarChart3` |
| | | Peta Sebaran | `/admin/dashboard#surveillance-map` | `MapPin` |
| | | Antrean Petugas | `/petugas/queue` | `ClipboardList` |
| | `MANAJEMEN` | Master Kategori | `/admin/master-data?tab=categories` | `Tags` |
| | | Master Wilayah | `/admin/master-data?tab=districts` | `Building2` |
| | `AKUNTABILITAS` | Audit Log | `/admin/audit-logs` | `ScrollText` |

- **Sidebar Footer (`p-3 border-t border-zinc-200/80`):**
  - Menampilkan avatar inisial (`h-8 w-8 rounded-full bg-zinc-900 text-white text-xs font-medium`), nama pengguna (`truncate text-xs font-medium text-zinc-950`), lencana peran (*Role Badge*), dan tombol ikon **Logout** (`LogOut`, `h-8 w-8 rounded-md text-zinc-500 hover:bg-rose-50 hover:text-rose-600`) yang terhubung langsung ke `logoutAction()`.

### 2.3 Anatomi Top Sticky Header
- **Container:** `sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/85 sm:px-6`.
- **Sisi Kiri (Kontrol & Orientasi):**
  - Tombol toggle sidebar (`PanelLeft`, `h-8 w-8 rounded-md hover:bg-zinc-100`).
  - Divider vertikal (`h-4 w-px bg-zinc-200 mx-1`).
  - **Dynamic Breadcrumb** (`text-sm flex items-center gap-1.5`):
    * Segmen induk: `text-zinc-500 hover:text-zinc-900 transition-colors`.
    * Pemisah: `ChevronRight` (`h-3.5 w-3.5 text-zinc-400`).
    * Segmen aktif: `font-medium text-zinc-950` (khusus kode tiket seperti `CC-20261119-001` wajib menggunakan `font-mono tabular-nums`).
- **Sisi Kanan (Aksi Kontekstual & Status Sistem):**
  - **Live System Status Pill:** `hidden sm:inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600` berisi titik hijau 6px (`h-1.5 w-1.5 rounded-full bg-emerald-500`) + teks `Surveillance Aktif`.
  - **Contextual Primary CTA:**
    * Untuk `WARGA`: Tombol `+ Buat Laporan` (`bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 rounded-md text-xs font-medium`) menuju `/warga/lapor`.
    * Untuk `PETUGAS`: Indikator cepat `Perlu Verifikasi` dengan angka *badge* (`font-mono tabular-nums`).
    * Untuk `ADMIN`: Tombol pintas `Master Data` atau `Audit Ledger` (`variant="outline" size="sm"`).

---

## 3. Color Palette & Semantic Tokens (Tailwind CSS)

### 3.1 Surface & Structural Neutral Tokens

| Token Peran | Kelas Tailwind Eksak | Penggunaan |
| :--- | :--- | :--- |
| **App Canvas** | `bg-zinc-50` (atau `bg-zinc-50/60`) | Latar utama seluruh area konten dashboard |
| **Primary Card & Sidebar** | `bg-white border border-zinc-200` (atau `border-zinc-200/80`) | KPI card, kontainer tabel, formulir, sidebar, modal |
| **Recessed Panel** | `bg-zinc-50/80 border border-zinc-200/80` | Header tabel (`thead`), kotak catatan audit, bilah filter, blok koordinat |
| **Interactive Hover Surface** | `hover:bg-zinc-100/80` | Baris tabel, menu sidebar, item dropdown, tombol ghost |
| **High-Contrast Split Panel** | `bg-zinc-950 text-zinc-50` | **Eksklusif** untuk panel kiri branding di `/login` |
| **Hairline Divider** | `border-zinc-200` / `bg-zinc-200` | Garis pemisah 1px vertikal maupun horizontal |

### 3.2 Action & Text Contrast Tokens

| Token Peran | Kelas Tailwind Eksak | Rasio Kontras |
| :--- | :--- | :--- |
| **Brand Primary Action (Civic Blue)** | `bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white` | `> 5.1:1` (WCAG AA+) |
| **Obsidian Primary Action** | `bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white` | `> 15.0:1` (WCAG AAA) |
| **Secondary / Outline Action** | `bg-white border border-zinc-200 text-zinc-900 hover:bg-zinc-100/80` | `> 12.0:1` |
| **Destructive Action (Tolak)** | `bg-rose-600 hover:bg-rose-700 text-white` | `> 4.8:1` (WCAG AA) |
| **Primary Text** | `text-zinc-950` | `> 17.0:1` di atas putih |
| **Secondary Text** | `text-zinc-600` | `> 6.2:1` di atas putih |
| **Muted / Micro-Label Text** | `text-zinc-500` (label) / `text-zinc-400` (ikon & placeholder) | `>= 4.6:1` untuk `zinc-500` |

### 3.3 Deterministic Ticket Status Tokens (Single Source of Truth)
Kelima status FSM **WAJIB** memakai pemetaan warna yang identik di `StatusBadge`, `StateMachineStepper`, `CustomLeafletMarker`, dan grafik `Recharts`.

| Enum `ReportStatus` | Label UI Indonesia | Badge Tailwind Classes | Status Dot (`6px`) | Hex (Leaflet & Recharts) |
| :--- | :--- | :--- | :--- | :--- |
| `SUBMITTED` | Menunggu Verifikasi | `bg-zinc-100 text-zinc-700 border border-zinc-300` | `bg-zinc-500` | `#71717a` |
| `VERIFIED` | Terverifikasi | `bg-sky-50 text-sky-700 border border-sky-200` | `bg-sky-600` | `#0284c7` |
| `IN_PROGRESS` | Sedang Ditangani | `bg-amber-50 text-amber-800 border border-amber-200` | `bg-amber-600 animate-pulse` | `#d97706` |
| `RESOLVED` | Selesai Ditangani | `bg-emerald-50 text-emerald-700 border border-emerald-200` | `bg-emerald-600` | `#059669` |
| `REJECTED` | Ditolak | `bg-rose-50 text-rose-700 border border-rose-200` | `bg-rose-600` | `#e11d48` |

### 3.4 RBAC Role Badge Tokens

| Enum `Role` | Label Singkat | Tailwind Classes |
| :--- | :--- | :--- |
| `WARGA` | Warga | `bg-emerald-50 text-emerald-700 border border-emerald-200` |
| `PETUGAS` | Petugas | `bg-amber-50 text-amber-700 border border-amber-200` |
| `ADMIN` | Admin | `bg-indigo-50 text-indigo-700 border border-indigo-200` |

### 3.5 Recharts Visual Token Configuration
- **Gridlines:** `<CartesianGrid stroke="#e4e4e7" strokeDasharray="3 3" vertical={false} />`
- **Axes:** `tick={{ fill: "#71717a", fontSize: 11 }}`, `axisLine={false}`, `tickLine={false}`.
- **Bar Radius:** `radius={[4, 4, 0, 0]}` (vertikal) atau `radius={[0, 4, 4, 0]}` (horizontal).
- **Primary Series Fill:** `#2563eb` (`blue-600`) untuk volume total; atau gunakan exact Status Hex di atas untuk *stacked bar* / *donut chart*.
- **Custom Tooltip Container:** `rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs shadow-sm` dengan nilai berformat `font-mono tabular-nums font-semibold text-zinc-950`.

---

## 4. Typography & Monospace Telemetry Rules

### 4.1 Konfigurasi Keluarga Font
- **Primary UI Font (`--font-sans`):** `Plus Jakarta Sans` (pilihan utama untuk karakter *civic-tech* modern dan keterbacaan Bahasa Indonesia) atau `Inter` sebagai alternatif langsung, dimuat melalui `next/font/google`.
- **Telemetry Font (`--font-mono`):** `JetBrains Mono` dimuat melalui `next/font/google` untuk seluruh elemen data terstruktur dan telemetri operasional.

### 4.2 Skala Tipografi Standar

| Peran Tipografi | Kelas Tailwind | Ukuran / Line-Height | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Page Title** | `text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950` | `20px–24px / 1.25` | Judul utama setiap halaman dashboard |
| **Section Heading** | `text-base font-semibold tracking-tight text-zinc-950` | `16px / 1.4` | Judul grup konten & kartu analitik utama |
| **Card Title** | `text-sm font-semibold text-zinc-950` | `14px / 1.4` | Judul kartu data, dialog, dan panel samping |
| **Body Default** | `text-sm leading-relaxed text-zinc-600` | `14px / 1.6` | Deskripsi laporan warga, catatan tindakan petugas |
| **Table Cell Text** | `text-sm text-zinc-900` (utama) / `text-xs text-zinc-500` (sub) | `14px / 12px` | Baris data pada antrean tiket & audit ledger |
| **Table & Meta Headers** | `text-xs font-medium text-zinc-500` | `12px / 1.3` | Header kolom tabel (`th`), label KPI, metadata formulir |
| **KPI Metric Value** | `text-2xl font-semibold tracking-tight font-mono tabular-nums text-zinc-950` | `24px / 1.2` | Nilai metrik KPI utama di dashboard |

### 4.3 Mandatory Telemetry Font (`font-mono tabular-nums`)
Untuk menjamin keselarasan vertikal kolom tabel dan presisi ala pusat kendali, kelas **`font-mono tabular-nums`** **WAJIB** diterapkan pada seluruh 6 kategori data berikut:
1. **Nomor Tiket Laporan:** Contoh `CC-20261119-A4B2` (`text-xs font-medium font-mono tabular-nums text-zinc-700`).
2. **Koordinat Geospasial GPS:** Contoh `-6.917500, 107.619100` (selalu diformat 6 angka di belakang koma `toFixed(6)`).
3. **Angka & Persentase KPI Dashboard:** Contoh `18`, `71.4%`, `21.4 jam`, `+4 hari ini`.
4. **Timestamp Audit Log & Riwayat Tiket:** Contoh `19 Nov 2026, 10:36 WIB`.
5. **Counter Tab Antrean & Paginasi:** Contoh `Perlu Verifikasi (4)`, `Menampilkan 1–10 dari 46 entri`.
6. **Indikator Ukuran Berkas Unggahan:** Contoh `1.42 MB / 2.00 MB`.

---

## 5. Page-by-Page UX & Layout Wireframes

### 5.1 Public Portal (`/`) — Spatial-First Transparency
Tidak ada *marketing hero* berukuran besar. Pengunjung langsung disuguhi navigasi bersih, *mission bar* ringkas dengan metrik langsung, dan **Peta Surveillance Publik** penuh di atas lipatan layar (*above the fold*).

```
+---------------------------------------------------------------------------------------+
| TOP PUBLIC NAVBAR (h-14, bg-white border-b border-zinc-200)                           |
| [■ CivicCare]  Peta Publik   Laporan Terbaru             [Masuk / 1-Click Demo ->]    |
+---------------------------------------------------------------------------------------+
| COMPACT MISSION & LIVE TELEMETRY BAR (bg-white border-b border-zinc-200 py-3)         |
| Pemantauan Infrastruktur Publik Kota   | Total: 18 | Aktif: 11 | Selesai: 5 (71.4%)   |
+---------------------------------------------------------------------------------------+
| FULL-WIDTH INTERACTIVE LEAFLET SURVEILLANCE MAP (h-[calc(100vh-148px)] min-h-[520px]) |
|  +----------------------------------------------------+          +------------------+ |
|  | FLOATING FILTER BAR (bg-white/95 border shadow-sm) |          | LEGENDA STATUS   | |
|  | [Semua Wilayah v] [Semua Kategori v] [Status v]    |          | • Menunggu (4)   | |
|  +----------------------------------------------------+          | • Verifikasi (3) | |
|                                                                  | • Ditangani (4)  | |
|             (●)                   (●)                            | • Selesai (5)    | |
|                    [Popup 260px]                                 | • Ditolak (2)    | |
|         (●)                                  (●)                 +------------------+ |
+---------------------------------------------------------------------------------------+
| LAPORAN PUBLIK TERBARU (max-w-7xl mx-auto px-6 py-8, grid-cols-1 md:grid-cols-3 gap-4)|
| +------------------------+ +------------------------+ +------------------------+      |
| | [Foto 16:10]           | | [Foto 16:10]           | | [Foto 16:10]           |      |
| | CC-20261119-001 [Badge]| | CC-20261119-002 [Badge]| | CC-20261119-003 [Badge]|      |
| | Judul Laporan...       | | Judul Laporan...       | | Judul Laporan...       |      |
| | Kec. Pusat • 3j lalu   | | Kec. Utara • 5j lalu   | | Kec. Selatan • 7j lalu |      |
| +------------------------+ +------------------------+ +------------------------+      |
+---------------------------------------------------------------------------------------+
```
- **UX Best Practice:** Pada layar mobile (`< 768px`), *floating filter bar* ditumpuk rapi di atas peta dalam kontainer lipat (*collapsible bar*) agar tidak menutupi area sentuh peta.

---

### 5.2 Login & 1-Click Demo Evaluator (`/login`)
Tata letak *2-column split screen* (`min-h-screen grid lg:grid-cols-12`) yang menyeimbangkan otoritas teknis dengan evaluasi instan tanpa hambatan bagi perekrut.

```
+---------------------------------------+-----------------------------------------------+
| LEFT BRANDING SPLIT (lg:col-span-5)   | RIGHT AUTH WORKSPACE (lg:col-span-7)          |
| bg-zinc-950 text-zinc-50 p-10         | bg-zinc-50 flex items-center justify-center   |
| (Subtle 1px architectural hairline    | p-6 sm:p-10                                   |
|  grid pattern, ZERO glowing blobs)    |                                               |
|                                       |  +-----------------------------------------+  |
| [■] CivicCare                         |  | EVALUASI CEPAT • 1-CLICK DEMO ACCESS    |  |
|     Spatial Public Service Platform   |  | bg-white border border-zinc-200         |  |
|                                       |  |                                         |  |
| [● SYSTEM ONLINE • SURVEILLANCE]      |  | [Warga   ] Buat laporan & lacak ->      |  |
|                                       |  | [Petugas ] Verifikasi & selesaikan ->   |  |
| Platform Pengaduan Geospasial &       |  | [Admin   ] KPI, Peta & Audit Log ->     |  |
| Pusat Kendali Infrastruktur Publik    |  +-----------------------------------------+  |
|                                       |                                               |
| ------------------------------------- |  -------- ATAU MASUK DENGAN EMAIL ----------  |
| 01. Strict Multi-Layer RBAC           |                                               |
| 02. Deterministic State Machine       |  +-----------------------------------------+  |
| 03. Geospatial Pinpoint (OSM)         |  | Masuk Akun Terdaftar                    |  |
| 04. Immutable Transactional Audit Log |  | Email    [ warga@civiccare.id       ]   |  |
|                                       |  | Password [ ••••••••••••             ]   |  |
|                                       |  | [      Masuk ke CivicCare (Blue)      ] |  |
| CivicCare v1.0 • Next.js • Prisma     |  +-----------------------------------------+  |
+---------------------------------------+-----------------------------------------------+
```
- **Aturan Interaksi 1-Click Demo Cards:**
  - Masing-masing kartu peran memakai `border border-zinc-200 rounded-md p-3 hover:bg-zinc-50 hover:border-zinc-300 transition-colors`.
  - Menampilkan *Role Badge* sesuai token (`WARGA`, `PETUGAS`, `ADMIN`), deskripsi 1 baris hal yang bisa diuji, email akun demo dalam `font-mono text-[11px] text-zinc-400`, serta ikon `Loader2 animate-spin` khusus pada tombol yang diklik sementara tombol lain dinonaktifkan (`disabled`).

---

### 5.3 Citizen Dashboard (`/warga/dashboard`) & Create Report (`/warga/lapor`)

#### A. Citizen Dashboard (`/warga/dashboard`)
- **Row 1 — 4-Card KPI Strip (`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`):**
  1. `Total Laporan Saya` (`text-zinc-950`)
  2. `Menunggu / Verifikasi` (`SUBMITTED + VERIFIED`)
  3. `Sedang Ditangani` (`IN_PROGRESS`, aksen titik amber)
  4. `Selesai Ditangani` (`RESOLVED`, aksen titik emerald)
- **Row 2 — Filterable Personal Reports Table Card (`bg-white border border-zinc-200 rounded-lg`):**
  - Header kartu: Search input (`Cari kode tiket atau judul...`) + Status Filter Select + tombol `+ Buat Laporan`.
  - Kolom tabel: `Kode Tiket (mono)` | `Judul & Kategori` | `Wilayah` | `Status (StatusBadge)` | `Waktu Lapor (mono)` | `Aksi (Lihat Detail)`.
  - Pada mobile (`< 768px`), baris tabel otomatis beralih menjadi *stacked report cards* yang rapi.

#### B. Create Geospatial Report (`/warga/lapor`)
Tata letak ergonomis 2 kolom (`grid grid-cols-1 lg:grid-cols-12 gap-5 items-start`):

```
+--------------------------------------------+------------------------------------------+
| LEFT: FORMULIR LAPORAN (lg:col-span-7)     | RIGHT: STICKY SPATIAL & BUKTI (col-5)    |
| bg-white border border-zinc-200 rounded-lg | lg:sticky lg:top-20 space-y-4            |
| p-6 space-y-5                              |                                          |
|                                            | +--------------------------------------+ |
| 1. Judul Laporan *                         | | Tentukan Titik Lokasi (Pin-Drop) *   | |
|    [ Lubang jalan dalam di depan...      ] | | [Interactive Leaflet Map h-[280px]]  | |
|    min 10 karakter • inline Zod error      | |                                      | |
|                                            | | [GPS: -6.187800, 106.823400] [GPS]   | |
| 2. Kategori *          3. Wilayah *        | +--------------------------------------+ |
|    [ Jalan Rusak  v ]     [ Kec. Pusat v ] |                                          |
|                                            | +--------------------------------------+ |
| 4. Detail Alamat / Patokan *               | | Foto Bukti Lapangan *                | |
|    [ Jl. M.H. Thamrin No. 12...          ] | | + - - - - - - - - - - - - - - - - +  | |
|                                            | | | [Upload Icon] Klik / Seret Foto |  | |
| 5. Deskripsi Kondisi Kerusakan *           | | | JPEG, PNG, WEBP • Maks 2.00 MB  |  | |
|    [                                     ] | | + - - - - - - - - - - - - - - - - +  | |
|    [                                     ] | | [Live Preview + Size: 0.84/2.00 MB]  | |
|                                            | +--------------------------------------+ |
| [ Batal ]            [ Kirim Laporan -> ]  |                                          |
+--------------------------------------------+------------------------------------------+
```
- **Validasi Visual Berkas 2MB:** Saat pengguna memilih berkas, tampilkan *thumbnail preview* `aspect-[16/10]`, nama berkas, dan indikator ukuran dalam `font-mono tabular-nums` (hijau jika `<= 2.00 MB`, merah `border-rose-300 bg-rose-50` jika melebihi `2MB` atau format non-gambar).

---

### 5.4 Officer Workspace (`/petugas/queue`)
Dirancang untuk kecepatan triase operasional baik di desktop maupun layar ponsel petugas di lapangan.

- **Status Tabs Bar dengan Live Counters (`border-b border-zinc-200`):**
  - `Perlu Verifikasi` (`SUBMITTED`) — counter `font-mono tabular-nums`
  - `Terverifikasi` (`VERIFIED`) — counter `font-mono tabular-nums`
  - `Sedang Ditangani` (`IN_PROGRESS`) — counter `font-mono tabular-nums`
  - `Selesai / Ditolak` (`RESOLVED` + `REJECTED`) — counter `font-mono tabular-nums`
- **Filter Strip (`bg-zinc-50/80 border border-zinc-200/80 rounded-lg p-3`):**
  - Pencarian kode tiket/judul, filter `District`, dan filter `Category`.
- **Queue Table & Contextual FSM Action Buttons:**
  Setiap baris hanya menampilkan tombol aksi transisi yang **legal menurut FSM**:
  - Jika `SUBMITTED`: Tombol `Verifikasi` (`bg-blue-600 text-white`) + `Tolak` (`variant="outline"` dengan teks `text-rose-600`).
  - Jika `VERIFIED`: Tombol `Mulai Penanganan` (`bg-zinc-900 text-white`).
  - Jika `IN_PROGRESS`: Tombol `Selesaikan & Unggah Bukti` (`bg-emerald-600 hover:bg-emerald-700 text-white`).
  - Jika `RESOLVED` / `REJECTED`: Label terkunci `Status Final` (`text-xs text-zinc-400 font-mono`) + tombol `Lihat Detail`.
- **Focused `shadcn/ui Dialog` Modals:**
  1. **Modal Penolakan (`REJECTED`):** Menampilkan ringkasan kode tiket + kotak peringatan status terminal (`border-rose-200 bg-rose-50 text-rose-800`) + `Textarea` wajib alasan penolakan (`min 10 karakter` dengan counter karakter `font-mono`).
  2. **Modal Penyelesaian (`RESOLVED`):** Menampilkan ringkasan tiket + dropzone unggah foto bukti penyelesaian wajib (`<= 2MB`, JPEG/PNG/WEBP dengan live preview) + `Textarea` catatan perbaikan wajib (`min 15 karakter`).

---

### 5.5 Admin Surveillance Dashboard (`/admin/dashboard`) & Management Views

#### A. Admin Surveillance Overview (`/admin/dashboard`)
Mengikuti tata letak *high-craft shadcn dashboard* 3 baris yang sangat terstruktur:

```
+---------------------------------------------------------------------------------------+
| ROW 1: 4-COLUMN KPI METRIC CARDS (grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4)    |
| +-------------------+ +-------------------+ +-------------------+ +-----------------+ |
| | Total Laporan     | | Rasio Selesai     | | Rata-rata Selesai | | Laporan Aktif   | |
| | 18                | | 31.3%             | | 21.4 jam          | | 11              | |
| | 5 Kec • 5 Kat     | | 5 dari 16 valid   | | Target SLA < 24j  | | 4 Baru • 4 Pros | |
| +-------------------+ +-------------------+ +-------------------+ +-----------------+ |
+---------------------------------------------------------------------------------------+
| ROW 2: 12-COLUMN ANALYTICAL SPLIT (grid-cols-1 xl:grid-cols-12 gap-5)                 |
| +------------------------------------------+ +--------------------------------------+ |
| | MULTI-STATUS SPATIAL MAP (xl:col-span-7) | | BREAKDOWN ANALITIK (xl:col-span-5)   | |
| | Header: Peta Sebaran + Status Toggle     | | Header: Tab [Kategori] [Wilayah]     | |
| |                                          | |                                      | |
| | [Interactive Leaflet Surveillance Map]   | | [Recharts Responsive BarChart]       | |
| |  h-[380px] rounded-md border-zinc-200    | |  h-[380px]                           | |
| |                                          | |  Clean grid, mono tooltip values     | |
| +------------------------------------------+ +--------------------------------------+ |
+---------------------------------------------------------------------------------------+
| ROW 3: RECENT ACTIVITY & AUDIT LEDGER PREVIEW (bg-white border border-zinc-200)       |
| Header: Aktivitas Audit Terbaru           [Kelola Master Data] [Lihat Semua Audit ->] |
| Waktu (mono)       | Tiket (mono)     | Aktor & Role   | Transisi Status    | Catatan |
| 19 Nov, 10:12 WIB  | CC-20261117-0016 | Andi [PETUGAS] | PROSES -> SELESAI  | Bangku..|
| 19 Nov, 09:40 WIB  | CC-20261117-0011 | Andi [PETUGAS] | VERIF  -> PROSES   | Tim...  |
+---------------------------------------------------------------------------------------+
```

#### B. Master Data (`/admin/master-data`) & Global Audit Log (`/admin/audit-logs`)
- **Master Data:** Menggunakan `Tabs` (`Kategori Infrastruktur` | `Wilayah / Kecamatan`), tombol `+ Tambah`, tabel berbatas 1px menampilkan status `Aktif` / `Nonaktif`, jumlah laporan terkait (`font-mono`), serta dialog edit/tambah. Penghapusan fisik dicegah jika memiliki relasi laporan—diganti dengan sakelar *toggle* status `isActive`.
- **Global Audit Ledger:** Tabel *read-only* penuh dengan filter status tujuan (`newStatus`), pencarian kode tiket/nama aktor, kolom waktu (`font-mono tabular-nums`), panah transisi (`SUBMITTED -> VERIFIED`), dan paginasi bersih.

#### C. Shared Ticket Detail Page (`/reports/[id]`)
- Header tiket: Kode Tiket (`font-mono`), `StatusBadge`, Judul, metadata Kategori & Wilayah, serta tombol aksi FSM (hanya muncul bagi `PETUGAS`/`ADMIN` bila tiket belum berstatus terminal).
- Baris Stepper: `StateMachineStepper` penuh di bawah header.
- Konten 2 kolom (`lg:grid-cols-12 gap-5`):
  - Kiri (`lg:col-span-8`): `BeforeAfterPhotoComparator`, Deskripsi Lengkap, Alamat, dan `AuditTrailTimeline`.
  - Kanan (`lg:col-span-4`): Peta Mini Lokasi (`ReportDetailMap`, `h-[240px]`), koordinat GPS (`font-mono`) dengan tombol salin (*Copy Coordinates*), serta Kartu Informasi Pelapor & Petugas Penanggung Jawab.

---

## 6. Signature Component Blueprints

### 6.1 `StatusBadge`
Komponen lencana status terstandar dengan titik indikator `6px`. Wajib dipakai di tabel, kartu, header detail, dan popup peta.

- **Anatomi & Spesifikasi Tailwind:**
  - Wrapper: `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap`
  - Dot Indicator: `h-1.5 w-1.5 shrink-0 rounded-full` (khusus `IN_PROGRESS` ditambah `animate-pulse`)
- **Markup Blueprint:**
```tsx
// Contoh render IN_PROGRESS
<span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 whitespace-nowrap">
  <span className="h-1.5 w-1.5 rounded-full bg-amber-600 animate-pulse" aria-hidden="true" />
  Sedang Ditangani
</span>
```

---

### 6.2 `StateMachineStepper`
Visualisasi horizontal deterministik yang memetakan alur `SUBMITTED -> VERIFIED -> IN_PROGRESS -> RESOLVED` serta jalur cabang terminal `SUBMITTED -> REJECTED`.

- **Anatomi Jalur Normal (4 Tahap):**
  - Kontainer: `rounded-lg border border-zinc-200 bg-white p-4 sm:p-5`
  - Grid Horizontal (`hidden sm:flex items-start justify-between`):
    - **Completed Step:** Lingkaran `h-7 w-7 rounded-full bg-emerald-600 text-white flex items-center justify-center` (`Check` 14px), garis penghubung `h-[1px] flex-1 bg-emerald-500 mt-3.5 mx-2`.
    - **Active Step:** Lingkaran `h-7 w-7 rounded-full border-2 border-blue-600 bg-blue-50 text-blue-700 font-mono text-xs font-semibold` (untuk `IN_PROGRESS` gunakan `border-amber-600 bg-amber-50 text-amber-800`).
    - **Upcoming Step:** Lingkaran `h-7 w-7 rounded-full border border-zinc-300 bg-zinc-50 text-zinc-400 font-mono text-xs`, garis penghubung `h-[1px] flex-1 bg-zinc-200 mt-3.5 mx-2`.
    - Di bawah tiap tahap: Label tahap (`text-xs font-medium`) + Timestamp selesai (`text-[11px] font-mono tabular-nums text-zinc-400` atau `—`).
- **Anatomi Jalur Ditolak (`REJECTED`):**
  - Menampilkan 2 tahap ringkas: `1. Dilaporkan (Completed)` —— `2. Ditolak (Terminal Rose)` dengan lingkaran `bg-rose-600 text-white` (`X` 14px), diikuti kotak `recessed alert` (`mt-3 rounded-md border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-xs text-rose-800`) yang menampilkan `rejectionReason`.
- **Responsive Mobile (`< 640px`):** Berubah menjadi tumpukan vertikal ringkas dengan garis kiri 1px agar label tidak terpotong.

---

### 6.3 `CustomLeafletMarker` & `MapPopupCard`
Menggantikan pin biru standar Leaflet yang generik dengan `L.divIcon` SVG presisi yang menggunakan 5 warna hex semantik resmi.

- **Spesifikasi `L.divIcon` SVG Pin:**
  - Ukuran: `iconSize: [28, 36]`, `iconAnchor: [14, 36]`, `popupAnchor: [0, -34]`.
  - Gaya SVG: Pin tetesan geometris rapi dengan isian hex status (`#71717a`, `#0284c7`, `#d97706`, `#059669`, `#e11d48`), garis luar putih `stroke="#ffffff" stroke-width="2"`, dan lingkaran pusat putih `r="4.5"`. **Tanpa** efek neon/blur.
  - Khusus status `IN_PROGRESS`, tambahkan cincin pulsa halus (`animate-ping` dengan `opacity-30`) di dasar pin agar petugas/admin langsung menangkap lokasi aktif.
- **Spesifikasi Structured `260px` Popup Card:**
  - Lebar terkunci: `w-[260px]` (`maxWidth: 270`, `minWidth: 250`), reset padding default `.leaflet-popup-content` agar rapi.
  - Struktur vertikal:
    1. Baris atas (`flex items-center justify-between gap-2 pb-2 border-b border-zinc-100`): Kode Tiket (`font-mono tabular-nums text-[11px] font-semibold text-zinc-500`) + `StatusBadge` kompak.
    2. Konten (`py-2.5 space-y-1.5`): Judul laporan (`text-sm font-semibold text-zinc-950 line-clamp-2 leading-snug`), metadata Kategori & Wilayah (`text-xs text-zinc-500 flex items-center gap-1.5`).
    3. Footer aksi (`pt-2 border-t border-zinc-100`): Tombol penuh `Lihat Detail Laporan ->` (`w-full inline-flex items-center justify-center rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800`).

---

### 6.4 `BeforeAfterPhotoComparator`
Komponen perbandingan dokumentasi visual lapangan (*Bukti Awal Warga* vs *Bukti Penyelesaian Petugas*) pada halaman `/reports/[id]`.

- **Layout:** `grid grid-cols-1 md:grid-cols-2 gap-4`
- **Frame Kartu Foto:** `overflow-hidden rounded-lg border border-zinc-200 bg-white`
  - **Area Gambar:** `relative aspect-[16/10] w-full bg-zinc-100 overflow-hidden` dengan `object-cover`.
  - **Corner Telemetry Label (Top-Left):**
    * Foto Awal: `absolute left-2.5 top-2.5 rounded-md bg-zinc-950/85 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm` -> `BUKTI AWAL • WARGA`.
    * Foto Selesai: `absolute left-2.5 top-2.5 rounded-md bg-emerald-700/90 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm` -> `BUKTI SELESAI • PETUGAS`.
  - **Caption Footer (`border-t border-zinc-200/80 bg-zinc-50/80 px-3 py-2 flex items-center justify-between text-xs`):**
    * Nama pengunggah + timestamp unggah dalam `font-mono tabular-nums text-zinc-500`.
- **State Belum Selesai (Non-`RESOLVED`):** Panel kanan menampilkan *recessed placeholder* (`aspect-[16/10] border-dashed border-zinc-300 bg-zinc-50 flex flex-col items-center justify-center text-center p-6`) dengan ikon `ImageOff` / `Clock`, pesan informatif (*"Dokumentasi hasil perbaikan akan tampil setelah petugas menyelesaikan penanganan"*), atau pesan status penolakan jika tiket berstatus `REJECTED`.

---

### 6.5 `AuditTrailTimeline`
Buku besar kronologis (*immutable ledger*) yang memperlihatkan akuntabilitas penuh dari setiap transisi `prisma.$transaction`.

- **Anatomi Struktur:**
  - Wrapper: `relative ml-3 space-y-5 border-l border-zinc-200 pl-6`
  - Setiap Entri (`relative`):
    - **Node Titik pada Garis Kiri:** `absolute -left-[29px] top-1 flex h-2.5 w-2.5 items-center justify-center rounded-full ring-4 ring-white` dengan warna hex/Tailwind sesuai `newStatus`.
    - **Baris Header Entri (`flex flex-wrap items-center justify-between gap-2`):**
      * Kiri: Transisi status mikro (`previousStatus -> newStatus` menggunakan `ArrowRight` 12px) atau lencana `Tiket Dibuat` untuk entri pertama (`previousStatus === null`).
      * Kanan: Timestamp (`font-mono tabular-nums text-xs text-zinc-400`).
    - **Baris Aktor (`mt-1 flex items-center gap-2 text-xs text-zinc-600`):**
      * Nama aktor (`font-medium text-zinc-900`) + *RBAC Role Badge* kompak (`px-1.5 py-0 text-[10px]`).
    - **Kotak Catatan Audit (`mt-2 rounded-md border border-zinc-200/80 bg-zinc-50/80 px-3 py-2 text-sm text-zinc-700 leading-relaxed`):**
      * Menampilkan catatan verifikasi, progres pengerjaan, `resolutionNote`, atau `rejectionReason`.

---

### 6.6 `StandardizedEmptyState` & `SkeletonLoadingStates`

#### A. Standardized Empty State
Dipakai setiap kali hasil filter pencarian kosong, warga belum memiliki laporan, atau antrean status tertentu sudah bersih.
```tsx
<div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-12 text-center">
  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-400">
    <Inbox className="h-5 w-5" />
  </div>
  <h3 className="text-sm font-semibold text-zinc-950">
    Belum Ada Laporan di Antrean Ini
  </h3>
  <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
    Tidak ditemukan tiket yang cocok dengan filter status atau wilayah yang Anda pilih saat ini.
  </p>
  <button
    type="button"
    className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-900 hover:bg-zinc-100/80"
  >
    Reset Filter
  </button>
</div>
```

#### B. Dimension-Matched Skeleton Loading States
Seluruh *skeleton* menggunakan `animate-pulse rounded-md bg-zinc-200/70` di dalam wadah asli agar tidak terjadi *Cumulative Layout Shift (CLS)*:
- **KPI Card Skeleton:** Wadah `rounded-lg border border-zinc-200 bg-white p-4 space-y-2.5` berisi bar label (`h-3.5 w-24`), bar angka utama (`h-7 w-16`), dan bar meta (`h-3 w-32`).
- **Data Table Skeleton:** Header tabel asli tetap terlihat; 5 baris *tbody* diisi *placeholder* persis mengikuti lebar kolom (`h-4 w-28` untuk kode tiket, `h-4 w-48` untuk judul, `h-5 w-24 rounded-full` untuk `StatusBadge`).
- **Leaflet Map Skeleton (wajib untuk `next/dynamic` `loading` prop):** Kontainer `flex h-[460px] w-full flex-col items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100/80` dengan ikon `MapPin` berdenyut halus dan teks monospasi `Memuat layer geospasial OpenStreetMap...`.
- **Recharts Skeleton:** Kontainer `h-[380px] rounded-lg border border-zinc-200 bg-white p-5 flex items-end justify-between gap-3` dengan 5 batang vertikal bervariasi tinggi (`h-28`, `h-48`, `h-36`, `h-56`, `h-40`) berwarna `bg-zinc-100 animate-pulse rounded-t-md`.

---

## 7. Implementation Checklist untuk Tim Frontend

Sebelum menganggap sebuah halaman atau komponen siap produksi, pastikan seluruh butir verifikasi berikut terpenuhi:
- [ ] Tidak ada satu pun kelas `shadow-md`, `shadow-lg`, `shadow-xl`, atau gradien latar dekoratif pada kartu dashboard.
- [ ] Seluruh halaman terproteksi terbungkus oleh **Unified Shadcn Sidebar Shell** dengan navigasi yang ketat sesuai peran (`WARGA`, `PETUGAS`, `ADMIN`).
- [ ] Seluruh kode tiket, koordinat GPS (`toFixed(6)`), angka KPI, persentase, dan timestamp menggunakan `font-mono tabular-nums`.
- [ ] Kelima status tiket (`SUBMITTED`, `VERIFIED`, `IN_PROGRESS`, `RESOLVED`, `REJECTED`) menggunakan token kelas Tailwind dan hex warna yang 100% konsisten antara Badge, Stepper, Pin Leaflet, dan Recharts.
- [ ] Setiap tombol aksi dan dialog menyertakan *focus ring* (`focus-visible:ring-2 focus-visible:ring-blue-600`), status *loading* anti-double-click, serta *empty state* dan *skeleton loader* yang presisi.
