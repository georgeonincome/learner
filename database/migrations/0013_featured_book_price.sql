-- 0013_featured_book_price.sql — Product 50150 (legacy /books checkout link)
-- had either no row at all on a fresh seed, or a book row with no `prices` row.
-- Without a price the cart treated it as free by accident and single-item
-- checkout could not resolve it deterministically. Insert the placeholder and
-- give it an explicit FREE price. Existing content is never overwritten.
INSERT INTO books (id, slug, title, author, category, description, format, pages, preview_chapters, access, chapters, status)
SELECT 50150, 'featured-book-50150', 'Guide 05 — A Practical Guide', 'Lena Editorial Team', 'Books',
       'Original sample book content for Guide 05. Replace the chapters in the CMS.',
       'ebook', 100, 1, 'free', '[]', 'published'
WHERE NOT EXISTS (SELECT 1 FROM books WHERE id = 50150);

INSERT INTO prices (id, entity_type, entity_id, currency, price, price_type, is_default, tiers)
SELECT (SELECT COALESCE(MAX(id), 0) + 1 FROM prices), 'book', 50150, 'USD', 0, 'FREE', 1, '[]'
WHERE NOT EXISTS (SELECT 1 FROM prices WHERE entity_type = 'book' AND entity_id = 50150);

UPDATE books SET access = 'free', status = 'published' WHERE id = 50150 AND access <> 'free';
