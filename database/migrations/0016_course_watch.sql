-- 0016_course_watch.sql — shared watch/learning surface support.
-- Timestamped lesson notes, basic lesson discussion and capability-checked
-- share tokens. All additive; existing content is untouched.

CREATE TABLE IF NOT EXISTS lesson_notes (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  time_sec INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_lesson_notes_user_lesson ON lesson_notes(auth_user_id, lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_notes_lesson ON lesson_notes(lesson_id);

CREATE TABLE IF NOT EXISTS lesson_discussions (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT '',
  lesson_id TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  deleted_at DATETIME
);
CREATE INDEX IF NOT EXISTS idx_lesson_discussions_lesson ON lesson_discussions(lesson_id, created_at);

CREATE TABLE IF NOT EXISTS lesson_shares (
  token TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  course_id INTEGER NOT NULL,
  lesson_id TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME
);
CREATE INDEX IF NOT EXISTS idx_lesson_shares_lesson ON lesson_shares(course_id, lesson_id);
