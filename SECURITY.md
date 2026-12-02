# SECURITY.md: Civic Care Application Security Architecture & Verification Blueprint

| Document Attribute | Specification |
| :--- | :--- |
| Product | Civic Care: Public Complaint Portal, SLA Work Order Management, Spatial Disease Surveillance & Official Bulletin CMS (Kabupaten Cirebon) |
| Document Version | `2.2.0` (OWASP Top 10-Aligned AppSec Specification, DB-Revalidated Sessions, 2FA Hardening & Security Audit Remediations) |
| Reference Standards | OWASP Top 10:2021 (`A01`, `A02`, `A03`, `A04`, `A05`, `A07`, `A09`), Principle of Least Privilege, Defense-in-Depth, Privacy by Design |

---

## 1. Security Architecture & Trust Boundaries

Civic Care treats all client-side data (browser forms, URL parameters, file uploads, cookies, and serialized Server Action arguments) as untrusted. Security enforcement spans five explicit trust boundaries so bypassing an outer layer never compromises application integrity or data confidentiality.

### 1.1 Request Lifecycle & Trust Boundary Diagram

```
[ TRUST BOUNDARY 0: UNTRUSTED CLIENT ]
  Browser (Citizen / Field Officer / Admin / Public Visitor)
   - React Hook Form + Zod (UX convenience only, never trusted as a security gate)
   - Raw HTTP requests, Multipart FormData uploads, URL params, Cookies
                              |
                              | HTTPS / HTTP Request
                              v
[ TRUST BOUNDARY 1: EDGE AUTH & ROUTE RBAC GATE ]
  Next.js Edge Middleware (src/middleware.ts + Edge-safe src/auth.config.ts)
   - Cryptographically verifies Auth.js v5 JWT cookie signature (AUTH_SECRET)
   - Enforces route prefix RBAC matrix (/warga/*, /petugas/*, /admin/*, /settings/*)
   - Redirects unauthenticated users -> /login?callbackUrl=...
   - Redirects unauthorized role crossings -> /unauthorized (HTTP 403 UI)
                              |
                              v
[ TRUST BOUNDARY 2: SERVER APPLICATION EXECUTION LAYER ]
  Next.js Server Components (RSC) & Server Actions (src/actions/*)
   1. Defense-in-Depth Auth Guard: requireRole([...]) re-verifies session & role
   2. Ownership Guard (Anti-IDOR): Verifies report.reporterId === session.user.id for WARGA
   3. Anti-Spam & Account Status Guard: Verifies User.isActive and hourly/30-day rejection quota
   4. Authoritative Schema Validation: Shared Zod safeParse() on all inputs
   5. Domain Invariant Guard: Deterministic Ticket FSM (src/lib/ticket-fsm.ts)
   6. Hardened Upload Sanitizer (src/lib/upload-service.ts): MIME + Magic Bytes + <= 2MB + UUID
   7. Output Safety: XSS-safe AST Markdown rendering (no dangerouslySetInnerHTML)
                              |
                              v
[ TRUST BOUNDARY 3: DATA ACCESS & ATOMICITY LAYER ]
  Prisma ORM Singleton (src/lib/prisma.ts)
   - 100% parameterized SQL queries (zero raw string interpolation)
   - Explicit select projections (excludes passwordHash, totpSecret & public-map reporter PII)
   - Atomic prisma.$transaction() binding every mutation + immutable AuditLog insert
                              |
             +----------------+----------------+
             v                                 v
[ TRUST BOUNDARY 4A: DATABASE ]     [ TRUST BOUNDARY 4B: LOCAL MEDIA STORE ]
  PostgreSQL 16 (Docker Container)    public/uploads/{reports,resolutions,blog}/
   - Strict FK & unique constraints    - UUID filenames only, resolved-path jailed
   - Append-only AuditLog & LoginActivity - Static image assets only (JPG/PNG/WEBP)
```

### 1.2 Key Trust Boundary Principles
- Never trust client identity claims: `reporterId`, `assignedOfficerId`, `authorId`, and `actorId` are read strictly from the server-verified `session.user.id` returned by `auth()` / `requireRole()`, never from form payloads.
- Fail-closed defaults: missing, expired, malformed, deactivated (`isActive: false`), or unauthorized sessions are denied before any database mutation or filesystem write executes.
- No orphan artifacts: if a Server Action uploads an image and the subsequent `prisma.$transaction()` fails, `removeUploadedFileSafe()` deletes the file from disk.

---

## 2. OWASP Top 10 Threat Model & Concrete CivicCare Mitigations

| OWASP Category | Concrete Threat Vector in CivicCare | Targeted Modules | Concrete Mitigation & Implementation Anchor |
| :--- | :--- | :--- | :--- |
| **A01: Broken Access Control & IDOR** | • `WARGA` directly navigating to `/admin/dashboard`, `/admin/blog`, or `/petugas/queue`.<br>• Direct invocation of Officer/Admin Server Actions by a forged client request.<br>• Horizontal IDOR: `WARGA` A changing `[id]` in `/warga/laporan/[id]` to inspect `WARGA` B's private ticket.<br>• Public guest accessing an unpublished `DRAFT` or `ARCHIVED` health bulletin via `/blog/[slug]`. | Auth/RBAC, Citizen Portal, Officer Queue, Admin CMS, Public Blog | • **Layer 1:** `src/middleware.ts` enforces strict prefix RBAC on `/warga/*`, `/petugas/*`, `/admin/*`.<br>• **Layer 2:** Every Server Component and Server Action begins with `await requireRole([...])` (`src/lib/auth-guard.ts`).<br>• **Anti-IDOR:** `/warga/laporan/[id]` enforces `if (user.role === "WARGA" && report.reporterId !== user.id) redirect("/unauthorized")`.<br>• **Blog Isolation:** Public `/blog` and `/blog/[slug]` queries hard-filter `where: { status: "PUBLISHED" }`, returning `notFound()` (HTTP 404) for `DRAFT`/`ARCHIVED` slugs. |
| **A02: Cryptographic Failures** | • Plaintext password exposure or weak hashing.<br>• Session token tampering or JavaScript cookie theft.<br>• Database credentials or signing secret leaked to GitHub. | Authentication, Sessions, Repo Config | • Passwords hashed via `bcryptjs` (`saltRounds >= 10`) in `prisma/seed.ts` and registration; `passwordHash` is strictly omitted from all UI projections.<br>• Auth.js v5 issues signed JWT cookies (`AUTH_SECRET` from `.env`) with `HttpOnly`, `SameSite=Lax`, and bounded 24-hour `maxAge`.<br>• `.env` and `.env*.local` are strictly blocked in `.gitignore`; only placeholder `.env.example` is tracked. |
| **A03: Injection (SQLi & XSS)** | • SQL Injection via search inputs (`?q=...`), filter parameters, or login email.<br>• Stored XSS via `<script>` tags, `<img onerror=...>`, or `[link](javascript:alert(1))` injected into Blog Markdown or Report descriptions. | Search Filters, Login, Disease Reports, Official Blog CMS & Reader | • **Anti-SQLi:** 100% Prisma ORM parameterized queries; zero `$queryRawUnsafe` or SQL string concatenation.<br>• **Dual Zod Validation:** Shared schemas in `src/lib/validations/*` enforce strict types, lengths, and regexes on both client and server.<br>• **Anti-XSS:** Absolute prohibition of `dangerouslySetInnerHTML`. Blog Markdown renders exclusively through a safe AST parser (`react-markdown` without `rehype-raw`) stripping raw HTML and blocking `javascript:` / `data:` URI schemes. |
| **A04: Insecure Design (Workflow & FSM Bypass)** | • Skipping mandatory triage/verification by jumping directly `SUBMITTED -> RESOLVED`.<br>• Mutating or reopening immutable closed tickets (`RESOLVED` / `REJECTED`).<br>• Resolving a public infrastructure work order or disease/sanitation surveillance report without field proof photo or rejecting without an accountable reason. | Work-Order & Surveillance Project Management (`PETUGAS` / `ADMIN` Actions) | • Centralized Finite-State Machine (`src/lib/ticket-fsm.ts`) defines `ALLOWED_TRANSITIONS` and throws `InvalidStateTransitionError` on any invalid jump or terminal-state mutation.<br>• Server Actions re-fetch `report.status` **inside** `prisma.$transaction` before applying updates (preventing TOCTOU race conditions).<br>• Enforces mandatory `PriorityLevel` + SLA `targetDate` on `VERIFIED`, `rejectionReason >= 15` chars on `REJECTED`, and proof photo + `resolutionNote >= 15` chars on `RESOLVED`. |
| **A05: Security Misconfiguration, HTTP Headers & File Upload** | • Clickjacking, MIME sniffing, or unauthorized script/frame injection.<br>• Uploading executable or active-content files (`.html`, `.svg`, `.js`, `.php`, `.exe`) disguised with a `.jpg` extension.<br>• Disk exhaustion DoS via multi-megabyte uploads.<br>• Path Traversal (`../../etc/passwd`) via crafted `file.name`.<br>• CSV/Spreadsheet Formula Injection (`=CMD\|...`, `+`, `-`, `@`, `\|`) or unbounded memory export.<br>• HTML Injection in transactional emails. | `next.config.mjs`, Citizen/Officer/Blog Uploads, `/api/export/*`, `src/lib/notifications.ts` | • **HTTP Security Headers (`next.config.mjs`):** Sends `Content-Security-Policy` (scoped to self, Google Fonts, OpenStreetMap tiles, and reCAPTCHA), `Strict-Transport-Security` (production), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.<br>• **Hardened Upload Guard (`src/lib/upload-service.ts`):** Enforces MIME whitelist (`image/jpeg`, `image/png`, `image/webp`), binary **magic-bytes** inspection, `<= 2MB` buffer cap, `crypto.randomUUID()` renaming, and `path.resolve()` jail checks.<br>• **Anti-CSV Formula Injection & Bounded Export (`src/lib/security/csv-export.ts`):** Neutralizes leading whitespace + `=`, `+`, `-`, `@`, `\|` cells on DB-revalidated RBAC exports (`/api/export/reports` capped at 2,000 rows and `/api/export/audit-logs` capped at 1,000 rows) with `Cache-Control: no-store`.<br>• **HTML-Escaped Emails (`src/lib/notifications.ts`):** Escapes all user-supplied fields (`&`, `<`, `>`, `"`, `'`) before building Resend HTML templates. |
| **A07: Identification, Auth & User Governance** | • Account, suspension, or 2FA enumeration via differing login/reset errors.<br>• Automated brute-force, direct `/api/auth/callback/credentials` lockout bypass, or citizen report spamming.<br>• Deactivated (`isActive: false`) or demoted accounts retaining stale JWT access.<br>• 2FA bypass via Google OAuth or unauthenticated `beginTotpSetupAction` reset.<br>• Production exposure of 1-click demo login. | `/login`, `/settings/security`, `src/auth.ts`, `src/lib/auth-guard.ts`, `src/actions/auth-actions.ts`, `src/actions/security-actions.ts`, `src/lib/totp.ts` | • Password verification executes **before** revealing account suspension or 2FA prompts; failed logins return generic Indonesian errors.<br>• Brute-force lockout (`checkLoginLockout` / `recordFailedLogin`) is enforced inside **both** `loginWithCredentials` and `Credentials.authorize()` in `src/auth.ts`; production requires `AUTH_SECRET`/`NEXTAUTH_SECRET` with no fallback secret.<br>• `requireAuth()`, `requireRole()`, and `requireApiUser()` re-verify `User.isActive` and live `User.role` in PostgreSQL on every request so deactivations and role changes take effect immediately.<br>• `beginTotpSetupAction` blocks resetting an already-enabled 2FA without disabling via password first, and Google OAuth rejects sign-in on TOTP-enabled accounts.<br>• `loginWithDemoRole` is disabled in production unless `ENABLE_DEMO_LOGIN="true"` is explicitly configured.<br>• Citizen report submissions enforce anti-spam rate limits (max 5/hour, block after 3+ rejected reports in 30 days) and support notification cooldowns. |
| **A09: Security Logging & Monitoring Failures (Non-Repudiation)** | • Silent tampering with disease project statuses, unauthorized Master Data changes, or unlogged blog publication/edits.<br>• Admin or officer deleting audit history to hide misconduct. | Disease Projects, Blog CMS, Master Data, Audit Ledger | • Every `Report` creation/transition, `BlogPost` create/update/publish/archive, and `MasterData` mutation runs inside `prisma.$transaction` atomically paired with `tx.auditLog.create(...)`.<br>• `AuditLog` records `entityType`, target ID, server-verified `actorId`, `action`, `previousState`, `newState`, `note`, and `createdAt`.<br>• Strictly append-only: `/admin/audit-logs` is read-only (`IMMUTABLE LEDGER • READ-ONLY`) and zero update/delete Server Actions exist for `AuditLog`. |

---

## 3. Privacy & Data Minimization Policy

CivicCare applies **Privacy by Design** to balance public transparency across Kabupaten Cirebon with individual citizen data protection:

1. **Public Surveillance Map Redaction (`/`):**
   - Queries powering the public Kabupaten Cirebon surveillance map strictly filter `where: { status: { in: ["VERIFIED", "IN_PROGRESS", "RESOLVED"] } }` so unverified (`SUBMITTED`) or rejected (`REJECTED`) submissions are never exposed publicly.
   - Public map Prisma projections **MUST explicitly use `select`** and omit `reporterId`, `reporter.name`, `reporter.email`, and `reporter.phone`. Public map popups display only non-identifying operational metadata (`ticketNumber`, `title`, `status`, `priority`, `category.name`, `district.name`, approximate project coordinates).
2. **Strict Exclusion of Personal Medical Data (No EMR / No `NIK`):**
   - CivicCare is an **area-level public infrastructure work-order & environmental/disease surveillance platform**, NOT a clinical Electronic Medical Record (EMR) system.
   - Forms, database schemas, and seed data intentionally **do not collect** Indonesian National Identity Numbers (`NIK`), patient names, clinical diagnoses, or medical histories.
   - Citizen reporter contact information (`email`, `phone`) is visible solely to authorized `PETUGAS` and `ADMIN` officers inside protected `/petugas/laporan/[id]` inspection pages for field coordination.
3. **Minimal Session Claims:**
   - JWT tokens store only the minimum attributes required for authorization (`id`, `name`, `email`, `role`) and never store password hashes or unnecessary PII.

---

## 4. Official Blog CMS Security Specification

The Official Health & Security Bulletin module (`/blog`, `/blog/[slug]`, `/admin/blog/*`) represents a primary web-security evaluation surface and enforces four strict controls:

1. **Strict Role Isolation:**
   - **Write Access (`ADMIN` Only):** All routes under `/admin/blog/*` and all mutations in `src/actions/blog-actions.ts` (`createBlogPostAction`, `updateBlogPostAction`, `transitionBlogStatusAction`) are protected by both `src/middleware.ts` and `await requireRole(["ADMIN"])`.
   - **Read Access (`PUBLIC`, `WARGA`, `PETUGAS`):** Public blog routes (`/blog` and `/blog/[slug]`) enforce `status: BlogStatus.PUBLISHED` in every Prisma `where` clause. Attempting to access a `DRAFT` or `ARCHIVED` article by guessing its slug returns Next.js `notFound()` (HTTP `404`).
2. **XSS-Free WYSIWYG to Markdown Pipeline:**
   - Admins author bulletins with a structured Tiptap WYSIWYG editor (`src/components/admin/blog/rich-text-editor.tsx`) that serializes strictly to clean Markdown (`src/lib/rich-text-markdown.ts`).
   - Public pages render `BlogPost.content` via `react-markdown` **strictly without `rehype-raw`** (`SafeMarkdownRenderer`), stripping raw HTML tags (`<script>`, `<iframe>`, `<svg onload=...>`, `<img onerror=...>`) and blocking `javascript:` / `data:` URI schemes.
   - `dangerouslySetInnerHTML` is strictly prohibited across all Blog and UI components.
3. **Slug Hygiene & Path-Injection Prevention:**
   - Blog slugs are validated on both client and server using the strict Zod regex:
     ```ts
     slug: z
       .string()
       .trim()
       .toLowerCase()
       .min(3, "Slug minimal 3 karakter")
       .max(160, "Slug maksimal 160 karakter")
       .regex(
         /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
         "Slug hanya boleh huruf kecil, angka, dan tanda hubung tunggal"
       )
     ```
   - This eliminates leading/trailing hyphens, spaces, slashes (`/`), dots (`..`), encoded sequences, and special characters.
4. **Hardened Cover Image Uploads (`public/uploads/blog/`):**
   - Optional/required cover images pass through the exact same `saveUploadedFile(file, "blog")` pipeline as citizen and officer photos: MIME whitelist (`image/jpeg`, `image/png`, `image/webp`), binary magic-bytes validation, `<= 2MB` (`2,097,152` bytes) cap, and `crypto.randomUUID()` filename generation.
5. **Editorial Non-Repudiation:**
   - Creating a draft, updating content, publishing (`DRAFT` → `PUBLISHED`), or archiving (`PUBLISHED` → `ARCHIVED`) runs inside `prisma.$transaction` and writes an immutable `AuditLog` record (`entityType: "BLOG_POST"`, `blogPostId`, `actorId`, `previousState`, `newState`, `note`).

---

## 5. Verifiable Security Test Cases (QA & Demo Checklist)

The following 8 negative and verification test cases provide concrete, repeatable evidence of CivicCare's security posture during live academic evaluation or portfolio review:

| Test ID | Security Control Tested | Execution Steps | Expected Result (Pass Criteria) | Enforcement Anchor |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-TC-01** | **Unauthenticated Access Protection** *(A01 / A07)* | 1. Open an incognito browser (no session cookie).<br>2. Navigate directly to `/admin/dashboard`, `/admin/blog`, `/admin/audit-logs`, and `/petugas/queue`. | Every request is intercepted at the Edge and redirected cleanly to `/login?callbackUrl=...`. Zero dashboard data or HTML payload is rendered. | `src/middleware.ts` & `requireRole()` |
| **SEC-TC-02** | **Vertical & Horizontal Privilege Escalation (RBAC + IDOR)** *(A01)* | 1. Log in as **Demo Warga** (`warga@civiccare.id`).<br>2. Navigate manually to `/admin/blog` and `/petugas/queue`.<br>3. Attempt to open `/warga/laporan/<id-owned-by-siti.warga>`.<br>4. Attempt direct POST invocation of an Officer/Admin Server Action. | Routes `/admin/blog` and `/petugas/queue` redirect immediately to `/unauthorized` (HTTP 403 UI). Accessing another citizen's report redirects to `/unauthorized` (IDOR blocked). Server Action rejects execution before touching Prisma. | `src/middleware.ts`, `src/lib/auth-guard.ts`, `/warga/laporan/[id]` |
| **SEC-TC-03** | **FSM Workflow Bypass & Terminal Immutability** *(A04)* | 1. Log in as **Demo Petugas**.<br>2. Attempt to invoke `resolveReportAction` targeting a `SUBMITTED` ticket ID (skipping `VERIFIED` and `IN_PROGRESS`).<br>3. Attempt to invoke `verifyReportAction` or `rejectReportAction` on an already `RESOLVED` or `REJECTED` ticket. | Server returns `{ success: false, code: "INVALID_STATE_TRANSITION", error: "..." }`. Database status remains unchanged, no orphan file is kept on disk, and UI shows locked terminal panel with zero mutation buttons. | `src/lib/ticket-fsm.ts` & `src/actions/officer-actions.ts` |
| **SEC-TC-04** | **Stored XSS Injection in Blog Title, Body & Links** *(A03)* | 1. Log in as **Demo Admin** and create/publish a test article in `/admin/blog/new` containing:<br>   - Title: `Alert <script>alert('xss')</script>`<br>   - Body: `<img src=x onerror="alert(1)">` and `[Klik Disini](javascript:alert('xss'))`<br>2. Open the published `/blog/[slug]` page and inspect DevTools Console & DOM. | Zero JavaScript alert pops up. `<script>` and `<img>` payloads are rendered harmlessly as escaped text or stripped from the DOM; the `javascript:` link is neutralized/non-executable. | Safe `react-markdown` (no `rehype-raw`), zero `dangerouslySetInnerHTML` |
| **SEC-TC-05** | **Malicious & Oversized File Upload Rejection** *(A05)* | 1. On `/warga/lapor`, `/petugas/laporan/[id]` (Resolve modal), or `/admin/blog/new`, attempt to upload:<br>   - (a) A valid image `> 2MB` (e.g., `2.5MB`).<br>   - (b) A `.svg`, `.html`, or `.pdf` file.<br>   - (c) A `.html` script file renamed to `payload.jpg` (bypassing client validation). | Client blocks (a) and (b) immediately with clear Indonesian error copy. Server `saveUploadedFile()` blocks (a), (b), and spoofed (c) via `Buffer.length` + binary magic-bytes verification, writing **zero** files to `public/uploads/`. | `src/lib/upload.ts` |
| **SEC-TC-06** | **Unpublished Blog Draft Isolation** *(A01)* | 1. Log in as **Demo Admin** and note the slug of a `DRAFT` (or `ARCHIVED`) bulletin.<br>2. Log out (or open incognito window) and navigate directly to `/blog/<draft-slug>` and `/blog`. | `/blog/<draft-slug>` returns HTTP `404 Not Found`. The draft article does not appear anywhere on `/` or `/blog`. | `/blog/page.tsx` & `/blog/[slug]/page.tsx` (`status: "PUBLISHED"`) |
| **SEC-TC-07** | **Public Surveillance Map PII Privacy Audit** *(Privacy / A01)* | 1. While logged out, open `/` and inspect network responses, RSC serialized payload, and map marker popups across Kabupaten Cirebon. | Only `VERIFIED`, `IN_PROGRESS`, and `RESOLVED` projects appear (`SUBMITTED` and `REJECTED` absent). Reporter `email`, `phone`, `name`, and `passwordHash` are 100% absent from both UI and serialized RSC props. | `src/app/page.tsx` explicit Prisma `select` |
| **SEC-TC-08** | **Immutable Audit Trail Non-Repudiation** *(A09)* | 1. Perform one disease project transition (`SUBMITTED -> VERIFIED` with `CRITICAL` priority) as `PETUGAS`.<br>2. Publish one health bulletin (`DRAFT -> PUBLISHED`) as `ADMIN`.<br>3. Inspect `/admin/audit-logs` as `ADMIN`. | Both events appear at the top of `/admin/audit-logs` with accurate `entityType` (`REPORT` & `BLOG_POST`), actor name & role, `previousState -> newState`, note, and timestamp. Zero Edit or Delete controls exist anywhere on the ledger. | `prisma.$transaction` in `src/actions/*` & `/admin/audit-logs` |
| **SEC-TC-09** | **HTTP Security Headers & RBAC CSV Export** *(A01 / A05)* | 1. Inspect `Response Headers` in Browser DevTools Network tab on `/`.<br>2. Request `GET /api/export/audit-logs` while logged out or logged in as `WARGA`/`PETUGAS`.<br>3. Export CSV containing a title starting with `=HYPERLINK(...)` as `ADMIN`. | Responses include `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` (production). Unauthorized export calls return HTTP `401`/`403`. Leading formula characters are escaped with a leading quote `'`. | `next.config.mjs`, `src/app/api/export/*`, `src/lib/security/csv-export.ts` |

---

## 6. Production Deployment Hardening Notes

All critical, high, medium, and low code-level findings from the internal source security audit have been remediated in `v2.2.0`. For full internet-facing government production deployments, operators should additionally configure:

1. **TOTP Secret Encryption at Rest & Replay Step Tracking:** Encrypt `User.totpSecret` with an application-managed KMS / AES-256-GCM key and store `totpLastUsedStep` to reject replayed 6-digit codes within the 90-second window.
2. **Distributed Rate-Limit Store:** Move in-memory `attemptStore` (`src/lib/security/auth-guard.ts`) to Redis when running multiple horizontal Next.js replicas.
3. **Reverse Proxy IP Trust:** Ensure the fronting reverse proxy (Nginx / Cloudflare / Caddy) overwrites `x-forwarded-for` so `LoginActivity` IP logging cannot be spoofed by untrusted clients.
