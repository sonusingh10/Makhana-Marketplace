# Agent Guide

## Source of truth
Read this file, `README.md`, `docs/README.md`, `docs/plans/CURRENT_STATUS.md`, the implementation plan, relevant specifications and code before changing this repository. Git and committed docs are authoritative.

## Architecture
This repository starts as a Next.js App Router application using TypeScript. Keep UI, domain rules, persistence, and integrations separated as the product grows. PostgreSQL/Prisma is the intended persistence layer, but do not claim persistence until implemented. Validate all untrusted input at server boundaries and enforce role and ownership checks server-side. Never expose private contact details or verification documents publicly.

## Setup and conventions
Use Node.js 20+ and npm. Keep strict TypeScript, accessible semantic HTML, responsive layouts, and reusable components. Use descriptive names and small modules. Store configuration in environment variables; never commit secrets. Keep demo data explicitly labeled.

## Quality and security
Run the relevant checks after changes and record actual results. Add or change tests with behavior changes. Do not claim unrun checks pass. Avoid `any`, unsafe HTML, client-only authorization, hard-coded credentials, and invented market data. Prevent negative prices/stock and preserve price/stock history when persistence is added.

## Documentation and handoff
Update `CURRENT_STATUS.md`, task status, and affected architecture docs at the end of each work session. Record known issues, validation output, changed files, and the exact next task. Keep `CLAUDE.md` as a short pointer to this guide with only Claude-specific notes.

## Git workflow
Use `origin` at `https://github.com/sonusingh10/Makhana-Marketplace.git`; `main` is the integration branch. Check `git status --short --branch` before edits and commits, sync with `git pull --ff-only origin main`, use focused commits and push your work. Do not force-push shared history. Never commit secrets, `.env`, or generated build artifacts. Update the README and handoff docs when architecture, setup, status, or Git workflow changes.

## UI references
Before substantial UI work, read `docs/UI_AND_OPEN_SOURCE.md` and the relevant product requirements. Treat linked repositories as guidance or candidates; do not install them by default. Keep the cream/forest green Bihar Makhana direction, accessibility and mobile behavior. Review meaningful UI changes in a browser at desktop and mobile sizes when available, and distinguish real market data from examples.
