# Makhana Maketplace

A B2B marketplace foundation for Makhana/Fox Nut suppliers and buyers in Bihar, under Mithila Makhana Foods. The product name is **Makhana Maketplace**, under Mithila Makhana Foods.

## Prerequisites

- Node.js 20 or newer
- npm

## Setup

```sh
npm install
npm run dev
```

Open <http://localhost:3000>. `npm run build` creates a production build; `npm run lint` checks ESLint; `npm run typecheck` checks TypeScript.

## Environment

No environment variables are required for the foundation. Future integrations must be documented in `.env.example`; do not commit secrets.

## Database and auth

No database, authentication, or APIs are implemented yet. PostgreSQL and Prisma are planned, subject to ADR-001. Never treat demo data as current market prices.

## Deployment

No deployment target is selected. Production deployment is out of scope until authentication, persistence, secrets, and operational requirements are decided and implemented. See `docs/plans/IMPLEMENTATION_PLAN.md`.

## Database setup (schema foundation)

Copy `.env.example` to `.env` and set `DATABASE_URL` to a PostgreSQL database you control. Run `npm run db:validate` to validate the schema and `npm run db:migrate` to create/apply a local migration. `npm run db:generate` generates the Prisma client. No database connection is required for schema validation; applying migrations requires a reachable PostgreSQL instance. The current schema covers identity, profiles, location, verification document metadata, and sessions only.

## Authentication status

Registration is available at `/register`; sign-in is at `/login`. New accounts are pending until an administrator approves them. Public registration cannot create administrators. The first admin must be bootstrapped by a trusted operator directly in the database with a securely generated password hash; there is intentionally no public admin creation route. OTP/email verification and password reset delivery are not implemented, and verification timestamps remain unset until those workflows exist. Do not use this workflow in production until rate limiting, admin bootstrap procedure, audit logging, provider-backed verification, and database-backed integration tests are in place.
