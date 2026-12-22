# The account pages

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory. It governs the website's account code wherever it
> lives: the modules listed under "Where the code is," the three pages
> (`src/pages/account.astro`, `account/connect.astro`, the box on
> `delete-account.astro`), `src/styles/pages/account.css`, the header's
> account entry, and their tests.
> Accounts are part of the Study Desk's sync, so **`src/scripts/desk/CLAUDE.md`
> and `src/scripts/desk/sync/CLAUDE.md` apply here too**. The service is
> `workers/notebook-service/` (`workers/CLAUDE.md`), and both sides are built
> to `STUDY-DESK-ENCRYPTION.md`.

## Where it stands

The plan's step 4h (`STUDY-DESK.md`, "Order of work," 4), built 2026-11-24
and 25. **The pages are built, and open where a notebook service accepts
the page** (rule 11): the private beta's address, `beta2027.litbible.net`,
and litbible.net once Featherboa merges, both signing in to production;
a branch's `pages.dev` preview shows their look with `?account=preview`
and signs in nowhere. What was and was
not seen in a real browser is under step 4h in `STUDY-DESK.md`. **A
request that waits and a device that joined are also said on the page
being read** (BVJ, 2026-11-25), by the sync's own code:
`src/scripts/desk/sync/CLAUDE.md`, rule 11. Not built: the final words of
the first-time choice (step 4j). Sign in with Apple and with Google are on,
each button drawn by its company's rules, and BVJ tried both from the beta
address against production on 2026-12-19 (rule 19). **The choices Claude made while building are BVJ's
now** (2026-11-25, “yes” to each of the eight listed under step 4h): the
header's tiles, its “Sign out,” and “Account” in the menu sheet (rule
17), a heading not drawn twice (rule 18), no announcement here
(“Routes”), “approved from this browser,” the one press of rule 20,
and rule 21's three seconds. **The Turnstile check is on in the
preview** (2026-11-25: BVJ made the widget, for `litbible.net` alone, and
set its secret; `workers/CLAUDE.md`, “The notebook service”), so “Create
an account” shows the widget there, and not from the dev server, whose
address the widget refuses. **BVJ saw it work on `litbible.net`'s
sign-in page under the enforced policy** (step 4i, live 2026-12-18:
“turnstile works”). Before the merge, a local build served with its
headers and Cloudflare's test keys had shown the same: “Create an
account” loaded Turnstile's script and challenge frame and the service
accepted the token. **BVJ made a real passkey on a Windows
laptop and signed in with it from `litbible.net`** (2026-11-25), the
first outside the rig's virtual authenticator; what prompt made it isn't
recorded. E231 came of it (rule 17). The same day BVJ approved the
choices in the notices that were still Claude's
(`src/scripts/desk/sync/CLAUDE.md`, rule 11). **A spare key by default
is built** (BVJ's decision of 2026-11-26, BDR's level 2; step SK4,
2026-12-14; `STUDY-DESK.md`, "Order of work," 4, step SK4, says what was
and wasn't seen): setup that asks nothing and makes no recovery code, a
browser that opens the notebook by signing in, "End-to-end encryption"
on and off on the home, and Apple and Google first on the sign-in page
with "Sign in with a passkey" a quieter third, tinted, and no filled
button (rules 18 and 24 to 29; Featherboa's Phase 13, AC-06). It is
built to the spec's draft 3 ("The spare key, and 'End-to-end
encryption'"), and the readings it made are the spec's "Still open," 131
to 138, which BVJ took as written (2026-12-14) and BDR has yet to see.
Every sentence about the spare key here is Claude's, and BVJ took them
as written the same day. **Step SK5 wrote the pages' words** (2026-12-14;
`src/pages/CLAUDE.md`, "The privacy page and the Terms of Use," rule 7)
and changed two things here on BVJ's answers: setup's sentence says the
service can open the notebook and that no person at the Liberating
Scripture Collective opens or reads it unless required by law (BVJ,
2026-12-19, in place of "and no tool lets anyone": /privacy names four
kinds of legal demand, a search warrant, a court order, a subpoena, and a
request to preserve, so "a court order" would say less than the page;
the help page says the same, and /privacy keeps its own sentence with its
limits), and every sentence that named
the site says "LIT Bible," the option's description among them ("Only
you can open your notes, not even LIT Bible"). **A passkey "opens your
Notebook" in all a reader sees, never "carries the key"** (BVJ,
2026-12-19, ask 56 in `STUDY-DESK-FOR-THE-APPS.md`, so the website says
it as iOS 2.3 does: "carries the key" put two keys in one sentence, and
the recovery code's lines already say "opens"); the spec, the code, and
these docs keep "carries" for the idea. **The service's notice is
read here since 2026-12-16** (the notice's third step; rule 30): the
account page is where a notice is put in front of the reader and marked
shown, and where a suspended account is said in the notice's words. Its
four readings are the spec's "Still open," 156 to 159, for BVJ and then
BDR, and its own sentences are new words for BVJ. **BVJ tried it all from
`litbible.net` with real passkeys in Chrome and Edge on 2026-12-17**
(`STUDY-DESK.md`, the notice's line under "Before accounts open"): setup,
a second browser joining by signing in, the option on and off, and a
notice and a suspension. Its three faults are fixed (a device's first
name, a bar that wouldn't close, a ten-second stall in Edge), and the dot
on the header's button now shows on every page but these (rule 17).

## Routes

| Route | File | What it is |
|---|---|---|
| `/account/` | `account.astro` | Every screen: signed out, setup, the recovery code, opening the notebook, the home, the basics on a phone |
| `/account/connect/` | `account/connect.astro` | Where a link that carries an approval code lands (`#a=<16 characters>`, the QR code's content). The same page code, with the code read and taken out of the address first, and used only by a browser that is joining (rule 23) |
| `/delete-account/` | `delete-account.astro` | The public page (in the sitemap, as the stores require), with a box that signs in and deletes or asks to; the box is `data-account-opened` and hidden unless accounts are open |

`/account/` and `/account/connect/` are noindex, out of the sitemap (an
`account` rule in `astro.config.mjs`) and Pagefind, and show one line
where accounts are closed (rule 11). The announcement popover stays off all three
(`src/components/CLAUDE.md`, "The announcement popover").

## Where the code is

- `src/lib/desk-passkey.mjs`: a passkey's two ceremonies, between the
  service's JSON and a browser's forms. **It imports nothing.**
- `src/lib/desk-account-session.mjs`: what needs no key: signing in, the
  account, its ways in, a request that waits seven days, deleting, ending a
  session. It imports the passkey forms alone, so a page that holds no
  notebook can load it without the encryption.
- `src/lib/desk-account.mjs`: everything that touches the notebook's key:
  setup, joining (passkey, recovery code, approval from either side), the
  lists with each card opened, renaming, changing the key (removing a
  device, a new recovery code, "this device only"), signing a device out.
  A model: no state, no storage, no DOM. It is handed the service (`call`)
  and what the device holds, and hands back what the device must keep.
- `src/lib/desk-account-words.mjs`: **every word the pages say**, the
  switch's key and values, what a device is first called (`deviceName`),
  and the sentence for each failure (`failureWords`). It imports nothing.
  Its labels drop the article after their verb (Featherboa's CT-05):
  “Create account,” “Show code for new device instead,” and “Make new
  recovery code” since 2026-12-15 (BVJ; `SITE-FEATHERBOA-BUILD.md`, queue
  Q379). `/privacy` and the help page quote the first, so they change
  with it; the encryption spec and the apps' file name the steps in their
  own words (“Make a new recovery code”), which stay. “Start a new
  Notebook” keeps its article, being a heading (`ALLOWED_TEXTS` in
  `test/featherboa-labels.test.js`). **It is “Create account,” not
  “Sign up”** (BVJ, 2026-12-15): beside “Sign in” the two differ by two
  letters, and “Sign up” is the site's word for the email list.
  `test/desk-account-words.test.js` holds every sentence to the site's
  conventions, so a new sentence goes in `WORDS` or a function there,
  never in a page. **A device is named by the browser's brand first**
  (`navigator.userAgentData.brands`: Edge, Opera, Chrome), **its user
  agent line second** (the try-out, 2026-12-17: an Edge was named "Chrome
  on Windows," cause unknown, though its user agent line named Edge).
- `src/lib/desk-account-providers.mjs`: the website's half of Sign in with
  Apple and with Google (rule 19). It imports nothing.
- `src/scripts/account-gate.js`: shared reader code, the three pages' only
  static script. It says whether accounts are open from the page's address
  (`readSwitch`, rule 11) and imports the page dynamically.
- `src/scripts/desk/account/page.js`: what works on any device and holds no
  key (signing in, making an account, the basics, the request that waits,
  deleting, signing out, the providers). **It imports no encryption.**
  `ui.js` is what its screens are built from; `turnstile.js` loads
  Cloudflare's widget only when the service names a site key and the reader
  has pressed "Create account."
- `src/scripts/desk/account/notebook.js`: everything with the key (setup,
  the recovery code, opening the notebook, the home and its sections,
  linking the sync). `page.js` imports it dynamically, only with
  `data-desk="on"`.
- `src/scripts/desk/account/notices.js`: the service's notices on the
  page (rule 30): the ones to put away, in full with "OK," and the list of
  those put away; what the page keeps of a mark it couldn't send. **It
  imports no encryption**, so the basics on a phone show them too. What a
  notice is, and the words around one, is `src/lib/desk-notice.mjs`
  (`sync/CLAUDE.md`, "Where the code is").
- `src/scripts/desk/account/header-entry.js`: "Sign in" in the header, and
  the account button with its menu (rule 17). `desk-gate.js` imports it.
- `src/scripts/desk/sync/service.js` carries the requests. `signIn: true`
  makes a carrier with no session, for the requests that begin one.

## The rules

1. **The PRF's output never leaves the browser.** A passkey's answer for
   the service is built member by member in `desk-passkey.mjs`, and
   `clientExtensionResults.prf.results` is never copied into it. The output
   goes to the caller apart, as bytes, to seal or open a holder and drop.
   The service refuses a response that carries it (`prf_results`), so a
   slip fails 23 of the tests here; that was checked by making the slip.
2. **The PRF input is the fixed one** (`prfInput()` in `desk-crypto.mjs`),
   given by the caller and never taken from the service.
3. **The device checks; the service is never asked to vouch.** A keyring is
   kept only after `openHolder`'s four checks or `acceptGrant`'s. A new
   keyring is sealed to the public key in a card this device opened, never
   to one the service names. Where the key lives ("follows my account" or
   "this device only") is read from the holder cards that open
   (`whereKeyLives`), not from anything the service says.
4. **A card that doesn't open is unknown, and removed at the next change of
   key** (`readLists` marks it `opens: false`; `changeKey` leaves it out),
   as the spec's "Removing a device" says. It is never kept on trust.
   **A card opens only under the current key** (`cardKey`), never an older
   one the device still holds: every change of key seals each kept card
   again, so a card under an older key is an entry a change removed that the
   service kept or put back, and opening it would seal the next keyring to
   it (found by BDR's iOS session, 2026-11-29, in its own code and then here).
5. **A recovery code is handed to `keep` before the request that makes it
   real**, in `setUp`, `addHolder`, and `changeKey`, so a crash between the
   two never leaves a holder whose code no one saw. The page stores it
   there, shows it only once the request is accepted, drops it on a
   refusal, and forgets it when the reader has typed two groups back.
6. **A passkey that can't open the notebook is never an error that loses
   anything** (`openWithPasskey` answers null): the page offers approval
   and the recovery code, and no holder is deleted or replaced because of
   it.
7. **A device never removes itself by a change of key, and never leaves the
   notebook without a holder**: both are refused before anything is sent
   (`AccountStop`). Signing out is `signOutDevice`, which changes no key.
8. **`desk-account.mjs` is gated as the sync is**: it brings the encryption
   with it, so `test/desk-sync-gate.test.js` lists it, and nothing may
   import it statically but the account pages' own gated code.
9. **Every setup with “End-to-end encryption” on makes a recovery code,
   and its two groups are always typed back** (under the default there is
   none: rule 24) (BVJ, 2026-11-24: “Let's go ahead and give Google/Apple
   users a recovery key. They can just choose not to use it if they want.
   No need to offer the choice as a checkbox,” and, of the check, “No,
   they shouldn't skip adding the two number groups”). So the setup page
   passes `recovery: true` under both choices and offers no way past the
   check. `setUp` still takes `recovery: false`, because the service
   allows a notebook with a passkey holder alone and one made by an app
   may be such a notebook. For BDR to confirm (the spec's “Still open,”
   85).
10. **Two kinds of stop.** `AccountRefusal` is the service's word, with what
   it is about (`error.is("exists", "waiting")`). `AccountStop` is the
   device's own (`wrongCode`, `approvalForged`, `holderNeeded`, …). A page
   words each; neither carries a sentence.
11. **Accounts are open wherever a notebook service accepts the page**
    (BVJ, 2026-12-18, the private beta's decisions 2 and 3 in
    `STUDY-DESK.md`; from 2026-11-24 they were closed for everyone until
    one browser opened them with `?account=preview`). `OPEN_HOSTS`
    (`desk-account-words.mjs`) are litbible.net and the beta address,
    `beta2027.litbible.net`, and both sign in to production
    (`pageService`). Anywhere else no service takes the page, so accounts
    are closed and the header offers no “Sign in.” **A branch's preview
    shows the pages' look** (BVJ, 2026-12-18, so that a pull request that
    changes them can be seen before it merges): on an address ending in
    `PREVIEW_HOST` (`.litbible.pages.dev`; `litbible.pages.dev` itself,
    `main`'s, stays closed), `?account=preview` alone is kept, and
    `pageService` answers "look." `page.js` then draws the pages from
    `lookFetch`, a stand-in for the service that turns every way to sign
    in on and refuses every step with `WORDS.lookOnly`, so nothing is sent
    anywhere; the screens after signing in can't be seen there. **On a
    page served from this computer the old switch
    stays, for development**: `?account=preview` points it at the
    preview's service, `?account=local` at `wrangler dev`, and
    `?account=off` closes accounts again. It is one stored value,
    `localStorage['lit-desk-account']`, which every page but these removes
    (`/privacy` names it as an older note). `Layout.astro`'s pre-paint
    script decides on every page, from the host and, on this computer,
    the parameter, which it reads, stores or clears, and takes out of the
    address on any host (E230: BVJ typed it on the home page, where
    nothing read it), and stamps `<html data-account="open">` on every
    device (`test/desk-prepaint.test.js`), so the header's way in is
    there from first paint. `account-gate.js` repeats the hosts and the
    values on the account pages (`readSwitch`, which hands `page.js` the
    service's key; `test/desk-account-words.test.js` holds the two to one
    table), and `page.js` sets the stamp itself for a linked browser,
    which uses its link's service whatever the address says. **`main`
    keeps its switch until Featherboa merges** (decision 2), and
    **accounts open on litbible.net with that merge** (decision 3, which
    replaced “accounts open by their own change”), the beta address having
    tested them live. `STUDY-DESK.md`'s “Before accounts open” list
    (“Order of work,” 4) still comes first, and its lines for outside
    testers before anyone but BVJ and BDR signs in on the beta address.
    **At the launch the beta address comes out** of `OPEN_HOSTS`, the
    gate, the pre-paint script, and `public/_headers` (its noindex rule),
    with its two entries in the service; the preview's look isn't the beta
    address's, and stays. The one-line notes on the account
    pages and `/delete-account/`'s `data-account-closed` parts stay, for
    an address where accounts are closed. **Step 4j's words go with the
    merge**
    (2026-11-25): `/privacy`'s “Accounts are not open yet.” paragraph
    under “Accounts and sync” and its “Until accounts open…” sentence,
    `/terms/`' “Accounts are not open yet;” in “Accounts,” the help page's
    “(being tested, and not open to everyone yet)” in three places and
    “Accounts are being tested…” opening “An account,” and both pages'
    effective dates. **Step SK5's words go with it too** (2026-12-14): both
    pages' “Once accounts are open, …” paragraphs lose that opening, and
    `/privacy`'s “When the apps offer accounts:” under “Children” stays
    until an app does. **Study's empty state reads the same stamp** (its
    foot to /account/, AC-04: `accountsOpen()` in `first-use.js`), as does
    the Back up window's account line (`export-import.js`), so whatever
    opens accounts must still stamp `data-account="open"` for every
    reader, or that function must change with it.
12. **Split by the key, and a phone gets the basics** (BVJ, the same day).
    `page.js` runs on every device and holds no key. `notebook.js` loads
    only with `data-desk="on"`. So a phone or tablet can sign in, see or
    cancel a request, delete the account, and sign out, its header saying
    it is signed in (rule 17), and is offered nothing that touches a key; the page says where the notebook can be
    opened, in Study's sentence for a phone or tablet (`phoneHasNotebook`,
    `phoneNoNotebook`; `SMALL_SCREEN_LINE` in `src/lib/app-platform.mjs`;
    `SITE-FEATHERBOA.md`, "Small screens," SM-09). It never opens the
    notebook's database there.
13. **What the page keeps is in `lit-desk-sync`, and `/privacy` says each**:
    `account` (a sign-in that isn't the sync's yet: mid-setup, or a phone
    that may come back to cancel), with `setup` inside it while a setup's
    request is out and `join` while a join by the spare key is (rule 25),
    and `created` where that sign-in made the account (rule 32);
    `code` (a new recovery code sealed to this device's
    key, until two groups are typed back); `seen` (which devices, ways,
    and sign-ins that opened the notebook this browser has told its reader
    about, and which setting it last saw: rule 28; written by the home's
    “OK” and by the same “OK” on the sync's notice,
    `src/scripts/desk/sync/CLAUDE.md`, rule 11); and `provider` (rule 19).
    The sync's own `was` is beside them (`sync/CLAUDE.md`, rule 14). **A
    setup whose answer never arrived is finished on the next visit with the
    same code** (`resumeSetup`), and one the service never received is
    dropped and starts over. Nothing of a passkey's PRF output is stored.
    The header's note of what it showed last (`lit-desk-account-last`,
    rule 17) is a key of its own, since the pre-paint script reads it,
    and `/privacy` names it too.
14. **Signing out takes the notebook off the browser once all of it is in
    the account; deleting and “Stop syncing in this browser” keep it, and
    say so** (BVJ, 2026-12-18, reversing 2026-11-24's “no ‘erase it here
    too’”: two people in one browser merged their notebooks, since the
    next account to link took in what the last one left). What signing out
    does is `signOutLeaves(connector.status())` (`notebook.js`), read when
    the question is drawn, drawn again if the sync's state changes while
    it is open (`reask`, from `onStatus`), and read once more at the press:
    - **`clear`** (up to date, nothing pending, stuck, or blocked):
      `signOutRemovesAsk(where)` with a red button (`kind: "danger"`; BVJ:
      “red button but not a third press”), and, with the key on “this
      device only,” “Keep Notebook here and sign out” beside it, since
      coming back there takes the recovery code or another device. So it
      is while the lists that say where the key lives haven’t come, and
      the question is drawn again when they do.
    - **`unsent`** (anything else while the sync runs, offline included):
      only “Keep Notebook here and sign out” and a “Back up…” link
      (`BACKUP_HREF`). No choice loses what hasn't reached the account. A
      count of 0 is said without a number.
    - **`stop`** (a stop stands): the old question, `signOutAsk`, and the
      notebook stays.
    Clearing is `unlink({ store, forget: true })` (`sync/CLAUDE.md`, rule
    12). A write made in another tab between the check and the clear can
    be lost; that window is accepted. Without an account nothing ever
    removes a notebook but the reader's own delete.
    Signing out is asked first, in one place: the header's
    “Sign out” is a link to `/account/#sign-out`, which opens the question
    (the page hears `hashchange` too, since on the account page itself only
    the fragment changes). The page's sheet carries `id="sign-out"` for
    it, because `npm run check:links` fails a fragment with no element.
    **Both end the service's session** (Audit 9; BVJ, 2026-11-26).
    Signing out removes this browser's device entry only where the session
    is attached to it: in the `removed` and `otherNotebook` stops it sends
    `DELETE /session` alone (`attached: false`), and `signOutDevice` falls
    back to the same where the service answers `own_device` (COH9-1).
    “Stop syncing” sends `DELETE /session` first and stops whatever that
    answers (SY9b-2), so no session is left behind on the service.
15. **`replace: true` has one way to be said**: “Join the new Notebook,” on
    a stop of `otherNotebook`. Nothing else sets `S.replace`, and it is
    cleared when a link is made or the reader leaves. The old browser's
    notebook is untouched until then and goes into the new one after.
16. **“Reconnect” keeps its word and opens this page** (BVJ, the same day;
    `src/scripts/desk/sync/CLAUDE.md`, “What the account pages supply”).
    The home's first block names the real step for the stop: “Sign in
    again,” “Join again,” or “Join the new Notebook,” each beside “Stop
    syncing in this browser.” While a stop stands, nothing that needs the
    key is offered.
17. **The header's entry** (BVJ, 2026-11-24): “Sign in” at the end of the
    header's tools wherever accounts are open (AC-23); once the browser is
    signed in, “Account ▾,” whose
    menu holds the sync's status (the status line's own slot), the account
    page, and “Sign out.” “Study ▾” is unchanged. Below the full header's
    width (700px), with accounts open, the menu sheet's foot says the same
    in rows (`data-account-row`; `MenuSheet.astro`, `header.css`): “Sign
    in,” or the account page and “Sign out,” on /study too since Phase 9c
    put Study under the site's header. Its one “Account” row, BVJ's of
    2026-11-25, became these so a phone tells which (2026-12-19).
    **A phone or a tablet has it too, and says whether it is signed in**
    (BVJ, 2026-12-19, from a phone at the beta's address: “Phones don't have
    Study, but they should have account stuff in the browser,” then of a
    first build that showed “Sign in” or a plain “Account” either way: “they
    should be able to tell if the device is signed in or not and give access
    to the account settings, etc.”). **What “signed in” is differs by
    device**: where Study runs, the notebook is linked (a computer signed in
    and not yet linked is mid-setup, and still “Sign in”); where it isn't,
    only Study links a notebook (rule 12), so it is the page's own sign-in,
    `account` in the sync's database (rule 13), read by `peekSignedIn`
    (`desk-sync-link.mjs`), whose end must not have passed (a session that
    only signs in is never made longer: the spec's "How long a session
    lasts"). **The menu's row to the account page names what is there**
    (`data-account-home`): “Account and devices” for a linked notebook,
    “Account settings” for a phone's or a tablet's basics (Claude's words,
    from BVJ's; the page's heading is “Your account”). A phone has no dot:
    only a page that syncs keeps its reasons.
    Six things to keep:
    - **It reads two small things** (`peekLink`, and where Study isn't
      `peekSignedIn`), so it brings no encryption and starts no sync, and
      `test/desk-sync-gate.test.js` holds its two imports. **It is account
      code, not the desk**: `desk-gate.js` loads it wherever accounts are
      open, a phone's and a tablet's pages included, and neither look makes
      a database. **On a page that runs no sync it also shows the button's dot**
      (`dots`, which `desk-gate.js` passes where neither the first stage
      nor a desk page starts the sync; never on the account page; BVJ,
      2026-12-17), from what the pages that sync kept (`peekDots`;
      `sync/CLAUDE.md`, rule 11), loading the painter only where a reason
      stands. The gate test holds that dynamic import and what the painter
      brings.
    - **It is in the markup once**, at the end of the header's tools
      (`SiteHeader.astro`), and shown by one rule in `header.css` from
      the full header's width, keyed on `data-account` alone. Until
      its state is known it keeps its room and shows nothing, so the row
      never moves.
    - **It is as wide as what it shows, and the room is right from the
      first paint** (E231; BVJ, 2026-11-25: the button keeping the words'
      width left a gap, and “the rest of the header scoots over to stay
      next to it”). The button and “Sign in” are not one width, and which
      of the two a browser gets is read after the page has painted. So
      `header-entry.js` keeps a note of what it showed
      (`localStorage['lit-desk-account-last']`, "in" or absent; the note
      is Claude's choice of means), `Layout.astro`'s pre-paint script
      stamps it as `data-account-last="in"`, and `header.css` holds the
      button's room where it says so and the words' otherwise. **The note
      is a hint: what shows always comes from the notebook.** Where the
      two differ (linked, or signed out, in another tab), the tools move
      once and the note is put right; where the entry's script fails to
      load, `desk-gate.js` shows the plain link. The note is kept on every
      device that is signed in. The pre-paint script
      can't import, so `test/desk-account-header.test.js` holds the key
      and the stamp to one name each. Never fix a width on the entry.
    - **`start()` can be called again**, and the account page does: when
      it links the browser or stops syncing, when its own sign-in is kept
      or dropped (`took`, `forget`), and on a visit whose stamp wasn't
      there before paint, so `desk-gate.js` never drew the entry (a linked
      browser with the switch off).
    - **“Sign out” is a link to `/account/#sign-out`** (rule 14). Where
      `notebook.js` runs it opens the question; on a phone's or a tablet's
      basics, where signing out loses nothing, the page's own “Sign out”
      takes focus, and the address loses its mark (`signOutAsked`, which
      `hashchange` reaches too, for the link pressed on the page itself).
    - **Both are the kit's plain buttons**, as Aa is: “Sign in,” and
      “Account” with the ▾ the places' menus have, since an icon alone is
      only for the six that may stand alone (CT-19; `src/styles/CLAUDE.md`,
      “The kit”). Its tooltip (`setTip`) repeats the word for now, and
      `test/desk-sync-gate.test.js` lists `tip.js` among the module's
      imports.
18. **One screen at a time, and its heading takes focus** (`screens` in
    `ui.js`), except the page's first, which leaves focus alone: taking it
    on load scrolled `/delete-account/` to its box. A heading that repeats
    the page's own h1 is kept for a screen reader and not drawn. A button
    is busy (`aria-disabled`), never `disabled`, while its step runs.
    **Its look is the kit's** (Featherboa): the scripts give each button
    `kit-btn` with `--filled`, `--tinted`, `--danger-tinted`, or `--plain`
    by its kind (`KIT_KIND` in `ui.js`: `danger` is red words on the red
    tint, E327), and the field `kit-field`, beside
    the old `account__` names, which stay as hooks; `account.css` says only
    where each sits. **The home's and the basics' “Sign out” is filled,
    and “Delete account…” red on the red tint** (BVJ, 2026-12-19:
    “There's no primary button anywhere on the account page, so Sign out
    would be primary and delete would be secondary”; E327), each in a
    section of its own on the home (E328, rule 21); on
    `/delete-account/`'s box, which is for deleting, Sign out is tinted.
    **Words under a row of buttons stand `--space-4` from it** (a hint,
    the next option; `src/styles/CLAUDE.md`, "The kit"), and setup's two
    choices are each a group (`.account__option`). **Signing in has no
    filled button** (AC-06, AC-07):
    Apple and Google come first once on, then "Sign in with a passkey,"
    tinted, one column at one width and the site's button size (BVJ,
    2026-12-18, layout B: `.account__ways-in`), and under it, on one
    line after "Don't have an account?", "Create account," tinted too
    (BVJ, 2026-12-19: plain was too easy to miss), with its note. A
    step that waited checks `ui.live()` before it draws. **An “Are you
    sure” is `confirmBox`, shown with `focusConfirm`** (Audit 9, AC9-1):
    focus goes to its question, never to the button that does it; the
    group is named by the question and that button described by it;
    Escape is Cancel, and neither cancels while the step runs. Cancel
    puts focus back where the reader asked. **The question takes the
    place of the button that asked it** (`askInPlace` in `ui.js`; BVJ,
    2026-12-19: “The notice should replace the sign out button, not just
    be added under it”): the button is hidden while it shows
    (`account.css`'s `.account__button[hidden]`, since a kit class
    outranks `[hidden]`) and comes back with Cancel. **No button there is
    plain but a tertiary one** (BVJ, 2026-12-19; `SITE-FEATHERBOA.md`,
    "Emphasis: four levels"), **and how likely a button is to be used sets
    its level, never its place in the row** (BVJ, the same day): a box's
    one answer and a screen's second are tinted, and so is a question's
    Cancel, unless backing out is less likely than the question's other
    ways. `confirmBox` takes that from its caller (`cancel`), never from
    how many answers there are: signing out with the key on this browser
    alone offers two ways to sign out, so its Cancel is plain; signing out
    with changes unsent keeps it tinted, since waiting for them is as
    likely as backing up. Only a device row's Rename and Remove (a list's
    commands), `signOutLink` under the join screen's ways in, and setup's
    "Set up with end-to-end encryption" (the one quiet line SK4 drew)
    stay plain. A
    link is a link with the kit's arrow on a line of its own, never in a
    row of buttons (“What is deleted, and what stays,” “Your account” in
    `/delete-account/`'s box, “Write to us”).
19. **Sign in with Apple and with Google are on** (2026-12-18, for the
    private beta; `desk-account-providers.mjs`'s header is the account of
    it). A provider is offered only when the service lists it **and**
    `PROVIDER_CLIENTS` has the website's client id for it (BDR's two,
    which the service's `*_CLIENT_IDS` list); with none set the page asks
    the service nothing more and draws no button. **BVJ tried both from
    the beta address against production on 2026-12-19**, in Chrome
    (`STUDY-DESK.md`, "Before accounts open," "Apple and Google," step
    5): each signs in, a sign-in canceled on the provider's page comes
    back, and both return addresses work. Adding Google to an account
    made with a passkey worked; after signing in again, adding a way
    waited its seven days, as rule 26 says (E330 came of it).
    The flow is a navigation to the provider's page and back with the
    identity token after the `#`: no script of theirs and no new origin in
    the CSP. The page keeps the service's challenge and a random `state`
    for five minutes, takes the answer out of the address before anything
    else runs, and sends the token on only when the state is the one it
    kept; a note a sign-in abandoned on the provider's page left is
    dropped by the next visit once its five minutes are past
    (`keptLapsed`). **Each button is drawn by its company's rules**
    (`providerButton` in `ui.js`, the kit's provider level;
    `src/styles/CLAUDE.md`, "The kit"; BVJ, 2026-12-18, Option 1, at the
    site's button size in one column with the passkey, layout B). Either
    makes an account on its first sign-in, so “Create account” is for a
    passkey alone (`providerSignIn` in the service's `signin.js`).
    **“Don’t have an account?” and “Create account” are one line**, the
    button tinted and beside the question, under it where the line can't
    hold both (`.account__create`; BVJ, 2026-12-19, from a mock of the
    two lines and of an outlined button, which would have been a new
    level of the kit). The question has no “yet,” since the page says an
    account isn't needed (`createLead`; BVJ's idea, 2026-12-18), and
    **where Apple or Google shows, the note
    under it says that either makes an account the first time**
    (`createNoteWays`, else `createNote`), so a reader who means to use
    one doesn't make a passkey account first and a second account later.
    The note's words and the dropped “yet” were Claude's, and BVJ kept
    them (2026-12-19: “The note's words are fine, keep them”). The
    home's “Add a passkey,” “Add Sign in with Apple,” and “Add Sign in
    with Google” (`notebook.js`) are tinted, three ways of one kind (BVJ,
    2026-12-19: plain is for a tertiary button only). `/privacy`'s
    storage paragraph names the note and when it goes (BVJ approved the
    words, 2026-12-18), so a change to `keptLapsed` or to what the note
    holds changes that sentence too. **With one on,
    the sign-in screen leads with Apple and Google, and the passkey and
    “Create account” come beneath** (BVJ, 2026-11-26; the spec's 108),
    drawn as rule 18 says, with one on or none: the passkey and
    “Create account” tinted, no filled button (AC-06, AC-07; on `main`,
    before Featherboa, they were plain links, and the passkey filled with
    none on).
    The screen draws its buttons only once the service has said which
    ways it offers, so nothing moves under a reader's pointer (BVJ kept
    it, 2026-12-14).
20. **“I can’t do any of these” is the one way to a new notebook.** It is
    folded under the ways to open a notebook, asks nothing more (the
    request waits seven days, and a device with the key can cancel it),
    and is not offered while any request waits, **or while the notebook
    has a spare key that isn't dead** (the spec's 136): its words say no
    one can open the notebook, and there signing in does.
21. **The home fills from the top down** (BVJ, 2026-11-25: “Yes, fix it,”
    of the home shifting when its late sections arrive). Where the key
    lives, the devices, and the recovery code wait on requests of their own
    (`readLists`), so over a network they come after the status line. What
    lies under them, “Ways to sign in,” “Sign out,” and “Delete your
    account” (two sections since 2026-12-19, BVJ: “Let's separate Sign out
    from delete”; E328; deleting's hidden while a request to delete waits), is drawn
    at once inside `.account__rest` and held back, then shown in the same
    step as the three (`settle` in `showHome`), so neither ever moves down
    the page under a reader. Four things to keep:
    - **The wait has an end**, `REST_WAIT_MS` (three seconds; Claude's
      number, which BVJ kept, 2026-11-25), because signing out and
      deleting are down there. Past it the
      rest shows and moves once when the lists come. A stop, or a state
      with no pass running (offline, slowed, a pass that failed), settles
      at once, since no list is coming.
    - **The three sections, the notice of what is new, and the rest show
      together**: the notice is read (`drawNews`) before any of them is
      shown. The notice sits above the status, so on the rare visit that
      has one the status moves down once; nothing else above the lists
      arrives late.
    - **The header's “Sign out” waits for it** (`wantSignOut`): the mark
      leaves the address at once, and the question opens when the home has
      settled, never under sections still to come.
    - **A new section of the home** that waits on a request goes above
      `.account__rest` and is shown in `loadLists`' one step; one that
      doesn't wait goes above the lists or inside the rest.
22. **One name for the local place** (BVJ, 2026-11-26, Audit 9 decision 13).
    Every reader-facing string says **“this browser”** where the notebook
    is kept or syncs (two browsers on one computer hold two notebooks),
    **“this computer”** only for a saved file or the hardware (“a file on
    your computer,” a clock), and **“device”** only in “This device only”
    and for the account's set (“your devices,” “Adding a device,” a device
    card). A new sentence follows it.
23. **An approval is said in full, and a link never asks it** (BVJ,
    2026-11-26, Audit 9 decision 5, SEC9-1). The question
    (`addQuestion`) names the device, says when the request was made and
    how its session signed in (`askedWords`, from the answer's `created`
    and `through` against its `time`), and says to approve only a device
    in hand: one showing this code now, or, after “Show a code for the new
    device instead,” one where the reader just entered or scanned it. **A
    browser that holds the notebook never acts on a link's code**: the
    code leaves the address as before, `loadLists` drops it, and “Add a
    device” opens empty, focused, with a line asking for the code the new
    device shows. Only a browser joining uses a link's code. Since a link
    can be sent by anyone, keep it that way.

24. **The setting is read from the cards, never kept** (the spec's “The
    spare key, and ‘End-to-end encryption’”): `readLists` answers
    `endToEnd`, `spareKey`, `replaceSpareKey`, and `unknownKinds` from the
    reference's `readHolderList`, and a holder is what its card says,
    whatever the service names beside it. **By default setup asks
    nothing** (`setUp` with `spare`: the service's holder alone, no
    passkey holder, no code), and where `GET /account` names no service
    key the page shows the two-choice setup instead. **Under the default
    the home shows no Recovery code section**, unless a code is left from
    when the option was on (BVJ kept it, 2026-12-14). **Turning the option
    on is one `changeKey`** (`turnOnEndToEnd`) that removes the spare key
    and any old recovery holder and always makes a new code; turning it
    off (`turnOffEndToEnd`) adds a holder and changes no key. With a kind
    of holder the page doesn't know (`unknownKinds`) it turns nothing on
    and says it needs an update. A new control that changes who can open
    the notebook reads the setting from `H.lists`, never from a stored
    value.
25. **A join by the spare key asks for one device, and keeps it first**
    (the spec's 132). The service answers one sign-in for one device id,
    so `keepJoin` stores the device (inside `account`, or in memory for
    the sync's own sign-in) before `POST /keyring/service` goes, and
    every retry asks for the same one. A join whose answer was lost is
    finished from the device's own sealed keyring (`ownKeyring`); under
    another sign-in the service refuses that (`exists`, then `own_entry`),
    and the browser joins as a new device, once (`J.fresh`). A sign-in the
    service will no longer answer (`fresh_sign_in`, `one_device`) is ended
    and asked for again. **Every keyring the service gives is checked
    before anything is kept** (`acceptHandOver`, against the keyring the
    browser already holds where it holds one; `ownKeyring` takes `held`
    and `highest` as `joinBySpareKey` does); a failed check is
    `handOverBroken`, which offers the other ways and joins nothing.
26. **A session new to the notebook is told so in place of the control**
    (the spec's “A session new to the notebook”): `newUntil(S.account)`
    is the day, and `newSessionWords` stands where turning the option on,
    a new recovery code, adding or removing a way to sign in, and
    approving a device would be; deleting says its request waits.
    **Its sentence is BVJ's** (E330, 2026-12-19, from the private beta's
    first try, written for the ways to sign in, then “Do it in all places”;
    the ways' step “add or remove” since 2026-12-20, ask 59):
    “You signed in on this device for the first time within the past
    seven days,” then the step named twice, when it can be done here and
    that it can be done now “on a device you used to sign in more than
    seven days ago” (`NEW_SESSION_STEPS`, the other steps' words
    Claude's, which BVJ kept: “Yes, keep them”). A refusal names no step (“do this”), and `deleteWaitsNew`
    and the help page open the same way. It replaced iOS's words, which
    the website had taken everywhere (ask 24). Never
    draw one of those five for a reader to press and be refused: the
    service says whether a session is new only once it is open, so the
    home reads the account again before it draws them where its first
    read was of a session not yet open (`onStatus`). What
    still works from such a session: removing a device, renaming, signing
    out, canceling a request, and stopping a leftover passkey holder.
27. **Under the default, no sentence says “only you” or “we can't read
    it”** (Fable's research, `STUDY-DESK-LEGAL-RESEARCH.md`, 16; the
    words module's header has the rule in full). A sentence about who can
    open the notebook names its setting or is true at both; “locked” and
    “encrypted” say who holds a key. The spec's own sentences are used as
    written (removing a device, each notice).
28. **What is news, and what a browser already knows** (`news`, `seenIn`,
    `settingSeen`; the spec's 117, 118, 134, and 138). `seen` holds device and
    holder ids, a token for each hand-over, and which setting the browser
    last saw. One notice for a device that was handed the key and joined,
    which covers its hand-overs only in the read that first tells of it
    (a hand-over not yet told, to a device told of before, is news: the
    spec's 138);
    none for a hand-over earlier than this browser's own joining, for a
    spare key made in a dead one's place, or for this browser's own act,
    which it writes to `seen` in the same step. **`seen` is written again
    whenever there is nothing to tell**, so a stale setting can't hide the
    next change. A new kind of thing to announce gets a token there and a
    sentence in `newsWords`.
29. **A dead spare key is replaced wherever the lists are read**
    (`mendSpareKey`: the home, and the sync's notice; the spec's 133),
    asking and saying nothing, and only where the dead holder's card
    opens as `service` and the service names a key.
30. **The service's notices are put in front of the reader here, and
    nowhere else** (the notice's third step, 2026-12-16; the spec's "A
    notice from the service," the sentences marked "the website, as
    built," and "Still open," 157 to 159; `sync/CLAUDE.md`, rule 15, has
    the connector's half). `S.account.notices` is the list as
    `GET /account` last answered it, and `notices.js` draws from it:
    - **Each notice not yet shown, above the account's status** (the home,
      and the basics on a phone or with the desk off; never the box on
      `/delete-account/`): the spec's title, the words as they came (a
      line feed a paragraph, nothing in them a link), "Reference:
      3F9A-27C1" on a notice to one account, the link labeled by kind
      (`noticeLinkLabel`; a path on this site, or none), and "OK." **"OK"
      is what "shown" means** (141): it sends `POST /notices/shown` and
      draws the screen again. Where the mark is refused (`not_open`, a
      session new to the notebook, `sign_in`) or there is no answer, the
      id is kept (`keptShown`, `notices.shown` in `sync-db.js`) and the
      notice is listed instead; the sync's notice sends the mark later.
    - **Those put away are listed** under "Notices from LIT Bible"
      (inside `.account__rest`, before "Sign out"): the words,
      "Posted December 16, 2026," the reference, the link. A notice is
      listed for as long as the service lists it, so a reader can read it
      again for 90 days.
    - **A suspended account** (159): `stopPart` shows the notice's words
      as they came, its reference, "Write to us," and "Stop syncing in
      this browser," never "Join again" or "Sign in again"; "Delete
      account…" and "Sign out" stay (signing out ends the session alone,
      `attached: false`, since removing the entry is refused); "End-to-end
      encryption," "Devices," "Recovery code," and "Ways to sign in" are
      hidden, since the service refuses each change they offer; and the
      notice is put in front of the reader with "OK" as any notice is, the
      stop keeping its words after. A change the page still offered and
      the service refused says so (`failureWords`, `suspended`). Where the
      refusal carries no notice (152), `SUSPENDED_WORDS` stands in, with
      the contact page.
    - Every word around a notice but the spec's is new for BVJ
      (`desk-notice.mjs`'s header lists them).

31. **A browser that holds a notebook of its own asks before its first
    link adds it** (BVJ, 2026-12-18). `route()` (`page.js`) hands a sign-in
    that is going on to setup or a join to `showNext` (`notebook.js`),
    which counts the kinds in `HELD_KINDS` (`heldHere`; labels, places,
    and settings alone ask nothing) and, where any is there, asks
    `alreadyAsk(counts)`: “Yes, add them to my Notebook” goes on
    (`S.adding`, so it isn't asked twice) and “No, sign out” ends the
    sign-in (`endSignIn`), links nothing, and leaves the notebook as it
    was. A rejoin after a stop (`S.connector`) asks nothing, since what it
    holds came from the account. Under the spare key a join happens at
    once, so the question comes before it. **Its words are BVJ's**: Claude's
    second draft, after BVJ said the first “need work,” which BVJ kept
    (2026-12-19: “Yes, keep them”).
    `test/desk-account-page-already.test.js` is two people in one browser,
    end to end.
32. **A sign-in with Apple or Google that made a new account offers “I
    already have an account”** (BVJ, 2026-12-19). The service links two
    ways in only when the reader adds one from the home: it can't tell
    that a Google sign-in and a passkey are one person's, and matching by
    email would be unsafe even if it kept one. So a reader with a passkey
    account who signs in with Google for the first time is in a new,
    empty account. The service's answer says so (`created`), which
    `took` keeps with the sign-in, so a reload still knows it, and
    `madeNewPart` (`page.js`) draws a box under the heading: a sentence
    (`madeNewWords`) and “I already have an account,” tinted (a plain
    one was too easy to miss, as with “Create account”). It shows on
    setup (both screens, `notebook.js`) and on a phone's basics, never on
    `/delete-account/`'s box, which is about deleting already, and only
    while the account holds no notebook. A press deletes the account at
    once (an account with no notebook is deleted at once, Apple's token
    revoked first: the service's `DELETE /account`), forgets the
    sign-in, and goes back to sign in, saying to sign in the way the
    reader did before and to add Apple or Google from the account's page
    (`madeNewGoneWords`). It asks nothing first, since nothing is lost:
    signing in with Google again makes the account again. A passkey's
    “Create account” is pressed on purpose, so it is offered nothing.
    A browser whose own link stopped keeps that link. **The words were
    Claude's, and BVJ kept them** (2026-12-19: “it's fine”). The apps have
    no such step; the website asks nothing new of the service or the spec.

## Testing

- **The flows run against the service's own code**
  (`test/desk-account.test.js`, in `npm run test:desk`).
  `test/helpers/real-notebook-service.mjs` runs
  `workers/notebook-service/src/` in Node on a real SQLite database
  (`node:sqlite`) with the real migrations, behind a small stand-in for D1,
  so no check, word, or shape of the service's is written out again by
  hand. Its header says what stands in for Cloudflare. **A change under
  `workers/notebook-service/src/` or its `test/authenticator.js` can
  therefore fail the root suite**, which is the point.
- **Passkeys are real**: `test/helpers/fake-credentials.mjs` puts the
  service's software passkey behind a browser's `navigator.credentials`,
  with a PRF that is a real function of the passkey and the input. A second
  computer with a synced passkey is a second `fakeCredentials()` holding
  the same passkey.
- **A test that needs the service broken at an exact point** (a race, a
  half-answered request) still uses `fake-notebook-service.mjs`, as the
  sync's tests do.
- Never assert on a whole answer of the service's: every one carries
  `time`. Compare the members the test is about.
- **The pages are driven, not read** (`test/desk-account-page.test.js`,
  `desk-account-providers.test.js`, `desk-account-header.test.js`):
  `test/helpers/account-page.mjs` opens the real page in a happy-dom
  window over the real store, the real connector, and the service's own
  code. `world()` is a service, `browser(w, …)` a device (`desk: false`
  for a phone, shared `creds` for a synced passkey), `openPage(b, …)` a
  visit, and `page.press(label)` waits for the step to end. Seven days
  pass with `w.service.due(time)`. Apple and Google are
  `test/helpers/fake-providers.mjs`, which replaces `fetch` until
  `restore()`.
- **The notices' tests are `test/desk-account-notices.test.js`**: the
  page against the service's own code, the notices written as BVJ's
  script writes them (`notices` in `test/helpers/real-notebook-service.mjs`:
  `writeNotice`, `suspend`, `lift` on `w.service.scriptDb`), and the
  spare key's `VECTOR_KEY` for the default setup. Two notices written in
  one moment are listed in the order of their ids, so find each by its
  words, never by its place.
- **The spare key's tests give the service the published vectors' key**
  (`VECTOR_KEY`: `SERVICE_KEY_CURRENT`, `SERVICE_KEY_1`,
  `SERVICE_KEY_PUBLIC_1`, the values `.dev.vars.example` carries, which
  protect nothing): `test/desk-account-spare.test.js` (the model),
  `desk-account-page-spare.test.js` (the pages), and
  `desk-sync-account-notice-spare.test.js` (a reading page). `world()`
  with no key is a deployment that keeps no spare key, where every older
  test still runs with the option on. **Time passes by editing a
  session's row** (`w.service.sql`: `created` for the ten minutes,
  `opened` for the seven days, `expires` for a sign-in that ran out), and
  a lost service key by deleting `SERVICE_KEY_<sk>` from `w.service.env`.
- **In a real browser, drive headless Chrome over the DevTools protocol**
  with a virtual authenticator (`WebAuthn.addVirtualAuthenticator`: ctap2.1,
  internal, resident keys, user verification, `hasPrf`, both backup flags),
  one `Target.createBrowserContext` for each device, against `wrangler dev`
  and a built `dist/` served at `http://localhost:4321`. Three things that
  rig can't show, each of which looked like a fault and wasn't:
  1. **A copied credential has another PRF secret**, so “the same passkey
     on a second computer” opens nothing there. That is rule 6's case, and
     the only way to see a synced passkey carry the key is a real one.
  2. **The virtual authenticator counts per copy**, and the service
     refuses a counter that didn't go forward (the spec's “Still open,”
     51). A real synced passkey reports 0.
  3. **A verse number clicked in the page's first instant** gets the
     reader's menu without the desk's rows, since the first stage hasn't
     arrived. Wait for the Notebook's tab before clicking.
  The Browser pane can't run a WebAuthn ceremony, and no OS passkey prompt
  can be driven: say plainly what was not seen.
- **The same rig runs against the deployed preview** with
  `?account=preview` in place of `?account=local`, and only on BVJ's
  go-ahead, each time. On this branch that is a page served from this
  computer (`localhost:4321`, which the preview's `ALLOWED_ORIGINS`
  names), since its pages on litbible.net and the beta address sign in to
  production (rule 11). Two things differ there. **Delete the account the
  run made, in a `finally` too** (`DELETE /account?platform=web` with the
  session the page kept), since the virtual passkey is gone when Chrome
  closes and nothing else could sign in to delete it. **Wait for the
  home's lists, not only for “in sync”**: the three sections that need
  their own requests are drawn a moment later over a network.
- **And from `litbible.net` itself**, the same way and on the same
  go-ahead, while `main` serves it with its switch: the pages at
  `https://litbible.net` with `?account=preview`,
  and `litbible.net` as the relying party wherever the rig names one.
  It is the only run in which the site's headers meet these pages.
  **Keep the run out of the site's numbers**: block
  `*cloudflareinsights.com*` and `*/csp-report*` in each device
  (`Network.setBlockedURLs`), so test visits are not in the analytics
  and the policy's week of reports counts readers only, and record
  violations in the run instead (a `securitypolicyviolation` listener
  added to every new document, and the protocol's `Log.entryAdded`).
