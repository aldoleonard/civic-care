# Civic Care Kabupaten Cirebon

Aplikasi web layanan pengaduan warga, penanganan lapangan berbasis SLA, surveilans spasial penyakit dan sanitasi, serta publikasi buletin resmi untuk 40 kecamatan di Kabupaten Cirebon.

Proyek ini menyatukan tiga fokus utama ke dalam satu sistem: portal layanan publik yang transparan, dashboard surveilans spasial infrastruktur serta kesehatan lingkungan, dan penerapan kontrol keamanan aplikasi web sesuai praktik OWASP.

---

## Demo Antarmuka Interaktif

[![Tonton Video Demo Civic Care Kabupaten Cirebon](docs/demo/civic-care-poster.png)](docs/demo/civic-care-showcase.webm)

> Klik gambar di atas untuk membuka video showcase animasi 22 detik ([`docs/demo/civic-care-showcase.webm`](docs/demo/civic-care-showcase.webm)) yang menampilkan alur Portal Publik 40 Kecamatan, Dasbor Surveilans Admin, Tren & Hotspot Kesehatan, Antrean Triase Petugas, dan Formulir Pelaporan Warga.

<details>
<summary>Lihat tangkapan layar resolusi penuh per halaman (6 layar)</summary>

- **Portal Publik & Peta 40 Kecamatan**
  ![Halaman Utama Publik Civic Care](docs/screenshots/landing-page.png)
- **Dasbor Surveilans Eksekutif (Admin)**
  ![Ringkasan Operasi dan Peta Surveilans Admin](docs/screenshots/admin-surveillance.png)
- **Tren Kasus Harian & Pantauan Hotspot Kesehatan**
  ![Tren Kasus Harian dan Hotspot Kesehatan Kabupaten Cirebon](docs/screenshots/admin-trend-hotspot.png)
- **Antrean Penanganan Lapangan (Petugas)**
  ![Antrean Triase dan Filter SLA Petugas](docs/screenshots/petugas-queue.png)
- **Formulir Pelaporan Warga & Titik Lokasi Peta**
  ![Formulir Buat Laporan Warga dengan Peta Interaktif](docs/screenshots/warga-lapor.png)
- **Halaman Masuk & Akses Demo 1-Klik**
  ![Halaman Masuk Civic Care](docs/screenshots/login-page.png)

</details>

---

## Ringkasan Cakupan

Di sisi publik, warga dapat membuka peta sebaran laporan Kabupaten Cirebon (mode pin maupun heatmap), memantau persentase penyelesaian SLA, membaca buletin edukasi resmi, serta melacak progres tiket (`CC-YYYYMMDD-XXXX`) tanpa perlu masuk terlebih dahulu.

Untuk partisipasi warga dan pemantauan wilayah, form laporan mendeteksi laporan aktif serupa dalam radius 150 meter (Haversine) agar warga dapat langsung menekan **Saya Juga Terdampak (+1)** tanpa membuat tiket ganda. Setelah laporan selesai ditangani, pelapor dapat memberi penilaian 1 sampai 5 bintang beserta ulasan singkat yang langsung terbaca oleh petugas, admin, dan teragregasi pada KPI dashboard.

Untuk keamanan perangkat lunak, seluruh rute dilindungi kontrol akses berbasis peran (RBAC) di Edge Middleware sekaligus verifikasi ulang di Server Component dan Server Action. Detail tiket warga memeriksa kepemilikan data untuk mencegah IDOR, pengiriman laporan dilindungi kuota anti-spam per jam serta pembatasan akun bermasalah, unggahan gambar diperiksa hingga *magic bytes*, artikel buletin dirender bebas XSS, ekspor CSV disanitasi dari *formula injection*, autentikasi mendukung 2FA TOTP opsional dan riwayat login, serta setiap perubahan penting tercatat permanen di `AuditLog`.

---

## Fitur Berdasarkan Peran

| Peran | Rute | Kemampuan |
| :--- | :--- | :--- |
| Publik | `/`, `/blog`, `/blog/[slug]` | Membuka peta sebaran laporan Cirebon (Mode Pin dan Mode Heatmap), memeriksa statistik penyelesaian SLA, melacak nomor tiket, dan membaca buletin resmi. |
| Warga | `/warga/dashboard`, `/warga/lapor`, `/warga/laporan/[id]`, `/settings/*` | Mengirim laporan dengan pin peta 40 kecamatan dan foto lapangan (maks. 2 MB), melihat titik laporan aktif sekitar (radius 150 m) untuk mendukung dengan **Saya Juga Terdampak (+1)**, menerima notifikasi in-app, melihat bukti foto sebelum-sesudah, memberi rating kepuasan 1 sampai 5 bintang, serta mengelola profil, kata sandi, dan 2FA. |
| Petugas | `/petugas/queue`, `/petugas/laporan/[id]`, `/settings/*` | Menyaring antrean berdasarkan domain, status, prioritas, status SLA (`Lewat Tenggat`, `Tenggat < 24 Jam`), kecamatan, dan kategori; melihat indikator `+N warga terdampak` di desktop maupun mobile; menghubungi pelapor 1-klik via WhatsApp untuk konfirmasi patokan alamat; memverifikasi tiket sambil mengunci prioritas serta tenggat SLA; menolak laporan disertai alasan; memperbarui progres lapangan; mengunggah bukti selesai; meninjau penilaian warga; dan mengunduh rekap CSV. |
| Admin | `/admin/dashboard`, `/admin/blog`, `/admin/master/*`, `/admin/users`, `/admin/audit-logs`, `/settings/*` | Memantau KPI surveilans dengan filter rentang waktu (`7 Hari`, `30 Hari`, `90 Hari`, `Semua`), mode Heatmap/Pin, grafik tren harian, hotspot kesehatan, dan rata-rata kepuasan warga; menyusun buletin melalui editor WYSIWYG (Tiptap); mengelola master kategori, master 40 wilayah kecamatan, serta akun pengguna (termasuk menonaktifkan akun spam); dan memeriksa atau mengekspor Log Audit Keamanan. |

---

## Alur Status Penanganan

Transisi status laporan dijaga oleh aturan deterministik pada `src/lib/ticket-fsm.ts`:

```text
SUBMITTED (Menunggu Verifikasi)
  ├─> VERIFIED (Terverifikasi, menetapkan prioritas dan target SLA)
  │     └─> IN_PROGRESS (Sedang Ditangani Petugas)
  │           └─> RESOLVED (Selesai, wajib foto bukti dan catatan resmi)
  └─> REJECTED (Ditolak, wajib alasan minimal 15 karakter)
```

Tiket yang sudah berstatus `RESOLVED` atau `REJECTED` bersifat final dan tidak dapat dibuka kembali.

---

## Kontrol Keamanan

| Aspek | Implementasi | Berkas Terkait |
| :--- | :--- | :--- |
| Autentikasi, 2FA & RBAC | Auth.js v5 (sesi JWT dengan revalidasi `isActive` dan peran langsung ke PostgreSQL), hashing `bcryptjs`, dukungan 2FA TOTP opsional (RFC 6238) yang dilindungi dari bypass OAuth maupun reset tanpa sandi, pencatatan `LoginActivity`, dan `requireRole()` / `requireApiUser()`. | `src/middleware.ts`, `src/auth.ts`, `src/lib/totp.ts`, `src/lib/auth-guard.ts` |
| Anti-IDOR (OWASP A01) | Warga hanya dapat membaca tiket miliknya (`report.reporterId === session.user.id`); percobaan akses tiket lain dialihkan ke `/unauthorized`. | `src/app/warga/laporan/[id]/page.tsx` |
| Anti-Spam Laporan | Batas maksimal 5 laporan per jam untuk akun warga, pembatasan otomatis jika terdapat 3 atau lebih laporan ditolak dalam 30 hari terakhir, jeda notifikasi dukungan, dan tombol Nonaktifkan Akun di `/admin/users`. | `src/lib/report-rate-limit.ts`, `src/actions/report-actions.ts`, `src/actions/support-actions.ts`, `src/actions/user-actions.ts` |
| HTTP Security Headers & Health | `Content-Security-Policy`, `Strict-Transport-Security` (produksi), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, serta endpoint `GET /api/health` untuk probe kesiapan PostgreSQL. | `next.config.mjs`, `src/app/api/health/route.ts` |
| Proteksi Login & Daftar | Field honeypot, pembatasan percobaan gagal di Server Action maupun `Credentials.authorize()`, Google reCAPTCHA atau tantangan keamanan bawaan, pesan anti-enumerasi akun, serta login demo yang otomatis nonaktif di produksi kecuali `ENABLE_DEMO_LOGIN="true"`. | `src/lib/security/auth-guard.ts`, `src/actions/auth-actions.ts`, `src/auth.ts` |
| Validasi Unggahan | Whitelist MIME (`JPG`, `PNG`, `WEBP`), verifikasi *magic bytes* biner, batas ukuran 2 MB, penamaan `crypto.randomUUID()`, dan penjagaan *path traversal*. | `src/lib/upload-service.ts` |
| Anti-XSS Buletin | Konten dari editor WYSIWYG Tiptap dikonversi ke Markdown bersih dan dirender lewat `react-markdown` tanpa `rehype-raw` maupun `dangerouslySetInnerHTML`. | `src/lib/rich-text-markdown.ts`, `src/components/blog/safe-markdown-renderer.tsx` |
| Anti-CSV Injection & Audit | Penyaringan karakter awal formula (`=`, `+`, `-`, `@`) pada ekspor CSV khusus peran berwenang, serta pencatatan seluruh mutasi ke `AuditLog` dalam transaksi Prisma. | `src/lib/security/csv-export.ts`, `src/app/api/export/*` |

---

## Teknologi

| Lapisan | Teknologi |
| :--- | :--- |
| Framework & Bahasa | Next.js 15 (App Router), React 19, TypeScript (`strict: true`) |
| Antarmuka | Tailwind CSS, Radix UI / shadcn primitives, Lucide Icons |
| Basis Data & ORM | PostgreSQL 16 (Docker Compose), Prisma ORM v6 |
| Autentikasi & Validasi | Auth.js (NextAuth v5 Beta), `bcryptjs`, RFC 6238 TOTP (`node:crypto`), Zod, React Hook Form |
| Peta Spasial | Leaflet, React-Leaflet, OpenStreetMap |
| Editor Buletin | Tiptap WYSIWYG, `react-markdown` |
| Pengujian & CI | Node Test Runner (`tsx --test`), GitHub Actions (`.github/workflows/ci.yml`) |

---

## Menjalankan Proyek di Komputer Lokal

### Prasyarat
- Node.js 20 atau lebih baru
- Docker dan Docker Compose

### Langkah Instalasi

1. Clone repositori dan masuk ke direktori proyek:
   ```bash
   git clone <url-repositori-anda>
   cd civiccare
   ```

2. Jalankan PostgreSQL 16 melalui Docker Compose:
   ```bash
   docker compose up -d
   ```

3. Pasang dependensi:
   ```bash
   npm install
   ```

4. Salin berkas konfigurasi environment:
   ```bash
   cp .env.example .env
   ```
   Untuk pengujian lokal, nilai bawaan pada `.env.example` sudah cukup agar aplikasi berjalan. Google OAuth, reCAPTCHA, dan `RESEND_API_KEY` bersifat opsional; bila dikosongkan, aplikasi tetap berjalan normal memakai tantangan keamanan bawaan dan notifikasi in-app. Jika suatu saat di-deploy ke server publik, ganti `AUTH_SECRET` dengan kunci acak (`openssl rand -base64 32`) dan ubah kata sandi seluruh akun bawaan.

5. Terapkan skema basis data dan jalankan seeder data awal Kabupaten Cirebon:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
   Seeder bersifat idempoten dan mengisi 4 akun demo, 6 kategori layanan (3 Infrastruktur dan 3 Kesehatan & Sanitasi), seluruh 40 kecamatan resmi Kabupaten Cirebon (`KEC-01` hingga `KEC-40`), 18 laporan lintas status dan prioritas, 5 buletin resmi, serta catatan audit awal.

6. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) untuk melihat halaman publik, atau [http://localhost:3000/login](http://localhost:3000/login) untuk masuk menggunakan kartu demo satu klik.

---

## Akun Demo

Seluruh akun bawaan menggunakan kata sandi `Password123!` (2FA nonaktif secara default agar mudah diuji):

| Peran | Nama | Email | Rute Awal |
| :--- | :--- | :--- | :--- |
| `ADMIN` | Rina Wijaya | `admin@civiccare.id` | `/admin/dashboard` |
| `PETUGAS` | Andi Pratama | `petugas@civiccare.id` | `/petugas/queue` |
| `WARGA` | Budi Santoso | `warga@civiccare.id` | `/warga/dashboard` |
| `WARGA` | Siti Aminah | `siti.warga@civiccare.id` | `/warga/dashboard` |

---

## Daftar Perintah

| Perintah | Keterangan |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan Next.js |
| `npm run build` | Membangun bundle produksi |
| `npm run typecheck` | Memeriksa tipe TypeScript (`tsc --noEmit`) |
| `npm run lint` | Menjalankan pemeriksaan ESLint |
| `npm test` | Menjalankan unit test (Haversine, TOTP 2FA, dan anti-spam quota) |
| `npm run db:up` / `npm run db:down` | Menyalakan atau menghentikan kontainer PostgreSQL |
| `npm run db:push` | Menyinkronkan skema Prisma ke PostgreSQL |
| `npm run db:seed` | Mengisi ulang data awal secara idempoten |
| `npm run db:studio` | Membuka antarmuka Prisma Studio |

---

## Dokumen Terkait

- [PRD.md](PRD.md): spesifikasi kebutuhan produk, alur peran, dan struktur data.
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md): panduan warna, tipografi, komponen, dan tata letak.
- [SECURITY.md](SECURITY.md): arsitektur keamanan, pemetaan kontrol OWASP, dan daftar uji keamanan.
