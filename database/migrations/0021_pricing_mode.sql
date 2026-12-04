-- 0021_pricing_mode.sql
-- Pricing modes (paid / free / pay-what-you-want) + per-item custom amounts.
--
-- `prices.price_type` is a TEXT column, so the new 'PWYW' value needs no DDL.
-- `min_price` is the optional floor for a pay-what-you-want price (0 = any
-- amount, including $0). `cart_items.custom_amount` stores the amount a shopper
-- chose for a pay-what-you-want item in the cart.

ALTER TABLE prices ADD COLUMN min_price REAL NOT NULL DEFAULT 0;
ALTER TABLE cart_items ADD COLUMN custom_amount REAL;

-- Default in-app notification copy for the events wired into the commerce and
-- enrolment journeys, so notifyFromTemplate() always has real subject/body text.
INSERT OR IGNORE INTO notification_templates (slug, subject, body, channel) VALUES
  ('purchase',   'Your purchase is confirmed', 'Hi {{name}}, your payment for {{item}} was successful. Your access is now active in your dashboard.', 'in_app'),
  ('enrollment', 'You are enrolled',           'Hi {{name}}, you are now enrolled in {{course}}. Start learning from your dashboard.', 'in_app'),
  ('free_claim', 'Your free item is ready',    'Hi {{name}}, {{item}} has been added to your library at no cost.', 'in_app');