# Implementation Plan

The supplied brief is the product source. Tasks are sequenced by dependency; completion requires implementation and recorded validation.

| ID | Priority | Milestone | Acceptance criteria | Status |
|---|---|---|---|---|
| T001 | P0 | Foundation | Next.js TypeScript app, responsive public landing, install/lint/typecheck/build verified | Complete |
| T002 | P0 | Data/auth design | Prisma schema and ADRs for identity, roles, verification, location; migration strategy documented | Complete |
| T003 | P0 | Registration/admin verification | Registration/login, server sessions, admin approval/rejection, PostgreSQL rate limits, audit records and guarded bootstrap implemented; live DB integration remains | In progress |
| T004 | P1 | Listings | Owner-managed create/update/status APIs, seeded grade catalog, price/stock history and tests implemented; image upload/storage remains pending provider decision | In progress |
| T005 | P1 | Marketplace | Search, filters, district pages, responsive product details | Planned |
| T006 | P1 | Prices | Grade-separated listing aggregates and clearly sourced historical trends | Planned |
| T007 | P2 | Buyer tools | Compare, favorites, farmer profiles and verified reviews | Planned |
| T008 | P2 | Negotiation | Immutable offers, counteroffers, conversation and authorization tests | Planned |
| T009 | P2 | RFQ/orders | Quotations, transactional stock reservation, order lifecycle and payment records | Planned |
| T010 | P3 | Operations | Notifications, admin reporting/audit, security/performance review, deployment | Planned |

## Workflow
Use GitHub Spec Kit if available and practical. Otherwise use this lightweight flow: capture requirements and acceptance criteria, record material decisions as ADRs, implement one task at a time, validate the changed behavior, and update the status handoff. Distinguish confirmed requirements from assumptions; do not fabricate market data.
