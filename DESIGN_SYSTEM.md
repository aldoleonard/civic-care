# Design System & UI/UX Architecture Specification: CivicCare
**Hybrid CivicTech Platform: Pengaduan Layanan Publik, Manajemen Work Order Lapangan, Surveilans Kesehatan & Buletin Resmi (Kabupaten Cirebon)**

| Document Attribute | Specification |
| :--- | :--- |
| **Product** | **CivicCare Kabupaten Cirebon** |
| **Design System Version** | `4.2.0` (Strict Civic Green Brand Identity, Full-Width Hero with Modal Ticket Lookup & Apple Squircle Corners) |
| **Design References** | `ikn.go.id` Nusantara, `Minvip` (4-Numeral Stat Strip, 3x2 Featured Grid & Dark Process Container), `Careloop` (Split 2-Column Hairline FAQ), `Apple Human Interface` (Continuous Squircle Corners & Focused Modal Dialogs) |
| **Stack** | Next.js 15 App Router, Tailwind CSS, CLI-installed `shadcn/ui`, Lucide Icons, React-Leaflet (OpenStreetMap), Recharts (`ChartContainer`), Official Lambang Kabupaten Cirebon SVG |
| **Language Policy** | Architecture & design tokens documented in English; **all** user-facing UI labels, navigation links, empty states, status badges, and validation errors MUST remain in plain, concise **Indonesian** without em dashes |

---

## 1. Visual Philosophy: "Warm Limestone & Deep Forest Civic Craft" (Strict Anti-Slop Rules)

CivicCare serves citizens of all ages across Kabupaten Cirebon (from students to elderly residents), outdoor field officers, and regency administrators. Every interface decision must pass the **Anti-Slop Purpose & Craftsmanship Standard**:

### 1.1 Strictly Banned AI-Slop Patterns
- **No Glassmorphism or Translucent Card Grids:** Never place translucent frosted cards (`bg-white/10`, `backdrop-blur`) over dark or gradient sections. All surfaces must be solid and architectural.
- **No Nested Cards:** Maximum 1 card container layer (`Card > Content`). Never wrap bordered cards inside another bordered card container.
- **No All-Caps Body or Wide-Tracked Eyebrows:** Never use `uppercase`, `tracking-wider`, or `tracking-widest` on paragraphs, eyebrows, or badges. Use natural Sentence case or Title Case.
- **No Undersized Functional Text:** Never use `text-[10px]` or `text-[11px]`. Body copy, descriptions, form labels, buttons, and action links must be `14px` (`text-sm`) to `16px` (`text-base`).
- **No Overlong Lines or Tight Line-Heights:**
  - All paragraphs (`p`, `li`, `dd`, `figcaption`) enforce `line-height: 1.65` (`leading-[1.65]`) and `max-width: 52ch–60ch` so lines never exceed 60–65 characters at any breakpoint.
  - All headings (`h1`, `h2`, `h3`, `h4`) enforce `line-height: 1.24–1.35` and `max-width: 20ch–28ch`.
- **No Wireframe Image Placeholders:** Every report, resolution proof, and bulletin cover uses real field photography (`/images/photos/*`).
- **No Repeated Eyebrows or Duplicate Stat Strips:** Section headings stand on their own without repetitive small eyebrow labels above every `<h2>`, and statistics are stated once in context rather than duplicated across multiple banners.

---

## 2. Color Palette & WCAG AAA Semantic Token System

All core text pairings have been verified with the WCAG 2.2 contrast formula and pass **WCAG AAA (>= 7.0:1)**:

### 2.1 Core Surface & Brand Tokens (`tailwind.config.ts`)

| Token Name | Hex Value | Contrast Ratio | Purpose |
| :--- | :--- | :--- | :--- |
| **`civic.canvas`** | `#F5F4EE` | Base | Warm limestone editorial page background |
| **`civic.stone`** | `#ECEAE2` | Base | Secondary recessed section background |
| **`civic.surface`** | `#FFFFFF` | Base | Solid card, navbar, form, and lookup panel surface |
| **`civic.border`** | `#D8D6CC` | 1px Hairline | Architectural stone border for cards, inputs, and dividers |
| **`civic.pine`** | `#0E261E` | 15.97:1 (vs `#FFFFFF`) | Primary Dark: Full-width Hero backdrop, featured card & dark process container |
| **`civic.pineDeep`** | `#0D241C` | 13.40:1 (vs `#E8ECE9`) | Municipal footer surface |
| **`civic.pineRule`** | `#2A5244` | Hairline | 1px structural divider on Deep Forest surfaces |
| **`civic.emerald`** | `#1B614B` | 7.35:1 (vs `#FFFFFF`) | **Primary Brand Color:** Primary CTA buttons (`Buat Laporan`, `Cek Status`), active step badges (`01-04`), and `Sesudah` proof tags |
| **`civic.tint`** | `#E7EFEA` | 11.20:1 (vs `#14362B`) | **Secondary Brand Tint:** Soft mint-sage icon containers and subtle badges on light surfaces (100% pure green family, zero yellow/lime) |
| **`civic.ink`** | `#18201D` | 15.09:1 (vs `#F5F4EE`) | Primary headings and body ink |
| **`civic.muted`** | `#4A5550` | 7.76:1 (vs `#FFFFFF`) | Secondary body copy, captions, and metadata |
| **`civic.ivoryText`** | `#E8ECE9` | 11.06:1 (vs `#14362B`) | Primary body text on Deep Forest surfaces |
| **`civic.sageMuted`** | `#C2CEC8` | 8.14:1 (vs `#14362B`) | Secondary metadata text on Deep Forest surfaces |

### 2.2 Harmonized Status, Priority & Domain Tokens (`src/lib/status-config.ts`)

| Token Group | Key | Indonesian Label | Badge Classes | Map Pin Hex |
| :--- | :--- | :--- | :--- | :--- |
| **`ReportStatus`** | `SUBMITTED` | Menunggu Verifikasi | `bg-[#F5F4EE] text-[#4A5550] border-[#D8D6CC]` | `#6B7570` |
| | `VERIFIED` | Terverifikasi | `bg-[#ECEAE2] text-[#18201D] border-[#C8C5B8]` | `#3B594E` |
| | `IN_PROGRESS` | Sedang Ditangani | `bg-[#FDF6EE] text-[#7C4313] border-[#E3C6A4]` | `#B56A24` |
| | `RESOLVED` | Selesai Ditangani | `bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]` | `#1B614B` |
| | `REJECTED` | Ditolak | `bg-[#FDF2F2] text-[#8B2622] border-[#F5C2C0]` | `#A8322D` |
| **`PriorityLevel`** | `LOW` | Rendah | `bg-[#F5F4EE] text-[#4A5550] border-[#D8D6CC]` | — |
| | `MEDIUM` | Sedang | `bg-[#ECEAE2] text-[#18201D] border-[#C8C5B8]` | — |
| | `HIGH` | Tinggi | `bg-[#FDF6EE] text-[#7C4313] border-[#E3C6A4]` | — |
| | `CRITICAL` | Darurat | `bg-[#FDF2F2] text-[#8B2622] border-[#F5C2C0] font-semibold` | — |
| **`CategoryDomain`** | `INFRASTRUCTURE` | Infrastruktur | `bg-[#ECEAE2] text-[#18201D] border-[#C8C5B8]` | — |
| | `HEALTH_SANITATION` | Kesehatan & Sanitasi | `bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]` | — |

---

## 3. Typography, Line Length & Line Height Rules

### 3.1 Font Pairing
- **Display & Headings (`font-display`):** `Bricolage Grotesque` (`600`, `700`) with `font-optical-sizing: auto` and `line-height: 1.24–1.35`.
- **Body & UI Controls (`font-sans`):** `DM Sans` (`400`, `500`, `600`, `700`) at `16px` (`text-base`) default size and `line-height: 1.65` (`leading-[1.65]`).
- **Structured Telemetry (`font-mono`):** `IBM Plex Mono` (`500`, `600`, `700`) with `tabular-nums` strictly for ticket numbers (`CC-20261119-0004`), coordinates, and timestamps.

### 3.2 Mandatory Measure & Line-Height Guards (`src/app/globals.css`)
- Every paragraph (`p`, `li`, `dd`, `figcaption`) is constrained to `max-width: 60ch` (and `46ch–54ch` in multi-column cards) with `line-height: 1.65`.
- Every heading (`h1`, `h2`, `h3`, `h4`) is constrained to `max-width: 20ch–26ch` with `line-height: 1.28–1.35`.

---

## 4. Apple Continuous Corner Smoothing (Squircle) & All-Ages Touch Ergonomics

- **Large Architectural Containers (`.squircle-xl`, `28px` + `corner-shape: squircle`):** Framed Hero banner, Dark Process Container (`01-04`), and Closing CTA block.
- **Primary Cards & Panels (`.squircle-lg`, `22px` + `corner-shape: squircle`):** Ticket Lookup Bar, 3x2 Service Cards, Before/After Proof Cards, Map Frame, and Bulletin Cards.
- **Concentric Inner Media & Inputs (`.squircle-md`, `14px` + `corner-shape: squircle`):** Search inputs and Before/After photo frames inside cards (`22px - 8px = 14px` concentric nesting).
- **Icon Containers & Compact Badges (`.squircle-sm`, `10px` + `corner-shape: squircle`):** Category icon tiles and process numeral badges.
- **Buttons & Semantic Pills (`rounded-full`):** Capsule CTA buttons (`min-h-11` / `44px` standard, `min-h-[54px]` primary hero/closing CTAs with embedded circular arrow badge) with tactile press feedback (`active:scale-[0.97]`).
- **Mobile-Native Touch Enhancements:**
  - `-webkit-tap-highlight-color: transparent` on `html`
  - `touch-action: manipulation` on all interactive elements
  - `font-size: 16px` minimum on mobile inputs to prevent iOS Safari auto-zoom
  - Fixed bottom mobile action bar (`sm:hidden`) with **Cek Tiket** and **Buat Laporan** buttons for one-handed thumb reachability

---

## 5. Public Landing Page (`/`) Section Architecture (All-Ages Chronological UX Flow)

1. **Section 1: Sticky Single-Line Public Navbar (`h-20`, `bg-white border-b border-[#D8D6CC]`):**
   - Official Lambang Kabupaten Cirebon SVG + `CivicCare Kab. Cirebon` lockup (`shrink-0`, `whitespace-nowrap`).
   - 5 single-line navigation links (`Bukti Lapangan`, `Kategori Laporan`, `Cara Melapor`, `Peta Cirebon`, `Buletin`) + right CTAs (`Cek Tiket` & `Masuk / Demo`).
2. **Section 2: Asymmetric Editorial Hero with Real Mount Ciremai / Cirebon Backdrop (`bg-[#102B22]`):**
   - Left (7 Cols): Institutional identifier, clear 7-word headline (`Lapor Jalan Rusak hingga Kasus DBD dalam Satu Tempat`), 2-sentence plain summary, dual `52px`-tall CTAs, and 1-line live report counter.
   - Right (5 Cols): Visual Before/After PJU Streetlight resolution card (`CC-20261119-0005`).
   - Bottom: Open 4-column guarantee strip separated by `border-t border-[#2A5244]` (zero glass cards).
3. **Section 3: Docked Horizontal Ticket Lookup Panel (`#lacak-tiket`, `-mt-12`):**
   - `52px`-tall search input (`inputMode="search"`, `enterKeyHint="search"`) + 1-tap sample ticket pills + expandable 4-step horizontal progress timeline and Before/After photo figures (zero nested cards).
4. **Section 4: Pilih Masalah yang Ingin Dilaporkan (`#cakupan-layanan`):**
   - 6 full-surface clickable action cards grouped into **1. Fasilitas Umum & Infrastruktur** (Dinas PUTR & Dishub) and **2. Kesehatan & Sanitasi Lingkungan** (Dinkes, Puskesmas & DLH).
5. **Section 5: Cara Kerja Pelaporan Warga (`#alur-penanganan`):**
   - 4 numbered architectural step cards (`1` to `4`) with clear SLA response targets (`Kurang dari 3 Menit`, `Verifikasi < 24 Jam`, `Target 1 s.d. 4 Hari`, `Terbuka untuk Publik`).
6. **Section 6: Setiap Laporan Ditutup dengan Bukti Foto (`#tentang`):**
   - Side-by-side completed case comparison showing both an Infrastructure case (*Pengaspalan Jalan Tuparev Kedawung*) and a Health/Sanitation case (*Pengendalian Sarang Nyamuk Pasar Kedawung*) with real Before & After field photography.
7. **Section 7: Peta Sebaran Laporan Kabupaten Cirebon (`#peta-pantauan`):**
   - Interactive React-Leaflet GIS map with domain tabs and category/district/status/priority filters.
8. **Section 8: Kabar Lapangan & Info Kesehatan + Open 2x2 Citizen FAQ + Closing CTA & Footer:**
   - 3 editorial bulletin cards with real cover photos, 4 FAQ cards displayed **open in full** (no hidden accordions), closing Deep Forest CTA block, municipal footer, and mobile bottom action bar.
