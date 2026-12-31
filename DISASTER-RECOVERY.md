# Disaster Recovery — litbible.net

> **What this is.** The repo is the content store — everything reader-facing
> can be rebuilt from a clone. What *cannot* be rebuilt from the repo is the
> deploy configuration and secrets, which live only in third-party dashboards.
> This file lists every dashboard, every secret **by name and location only**
> (never values — if a value ever appears here, rotate it), and the from-zero
> redeploy path. Because this repo is **public**, login addresses and
> recovery contacts are also kept out; they live in the private
> **"LIT Bible — Accounts & Recovery"** doc in the Liberating Scripture
> Collective Google Drive. Update both in the same change whenever a
> dashboard, secret, or integration is added or removed. A second private
> doc there, **"LIT Bible — Notices log,"** records every use of the
> notebook service's notice script and every legal demand (BVJ,
> 2026-12-17). This file names each doc but never links to one, and never
> holds what either records.
>
> Scenarios it covers: lost laptop, lost account access, a deleted Cloudflare
> project, handing the site to someone else, or the owner suddenly being
> unable to act ("If the owner can't act").

## The one-paragraph version

The site is a static Astro build deployed to **Cloudflare Pages** on the
`litbible.net` zone. One standalone **Cloudflare Worker**
(`litbible-contact-form`) backs the two contact forms, delivering mail via
**Cloudflare Email Routing's send binding**; bot protection is **Cloudflare
Turnstile** (three widgets: the two forms' and the notebook service's). Inbound litbible.net mail is **Google Workspace**
(MX points at Google, not Cloudflare). Off-Cloudflare: **GitHub** (repo +
Actions + one PAT secret), **Brevo** (newsletter), **RedCircle** (podcast
feed), **GiveLively** (donations). Everything else is in the repo.

## Accounts & dashboards

This repo is **public**, so the specific login addresses, password-vault
location, and recovery contacts are deliberately NOT written here. They
live in a private companion document — **"LIT Bible — Accounts &
Recovery"** in the **Liberating Scripture Collective Google Drive**. In a
real emergency, open that doc first; this table only maps which services
exist and which *kind* of identity owns each.

| Service | What it holds | Who logs in (specifics in the private doc) |
|---------|---------------|--------------------------------------------|
| Cloudflare | `litbible.net` zone (DNS), Pages project, the Worker, Email Routing (send-side), the three Turnstile widgets | The primary admin identity |
| Google Workspace | litbible.net mail (the owner's mailbox; `contact@` sender identity's domain); admin console at admin.google.com | The primary admin identity (this *is* that account) |
| Porkbun (registrar) | `litbible.net` registration | The owner's **personal** identity — a separate account, with the Porkbun password in *that* account's own manager |
| GitHub | `liberatingscripture/litbible` repo, Actions, branch ruleset, `RELEASE_NOTES_PAT` + `LSC_SYNC_TOKEN` secrets | The primary admin identity |
| Brevo | Newsletter list + the three sibforms forms (footer subscribe, /courses subscribe, /unsubscribe) | The primary admin identity |
| RedCircle | *Found in Translation* podcast; feed `https://feeds.redcircle.com/59ffbfb2-f814-469a-8522-416bb67c15f6` | **Managed by BDR**; the site owner can sign in too, with the podcast's own login (BDR, 2026-12-04), so either can drive audio recovery |
| GiveLively | Donation widget on /support (`secure.givelively.org/widgets/simple_donation/liberating-scripture-collective`) | A Collective-domain (liberatingscripture.org) identity |
| Resend | `send.litbible.net` sending domain (set up for the mobile apps' development; nothing uses it, neither this repo nor the apps: BDR, 2026-12-04) | **Managed by BDR**, not the site owner. Unused, so nothing depends on recovering it |
| Bluesky | The account with handle `@litbible.net` (verified by the `_atproto` DNS record) | The primary admin identity |

## The dependency chain (read this first in a real emergency)

Almost every account above logs in as — and password-resets through — the
**primary admin identity**, a Google Workspace address on the litbible.net
domain itself, whose mail only works while three things hold:

1. the **Porkbun registration** is current (domain lapse = no DNS at all),
2. the **Cloudflare zone** exists and still carries the Google MX/TXT
   records (zone deletion = mail stops, even though the registration is
   fine),
3. the **Google Workspace subscription** is active and its admin login
   recoverable.

Break any link and the recovery email for Cloudflare, GitHub, and Brevo —
and the password vault itself — goes dark with it. Mitigations
(**confirmed in place 2026-07-18**; the specific recovery addresses and
phone are in the private "Accounts & Recovery" Drive doc):

- Auto-renew + a working payment method at Porkbun.
- The primary admin account has recovery configured **outside this
  chain**: a recovery email on a domain not controlled through this
  stack, plus the owner's personal phone — so it can be recovered even
  while litbible.net mail is down.
- That outside recovery identity (which also holds the Porkbun password)
  has its own recovery configured, pointing to a trusted family member's
  personal address — it's the root of trust for the registrar.

**The Collective-domain address is on the same chain** (BVJ, 2026-12-04).
It is a send-as address of the same Google Workspace inbox, and its mail
arrives through Cloudflare's routing for liberatingscripture.org, in the
same Cloudflare account. So it adds a link rather than standing apart: its
mail needs liberatingscripture.org's routing *and* everything above. An
account signed in with it (GiveLively; the apps' second administrator,
under "The mobile apps") is protected by its own recovery settings, which
point outside this chain: the owner's personal phone, and for a Google
Account the outside recovery identity as its recovery address.

## If the owner can't act

**Decided by BVJ on 2026-11-30** (`STUDY-DESK.md`, "Decisions," that date).
Everything else in this file assumes the owner can sign in. This section is
for the day the owner can't: an illness, an accident, or a death. **Today
no one but the owner has access beyond what this file names** (BVJ,
2026-11-30): BDR's own accounts in the table above, the shared app-support
inbox, and the rollback anyone with write access to the repository can run.

**The choice: sealed instructions, not a second standing administrator.**
A second member of the Cloudflare account could open a reader's default
notebook, because nothing at Cloudflare separates "may deploy" from "may
use the key" (`STUDY-DESK-ENCRYPTION.md`, "What this protects, and what it
doesn't"). So no one is added ahead of need. Access is handed over once,
with instructions, to the person who also holds the legal authority to act.

- **Who holds them**: the person the owner has named to act for them, as
  their agent under a durable power of attorney and, after a death, as
  their personal representative. The name is in the owner's own papers,
  never here.
- **Who does the technical work**: BDR, at that person's request, added as
  an administrator then and not before. BDR said yes on 2026-11-30
  (`STUDY-DESK-FOR-THE-APPS.md`, ask 26).
- **Who knows they exist**: the Collective's secretary holds a note saying
  only that the instructions exist and who has them.
- **What they cover** (none of it is written in this file): where the
  password manager's emergency kit and the two-step recovery codes are,
  and one page of steps. The steps: keep the domain renewed at Porkbun,
  keep the accounts paid, add the technical person to Cloudflare, Google
  Workspace, and GitHub, and how to stop the notebook service
  (`workers/notebook-service/RUNBOOK.md`, 10).
- **One standing setting**: a successor named on the GitHub account, which
  gives that person nothing while the owner is active. **BDR, named on
  2026-12-18**, accepted the same day, and no longer pending in the
  owner's "Successor settings" (`STUDY-DESK-FOR-THE-APPS.md`, ask 52).
  Once a death is shown to GitHub Support (a death certificate
  and 7 days, or an obituary and 21 days), the successor can archive the
  account's public repositories or move them to an account or organization
  of their own. They never sign in as the owner or reach a private
  repository, and nothing passes to them while the owner lives, even
  unable to act (the instructions cover that). A repository that goes private,
  or moves into the Collective's organization (below), leaves its reach.
- **An offline copy of production's service key** (the notebook service's
  secret `SERVICE_KEY_<sk>`, the spare key's; `STUDY-DESK-ENCRYPTION.md`,
  "Still open," 95) goes in the sealed instructions and nowhere else.
  **BVJ made it on 2026-12-18**, with production's key (`SERVICE_KEY_1`),
  as BVJ decided on 2026-12-13 (step SK3): no copy of the preview's key,
  and one for the live version, made as that key is made (`STUDY-DESK.md`,
  Phase 6, "Before launch"; `workers/notebook-service/README.md`,
  "Production," step 2a). A replacement key gets its own copy here, as it
  is made (`workers/notebook-service/RUNBOOK.md`, 11).

**What still works with no one signed in.** The site keeps serving and the
notebook service keeps running until a renewal fails, and anyone with
write access to the repository can roll the service back (below, "Who
answers when it breaks"). What stops: deploying a fix, switching the
service off, answering a reader's request about their data, and answering
a legal demand.

**What each provider asks** (read through a summarizing tool on
2026-11-30, so open the provider's own page before relying on a line):

- **Porkbun**: after a death, proof that the person asking administers the
  estate, and a death certificate. It publishes nothing for incapacity, and
  an account has no second user.
  https://kb.porkbun.com/article/254-what-happens-to-domains-accounts-when-someone-passes-away
- **GitHub**: a named successor can manage the account's public
  repositories once a death is shown.
  https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/maintaining-ownership-continuity-of-your-personal-accounts-repositories
- **Google Workspace**: with its only super administrator gone, recovery
  includes proving control of the domain's DNS, which leads back to Porkbun
  and Cloudflare.
  https://knowledge.workspace.google.com/admin/users/security-best-practices-for-administrator-accounts
- **Cloudflare**: it publishes no route for an account whose only
  administrator is gone, which is why the instructions matter most here.

**BDR's side is asked, not yet written** (BVJ, 2026-11-30): who can act
for the apps, and for the accounts BDR manages, if BDR can't
(`STUDY-DESK-FOR-THE-APPS.md`, ask 27; "The mobile apps," below).

**Where the three stand.** The successor is named (BDR, 2026-12-18,
above). The instructions as a whole and the dry run are not recorded as
done (last checked 2026-11-30), though production's offline key went into
the instructions on 2026-12-18. The three together are a gate under
"Before accounts open" in `STUDY-DESK.md`. When each is done, say so here
with its date, and note where the instructions are in the private
"Accounts & Recovery" doc.

**Two-step sign-in on Cloudflare** is on for every member and enforced for
anyone added (2026-12-18). Its backup codes are kept with the other
two-step recovery codes, so the instructions find them.

**GitHub: a Collective organization, planned** (BVJ, 2026-12-04).
**Started 2026-12-18**: BVJ made the organization,
`LiberatingScriptureCollective`, as belonging to “a business or
institution,” the Collective (so GitHub's Corporate Terms govern it, not
the owner's personal account); nothing has moved into it. BVJ invited
BDR to it the same day, and BDR accepted on 2026-12-19 (ask 53,
`STUDY-DESK-FOR-THE-APPS.md`). GitHub made BDR a member, and BVJ raised
BDR to owner the same day, as the plan below says. Its domain,
`liberatingscripture.org`, is verified the same day (a TXT record,
`_gh-LiberatingScriptureCollective-o`, in that zone at Cloudflare). After the format freezes (2026-12-22, moved up from December
24), as a task of its own:

- **A new organization for the Collective**, named apart from
  `liberatingscripture` (which stays the owner's personal account and its
  sign-in; it isn't converted, since that would end the sign-in and every
  token it owns).
- **The order** (BVJ, 2026-12-18): create the organization, which starts
  on GitHub Free; apply for the nonprofit plan (below), which waits until
  the Collective's site has moved in, since GitHub's checks look for an
  established repository with the applicant's activity in it (BVJ,
  2026-12-18, on seeing them); move the
  repositories, in the order that follows; and make `litbible` private
  later, apart from the move (decided the same day, below). While every repository is
  public, Free has everything this setup uses (the ruleset, environments
  with a required reviewer, Actions at no cost), so the move doesn't wait
  for the nonprofit plan.
- **What moves, in order**: the liberatingscripture.org site
  (`liberatingscripture/liberatingscripture.github.io`, served by GitHub
  Pages: its custom domain is set again on the moved repository, the
  `www` record checked; the domain is verified for the organization
  since 2026-12-18);
  then the two app repositories, BDR's call, moved once and straight in;
  then `litbible`, last, since it needs the most rework (Cloudflare's
  GitHub connection and each Pages project, `RELEASE_NOTES_PAT` and
  `LSC_SYNC_TOKEN` issued again for the organization, the docs). Until
  then the app repositories stay where they are.
- **Hosted by the Collective, owned by the owner.** Moving `litbible`
  doesn't move the LIT's copyright. A line saying the Collective hosts it
  while the owner keeps it, and may move it, goes in the signed permission
  note of the owner's papers, worded through Fable's research; the repo's
  docs point to it.
- **Owners: BVJ and BDR** (both since 2026-12-19). `main`'s ruleset gives its bypass to a team
  holding only BVJ, not to the owner role, so no one else skips review by
  accident. To settle when it is set up: an owner can change an
  environment's branch limit, which is what keeps the notebook service's
  deploy token on `main` (`.github/workflows/notebook-service-deploy.yml`),
  so ownership reaches further than review does.
- **`litbible` will go private, on Team** (BVJ, 2026-12-18; until then
  it was to be decided during the move). It stays public until it is in
  the organization and the nonprofit plan is approved. A usual month's
  minutes say whether Team's allowance covers CI: the nonprofit Team plan
  includes 3,000 Actions minutes a
  month for private repositories, and CI used about 9,800 in the 30 days to
  2026-12-04. **That month was not a usual one** (BVJ, 2026-12-18): it
  fell in the run of building the Study Desk, then Site 2.0, then
  Featherboa, far more building than usual, so it overstates an ordinary
  month, and the plan's minutes may be enough once that pace ends. The
  same 30 days also came before CI began running only what a change can
  affect (2026-12-04; `.github/CLAUDE.md`, "What CI runs, and when"),
  which cut a docs-only change to one test.
  **Going private costs more than minutes.** On Free, Pro, and Team, an
  environment's required reviewers, its wait timers, and the choice of
  letting administrators bypass its rules work only in public repositories
  (GitHub's docs, read 2026-12-18). A private `litbible` on Team would
  lose the rule that a production deploy waits for BVJ
  (`notebook-production`, SV9-2; `.github/CLAUDE.md`, "Workflows that
  touch Cloudflare"). Keeping it needs Enterprise Cloud, 25% off for a
  verified nonprofit, or another way to approve production deploys. What
  does work in a private repository on Team: rulesets, environment
  secrets, deployment branch limits, and GitHub Pages published from it.
  **The plan: a check in the workflow replaces the approval step** (BVJ,
  2026-12-18), built and merged before the repository goes private. The
  production deploy job runs only when BVJ started the run: its
  `github.actor` and, for a re-run, its `github.triggering_actor` must
  both be BVJ's own account (`liberatingscripture`), or it fails. The
  rollback job has no such check, so BDR still rolls back alone. The
  service's `test/config.test.js` fails if the check goes, as it fails if
  either production job gains a `push` condition, and changing it takes a
  reviewed pull request, which Team keeps in a private repository. What
  it gives up: no one else can start a deploy for BVJ to approve; every
  production deploy is started by BVJ. Like the reviewer, it can't stop
  someone holding BVJ's own sign-in. Until the repository goes private,
  the environment's required reviewer stays.
  **Also before it goes private**: both apps fetch the committed test
  vectors (`test/fixtures/anchor-vectors.json` and
  `notebook-crypto-vectors.json`) from this repository
  (`STUDY-DESK-ENCRYPTION.md`, its files), so a private repository needs
  a token on the apps' side, or another home for the files, worked out
  with BDR.
- **The nonprofit plan is applied for from the organization** (GitHub
  for Nonprofits, read 2026-12-18): a registered 501(c)(3), which the
  Collective is, gets the Team plan free, with unlimited private
  repositories and users, **if it is also non-governmental,
  non-academic, non-commercial, non-political, and “has no religious
  affiliation,”** which the application asks the applicant to confirm
  (its getting-started page; the FAQ leaves the last out). **Whether the
  Collective meets that last condition is open, and BVJ's to answer.** If
  it doesn't, Team costs $4 a member a month. The program also asks for
  the organization's domain to be verified first (the organization's
  settings, “Verified and approved domains”), the registered name, a
  summary of the Collective's work, and the 501(c)(3) letter. **Its
  checks, as BVJ found them on 2026-12-18**: a verified organization
  (met), an established account (met), and three not met yet: an email
  on the applicant's account at the organization's verified domain (the
  Collective-domain address, added and verified in the account's email
  settings, would meet it), an established organization with at least
  one established repository, and the applicant's activity in one. The
  Collective's site, moved in with its history, should answer the last
  two. Team's Actions allowance is $18 of compute a month,
  3,000 minutes on a standard Linux runner at $0.006 a minute, each job
  rounded up to the minute; public repositories' Actions on standard
  runners cost nothing on any plan.

### The Android app, if BDR can't act

**Written by BDR's Android session on 2026-12-04, from the app's code,
its build files and its signed release** (`STUDY-DESK-FOR-THE-APPS.md`,
ask 27). This is the Android app's half; the iOS app's is beside it.
Sign-in addresses, recovery contacts and passwords stay in the private
"Accounts & Recovery" doc, as the website's do.

**Today only BDR can act on most of this.** The Play account has a second
person, BVJ, since 2026-12-11, and so does the source, since 2026-12-18
(below); every other line below is reached
through BDR's own sign-ins or BDR's Mac. Who would hold the way in, and
who would do the work, is not decided yet.

**What the app rests on.**

| What | What it holds | Owned by | Who else can act today |
|------|---------------|----------|------------------------|
| Google Play developer account | The app's listing (`com.litbible.app`), every release, the testing tracks, the testers, the store's notes | An **organization** account in the Collective's name, signed in with a Google account made for publishing the app (outside the litbible.net mail chain) | **BVJ**, since 2026-12-11 (below); Play Console, "Users and permissions," shows anyone else |
| The app signing key | The key every copy readers install is signed with (Play App Signing) | **Google** holds it; no one at LIT has it | Nothing to do: it can't be lost by us and doesn't lapse |
| The upload key | Proves to Play that a new release comes from us | A key file on **BDR's Mac**, outside the repository; its certificate is in the **Collective's** name. Its passwords are in a git-ignored `keystore.properties` on the same Mac | No one. If it's lost, the Play account's owner can ask Google for a new one (below) |
| The source | The app's code, docs and tools: GitHub `BDRhodes/Android-LIT` | A **private** repository under **BDR's personal** GitHub account | **BVJ** (`liberatingscripture`), a collaborator with write access since 2026-12-18 (below) |
| The build and release | Done by hand: Android Studio and Gradle on BDR's Mac, the bundle uploaded in Play Console | BDR | No one. There is no automated build |
| Google Cloud project "LIT-Bible" | Sign in with Google for the notebook: the consent screen and five sign-in clients (website, iOS, and Android's three) | The same publishing Google account as Play | No one else is known; its "IAM" page shows it |
| Apple developer account | The notebook's Sign in with Apple, for Android too: the Services ID `com.litbible.web`, its return addresses, and the key the service holds | See the iOS app's part | See the iOS app's part |
| litbible.net | The content the app syncs (`/api/`), and `/.well-known/assetlinks.json`, which lists the two signing certificates so litbible.net links open in the app | The website (sections above) | Whoever can deploy the site |

**Nothing released calls the notebook yet.** The sign-in clients, the
Services ID and the notebook service are only in an unreleased branch,
so today a lapse there costs readers nothing. Version 1.4.0 calls only
litbible.net. It has no analytics, no Firebase and no push server (its
notifications are made on the phone); its links out (the donation page,
the license, the lectionary's source) need no account of ours. Play's
review prompt is Google's own. An old Firebase project under BDR's
personal Google account is no longer used by anything.

**Where the work is today** (2026-12-04): all of it is on GitHub. What
readers run (1.4.0) is the `v1.4.0` tag, on the `Tester-debug` branch;
the notebook work is the `feat/notebook-sync` branch, and `main` is at
1.4.0, what has shipped.

**What stops, and when, if no one acts.** Nothing on Android's side has
a yearly fee: Play's registration was paid once.

- **Play's target rule.** Each year Google raises the Android version an
  update must be built for. On its usual pattern, from about **August 31,
  2027** an update must target Android 17 (the app targets 16), so the
  next release needs a small code change and testing first, not only a
  build. The released app keeps being offered to new readers until about
  **August 31, 2028**; after that, readers on newer phones can't find or
  install it. Copies already installed keep working.
- **The lectionary.** The app's readings end on **November 26, 2028**
  (Christ the King, Year C). A release with the next cycle must ship
  before Advent 1 (December 3, 2028), or the Today tab and the widget
  stop with no next readings.
- **Play's own requests.** Google asks a developer account, from time to
  time, to confirm its contact details, accept new terms, or declare
  something (the console asks for the trader status declaration by
  **February 1, 2027**). An unanswered request can block updates or, for
  some, the listing; Google's notice says which.
- **The publishing Google account.** Google may delete a personal Google
  account that isn't used for **two years**, and the Play account and
  the Cloud project are signed in with one. Signing in now and then
  keeps it.
- **The upload key's certificate** lasts until **July 8, 2051**.
- **Sign in with Google**: the consent screen is in Production, its
  branding verified (BDR, 2026-12-18), so anyone can sign in once a
  release offers it. That verification rests on `litbible.net` staying
  verified in Search Console (the Google records in "Domain verifications
  & identity"). **Sign in with Apple** stops for every app and the
  website if the Apple membership lapses (the iOS app's part has its
  date).

**How someone else would build and release it from nothing.**

1. **Get the source**: be added to the GitHub repository (or have it
   moved to the Collective's organization) and clone it. `Tester-debug`
   is what testers install; `main` is what has shipped, and each
   release is a tag (`v1.4.0`).
2. **Build it**: install Android Studio, open the project, and run
   `./gradlew assembleDebug` with Studio's own Java 17. `CLAUDE.md` in
   the repository is the map: how it's built, what must not break, and
   which doc covers each part.
3. **Get the upload key**: from where the sealed instructions say it is,
   with its passwords, written into `keystore.properties` (copy
   `keystore.properties.template`). Without it, the Play account's owner
   asks for an upload key reset in Play Console ("App integrity"), with a
   new key; Google takes a few days. A new key's fingerprint must then be
   added to litbible.net's `assetlinks.json`, and to a new Android client
   in the Cloud project once sign-in is released.
4. **Release it**: raise `versionCode` by exactly one and set
   `versionName` in `app/build.gradle.kts`, run
   `python3 tools/verify-lectionary.py` and
   `./gradlew testDebugUnitTest`, then `./gradlew bundleRelease`. Upload
   `app/build/outputs/bundle/release/app-release.aab` in Play Console to
   a testing track first, then Production, with notes under 500
   characters.
5. **Content** needs no release: the app takes new text from
   litbible.net by itself.

**Not done yet** (2026-12-04): who holds the way in and who does the
work for BDR's side; whether the upload key and its passwords go in the
sealed instructions; a second person on the Cloud project. (The Play
account and the repository have their second person: below.)

**Decided 2026-12-04 (BVJ):** BVJ becomes the second person on the Play
account (Play Console, "Users and permissions"), signed in with the
Collective-domain address as a Google Account whose recovery points outside
the litbible.net chain ("The dependency chain," above). The repository can
move into the Collective's GitHub organization once it exists (under "If
the owner can't act"), BDR's call; until then it stays where it is.
**Done 2026-12-11** for the Play account: BDR invited BVJ, and BVJ
accepted. **Done 2026-12-18** for the repository: BDR invited
`liberatingscripture` as a collaborator with write access, and BVJ
accepted, so BVJ can reach the code if BDR can't. A successor named on
BDR's account wouldn't, since the repository is private. The
organization exists since 2026-12-18; moving the repository into it is
still BDR's call, after the Collective's site moves in.

### The iOS app, if BDR can't act

**Drafted by the iOS app's session on 2026-12-04** for ask 27
(`STUDY-DESK-FOR-THE-APPS.md`). It covers the iOS and iPadOS app,
`com.litbible.app`, and its widget. The Android app's part is beside it.
Sign-in addresses, recovery contacts, and names stay in the private
"Accounts & Recovery" doc, as they do for the website.

**What a reader keeps with no one signed in.** The app on a reader's
device keeps working: the text is on the device, new text still arrives
from `litbible.net/api`, and notes still sync through the reader's own
iCloud. What stops is the store side: an update, a fix, and in the end
the app's place on the App Store.

#### 1. What the app rests on

| What | What it holds | Whose identity owns it |
|------|---------------|------------------------|
| Apple Developer Program team (`9KL9F7A3CR`) | The membership itself, and with it everything below that is Apple's | **The Collective's**: an organization team in the name "Liberating Scripture Collective." The Account Holder is BDR, as far as the app's session can tell (BDR to confirm). |
| App Store Connect | The app's store record, TestFlight and its testers, the age rating, the EU trader details, the agreements | The same team |
| Certificates, Identifiers & Profiles | The app's and widget's identifiers; the App Group `group.com.litbible.app`; the Associated Domains for `litbible.net` and `www`; the cloud-managed Apple Distribution certificate; the provisioning profiles | The same team |
| CloudKit container `iCloud.com.litbible.app` | The schema readers' notes sync through. Each reader's notes are in their own private iCloud database, which no team member can open. | The same team |
| Sign in with Apple (not released; Debug builds only) | The Services ID and its return addresses, and the key the notebook service signs with (`APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, above) | The same team |
| Google Cloud project (not released; Debug builds only) | The iOS and website OAuth clients and the consent screen (`GOOGLE_CLIENT_IDS`, above) | The Google account that publishes the Android app (the Android app's part) |
| The app's source repository | All of the app's code, its bundled text, its scripts, and its own `CLAUDE.md`, which is the build manual | **BDR's own** GitHub account, private |
| The Mac it is built on | Xcode, and a copy of the Sign in with Apple key file | BDR's. Nothing on it is the only copy except that key file, and the key can be replaced. |
| `litbible.net` (this repository) | The text the app downloads, and `apple-app-site-association`, which its links and passkeys need | The website's, above |

The app calls nothing else: no analytics, no crash service, no push
server of its own (every notification is made on the device). It links
out to the Collective's site, GiveLively, and the podcast on Apple
Podcasts. Builds are made and released by hand from Xcode; there is no
CI. RedCircle and Resend are BDR's accounts but this app doesn't call
either.

#### 2. Who else can act today

- **Apple team**: only the Account Holder can renew the membership,
  accept a new agreement, or hand the role on. Admins can do nearly
  everything else, including signing and releasing. **BVJ has been an
  Admin since 2026-12-11** ("If BDR can't act," below). **Whether anyone
  else holds a role** is shown only at
  https://appstoreconnect.apple.com/access/users (Users and Access). An
  Admin needs "Access to Certificates, Identifiers & Profiles" and the
  cloud-managed distribution certificate to release.
- **Google Cloud project**: shown only at
  https://console.cloud.google.com/iam-admin/iam with the project
  selected. Whether it belongs to an organization is shown at
  https://console.cloud.google.com/cloud-resource-manager.
- **Source repository**: BVJ (`liberatingscripture`), a collaborator
  with write access since 2026-12-18 ("If BDR can't act," below).
- **CloudKit**: anyone the Apple team gives access, at
  https://icloud.developer.apple.com.

#### 3. What stops, and when, if no one can act

| What | When | What a reader would notice |
|------|------|-----------------------------|
| Apple Developer Program membership | Yearly. The date is only at https://developer.apple.com/account, "Membership details." Only the Account Holder can renew. | When it lapses, Apple removes the app from the App Store and no update can be sent. Copies already installed keep working (Apple, https://developer.apple.com/support/renewal/). New readers can't find it. |
| Apple's agreements | Whenever Apple posts a new Program License Agreement, usually in June. Only the Account Holder can accept. | Nothing at once. No update can be submitted until it is accepted. |
| App Store's two new age-rating questions | Due by **2027-01-12** (`STUDY-DESK-FOR-THE-APPS.md`). | Nothing at once. No update can be submitted until they are answered. |
| Apple Distribution certificate (cloud-managed) | **2027-05-23**. The store provisioning profiles follow it. | Nothing: an app already on the store isn't re-signed. The next archive makes a new certificate by itself, for an Account Holder or Admin. |
| Apple Development certificate | 2027-05-22 | Nothing. It is only for building to test devices. |
| Xcode | Apple raises the oldest Xcode it accepts for uploads, usually each spring | Nothing at once. An update needs the newer Xcode. |
| Sign in with Apple key | Doesn't expire | Not released yet. Revoking or replacing it needs the Apple team. |
| Google OAuth clients | Don't expire. The consent screen is in Production, its branding verified (2026-12-18). | Not released yet. |
| GitHub repository | Doesn't expire | Nothing, until someone needs to build: then the code is out of reach. |

#### 4. How someone else builds and releases it from nothing

1. **Get onto the Apple team** as an Admin, with access to Certificates,
   Identifiers & Profiles and the cloud-managed distribution certificate.
   The Account Holder adds people. If the Account Holder can't, Apple
   Developer Support moves the role
   (https://developer.apple.com/help/account/access/transfer-the-account-holder-role,
   https://developer.apple.com/contact/); the Collective, as the
   organization, asks.
2. **Get the source.** BVJ can clone it (a collaborator since
   2026-12-18, below), or add the person who does the work. Otherwise
   it needs BDR's GitHub account.
3. **A Mac with the released Xcode** (27.1 today) and XcodeGen
   (`brew install xcodegen`). Clone, run `xcodegen generate`, open
   `LITBible.xcodeproj`, sign in to Xcode with the Apple account, and pick
   the Collective's team. Signing is automatic.
4. **Check it**: `./Scripts/run-all-checks.sh` (about five minutes;
   every line must say PASS).
5. **Stamp the version** in `project.yml`, in both the app's and the
   widget's blocks: a version higher than the one on the store, and the
   build number as the date, `YYYYMMDD`.
6. **If a synced note field was added**, deploy the CloudKit schema to
   Production first (CloudKit Console, `iCloud.com.litbible.app`,
   "Deploy Schema Changes").
7. **Product → Archive → Distribute App → App Store Connect.** Test it
   in TestFlight, then submit it for review in App Store Connect.
8. **Tag the commit** `release-<version>-build-<build>`.

The app's own `CLAUDE.md` has the detail, and its traps.

#### If BDR can't act

**BDR's choice, 2026-12-04: BVJ becomes a second Admin on the
Collective's Apple team**, with a new Apple Account. BVJ said yes on
2026-12-04, and chose its address: the Collective-domain one, with the
account's recovery (the owner's personal phone as its trusted number)
outside the litbible.net chain ("The dependency chain," above). Unlike a
second Cloudflare administrator, this opens no reader's notes: they live
in each reader's own iCloud. All of it is done in a browser: the Apple
Account at https://account.apple.com, the invitation from Users and
Access, accepted from its email. As an Admin, BVJ can manage the store
record, TestFlight, the identifiers and keys, and send a build already
uploaded for review. Two things still need more:

- **Releasing a new build needs a Mac with Xcode** (section 4, above),
  BVJ's or a technical person's working under the team.
- **Renewing the membership and accepting Apple's agreements need the
  Account Holder.** If BDR can't act, the Collective asks Apple
  Developer Support to move that role to BVJ (section 4, step 1).

**Settled 2026-12-18: the code is reachable.** It is still in BDR's
personal GitHub account, private, and BDR invited `liberatingscripture`
as a collaborator with write access the same day; BVJ accepted. A
successor named on BDR's account wouldn't have reached it, since the
repository is private. Moving it into the Collective's GitHub
organization, `LiberatingScriptureCollective` (made 2026-12-18; under "If
the owner can't act"), is still BDR's call, once and straight in, after
the Collective's site moves in.

**Done 2026-12-11**: BDR invited BVJ to the Apple team as an Admin, and
BVJ accepted. Still to confirm at Users and Access: whether the role has
"Access to Certificates, Identifiers & Profiles" and the cloud-managed
distribution certificate, which releasing needs (section 4, step 1).

**Done 2026-12-18**: the GitHub question, as above.

## When a legal demand arrives, or someone gets into the notebook service

`/privacy` makes promises about both ("Legal demands," and "If someone gets
in" under "Accounts and sync"), and they are kept by a person following
these steps. They come from Fable's research on the lawyer questions
(`STUDY-DESK-LEGAL-RESEARCH.md`, questions 15 and 18; research, not legal
advice), written in with step SK5 of the spare key (2026-12-14). Since the
service's notice (2026-12-16; the encryption spec's "A notice from the
service"), the page promises to tell a reader by a notice on their devices,
and the steps below say when one is written: the service's `RUNBOOK.md`,
12, has the command, and only BVJ or whoever acts for BVJ runs it. Change
the page and this section together.

**A legal demand**: a warrant, a court order, a subpoena, or a request to
preserve records, about a reader's account or notebook.

1. **BVJ reads it**, or whoever is acting for BVJ ("If the owner can't
   act"). No one answers by phone or by email on the spot. Ask for it in
   writing, and note its deadline.
2. **Check that it is valid**: who issued it and under what power, that it
   names the Liberating Scripture Collective, that it is signed and dated,
   and exactly what it asks for. A request, a phone call, or a letter from
   another country's authorities alone requires nothing.
3. **Get legal help before answering.** A lawyer if there is one; the
   Electronic Frontier Foundation and the ACLU of Oregon take questions
   like this.
4. **Give only what it requires, and refuse or narrow the rest.** A demand
   has to name an account by an id the service keeps (the account's, a
   passkey's, or Apple's or Google's for the reader): a name or an email
   address finds nothing. A subpoena in a lawsuit between other people
   never gets what is in a notebook (18 U.S.C. 2702). A subpoena from the
   government reaches a short list of plain records at most.
5. **What exists to give.** At either setting, the plain fields in the
   spec's "What the service holds." Under the default, a court can order a
   notebook opened: no tool does that (BVJ, 2026-11-26), so it would take
   new code, written for that order alone, and removed afterward. With
   "End-to-end encryption" on there is nothing that opens the records.
   **And Cloudflare's own record of requests**, which `/privacy` names
   since 2026-12-18: in the dashboard, the domain's Security Analytics
   shows, for about 30 days, the IP address a request came from, when,
   the user agent, and the host and path (seen by BVJ, 2026-12-17;
   `STUDY-DESK-LEGAL-RESEARCH.md`, question 20). Three of the service's
   routes carry an id in the path (`/devices/:id`, `/approvals/:id`,
   `/ways/:id`), so a request can be matched to an account's rows. It is
   never looked through for a demand that doesn't require it.
6. **A request to preserve** (18 U.S.C. 2703(f)) asks that records be kept
   for 90 days while an order is sought. The service has no hold of its
   own, and a reader's own deletion would remove the rows, so preserving
   means taking a copy of that account's rows and keeping it privately.
7. **Write down** what arrived, what was given, and when, in the
   "LIT Bible — Notices log" (above), never in this repository.
8. **Tell the reader by a notice on their devices, unless a court or the
   law forbids it** (the service's `RUNBOOK.md`, 12: `scripts/notice.mjs
   demand`, which fills the notice's sentence from the demand's parts and
   takes no other words). An account has no address, so the notice is the
   one way, and `/privacy`'s "Telling you" promises it. When one is
   written, and when it isn't:
   1. **Before anything is handed over, wherever the demand leaves
      time**: once it has been read and found valid, and nothing forbids
      telling.
   2. **Afterward, where it couldn't be first**: the demand had to be
      answered at once, or telling was forbidden for a time. The notice is
      written the day that time ends, and says which was true.
   3. **Not while a court or the law forbids it.** A court can command a
      provider not to notify anyone of a warrant, subpoena, or court order,
      for as long as the court sets (18 U.S.C. 2705(b)). One kind of
      request forbids it with no court: the FBI's for subscriber records
      in a national security case, on its own certification (18 U.S.C.
      2709(c); whether that reaches a service like this one wasn't
      settled). So the page's promise reads "a court or the law."
   4. **A request to preserve alone gets no notice by rule.** It hands
      nothing over, and the page's promise is about handing over. Whether
      to tell a reader of one anyway is BVJ's to decide each time, until
      the research is asked.
   5. **Every demand is counted** for January's line, told or not.
9. **Count it.** Each January, `/privacy`'s "A yearly count" is given the
   number received the year before, zero included.

**Someone got into the service** in a way that could have exposed a
notebook or an account:

1. **Stop it** (the notebook service's `RUNBOOK.md`, 10, "Switch the
   service off").
2. **Replace the service key** (the encryption spec's "Replacing the
   service key"), so every default notebook's spare key moves to a new
   secret, and remove the old secret once nothing names it.
3. **Say so at the top of `/privacy` within days**, with what is known,
   what may have been exposed, and what a reader should do. The page
   promises that whatever the law requires. The page comes first: a
   service that is off answers no one, and a notice says nothing the page
   doesn't.
4. **Put a notice on every reader's devices once the service is safe to
   run** (the service's `RUNBOOK.md`, 12: `scripts/notice.mjs breach`), to
   every account, or to each account it reached where that is known, each
   use written in the "LIT Bible — Notices log." The page promises it too
   ("If someone gets in"). The notice gives what the
   page says, in a sentence each, and points at the page, which the
   service doesn't serve: someone who had taken the service over could
   write a notice or remove one.
5. **Check what the law adds.** Oregon's breach law (ORS 646A.604) asks
   for notice to the people affected within 45 days of discovery, and to
   the Attorney General when more than 250 are, for the kinds of data it
   lists.

## Cloudflare (the load-bearing account)

Losing this account is the worst case — it holds five distinct things:

1. **DNS zone `litbible.net`** — registered at **Porkbun**, with
   nameservers pointed at Cloudflare (so the zone's records live in the
   Cloudflare dashboard, and a lapsed Porkbun registration takes down
   everything regardless of Cloudflare's health — keep renewal/payment
   current there). The full record inventory (22 records as of
   2026-07-18, captured from live DNS) is in **"DNS record inventory"**
   below — mail for litbible.net is Google-hosted (MX → Google), NOT
   Cloudflare Email Routing.
2. **Pages project** — serves the site from `dist/`, **git-connected**:
   pushing to `main` on GitHub triggers Cloudflare to build and deploy
   automatically; there is no manual deploy step. The build command and
   output directory are configured in the Pages dashboard (not in the
   repo) — if the project is ever recreated, reconnect it to the GitHub
   repo and set build command `npm run build`, output directory `dist`.
   The Node version comes from the repo's `.node-version` file. Leave the
   dashboard's `NODE_VERSION` variable unset, since it would override the
   file. Without either, Pages falls back to its build image's default
   (22.16.0 in 2026-10), which astro 7.4 refuses to run on.
3. **Worker `litbible-contact-form`** — routes
   `litbible.net/contact/submit` and `litbible.net/app-support/submit`.
   Code, routes, and the rate-limit binding all live in
   `workers/contact-form/wrangler.toml` and redeploy with `npm run deploy`
   there; only the six secrets (below) need re-entering by hand.
4. **Email Routing (send-side only)** — litbible.net's *inbound* mail is
   Google Workspace, so Cloudflare Email Routing exists here solely to
   power the Worker's `send_email` binding. What matters is the
   **Destination addresses** list: each inbox the Worker delivers to must
   be added **and verified** there (Cloudflare emails a confirmation
   link; the binding hard-fails on an unverified destination). Sender
   identity is `contact@litbible.net` (config in `wrangler.toml`, no
   routing rule needed). Destinations (exact addresses are in the private
   Drive doc — they're also the `DEST_EMAIL` / `APP_SUPPORT_DEST_EMAIL`
   secret values):
   - **/contact** → the owner's litbible.net Workspace mailbox
   - **/app-support** → a shared Gmail inbox both the owner and BDR can
     access, so app-support recovery doesn't bottleneck on one person
5. **Turnstile** — two separate widgets, one per form. Site keys are public
   and committed (`src/pages/contact.astro`, `src/pages/app-support.astro`);
   the secret keys are Worker secrets. If the widgets are lost, create two
   new **Managed**-mode widgets for hostname `litbible.net`, paste the new
   site keys into those two pages, and re-set the two secrets.

**The account is on Workers Free** (BVJ, 2026-11-25, Study Desk Audit 9's
decision 1). The Free limits are the **account's**, shared by every Worker
and database on it: 100,000 D1 rows written a day, 50 queries per
request, Time Travel back 7 days, and Workers Logs kept 3 days. So a flood
of the notebook preview can also stop the policy report Worker's counts for
the rest of that day. **It stays on Free, production included, for now**
(BVJ, 2026-11-26, Audit 9's decision 2: “We won't need paid for quite
some time.”). What BVJ chose against a flood instead is the notebook
service's own ceiling and limits, and **the apps proving they are the apps
before accounts open** (App Attest and Play Integrity; the spec's “Still
open,” 86; the service's half is built and required nowhere yet,
2026-12-30). Workers Paid ($5 a month) raises each of those limits; when
the account moves, record it here and set a billing notification in the
dashboard.

### The notebook service's preview (deployed 2026-11-23)

The Study Desk's sync service (`workers/notebook-service/`; the plan's step
4c in `STUDY-DESK.md`). The preview was created and deployed on 2026-11-23
by a session at BVJ's word, with BVJ typing the secret. Production was
deployed on 2026-12-18: its own entry follows this one. **When either
breaks, the one-page protocol is `workers/notebook-service/RUNBOOK.md`.**

- **What it adds to the account**: a Worker, `litbible-notebook-preview`;
  a D1 database of the same name (western North America); one Worker
  secret, `PREVIEW_SECRET`, whose value is in BVJ's password manager and
  nowhere else; and a Custom Domain, `notebook-preview.litbible.net`, which
  puts one record in the zone that the Worker manages (in the inventory
  below). Code, bindings, the database's id, and the address are all in
  `workers/notebook-service/wrangler.jsonc`.
- **Losing it loses nothing.** Everything on the preview is test data. No
  reader's notebook is there, and nothing is restored: recreate it from
  the service's README, "One-time setup," and tell the apps' sessions in
  `STUDY-DESK-FOR-THE-APPS.md` that the test accounts are gone.
- **Roll back** (code only, never the database), from
  `workers/notebook-service/`:
  `npx wrangler deployments list --env preview`, then
  `npx wrangler rollback --env preview` (or with a version ID). The
  README's "Roll back" has the detail, and "Wipe" clears the test data.
- **Who answers when it breaks**: BVJ first, BDR second (BVJ, 2026-11-23;
  BDR's part is BDR's to accept). **Anyone with write access to this
  repository can roll back, with no access to Cloudflare**: Actions,
  "Notebook service," "Run workflow" on `main`, environment `preview`,
  action `rollback` (empty version: the one before the current). That is the
  workflow `.github/workflows/notebook-service-deploy.yml`, BVJ's choice
  on 2026-11-23 over a member role on this account. **It is on, and was
  tried that day**: a deploy, a rollback, and a second deploy each
  passed. It also deploys the preview on every merge to `main` that
  touches the service. Its token and environment are in the secrets
  table below; if GitHub Actions is down, BVJ rolls back by hand, as
  above.
- **A break pauses sync and loses nothing**, on the preview and later in
  production: every device keeps its own notebook.
- **Sign-in (the plan's step 4e, 2026-11-24) added no resource and no
  secret.** A passkey signs in with `litbible.net` as the relying party,
  set by three variables in `wrangler.jsonc` (`PASSKEY_RP_ID`,
  `PASSKEY_ORIGINS`, `PASSKEY_LOCAL_ORIGINS`), none of them a secret. It
  leans on two files the **site** serves, `apple-app-site-association` and
  `assetlinks.json` in `public/.well-known/`: if either stops being served
  as it is, the apps lose their passkeys for the site along with their
  links. **Sign in with Apple is on in the preview (2026-11-27), for the
  iOS app to test, and Sign in with Google since 2026-11-28.** Apple's are the
  variables `APPLE_CLIENT_IDS`, `APPLE_TEAM_ID`, and `APPLE_KEY_ID` in
  `wrangler.jsonc` and one Worker secret, `APPLE_PRIVATE_KEY` (the secrets
  table below). They come from **BDR's Apple developer account**, a
  dashboard the preview now depends on: its Certificates, Identifiers &
  Profiles page holds the app's identifier with Sign in with Apple and the
  key, and only there can the key be revoked or a new one made. Google's,
  the variable `GOOGLE_CLIENT_IDS` (no secret), come from **BDR's Google
  Cloud project**, another dashboard the preview now depends on: its OAuth
  clients (the iOS app's and the website's) and its consent screen, which
  is in Production, its branding verified (BDR, 2026-12-18).
- **The spare key's secret is on the preview since 2026-12-13** (step
  SK3): one Worker secret, `SERVICE_KEY_1` (the secrets table below), and
  two variables in `env.preview` of `wrangler.jsonc`, `SERVICE_KEY_CURRENT`
  and `SERVICE_KEY_PUBLIC_1`, neither of them a secret. The secret is the
  private half of the service key. With it the service's code opens the
  spare key of each notebook whose reader keeps the default: to check it,
  to hand that notebook's key to a session signed in to its account, and
  to seal it again for the next service key if this one is replaced.
  **No person uses it** (BVJ, 2026-11-26), no request or tool returns a
  reader's key to anyone but that account's own session, and BVJ made it
  with a script that handed it to Wrangler unseen. **No copy of the
  preview's exists anywhere but Cloudflare** (BVJ, 2026-12-13), and a
  Worker secret can't be read back. **Losing it loses no notebook and no
  note**: every device that has joined keeps its key and syncs as before.
  What is lost is each spare key sealed to it, so a reader who keeps the
  default can't add a device by signing in, and can't get the synced copy
  back after losing every device, until one of their devices makes a new
  spare key against a new service key. On the preview that is test data:
  make a new key (`workers/notebook-service/RUNBOOK.md`, 11). **If it
  leaks**, the same section: it opens notes only together with the
  database or a sign-in to the reader's account.
- **Turnstile before a new account is on in the preview** (built in step
  4h, 2026-11-24; configured 2026-11-25). It is a third Turnstile widget,
  the notebook service's own, apart from the two forms': Managed, for the
  hostname `litbible.net` alone (the dashboard didn't take `localhost`). Its
  site key is the variable `TURNSTILE_SITE_KEY` in `env.preview` of
  `wrangler.jsonc`, and its secret key the preview's Worker secret
  `TURNSTILE_SECRET` (the secrets table below), which `secrets.required`
  holds a deploy to. With either missing the check is off. Production has
  neither yet. If the widget is lost, make
  a new one, put its site key in `wrangler.jsonc`, and re-set the secret.

### The notebook service's production (deployed 2026-12-18)

Step 4f of the plan wrote everything production needs into the repository
and created nothing. **On 2026-12-18 BVJ deployed it** (the weekend BVJ
set on 2026-12-17), by the steps in `workers/notebook-service/README.md`,
"Production": a session at BVJ's word made the database, applied the
migrations, and made the first deploy by hand; BVJ set the three secrets,
made the service key, and set up the workflow, whose first production
deploy (BVJ approving) passed the same night. It answers at
`https://notebook.litbible.net`. **No reader's notebook is on it yet**:
the private beta's testers are the first. Every deploy is BVJ's.

- **What it adds to the account**: a Worker,
  `litbible-notebook-production`, made 2026-12-18 by setting its first
  secret; a D1 database, `litbible-notebook`, made 2026-12-18 with
  **`--jurisdiction=us`**, so it runs and stores its data only in the
  United States (`/privacy` says "North America"; a jurisdiction is fixed
  as a database is made and can never change, so a database made again
  from nothing must take the same flag). Its id is in `wrangler.jsonc`; an
  id is not a secret. The first deploy added a Custom Domain,
  `notebook.litbible.net`, with one record in the zone (in the inventory
  below); a cron trigger, hourly; and three rate limit bindings, which are
  configuration and no resource. It runs on Workers Free for now (BVJ,
  2026-11-26; above).
- **What it will hold**: every signed-in reader's notebook, sealed on their
  devices, and the plain fields
  `STUDY-DESK-ENCRYPTION.md` lists under "What the service holds." **This
  is the one thing in the whole deployment that the repository cannot
  rebuild.** The service never has a notebook's key, save one case: for a
  reader who keeps the default it holds a spare key that its own code can
  open with the service key (next).
- **Its service key, the spare key's secret** (step SK3, 2026-12-13;
  **made by BVJ on 2026-12-18**, with its offline copy). Production has a key of its own, never the preview's:
  the Worker secret `SERVICE_KEY_1`, with its public half and its id as
  variables in `wrangler.jsonc`. **It is the one secret in this deployment
  whose loss costs readers something, and the one whose leak can expose
  notes.** *Lost* (with no copy): no notebook is lost, and each default
  reader's spare key is dead until one of their devices makes a new one,
  so a reader who loses every device first can't get the synced copy
  back. *Leaked, together with the database*: the synced notes of every
  reader who keeps the default can be read. So **one offline copy is made
  as the key is made** (BVJ, 2026-12-13), it goes in the sealed
  instructions and nowhere else ("If the owner can't act"), and replacing
  a key that may have been seen is `workers/notebook-service/RUNBOOK.md`,
  11. A reader who turns on "End-to-end encryption" depends on none of
  this.
- **Its backup is D1's Time Travel**: any minute of the last 30 days (7 on
  the Free plan), restored with `wrangler d1 time-travel restore`. There is
  no other copy, by design: a second copy is a second place a deleted
  account would linger. BVJ kept it so (2026-11-26, Audit 9): every
  notebook also lives on its reader's devices, so losing the account loses
  no notes, and a copy outside Cloudflare would be one more place holding
  everyone's sealed data. A restore undoes deletions made since, so it is
  BVJ's call each time (`RUNBOOK.md`, 4).
- **Losing the database entirely** loses the synced copies and no reader's
  notebook: every device holds its own, whole, and pushes it again once a
  reader signs in and sets up. They would need their recovery code or
  passkey only for a notebook the service still held, so a new, empty
  database means every reader sets up again as a first device.
- **Deleting accounts depends on the hourly run**, which carries out
  requests that waited seven days. If the cron trigger is lost, nothing is
  deleted until it is back (`RUNBOOK.md`, 6).
- **Roll back, and who answers**: as for the preview, with environment
  `production` in the workflow. The workflow's production jobs never run on
  a merge; they run only from "Run workflow" on `main`, and have since
  2026-12-18, when BVJ set `NOTEBOOK_PRODUCTION_DEPLOYS` to `on`. A deploy
  waits for BVJ's approval (`notebook-production`); a rollback waits for no
  one (`notebook-production-rollback`), so BDR can roll back alone.
- **The site serves one page for it**, `/delete-account/`, the address
  Google Play asks for. It is out of search and the sitemap until accounts
  open.

### The policy's report Worker (deployed 2026-11-25)

Counts the reports browsers send about the site's content security policy
(`workers/csp-reports/`; the plan's step 4i in `STUDY-DESK.md`). It was
created and deployed on 2026-11-25, on BVJ's go-ahead that day, by the
steps in `workers/csp-reports/README.md`, "One-time setup," which is also
how to make it again from nothing.

- **What it added to the account**: a Worker, `litbible-csp-reports`; a D1
  database of the same name, in Western North America (its id is in
  `wrangler.jsonc`; an id is not a secret); a route on the zone,
  `litbible.net/csp-report`, with no DNS record; a cron trigger, once a
  day at 04:41 UTC; and one rate limit binding, which is configuration and
  no resource. **No secret, and no token.**
- **What it holds**: counts of reports by day, rule, blocked origin, page
  path, and browser family, each deleted after 30 days. Nothing about a
  reader. **Losing it loses nothing that matters**: the counts were a
  working list for enforcing the policy (step 4i), and since then they
  show what the enforced policy blocked; they start again from the next
  report.
- **If it is down or gone**: no page breaks. The static site answers at
  the address and refuses each report (405), and nothing is counted until
  it is redeployed.
  The policy itself is in `public/_headers` and doesn't depend on it.
- **Deleting old counts depends on the daily run.** If the cron trigger is
  lost, counts outlive the 30 days the privacy page gives; redeploying
  restores the trigger, and the README's "Stop, roll back, or wipe" has
  the command that deletes every count by hand.
- **It deploys by hand**, with no workflow and no GitHub secret.

## DNS record inventory (litbible.net zone, 2026-07-18)

Captured from live DNS + the Cloudflare dashboard. All values here are
public by nature (anyone can query them), so committing them is safe; the
DKIM public keys can also be re-issued from the matching provider
dashboard if this list ever drifts. Unless noted: TTL Auto, DNS only
(not proxied).

**Site (Cloudflare Pages)** — both **Proxied** (orange cloud):

```
litbible.net       CNAME  litbible.pages.dev
www.litbible.net   CNAME  litbible.pages.dev
```

**`www` is sent to `litbible.net` by a Redirect Rule on the zone**
(Rules, Redirect Rules; added 2026-11-30, `STUDY-DESK-FOR-THE-APPS.md`,
ask 12). It lives in the dashboard alone, since Pages' `_redirects` can't
match a host. Named "Redirect from www to litbible.net, except app files
and API":

- **When**, a custom filter expression:
  `(http.host eq "www.litbible.net" and not starts_with(http.request.uri.path, "/.well-known/") and not starts_with(http.request.uri.path, "/api/"))`
- **Then**, Dynamic: `concat("https://litbible.net", http.request.uri.path)`,
  **301**, query string preserved.

**The two exceptions are load-bearing**: Apple and Google refuse the
apps' association files behind a redirect, and both apps claim `www`'s
links and read the content API from `www`. Without the rule, a reader on
`www` can't sign in (the notebook service allows only
`https://litbible.net`) and the contact and app-support forms answer 405
(their Worker is routed on `litbible.net` alone).

**The private beta's address (a Pages custom domain on a branch)**, added
2026-12-18 by BVJ and **Proxied** (`STUDY-DESK.md`, the private beta's
decisions of 2026-12-18, "What the address takes"). It is a custom domain
of the `litbible` Pages project whose record points at Featherboa's
branch alias, so the address always shows that branch's latest build.
**It must stay proxied**: Cloudflare's "Add a custom domain to a branch"
says any other record sends the address to `main`'s production build.
To make it again, add `beta2027.litbible.net` under the project's Custom
domains (Set up a custom domain, Continue, Activate domain), then edit
the CNAME the dashboard made, from `litbible.pages.dev` to the alias
below.

```
beta2027.litbible.net  CNAME  claude-featherboa-build.litbible.pages.dev
```

**It comes down at the launch**, all of it together: the custom domain
in the Pages project and this record; its two entries in the notebook
service's production `ALLOWED_ORIGINS` and `PASSKEY_ORIGINS`
(`workers/notebook-service/wrangler.jsonc`); and, from the website's code,
its host in the account gate and its noindex rule in `public/_headers`
(Featherboa's branch, PR #933).

**The notebook service's preview (a Worker Custom Domain)**, added
2026-11-23 and **Proxied**. The Worker manages it (the dashboard lists it
as a record of type "Worker"), so it is never rebuilt by hand:
`npm run deploy:preview` in `workers/notebook-service/` makes the record
and its certificate again.

```
notebook-preview.litbible.net  Worker  litbible-notebook-preview
```

**The notebook service's production (a Worker Custom Domain)**, added
2026-12-18 by its first deploy, the same way: `npm run deploy:production`
makes the record and its certificate again.

```
notebook.litbible.net  Worker  litbible-notebook-production
```

**Mail: Google Workspace** (re-obtainable from the Google Admin console):

```
litbible.net  MX  1  aspmx.l.google.com
litbible.net  MX  5  alt1.aspmx.l.google.com
litbible.net  MX  5  alt2.aspmx.l.google.com
litbible.net  MX 10  alt3.aspmx.l.google.com
litbible.net  MX 10  alt4.aspmx.l.google.com

google._domainkey.litbible.net  TXT  "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAmDwbQjBO/VNV0Zjxgn8XdObQCY/32ayX47FOGRwssQzNPORm1QTDQ9e1ORzXQTElQmHyEAgKUn+FUaHXjDjEEPM3f+29U13LdwmYndYJncHAwcHxjWpxxiD7n6CFRQtikuELkB2M3gXBR2CIomvBpzWBkmbP3Wj20oHQbukbQB9Y60oJiVP0ZqYjnvvqom2B2ix7VUeOkO8jbEp2lKnenmqoyIQqmrq5PXL649VG+lktk3/BH2ryVZpN/RLSsXenwvYpccIHrjKFpGgVDyq3GvyOybpHgU4Ii6im457nUoO3DKiErMfXxCrnuMiMPJmSFAH7FEy9KiCpEJN2HO8NSQIDAQAB"
```

**Sender authorization (SPF/DMARC)** — the SPF names every service allowed
to send as `@litbible.net` (Google, Brevo/Sendinblue, Resend); DMARC
reports go to Brevo:

```
litbible.net         TXT  "v=spf1 include:_spf.google.com include:sendinblue.com include:spf.resend.com ~all"
_dmarc.litbible.net  TXT  "v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com"  (TTL 1 hr)
```

**Brevo (newsletter) sender verification** (re-obtainable from Brevo →
Senders & Domains) — TTL 1 hr:

```
brevo1._domainkey.litbible.net  CNAME  b1.litbible-net.dkim.brevo.com
brevo2._domainkey.litbible.net  CNAME  b2.litbible-net.dkim.brevo.com
litbible.net                    TXT    "brevo-code:70c3c17ad3503b1780148a5dd4e60c83"
```

**Resend sending domain `send.litbible.net`** (Resend rides Amazon SES;
re-obtainable from the Resend dashboard → Domains) — TTL 1 hr:

```
send.litbible.net             MX 10  feedback-smtp.us-east-1.amazonses.com
send.litbible.net             TXT    "v=spf1 include:amazonses.com ~all"
resend._domainkey.litbible.net TXT   "p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDE/7c+OCggxgVvc6kTuoVrFyYcRUtjrdoa4WLX+qAZU0E692d05SF+Hr5BGykNpzOVkf9pVX+NCHYvQTzyD+E39cqOdH9hDpCWxTnlWpn35c7uoeGU+JEZQGsQJCW9RPbq95QKcoO0k2c5LBXB/K8sHORypNh+RraEcCyioPUFoQIDAQAB"
```

The Resend account is **BDR's**, set up as part of mobile-app development
(owner recollection, 2026-07-18) — nothing in this repo sends through it,
and nothing in the apps does either (BDR, 2026-12-04).
Note that the root-domain SPF above also authorizes Resend, so mail from
that account can authenticate as `@litbible.net`; if BDR ever retires it,
remove `include:spf.resend.com` from the root SPF and delete these three
records.

**Domain verifications & identity:**

```
litbible.net           TXT  "google-site-verification=MQZCS0t6moLPzAzJjx-BCpUAQENurGJAH98-lTfHTYw"
litbible.net           TXT  "google-site-verification=_2kFeFBVTizJaErUwI3zE_Ce9rHlwNb42ry0ZqSeReI"
litbible.net           TXT  "google-site-verification=c7Q0OI0zszhFmXSnGKuE-1ClpxhY8Ykm34OJkbL_9ZI"
litbible.net           TXT  "google-site-verification=2kjaNWM8Ab69QU5fh1c5KIyuJv2aTjkmd3EnXFnc_3E"
litbible.net           TXT  "openai-domain-verification=dv-MhhUKHf7qEoB37QyXXiwuL6e"
_atproto.litbible.net  TXT  "did=did:plc:5z5apkm7ns4nytgpqaibttvx"
```

The `_atproto` record is the **Bluesky handle verification** (it lets a
Bluesky account use `litbible.net` as its handle); the DID is permanent,
so rebuild it verbatim. Google/OpenAI verifications can be re-issued from
Search Console / the OpenAI dashboard if lost. The fourth Google record
was found live on 2026-12-18 and wasn't listed here before. Search
Console lists three verified owners (BVJ's two Google accounts and the
one BDR uses for the apps) against four records, and which token is
whose isn't recorded. BDR's verified ownership is what Google's sign-in
verification relies on (`STUDY-DESK.md`, “Decisions,” 2026-12-18, the
beta), so don't remove one without asking BVJ and BDR: removing an
owner's token unverifies that owner.

**Agent discovery (A2A):**

```
_a2a._agents.litbible.net  SVCB  1 litbible.net. mandatory="alpn,port" alpn="a2a" port="443"
```

## Secrets (names and locations only — never values)

**Worker secrets** — re-set from `workers/contact-form/` with
`npx wrangler secret put <NAME>` (interactive prompt; values never touch
shell history). Documented in `wrangler.toml`'s comments:

| Name | What it is |
|------|------------|
| `TURNSTILE_SECRET` | Secret key of the /contact Turnstile widget |
| `DEST_EMAIL` | Verified Email Routing destination for /contact mail |
| `DISPLAY_TO` | Optional branded alias shown in /contact's `To:` header |
| `APP_SUPPORT_TURNSTILE_SECRET` | Secret key of the /app-support widget |
| `APP_SUPPORT_DEST_EMAIL` | Verified destination for /app-support mail |
| `APP_SUPPORT_DISPLAY_TO` | Optional alias for /app-support's `To:` header |

**GitHub Actions secrets** (repo → Settings → Secrets → Actions):

| Name | What it is |
|------|------------|
| `RELEASE_NOTES_PAT` | Fine-grained PAT (Contents: read/write on this repo, owned by a branch-ruleset-bypass account) that lets `release-notes.yml` push its auto-generated commit straight to `main`. If it is revoked, the workflow fails on the push step; mint a new fine-grained PAT with the same scope and update the secret. |
| `LSC_SYNC_TOKEN` | Fine-grained PAT scoped to **`liberatingscripture/liberatingscripture.github.io`** only, with **Issues: read/write**. Lets `apps-mirror-notify.yml` open an issue on the LSC repo when a mirrored `/apps` file or `/privacy` changes here. The built-in `GITHUB_TOKEN` cannot write to another repo, which is why this exists. Two distinct failure modes: if the secret is **absent** the workflow logs a warning and exits 0, so the run stays green and the only symptom is that LSC silently stops being told; if the token is **present but revoked** the `gh` call 401s and the step fails red under Actions' default `bash -e`. Recovery either way: re-mint with the same scope and update the secret. |

**Both are deliberately set to never expire.** These workflows are meant to
run unattended for long stretches, and a lapsed token is a recurring, quiet
failure in exchange for a control that only ever bounds the window of an
*undetected* leak. The accepted trade is that **nothing rotates them for you,
so revoking by hand is the only kill switch** — which is what makes this
section worth keeping accurate. If the owning account is ever compromised,
pull `RELEASE_NOTES_PAT` first: it can write to `main` past the branch
ruleset, where `LSC_SYNC_TOKEN` can only open issues on a public repo.

**The notebook service's preview** (see "The notebook service's preview"
above). The first four have been set since 2026-11-23, when BVJ turned the
deploy workflow on; the rest are not set yet:

| Name | Where | What it is |
|------|-------|------------|
| `PREVIEW_SECRET` | Worker secret, the `preview` environment only | What the preview's own way in asks for, so the apps' sessions can get a test session before sign-in exists. Set from `workers/notebook-service/` with `npx wrangler secret put PREVIEW_SECRET --env preview`. If it leaks or is lost, set a new value (32 or more random characters) and give it to BDR privately; sessions already made keep working, and all it ever reaches is test data. Production is never given it. |
| `CLOUDFLARE_API_TOKEN` | GitHub environment `notebook-preview` (limited to `main`) | A Cloudflare API token, named `litbible-notebook-preview-deploys` on the account's API tokens page, that can deploy and roll back Workers and run D1 migrations on this account, and nothing else (Workers Scripts, Workers Tail read, and D1 on the account; Workers Routes on the `litbible.net` zone). Never expires, like the two tokens above and for the same reason. Kill switch: Cloudflare dashboard, Account API tokens, "Roll" (then update this secret) or "Delete." Losing it stops the workflow and nothing else; deploys by hand still work. |
| `CLOUDFLARE_ACCOUNT_ID` | the same environment | The account's ID. Not a secret in itself; kept beside the token. |
| `NOTEBOOK_PREVIEW_SECRET` | the same environment, optional | The same value as `PREVIEW_SECRET`, so that a deploy can run its own check against the preview. Change the two together. |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | GitHub environments `notebook-production` (the deploy, BVJ as required reviewer) and `notebook-production-rollback` (the rollback, no reviewer; BVJ, 2026-11-26), **both made by BVJ on 2026-12-18**, each limited to `main` | Production's own copy of the two above, for the workflow's production jobs. The token is a second one, named `litbible-notebook-production-deploys` on the account's API tokens page, with the preview's four permissions and no more (on the account: Workers Scripts, Workers Tail read, and D1; on the `litbible.net` zone: Workers Routes), no expiry, and every IP address allowed (GitHub's runners change). The same value is in both environments. Proved the night it was made by a production deploy from the workflow. Same kill switch: "Roll" (then update both environments' secret) or "Delete." |
| `APPLE_PRIVATE_KEY` | Worker secret of the notebook service's preview, **set 2026-11-27**, and of its production, **set 2026-12-18** (by BVJ, read from the file by path); required in both | The Sign in with Apple key from BDR's Apple developer account: the whole text of its `.p8` file. Sign in with Apple is on where it and its three variables are set (the service's README, "Apple and Google"). BVJ set it from the file, `Get-Content -Raw "<path>" \| npx wrangler secret put APPLE_PRIVATE_KEY --env preview`. **The preview's first key was temporary** (BVJ, 2026-11-27): it reached a conversation with an assistant. **BDR's second key replaced it on 2026-11-30** (its id, `GAFMB7BPZC`, is `APPLE_KEY_ID`; BVJ pasted it at a prompt that hands it to Wrangler unseen), and the first is BDR's to revoke. Production takes the second too (BVJ, 2026-11-30), though 12 of its 32 secret bytes showed in a conversation while it was set (the service's README, "Apple and Google"). The service uses it to sign the short-lived token Apple asks for when it trades a sign-in's code or revokes a refresh token, and for nothing else. If it leaks: revoke the key in the Apple developer account (Certificates, Identifiers & Profiles, Keys), make a new one, and set the new key and its `APPLE_KEY_ID`. Apple lets a key be downloaded once, so a lost file means a new key. |
| `SERVICE_KEY_1` | Worker secret of the notebook service's preview, **set 2026-12-13**, and required there; production's own, a different key of the same name, **set 2026-12-18** and required there | The spare key's secret: the private half of the service key (32 bytes, base64url), whose public half is the variable `SERVICE_KEY_PUBLIC_1`. With it the service's code opens the spare key of a reader who keeps the default; no person uses it. BVJ made it with `node scripts/make-service-key.mjs --env preview --sk 1` in `workers/notebook-service/`, which handed the private half to Wrangler and printed only the public half: it was never shown, typed, or copied, and **there is no offline copy of the preview's** (BVJ, 2026-12-13). A replacement takes the next number (`SERVICE_KEY_2`), and the old name stays until the service has moved every spare key off it. **Lost**: no notes are; the spare keys sealed to it are dead until a device remakes each. **Leaked**: replace it. Both are `workers/notebook-service/RUNBOOK.md`, 11. **Production's** was made by BVJ on 2026-12-18 with `--env production --yes-production --sk 1 --offline-copy`, alone at a terminal, and has **one offline copy, in the sealed instructions** ("If the owner can't act"); its public half is in `wrangler.jsonc`. |
| `PLAY_INTEGRITY_DECRYPTION_KEY`, `PLAY_INTEGRITY_VERIFICATION_KEY` | Worker secrets of the notebook service, **not set anywhere yet** (2026-12-30), and required nowhere until accounts open | The two keys BDR gets from Play Console (the app's Play Integrity settings, classic requests, keys the developer manages): one opens the verdict the Android app sends with a new passkey account, and one checks that Google signed it. BVJ sets each from BDR's file by path (the service's README, "The apps' attestation"). They reach no reader's data. If they leak or are lost, BDR makes a new pair there and BVJ sets both. Switching Play Console back to Google's own keys stops these at once. |
| `TURNSTILE_SECRET` | Worker secret of the notebook service's preview, **set 2026-11-25**, and of its production, **set 2026-12-18** (by BVJ, the same value); required in both | The secret key of the notebook service's own Turnstile widget (not the /contact form's secret of the same name, which belongs to the forms' Worker). With its public partner, the variable `TURNSTILE_SITE_KEY`, it turns on the check before a new account (the service's README, "Turnstile before a new account"). BVJ typed it at Wrangler's own prompt, `npx wrangler secret put TURNSTILE_SECRET --env preview`, and production's the same way on 2026-12-18. If it leaks, set the new one in both: rotate the secret in the widget's settings in the Turnstile dashboard and set the new one. |

The workflow is switched by two repository **variables** (not secrets):
`NOTEBOOK_PREVIEW_DEPLOYS` (`on` to enable it; absent, both of its jobs are
skipped) and `NOTEBOOK_PREVIEW_URL` (the preview's address). Production's
two jobs have their own pair, **both set by BVJ on 2026-12-18**:
`NOTEBOOK_PRODUCTION_DEPLOYS` (`on`) and `NOTEBOOK_PRODUCTION_URL`
(`https://notebook.litbible.net`, which the deploy's check reads). Each is
a repository variable, never an environment's: the jobs read the switch
before they enter an environment.

**The policy's report Worker has no secret**, in Cloudflare or in GitHub.
Its counts are read with Wrangler's own login on the owner's machine.

There are **no other secrets**. The site build needs none (the podcast fetch
is an unauthenticated public feed; Brevo/GiveLively integrations are
public-key/embed-only).

## From-zero redeploy

**Site** (any machine with Node + npm):

```sh
git clone https://github.com/liberatingscripture/litbible
cd litbible
npm ci
npm run build        # full pipeline; output in dist/
```

In normal operation there is no manual deploy: **push to `main` and the
git-connected Pages project builds and deploys itself.** Only if the Pages
project itself was lost do you recreate it in the Cloudflare dashboard and
reconnect it to the GitHub repo (build command `npm run build`, output
directory `dist`), then attach the `litbible.net` and `www.litbible.net`
custom domains (and, until the launch, `beta2027.litbible.net` on
Featherboa's branch), and remake `www`'s Redirect Rule if the zone lost it
(the DNS inventory below has both whole).
`public/_headers` ships in the build, so security headers, caching rules,
and the API `no-store` rules need no dashboard configuration. Redirects and
the sitemap live in `astro.config.mjs` — also no dashboard config.

**Worker** (must be live *before* the site, or form POSTs hit a Pages 404):

```sh
cd workers/contact-form
npm install
npx wrangler login
# re-set the six secrets listed above (wrangler offers to create the
# Worker on the first `secret put` — say yes)
npm run deploy       # attaches both routes from wrangler.toml
```

Full step-by-step (Email Routing verification, Turnstile widget creation,
smoke tests) is in `workers/contact-form/README.md`.

**The notebook service's preview** (independent of the site and of the
forms' Worker, and holding only test data): `workers/notebook-service/README.md`,
"One-time setup." Its last step runs a scripted check against the deployed
service. **Production**, once it exists: the same README, "Production."
Its code and configuration come back from the repository; **its data comes
back only from D1's Time Travel**, and only within 30 days.

**The policy's report Worker** (independent of everything else, with no
secret): `workers/csp-reports/README.md`, "One-time setup," whose last
step checks it. A new database has a new id, which goes into
`wrangler.jsonc`. Its counts are not worth restoring.

**Verify after redeploy:**

- Site loads; a chapter page and `/read/<book>` render.
- `/api/version.json` responds (the mobile apps gate all syncing on it).
- Submit `/contact` and `/app-support` once each; confirm both emails
  arrive with a working `Reply-To`.
- Newsletter footer form still posts to Brevo (sibforms).
- `curl.exe -i https://litbible.net/csp-report` answers `405` with
  `allow: POST` (the policy's report Worker; a `404` means the static site
  is answering there and the Worker is not deployed).

## The mobile apps

The iOS/Android apps sync from `litbible.net/api/*` and store content
locally, so a site outage degrades them gracefully — readers keep their
last-synced text. Recovery order therefore doesn't need to rush for the
apps; just ensure `/api/version.json`, `/api/manifest.json`, and
`/api/data/*` are serving (all generated by `npm run build`) and the
`no-store` headers from `public/_headers` are active.

**What this section doesn't have yet** (asked of BDR on 2026-11-30;
`STUDY-DESK-FOR-THE-APPS.md`, ask 27): the accounts the apps themselves
rest on, who can act on each if BDR can't, and what stops when. That is
each store's developer account, the Apple developer account's identifiers
and keys, BDR's Google Cloud project, and the apps' own repositories. The
notebook service's sign-in already depends on two of them ("The notebook
service's preview," above). When BDR's answer comes, its outline goes
here, by pull request.

## Off-Cloudflare integrations (degrade independently)

- **Brevo** — the footer/courses subscribe forms and /unsubscribe post to
  hardcoded `sibforms.com` endpoints. **The subscriber list lives only in
  Brevo — no export is kept as of 2026-07-18.** It is the one dataset in
  the whole system with no second copy; if the list grows to matter,
  start a periodic CSV export (Brevo dashboard → Contacts → Export) and
  update this line. The site itself is unaffected by a Brevo outage.
- **RedCircle** — the build fetches the podcast feed but a fetch failure
  falls back to the committed snapshot (`src/data/podcast-feed.xml`) and
  never fails the build. Audio files live on RedCircle only, in an
  account **BDR manages**. The site owner can sign in to it too, with the
  podcast's own login (BDR, 2026-12-04), so either can drive podcast
  recovery.
- **GiveLively** — donation widget is an embed; nothing to recover on our
  side beyond the account (login in the private Drive doc).
