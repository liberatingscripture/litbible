# Static files and headers (`public/`)

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory.

- **Everything in this folder is published as it is, except a `CLAUDE.md`**
  at any depth, which the build deletes from `dist/` (`scripts/CLAUDE.md`,
  "Build Pipeline," step 10). Put no other internal file here.
- **Security headers / CSP** live in `public/_headers` (deploy-only: `dev`
  and `astro preview` don't apply them; `wrangler pages dev dist` does, which
  is how to check a build locally). **The whole policy is enforced** (Study
  Desk step 4i, `STUDY-DESK.md`, "Order of work," 4; BVJ's go-ahead
  2026-12-17). It was split until then (owner decision 2026-07-10): only the
  structural directives (`frame-ancestors`, `object-src`, `base-uri`,
  `form-action`) were enforced, and the resource list was report-only, on
  the premise of a static site with no secrets. That premise ended with the
  account pages: a linked browser keeps a session and device keys in
  IndexedDB, and every page of the origin can reach them. So a missed origin
  now breaks its page instead of only being reported. The rules:
  (1) if a form's backend changes (as when the self-hosted contact Worker
  replaced Formspree), update `form-action` in the same change;
  (2) a new third-party integration adds its origins in the same change,
  and its page is walked in a real browser under the headers before the
  merge, with the console open (`wrangler pages dev dist`, or the pull
  request's Pages preview);
  (3) **inline scripts are allowed by their hashes, never by
  `'unsafe-inline'`** (BVJ, 2026-11-26, Study Desk Audit 9's SEC9-4; how,
  BVJ, 2026-12-17). Each built page carries a script policy of its own, a
  `<meta http-equiv>` first in its `<head>`, that `cspHashes()`
  (`src/lib/csp-hashes.mjs`, registered in `astro.config.mjs`) writes when
  the build ends: the header's `script-src` without `'unsafe-inline'`, and
  the hashes of that page's inline scripts. A browser enforces both, so an
  inline script runs only by its hash. The header keeps `'unsafe-inline'`
  only so it doesn't block what the page's policy allows; never put a hash
  or nonce there (the build refuses one). A new or changed inline script
  needs nothing: the build hashes the built bytes every time, and
  `check:links` fails a page that lacks its policy, has a script ahead of
  it, or misses a hash (`test/csp-hashes.test.js` holds the pieces). Why
  not hashes in the header: Cloudflare drops a `_headers` line over 2,000
  characters, which holds about 18 hashes beside the rest, and the site has
  about 31 inline scripts (on `main` and on Featherboa's branch alike, with
  different ones);
  (4) **what a page's own policy can't do**: browsers send no report for a
  policy written into a page, so a blocked inline script is never counted.
  An inline script added at run time is blocked, so code never creates an
  inline `<script>` or an `on…=` attribute; it loads a file instead. A
  third-party script that injects inline script would fail silently, which
  is the other reason for rule 2's walk;
  (5) `'wasm-unsafe-eval'` is Pagefind's (the header's search box and
  /search run WebAssembly, in the page and in its worker, which gets only
  the header); `blob:` in `img-src` is the Sheets' present mode. Neither
  allows eval of script text.
  **The policy reports to `https://litbible.net/csp-report`** (step 4i,
  2026-11-24), a Worker of our own that keeps counts and nothing about the
  reader (`workers/CLAUDE.md`, "The policy's report Worker"). Three more
  rules, each held by `test/csp-reporting.test.js`:
  (6) the policy ends with both `report-uri` (every browser; deprecated)
  and `report-to` (Chrome and Edge 96, Safari 16.4, Firefox 149), because a
  browser that knows the second ignores the first and older ones know only
  the first;
  (7) `Reporting-Endpoints` declares the endpoint by a name that is not
  `default` (Safari doesn't take that name), with the address in full;
  (8) no policy asks for `'report-sample'`: a sample is a piece of the page
  or of what a reader typed, and /privacy says nothing of the kind is sent.
  **Reports are read with `npm run summary` in `workers/csp-reports/`**,
  and at this site's traffic a week is thin, so walk each kind of page in a
  real browser too (that README, "Reading a week"). **Anyone can post a
  report, so an origin seen only in reports never goes into the policy**
  until it has been seen on that page in a real browser (SEC9-5). Adding an
  origin never needs the Worker touched. **Two origins are kept out on
  purpose**: X's widget script (BVJ, 2026-12-18:
  `/articles/many-and-all/` shows a picture of the post, hosted on the
  site, in place of X's embed, with Biblica's notice for the NIV text in
  it; allowing X's script would give it the reach of every page, the
  account's keys included, and add a company to `/privacy`) and what
  Meta's in-app browser injects
  (`connect.facebook.net`); the week's reading is in `STUDY-DESK.md`, step
  4i.
  **One path has a policy of its own: `/app/*`**, the apps' return
  addresses, whose page carries a sign-in code after the `#`
  (`src/pages/CLAUDE.md`, "The apps' return address"). Its rule comes
  after `/*`, detaches the site's policy (and a report-only one, should
  one return), `Reporting-Endpoints`, and `Referrer-Policy`, and sets a
  policy with no script and no report address (rules 6 to 8 are for the
  site's policy, not this one: a report is a request, and that page makes
  none), `no-referrer`, and `Cache-Control: no-transform`, which stops
  Cloudflare injecting its analytics beacon. `test/app-return-page.test.js`
  holds it.
- **Agent/AI discovery surface** lives in static files, all served as-is from
  `public/`. They only take effect on a deployed Cloudflare Pages site — `dev`
  and `astro preview` do **not** apply `_headers`:
  - `public/.well-known/api-catalog` — RFC 9727/9264 `linkset+json` pointing at
    the public API (`/api/content.json`, `/api/manifest.json`) with `service-doc`
    (→ `llms-full.txt`) and `status` (→ `/api/version.json`) relations. It's
    extensionless, so `_headers` sets its `Content-Type: application/linkset+json`.
  - `public/_headers` adds `Link:` headers (RFC 8288) on `/*` advertising the
    catalog (`rel="api-catalog"`) and docs (`rel="service-doc"`).
  - `public/robots.txt` carries a `Content-Signal` line. Keep it consistent with
    the CC BY-NC-ND license and `llms.txt`: `ai-train=no` (no broad LLM training),
    `search=yes`, `ai-input=yes` (RAG/inference welcome). The site has no auth,
    MCP server, or write API, so OAuth/MCP/WebMCP discovery files are intentionally
    absent — don't add them without a real backing service.
- **The apps' link files are live, and the released apps read them**:
  `public/.well-known/apple-app-site-association` (iOS universal links, and
  since Study Desk step 4e `webcredentials`, which lets the app use the
  site's passkeys) and `assetlinks.json` (Android app links, and
  `get_login_creds` for the same). A mistake in either breaks links for
  installed apps and shows on no page. The app ids, package name, and
  signing certificates in them are BDR's (the apps' developer): never add or
  change one without BDR. Edit them by inserting text, never by
  re-serializing, and flag the change at the top of the pull request.
  `test/link-files.test.js` holds their shape, and fails if the notebook
  service's accepted Android origins (`workers/notebook-service/wrangler.jsonc`)
  and the certificates in `assetlinks.json` ever differ. Apple fetches its
  file through its own CDN, so a change can take a day or more to reach a
  phone.
- **Images are optimized ahead of time.** There is no `astro:assets`
  pipeline: page-loaded raster images are WebP, resized to about twice their
  display size, and referenced by plain URL string (frontmatter, `src`,
  JSON). The pre-WebP originals are archived in `_source-images/`, outside
  `public/` so they never ship (its README). `assets/screenshots/` holds the
  /apps phone and tablet shots, **mirrored to the LSC site**: lowercase-kebab
  names, no spaces, so the two repos' components stay byte-identical
  (`src/components/apps/CLAUDE.md`).
