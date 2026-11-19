# CivicCare — Spatial Public Service Complaint & Surveillance Platform

**CivicCare** is an integrated civic-tech full-stack web platform engineered for geospatial public infrastructure reporting, transparent citizen ticket tracking, field officer dispatch queues, and real-time executive analytical surveillance.

Built as a flagship Full-Stack Software Engineering portfolio piece using **Next.js App Router**, **TypeScript (`strict: true`)**, **PostgreSQL + Prisma ORM**, **Auth.js (NextAuth v5)**, **React-Leaflet**, and **Recharts**, following an elevated Swiss-Tech `shadcn/ui` Sidebar Dashboard design system.

---

## Architectural Highlights

- **Multi-Layer Strict RBAC (Defense-in-Depth):**
  - Edge-compatible Next.js Middleware (`src/middleware.ts`) enforcing strict route isolation for `WARGA`, `PETUGAS`, and `ADMIN` backed by split Auth.js v5 configuration (`src/auth.config.ts` & `src/auth.ts`).
  - Every Server Component and Server Action re-verifies identity and role via `requireRole([...])` (`src/lib/auth-guard.ts`).
- **Deterministic Finite-State Machine (FSM) Ticket Workflow (`src/lib/ticket-fsm.ts`):**
  - Strictly enforces valid lifecycle transitions:
    - `SUBMITTED` → `VERIFIED` or `REJECTED` *(mandatory rejection reason ≥ 15 chars)*
    - `VERIFIED` → `IN_PROGRESS`
    - `IN_PROGRESS` → `RESOLVED` *(mandatory resolution photo proof ≤ 2MB + action note ≥ 15 chars)*
  - `RESOLVED` and `REJECTED` are strictly terminal and immutable; illegal state jumps are blocked deterministically at the server boundary.
- **Atomic Transactional Immutable Audit Trail:**
  - Every ticket creation and status mutation runs inside `prisma.$transaction`, atomically updating the `Report` record (and milestone timestamps `verifiedAt`, `inProgressAt`, `resolvedAt`, `rejectedAt`) alongside appending a permanent `AuditLog` ledger entry.
- **SSR-Safe Geospatial Engine (`React-Leaflet` + OpenStreetMap):**
  - Isolated via `next/dynamic(..., { ssr: false })` with dimension-matched skeletons and custom SVG `L.divIcon` status pins colored with exact semantic hex tokens.
- **Secure Local File Upload Service (`src/lib/upload.ts`):**
  - Enforces server-side MIME whitelist (`image/jpeg`, `image/png`, `image/webp`), binary magic-bytes inspection, strict `2MB` (`2,097,152` byte) size limit, UUID filename sanitization, and path traversal checks.
- **Zero-Friction 1-Click Recruiter Demo Login (`/login`):**
  - Evaluators can switch between `WARGA`, `PETUGAS`, and `ADMIN` workspaces in a single click without typing credentials manually.

---

## Tech Stack Summary

| Layer | Technology |
| :--- | :--- |
| **Framework & Language** | Next.js 15 (App Router), React 19, TypeScript (`strict: true`) |
| **UI & Design System** | Tailwind CSS, `shadcn/ui` Sidebar Ergonomics, Lucide Icons (`DESIGN_SYSTEM.md`) |
| **Database & ORM** | PostgreSQL 16 (Docker Compose) + Prisma ORM v6 |
| **Auth & Security** | Auth.js (NextAuth v5 Beta), JWT Session Strategy, `bcryptjs`, Zod Dual Validation |
| **Geospatial Mapping** | Leaflet, React-Leaflet, OpenStreetMap Tile Layer |
| **Executive Analytics** | Recharts (`ResponsiveContainer`, BarChart, Donut PieChart) |
| **File Storage** | Local Filesystem (`public/uploads/reports/` & `public/uploads/resolutions/`) |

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
   *(Verify container health with `docker ps` — container name `civiccare-db` on port `5432`.)*

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to `.env` (already pre-configured for local Docker PostgreSQL):
   ```bash
   cp .env.example .env
   ```

4. **Push Prisma Schema & Seed Rich Geospatial Dataset:**
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
   *The idempotent seeder generates 4 users, 5 infrastructure categories, 5 urban districts, 18 geospatial reports distributed across all 5 FSM statuses, 46 chronological `AuditLog` entries, and local SVG proof images.*

5. **Run the Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) or go directly to [http://localhost:3000/login](http://localhost:3000/login) to use **1-Click Demo Login**.

---

## Pre-Seeded Demo Accounts

All demo accounts share the password `Password123!` and are also wired directly into the **1-Click Demo Login** cards on `/login`:

| Role | Name | Email | Default Redirect | Core Capabilities to Test |
| :--- | :--- | :--- | :--- | :--- |
| **`WARGA`** | Budi Santoso (Warga) | `warga@civiccare.id` | `/warga/dashboard` | Submit geospatial report (`/warga/lapor`), drop map pin, upload photo, track audit timeline (`/warga/laporan/[id]`). |
| **`PETUGAS`** | Andi Pratama (Petugas Lapangan) | `petugas@civiccare.id` | `/petugas/queue` | Triage queue, verify/reject reports (mandatory reason), transition to `IN_PROGRESS`, resolve with mandatory photo proof (`/petugas/laporan/[id]`). |
| **`ADMIN`** | Dr. Rina Wijaya (Admin Command Center) | `admin@civiccare.id` | `/admin/dashboard` | Inspect live KPI telemetry, multi-status spatial map, Recharts analytics, manage Master Categories (`/admin/master/categories`) & Districts (`/admin/master/districts`), and audit global immutable ledger (`/admin/audit-logs`). |

---

## Useful npm Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle & verify SSR/linting/types |
| `npm run typecheck` | Run `tsc --noEmit` in strict mode |
| `npm run db:up` / `db:down` | Start / stop Docker PostgreSQL container |
| `npm run db:push` | Sync `prisma/schema.prisma` to PostgreSQL |
| `npm run db:seed` | Run idempotent database seeder (`prisma/seed.ts`) |
| `npm run db:studio` | Launch Prisma Studio database inspector |

---

## Project Blueprints
- [PRD.md](./PRD.md) — Product Requirements, RBAC Matrix, and Acceptance Criteria
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — Swiss-Tech `shadcn/ui` Design System & Component Specs
- [AGENT_RULES.md](./AGENT_RULES.md) — Engineering Constitution & Architecture Invariants
