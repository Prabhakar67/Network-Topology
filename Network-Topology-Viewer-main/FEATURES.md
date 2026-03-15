# Network Topology Viewer – Feature List

All **30 features**: 10 canvas/UX features plus 20 production-ready features. Status: **Done** | **In progress** | **Planned**.

---

## Part 1: Canvas & UX (10)

| # | Feature | Status | Notes |
|---|--------|--------|--------|
| 1 | **Animated packet flow** | Done | Custom edge with moving “packet” along path for online connections |
| 2 | **Device health status (green/red)** | Done | Status dot + border on nodes (online=green, offline=red, warning=yellow, maintenance=blue) |
| 3 | **Drag connection preview** | Done | ReactFlow `ConnectionLine` shows line while dragging from handle |
| 4 | **Delete connection option** | Done | Delete in connection drawer + Delete key when edge selected |
| 5 | **Topology auto layout** | Done | “Auto layout” button runs dagre layout and persists positions |
| 6 | **Mini map** | Done | ReactFlow `MiniMap` in bottom-left of canvas |
| 7 | **Zoom controls** | Done | ReactFlow `Controls` + keyboard +/- and Fit View |
| 8 | **Device details modal** | Done | Device drawer shows full details; can be used as details-only or edit |
| 9 | **Save / load topology JSON** | Done | Export downloads JSON; Load uploads file and imports devices + connections |
| 10 | **Dark mode UI** | Done | Theme toggle in header; dark classes on header, homepage, drawers, canvas, device list |

---

## Part 2: Production-Ready (20)

| # | Feature | Status | Implementation |
|---|--------|--------|----------------|
| 11 | **Authentication & authorization** | Planned | JWT (or sessions); protect `/api/*`; optional roles (view vs edit) |
| 12 | **Input validation (server)** | Planned | Zod/express-validator for device & connection create/update; 400 + message |
| 13 | **Input validation (client)** | In progress | Validate device/connection forms (IP, MAC, required) before submit |
| 14 | **Environment-based API URL** | Done | `VITE_API_URL` in client; server uses `PORT` / env |
| 15 | **Database migrations** | Planned | e.g. node-pg-migrate / Knex / Prisma; versioned SQL for schema |
| 16 | **Structured logging** | Planned | Pino/Winston; request id, method, path, status, duration |
| 17 | **Request ID / correlation ID** | Planned | Middleware sets `X-Request-Id`; include in logs and response header |
| 18 | **Health check endpoint** | Done | `GET /api/health` checks DB; returns 200/503 for probes |
| 19 | **Rate limiting** | Planned | express-rate-limit on `/api` (and stricter on auth if added) |
| 20 | **Global error boundary (client)** | Done | React error boundary wraps app; fallback UI + retry |
| 21 | **Centralized API error handling (client)** | Done | Axios interceptors → toasts + optional reporting for 4xx/5xx and network errors |
| 22 | **Export / import topology** | Done | Same as Save/Load JSON (export file + import from file) |
| 23 | **Undo / redo (canvas)** | Planned | History stack for device/connection/position changes; Ctrl+Z / Ctrl+Y |
| 24 | **Bulk operations** | Planned | Multi-select devices → bulk delete or bulk status change with confirm |
| 25 | **Keyboard shortcuts** | Done | Delete (edge), Escape (close), +/- (zoom), Fit View; doc in UI or README |
| 26 | **Real-time updates** | Planned | WebSockets or SSE to push topology changes to all clients |
| 27 | **Pagination and sorting (device list API)** | Planned | `?page=&limit=&sort=&order=`; response `{ data, total, page, totalPages }` |
| 28 | **Topology templates / presets** | Planned | Save/load named templates (e.g. “3-tier”) as JSON in DB or files |
| 29 | **Audit log** | Planned | Log create/update/delete (and optionally position) with user, timestamp, diff |
| 30 | **Monitoring and alerting** | Planned | Metrics (e.g. `/metrics`), response time, error rate; alert on health/errors |

---

## Quick reference

- **Done**: Implemented in this repo.
- **In progress**: Partially implemented (e.g. client-side validation).
- **Planned**: Documented; implement in next phases (backend/auth, migrations, real-time, etc.).

See README for setup and API overview.
