# Makhana Maketplace

Makhana Maketplace is a B2B marketplace for the Makhana (fox nut / phool makhana) industry, starting in Bihar, India. It is operated under Mithila Makhana Foods. The platform is intended to connect farmers, Farmer Producer Organisations (FPOs), suppliers and wholesalers with business buyers through verified profiles, product listings, price discovery, enquiries, negotiation and bulk orders.

This repository is the single source of truth for product requirements, architecture decisions, implementation status and code. Read [`AGENTS.md`](AGENTS.md) and [`docs/plans/CURRENT_STATUS.md`](docs/plans/CURRENT_STATUS.md) before starting work.

## Product scope

Planned platform capabilities include:

- Role based accounts for farmers, FPOs, suppliers/wholesalers, business buyers and platform administrators.
- Account registration, mobile/email verification, profile management and admin approval.
- Farmer listings with configurable Makhana grades, images, price per kg, stock, minimum order, location and update history.
- Marketplace discovery with search, district/grade filters, sorting, comparison and supplier profiles.
- District price views calculated from active listings by grade, with clear distinction between asking prices, reference prices and completed transaction prices. Never invent or mislabel market data.
- Buyer enquiries, negotiation/counteroffers, RFQs, bulk orders, manual payment records, notifications, reviews and administrator reporting.

Bihar locations are the initial focus: Supaul, Saharsa, Madhubani, Darbhanga, Purnia, Katihar, Araria, Sitamarhi and Patna. The data model should allow expansion across India. The detailed product requirements are in [`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md).

## Current implementation

Implemented in the repository:

- Responsive public landing page.
- Registration page and API with server-side validation. Public registration permits FARMER, FPO, SUPPLIER and BUSINESS_BUYER only; new users are pending review.
- Login, logout and current-session APIs.
- Password hashing with bcryptjs and opaque random session tokens stored as SHA-256 hashes. Session cookies are HTTP-only, same-site and secure in production.
- Admin pending-registration list and approve/reject API/UI with server-side admin role checks.
- PostgreSQL/Prisma identity schema for users, roles/status, locations, farmer/business profiles, verification document metadata and sessions.

Not implemented yet: OTP/SMS or email verification delivery, password reset, listings, orders, negotiations and other planned marketplace workflows. Registration requires both mobile and email; users can sign in with either value. No verification messages are sent and verification timestamps remain unset until those features are enabled later. Login/registration now have PostgreSQL-backed rate limiting, admin review actions write audit records, and a guarded first-admin bootstrap command is available. The database migration and these features have not yet been exercised against a running PostgreSQL instance. The current authentication work must not be treated as production-ready until the remaining security and database validation tasks in `CURRENT_STATUS.md` are complete.

## Technology

| Area | Technology | Use |
|---|---|---|
| Web application | Next.js 15 App Router | Pages, server-rendered routes and API route handlers |
| UI | React 19, CSS, responsive custom styles | Accessible marketplace and account screens |
| Language | TypeScript, strict mode | Application and server code |
| Database | PostgreSQL | Planned relational persistence; requires a configured database |
| ORM/schema | Prisma 6 | Schema validation, client generation and SQL migrations |
| Validation | Zod | Server-side request validation |
| Passwords | bcryptjs | One-way password hashing |
| Sessions | Node crypto + Prisma + Next cookies | Random opaque session token, hashed token storage, expiring HTTP-only cookie |
| Lint | ESLint 9 with TypeScript and Next rules | Static lint checks |
| Tests | Node test runner through tsx | Current validation tests; integration coverage is outstanding |
| Package manager/runtime | npm, Node.js 20+ | Dependency installation and local development |

Planned integrations include a transactional email provider, SMS/OTP provider, private S3-compatible image/document storage and a deployment provider. No vendor has been selected. Do not add credentials to Git.

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL for database-backed registration and authentication (not required for lint/typecheck/schema validation)

## Local setup

```sh
npm install
cp .env.example .env
```

Set `DATABASE_URL` in `.env` to a PostgreSQL database you control. For integration tests, also set `TEST_DATABASE_URL` to a separate disposable database. The test suite deletes its own test users and rate limit rows from that database; never point it at production or a database containing real user data. Then run:

```sh
npm run db:validate
npm run db:generate
npm run db:migrate
npm run dev
```

Open <http://localhost:3000>. Registration is at `/register`, sign-in at `/login`, and the administrator registration review screen is at `/admin/registrations` (requires a verified ADMIN session).

There is no public admin registration route. The initial administrator can be created with `npm run admin:bootstrap` using one-time environment values. This command refuses to proceed if an admin already exists; remove bootstrap values after use. Review it and test against a controlled database before production.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start local development server |
| `npm run build` | Create production build |
| `npm run start` | Serve production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run strict TypeScript check |
| `npm run test` | Run unit tests through tsx (integration suite skips without its test DB variable) |
| `npm run test:integration` | Run registration/admin API integration against a dedicated PostgreSQL test database; destructive cleanup runs in that database |
| `npm run admin:bootstrap` | Create the first verified admin from one-time environment values; refuses when any admin exists |
| `npm run db:validate` | Validate Prisma schema |
| `npm run db:generate` | Generate Prisma client |
| `ENABLE_DEMO_SEED=1 npm run db:seed:demo` | Add or refresh explicitly fictional local seller/listing records; blocked in production |
| `npm run db:migrate` | Create/apply local Prisma migration; needs PostgreSQL |

## Environment variables

`LISTING_IMAGE_DIR` optionally overrides the local development image directory (default `.data/listing-images`). Local disk image storage is not suitable for ephemeral/serverless production deployments.

See [`.env.example`](.env.example). `DATABASE_URL` is the only current setting. `.env` is ignored by Git. Keep credentials, OTP values and private storage keys out of source control and logs.

## GitHub repository and Git workflow

Canonical remote: [github.com/sonusingh10/Makhana-Marketplace](https://github.com/sonusingh10/Makhana-Marketplace)

- Local repository remote name: `origin`
- Main integration branch: `main`
- Clone: `git clone https://github.com/sonusingh10/Makhana-Marketplace.git`
- Check current branch and changes: `git status --short --branch`
- Sync before work: `git pull --ff-only origin main`
- Commit focused work with a descriptive message, for example `git commit -m "Add listing creation workflow"`.
- Push the current branch with `git push -u origin <branch>`.
- Use feature branches for multi-step work; merge to `main` only after review and relevant checks.
- Never commit `.env`, secrets, generated dependency folders, or local database files.

Do not rewrite or force-push shared history. Check `git status` before changing or committing files so existing work is preserved. Keep this README, `CURRENT_STATUS.md`, the implementation plan and ADRs aligned with code changes.

## Security and business rules

Authorization must be enforced on the server for every protected action. Public users cannot assign themselves ADMIN. Farmers may only manage their own listings; private addresses/documents and user contact details must not be exposed by default. New accounts start pending. Only admins may approve or reject pending accounts. Mobile and email verification are disabled for now; never report them verified. Do not report payment as complete without actual verification. Preserve historical prices and stock when listing workflows are added, and use database transactions for stock reservation and order creation.

## Deployment

No deployment target or external integration provider has been chosen. Deployment instructions will be added after database, secrets, email/SMS, storage, monitoring and operational requirements are decided. See [`docs/plans/IMPLEMENTATION_PLAN.md`](docs/plans/IMPLEMENTATION_PLAN.md).

## Project documentation

- [`AGENTS.md`](AGENTS.md): required instructions for all coding agents.
- [`CLAUDE.md`](CLAUDE.md): Claude Code entry point.
- [`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md): product requirements and business rules.
- [`docs/UI_AND_OPEN_SOURCE.md`](docs/UI_AND_OPEN_SOURCE.md): UI direction and open-source project references.
- [`docs/plans/IMPLEMENTATION_PLAN.md`](docs/plans/IMPLEMENTATION_PLAN.md): milestones and acceptance criteria.
- [`docs/plans/CURRENT_STATUS.md`](docs/plans/CURRENT_STATUS.md): latest verified handoff and next task.
- [`docs/DECISIONS/`](docs/DECISIONS/): architecture decision records.

## UI design and open source references

The UI direction and candidate libraries are documented in [`docs/UI_AND_OPEN_SOURCE.md`](docs/UI_AND_OPEN_SOURCE.md). Taste skill, Impeccable and Emil Kowalski’s skills are design/interaction references. shadcn/ui, Radix, Lucide and Recharts are optional candidates for specific needs, not current dependencies. Spec Kit and the SEO repositories are also documented as workflow references. Review current project instructions and licenses before adoption.
