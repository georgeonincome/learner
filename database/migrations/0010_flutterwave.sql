-- 0010_flutterwave.sql — Flutterwave payment references on orders.
ALTER TABLE orders ADD COLUMN flutterwave_tx_ref TEXT;
ALTER TABLE orders ADD COLUMN flutterwave_transaction_id TEXT;
ALTER TABLE orders ADD COLUMN payment_reference TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_flw_tx_ref ON orders(flutterwave_tx_ref);
CREATE INDEX IF NOT EXISTS idx_orders_flw_transaction_id ON orders(flutterwave_transaction_id);
