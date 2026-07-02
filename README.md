# EventSphere KE Prototype

EventSphere KE is a proposed Kenya-ready event command center: web dashboard + phone app + edge hub for planning, ticketing, M-Pesa tracking, QR check-in, sports scoring, race timing, camera replay, AI reporting and live operations.

## What is included
- Static clickable PWA-style web prototype
- Command dashboard
- Planning/tasks/vendor/budget sections
- Ticketing + M-Pesa-ready workflow
- Phone gate scanner mock screen
- Sports scoring timestamp screen
- Race timing results screen
- Camera replay / Edge Hub concept
- AI assistant and integration architecture

## Open locally
```bash
cd /home/ongerabot/eventsphere-ke-prototype
python3 -m http.server 8088 --bind 127.0.0.1
```
Then open `http://127.0.0.1:8088`.

## Production build recommendation
- Web: Next.js + Tailwind/ShadCN
- Mobile: Flutter or React Native Android-first
- Backend: NestJS/Laravel + PostgreSQL + Redis + WebSockets
- Video/AI: Python FastAPI + OpenCV/YOLO later
- Payments: Safaricom Daraja with manual M-Pesa fallback
- Edge Hub: Windows/Linux app for local cameras, timing and offline sync


## New functional MVP screens
- `mvp.html` — offline working command center with events, tickets, M-Pesa records, check-in, scoring, race timing, replay tags and reports.
- `staff-app.html` — phone-first staff app for gate validation, score logging, finish timing and incident/replay tags.

These pages share the same browser localStorage dataset, so testing check-ins or timing from the staff app appears in the command center when refreshed.


## Production architecture pack
The `architecture/` folder now contains:
- `production-architecture.md` — full web/mobile/backend/Edge Hub/AI architecture.
- `database-schema.sql` — PostgreSQL schema for events, tickets, M-Pesa, check-ins, sports, race timing, cameras, replay tags and timeline.
- `openapi.yaml` — API contract for production endpoints.
- `realtime-events.md` — WebSocket event design.
- `edge-hub-protocol.md` — local venue PC/camera/timing protocol.
- `implementation-plan.md` — phased build plan.


## Backend-connected MVP
The web command center and phone staff app now include an API connector:
- `api-client.js` stores API settings in localStorage.
- `mvp.html` has a Backend Integration panel with `Use backend API`, API base URL, Save/Test API, and Sync Dashboard.
- `staff-app.html` has a Backend / Edge Hub connection panel for phone staff.
- If the backend is unavailable, all workflows fall back to offline localStorage.

Run backend locally:
```bash
cd /home/ongerabot/eventsphere-ke-backend
uvicorn app.main:app --host 127.0.0.1 --port 8010
```
Then open `mvp.html`, enable backend API, and use `http://127.0.0.1:8010`.

Integration smoke test:
```bash
cd /home/ongerabot/eventsphere-ke-prototype
API_BASE=http://127.0.0.1:8010 node integration-test.mjs
```
