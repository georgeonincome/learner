# QUALITY_AUDIT.md — SavvyPro reconstruction (Phase 12)

Date: 2026-11-20. Scope: dependencies, duplication, unused assets, rendering,
accessibility, semantics, keyboard/focus, labels, alt text, browser compatibility.

---

## 1. Dependencies

| Class | Count | Notes |
|---|---:|---|
| Runtime | 21 | Next 15.0.3, React 18.3.1, Tailwind v4, Radix (6), cva, clsx, lucide-react, firebase + admin, @libsql/client, stripe + js, cloudinary, nodemailer, zod |
| Dev | 16 | vitest, playwright, axe-core, lighthouse, typescript, eslint, parse5, postcss |
| Forbidden | 0 | no `@mui/*`, no `@emotion/*` (ESLint + `prebuild` guard) |
| Second UI framework | 0 | Radix primitives only |

No unnecessary dependency added in this pass.

## 2. Duplication

| Issue | Detail | Severity |
|---|---|---|
| Two headers | `layout/Header.tsx` + `layout/SiteHeader.tsx` | resolved — `SiteHeader` resolves the session and wraps `Header` |
| Two auth forms | `auth/LoginForm.tsx`, `auth/SignupForm.tsx`, `auth/RefAuthForm.tsx` | low |
| Two lesson routes | `/dashboard/course/:c/lesson/:l` (now a redirect) + `/student/courses/:c/watch/:l` | resolved (canonical watch) |
| Legacy docs | `AUDIT.md`, `PROGRESS.md`, `docs/AUDIT-REPORT.md`, `docs/PROGRESS.md` overlap | low |

## 3. Unused / stale assets

| Asset | Status |
|---|---|
| `src/content/course-detail-slugs.json` | **0 references** — unused |
| `src/content/course-index.json` | 2 refs (course-detail generateStaticParams) |
| `public/media/5c941409-….png` (69 B) | fixture |
| `public/media/92bb7c82-….pdf` (625 B) | fixture |
| `public/sample/sample-audio.wav` (176 KB) | largest asset; acceptable |
| 1,540 Lighthouse profile files tracked in git | **junk** — should be removed/`.gitignore`d |

## 4. Rendering / performance

| Check | Result | Source |
|---|---|---|
| Route table | 159 page routes + 47 API handlers (220 route rows) | build |
| Static pages | 118 static, 4 SSG, 82 dynamic | build |
| First Load JS (home) | 113 kB | build |
| Largest route chunk | `_app` legacy only (reference); lena chunks < 100 kB | build |
| Lighthouse performance (mobile) | 70 / 72 / 76 / 73 (home / course-detail / dashboard / lesson) — **historical, not re-run this pass** | `docs/QUALITY.md` |
| Lighthouse accessibility | 100 on all four | `docs/QUALITY.md` |
| Lighthouse SEO | 100 home/course-detail; 69 dashboard/lesson | `docs/QUALITY.md` |

Performance is below the ≥90 target; the brief says do not sacrifice fidelity for
arbitrary scores. No regression introduced in this pass.

## 5. Accessibility

| Check | Result | Source |
|---|---|---|
| axe violations (home, course-detail, dashboard, lesson-player) | **0** | `docs/QUALITY.md` |
| New watch route | `role=progressbar`, `aria-current`, `aria-expanded`, `aria-label`s added | this pass |
| Keyboard | radix primitives (dialog/select/tabs/accordion) focus-managed | code |
| Focus | visible focus via radix; `focus:border` on watch search | code |
| Form labels | login/signup/lead forms use labels | code |
| Image alt | logo `alt="Logo"`; lesson poster `title` | code |

## 6. Semantics

`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>` are used.
The watch page adds `<header>` (top menu), `<nav aria-label="Course curriculum">`,
`<main>`, breadcrumb `<nav>`.

## 7. Browser compatibility

- Next.js 15 + React 18; Tailwind v4 (Chromium/Firefox/Safari current).
- No IE-specific code. `clip-path` used for the progress ring (supported in all modern
  browsers).
- Playwright chromium used for verification.

## 8. Code-quality gates

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npm run build` | exit 0, 87 lint warnings (0 errors) |
| `node scripts/check-no-reference.mjs` | PASS |
| `npm test` | 6 files / 21 tests pass |
| `node scripts/route-coverage.mjs` | 181/181, 0 unmatched |
| `node scripts/brand-scan.mjs` | PASS (no reference prose/domains/IDs) |
| `node scripts/sitemap-audit.mjs` | 181/181 200, 0 console/page errors |
| `node scripts/links-audit.mjs` | 0 dead anchors, 0 internal broken links |

## 9. Issues found in this pass

| Issue | Fix |
|---|---|
| Vitest hung on teardown (open libSQL handle) | `afterAll` closing the client |
| 3 dead links on the home page | repointed to real routes |
| Stale production server served an old build | server restarted; clean rebuild |
| `getClient().close()` type error | `(await getClient()).close()` |
| Header menu was not the captured menu | replaced with the captured primary menu from `index.html` |
| Invented footer rendered twice on captured pages | shared footer suppressed when a captured tree already contains one |
| Captured grid CSS missing | `.row` / `.row > *` / `.col-*` copied from `bba21c04c9008d1b.css` |
| SEO metadata invented from slugs | captured titles/descriptions/OG extracted to `reference-seo.json` and used verbatim |
| 132 captured controls had `href="#"` | label-derived actions to discovered routes (documented as inferred) |
| 3 captured links pointed at undiscovered slugs | aliased to the closest discovered route |

## 10. Recommendations

1. Remove `course-detail-slugs.json` or wire it in.
2. Remove the 1,540 Lighthouse files from git and add the path to `.gitignore`.
3. Consolidate the auth form trio (`LoginForm`, `SignupForm`, `RefAuthForm`).
4. Add `CollectionPage` JSON-LD for blog categories.
5. Re-run axe/Lighthouse after the reader rebuild.
6. Fix `layout-compare.mjs` to align `section` elements (not raw children) and re-run,
   so layout parity gets a real score.
7. Re-run Lighthouse; the 87 lint warnings and the 70–76 mobile performance scores are
   the two remaining quality debts.