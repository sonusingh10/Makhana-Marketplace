# Current Status

## Phase
Phase 2 — seller listings and marketplace discovery.

## Completed milestones
- T001: Next.js/TypeScript foundation and responsive public landing page.
- T002: Prisma/PostgreSQL identity schema and architecture decisions.
- T003 core: registration, login/session, pending account approval, admin review audit, rate limits and guarded admin bootstrap. Phone and email are required login identifiers; OTP/contact verification stays disabled.
- T004: configurable grade catalogue, listing CRUD/status management, local development image upload/delete, price/stock history and seller UI.
- T005: public marketplace search, district/grade/price/stock filters, sorting, pagination and responsive listing detail pages.

## Working features
- Verified FARMER, FPO and SUPPLIER users can create listings and manage only their own listings.
- Public marketplace returns active listings of verified sellers, with text, district, grade, price and stock filters, sort options and pagination.
- Listing detail pages show grade, seller name, asking price, available stock, MOQ, location, quality/packaging description and images.
- JPEG, PNG and WebP uploads up to 5 MB; maximum 5 images per listing. Image ownership checks protect upload/delete routes; image bytes are served through an API route.
- Initial grade records: 4, 5, 6, 7, 8 Sutta and Other/Custom Grade.
- Price and stock changes are recorded with actor and timestamp.

## In progress / limitations
- Image files use local `.data/listing-images` storage. This is for development only; production needs a persistent object storage provider and migration plan.
- Marketplace uses a responsive card view only; comparison, favourites and district pages remain future work.
- Local demo seed provides six fictional listings and three explicitly labeled demo sellers. It requires `ENABLE_DEMO_SEED=1` and is blocked in production.
- No OTP/contact verification or password reset; verification remains explicitly disabled.
- Public listing results are capped by page size; pagination is implemented.
- District remains free text until location catalogue normalization.
- Build reports workspace root inference; Next ESLint plugin detection warning remains.

## Latest verified checks
- Prisma validation/client generation passed.
- Applied sixth migration and seeded 6 demo listings in local OrbStack DB. A separate `makhana_marketplace_test` database is used for integration suite cleanup.
- Unit tests: 6 passed.
- Integration suite passed against the local test database, including seller registration/approval, listing create, image upload/read/delete, detail/browse query, price update, non-owner denial and price/stock history.
- Lint and typecheck passed.
- Production build passed; known workspace/ESLint warnings remain.

## Exact next task
T006: implement grade-separated district price summaries from active verified seller listings, showing calculated asking-price average/min/max/count and insufficient-data states. Do not mix grades or label asks as transaction prices. Add DB-backed tests for aggregation and filters.

## Git
Remote: origin → https://github.com/sonusingh10/Makhana-Marketplace.git
Branch: main

## T004/T005 completion update
Added the local development image storage adapter with MIME/signature checks, a 5 MB limit and five-image listing cap; image files are gitignored. Added public marketplace filters/sorting/pagination and listing details. Migration 5 is applied. Unit, integration, lint, typecheck and production build checks passed.

## Local GUI demo data
Added a repeatable, opt-in seed command for six fictional seller listings across Bihar districts. Database rows use `isDemo=true`; marketplace cards show a local demo banner and badge. No real farmer names or market data are implied.

## UI demo session
Created ignored local `.env` for OrbStack database and local listing image directory. Local dev server is running at http://localhost:3001. GET `/api/listings?page=1&pageSize=12` returned six records, all marked `isDemo=true`. The checked-in demo seed can reproduce these records with the documented opt-in command.
