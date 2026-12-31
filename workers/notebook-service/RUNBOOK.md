# When the notebook service breaks

One page. For BVJ, who answers first, and BDR, who answers second (BVJ,
2026-11-23). The longer reference is `README.md` beside this file.

**First, what a break costs: sync pauses, and nothing is lost.** Every
device keeps its own whole notebook and works without the service. So there
is time to read this page. Don't hurry a fix into production.

| | Preview | Production |
|---|---|---|
| Address | `https://notebook-preview.litbible.net` | `https://notebook.litbible.net` (deployed 2026-12-18) |
| Worker | `litbible-notebook-preview` | `litbible-notebook-production` |
| Holds | test data only | readers' notebooks, sealed |
| `--env` | `preview` | `production` |

## 1. Is it broken, and how?

```bash
curl -s https://notebook-preview.litbible.net/     # or production's address
```

- **`{"time":…,"service":"lit-notebook",…}`**: the Worker is up. Watch its
  log live: `npx wrangler tail --env preview` (or `--env production`) from
  this directory, or the dashboard's real-time log (Workers & Pages, the
  Worker, Logs). **Nothing is stored** (BVJ, 2026-11-26), so a failure that
  is over can't be read back: watch while it happens again, or while a
  reader tries.
- **No answer, or Cloudflare's own error page**: the Worker or its address
  is down. Check https://www.cloudflarestatus.com first. If Cloudflare is
  well, roll back (2).
- **Every request answers `error` (500)**: read the log's `failure` lines.
  `"failure":"Error"` on every route, right after a deploy, most often
  means a binding is missing (the service refuses to run without its three
  rate limiters, on purpose). Roll back (2).
- **`d1` in a `failure` line**: the database. If it began with a deploy,
  roll back (2). If not, see (4). If every route fails at once with no
  deploy, and the account is on Workers Free, D1's day of writes may be
  spent (100,000 rows): it comes back at midnight UTC, or within minutes
  of moving the account to Workers Paid (BVJ).
- **Readers are told `slow_down` (429)**: the limits. See (6).
- **A reader is told their account is full (`too_large` with
  `"what":"account"`, 413)**: it holds 100,000 rows or 100 MB. See (6).
- **Only Apple sign-ins fail (`provider`, 502)**: Apple is unreachable or
  its key is wrong. Nothing else is affected. See (5).
- **Only new accounts with a passkey fail, and only from an app**: the apps'
  attestation. `attestation_refused` (403) names the check that said no.
  `error` with `AttestationSettingBroken` in the log means one of Play
  Integrity's two keys is wrong: set them again, or delete one to turn that
  check off (README, "The apps' attestation"). If every Android phone is
  refused with `form`, ask BDR whether Play Console was switched back to
  Google's keys, which stops ours at once.
- **Harm that rolling back can't stop** (the stored data is what's wrong,
  or one account is filling the database or spending the day's writes):
  switch the service off (10), then find the cause.

A log line never holds an id, an account, or an address. To find one
reader's trouble, ask them what their device says: the refusal's word is
enough.

## 2. Roll back the code (BVJ or BDR, no Cloudflare access needed)

GitHub, Actions, **"Notebook service,"** "Run workflow" on `main`:
environment `preview` or `production`, action `rollback`, version empty
(the one before the current) or a version ID, and a few words of why.

By hand, with `wrangler login` on BVJ's account, from this directory:

```bash
npx wrangler deployments list --env production
npx wrangler rollback --env production --message "why"
```

**A rollback returns the code in seconds and never touches the database.**
A migration is never undone, and every migration is written to work with
the version before it, so rolling back one version is always safe.
Production's rollback waits for no reviewer: it has an environment of its
own (`notebook-production-rollback`), so BDR can run it alone.

**Then switch deploys off (3) before anything merges.** A merge that
touches the package deploys `main`, which is the code you just rolled back
from. A rollback waits in a queue apart from the deploys, so a merge can't
cancel one that is waiting, but a merge can still land after it. The switch
stops rollbacks too, so turn it on again to roll back further. Once the fix
is merged, turn it on and run the workflow's deploy by hand, since the
merge itself deployed nothing.

Then check: `npm run check:production -- https://notebook.litbible.net`, or
for the preview, `npm run walkthrough -- https://notebook-preview.litbible.net`.

**Count the rows again after a rollback past Audit 9's ceiling** (migration
`0004`, BVJ, 2026-11-26). The code before it stores rows without counting
them, so once the code that counts is back, each account's `row_count` and
`row_bytes` may be wrong for whatever was pushed or removed in between. A
count too low lets an account past its ceiling; one too high refuses a
reader early. This counts every account again, from its rows (the
migration's own statement). It is safe while readers push, since a push
moves the counts in the same step that stores its rows:

```bash
npx wrangler d1 execute DB --env production --remote --command "UPDATE accounts SET row_count = (SELECT COUNT(*) FROM rows WHERE rows.account = accounts.id), row_bytes = (SELECT COALESCE(SUM(size * 3 / 4), 0) FROM rows WHERE rows.account = accounts.id)"
```

## 3. Stop deploys while you think

Delete the repository variable `NOTEBOOK_PREVIEW_DEPLOYS` (or
`NOTEBOOK_PRODUCTION_DEPLOYS`), or set it to anything but `on`. Merges then
deploy nothing. Production never deploys on a merge in any case.

## 4. The data is wrong (production only; BVJ)

**Stop and think before this one: it sends every reader back in time.** D1's
Time Travel restores the whole database to a minute in the last 30 days (7
on the Free plan). Everything written since is lost from the service, and a
deletion carried out since is undone. Devices still hold their notebooks
and will push again, so records are not lost; a reader who deleted their
account in that window must delete it again, and should be told.

```bash
npx wrangler d1 time-travel info DB --env production
npx wrangler d1 time-travel restore DB --env production --timestamp=<RFC 3339 time>
```

It prints a bookmark for the state before the restore: keep it, since it is
the way back. On the preview, don't restore; wipe (`README.md`, "Wipe").

## 5. Apple

- **Apple is down**: Apple sign-ins answer `provider`, and an account with
  an Apple way in can't be deleted until Apple answers. Nothing to do but
  wait; the hourly run retries by itself.
- **The Apple key leaked or was revoked**: in BDR's Apple developer account,
  revoke the key and make a new one. BVJ sets it from the new `.p8` file
  (`Get-Content -Raw "<path>" | npx wrangler secret put APPLE_PRIVATE_KEY --env …`,
  README, "Apple and Google") and changes `APPLE_KEY_ID` in
  `wrangler.jsonc` to the id in the file's name. Set the secret and merge
  the id together: between the two, Apple's sign-ins fail with `provider`.
  The value goes nowhere else, a conversation with an assistant included.

## 6. Reading the hourly line, and the limits

Once an hour, at seventeen past, the service logs one line:

```json
{"job":"scheduled","deleted":0,"replaced":0,"canceled":0,"held":0,"failed":0,"more":false,"swept":{"sessions":0,"approvals":0,"challenges":0,"accounts":0,"accountsHeld":0,"remembered":0,"handovers":0,"notices":0},"spare":{"moved":0,"failed":0,"waiting":0,"dead":0}}
```

`spare` counts the spare keys of readers who keep the default, by the
service key each is sealed to (11): `moved` to the current key in this run,
`waiting` on an older key the deployment still holds, `dead` on a key it
holds no secret for, and `failed`. **All four are 0 unless a service key
has been replaced or lost.** If `spare` is missing from the line, the move
itself threw, and `failed` beside `held` counts it.

`swept.notices` counts the notices to one account deleted because a device
of that account said it was shown 90 days before (12). It is 0 unless BVJ
has written such a notice.

`swept.accounts` counts the accounts deleted because they never set up a
notebook: no notebook, no live session, and made (or replaced) more than
30 days ago (BVJ, 2026-11-26). A suspended account is never among them
(12). Up to 100 go in a run, oldest first. Nobody
asked for these deletions, so a number far above the sign-ups of a month
before is worth a look.

- **No such line at seventeen past, watched live**: the cron trigger may
  be gone. Dashboard: the Worker, Settings, Trigger Events. Redeploy (the trigger is in
  `wrangler.jsonc`). Nothing is lost meanwhile: requests that are due wait.
- **`held` above 0, hour after hour**: an account that should be deleted is
  being kept because Apple won't take the revoke (5). A reader asked to be
  deleted, so this one matters: find out why Apple refuses within a day or
  two. If Apple can't be mended, the decision to delete anyway is BVJ's
  (the spec's "Still open," 65).
- **`swept.accountsHeld` above 0, hour after hour**: an account never set
  up holds a token from Apple, and Apple won't take the revoke (5). It
  stays until Apple does. Nobody is waiting on it, so this is less urgent
  than `held`, but it is the same fault.
- **`failed` above 0**: a fault here. The `failure` line beside it has the
  kind. The request (or the account never set up) stays and is tried
  again; fix the cause.
- **`more: true`, hour after hour**: more than 100 requests fall due each
  hour. Raise `DUE_PER_RUN` in `src/scheduled.js`.
- **`swept.accounts` at 100, hour after hour**: more accounts are left
  unused than a run deletes, which is likely a program making them. Raise
  `UNUSED_PER_RUN`, and see the limits below.
- **Readers told `slow_down`**: one address is over 60 sign-in starts, 120
  pushes (`POST /rows`), or 1,200 requests a minute. A real crowd behind one
  address (a conference) can do that: raise the numbers in `wrangler.jsonc`
  and deploy. A flood is doing what the limit is for; if it hurts anyway,
  add a rate limiting rule on the zone in the dashboard (Security, WAF),
  which stops it before the Worker runs. A reader's device waits the
  `retry` it is given and goes on by itself.
- **A reader told their account is full** (`too_large`, `"what":"account"`):
  it holds 100,000 rows or 100 MB of sealed records (BVJ, 2026-11-26).
  Their changes stay on their devices; the website tries again each hour.
  Deleting entries frees room only slowly, since a deletion keeps a small
  record of itself. The ceiling is `accountRows` and `accountBytes` in
  `LIMITS`, `src/check.js`, and raising it is BVJ's call (a change to the
  spec, and a note for the apps). To see which accounts are largest, by
  count and never by name:

  ```bash
  npx wrangler d1 execute DB --env production --remote --command "SELECT row_count, row_bytes FROM accounts ORDER BY row_bytes DESC LIMIT 10"
  ```

  If a count looks wrong (say, after a rollback), count again (2).

## 7. An account won't delete

Deleting is one statement, and it either deletes everything or nothing. If
a very large notebook ever makes it fail (the log shows `d1` on
`DELETE /account`, or `failed` in the hourly line), the account is whole.
BVJ removes its rows in pieces and lets the request run again. This needs
the account's id, which no log holds; take it from the `waiting` table:

```bash
npx wrangler d1 execute DB --env production --remote --command "SELECT account, what, due FROM waiting WHERE due < datetime('now') ORDER BY due"
npx wrangler d1 execute DB --env production --remote --command "DELETE FROM rows WHERE account = '<id>' AND rev IN (SELECT rev FROM rows WHERE account = '<id>' LIMIT 5000)"
```

Repeat the second until it changes nothing. The next hourly run deletes the
rest. Do this only for an account whose request is in that table and due.

**An account never set up** (`swept.accountsHeld`, (6)) has no notebook and
so no rows: size is never why it stays. It stays because it holds a token
from Apple that Apple won't revoke (5), and goes by itself once Apple
answers. It also stays, rightly, the moment it is signed in to or sets up a
notebook: the deleting statement asks again.

## 8. A secret leaked

| What | Do |
|---|---|
| A deploy token (`CLOUDFLARE_API_TOKEN`) | Cloudflare dashboard, Account API tokens: "Roll," then update the GitHub environment's secret. It can deploy Workers and run migrations. It can't read a secret back, **but code it deploys can use the spare key's secret**, so after a leak check the Worker's deployments for one nobody made (`npx wrangler deployments list --env …`), and if there is one, treat the service key as leaked too (11) |
| `PREVIEW_SECRET` | Set a new one (`npx wrangler secret put PREVIEW_SECRET --env preview`), update `NOTEBOOK_PREVIEW_SECRET` in GitHub, give it to BDR privately. It reaches test data only |
| `APPLE_PRIVATE_KEY` | (5) |
| `PLAY_INTEGRITY_DECRYPTION_KEY`, `PLAY_INTEGRITY_VERIFICATION_KEY` | BDR makes a new pair in Play Console, and BVJ sets both (README, "The apps' attestation"). They open and check Google's verdicts about a phone, and reach no reader's data |
| `SERVICE_KEY_<sk>`, the spare key's secret | (11). **The one leak here that can open a reader's notes**, and only together with the database or a sign-in to that reader's account |
| A copy of the database | Tell BVJ. Notebooks in it are sealed. A reader who keeps the default has a spare key in it, sealed to the service key, which opens nothing without `SERVICE_KEY_<sk>`; that secret is never in the database or its backups. What is plain: Apple's and Google's account ids, passkeys' public keys, Apple's refresh tokens, dates, the record of hand-overs, and session token hashes (not tokens). Revoke Apple's tokens by rotating the Apple key, and end every session: `DELETE FROM sessions` |

No secret's value goes into a file, a commit, an issue, or a conversation
with an assistant. `DISASTER-RECOVERY.md` has every name.

## 9. Afterward

Write what happened in the pull request that fixes it. If readers were
affected, or a restore undid a deletion, BVJ decides what they are told. If
the apps must change anything, it goes in `STUDY-DESK-FOR-THE-APPS.md`.

## 10. Switch the service off (BVJ)

For when rolling back the code can't help: the stored data is what's
wrong, or one account is doing harm (BVJ, 2026-11-26; Audit 9's decision
8). Stop the service answering first, then find the cause. **Where it is
one account and the service can stay up, suspending that account (12) is
the lesser step**: find it (step 3 below), suspend it, and leave the rest
running.

1. **Stop deploys** (3). A deploy puts the address back, since `routes` in
   `wrangler.jsonc` names it.
2. **Remove the address.** Cloudflare dashboard: Workers & Pages, the
   Worker (`litbible-notebook-preview` or `litbible-notebook-production`),
   Settings, Domains & Routes, the Custom Domain
   (`notebook-preview.litbible.net` or `notebook.litbible.net`), Remove.
   It takes about a minute and changes no code. The website and the apps
   then say they're offline, and every notebook stays whole on its
   devices. The hourly run goes on, since it needs no address.
3. **Find the account**, by its counts (an id is no name):

   ```bash
   npx wrangler d1 execute DB --env production --remote --command "SELECT id, row_count, row_bytes, created FROM accounts ORDER BY row_bytes DESC LIMIT 5"
   npx wrangler d1 execute DB --env production --remote --command "SELECT account, COUNT(*) AS n FROM rows GROUP BY account ORDER BY n DESC LIMIT 5"
   ```

   The second counts the rows themselves, for when the first's counts may
   be wrong (after a rollback past migration `0004`; count again, (2)).
4. **Suspend it first (12)**: that stops it at once, tells its devices
   why, and deletes nothing. **Delete it, if that is the call (BVJ's),
   only after it has been suspended for 30 days**, unless a court or the
   law requires it sooner (BVJ, 2026-12-14; the spec's "A suspended
   account"). Not by hand if it holds a
   token from Apple (`SELECT COUNT(*) FROM apple_tokens t JOIN ways w ON
   w.id = t.way WHERE w.account = '<id>'` above 0): the service always
   tells Apple before an account goes, and a hand delete would skip that.
   Otherwise remove its rows in pieces, as in (7), until the statement
   changes nothing, then the account:

   ```bash
   npx wrangler d1 execute DB --env production --remote --command "DELETE FROM accounts WHERE id = '<id>'"
   ```

   **On Workers Free each row deleted counts against the day's 100,000
   rows written**, shared with every database on the account, and an
   index counts again. An account at the ceiling (100,000 rows) can take
   more than a day's allowance: spread it over days, with the service off
   or not. The ceiling keeps any account's delete within D1's 30 seconds,
   so the hourly run's own delete would also work; this is the route for
   an account nobody asked to delete.
5. **Switch it back on**: the same page, Add, Custom Domain, the same
   address. Then let deploys run again (3).

Try it once on the preview when convenient (BVJ's, 2026-11-26), telling
BDR first in case the apps are testing against it.

## 11. The service key (the spare key's secret)

`SERVICE_KEY_<sk>` is the private half of the service key: with it, the
service's code opens the spare key of each reader who keeps the default
(README, "The spare key"). **No person uses it.** It can't be read back,
and it is never typed, pasted, or shown: BVJ makes one with
`node scripts/make-service-key.mjs`, which hands it to Wrangler unseen.
Names only: `npx wrangler secret list --env …`.

**Requests answer `error` (500) and the log says `"failure":"SpareKeyFault"`.**
The deployment's key is broken: the secret and `SERVICE_KEY_PUBLIC_<sk>` in
`wrangler.jsonc` are not a pair, one of them is malformed, or an old key's
secret is still set while its public variable was removed. Only requests
that use a spare key fail (setup under the default, a change of key that
keeps one, a hand-over); sync goes on. Look at what the last deploy
changed in `env.….vars`, and roll back (2). If the pair itself is wrong
and no earlier deploy mends it, make a new key (below); a device then
makes each reader a new spare key.

**The key may have been seen** (a leaked secret, a deploy nobody made, an
offline copy out of place). Replace it. Each step is BVJ's:

1. Make the next key: `node scripts/make-service-key.mjs --env <env> --sk <next>`
   (for production, with `--yes-production` and `--offline-copy`). It
   refuses to write over a key that exists.
2. By pull request, in that environment's `vars`: add
   `SERVICE_KEY_PUBLIC_<next>` with the public half it printed, and set
   `SERVICE_KEY_CURRENT` to `<next>`. Add `SERVICE_KEY_<next>` to
   `secrets.required`. **Leave the old key's two names where they are.**
   Deploy.
3. From then on every new spare key is sealed to the new key, and each
   hourly run moves three stored ones to it. Watch the hourly line (6):
   `spare.waiting` falls to 0.
4. When `spare.waiting` is 0 and `spare.dead` is 0: remove the old secret
   (`npx wrangler secret delete SERVICE_KEY_<old> --env <env>`), then, by
   pull request, its public variable and its line in `secrets.required`.
   In that order: a public variable with no secret is harmless, and a
   secret with no public variable answers `error` to anything that still
   names the key.
5. **What replacing does not do**: it changes no notebook's key. Someone
   who had the old secret **and** a copy of the database from before step
   4 can still open the spare keys in that copy, and with them those
   notebooks as they then stood. If both may have leaked, that is a breach
   of readers' notes, and what `/privacy` promises readers then is BVJ's
   to carry out (`STUDY-DESK-LEGAL-RESEARCH.md`).

**The secret is gone** (deleted, or the Worker was made again without it).
The hourly line shows `spare.dead` above 0, and `GET /holders` lists those
spare keys as `dead`. Nothing a reader has is lost: every device that had
joined keeps its key and syncs. What stops: a reader at the default can't
add a device by signing in, and one who loses every device can't get the
synced copy back, until one of their devices makes a new spare key.

1. **If an offline copy exists** (production's; the preview has none), set
   the secret again from it, at Wrangler's own prompt, typed by whoever
   holds the sealed instructions:
   `npx wrangler secret put SERVICE_KEY_<sk> --env <env>`. Every spare key
   works again at once, and nothing else is needed.
2. **If none exists**, make the next key (above, steps 1 and 2) and remove
   the lost key's public variable and its `secrets.required` line in the
   same pull request. Each reader's device then makes a new spare key in
   the dead one's place the next time it is open. A dead one stays listed
   until that happens, and costs nothing.

**On the preview**, all of it is test data: make a new key and tell the
apps' sessions in `STUDY-DESK-FOR-THE-APPS.md`.

## 12. A notice from the service, and a suspended account (BVJ)

The one way to tell a reader something: a notice their devices show
(README, "A notice from the service"; the spec's subsection of that name).
**Only `scripts/notice.mjs` writes one or suspends an account**, at BVJ's
own terminal, signed in to Wrangler (`npx wrangler login`). Whoever acts
for BVJ can run it. Claude runs it only with `--dry-run`.

**Every time, in this order:**

1. Run the command with `--dry-run` added. It checks the form, shows the
   notice's words exactly as a reader will see them, and calls nothing.
   Read the words.
2. Run it again without `--dry-run`, with `--env production` (or
   `preview`). It finds the account, shows it and the notice, and asks for
   "yes." Then it writes, and reads back what it wrote.
3. Write the use down in the "LIT Bible — Notices log" (a private doc in
   the Collective's Google Drive; `DISASTER-RECOVERY.md`), with the
   notice's id and reference. Never in the repository, a pull request, or
   a message.

`node scripts/notice.mjs --help` lists every option. A date is
`YYYY-MM-DD`. Words with spaces go in quotes. **Write "Notebook" with its
capital in any words you give it** (a suspension's reason, a break-in's
sentences, a changed policy's): the notice's own words do (BVJ,
2026-12-16), each app writes it so around them, and the script doesn't
check yours.

**Find an account, or a notice.** An account has no name and no email
address. It is found by its own id, by the account id Apple or Google
gives us for the reader, by a passkey's credential id, or by the reference
on a notice a reader quotes back:

```bash
node scripts/notice.mjs find --env production --account <id>
node scripts/notice.mjs find --env production --apple <Apple's account id>
node scripts/notice.mjs find --env production --google <Google's account id>
node scripts/notice.mjs find --env production --passkey <credential id>
node scripts/notice.mjs find --env production --ref 3F9A-27C1
node scripts/notice.mjs list --env production
```

`find` shows the account's id, whether it is suspended, and every notice
to it. `list` shows the notices to every account, and how many accounts
have been shown each. Nothing else of an account is ever shown.

**A legal demand** (`DISASTER-RECOVERY.md`, "When a legal demand arrives,"
is the procedure, and says when a notice may be written at all). Before
anything is handed over:

```bash
node scripts/notice.mjs demand --env production --account <id> --form before --received 2026-12-14 --instrument subpoena --issuer "the Superior Court of California, County of Alameda" --number "RG-2026-1234" --what account --answer-by 2026-12-30
```

`--instrument` is `warrant`, `order`, `subpoena`, or `letter` (a national
security letter, the FBI's request in a national security case). `--what` is
`account` (details about the account), `notebook` (what is in it), or
`locked` (its locked records, with "End-to-end encryption" on).
Afterward, where we couldn't tell first: `--form after --gave <day>`, and
the reason, which is one of three:

- `--why court --until <day>`: a court forbade it until that day.
- `--why law --until <day>`: the law forbade it until that day, with no
  court's order (BVJ's third reason, 2026-12-15; the spec's "Still open,"
  154).
- `--why at-once`: it had to be answered at once.

**Say which is true.** "A court" is for a court's order of silence, and
"the law" only where the silence was the law's own. **If the demand is
none of the four** (a search warrant, a court order, a subpoena, a
national security letter), stop: the name for it is BVJ's to word before
a notice is written.

**Suspend an account**, and lift it:

```bash
node scripts/notice.mjs suspend --env production --account <id> --reason "it was sending thousands of requests a minute"
node scripts/notice.mjs suspend --env production --account <id> --reason "..." --close-on 2027-01-14
node scripts/notice.mjs lift    --env production --account <id>
```

The reason is a few words with no period, about how the service was used,
never about what a notebook holds. From then every request from the
account is refused but five: its devices can read why, sign out, and
delete the account, and nothing is deleted. `--close-on` adds the day we
will close it, which is at least 30 days on. Lifting clears the mark and
removes the notice. **If `suspend` stops partway** (it says so), the
account is not suspended: run `lift`, then `suspend` again.

**A break-in**, once the service is safe to run (`DISASTER-RECOVERY.md`,
"Someone got into the service"; the top of `/privacy` comes first, and a
notice says nothing that page doesn't):

```bash
node scripts/notice.mjs breach --env production --every --learned 2026-12-14 --exposed "<what may have been exposed, and whose.>" --done "<what we have done.>" --do "<what a reader should do.>"
node scripts/notice.mjs breach --env production --account <id> --account <id> --learned ...
```

**A changed policy**, the day the change is posted:

```bash
node scripts/notice.mjs policy --env production --which privacy --effective 2027-03-12 --what "<what changes, in a sentence.>"
```

`--which` is `privacy`, `terms`, or `both` (then `--link /privacy/` or
`--link /terms/` says which page it opens). `--significant` marks a change
an app store's law calls significant. `--at-once` is for a change already
in effect.

**Remove a notice** (a mistake, or one to every account that has served):

```bash
node scripts/notice.mjs remove --env production --ref 3F9A-27C1
node scripts/notice.mjs remove --env production --notice <the notice's id>
```

Removing a notice to every account removes the record of who was shown
it, which for a changed policy is the record that readers saw the change:
leave those. A suspension's notice is removed by `lift`, never here.

**The script says Wrangler could not run a statement.** Nothing after
that statement ran. Sign in (`npx wrangler login`), run `find` to see
what is there, and run the command again; for a suspension, `lift` first.

**A reader says a notice is wrong, or asks about one.** Their message
should carry its reference. `find --ref` shows the notice and the
account. A reference shows only that its writer saw the notice: answer
the decision asked about, and say no more about a demand than the notice
itself said.

**Testing a client's notice**, and its stop on `suspended`: first done on
the preview on 2026-12-17 with BVJ's own test account, and on production
on 2026-12-18 with BDR's, for iOS's sheet (`STUDY-DESK-FOR-THE-APPS.md`,
ask 49.2). Tell BDR first. The tester names the account by its way in;
`find` shows the account's own id, which is what `--account` takes (never
Apple's or Google's id). Then a `breach` notice to that account alone,
and a suspension, with words that say it is a test:

```bash
node scripts/notice.mjs find    --env production --apple <Apple's account id>
node scripts/notice.mjs breach  --env production --account <the id find shows> --learned <today> --exposed "Nothing was exposed: this is a test of how the app shows a notice." --done "We wrote it to one test account." --do "There is nothing you need to do, and we will remove this notice when the test is done."
node scripts/notice.mjs suspend --env production --account <the id find shows> --reason "it is a test account, checking how the app shows a suspended Notebook"
```

A break-in notice's first sentence is the approved one and reads as a
real break-in, so tell the tester it is a test before they open the app.
**When they're done**, run `find` first: it shows whether each notice was
marked shown, and lifting removes the suspension's notice and its mark.
Then lift, and remove the test notice by the reference `find` showed:

```bash
node scripts/notice.mjs find   --env production --account <id>
node scripts/notice.mjs lift   --env production --account <id>
node scripts/notice.mjs remove --env production --ref <the breach notice's reference>
```
