# CLAUDE.md: apphive-site

Static developer website for AppHive apps: landing, privacy, terms and support pages per app, plus `app-ads.txt`, sitemap, robots and JSON-LD. Astro 7, static output, no client JS. Platform repo and plan: `../apphive` (`docs/PROJECT_PLAN.md` §11 and §13, `docs/DECISIONS.md`).

## Environment

- WSL2 Ubuntu-26.04, repo at `/home/nilesh/code/nilesh/apphive-site`. Git identity is automatic under `~/code/nilesh/` (personal noreply, SSH-signed). Never set repo-local `user.*`.
- No remote yet: commit locally on `main`, do not push.
- System npm is 9.2 and fails to install this tree; use `npx -y npm@11.6.2 install` when changing dependencies. `npm run …` works with any npm.
- Pin dependencies to exact versions that are at least two weeks old. Commit `package-lock.json`.

## Commands (all must pass before a commit)

```sh
npm run check   # astro check + scripts/validate-content.ts
npm test        # vitest
npm run build   # production build (drafts hidden)
npm run build:preview   # drafts included, to review pages
```

`NODE_ENV=production STRICT=1 npm run validate` must pass before a real deploy; it fails on placeholders.

## Conventions

- **Single source of config.** Brand, domain, publisher id, contact, legal name live only in `site.config.ts`. Never hard-code them in pages; import `siteConfig` / `siteUrl`.
- **Data-driven pages.** Never write per-app `.astro` pages. App content is `src/content/apps/<slug>.md`; routes in `src/pages/[slug]/` and `src/pages/hi/[slug]/` render it. The schema is in `src/content.config.ts`; release rules are in `src/lib/validate.ts`. Keep the two in sync when adding a field, and update README's frontmatter table.
- **Privacy follows the SDK list.** The privacy policy is generated from `data_collected` + `src/lib/sdks.ts`. When an app adds an SDK, add it to the registry with accurate data, purpose and retention, and make sure it matches the Play Data safety form. Never claim data handling the app does not do (the apps are offline-first; files are processed on device; only Firebase Analytics/Crashlytics and AdMob/UMP identifiers leave the device).
- **Legal text is a template, not advice.** Change wording in `src/components/PrivacyPolicy.astro` / `TermsOfUse.astro` carefully; it covers Play, the DPDP Act 2023 and the GDPR. Per-app overrides go in `src/content/legal/<slug>/{privacy,terms}.md`.
- **Drafts by default.** New or AI-drafted apps and posts start with `draft: true`. Only a human approval flips it. Draft pages get `noindex` and never appear in the sitemap.
- **No invented facts.** No ratings, download counts, reviews or "best/#1" claims in copy or JSON-LD.
- **No client JS, no external fonts or trackers** on the site itself. Accessibility: alt text on every screenshot, one `h1` per page, visible focus, works at 320 px.
- **Hindi.** Only landing pages are translated (`i18n.hi` in frontmatter); legal pages stay in English and the Hindi page says so. UI strings live in `src/lib/i18n.ts`.
- **Reserved slugs:** `blog`, `hi`, `en`, `apps`, `assets`, `_astro`, `404` and the endpoint names. The validator rejects them.
- Tests: Vitest in `tests/`, for pure modules in `src/lib/` (no `astro:content` imports there except `content.ts`).

## Commits

Small, focused commits; message body explains why. End with the `Co-Authored-By` line from the session's instructions.
