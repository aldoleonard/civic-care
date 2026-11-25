# Design System & UI/UX Specification: Civic Care Kabupaten Cirebon

| Attribute | Specification |
| :--- | :--- |
| Product | Civic Care Kabupaten Cirebon |
| Design System Version | `5.2.0` (Pure White Editorial Canvas, Bespoke SVG Charts, Wrap-Safe Inline Dot Dividers & GPU Scroll Reveal) |
| Stack | Next.js 15 App Router, React 19, Tailwind CSS, Radix UI / shadcn primitives, Lucide Icons, React-Leaflet (OpenStreetMap), Tiptap WYSIWYG, Lambang Kabupaten Cirebon SVG |
| Language Policy | Architecture and tokens documented in English; all user-facing UI labels, navigation links, empty states, status labels, and validation errors remain in plain, concise Indonesian without em dashes |

---

## 1. Visual Philosophy & Anti-Slop Rules

Civic Care serves citizens of all ages across 40 sub-districts in Kabupaten Cirebon, field officers working on mobile devices, and regency administrators. Every screen follows strict restraint and functional clarity:

- **Pure White Editorial Shell:** The dashboard sidebar (`#FFFFFF`), sticky header (`#FFFFFF`), and main workspace canvas (`#FFFFFF`) share a clean white ground separated by 1px hairline borders (`#DCE4DF`) and soft Civic Emerald active highlights (`#E7EFEA`).
- **No Glassmorphism or Nested Card Stacks:** All surfaces are solid and architectural. Avoid wrapping bordered cards inside other bordered cards.
- **Zero Badge Soup in Tables:** Tables represent status, priority, and domain with crisp circular semantic dots (`8px` to `10px`, SVG or `aspect-square shrink-0`) paired with readable text instead of cluttered colored pill stacks.
- **Minimum Functional Type Size:** Functional UI text, labels, metadata, and table rows stay between `14px` (`text-sm`) and `16px` (`text-base`). Headings use `Bricolage Grotesque` with optical sizing; tabular numerals use `DM Sans` with `tabular-nums`.
- **Restrained Measure & Leading:** Body paragraphs enforce `line-height: 1.65` and `max-width: 60ch`. Headings enforce tight display tracking (`-0.02em`) and clean line height (`1.2` to `1.32`).
- **No Generic AI Copy or Decorative Emojis:** All labels and helper text describe exact actions and real Kabupaten Cirebon workflows.

---

## 2. Color Palette & Semantic Tokens

### 2.1 Core Brand & Surface Tokens (`tailwind.config.ts`)

| Token / Hex | Contrast | Usage |
| :--- | :--- | :--- |
| `#FFFFFF` | Base | Primary dashboard canvas, sidebar, header, cards, and modal surfaces |
| `#FAFBF9` / `#F4F7F5` | Base Tint | Recessed segmented control tracks, table headers, and empty states |
| `#DCE4DF` / `#EEF2EF` | 1px Hairline | Structural borders, table dividers, and chart guide lines |
| `#0E261E` | 15.97:1 (vs `#FFFFFF`) | Deep Forest hero backdrop, login brand panel, and municipal footer |
| `#1B614B` | 7.35:1 (vs `#FFFFFF`) | Primary Civic Emerald brand accent: primary pill CTAs, focus rings, active toggles, and Health & Sanitation series |
| `#144B3A` | 9.60:1 (vs `#FFFFFF`) | Primary CTA hover state |
| `#E7EFEA` | 11.20:1 (vs `#14362B`) | Active sidebar item highlight and selected dropdown option fill |
| `#C48329` | Accent | Warm Ochre data series for Public Infrastructure across charts and domain dots |
| `#18201D` | 16.40:1 (vs `#FFFFFF`) | Primary heading and body text ink |
| `#4A5550` | 7.76:1 (vs `#FFFFFF`) | Secondary body text, subtitles, and metadata |

### 2.2 Status, Priority & Domain Semantic Dots (`src/lib/status-config.ts`)

| Group | Key | Indonesian Label | Semantic Color |
| :--- | :--- | :--- | :--- |
| `ReportStatus` | `SUBMITTED` | Menunggu Verifikasi | `#64748B` |
| | `VERIFIED` | Terverifikasi | `#0284C7` |
| | `IN_PROGRESS` | Sedang Ditangani | `#D97706` |
| | `RESOLVED` | Selesai Ditangani | `#1B614B` |
| | `REJECTED` | Ditolak | `#DC2626` |
| `PriorityLevel` | `CRITICAL` / `HIGH` / `MEDIUM` / `LOW` | Darurat / Tinggi / Sedang / Rendah | `#DC2626` / `#D97706` / `#1B614B` / `#64748B` |
| `CategoryDomain` | `INFRASTRUCTURE` | Infrastruktur Publik | `#C48329` |
| | `HEALTH_SANITATION` | Kesehatan & Sanitasi | `#1B614B` |

---

## 3. Typography System

- **Display Headings (`font-display`):** `Bricolage Grotesque` (`600`, `700`) for page titles, section headings, and KPI figures.
- **UI & Body (`font-sans`):** `DM Sans` (`400`, `500`, `600`, `700`) with `tabular-nums` for counts, dates, SLA rates, and percentages.
- **Brand Wordmark (`font-brand`):** `Outfit` (`700`) reserved exclusively for the `Civic Care` brand mark next to the Kabupaten Cirebon emblem.
- **Technical Identifiers (`font-mono`):** `IBM Plex Mono` reserved strictly for ticket numbers (`CC-20261119-0015`), district codes (`KEC-01`), slugs, and GPS coordinates.

---

## 4. Corner Geometry, Controls & Motion

- **Continuous Squircle Corners (`src/app/globals.css`):** `.squircle-xl` (`28px`), `.squircle-lg` (`22px` for table cards, dialogs, and map frames), `.squircle-md` (`14px` for inputs, dropdown panels, and media frames), `.squircle-sm` (`10px` for inner option rows and tooltips).
- **Capsule Buttons (`rounded-full`):** Primary and secondary action buttons standardize on `h-11` (`44px`) touch targets with `rounded-full` geometry.
- **Apple Segmented Controls:** Used consistently across `/login` (`Masuk | Daftar Warga`), `/petugas/queue`, `/admin/dashboard` (Date Range filter `7 Hari | 30 Hari | 90 Hari | Semua`), spatial maps (`Mode Pin | Mode Heatmap`), `/admin/blog`, `/admin/master/districts`, `/admin/users`, `/admin/audit-logs`, `/warga/dashboard`, and `Tren Kasus Harian` (`rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1` + white elevated active tab `h-9`).
- **Precision 5-Item Dropdowns & Hover Scrollbars:** Custom non-blocking dropdowns lock option rows to `h-10` inside `max-h-[216px]` (displaying 5 complete rows with zero phantom scroll) with searchable district filtering across all 40 Kecamatan. Inner scrollable lists, dialogs, and navigation reveal their 6px neutral scrollbar only on pointer hover.
- **Consistent Map Tooltips & Inline Controls:** Leaflet tooltips (`.civic-map-tooltip`) match the pure white surface, `#DCE4DF` hairline border, `12px` radius, and `DM Sans` typography of dashboard charts. Inline copy buttons (`CopyTicketButton`, district coordinates, 2FA secret) share one circular `h-7 w-7` icon-only ghost button pattern, and optional form labels standardize on `font-normal text-[#6B7671]`.
- **Portal-Rendered Modals & Custom DatePicker:** Dialogs render via `createPortal(..., document.body)` at `z-[100]` so the backdrop covers the full viewport cleanly. SLA deadline selection uses a custom Indonesian portal DatePicker with 1-click presets (`Besok`, `+3 Hari`, `+7 Hari`).
- **Bespoke Data Visualizations:** All dashboard charts (`StatusDistributionChart`, `SurveillanceTrendChart` with 1:1 `ResizeObserver` SVG aspect ratio, `CategoryBreakdownChart`, and 5-district paginated `DistrictBreakdownChart`) use lightweight SVG/CSS implementations with pure white elevated hover tooltips and zero layout shift.
- **Route Skeleton Loaders:** Every dashboard route (`/admin/*`, `/petugas/*`, `/warga/*`) ships a tailored `loading.tsx` built on `DashboardSkeletonShell` so sidebar and topbar geometry remain stable during server transitions.
- **Wrap-Safe Inline Dot Dividers (`InlineDotList`):** Inline metadata rows use `.civic-dot-list` (overflow-clipped negative left margin + `::before` middle dot) so dots only appear between adjacent items on the same line and never dangle at the start or end of wrapped lines on mobile portrait or landscape screens.
- **Purposeful Motion & Restraint:** Below-the-fold landing page sections use GPU-composited `ScrollReveal` (`IntersectionObserver` + `transform: translate3d` & `opacity` only, honoring `prefers-reduced-motion`). High-frequency dashboard workspaces omit page-entrance delays and keep only crisp `<= 160ms` micro-interactions.
- **Native Root Scrollbar:** Root viewport scrollbars remain native OS default so full-bleed dark hero sections stay edge-to-edge; restrained translucent scrollbars apply only inside internal scrollable lists, dialogs, and sidebar nav.
