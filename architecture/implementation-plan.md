# EventSphere KE Implementation Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Turn EventSphere KE from offline MVP into a production-ready web + mobile + Edge Hub platform for Kenyan events.

**Architecture:** Next.js web dashboard, mobile staff app, backend API, PostgreSQL, Redis/WebSockets, Edge Hub for offline/camera/timing reliability, and AI/video workers for reports and replay intelligence.

**Tech Stack:** Next.js, Tailwind/ShadCN, Flutter or React Native, NestJS or Laravel, PostgreSQL, Redis, WebSockets, Safaricom Daraja, Python FastAPI/OpenCV, Docker.

---

## Phase 1 — Backend foundation

### Task 1: Create backend project skeleton
**Objective:** Start API service with health route, env config and tests.
**Files:** `backend/package.json`, `backend/src/main.ts`, `backend/src/health/health.controller.ts`, `backend/test/health.spec.ts`
**Verify:** `npm test` passes and `GET /health` returns `{ "ok": true }`.

### Task 2: Add PostgreSQL migrations
**Objective:** Apply the schema in `architecture/database-schema.sql`.
**Files:** `backend/migrations/001_initial_schema.sql`
**Verify:** migration runs on empty database and all core tables exist.

### Task 3: Add authentication and event roles
**Objective:** Support organization users, login, JWT and event roles.
**Files:** `backend/src/auth/*`, `backend/src/roles/*`
**Verify:** owner can create event; gate user cannot access finance endpoints.

## Phase 2 — Ticketing and M-Pesa

### Task 4: Create event and ticket APIs
**Objective:** Create events, ticket types and signed QR pass codes.
**Files:** `backend/src/events/*`, `backend/src/tickets/*`
**Verify:** ticket creation returns unique `pass_code` and signed QR payload.

### Task 5: Add manual M-Pesa verification
**Objective:** Record manual M-Pesa codes and prevent duplicates.
**Files:** `backend/src/payments/*`
**Verify:** same M-Pesa code cannot be reused for another ticket.

### Task 6: Add Daraja integration shell
**Objective:** Add STK Push and callback endpoints without exposing secrets.
**Files:** `backend/src/integrations/mpesa/*`
**Verify:** callbacks update payment status in test fixtures.

## Phase 3 — Mobile staff workflows

### Task 7: Build scanner app login and event snapshot
**Objective:** Staff device downloads event tickets/roles for offline use.
**Files:** `mobile/src/auth/*`, `mobile/src/sync/*`
**Verify:** gate staff can open scanner with offline ticket snapshot.

### Task 8: Implement QR check-in with offline queue
**Objective:** Scan QR, validate local snapshot, queue sync action.
**Files:** `mobile/src/scanner/*`
**Verify:** duplicate check-in is blocked locally and flagged on sync.

## Phase 4 — Sports and race timing

### Task 9: Implement match clock and score events
**Objective:** Record goals/cards/substitutions with exact match clock milliseconds.
**Files:** `backend/src/sports/*`, `web/src/scoreboard/*`, `mobile/src/scoring/*`
**Verify:** public scoreboard updates by WebSocket within 1 second.

### Task 10: Implement race finish capture
**Objective:** Capture bib finish/checkpoint timestamps with source/device metadata.
**Files:** `backend/src/race/*`, `mobile/src/timing/*`, `web/src/race/*`
**Verify:** leaderboard sorts by official time and disputed duplicates enter review queue.

## Phase 5 — Edge Hub and cameras

### Task 11: Build Edge Hub health and sync service
**Objective:** Local app can pull snapshots and push queued actions.
**Files:** `edge-hub/src/server.ts`, `edge-hub/src/sync.ts`
**Verify:** staff app can validate tickets through Edge Hub while cloud is offline.

### Task 12: Add camera stream registry and replay tags
**Objective:** Register cameras and attach replay tags to match/race events.
**Files:** `edge-hub/src/cameras/*`, `backend/src/replay/*`, `web/src/replay/*`
**Verify:** goal replay tag produces a clip window request: 10s before, 10s after.

## Phase 6 — AI and reporting

### Task 13: Add AI report worker
**Objective:** Generate event summary, finance report, incident report and sponsor report.
**Files:** `ai-service/src/reports.py`, `backend/src/ai/*`
**Verify:** completed event returns report draft from timeline data.

### Task 14: Add fraud and anomaly detection
**Objective:** Flag duplicate scans, reused M-Pesa codes, abnormal refunds and disputed finish captures.
**Files:** `ai-service/src/fraud.py`, `backend/src/alerts/*`
**Verify:** seeded fraud scenarios create `ai.alert_created` events.

## Launch MVP scope
For first paid clients, launch with:
- Event creation
- Ticketing and manual M-Pesa tracking
- QR scanner mobile app
- Gate dashboard
- Reports
- Sports scoring/race timing as paid add-ons

## Acceptance criteria
- Works on Android phones and laptop dashboard.
- Can run check-in offline and sync later.
- Prevents duplicate tickets and duplicate payment codes.
- Captures match/race timestamps with source metadata.
- Provides audit trail and exportable reports.
- Designed for Kenyan venues, M-Pesa and weak-internet conditions.
