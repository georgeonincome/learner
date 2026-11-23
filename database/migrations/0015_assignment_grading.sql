-- 0015_assignment_grading.sql — additive grading workflow for assignment submissions.
-- Existing columns (id, uid, lesson_id, file_media_id, text, grade, feedback,
-- status, created_at) and all existing rows are preserved unchanged in meaning.
-- A submission is now one attempt; multiple attempts are retained for a
-- (uid, lesson_id) pair via the `attempt` counter + unique index below.

ALTER TABLE assignment_submissions ADD COLUMN updated_at DATETIME;
ALTER TABLE assignment_submissions ADD COLUMN graded_by TEXT;
ALTER TABLE assignment_submissions ADD COLUMN graded_at DATETIME;
ALTER TABLE assignment_submissions ADD COLUMN released INTEGER NOT NULL DEFAULT 0;
ALTER TABLE assignment_submissions ADD COLUMN resubmit_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE assignment_submissions ADD COLUMN attempt INTEGER NOT NULL DEFAULT 1;

-- Pre-existing duplicate rows for the same student/lesson all defaulted to
-- attempt = 1. Number them in insertion order so the unique index can be
-- created without deleting or rewriting any row. Rows without duplicates are
-- untouched and keep attempt = 1.
UPDATE assignment_submissions
SET attempt = (
  SELECT COUNT(*) FROM assignment_submissions AS b
  WHERE b.uid = assignment_submissions.uid
    AND b.lesson_id = assignment_submissions.lesson_id
    AND b.rowid <= assignment_submissions.rowid
)
WHERE EXISTS (
  SELECT 1 FROM assignment_submissions AS b
  WHERE b.uid = assignment_submissions.uid
    AND b.lesson_id = assignment_submissions.lesson_id
    AND b.rowid <> assignment_submissions.rowid
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_assignment_submissions_attempt
  ON assignment_submissions(uid, lesson_id, attempt);
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_status
  ON assignment_submissions(status, created_at);
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_lesson
  ON assignment_submissions(lesson_id);
