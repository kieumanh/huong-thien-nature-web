CREATE TABLE IF NOT EXISTS article_comments (
  sequence INTEGER PRIMARY KEY,
  id TEXT UNIQUE NOT NULL,
  article_slug TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('vi', 'en')),
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'deleted')),
  created_at INTEGER NOT NULL,
  reply_body TEXT,
  reply_at INTEGER,
  notification_due_at INTEGER,
  notification_attempts INTEGER NOT NULL DEFAULT 0,
  notification_email_id TEXT,
  CHECK ((reply_body IS NULL) = (reply_at IS NULL)),
  CHECK (reply_body IS NULL OR status = 'approved')
);

CREATE INDEX IF NOT EXISTS article_comments_public
  ON article_comments (article_slug, language, sequence DESC) WHERE status = 'approved';

CREATE INDEX IF NOT EXISTS article_comments_notification_queue
  ON article_comments (notification_due_at) WHERE status = 'pending' AND notification_due_at IS NOT NULL;
