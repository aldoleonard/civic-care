# AGENT_RULES.md — CivicCare Engineering Constitution (v2.1 Hybrid CivicTech)

> **BINDING GOVERNANCE DIRECTIVE:** This document is the non-negotiable engineering constitution governing every AI Coding Agent working across Phase 1 to Phase 5 of **CivicCare** (Kabupaten Cirebon Hybrid CivicTech Platform: Citizen Public Complaint Portal, Agency Work-Order Project Management, Disease & Environmental Sanitation Spatial Surveillance, and Official Public Information/Health Bulletin Blog). Any violation of these rules is a blocking defect and MUST be corrected before concluding a task or phase.

---

## 1. Source of Truth & Pre-Implementation Checklist

Before creating or modifying any file in any phase, ALWAYS read and cross-reference these four authoritative specifications:
1. **`PRD.md`** — Unified 3-pillar Hybrid CivicTech scope (Web Programming, Work-Order & Disease Surveillance Project Management across `INFRASTRUCTURE` & `HEALTH_SANITATION`, Web Security & Official Blog), Kabupaten Cirebon geographic boundaries, exact routes, RBAC permission matrix, Zod constraints, and acceptance criteria.
2. **`DESIGN_SYSTEM.md`** — Calm light-first CivicTech craft, strict anti-AI visual rules, official CLI `shadcn/ui` primitives, Deep Civic Teal + semantic status/priority/domain/blog tokens, and Mobile/Tablet/Desktop responsive contracts.
3. **`SECURITY.md`** — OWASP Top 10 mitigations, defense-in-depth RBAC guards, anti-IDOR ownership rules, XSS-safe blog rendering, and local upload hardening *(cross-reference with `PRD.md` Chapter 6 whenever authoring security-sensitive code)*.
4. **`prisma/schema.prisma`** — Single source of truth for exact enum identifiers (`Role`, `CategoryDomain`, `ReportStatus`, `PriorityLevel`, `BlogStatus`, `AuditEntityType`), model names (`User`, `Category`, `District`, `Report`, `BlogPost`, `AuditLog`), column names, and relations.

### Schema-First Rule
- **NEVER** invent undocumented database columns, enum states, routes, or extra features outside `PRD.md` and `prisma/schema.prisma`.
- Whenever generating Prisma queries, Zod schemas, or UI props, verify field names directly against `prisma/schema.prisma`.

---

## 2. Official `shadcn/ui` & Anti-Generic UI Enforcement

### 2.1 Mandatory Official `shadcn/ui` Primitives
- **ALWAYS** install and use official `shadcn/ui` components via the CLI (`npx shadcn@latest add <component>`) for:
  `sidebar`, `breadcrumb`, `card`, `table`, `tabs`, `badge`, `button`, `dialog`, `sheet`, `select`, `input`, `textarea`, `label`, `dropdown-menu`, `avatar`, `separator`, `switch`, `skeleton`, `alert`, and `chart` (`ChartContainer`, `ChartTooltip`, `ChartTooltipContent`).
- **DO NOT** reinvent modals, collapsible sidebars, drawers, dropdown menus, or chart tooltips with ad-hoc unstyled `<div>` wrappers.
- **ALWAYS** wrap every authenticated portal (`/warga/*`, `/petugas/*`, `/admin/*`) inside the unified official `shadcn/ui` **`SidebarProvider` + `AppSidebar` (`collapsible="icon"`) + `SidebarInset`** shell, with a `56px` sticky header containing `SidebarTrigger`, vertical `Separator`, dynamic `Breadcrumb`, and a single contextual primary button.

### 2.2 Strict Anti-AI Visual Guardrails
Strictly enforce the aesthetic discipline defined in `DESIGN_SYSTEM.md`:
- **ZERO Heavy Drop Shadows:** Never apply `shadow-md`, `shadow-lg`, `shadow-xl`, or `shadow-2xl` to cards, KPI tiles, tables, or sidebars. Use crisp 1px hairline borders (`border border-zinc-200`) over a calm `bg-zinc-50` canvas with `bg-white` surfaces.
- **ZERO Sci-Fi or AI Clichés:** Never render dark cyberpunk/tactical grid panels (including on `/login`), fake `"SYSTEM ONLINE • SURVEILLANCE ACTIVE"` tickers, glowing neon borders, pulsing dots (`animate-pulse`/`animate-ping`) on badges or map pins, or decorative purple/blue SaaS gradients.
- **Brand & Radius Discipline:** Use Deep Civic Teal (`bg-teal-700 hover:bg-teal-800 text-white`) paired with crisp `zinc-900`; use `rounded-lg` for cards/containers, `rounded-md` for buttons/inputs/nav items, and `rounded-full` strictly for compact badges and avatars.
- **Mandatory Telemetry Font (`font-mono tabular-nums`):** Always apply `font-mono tabular-nums` to Ticket Numbers (`CC-YYYYMMDD-XXXX`), GPS Coordinates (`toFixed(6)`), KPI figures/percentages, SLA deadlines, file sizes, and Audit Log timestamps.
- **Natural Indonesian UI Copy:** All user-facing labels, navigation items, headings, button text, Zod validation errors, toast messages, and empty states MUST be written in clear, natural **Indonesian**.

---

## 3. Mobile-First Responsive & Accessible UX Rules

Every page and component MUST be authored mobile-first and verified across three viewport tiers: **Mobile (`375px`)**, **Tablet (`768px`)**, and **Desktop (`1280px+`)**.

1. **Zero Page-Level Horizontal Overflow:** Never allow unintended horizontal page scrolling (`overflow-x`) on `375px` viewports. Either transform wide operational tables into scannable stacked Mobile Cards (`md:hidden`) alongside desktop tables (`hidden md:block`), or isolate tables inside explicit `overflow-x-auto` containers.
2. **Field-Ready Tap Targets (`>= 44px`):** Interactive controls on mobile—buttons, tab triggers, select dropdowns, form inputs, and modal triggers—MUST maintain comfortable touch height (`min-h-10` to `min-h-11`), critical for Field Officers operating outdoors on phones.
3. **Accessible Drawer Navigation & Focus States:** Public navbars (`/`, `/blog`) and authenticated sidebars MUST collapse into accessible `shadcn/ui Sheet` drawers below `md`. Every focusable control MUST expose visible keyboard focus rings (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2`).
4. **Resilient Loading & Empty States:** Match every `loading.tsx` skeleton to its exact page grid dimensions (`shadcn/ui Skeleton`) and pair every empty list/filter result with an empathetic Indonesian Empty State and a clear recovery CTA.

---

## 4. Strict TypeScript & Next.js App Router Discipline

### 4.1 Strict TypeScript (`strict: true`)
- `"strict": true` in `tsconfig.json` is non-negotiable.
- **NEVER** use `any`, `@ts-ignore`, `@ts-expect-error`, or unsafe type assertions (`as unknown as ...`) to silence compiler errors.
- Derive all domain types from `@prisma/client`, Zod inference (`z.infer<typeof schema>`), and module-augmented Auth.js declarations (`src/types/next-auth.d.ts`).

### 4.2 React Server Components (RSC) & Async Route Params
- Default all `page.tsx` and `layout.tsx` files to **React Server Components (RSC)** for direct Prisma data queries and server-side RBAC checks.
- Isolate `"use client"` strictly to leaf interactive components: forms (`react-hook-form`), dialogs/modals, Leaflet map clients, Recharts `ChartContainer` components, filter bars, and sidebar toggle controls.
- Always handle Next.js 15 App Router dynamic `params` and `searchParams` asynchronously (`const { id } = await params;`, `const query = await searchParams;`).
- Never pass unserialized `Date` instances unnecessarily or sensitive fields (`passwordHash`, private reporter PII) across the RSC-to-Client boundary.

### 4.3 Clean Folder Boundaries
| Directory | Strict Responsibility | Prohibited Content |
| :--- | :--- | :--- |
| `src/app/*` | Route pages, `layout.tsx`, `loading.tsx`, `error.tsx`, minimal Route Handlers (`/api/auth/*`). | Complex FSM rules, file-system upload logic, or direct `leaflet` imports. |
| `src/actions/*` | `"use server"` mutation handlers (`auth-actions.ts`, `citizen-actions.ts`, `officer-actions.ts`, `blog-actions.ts`, `master-data-actions.ts`). | Unauthenticated mutations or skipped Zod validation. |
| `src/components/ui/*` | Official CLI-installed `shadcn/ui` primitives. | Prisma queries, Auth calls, or CivicCare business logic. |
| `src/components/layout/*` | Unified `AppSidebar`, `DashboardHeader`, `PublicNavbar`, dynamic `Breadcrumb`. | Duplicate role-divergent sidebar shells. |
| `src/components/maps/*` | Isolated SSR-safe Leaflet components (`*-client.tsx` + `next/dynamic` wrappers). | Any `leaflet` import outside this directory. |
| `src/lib/*` | Prisma singleton (`prisma.ts`), auth guards (`auth-guard.ts`), upload service (`upload.ts`), FSM engine (`ticket-fsm.ts`), analytics (`analytics.ts`), status/priority tokens (`status-config.ts`), shared Zod schemas (`validations/*`). | React JSX UI components. |

---

## 5. Leaflet SSR Safety & Kabupaten Cirebon Default Scoping

Because `leaflet` touches browser globals (`window`, `document`) on module load, violating these rules will break `next build` and SSR:

1. **Zero Synchronous Leaflet Imports:** **NEVER** import `leaflet`, `react-leaflet`, or `leaflet/dist/leaflet.css` inside a Server Component or a synchronously rendered Client Component.
2. **Mandatory `next/dynamic` Isolation:** Every map must consist of an internal `*-client.tsx` (`"use client"`) loaded through a wrapper using:
   ```tsx
   const MapClient = dynamic(() => import("./...-client"), {
     ssr: false,
     loading: () => <Skeleton className="h-[320px] w-full sm:h-[400px] lg:h-[460px]" />,
   });
   ```
   Skeleton heights MUST match the map container's responsive height classes exactly.
3. **Custom `L.divIcon` SVG Pins Only:** **NEVER** rely on default Leaflet PNG marker icons (which 404 under Next.js bundling). ALWAYS construct custom inline SVG `L.divIcon` markers colored with the exact 5 `ReportStatus` hex codes from `DESIGN_SYSTEM.md` (`#71717a`, `#0284c7`, `#d97706`, `#059669`, `#e11d48`)—with clean white borders and zero glowing/pulsing animations.
4. **Kabupaten Cirebon Default Viewport:** Every map component MUST default its initial center and zoom to **Kabupaten Cirebon**:
   - `latitude: -6.7400`
   - `longitude: 108.5100`
   - `zoom: 11` (full regency coverage; fly-to `zoom: 14` when selecting a specific *Kecamatan* in the location picker)

---

## 6. Hybrid Work-Order & Surveillance FSM, Priority/SLA & Atomic AuditLog Invariants

### 6.1 Singleton Prisma Client
- **ALWAYS** import `prisma` via `import { prisma } from "@/lib/prisma"`.
- **NEVER** instantiate `new PrismaClient()` inside Server Actions, Route Handlers, or Server Components (permitted only in the standalone CLI seeder `prisma/seed.ts`).

### 6.2 Centralized Deterministic State Machine (`src/lib/ticket-fsm.ts`)
All public infrastructure work orders and disease/sanitation surveillance reports share ONE unified FSM validated through `src/lib/ticket-fsm.ts`:
- `SUBMITTED` → `VERIFIED` | `REJECTED`
- `VERIFIED` → `IN_PROGRESS`
- `IN_PROGRESS` → `RESOLVED`
- `RESOLVED` and `REJECTED` → `[]` *(Strictly terminal & immutable)*

Required domain payload invariants enforced before DB mutation:
- **`SUBMITTED` → `VERIFIED`:** Requires valid `PriorityLevel` (`LOW | MEDIUM | HIGH | CRITICAL`), PIC assignment (`assignedOfficerId`), and SLA deadline (`targetDate`) validation + sets `verifiedAt: new Date()`.
- **`SUBMITTED` → `REJECTED`:** Requires non-empty `rejectionReason` (`>= 15` characters) + sets `rejectedAt: new Date()`.
- **`VERIFIED` → `IN_PROGRESS`:** Sets `inProgressAt: new Date()` + optional field mobilization note.
- **`IN_PROGRESS` → `RESOLVED`:** Requires validated `resolutionImageUrl` (`<= 2MB` proof photo uploaded to `public/uploads/resolutions/`) and `resolutionNote` (`>= 15` characters) + sets `resolvedAt: new Date()`.

### 6.3 Atomic Prisma Transactions & Immutable AuditLog
- **EVERY** ticket creation, ticket status transition, master data create/update/toggle, and blog post create/update/publish/archive mutation **MUST** execute inside `await prisma.$transaction(async (tx) => { ... })`.
- Inside the transaction, re-read the current entity state (`tx.report.findUnique` / `tx.blogPost.findUnique`), validate transition guards, persist the entity update, and append an immutable `tx.auditLog.create(...)` entry with the appropriate `entityType` (`REPORT | BLOG_POST | MASTER_DATA`), `actorId` (from server session), `action`, `previousState`, `newState`, and `note`.
- **NEVER** expose update or delete operations on `AuditLog`.

---

## 7. Web Security & XSS-Safe Blog Rendering Guardrails

1. **Defense-in-Depth RBAC & Anti-IDOR:**
   - Enforce route access in Edge-safe `src/middleware.ts` (`authConfig` without Prisma/`bcryptjs`).
   - Re-verify authentication and role inside **every** Server Component and Server Action using `await requireRole([...])` from `src/lib/auth-guard.ts`.
   - Enforce record ownership on citizen routes (`/warga/laporan/[id]`): if `user.role === "WARGA"` and `report.reporterId !== user.id`, deny access via `/unauthorized`. Never accept `actorId` or `reporterId` from client payloads.
2. **Dual Client-Server Zod Validation & SQLi Prevention:**
   - Share exact Zod schemas from `src/lib/validations/*` between React Hook Form (`zodResolver`) and Server Actions (`schema.safeParse`).
   - Use parameterized Prisma ORM methods exclusively; never interpolate user strings into `$queryRawUnsafe` or `$executeRawUnsafe`.
3. **Strict Anti-XSS Rule for Blog & Reports:**
   - **`dangerouslySetInnerHTML` IS STRICTLY BANNED** across the entire codebase.
   - Render `BlogPost.content` Markdown exclusively through a safe AST-based parser (`react-markdown` **without** `rehype-raw`) so all raw `<script>`, `<iframe>`, `<svg>`, and inline event handlers (`onerror=`, `onload=`) are safely discarded or escaped, and disallow `javascript:` / `data:` link protocols.
   - On public blog routes (`/blog`, `/blog/[slug]`), enforce `where: { status: "PUBLISHED" }` so `DRAFT` and `ARCHIVED` posts return HTTP `404 Not Found`.
4. **Hardened Local File Upload Service (`src/lib/upload.ts`):**
   - Store files strictly under `public/uploads/reports/`, `public/uploads/resolutions/`, and `public/uploads/blog/`.
   - Enforce server-side: (a) MIME whitelist (`image/jpeg`, `image/png`, `image/webp` only—never `.svg` or `.html`), (b) binary magic-bytes inspection on `Buffer`, (c) hard maximum size `2MB` (`2,097,152` bytes), and (d) UUID filename generation (`crypto.randomUUID() + ext`) with resolved path prefix check against path traversal.
   - Clean up newly written files (`removeUploadedFileSafe`) if the subsequent `prisma.$transaction` throws.
5. **Public Map Privacy (PII Redaction):**
   - Public `/` surveillance map queries MUST ONLY return `VERIFIED`, `IN_PROGRESS`, and `RESOLVED` reports and MUST NEVER select or expose reporter `email`, `phone`, `name`, or other personal identifiers.

---

## 8. Out-of-Scope MVP Boundaries & Completion Gate

### 8.1 Strictly Forbidden Out-of-Scope Features
AI Coding Agents **MUST NOT** install dependencies or write code for:
- Public open blog comment sections or user forums.
- Real-time chat or messaging (`socket.io`, `ws`, Pusher, or two-way citizen-officer chat).
- Payment gateways, donations, or billing integrations (Midtrans, Stripe, Xendit).
- Third-party SMS, WhatsApp, email, or push notification gateways (Twilio, Fonnte, FCM, SMTP).
- External cloud storage SDKs (AWS S3, Cloudinary, Supabase Storage, UploadThing) or native mobile apps (React Native / Flutter).
- Electronic Medical Records (EMR) or personal patient identifiers (`NIK`, individual clinical diagnoses)—all reports remain area-level public health surveillance projects.

### 8.2 Mandatory Phase & Task Completion Gate
Before declaring any task or phase complete, ALWAYS execute and verify:
1. **Strict Type Check:** Run `npx tsc --noEmit` and resolve **every** TypeScript error until exit code is `0`.
2. **Schema & Build Integrity:** Run `npx prisma validate` (when `prisma/schema.prisma` changes) and `npm run build` at phase completion to prove zero SSR Leaflet errors, zero ESLint errors, and clean Edge Middleware bundling.
3. **Security & Link Self-Audit:** Confirm zero `dangerouslySetInnerHTML`, zero `new PrismaClient()` outside `src/lib/prisma.ts`, zero unguarded Server Actions, zero `.env` tracking, and zero broken navigation links across `PUBLIC`, `WARGA`, `PETUGAS`, and `ADMIN`.
4. **Concise Summary:** Report all created/modified files and exact verification command outputs before closing the turn.
