# EventSphere KE — Product Blueprint

## Product statement
EventSphere KE is a full event command center for Kenya: one professional platform for planning, ticketing, M-Pesa payment tracking, QR check-in, vendor/budget control, live sports scoring, race timing, camera replay, AI reporting, and real-time multi-device operations.

## Core modules
1. Event setup by template: concert, wedding, fundraiser, race, football, school sports, conference, expo, church event, county event.
2. Ticketing: QR tickets, VIP/VVIP/table/vendor/media/staff/vehicle passes, offline gate sync.
3. Payments: manual M-Pesa code verification first, Daraja STK/C2B later, receipts, duplicate code detection.
4. Planning: tasks, vendors, budgets, approvals, run sheets, staff roles.
5. Gate app: Android scanner app with green/red/yellow feedback, offline mode, device logs.
6. Sports scoring: real-time scoreboard, match clock, goals/cards/substitutions, timestamped events and reports.
7. Race timing: bibs, starts, checkpoints, finish capture, rankings, camera proof, RFID integration later.
8. Camera/replay: phone/webcam/IP camera feeds, replay tagging, fast-forward, slow motion, clip export.
9. Edge Hub: local PC/mini-PC for cameras, offline validation, timing, scoreboard and cloud sync.
10. AI: fraud detection, crowd/queue alerts, report generation, sponsor reports and highlight suggestions.

## MVP sequence
Phase 1: ticketing, M-Pesa-ready flow, QR scanner, dashboard, planning, vendor/budget, reports.
Phase 2: live sports scoring and race timing.
Phase 3: video capture, replay tagging and public scoreboard displays.
Phase 4: AI assistant, Edge Hub, IP camera/RFID integrations.

## Revenue model
- Ticketing Pro: KSh 20,000–50,000/event
- Planner Pro: KSh 40,000–100,000/event
- Sports & Race Control: KSh 50,000–200,000/event
- Full Event Command Center: KSh 150,000–500,000+ depending on hardware/integrations

## Why it is unique
Most platforms sell tickets only. EventSphere combines planning, finance, ticket security, event-day operations, scoring, timing, cameras, replay and AI into one system designed for Kenyan event realities: M-Pesa, weak internet, phone-first staff, mixed venues, schools, churches, sports and county events.


## Functional MVP added
The prototype now includes `mvp.html` and `staff-app.html` as an offline-first demonstration of the product workflow. This is not just a mockup: it stores demo events, tickets, checks, scoring, race finishes and replay tags in browser localStorage and exports JSON for backup.

### Limitations of this MVP
- QR is represented by pass IDs / QR-style visual cards; real camera QR decoding should be handled by the native mobile app or scanner SDK.
- M-Pesa is manual-code/demo; production requires Safaricom Daraja credentials and secure backend callbacks.
- Timing uses device clock; production race timing should sync devices with Edge Hub/NTP and optionally RFID/chip timing.


## Full Multi-Sports Desk Upgrade
EventSphere KE now supports one sports desk for goal sports and indoor games: football/goal events, table tennis, chess, skating, pool/billiards, darts, volleyball, basketball, badminton, scrabble and custom indoor games. Results can be saved offline or synced to the backend through `/sports/game-results`, with replay tags created for key moments such as goals, set wins, checkmates, timed skating runs, penalties and final results.
