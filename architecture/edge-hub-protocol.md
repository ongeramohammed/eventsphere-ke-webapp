# EventSphere Edge Hub Protocol

## Purpose
Edge Hub is the local venue reliability layer. It runs on a Windows/Linux laptop or mini-PC and keeps EventSphere operating even with weak internet.

## Responsibilities
1. Download event snapshot: tickets, staff roles, schedules, race bibs, teams, camera configuration.
2. Provide LAN API for staff devices.
3. Validate tickets locally using signed QR/pass codes.
4. Sync queued actions to cloud when online.
5. Capture camera streams from RTSP/USB/phone cameras.
6. Overlay synchronized venue time on video recordings.
7. Serve public scoreboard/leaderboard display on local network.
8. Connect optional RFID/barcode scanners and receipt printers.

## Local REST endpoints
- `GET /health` — Edge Hub status.
- `POST /sync/pull` — pull latest event snapshot.
- `POST /sync/push` — push queued local actions.
- `POST /checkins/validate` — validate pass locally.
- `POST /race/capture` — capture local official timestamp.
- `POST /sports/match-events` — log goal/card locally.
- `POST /cameras/register` — add camera stream.
- `POST /replay/tags` — tag camera moment.
- `GET /display/scoreboard` — local public display.
- `GET /display/race-leaderboard` — local race display.

## Device time sync
1. Staff app pings Edge Hub: `clientSentAt`.
2. Edge replies: `hubTime`, `clientSentAt`.
3. Staff app estimates offset and stores it.
4. Every official timestamp sends both `device_time` and `estimated_hub_time`.

## Camera recording strategy
- MVP: phone camera uploads video after capture.
- Venue mode: Edge Hub records RTSP/USB streams in rolling segments.
- Replay tags reference camera ID + video time + pre/post roll.
- Clip worker exports 10 seconds before and after official event.

## Hardware support roadmap
- V1: Android phones, laptops, USB webcams.
- V2: IP cameras/RTSP, barcode scanners, thermal printers.
- V3: RFID timing mats/readers.
- V4: turnstiles, LED boards, drones, biometric staff check-in.
