CREATE TABLE leads (
  id TEXT PRIMARY KEY, created_at TEXT, name TEXT, phone TEXT, email TEXT,
  postal_code TEXT, project_type TEXT, lang TEXT, source TEXT,
  status TEXT, consent_at TEXT, consent_text_version TEXT, notes TEXT
);
CREATE TABLE photos (
  id TEXT PRIMARY KEY, lead_id TEXT, r2_key TEXT, kind TEXT,
  created_at TEXT, expires_at TEXT, training_consent INTEGER DEFAULT 0
);
CREATE TABLE estimates (
  id TEXT PRIMARY KEY, lead_id TEXT, created_at TEXT, pricing_version TEXT,
  input_json TEXT, assessment_json TEXT, range_min REAL, range_max REAL,
  confidence REAL, show_price INTEGER, flags_json TEXT
);
CREATE TABLE quotes (
  id TEXT PRIMARY KEY, lead_id TEXT, number TEXT UNIQUE, issued_at TEXT,
  total REAL, valid_until TEXT, status TEXT, pdf_r2_key TEXT, items_json TEXT
);
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT, session_token TEXT,
  lead_id TEXT, type TEXT, payload_json TEXT
);

CREATE INDEX idx_photos_lead_id ON photos(lead_id);
CREATE INDEX idx_photos_expires_at ON photos(expires_at);
CREATE INDEX idx_estimates_lead_id ON estimates(lead_id);
CREATE INDEX idx_quotes_lead_id ON quotes(lead_id);
CREATE INDEX idx_events_session_token ON events(session_token);
CREATE INDEX idx_events_type ON events(type);
CREATE INDEX idx_events_ts ON events(ts);
