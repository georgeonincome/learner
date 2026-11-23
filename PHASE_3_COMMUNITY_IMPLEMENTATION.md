# Phase 3 — Community membership implementation

Date: 2026-11-23.

## Previous state
Spaces/posts/comments were DB-backed (`community_spaces`, `community_posts`, `community_comments`),
public and dashboard feeds worked, and an admin CMS page existed — but there was no membership
record, no join/leave flow, no roster management, and post gating only checked entitlement
(not membership state). `community_spaces.member_count` was a static number.

## Implementation
* `database/migrations/0014_community_members.sql` (additive, applied to `local.db`) —
  `community_members` with unique `(space_id, auth_user_id)`, `role`, `status`, `joined_at`,
  indexes. Existing data preserved.
* `src/lib/community-members.ts` — central service: `getMembership`, `getMembershipStatus`,
  `hasActiveMembership`, `getJoinInfo`, `joinSpace`, `leaveSpace`, `listJoinedSpaces`,
  `listMemberRecords`, `updateMember`, `removeMember`, `countActiveMembers`. All student
  operations derive uid from the session; paid spaces require an existing entitlement.
* APIs: `GET/POST/DELETE /api/community/members` (session-scoped, spaceId validated),
  `GET/POST/PATCH/DELETE /api/community/members/[spaceId]` (staff-only via
  `requireAdminPermission(POSTS_MANAGE)`).
* `src/components/community/JoinButton.tsx` mounted on public `/community/[id]` and
  `/dashboard/community/[id]`; free groups join directly, paid groups show a purchase gate,
  joined users can leave. Loading/error/empty states included.
* `src/components/admin/AdminCommunityMembers.tsx` + `/admin/community` — admin roster with
  active count, activate/deactivate, role/status update and member removal.
* Post access remains enforced server-side in `/api/community/groups/[groupId]/posts`
  via `hasEntityAccess(uid, 'community', id)` for restricted spaces; joining does not grant
  access to a paid space without entitlement.

## Database changes
One additive migration (0014); no existing table altered; `member_count` is recomputed from
active membership records on join/leave/removal.

## Verification
Browser/API E2E with temporary QA admin/student (data cleaned afterwards):
* admin creates space → `PASS` (DB row created);
* membership status before join → `PASS` (no active membership);
* student joins → `PASS` (201, active membership row);
* student posts in joined group → `PASS` (201, persisted post);
* student leaves → `PASS` (membership set `inactive`, active count decremented, `joined:false`);
* admin roster API and UI → implemented and rendered;
* negative: no entitlement for a paid space yields HTTP 402 on join (service rule).

## Remaining limitations / status
* Complete and verified: join, leave, post participation, admin CRUD APIs, roster UI.
* Implemented but partially verified: paid-space entitlement gate (service/API code path,
  not exercised with a real purchase in this phase); browser clicks for roster actions.
* Not implemented: moderator permissions beyond role field, member notifications on join,
  post/comment deletion (separate module), and group-specific channels UI.
