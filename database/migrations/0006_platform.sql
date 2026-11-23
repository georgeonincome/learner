-- 0006_platform.sql — Platform completion migration.
-- Adds granular RBAC, notifications, reading-state persistence, unified
-- entitlements, login history, support requests and analytics support tables.
-- All statements are idempotent-safe (IF NOT EXISTS / INSERT OR IGNORE).

-- ---------- Role-based access control ----------
CREATE TABLE IF NOT EXISTS roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_system INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS user_roles (
  auth_user_id TEXT NOT NULL,
  role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  granted_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (auth_user_id, role_id)
);
CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(auth_user_id);

-- ---------- Login / security history ----------
CREATE TABLE IF NOT EXISTS login_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  auth_user_id TEXT NOT NULL,
  ip TEXT,
  user_agent TEXT,
  success INTEGER NOT NULL DEFAULT 1,
  occurred_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_login_history_user ON login_history(auth_user_id, occurred_at);

-- ---------- Notifications & announcements ----------
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'system',
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL DEFAULT '{}',
  read_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(auth_user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(auth_user_id, read_at);

CREATE TABLE IF NOT EXISTS notification_templates (
  slug TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  channel TEXT NOT NULL DEFAULT 'in_app',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  audience TEXT NOT NULL DEFAULT 'all',
  author TEXT NOT NULL DEFAULT 'system',
  published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ---------- Unified entitlements ----------
CREATE TABLE IF NOT EXISTS entitlements (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id INTEGER NOT NULL,
  source TEXT NOT NULL DEFAULT 'assignment',
  source_ref TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  starts_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ends_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_entitlements_unique ON entitlements(auth_user_id, entity_type, entity_id, source);
CREATE INDEX IF NOT EXISTS idx_entitlements_user ON entitlements(auth_user_id);

CREATE TABLE IF NOT EXISTS membership_tier_entitlements (
  tier_id INTEGER NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id INTEGER NOT NULL,
  PRIMARY KEY (tier_id, entity_type, entity_id)
);

-- ---------- Reading engine persistence ----------
CREATE TABLE IF NOT EXISTS bookmarks (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  chapter_index INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0,
  label TEXT NOT NULL DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_book ON bookmarks(auth_user_id, book_id);

CREATE TABLE IF NOT EXISTS highlights (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  chapter_index INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT 'yellow',
  range_start INTEGER NOT NULL DEFAULT 0,
  range_end INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_highlights_user_book ON highlights(auth_user_id, book_id);

CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  chapter_index INTEGER NOT NULL DEFAULT 0,
  content TEXT NOT NULL DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_notes_user_book ON notes(auth_user_id, book_id);

CREATE TABLE IF NOT EXISTS reading_sessions (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  chapter_index INTEGER NOT NULL DEFAULT 0,
  started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ended_at DATETIME,
  seconds INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_reading_sessions_user ON reading_sessions(auth_user_id, started_at);

CREATE TABLE IF NOT EXISTS reading_preferences (
  auth_user_id TEXT PRIMARY KEY,
  font_size INTEGER NOT NULL DEFAULT 18,
  reading_width INTEGER NOT NULL DEFAULT 760,
  line_height REAL NOT NULL DEFAULT 1.7,
  theme TEXT NOT NULL DEFAULT 'light',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ---------- Support requests ----------
CREATE TABLE IF NOT EXISTS support_requests (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT,
  email TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_support_status ON support_requests(status);

-- ---------- Seed system permissions ----------
INSERT OR IGNORE INTO permissions (slug, description) VALUES
  ('platform.manage', 'Full platform control'),
  ('users.view', 'View users'),
  ('users.manage', 'Create, edit and suspend users'),
  ('roles.manage', 'Create roles and assign permissions'),
  ('courses.view', 'View courses'),
  ('courses.manage', 'Create, edit and publish courses'),
  ('lessons.manage', 'Manage lessons and curriculum'),
  ('books.view', 'View books'),
  ('books.manage', 'Create, edit and publish books'),
  ('posts.manage', 'Manage blog posts'),
  ('media.manage', 'Manage media library'),
  ('memberships.manage', 'Manage membership plans and subscriptions'),
  ('orders.view', 'View orders and payments'),
  ('orders.manage', 'Refund and manage orders'),
  ('notifications.manage', 'Send announcements and notifications'),
  ('analytics.view', 'View analytics and reports'),
  ('settings.manage', 'Configure platform settings'),
  ('audit.view', 'View audit logs'),
  ('support.manage', 'Manage support requests');

-- ---------- Seed system roles ----------
INSERT OR IGNORE INTO roles (slug, name, description, is_system) VALUES
  ('super_admin', 'Super Administrator', 'Complete platform control', 1),
  ('admin', 'Administrator', 'Manage platform operations', 1),
  ('content_manager', 'Content Manager', 'Manage books, courses and blog content', 1),
  ('instructor', 'Instructor / Author', 'Create and teach assigned courses', 1),
  ('student', 'Student / Member', 'Access purchased and assigned content', 1);

-- Super administrator holds every permission.
INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.slug = 'super_admin';

-- Administrator: everything except role/permission management and settings hardening.
INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
  WHERE r.slug = 'admin' AND p.slug NOT IN ('roles.manage', 'platform.manage');

-- Content manager: content + media only.
INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
  WHERE r.slug = 'content_manager' AND p.slug IN
    ('courses.view','courses.manage','lessons.manage','books.view','books.manage','posts.manage','media.manage');

-- Instructor: assigned courses, lessons and student communication.
INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
  WHERE r.slug = 'instructor' AND p.slug IN ('courses.view','courses.manage','lessons.manage','books.view');

-- ---------- Seed notification templates ----------
INSERT OR IGNORE INTO notification_templates (slug, subject, body, channel) VALUES
  ('welcome', 'Welcome to {{site}}', 'Hi {{name}}, welcome to {{site}}. Your learning journey starts now.', 'email'),
  ('enrollment', 'You are enrolled: {{course}}', 'You can now access {{course}} in your dashboard.', 'in_app'),
  ('purchase', 'Purchase confirmed: {{item}}', 'Thanks for purchasing {{item}}. It is now available in your library.', 'in_app'),
  ('membership', 'Your {{plan}} membership is active', 'Your {{plan}} membership is now active. Enjoy your benefits.', 'in_app'),
  ('certificate', 'Your certificate is ready', 'Congratulations! Your certificate for {{course}} is ready to download.', 'in_app'),
  ('password_security', 'Security notice for your account', 'Your password was changed. If this was not you, contact support.', 'email'),
  ('assignment_feedback', 'Feedback on your assignment', 'Your instructor left feedback on your submission for {{course}}.', 'in_app'),
  ('expiry_reminder', 'Your membership expires soon', 'Your {{plan}} membership expires on {{date}}. Renew to keep access.', 'email');
