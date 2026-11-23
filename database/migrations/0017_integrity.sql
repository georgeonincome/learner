-- 0017_integrity.sql — production-readiness data integrity fixes.
-- Additive where possible; the orders rebuild preserves every existing row.
PRAGMA foreign_keys=OFF;

-- 1. Orders: allow repeat purchases. The UNIQUE(idempotency_key) constraint made a
--    second purchase of the same item impossible once the first order settled.
--    Also add explicit lifecycle timestamps for pending/failed/cancelled orders.
DROP TABLE IF EXISTS orders_integrity_new;
CREATE TABLE IF NOT EXISTS orders_integrity_new (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  legacy_payment_session_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending',
  total INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'usd',
  idempotency_key TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  paid_at DATETIME,
  entity_type TEXT,
  entity_id INTEGER,
  price_id INTEGER,
  coupon_code TEXT,
  receipt_sent INTEGER NOT NULL DEFAULT 0,
  payment_intent_id TEXT,
  flutterwave_tx_ref TEXT,
  flutterwave_transaction_id TEXT,
  payment_reference TEXT,
  expires_at DATETIME,
  cancelled_at DATETIME,
  failure_reason TEXT
);
INSERT INTO orders_integrity_new
  (id, auth_user_id, legacy_payment_session_id, status, total, currency, idempotency_key,
   created_at, paid_at, entity_type, entity_id, price_id, coupon_code, receipt_sent,
   payment_intent_id, flutterwave_tx_ref, flutterwave_transaction_id, payment_reference)
SELECT
  id, auth_user_id, legacy_payment_session_id, status, total, currency, idempotency_key,
  created_at, paid_at, entity_type, entity_id, price_id, coupon_code, receipt_sent,
  payment_intent_id, flutterwave_tx_ref, flutterwave_transaction_id, payment_reference
FROM orders;
DROP TABLE orders;
ALTER TABLE orders_integrity_new RENAME TO orders;
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_idempotency ON orders(idempotency_key);
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_flw_tx_ref ON orders(flutterwave_tx_ref);
CREATE INDEX IF NOT EXISTS idx_orders_flw_transaction_id ON orders(flutterwave_transaction_id);
CREATE INDEX IF NOT EXISTS idx_orders_payment_intent ON orders(payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_orders_expires ON orders(expires_at);

-- 2. Prices: only one default per (entity, currency). Preserve every row by
--    demoting excess defaults rather than deleting them.
UPDATE prices SET is_default = 0
WHERE is_default = 1 AND id NOT IN (
  SELECT MIN(id) FROM prices WHERE is_default = 1 GROUP BY entity_type, entity_id, currency
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_prices_one_default
  ON prices(entity_type, entity_id, currency) WHERE is_default = 1;

-- 3. Declare the runtime-created reading progress table in the migration set.
CREATE TABLE IF NOT EXISTS book_progress (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  chapter_index INTEGER NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_book_progress_user_book_chapter
  ON book_progress(auth_user_id, book_id, chapter_index);

-- 4. Normalise inconsistent assignment rows without destroying attempt history.
UPDATE assignment_submissions SET status = 'graded'
WHERE grade IS NOT NULL AND status <> 'graded';
PRAGMA foreign_keys=ON;
