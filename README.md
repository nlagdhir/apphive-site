# apphive-site

The public developer website for AppHive apps (backlog item S1, SEO groundwork for SE1). It hosts, for every app:

- a landing page with a Google Play link, features, screenshots and FAQ: `/<slug>/` (and `/hi/<slug>/` when the app lists `hi`)
- a privacy policy: `/<slug>/privacy/`
- terms of use: `/<slug>/terms/`
- a support page: `/<slug>/support/`

and site-wide `/app-ads.txt`, `/sitemap.xml`, `/robots.txt`, canonical URLs, Open Graph tags and JSON-LD (`SoftwareApplication` per app, `Organization` on the home page, `Article` per guide). Google Play needs the privacy policy URL; AdMob needs `app-ads.txt` on the developer website entered on the Play listing.

Built with [Astro](https://astro.build) 7 as a fully static site: no client JavaScript, system fonts, light and dark mode through `prefers-color-scheme`. Hosting is free on GitHub Pages or Cloudflare Pages (plan §15).

## Before going live: fill the placeholders

Everything the owner still has to decide lives in **`site.config.ts`**:

| Setting | Placeholder | Where it comes from |
| --- | --- | --- |
| `brand` | `YourBrand` | Brand decision (DECISIONS.md, still open) |
| `domain` | `example.com` | The domain you buy; also put it in `public/CNAME` |
| `publisherId` | `pub-XXXXXXXXXXXXXXXX` | AdMob → Settings → Account information |
| `contactEmail` | `support@example.com` | A mailbox you read |
| `legalName` | `YourBrand (owner legal name)` | The person or company that publishes on Play |
| `jurisdictionCity` | `YourCity` | City for the terms' governing-law clause |

Per app, in `src/content/apps/<slug>.md`: `package_name` and `play_url` (they use `com.yourbrand.*` until the package prefix is decided; it cannot change after the first Play upload) and `contact_email`. Then set `draft: false`.

Check with:

```sh
NODE_ENV=production STRICT=1 npm run validate
```

It fails while any placeholder is left in the config or in a published (non-draft) app. The GitHub Pages workflow runs in this mode.

The privacy policy and terms are templates written for Play's User Data policy, India's DPDP Act 2023 and the GDPR. They are not legal advice; have them reviewed once before the first app goes live. Also set the GA4 data retention to 14 months in Firebase, because the policy says so.

## Commands

```sh
npm install           # use npm 11 (npx npm@11 install) if the system npm is older than 10.9
npm run dev           # http://localhost:4321, drafts visible
npm run build         # production build to dist/, drafts hidden
npm run build:preview # build with drafts (SHOW_DRAFTS=1), robots.txt disallows everything
npm run check         # astro check + frontmatter validator
npm run validate      # frontmatter validator only
npm test              # Vitest: validator and app-ads.txt generator
```

Node 22.22 or newer (`.nvmrc`). `tsx` runs the validator because the Ubuntu Node build has no built-in TypeScript stripping.

## Content model

```
site.config.ts                      brand, domain, AdMob publisher id, contact, default locale
src/content/apps/<slug>.md          one app; the file name is the URL slug
src/content/legal/<slug>/privacy.md optional: replaces the generated privacy policy
src/content/legal/<slug>/terms.md   optional: replaces the generated terms
src/content/posts/<slug>.md         optional guide at /blog/<slug>/
public/apps/<slug>/                 icon and screenshots
src/lib/sdks.ts                     what each SDK collects (drives the privacy policy)
```

### App frontmatter

| Field | Required | Notes |
| --- | --- | --- |
| `name` | yes | Display name |
| `tagline` | yes | 80 characters max |
| `summary` | yes | One or two sentences: meta description, cards, JSON-LD |
| `category` | no | schema.org `applicationCategory`, default `UtilitiesApplication` |
| `play_url` | yes | `https://play.google.com/store/apps/details?id=<package_name>` |
| `package_name` | yes | Android application id; must match `play_url` |
| `icon` | yes | Path under `public/`, e.g. `/apps/<slug>/icon.png` (512×512) |
| `accent` | no | Brand colour `#rrggbb` for the app's pages (buttons use white text on it) |
| `og_image` | no | PNG/JPEG under `public/` for link previews (WhatsApp, Instagram, X); Play's 1024×500 feature graphic works |
| `play_status` | no | `live` (default) or `coming_soon` while the app is not public on Play: pages show "Coming soon" instead of a dead link |
| `screenshots` | no | List of `{ src, alt }` under `public/`, 1080×1920 portrait |
| `features` | yes | List of `{ title, description }` |
| `faq` | yes | List of `{ q, a }` (may be empty) |
| `locales` | yes | Must include `en`; `hi` also needs `i18n.hi.tagline` and `i18n.hi.summary` |
| `data_collected` | yes | SDK keys from `src/lib/sdks.ts`: `firebase-analytics`, `firebase-crashlytics`, `admob`, `google-ump`. Must match the Play Data safety form. `admob` requires `google-ump`; so does `firebase-analytics` unless `consent: in_app` |
| `consent` | no | `ump` (default): Google's consent form. `in_app`: the app asks everyone its own analytics question before collecting; then `firebase-analytics` does not need `google-ump`. Ads always need `google-ump` |
| `on_device` | no | What stays on the phone (privacy policy) |
| `permissions` | no | List of `{ name, reason }` (privacy policy) |
| `terms_notes` | no | App-specific clauses added to the terms |
| `contact_email` | yes | Support address for this app |
| `updated_at` | yes | `YYYY-MM-DD`; shown as "Last updated" and used for sitemap `lastmod` |
| `draft` | no | `true` hides the app from production builds (default `false`) |
| `i18n.hi` | with `hi` | `{ name?, tagline, summary, features?, faq? }` |

The Markdown body is the long description, shown on the English landing page.

## How the AppHive dashboard writes content

Plan §11: pages are drafted by AI from the PRD and store listing, stored in `web_pages`, approved by a human, then a deploy job commits them here and the host rebuilds. The contract:

1. The deploy job writes `src/content/apps/<slug>.md` (and assets under `public/apps/<slug>/`) using the frontmatter above. It must only write files under `src/content/` and `public/apps/`.
2. It runs `npm ci && npm run check && npm run build` and refuses to commit on failure.
3. It commits to `main` with a message like `content(imagelite): update landing page` and pushes. The push triggers the GitHub Pages workflow (or a Cloudflare Pages build).
4. `draft: true` is the default for anything not yet approved. Publishing is the approval: the job flips `draft` to `false`.

## Adding an app by hand

1. Copy `src/content/apps/expense-calculator.md` to `src/content/apps/<slug>.md` (lowercase, hyphens; not `blog`, `hi` or other reserved names).
2. Add `public/apps/<slug>/icon.png` (and screenshots).
3. List exactly the SDKs the build ships in `data_collected`. If you add a new SDK, add it to `src/lib/sdks.ts` first.
4. `npm run dev` and review `/<slug>/`, `/<slug>/privacy/`, `/<slug>/terms/`, `/<slug>/support/`.
5. `npm run check && npm test`, then set `draft: false` when approved.
6. On the Play listing, set the developer website to `https://<domain>/` and the privacy policy to `https://<domain>/<slug>/privacy/`.

## Deploy

### GitHub Pages (default)

1. Create the GitHub repository and push `main`.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. `.github/workflows/deploy.yml` runs tests, `npm run check` in strict mode, builds and deploys with `actions/deploy-pages`.
4. Until the placeholders are filled, set the repository variable `SITE_STRICT=0` (Settings → Secrets and variables → Actions → Variables) or the build fails on purpose.

### Cloudflare Pages (alternative)

Connect the repository in Cloudflare → Workers & Pages → Create → Pages, with:

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Production branch | `main` |
| Build command | `npx npm@11.6.2 ci && npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Environment variables | `NODE_VERSION=22.22.0`, `NODE_ENV=production`, `STRICT=1` (production) |

For preview branches, use `SHOW_DRAFTS=1` as a preview-environment variable to see drafts; robots.txt then disallows indexing. Cloudflare ignores `public/CNAME`; add the custom domain in the Pages project instead. Use only one host at a time for the same domain.

### Custom domain

1. Put the domain in `site.config.ts` (`domain`) and in `public/CNAME` (one line, no scheme). The validator checks they match.
2. DNS: for an apex domain on GitHub Pages, add `A` records to 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 (and the matching `AAAA` records); for a subdomain such as `apps.example.in`, add a `CNAME` to `<user>.github.io`.
3. GitHub → Settings → Pages → Custom domain, then tick **Enforce HTTPS** once the certificate is issued.
4. Check `https://<domain>/app-ads.txt` in a browser, then in AdMob → Apps → app-ads.txt. AdMob crawls it from the developer website on the Play listing, so the domain there must match exactly.

The site is built for the root of a domain (`base: '/'`). Serving it from `<user>.github.io/apphive-site/` would need an Astro `base` setting and is not supported, because `app-ads.txt` must be at the domain root anyway.
