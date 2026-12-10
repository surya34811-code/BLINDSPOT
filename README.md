# The Lost & Found Detective

An AI-powered, privacy-first Lost & Found web application built for a single college or university campus.

> **Current Phase:** Foundation & Initial Full-Stack Implementation  
> **Important Note on AI & External Providers:** Provider-independent AI service interfaces and 7-agent execution boundaries are implemented and tracked in PostgreSQL (`AgentExecution`). Automated AI matching, vision inference, Google OAuth, and SMTP OTP delivery remain explicitly marked `UNCONFIGURED` until real provider credentials are configured in `.env`. No synthetic or fake AI results are generated.

---

## 1. Architecture & Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons (`lucide-react`).
- **Backend:** Next.js Route Handlers (`src/app/api/**`) with Zod request validation, HTTP-only `jose` JWT session cookies, Node `crypto.scrypt` password hashing, and deterministic RBAC.
- **Database & ORM:** PostgreSQL 17 + Prisma ORM (`prisma/schema.prisma`).
- **Image Storage:** Local secure storage (`./storage/uploads`) outside `public/` with magic-byte MIME verification (JPEG/PNG/WebP), size caps, SHA-256 hashing, and authorized download gating (`/api/images/[id]`).
- **Testing:** Vitest + React Testing Library + jsdom.

---

## 2. Project Structure

```text
├── planning/                  # Phase 1 Requirement Analysis & Architecture Specs (10 docs)
├── prisma/
│   ├── schema.prisma          # PostgreSQL relational schema & enums
│   ├── migrations/            # Prisma migrations
│   └── seed.ts                # Development seed script
├── src/
│   ├── app/
│   │   ├── api/               # REST endpoints (auth, reports, dashboard, admin, images, health)
│   │   ├── admin/             # Role-gated Administration & Security Staff Console
│   │   ├── dashboard/         # User Dashboard, My Reports, and Report Detail/Edit/Close
│   │   ├── login/             # Sign In page
│   │   ├── register/          # Institutional Registration page (Student / Faculty-Staff only)
│   │   ├── recover/           # Password Recovery page
│   │   └── report/            # Lost & Found reporting pages
│   ├── components/            # Modular UI components & design system
│   └── lib/
│       ├── ai/                # Provider-independent AI interfaces & deterministic similarity
│       ├── agents/            # 7-agent structured contracts & execution telemetry
│       ├── auth.ts            # Session JWT, scrypt hashing, deterministic RBAC
│       ├── audit.ts           # Audit logging helper
│       ├── config.ts          # Centralized environment & capability status
│       ├── db.ts              # Prisma client singleton
│       ├── privacy.ts         # Privacy-aware serialization (masks storage & sensitive traits)
│       ├── storage.ts         # Magic-byte image validator & private file storage
│       └── validation.ts      # Shared Zod schemas
└── tests/                     # Unit, security, database, and UI tests
```

---

## 3. Setup Instructions

### Prerequisites
- Node.js 22 LTS (`node`, `npm`)
- PostgreSQL 16+ running locally

### Installation & Database Setup

1. **Copy environment template:**
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` and set a random 32+ character `AUTH_SESSION_SECRET`.

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Generate Prisma client, run migrations, and seed development data:**
   ```bash
   npx prisma generate
   npx prisma migrate dev
   npm run db:seed
   ```

4. **Run tests & typecheck:**
   ```bash
   npm run typecheck
   npm test
   ```

5. **Run the application:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

---

## 4. Development Seed Accounts (Non-Production)

All seeded demo accounts use password `DetectiveDemo123!`:

| Role | Email |
| :--- | :--- |
| **Student** | `alex.rivera@student.campus.edu` |
| **Faculty / Staff** *(with pending Security Staff request)* | `dr.patel@campus.edu` |
| **Security Staff** | `security@campus.edu` |
| **Administrator** | `admin@campus.edu` |

---

## 5. API Reference (Initial Foundation)

| Method & Path | Auth / Role | Description |
| :--- | :--- | :--- |
| `GET /api/health` | Public | Database connectivity, AI & auth provider status |
| `GET /api/meta` | Public | Active campus categories and locations |
| `POST /api/auth/register` | Public | Register `STUDENT` or `FACULTY_STAFF` (approved college domains only) |
| `POST /api/auth/login` | Public | Email/password sign-in, sets HTTP-only session cookie |
| `POST /api/auth/logout` | Authenticated | Clears session cookie |
| `GET /api/auth/me` | Public | Returns current session user & OAuth/SMTP status |
| `POST /api/auth/recover` | Public | Password recovery request (reports honest SMTP status) |
| `GET /api/dashboard` | Authenticated | Dashboard stats, recent reports, notifications, activity |
| `GET /api/notifications` | Authenticated | Fetch user notifications (`PATCH` marks read) |
| `POST /api/reports/lost` | Authenticated | Submit LostReport (+ optional validated image) |
| `GET /api/reports/lost` | Authenticated | Search/filter/paginate lost reports (sensitive details masked) |
| `POST /api/reports/found` | Authenticated | Submit FoundReport (+ storage info + optional image) |
| `GET /api/reports/found` | Authenticated | Search/filter/paginate found reports (`physicalStorageInfo` masked) |
| `GET /api/reports/mine` | Authenticated | Retrieve current user's lost & found reports |
| `GET/PATCH/DELETE /api/reports/:id` | Owner / Staff / Admin | View, edit, or close report with RBAC & audit log |
| `GET /api/images/:id` | Owner / Finder / Staff / Admin | Serves protected uploaded image |
| `GET /api/admin/overview` | `SECURITY_STAFF` / `ADMIN` | Admin/staff monitoring overview |
| `POST /api/admin/roles` | `ADMIN` only | Approve or reject pending privileged role requests |
