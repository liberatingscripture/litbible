# Cloudflare Workers

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory.

## The contact and app-support Worker (`workers/contact-form/`)

- **The contact + app-support forms are self-hosted**: `/contact` posts to
  `/contact/submit` and `/app-support` posts to `/app-support/submit`, both
  served by a single standalone Cloudflare Worker in `workers/contact-form/`
  (deliberately outside `/api/*`, the app-sync namespace) that verifies the
  Turnstile token server-side and delivers mail via Email Routing's
  `send_email` binding. The Worker keys off the request pathname to pick a
  per-form config: each form has its own Turnstile widget (own secret) and its
  own destination inbox, so app-support mail lands in a different inbox than
  contact mail. Each route also takes an optional `*_DISPLAY_TO` secret — a
  branded alias shown in the `To:` header while delivery still targets the real
  (verified) inbox, with a one-time retry if Cloudflare rejects the mismatch
  (mirrors the liberatingscripture.org contact Worker). It deploys separately
  from the site (owner-run `wrangler
  deploy` — see its README, which also carries the one-time dashboard/secret
  setup for the app-support route); native POSTs (the fallback when fetch is
  blocked; Turnstile still needs JS to render, so a genuinely JS-less visitor
  can't pass the check) 303-redirect to the matching `…/thanks/` page.
  **Adding a route means redeploying the Worker before the site deploy that
  publishes the new form**, or the POST hits the Pages 404.

## The policy's report Worker (`workers/csp-reports/`)

Counts the reports browsers send about the site's content security policy,
at `https://litbible.net/csp-report` (Study Desk step 4i; BVJ chose a Worker
of its own keeping counts only, 2026-11-24). **Deployed 2026-11-25**, on
BVJ's go-ahead that day, with a D1 database of its own. Its README is the
working reference (what it keeps, the answers, the limits, setup, reading a
week, stopping it).

- **Nothing about a reader is kept or logged, and /privacy says so**
  ("Security reports"). What is kept is in `src/report.js` and the
  migration: a change to either is a change to that paragraph, by hand.
  The address a post comes from is the limiter's key and nothing else; an
  extension's address is cut to its scheme (Firefox's ids are unique to one
  installation); query strings are cut from every address.
- **Workers Logs stays off** (`observability.enabled: false`).
  Cloudflare's docs don't say what a stored log line carries, so none is
  stored. Don't turn it on to debug: `npx wrangler tail` shows the failure
  line live.
- **Every answer has an empty body, and a counted, dropped, or capped post
  is answered alike.** Anyone can post here; nothing posted comes back.
- **The cap is per UTC hour (`HOURLY_CAP`, 208; a day is 24 of them, 4,992,
  under 5,000), checked and written as one batch**, each statement carrying
  the same condition and the hour's total moved last (`src/store.js`). It is
  what keeps a flood from spending D1's daily writes, which the notebook
  service's database shares on Workers Free, and an hour is the most one
  sender can spoil. The `days` table is keyed by hour (`2026-11-24T13`); the
  counts stay by day.
- **The address is in five places**, and `KEEP_DAYS` is the privacy page's
  "30 days": the root's `test/csp-reporting.test.js` holds both, and holds
  the policy, enforced whole since step 4i, to reporting both ways
  (`public/CLAUDE.md`). Each page's own script policy, written into the
  page by the build, can't report, so a blocked inline script never
  reaches this Worker.
- **It deploys by hand** (`npm run deploy`, the owner's), with no workflow,
  and must be live before or with a site change that renames its address.

## What the Workers share

Each Worker is a package of its own: its own
`package.json`, lockfile, and vitest suite (`npm test` in its directory), and
its own CI job (run only when a change touches that Worker:
`.github/CLAUDE.md`, "What CI runs, and when") and Dependabot stream. The
root `npm ci` and `npm test` reach none of them, and nothing in the site
imports any.

- **`@cloudflare/vitest-plugin` and `wrangler` move as a matching pair.**
  Every suite runs in workerd through that plugin, and the plugin and wrangler
  each pin `miniflare` EXACTLY (until plugin 1.9.0 the plugin pinned wrangler
  itself). Bumped apart, the tree splits into a second, nested
  miniflare/workerd that no bump of ours can reach; check a lockfile has no
  `node_modules/*/node_modules/(wrangler|miniflare|workerd)` key.
  `workers/contact-form/README.md`, "Development notes," has the whole
  story; Dependabot bumps the pair together in each stream
  (`.github/CLAUDE.md`).
- **Deploys are the owner's.** Cloudflare is BVJ's account: a session never
  runs `wrangler deploy`, `wrangler d1 create`, `wrangler secret put`, a
  remote migration, or anything else that creates or changes a resource there
  unless BVJ says so in that session. Local runs and tests need no account
  and are a session's to run.
- **No secret's value goes into a file, a commit, a pull request, or a
  message.** `DISASTER-RECOVERY.md` records names only.

## The notebook service (`workers/notebook-service/`)

The Study Desk's sync service: a Worker with a D1 database that holds each
signed-in reader's notebook sealed (the plan's step 4c in `STUDY-DESK.md`,
"Order of work," 4). **It can open nothing but the spare key of a reader who
keeps the default** (step SK3, 2026-12-13; the rules are in "The spare key's
rules" in this section).
**The preview** is live at `https://notebook-preview.litbible.net` since
2026-11-23 and holds test data alone. **Production is live at
`https://notebook.litbible.net` since 2026-12-18** (prepared in step 4f;
its database under `--jurisdiction=us`, its own service key), holding no
reader's notebook yet: the private beta's testers are the first. **A
migration that merges is applied to the preview at once and to production
at BVJ's next deploy**, for good in both.
**The website's connector is built (step 4g, 2026-11-24;
`src/scripts/desk/sync/CLAUDE.md`)** and changed nothing here. **The root suite also runs this package's own code**
(step 4h; `test/helpers/real-notebook-service.mjs`): `src/` in Node on
`node:sqlite` with the real migrations, and `test/authenticator.js` as the
website's tests' passkey. So `src/` must go on importing nothing outside
itself, a D1 call it has never used before (`raw()`, `exec()`, a session)
needs adding to that helper's stand-in, and a change to either can fail
the root's CI job. **The root suite's stand-in for this service**
(`test/helpers/fake-notebook-service.mjs`) repeats the checks, words, and
order of `src/rows.js`, `src/session.js`, `src/check.js`, and
`src/notices.js` (with the mark in `src/account.js`) by hand: a
change to any of them needs the same change there, and
`test/desk-sync-fake-service.test.js` sends both the same requests and
fails where they differ. **`test/notebook.js` and
`test/authenticator.js` must load in Node**, since the root suite imports
them: what only workerd has (the bindings, the database, a `?raw` import)
goes in `test/spare-kit.js`, `test/notices-kit.js`, or another file they
don't import.
**Sign-in is built (step 4e, 2026-11-24)**: a passkey with `litbible.net` as
the relying party works; Sign in with Apple is on in the preview for the
iOS app to test (2026-11-27), and Sign in with Google too (2026-11-28).
**The account work is built (step 4f,
2026-11-24)**: deleting an account, the requests that wait seven days, an
hourly run, and limits by address. **The spare key is built (step SK3,
2026-12-13) and live on the preview (2026-12-14)**: the service's holder,
`POST /keyring/service`, and the session that is new to the notebook. The preview's secret `SERVICE_KEY_1`
is set (BVJ, that day, with no offline copy); production's, a key of its
own, was set on 2026-12-18 with one offline copy in BVJ's sealed
instructions. **A notice from the service is built (2026-12-15), in the service
alone**: `notices` and `suspended` in `GET /account`,
`POST /notices/shown`, the refusal `suspended`, and the script BVJ writes
a notice with (migration `0006`; the rules are in "The notice's rules" in
this section). **The website reads one since 2026-12-16** (the notice's
third step; `src/scripts/desk/sync/CLAUDE.md`, rule 15, and
`src/scripts/desk/account/CLAUDE.md`, rule 30); neither app does yet, and
no page names it. Its README is
the working reference (run,
test, deploy, roll back, wipe, "Passkeys," "Apple and Google," "The spare
key," "The account
work," "A notice from the service," "Production," and what each later step
plugs in and where), and
`RUNBOOK.md` beside it is the page for when it breaks, and for writing a
notice or suspending an account (its 12).

- **Its specification is `STUDY-DESK-ENCRYPTION.md`, "The service's
  interface," and the two change together.** That section holds the exact
  shape of every request and answer, every size, and the word of every
  refusal; both apps build clients from it. A change to a check, a shape, a
  size, or a word is a change to the spec in the same pull request, with a
  dated entry in `STUDY-DESK-FOR-THE-APPS.md`. After the freeze (step 4d) it
  is a new interface version.
- **"Checked and written as one step" is `guard()` and `commit()` in
  `src/db.js`.** D1 has no transaction across a read and a later write, so
  every write that depends on a read is one batch whose first statement fails
  unless the account's `kid`, lists' version, or last revision is still what
  was read. A new write path that skips the guard is a race, whatever its
  tests say; `test/races.test.js` shows how to force one at an exact point,
  and each guard there was checked by weakening it and watching a test fail.
- **An account's row counts (`row_count`, `row_bytes`) move only in the
  batch that writes its rows**, under that batch's guard on `rev` (BVJ's
  ceiling of 100,000 rows and 100 MB, Audit 9, 2026-11-26; migration
  `0004`). A new path that adds, removes, or resizes rows without moving
  them lets an account past its ceiling or refuses it early. A path that
  deletes every row resets them (`carryOutReplace`).
- **Nothing personal is stored or logged, and no body, key proof, or session
  token reaches a log.** One line a request, with the route's own pattern and
  never the address asked for; `test/http.test.js` holds the service to it.
  **Workers Logs stays off** (`observability.enabled: false`; BVJ,
  2026-11-26, Audit 9's decision 4), as for the CSP Worker: a stored event
  carries the request's full URL, and four routes put an id in it. `/privacy`
  says the lines aren't stored; `npx wrangler tail` shows them live.
- **The preview's way in (`src/preview.js`) must stay unreachable in
  production**: routed only when the environment's own config says
  `PREVIEW_SIGN_IN` is `on`, names itself exactly `preview` (an allow-list),
  and holds a `PREVIEW_SECRET` of 32 characters or more. `test/preview.test.js`
  proves "not found" when any of the three is missing. Don't loosen any of
  the three, and don't give production's config any of them.
- **Sign-in gives out sessions, so its rules are the ones a wrong edit
  makes unsafe** (`src/signin.js`, `src/ways.js`, `src/webauthn.js`,
  `src/providers.js`):
  - **The PRF's output never reaches the service.** A passkey's response
    that still carries `clientExtensionResults.prf.results` is refused
    whole, before anything else is read (`src/passkey-form.js`).
  - **Every sign-in answers a challenge the service made**, used up as it
    is read (`useChallenge`). Don't read one without deleting it.
  - **A change to an account's ways in moves the lists' version, in a
    guarded batch**, and once an account has a notebook it needs an open
    session. A session is written only while its way in still stands
    (`createSession`).
  - **A passkey's answer is checked by code written here**, on WebCrypto,
    with no dependency; the header of `src/webauthn.js` says why, and
    `test/webauthn.test.js` holds it to the W3C's published examples.
    Don't add a switch that skips a check to make a test pass.
  - **Apple's and Google's identifiers are only in `wrangler.jsonc`, and
    none is guessed**: each provider stays off until BDR's are configured.
    Apple's were set in the preview (2026-11-27: the iOS app's bundle
    id, the team, and the key's id; 2026-11-30, the Services ID
    `com.litbible.web` beside the bundle id, for Apple's web flow), with
    its key as the Wrangler secret
    `APPLE_PRIVATE_KEY`, required there. Google's were set in the preview
    (2026-11-28: the iOS app's client id and the website's), and
    need no secret. **Production takes the same identifiers** (written
    2026-12-17, with `APPLE_PRIVATE_KEY` required there too, set on
    2026-12-18); `test/config.test.js` holds the two equal. **Apple's first key was temporary** (BVJ), and BDR's
    second replaced it on 2026-11-30 and is the one production takes
    (BVJ; README, "Apple and Google"). A `.p8` file is set from the
    file by path (README, "Apple and Google"), never opened, pasted, or
    attached in a conversation. The tests use made-up identifiers
    (`test/idp.js`).
  - **Turnstile before a new account (`src/turnstile.js`) is on only where
    both `TURNSTILE_SITE_KEY` (a variable) and `TURNSTILE_SECRET` (a
    secret) are set**, and checks only a request with an `Origin` (a
    browser's); the apps' door has a guard of its own, next. **Both are set on the preview since 2026-11-25**
    (BVJ's widget, for `litbible.net` alone), and the secret is in its
    `secrets.required`. Production takes the same widget: its site key is
    written and its secret required (2026-12-17), and the secret was set
    on 2026-12-18. No secret goes in the
    repo: the site key is public, and the tests use Cloudflare's published
    dummy keys. The check runs before a challenge is written. A "no" from
    siteverify for the deployment's own reason (a secret it doesn't know)
    is `provider`, never the reader's `not_allowed`. **A token passes only
    if siteverify's `hostname` is the host of one of `ALLOWED_ORIGINS`**,
    whole (BVJ, 2026-11-26); `action` is not checked, since the website
    sets none.
  - **The apps' attestation (`src/attestation.js`, `src/app-attest.js`,
    `src/play-integrity.js`) is checked where it is configured and required
    nowhere yet** (2026-12-30; README, "The apps' attestation"). A proof
    that is sent is always checked. `ATTESTATION_REQUIRED` goes on in
    production in the change that opens accounts, with the two
    `PLAY_INTEGRITY_*` secrets added to `secrets.required`, and never on
    the preview (`test/config.test.js`). Whether a challenge is an app's is
    kept with the challenge, never read from the second request's headers.
    Apple's root is in the code (`src/apple-root.js`), with no setting that
    replaces it. The two Play keys are set from BDR's files by path, never
    opened, pasted, or attached in a conversation.
  - **The Android origins in `wrangler.jsonc` and the certificates in
    `public/.well-known/assetlinks.json` change together**; the root's
    `test/link-files.test.js` fails when they differ. Those two link
    files are live and read by the released apps: change them only by
    inserting, and say so at the top of the pull request.
- **The spare key's rules** (`src/spare.js`, `src/handover.js`, and the
  session's standing in `src/session.js`; the README's "The spare key" and
  `RUNBOOK.md`, 11). These are the ones a wrong edit makes a breach:
  - **No person uses the service key** (BVJ, 2026-11-26), **and no request,
    script, or tool returns a reader's key or notes to anyone but that
    account's own session**, sealed to the key the device sent. The code
    opens a spare key in three places: to check a service's holder before
    it is stored (`needSpareKey`), to hand the keyring over
    (`POST /keyring/service`), and to move a holder's record to a new
    service key (`moveRecord`, from the hourly run: the record alone, no
    keyring, and nothing answered to anyone). **Don't add another**, for
    support, for debugging, or for a test: that is a change to what
    `/privacy` says, and BVJ's alone.
  - **`SERVICE_KEY_<sk>` never passes through a session.** Not its value,
    not in a file, a log, a commit, a tool's output, or a message. BVJ
    makes one with `scripts/make-service-key.mjs`, which hands it to
    Wrangler on standard input and prints the public half only; a session
    never runs that script without `--dry-run`, and checks a secret by name
    (`wrangler secret list`). The tests and a local run use the vectors'
    published key (`.dev.vars.example`), never a real one.
  - **What the code opens goes nowhere**: held for one request, or for one
    record's move, stored nowhere (a moved record only as it was, sealed,
    now to the new key), logged nowhere. Don't log, return, or keep a
    keyring, a record's plaintext, or anything derived from one.
  - **The four checks run before anything is stored**, wherever a request
    brings a service's holder or a change of key keeps a live one. A
    stored holder that fails them later is the service's fault (`error`),
    never the reader's.
  - **A hand-over needs a sign-in no more than ten minutes old, from a
    session that isn't open, for one device id**, and is recorded in the
    same batch as it is answered. **No request removes a hand-over's
    record, and a replaced notebook keeps it** (BVJ, 2026-12-13; only
    deleting the account removes it), and there is no count by account,
    on purpose.
  - **Every request that changes who can get in asks `needNotNew`**
    (turning the option on, adding a holder, a way in added or removed,
    granting an approval), and `DELETE /account` from a session that is new
    waits. A new request of that kind that leaves the check out lets a
    stolen sign-in lock a reader out.
  - **A key that exists is never written over, and an old key's two names
    stay until `spare.waiting` is 0.** Removing a secret early kills every
    spare key sealed to it.
  - **A change to any of this is read as a change to who can read a
    reader's notes**: anyone whose change to this package merges can
    deploy code that uses the key (the spec's "What this protects, and
    what it doesn't").
- **The notice's rules** (`src/notices.js`, the suspended check in
  `src/session.js`, `scripts/notice.mjs` and `scripts/notice-lib.mjs`; the
  README's "A notice from the service" and `RUNBOOK.md`, 12). A notice is
  LIT Bible's words shown inside the product, so these bound who can speak
  as LIT Bible:
  - **No request writes, changes, or removes a notice, and none suspends
    an account** (BVJ, 2026-12-14; the spec's "Still open," 142). There is
    no request for an administrator and no secret for one. Don't add
    either, for support, for a test, or for convenience: a request that
    could write to any account is a new way in to every account.
  - **`scripts/notice.mjs` is the only writer, and a session never runs it
    without `--dry-run`**, which calls nothing. Writing a notice,
    suspending an account, lifting, and removing are BVJ's, like a deploy.
    The root's `test/notebook-notice-script.test.js` holds `--dry-run` to
    calling nothing.
  - **The script reads and writes four tables and no more**: `notices`,
    `notice_marks`, an account's `id` and `suspended`, and `ways` (to find
    an account). Never a record, a device, a holder, a keyring, or a
    session. The rule that no request, script, or tool returns a reader's
    key or notes to a person is untouched; `test/notice-script.test.js`
    holds every statement to it.
  - **The sentences are BVJ's** (approved 2026-12-14, a demand's third
    "afterward" reason and fourth name on 2026-12-15, and "Notebook" with
    its capital on 2026-12-16; the spec's "The words of each"), and
    the script fills them from parts and takes no finished words. A changed
    word is a change to the spec in the same pull request, and BVJ's to
    approve.
  - **The suspended check refuses by default.** It is in `authenticate()`,
    after the session is found and before anything is written, and a
    handler is answered for a suspended account only by passing
    `EVEN_SUSPENDED`. Five do (`GET /account`, `POST /notices/shown`,
    `DELETE /session`, `DELETE /account`, `DELETE /waiting`). A sixth is a
    change to the spec and to what `/terms/` will promise;
    `test/suspended.test.js` reads the routes from `src/index.js` and
    fails until its own list of five changes too.
  - **Who may mark a notice shown is checked and written as one step**
    (the guard, in `postNoticesShown`), and a session that is new to the
    notebook may not: a stolen sign-in must not be able to put a notice
    away before its reader sees it.
  - **No log line carries a notice's id, a word of it, or an account.**
    The ids travel in the body for that reason: never add a route with a
    notice's id in its address.
  - **Nothing is deleted because an account is suspended**, and the sweep
    of accounts never set up leaves a suspended account alone.
  - **The pages don't name any of this yet.** `/privacy`, `/terms/`, and
    `/delete-account/` change in a step of their own, before accounts open
    (the spec's "What the pages will say"). A change to what a notice
    keeps, or for how long, is a change to those sentences.
- **The account work's rules** (`src/waiting.js`, `src/scheduled.js`,
  `src/limits.js`):
  - **Seven days is BVJ's number** (`WAIT_DAYS`), and only a session that
    has proved the key deletes at once. Don't add a path that deletes or
    replaces a notebook from a session that is signed in and no more.
  - **Apple's tokens are revoked before an account goes**, and the account
    stays if Apple can't be reached.
  - **Each delete, cancel, and carry-out is one statement or batch with
    its condition inside it** (still open, still waiting, still due).
    `test/waiting-races.test.js` forces each race, and each condition was
    checked by taking it out and watching a test fail. Do the same for a
    new one. **The sweep of accounts never set up is held the same way**
    (`sweepUnused`; no notebook, no live session, 30 days; BVJ,
    2026-11-26): every condition is asked again inside the deleting
    statement, and `test/sweep-races.test.js` failed with each taken out.
  - **A replaced notebook resets every session's proof.** The next
    notebook's first key is `kid` 1 again.
  - **The address a request comes from is never stored or logged.** It is
    the limiter's key, and is passed on to Turnstile's siteverify with a
    token, and nothing else. There are three limiters (sign-in starts,
    `POST /rows`, everything else), each with its own namespace in each
    environment (`test/config.test.js`). A missing limiter binding answers
    `error` to everything, on purpose.
  - **Production's config has no `PREVIEW_` anything**, and its workflow
    jobs never run on a push; `test/config.test.js` holds both. The top
    level of `wrangler.jsonc` stays empty.
- **The tests are a real client.** They import the website's reference by
  relative path (`src/lib/desk-crypto.mjs`) and replay the vectors'
  walkthrough (`test/fixtures/notebook-crypto-vectors.json`) through the
  Worker in workerd on a real local D1. `scripts/walkthrough.mjs` runs the
  same steps over HTTP, which is how a deploy is verified. A change to the
  reference or the vectors can therefore fail this package's CI job, not the
  root's (`scripts/ci-changes.mjs` runs the job for both; a test that reads
  another file from outside this folder needs it added there).
- **Migrations are applied before the code that needs them, and a rollback
  never undoes one**, so each must work with the code already deployed. Never
  edit one that has been applied; add the next numbered file.
- **`.github/workflows/notebook-service-deploy.yml` is ON for the preview
  (since 2026-11-23) and for production (since 2026-12-18). A merge to
  `main` that touches this package deploys the preview; production deploys
  only from "Run workflow," and waits for BVJ's approval** (its rollback
  waits for no one, so BDR can roll back alone). The preview's: tests (in a job with no
  secret), then, from an install that runs no scripts, migrations, deploy,
  then the walkthrough against it. So
  a change here is live minutes after it merges, and a migration in it is
  applied for good. The workflow is also the way BDR rolls back, from the
  Actions tab (BVJ's choice over a member role on the Cloudflare account).
  The repository variable `NOTEBOOK_PREVIEW_DEPLOYS` is its switch, and the
  README's "Who can deploy and roll back" has how it is set up.
- **`src/pages/delete-account.astro` is this service's page on the site**:
  the address Google Play asks every app with accounts for. It is noindex,
  out of the sitemap, and unlinked until accounts open, and it can't delete
  anything until the website's sign-in (step 4h) adds the button. Each fact
  on it is one the service does (the spec's "Deleting the account"): change
  the two together, and BDR reviews its copy, as the one who files the
  stores' forms.
