# CivicCare — Platform CivicTech Terpadu: Pengaduan Layanan Publik, Manajemen Work Order, Surveilans Kesehatan & Buletin Resmi Kabupaten Cirebon

**CivicCare** is a unified, production-grade Hybrid CivicTech full-stack web platform scoped to **Kabupaten Cirebon (Cirebon Regency, West Java, Indonesia)**. It combines a **citizen public complaint portal**, an **internal agency ticket-based work order / project management system**, an **integrated disease & environmental sanitation spatial surveillance dashboard**, and a **secure official public information & health bulletin blog** inside one cohesive architecture:

1. **Web Programming (*Pemrograman Web*):** Modern Next.js 15 App Router architecture with React 19, strict TypeScript (`strict: true`), official CLI-installed `shadcn/ui` Sidebar & Chart primitives, responsive mobile-first layouts (`375px` / `768px` / `1280px+`), SSR-safe OpenStreetMap spatial mapping (`React-Leaflet`) with **Dual-Domain toggles** (`Semua Domain`, `Infrastruktur Publik`, `Penyakit & Sanitasi`), and server-aggregated analytics (`Recharts`).
2. **Project Management — Work Orders & Disease Surveillance (*Manajemen Proyek & Surveilans*):** Uses a single unified engine with `CategoryDomain` (`INFRASTRUCTURE` | `HEALTH_SANITATION`) to manage both public infrastructure hazards and disease/environmental sanitation risks—featuring a deterministic 5-stage Finite-State Machine (`SUBMITTED → VERIFIED → IN_PROGRESS → RESOLVED` / `REJECTED`), severity `PriorityLevel` (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), assigned Field Officer (PIC), SLA target deadlines (`targetDate`), SLA compliance telemetry, and mandatory resolution proof photos.
3. **Web Security & Official Blog (*Keamanan Web & Blog*):** Defense-in-depth OWASP Top 10 controls (see [SECURITY.md](./SECURITY.md)), Edge + Server Action RBAC guards, strict anti-IDOR ownership verification, hardened `<= 2MB` local upload validation (MIME whitelist + magic-bytes inspection + UUID renaming + path traversal guard), an XSS-safe Markdown official bulletin CMS (`/admin/blog/*`) + public portal (`/blog`, `/blog/[slug]`), and an immutable transactional security `AuditLog` ledger (`/admin/audit-logs`).

---

## Geographic Scope: Kabupaten Cirebon

- **Default Leaflet Map Viewport:** Center `(-6.7400, 108.5100)` at zoom `11`, with automatic fly-to zoom `14` when selecting a specific sub-district (*Kecamatan*).
- **Seeded Priority Sub-Districts (5 Representative *Kecamatan* out of 40):**
  - `KEC-01` — **Kecamatan Sumber** `(-6.7623, 108.4810)` *(Regency Capital / Central)*
  - `KEC-02` — **Kecamatan Kedawung** `(-6.7128, 108.5322)` *(Central-Urban Corridor)*
  - `KEC-03` — **Kecamatan Palimanan** `(-6.7082, 108.4267)` *(Western Corridor)*
  - `KEC-04` — **Kecamatan Arjawinangun** `(-6.6458, 108.4092)` *(North-West Hub)*
  - `KEC-05` — **Kecamatan Lemahabang** `(-6.8275, 108.6275)` *(Eastern Regency Hub)*

---

## Core Architectural & Security Highlights

- **Defense-in-Depth RBAC & Anti-IDOR (`src/middleware.ts`, `src/lib/auth-guard.ts`):**
  - Edge-compatible Auth.js v5 (`src/auth.config.ts` & `src/auth.ts`) guards `/warga/*`, `/petugas/*`, and `/admin/*` at the middleware layer.
  - Every Server Component and Server Action re-verifies role authorization via `requireRole([...])`.
  - Citizen detail routes (`/warga/laporan/[id]`) enforce strict ownership (`report.reporterId === session.user.id`) to prevent Horizontal IDOR (`OWASP A01`).
- **Deterministic Disease Project FSM (`src/lib/ticket-fsm.ts`):**
  - `SUBMITTED → VERIFIED` *(assigns Field Officer PIC, `PriorityLevel`, and SLA `targetDate`)* or `REJECTED` *(mandatory reason ≥ 15 chars)*.
  - `VERIFIED → IN_PROGRESS` *(field intervention dispatch)*.
  - `IN_PROGRESS → RESOLVED` *(mandatory proof photo ≤ 2MB + intervention note ≥ 15 chars)*.
  - `RESOLVED` and `REJECTED` are strictly terminal and immutable.
- **XSS-Safe Official Health Blog CMS (`/admin/blog/*` & `/blog/*`):**
  - Admin-only creation, editing, publishing, and archiving with strict kebab-case slug regex (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`) and optional `<= 2MB` cover image upload (`public/uploads/blog/`).
  - Rendered via `SafeMarkdownRenderer` (`react-markdown` **without** `rehype-raw` and **zero** `dangerouslySetInnerHTML`) plus protocol sanitization blocking `javascript:` / `data:` URLs (`OWASP A03`).
  - Public `/blog` and `/blog/[slug]` strictly query `status: "PUBLISHED"` (returning HTTP 404 for `DRAFT` or `ARCHIVED` posts).
- **Hardened Local File Upload Pipeline (`src/lib/upload-service.ts`):**
  - Server-side validation of MIME whitelist (`image/jpeg`, `image/png`, `image/webp`), binary magic-byte header verification, hard `2MB` (`2,097,152` bytes) cap, `crypto.randomUUID()` filename sanitization, and `path.resolve` traversal guards (`OWASP A04 / A08`).
- **Atomic Immutable Security Audit Ledger (`/admin/audit-logs`):**
  - All mutations across `REPORT`, `BLOG_POST`, and `MASTER_DATA` execute inside `prisma.$transaction`, writing permanent read-only `AuditLog` entries filterable by keyword, entity type, and actor role (`OWASP A09`).

---

## Tech Stack Summary

| Layer | Technology |
| :--- | :--- |
| **Framework & Language** | Next.js 15 (App Router), React 19, TypeScript (`strict: true`) |
| **UI & Design System** | Tailwind CSS, official `shadcn/ui` primitives (`Sidebar`, `Table`, `Card`, `Tabs`, `Chart`, `Dialog`, `Sheet`), Lucide Icons (`DESIGN_SYSTEM.md`) |
| **Database & ORM** | PostgreSQL 16 (Docker Compose) + Prisma ORM v6 |
| **Auth & Security** | Auth.js (NextAuth v5 Beta), JWT Session Strategy, `bcryptjs`, Zod Dual Validation, OWASP Top 10 Blueprint (`SECURITY.md`) |
| **Geospatial Mapping** | Leaflet, React-Leaflet, OpenStreetMap Tile Layer (SSR-isolated via `next/dynamic`) |
| **Executive Analytics** | `shadcn/ui` `ChartContainer` + Recharts (BarChart, Donut PieChart, SLA Telemetry) |
| **Safe Blog Rendering** | `react-markdown` (no `rehype-raw`, zero `dangerouslySetInnerHTML`) |
| **Local Asset Storage** | `public/uploads/{reports,resolutions,blog}/` |

---

## Local Setup & Execution Guide

### Prerequisites
- Node.js `v20+` and `npm`
- Docker & Docker Compose

### Step-by-Step Commands

1. **Start PostgreSQL 16 in Docker:**
   ```bash
   docker compose up -d
   ```
   *(Verify container health with `docker ps` — container `civiccare-db` on port `5432`.)*

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to `.env` (pre-configured for local Docker PostgreSQL):
   ```bash
   cp .env.example .env
   ```

4. **Push Prisma Schema & Seed the Hybrid Kabupaten Cirebon Dataset:**
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
   *The idempotent seeder creates 4 accounts, 6 hybrid categories (`3 INFRASTRUCTURE` + `3 HEALTH_SANITATION`), 5 Kabupaten Cirebon priority sub-districts, 18 geospatial work orders & surveillance projects (`9 INFRASTRUCTURE` + `9 HEALTH_SANITATION`) distributed across all 5 FSM statuses & 4 priorities with SLA target dates, 5 official bulletins (`4 PUBLISHED`, `1 DRAFT`), synchronized `AuditLog` entries, and local SVG imagery.*

5. **Run the Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to explore the public Kabupaten Cirebon dual-domain surveillance map & official bulletins, or visit [http://localhost:3000/login](http://localhost:3000/login) for **1-Click Demo Login**.

---

## Pre-Seeded Demo Accounts

All demo accounts share the password `Password123!` and are wired into **1-Click Demo Login** cards on `/login`:

| Role | Name | Email | Default Redirect | Core Capabilities to Verify |
| :--- | :--- | :--- | :--- | :--- |
| **`WARGA`** | Budi Santoso (Warga Kab. Cirebon) | `warga@civiccare.id` | `/warga/dashboard` | Submit infrastructure or disease/sanitation reports with interactive Kabupaten Cirebon map pin (`/warga/lapor`), upload `<= 2MB` photo, track SLA & timeline (`/warga/laporan/[id]`). |
| **`PETUGAS`** | Andi Pratama (Petugas Lapangan Kab. Cirebon) | `petugas@civiccare.id` | `/petugas/queue` | Filter work orders by domain/status/priority/kecamatan, verify with Priority + PIC + SLA deadline, reject with reason, transition to `IN_PROGRESS`, resolve with proof photo (`/petugas/laporan/[id]`). |
| **`ADMIN`** | Rina Wijaya (Admin Command Center Kab. Cirebon) | `admin@civiccare.id` | `/admin/dashboard` | Monitor cross-domain executive KPIs & SLA compliance, multi-status dual-domain map & `shadcn/ui` Recharts analytics, publish Markdown bulletins (`/admin/blog`), manage Hybrid Master Data (`/admin/master/*`), and inspect the immutable security ledger (`/admin/audit-logs`). |

---

## Useful npm Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle & verify SSR/linting/types |
| `npm run typecheck` | Run `tsc --noEmit` in strict mode |
| `npm run db:up` / `db:down` | Start / stop Docker PostgreSQL container |
| `npm run db:push` | Sync `prisma/schema.prisma` to PostgreSQL |
| `npm run db:seed` | Run idempotent Kabupaten Cirebon database seeder (`prisma/seed.ts`) |
| `npm run db:studio` | Launch Prisma Studio database inspector |

---

## Governance & Engineering Blueprints

- [PRD.md](./PRD.md) — Unified 3-Pillar Product Requirements, Kabupaten Cirebon Scope, Routes & RBAC Matrix
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — Calm, Authentic Civic Health Craft (`shadcn/ui` & Responsive Specifications)
- [AGENT_RULES.md](./AGENT_RULES.md) — Non-Negotiable Engineering Constitution & Architectural Invariants
- [SECURITY.md](./SECURITY.md) — OWASP Top 10 Threat Model, Privacy Policy, Blog Security Spec & Verifiable Test Cases (`SEC-TC-01`..`SEC-TC-08`)
