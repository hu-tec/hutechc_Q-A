CREATE TABLE IF NOT EXISTS qa_posts (
  id SERIAL PRIMARY KEY,
  category_big TEXT NOT NULL,
  category_mid TEXT NOT NULL,
  category_small TEXT NOT NULL,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  content TEXT NOT NULL,
  answer TEXT,
  answered_by TEXT,
  answered_at TIMESTAMPTZ,
  attachments JSONB NOT NULL DEFAULT '[]',
  views INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
