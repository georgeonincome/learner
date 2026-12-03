-- 0019_community_full.sql
-- Full community feature set: pinned posts, announcements, and post reports
-- for moderation. Extends the existing community_* tables.

ALTER TABLE community_posts ADD COLUMN is_pinned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE community_posts ADD COLUMN is_announcement INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_community_posts_pinned ON community_posts(space_id, is_pinned);

-- Reports against a post, resolved by a moderator/admin.
CREATE TABLE IF NOT EXISTS community_reports (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  space_id INTEGER NOT NULL,
  reporter_uid TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',        -- open | resolved | dismissed
  action TEXT NOT NULL DEFAULT '',            -- removed | kept
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  resolved_by TEXT,
  resolved_at DATETIME
);
CREATE INDEX IF NOT EXISTS idx_community_reports_status ON community_reports(status);
CREATE INDEX IF NOT EXISTS idx_community_reports_space ON community_reports(space_id);
CREATE INDEX IF NOT EXISTS idx_community_reports_post ON community_reports(post_id);