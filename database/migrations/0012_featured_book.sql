-- 0012_featured_book.sql — The reference /books card with product id 50150 was
-- catalogued as a draft slot. Publish it so its legacy checkout link resolves
-- and free access can be granted by the cart/entitlement engine.
UPDATE books SET status = 'published' WHERE id = 50150 OR slug = 'featured-book-50150';
