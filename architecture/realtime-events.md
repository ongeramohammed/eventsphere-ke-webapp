# EventSphere KE Realtime Events

Transport: WebSocket authenticated by JWT. Edge Hub can also expose a local WebSocket for venue LAN.

## Channel naming
- `org:{organizationId}` — organization-wide updates.
- `event:{eventId}` — event command dashboard.
- `event:{eventId}:gates` — gate scanners and security.
- `event:{eventId}:scoreboard` — public sports display.
- `event:{eventId}:race` — timing and leaderboard.
- `event:{eventId}:media` — cameras, replay tags, highlight jobs.

## Event envelope
```json
{
  "id": "uuid",
  "type": "ticket.checked_in",
  "eventId": "uuid",
  "serverTime": "2026-07-01T20:24:31.245Z",
  "deviceId": "uuid",
  "actorUserId": "uuid",
  "payload": {},
  "signature": "hmac"
}
```

## Core event types
- `ticket.created`
- `ticket.payment_confirmed`
- `ticket.scan_valid`
- `ticket.scan_duplicate`
- `ticket.scan_invalid`
- `gate.queue_warning`
- `match.clock_started`
- `match.goal_logged`
- `match.card_logged`
- `match.substitution_logged`
- `race.started`
- `race.checkpoint_captured`
- `race.finish_captured`
- `race.result_confirmed`
- `camera.connected`
- `camera.disconnected`
- `replay.tag_created`
- `replay.clip_ready`
- `incident.created`
- `ai.alert_created`
- `ai.report_ready`
- `edge_hub.online`
- `edge_hub.offline`
- `device.sync_completed`

## Duplicate and conflict rules
- Gate check-in: first valid check-in wins; duplicates are recorded as fraud/audit events.
- Payments: provider + M-Pesa code must be unique; reused code is suspicious.
- Race finish: multiple captures for same bib/checkpoint enter review queue unless one is official source.
- Replay tags are never destructive; they can be attached to official match/race records.
