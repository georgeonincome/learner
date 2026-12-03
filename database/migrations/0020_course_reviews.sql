-- Course reviews submitted from the reader completion popup.
-- One review per (learner, course); updated when the learner submits again.
CREATE TABLE IF NOT EXISTS course_reviews (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  course_id INTEGER NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body TEXT NOT NULL DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_course_reviews_user_course
  ON course_reviews(auth_user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_course_reviews_course ON course_reviews(course_id);
