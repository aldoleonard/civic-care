# Design System & UI/UX Architecture Specification: CivicCare
**Hybrid CivicTech Platform: Pengaduan Layanan Publik, Manajemen Proyek Lapangan, Surveilans Kesehatan & Buletin Resmi (Kabupaten Cirebon)**

| Document Attribute | Specification |
| :--- | :--- |
| **Product** | **CivicCare** |
| **Design System Version** | `3.0.0` (All-Age Friendly & Portfolio-Grade Hybrid CivicTech Craft) |
| **Design References** | `freelancers.gov.bd` (High-contrast Forest & Lime + 3-Step Flow + Ticket Verifier), `ikn.go.id` Nusantara (Authoritative Indonesian Gov Identity & Big Stats), `WorlGov` (Editorial Public Service Clarity), official `shadcn/ui` `sidebar-07` & `dashboard-01` |
| **Stack** | Tailwind CSS, official CLI-installed `shadcn/ui`, Lucide Icons, React-Leaflet (OpenStreetMap), Recharts (`ChartContainer`), Co-Branded Kabupaten Cirebon Emblem |
| **Language Policy** | Architecture & design tokens documented in English; **all** user-facing UI labels, navigation links, empty states, status badges, and validation errors MUST remain in clear, natural **Indonesian** |

---

## 1. Visual Philosophy: "Calm, Authentic CivicTech Craft" (Strict Anti-AI Rules)

CivicCare is a hybrid municipal platform used by residents of Kabupaten Cirebon, outdoor field officers (handling both public infrastructure work orders and disease/environmental sanitation mitigation), and regency administrators. Its interface must feel calm, trustworthy, authoritative, and unmistakably human-crafted—never like an AI-generated sci-fi mockup.

### 1.1 Strictly Banned Visual Clichés (Anti-AI Guardrails)
The following decorative gimmicks are **STRICTLY FORBIDDEN** anywhere in the application:
- **No Sci-Fi Gimmicks:** Never use dark cyberpunk tactical grid backgrounds, glowing radar effects, faux-terminal aesthetics, or fake `"SYSTEM ONLINE • SURVEILLANCE ACTIVE"` status tickers.
- **No Dark Marketing Splits:** Even on `/login`, use a clean, light/neutral editorial layout—never a dark neon or cyberpunk left panel.
- **No Distracting Animations or Glowing Accents:** Never scatter pulsing dots (`animate-pulse` / `animate-ping`) across headers, badges, or maps, and never use glowing neon borders or floating blur orbs.
- **No Heavy Drop Shadows on Surfaces:** Strictly ban `shadow-md`, `shadow-lg`, `shadow-xl`, and `shadow-2xl` on cards, KPI tiles, sidebars, and tables.
- **No Generic AI Gradients:** Never apply decorative purple/blue SaaS hero gradients or bloated marketing hero banners that push utility below the fold.

### 1.2 Required Craft Rules
1. **Light-First Surface Separation:** Create effortless visual hierarchy using crisp **1px hairline borders** (`border border-zinc-200`) and gentle luminance contrast between the page canvas (`bg-zinc-50` or `bg-zinc-50/70`) and white operational cards/sidebar (`bg-white`).
   - *Functional shadow exception:* Floating map popups, `Dialog`, `Sheet`, and `DropdownMenu` surfaces may use a single subtle `shadow-sm` strictly for legibility over underlying maps or content.
2. **Disciplined Geometric Radii:**
   - `rounded-lg` (`8px`): Cards, dialogs, table containers, map viewports, article cover frames.
   - `rounded-md` (`6px`): Buttons, inputs, selects, textareas, sidebar menu items, tab triggers, inline callouts.
   - `rounded-full`: **Strictly** for small compact badges (`StatusBadge`, `PriorityBadge`, `DomainBadge`, `BlogStatus`, `RoleBadge`) and user avatars.
3. **Calm Information Density & Readability:**
   - Limit text hierarchy to three deliberate neutral stops: `text-zinc-950` (primary), `text-zinc-600` (secondary), `text-zinc-500` (muted metadata & table headers).
   - Maintain consistent breathing room: `p-4` (`16px`) for compact KPI tiles, `p-5` or `p-6` (`20px–24px`) for content cards and forms, `gap-4` (`16px`) or `gap-5` (`20px`) between grid blocks.
   - Every interactive control must expose clear hover states (`hover:bg-zinc-100/80`) and keyboard focus rings (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2`).

### 1.3 Craft Enforcement Matrix (Do vs. Don't)

| Surface / Pattern | REQUIRED (*Do*) | BANNED (*Don't*) |
| :--- | :--- | :--- |
| **Cards & Panels** | `bg-white border border-zinc-200 rounded-lg` | `shadow-md`, `shadow-lg`, `shadow-xl`, `rounded-2xl` |
| **Login Page (`/login`)** | Light/neutral balanced layout (`bg-zinc-50` canvas + `bg-white` cards) | Dark `bg-zinc-950` tactical grid, `"SYSTEM ONLINE"` ticker |
| **Status Indicators** | Clean static semantic badge + crisp 6px dot | Flashing/pulsing dots everywhere, neon glows |
| **Primary Brand Accent** | Deep Civic Teal (`bg-teal-700 hover:bg-teal-800 text-white`) | Purple-to-blue gradients, electric cyan glow |
| **Charts** | Official `shadcn/ui` `ChartContainer` + `ChartTooltip` | Unstyled raw Recharts with inconsistent tooltip boxes |

---

## 2. Official `shadcn/ui` Architecture (Mandatory Primitives)

All UI components MUST be built using **real, CLI-installed `shadcn/ui` primitives** (`npx shadcn@latest add ...`) matching the official **`sidebar-07`** and **`dashboard-01`** structural patterns rather than ad-hoc hand-coded divs.

### 2.1 Mandatory `shadcn/ui` Component Inventory
Ensure the following primitives are installed under `src/components/ui/`:
- **Navigation & Shell:** `sidebar`, `breadcrumb`, `sheet`, `dropdown-menu`, `separator`, `avatar`
- **Data Display & Analytics:** `card`, `table`, `tabs`, `badge`, `chart` (`ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`), `skeleton`, `alert`
- **Forms & Actions:** `button`, `input`, `textarea`, `label`, `select`, `switch`, `dialog`

### 2.2 Unified Authenticated Dashboard Shell (`/warga/*`, `/petugas/*`, `/admin/*`)
Every protected portal shares one unified shell composed of official `shadcn/ui` primitives (`SidebarProvider` + `AppSidebar` + `SidebarInset`):

```
+------------------------------------------------------------------------------------+
| AppSidebar (Sidebar collapsible="icon") | SidebarInset (bg-zinc-50/70)             |
| Expanded: 240px | Collapsed: 64px       | +--------------------------------------+ |
| Mobile (< 768px): Automatic Sheet       | | Sticky Header (h-14 / 56px)          | |
| bg-white border-r border-zinc-200       | | border-b border-zinc-200 bg-white/95 | |
|                                         | | [SidebarTrigger] | [Breadcrumb]      | |
| SidebarHeader:                          | |               [+ Contextual Primary] | |
| [Mark] CivicCare                        | +--------------------------------------+ |
|        Kabupaten Cirebon                |                                          |
| --------------------------------------- | Main Workspace                           |
| SidebarContent (Role-Filtered Groups):  | px-4 py-5 sm:px-6 lg:px-8                |
|  • Ringkasan                            | max-w-[1440px] mx-auto space-y-5         |
|  • ...                                  |                                          |
|                                         | [KPI Row / Filters / Tables / Maps]      |
| --------------------------------------- |                                          |
| SidebarFooter:                          |                                          |
| [Avatar] User Name + RoleBadge [Logout] |                                          |
+------------------------------------------------------------------------------------+
```

#### Role-Specific Sidebar Navigation Map (Indonesian Labels)

| Role | Sidebar Group | Navigation Item (UI Label) | Route Target | Lucide Icon |
| :--- | :--- | :--- | :--- | :--- |
| **`WARGA`** | `Portal Warga` | Ringkasan | `/warga/dashboard` | `LayoutDashboard` |
| | | Buat Laporan | `/warga/lapor` | `FilePlus2` |
| | `Informasi Publik` | Buletin Publik | `/blog` | `BookOpen` |
| | | Peta Pantauan | `/` | `Map` |
| **`PETUGAS`** | `Operasi Lapangan` | Antrean Work Order | `/petugas/queue` | `ClipboardList` |
| | `Informasi Publik` | Buletin Publik | `/blog` | `BookOpen` |
| | | Peta Pantauan | `/` | `Map` |
| **`ADMIN`** | `Surveilans & Operasi` | Ringkasan Surveilans | `/admin/dashboard` | `BarChart3` |
| | | Antrean Petugas | `/petugas/queue` | `ClipboardList` |
| | `Publikasi & Data Master` | Kelola Buletin | `/admin/blog` | `Newspaper` |
| | | Master Kategori | `/admin/master/categories` | `Tags` |
| | | Master Wilayah | `/admin/master/districts` | `MapPinned` |
| | `Keamanan Sistem` | Audit Log Keamanan | `/admin/audit-logs` | `ScrollText` |

#### Top Sticky Header Specification (`h-14` / `56px`)
- **Classes:** `sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/85 sm:px-6`
- **Left Slot:** `<SidebarTrigger />` + `<Separator orientation="vertical" className="h-4" />` + dynamic `<Breadcrumb />` (e.g., `Antrean Work Order > CC-20261119-0001` with `font-mono tabular-nums` on ticket IDs).
- **Right Slot:** A **single** calm, contextual primary button (no noisy status tickers):
  - `WARGA`: `+ Buat Laporan` (`bg-teal-700 hover:bg-teal-800 text-white`) → `/warga/lapor`
  - `PETUGAS`: `Perlu Verifikasi (4)` (`variant="outline"`) → `/petugas/queue?status=SUBMITTED`
  - `ADMIN`: `+ Tulis Buletin` (`bg-teal-700 hover:bg-teal-800 text-white`) → `/admin/blog/new`

---

## 3. Color Palette & Complete Semantic Token System (Tailwind CSS)

All color pairings below exceed **WCAG AA (>= 4.5:1)** text contrast.

### 3.1 Neutral Surfaces & Brand Primary Accent

| Token Purpose | Exact Tailwind Classes | Usage |
| :--- | :--- | :--- |
| **App Canvas** | `bg-zinc-50` or `bg-zinc-50/70` | Main page backdrop across public & authenticated portals |
| **Elevated Cards & Sidebar** | `bg-white border border-zinc-200` | KPI cards, tables, forms, sidebar, article cards |
| **Subtle Recessed Surface** | `bg-zinc-100/70 border border-zinc-200/80` | Table `thead`, filter strips, audit notes, coordinate chips |
| **Primary Brand Accent (Deep Civic Teal)** | `bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white focus-visible:ring-teal-700` | Primary CTAs (`Buat Laporan`, `Verifikasi`, `Terbitkan Buletin`, `Masuk`) |
| **Secondary Structural Accent (Crisp Zinc)** | `bg-zinc-900 hover:bg-zinc-800 text-white` | Structural actions (`Mulai Penanganan`, popup action link) |
| **Outline / Secondary Button** | `border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-100/80` | Cancel, edit, filter reset, back buttons |
| **Destructive Action** | `bg-rose-600 hover:bg-rose-700 text-white` / outline `border-rose-200 text-rose-700 hover:bg-rose-50` | Reject case (`Tolak Laporan`) |
| **Text Hierarchy** | Primary: `text-zinc-950` \| Secondary: `text-zinc-600` \| Muted: `text-zinc-500` | Headings, body copy, metadata & table headers |

### 3.2 Ticket Status Tokens (`ReportStatus` — Single Source of Truth)
Identical tokens MUST be shared across `StatusBadge`, `StateMachineStepper`, Leaflet SVG Pins, and Recharts `ChartConfig`:

| `ReportStatus` | Indonesian UI Label | Badge Tailwind Classes | Dot Class (`6px`) | Hex (Map & Charts) |
| :--- | :--- | :--- | :--- | :--- |
| `SUBMITTED` | Menunggu Verifikasi | `bg-zinc-100 text-zinc-700 border border-zinc-300` | `bg-zinc-500` | `#71717a` |
| `VERIFIED` | Terverifikasi | `bg-sky-50 text-sky-700 border border-sky-200` | `bg-sky-600` | `#0284c7` |
| `IN_PROGRESS` | Sedang Ditangani | `bg-amber-50 text-amber-800 border border-amber-200` | `bg-amber-600` | `#d97706` |
| `RESOLVED` | Selesai Ditangani | `bg-emerald-50 text-emerald-700 border border-emerald-200` | `bg-emerald-600` | `#059669` |
| `REJECTED` | Ditolak | `bg-rose-50 text-rose-700 border border-rose-200` | `bg-rose-600` | `#e11d48` |

### 3.3 Project Priority Tokens (`PriorityLevel`)

| `PriorityLevel` | Indonesian UI Label | Badge Tailwind Classes |
| :--- | :--- | :--- |
| `LOW` | Rendah | `bg-zinc-50 text-zinc-600 border border-zinc-200` |
| `MEDIUM` | Sedang | `bg-blue-50 text-blue-700 border border-blue-200` |
| `HIGH` | Tinggi | `bg-orange-50 text-orange-800 border border-orange-200` |
| `CRITICAL` | Darurat | `bg-red-50 text-red-700 border border-red-300 font-semibold` |

### 3.4 Official Blog Status Tokens (`BlogStatus`)

| `BlogStatus` | Indonesian UI Label | Badge Tailwind Classes |
| :--- | :--- | :--- |
| `DRAFT` | Draf | `bg-zinc-100 text-zinc-700 border border-zinc-300` |
| `PUBLISHED` | Terbit | `bg-teal-50 text-teal-800 border border-teal-200` |
| `ARCHIVED` | Diarsipkan | `bg-amber-50 text-amber-700 border border-amber-200` |

### 3.5 RBAC Role Badge Tokens (`Role`)

| `Role` | Indonesian UI Label | Badge Tailwind Classes |
| :--- | :--- | :--- |
| `WARGA` | Warga | `bg-emerald-50 text-emerald-700 border border-emerald-200` |
| `PETUGAS` | Petugas | `bg-amber-50 text-amber-700 border border-amber-200` |
| `ADMIN` | Admin | `bg-indigo-50 text-indigo-700 border border-indigo-200` |

### 3.6 Hybrid Domain Badge Tokens (`CategoryDomain`)

| `CategoryDomain` | Indonesian UI Label | Filter Toggle Label | Badge Tailwind Classes |
| :--- | :--- | :--- | :--- |
| `INFRASTRUCTURE` | Infrastruktur | Infrastruktur Publik | `bg-slate-100 text-slate-700 border border-slate-300` |
| `HEALTH_SANITATION` | Kesehatan & Sanitasi | Penyakit & Sanitasi | `bg-teal-50 text-teal-800 border border-teal-200` |

*Maps, Officer Queues, Category Master Data, and Admin Dashboards expose a clean 3-way Domain Filter (`Semua Domain` | `Infrastruktur Publik` | `Penyakit & Sanitasi`) using these exact semantic cues.*

---

## 4. Typography & Editorial Reading Hierarchy

### 4.1 Font Families (`next/font/google`)
- **Primary UI & Editorial Font (`--font-sans`):** `Plus Jakarta Sans` (primary) or `Inter` — chosen for crisp Indonesian legibility and calm authority.
- **Telemetry & Structured Data Font (`--font-mono`):** `JetBrains Mono` — paired with `tabular-nums` for vertical alignment in tables and KPI strips.

### 4.2 Operational Type Scale

| Element | Exact Tailwind Classes | Usage |
| :--- | :--- | :--- |
| **Page Title** | `text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950` | Dashboard & public portal page titles |
| **Section Heading** | `text-base sm:text-lg font-semibold tracking-tight text-zinc-950` | Landing sections, card groups |
| **Card Title** | `text-sm font-semibold text-zinc-950` | Card headers, dialogs, filter bars |
| **Operational Body** | `text-sm leading-relaxed text-zinc-600` (`14px`) | Descriptions, audit notes, form helper copy |
| **Table Headers & Meta** | `text-xs font-medium text-zinc-500` (`12px`) | `th` column headers, KPI labels, timestamps |
| **KPI Metric Value** | `font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-950` | Executive & Citizen KPI counters |

### 4.3 Mandatory Monospace Telemetry (`font-mono tabular-nums`)
Apply `font-mono tabular-nums` consistently to:
1. **Ticket Numbers:** `CC-20261119-0001`
2. **GPS Coordinates:** `-6.740000, 108.510000` (always `toFixed(6)`)
3. **KPI Figures & Percentages:** `18`, `71.4%`, `92.0%`, `14.8 Jam`
4. **SLA Deadlines & Audit Timestamps:** `21 Nov 2026`, `19 Nov 2026, 11:55 WIB`
5. **Upload Size Indicators & Counters:** `0.85 MB / 2.00 MB`, `Menampilkan 1–15 dari 55`

### 4.4 Editorial Blog Typography (`/blog/[slug]`)
Official public & health bulletins must read like a calm, authoritative public-service publication (inspired by Gov.uk & Stripe Press):
- **Reading Container:** `max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12`
- **Article Header:** Domain/Category pill (`rounded-full`) + Publication Date (`font-mono text-xs text-zinc-500`) → Article Headline (`text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 leading-tight`) → Author & Role attribution row (`border-b border-zinc-200 pb-5`).
- **Cover Image Frame:** `aspect-[16/9] w-full overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 object-cover`
- **Markdown Body Styles (XSS-Safe `react-markdown`):**
  - Paragraphs: `text-base sm:text-[17px] leading-relaxed text-zinc-800 mb-5`
  - Headings (`h2`/`h3`): `mt-8 mb-3 font-semibold tracking-tight text-zinc-950` (`text-xl` / `text-lg`)
  - Lists: `list-disc pl-6 space-y-2 text-base text-zinc-800 mb-5`
  - Callout Blockquotes: `border-l-2 border-teal-700 bg-zinc-100/70 px-4 py-3 text-sm text-zinc-700 rounded-r-md my-6`
  - Links: `text-teal-700 underline underline-offset-4 hover:text-teal-800` (with strict protocol whitelist blocking `javascript:` URLs).

---

## 5. Responsive Design System (Mobile, Tablet & Desktop UX)

CivicCare is used both in municipal offices (`1440px+`) and outdoors in Kabupaten Cirebon neighborhoods on smartphones (`375px`). Every page must follow these strict responsive contracts with **zero unintended horizontal page overflow**:

| Breakpoint Tier | Viewport Width | Layout Grid & Navigation Rules | Field Ergonomics & Component Adaptation |
| :--- | :--- | :--- | :--- |
| **Mobile (Base)** | `< 640px` | • Single-column stacked layouts (`grid-cols-1 gap-4`).<br>• Landing/Blog navbar collapses into `shadcn/ui Sheet` drawer.<br>• Dashboard sidebar automatically converts to slide-over `Sheet`. | • **Touch Targets >= 44px (`min-h-11`)** on buttons, tab triggers, select dropdowns, and form inputs so field officers can operate one-handed outdoors.<br>• Data tables transform into stacked scannable Mobile Cards (`md:hidden`) or sit inside bounded `overflow-x-auto` containers.<br>• Leaflet map height: `h-[320px]`. |
| **Tablet (`sm:` / `md:`)** | `640px – 1023px` | • 2-column KPI strips (`sm:grid-cols-2`).<br>• 2-column Blog article cards (`sm:grid-cols-2`).<br>• Side-by-side form field pairs (Category + Sub-District). | • Sidebar collapses cleanly to icon rail (`64px`) or `Sheet` drawer.<br>• Desktop table view activates at `md:block` with clean horizontal scroll safety.<br>• Leaflet map height: `sm:h-[400px]`. |
| **Desktop (`lg:` / `xl:`)** | `>= 1024px` | • Full expanded `240px` `AppSidebar` (`collapsible="icon"`).<br>• 4-column KPI strips (`lg:grid-cols-4`).<br>• 12-column asymmetric splits (`xl:col-span-7` + `xl:col-span-5` on Admin Dashboard; `lg:col-span-8` + `lg:col-span-4` sticky action panel on Officer Detail).<br>• 3-column Blog grid (`lg:grid-cols-3`). | • Sticky right-hand inspection/action panels (`lg:sticky lg:top-20`).<br>• Full side-by-side Before/After Photo Comparator (`md:grid-cols-2`).<br>• Leaflet map height: `lg:h-[460px]` (or `lg:h-[480px]` on Landing). |

---

## 6. Page-by-Page User-Friendly UX Blueprints

### 6.1 Public Landing Page (`/`) — Calm Hybrid CivicTech Portal
1. **Top Sticky Public Navbar (`h-14`, `bg-white/95 border-b border-zinc-200`):** CivicCare mark + links (`Peta Pantauan`, `Buletin Publik`) + right CTA (`Masuk / Demo` → `/login`). Collapses cleanly into a mobile `Sheet` menu (`Menu` icon, `min-h-11 min-w-11`).
2. **Compact Executive Hero (`bg-white border-b border-zinc-200 py-10 sm:py-12`):**
   - Left-aligned calm editorial intro: subtle region pill (`Pemerintah Kabupaten Cirebon • Layanan Publik & Surveilans`), clear headline (`Pengaduan Layanan Publik & Surveilans Kesehatan Kabupaten Cirebon`), concise 2-line subtitle covering both public infrastructure work orders and disease/environmental sanitation surveillance, and dual CTAs (`Buat Laporan` in Deep Civic Teal + `Coba 1-Click Demo` outline).
   - Right / bottom 3-column live monospace KPI strip (`Total Laporan Terpantau` with Infrastructure vs. Health split, `Proyek Penanganan Tuntas`, `Kecamatan Terpantau` = `5 Kecamatan`).
3. **Interactive Dual-Domain Public Surveillance Map (`#peta-pantauan`, `py-8`):**
   - Card container (`bg-white border border-zinc-200 rounded-lg p-4 sm:p-5`) with inline filter strip (**Domain** `Semua Domain | Infrastruktur Publik | Penyakit & Sanitasi`, Kategori, Kecamatan Cirebon, Status `VERIFIED | IN_PROGRESS | RESOLVED`, Prioritas) above an SSR-safe Leaflet map (`h-[320px] sm:h-[400px] lg:h-[480px]`) centered on Kabupaten Cirebon (`-6.7400, 108.5100`, zoom `11`). Reporter PII strictly omitted.
4. **Latest Official Public & Health Bulletins (`py-8`):**
   - Section header (`Buletin Publik & Peringatan Kesehatan Terbaru` + `Lihat Semua Buletin →` link to `/blog`) above a responsive `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5` previewing the 3 most recent `PUBLISHED` articles.
5. **Security & Governance Trust Strip + Clean Footer (`border-t border-zinc-200 bg-white`):**
   - 3 concise columns summarizing RBAC Access Control, Deterministic Project State Machine, and Immutable Audit Log, followed by a clean municipal footer.

### 6.2 Login & 1-Click Demo Evaluator (`/login`)
- **Light, Neutral Layout (Zero Dark Sci-Fi Grid):** Centered container (`min-h-screen bg-zinc-50 py-10 px-4`) or balanced 2-column light grid (`max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start`).
- **Credentials Form Card (`lg:col-span-6`, `bg-white border border-zinc-200 rounded-lg p-6`):** CivicCare emblem, calm title (`Masuk ke Portal CivicCare`), subtitle (`Pengaduan Layanan Publik & Surveilans Kesehatan Kabupaten Cirebon`), Email & Password inputs (`min-h-11` on mobile), inline Zod error messages in Indonesian, and Deep Civic Teal submit button (`Masuk`).
- **1-Click Demo Access Card (`lg:col-span-6`, `bg-white border border-zinc-200 rounded-lg p-6`):** Clearly labeled `Akses Demo Instan (1-Click)` with 3 structured role cards (`border border-zinc-200 rounded-md p-3.5 hover:bg-zinc-50 hover:border-zinc-300`):
  1. **Demo Warga (Pelapor)** + `WARGA` badge — *"Laporkan kerusakan infrastruktur atau risiko penyakit/sanitasi di peta Kabupaten Cirebon & pantau progres."*
  2. **Demo Petugas (Tim Lapangan)** + `PETUGAS` badge — *"Triase prioritas & SLA work order lapangan, verifikasi kasus, dan unggah bukti penyelesaian."*
  3. **Demo Admin (Command Center Kab. Cirebon)** + `ADMIN` badge — *"Pantau analitik KPI lintas domain, terbitkan buletin resmi, kelola data master & audit log."*
  - Displays individual spinner on clicked card while disabling sibling buttons during redirect.

### 6.3 Public Bulletin Portal (`/blog` & `/blog/[slug]`)
- **Index (`/blog`):** Public sticky navbar → Page title (`Buletin Publik & Peringatan Kesehatan`) + search input (`Cari buletin kesehatan atau progres mitigasi...`) + Category filter pills → Responsive `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5` editorial cards (`aspect-[16/9]` cover image, category & domain badge, `font-mono` publish date, 2-line title, 3-line excerpt).
- **Article Reader (`/blog/[slug]`):** Distraction-free single-column reading canvas (`max-w-3xl mx-auto`), `"← Kembali ke Buletin"` link, Category & Domain badge, clean `16:9` cover image, XSS-safe Markdown typography, and related action banner (`Temukan kerusakan fasilitas atau risiko kesehatan di sekitar Anda? Buat Laporan →`).

### 6.4 Citizen Portal (`/warga/dashboard`, `/warga/lapor`, `/warga/laporan/[id]`)
- **Dashboard (`/warga/dashboard`):** Inside `AppSidebar` shell → 4-column KPI strip (`Total Laporan Saya`, `Menunggu / Terverifikasi`, `Sedang Ditangani`, `Selesai Ditangani`) → Filterable personal projects table (desktop) / stacked cards (mobile) showing Ticket Number, Title, Domain, Priority, Status, SLA target date, and `"Lacak Proyek"`.
- **Report Form (`/warga/lapor`):** Ergonomic `lg:grid-cols-12 gap-5` layout: Left (`lg:col-span-7`) structured form card (Judul, Kategori — dikelompokkan berdasarkan Domain `Infrastruktur Publik` & `Penyakit & Sanitasi`, Kecamatan Cirebon, Alamat Patokan, Deskripsi); Right (`lg:col-span-5 lg:sticky lg:top-20`) Kabupaten Cirebon interactive pin-drop Leaflet map (`-6.7400, 108.5100`, zoom `11`, fly-to zoom `14` on Kecamatan selection) with `"Gunakan GPS Saya"` button + 2MB image dropzone with live preview and size readout.
- **Detail (`/warga/laporan/[id]`):** `StateMachineStepper`, `DomainBadge`, `PriorityBadge`, `SLADeadlineBadge`, `BeforeAfterPhotoComparator`, read-only Cirebon mini-map, and `AuditTrailTimeline`.

### 6.5 Field Officer Workspace (`/petugas/queue`, `/petugas/laporan/[id]`)
- **Triage Queue (`/petugas/queue`):** 4-column KPI strip (`Perlu Verifikasi`, `Darurat / Tinggi Aktif`, `Sedang Ditangani`, `Selesai Ditangani`) → Status `Tabs` with monospace counters → Recessed filter bar (search, **Domain toggle** `Semua Domain | Infrastruktur Publik | Penyakit & Sanitasi`, Priority filter, Sub-District, Category) → Scannable `shadcn/ui Table` (`md:block`) / Mobile Field Cards (`md:hidden`) displaying Ticket Number, Title + Domain & Category, **PriorityBadge**, **SLADeadlineBadge**, **StatusBadge**, and `"Tinjau & Proses"`.
- **Project Inspection (`/petugas/laporan/[id]`):** Top back link + Ticket ID + `StatusBadge` + `DomainBadge` + `PriorityBadge` + `SLADeadlineBadge` + `StateMachineStepper` → 8/4 desktop split:
  - Left (`lg:col-span-8`): `BeforeAfterPhotoComparator`, case details & reporter info, Kabupaten Cirebon mini-map with copy-GPS button, full `AuditTrailTimeline`.
  - Right (`lg:col-span-4 lg:sticky lg:top-20`): Contextual FSM Action Panel + focused `shadcn/ui Dialog` modals (Verify/Triage with Priority & SLA deadline, Reject with mandatory reason, Resolve with mandatory proof photo).

### 6.6 Admin Surveillance & Operations Dashboard (`/admin/dashboard`, `/admin/blog`, `/admin/master/*`, `/admin/audit-logs`)
- **Surveillance Dashboard (`/admin/dashboard`):** Official `shadcn/ui` `dashboard-01` ergonomics:
  - **Row 1:** 4 KPI Cards (`Total Laporan & Proyek` with Infrastructure vs. Health/Sanitation split, `Rasio Penyelesaian & SLA`, `Rata-rata Waktu Penanganan`, `Prioritas Tinggi/Darurat Aktif & Buletin Terbit`).
  - **Row 2 (`xl:grid-cols-12 gap-5`):** Left (`xl:col-span-7`) Dual-Domain Multi-Status Kabupaten Cirebon Surveillance Map (filters: **Domain**, Status, Priority, Category, Sub-District); Right (`xl:col-span-5`) `ChartContainer` Status Distribution Donut Chart + Priority summary bars.
  - **Row 3 (`lg:grid-cols-12 gap-5`):** Left (`lg:col-span-6`) `ChartContainer` Breakdown by Category; Right (`lg:col-span-6`) `ChartContainer` Breakdown by Kabupaten Cirebon Sub-District.
  - **Row 4:** 6-row Recent Audit Activity preview table linking to `/admin/audit-logs`.
- **Blog CMS (`/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]/edit`):** Filterable table of all bulletins (`DRAFT`, `PUBLISHED`, `ARCHIVED`) with quick Publish/Archive/Edit actions and split/tabbed XSS-safe Markdown editor + Live Preview.
- **Master Data (`/admin/master/categories`, `/admin/master/districts`):** Clean tables + mobile cards with **Domain selector** (`INFRASTRUCTURE` / `HEALTH_SANITATION`) on Category CRUD, `Switch` active/inactive toggles, linked case counts (`font-mono`), and Create/Edit `Dialog` modals.
- **Immutable Security Audit Log (`/admin/audit-logs`):** Read-only table carrying an explicit `IMMUTABLE LEDGER • READ-ONLY` badge, URL-synced filters (`entityType`, `actorRole`, search), and 15-row server pagination.

---

## 7. Core Signature Components & UX Feedback States

- **`StatusBadge`**: Static semantic pill with crisp 6px dot (`bg-zinc-500`..`bg-rose-600`). Zero pulsing animations.
- **`DomainBadge`**: Subtle pill distinguishing `Infrastruktur` (`bg-slate-100 text-slate-700 border-slate-300`) vs. `Kesehatan & Sanitasi` (`bg-teal-50 text-teal-800 border-teal-200`).
- **`PriorityBadge`**: 4 `PriorityLevel` pills (`Rendah`, `Sedang`, `Tinggi`, `Darurat`).
- **`SLADeadlineBadge`**: Monospace SLA status (`Tepat SLA`, `Lewat SLA`, `Terlambat`, `Tenggat Besok`, `SLA: DD MMM YYYY`).
- **`StateMachineStepper`**: 4-node horizontal stepper on `sm+`, compact vertical list on `< 640px`, rose-terminated branch on `REJECTED`.
- **`CustomLeafletPin` (`L.divIcon`) & `260px` Popup**: Clean SVG teardrop pins with semantic status hex, crisp white stroke, thumbnail preview, Domain & Priority pills, and zero PII on public views.
- **`BeforeAfterPhotoComparator`**: Side-by-side `BUKTI WARGA` vs. `BUKTI PENYELESAIAN` (`grid-cols-1 md:grid-cols-2`).
- **`AuditTrailTimeline`**: Vertical `1px` left-bordered chronological ledger with actor role badges and transition pills.
