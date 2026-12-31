# ADR-001: Web application foundation

- Status: Accepted for initial foundation
- Date: 2026-12-31

## Context
The workspace is empty and the brief suggests a modern TypeScript web application but does not mandate a provider or detailed deployment topology.

## Decision
Start with Next.js App Router, React, TypeScript, and Tailwind CSS in one application. Keep the first increment focused on a public shell. Plan PostgreSQL with Prisma for persistence and server-side authorization; add them only with the relevant feature work.

## Alternatives
- Separate frontend and Node API: more deployment and contract overhead before workflows are known.
- Static prototype: would not provide a foundation for real server workflows.

## Trade-offs and consequences
A unified app makes public pages and future server endpoints straightforward. Database, authentication, storage, notifications, and deployment remain unimplemented; this decision does not imply they are production-ready. Revisit if scale or operational boundaries require a separate service.
