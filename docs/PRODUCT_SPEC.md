# Product Specification: Makhana Maketplace

## Purpose

Build a transparent B2B marketplace for the Makhana (fox nut / phool makhana) industry. Mithila Makhana Foods is the parent business. The product name is Makhana Maketplace. The initial market is Bihar, with a data model that supports expansion across India.

## Users and access roles

- Farmer: manages their profile, listings, stock, asking prices, enquiries, offers, orders and reviews.
- FPO / Farmer Organisation: represents an organisation and manages its supply listings and transactions.
- Supplier / Wholesaler: offers supply and handles buyer enquiries and orders.
- Business Buyer: discovers and compares supply, saves suppliers, negotiates, submits RFQs, orders and reviews verified transactions.
- Platform Administrator: reviews accounts, manages marketplace configuration and moderation, and accesses audit/reporting tools.

All access is checked on the server. Public registration cannot create administrator accounts. Personal phone numbers, private addresses and verification documents are private unless a user explicitly allows controlled profile visibility.

## Registration and verification

Registration collects full name, required mobile and email, password, business/farm name, state, district, city/village, address and role. For the current release, mobile and email are login identifiers and no OTP or verification messages are sent. Keep verification timestamps unset. Enable mobile OTP and email verification later when providers and flows are selected. Accounts have Pending, Verified, Rejected or Suspended status. Administrators approve or reject registrations. Verification must never be shown as complete until actually performed.

## Marketplace and catalogue

Initial product category: Makhana / Fox Nuts / Phool Makhana. Initial grades: 4, 5, 6, 7 and 8 Sutta, plus Other/Custom. Administrators can configure grades. A listing includes product/grade, photos (local development upload is implemented; production storage provider pending), asking price per kg, available stock, minimum order quantity, location, quality/production/packaging description where supplied, verification status and last-updated time. Farmers can update, pause, activate or archive their own listings. Preserve price and stock history.

Browse by product, supplier, district, village and grade. Search, district/grade/price/stock filters, sorting, pagination and responsive product detail pages are implemented. List/grid views, favourites and side-by-side comparison remain planned. District pages begin with Supaul, Saharsa, Madhubani, Darbhanga, Purnia, Katihar, Araria, Sitamarhi and Patna.

## Price transparency

District prices are calculated from active, valid marketplace asking prices, grouped by grade. Show average, minimum, maximum, listing count, changes and update time only when enough data exists. Mark insufficient data instead of inventing prices. Clearly distinguish farmer asking prices, calculated listing averages, completed transaction prices and admin-entered reference prices. The illustrative figures in the original brief are not live prices.

## Buyer workflows

Buyers can compare suppliers, ask for a price, save favourites, submit bulk enquiries/RFQs and place orders. Negotiation stores a complete, immutable history of offers/counteroffers, actors, timestamps and status. Acceptance does not mark an order paid or automatically imply final order confirmation.

Orders record buyer/seller, product, quantity, agreed unit price, total amount, delivery location, transport/payment terms and expected date. Initial payment coordination is manual; never show an order as paid before verification. Stock reservation and order creation require a database transaction to prevent overselling.

## Reviews, notifications and administration

Only buyers with completed verified transactions can submit one review per order. Users cannot review themselves. Admins can moderate reviews and manage users, listings, grades, districts, orders, complaints, notifications and settings. Sensitive admin actions require audit records. In-app/email notifications are planned; SMS/WhatsApp are future integrations.

## Local demo data

Use the opt-in `scripts/seed-demo-listings.ts` script for local UI testing. Demo records are clearly tagged in the database and UI, use fictional seller identities and prices, and must never be shown as real market data. The seed command requires explicit `ENABLE_DEMO_SEED=1` and refuses production mode.

## UI reference direction

The user-provided screenshots are references for marketplace cards, listing creation, buyer RFQs, district prices and future trust/support areas. Use their information hierarchy and workflow cues. Do not reuse their brand, example rates, farmer names, listing counts or verification claims. See `UI_AND_OPEN_SOURCE.md` for detailed design notes.

## Architecture and technology

Current code uses Next.js 15 App Router, React 19, TypeScript, custom responsive CSS, PostgreSQL, Prisma 6, Zod, bcryptjs, Node crypto, HTTP-only cookies, ESLint 9 and Node tests via tsx. The database/auth foundations exist; database connection, transaction tests and provider integrations remain incomplete. See ADRs and `CURRENT_STATUS.md` for verified implementation state.

## Out of scope until selected/implemented

No payment gateway, email/SMS provider, object storage vendor, map provider or production host is selected. Do not assume one in implementation.
