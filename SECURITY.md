# Security notes — SavvyPro (`lena/`)

See `SECURITY_SPECIFICATION.md` for the full security design and
`SECURITY_TEST_REPORT.md` for verification evidence.

## Summary

- **Identity:** first-party in Turso. Passwords hashed with scrypt; opaque
  session tokens stored only as SHA-256 hashes in `sessions`; httpOnly,
  SameSite=Lax cookie; expiry, logout, password-change and suspension revocation.
- **Authorization:** relational RBAC (roles/permissions/user_roles) enforced in
  route handlers via `requireAdminPermission()`. All student data is scoped to
  the uid from the verified session.
- **Access control:** one `canUserAccessResource()` service for books, courses,
  lessons and resources; fails closed and honours expiry.
- **Payments:** Flutterwave v3. Webhooks require `verif-hash`, re-verify each
  charge with the Flutterwave API, check amount/reference and are idempotent.
  The browser callback also re-verifies; query parameters never mark orders paid.
- **Validation & abuse:** zod validation on mutations; rate limiting on auth,
  checkout, progress and admin APIs; CSP and security headers in `next.config.js`.
- **Files & secrets:** MIME/size-validated uploads with an authorising private
  file proxy; all credentials supplied through environment variables.
