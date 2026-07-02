# EventSphere KE Webapp

Professional Kenyan event command-center webapp with phone staff mode, offline fallback, backend/Edge Hub URL configuration, realtime WebSocket-ready client, ticketing, gate check-ins, sports scoring, multi-sport results, race timing, and replay/incident tags.

## Live app pages

- `index.html` — product landing/dashboard concept
- `mvp.html` — functional web command center
- `staff-app.html` — phone staff app mode

## Backend note

GitHub Pages hosts the static frontend. The backend/API is optional and can be run separately from the full production-stage bundle. In the app, set Backend API URL to your deployed API or local Edge Hub, for example `http://127.0.0.1:8010`.
