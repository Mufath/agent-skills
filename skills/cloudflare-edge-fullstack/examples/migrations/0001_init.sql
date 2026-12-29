-- Illustrative sample migration for cloudflare-edge-fullstack D1 test harness
CREATE TABLE accounts (
  id TEXT PRIMARY KEY,
  email_hash TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TEXT NOT NULL
);

CREATE TABLE submissions (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TEXT NOT NULL
);

-- Enforce at most one active pending submission per account at the DB layer
CREATE UNIQUE INDEX idx_submissions_one_pending_per_account
  ON submissions(account_id)
  WHERE status = 'pending';
