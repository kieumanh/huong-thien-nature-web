CREATE TABLE IF NOT EXISTS enquiry_events (
  id TEXT PRIMARY KEY,
  step TEXT NOT NULL CHECK (step IN ('view', 'channel', 'accepted', 'confirmed')),
  offer TEXT NOT NULL CHECK (offer IN ('tarot', 'golden-frequency', 'shop')),
  channel TEXT CHECK (channel IN ('form', 'zalo', 'phone', 'email')),
  occurred_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS enquiry_events_period ON enquiry_events(occurred_at, offer, step);
