# Product Requirements Document (PRD): CivicCare
**Hybrid CivicTech Platform: Citizen Public Complaint Portal, Agency Work-Order Project Management, Disease & Sanitation Spatial Surveillance & Official Bulletin Blog**

| Document Attribute | Specification |
| :--- | :--- |
| **Product Name** | **Civic Care** |
| **Version** | `3.1.0` (Implemented 3-Pillar Release + Modules A, B, and C: Notifications, Spatial Deduplication, Heatmap/Date-Range Analytics, 2FA TOTP & CI Quality Gate) |
| **Status** | Implemented & Verified |
| **Default Geographic Scope** | **Kabupaten Cirebon**, Jawa Barat (`-6.7400, 108.5100`, Zoom `11`, District Fly-To Zoom `14`) covering all **40 official Kecamatan** (`KEC-01` through `KEC-40`) |
| **Core Stack** | Next.js 15 App Router, React 19, TypeScript (`strict: true`), PostgreSQL 16 (Docker), Prisma ORM v6, Auth.js v5, Zod, React-Leaflet, Tiptap WYSIWYG, Tailwind CSS + Radix/shadcn primitives |
| **Language Policy** | Specification & Codebase in English; User-Facing UI Labels, Seeded Geographic/Domain Data & Validation Error Messages in Natural Indonesian |

---

## 1. Executive Summary & 3-Pillar Unified Concept

### 1.1 Product Vision & Problem Statement
**CivicCare** is an integrated CivicTech platform for **Kabupaten Cirebon** combining a **citizen public complaint portal**, an **internal agency ticket-based work order / project management system**, an **integrated disease & environmental sanitation spatial surveillance dashboard**, and a **secure official public information & health bulletin blog**.

It solves two core bureaucratic gaps in local governance:
1. **Fragmented Citizen Reporting:** Residents currently report public hazards (potholes, broken street lighting, clogged drainage, dengue clusters, air pollution) informally on social media without transparent tracking or accountable agency follow-up.
2. **Siloed Spatial Mitigation:** Municipal agencies struggle to consolidate incoming field incident reports into one accurate spatial mitigation map covering both **public infrastructure hazards** (`INFRASTRUCTURE`) and **disease outbreaks / environmental sanitation risks** (`HEALTH_SANITATION`).

Rather than duplicating tables or fragmenting the codebase, Civic Care uses a single unified Work-Order & Surveillance Engine with a lightweight `CategoryDomain` enum (`INFRASTRUCTURE` | `HEALTH_SANITATION`) that integrates three core engineering and academic pillars into one verifiable software system:
1. **Web Programming (*Pemrograman Web*):** Full-stack Next.js App Router architecture with React Server Components (RSC), strict TypeScript, predictable client-server data flows, SSR-safe dual-domain Leaflet spatial mapping (Pin and Heatmap modes), responsive Radix/Tailwind dashboards, in-app notifications, and self-service profile/security settings.
2. **Project Management: Work Orders & Disease Surveillance (*Manajemen Proyek & Surveilans Penyakit*):** Every citizen incident report (public infrastructure hazard or disease/sanitation risk) is managed as a structured mitigation project with deterministic Finite-State Machine (FSM) lifecycle stages, assigned Field Officer (`PIC`), priority classification (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), target SLA deadline (`targetDate`), SLA breach filters, 150m spatial duplicate detection with citizen support (`+1`), post-resolution satisfaction ratings (1 to 5 stars), and before/after field proof verification.
3. **Web Security & Official Blog Module (*Keamanan Web & Blog*):** Defense-in-depth OWASP security controls (Auth.js v5 HttpOnly JWT sessions, optional RFC 6238 TOTP 2FA, persistent `LoginActivity`, account deactivation `User.isActive`, anti-spam report quotas, multi-layer RBAC middleware & Server Action guards, anti-IDOR ownership checks, dual Zod validation, parameterized ORM queries, XSS-free Markdown rendering, `<= 2MB` magic-bytes upload validation, and an immutable security audit ledger) paired with an Official Public Information & Health Bulletin CMS (`/blog`, `/admin/blog`) and GitHub Actions CI.

### 1.2 Mandatory 3-Pillar Integration Matrix

| Academic Pillar | Concrete Civic Care Modules & Capabilities | Cross-Module Synergy |
| :--- | :--- | :--- |
| **1. Web Programming**<br>*(Pemrograman Web)* | • Next.js App Router (RSC + Server Actions) with TypeScript `strict: true`.<br>• Dedicated public landing page (`/`) and unified collapsible Sidebar Dashboard Shell (`/warga/*`, `/petugas/*`, `/admin/*`, `/settings/*`).<br>• SSR-safe `React-Leaflet` spatial engine (`next/dynamic`, `ssr: false`) scoped to Kabupaten Cirebon with custom SVG pins, **Mode Pin | Mode Heatmap** toggle, and **Domain filters** (`Semua Domain`, `Infrastruktur Publik`, `Penyakit & Sanitasi`).<br>• Bespoke SVG charts, global date-range filter (`7d`/`30d`/`90d`/`all`), URL `searchParams`-synced tables, and in-app notification bell.<br>• **1-Click Demo Login** evaluator on `/login`. | Provides the strongly typed full-stack backbone, dual-domain spatial visualization, and clean UI ergonomics uniting public complaints, field work-order triage, disease surveillance, and official bulletin publishing in one portal. |
| **2. Project Management: Work Orders & Disease Surveillance**<br>*(Manajemen Proyek & Surveilans)* | • Unified Work-Order & Surveillance Projects (`Report` entity) across all **40 Kabupaten Cirebon sub-districts** (`KEC-01` through `KEC-40`) and **6 hybrid categories** (`3 INFRASTRUCTURE` + `3 HEALTH_SANITATION` via `CategoryDomain`).<br>• Deterministic Project FSM (`SUBMITTED` → `VERIFIED` → `IN_PROGRESS` → `RESOLVED` / `REJECTED`).<br>• Project governance fields: `PriorityLevel` (`LOW`/`MEDIUM`/`HIGH`/`CRITICAL`), assigned Field Officer PIC (`assignedOfficerId`), SLA target deadline (`targetDate`), SLA breach filter (`Lewat Tenggat`, `Tenggat < 24 Jam`), 150m spatial duplicate detection (`ReportSupport`), post-resolution citizen satisfaction (`ReportFeedback`), and Before/After field proof comparator.<br>• Master Data CRUD for Hybrid Categories and 40 Sub-Districts. | Field officers triage both infrastructure work orders and disease/sanitation clusters using one standardized priority/SLA workflow; Admins monitor municipal SLA compliance, citizen satisfaction, and Infrastructure vs. Health & Sanitation hotspots on the Surveillance Dashboard, then publish coordinated public advisories in the Official Blog. |
| **3. Web Security & Official Blog**<br>*(Keamanan Web & Blog)* | • Multi-layer RBAC enforcement: Edge-safe `src/middleware.ts` + server-side `requireRole()` & anti-IDOR ownership checks.<br>• `bcryptjs` password hashing, HttpOnly/SameSite JWT cookies, dual client-server Zod validation, and Prisma parameterized queries (SQLi prevention).<br>• Official Public Information & Health Bulletin CMS (`/admin/blog`) with `DRAFT` → `PUBLISHED` → `ARCHIVED` lifecycle and public reader (`/blog`, `/blog/[slug]`) covering health alerts, infrastructure mitigation updates, and civic reporting security guides.<br>• XSS-safe Markdown rendering (zero `dangerouslySetInnerHTML`, raw HTML stripped).<br>• Hardened local upload guard (`<= 2MB`, MIME whitelist + magic bytes + UUID filenames).<br>• Immutable transactional `AuditLog` tracking `REPORT`, `BLOG_POST`, and `MASTER_DATA` events. | Every work-order/disease-project transition, master data edit, and bulletin publication/archival passes identical RBAC & Zod security gates and writes an atomic, non-repudiable entry to the global `AuditLog` ledger; public map views redact reporter PII while published bulletins educate citizens safely without XSS exposure. |

### 1.3 Geographic Scope & Regional Extensibility
- **Default Deployment Scope:** **Kabupaten Cirebon** (*Cirebon Regency*), Jawa Barat.
  - Default Map Center: `latitude: -6.7400`, `longitude: 108.5100`
  - Default Leaflet Zoom: `11` (full regency surveillance coverage)
  - District Fly-To Zoom: `14` (when a user selects a specific *Kecamatan* in the location picker)
  - **All 40 Official Sub-Districts (*Kecamatan*) Pre-Seeded (`KEC-01` through `KEC-40`):** Includes *Sumber*, *Kedawung*, *Palimanan*, *Arjawinangun*, *Lemahabang*, *Waled*, *Ciledug*, *Losari*, *Pabedilan*, *Babakan*, *Karangsembung*, *Susukanlebak*, *Sedong*, *Astanajapura*, *Pangenan*, *Mundu*, *Beber*, *Talun*, *Dukupuntang*, *Plumbon*, *Weru*, *Tengah Tani*, *Plered*, *Gempol*, *Ciwaringin*, *Susukan*, *Gegesik*, *Kaliwedi*, *Gunungjati*, *Kapetakan*, *Klangenan*, *Panguragan*, *Suranenggala*, *Jamblang*, *Depok*, *Pasaleman*, *Pabuaran*, *Karangwareng*, *Greged*, and *Gebang*.
- **Admin Master Data Extensibility:** Administrators can add, edit, or deactivate districts via `/admin/master/districts` using an interactive map location picker with auto-generated district codes (`KEC-41+`), and manage user accounts & RBAC roles via `/admin/users`.

### 1.4 Dedicated Landing Page (`/`) Specification
The public entry route (`/`) adopts a calm, human-crafted **CivicTech** layout (1px hairline borders `border-zinc-200`, zero heavy drop shadows, zero bloated marketing gradients) structured into 5 purposeful sections:
1. **Top Navigation Bar (`h-14`, sticky):** CivicCare brand mark, navigation links (`Peta Pantauan` `#peta-pantauan`, `Buletin Publik` `/blog`), and primary CTA (`Masuk / Demo` → `/login`, or contextual dashboard link if authenticated).
2. **Compact Executive Hero:** Concise value proposition for Kabupaten Cirebon Public Complaint & Health Surveillance, 3 live database-driven monospace telemetry counters (`Total Laporan Terpantau` with Infrastructure vs. Health/Sanitation split, `Proyek Penanganan Tuntas`, `Kecamatan Terpantau`), and dual primary CTAs (`"Buat Laporan"` → `/warga/lapor` and `"Coba 1-Click Demo"` → `/login`).
3. **Interactive Dual-Domain Public Spatial Surveillance Map (`#peta-pantauan`):** Full-width SSR-safe Leaflet map centered on Kabupaten Cirebon (`-6.7400, 108.5100`, zoom `11`) rendering ONLY `VERIFIED`, `IN_PROGRESS`, and `RESOLVED` incidents with **Domain toggle** (`Semua Domain`, `Infrastruktur Publik`, `Penyakit & Sanitasi`), Category, Sub-District, Priority, and Status filters. Reporter PII (`name`, `email`, `phone`) is strictly redacted from public map popups and public views.
4. **Latest Official Health & Public Service Bulletins:** 3-column card grid previewing the 3 most recent `PUBLISHED` articles from `/blog` (cover image, category & domain badge, publication date in monospace, title, excerpt, and link to `/blog/[slug]`) with a `"Lihat Semua Buletin →"` link.
5. **Security & Governance Trust Strip:** Structured 3-column technical assurance strip summarizing CivicCare's **Strict RBAC Protection**, **Deterministic Project State Machine**, and **Immutable Transactional Audit Log**.

### 1.5 Mandatory Tech Stack (Strict Constraints)
- **Framework:** Next.js 15 (App Router) with TypeScript `"strict": true` (zero `any`, `@ts-ignore`, or `@ts-expect-error`).
- **UI & Styling:** Tailwind CSS + `shadcn/ui` collapsible Sidebar Dashboard shell + Lucide Icons (adhering strictly to `DESIGN_SYSTEM.md`).
- **Database & ORM:** PostgreSQL 16 (`docker-compose.yml`) + Prisma ORM.
- **Auth & Session Security:** Auth.js (NextAuth v5) with Credentials Provider, `bcryptjs` (`cost >= 10`), HttpOnly/SameSite JWT sessions, Edge-safe `src/middleware.ts`, and 1-Click Demo Login (`Demo Warga`, `Demo Petugas`, `Demo Admin`).
- **Validation & Content Safety:** Shared Zod schemas (`src/lib/validations/*`) + XSS-safe Markdown renderer (`react-markdown` with raw HTML disabled/stripped; strict ban on `dangerouslySetInnerHTML`).
- **Spatial & Analytics:** `leaflet` + `react-leaflet` (OpenStreetMap tiles, `next/dynamic` with `ssr: false`, custom SVG `L.divIcon` pins) + `recharts` (`ResponsiveContainer`).
- **Local File Storage:** `public/uploads/reports/`, `public/uploads/resolutions/`, and `public/uploads/blog/` enforcing server-side MIME whitelist (`image/jpeg`, `image/png`, `image/webp`), binary magic-bytes inspection, max `2MB` (`2,097,152` bytes), and UUID filename sanitization.

---

## 2. Target Personas & Comprehensive RBAC Matrix

### 2.1 Access Levels & Persona Profiles

#### 1. `PUBLIC` (Unauthenticated Visitor)
- **Role:** General citizens, journalists, or portfolio recruiters evaluating CivicCare without an active session.
- **Capabilities:** Browses the `/` landing page, interacts with the Kabupaten Cirebon Public Spatial Surveillance Map (strictly limited to `VERIFIED`, `IN_PROGRESS`, and `RESOLVED` projects with reporter PII omitted), and reads `PUBLISHED` health bulletins at `/blog` and `/blog/[slug]`.
- **Restrictions:** Cannot submit reports, view `SUBMITTED`/`REJECTED` internal triage items, view `DRAFT`/`ARCHIVED` blog posts, or access any `/warga/*`, `/petugas/*`, or `/admin/*` route.

#### 2. `WARGA` (Citizen Reporter)
- **Role:** Resident of Kabupaten Cirebon reporting local disease clusters, mosquito breeding sites, contaminated water drainage, or environmental health hazards.
- **Goals:** Submit accurate area-level geospatial reports with photo evidence and map pin, monitor project progress (`SUBMITTED` → `VERIFIED` → `IN_PROGRESS` → `RESOLVED`) along with assigned officer proof photos, and stay informed via official health bulletins.
- **Restrictions:** May only track and inspect their own submitted reports in `/warga/*`; strictly blocked from `/petugas/*` and `/admin/*` routes and officer/admin Server Actions.

#### 3. `PETUGAS` (Field Officer / Disease Project PIC)
- **Role:** Municipal health & environmental response officer (*Petugas Surveilans / Dinas Kesehatan Kabupaten Cirebon*) serving as Project Person-in-Charge (PIC).
- **Goals:** Triage incoming `SUBMITTED` cases by assigning `PriorityLevel` (`LOW`–`CRITICAL`), taking PIC ownership (`assignedOfficerId`), setting target SLA deadline (`targetDate`), and transitioning valid cases to `VERIFIED` (or rejecting invalid/duplicate cases to `REJECTED` with a mandatory reason); execute field containment (`IN_PROGRESS`); close projects (`RESOLVED`) with mandatory resolution proof photo and field evaluation notes.
- **Restrictions:** Cannot modify terminal (`RESOLVED`/`REJECTED`) projects, cannot manage Admin Master Data, cannot publish/edit Blog CMS posts, and cannot access `/admin/*`.

#### 4. `ADMIN` (Project Manager, Chief Editor & Security Auditor)
- **Role:** Municipal Health Command Center Director, Chief Bulletin Editor, and System Security Auditor.
- **Goals:** Monitor city-wide KPIs (Total Projects, Resolution Rate %, SLA Compliance %, Average Resolution Time), analyze Recharts breakdowns by disease category and Cirebon sub-district, inspect the multi-status surveillance map, manage Master Data CRUD (Disease Categories & Sub-Districts), author/publish/archive Official Health & Security Bulletins (`/admin/blog`), and audit the read-only global `AuditLog` ledger (`/admin/audit-logs`).
- **Privileges:** Full administrative governance across `/admin/*` and supervisory triage access to `/petugas/*`; still strictly bound by the immutable FSM (cannot mutate terminal projects) and immutable `AuditLog` (cannot edit or delete audit entries).

---

### 2.2 Comprehensive RBAC Permission Matrix

All rules below are enforced via **Defense-in-Depth**: Layer 1 in `src/middleware.ts` (Edge JWT check) and Layer 2 inside every Server Component and Server Action via `requireRole([...])` + record ownership checks.

| Route Path / Server Action | Module & Purpose | `PUBLIC` | `WARGA` | `PETUGAS` | `ADMIN` | Enforcement on `DENY` |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `GET /` | Public Landing Page, Live KPIs, Public Map & Latest Bulletins | `ALLOW` | `ALLOW` | `ALLOW` | `ALLOW` | N/A |
| `GET /blog` | Public Official Health & Security Bulletin Index (`PUBLISHED` only) | `ALLOW` | `ALLOW` | `ALLOW` | `ALLOW` | N/A |
| `GET /blog/[slug]` | Public Bulletin Reader (`PUBLISHED` only; `DRAFT`/`ARCHIVED` -> 404) | `ALLOW` | `ALLOW` | `ALLOW` | `ALLOW` | `404 Not Found` if not `PUBLISHED` |
| `GET /login` | Authentication Page & 1-Click Recruiter Demo Switcher | `ALLOW` | `DENY`* | `DENY`* | `DENY`* | *Auto-redirect to role home dashboard |
| `GET /unauthorized` | Standardized HTTP 403 Access Denied Screen | `ALLOW` | `ALLOW` | `ALLOW` | `ALLOW` | N/A |
| `GET /warga/dashboard` | Citizen Personal Project Tracker & KPI Strip | `DENY` | `ALLOW` | `DENY` | `ALLOW` | Unauth → `/login`; Wrong role → `/unauthorized` |
| `GET /warga/lapor` | Geospatial Disease Case Reporting Form | `DENY` | `ALLOW` | `DENY` | `ALLOW` | Unauth → `/login`; Wrong role → `/unauthorized` |
| `GET /warga/laporan/[id]` | Citizen Personal Report Detail & Audit Timeline (Ownership checked) | `DENY` | `ALLOW` (Own) | `DENY` | `ALLOW` | Non-owner `WARGA` → `403` / `/unauthorized` |
| `GET /petugas/queue` | Field Officer Triage Queue & Priority/Status Filters | `DENY` | `DENY` | `ALLOW` | `ALLOW` | Unauth → `/login`; `WARGA` → `/unauthorized` |
| `GET /petugas/laporan/[id]` | Officer Project Inspection, Triage & FSM Execution | `DENY` | `DENY` | `ALLOW` | `ALLOW` | Unauth → `/login`; `WARGA` → `/unauthorized` |
| `GET /admin/dashboard` | Executive Surveillance Command Center (KPIs, SLA, 10-Day Trend, Health Hotspots, 40-District Charts, Map) | `DENY` | `DENY` | `DENY` | `ALLOW` | Unauth -> `/login`; Non-Admin -> `/unauthorized` |
| `GET /admin/master/categories` | Service & Disease Categories CRUD | `DENY` | `DENY` | `DENY` | `ALLOW` | Unauth -> `/login`; Non-Admin -> `/unauthorized` |
| `GET /admin/master/districts` | Kabupaten Cirebon 40 Sub-Districts CRUD & Map Picker | `DENY` | `DENY` | `DENY` | `ALLOW` | Unauth -> `/login`; Non-Admin -> `/unauthorized` |
| `GET /admin/users` | User Account Provisioning & RBAC Role Governance | `DENY` | `DENY` | `DENY` | `ALLOW` | Unauth -> `/login`; Non-Admin -> `/unauthorized` |
| `GET /admin/blog` | Official Bulletin CMS Index (`DRAFT`/`PUBLISHED`/`ARCHIVED`) | `DENY` | `DENY` | `DENY` | `ALLOW` | Unauth -> `/login`; Non-Admin -> `/unauthorized` |
| `GET /admin/blog/new` & `/admin/blog/[id]/edit` | Tiptap WYSIWYG Bulletin Authoring, Cover Upload & Lifecycle | `DENY` | `DENY` | `DENY` | `ALLOW` | Unauth -> `/login`; Non-Admin -> `/unauthorized` |
| `GET /admin/audit-logs` | Global Read-Only Security & Activity Audit Log Ledger | `DENY` | `DENY` | `DENY` | `ALLOW` | Unauth -> `/login`; Non-Admin -> `/unauthorized` |
| `GET /api/export/reports` | RBAC-Guarded Filtered CSV Report Export (Anti-CSV Injection) | `DENY` | `DENY` | `ALLOW` | `ALLOW` | `401` Unauth; `403` Forbidden |
| `GET /api/export/audit-logs` | Admin-Only Audit Log CSV Export (Anti-CSV Injection) | `DENY` | `DENY` | `DENY` | `ALLOW` | `401` Unauth; `403` Forbidden |
| `Action: createReportAction` | Create New Disease Report (`SUBMITTED`) + Photo Upload + AuditLog | `DENY` | `ALLOW` | `DENY` | `ALLOW` | Redirect `/login` or `/unauthorized` |
| `Action: verifyReportAction` | Triage `SUBMITTED` → `VERIFIED` (assign Priority, PIC, SLA `targetDate`) | `DENY` | `DENY` | `ALLOW` | `ALLOW` | Redirect `/login` or `/unauthorized` |
| `Action: rejectReportAction` | Reject `SUBMITTED` → `REJECTED` (mandatory `rejectionReason`) | `DENY` | `DENY` | `ALLOW` | `ALLOW` | Redirect `/login` or `/unauthorized` |
| `Action: startProgressReportAction` | Transition `VERIFIED` → `IN_PROGRESS` (field dispatch) | `DENY` | `DENY` | `ALLOW` | `ALLOW` | Redirect `/login` or `/unauthorized` |
| `Action: resolveReportAction` | Complete `IN_PROGRESS` → `RESOLVED` (mandatory proof photo + note) | `DENY` | `DENY` | `ALLOW` | `ALLOW` | Redirect `/login` or `/unauthorized` |
| `Action: *CategoryAction` / `*DistrictAction` | Create, Update, Toggle Active Master Data + AuditLog | `DENY` | `DENY` | `DENY` | `ALLOW` | Redirect `/login` or `/unauthorized` |
| `Action: createBlogPostAction` / `updateBlogPostAction` / `transitionBlogStatusAction` | Author, Update, Publish, Archive Blog Posts + AuditLog | `DENY` | `DENY` | `DENY` | `ALLOW` | Redirect `/login` or `/unauthorized` |

---

## 3. Core User Flows & State Machine Specifications

### 3.1 Flow 1: Landing Page Discovery, 1-Click Demo Login & RBAC Blocking
1. A visitor opens `/` and views live Kabupaten Cirebon disease surveillance counters, interacts with the public OpenStreetMap map (filtering by disease category or Cirebon sub-district), and reads the 3 latest official health bulletins.
2. The visitor clicks **"Evaluasi 1-Click Demo"** (or **"Masuk"**) to navigate to `/login`.
3. On `/login`, the user either enters standard credentials or clicks one of 3 prominent portfolio evaluation buttons:
   - **"Demo Warga (Pelapor)"** (`warga@civiccare.id`) → redirects to `/warga/dashboard`.
   - **"Demo Petugas (Lapangan)"** (`petugas@civiccare.id`) → redirects to `/petugas/queue`.
   - **"Demo Admin (Command Center)"** (`admin@civiccare.id`) → redirects to `/admin/dashboard`.
4. **RBAC Blocking Verification:** If an authenticated `WARGA` manually enters `/admin/dashboard`, `/admin/blog`, or `/petugas/queue` in the browser address bar, `src/middleware.ts` intercepts the JWT role claim at the Edge and redirects immediately to `/unauthorized` (HTTP 403 UI screen with a safe return button to `/warga/dashboard`).

### 3.2 Flow 2: Disease Project Management Lifecycle & Deterministic FSM
1. **Project Initiation (`WARGA` at `/warga/lapor`):** Citizen enters project title, selects Disease Category (e.g., *DBD / Demam Berdarah*) and Kabupaten Cirebon Sub-District (e.g., *Sumber*), enters street landmark (`addressDetail`), describes conditions, drops a pin on the Kabupaten Cirebon Leaflet map (`latitude`, `longitude`), and uploads field evidence photo (`<= 2MB`, JPEG/PNG/WEBP). Server validates file + Zod schema and atomically creates `Report` (`status: SUBMITTED`, `priority: MEDIUM` default pending triage) + `AuditLog` (`entityType: REPORT`, `action: TICKET_CREATED`).
2. **Project Triage & Scoping (`PETUGAS` / `ADMIN` at `/petugas/laporan/[id]`):** Field officer reviews evidence photo and GPS coordinates:
   - **Verify & Plan (`SUBMITTED` → `VERIFIED`):** Officer assigns project severity `priority` (`LOW`, `MEDIUM`, `HIGH`, or `CRITICAL`), sets SLA target completion deadline (`targetDate`), assumes PIC ownership (`assignedOfficerId`), and enters an optional triage note. Server atomically updates `Report` (`verifiedAt = now()`) and writes `AuditLog`.
   - **Reject (`SUBMITTED` → `REJECTED`):** Officer opens Reject modal and submits mandatory `rejectionReason` (`>= 15` chars). Ticket transitions to immutable terminal state `REJECTED` (`rejectedAt = now()`) + `AuditLog`.
3. **Field Containment Execution (`VERIFIED` → `IN_PROGRESS`):** When the response unit dispatches to the Cirebon neighborhood (e.g., fogging, larvicide distribution, water sampling, or drainage sanitation), the officer clicks **"Mulai Penanganan"** with field dispatch notes. Server sets `inProgressAt = now()` + `AuditLog`.
4. **Project Completion & Verification (`IN_PROGRESS` → `RESOLVED`):** Upon completing containment, officer opens the Resolve modal, uploads mandatory post-action proof photo (`<= 2MB` saved to `public/uploads/resolutions/`) and writes field evaluation notes (`resolutionNote >= 15` chars). Server sets `status = RESOLVED`, `resolvedAt = now()`, stores `resolutionImageUrl` + `resolutionNote`, and appends the final `AuditLog`. The project is permanently locked and displays a side-by-side **Before vs. After** visual comparator.

#### Disease Project State Machine Diagram (Mermaid)
```mermaid
stateDiagram-v2
    [*] --> SUBMITTED : WARGA submits case report\n(createReportAction + Evidence Photo)

    SUBMITTED --> VERIFIED : PETUGAS/ADMIN triages project\n[Assigns Priority, PIC & SLA targetDate]
    SUBMITTED --> REJECTED : PETUGAS/ADMIN rejects case\n[Mandatory: rejectionReason >= 15 chars]

    VERIFIED --> IN_PROGRESS : PETUGAS/ADMIN dispatches team\n[Optional field mobilization note]

    IN_PROGRESS --> RESOLVED : PETUGAS/ADMIN closes project\n[Mandatory: Proof Photo <= 2MB + resolutionNote >= 15 chars]

    REJECTED --> [*] : Terminal State (Immutable)
    RESOLVED --> [*] : Terminal State (Immutable)
```

#### Disease Project State Transition Table

| Transition ID | Current Status | Next Status | Allowed Roles | Mandatory Payload Fields | Transactional Side Effects (`prisma.$transaction`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PRJ-TR-00` | `null` | `SUBMITTED` | `WARGA`, `ADMIN` | `title`, `description`, `categoryId`, `districtId`, `addressDetail`, `latitude`, `longitude`, `evidenceImage` (`<= 2MB`) | Create `Report` (`status: SUBMITTED`, `priority: MEDIUM`) + Create `AuditLog` (`entityType: REPORT`, `action: TICKET_CREATED`, `previousState: null`, `newState: "SUBMITTED"`). |
| `PRJ-TR-01` | `SUBMITTED` | `VERIFIED` | `PETUGAS`, `ADMIN` | `reportId`, `priority` (`LOW\|MEDIUM\|HIGH\|CRITICAL`), `targetDate` (valid future/present date), `note` (optional) | Update `Report` (`status: VERIFIED`, `priority`, `targetDate`, `assignedOfficerId`, `verifiedAt: now()`) + Create `AuditLog` (`previousState: "SUBMITTED"`, `newState: "VERIFIED"`). |
| `PRJ-TR-02` | `SUBMITTED` | `REJECTED` *(Terminal)* | `PETUGAS`, `ADMIN` | `reportId`, `rejectionReason` (`15..1000` chars) | Update `Report` (`status: REJECTED`, `rejectionReason`, `assignedOfficerId`, `rejectedAt: now()`) + Create `AuditLog` (`previousState: "SUBMITTED"`, `newState: "REJECTED"`, `note: rejectionReason`). |
| `PRJ-TR-03` | `VERIFIED` | `IN_PROGRESS` | `PETUGAS`, `ADMIN` | `reportId`, `note` (optional, default field dispatch message) | Update `Report` (`status: IN_PROGRESS`, `assignedOfficerId`, `inProgressAt: now()`) + Create `AuditLog` (`previousState: "VERIFIED"`, `newState: "IN_PROGRESS"`). |
| `PRJ-TR-04` | `IN_PROGRESS` | `RESOLVED` *(Terminal)* | `PETUGAS`, `ADMIN` | `reportId`, `resolutionImage` (`<= 2MB`, JPG/PNG/WEBP), `resolutionNote` (`15..1000` chars) | Save proof photo to `public/uploads/resolutions/<uuid>.<ext>` → Update `Report` (`status: RESOLVED`, `resolutionImageUrl`, `resolutionNote`, `assignedOfficerId`, `resolvedAt: now()`) + Create `AuditLog` (`previousState: "IN_PROGRESS"`, `newState: "RESOLVED"`, `note: resolutionNote`). |

> **FSM Violation Semantics:** Any illegal jump (e.g., `SUBMITTED` → `RESOLVED`, `VERIFIED` → `REJECTED`) or mutation of a terminal ticket (`RESOLVED` or `REJECTED`) is rejected by `assertValidTransition()` in `src/lib/ticket-fsm.ts` before modifying the database, returning `{ success: false, code: "INVALID_STATE_TRANSITION", error: "..." }` (or HTTP `400`/`422`).

---

### 3.3 Flow 3: Official Health Blog / Security Bulletin Lifecycle & Reading Flow
1. **Authoring (`ADMIN` at `/admin/blog/new`):** Admin writes a health alert, outbreak prevention guide, or project progress bulletin with `title`, auto/manual `slug`, `excerpt`, optional linked Disease `categoryId`, cover photo (`<= 2MB` stored in `public/uploads/blog/<uuid>.<ext>`), and safe Markdown `content`. Initial status is saved as `DRAFT` (or immediately `PUBLISHED`), with an atomic `AuditLog` (`entityType: BLOG_POST`).
2. **Publishing (`DRAFT` → `PUBLISHED`):** Admin publishes the bulletin (`publishedAt = now()`). The article immediately appears on `/blog`, `/blog/[slug]`, and the Landing Page `/` latest 3 bulletins strip.
3. **Archiving (`PUBLISHED` → `ARCHIVED`, reversible to `DRAFT` or `PUBLISHED`):** Outdated advisories are archived so they are removed from public `/blog` listings while preserved in CMS history and `AuditLog`.
4. **Public & Citizen Reading (`/blog` & `/blog/[slug]`):** Visitors search bulletins by keyword, filter by Disease Category, and read clean, XSS-sanitized Markdown typography with zero raw HTML execution.

#### Blog Lifecycle Diagram
```mermaid
stateDiagram-v2
    [*] --> DRAFT : ADMIN creates bulletin draft
    DRAFT --> PUBLISHED : ADMIN publishes (sets publishedAt)
    PUBLISHED --> ARCHIVED : ADMIN archives outdated advisory
    ARCHIVED --> DRAFT : ADMIN restores to draft for revision
    PUBLISHED --> DRAFT : ADMIN unpublishes for correction
```

### 3.4 Flow 4: Security Monitoring & Immutable Audit Trail Flow
1. Every state-changing mutation across **Disease Projects** (`REPORT`), **Official Blog Bulletins** (`BLOG_POST`), and **Master Data** (`MASTER_DATA`) executes inside `await prisma.$transaction(async (tx) => { ... })`.
2. Within the exact same transaction, the server writes an append-only row into `AuditLog` recording `entityType`, target foreign key (`reportId` or `blogPostId`), server-verified `actorId` (never trusted from client input), `action`, `previousState`, `newState`, `note`, and `createdAt`.
3. `ADMIN` inspects `/admin/audit-logs`, filtering by `entityType`, `actorRole`, `newState`, or ticket number / article slug search, with server-side pagination (`15` rows/page) and strictly zero Edit/Delete controls.

---

## 4. Functional Requirements (User Stories, Zod Validation & Acceptance Criteria)

### Module A: Landing Page, Authentication, RBAC & 1-Click Demo Login (`FR-AUTH-*`)

#### `FR-AUTH-01`: Swiss Civic Tech Public Landing Page (`/`)
- **User Story:** As a `PUBLIC` visitor or recruiter, I want to inspect live Kabupaten Cirebon disease surveillance statistics, explore verified cases on a map, and read recent official health bulletins immediately on `/`.
- **Zod Validation:** Optional query filters on map client (`categoryId`, `districtId`, `status` restricted to `VERIFIED | IN_PROGRESS | RESOLVED`).
- **Acceptance Criteria:**
  - **Given** a visitor opens `/`, **Then** the page renders the Top Navbar, Compact Executive Hero with live DB telemetry (`Total Kasus Terpantau`, `Proyek Penanganan Tuntas`, `Wilayah Terpantau`), interactive Kabupaten Cirebon Leaflet map (`-6.7400, 108.5100`, zoom `11`, district fly-to zoom `14`), 3 latest `PUBLISHED` blog cards, and Security Trust Strip.
  - **Security Negative Case:** Public map data payload MUST NOT include `SUBMITTED` or `REJECTED` reports and MUST NOT include reporter `email`, `phone`, or `name`.

#### `FR-AUTH-02`: Credentials Login, Session Hardening & 1-Click Recruiter Demo Login
- **User Story:** As a user or portfolio evaluator, I want to authenticate via email/password or click one of 3 instant demo buttons on `/login` so I am securely routed to my authorized workspace.
- **Zod Validation (`loginSchema`):**
  - `email`: `z.string().trim().min(1, "Format email tidak valid").email("Format email tidak valid").toLowerCase()`
  - `password`: `z.string().min(6, "Password minimal 6 karakter")`
- **Acceptance Criteria:**
  - **Given** an unauthenticated user on `/login`, **When** they click `"Demo Warga (Pelapor)"`, `"Demo Petugas (Lapangan)"`, or `"Demo Admin (Command Center)"`, **Then** `loginWithDemoRole` authenticates via Auth.js v5 Credentials Provider (`bcryptjs`), sets an `HttpOnly`, `SameSite=Lax` JWT cookie containing `id` and `role`, and redirects to `/warga/dashboard`, `/petugas/queue`, or `/admin/dashboard`.
  - **Negative Case 1 (Invalid Credentials):** Invalid email or wrong password returns generic Indonesian error `"Email atau password salah"` without user enumeration.
  - **Negative Case 2 (Cross-Role Access):** A logged-in `WARGA` visiting `/petugas/queue`, `/admin/dashboard`, or `/admin/blog` is redirected to `/unauthorized`.

---

### Module B: Disease Project Management & Field Triage (`FR-PRJ-*`)

#### `FR-PRJ-01`: Citizen Geospatial Disease Report Submission (`/warga/lapor`)
- **User Story:** As a `WARGA`, I want to report a local disease risk or environmental health hazard with a Kabupaten Cirebon map pin and evidence photo so municipal health officers can initiate a containment project.
- **Zod Validation (`createReportSchema` + Upload Guard):**
  - `title`: `z.string().trim().min(10, "Judul laporan minimal 10 karakter").max(120, "Judul laporan maksimal 120 karakter")`
  - `categoryId`: `z.string().trim().min(1, "Kategori penyakit/kesehatan wajib dipilih")`
  - `districtId`: `z.string().trim().min(1, "Kecamatan wajib dipilih")`
  - `addressDetail`: `z.string().trim().min(10, "Detail alamat/patokan minimal 10 karakter").max(255)`
  - `description`: `z.string().trim().min(20, "Deskripsi kondisi minimal 20 karakter").max(2000)`
  - `latitude`: `z.coerce.number().min(-90, "Latitude tidak valid").max(90, "Latitude tidak valid")`
  - `longitude`: `z.coerce.number().min(-180, "Longitude tidak valid").max(180, "Longitude tidak valid")`
  - `evidenceImage`: Required `File`, MIME in `["image/jpeg", "image/png", "image/webp"]`, binary magic-bytes valid, size `<= 2_097_152` bytes (2MB).
- **Acceptance Criteria:**
  - **Given** a `WARGA` submits valid fields + valid photo + map coordinates, **Then** the file is saved under `public/uploads/reports/<uuid>.<ext>`, a `Report` (`status: SUBMITTED`, `ticketNumber: CC-YYYYMMDD-XXXX`) and `AuditLog` (`entityType: REPORT`, `action: TICKET_CREATED`) are created inside a single `prisma.$transaction`, and the citizen is redirected to `/warga/laporan/[id]`.
  - **Negative Case 1 (Oversized File):** Uploading a `2.4MB` image fails on both client and server with `"Ukuran berkas melebihi batas maksimal 2MB (2.097.152 byte)."`.
  - **Negative Case 2 (Spoofed/Invalid MIME):** Uploading `.svg`, `.html`, `.pdf`, or a renamed `.exe` as `.jpg` is rejected by MIME + magic-bytes check.

#### `FR-PRJ-02`: Officer Triage Queue, Priority Assignment, PIC & SLA Deadline (`/petugas/queue`, `/petugas/laporan/[id]`)
- **User Story:** As a `PETUGAS`, I want to triage `SUBMITTED` reports by setting severity `PriorityLevel`, assigning myself as Project PIC, and setting a target SLA deadline (`targetDate`), or rejecting invalid cases with a mandatory explanation.
- **Zod Validation (`verifyReportSchema` & `rejectReportSchema`):**
  - `verifyReportSchema`: `reportId` (`min(1)`), `priority` (`z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"])`), `targetDate` (`z.coerce.date()`, must not be in the past relative to start-of-day, Indonesian error: `"Target tenggat SLA tidak boleh di masa lalu"`), `note` (`max(500)` optional).
  - `rejectReportSchema`: `reportId` (`min(1)`), `rejectionReason` (`z.string().trim().min(15, "Alasan penolakan wajib diisi minimal 15 karakter").max(1000)`).
- **Acceptance Criteria:**
  - **Given** a `SUBMITTED` report, **When** `PETUGAS` verifies with `priority: "CRITICAL"` and a valid `targetDate`, **Then** `prisma.$transaction` updates `status: VERIFIED`, `priority`, `targetDate`, `assignedOfficerId`, `verifiedAt`, and writes an `AuditLog`.
  - **When** `PETUGAS` rejects with a valid reason (`>= 15` chars), **Then** `status` becomes terminal `REJECTED` with `rejectedAt` and `AuditLog`.
  - **Negative Case (Short Rejection Reason / Unauthorized Role):** Submitting `< 15` chars fails Zod validation; a `WARGA` invoking `verifyReportAction` or `rejectReportAction` directly is blocked by `requireRole(["PETUGAS", "ADMIN"])`.

#### `FR-PRJ-03`: Field Containment Execution & Proof-of-Resolution Closure
- **User Story:** As a `PETUGAS`, I want to move a `VERIFIED` project to `IN_PROGRESS` and close it as `RESOLVED` by uploading mandatory photographic proof of field containment and an evaluation summary.
- **Zod Validation (`startProgressSchema` & `resolveReportSchema`):**
  - `startProgressSchema`: `reportId` (`min(1)`), `note` (`max(500)` optional).
  - `resolveReportSchema`: `reportId` (`min(1)`), `resolutionNote` (`z.string().trim().min(15, "Catatan penyelesaian wajib diisi minimal 15 karakter").max(1000)`), plus required `resolutionImage` (`<= 2MB`, JPEG/PNG/WEBP + magic bytes).
- **Acceptance Criteria:**
  - **Given** an `IN_PROGRESS` project, **When** `PETUGAS` uploads a valid resolution image (`<= 2MB`) and valid `resolutionNote`, **Then** image saves to `public/uploads/resolutions/<uuid>.<ext>`, `Report` updates to terminal `RESOLVED` (`resolvedAt = now()`) with `AuditLog` inside `prisma.$transaction`, and detail view shows the **Before vs. After Photo Comparator** plus locked terminal card.
  - **Negative Case (Illegal State Jump / Terminal Mutation):** Attempting `SUBMITTED` → `RESOLVED` or attempting to mutate a `RESOLVED`/`REJECTED` ticket returns `INVALID_STATE_TRANSITION` without writing to DB or leaving orphan uploaded files.

---

### Module C: Spatial Surveillance Map & Executive Analytics (`FR-MAP-*`)

#### `FR-MAP-01`: Kabupaten Cirebon Dual-Domain Multi-Status Surveillance Map & Executive KPI Dashboard (`/admin/dashboard`)
- **User Story:** As an `ADMIN`, I want an Executive Surveillance & Operations Dashboard displaying unified work-order and disease-surveillance KPIs (including Infrastructure vs. Health & Sanitation breakdown), SLA compliance rate, official `shadcn/ui` Recharts charts by category and Kabupaten Cirebon sub-district, and an interactive dual-domain multi-status map so I can coordinate municipal mitigation accurately.
- **KPI Formulas:**
  - `Resolution Rate %`: `(RESOLVED / (Total - REJECTED)) * 100` (safe division-by-zero → `0.0%`).
  - `SLA Compliance %`: `(RESOLVED where resolvedAt <= targetDate) / (RESOLVED with non-null targetDate) * 100` (safe division-by-zero → `"-"`).
  - `Average Resolution Time`: Mean hours between `createdAt` and `resolvedAt` across all `RESOLVED` projects.
  - `Critical/High Active Projects`: Count of active (`SUBMITTED`/`VERIFIED`/`IN_PROGRESS`) projects with `priority` in `["CRITICAL", "HIGH"]`.
  - `Domain Breakdown`: Explicit counts for `INFRASTRUCTURE` vs. `HEALTH_SANITATION` reports across total and active pipelines.
- **Acceptance Criteria:**
  - **Given** `ADMIN` opens `/admin/dashboard`, **Then** the dashboard renders 4 KPI cards (with `font-mono tabular-nums` and domain split), SSR-safe Kabupaten Cirebon multi-status Leaflet map (filterable by **Domain** `Semua Domain | Infrastruktur Publik | Penyakit & Sanitasi`, Status, Priority, Category, and Sub-District), Status Distribution Donut Chart + Priority bars, Category Breakdown BarChart, Sub-District Breakdown BarChart, and 6-row Recent Audit preview.
  - **Negative Case (SSR Crash Prevention):** Running `npm run build` produces zero `window is not defined` errors because all Leaflet components load via `next/dynamic(..., { ssr: false })`.

---

### Module D: Official Health Blog & Security Education Portal (`FR-BLOG-*`)

#### `FR-BLOG-01`: Public Health Bulletin Portal (`/blog` & `/blog/[slug]`)
- **User Story:** As a `PUBLIC` visitor or `WARGA`, I want to browse, search, filter by disease category, and read official published health advisories and project updates safely.
- **Zod Validation (Search Params):** `q` (`max(100)` optional), `categoryId` (optional), `page` (positive integer default `1`).
- **Acceptance Criteria:**
  - **Given** a visitor visits `/blog`, **Then** ONLY articles with `status === "PUBLISHED"` are returned, ordered by `publishedAt DESC`, with search and disease category filter controls.
  - **When** a visitor opens `/blog/[slug]` for a `PUBLISHED` post, **Then** the Markdown body is rendered cleanly via an XSS-safe Markdown renderer (zero `dangerouslySetInnerHTML`, all raw `<script>`, `<iframe>`, `onerror=`, `javascript:` vectors stripped/escaped).
  - **Negative Case (Draft Leakage / XSS Injection):** Accessing `/blog/[slug]` of a `DRAFT` or `ARCHIVED` article returns HTTP `404 Not Found`. Any `<script>alert(1)</script>` or `<img src=x onerror=alert(1)>` text inside Markdown content MUST render harmlessly as escaped text or be completely stripped, never executed in the DOM.

#### `FR-BLOG-02`: Admin Blog CMS CRUD & Publishing Workflow (`/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]/edit`)
- **User Story:** As an `ADMIN`, I want to draft, edit, upload cover images, publish, and archive Official Health & Security Bulletins with full audit trail visibility.
- **Zod Validation (`blogPostSchema`):**
  - `title`: `z.string().trim().min(10, "Judul artikel minimal 10 karakter").max(160, "Judul maksimal 160 karakter")`
  - `slug`: `z.string().trim().toLowerCase().min(3, "Slug minimal 3 karakter").max(160).regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)")`
  - `excerpt`: `z.string().trim().min(20, "Ringkasan artikel minimal 20 karakter").max(320, "Ringkasan maksimal 320 karakter")`
  - `content`: `z.string().trim().min(50, "Isi artikel minimal 50 karakter").max(20000, "Isi artikel maksimal 20.000 karakter")`
  - `categoryId`: `z.string().trim().optional().or(z.literal(""))`
  - `status`: `z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"])`
  - `coverImage`: Optional on edit (if keeping existing), validated via `saveUploadedFile(file, "blog")` (`<= 2MB`, JPEG/PNG/WEBP + magic bytes).
- **Acceptance Criteria:**
  - **Given** `ADMIN` creates or edits a bulletin and transitions its status (`DRAFT` → `PUBLISHED` or `PUBLISHED` → `ARCHIVED`), **Then** `prisma.$transaction` persists the `BlogPost` (setting `publishedAt = now()` on first publish) AND appends an immutable `AuditLog` (`entityType: BLOG_POST`, `blogPostId`, `previousState`, `newState`, `actorId`).
  - **Negative Case 1 (Duplicate Slug):** Submitting an existing `slug` returns a clean Indonesian error `"Slug artikel sudah digunakan. Gunakan slug lain."`.
  - **Negative Case 2 (Unauthorized Mutation):** A `WARGA` or `PETUGAS` attempting to call any Blog CMS Server Action is blocked by `requireRole(["ADMIN"])`.

---

### Module E: Master Data Administration & Immutable Security Audit Log (`FR-SEC-*`)

#### `FR-SEC-01`: Disease Categories & Kabupaten Cirebon Sub-Districts CRUD (`/admin/master/categories`, `/admin/master/districts`)
- **User Story:** As an `ADMIN`, I want to manage Disease Categories and Sub-Districts safely using active/inactive toggles so historical surveillance projects maintain referential integrity.
- **Zod Validation:**
  - `categorySchema`: `name` (`3..80`), `slug` (`^[a-z0-9-]+$`), `description` (`max(300)`), `icon` (curated Lucide enum), `isActive` (`boolean`).
  - `districtSchema`: `name` (`3..80`), `code` (`^[A-Z0-9-]+$`, `3..20`), `centerLat` (`-90..90`), `centerLng` (`-180..180`), `isActive` (`boolean`).
- **Acceptance Criteria:**
  - **Given** `ADMIN` creates, updates, or toggles `isActive` on a Category or District, **Then** the change executes inside `prisma.$transaction` with an `AuditLog` (`entityType: MASTER_DATA`) and immediately updates dropdown options on `/warga/lapor` and `/admin/blog`.
  - **Negative Case:** Hard deletion of referenced Master Data is disallowed; duplicate `slug`, `name`, or `code` returns a structured Indonesian validation error.

#### `FR-SEC-02`: Global Read-Only Security & Activity Audit Log Ledger (`/admin/audit-logs`)
- **User Story:** As an `ADMIN` security auditor, I want to search and filter a tamper-evident, read-only ledger of every project transition, blog publication, and master data change across CivicCare.
- **Acceptance Criteria:**
  - **Given** `ADMIN` opens `/admin/audit-logs`, **Then** the table displays the `"IMMUTABLE LEDGER • READ-ONLY"` badge, URL-synced filters (`entityType`: `REPORT | BLOG_POST | MASTER_DATA`, `actorRole`: `WARGA | PETUGAS | ADMIN`, `status`/state filter, and search by ticket number, article slug, or note keyword), and server-side pagination (`15` rows/page).
  - **Security Invariant:** Zero update or delete Server Actions exist for `AuditLog`.

---

## 5. Updated Data Model & Prisma Schema Blueprint

### 5.1 Entity-Relationship Overview

```mermaid
erDiagram
    User ||--o{ Report : "submits (ReporterReports)"
    User ||--o{ Report : "manages as PIC (OfficerReports)"
    User ||--o{ BlogPost : "authors (AuthoredPosts)"
    User ||--o{ AuditLog : "executes (ActorAuditLogs)"
    Category ||--o{ Report : "classifies disease"
    Category ||--o{ BlogPost : "tags health bulletin"
    District ||--o{ Report : "locates in sub-district"
    Report ||--o{ AuditLog : "records project trail"
    BlogPost ||--o{ AuditLog : "records editorial trail"
```

### 5.2 Deterministic Prisma Schema Blueprint (`prisma/schema.prisma`)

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

enum PriorityLevel {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum BlogStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum CategoryDomain {
  INFRASTRUCTURE
  HEALTH_SANITATION
}

enum AuditEntityType {
  REPORT
  BLOG_POST
  MASTER_DATA
}

model User {
  id             String     @id @default(cuid())
  name           String
  email          String     @unique
  passwordHash   String
  role           Role       @default(WARGA)
  phone          String?
  createdAt      DateTime   @default(now())
  updatedAt      DateTime   @updatedAt

  reportsCreated Report[]   @relation("ReporterReports")
  reportsHandled Report[]   @relation("OfficerReports")
  blogPosts      BlogPost[] @relation("AuthoredPosts")
  auditLogs      AuditLog[]

  @@index([role])
}

model Category {
  id          String         @id @default(cuid())
  name        String         @unique
  slug        String         @unique
  domain      CategoryDomain @default(INFRASTRUCTURE)
  description String?
  icon        String
  isActive    Boolean        @default(true)
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt

  reports     Report[]
  blogPosts   BlogPost[]

  @@index([domain])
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
  id                 String        @id @default(cuid())
  ticketNumber       String        @unique
  title              String
  description        String        @db.Text
  status             ReportStatus  @default(SUBMITTED)
  priority           PriorityLevel @default(MEDIUM)
  targetDate         DateTime?
  latitude           Float
  longitude          Float
  addressDetail      String?
  evidenceImageUrl   String
  resolutionImageUrl String?
  resolutionNote     String?       @db.Text
  rejectionReason    String?       @db.Text

  reporterId         String
  reporter           User          @relation("ReporterReports", fields: [reporterId], references: [id], onDelete: Restrict)

  assignedOfficerId  String?
  assignedOfficer    User?         @relation("OfficerReports", fields: [assignedOfficerId], references: [id], onDelete: SetNull)

  categoryId         String
  category           Category      @relation(fields: [categoryId], references: [id], onDelete: Restrict)

  districtId         String
  district           District      @relation(fields: [districtId], references: [id], onDelete: Restrict)

  verifiedAt         DateTime?
  inProgressAt       DateTime?
  resolvedAt         DateTime?
  rejectedAt         DateTime?
  createdAt          DateTime      @default(now())
  updatedAt          DateTime      @updatedAt

  auditLogs          AuditLog[]

  @@index([status])
  @@index([priority])
  @@index([categoryId])
  @@index([districtId])
  @@index([reporterId])
  @@index([createdAt])
}

model BlogPost {
  id            String     @id @default(cuid())
  title         String
  slug          String     @unique
  excerpt       String     @db.Text
  content       String     @db.Text
  coverImageUrl String?
  status        BlogStatus @default(DRAFT)

  categoryId    String?
  category      Category?  @relation(fields: [categoryId], references: [id], onDelete: SetNull)

  authorId      String
  author        User       @relation("AuthoredPosts", fields: [authorId], references: [id], onDelete: Restrict)

  publishedAt   DateTime?
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt

  auditLogs     AuditLog[]

  @@index([status, publishedAt])
  @@index([categoryId])
  @@index([authorId])
}

model AuditLog {
  id            String          @id @default(cuid())
  entityType    AuditEntityType @default(REPORT)

  reportId      String?
  report        Report?         @relation(fields: [reportId], references: [id], onDelete: Cascade)

  blogPostId    String?
  blogPost      BlogPost?       @relation(fields: [blogPostId], references: [id], onDelete: Cascade)

  actorId       String
  actor         User            @relation(fields: [actorId], references: [id], onDelete: Restrict)

  action        String
  previousState String?
  newState      String
  note          String          @db.Text
  createdAt     DateTime        @default(now())

  @@index([entityType, createdAt])
  @@index([reportId, createdAt])
  @@index([blogPostId, createdAt])
  @@index([actorId])
}
```

### 5.3 Rich Idempotent Seeder Blueprint (`prisma/seed.ts`)
Running `npx prisma db seed` MUST cleanly reset child-to-parent tables and populate a complete **Hybrid Kabupaten Cirebon** dataset with zero broken image links:
1. **4 Seeded Accounts (Password `Password123!`, hashed with `bcryptjs` cost `10`):**
   - `warga@civiccare.id`: `Budi Santoso (Warga Kab. Cirebon)` (`WARGA`)
   - `siti.warga@civiccare.id`: `Siti Aminah (Warga Kab. Cirebon)` (`WARGA`)
   - `petugas@civiccare.id`: `Andi Pratama (Petugas Lapangan Kab. Cirebon)` (`PETUGAS`)
   - `admin@civiccare.id`: `Rina Wijaya (Admin Command Center Kab. Cirebon)` (`ADMIN`)
2. **6 Hybrid Master Categories (`Category`: 3 `INFRASTRUCTURE` + 3 `HEALTH_SANITATION`):**
   - **Infrastructure Domain (`INFRASTRUCTURE`):**
     1. `Jalan & Jembatan Rusak` (`slug: "jalan-jembatan-rusak"`, `icon: "Construction"`, `domain: INFRASTRUCTURE`)
     2. `Penerangan Jalan Umum (PJU)` (`slug: "penerangan-jalan-umum"`, `icon: "Lightbulb"`, `domain: INFRASTRUCTURE`)
     3. `Drainase & Mitigasi Banjir` (`slug: "drainase-mitigasi-banjir"`, `icon: "CloudRain"`, `domain: INFRASTRUCTURE`)
   - **Disease & Environmental Sanitation Domain (`HEALTH_SANITATION`):**
     4. `Surveilans DBD & Vektor Penyakit` (`slug: "surveilans-dbd-vektor"`, `icon: "Bug"`, `domain: HEALTH_SANITATION`)
     5. `ISPA & Kualitas Udara` (`slug: "ispa-kualitas-udara"`, `icon: "Wind"`, `domain: HEALTH_SANITATION`)
     6. `Sanitasi Air & Limbah Lingkungan` (`slug: "sanitasi-air-limbah"`, `icon: "Droplets"`, `domain: HEALTH_SANITATION`)
3. **40 Official Kabupaten Cirebon Sub-Districts (`District`, `KEC-01` through `KEC-40`), including primary corridors:**
   - `Kecamatan Sumber` (`KEC-01`, `-6.7623, 108.4810`): Regency Capital / Central
   - `Kecamatan Kedawung` (`KEC-02`, `-6.7128, 108.5322`): Central-Urban Corridor
   - `Kecamatan Palimanan` (`KEC-03`, `-6.7082, 108.4267`): Western Region
   - `Kecamatan Arjawinangun` (`KEC-04`, `-6.6458, 108.4092`): Northwestern Region
   - `Kecamatan Lemahabang` (`KEC-05`, `-6.8275, 108.6275`): Eastern Region
4. **18 Realistic Kabupaten Cirebon Hybrid Geospatial Work Orders & Surveillance Projects (`Report`):**
   - **9 `INFRASTRUCTURE` work orders** (e.g., jalan berlubang di jalur Sumber–Kedawung, lampu PJU mati di Palimanan, saluran drainase tersumbat rawan banjir di Arjawinangun, jembatan penghubung retak di Lemahabang).
   - **9 `HEALTH_SANITATION` surveillance projects** (e.g., klaster indikasi DBD di Kecamatan Sumber, keluhan ISPA & debu industri di koridor Palimanan, pencemaran saluran air & limbah lingkungan di Lemahabang, genangan sarang nyamuk di Kedawung & Arjawinangun).
   - Distributed across all 5 statuses (`4 SUBMITTED`, `3 VERIFIED`, `4 IN_PROGRESS`, `5 RESOLVED`, `2 REJECTED`) and all 4 priority levels (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).
   - `VERIFIED`, `IN_PROGRESS`, and `RESOLVED` projects include realistic `targetDate` SLA deadlines (some resolved ahead of SLA, some slightly overdue so SLA Compliance KPI is realistic) and local SVG proof images under `public/uploads/reports/` and `public/uploads/resolutions/`.
5. **5 Official Public Information & Health Bulletin Posts (`BlogPost`):**
   - **4 `PUBLISHED` articles** (mix of disease/sanitation early warnings AND infrastructure mitigation/civic security updates):
     1. *Peringatan Dini DBD & Jadwal Fogging Kecamatan Sumber* (`surveilans-dbd-vektor`, `PUBLISHED`)
     2. *Edukasi Sanitasi Air Bersih Pasca Hujan di Lemahabang* (`sanitasi-air-limbah`, `PUBLISHED`)
     3. *Progres Mitigasi Drainase & Perbaikan Jalan Koridor Kedawung* (`drainase-mitigasi-banjir`, `PUBLISHED`)
     4. *Panduan Keamanan Pelaporan Publik di Portal CivicCare* (Civic Security & Privacy bulletin, `PUBLISHED`)
   - **1 `DRAFT` article** (visible only in `/admin/blog`, returns `404` on `/blog/[slug]`):
     5. *Draf Evaluasi Infrastruktur PJU & Surveilans Lingkungan Kecamatan Arjawinangun* (`penerangan-jalan-umum`, `DRAFT`)
   - Generate corresponding local placeholder cover SVGs in `public/uploads/blog/cover-*.svg`.
6. **Fully Synchronized Historical `AuditLog` Records:**
   - Chronological `REPORT` audit entries matching every seeded project's FSM history (1–4 entries per report).
   - `BLOG_POST` audit entries recording creation and publication for each seeded blog article.

---

## 6. Non-Functional Requirements (Web Security Focus)

CivicCare is designed to withstand standard OWASP Top 10 evaluation criteria for web security courses and production security reviews:

1. **Authentication & Session Hardening (OWASP A07):**
   - Passwords hashed exclusively with `bcryptjs` (`saltRounds >= 10`); `passwordHash` is never returned in any query projection sent to client components.
   - Auth.js v5 JWT cookies enforce `HttpOnly`, `SameSite=Lax`, signed via `AUTH_SECRET`, and bounded session lifetime (`maxAge: 24 hours`).
2. **Defense-in-Depth Access Control: Anti-Broken Access Control & Anti-IDOR (OWASP A01):**
   - **Layer 1:** Edge-compatible `src/middleware.ts` enforces role-based route isolation on `/warga/*`, `/petugas/*`, `/admin/*`, and `/settings/*`.
   - **Layer 2:** Every Server Component and Server Action calls `requireRole([...])` before touching the database.
   - **IDOR Prevention:** On `/warga/laporan/[id]`, when `user.role === "WARGA"`, the server explicitly verifies `report.reporterId === user.id` (redirecting to `/unauthorized` otherwise). All mutation `actorId` and `reporterId` values are derived exclusively from the server session, never from form payloads.
3. **Input Validation & SQL Injection Prevention (OWASP A03):**
   - Identical shared Zod schemas validate data on both client forms and server boundaries (`schema.safeParse`).
   - All database reads/writes execute strictly through Prisma ORM parameterized queries; zero string-interpolated `$queryRawUnsafe` calls are permitted.
4. **Cross-Site Scripting (XSS) Prevention in Blog & Reports (OWASP A03):**
   - `dangerouslySetInnerHTML` is **strictly prohibited** across the entire codebase.
   - Blog Markdown (`BlogPost.content`) is rendered exclusively through a safe AST-based Markdown renderer (`react-markdown` without `rehype-raw`) that discards/escapes raw HTML tags (`<script>`, `<iframe>`, `<svg onload=...>`) and sanitizes link protocols (blocking `javascript:` and `data:` URLs).
5. **Local File Upload Security (OWASP A04 / A08):**
   - All uploads (`public/uploads/reports/`, `public/uploads/resolutions/`, `public/uploads/blog/`) flow through a single hardened `saveUploadedFile()` service enforcing:
     1. Whitelisted MIME types (`image/jpeg`, `image/png`, `image/webp`), rejecting `.svg`, `.html`, `.php`, `.exe`, etc.
     2. Binary magic-bytes header inspection (`FF D8 FF`, `89 50 4E 47`, `RIFF....WEBP`) to prevent spoofed file extensions.
     3. Hard `2MB` (`2,097,152` bytes) limit verified on the actual server `Buffer.length`.
     4. UUID filename generation (`crypto.randomUUID() + ext`) and resolved directory prefix verification preventing path traversal (`../`).
6. **Data Integrity & Non-Repudiation (OWASP A09):**
   - Every `Report` state transition, `BlogPost` creation/publish/archive action, and `MasterData` mutation runs inside `prisma.$transaction` alongside an immutable `AuditLog` append.
   - `AuditLog` is strictly append-only with zero update/delete endpoints.
7. **Performance, SSR Safety & UX Resilience:**
   - All Leaflet maps load via `next/dynamic(..., { ssr: false })` with fixed-height skeletons to guarantee zero SSR hydration crashes and zero layout shift.
   - Dimension-matched `loading.tsx` skeletons and global `error.tsx` recovery boundaries protect every primary route; layouts remain responsive from `375px` mobile field viewports to `1440px+` Command Center monitors.

---

## 7. Out-of-Scope (MVP Guardrails) & Future Enhancements

> [!IMPORTANT]
> **STRICT MVP GUARDRAILS FOR AI CODING AGENTS:**
> The following capabilities are explicitly **OUT OF SCOPE** and **MUST NOT** be installed or implemented during the MVP build:

1. **No Public Blog Comments or User Forums:** Eliminates spam moderation overhead and user-generated XSS attack surface in the MVP.
2. **No Real-Time Chat / WebSockets:** No `socket.io`, `ws`, `pusher`, or two-way chat threads. Structured communication occurs solely via official Audit Trail notes, `resolutionNote`, and `rejectionReason`.
3. **No Payment Gateways, Donations, or Billing:** No Stripe, Midtrans, Xendit, or administrative fine checkout flows.
4. **No Third-Party SMS, WhatsApp, or Email Gateways:** No Twilio, Fonnte, Meta WhatsApp API, FCM push notifications, or external SMTP dispatchers.
5. **No Native Mobile Apps or External Cloud Storage SDKs:** No React Native, Flutter, AWS S3, Cloudinary, or UploadThing. Mobile field usage is served via responsive web design, and media is stored locally under `public/uploads/`.
6. **No Electronic Medical Records (EMR) or Sensitive Patient PII:** Reports MUST NOT collect national identity numbers (`NIK`), patient medical charts, or personally identifiable clinical diagnoses. All entries represent **area-level public health surveillance and environmental containment projects** to uphold citizen privacy.

### Post-MVP / Future Roadmap
- **Phase 6 (Post-MVP):** PostGIS radius-based outbreak cluster detection (automatic `CRITICAL` escalation when >= 3 verified DBD reports occur within 250m in 7 days).
- **Phase 7 (Post-MVP):** Official municipal PDF/CSV epidemiological summary export and scheduled WhatsApp early-warning broadcasts to *Ketua RT/RW* across Kabupaten Cirebon.

---

## 8. Phased Development Milestones (Phase 1 to Phase 5)

### Phase 1: Docker PostgreSQL, Unified Prisma Schema & Kabupaten Cirebon Rich Seeder
- **Deliverables:**
  1. `docker-compose.yml` (PostgreSQL 16 Alpine, healthcheck, named volume), `.env.example`, `.gitignore` (protecting `.env` and runtime uploads), and upload directories (`public/uploads/reports/`, `public/uploads/resolutions/`, `public/uploads/blog/`).
  2. Unified `prisma/schema.prisma` including `PriorityLevel`, `BlogStatus`, `AuditEntityType`, `Report.priority`, `Report.targetDate`, `BlogPost`, and polymorphic `AuditLog`.
  3. Singleton Prisma Client (`src/lib/prisma.ts`).
  4. Rich idempotent `prisma/seed.ts` populating 4 users, 5 disease categories, 5 representative priority Kabupaten Cirebon sub-districts (`Sumber`, `Kedawung`, `Palimanan`, `Arjawinangun`, `Lemahabang` out of 40 total), 18 geospatial disease projects across all 5 statuses and 4 priority levels, 5 official health/security blog posts (`4 PUBLISHED`, `1 DRAFT`), synchronized `AuditLog` entries, and local SVG placeholder assets.
- **Definition of Done (DoD):**
  - [ ] `npx prisma validate` and `npx prisma generate` pass with zero errors.
  - [ ] `docker compose up -d && npx prisma db push && npx prisma db seed` executes cleanly and populates all 18 Cirebon projects, 5 blog posts, and chronological audit records.

### Phase 2: Auth.js v5, Defense-in-Depth RBAC Middleware & 1-Click Demo Login
- **Deliverables:**
  1. Edge-safe `src/auth.config.ts`, Node.js `src/auth.ts` (`bcryptjs` + Zod `loginSchema`), module augmentation `src/types/next-auth.d.ts`, and `/api/auth/[...nextauth]/route.ts`.
  2. `src/middleware.ts` enforcing the Chapter 2.2 RBAC matrix across `/warga/*`, `/petugas/*`, and `/admin/*`.
  3. Server authorization guards (`src/lib/auth-guard.ts`: `requireAuth()`, `requireRole()`) and `src/actions/auth-actions.ts` (`loginWithCredentials`, `loginWithDemoRole`, `logoutAction`).
  4. Swiss Civic Tech `/login` split-screen UI with 3 prominent **1-Click Demo Login** cards (`Demo Warga`, `Demo Petugas`, `Demo Admin`) and `/unauthorized` HTTP 403 recovery page.
- **Definition of Done (DoD):**
  - [ ] Clicking each 1-Click Demo button authenticates and lands on `/warga/dashboard`, `/petugas/queue`, or `/admin/dashboard`.
  - [ ] Cross-role navigation attempts (e.g., `WARGA` → `/admin/dashboard` or `/admin/blog`) redirect deterministically to `/unauthorized`.

### Phase 3: Landing Page (`/`), Kabupaten Cirebon Leaflet Maps, 2MB Upload Guard, Citizen Portal & Public Blog
- **Deliverables:**
  1. Hardened local upload service (`src/lib/upload.ts`) supporting `"reports" | "resolutions" | "blog"` with MIME whitelist, magic-bytes inspection, `2MB` limit, and UUID filenames.
  2. SSR-safe Leaflet maps centered on **Kabupaten Cirebon** (`-6.7400, 108.5100`, zoom `11`, district fly-to zoom `14`) with custom SVG `L.divIcon` status pins (`LocationPickerMap`, `SpatialMapWrapper`, `ReportDetailMap`).
  3. Dedicated Swiss Civic Tech Landing Page (`/`) featuring Navbar, Compact Executive Hero with live telemetry, Public Surveillance Map (PII-redacted, verified/active/resolved cases only), 3 latest `PUBLISHED` Health Bulletins, and Security Trust Strip.
  4. Citizen Portal (`/warga/dashboard`, `/warga/lapor`, `/warga/laporan/[id]` with strict IDOR ownership check).
  5. Public Blog Portal (`/blog` with search & disease category filter, `/blog/[slug]` with XSS-safe Markdown renderer blocking raw HTML and hiding `DRAFT`/`ARCHIVED` posts with 404).
- **Definition of Done (DoD):**
  - [ ] Landing page `/` renders live Cirebon map and 3 published bulletins with zero reporter PII exposed and zero SSR `window is not defined` crashes.
  - [ ] Citizens can submit a new Cirebon disease report with map pin and `<= 2MB` photo; oversized or spoofed files are blocked on client and server.
  - [ ] XSS payloads injected in Markdown test strings never execute in `/blog/[slug]`; `DRAFT` slugs return `404`.

### Phase 4: Field Officer Workspace, Disease Project Triage (Priority/SLA), Strict FSM & AuditLog
- **Deliverables:**
  1. Deterministic FSM engine (`src/lib/ticket-fsm.ts`) + Officer Zod schemas (`src/lib/validations/officer.ts`) including `priority` (`LOW`–`CRITICAL`) and SLA `targetDate` validation.
  2. Atomic transactional Server Actions (`src/actions/officer-actions.ts`): `verifyReportAction` (with Priority, PIC, and SLA `targetDate`), `rejectReportAction` (mandatory `rejectionReason >= 15` chars), `startProgressReportAction`, and `resolveReportAction` (mandatory proof photo `<= 2MB` + `resolutionNote >= 15` chars).
  3. Officer Triage Queue (`/petugas/queue`) inside unified `shadcn/ui` Sidebar Shell with KPI cards, priority badges, SLA countdown/overdue indicators, URL-synced filters, and mobile action cards.
  4. Officer Project Inspection Page (`/petugas/laporan/[id]`) with `StateMachineStepper`, `BeforeAfterPhotoComparator`, Kabupaten Cirebon mini-map, `AuditTrailTimeline`, and sticky FSM action panel + focused Reject/Verify/Resolve dialogs.
- **Definition of Done (DoD):**
  - [ ] Officer completes full lifecycle `SUBMITTED` → `VERIFIED` (assigning `CRITICAL` priority & SLA deadline) → `IN_PROGRESS` → `RESOLVED` with photo proof, and tests `SUBMITTED` → `REJECTED`.
  - [ ] Every transition atomically writes an `AuditLog` row and updates milestone timestamps; terminal tickets lock permanently with zero mutation controls.

### Phase 5: Admin Surveillance Command Center, Secure Blog CMS, Master Data CRUD & Final Hardening
- **Deliverables:**
  1. Server-side Analytics Service (`src/lib/analytics.ts`) computing Total Projects, Resolution Rate %, SLA Compliance %, Average Resolution Hours, Critical Active count, and Recharts datasets by Disease Category, Kabupaten Cirebon Sub-District, and Status.
  2. Admin Surveillance Command Center (`/admin/dashboard`) with 4 KPI cards, multi-status Kabupaten Cirebon Surveillance Map, Recharts visualizations (`StatusDistributionChart`, `CategoryBreakdownChart`, `DistrictBreakdownChart`), and 6-row Recent Audit preview.
  3. Secure Official Blog CMS (`/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]/edit`, `src/actions/blog-actions.ts`) with `DRAFT`/`PUBLISHED`/`ARCHIVED` workflow, `<= 2MB` cover image upload, live XSS-safe Markdown preview, and atomic `BLOG_POST` `AuditLog` persistence.
  4. Master Data CRUD (`/admin/master/categories`, `/admin/master/districts`, `src/actions/master-data-actions.ts`) with safe `isActive` toggles and `MASTER_DATA` `AuditLog` tracking.
  5. Global Immutable Security Audit Log Ledger (`/admin/audit-logs`) with `entityType`, `actorRole`, state, and search filters + 15-row server pagination.
  6. Final hardening: route-level `loading.tsx` skeletons, `error.tsx` boundary, zero-404 navigation audit across all 3 Sidebar roles, updated `README.md`, and clean `npx tsc --noEmit` + `npm run build`.
- **Definition of Done (DoD):**
  - [ ] `npx tsc --noEmit` and `npm run build` succeed with 0 errors and 0 SSR/ESLint failures.
  - [ ] Admin can publish a new health bulletin in `/admin/blog` and immediately see it on `/` and `/blog`, with its publication logged in `/admin/audit-logs`.
  - [ ] Admin can create/edit/toggle Disease Categories and Kabupaten Cirebon Sub-Districts and verify immediate reflection in `/warga/lapor` and `/admin/blog`.
