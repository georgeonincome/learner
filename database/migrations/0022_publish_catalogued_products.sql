-- Captured products that have a full curriculum and a real price were left in
-- draft, so their detail pages and checkout CTAs returned 404. Publish only the
-- catalogue entries that actually have content. Empty drafts stay unpublished.
UPDATE courses
   SET status = 'published'
 WHERE status = 'draft'
   AND id IN (4885, 10199, 10317, 23197, 41634, 49070, 49186)
   AND (
     EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = courses.id)
     OR json_array_length(COALESCE(bundle_course_ids, '[]')) > 0
   );
