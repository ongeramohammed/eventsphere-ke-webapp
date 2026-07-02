# EventSphere KE Production Architecture

## Goal
Build a professional Kenyan event operating system that combines web command center, Android/iOS staff app, Edge Hub, M-Pesa, real-time dashboards, sports scoring, race timing, camera replay, AI reporting, and third-party integrations.

## Core principle
Every operational action is recorded as an immutable timestamped event in the `event_timeline` table. Tickets, check-ins, goals, finish-line captures, camera tags, payment callbacks, staff tasks, vendor updates and incidents all become timeline records. This powers live dashboards, replays, audit trails, fraud detection and AI reports.

## Production components

### 1. Web Command Center
- Next.js/React dashboard for owners, managers, finance, scoring officials, security and media teams.
- Uses WebSockets for live updates.
- Runs on laptop/desktop/tablet.
- Supports public displays: scoreboard, race leaderboard, conference agenda, sponsor wall.

### 2. Mobile Staff App
- Flutter or React Native, Android first.
- Modes: gate scanner, scorer, race timekeeper, camera operator, incident reporter, vendor/staff task app.
- Offline-first local queue; syncs to backend or Edge Hub.
- Uses camera for QR scanning and optional video capture.

### 3. Backend API
- NestJS or Laravel API.
- PostgreSQL for durable data.
- Redis for WebSockets, queues and cache.
- Object storage for ticket QR images, video clips, certificates and reports.
- Background workers for PDF generation, WhatsApp/SMS sending, AI reports and video processing.

### 4. EventSphere Edge Hub
- Laptop/mini-PC app at venue.
- Keeps working when internet is weak.
- Handles local ticket validation snapshot, camera streams, local timing, scoreboard output and sync replay.
- Connects to IP cameras/RTSP, USB webcams, phones, RFID readers, barcode scanners, printers and public displays.

### 5. AI Services
- Python FastAPI service for AI reports, anomaly detection, fraud scoring and video intelligence.
- OpenCV/YOLO later for finish-line detection, crowd estimates and highlight suggestions.
- Human confirmation remains required for official race/sports decisions.

## Real-time architecture
1. Staff app sends command: `ticket.scan.request`, `race.finish.capture`, `match.goal.log`.
2. API validates permission, data and event state.
3. API writes canonical record and `event_timeline` entry in PostgreSQL.
4. API publishes WebSocket event through Redis.
5. Dashboards, public displays and Edge Hub update instantly.
6. Background workers generate receipts, clips, reports or notifications.

## Offline mode
- Mobile app stores actions in local SQLite queue with device clock + monotonic sequence number.
- Edge Hub can serve as local sync authority at the venue.
- When network returns, queued actions sync with conflict rules:
  - Duplicate ticket scan: first accepted scan wins, later scans flagged.
  - Race finish: official timekeeper role wins; assistant captures become review evidence.
  - Match scoring: scorer role writes official event; camera/media tags are supporting evidence.

## Time accuracy strategy
- MVP: device timestamp to milliseconds.
- Production standard: Edge Hub NTP time source; all devices sync offset periodically.
- Professional race mode: RFID/chip timing readers + finish-line camera proof + human confirmation.
- Every timestamp stores: server time, device time, device offset, monotonic sequence and official confirmation status.

## Security
- Role-based permissions by event.
- Device registration and revocation.
- PIN/biometric staff login on mobile.
- Audit trail for every action.
- M-Pesa callback signature verification.
- QR pass signing to prevent fake tickets.
- Encrypted backups and least-privilege database access.

## Kenya-ready integrations
- Safaricom Daraja STK Push and C2B callback.
- Manual M-Pesa code fallback.
- SMS providers: Africa's Talking or Twilio.
- WhatsApp Business API.
- Google Maps venue directions.
- Email receipts/certificates.
- KRA/eTIMS readiness for future invoice compliance where applicable.
