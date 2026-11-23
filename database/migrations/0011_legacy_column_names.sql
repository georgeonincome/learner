-- 0011_legacy_column_names.sql — Remove Stripe terminology from active schema.
-- These columns are retained for historical data but renamed to gateway-neutral
-- names so the running application contains no third-party payment naming.
ALTER TABLE orders RENAME COLUMN stripe_session_id TO legacy_payment_session_id;
ALTER TABLE memberships RENAME COLUMN stripe_subscription_id TO flutterwave_transaction_id;
ALTER TABLE prices RENAME COLUMN stripe_price_id TO gateway_price_id;
