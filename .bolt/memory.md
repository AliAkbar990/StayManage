# Project memory

## Product intent & audience

- StayManage Hotel System: SaaS dashboard for hotel and guest house management.
- Target users: hotel/guesthouse operators and staff managing day-to-day operations.
- Core modules: room tracking, bookings, guests, payments, staff.

## Brand personality & voice

- Professional, production-grade SaaS tone.
- Clarity and utility over marketing language; dashboard-first communication.

## Visual design & UX direction

- Stack: React + TypeScript + Tailwind CSS via Vite.
- Icons: `lucide-react` (already installed, v^0.446.0).
- Path alias: `@/` → `src/` for all project imports.
- Aesthetic should be distinctive, not generic/cookie-cutter.
- Dashboard layout pattern with sidebar navigation + topbar app shell.
- 12 of 14 pages implemented; remaining: Reports, Settings, and main app shell.

## Decisions, constraints & rationale

- Do not install UI theme/icon packages beyond what the template provides; only add packages if explicitly requested or strictly necessary.
- Avoid unnecessary edits to existing files.
- Build verification should occur once all 14 pages and the app shell are complete.

## Open questions & assumptions

- Final build verification pending until Reports, Settings, and app shell are added.
- Detailed visual theme (color palette, typography specifics) not yet specified beyond "beautiful and production-worthy."