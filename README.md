# Civic Care Kabupaten Cirebon

Aplikasi web layanan pengaduan warga, manajemen penanganan lapangan berbasis SLA, surveilans spasial penyakit dan sanitasi, serta publikasi buletin resmi untuk 40 kecamatan di Kabupaten Cirebon.

Proyek ini menyatukan kebutuhan dari tiga mata kuliah ke dalam satu sistem yang saling terhubung: layanan pemerintahan berbasis transparansi publik, dashboard pemantauan sebaran penyakit dan sanitasi wilayah, serta penerapan kontrol keamanan aplikasi web sesuai praktik OWASP.

---

## Ringkasan Cakupan

Di sisi publik, warga dapat membuka peta sebaran laporan Kabupaten Cirebon, memantau persentase penyelesaian SLA, membaca buletin edukasi resmi, serta melacak progres tiket (`CC-YYYYMMDD-XXXX`) tanpa perlu masuk terlebih dahulu.

Untuk pemantauan penyakit dan sanitasi, dashboard memisahkan domain Infrastruktur Publik dari Penyakit & Sanitasi (DBD, ISPA, sanitasi air). Admin dapat melihat sebaran titik pada peta 40 kecamatan, membaca grafik tren harian 10 hari, serta memantau daftar kecamatan berstatus Siaga atau Waspada berdasarkan jumlah kasus aktif.

Untuk keamanan perangkat lunak, seluruh rute dilindungi kontrol akses berbasis peran (RBAC) di Edge Middleware sekaligus verifikasi ulang di Server Component dan Server Action. Detail tiket warga memeriksa kepemilikan data untuk mencegah IDOR, unggahan gambar diperiksa hingga *magic bytes*, artikel buletin dirender bebas XSS, ekspor CSV disanitasi dari *formula injection*, header keamanan HTTP dipasang pada konfigurasi Next.js, dan setiap perubahan status tercatat permanen di `AuditLog`.

---

## Fitur Berdasarkan Peran

| Peran | Rute | Kemampuan |
| :--- | :--- | :--- |
| Publik | `/`, `/blog`, `/blog/[slug]` | Membuka peta sebaran laporan Cirebon, memeriksa statistik penyelesaian SLA, melacak nomor tiket, dan membaca buletin resmi. |
| Warga | `/warga/dashboard`, `/warga/lapor`, `/warga/laporan/[id]` | Mengirim laporan dengan pin peta 40 kecamatan dan foto lapangan (maks. 2 MB), menyaring status tiket pribadi, dan melihat bukti foto sebelum-sesudah penanganan. |
| Petugas | `/petugas/queue`, `/petugas/laporan/[id]` | Menyaring antrean berdasarkan domain, status, prioritas, kecamatan, dan kategori; memverifikasi tiket sambil mengunci prioritas serta tenggat SLA; menolak laporan disertai alasan; memperbarui progres lapangan; mengunggah bukti selesai; dan mengunduh rekap CSV. |
| Admin | `/admin/dashboard`, `/admin/blog`, `/admin/master/*`, `/admin/users`, `/admin/audit-logs` | Memantau KPI surveilans, grafik tren harian, hotspot kesehatan, dan sebaran wilayah; menyusun buletin melalui editor WYSIWYG (Tiptap); mengelola master kategori, master 40 wilayah kecamatan, serta akun pengguna; dan memeriksa atau mengekspor Log Audit Keamanan. |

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
| Autentikasi & RBAC | Auth.js v5 (sesi JWT), hashing `bcryptjs`, pembatasan rute di Middleware, dan `requireRole()` di Server Component serta Server Action. | `src/middleware.ts`, `src/auth.ts`, `src/lib/auth-guard.ts` |
| Anti-IDOR (OWASP A01) | Warga hanya diizinkan membaca tiket miliknya (`report.reporterId === session.user.id`); percobaan akses tiket lain dialihkan ke `/unauthorized`. | `src/app/warga/laporan/[id]/page.tsx` |
| HTTP Security Headers | `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, dan `Permissions-Policy`. | `next.config.mjs` |
| Proteksi Login & Daftar | Field honeypot, pembatasan laju permintaan, Google reCAPTCHA atau tantangan keamanan bawaan, serta pesan reset sandi anti-enumerasi akun. | `src/lib/security/auth-guard.ts`, `src/actions/auth-actions.ts` |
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
| Autentikasi & Validasi | Auth.js (NextAuth v5 Beta), `bcryptjs`, Zod, React Hook Form |
| Peta Spasial | Leaflet, React-Leaflet, OpenStreetMap |
| Editor Buletin | Tiptap WYSIWYG, `react-markdown` |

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
   Untuk pengujian lokal, nilai bawaan pada `.env.example` sudah cukup agar aplikasi berjalan. Google OAuth dan reCAPTCHA bersifat opsional; bila dikosongkan, halaman masuk memakai tantangan keamanan bawaan. Jika suatu saat di-deploy ke server publik, ganti `AUTH_SECRET` dengan kunci acak (`openssl rand -base64 32`) dan ubah kata sandi seluruh akun bawaan.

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

Seluruh akun bawaan menggunakan kata sandi `Password123!`:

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
| `npm run db:up` / `npm run db:down` | Menyalakan atau menghentikan kontainer PostgreSQL |
| `npm run db:push` | Menyinkronkan skema Prisma ke PostgreSQL |
| `npm run db:seed` | Mengisi data awal 40 kecamatan dan contoh laporan |
| `npm run db:studio` | Membuka Prisma Studio di browser |

---

## Dokumen Rancangan

- [PRD.md](./PRD.md) : Spesifikasi fitur, cakupan Kabupaten Cirebon, dan matriks rute RBAC
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) : Aturan tipografi, warna, dan konsistensi komponen
- [SECURITY.md](./SECURITY.md) : Model ancaman OWASP Top 10 dan skenario pengujian keamanan
- [AGENT_RULES.md](./AGENT_RULES.md) : Batasan arsitektur dan konvensi kode
