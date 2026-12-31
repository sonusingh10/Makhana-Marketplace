# ADR-002: Identity, access, and verification foundation

- Status: Accepted for T002
- Date: 2026-12-31

## Context
The marketplace needs farmer/FPO/supplier/buyer/admin roles, account review, and private contact and verification data. Registration requires mobile and optionally email; OTP/email delivery vendors are not selected.

## Decision
Use PostgreSQL with Prisma and a single `User` identity carrying one role and a separate account status. Store passwords only as a strong one-way hash. Persist opaque session token hashes with expiry; issue sessions in secure, HTTP-only, same-site cookies in application code. Store mobile/email verification timestamps independently. New accounts start pending; privileged approval/rejection must be an audited server-side admin action (audit model is scheduled for a later task). Keep profile/location and verification document metadata separate from public marketplace data. Store document object keys, never public URLs. Email stays optional; mobile is required and unique.

The initial schema uses a district string rather than seeded district foreign keys so onboarding can accept village-level local names without blocking registration. A canonical district catalogue and normalization/import policy will be introduced with district marketplace work.

## Alternatives
- External hosted identity: no provider or cost decision is available.
- Email-only account identity: excludes users without dependable email access.
- Put all profile fields on `User`: simpler initially, but makes private business/farmer details harder to isolate.

## Trade-offs and consequences
This keeps identity provider-neutral and supports mobile-first onboarding. OTP delivery, password reset tokens, email verification tokens, audit events, rate limiting, and admin bootstrap are not implemented by this schema and must be designed before registration ships. `ADMIN` must never be selectable through public registration. Authorization remains server-side and must be tested in T003.
