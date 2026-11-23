-- 0008_account_status.sql — account suspension / deletion workflow support.
ALTER TABLE profiles ADD COLUMN account_status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE profiles ADD COLUMN deleted_at DATETIME;
CREATE INDEX IF NOT EXISTS idx_profiles_account_status ON profiles(account_status);
