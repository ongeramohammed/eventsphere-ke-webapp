-- EventSphere KE PostgreSQL Production Schema v1
-- Enable extensions in production:
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'KE',
  owner_name TEXT,
  owner_phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id),
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  password_hash TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id),
  name TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('concert','conference','wedding','church_fundraiser','school_sports','football','race','expo','county_event','other')),
  venue_name TEXT,
  venue_lat NUMERIC(10,7),
  venue_lng NUMERIC(10,7),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  timezone TEXT NOT NULL DEFAULT 'Africa/Nairobi',
  status TEXT NOT NULL DEFAULT 'draft',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE event_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  role TEXT NOT NULL CHECK (role IN ('owner','manager','finance','gate','security','scorer','timekeeper','camera','vendor_manager','media','viewer')),
  permissions JSONB NOT NULL DEFAULT '{}',
  UNIQUE(event_id, user_id, role)
);

CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  device_type TEXT NOT NULL CHECK (device_type IN ('android_phone','ios_phone','web_browser','edge_hub','ip_camera','usb_camera','rfid_reader','printer','display')),
  device_key_hash TEXT,
  last_seen_at TIMESTAMPTZ,
  time_offset_ms INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE ticket_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'KES',
  capacity INTEGER,
  benefits JSONB NOT NULL DEFAULT '{}',
  sales_open_at TIMESTAMPTZ,
  sales_close_at TIMESTAMPTZ
);

CREATE TABLE tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  ticket_type_id UUID REFERENCES ticket_types(id),
  pass_code TEXT NOT NULL UNIQUE,
  guest_name TEXT NOT NULL,
  guest_phone TEXT,
  guest_email TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','complimentary','cancelled','refunded')),
  qr_signature TEXT NOT NULL,
  seat_label TEXT,
  table_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  ticket_id UUID REFERENCES tickets(id),
  provider TEXT NOT NULL CHECK (provider IN ('mpesa_stk','mpesa_c2b','manual_mpesa','cash','bank','card','complimentary')),
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'KES',
  mpesa_code TEXT,
  payer_phone TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','failed','reversed','refunded')),
  raw_payload JSONB NOT NULL DEFAULT '{}',
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(provider, mpesa_code)
);

CREATE TABLE checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  ticket_id UUID NOT NULL REFERENCES tickets(id),
  gate_name TEXT NOT NULL,
  device_id UUID REFERENCES devices(id),
  scanned_by UUID REFERENCES users(id),
  result TEXT NOT NULL CHECK (result IN ('valid','duplicate','invalid','wrong_gate','payment_pending')),
  server_time TIMESTAMPTZ NOT NULL DEFAULT now(),
  device_time TIMESTAMPTZ,
  evidence JSONB NOT NULL DEFAULT '{}'
);

CREATE TABLE match_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  sport TEXT NOT NULL DEFAULT 'football',
  match_clock_ms INTEGER NOT NULL,
  event_kind TEXT NOT NULL CHECK (event_kind IN ('goal','yellow_card','red_card','substitution','penalty','timeout','foul','period_start','period_end')),
  team_name TEXT,
  player_name TEXT,
  assist_player_name TEXT,
  notes TEXT,
  official BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE race_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  bib_number TEXT NOT NULL,
  participant_name TEXT,
  category TEXT,
  checkpoint_name TEXT NOT NULL DEFAULT 'finish',
  official_time_ms BIGINT,
  server_time TIMESTAMPTZ NOT NULL DEFAULT now(),
  device_time TIMESTAMPTZ,
  device_offset_ms INTEGER DEFAULT 0,
  source TEXT NOT NULL CHECK (source IN ('manual_phone','edge_hub','rfid','camera_ai','import')),
  confirmation_status TEXT NOT NULL DEFAULT 'pending' CHECK (confirmation_status IN ('pending','confirmed','disputed','disqualified')),
  evidence JSONB NOT NULL DEFAULT '{}',
  UNIQUE(event_id, bib_number, checkpoint_name, source, server_time)
);

CREATE TABLE cameras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  device_id UUID REFERENCES devices(id),
  name TEXT NOT NULL,
  stream_url TEXT,
  camera_role TEXT CHECK (camera_role IN ('main_stage','finish_line','goal_line','gate','crowd','security','mobile')),
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE replay_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  camera_id UUID REFERENCES cameras(id),
  linked_match_event_id UUID REFERENCES match_events(id),
  linked_race_result_id UUID REFERENCES race_results(id),
  tag_kind TEXT NOT NULL,
  video_time_ms BIGINT,
  pre_roll_ms INTEGER NOT NULL DEFAULT 10000,
  post_roll_ms INTEGER NOT NULL DEFAULT 10000,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE event_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES users(id),
  device_id UUID REFERENCES devices(id),
  timeline_type TEXT NOT NULL,
  entity_table TEXT,
  entity_id UUID,
  official_time TIMESTAMPTZ NOT NULL DEFAULT now(),
  device_time TIMESTAMPTZ,
  payload JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tickets_event_status ON tickets(event_id, status);
CREATE INDEX idx_checkins_event_time ON checkins(event_id, server_time DESC);
CREATE INDEX idx_match_events_event_clock ON match_events(event_id, match_clock_ms);
CREATE INDEX idx_race_results_event_category ON race_results(event_id, category, official_time_ms);
CREATE INDEX idx_timeline_event_time ON event_timeline(event_id, official_time DESC);


-- Multi-sport / indoor games / board games / skating results
CREATE TABLE sport_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    sport_type TEXT NOT NULL, -- football, table_tennis, chess, skating, pool, darts, volleyball, etc.
    game_name TEXT NOT NULL,
    competitor_a TEXT NOT NULL,
    competitor_b TEXT,
    score_a NUMERIC DEFAULT 0,
    score_b NUMERIC DEFAULT 0,
    set_number INTEGER,
    result_kind TEXT NOT NULL, -- goal_sport, set_score, checkmate, timed_run, foul_penalty, final_result
    clock_ms BIGINT,
    status TEXT NOT NULL DEFAULT 'live',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
