-- 0014_community_members.sql — DB-backed community membership records.
-- Additive only: existing spaces, posts, users and entitlements are untouched.
-- One active membership per (space, user); a user who leaves keeps a single
-- row with status='inactive' so re-joining is an update, not a duplicate.
CREATE TABLE IF NOT EXISTS community_members (
  id TEXT PRIMARY KEY,
  space_id INTEGER NOT NULL,
  auth_user_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'active',
  joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(space_id, auth_user_id)
);

CREATE INDEX IF NOT EXISTS idx_community_members_space ON community_members(space_id, status);
CREATE INDEX IF NOT EXISTS idx_community_members_user ON community_members(auth_user_id, status);
CREATE INDEX IF NOT EXISTS idx_community_members_status ON community_members(status);
