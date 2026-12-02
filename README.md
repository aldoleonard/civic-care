<p align="center">
  <img src="./public/images/logo-kab-cirebon.svg" alt="Lambang Kabupaten Cirebon" width="72" />
</p>

<h1 align="center">Civic Care Kabupaten Cirebon</h1>

<p align="center">
  Platform layanan pengaduan warga, penanganan lapangan berbasis SLA, surveilans spasial infrastruktur serta kesehatan lingkungan, dan publikasi buletin resmi untuk 40 kecamatan di Kabupaten Cirebon.
</p>

<p align="center">
  <a href="#tampilan-aplikasi">Tampilan</a> ·
  <a href="#fitur-utama">Fitur Utama</a> ·
  <a href="#arsitektur-sistem">Arsitektur</a> ·
  <a href="#menjalankan-secara-lokal">Instalasi Lokal</a> ·
  <a href="#akun-demo">Akun Demo</a> ·
  <a href="./SECURITY.md">Keamanan</a>
</p>

---

## Ringkasan Proyek

Civic Care menyatukan tiga pilar utama ke dalam satu aplikasi web terpadu: portal pengaduan publik yang transparan, sistem manajemen penanganan lapangan berbasis SLA dan surveilans spasial 40 kecamatan, serta penerapan kontrol keamanan aplikasi web sesuai praktik OWASP lengkap dengan CMS buletin resmi.

Warga dapat melacak nomor tiket (`CC-YYYYMMDD-XXXX`) dan memantau peta sebaran laporan tanpa login, mengirim aduan dengan titik peta serta deteksi duplikat radius 150 meter (*Saya Juga Terdampak*), lalu memberi penilaian kepuasan setelah bukti foto perbaikan diunggah petugas. Seluruh transisi status dijaga oleh *Finite State Machine* (FSM) deterministik dan tercatat permanen di `AuditLog`.

---

## Tampilan Aplikasi

### Tampilan Desktop

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/landing-page.jpg" alt="Portal Publik Civic Care" width="100%" /><br />
      <sub><strong>Portal Publik</strong> - Hero, pelacakan tiket, peta 40 kecamatan, dan buletin resmi</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/admin-surveillance.jpg" alt="Dasbor Surveilans Admin" width="100%" /><br />
      <sub><strong>Dasbor Surveilans Admin</strong> - KPI rentang waktu, Mode Pin/Heatmap, dan sebaran wilayah</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/admin-trend-hotspot.jpg" alt="Tren Kasus Harian dan Hotspot Kesehatan" width="100%" /><br />
      <sub><strong>Tren &amp; Hotspot Kesehatan</strong> - Grafik harian infrastruktur vs kesehatan dan pantauan klaster</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/petugas-queue.jpg" alt="Antrean Penanganan Lapangan Petugas" width="100%" /><br />
      <sub><strong>Antrean Petugas</strong> - Filter domain, prioritas, tenggat SLA, indikator warga terdampak, dan ekspor CSV</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/warga-lapor.jpg" alt="Formulir Pelaporan Warga dan Peta" width="100%" /><br />
      <sub><strong>Formulir Lapor Warga</strong> - Pin peta 40 kecamatan, deteksi duplikat 150m, dan unggah foto</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/login-page.jpg" alt="Halaman Masuk dan Akses Demo" width="100%" /><br />
      <sub><strong>Masuk &amp; Akses Demo</strong> - Autentikasi kredensial, Google OAuth, reCAPTCHA, dan tombol demo 1-klik</sub>
    </td>
  </tr>
</table>

### Tampilan Mobile

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/mobile-landing.jpg" alt="Landing Page Mobile Portrait" width="260" /><br />
      <sub><strong>Portal Publik</strong> - Hero responsif, tombol CTA sejajar, dan pelacakan tiket</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/mobile-warga-lapor.jpg" alt="Form Lapor Warga Mobile Portrait" width="260" /><br />
      <sub><strong>Lapor Warga</strong> - Peta titik lokasi, deteksi laporan sekitar, dan unggah foto</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/mobile-petugas-queue.jpg" alt="Antrean Petugas Mobile Portrait" width="260" /><br />
      <sub><strong>Antrean Petugas</strong> - Kartu triase lapangan dan indikator warga terdampak</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/mobile-audit-logs.jpg" alt="Log Audit Keamanan Mobile Portrait" width="260" /><br />
      <sub><strong>Log Audit Keamanan</strong> - Filter peran, catatan permanen, dan ekspor CSV</sub>
    </td>
  </tr>
</table>

---

## Fitur Utama

### Publik dan Peta Pantauan
- Peta interaktif Leaflet Kabupaten Cirebon (`Mode Pin` dan `Mode Heatmap`) yang hanya menampilkan laporan berstatus `VERIFIED`, `IN_PROGRESS`, dan `RESOLVED` dengan redaksi PII pelapor.
- Pencarian tiket publik (`CC-YYYYMMDD-XXXX`) langsung dari halaman utama yang membuka dialog detail progres 4 tahap beserta bukti foto sebelum dan sesudah.
- Indeks dan pembaca Buletin Resmi (`/blog`, `/blog/[slug]`) yang dirender aman dari XSS.

### Warga (`WARGA`)
- Pengiriman laporan dengan pin koordinat 40 kecamatan dan unggah foto lapangan (JPG/PNG/WEBP maks 2 MB, diverifikasi *magic bytes*).
- Deteksi laporan aktif serupa dalam radius 150 meter (Haversine) dengan tombol **Saya Juga Terdampak (+1)** tanpa membuat tiket ganda.
- Pelacakan progres pribadi dengan proteksi anti-IDOR, notifikasi in-app, pembanding foto sebelum-sesudah, serta penilaian kepuasan 1 sampai 5 bintang pada laporan `RESOLVED`.
- Pengaturan profil mandiri, rotasi kata sandi, 2FA TOTP opsional (RFC 6238), dan riwayat login (`/settings/*`).

### Petugas Lapangan (`PETUGAS`)
- Antrean triase dengan filter domain (`Infrastruktur Publik`, `Kesehatan & Sanitasi`), status, prioritas, status SLA (`Lewat Tenggat`, `Tenggat < 24 Jam`), kecamatan, dan kategori, lengkap dengan indikator `+N warga terdampak`.
- Verifikasi tiket dengan penetapan prioritas, PIC, dan target SLA (menggunakan *DatePicker* native di mobile/tablet dan *DatePicker* preset di desktop), penolakan dengan alasan wajib, pembaruan progres, dan penutupan tiket wajib foto bukti.
- Tautan 1-klik **Hubungi via WhatsApp** (otomatis menyertakan nomor tiket) untuk konfirmasi patokan alamat ke warga, serta ekspor rekap CSV aman dari *formula injection*.

### Admin Command Center (`ADMIN`)
- Dasbor surveilans dengan filter rentang waktu (`7 Hari`, `30 Hari`, `90 Hari`, `Semua`), KPI penyelesaian & SLA, rata-rata kepuasan warga, grafik tren harian, peringkat 40 kecamatan, dan pantauan hotspot kesehatan.
- CMS Buletin Resmi (`/admin/blog`) dengan editor WYSIWYG Tiptap dan siklus `DRAFT -> PUBLISHED -> ARCHIVED`.
- Manajemen Master Kategori, Master 40 Wilayah Kecamatan dengan *map picker*, serta Manajemen Pengguna (`/admin/users`) termasuk penonaktifan akun spam (`User.isActive`) yang berlaku seketika.
- Buku besar Log Audit Keamanan (`/admin/audit-logs`) bersifat *append-only* (*read-only*) lengkap dengan ekspor CSV khusus admin.

---

## Arsitektur Sistem

```mermaid
flowchart LR
  subgraph Client["Browser (React 19 + Tailwind CSS)"]
    UI["Landing Page & Dashboard Shell"]
    Map["React-Leaflet (Pin & Heatmap)"]
    Charts["Bespoke SVG Charts & Tiptap"]
  end

  subgraph Server["Next.js 15 App Router (TypeScript Strict)"]
    MW["Edge Middleware (RBAC + CSP/HSTS Headers)"]
    Guard["Auth Guard (DB-Revalidated isActive & Role) + Zod"]
    Domain["Ticket FSM, Haversine, TOTP 2FA & Upload Guard"]
    API["Route Handlers (/api/health, /api/export, /api/notifications)"]
  end

  subgraph Infra["PostgreSQL 16 & Local Media"]
    PG[("PostgreSQL 16 (Docker)")]
    Disk[("public/uploads/{reports,resolutions,blog}/")]
  end

  UI --> MW
  Map --> MW
  Charts --> MW
  MW --> Guard --> Domain
  MW --> API --> Guard
  Domain --> PG
  Domain --> Disk
  API --> PG
```

### Alur Status Laporan (FSM)
Transisi status dikunci secara deterministik pada `src/lib/ticket-fsm.ts`:

```text
SUBMITTED (Menunggu Verifikasi)
  ├─> VERIFIED (Terverifikasi, mengunci prioritas & target SLA)
  │     └─> IN_PROGRESS (Sedang Ditangani Petugas)
  │           └─> RESOLVED (Selesai, wajib foto bukti & catatan resmi)
  └─> REJECTED (Ditolak, wajib alasan minimal 15 karakter)
```

Tiket berstatus `RESOLVED` dan `REJECTED` bersifat final dan tidak dapat diubah kembali.

### Sorotan Rekayasa & Keamanan
- **Revalidasi Sesi ke Database:** `requireAuth()`, `requireRole()`, dan `requireApiUser()` memverifikasi ulang `User.isActive` dan `User.role` di PostgreSQL per request (di-deduplikasi dengan `React.cache()`) sehingga penonaktifan akun atau perubahan peran langsung berlaku tanpa menunggu JWT kedaluwarsa.
- **Proteksi Autentikasi & 2FA:** Lockout percobaan gagal berjalan di Server Action maupun `Credentials.authorize()`, verifikasi sandi dilakukan sebelum menampilkan status akun/2FA (anti-enumerasi), 2FA TOTP tidak bisa di-bypass lewat Google OAuth maupun di-reset tanpa sandi, dan login demo otomatis nonaktif di produksi kecuali `ENABLE_DEMO_LOGIN="true"`.
- **Upload, Anti-XSS & Anti-CSV Injection:** Unggahan gambar memverifikasi MIME whitelist, *magic bytes* biner, batas 2 MB, dan penamaan UUID; buletin dirender via `react-markdown` tanpa `rehype-raw`; ekspor CSV membatasi jumlah baris dan menyaring karakter awal formula (`=`, `+`, `-`, `@`, `|`).
- **Observabilitas & CI:** Menyediakan endpoint `GET /api/health` untuk pengecekan koneksi PostgreSQL serta pipeline GitHub Actions (`.github/workflows/ci.yml`) yang menjalankan validasi Prisma, `typecheck`, dan unit test.

---

## Stack Teknologi dan Struktur Folder

| Bagian | Teknologi |
| :--- | :--- |
| Framework & Bahasa | Next.js 15 (App Router, Turbopack), React 19, TypeScript (`strict: true`) |
| Antarmuka & Peta | Tailwind CSS, Radix UI / shadcn primitives, Lucide Icons, Leaflet & React-Leaflet |
| Basis Data & ORM | PostgreSQL 16 (Docker Compose), Prisma ORM v6 |
| Autentikasi & Keamanan | Auth.js v5, `bcryptjs`, RFC 6238 TOTP (`node:crypto`), Zod, React Hook Form |
| Editor & Pengujian | Tiptap WYSIWYG, `react-markdown`, Node Test Runner (`tsx --test`), GitHub Actions |

```text
civiccare/
├── prisma/                 # Skema Prisma dan seeder 40 kecamatan Kabupaten Cirebon
├── public/                 # Aset publik, lambang daerah SVG, foto contoh, dan unggahan lokal
├── docs/                   # Tangkapan layar aplikasi untuk README
├── src/
│   ├── actions/            # Server Actions (auth, report, officer, blog, master-data, security)
│   ├── app/                # Halaman App Router (/, /blog, /warga, /petugas, /admin, /settings, /api)
│   ├── components/         # Komponen UI, peta spasial, grafik SVG, editor Tiptap, dan modal
│   └── lib/                # Prisma singleton, auth-guard, ticket-fsm, TOTP, Haversine, unit test
├── docker-compose.yml      # Kontainer PostgreSQL 16 Alpine
├── PRD.md                  # Spesifikasi produk, alur peran, dan struktur data
├── DESIGN_SYSTEM.md        # Sistem desain, tipografi, warna, dan aturan komponen (v5.3)
├── SECURITY.md             # Arsitektur keamanan OWASP, kontrol, dan uji verifikasi (v2.2)
└── AGENT_RULES.md          # Standar rekayasa dan aturan pengembangan proyek
```

---

## Menjalankan Secara Lokal

### Prasyarat
- Node.js `>= 20`
- Docker dan Docker Compose

### 1. Jalankan PostgreSQL 16
```bash
docker compose up -d
```

### 2. Pasang Dependensi dan Konfigurasi Environment
```bash
npm install
cp .env.example .env
```
Nilai bawaan di `.env.example` sudah cukup untuk pengujian lokal. Google OAuth, reCAPTCHA, `RESEND_API_KEY`, dan `ENABLE_DEMO_LOGIN` bersifat opsional. Untuk deployment produksi, ganti `AUTH_SECRET` dengan kunci acak (`openssl rand -base64 32`) dan ubah kata sandi seluruh akun bawaan.

### 3. Terapkan Skema Database dan Seeder
```bash
npx prisma db push
npm run db:seed
```
Seeder bersifat idempoten dan mengisi 4 akun demo, 6 kategori layanan (3 Infrastruktur, 3 Kesehatan & Sanitasi), seluruh 40 kecamatan resmi Kabupaten Cirebon (`KEC-01` hingga `KEC-40`), 18 laporan lintas status, 5 buletin resmi, serta log audit awal.

### 4. Jalankan Aplikasi
```bash
npm run dev
```
Aplikasi berjalan di `http://localhost:3000` dengan endpoint pengecekan kesehatan di `GET /api/health`. Untuk menguji performa mode produksi secara lokal, jalankan `npm run build && npm start`.

### 5. Jalankan Pengujian Otomatis
```bash
npm run typecheck
npm test
```

---

## Akun Demo

Halaman `/login` menyediakan tombol **Demo 1-Klik** (aktif di mode pengembangan lokal) yang terhubung ke akun hasil seeder dengan kata sandi `Password123!` (2FA nonaktif secara default):

| Peran | Nama | Email | Rute Awal |
| :--- | :--- | :--- | :--- |
| `ADMIN` | Rina Wijaya | `admin@civiccare.id` | `/admin/dashboard` |
| `PETUGAS` | Andi Pratama | `petugas@civiccare.id` | `/petugas/queue` |
| `WARGA` | Budi Santoso | `warga@civiccare.id` | `/warga/dashboard` |
| `WARGA` | Siti Aminah | `siti.warga@civiccare.id` | `/warga/dashboard` |

Contoh nomor tiket siap uji pelacakan publik di halaman utama: `CC-20261119-0015`.

---

## Dokumentasi Terkait

- [PRD.md](./PRD.md) - Spesifikasi produk, alur pengguna, FSM, dan model data.
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) - Panduan desain, warna, tipografi, dan komponen (v5.3).
- [SECURITY.md](./SECURITY.md) - Arsitektur keamanan OWASP, kontrol, dan daftar uji keamanan (v2.2).
- [AGENT_RULES.md](./AGENT_RULES.md) - Standar rekayasa dan aturan pengembangan proyek.
