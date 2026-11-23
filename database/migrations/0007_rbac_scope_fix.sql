-- 0007_rbac_scope_fix.sql — Restrict `platform.manage` to Super Administrators.
-- The initial RBAC seed granted it to Administrators, which made every
-- permission check pass for them. Correct the seed for already-migrated DBs.
DELETE FROM role_permissions
 WHERE permission_id = (SELECT id FROM permissions WHERE slug = 'platform.manage')
   AND role_id IN (SELECT id FROM roles WHERE slug <> 'super_admin');
