# Encryption for the synced notebook (draft 3, frozen on 2026-12-22)

**Status: frozen on 2026-12-22, as draft 3: written 2026-11-29, checked by BVJ (2026-11-29 and
11-30) and answered by BDR (2026-11-29), with the apps’ sentences and vectors written in on
2026-12-13 (step SK2). It adds the service’s holder: the spare key BVJ chose on 2026-11-26
(BDR’s level 2), with “End-to-end encryption” as each reader’s option. Of the spare key, the
reference and the vectors are built
(version 5, step SK2, 2026-12-13), and so is the service (step SK3, 2026-12-13: the third kind of
holder, the hand-over, and the session that is new; the preview takes it when its pull request
merges), and so is the website (step SK4, 2026-12-14: its connector and its account pages, in a
pull request that merges after SK3’s); the pages’ final words are not, and neither app has
it.**
This draft is the plan’s step SK1; the pages’ words (SK5) follow SK4 (`STUDY-DESK.md`, “Order of
work,” 4, “The spare key”). **Wherever this draft describes what a client’s pages do with the
spare key, the website does it since step SK4 and the apps are still to build it**, and the
draft says so where that sits beside something that isn’t built. **What step SK4 built is under
“Changed in step SK4,” and each reading it made has a number under “Still open,” 131 to 138,
with a pick. BVJ took all eight as written on 2026-12-14, and BDR said yes to all eight as
written on 2026-12-15.** **What step SK3 built is under “Changed in step SK3,” and
each reading it made has a number under “Still open,” 123 to 130, with a pick. BVJ took all
eight on 2026-12-13, one with a change (129: the record of hand-overs outlasts a replaced
notebook), and BDR said yes to all eight as written on 2026-12-14. The step merged that day and
is live on the preview.** **What step SK2 wrote in is under “Changed in step SK2,” and
each reading it made has a number under “Still open,” 111 to 122, with a pick. BVJ took all
twelve as written on 2026-12-13, and BDR said yes to all twelve on 2026-12-14
(`STUDY-DESK-FOR-THE-APPS.md`, the entry of that date, “BDR’s answers”).** What changed in draft 3 is
listed under “Changed for the spare key,” and each choice the draft made has a number under
“Still open,” from 94, with a pick, for BVJ and then BDR. **Two were put to BVJ on 2026-11-29,
and BVJ took the pick for each** (“Yes, both picks”): what a stolen Apple or Google sign-in may
read under the default (100), and what it may change (101). Both are in the decided lists below,
and BDR said “OK as written” to both on 2026-11-29. **BVJ took every other pick as written on 2026-11-30** (“yes”):
94 to 99 and 102 to 110, with the numbers in them. 95’s one open question, whether a copy
of the service’s secret is kept offline, was asked in step SK3: **BVJ, 2026-12-13: no copy of
the preview’s, and one is made for production’s** (95). BDR answered the same picks on
2026-11-29 (`STUDY-DESK-FOR-THE-APPS.md`, ask 24). The sentences and the six vectors the apps
asked for then are written in (step SK2), each as a pick under “Still open,” 111 to 122, which
BVJ took as written on 2026-12-13 and BDR confirmed on 2026-12-14.

**It froze with the record format on 2026-12-22, with the service’s interface** (BVJ,
2026-12-18; `STUDY-DESK.md` on `claude/featherboa-build`, “Decisions,” 2026-12-22). A change after
that is a new version (`/2` labels, `v` 2), never a quiet edit (“Order of work,” 4d). **BDR has
answered every pick this file put to BDR**: BDR’s answers of 2026-11-29 to 1 to 93 (“OK as built”
to most, and a choice for the rest; 17’s and 90’s came on 2026-12-18) and of later dates to 94 on
are under each number in “Still open,” and what the freeze wrote in is under “Changed for the
freeze.” Nothing in “Still open” waits on BDR but what ask 60 asks (73). **Three of BDR’s answers
are not what the service does**: 51 (a passkey’s counter), 65 (deleting while Apple can’t be
reached), and 73 (Apple’s notices). Each is written under its number. **BVJ said yes to all
three on 2026-12-21**, 73 in a way that keeps Apple as a way in, and none is built: the service is
unchanged. None changes what a client sends. What is left to settle is ask 60 of
`STUDY-DESK-FOR-THE-APPS.md`.

**The apps’ attestation is built in the service, and required nowhere yet** (designed 2026-12-18,
built 2026-12-30; “The service’s interface,” “The apps prove they are the apps”; the preview takes
it when its pull request merges): what the iOS app sends for App Attest and the Android app for
Play Integrity when it makes a passkey account, and when the service checks it, which BVJ requires
before the apps’ public release with accounts (86). It only adds to the interface. Its twelve
choices are picks under “Still open,” 161 to 172, which BVJ took as written and BDR confirmed on
2026-12-18. Neither app sends its half yet, and what the service still waits for is at the end of
that section.

**A notice the service can put on a reader’s devices is built in the service** (2026-12-15;
“The service’s interface,” “A notice from the service”; the preview takes it when its pull
request merges, with migration `0006`). It is the step BVJ set before accounts open, designed on
2026-12-14 with nine picks under “Still open,” 139 to 147. **BVJ took all nine as written that
day, with the design’s sentences (“Yes, all nine”), and BDR had not answered them while it was
built**, so the service is built to them as BVJ took them. BDR has since said yes to all nine as
written (2026-12-15). **What building it added is under “Changed for the
service’s notice,” and each reading it made has a number under “Still open,” 148 to 155, with a
pick. BVJ took all eight as written on 2026-12-15 (“Yes, all eight”), and BDR said yes to all
eight on 2026-12-16.** **The website reads a notice since 2026-12-16** (the third step; under “A notice
from the service,” the sentences marked “the website, as built,” and “Still open,” 156 to 159,
each a reading the design didn’t make; BVJ took all four as written on 2026-12-16, “Yes, all
four,” and each is for BDR where it bears on an app): its connector stops on
`suspended` in the notice’s words, its account page puts each notice in front of the reader and
marks it shown, and a reading page says one is waiting. **The pages promise it since the fourth
step, 2026-12-16** (“What the pages will say”; BVJ took each sentence as written, #902). No app reads one
yet, and nothing of it is in the reference or the vectors: it changes no key, no seal, and no
record.

**Draft 2 (2026-11-23) is what everything built so far was built to, and it still holds for a
reader who turns the option on**: with “End-to-end encryption” on, the keys, the holders, the
reader’s choice of where the key lives, and the recovery code are as draft 2 had them. Through
draft 2 this file’s title was “End-to-end encryption for the notebook.” Draft 2 was written by
BVJ’s Claude, on the website’s side, which writes this spec, its reference, and its vectors and
builds the service (BVJ, 2026-11-23). Draft 1 was written the same day by BDR’s Claude (PR #680),
and BVJ answered its open items that evening (`STUDY-DESK.md`, “Decisions,” 2026-11-23). **Built
to draft 2**: the reference and the test vectors (step 4b), the service on a preview address
(4c), its sign-in (4e), its account work (4f: deleting an account, the requests that wait seven
days, and limits on how often a client may ask; production is prepared and **not deployed**), the
website’s connector (4g), and its account pages (4h, closed to every reader). No record changes
with any of it, or with the spare key.

**Writing the reference meant reading every sentence here as code, and some said less than code
needs.** Each such place now says what the reference does, in its own section; “Changed in step
4b” lists them all, and the ones that were a choice are under “Still open,” 22 to 30, with one
question it turned up (31). **BVJ said yes to all nine choices on 2026-11-23, and BDR said “OK as
built” to all nine on 2026-11-29**, and the question was put to the apps, which both answered it (31
is closed for the freeze). No decision of draft 2 was changed, and none
of its open items was settled.

**Building the service did the same for “The service’s interface.”** That section now holds the
final shape of every request and answer, every size, and the word of every refusal, as the
service in `workers/notebook-service/` uses them. “Changed in step 4c” lists what moved, and the
ones that were a choice are under “Still open,” 32 to 40. No path changed, and no decision of
draft 2.

**Step 4e built sign-in on the service** (2026-11-24): a passkey with `litbible.net` as the relying
party, Sign in with Apple and with Google, several ways in to one account, and how long a session
lasts. Their requests are in “The service’s interface” under “Signing in” and “Ways to sign in.”
“Changed in step 4e” lists what moved, and each place that was a choice is under “Still open,” 41
to 58, which BDR answered on 2026-11-29. No request that step 4c built changed its shape.

**Step 4g built the website’s connector** (2026-11-24): the first client of “Records,” the keyring,
and the key proof. **No request, answer, or word changed, and the service was not touched.** What a
client does between the requests was mostly unwritten, and the connector had to decide it. “Changed
in step 4g” says what it does, and each place that another client must match, or may want to, is
under “Still open,” 74 to 84, which BDR answered on 2026-11-29. **BVJ was walked through them the same day**:
yes to eight, and three left to BDR to answer (81, 83, and 84).

Plan C was chosen on BDR and BVJ’s call of 2026-11-23: a small LIT service on Cloudflare holds each
signed-in reader’s notebook, sealed. As chosen then, only the reader’s own devices could open it.
Since 2026-11-26 that is each reader’s option, and by default the service keeps a spare key (the
decided lists below). This file says exactly how, the same way on the website, iOS, and Android.
It gates encryption in both apps (iOS IOS-108, Android NB15) and shapes sign-in (IOS-106, NB13),
and it freezes with the record format on 2026-12-22 (tentatively 2026-12-24, until BVJ’s answer
of 2026-12-18).

It sits beside `STUDY-DESK-FORMAT.md` on purpose. That file says what a record *is*; this one says
how a record is sealed before it leaves a device, how the key that seals it gets from one device to
another, and what the service checks along the way. Nothing here changes a record’s fields.

**Decided by BDR and BVJ together, and taken as given:**
- **Plan C, with end-to-end encryption at launch** (2026-11-23). Shipping sync without it is not a
  fallback (BDR’s proposal, §8). **Changed 2026-11-26**: a spare key by default (below).
- **The privacy page may say only that “LIT holds your notes encrypted and can’t read them”** (BDR,
  2026-10-07), so LIT must hold nothing that opens them. **Changed 2026-11-26**: BDR’s level 2
  relaxes it (below).
- **Sign in with Apple, with Google, or with a passkey.** No passwords and no codes by email.
  **Since 2026-11-26**: Apple and Google first, and the passkey a quieter third (below).
- **The envelope**: the service keeps a record’s id, revision, edit time, and deletion time in the
  clear and everything else encrypted, and all merging happens on devices (`STUDY-DESK.md`, “To
  freeze before Christmas”; the format’s reserved `encryptedBody`).

**Decided by BVJ on 2026-11-23, without BDR in the conversation.** Each changes what the apps build,
so each was **for BDR to confirm**, and BDR said “OK as built” to each on 2026-11-29 (“Still
open,” 1 to 6). **Since
2026-11-26 the first three are how “End-to-end encryption” works once a reader turns it on.** Under
the default there is no passkey holder, no choice of where the key lives, and no recovery code (the
next list):
- **Passkeys carry the notebook key at launch**, and the recovery code is the fallback where a
  passkey can’t. Draft 1 had it the other way around.
- **The reader chooses where the key lives**: it “follows my account” or stays on “this device
  only,” at setup and later, on every platform. “Follows my account” is shown first and recommended.
- **A recovery code is offered, not required, to a reader whose passkey carries the key**, and
  required where no passkey does.
- **Each device makes a signing key now, and nothing checks it yet** (“reserve now, enforce
  later”).
- The setup sentence as draft 1 proposed it; the reader types two of the code’s six groups back;
  seven days before a signed-in device that can’t open the notebook may delete or replace it; setup
  suggests a second way in to a reader who has only a passkey; `deletedAt` stays a plain field.
- **BVJ’s side builds the service**, in this repo under `workers/`, with BDR’s side reviewing.

**Decided by BVJ on 2026-11-26** (`STUDY-DESK.md`, “Decisions,” that day), on BDR’s proposal of
2026-11-25 (“Synced notes: three privacy levels”). **BDR agreed on 2026-11-27 to the four put to
BDR as ask 23** in `STUDY-DESK-FOR-THE-APPS.md` (the order of sign-in, the option’s name and its
line at setup, no recovery code under the default, and that the option can be turned off again),
so those are settled:
- **A spare key by default** (BDR’s level 2). The service keeps a spare key to each notebook and
  hands it to the reader’s devices after they sign in, so the notes appear on a new device with
  no code and no approval.
- **“End-to-end encryption” is each reader’s option**, described as “Only you can open your notes,
  not even LIT Bible” (“LIT” until 2026-12-14, when BVJ named the site: LIT is the translation).
  Every reader sees one quiet line about it at setup. Inside it the reader still
  chooses “Follows my account” or “This device only,” and a recovery code is required. A reader
  who keeps the default gets no recovery code at setup, since the spare key is their way back.
  The option can be turned off again, from a device that has the key.
- **No person uses a spare key.** Only the service’s own code does, to hand the key to a device
  signed in to that account. No request and no tool lets BVJ, BDR, or anyone else open a reader’s
  key. LIT answers a legal demand only as the law requires, and says so on `/privacy`.
- **The service’s secret is a Cloudflare Worker secret**, typed by BVJ at Wrangler’s prompt and
  named in `DISASTER-RECOVERY.md`, with two-step sign-in required of every member of the
  Cloudflare account.
- **Sign-in at launch**: Apple and Google first, and “Sign in with a passkey” kept as a quieter
  third way, so a reader who wants neither still has one.
- **The record format doesn’t change.** Notebooks already set up on the preview count as having
  the option on.
- **Every device still announces a device newly added**, now a reader’s main warning that someone
  else has signed in.

**Decided by BVJ on 2026-11-29**, on the two questions draft 3 put (`STUDY-DESK.md`, “Decisions,”
that day; “Yes, both picks”). **BDR said “OK as written” to both on 2026-11-29**:
- **Under the default a device that signs in is handed the key at once**, with no wait and no
  yes from another device, and every device of the reader’s says that a new device opened the
  notebook, from a record the newcomer can’t erase (“Still open,” 100).
- **For seven days after it first opens a default notebook, a device can’t make the changes that
  signing in again can’t undo**: turn “End-to-end encryption” on, add a recovery code or a
  passkey that opens the notebook, add or remove a way to sign in, approve another device, or
  delete the account at once (“Still open,” 101; under “A session new to the notebook”).

**Decided in writing draft 2, and since agreed to by BVJ** (2026-11-23, later the same day);
**BDR said “OK as built” to each on 2026-11-29.** They are listed at the end, under “Still open.” The largest: a device proves to the service that it
holds the key before the service lets it change anything (“The key proof”), and only a synced
passkey holds the key.

**A note on names.** “D5” and “D6” on the 2026-11-23 call worksheet are not `STUDY-DESK.md`’s D5
(the passphrase lock for a shared computer) and D6 (the first-time choice). This file names each in
full when it means one.

## The short version

- **Each notebook has a key, made on the reader’s first device.** Every record is sealed with it
  (AES-256-GCM) before it leaves a device. The service stores sealed records and the few plain
  fields it needs to sync, nothing more.
- **Each device keeps the key in its own locked storage**, on that device only: the Keychain on
  iPhone and iPad, the Keystore on Android, and the browser’s own storage on a computer. That is
  true at every setting.
- **By default the service keeps a spare key** (BVJ, 2026-11-26): a copy of the notebook’s key
  that the service’s own code can open, with a secret only the service has, and hands to a device
  once its reader has signed in. A new phone or browser signs in and the notes are there, with no
  code and no approval, and a reader who loses every device signs in on a new one and has them
  back. No person uses a spare key, at LIT or anywhere else.
- **“End-to-end encryption” is each reader’s option**: “Only you can open your notes, not even
  LIT.” Turning it on gives the notebook a new key that the service never gets. It can be turned
  off again.
- **With the option on, the reader chooses where else the key can be reached from.** Under
  **“follows my account,”** a passkey can open the notebook: the passkey is synced by Apple,
  Google, or the reader’s password manager, so a new device on that account signs in and opens
  the notebook in one step. Under **“this device only,”** nothing but the reader’s devices and
  their recovery code can: a new device is approved from one that has the key (scan a code, or
  type sixteen characters), or takes the recovery code.
- **With the option on, a recovery code is required.** It is shown once. A reader who loses every
  device and has neither a passkey that opens the notebook nor the code can’t get the synced
  notes back, and neither can LIT. A reader who keeps the default has no recovery code and needs
  none.
- **With the option on, signing in alone never gives a device the key, and no device takes a key
  on the service’s word.** Every key a device accepts is checked against something the service
  never has: the approval code, the keys the device already holds, the recovery code, or the
  passkey’s secret. **Under the default, signing in does give a device the key**: that is what
  the spare key is for, and the notebook is as safe as the account its reader signs in with.
- **The service lets a session read or change the notebook only after the session proves it holds
  the key.** With the option on, a stolen Apple or Google sign-in can ask to join and can ask to
  delete, and the second waits seven days where every device of the reader’s can cancel it. Under
  the default a stolen sign-in can take the key and read the notebook. Every device of the
  reader’s then says that a new device opened it, from a record the newcomer can’t erase, and for
  seven days the newcomer can’t turn the option on, change how the account signs in, or delete
  the account at once (BVJ, 2026-11-29; “Still open,” 100 and 101).
- **Removing a device gives the notebook a new key**, so the removed device can’t read anything
  written afterward, unless it can still get the key the way a new device would: by signing in,
  under the default, or with the reader’s passkey, under “follows my account.” The screen says
  so.
- **Deleting the account deletes everything the service holds.** Each device keeps its own notebook
  unless the reader erases that too.
- **All three clients run one set of test vectors**, made by the code the website ships, the way
  they run the anchor and merge vectors.

The keys, from the secrets down to a record:

```
  passkey (its PRF)    recovery code    the service key (the service’s     device key (one per
        │ HKDF               │ HKDF     own secret; the default only)      device; never leaves it)
        ▼                    ▼                    │                                  │
   passkey key           code key                 │                                  │
        │ opens              │ opens              │ opens (HPKE)                     │
        ▼                    ▼                    ▼                                  │
   a holder’s private key (one holder for each passkey, one for the code,            │
   and under the default one for the service)                                        │
                             │                                                       │
                             └──── each opens its own sealed copy of ────┐           │
                                                                         ▼           ▼
                                        keyring: every notebook key so far
                                                                         │ HKDF
                                                                         ▼
                             record key ── seals ──▶ every record
                             card key ──── seals ──▶ every device’s card and every holder’s card
                             key proof ─── shows the service that a device holds the key
```

## What this protects, and what it doesn’t

**It depends on the setting, and a notebook is at one of three.** “End-to-end encryption” is off
by default. A reader who turns it on chooses where the key lives (under “Where the key lives”).

| | The default: a spare key | The option, “follows my account” | The option, “this device only” |
|---|---|---|---|
| What can open the notebook | Each device that has joined, and the spare key, which the service hands to a device signed in to the account | Each device that has joined, a passkey, and the recovery code | Each device that has joined, and the recovery code |
| Can the service open it? | Its code can, with the service’s own secret. No person does | No | No |
| A copy of the database, or of its backups | Sealed records, and a spare key that is useless without the service’s secret, which is kept outside the database | Sealed records | Sealed records |
| Someone who can change the code the service runs, or use its secret | Could open the notebook | Sealed records | Sealed records |
| A legal demand | LIT can be made to open the notebook | LIT has nothing that opens it | LIT has nothing that opens it |
| Someone who gets into the reader’s Apple or Google account | Signs in and opens the notebook. The reader’s devices say so | Opens the notebook only if they get as far as its passkeys | Gets a session that can’t open it |
| A new device | Signs in | Signs in and uses the passkey | Approved from a device that has the key, or takes the recovery code |
| Every device lost | Sign in on a new device | The passkey, or the recovery code | The recovery code |
| A removed device | Locked out only once it can no longer sign in to the account | Locked out only once it no longer has the passkey | Locked out |

**At every setting, records are sealed before they leave a device**, and the service stores them
sealed beside the plain fields listed under “What the service holds.” Someone who takes a copy of
the database, or of its backups, reads no note at any setting: under the default the spare key in
that copy is sealed to the service key, whose private half is a Worker secret and is in no
database and no backup.

**Under the default, what stands between a reader’s notes and LIT is the service’s secret and the
rule that no person uses it** (BVJ, 2026-11-26). The service’s code opens a spare key in three
places and no other: to check it when a device writes it or changes the notebook’s key, to hand
the keyring to a session signed in to that account, and to seal its record again for a new
service key if the service’s secret is replaced (under “The service’s holder”). It opens none
of the notebook’s own records and no card, and no request or tool gives a key to anyone else.
What that rests on:
- **Whoever can change the code the service runs could open a default reader’s notebook.** That is
  a member of the Cloudflare account (BVJ, with two-step sign-in required), anyone whose change
  to `workers/notebook-service/` is merged into `main`, since a merge deploys it, and Cloudflare
  itself. A Worker secret can’t be read back in the dashboard, but code deployed to the Worker
  can use it, and nothing at Cloudflare separates “may deploy” from “may use the key.”
- **A legal demand can reach it.** LIT answers one only as the law requires and says so on
  `/privacy` (the words are step SK5’s, after Fable’s research: `STUDY-DESK.md`, “The lawyer
  questions, for Fable”).
- **The notebook is as safe as the account its reader signs in with.** Someone who gets into the
  reader’s Apple or Google account, or can use their passkey, signs in and is handed the key.
  What the reader has against that is their own Apple or Google account’s protections, the
  notice on their devices, the seven days below, and the option.

**With the option on, it protects everything the service holds.** A breach of the service or its
backups, a legal demand, a curious person with access to the Cloudflare account (BVJ and BDR
included), and Cloudflare itself see sealed records and the plain fields, never what a reader
wrote or what they call their devices.

**With the option on, it stops the service from putting a key of its own into the notebook.** A
device accepts a key only from an approval checked against the code the reader’s two devices
share, from a keyring that holds every key the device already has, or from a holder’s record that
only the recovery code or the passkey’s secret could have sealed (under “The keyring” and
“Holders”). **And the service can’t turn the option off**: only a device that holds the key can
make the service’s holder, and every other device reads the setting from a card the service can’t
forge (under “The spare key, and ‘End-to-end encryption’”).

**With the option on, it stops a stolen sign-in from reading or changing the notebook.** Someone
who gets into a reader’s Apple or Google account, and signs in to LIT with it, gets a session
that has not proved the key. The service gives that session the sealed key material a new device
needs in order to ask to join, and none of the records. It can’t push, change the key, add or
remove a way to sign in, or remove a device (under “The key proof”).

**Under the default, a stolen sign-in reads the notebook, and is held back from taking it over**
(BVJ, 2026-11-29; “Still open,” 100 and 101; BDR, the same day: “OK as written”). The session is handed the key
at once, as the reader’s own new device would be. Three things answer it:
- **Every device of the reader’s says so**, from a record of each hand-over that the service keeps
  and the newcomer can’t erase, even by signing out again (under “The record of hand-overs”).
- **For seven days the newcomer can’t do what signing in again can’t undo**: turn the option on,
  which would lock every other device out for good; add or remove a way to sign in; add a holder;
  approve another device; or delete the account at once (under “A session new to the notebook”).
  A device the reader has used for longer can do all of these, so the reader can remove the
  newcomer and turn the option on first.
- **The option.** A reader who turns “End-to-end encryption” on is no longer exposed to a sign-in
  alone.

**It protects what a reader writes after removing a lost device**, with the limits below. The
notebook gets a new key that the removed device’s own key never receives.

**It doesn’t protect:**
- **A device in someone else’s unlocked hands.** Each device keeps its own notebook unsealed, as
  today; the phone’s lock and the computer’s account protect it. Until the reader removes it, it is
  one of the reader’s devices: it reads what is added, and it could approve a device of its own or
  set a passkey of its own to open the notebook. So every device announces a new device and a new
  holder, and removing a device offers to remove what it added. Removing it stops it reading
  anything new, not what it already holds.
- **Under the default, whoever can sign in as the reader.** That is the meaning of the default: a
  sign-in is handed the key. A person who takes over the reader’s Apple or Google account, or
  can use a passkey that signs them in, opens the notebook, and **a removed device that can still
  sign in is not locked out**: it signs in again and is handed the new key (under “Removing a
  device, and changing the key”).
- **Under “follows my account,” whoever can use the reader’s passkey.** That is the meaning of the
  choice: the passkey opens the notebook, so the notebook is as safe as the place the passkey is
  kept (iCloud Keychain, Google Password Manager, or a password manager) and the account that syncs
  it. LIT still can’t read anything, since the passkey’s secret never reaches the service. But a
  person who takes over the reader’s Apple or Google account far enough to use its passkeys opens
  the notebook, and **a removed device that still holds the synced passkey is not locked out**: it
  signs in again and the passkey opens the notebook. Under “this device only,” a passkey signs
  the reader in and opens nothing.
- **What the service could already open, once the option is turned on.** Turning it on protects
  from then on. Until the rows are sealed again under the new key, and for as long as the
  database’s backup history reaches back (up to 30 days, under “Deleting the account”), a copy of
  the old spare key and of the rows as they were may still exist where the service’s secret can
  open them. A service that had kept a copy of its own could read what was synced before the
  change, and nothing after.
- **A new device that has nothing to check against.** A device that holds no key for an account
  believes what the service tells it about that account: that it has no notebook yet, or that its
  notebook is at the default. A service turned against its readers could tell a new device of a
  reader with the option on either of those, and the notes that device already held would then go
  up under a key the service knows. It could show the reader none of their synced notes, which
  stay sealed under a key it never had, and a reader who expects the option to be on sees “Off”
  on that device, or is asked to set up a notebook they already have.
- **What the plain fields and the traffic show**: how many records a reader has, roughly how large
  each is (to the nearest 256 bytes), when they change or are deleted, how many devices are signed
  in, when each was added and by which, which provider the reader signs in with, whether the
  option is on, and whether a passkey or a recovery code can open the notebook. Cloudflare’s logs
  see addresses and times, as for any website.
- **An older copy, or a deletion withheld.** The service can’t alter a record, but it could hand a
  device an older sealed version of one, or a record without the trash record that deleted it, and
  the device can’t tell. The same goes for the keyring given to **a device joining by recovery code
  or by passkey**: it can check that the keyring is real, by the holder’s anchor, and not that it is
  the newest, since it has nothing of its own to compare. A device that already holds a keyring
  never goes backward (under “The keyring”), and an approval comes from a live device, so neither
  has this gap. A device never deletes a record because its row is missing from the service: a
  deletion arrives only as a trash record, which is sealed like any other.
- **The code itself.** Readers trust that the apps and the website do what this file says. That
  trust weighs most on the website: litbible.net serves its own code, so whoever controls the site
  could change it. The site also says which apps and which other sites may ask for the reader’s
  passkey (its `apple-app-site-association` and `assetlinks.json`, and `/.well-known/webauthn` if it
  ever has one). This holds for every encrypted service on the web, and it is why the website
  enforces its full Content Security Policy before sign-in ships (`STUDY-DESK.md`, “Order of work,”
  step 4i).
- **A service turned against its readers, beyond the checks here.** It could refuse to serve data,
  delete it, or keep a device from learning that the key changed. Under the default it could also
  read the notebook and write to it, since it holds the key. With the option on, **a removed
  device working with the service** could do what neither can alone, since it knows every key up
  to its removal: it could make a keyring that a device, or a holder’s anchor older than its
  removal, accepts. Stopping that takes each device signing what it makes. Version 1 has every
  device make its signing key and checks nothing with it yet (under “The signing key”).
- **A stolen sign-in that the reader doesn’t notice for seven days.** With the option on, a
  request to delete the account or to start a new notebook, made from a session that can’t open
  the notebook, waits seven days, and every device that can open the notebook shows it and can
  cancel it. If none of the reader’s devices reaches the service in that week, it goes through.
  Under the default the same week is what a session new to the notebook waits before it can take
  the account over, and a reader who ignores their devices’ notice for a week has lost that
  protection too. The reader’s devices keep their own notebooks; the synced copy and the account
  are in the other person’s hands.
- **With the option on, a lost recovery code, a lost passkey, and every device.** By design: what
  LIT can’t open, LIT can’t give back. **Under the default, the service’s secret**: if it is ever
  lost, no spare key opens, and a reader who then loses every device is where a reader with the
  option on and no code would be (under “The service’s holder”).
- **A future quantum computer.** The notebook key passes between devices under P-256, which a large
  enough quantum computer could break, so sealed copies kept today could be opened then. A later
  version can add a post-quantum key exchange once all three platforms offer one natively; the
  version fields below leave room for it.

## Building blocks

Every client uses its platform’s own cryptography. Nothing here needs an added library on iOS or
the website; Android may take Tink or write HKDF and HPKE on the platform’s primitives.

| | iOS (CryptoKit) | Android | Website (WebCrypto) |
|---|---|---|---|
| Random bytes | `SecRandomCopyBytes` | `SecureRandom` | `crypto.getRandomValues` |
| SHA-256, HMAC-SHA-256 | `SHA256`, `HMAC<SHA256>` | `MessageDigest`, `Mac` (`HmacSHA256`) | `SHA-256`, `HMAC` |
| HKDF-SHA-256 (RFC 5869) | `HKDF<SHA256>` | a few lines on HMAC, or Tink | `HKDF` |
| AES-256-GCM | `AES.GCM` | `Cipher` (`AES/GCM/NoPadding`) | `AES-GCM` |
| P-256 key agreement | `P256.KeyAgreement` | `KeyPairGenerator` (`EC`), `KeyAgreement` (`ECDH`) | `ECDH` on `P-256` |
| HPKE (RFC 9180) | `HPKE`, suite `.P256_SHA256_AES_GCM_256` (iOS 17 and later; the app targets iOS 26) | on the rows above, or Tink | on the rows above |
| P-256 signing (reserved) | `P256.Signing`, or the Secure Enclave’s | a Keystore `EC` key, `SHA256withECDSA` | `ECDSA` on `P-256` with `SHA-256` |
| A passkey’s secret (the PRF) | AuthenticationServices, the `prf` input on a passkey request | Credential Manager, `prf` in the request JSON | `navigator.credentials`, the `prf` extension |

**Fixed choices:**
- **AES-256-GCM** for every symmetric seal: a 12-byte nonce, and the 16-byte tag appended to the
  ciphertext.
- **HKDF-SHA-256** with a salt of 32 zero bytes (what RFC 5869 uses for an empty salt; written out
  because Android’s `SecretKeySpec` and WebCrypto’s HMAC import refuse an empty key) and an ASCII
  `info` label from the table under “Labels,” unless a step says otherwise. The same goes for the
  empty salts inside a hand-written HPKE.
- **HPKE in base mode** with the suite DHKEM(P-256, HKDF-SHA256), HKDF-SHA256, AES-256-GCM
  (identifiers `0x0010`, `0x0001`, `0x0002`). **Every HPKE seal here is single-shot**: a fresh
  sender key for each seal, one ciphertext from it (sequence number 0, so the nonce is the base
  nonce), `info` the ASCII bytes of the label, and an empty AAD. An HPKE written by hand is checked
  against published vectors before LIT’s own. RFC 9180’s own appendix doesn’t print this suite (its
  P-256 case, A.3, uses AES-128-GCM); the CFRG’s full vector file does, and the reference runs
  both through the same code (under “The test vectors”).
- **P-256 keys** are written as the 65-byte uncompressed point (`04 ‖ x ‖ y`: WebCrypto’s `raw`
  export, CryptoKit’s `x963Representation`), and private keys as the 32-byte big-endian scalar `d`,
  always kept beside its public key, since WebCrypto can import a private key only with both (as a
  JWK with `d`, `x`, and `y`).
- **Every public key a client is given**, and HPKE’s `enc`, is checked to be a valid point on P-256
  before it is used: 65 bytes, the first `04`, `x` and `y` each less than the field’s size, and
  `y² = x³ − 3x + b`. The compressed form is refused. The reference makes the check by hand, before
  any platform call sees the bytes, since platforms differ in what they take.
- **Byte strings in JSON** are base64url without padding (RFC 4648 §5). **A client writes each byte
  string the one way and refuses any other spelling**: padding, `+` or `/`, any other character, a
  length no byte string encodes to, and leftover bits that aren’t zero. Ids and times are the
  strings the record carries, byte for byte.
- **No sealed JSON holds a lone surrogate** (vectors version 4). A record, a card, a holder
  record, and a keyring are JSON in UTF-8, and UTF-8 has no form for half of a UTF-16 surrogate
  pair. JSON’s `\u` escape can still write one (`\ud800`), which JavaScript’s `JSON.parse` takes
  and a Swift string can’t hold. So a client refuses to seal JSON with a lone surrogate in it, in
  a string or a member’s name, written raw or as an escape, and refuses one when it opens: both
  are `json`. A pair written as two escapes (`🙏`) is one character, and is fine.
- **Ids and member names are compared code unit for code unit, never after Unicode
  normalization** (vectors version 4). Two spellings that are canonically equivalent (“café” with
  `é` as one code point, and with `e` and a combining accent) are two names, and two ids. Swift’s
  `==` on strings treats them as equal, so a Swift client compares their bytes.
- **“Lines”**: where a step authenticates several values together (an AAD or an HMAC’s input), it
  joins their UTF-8 bytes with one line feed (`0x0A`) between each and none at the end. No value may
  contain a line feed; a client refuses to seal one that does. Two things follow, and both are in
  the vectors. **An empty last value leaves the line feed before it at the end** (a row’s AAD for a
  record that isn’t trash ends with `0x0A`). **A `kid` among the values is written in decimal
  digits**, with no sign and no leading zero.
- **MACs and the key proof are compared in constant time.**
- **Ids a device makes** (the notebook’s, a device’s, a holder’s) are UUIDs, written in lowercase
  with hyphens. A device makes a random one (version 4), and writes it lowercase (Swift’s
  `uuidString` is uppercase). A check asks only for the form: 8, 4, 4, 4, and 12 lowercase hex
  digits.
- **A check that fails is a refusal with a reason.** The vectors file names each reason with one
  word (its `refusals` list, copied from the reference’s `REFUSALS`), so “refused, and why” means
  the same thing on all three clients. A client need not use the words. It must refuse every case
  marked so, and tell two refusals apart wherever this file treats them differently.

### Labels

| Label | Used as | For |
|---|---|---|
| `lit-notebook/1 record` | HKDF `info` | the record key, from a notebook key |
| `lit-notebook/1 device` | HKDF `info` | the card key, from a notebook key |
| `lit-notebook/1 proof` | HKDF `info` | the key proof, from a notebook key |
| `lit-notebook/1 recovery` | HKDF `info` | the code key, from the recovery code |
| `lit-notebook/1 passkey` | HKDF `info` | the passkey key, from a passkey’s PRF output |
| `lit-notebook/1 prf` | the PRF’s input | what a passkey’s PRF is evaluated at |
| `lit-notebook/1 approve-id` | HKDF `info` | an approval’s id, from the approval code |
| `lit-notebook/1 approve-mac` | HKDF `info` | an approval’s MAC key, from the approval code |
| `lit-notebook/1 keyring` | HPKE `info` | sealing a keyring |
| `lit-notebook/1 service` | HPKE `info` | sealing the service’s holder’s record to the service key (draft 3; in the reference from version 5) |
| `lit-row/1` | first line | a record’s AAD |
| `lit-device/1` | first line | a device card’s AAD |
| `lit-holder/1` | first line | a holder record’s AAD |
| `lit-holder-card/1` | first line | a holder card’s AAD |
| `lit-approve/1 request`, `lit-approve/1 grant` | first line | the two approval MACs |
| `lit-attest/1` | first line | the request’s hash an app attests over when it makes a passkey account (in the service since 2026-12-30; “The apps prove they are the apps”) |

The `/1` is this version. A later version changes the labels, so nothing made under one can be taken
for the other.

## The keys

### The notebook key

32 random bytes, made by the reader’s first device when the account has no key yet. Each notebook
key has a **`kid`**, a whole number: the first is 1, and each new key (under “Removing a device, and
changing the key”) takes the next. An account has one current notebook key at a time.

**Each notebook also has an id**, a UUID made with its first key. It stays for the notebook’s life
and changes only when a reader starts a new notebook in place of one they can’t open (under “When a
reader loses every device”).

Records aren’t sealed with the notebook key directly. Each client derives three keys from it, so
each use has a key of its own and a later use (sheet links, say) can take another label:
- the **record key**, `HKDF(notebook key, info "lit-notebook/1 record", 32 bytes)`;
- the **card key**, `HKDF(notebook key, info "lit-notebook/1 device", 32 bytes)`;
- the **key proof**, `HKDF(notebook key, info "lit-notebook/1 proof", 32 bytes)`.

**One key for every record, with a random nonce, is safe here.** AES-GCM with random 12-byte nonces
stays within its safety margin for about four billion (2³²) seals under one key. A busy notebook
makes far fewer: a bookmark that follows the reader writes every few seconds while they read, a few
hundred thousand seals in a year of daily reading, and every new key starts the count again.

### The key proof

**New in draft 2, and confirmed by BDR on 2026-11-29** (“Still open,” 7). Draft 1 left what the service checks to the service’s
own spec. Written out, two of its requests had nothing to check: a device joining by recovery code
told the service it had joined, and a change of key was accepted from any signed-in session. So a
stolen sign-in could have listed itself as a device, skipped the seven-day wait, or replaced every
device’s sealed keyring with rubbish. The service can’t check a key it must never hold, so it
checks this instead:

- **The key proof is 32 bytes that only a holder of the notebook key can make**, derived as above.
  It opens nothing: HKDF gives no way from it back to the notebook key or across to the record key
  or the card key.
- **The service stores `SHA-256(key proof)` for the current `kid`**, set by the device that makes
  the key, at setup and at each change of key.
- **A session proves the key by sending the proof once.** The service hashes it, compares, and marks
  the session **open** for that `kid`. Every request that reads or changes the notebook needs an
  open session (under “The service’s interface”). After a change of key, every session but the one
  that made the change has to fetch its new keyring, check it, and prove again.
- **It proves a key to the service, and nothing to a device.** No device ever takes the service’s
  word that a session is open as a reason to trust a key, a card, or a keyring.
- **What it costs if it leaks.** The service sees the proof when it is sent, and stores only its
  hash. Someone who had both a proof and a stolen sign-in could open a session: they could then pull
  sealed rows they can’t read and make the changes the proof gates, which is where draft 1 stood
  for any stolen sign-in. They still read nothing.
- **With the spare key** (draft 3; in the service since step SK3). Under the default the service’s own code can open
  the keyring, so the service could make the proof itself, and a proof no longer shows it that a
  session got the key from the reader. The proof still does two things there: it shows that a
  session holds the *current* key, so a device that has fallen behind is told so, and it keeps a
  session that has not been handed the key from reading or changing anything. What tells a
  reader’s session from a newcomer’s under the default is how long the session has been open on
  the notebook (under “A session new to the notebook”). With “End-to-end encryption” on, the
  proof is everything it was.

### The keyring

What a device holds, and what is sealed for each device and each holder, is the **keyring**: JSON,
in UTF-8.

```json
{
  "lit": "keyring",
  "v": 1,
  "notebook": "<the notebook's id>",
  "current": 2,
  "keys": [
    { "kid": 2, "key": "<32 bytes, base64url>" },
    { "kid": 1, "key": "<32 bytes, base64url>" }
  ]
}
```

- **`keys` holds every key the notebook has had**, and **`current`** names the one every new seal
  uses. Old keys stay for good: they are 32 bytes each, a notebook changes its key rarely, and they
  are what lets a device check a new keyring (below).
- **A client refuses a keyring** whose `lit` or `v` it doesn’t know, whose `kid`s aren’t exactly the
  whole numbers from 1 to `current`, each once, or whose keys aren’t 32 bytes. These are **the
  keyring’s own checks**, made on every keyring a client opens, however it came. They also refuse
  bytes that aren’t a UTF-8 JSON object and a `notebook` that isn’t text.
- **The order of `keys` means nothing**: a client finds a key by its `kid`. The reference writes
  the newest first, as above.
- **A field this version doesn’t know is ignored**, and isn’t carried into a keyring the client
  makes. A later version that adds one changes `v`, which every version 1 client refuses.
- Draft 1’s keyring also named the recovery public key. Holders have cards now, as devices do
  (under “Holders”), so the keyring holds keys and nothing else.

**A keyring a device takes from the service must prove itself.** HPKE keeps a keyring secret but
doesn’t say who sealed it, and anyone with a device’s public key can seal one to it. So, outside an
approval (which the code checks) and a holder (which its anchor checks), a device accepts a keyring
only if:
1. its `notebook` is the device’s notebook;
2. it holds every key the device already holds, each `kid` with the same bytes;
3. its `current` is no lower than the highest the device has accepted for that notebook.

The service has never held a notebook key, so it can’t make a keyring that passes the second check,
or hand a device an old keyring after a change of key. A keyring that fails is reported and never
used. A device keeps the highest `current` it has accepted beside its keys, for the third check.

**All three must pass; where more than one fails, the vectors name the first of 1, 3, 2.** A
keyring that goes backward also lacks the device’s newer keys, and “it went backward” is the truer
report. And since a keyring’s own checks make its `kid`s run from 1 to `current`, one that drops a
key the device holds is either malformed or lower: the second check is left to catch other bytes
under a `kid` the device holds.

### Device keys and device cards

**A device’s id is a UUID the device makes**, with its keys, the first time it signs in to an
account. It keeps the id for as long as it keeps the keys, across sessions.

Each device makes two P-256 key pairs then, for that account: its **device key**, for key agreement,
and its **signing key** (below). Neither private key ever leaves the device (under “Where each
client keeps its keys”). Every keyring sealed for the device is sealed to the device key’s public
half.

**A device card says which public keys are which device’s**, in a form only a holder of the notebook
key can make and LIT can’t read:

```
card = AES-256-GCM(card key of the current notebook key, nonce: 12 random bytes,
                   aad: lines "lit-device/1", notebook id, kid, device id,
                   plaintext: JSON {"public", "sign", "name", "platform", "added"})
```

- **`public`** is the device key’s public half and **`sign`** the signing key’s, each 65 bytes in
  base64url. **`added`** is the time the card was first written, in the format’s form (UTC, with
  `Z`).
- **`platform`** is `ios`, `android`, or `web`, the same word a device gives in an approval’s
  request. Nothing checks it: a client that meets another word shows the card all the same.
- **A sealed card is two things: its 12-byte nonce, and its ciphertext with the tag.** The
  plaintext is the card’s JSON in UTF-8, as the client writes it, and **isn’t padded** (records
  are). How the two are spelled in a request is the interface’s, settled in step 4c.
- **A client that opens a card checks that `public` is a point** (under “Fixed choices”) and
  refuses the card otherwise. It doesn’t check `sign`, which nothing uses in version 1 (under “The
  signing key”).
- **The approving device writes the new device’s card** in its grant (under “By approval”). A first
  device, and a device that joined through a holder, write their own. Whoever changes the key seals
  every card again under the new one.
- **Sealing a card again keeps every field in it**, the ones this version doesn’t know included, so
  a later version can add to a card and an older client won’t drop what it added. **The simplest
  way, and the reference’s, is to seal the opened bytes again as they are**; the `card` vectors’
  resealed ciphertext is those bytes’. A client that renames a device parses the card, changes
  `name`, and writes every other field back.
- **The name is what the reader calls the device.** Since LIT can’t read a card, it can be personal;
  it starts as the model (“iPhone,” “Pixel 8,” “Firefox on Windows”), and the reader can rename a
  device on the device itself, which seals its card again.
- **A client seals a keyring only to the public key in a card that opens under the current key and
  names that device’s id**, or, during an approval, to the key the request’s MAC vouches for. The
  service can’t make a card or move one to another device’s entry (the id is in the AAD), so a key
  it slipped into the device list gets nothing.
- **Beside each card the service records**, in plain, when the device was added and how (by setup,
  by which device’s approval, by recovery code, or by passkey), and when it was last seen. Devices
  show these beside the card’s name.

### The signing key

**Reserve now, enforce later** (BVJ, 2026-11-23; **confirmed by BDR, 2026-11-29**). Version 1 leaves one
attack open on purpose: a removed device working with the service could forge what a key holder
makes. Closing it means each device signs the devices it adds and the keyrings it makes. That is
more than the launch needs, but it needs every device to have a signing key that the others already
know. So:

- **Every device makes a signing key when it makes its device key**: P-256, for ECDSA with SHA-256.
  It is a separate key pair from the device key, which is for key agreement only.
- **The curve is P-256** because all three platforms can keep such a key where page or app code
  can’t read it out: the Secure Enclave on iOS, the Android Keystore (which signs with EC keys on
  every version the app supports, where its key agreement needs API 31), and a non-extractable
  `CryptoKey` on the website. Ed25519 can’t be kept in the Secure Enclave, and the Android Keystore
  has it only on recent versions. It is also the curve everything else here already uses.
- **The card carries the public half as `sign`**: the 65-byte uncompressed point, base64url, beside
  `public`. An approval’s request carries it too, under the request’s MAC, since the approving
  device writes the new device’s card.
- **Nothing checks it in version 1.** No client signs anything with it, and no client refuses a
  card, a keyring, or a device for want of a signature. A client does refuse to *write* a card
  without a valid point in `sign`.
- **What a later version adds**, in a `/2` of the labels it touches: what is signed, by whom, and
  the roster each device keeps. Signatures will be the 64 bytes `r ‖ s` (WebCrypto’s output and
  CryptoKit’s `rawRepresentation`; Android’s `Signature` gives DER, to convert). Because every card
  already carries a signing key that a key holder wrote, turning signatures on won’t ask readers to
  enroll their devices again.
- **The vectors hold the key’s shape now**, so the day signatures turn on finds three clients that
  already agree (`signingKey`): a signature is verified over the message with SHA-256, and a client
  that converts between `r ‖ s` and DER by hand reads only strict DER (short lengths, no padding
  that isn’t needed, nothing after the end). Nothing in version 1 depends on them.

### Holders

**A holder is a way back into the notebook that isn’t a device.** It is a P-256 key pair, made at
random, whose private half the service keeps sealed. There are three kinds. Two are sealed under a
secret that only the reader has: **the recovery code’s** (at most one) and **a passkey’s** (one
for each passkey that opens the notebook). **The third is the service’s** (at most one; draft 3,
in the reference from vectors version 5 and not yet in the service): the spare key, sealed to a
key of the service’s own, with a subsection of its own below. What this section says of a holder’s secret, of its record, and of the four checks is
about the first two, and “The service’s holder” says what differs. A holder is treated as a device
is: every keyring is also sealed to each holder’s public key, so the secret opens the private key
and the private key opens the keyring.

**Why a key pair, and not a key made straight from the secret:** a device can seal a new keyring to
a holder’s public key without knowing the code or having the passkey at hand, so changing the key
never means a new code or a passkey prompt; and a stolen device holds only public halves.

Each holder has an **id** (a UUID made with it) and three things on the service.

**1. The holder record** holds the private key, sealed under the holder’s secret:

```json
{
  "lit": "holder",
  "v": 1,
  "notebook": "<the notebook's id>",
  "kind": "passkey",
  "id": "<the holder's id>",
  "credential": "<a passkey holder only: the passkey's credential id, base64url>",
  "d": "<the holder's private key: 32 bytes, base64url>",
  "public": "<the holder's public key: 65 bytes, base64url>",
  "anchor": { "kid": 2, "key": "<the notebook key current when the holder was made>" }
}
```

sealed as:

```
holder record = AES-256-GCM(the code key or the passkey key, nonce: 12 random bytes,
                            aad: lines "lit-holder/1", kind, holder id,
                            plaintext: that JSON)
```

`kind` is `recovery` or `passkey`, and a recovery holder’s record has no `credential`. Like a card,
a sealed holder record is its 12-byte nonce and its ciphertext with the tag, and its plaintext
isn’t padded. `public` is `d`’s own public key: a client refuses to write a record where either
isn’t a valid key.

**2. The holder card** tells the other devices the holder’s public key, as a device card does:

```
holder card = AES-256-GCM(card key of the current notebook key, nonce: 12 random bytes,
                          aad: lines "lit-holder-card/1", notebook id, kid, holder id,
                          plaintext: JSON {"public", "kind", "credential", "name", "added"})
```

`credential` is there for a passkey holder only. `name` starts as “Recovery code” or as what the
platform calls the passkey’s home (“iCloud Keychain,” “Google Password Manager”), or “Passkey.” The
rules for device cards hold: whoever changes the key seals every kept holder’s card again and keeps
every field, and a client seals a keyring only to the public key in a holder card that opens under
the current key and names that holder’s id. It is sealed the same way too: a nonce and a
ciphertext, unpadded, with `public` checked to be a point when it is opened. The two labels keep
the two kinds apart, so a holder’s card never opens as a device’s, or a device’s as a holder’s.

**3. A keyring sealed to the holder’s public key**, with HPKE, as for a device.

**The anchor is what makes that keyring trustworthy.** A holder’s public key isn’t secret to
everyone (every key holder can read its card), and anyone who knows it could seal a keyring to it.
But only someone who had the secret could have sealed the anchor, and a real keyring holds the
anchor’s key, since keyrings keep every key. So a device that comes in through a holder checks, in
this order, and stops at the first failure:

1. **The record opens** under the key made from the secret, with the AAD made from the kind and id
   the service gave. A failure means the code is wrong, or this passkey doesn’t open this notebook.
2. **The record is what it should be**: `lit`, `v`, `kind`, and `id` as expected; `notebook` the
   account’s notebook; for a passkey, `credential` the id of the passkey that just answered,
   compared as bytes. Its keys have their shapes too: `d` a private scalar (32 bytes, 1 or more,
   and less than the curve’s order), `public` a point, and the anchor a `kid` of 1 or more with a
   32-byte key. **And `public` is `d`’s own public key** (vectors version 4), or the record is
   refused as `record`.
3. **The keyring sealed to the holder opens** with `d`, and passes the keyring’s own checks.
4. **The keyring names the record’s notebook and holds the anchor’s key**, with the same `kid` and
   the same bytes.

Then it keeps the keyring and joins (under “Adding a device”). What the anchor can’t show is that
the keyring is the newest, which is the gap described under “An older copy,” above.

**A client can say which check stopped it**, since the first means something a reader can act on
(a wrong code) and the others don’t. The vectors give the number of the check with each refusal.

**Why a client checks the pair itself.** Only a device that had the secret can have written a
record whose `public` isn’t `d`’s own, so it is a client’s bug and never an attack. But platforms
notice at different moments, or not at all: WebCrypto when it takes the key, or when the keyring
doesn’t open (HPKE binds the recipient’s public key); CryptoKit never, since it works the public
key out from `d`. So each client checks at step 2, and every client refuses alike. Working the
public key out from `d` and comparing bytes is one way. The reference, which WebCrypto can’t do
that with, signs a fixed message with `d` and verifies it with `public`. The vectors refuse
another pair’s public key and `d`’s own point with `y` negated, which a check of `x` alone passes.

#### The recovery code

**The recovery code** is 15 random bytes (120 bits), written as 24 characters of Crockford’s base32,
`0123456789ABCDEFGHJKMNPQRSTVWXYZ`, five bits to a character, most significant first, and shown in
six groups of four:

```
7KQ2-9XMB-4TRE-HN3A-W8CD-5FGJ
```

(That one is made up.) Reading a code back, a client removes white space, hyphens, and dashes, takes
lowercase as uppercase, reads `O` as `0` and `I` or `L` as `1`, and refuses any other character
(`U` included) or a length other than 24.

**A pasted code is forgiven what a paste brings, and every client forgives the same things** (BVJ,
2026-11-23, changing the strict reading BVJ kept earlier that day; “Still open,” 23, confirmed by
BDR on 2026-11-29). A reader uses this code after losing their devices, and a code that is right in every
character must not be refused for a line break copied with it or a dash a notes app swapped in.
Removing these costs nothing: the code’s strength is its 120 random bits, and no wrong code passes
because of it. **The list below is the rule.** A client removes exactly these characters, wherever
they are in what was typed, and no others, so it does not use its platform’s own idea of white
space (JavaScript’s `\s`, Swift’s `isWhitespace`, and Kotlin’s `isWhitespace` each differ from it):

| Removed | Code points |
|---|---|
| White space (Unicode’s `White_Space`) | U+0009 to U+000D, U+0020, U+0085, U+00A0, U+1680, U+2000 to U+200A, U+2028, U+2029, U+202F, U+205F, U+3000 |
| Invisible characters a paste can carry | U+00AD (soft hyphen), U+200B to U+200D (zero width space, non-joiner, joiner), U+2060 (word joiner), U+FEFF (byte order mark) |
| The hyphen and the dashes put in its place | U+002D, U+2010 to U+2015, U+2212 (minus sign), U+FE58, U+FE63, U+FF0D |

Everything else that isn’t one of the 32 characters, or a letter read as one, is still “any other
character,” and refused: an underscore, a full stop, a fullwidth digit, and a letter from another
alphabet that looks like one of these. Lowercase means `a` to `z`. Characters are checked before
the length, so a code with both faults is reported as a wrong character, and one that is nothing
but removed characters is reported as a wrong length. **The two groups a reader types back** (under
“Setting up the first device”) are read by the same rules, each as four characters, and so is an
approval code.

**The code key** is `HKDF(the 15 bytes, info "lit-notebook/1 recovery", 32 bytes)`. No slow password
hash is needed: the code is 120 random bits, not something a person chose, so guessing it is out of
reach however fast the guesser.

**The code is shown once**, with the sentence under “Setting up the first device,” and the reader
types two of its six groups back. Until they have, the device keeps the code in its secure storage,
so a setup cut short shows the same code again; once confirmed, the device forgets it.

#### The passkey

**Confirmed by BDR on 2026-11-29** (“Still open,” 1 and 8 to 10), as the largest change from draft 1.

A passkey can hand the app or the page a secret when the reader uses it: the WebAuthn **PRF**
extension (`prf`), which gives 32 bytes that depend on the passkey and on an input the caller
chooses. The same passkey gives the same 32 bytes on every device it syncs to, and nothing but the
passkey can make them.

- **The input is fixed**: the 18 ASCII bytes of `lit-notebook/1 prf`, given as the extension’s
  first value (`eval.first`). The platform hashes it as the standard says before the passkey sees
  it: SHA-256 of the ASCII bytes of `WebAuthn PRF`, one zero byte, and the input. A client never
  does that itself; the `prf` vectors give the hashed form for one that has to check what its
  platform sent. The second value is not used. **A client never takes a PRF input from the
  service.**
- **Why fixed, and not a random input kept on the service**: with a fixed input, the ceremony that
  signs a reader in can ask for the secret at the same time, before the service knows who they are,
  so a new device takes one prompt and not two. A random input would be known to the service
  anyway, so it would add nothing against the service, and nothing against a person who can already
  use the passkey.
- **User verification is always required** (`userVerification: "required"`) on every passkey
  request LIT makes. The standard ties the secret to it, and an Apple engineer notes that the bytes
  match from one place to another only when it is done the same way in both.
- **The passkey key** is `HKDF(the 32 bytes, info "lit-notebook/1 passkey", 32 bytes)`. The PRF’s
  output is never used as a key directly.
- **The PRF’s output and the passkey key live in memory only**, for as long as it takes to seal or
  open a holder record, and are never stored, logged, or sent. A client that signs in with a
  passkey asks for the PRF in that same ceremony and drops the output as soon as it knows there is
  nothing for it to open.
- **A client never sends the PRF’s results to the service.** The standard warns that a passkey
  response turned into JSON carries them (`clientExtensionResults.prf.results`), and Android’s
  Credential Manager hands the app that JSON. A client removes `results` before any response leaves
  the device, and the service refuses a response that still has them, so a client that forgets
  fails in testing and not in a reader’s hands. **That one member is all it removes**: `prf` itself
  and `prf.enabled` stay, and so does every other extension’s result, so the response is otherwise
  the one the platform made.
- **Only a synced passkey with a working PRF holds the key.** A client makes a passkey a holder
  only when the passkey reported `prf.enabled` at creation or returned results since, and its
  backup-eligible flag is set (it is the kind that syncs). A passkey that stays on one computer or
  one security key signs the reader in and holds nothing: on that device the device’s own key
  already does the job, and calling it “follows my account” would be untrue. A security key as a
  holder could be added later without changing anything here.
- **Which platforms can do this, and where they can’t**, is under “Where a passkey can carry a key.”
  The rule that follows from it: **a client finds out by asking, and never assumes.**

**A passkey that fails to open the notebook is never an error that loses anything.** If the PRF
returns nothing, or returns bytes that don’t open the holder record, the device is signed in and
can’t open the notebook, and it offers the other ways in (approval, or the recovery code). It never
deletes or replaces a holder because of it.

**A free check, each time.** A device that already holds the keyring and signs in with a holder’s
passkey gets the PRF’s output anyway. It tries the holder record with it, and if the record doesn’t
open, it tells the reader that this passkey couldn’t open the notebook here and that they should
keep another way back. That catches a platform whose passkey gives different bytes in different
places before the day it matters.

#### The service’s holder

**New in draft 3; BVJ took its picks on 2026-11-30, and BDR said “OK as written”
on 2026-11-29** (“Still open,” 94 to 96). **The reference seals it, opens it, and makes its
checks from vectors version 5** (step SK2: `sealServiceHolderRecord`, `openServiceHolder`, and
`moveServiceHolderRecord` in `src/lib/desk-crypto.mjs`; the vectors’ `serviceHolder`). **The
service has it since step SK3** (2026-12-13; `src/spare.js` in `workers/notebook-service/`, its
own writing of the same checks, held to the same vectors and to the reference).
It is the spare key of BVJ’s decision of 2026-11-26: a holder whose record the service can open,
with a secret of its own, so that the service can hand the keyring to a device whose reader has
signed in. A notebook has at most one. A notebook that has one is at the default, and one that has
none has “End-to-end encryption” on (under “The spare key, and ‘End-to-end encryption’”).

**The service key.** The service has a P-256 key pair of its own, used for HPKE with the suite
under “Fixed choices.” Its private half is a Cloudflare Worker secret, typed by BVJ at Wrangler’s
prompt and never written anywhere. Its public half is in the deployment’s configuration, in
plain. **Each service key has an id, `sk`**, a whole number: the first is 1, and a key that
replaces it takes the next. The secret that holds key `sk` is named `SERVICE_KEY_<sk>`
(`SERVICE_KEY_1` for the first), a 32-byte private scalar in base64url, and
`DISASTER-RECOVERY.md` names it. A client reads the current key and its `sk` from `GET /account`
each time it needs one (under “The service’s interface,” “The spare key”), checks that the public
half is a point, and never uses one kept from an earlier visit.

**In a deployment’s configuration** (step SK3; “Still open,” 123). Three names, and the first
two are plain variables: `SERVICE_KEY_CURRENT` is the `sk` of the current key, as digits;
`SERVICE_KEY_PUBLIC_<sk>` is that key’s public half, the 65 bytes in base64url; and
`SERVICE_KEY_<sk>` is the secret. A key that has been replaced keeps its own two names until
its records are moved. **A deployment has a service key when all three are there for the
current `sk` and the public half is a point**; otherwise `GET /account` answers `serviceKey:
null`, and no notebook there can be at the default. **A secret that isn’t a private key, or
that isn’t its public half’s own, is the deployment’s fault and is answered as one**: every
request that would open or check a spare key with it is refused `error` (500), and nothing is
stored. It is never answered as a fault in what the device sent. BVJ makes the pair
with a script that hands the private half to Wrangler and prints only the public half
(`scripts/make-service-key.mjs` in the service’s folder), so the two are a pair unless someone
edits one.

**The holder is a holder like the others.** A device makes it: a P-256 key pair at random, an id,
a record, a card, and the keyring sealed to the holder’s public key. Only the record’s seal
differs, since the secret that opens it is the service’s and not the reader’s:

```json
{
  "lit": "holder",
  "v": 1,
  "notebook": "<the notebook's id>",
  "kind": "service",
  "id": "<the holder's id>",
  "sk": 1,
  "d": "<the holder's private key: 32 bytes, base64url>",
  "public": "<the holder's public key: 65 bytes, base64url>",
  "anchor": { "kid": 2, "key": "<the notebook key current when the holder was made>" }
}
```

sealed as:

```
holder record = HPKE(base mode, to the public half of service key sk,
                     info: "lit-notebook/1 service", an empty AAD,
                     plaintext: that JSON)
```

- **A sealed service’s holder record is two things: HPKE’s `enc`, and its ciphertext with the
  tag**, where a recovery or passkey holder’s is a nonce and a ciphertext. Like theirs, its
  plaintext isn’t padded.
- **The seal is single-shot, with an empty AAD**, as every HPKE seal here is, and its own `info`
  label, so a keyring’s seal never opens as a record’s. What ties the record to its holder is
  inside it: `kind`, `id`, `notebook`, and `sk`, each of which the service checks (below).
- **`sk` is a whole number of 1 or more, and only this kind of record has one** (vectors version
  5; the apps’ answers on draft 3). A client refuses to write a service’s holder’s record with no
  `sk`, with an `sk` that isn’t a whole number of 1 or more, or with a `credential`, and refuses
  to write an `sk` into a record of another kind: each is `record`. It refuses to seal to a
  service key that isn’t a point (`point`), and to seal a record to any service key but the one
  its `sk` names (`record`). A card of kind `service` with a `credential` is likewise a card a
  client won’t write (`card`).
- **The card is a holder card**, with `kind` `service` and no `credential`. Its `name` starts as
  “Spare key.” Its `public` is the holder’s own public key, never the service key’s, so every
  device seals a new keyring to it exactly as it does to any holder, and replacing the service
  key touches no card and no keyring.
- **A device never sends the service a key in the clear.** The record is sealed on the device, to
  a key only the service’s code can use, and the keyring is sealed to the holder as it is to any
  holder. When the service hands the keyring on, it seals it to the new device’s own key (under
  “By the spare key”), so no request and no answer carries a notebook key outside a seal.

**Why a holder with a key pair of its own, sealed with HPKE** (the pick for “Still open,” 94).
Two other ways were weighed:
- **Sealing the keyring straight to the service key**, with no record. It is the least to build.
  But every device would then seal each new keyring to the service key named in a card, and
  replacing the service’s secret would need a device of every reader’s to act before the old
  secret could go.
- **A device sending the holder’s private key for the service to wrap** under a secret of its
  own. The service would need no public-key code. But a key would then cross in a request’s
  body, where a body logged or captured anywhere along the way holds it, and nothing of that
  kind crosses today.

As written, the device seals, and the service can move a record from one service key to the next
by itself.

**The service checks its holder whenever one is written** (the pick for “Still open,” 96). A
reader who keeps the default has no recovery code, so a spare key that didn’t open would be found
out on the day it was needed. The service can check this one holder, since it is the one whose
secret it has. Each time a device sends a service’s holder (at setup, when the option is turned
off, or to replace a dead one), and each time a change of key keeps one, the service makes the
four checks a device makes of a holder it comes in through, in this order, and stops at the first
that fails:

1. **`sk` is the service’s current key, and the record opens** under it. (At a change of key the
   stored record is opened under the key it names.)
2. **The record is what it should be**: `lit`, `v`, and `kind` as expected; `id` the id it was
   sent under; `notebook` the account’s notebook; `sk` the key that opened it; `d` a private
   scalar and `public` a point, **and `public` `d`’s own public key**; the anchor a `kid` of 1 or
   more with a 32-byte key.
3. **The keyring sealed to the holder opens** with `d`, passes the keyring’s own checks, names the
   record’s notebook, and has as its `current` the `kid` the request is sealed under.
4. **The keyring holds the anchor’s key**, the same `kid` with the same bytes, **and the proof made
   from its current key hashes to the proof’s hash**: the one the request carries, at setup and at
   a change of key, or the one the service holds.

A holder that fails is refused whole, with the number of the check, and nothing of the request is
stored.

**The four checks, as exactly as the vectors need them** (vectors version 5, `serviceHolder`;
“Still open,” 111). Inside each check the parts run in this order, and where more than one fails
the vectors name the first:

1. The record opens: `seal`, or `point` for an `enc` that isn’t a point.
2. `lit`, `v`, `kind`, and `id` (`record`); then `notebook` (`notebook`); then `sk` (`record`);
   then the shapes of `d`, `public`, and the anchor, and that `public` is `d`’s own (`record`).
   **Nothing outside the record names its holder**, since HPKE’s AAD is empty, so this check is
   what ties a record to the id it was sent under: a recovery or passkey holder’s record sent
   under another id fails at check 1, and this one fails here.
3. The keyring opens with `d` (`seal`) and passes the keyring’s own checks; then it names the
   record’s notebook (`notebook`); then its `current` is the `kid` the request is sealed under
   (**`currentKid`, a word new in version 5**).
4. The keyring holds the anchor’s key (`anchor`); then the proof made from its current key
   hashes to the proof’s hash (**`proof`, also new**; a hash that isn’t 32 bytes is one the key
   doesn’t make, so it is `proof` too).

**So under the default the service knows, each time the key changes, that its spare key
opens the notebook as it now stands.** It also means the service’s code sees the notebook’s key,
in memory, when a holder is written, at each change of key, and at each hand-over. It keeps the
key nowhere and logs none of it.

**The service’s code opens a spare key in three places and no other** (BVJ, 2026-11-26: no
person uses one): to check a holder as it is written or kept, to hand the keyring to a session
signed in to that account, and to move a holder’s record to a new service key (“Replacing the
service key,” below). **At a move it opens the record alone**, under the old key, and seals it
to the new one: it reads no keyring and no card, there is no request and so nothing is answered
to anyone, and what it stores is the record, sealed again, with its `sk`. The record holds the
holder’s private key and the anchor’s key, so the code sees those, in memory, for as long as
one record’s move takes, and keeps them nowhere. It never opens one of the notebook’s own
records or a card. The service’s README and `workers/CLAUDE.md` say so for whoever changes its
code (since step SK3), and the header of `src/spare.js` says it where the code is. (Corrected
2026-12-14: this paragraph, and the one under “What this protects, and what it doesn’t,” first
said two places and left the move out. `/privacy` has named all three since step SK5.)

**Replacing the service key** (the pick for “Still open,” 95). The key has an id so that the
secret can be replaced: for a reason and never on a schedule (BVJ, 2026-11-30), such as that
someone who shouldn’t have may have seen it. BVJ sets the next secret and its public half; `GET /account` then names the new `sk`;
and the service seals each stored record again, from the old key to the new, by itself, since it
can open every one. No device does anything, no notebook’s key changes, and no card or keyring is
touched. While that runs the service holds both secrets and opens each record under the key it
names. When no record names the old key, BVJ removes the old secret. A device that seals a holder
to a key that has just been replaced is refused, reads `GET /account`, and seals again.

**How the move runs** (step SK3; “Still open,” 130). The service’s hourly run does it: each run
moves a few records (three, on Workers Free, where a run has 10 ms of CPU) from any older key
the deployment still holds to the current one, and its one log line counts what it moved, what
still waits, and what is dead. Each write carries its own condition, that the record is still
the one that was read, so a holder removed or replaced a moment ago is left alone. **A move
changes the record and its `sk` and nothing else**: not the lists’ version, so no device
fetches anything because of it, and a device that reads the holder list sees the new `sk` the
next time it looks. While an old key waits, both of its halves stay in the configuration.
“Current” is the only direction: if an older key is made current again, the records move back
to it the same way.

**Moving a record writes its `sk` again** (vectors version 5, `serviceHolder`’s `move`; “Still
open,” 112). A record names the service key it is sealed to, and check 2 holds it to the key
that opened it. So the service can’t seal the same bytes again: it opens the record under the
old key, checks it as at check 2, writes the new key’s id where the old one stands **in the
record’s own text, and changes no other byte**, and seals that to the new key with a fresh
sender key. It doesn’t read the record as JSON and write it again, which would be the
service’s spelling of another client’s record: JavaScript would move a member named by a number
to the front, round a number past 2^53, and write `1.0` as `1`. Only the value of the outermost
object’s own `sk` changes, so the order of the members, the spelling of each value, the white
space, and every member this version doesn’t know stay as the device wrote them. This is the
one time a record’s bytes are changed by anything but the device that made it.

**If a secret is lost** before its records are moved, the holders sealed to it are **dead**: the
service lists each as dead, hands nothing over from it, and counts the notebook as having no
service’s holder wherever a rule here asks. Every device that had joined keeps its key and syncs
as before. A device that holds the key and finds its notebook’s service’s holder dead makes a new
one, sealed to the current service key, at its next chance, and the new one takes the dead one’s
place with no change of key. A reader who loses every device before that happens can’t get the
synced notes back, which is what `DISASTER-RECOVERY.md` says the secret is worth.

**“Its next chance” is each time a device reads the lists with the key in hand** (step SK4;
“Still open,” 133). On the website that is every visit to the account’s home, and on a reading
page the read its notice makes, at most every fifteen minutes. The device asks its reader
nothing and tells them nothing: the setting didn’t change, and neither did the key.

**Two rules for a dead holder** (the iOS app’s answer on draft 3; “Still open,” 113 and 114):

- **A device makes a new service’s holder in a dead one’s place only if the dead one’s card
  opens under the current key, with the kind `service`.** `dead` is the service’s word. Without
  this rule the service could list a dead entry for a notebook that has the option on, and a
  device would turn the option off by replacing it. A dead entry whose card doesn’t open is
  unknown, like any entry whose card doesn’t open, and nothing is made because of it. Where
  `GET /account` names no service key, no new holder can be made, and the dead one stays.
- **A change of key keeps a dead holder as it keeps any holder**: its card is sealed again, and
  the new keyring is sealed to its `public`. The service can’t make its checks of a record it
  can’t open, so it stores what it is sent for a dead holder, unchecked, and the holder stays
  dead. Replacing it is the step above, on its own (`POST /holders`), before or after. If the
  lost secret is ever set again, a holder kept this way opens the notebook as it then stands.

## The spare key, and “End-to-end encryption”

**New in draft 3.** How a device reads the setting is in the reference from vectors version 5
(`readHolderList`); the service has its part since step SK3, and the website’s pages theirs since
step SK4 (2026-12-14). BVJ decided the default, the option, its name, and how it
behaves on 2026-11-26, and BDR agreed to the four points put to BDR on 2026-11-27 (the decided
list at the top). How each is done is this draft’s, with a number under “Still open” for each
choice (102 to 107).

**The setting is whether the notebook has the service’s holder.** It isn’t a switch the service
stores. Each device reads it from the holder cards that open under the current key: a card of
kind `service` means the default, and none means “End-to-end encryption” is on. So:
- **The service can’t turn the option off.** A holder’s card is sealed under the card key, which
  comes from the notebook’s key, and with the option on the service has never held that. An entry
  it slipped into the holder list has no card that opens, is shown as unknown, gets no keyring,
  and is removed at the next change of key.
- **The service could hide the service’s holder from a device**, which would make that device
  show the option as on when it isn’t. That gives the service nothing, and at the next change of
  key from that device the holder is left out, which turns the option on in fact.
- **A notebook set up before draft 3 is built has the option on**, since it has no service’s
  holder: BVJ’s and the test runs’ notebooks on the preview (BVJ, 2026-11-26). Nothing is
  migrated.
- **Inside the option, the reader’s other choice is unchanged**: “follows my account” is whether
  the notebook has a passkey holder (under “Where the key lives”).

**How a device reads the holder list**, when it reads the setting and when it changes the key
(vectors version 5, `holderList`; the reference’s `readHolderList`; from both apps’ answers on
draft 3; “Still open,” 113 and 121):

1. **A card is opened only when its entry names the current `kid`, and then under the current
   key**, whatever older keys the device holds. An entry that names any other `kid` is not
   opened at all, even if its card would open under the current key. Every change of key seals
   each kept card again, so a
   card under an older key belongs to an entry that a change of key removed and that the service
   kept or put back. A device that opened it under the older key would read a removed service’s
   holder as present, and seal the next keyring to it, which would undo “End-to-end encryption”
   at the reader’s next change of key. The same holds for a device’s card.
2. **The card’s own `kind` says what a holder is.** The `kind` beside it in an answer is the
   service’s word, and decides nothing once the device has the key.
3. **An entry whose card doesn’t open is unknown**: it is shown as unknown, gets no keyring, and
   is left out at the next change of key, which removes it.
4. **A holder whose card opens is kept, whatever its kind**: at a change of key its card is
   sealed again with its bytes untouched, and the new keyring is sealed to its `public`. “Kept”
   means a client never removes one by itself. A reader may still choose to remove any holder.
5. **A client that meets a kind it doesn’t know doesn’t turn the option on, and doesn’t switch
   to “this device only.”** Both promise that nothing but the reader’s own devices and secrets
   opens the notebook, and a client can’t promise that of a holder it doesn’t understand. It says
   that the app needs an update first. With the three kinds of this version it can’t come up; it
   can once a later version adds a fourth.
6. **`dead` is the service’s word**, and a device acts on it only for a holder whose card opens
   with the kind `service` (under “The service’s holder,” “Two rules for a dead holder”).
7. **If more than one card opens with the kind `service`**, which the service doesn’t allow
   (`one_service`) and so is a fault: the notebook is at the default; the spare key is the
   first that isn’t marked dead; each is kept like any holder; and a new one is made only when
   every one of them is dead.

### Under the default

- **Setup makes the service’s holder and no other** (under “Setting up the first device”): no
  passkey holder, since the spare key already does what one would, and no recovery code (BVJ,
  2026-11-26).
- **A new device signs in and asks the service for the keyring** (under “By the spare key”). The
  reader is asked nothing.
- **No client offers a recovery code** (the pick for “Still open,” 106). A reader who wants a way
  back that doesn’t depend on LIT turns the option on, which makes one.
- **A passkey signs the reader in and holds nothing**, and a client makes no passkey holder.
- **Holders left from a time the option was on keep working.** Turning the option off changes no
  key and removes nothing (below), so a notebook at the default may still have a recovery holder
  or a passkey holder. Each is listed with what can open the notebook, as it was, and can be
  removed (a change of key) like any holder. Where a recovery holder exists, “Make a new recovery
  code” is offered as under “A new recovery code.” **A passkey holder left over is stopped with
  no recovery code made** (step SK4; “Still open,” 135): the step is “Switch to this device
  only” without its last sentence, a change of key that removes every passkey holder and adds
  nothing, so a session that is new to the notebook can take it too.

### Turning the option on

From any device that has the key (and, by “Still open,” 101, a session that isn’t
new to the notebook). It is one change of key, done as under “Removing a device, and changing the
key,” in which:

1. **The reader chooses** “Follows my account” or “This device only” (under “Where the key
   lives”).
2. **The service’s holder is removed.** The new key is sealed to every kept device and every kept
   holder, and the service never gets it.
3. **A new recovery code is made, always** (the pick for “Still open,” 103): a new recovery
   holder, anchored to the new key, added in the same request, and any recovery holder the
   notebook already had removed in it. A reader may have lost a code kept from an earlier time,
   and the option’s promise rests on this one. The code is shown only once the request is
   accepted, and the reader types two of its groups back, as at any setup with the option on.
4. **Under “follows my account,” the notebook ends with a passkey holder**: one it already had,
   kept, or one made in the same request from a passkey the reader uses or makes now. If no
   passkey can hold the key, the device says so and the notebook is “this device only.” Under
   “this device only” every passkey holder is removed in the same request.
5. **The device seals every record again** under the new key (step 5 of “Removing a device, and
   changing the key”), and any device with the new keyring finishes it.

Every other device learns of the new key as after any change of key, finds no service’s holder
card, shows the option as on, and announces it: “End-to-end encryption was turned on for your
notebook from [device] on [date].” What turning it on can’t take back is under “What this
protects, and what it doesn’t”: what the service could already open.

### Turning it off

From any device that has the key, with the option on. **The key doesn’t change** (BVJ,
2026-11-26):

1. **The device makes a service’s holder**, sealed to the current service key, and adds it
   (`POST /holders`). The service makes its four checks before it accepts.
2. **Nothing is removed.** The recovery code still opens the notebook, and so does a passkey
   holder if there is one.
3. **Every device announces it**, as it announces any new holder: “End-to-end encryption was
   turned off for your notebook from [device] on [date]. LIT now keeps a spare key.”

Turning it off again and on again later is a new key and a new recovery code each time it is
turned on.

**How a device knows the setting changed** (step SK4; “Still open,” 134). Nothing on the service
says it did, so each device keeps, beside the ids it has told its reader of, which setting it
last saw:

- **Turned on**: it last saw the default, and now no card of the kind `service` opens. The
  device and the date in the sentence are those of the recovery holder the same change made
  (`by` and `added`; 103 says one always is), and where there is none the sentence leaves both
  out. The holders that change made are part of the one notice, and aren’t announced again as
  “a recovery code was made.”
- **Turned off**: a service’s holder it hasn’t told its reader of, where it last saw the option
  on, or had never kept the setting.
- **A service’s holder made in a dead one’s place is not announced.** The device last saw the
  default and still sees it.
- **The device that made the change announces nothing**, and takes the new setting as seen in
  the same step.
- **A device that has never kept the setting takes the one it finds as known.** So a notebook
  from before the spare key announces nothing until it changes.
- **Two changes between two of a device’s reads are told by where they ended.** On and then
  off again, a device that last saw the default finds it still: it says a recovery code was
  made, from which device and when (every turning-on makes one), and nothing of the spare key
  that left and came back. Off and then on, one that last saw the option on says the same of
  the new code, and each hand-over made in between is told from the record. What can now open
  the notebook is always told; the setting’s path between two reads is not.

### A session new to the notebook

**Decided by BVJ on 2026-11-29** (“Still open,” 101), **and confirmed by BDR the same day**: the seven days
and the five things below. How the service keeps the rule is this draft’s. Under draft 2 a
session that had the key was one of the reader’s own devices, or someone holding the reader’s
passkey or recovery code. Under the default any session that signs in can have the key. So
draft 2’s protections against a stolen sign-in (the key proof, the seven days before an account
is deleted, and that only a device with the key changes who can get in) would protect a default
reader from nothing, unless the service tells a session that has just arrived from one that has
been there. This is that rule, kept as small as it can be:

**While a notebook has the service’s holder, a session is new to the notebook for seven days
after it first opens it.** Seven days is BVJ’s number for the same danger (2026-11-23). They are
counted from the session’s first proof or join, not from its sign-in, and a change of key
doesn’t start them again. Signing in again makes a new session, whose seven days start over,
unless it takes an older session’s place (below). Three kinds of session are never new:
- **the one that set the notebook up**;
- **one that came in by approval**, since a session that wasn’t new granted it and the two
  devices shared a code;
- **one that was open on the notebook at a time when it had no service’s holder**, since it took
  the key in a way the spare key had no part in. So with the option on no session is new, and a
  session that turns the option off can turn it on again.

**A session that is new reads and writes the notebook like any other.** It syncs, removes a
device, changes the key for that, renames itself, signs out, and cancels a request that waits.
**It can’t do the five things that signing in again can’t undo:**

1. **Turn “End-to-end encryption” on.** Removing the service’s holder locks out every device that
   isn’t kept, for good.
2. **Add a holder**: a recovery code, or a passkey that opens the notebook. **By either road**
   (the iOS app’s answer on draft 3; “Still open,” 119): alone, or inside a change of key. So a
   notebook at the default that still has a recovery code from a time the option was on gets no
   new code from a session that is new, and a client doesn’t offer “Make a new recovery code”
   there until the seven days are up.
3. **Add or remove a way to sign in.**
4. **Approve another device**, since a device that comes in by approval is not new.
5. **Delete the account at once.** Its request waits seven days, as a request from a session
   without the key does, where every device can see it and cancel it.

Everything else a newcomer could do, the reader undoes by signing in: a device removed from the
list signs in again and is handed the new key.

**What it gives the reader.** A reader who sees “a new device opened your notebook” on a device
they have used for more than a week can remove the newcomer and turn the option on, and the
newcomer can do neither first. **What it costs the reader.** For a week after signing in on a new
device, those five things are done from an older device, or wait. A reader whose every session is
new (one who lost every device and signed in again, or who signed their only device out and in
again) waits the week. **What it doesn’t do.** It doesn’t stop the newcomer reading. It doesn’t
help a reader who ignores their devices’ notice for a week, or one with no older session: there
the reader and the other person are both new, each can remove the other, and what ends it is the
reader making their Apple or Google account their own again.

**Two more rules keep a newcomer from getting around it**, and one means serves both:

- **A session that is new opens the notebook only as its own device.** The key proof shows the
  notebook’s key and not a device’s own, so under draft 2 a session with the key could attach
  itself to any entry in the device list. A newcomer could then replace another device’s card and
  sealed keyring, or sign that device out. So while a session is new, the service lets it attach
  only to the entry it joined as, or to the entry its device’s last session was attached to.
- **A device keeps its standing when a newcomer removes it.** A new session may remove a device.
  If that took the device’s standing away, a newcomer’s first act would be to remove every device
  of the reader’s: each would sign in again as new, and the newcomer would be the oldest of them.
  So when a session that is new removes a device whose session isn’t, the service remembers that
  session, and when the device signs in again its new session takes the old one’s place and is
  not new.

**How a device shows it is the same device: the token of its last session that had opened the
notebook.** A device keeps the token of the last session it had **that had opened the notebook**,
until a later session of its own has opened the notebook, or until its reader signs it
out, and sends it as `was` when it next asks for the keyring or proves the key. The service
remembers a session for 90 days after it ends, with the entry it was attached to and its
standing, in two cases: the session ran out, or a session that is new removed its device while
it wasn’t new itself. A session that names a remembered one in `was` takes over its entry and
its standing **when it opens the notebook itself, by joining or by proving the key, and only
then is the remembered one forgotten**. So a device whose session ran out while
it was put away isn’t new when it comes back.

**Why “that had opened the notebook,” and why “only then”** (the Android app’s answer on
draft 3; “Still open,” 120). A device’s session A runs out. Its reader signs in (session B),
takes more than ten minutes, is told `fresh_sign_in`, and signs in again (C). The session the
device last had is B, and the one with the standing is A. If B had named A and A were forgotten
at once, C could name neither, and the device would be new for a week because its reader was
slow. So a session that never opened the notebook is never the one a device keeps, and naming a
remembered session changes nothing until the session that named it is open. **A session ended any other way is forgotten at
once**: by its reader signing out, or by a device that isn’t new removing its entry, which also
forgets every remembered session of that entry. That is how a reader takes a lost device’s
standing away.

### The record of hand-overs

**The pick for “Still open,” 98.** BVJ’s decision makes every device’s announcement of a new
device “a reader’s main warning that someone else has signed in.” A device’s entry in the list is
not enough to carry that warning: a session that is handed the key can join, read every record,
and sign itself out again within a minute, and a device that looks at the list afterward sees
nothing. So the service keeps its own record of each hand-over, which no session can remove:

- **What is kept**: the id of the device the keyring was sealed for, the kind of device in its
  own word (`platform`), the kind of way in the session came through (which the service knows
  for itself), and when. Nothing else, and no address.
- **How long**: the 20 newest for an account, each for at most 90 days. **Replacing the notebook
  doesn’t shorten it** (BVJ, 2026-12-13; “Still open,” 129): the record stays with the account,
  and the next notebook’s devices read it. Only deleting the account removes it.
- **Who is told**: every open session of the account, with the device list (`GET /devices`).
- **What a device does with it**: it tells its reader of each hand-over it hasn’t told them of
  before, as it tells them of a new device: “[name] opened your notebook on [date], signed in
  with [Apple, Google, or a passkey].” Where that device is no longer on the list, it says that
  instead of a name: “A device that is no longer on your list opened your notebook on [date],
  signed in with Google.” Each says where to remove a device and turn the option on. The device
  that was handed the key doesn’t announce its own.
- **One notice, not two** (the iOS app’s answer on draft 3; “Still open,” 117). A device that
  was handed the key and then joined is both a hand-over and a new device on the list. Every
  client tells its reader of it once: where a hand-over’s device is on the list, added by
  `service`, the one notice names the device and how its reader signed in. **The one notice is
  the one that first tells of the device** (step SK4; “Still open,” 138): a hand-over a client
  hasn’t told its reader of, to a device it told them of on an earlier read, is told by
  itself, with the device’s name. A device keeps its id for as long as it keeps its keys, so
  that is a device that was removed and has signed in again under the id it had, or a sign-in
  that took a removed device’s id.
- **A device announces only the hand-overs later than its own joining** (the Android app’s
  answer on draft 3; “Still open,” 118). A device that has just joined has told its reader of
  none, and would otherwise announce up to 20 old ones at once. It lists the earlier ones where
  it lists the devices, with the same facts, and announces those whose `when` is later than its
  own entry’s `added`.

## Where the key lives: the reader’s choice

**The reader chooses, at setup and later** (BVJ, 2026-11-23; **confirmed by BDR, 2026-11-29**). The choice is
separate from how the reader signs in, and it is made on every platform, not on Apple’s alone.
**Since 2026-11-26 it is a choice inside “End-to-end encryption”** (BVJ): a reader who keeps the
default, a spare key, is never asked it, and this section is about a notebook with the option on
(under “The spare key, and ‘End-to-end encryption’”).

| | “Follows my account” (shown first, recommended) | “This device only” |
|---|---|---|
| What can open the notebook | Each device that has joined, a passkey, and the recovery code if the reader took one | Each device that has joined, and the recovery code |
| A new device | Signs in and uses the passkey. No approval | Approved from a device that has the key, or takes the recovery code |
| Every device lost | The passkey, on a new device signed in to the same Apple or Google account (or password manager) | The recovery code |
| The recovery code | Made at setup, for the reader to keep or not (BVJ, 2026-11-24; it was “offered, not required”) | Required |
| A removed device | Locked out only once it no longer has the passkey | Locked out |
| A person who gets into the reader’s Apple or Google account | Opens the notebook, if they get as far as its passkeys | Gets a session that can’t open it |

- **Under both, the device’s own key stays on the device.** There is no LIT key in iCloud Keychain,
  in a backup, or anywhere a platform copies from one device to another. What syncs under “follows
  my account” is the reader’s passkey, by whoever keeps their passkeys.
- **The choice is whether the notebook has a passkey holder.** It isn’t a switch the service
  stores: each device reads it from the holder cards that open under the current key, so the
  service can’t turn it on. (The service could hide a holder’s card from a device, which takes
  access away from that holder at the next change of key and never gives any.)
- **A reader who signs in with Apple or Google adds a passkey for “follows my account.”** The
  passkey is also a way to sign in from then on.
- **Turning “follows my account” on later**, from any device that has the key: the device makes or
  uses a passkey, and makes it a holder (under “Holders”). The key doesn’t change.
- **Turning it off**, which is switching to “this device only”: the notebook gets a new key, and no
  passkey holder gets it (under “Removing a device, and changing the key”). If the reader has no
  recovery code, one is made in the same step, since it is required now. Their passkeys still sign
  them in.
- **While it is on, a passkey the reader adds as a way to sign in becomes a holder too**, if it can
  be one, and the device says which of the reader’s passkeys open the notebook and which only sign
  in.
- **A device that can’t use a passkey this way** (under “Where a passkey can carry a key”) still
  shows the choice, says that this device can’t keep such a passkey, and lets the reader turn it on
  later from a device that can. Until a passkey holder exists the notebook is “this device only,”
  and the recovery code is required.
- **Every device announces a new holder**, as it does a new device: “A passkey can now open your
  notebook. Set up from [device] on [date].”
- **Every setup makes a recovery code, under both choices** (BVJ, 2026-11-24, on seeing the
  website’s setup screen drawn with a box to tick: “Let’s go ahead and give Google/Apple users a
  recovery key. They can just choose not to use it if they want. No need to offer the choice as a
  checkbox.” **Confirmed by BDR, 2026-11-29**, “Still open,” 85). It replaces “offered, not required” under
  “follows my account”: the reader is no longer asked whether they want one. Nothing in the
  service or the reference changes, since a notebook with a passkey holder and no recovery
  holder is still one the interface allows, and one set up before this may be such a notebook.
  **Since 2026-11-26 “every setup” is every setup with the option on**: a reader who keeps the
  default is given no code (BVJ; BDR agreed on 2026-11-27).

## Where a passkey can carry a key (checked 2026-11-23)

Checked against each platform’s own documentation, as the plan’s step 4a asks. Vendor blogs and
forums are named as such where nothing better exists. **What a row can’t confirm, the design does
not rely on.**

| Where | What the source says | Source |
|---|---|---|
| The standard | `prf` is part of WebAuthn Level 3, a W3C Recommendation since 2026-08-25. Outputs are 32 bytes. Inputs are hashed with a fixed prefix before the passkey sees them. Only the user-verified PRF is used. Outputs “may, or may not, be provided” at creation; if not, “an assertion is needed.” For keys used only on the device, “it may be necessary to omit this `results` output” from a response sent to a server | [W3C, §10.1.4](https://www.w3.org/TR/webauthn-3/#prf-extension) |
| iPhone, iPad, and Mac apps | The PRF types for passkey requests are in AuthenticationServices from **iOS 18.0, iPadOS 18.0, macOS 15.0, and visionOS 2.0**. The iOS app targets iOS 26 | [Apple: assertion input](https://developer.apple.com/documentation/authenticationservices/asauthorizationpublickeycredentialprfassertioninput-swift.struct), [registration input](https://developer.apple.com/documentation/authenticationservices/asauthorizationpublickeycredentialprfregistrationinput-swift.struct) |
| Safari | “Added support for the WebAuthn PRF extension” in Safari 18. Safari 18 also runs on macOS 14 and 13; the notes don’t say whether a passkey in iCloud Keychain returns a secret there, and the system types above need macOS 15, so don’t count on it | [Safari 18 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-18-release-notes) |
| Password managers on Apple devices | A password manager’s extension is handed the PRF input from iOS 18.0 and macOS 15.0. Whether it answers is up to the manager | [Apple: `ASPasskeyAssertionCredentialExtensionInput`](https://developer.apple.com/documentation/authenticationservices/aspasskeyassertioncredentialextensioninput-swift.struct) |
| Android apps | **Google’s pages say almost nothing.** The one mention found: Jetpack `credentials` 1.3.0-alpha04 (2024-05-14), “Support PRF creation for Android versions 13 and below.” The guides to creating and using passkeys and the page of supported environments don’t mention PRF. Passkeys need Android 9 (API 28); the app supports API 26, so **Android 8.0 and 8.1 have no passkeys at all** | [Jetpack release notes](https://developer.android.com/jetpack/androidx/releases/credentials), [supported environments](https://developers.google.com/identity/passkeys/supported-environments) |
| Password managers on Android | Android 14 and later let the reader pick another passkey provider, and the provider receives the request’s JSON, which is where `prf` is asked for. The page says nothing about extensions, and whether a manager answers is up to the manager | [Android: credential providers](https://developer.android.com/identity/sign-in/credential-provider) |
| Chrome and Edge | `prf` since Chrome 116. Chrome’s notice of shipping it lists the risks: “Support on Windows depends on having a recent version of Windows. Not every security key supports the underlying hmac_secret functionality. Some passkey providers on Android 14 may not support it.” The same notice says it is supported on all of Chrome’s platforms, Android included. **No Google page read says in so many words that a passkey in Google Password Manager returns a secret**, on Android or on a computer, and none of Chrome’s release notes read (132, 133, 135, 140, 145, 147) mentions PRF | [MDN’s data](https://github.com/mdn/browser-compat-data/blob/main/api/CredentialsContainer.json), [Intent to Ship](https://groups.google.com/a/chromium.org/g/blink-dev/c/iTNOgLwD2bI), [chromestatus](https://chromestatus.com/feature/5138422207348736) |
| Windows Hello | **Not confirmed by Microsoft.** Its WebAuthn header has the fields (`bEnablePrf`, `pPRFGlobalEval`), and neither it, nor the notes for the February 10, 2026 update (KB5077181), nor Microsoft’s passkeys page says Windows Hello answers them. A report on Bitwarden’s tracker, which is a third party’s, says it does from builds 26100.7840 and 26200.7840 (that update) in Chrome 147 and later; its author still saw failures in June 2026 and closed it as working in September 2026. A Windows Hello passkey stays on its computer either way, so it is never a holder here | [webauthn.h](https://github.com/microsoft/webauthn/blob/master/webauthn.h), [KB5077181](https://support.microsoft.com/help/5077181), [Microsoft: passkeys](https://learn.microsoft.com/en-us/windows/security/identity-protection/passkeys/), [the report](https://github.com/bitwarden/clients/issues/19858) |
| Firefox | On a computer: 135 without macOS, and “supported on all desktop platforms” from 139. On Android: 149 | [MDN’s data](https://github.com/mdn/browser-compat-data/blob/main/api/CredentialsContainer.json), [Firefox 139](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/139), [bug 1958716](https://bugzilla.mozilla.org/show_bug.cgi?id=1958716) |
| Signing in by scanning a code from another device | The protocol carries the PRF, in a form of its own; Android phones handle it. **Apple’s has been unreliable**: an Apple engineer wrote in February 2025 that the bytes returned this way differed from those returned on the phone itself, “a bug” that “should be fixed in the current iOS 18.4 and macOS 15.4 betas,” and a developer reported the same fault in April 2026 on iOS 26.3.1 with Chrome on Windows, unanswered | [A Tour of WebAuthn](https://www.imperialviolet.org/tourofwebauthn/tourofwebauthn.html) (the same Chrome engineer’s own book, not Google’s documentation), [Apple forum 764730](https://developer.apple.com/forums/thread/764730), [774112](https://developer.apple.com/forums/thread/774112) |
| 1Password, Bitwarden, and others | Not verified. Each has written that it supports PRF for passkeys it stores, and each one’s forum has reports both ways | (vendor posts and forums only) |
| Security keys | They answer through an older extension (`hmac-secret`) and can’t return a secret at creation. Apple’s system API for security keys shows no PRF input on the page read. Not used as holders here | [W3C, §10.1.4](https://www.w3.org/TR/webauthn-3/#prf-extension), [A Tour of WebAuthn](https://www.imperialviolet.org/tourofwebauthn/tourofwebauthn.html), [Apple](https://developer.apple.com/documentation/authenticationservices/asauthorizationsecuritykeypublickeycredentialprovider) |

**What the design does about the gaps:**

1. **A client asks, and never assumes.** It requests `prf` when it creates a passkey and each time
   it uses one, and treats the passkey as able to hold the key only on what comes back
   (`prf.enabled`, or 32 bytes of results). There is no list of platforms in any client.
2. **Where creation returns no secret, one use right after does**: the client asks the reader for
   the passkey once more and takes the PRF from that.
3. **The recovery code is required wherever no passkey holder results**: Android 8, a password
   manager that doesn’t answer, a browser without the extension, a Windows Hello or security-key
   passkey.
4. **A device that can’t get the secret still joins**, by approval or by the recovery code. That
   covers scanning a code with an iPhone to sign in on a computer, when the bytes come back wrong:
   the phone is in the reader’s hand, and it approves the computer.
5. **Wrong bytes are found early** by the free check under “The passkey.”
6. **Nothing here is tested on a real device yet.** The step that matters most before the freeze is
   under “Still open”: one passkey, used from the website and from each app, must give the same 32
   bytes everywhere.

## What the service holds

| What | Kept as | Can LIT read it? |
|---|---|---|
| The account: the notebook’s id, each sign-in method’s account id from Apple or Google (`sub`), each passkey’s public key, id, signature counter, and flags (whether it syncs), when each was made, and a random handle that the account’s passkeys are made under | plain | Yes. No email address and no name is kept, even when a provider sends one |
| Apple’s refresh token, for an account that signs in with Apple, one for each client (the app, the website) the reader signed in through, kept so removing that way in or deleting the account can revoke it | plain to LIT, encrypted at rest | Yes. It opens nothing in the notebook |
| Sessions: for each, which way in it came through, when, and whether it has proved the current key | plain | Yes |
| A sign-in challenge, for at most five minutes | plain | Yes. It is 32 random bytes; it names no one, but the account a passkey is being added to |
| The account’s current `kid`, the hash of that key’s proof, and a version of the lists below that every change to them moves | plain | Yes. The hash opens nothing |
| How many rows the account holds, and how many bytes of sealed record they come to, kept for the account’s ceiling (under “Records”) | plain | Yes. They say how much a reader keeps, never what |
| The device list: for each device its id, its card and the `kid` the card was sealed under, when it was added and how, when it was last seen | the card sealed, the rest plain | Only the dates and how each was added. Names and public keys are inside the cards |
| The holder list: for each holder its id, its kind, a passkey holder’s credential id, its record, its card, when it was added and from which device | the record and the card sealed, the rest plain | Only that a recovery code or a given passkey can open the notebook |
| A sealed keyring for each device and each holder | HPKE | No. Under the default (draft 3), the service’s code can open the one sealed to the service’s holder |
| Records (under “A record on the service”) | sealed, beside a few plain fields | Only the plain fields. Under the default (draft 3) the spare key could open them, and the service’s code never does |
| An approval in progress, for at most ten minutes | MACs and HPKE | The new device’s model and platform, nothing else |
| A request to replace the notebook or delete the account, while it waits (under “Deleting the account”): which of the two, when it was made and falls due, the kind of device in the device’s own word, the kind of way in it came through, and the hash of the session that asked | plain | Yes |
| When the account’s notebook was last replaced, and the same two words about the request that asked | plain | Yes |
| **From draft 3.** The service key: a P-256 key pair for each `sk` in use | the private half a Worker secret, outside the database and its backups; the public half plain, in the deployment’s configuration | The service’s code can use it. No person may (BVJ, 2026-11-26), and a Worker secret can’t be read back |
| **From draft 3.** The service’s holder, for a notebook at the default: its id, its `sk`, its record, its card, and the keyring sealed to it | the record sealed to the service key (HPKE), the card under the card key, the keyring sealed to the holder (HPKE) | **The service’s code can open the record, and with it the keyring: this is the spare key.** A notebook with “End-to-end encryption” on has none |
| **From draft 3.** The record of hand-overs: for each of the newest 20, for up to 90 days, the device id the keyring was sealed for, the kind of device in its own word, the kind of way in, and when | plain | Yes. No address |
| **From draft 3.** For each session: when it first became open on the notebook, whether it is one that is never new, and the one device id it has asked the spare key for. For 90 days after some sessions end (under “A session new to the notebook”): the hash of its token, the entry it was attached to, and its standing | plain | Yes. The hash opens nothing |
| **From the notice (2026-12-15).** A notice, if LIT Bible has written one (under “A notice from the service”): whether it is to one account or to every account, its kind, its words, its link, when it was written, a changed policy’s day and whether the change is significant, and, for a notice to every account, the time before which an account must have been made to be offered it. For a notice to one account: when a device of that account first said it was shown, and the notice itself until 90 days after that (a suspension’s, until it is lifted) | plain | Yes. LIT Bible wrote it. It names no person |
| **From the notice.** For each notice to every account that the account has been shown: when a device of it first said so, until the account is deleted or the notice is removed | plain | Yes |
| **From the notice.** Whether the account is suspended, and since when | plain | Yes |

**It never holds** a note, highlight, bookmark, or any other record unsealed, a recovery code, a
passkey’s secret, a device’s private key, a password, an email address, reading history, display
settings, or analytics. **Nor, with “End-to-end encryption” on, a notebook key it can open.** Under
the default (draft 3) it holds the spare key, which its code opens in memory to check it and to
hand it over, and keeps nowhere else (under “The service’s holder”). **Nor the address a request
came from**: it is counted by Cloudflare’s limiter for a minute (under “How often a client may
ask”), and stored and logged by the service nowhere. **Nor anything of a deleted account**, not
even that there was one, except in the database’s backup history, for up to 30 days, where the
notebook stays sealed (under “Deleting the account,” which says what that means under the
default).

## A record on the service

One row per record, as the format sketches it (“How each store holds the records”):

```json
{
  "v": 1,
  "id": "<the record's id, exactly as the record writes it>",
  "rev": 4182,
  "modified": "2026-11-23T18:35:09.978Z",
  "deletedAt": "2026-11-23T18:35:09.979Z",
  "kid": 2,
  "nonce": "<12 bytes, base64url>",
  "ct": "<the ciphertext and tag, base64url>"
}
```

- **`id`, `modified`, and, on a trash record only, `deletedAt`** are copied byte for byte from the
  record. They are the agreed plain fields, and the seal covers them. `deletedAt` stays among them
  (BVJ, 2026-11-23).
- **A trash record is a record whose `kind` is `trash`** (the format’s kind 10). The row of any
  other record has no `deletedAt` at all: the example above is a trash record’s. A client that
  reads a row takes a missing `deletedAt` and a `null` one alike, as “none.”
- **`nonce` and `ct`** are base64url, and `ct` ends with the 16-byte tag.
- **`rev`** is the service’s own revision, the cursor for “what changed since.” The service sets it
  after the record is sealed, so it is the one plain field the seal doesn’t cover.
- **`v` and `kid`** say how to open the row; the seal covers both (`v` as its label, `lit-row/1`).
- **The service needs none of them to merge**, since merging happens on devices. It uses `rev` to
  sync and `kid` to refuse a record sealed under an old key.
- **The service applies no rule to the two times beyond their form.** It can’t clamp a time the
  seal covers, and refusing a record from a clock running ahead would strand it on its device. The
  format’s cap (“Clocks”) is applied by each device that receives the record, against its own
  clock, as it is for a file. The service sends its own time with every answer, so a device can
  notice that its clock is far off.

### Sealing

1. **Serialize** the record as the format writes it (JSON, in UTF-8). It must be no more than
   `MAX_RECORD_BYTES` (1,048,576 bytes), the format’s ceiling for any record; a client refuses to
   seal a larger one. Each client’s JSON writer orders keys and spaces its own way, and that is
   fine: what is sealed is that client’s bytes, and what every client reads back is the record.
2. **Pad** it with spaces (`0x20`) to the next multiple of 256 bytes (a length already a multiple of
   256 takes none), so the stored size says only roughly how much was written.
3. **Make the AAD**: lines `lit-row/1`, the `kid` in decimal, `id`, `modified`, and `deletedAt` (an
   empty line on a record that isn’t trash, so that AAD ends with a line feed).
4. **Seal** with AES-256-GCM under the record key of the current notebook key, with a fresh random
   12-byte nonce.

The largest ciphertext is therefore 1,048,592 bytes, and the service refuses anything larger, or
any whose length isn’t a multiple of 256 plus the 16-byte tag. The smallest is 272.

### Opening

1. **If the client doesn’t know `v`, or doesn’t hold `kid`,** it keeps the row aside and fetches its
   keyring (the key may just have changed). It never deletes or overwrites anything because of it.
2. **Open** with AES-256-GCM under that `kid`’s record key and the AAD made from the row’s plain
   fields. A failure means the row was damaged or altered: skip it, keep the device’s own copy, and
   report it.
3. **Remove trailing spaces and parse.** The record’s `id` and `modified` (and a trash record’s
   `deletedAt`) must equal the plain fields, the times compared as instants; otherwise skip it as in
   step 2.
4. **Then the format’s own checks**, as for any record that arrives (`validateRecord` on the
   website).

**The steps above, as exactly as the vectors need them.** There are two outcomes short of
success, and a client must tell them apart: **aside** (step 1: keep the row, fetch the keyring, try
again) and **skip and report** (everything else). Neither ever deletes anything. The checks run in
this order, and a row is refused at the first that fails:

1. `v` is 1. Otherwise: aside.
2. The device holds `kid`. Otherwise: aside. (A `kid` that isn’t a whole number of 1 or more is a
   row no client wrote: skip and report.)
3. The row’s own fields are what a row carries: `id` and `modified` text, `deletedAt` text or
   none, `nonce` 12 bytes, `ct` base64url.
4. **The ciphertext’s length is a padded record’s**: without its 16-byte tag, a multiple of 256
   bytes, at least 256 and at most `MAX_RECORD_BYTES`. The service makes this check too; a client
   makes it for itself and doesn’t open a row that fails it, even one whose seal would hold.
5. The seal opens.
6. The opened bytes, with the spaces at their end removed, are well-formed UTF-8 and a JSON object
   with no lone surrogate (under “Fixed choices”). **A byte order mark (`EF BB BF`) at the start
   is dropped before the JSON is read**, as the website’s `TextDecoder` does and iOS matches; no
   client writes one. The same holds for every sealed JSON here: a card, a holder record, and a
   keyring.
7. The record agrees with the plain fields: the same `id`, byte for byte, with no normalization (a
   row whose `id` has `K` and a record whose `id` has the Kelvin sign, U+212A, which normalizes to
   `K`, disagree); the same `modified`; and
   for a trash record the same `deletedAt`, while any other record’s row has none. A row that
   carries a `deletedAt` for a record that isn’t trash is refused, and so is a trash record’s row
   without one.

**“The same time” is the same instant, by this rule:** the two strings are the same bytes; or both
are in the format’s form (`YYYY-MM-DDTHH:MM:SS`, an optional fraction of any length, and `Z`), they
are alike through the seconds, and their fractions are alike once trailing zeros are dropped. So
`…09.5Z` and `…09.500Z` are the same instant, and `…09Z` and `…09.0Z`. Fractions are compared in
full, so no client’s clock decides it, and a time that isn’t in the format’s form is the same only
as itself. **The digits of that form are `0` to `9` and no others** (vectors version 5; the
Android app’s answer on draft 3; “Still open,” 122): a time with any other digit, an
Arabic-Indic one (U+0660 to U+0669) or a fullwidth one, is not in the format’s form. A client
whose reader of times takes any Unicode digit (Java’s `Character.isDigit`, a regular
expression’s `\d` in Unicode mode) would drop a trailing zero after such a digit and call two
different strings one instant, so it checks for the ten ASCII digits itself. The seal already holds the row’s times to the byte (they are in the AAD), so this rule
only ever decides a row whose sealing client wrote one time two ways, once inside the record and
once in the row.

**Deletions under encryption.** A deleted record’s row leaves the service when the record is
deleted: its copy lives on in the trash record for 30 days (`TRASH_DAYS`), as the format says.
Dropping that copy after 30 days, leaving the tombstone, is the clients’ job, since only they can
open the trash record: the first device to drop it pushes the tombstone, which replaces the
service’s copy. **A row that is gone from the service deletes nothing on a device.** Only a trash
record does, and the service can’t make one.

## Setting up the first device

When a reader signs in and the account has no notebook yet, the device sets one up. **By default
it asks the reader nothing** (BVJ, 2026-11-26; draft 3; on the website since step SK4; “Still
open,” 102):

1. **It makes** the notebook’s id, the notebook key (`kid` 1), its own device key, signing key,
   and card.
2. **It makes the service’s holder** (under “The service’s holder”), sealed to the service key
   that `GET /account` names. It makes no passkey holder and no recovery code.
3. **It sends the service, in one request,** the notebook’s id, the hash of the key proof, its own
   device entry (its card and its sealed keyring), and the holder (its record, its card, and the
   keyring sealed to it). The service makes its four checks of the holder, and accepts only while
   the account has no notebook, so two devices setting up at once can’t make two: the second is
   told to join instead.
4. **It shows one quiet line about the option**, saying what the default is and where
   “End-to-end encryption” is turned on. It is a line, never a question the reader has to answer.
   Its words are step SK5’s.
5. **It suggests a second way to sign in** to a reader whose only way in is a passkey, since a
   reader who loses that passkey can’t sign in, and under the default signing in is the way back.
6. **It pushes the notebook**, sealed: the one visible moment on a device that already has notes,
   as “Two roads, one notebook” describes (BDR’s proposal, §6b).

**A deployment that holds no service key** (`GET /account` answers `serviceKey` as null) can’t
keep a spare key, and a device there sets up with the option on.

**A reader who chooses “End-to-end encryption” before the notebook is made sets up with the
option on.** That is draft 2’s setup, unchanged. The device:

1. **Asks where the key lives**, “follows my account” first and recommended (under “Where the key
   lives”).
2. **Makes** the notebook’s id, the notebook key (`kid` 1), its own device key, signing key, and
   card.
3. **Makes the holders**:
   - **Under “follows my account,” a passkey holder.** If the reader signed in with a passkey in
     this session and the device still has the PRF’s output from that, it uses it, with no second
     prompt. Otherwise the reader makes a passkey now, which also becomes a way to sign in. If the
     passkey can’t hold the key (under “The passkey”), the device says so, and the recovery code
     below is required.
   - **A recovery holder**, with its code, at every such setup (BVJ, 2026-11-24, under “Where the
     key lives”; until then it was offered, and made only if the reader said yes, wherever a
     passkey holder was made).
4. **Sends the service, in one request,** the notebook’s id, the hash of the key proof, its own
   device entry (its card and its sealed keyring), and each holder (its record, its card, and the
   keyring sealed to it). The service accepts this only while the account has no notebook, so two
   devices setting up at once can’t make two: the second is told to join instead, and a recovery
   code it made was never shown.
5. **Shows the recovery code** only after the request is accepted, with the sentence below, and
   asks the reader to keep it: in a password manager, written down, or both. It then asks for two
   of the six groups back, so a code the reader didn’t keep is found out now rather than on the
   day it is needed.
6. **Suggests a second way to sign in** to a reader whose only way in is a passkey, since a reader
   who loses that passkey can’t sign in, and then nothing else here can help them.
7. **Pushes the notebook**, sealed, as above.

**The sentence shown with a recovery code** (BVJ, 2026-11-23, as draft 1 proposed it), wherever a
code is shown:

> Save this code somewhere safe, like a password manager or a note kept at home. If you lose it and
> every device you use with LIT Bible, no one can open your synced notes, not even LIT Bible.

It says “synced notes” because a device’s own notebook and the reader’s exported file aren’t lost
with the code (under “When a reader loses every device”).

**For a reader whose notebook has no recovery code**, a sentence to match (BVJ, 2026-11-23, as
draft 2 proposed it). Since 2026-11-24 no setup with the option on leaves a reader without one, so
this is for a notebook with the option on that was set up before then, wherever a client says
what can open it. A reader at the default is shown neither sentence:

> Your passkey opens your notebook on a new device. If you lose your passkey and every device you
> use with LIT Bible, no one can open your synced notes, not even LIT Bible.

## Adding a device

A device that signs in to an account that already has a notebook can’t open it yet, and the service
gives it no records until it can. It tries, in this order, what the notebook’s holders allow:

1. **The spare key**, if the notebook has the service’s holder (the default). The reader is asked
   nothing.
2. **The passkey**, if a passkey holder exists and this device can use the passkey.
3. **Approval** from a device that already has the key.
4. **The recovery code**, if a recovery holder exists.

So under the default the device says only that the notebook is opening. With the option on it
asks, for example: **“Open your notebook with your passkey, approve this device from one that’s
already signed in, or enter your recovery code.”** However a device joins, every other device
announces it: “[name] was added to your notebook on [date]” and how (“by signing in,” “by
[device],” “with your passkey,” or “with your recovery code”).

**Approval stays within reach under the default** (step SK4; “Still open,” 137). A device that
has the key always offers to approve another, whatever the setting: where a notebook’s spare key
is dead, or a hand-over fails a device’s checks, approval is the way in that is left, and a
device that comes in by approval is not new. Under the default the website says first “To add a
device, sign in to your account on it,” and keeps the field for a new device’s code folded
beneath that.

### By the spare key

**New in draft 3** (“Still open,” 97 and 99). The request is in the service since step SK3
(2026-12-13). The device’s
checks at step 3 are in the reference from vectors version 5 (`acceptHandOver`; the vectors’
`handOver`).

1. **The device finds the service’s holder** in the holder list (`GET /holders`): a holder of
   kind `service` that isn’t dead. If there is none, the option is on, and it goes on to the
   other ways.
2. **It asks the service for the keyring** (`POST /keyring/service`), giving its device id, its
   device key’s public half, and its platform. The service answers only a session that signed in
   within the last ten minutes, is not yet open, and has asked for no other device (under “The
   service’s interface,” “The spare key”). It opens its holder, seals the keyring to the public
   key it was given (HPKE, `info` `lit-notebook/1 keyring`, an empty AAD, as for any keyring), and
   records the hand-over.
3. **The device opens the keyring** with its device key and checks it: the keyring’s own checks;
   that its `notebook` is the account’s notebook; and that its `current` is the `kid` the answer
   names. A device that already holds a keyring for this notebook (one that was removed, say, and
   is coming back) also makes the three checks under “The keyring.” **In that order, and the
   vectors name the first that fails** (version 5; “Still open,” 111): the seal (`seal`) and the
   keyring’s own checks; the account’s notebook (`notebook`); the answer’s `kid` (`currentKid`,
   the word the service’s check 3 uses); then the three checks in their own order (`notebook`,
   `backward`, `keyChanged`). One notebook’s keyring is never checked against another’s: a
   device that holds a keyring for another notebook than the account’s refuses at the first of
   the three.
4. **It joins**, as a device that came in through any holder does: it writes its own card, seals
   the keyring to its own device key, and sends both with the key proof, naming the service’s
   holder. The service lists it as added by `service`.

**The device takes this key on the service’s word**, which is what the default means: it has
nothing of the reader’s to check the keyring against, and the one who could cheat it is the one
who already holds the key. A device never asks for the spare key when it can see that the option
is on, and never treats an answer to this request as a reason to drop a keyring it already holds.

If the service refuses because the sign-in is more than ten minutes old, the device signs its
reader in again and asks once more. If the holder is gone or dead, it offers the other ways.

**A device whose session is still open, and that can no longer open its key** (the iOS app’s
answer on draft 3; “Still open,” 115). The service refuses an open session the spare key
(`already_open`), since a session that could ask at any time would make the ten minutes mean
nothing. Such a device is joining again (under “Where each client keeps its keys”): it signs
its own entry out (`DELETE /devices/<id>`, which ends its sessions), signs its reader in again,
and joins as a new device, with a new id. Having signed itself out, it is new to the notebook
for seven days, like any device that signs out and in.

**A device whose proof is refused `own_entry`** (step SK4; “Still open,” 131). Its session is
new, and the service doesn’t know it as the device it was: the session it would name in `was`
was forgotten, or the device no longer has one to name. It is joining again, as above, with one
difference: its session isn’t open, so it asks for the spare key at once, as a new device with
a new id, and signs nothing out. **Its old entry stays on the list until its reader removes
it.** Removing an entry changes the key for every device, and a device doesn’t do that unasked.

**A device keeps the device it asks for before it asks** (step SK4; “Still open,” 132): its id
and its key pair, stored where a reload finds them, until it has joined. The service answers one
sign-in for one device id (`one_device`), so a device that asked, lost the answer, and came back
with a new id would be refused until its reader signed in again. With the device kept:

- **A hand-over whose answer was lost** is asked for again under the same id, and answered again
  (116).
- **A join refused `old_key`**, since the key changed between the hand-over and the join, asks
  for the keyring again the same way, up to three times.
- **A join whose own answer was lost** leaves the session open: the next ask is refused
  `already_open`. The device then fetches its own sealed keyring (`GET /keyring`), checks it
  as it checks one handed over (against a keyring it already holds for the notebook, where it
  holds one), and proves the key. Nothing is asked of the reader, and the record of
  hand-overs has one line.
- **The same under another sign-in** (the reader signed out and in again before the next try)
  is refused `exists` with `what: "device"`, and the proof `own_entry`: the entry was joined
  by the first sign-in, and a session that is new attaches to its own entry alone. The device
  then drops the one it kept and joins as a new device with a new id, once; the entry it
  can’t take stays on the list for the reader to remove, as in 131.
- **A device that kept nothing** and is refused `one_device` or `fresh_sign_in` signs its reader
  in again.

### By passkey

1. **If the reader signed in with a passkey**, the device already has the PRF’s output from that
   ceremony. Otherwise it asks for the passkey now, naming the passkeys that hold the key (their
   credential ids, from the holder list) and asking for the PRF.
2. **It makes the passkey key**, finds the holder whose `credential` is the passkey that answered,
   and runs the four checks under “Holders.”
3. **It joins**: it writes its own card, seals the keyring to its own device key, and sends both
   with the key proof. The service lists it as added by passkey.

A reader who signed in with a passkey sees one prompt for all of it. If any step fails, the device
offers approval and the recovery code, as under “The passkey.”

### By approval

Two devices signed in to the same account: the new one, without the key, and one that has it.

1. **One of them shows an approval code**: 10 random bytes (80 bits), as 16 characters of the same
   base32 in four groups of four, and as a QR code (under “The link”). Either device may show it, and
   the other scans or types it. Whichever device holds the keyring does the approving.
2. **Both derive** the approval id, written as 32 lowercase hex characters, and the MAC key:
   - approval id: `HKDF(code, info "lit-notebook/1 approve-id", 16 bytes)`
   - MAC key: `HKDF(code, info "lit-notebook/1 approve-mac", 32 bytes)`

   The service sees the id, never the code.
3. **The new device posts a request**: the approval id, its device id, its platform and model, its
   device public key, its signing public key, and this MAC:

   `HMAC(MAC key, lines "lit-approve/1 request", approval id, device id, platform, model, base64url(public key), base64url(signing public key))`

   The platform is the card’s word (`ios`, `android`, or `web`) and the model is the name the card
   will start with. Neither may hold a line feed, as for any line.
4. **The approving device** finds the request by its id, checks its MAC, and asks the reader “Add
   [model] to your notebook?” **The question also says when the request was made and how the
   session that made it signed in** (the answer’s `created` and `through`, read against its
   `time`: “Asked 2 minutes ago, signed in with a passkey.”), and **to approve only a device the
   reader is holding**: where the new device shows the code, one showing this code now; where the
   approving device showed it, one where the reader just entered or scanned it (Audit 9, SEC9-1;
   BVJ, 2026-11-26).
5. **On yes, it posts a grant**: it seals its keyring to the new device’s public key (HPKE, `info`
   `lit-notebook/1 keyring`, an empty AAD), writes the new device’s card (the model as its name, the
   platform, and both public keys from the request, with `added` its own time now), and sends the
   approval id, the `kid` it sealed (the keyring’s `current`), the card, HPKE’s `enc` and
   ciphertext, and this MAC:

   `HMAC(MAC key, lines "lit-approve/1 grant", approval id, kid, base64url(enc), base64url(ciphertext))`

   The ciphertext in that MAC is the sealed keyring’s. The card isn’t under the MAC and needs no
   place there: it is sealed under the card key of the keyring the MAC vouches for, with the new
   device’s id in its AAD.

   The service refuses a grant whose `kid` isn’t the account’s current one, so no approval crosses a
   change of key: the approving device fetches the newer keyring and grants again.
6. **The new device** checks the grant’s MAC, opens the keyring, checks it, and checks that its
   `current` is the grant’s `kid` and that the card opens and names its own id and both of its
   public keys. Then it keeps the keyring and **accepts**: it sends the key proof, and the service
   lists it, with the grant’s card and sealed keyring, as added by the approving device. Those
   checks run in that order, and the vectors name the first that fails: the MAC; the keyring opens
   (to this device’s key) and passes the keyring’s own checks; its `current` is the grant’s `kid`;
   the card opens under that key’s card key with this device’s id, and its `public` and `sign` are
   this device’s two public keys.
7. **The service keeps an approval for at most ten minutes**, deletes it once accepted, and shows it
   only to sessions of that account.

**What the code is for.** Each MAC proves its message came from a device that saw the code, which
only the reader’s two devices did. Without the code, the service can’t swap in a public key of its
own at step 3 or a keyring of its own at step 5, and 80 random bits can’t be worked out from what the
service sees in the ten minutes an approval lasts.

### By recovery code

1. **The reader types the code.** The device makes the code key and fetches the recovery holder.
2. **It runs the four checks** under “Holders.” A failure at the first means the code is wrong:
   “That code doesn’t open this notebook.”
3. **It joins**, as a device that came in by passkey does. The service lists it as added by recovery
   code.

The service never sees the code and can’t test a guess, since the check happens on the device; a
guesser would have to try 2¹²⁰ codes. Afterward the device offers to remove devices the reader no
longer has (under “Removing a device, and changing the key”), since a reader using the code has
often lost one.

### The link

**The approval code travels only where no server reads it**: typed, or in a QR code that holds it
after a `#`. It never goes in a path or a query string, and a client never sends it, or anything
after a link’s `#`, in a request.

The recommended shape (the exact address is settled with the service, in step 4c):
`https://litbible.net/account/connect/#a=<16 characters>`. BDR’s proposal has the apps claim
`/account/` (§6b), so the phone’s camera opens the app, and the app takes its part from its own
state: without the keyring, it asks to join with that code. **Holding the keyring, it never acts
on a code from a link** (Audit 9, SEC9-1; BVJ, 2026-11-26): it drops the code and asks the reader
to type the one the new device is showing. A link can be sent by anyone, and a device that looked
the code up would put “Add [model] to your notebook?” before a reader who asked for nothing; a
code typed from the other screen proves the reader is holding both. The website’s “Connect your
phone” (the proposal, §6b), which adds a single-use sign-in code to the same link, is held until
after February 10 (`STUDY-DESK.md`, “Order of work,” 4).

## Where each client keeps its keys

| | iOS | Android | Website |
|---|---|---|---|
| The device’s private key | Keychain, this device only | sealed by a Keystore key, in app storage | a non-extractable `CryptoKey` in IndexedDB |
| The signing key | Keychain, this device only, or the Secure Enclave | a Keystore key | a non-extractable `CryptoKey` in IndexedDB |
| The keyring | Keychain, this device only | sealed by the same Keystore key | the sealed copy the service holds, opened in memory each visit |
| Copied to a new device by a backup | No | No | No |
| The passkey | in the reader’s passkey provider | in the reader’s passkey provider | in the reader’s passkey provider |
| The passkey’s secret, and the passkey key | memory only | memory only | memory only |

**On every platform, a device that finds itself signed in but unable to open its key treats that as
“this device needs to join again,”** never as lost notes. Its own notebook stays where it was, and
the sealed copy on the service is untouched.

**A device that can’t read its keys only because it hasn’t been unlocked since it restarted is
neither signed out nor joining again: it waits, and removes nothing** (iOS’s words, 2026-11-29,
for every client; written in for the freeze).

**A session is kept with the service that issued it, and is sent to no other** (iOS, 2026-11-29,
for every client; written in for the freeze), so a preview session never goes to production, or
the reverse. A session sent to a service that didn’t issue it shows a live sign-in to a server it
wasn’t made for, and the `sign_in` that comes back can make the client end a session that is
still good. The website keeps a linked browser’s session under its link, which names one service,
and an unlinked sign-in with its `service`, and uses each only there.

### iOS

- **Keychain generic-password items** with `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly` and
  `kSecAttrSynchronizable` off: readable once the phone has been unlocked after a restart, so
  background sync works, and never copied to another device, by iCloud Keychain or by a backup.
- **Keychain items outlive the app.** Deleting and reinstalling it would find the old keys and
  session, so on a first launch with no marker in `UserDefaults` (which deleting the app clears) the
  app removes them and starts signed out. **With a guard** (iOS’s words, 2026-11-29; written in for
  the freeze): before the first unlock after a restart, `UserDefaults` can read as empty, which
  looks like a fresh install, and can stay empty until the app’s next launch, though the Keychain
  still allows a delete. So at each launch, before it looks for the marker, the app writes a
  Keychain item with the same accessibility as the keys, and removes it; if that write fails, the
  app removes nothing else and sets no marker until its next launch. It sets the marker only once
  the old items are gone.
- **No LIT key goes in iCloud Keychain, under either choice.** Draft 1 asked whether to keep the
  key there, and recommended against. BVJ’s answer was that the reader chooses, on every platform,
  and that the choice is carried by a passkey. A passkey does what a synced Keychain item would
  (a new iPhone on the same Apple account opens the notebook with no approval), and it also works
  on the website and on Android, the reader can see it and remove it where they keep their
  passkeys, and the design stays the same on all three clients.
- **The device key and the signing key may be Secure Enclave keys** where CryptoKit’s HPKE and
  signing accept them. They need not be.
- **iCloud still carries records between a reader’s Apple devices** as it does today (“Two roads, one
  notebook”), unsealed and under Apple’s protection. An iPad that never signs in needs no key. “Can’t
  read” is a promise about LIT.

### Android

- **A Keystore AES-256-GCM key**, not exportable, in StrongBox where the device has it (API 28 and
  later), with no user authentication required, so background sync works. It seals the device’s
  private key and the keyring, which live in app-private storage.
- **The device key pair is an ordinary key sealed by that Keystore key**, since Keystore keys for
  ECDH need API 31 and the app supports API 26. **The signing key is a Keystore key itself**, since
  the Keystore signs with EC keys on every version the app supports.
- **Those files are left out of Auto Backup and device-to-device transfer** (`dataExtractionRules`
  from Android 12, `fullBackupContent` before). On a new phone the Keystore key wouldn’t exist, so
  they couldn’t be opened anyway.
- **A Keystore key can occasionally be lost** (some devices have dropped them when the screen lock
  changed). The rule above applies: the device joins again, with a new device key and signing key.
- **Android 8.0 and 8.1 have no passkeys.** A reader there signs in with Google, and the device
  joins by approval or by the recovery code.
- **Auto Backup keeps copying the app’s own notebook** as it does today, under Google’s protection.
- **A reinstall needs no guard on Android**: the app keeps nothing through it, so it starts signed
  out and is a new device, as after the reader stops syncing and starts again, or the phone loses
  its Keystore key (Android, 2026-11-29).

### The website

- **The device key pair and the signing key pair are made with WebCrypto**, their private keys not
  extractable, and kept as `CryptoKey`s in IndexedDB, which keeps them that way: page code can use
  them but can’t read them out.
- **At rest the browser keeps only the sealed keyring**, as the service holds it. Each visit opens it
  with the device key and imports the record key as a non-extractable `CryptoKey`; the notebook
  key’s bytes are held in memory only.
- **A computer is the weakest home**: anyone who can use the browser as the reader can open the
  notebook. `STUDY-DESK.md`’s passphrase lock (its D5; website only) is for that, and it is held
  until after February 10. Under sync it has to cover the device key itself, since the service holds
  a keyring sealed to that key and any script on the site can use it. So turning the lock on will
  make a new device key, extractable but kept only wrapped under a key made from the passphrase, and
  the device will seal its keyring to the new key and write its card again. The service’s interface
  has the request for that already. The lock’s design is the website’s.
- **Safari can clear a site’s storage after seven days without a visit**, so a Safari reader may need
  to join again. Under the default that is signing in again, and under “follows my account” one
  passkey prompt. Nothing is lost.
- **The encryption code is Study Desk code**: loaded only with `data-desk="on"` and never imported
  statically by shared reader code (the root `CLAUDE.md`). Account pages that work on a phone are
  step 4h’s to settle. Every new storage key or store is named on /privacy
  (`test/desk-storage-keys.test.js`).
- **As built in step 4g (2026-11-24).** A browser that syncs holds two things. One value in the
  notebook’s own database says it is linked: the notebook’s id, the service’s origin, and a random
  id for the link. A second IndexedDB database, `lit-desk-sync`, holds the device’s key pairs (as
  above), the session, the sealed keyring, and one small entry for each row: its id, the revision
  last seen, and a digest of the record. It holds no record in the clear: a row the device is
  keeping until it can read it, or until its time comes (“Opening,” and the format’s “Clocks”),
  waits there sealed, exactly as the service sent it. **The session is kept there too**, never in
  a cookie and never in local storage. The connector takes
  the key pairs from the account pages (step 4h makes them) and refuses a device key whose private
  half can be read out. A browser with no link downloads none of this code.

## Sign-in

**Signing in and opening the notebook are separate.** Signing in proves to the service which account
a device belongs to. Only the keyring opens the notebook, and the service gives records only to a
session that has proved it holds the key. **With “End-to-end encryption” on**, a stolen Apple or
Google sign-in gets an attacker a session that can ask to join, and a request to delete or replace
the notebook that waits seven days and that the reader can cancel (under “Deleting the account”).
**Under the default** (draft 3) they are still two steps, but the second follows from the first: a
session that has just signed in asks the service for the keyring and is given it (under “By the
spare key”). So there a stolen sign-in opens the notebook, and what answers it is under “What this
protects, and what it doesn’t.” Losing a way to sign in doesn’t touch the key.

- **Apple and Google first, and a passkey as a quieter third way** (BVJ, 2026-11-26; BDR agreed on
  2026-11-27): the order every client shows them in, with the passkey kept so that a reader who
  wants neither provider still has a way in.
- **Sign in with Apple and Sign in with Google.** Which of them each app offers is the apps’ call
  (IOS-106, NB13). The service keeps only the provider’s account id (`sub`), and Apple’s refresh
  token so it can revoke it, and stores no email address or name, even when the provider sends one.
  **Built on the service in step 4e and off**: each turns on when its client ids are configured,
  and those are BDR’s to give (“Still open,” 41).
- **Passkeys, at launch** (BVJ, 2026-11-23; the call had them “if the schedule holds”; **confirmed
  by BDR, 2026-11-29**). One passkey for the website and both apps: WebAuthn with the relying party
  `litbible.net`, which needs `webcredentials:litbible.net` in the site’s
  `apple-app-site-association` and `get_login_creds` in its `assetlinks.json` (`STUDY-DESK.md`, “One
  passkey everywhere”). **Both were added in step 4e (2026-11-24)**, naming only the app each file
  already named; the apps’ own half (the associated domain, Credential Manager) is theirs.
- **What this file asks of every passkey request**, whoever makes it: a discoverable passkey; user
  verification required; the `prf` extension with the fixed input, at creation and at each use; and
  `results` taken out of anything sent to the service (under “The passkey”). The rest of the
  ceremony (the challenge, what the passkey is called in the reader’s password manager) is the
  service’s sign-in, under “The service’s interface,” “Signing in.”
- **A passkey signs in at every setting.** Whether it also opens the notebook is the reader’s
  choice inside “End-to-end encryption” (under “Where the key lives”). Under the default it never
  does.
- **Several ways in, one account**: “Add another way to sign in” (`STUDY-DESK.md`). Once an account
  has a notebook, adding or removing a way in needs a session that has proved the key, so a stolen
  sign-in can’t add one of its own and stay. Under the default a stolen sign-in can prove the key,
  so there a session new to the notebook can’t add or remove a way in either, for seven days
  (draft 3; BVJ, 2026-11-29; “Still open,” 101). The last way in can’t be removed. A passkey that
  holds the key is removed as a holder first, which changes the key.
- **A reader who signs in only with a passkey**: setup suggests a second way in (BVJ, 2026-11-23).
  If they lose the passkey they can’t sign in, and the recovery code can’t help by itself. Under
  the default it matters more, since signing in is the reader’s only way back.
- **Signing out** removes the device’s session, keyring, device key, and signing key, and its entry
  and sealed copy on the service. **Where everything the device made has reached the service, it
  takes the notebook off the device too** (BVJ, 2026-12-18; “Still open,” 173), so the next person
  to sign in there neither finds it nor carries it into their own account. Where something may not
  have reached the service (changes waiting, entries refused or held back, a pass not finished),
  the device keeps its notebook and says why, offering a backup first; under “this device only”
  the reader may keep it anyway, since coming back there takes approval or the code. Signing out
  after a stop (the device removed, another notebook, no keys) keeps it, as before. Signing back
  in means joining again: by the spare key under the default, by passkey under “follows my
  account,” otherwise by approval or the code, and the notebook comes back from the service.
  Signing out is the reader’s own act on a device they hold, so the key doesn’t change.
  **On iOS, signing out keeps the Notebook** (BVJ, 2026-12-19, of iOS’s proposal; BDR,
  2026-12-20; “Still open,” 173). There the Notebook belongs to the Apple Account signed in to
  iCloud, not to the device, so taking it off would take it off every Apple device on that Apple
  Account, or iCloud would bring it straight back. The clearing above is there so several people
  can use one device; on iOS the Apple Account keeps them apart, and the question below does the
  rest. **On Android, signing out keeps the Notebook too** (BDR, 2026-12-20; BVJ, the same day;
  “Still open,” 173), though there Google’s sign-in doesn’t keep two people apart: the Notebook
  belongs to the phone, whichever Google account signs in. Keeping two people apart on one device
  matters more on a computer than on a phone, which is mostly one person’s (BVJ), so on Android
  too the question below does the work, and the Notebook’s lock keeps it from someone handed the
  phone unlocked. Nothing is cleared at signing out, the Auto Backup copy included.
- **A device that holds a notebook of its own asks before its first link** (BVJ, 2026-12-18;
  “Still open,” 173). Setting up or joining adds every record the device holds to the account’s
  notebook, so the reader is told how much is there and asked whether it is theirs; “no” ends the
  sign-in, links nothing, and leaves the device’s notebook as it was. A device rejoining after a
  stop asks nothing: what it holds came from the account.
- **How sessions are kept** is under “The service’s interface,” “How a request is carried”: 30
  days from a sign-in, and an open session kept alive by use for up to a year. This file asks only
  that no session token is made from, or stands in for, any key here, and that a session is open
  only as “The key proof” says.

## Removing a device, and changing the key

**A device is removed** from the device list on any other device that has the key (“Remove,” or
“Sign out everywhere else”), usually because it was lost, sold, or stolen. Removing one changes the
notebook key:

1. **The device doing it fetches the device list and the holder list** and opens every card under
   the current key. It shows the reader the devices that will keep access and the one being removed,
   each with its name, when it was added and how, and when it was last seen. Devices that the
   removed one added, and holders set up from it, are marked, and the reader is offered to remove
   them too. An entry whose card doesn’t open is shown as unknown, and removed.
2. **It makes the next notebook key** and a keyring with it as `current`, holding every older key.
3. **It seals the new keyring** to the public key in each kept device’s card and each kept holder’s
   card, and seals every kept card again under the new key.
4. **It sends all of that in one request**, with the hash of the new key’s proof. The service
   accepts it only from a session that has proved the current key, and only if the account’s current
   `kid` and the lists’ version are both what they were at step 1, every device and holder on the
   service is either kept or removed in the request, and the notebook still has a holder afterward.
   Where the service’s holder is kept (the default; draft 3), the service also checks that it
   opens the new keyring (under “The service’s holder”).
   The service then sets the new `kid`, stores the sealed copies and cards, and deletes each removed
   device’s entry, sealed copy, and sessions, and each removed holder. **If the request is refused**
   (another device changed the key or a list meanwhile), the device starts again from step 1 and
   shows the reader the lists again if they changed.
5. **It reseals every record still under an older key**: opens each and seals it again under the new
   key with a fresh nonce, the plain fields unchanged, and pushes it against the row’s revision. Any
   device holding the new keyring finishes this if the first stops partway, and a row already
   resealed is skipped.

**From step 4, the service refuses a record sealed under any key but the current one, and no other
session is open.** A device whose request is refused fetches its sealed keyring, checks it (under
“The keyring”), proves the new key, and goes on. A device that finds no sealed keyring for itself has
been removed: it stops syncing, says so, and keeps its own notebook. It keeps its keys until the
reader signs it out or joins again, since throwing them away on the service’s word would let the
service lock a reader out. An approval caught by a change of key is simply done again.

### What removing a device means, under each choice

**Under the default** (draft 3; the words are the pick for “Still open,” 107), removing a device
signs it out and gives the notebook a new key, and the device stays locked out only for as long
as no one signs in to the reader’s account on it. The new key never reaches the removed device’s
own key. But the service’s holder is kept, the new keyring is sealed to it, and a device whose
user can still sign in is handed the key as any new device is. So the screen says:

> Remove [name]? It will be signed out, and it won’t be able to open your notebook again unless
> someone signs in to your account on it. If it’s lost or stolen, remove it from your Apple or
> Google account too, or from the password manager that keeps your passkey. Anything already on
> it stays there.

and offers, for a device the reader no longer trusts, **“Turn on end-to-end encryption”**: the
key changes with the service’s holder removed, and after that a sign-in alone opens nothing
(under “Turning the option on”). A device that signs in again after it was removed is a new
device to every other one: it is on the record of hand-overs, every device announces it, and its
session is new to the notebook, so long as the device that removed it wasn’t new itself.

**The two wordings below are for a notebook with the option on.**

**Under “this device only,”** removing a device stops it reading anything written from then on, and
can’t take back what it already holds. It can come back only by an approval or the recovery code.
The screen says, as draft 1 proposed: “Remove [name]? It won’t be able to open anything added to
your notebook from now on. Anything already on it stays there.”

**Under “follows my account,” that is true only if the device no longer has the reader’s passkey.**
The new key never reaches the removed device’s own key. But the passkey is a holder, the new keyring
is sealed to it, and a device that still has the passkey can sign in again and open the notebook
with it, as any new device of the reader’s would. LIT can’t take a passkey off a device: Apple,
Google, or the reader’s password manager decides where it is. So the screen says this plainly
(BVJ, 2026-11-23: draft 2’s wording, with the password manager added):

> Remove [name]? It won’t be able to open anything added to your notebook from now on, unless it
> still has your passkey. If it’s lost or stolen, remove it from your Apple or Google account too,
> or from the password manager that keeps your passkey. Anything already on it stays there.

and offers, for a device the reader no longer trusts, the two things that don’t depend on it:

- **“Replace my passkey.”** After taking the lost device off their Apple or Google account, so that
  nothing new syncs to it, the reader makes a new passkey on the device in their hand. It becomes a
  holder, and then the key changes with the old passkey’s holder removed and the old passkey
  removed as a way in. The lost device holds a passkey that neither signs in nor opens anything.
  The new one is made first, so the notebook is never without a holder.
- **“Switch to this device only.”** The key changes and no passkey holder is kept. Nothing about it
  depends on Apple or Google. A recovery code is made in the same step if the reader has none.

**Switching to “this device only” always gives the notebook a new key** (BVJ, 2026-11-23), whether
or not a device is removed with it: it is a change of key that removes every passkey holder.

**Removing one passkey from the list of what opens the notebook** is the same change of key with
that one holder removed. If it was the last passkey holder, the notebook is “this device only” from
then on.

## A new recovery code

**“Make a new recovery code”**, on any device with the keyring, is for a reader who lost theirs or
thinks someone saw it. It makes a new recovery holder and code **and a new notebook key**, done as
under “Removing a device, and changing the key,” with the old recovery holder removed and the new
one, anchored to the new key, added in the same request. The code is shown only once that request
is accepted, and kept until the reader confirms it, as at setup. A new code always brings a new
key, so whatever the old code could have opened stops mattering.

**A first recovery code**, for a reader who took none at setup, needs no new key: the device makes
the holder and adds it.

**Under the default no client offers a first recovery code** (draft 3; “Still open,” 106): a
reader gets one by turning “End-to-end encryption” on. Where a default notebook still has a
recovery holder from a time the option was on, “Make a new recovery code” works as above, and the
service’s holder is kept through that change of key.

## Deleting the account

From either app (Apple’s guideline 5.1.1(v)) and from a web page (Google Play asks for one), on a
signed-in device:

- **From a device that can open the notebook, it happens at once.** From a device or page that
  can’t (a sign-in alone), it waits **seven days** (BVJ, 2026-11-23): every device that can open the
  notebook shows the request, with when it was made and from what kind of device, and any of them
  can cancel it. A stolen sign-in can’t take a reader’s notebook away while they look the other way
  for a day. The session that asked can cancel its own request too, so a reader who asked by mistake
  can take it back from the same device.
- **Under the default, a session new to the notebook waits the seven days too** (draft 3; BVJ,
  2026-11-29; “Still open,” 101). There a sign-in alone can open the notebook, so “can open
  the notebook” no longer tells the reader’s own device from a stolen sign-in. For seven days
  after a session first opens a default notebook, its request to delete waits as one from a
  session without the key does, and any device can cancel it.
- **An account that has no notebook yet is deleted at once**, from any signed-in session: there is
  nothing to protect, and no device that could cancel.
- **An account that never sets up a notebook is deleted by the service itself** (BVJ,
  2026-11-26; Audit 9, SEC9-3). Signing in makes an account before there is a notebook. The
  hourly run deletes an account when all three hold at once: **it has no notebook; no session of
  it is live; and it was made more than 30 days ago**, or, if its notebook was replaced, the
  replacement was (that last clause is Claude’s reading, so a reader who starts a new notebook has
  the same 30 days as a new account; for BVJ to confirm). A session of an account with no
  notebook is never made longer, so it ends 30 days after the sign-in that made it, or at
  sign-out: **the account goes within about an hour of the later of 30 days after it was made and
  the end of its last session**. The run asks all three again in the statement that deletes, so
  an account set up, signed in to, or replaced a moment before stays. Apple first, as for every
  deletion: an account holding a refresh token from Apple stays, whole, while Apple can’t be told.
  Signing in again afterward starts a new, empty account. **A suspended account is left alone by
  this sweep** (under “A notice from the service,” “A suspended account”; 149), and the run asks
  that again too in the statement that deletes.
- **The seven days are exact, and the deleting follows within about an hour.** A request falls due
  seven days to the millisecond after it was made. The service carries out what is due once an
  hour, and until it has, the request can still be canceled (under “Waiting seven days”).
- **The service deletes everything it holds for the account**: every record, every sealed keyring,
  every holder, the device list, sessions, approvals, and sign-in methods, after revoking Apple’s
  refresh token (`appleid.apple.com/auth/revoke`). **Every notice to the account goes with it,
  and every mark that it was shown a notice to every account** (under “A notice from the
  service”). D1’s point-in-time history (Time Travel) keeps
  the account’s rows, plain and sealed alike, until they age out (30 days on the plan production
  is to run on). **Under the default** (draft 3) those rows include the service’s holder, so until
  they age out the service’s secret could still open that copy. With the option on, nothing LIT
  has opens it.
- **If Apple can’t be reached, the account stays, whole.** A token is never dropped unrevoked. A
  device that asked to delete at once is told to try again (`provider`); a request that is due is
  tried again every hour until Apple answers. **Decided, and not built** (BVJ, 2026-12-21): about
  seven days past due the service deletes anyway, the token unrevoked (“Still open,” 65).
- **The device that deletes it** removes its keyring, device key, signing key, and session at once.
  Its own notebook stays, unless the reader also chooses to erase it there.
- **Every other device** finds out when it next reaches the service, removes its keys and session,
  keeps its own notebook, and says so. What it is told is `sign_in`, the same word a session that
  ran out gets: the service keeps nothing of a deleted account, not even that there was one, except
  in the database’s backup history, for up to 30 days, where the notebook stays sealed (under the
  default, beside its spare key, as above). A
  device that saw a request to delete waiting knows why; one that didn’t learns it when its reader
  signs in again and finds an empty account (“Still open,” 71).
- **The reader’s passkey stays where they keep it**, since LIT can’t delete it. The device says so,
  and that it no longer opens anything.
- **Signing in again** with the same Apple or Google account starts a new, empty account with a new
  notebook id.

## When a reader loses every device

**Under the default** (draft 3): sign in on a new device, and the notebook comes back (under “By
the spare key”). Nothing else is needed, and nothing else helps: there is no recovery code. Then
remove the lost devices, and take any that may be in someone else’s hands off the Apple or Google
account too, since a device that can still sign in is handed the key again. A reader who can no
longer sign in at all (the provider’s account is lost, and no other way in was added) is where a
reader with the option on and neither a passkey nor the code is, below. **No client offers
“Start a new notebook” while the notebook has a spare key that isn’t dead** (step SK4; “Still
open,” 136): a reader who is signed in has the way back already, and the offer’s words, that
no one can open the notebook, would be false there.

**With a passkey that opens the notebook** (“follows my account”): sign in on a new device with the
passkey, and the notebook comes back (under “By passkey”). Then remove the lost devices, as “What
removing a device means” describes.

**With the recovery code**: sign in on a new device, enter the code, and the notebook comes back
(under “By recovery code”). Then remove the lost devices.

**With the option on and neither, the sealed records on the service can’t be opened by anyone.**
That is the cost of LIT being unable to read them. What may still be there:
- **An exported notebook file**, from any of the three (iOS IOS-81, Android F9, the website’s full
  backup).
- **On Apple devices, iCloud**: a new iPhone or iPad restored from the reader’s iCloud gets its
  notebook back that way, since iCloud carries it as it does today.
- **On Android, Auto Backup**: a new phone restored from it gets the app’s notebook as of the last
  backup.
- **On a computer**, any browser the reader still uses.

From any of those, **“Start a new notebook”** (signed in, without the key) replaces the one that
can’t be opened. Like deleting the account from a device without the key, it waits seven days, shown
on every device that can open the old notebook, any of which can cancel it. Then the service deletes
the old sealed records and keys, and the device sets up as a first device (under “Setting up the
first device”) with a new notebook id, so its notebook goes up sealed under the new key.

**A device that held the old notebook never joins the new one on its own.** It sees a different
notebook id, tells the reader when the notebook was replaced and from what kind of device (the
service answers both, as `replaced` in `GET /account`), keeps its
own notebook, and joins only after the reader says yes; its own notes then join the new notebook.
(Its keyring would fail the checks under “The keyring” anyway.)

## The service’s interface

Draft 1 left this to “the service’s own spec.” **It is a section of this file, not a file beside
it**, for three reasons. What the service checks is half of every step above, and the other half is
what the device checks; a reader of one needs the other on the same page. The two freeze together,
under one version. And a second file would be one more thing for both apps’ sessions to find and
for this repo’s `CLAUDE.md` to name. How to run, deploy, and wipe
the service is in its own README, `workers/notebook-service/README.md`.

**The service is built (step 4c, 2026-11-23), and this section is what it does.** The paths, the
shape of every request and answer, the sizes, and the words of every refusal below are the ones the
code in `workers/notebook-service/` uses, and each check in the tables has a test that sends the
request a real client would and reads the refusal (`workers/notebook-service/test/`). Where
building it meant reading a sentence of draft 2 more exactly, or adding what draft 2 left out, the
change is listed under “Changed in step 4c,” and the ones that were a choice are under “Still
open,” 32 to 40. **BDR said “OK as built” to all nine on 2026-11-29**, since both apps call these.

**Sign-in is built too (step 4e, 2026-11-24)**, under “Signing in” and “Ways to sign in” below, to
the same standard: each check in their tables has a test, and a passkey is made and used end to
end by a software authenticator in the service’s own suite. Two things about it are *not* proved,
and are said where they matter: **Sign in with Apple and with Google have been run against
stand-ins only, never against either provider** (they are off until BDR’s client ids are
configured), and **no real device’s passkey has met the service yet** (“Still open,” 18 to 21).
What moved is under “Changed in step 4e,” and every choice is under “Still open,” 41 to 58. **For
BDR to confirm.**

**The account work is built too (step 4f, 2026-11-24)**, under “Waiting seven days” and “How often
a client may ask” below, to the same standard: each check has a test, each race the interface
names was forced at an exact point, and each condition in a statement was taken out in turn to
see a test fail. Three things about it are *not* proved, and are said where they matter: **the
service’s hourly run has only ever been started by a test or by hand on one machine, never by
Cloudflare’s own clock; deleting an account has run on a local database only, the largest of
20,000 rows; and the limits were counted against the local copy of Cloudflare’s limiter**, which
counts exactly where the real one says it is approximate. **Production is prepared and not
deployed.** What moved is under “Changed in step 4f,” and every choice is under “Still open,” 59
to 73. **BDR answered them on 2026-11-29**, each under its number.

**The spare key is built (draft 3, 2026-11-29; step SK3, 2026-12-13).** Everything it adds to
this interface is in one subsection, “The spare key”: one request, one kind
of holder, and a few members and words. **Nothing else in this section was rewritten for it**, so
a request’s own table still reads as it did, and
where a table here says “open” or “at least one holder,” the subsection says what the spare key
adds or changes (the order of `GET /sign-in`’s `ways` among them).

**The notice is built in the service (2026-12-15)**, under “A notice from the service” below, to
the same standard: each check has a test that sends a real request, each race was forced at an
exact point, and each condition was taken out in turn to see a test fail. Everything it adds to
this interface is in that one subsection: two members in `GET /account`, one request, and one
refusal, `suspended`, which a suspended account meets on every request but five. Two things
about it are *not* proved, and are said where they matter: **the script that writes a notice
has never written to a deployed database**, only to the tests’ own, through a stand-in for
Wrangler; **and no client shows a notice yet**. What moved is under “Changed for the service’s
notice,” and every choice is under “Still open,” 148 to 155. **For BVJ, then BDR.**

### How a request is carried

- **The address.** The preview’s is `https://notebook-preview.litbible.net` (BVJ’s choice, and
  live since 2026-11-23; it holds test data only). Production’s is to be
  `https://notebook.litbible.net`: it is written into the service’s configuration (step 4f) and
  **nothing is deployed there**, so no reader’s notebook is on any service yet. Every
  path below is under it. `GET /` needs no session and answers
  `{ "time": "…", "service": "lit-notebook", "interface": 1, "preview": true }`; `preview` says
  whether the preview’s own way in (below) is there.
- **JSON over HTTPS.** A request that has a body sends `Content-Type: application/json` and one
  JSON object of at most 4,194,304 bytes. A member the interface doesn’t name is ignored. A trailing
  slash on a path is ignored.
- **The session** travels as `Authorization: Bearer <token>`, where the token is the 43 characters
  sign-in gave (32 random bytes, base64url). It is never a cookie. The service keeps only the
  token’s SHA-256.
- **How long a session lasts.** Thirty days from the sign-in that made it. **An open session is
  kept alive by use**: on any request it makes, once its end is a day or more short of it, the end
  moves to 30 days from that moment, and never past 365 days from its sign-in, when the reader
  signs in again. **A session that is signed in and no more is never made longer**, so a sign-in
  that can’t open the notebook (a stolen one, say) runs out by itself. The token never changes and
  nothing a client sends renews it; `GET /account` answers the session’s end as `session.expires`.
  A session that has run out answers `sign_in` and is not brought back by use.
- **Every answer is a JSON object whose first member is `time`**, the service’s clock in the
  format’s form (`2026-11-23T18:35:09.978Z`), a refusal as much as a success. Nothing is cached
  (`Cache-Control: no-store`). **A client ignores a member of an answer that it doesn’t know**, so
  a later step can add one without breaking a client already built.
- **A refusal** has an HTTP status that isn’t 200 and the body
  `{ "time": "…", "error": "<word>", "message": "<a sentence for a log>", … }`. A client acts on
  `error` alone, by the table under “What the service answers when it refuses”; `message` may
  change.
- **From a browser**, the service answers cross-origin requests from the website’s own origins and
  no others, and never with credentials. The apps aren’t browsers and need nothing for this.

### How values are spelled

| A value | In a request and in an answer |
|---|---|
| A byte string (a nonce, a ciphertext, a key proof, a MAC, a public key, a credential id) | base64url, read strictly as under “Fixed choices”: no padding, no `+` or `/`, no leftover bits |
| A notebook’s, a device’s, or a holder’s id, and a way in’s | a UUID in lower case with its hyphens; the form is all that is checked |
| A sign-in challenge, and an account’s user handle for passkeys | 32 bytes, base64url (43 characters) |
| A passkey’s response, and the options the service gives for one | the standard’s own JSON forms (under “Signing in”), every byte string in them base64url |
| An identity token from Apple or Google | the provider’s JWT as text: three base64url parts joined by periods, at most 8,192 characters |
| An approval’s id | 32 lower-case hex characters |
| A record’s id | 1 to 64 printable ASCII characters (U+0020 to U+007E) |
| A time | the format’s form: `YYYY-MM-DDTHH:MM:SS`, an optional fraction of any length, then `Z`; at most 64 characters. The same pattern the reference’s “same instant” rule reads |
| `kid`, `lists` (the lists’ version), `rev` | whole numbers, as JSON numbers |
| A sealed card, a sealed holder record | `{ "nonce": <12 bytes>, "ct": <17 to 4,096 bytes> }` |
| A sealed keyring (HPKE) | `{ "enc": <65 bytes>, "ct": <17 to 65,536 bytes> }` |
| A device’s entry, and a kept holder’s, in a request | `{ "id", "card", "keyring" }` |
| A holder in full, in a request | `{ "id", "kind": "recovery" or "passkey", "credential": <1 to 1,023 bytes, a passkey holder’s only>, "record", "card", "keyring" }` |

A card or a keyring in a request carries no `kid` of its own: it is sealed under the request’s
`kid` (in a change of key, the next one). In an answer each carries the `kid` it was sealed under,
as `{ "kid", "nonce", "ct" }` and `{ "kid", "enc", "ct" }`. A holder’s record has none, since it is
sealed under the holder’s own secret.

**A limit in characters counts UTF-16 code units** (JavaScript’s `length`, Swift’s `utf16.count`),
as the service counts them (`needText` in `workers/notebook-service/src/check.js`) and iOS
matches, so a character outside the Basic Multilingual Plane, such as most emoji, counts as two.
It matters for `platform` and `model`, which may hold any text; every other value counted in
characters is ASCII by its form. The record format counts its anchor text’s offsets the same way
(`STUDY-DESK-FORMAT.md`, “Anchor text”).

**Limits.** A notebook has at most 100 devices and 20 holders, and at most 3 approvals in progress.
One `POST /rows` carries at most 500 rows, to put and to remove together. One page of `GET /rows`
is at most 500 rows and 4,194,304 characters of ciphertext as text, and always at least one row.
An account has at most 20 ways in. In a passkey’s response, `clientDataJSON` is at most 4,096
bytes, `attestationObject` 16,384, `authenticatorData` 37 to 1,024, `signature` 1,024, and
`userHandle` 64; Apple’s authorization code is at most 1,024 characters and a redirect address
2,048. An app’s proof with a new passkey is at most 16,384 bytes (`appAttest`) or 16,384 characters
(`playIntegrity`).

### Three kinds of session

- **Signed in**: the service knows which account the session belongs to (under “Signing in”).
- **Open**: signed in, attached to an entry in the device list, and proved for the account’s
  current `kid` (under “The key proof”). A change of key closes every session but the one that made
  it. “Open” is worked out on each request and never stored, so removing a device’s entry closes
  its sessions at once.
- **Neither** gets nothing: every request answers `sign_in`, but `GET /`, `GET /sign-in`, and the
  requests under “Signing in,” which are how a session begins.

The service checks every request against the session’s account and never takes an account, a `sub`,
or a credential id from a request’s body as proof of who is asking.

**The session is checked before the body is read.** A request that needs an open session answers
`not_open` to one that isn’t, whatever it sent; one that needs a notebook answers `no_notebook`;
and a second setup answers `already_set_up`. A device that has fallen behind is always told so,
and never “too large” or “bad request” for a body it would only send again.

### The account

| Request | From | The service checks | Then |
|---|---|---|---|
| `GET /account` | signed in | nothing more | Answers with the notebook’s id (or none), the current `kid`, the lists’ version, whether this session is open and to which device, the ways in (each one’s kind, id, and dates, and whether a passkey syncs), any request that is waiting, and when the notebook was last replaced |
| `POST /session/proof` with the device’s id, `kid`, and the key proof | signed in | the account has a notebook; `kid` is current; the proof’s SHA-256 equals the stored hash; the device id is in the device list | The session is open and attached to that device. Wrong proofs are counted and limited |
| `DELETE /session` | signed in | nothing more | This session is ended, and no other |

```text
GET /account
  → { "notebook": "<uuid>" or null, "kid": 2, "lists": 7,
      "session": { "open": true, "device": "<uuid>" or null, "expires": "<time>" },
      "ways": [ { "id": "<uuid>", "kind": "passkey", "added": "<time>",
                  "credential": "<bytes>", "syncs": true } ],
      "waiting": null
              or { "what": "delete" or "replace", "asked": "<time>", "due": "<time>",
                   "platform": "ios", "through": "apple", "mine": false },
      "replaced": null
              or { "when": "<time>", "platform": "web", "through": "google" } }

POST /session/proof   { "device": "<uuid>", "kid": 2, "proof": "<32 bytes>" }
  → { "open": true, "device": "<uuid>", "kid": 2 }

DELETE /session
  → { }
```

- **`kid` is 0, and `notebook` is null, on an account with no notebook.**
- **A way in’s `kind`** is `apple`, `google`, or `passkey`; on the preview, also `preview`.
  `credential` and `syncs` are a passkey’s only. No account id from Apple or Google is ever
  answered. A way in’s `id` is what `DELETE /ways/<id>` names (under “Ways to sign in”). They are
  listed oldest first.
- **`DELETE /session`** is how a session attached to no device signs out (`session.device` is
  null): a reader who signed in and went no further, and a device that was removed, or whose
  notebook was replaced, and signed in again. A session attached to a device signs out with
  `DELETE /devices/<id>`, which removes its entry and sealed keyring too (under “Devices and
  holders”). **Where that is refused by the rule `own_device`, the device sends
  `DELETE /session` instead** (Audit 9, COH9-1), so signing out never fails for the session’s
  state. **Stopping syncing ends the session too** (Audit 9, SY9b-2): a device whose reader stops
  syncing without signing out sends `DELETE /session` first, and a failure of that request
  doesn’t hold up the stop.
- **`waiting`** is the request to delete the account or replace the notebook that is waiting its
  seven days, or `null` (under “Waiting seven days”). **Every session of the account is answered
  it**, open or not, so that every device of the reader’s can show it. `mine` is true for the
  session that made the request, and for no other.
- **`replaced`** is the last time the account’s notebook was replaced, or `null` if it never was:
  when it was carried out, and the `platform` and `through` of the request that asked. It is what
  a device that held the old notebook tells its reader (under “When a reader loses every device”).
  It stays until the notebook is replaced again.
- **Four more members follow those**, each said in its own subsection and nowhere else:
  `session.new` and `serviceKey` (under “The spare key”), and `notices` and `suspended` (under
  “A notice from the service”). **A suspended account is still answered `GET /account` and
  `DELETE /session`**, and is refused nearly everything else (under “A suspended account”).
- **The proof’s checks run in the table’s order.** A `kid` that isn’t current is `old_key` whatever
  the proof, and is not counted. The comparison is of SHA-256 digests in constant time. A wrong
  proof is `wrong_proof` with `left`, the tries the session has left; the fifth in a row ends the
  session (`sign_in`, with `"reason": "wrong_proofs"`), and a right one starts the count again.
  **Wrong proofs are counted for the session, not the account**, so that someone with a stolen
  sign-in can’t lock the reader’s own devices out by guessing. A device id with no entry is `gone`,
  checked after the proof.

### Setting up

| Request | From | The service checks | Then |
|---|---|---|---|
| `POST /notebook` with the notebook’s id, the proof’s hash, the device’s entry, and one or more holders | signed in | the account has no notebook (checked and written as one step); at least one holder, at most one of kind `recovery`; a passkey holder’s credential is one of this account’s passkeys and is marked as syncing; at most one holder for a passkey; every id is a UUID and no two are the same; sizes | `kid` is 1. The device is listed as added by setup. The session is open |

```text
POST /notebook
  { "notebook": "<uuid>", "proofHash": "<32 bytes>",
    "device": { "id", "card", "keyring" },
    "holders": [ <a holder in full>, … ] }
  → { "notebook": "<uuid>", "kid": 1, "lists": 1,
      "session": { "open": true, "device": "<uuid>" } }
```

Everything in it is sealed under `kid` 1. Of two devices setting up at once, one is answered and the
other is told `already_set_up`, and nothing of the second is kept.

### Devices and holders

| Request | From | The service checks | Then |
|---|---|---|---|
| `GET /holders` | signed in | nothing more | Each holder’s id, kind, credential id, sealed record, and sealed keyring with its `kid`. No cards |
| `GET /keyring?device=<id>` | signed in | nothing more | That device’s sealed keyring and its `kid`, or “not found” |
| `POST /devices` with the device’s id, card, sealed keyring, `kid`, the key proof, and the holder’s id it came in through | signed in | the account has a notebook; `kid` is current; the proof; the holder exists; no entry has that id | The device is listed as added by that holder’s kind. The lists’ version moves. The session is open |
| `GET /devices` | open | nothing more | The lists’ version, the current `kid`, each device (its id, its sealed card with the card’s `kid`, when and how it was added, and when it was last seen), and each holder (its id, kind, credential id, its sealed card with the card’s `kid`, and when and from which device it was added) |
| `PUT /devices/<id>` with a new card, perhaps a new sealed keyring, and the lists’ version | open, and only for its own device | the version is current; the card’s `kid` is current | The card is replaced (a rename), and the sealed keyring if one was sent (a new device key, for the lock). The version moves |
| `DELETE /devices/<id>` | a session attached to that device | nothing more | Signing out: the entry, its sealed keyring, and every session attached to the device are removed. The version moves. The key doesn’t change |
| `POST /holders` with a holder’s id, kind, credential id, record, card, sealed keyring, and the lists’ version | open | the version is current; the card’s and the keyring’s `kid` are current; no holder has that id; for `recovery`, none exists; for `passkey`, the credential is this account’s, is marked as syncing, and has no holder yet | The holder is stored. The version moves |

A holder is removed only by a change of key.

```text
GET /holders
  → { "holders": [ { "id", "kind", "credential": "<a passkey holder's only>",
                     "record": { "nonce", "ct" }, "keyring": { "kid", "enc", "ct" } } ] }

GET /keyring?device=<uuid>
  → { "device": "<uuid>", "keyring": { "kid", "enc", "ct" } }

POST /devices
  { "kid": 2, "proof": "<32 bytes>", "holder": "<uuid>", "device": { "id", "card", "keyring" } }
  → { "kid": 2, "lists": 8, "session": { "open": true, "device": "<uuid>" } }

GET /devices
  → { "kid": 2, "lists": 8,
      "devices": [ { "id", "card": { "kid", "nonce", "ct" }, "added": "<time>",
                     "how": "setup" or "approval" or "passkey" or "recovery",
                     "by": "<uuid>" or null, "seen": "<time>" } ],
      "holders": [ { "id", "kind", "credential": "<a passkey holder's only>",
                     "card": { "kid", "nonce", "ct" }, "added": "<time>", "by": "<uuid>" } ] }

PUT /devices/<uuid>   { "lists": 8, "kid": 2, "card": { "nonce", "ct" }, "keyring": { "enc", "ct" } }
  → { "lists": 9 }

DELETE /devices/<uuid>
  → { "lists": 10 }

POST /holders         { "lists": 10, "kid": 2, "holder": <a holder in full> }
  → { "lists": 11 }
```

- **A device’s `how` and `by`**: `setup` (and `by` is null); `approval` (`by` is the device that
  granted it); `passkey` or `recovery` (`by` is the holder it came in through). A holder’s `by` is
  the device it was added from. Both lists are answered oldest first.
- **`seen`** is when a session open on that device last made a request, written at most once an
  hour.
- **`PUT`’s `keyring` may be left out** (a rename). A session attached to another device, or to
  none, is refused by the rule `own_device`, for `PUT` and for `DELETE` alike. A device signing
  out from such a session ends it with `DELETE /session` (under “The account”).
- **`DELETE` needs no open session**, so a device that never caught up with a change of key can
  still sign out. If its entry is already gone (another device removed it), its sessions are ended
  and the version doesn’t move.
- **The answer’s `lists` is the new version**, so a device that just changed a list need not fetch
  it again.

### Changing the key

| Request | From | The service checks | Then |
|---|---|---|---|
| `POST /notebook/key` with the `kid` and the lists’ version it started from, the new proof’s hash, each kept device (id, card, sealed keyring), each kept holder (id, card, sealed keyring), any new holder in full, and the ids of the devices and holders to remove | open | the `kid` and the version are both still current; **every** device on the service is in exactly one of “kept” and “removed,” and so is every holder; the caller’s own device is kept; at least one holder remains; at most one `recovery` holder remains; a new passkey holder as under `POST /holders` | All at once: `kid` goes up by one; the version moves; the proof’s hash is replaced; the new cards and keyrings are stored; removed devices lose their entries, sealed keyrings, and sessions; removed holders are deleted; approvals in progress are dropped; every session but the caller’s is no longer open |

```text
POST /notebook/key
  { "kid": 2, "lists": 11, "proofHash": "<32 bytes, the new key's proof, hashed>",
    "devices":       [ { "id", "card", "keyring" }, … ],     kept, sealed under kid 3
    "holders":       [ { "id", "card", "keyring" }, … ],     kept, sealed under kid 3
    "newHolders":    [ <a holder in full>, … ],              sealed under kid 3
    "removeDevices": [ "<uuid>", … ],
    "removeHolders": [ "<uuid>", … ] }
  → { "kid": 3, "lists": 12 }
```

Any of the five lists may be left out when it is empty. An id named twice, in one list or across
“kept” and “removed,” is a malformed request. The whole change is applied or none of it is: a
refusal leaves `kid`, the version, and both lists exactly as they were. Of two devices changing
the key at once, one is answered, and the other finds its session no longer open.

### Records

| Request | From | The service checks | Then |
|---|---|---|---|
| `GET /rows?since=<rev>` | open | nothing more | Rows with a later `rev`, in order, a cursor for the next call, and whether there are more. With `old=1`, the rows still under an older `kid`, for resealing |
| `POST /rows` with rows to put, each with the `rev` the device last saw for that id (0 for a new one), and ids to remove, each with its `rev` | open | every row’s `kid` is the current one, or the whole request is refused as “old key”; then, row by row: `v` is 1; `id` is 1 to 64 printable ASCII characters; the two times are in the format’s form; the nonce is 12 bytes; the ciphertext is a multiple of 256 bytes plus 16, and at most 1,048,592; the `rev` given is the row’s current one, or that row is answered with “conflict” and the row as it stands | Each accepted row gets the next `rev`. A removed row is gone. A device that gets “conflict” opens the row it was sent, merges as the format says, and pushes again |

```text
GET /rows?since=4180            (and &old=1 for the rows still under an older kid)
  → { "kid": 2, "rows": [ <a row, as under “A record on the service”>, … ],
      "next": 4182, "more": false }

POST /rows
  { "put":    [ { "v": 1, "id", "rev": <the rev last seen, 0 for a new row>, "modified",
                  "deletedAt": "<a trash record's only>", "kid", "nonce", "ct" }, … ],
    "remove": [ { "id", "rev": <the rev last seen> }, … ] }
  → { "kid": 2, "rev": 4185,
      "put":    [ { "id", "rev": 4184 }                        stored, with its new rev
                  { "id", "refused": "<a check, below>" }      not stored
                  { "id", "conflict": "changed", "row": <the row as it stands> }
                  { "id", "conflict": "gone" } ],
      "remove": [ { "id", "removed": true }
                  { "id", "conflict": "changed", "row": <the row as it stands> } ] }
```

- **Reading.** `since` is the `next` of the last page, or 0 (or left out) for everything. A page’s
  rows are in `rev` order; `next` is the last one’s `rev`, and `more` says whether to ask again.
  When no row is later, `rows` is empty and `next` is `since`. A row is answered exactly as it was
  pushed, with its `rev`; **`deletedAt` is left out of a row that has none**, never sent as null.
- **Writing, the whole request.** Refused as a whole: a row whose `kid` isn’t the current one
  (`old_key`, and no row of the request is stored); a `kid` that isn’t a whole number of 1 or more,
  a `put` or `remove` that isn’t a list, an item that isn’t an object, a `remove` item whose `id`
  or `rev` isn’t in form, or one id named twice in the request (`bad_request`); more than 500 items
  (`too_large` with `what: "rows"` and `limit: 500`); and, once every row has been decided, a push
  that would take the account past its ceiling (`too_large` with `what: "account"`, below).
- **Writing, row by row.** Every other check is answered for that row alone, in the answer’s `put`
  and `remove`, in the request’s order, and a row that fails never holds back the rows beside it.
  `refused` names the first check that failed, in this order: `v`, `id`, `modified`, `deletedAt`,
  `nonce`, `ct` (not base64url, or not a multiple of 256 bytes plus 16), `too_large` (more than
  1,048,592 bytes), `rev` (not a whole number of 0 or more).
- **Conflicts.** A row is stored when its `rev` is the one the service holds (0 for an id it
  doesn’t have). Otherwise it is `"conflict": "changed"` with the row as it stands, or
  `"conflict": "gone"` when the service has no such row any more (it was removed). A conflict
  changes nothing. When a request’s conflicts would carry more than a page of ciphertext, the rows
  past that are answered without `row`, and the device pulls.
- **Removing.** A row is removed when the `rev` given is its current one. One already gone is
  answered `"removed": true`, since that is what was asked. A removal takes a revision too, though
  no row carries it, so `rev` numbers may skip.
- **Revisions** go up by one for each stored row, in the request’s order, and the answer’s `rev`
  is the account’s last. Two pushes at once never share one.
- **The account’s ceiling** (BVJ, 2026-11-26; Audit 9, SV9-1 and SEC9-3). An account holds at
  most **100,000 rows** and **100,000,000 bytes** of sealed record (100 MB, in decimal megabytes).
  A row’s bytes are its `ct` as bytes, tag included (the length base64url spells), so a row of the
  smallest padded record counts 272 and one of the largest 1,048,592; its nonce, id, and times are
  not counted. A trash record’s row counts as any row does, until it is removed. The service keeps
  both counts with the account and moves them in the same step that stores a push: a new row adds
  itself, a row put again adds the difference in its size, and a removal takes its row away.
  **A push that would end past either count, having grown it, is refused whole**, after its rows
  are decided and before any is stored: status 413,
  `{ "error": "too_large", "what": "account", "limits": { "rows": 100000, "bytes": 100000000 } }`,
  with no answer for each row. Nothing of it is stored and no revision moves. **A push that
  shrinks the account or keeps it the same is never refused for the ceiling**, even one already
  past it, so a client can always remove rows, and put a row again at no greater size. Two pushes
  at once can’t both pass it: the one that read the counts first finds the revision moved, and is
  checked again. **What a client does**: keep every change on the device; stop sending rows for a
  while, since the same push would be refused again (the website waits an hour, and tries at once
  when its reader asks); keep pulling; and tell the reader their account is full and their changes
  are kept on the device.
- **A device’s cursor after its own push** (step 4g, 2026-11-24; what the website does, and nothing
  the service asks). A row a device stored comes back in its next pull, since its `rev` is past the
  cursor. A device may step its cursor over the rows it just stored **only when their revisions
  are exactly the next ones after its cursor**: a revision is one row’s alone, so nothing else was
  written between. If even one is out of place (another device’s row or removal took a revision
  meanwhile), it leaves the cursor where it was and pulls. It never takes the answer’s `rev` as its
  cursor, which would pass over another device’s rows.
- **`deletedAt` in a request** may be left out or null for a record that isn’t trash; the service
  stores none and answers none. The service doesn’t check that a row with a `deletedAt` is a trash
  record’s: it can’t see a record’s kind. The device that opens the row does (“Opening”).

### Approvals

| Request | From | The service checks | Then |
|---|---|---|---|
| `POST /approvals` with the approval’s id, the device’s id, platform, model, both public keys, and the MAC | signed in, not open | the account has a notebook; the id is 32 hex characters and unused; the device id has no entry; a small limit on approvals in progress | Kept for ten minutes |
| `GET /approvals/<id>` | signed in | nothing more | The request, when it was made and how the session that made it signed in, and the grant if there is one |
| `POST /approvals/<id>/grant` with `kid`, the card, `enc`, the ciphertext, and the MAC | open | the approval exists, is in time, and has no grant; `kid` is current | The grant is kept, with the device it came from |
| `POST /approvals/<id>/accept` with `kid` and the key proof | the session that made the request | a grant exists; `kid` is current and is the grant’s; the proof; the device id has no entry | The device is listed, with the grant’s card and keyring, as added by the granting device. The version moves. The session is open. The approval is deleted |

The service can’t check either MAC. It keeps them for the two devices, which can.

```text
POST /approvals
  { "id": "<32 hex>", "device": "<uuid>", "platform": "ios", "model": "iPhone 15",
    "public": "<65 bytes>", "sign": "<65 bytes>", "mac": "<32 bytes>" }
  → { "id": "<32 hex>", "expires": "<time, ten minutes on>" }

GET /approvals/<32 hex>
  → { "approval": { "id", "device", "platform", "model", "public", "sign", "mac",
                    "created": "<time>", "through": "passkey" or null, "expires",
                    "grant": null
                          or { "kid", "card": { "nonce", "ct" }, "keyring": { "enc", "ct" },
                               "mac", "by": "<the granting device's id>" } } }

POST /approvals/<32 hex>/grant
  { "kid": 2, "card": { "nonce", "ct" }, "keyring": { "enc", "ct" }, "mac": "<32 bytes>" }
  → { "id": "<32 hex>" }

POST /approvals/<32 hex>/accept     { "kid": 2, "proof": "<32 bytes>" }
  → { "kid": 2, "lists": 13, "session": { "open": true, "device": "<uuid>" } }
```

- **`platform`** is 1 to 16 characters and **`model`** 1 to 64, with no control character in
  either (a model is one of the request’s “lines”). Their values are the device’s to choose, as
  under “Device keys and device cards.”
- **The limit is 3 in progress for one account.** A fourth is `too_many` until one runs out, is
  accepted, or is dropped by a change of key.
- **An approval belongs to its account.** A session of another account is told `gone` for the same
  id, as it is for one that ran out or never was.
- **A second grant is `exists`.** Of two devices granting at once, one is answered.
- **`created`** is when the request was made, and **`through`** the `kind` of the way in of the
  session that made it (`passkey`, `apple`, `google`; on the preview, also `preview`), or `null`
  once that session has ended. The approving device shows both, against the answer’s `time`, so a
  reader can tell a request they didn’t make (Audit 9, SEC9-1). Neither is under the MAC: the
  service could misstate them, as it could leave a request out, and the code still guards the keys.
- **Accept is for the session that asked**, by its token and nothing in the request. Any other is
  refused by the rule `requester`; one sent before there is a grant, by the rule `no_grant`.

### Waiting seven days

A session that has proved the notebook’s key may delete the account at once. One that is signed in
and no more may only *ask*, and what it asks waits seven days, where every device of the reader’s
can see it and any device with the key can cancel it (under “Deleting the account” and “When a
reader loses every device”). An account has at most one request waiting.

| Request | From | The service checks | Then |
|---|---|---|---|
| `DELETE /account` | open | Apple’s refresh tokens are revoked first, if the account has any | Everything is deleted at once (under “Deleting the account”) |
| `DELETE /account` | signed in, on an account with no notebook | the same | The same: everything is deleted at once |
| `DELETE /account?platform=<kind>` | signed in, not open, on an account with a notebook | `platform`; none is already waiting | A request to delete is recorded: when, from what kind of device, through which kind of way in, and when it falls due, seven days on. Nothing else changes |
| `POST /notebook/replace` with `platform` | signed in, not open | the account has a notebook; the session is not open; `platform`; none is already waiting | A request to replace is recorded the same way. When it is carried out the service deletes the notebook’s records, keys, lists, and approvals, keeps the account and its ways in, and `POST /notebook` works again |
| `DELETE /waiting` | open, or the session that made the request | a request is waiting | It is canceled |

```text
DELETE /account                       (open, or no notebook)
  → { "deleted": true }

DELETE /account?platform=ios          (signed in, not open)
  → { "deleted": false,
      "waiting": { "what": "delete", "asked": "<time>", "due": "<time, seven days on>",
                   "platform": "ios", "through": "apple", "mine": true } }

POST /notebook/replace   { "platform": "web" }
  → { "waiting": { "what": "replace", "asked": "<time>", "due": "<time, seven days on>",
                   "platform": "web", "through": "google", "mine": true } }

DELETE /waiting
  → { "canceled": "delete" or "replace" }
```

- **`platform`** is 1 to 16 characters with no control character: the kind of device, in the
  device’s own word, as in an approval (`ios`, `android`, `web`). On `DELETE /account` it travels
  in the address, since not every HTTP client sends a body with `DELETE`; it is read only when the
  request has to wait. **A device that isn’t open always sends it.** A request that must wait and
  has none is `bad_request` with `field: "platform"`.
- **`through`** is the kind of the way in the asking session came through (`apple`, `google`,
  `passkey`; on the preview, also `preview`), which the service knows for itself, or `null` if
  that way in was removed since. With `platform` it is “from what kind of device”: the one is what
  the device said of itself, the other what the service saw.
- **`due` is `asked` plus exactly seven days.** The service carries out what is due once an hour,
  so a request is carried out within about an hour after `due`, later if Apple can’t be reached.
  **Until it is carried out it can be canceled**, a minute before `due` or twenty minutes after.
  Nothing is ever carried out before `due`.
- **While a request waits, nothing else changes.** Every device syncs, joins, and changes the key
  as before, and the request outlives the session that made it.
- **A second request while one waits is `exists` with `what: "waiting"`**, whichever kind either
  is and whichever session asks. Of two sent at once, one is recorded.
- **Canceling is for a session with the key, and for the session that asked.** Any other session
  without the key is `not_open`. Where none is waiting the answer is `gone` with
  `what: "waiting"`.
- **`POST /notebook/replace` from an open session** is `not_allowed` by the rule `already_open`,
  and on an account with no notebook `no_notebook`, each whatever it sent.
- **Deleting at once is one step.** The account goes only if the session is still open as the
  account is deleted. A session that was open when it asked and was closed while it was being
  answered (a change of key a moment before) is told `not_open`, and its request is never
  quietly turned into one that waits.
- **Apple first.** Before an account is deleted, at once or when due, each of Apple’s refresh
  tokens for its ways in is revoked. If Apple can’t be reached the account stays whole:
  `DELETE /account` answers `provider`, and a request that is due is tried again each hour. A
  request to replace revokes nothing, since the ways in stay.
- **After a deletion** every session of the account answers `sign_in`. The same Apple or Google
  account then signs in to a new, empty account (`created: true`); a passkey that was the
  account’s is `passkey_refused` with `reason: "unknown"`.
- **After a replacement** the account has no notebook: `notebook` is null, `kid` is 0, the lists’
  version has moved, `replaced` says when, and every session is signed in and no more. Each
  session’s proof is forgotten with the key it was for, so a device that proved the old notebook’s
  first key is not open on the new one’s. The next `POST /notebook` sets up as a first device does.

### The spare key

**Built in step SK3 (2026-12-13).** Everything in this subsection is draft 3’s (“Still open,” 94
to 110, whose picks BVJ took on 2026-11-29 and 2026-11-30, and BDR answered on 2026-11-29) with
step SK2’s sentences (111 to 122), and the service does all of it. **Where building it had to
decide something these words didn’t, the sentence is marked “(step SK3)” and has a number under
“Still open,” 123 to 130, with a pick. BVJ took all eight on 2026-12-13, 129 with a change, and
BDR said yes to all eight on 2026-12-14.** **Every change the spare
key makes to a request written elsewhere in this section is said here and nowhere else.** It is
one request, one kind of
holder, and the members and words listed at its end.

**The service key, and whether a session is new, in `GET /account`:**

```text
GET /account
  → { …,
      "session": { "open": true, "device": "<uuid>" or null, "expires": "<time>",
                   "new": null or "<the time it stops being new to the notebook>" },
      "serviceKey": null or { "sk": 1, "public": "<65 bytes>" } }
```

- **`serviceKey`** is the service’s current key (under “The service’s holder”): the one a device
  seals a service’s holder’s record to, today. It is `null` where the deployment holds none;
  there a notebook can’t be at the default, and a service’s holder in any request is refused by
  the rule `service_key`. Every deployment answers the member, `null` or not. (Step SK3; 123.)
  “Holds none” is exact: it names no current `sk`, or has no secret for it, or has no public
  half for it that is a point. A deployment whose secret is not a private key, or not its
  public half’s own, still names the key here, and answers `error` (500) to each request that
  would use it: the fault is the deployment’s, and no device can mend it.
- **`session.new`** is `null`, or the time until which this session is new to the notebook (under
  “A session new to the notebook”). It is `null` for a session that isn’t open.

**A holder of kind `service`**, wherever a request carries a holder in full:

```text
{ "id": "<uuid>", "kind": "service", "sk": 1,
  "record": { "enc": "<65 bytes>", "ct": "<17 to 4,096 bytes>" },
  "card": { "nonce", "ct" }, "keyring": { "enc", "ct" } }
```

It has no `credential`, and its `record` is an HPKE seal, where a recovery or passkey holder’s is
`{ "nonce", "ct" }`. (Step SK3; 124.) `sk` is this kind’s alone: a holder of another kind that
carries one is `bad_request`, as a `credential` on any kind but `passkey` is, and so is a
service’s holder with none, or with one that isn’t a whole number of 1 or more. **A new
service’s holder always has a new id**, also when it takes a dead one’s place: in
`POST /holders` an id the notebook already has is `exists` with `what: "holder"`, which is
checked before anything about the kind, and a change of key refuses a repeated id as it always
has. Each request that takes one makes the four checks under “The service’s
holder” before it stores anything:

| Request | What changes |
|---|---|
| `POST /notebook` | `holders` may hold one of kind `service`, which by itself is “at least one holder.” More than one is refused by the rule `one_service`. The four checks are made against the request’s `proofHash`, with `kid` 1 |
| `POST /holders` | Kind `service` is how the option is turned off. It is refused `exists` with `what: "service"` if the notebook has a service’s holder that isn’t dead; a dead one is replaced by the new one in the same step. The four checks are made against the stored hash and the current `kid` |
| `POST /notebook/key` | **A kept service’s holder’s new keyring is checked** (all four checks: the stored record under the key it names, then the new keyring against the request’s `proofHash` and the next `kid`), so a change of key that would leave the spare key unable to open the new key is refused whole. **A kept holder that is dead is stored unchecked**, since the service can’t open its record (“Still open,” 114). **Naming the service’s holder in `removeHolders` is how the option is turned on.** `newHolders` may hold one of kind `service`, checked as at setup (against the request’s `proofHash` and the next `kid`). At most one service’s holder remains, **and a dead one counts as one here** (step SK3; 124): a change of key that brings a new one names the dead one in `removeHolders`, or is refused `one_service` |
| `GET /holders` | A service’s holder is answered as `{ "id", "kind": "service", "sk": 1, "dead": false }`, with no record and no keyring: no device can open either |
| `GET /devices` | A service’s holder is answered as `{ "id", "kind": "service", "sk", "dead", "card", "added", "by" }`. A device’s `how` may be `service`. The answer gains `handed` (below) |
| `POST /devices` | Naming the service’s holder as `holder` lists the device as added by `service`. Nothing else is checked: the proof shows the key, as it does for a device that came in through any holder |
| `GET /sign-in` | `ways` is answered with Apple and Google first, then the passkey (BVJ, 2026-11-26), each only where it is on |

- **`dead`** is true when the deployment holds no secret for the `sk` a holder’s record is sealed
  to (under “The service’s holder,” “If a secret is lost”). A dead holder hands nothing over, and
  wherever a rule asks whether the notebook has the service’s holder, a dead one counts as none.
  (Step SK3; 124.) **It is still a holder on the list**: it counts toward the list’s room, toward
  “at most one service’s holder” at a change of key, and toward `holder_needed`, so a notebook
  whose only holder is dead is not refused a change of key for having none. It can’t be the
  only holder at setup, where a holder whose `sk` isn’t the current key is refused.
- **A refused holder** is `not_allowed`: by the rule `service_key` when its `sk` isn’t the current
  one (the body carries `serviceKey`, so the device can seal again without another request), and
  by the rule `service_holder` when a check fails, with `check`, its number from 1 to 4. Either
  way nothing of the request is stored.

**Handing over the keyring:**

| Request | From | The service checks | Then |
|---|---|---|---|
| `POST /keyring/service` with the device’s id, its device key’s public half, its platform, and perhaps the token of the session the device last had | signed in, not open | the account has a notebook; the session signed in no more than ten minutes ago; the body’s form, and that `public` is a point; the notebook has a service’s holder that isn’t dead; the device id has no entry; the session has asked for no other device id | The service opens its holder, seals the keyring to that public key, records the hand-over, and answers. The session is not open until it joins |

```text
POST /keyring/service   { "device": "<uuid>", "public": "<65 bytes>", "platform": "web",
                          "was": "<the token of the session this device last had>" }
  → { "holder": "<the service's holder's id>",
      "keyring": { "kid": 2, "enc": "<65 bytes>", "ct": "<bytes>" } }
```

- **The checks run in the table’s order**, the session first, as everywhere. An open session is
  refused by the rule `already_open`: a device that has the key has no spare key to ask for. An
  account with no notebook is `no_notebook`. A sign-in more than ten minutes old is refused by the
  rule `fresh_sign_in`: the device signs its reader in again. No live service’s holder is `gone`
  with `what: "holder"`. A device id that has an entry is `exists` with `what: "device"`. A
  second device id from one session is refused by the rule `one_device`. **Only an answered
  request counts as the session’s one device** (the iOS app’s answer on draft 3; “Still open,”
  116): a device that kept its id and lost its keyring asks under that id, is told `exists`,
  makes a new id, and asks again, and the second request is answered. An open session that is
  refused `already_open` signs its entry out and signs in again (under “By the spare key”).
- **As built** (step SK3; 125). The three checks of the session come before the body is read, so
  a session that is open, has no notebook, or signed in too long ago is told so whatever it
  sent. **`public` must be a point on the curve**, like every public key a client is given: one
  that isn’t is `bad_request` with `field: "public"`. **The service makes all four checks of
  its own stored holder** before it seals anything, against the hash and the `kid` it holds. A
  stored holder passed them when it was written and at every change of key since, so one that
  fails now is the service’s fault: the answer is `error` (500), nothing is handed over, and
  nothing is recorded. The request is counted under the general limit by address (“How often a
  client may ask”) and has no limit of its own.
- **Ten minutes, counted from the sign-in that made the session.** A session that is signed in
  and no more lasts 30 days, and a token kept that long (by a phone that signed in on the website
  only to cancel a request, say) should not be able to fetch a key weeks later. A device asks
  within seconds of signing in.
- **`platform`** is 1 to 16 characters with no control character, the device’s own word, as in an
  approval. It is kept with the record of the hand-over.
- **`was`** may be left out. It is the 43 characters of the token of the last session this
  device had that had opened the notebook (under “A session new to the notebook”). If it names a
  session the service remembers for this account, the service notes that beside the asking
  session, and **when the asking session opens the notebook (`POST /devices`), it takes the
  remembered one’s standing, and only then is the remembered one forgotten** (the Android app’s
  answer on draft 3; “Still open,” 120). A session that asks and never joins changes nothing, so
  a later session of the same device can name the same remembered one. One that names nothing
  is ignored and the request goes on, so a guess learns
  nothing. It is never a way in: the session that sends it has already signed in.
- **Asking again is answered again**, for the same device id and public key, since the first
  answer may never have arrived. It writes nothing new. (Step SK3; 125.) **The service keeps the
  device id it answered and not the public key**, so what it holds a session to is the id: a
  repeat under the same id is answered again whatever `public` it carries, sealed to the key
  that request sends. It adds no line to the record of hand-overs, and its `was` is not read.
- **The keyring is sealed for this answer** with HPKE to `public`, as any sealed keyring is, and
  carries the `kid` it was current at. If the key changes between the hand-over and the join,
  `POST /devices` answers `old_key`, and the device asks again.
- **There is no count by account**, on purpose. One hand-over is all a stolen sign-in needs, so a
  count would stop nothing, and anyone with a stolen sign-in could use the count up and keep the
  reader’s own new device out. What bounds it is the limit by address on beginning a sign-in,
  the ten minutes, and one device for a session. What tells the reader is the record below.

**The record of hand-overs, in `GET /devices`:**

```text
GET /devices
  → { …, "handed": [ { "device": "<uuid>", "when": "<time>", "through": "google",
                       "platform": "web" }, … ] }
```

The 20 newest for the account, oldest first, each kept for at most 90 days (under “The record of
hand-overs”). `through` is the kind of the way in the session came through (`apple`, `google`,
`passkey`; on the preview, also `preview`), as the service saw it. `device` may be an id that is
on the device list, or one that never joined or has since left. The hourly run deletes what is
older than 90 days. (Step SK3; 125, 129.) **Every deployment answers `handed`**, an empty list
where there is none. **`through` may be `null`**: the way in was removed between the sign-in and
the request, which is rare, and a client says “signed in” with no provider. A hand-over is
recorded in the same step as the answer, so there is none without an answer and no answer
without one. **Replacing the notebook keeps the record** (BVJ, 2026-12-13; 129). A reader who
keeps the default never needs to replace a notebook, since signing in gets the key back, so a
replacement there is likely someone else’s doing, which is when the warning matters most. The
next notebook’s devices read the old lines with their list, each with a `when` earlier than the
account’s `replaced.when`. **Such a line is usually for a device id that is on no list now, and
not always** (corrected 2026-12-14; this paragraph first said “each”). A device keeps its id for
as long as it keeps its keys (“Device keys and device cards”), so one that was handed the
keyring, kept its keys through the replacement, and then sets up or joins the next notebook is
on the list under the same id, with its old line still in `handed`. **A client chooses its
words for a line by whether its `device` is on the device list, never by the line’s date
alone.** By the rule above (118) a device of the next notebook lists these lines and doesn’t
announce them, since each is earlier than its own entry. Only deleting the account removes the record.

**A session new to the notebook** (BVJ, 2026-11-29; “Still open,” 101). The service
keeps, for each session, when it first became open on the account’s notebook, and whether it is
one of the three kinds that are never new. For 90 days after a session ends it keeps the hash of
its token, the entry it was attached to, and its standing, in two cases: the session ran out, or
a session that is new removed its device while it wasn’t new itself. While the notebook has a
service’s holder that isn’t dead, a session that is new is refused, by the rule `new_session`
with `until` (the time it stops being new), when it sends:

| Request | From a session that is new |
|---|---|
| `POST /notebook/key` that names the service’s holder in `removeHolders`, or that carries any holder in `newHolders` | refused: the first turns the option on, and the second adds a holder (the iOS app’s answer on draft 3; “Still open,” 119). Any other change of key is allowed |
| `POST /holders` | refused |
| `POST /ways/passkey/options`, `POST /ways/passkey`, `POST /ways/apple`, `POST /ways/google`, `DELETE /ways/<id>` | refused |
| `POST /approvals/<id>/grant` | refused |
| `DELETE /account` | **not refused: it waits**, as from a session that isn’t open. It carries `platform`, is recorded, and falls due in seven days (under “Waiting seven days”). Without `platform` it is `bad_request` |

Everything else an open session may send, a new one may: `GET /rows`, `POST /rows`,
`GET /devices`, `PUT` and `DELETE /devices/<id>` for its own device, a change of key that
removes a device, and `DELETE /waiting`. The session is checked before the body, so
`new_session` comes before any fault in what was sent, but for `POST /notebook/key`, whose body
says whether the rule applies. (Step SK3; 126.) **There it comes after the body’s form,
`old_key`, and `lists_changed`, and before every other rule** (`every_device`, `every_holder`,
`keep_own_device`, `holder_needed`, and the rest), so a session that is new learns that it
must wait before it is told what else was wrong with a request it may not make.
**A session is marked as never new** when it sets the notebook up, when it accepts an approval,
when it becomes open on a notebook that has no live service’s holder, and, with every other
session then open, when a service’s holder is added. A replaced notebook forgets all of it, as
it forgets every proof.

**As built** (step SK3; 127). **“No live service’s holder” means what `dead` means**: a session
that opens the notebook while its service’s holder is dead is marked as never new, and stays so
if the lost secret is set again; and while a holder is dead no session is new, since
`session.new` is asked only while there is a live one. **At a change of key**, the session
that makes it is marked as never new when the change leaves no live service’s holder, or when
it brings one in `newHolders`; every other session proves the new key afterward and is marked,
or not, by what the notebook has at that moment. **`session.new` is `null` whenever no rule
would refuse the session**: it isn’t open, or the notebook has no live service’s holder, or
its seven days are up, or it is one that is never new. **A session that was open before the
service knew the rule** (every session on the preview on the day step SK3 was deployed) is one
that is never new, since no notebook had a service’s holder then.

**A session that is new attaches only to its own entry.** While the notebook has a live
service’s holder, `POST /session/proof` from a session that is new, or that has not yet been
open on this notebook, is accepted only for one of three device ids: the one the session is
already attached to; the one it was handed the keyring for; or the one that a remembered session
it names was attached to. Any other is refused by the rule `own_entry`, after the proof is
checked. A device so refused makes a new device id and joins through the spare key.
`POST /session/proof` takes `was` for this, with the same meaning as in `POST /keyring/service`.
Here the session opens the notebook in the same request, so an accepted proof is the moment it
takes the remembered session’s entry and standing, and the remembered one is forgotten.
(Step SK3; 128.) **`own_entry` is checked after the proof and before `gone`**, so a session
that may attach only to its own entry learns nothing about which other device ids have
entries. **A session that named a remembered one when it asked for the keyring need not name
it again**: a proof with no `was` uses the one noted then, and a `was` in the proof takes its
place. **A `was` that isn’t 43 characters of base64url is `bad_request`** in both requests; one
that is well formed and names nothing is ignored, as above. **`POST /devices` takes no `was`**:
it acts on the one the session named when it asked.

```text
POST /session/proof   { "device": "<uuid>", "kid": 2, "proof": "<32 bytes>",
                        "was": "<the token of the last session this device had that opened the notebook>" }
```

**What a change of key does to the sessions it removes** depends on who makes it. From a session
that isn’t new, each removed device’s sessions are deleted, as today, and so is every remembered
session of that entry. From a session that is new, a removed session that isn’t new is ended and
remembered, and one that is new is deleted. `DELETE /devices/<id>` and `DELETE /session` forget
the sessions they end.

**What is remembered, and when it is forgotten, as built** (step SK3; 129). A session that runs
out is remembered only if it had opened the notebook and was attached to an entry; one that
signed in and never opened it leaves nothing. It is remembered from the moment it ran out, by
the hourly run or by the next request that looks for it, whichever comes first, so a device is
never new only because the run hadn’t come round. **`DELETE /devices/<id>` forgets every
remembered session of that entry, whoever sends it**: a device may only remove its own entry
this way, so it is a reader signing a device out. **Replacing the notebook forgets every
remembered session of the account**, and every session’s standing and what it asked for. **It
does not forget the record of hand-overs** (BVJ, 2026-12-13; above). A remembered session gives
its standing once: of two sessions that name it, the first to open the notebook takes it.

**The new words.** `not_allowed` gains the rules `service_key` (with `serviceKey`),
`service_holder` (with `check`), `one_service`, `fresh_sign_in`, `one_device`, `new_session`
(with `until`), and `own_entry`; `already_open` now also refuses `POST /keyring/service` from an
open session. `exists` may carry `what: "service"`. A holder’s `kind` and a device’s `how` may be
`service`. Two requests may carry `was`. The answers gain `serviceKey`, `session.new`, `sk`,
`dead`, and `handed`. A client built to “a client ignores a member of an answer that it doesn’t
know” reads the new members already; **a client that meets a holder `kind` or a device `how` it
doesn’t know shows it as unknown and changes nothing because of it**, which every client should
do from now on. At a change of key it keeps such a holder if its card opens, and seals the new
keyring to the card’s `public`, as for a holder it knows. **It doesn’t turn the option on or
switch to “this device only” while such a holder is on the list, and “keeps” means it never
removes one by itself** (the Android app’s answer on draft 3; under “The spare key, and
‘End-to-end encryption,’” “How a device reads the holder list”; “Still open,” 121). The vectors
hold both halves: `holderCard`’s `reseal`, and `holderList`.

### A notice from the service

**Built in the service on 2026-12-15** (the second step under “What is left,” at this
subsection’s end; migration `0006`). It is the design BVJ took on 2026-12-14 as nine picks
(“Still open,” 139 to 147), with the sentences under “The words of each”; each was for BDR to
confirm (`STUDY-DESK-FOR-THE-APPS.md`, ask 38), and BDR had answered none when it was built, so
it is built to the picks as BVJ took them. BDR said yes to all nine afterward, as written
(2026-12-15). **Where building it had to decide something the
design didn’t, the sentence is marked “(as built)” and has a number under “Still open,” 148 to
155, with a pick. BVJ took all eight as written on 2026-12-15, and BDR said yes to all eight as
written on 2026-12-16 (ask 39).** It rests on Fable’s research on the lawyer
questions (`STUDY-DESK-LEGAL-RESEARCH.md`, questions 8, 9, 15, and 18; research, not legal
advice). **Every change the notice makes to a request written elsewhere in this section is said
here and nowhere else**: two members in `GET /account`, one request, one refusal, and one more
thing the hourly run sweeps.

**What is built, and what isn’t.** The service answers `notices` and `suspended`, takes
`POST /notices/shown`, refuses a suspended account, and sweeps; and the script that writes a
notice exists. **The website reads a notice (the third step, 2026-12-16)**: its connector stops
on `suspended` in the notice’s words, its account page shows each notice and marks it shown, and
a reading page says one is waiting; where that step read something the design didn’t say, the
sentence below is marked “the website, as built” and has a number under “Still open,” 156 to
159. **The pages promise it since the fourth step, 2026-12-16** (“What the pages will say”: each
sentence is BVJ’s to take, and the step’s pull request lists them). **No app reads one yet**: each
app’s sheet is what is left (“What is left,” 5). No notice has been written anywhere but in a
test.

**Why.** An account keeps no name and no email address, so LIT Bible has no way to tell one
reader anything. Four messages need one:

| `kind` | What it tells a reader | Written to | The research |
|---|---|---|---|
| `policy` | The Terms of Use or the privacy policy change on a date | every account | 8 (BVJ’s C, 2026-11-30) |
| `demand` | A court or a government has demanded this account’s information | one account | 15 |
| `suspended` | This account is suspended, and why | one account | 9 |
| `breach` | Someone got into the service | every account, or the ones it reached | 18 |

The shape starts from the apps’ (BDR, 2026-11-30, for both apps: a list of notices in
`GET /account`, and a request that says one was shown; `STUDY-DESK-FOR-THE-APPS.md`, the entry
“BDR confirms the legal research’s points,” point 7, and each app’s note under it, “4. The
notice”). Where this goes past what the apps wrote, it says so, and each such place is a pick
(139 to 147).

#### What a notice is

A notice is a few plain fields, which the service keeps and LIT Bible can read (139).

| Member | What it is |
|---|---|
| `id` | A UUID, made when the notice is written and never used again |
| `kind` | `policy`, `demand`, `suspended`, or `breach` |
| `text` | The finished words: 1 to 1,000 characters of plain text. A line feed begins a new paragraph; there is no other control character and no markup |
| `link` | `null`, or a path on `litbible.net`: 1 to 200 characters, the first a `/`, of ASCII letters, digits, and `/`, `-`, `_`, `.`, and `#` |
| `posted` | When it was written, a time: the database’s own clock at the moment the script wrote it (as built; 150) |
| `effective` | A `policy` notice’s alone: the day the change takes effect, as `YYYY-MM-DD`. `null` on every other kind |
| `significant` | A `policy` notice’s alone: `true` where the change is one that an app store’s law calls significant (ask 25.2), so that an app can do what its store asks without a release of its own (the iOS app’s ask). `false` on every other kind |
| `ref` | A notice to one account’s alone: a reference its reader can quote when they write to us, as `3F9A-27C1` (the first eight hexadecimal digits of `id`, in capitals). `null` on a notice to every account |
| `shown` | `null`, or the time one of the account’s devices first said it was shown (under “Saying it was shown”) |

A notice is answered with its members in the table’s order. Beside those the service keeps two
things that no client is answered: **which account the notice is for, or that it is for every
account**; and, for a notice to every account, **the time before which an account must have
been made to be offered it**. A `policy` notice’s is the start of its `effective` day, since an
account made later agreed to the terms as changed (the Android app’s ask: “none that was already
in effect when the account was made”). Any other’s is `posted`. **The start of the day is 00:00
UTC, and the time is never earlier than `posted`** (as built; 150): a policy written on or after
its day, as one that changes at once is, is offered to the accounts made before it was written.
**“Made before” means earlier**: an account made at that very millisecond isn’t offered it.

- **The words are finished when they are written**, so that no notice waits for an app’s release
  (both apps’ ask). A client shows `text` as text. It never reads it as HTML or as Markdown, and
  it makes nothing inside it a link.
- **A notice opens one address at most, and only on `litbible.net`.** `link` is a path, so no
  other site can be named at all, where the apps’ shape had a whole address that a client would
  refuse. A client opens `https://litbible.net` followed by it. **A link never holds two
  slashes together** (as built; 153), so a client that resolved one as a browser resolves an
  address would still stay on `litbible.net`.
- **A notice asks a reader for nothing.** A client shows a notice’s words, its link, and one
  button, and never a field, a code, or a sign-in beside them. These three limits exist because a
  notice is words from the service shown inside the product, and whoever could write to the
  service’s database could write one (under “Who writes one”).
- **Nothing personal is in one.** The service holds no name, no email address, and no address a
  request came from, and none is written into a notice. A `demand` notice names the demand (its
  kind, who issued it, its date, and its number) and never a person.
- **A kind that a client doesn’t know is shown as a plain notice**: its words, its link, and one
  button. So a later kind needs no release either.
- **Characters are counted as everywhere in the interface** (UTF-16 code units; “How values are
  spelled”).

**How long each thing is kept.**

- **A notice to one account**: until 90 days after it is marked shown, when the hourly run
  deletes it (90 days to the millisecond, at the next run). One that is never shown stays for as
  long as the account does. A `suspended` notice stays for as long as the account is suspended,
  shown or not, and goes when the suspension is lifted. Ninety days is the number the record of
  hand-overs already uses.
- **A notice to every account**: until BVJ removes it. It names no one, and its words are on a
  public page as well.
- **That an account was shown a notice to every account, and when**: until the account is
  deleted, or the notice is removed. For a `policy` notice this is the record that a reader was
  shown a change before it bound them, which the research’s questions 4 and 8 say is ours to
  show.
- **Deleting an account deletes every notice to it and every mark of its**, with everything else
  (“Deleting the account”), however the account goes: at once, when a request to delete falls
  due, or by the sweep of accounts never set up. A replaced notebook keeps them: the account
  stays, and so does what it was told. The database’s backup history holds them for up to 30
  days, as it holds the rest.

**“What the service holds” has the three lines this adds**: a notice, the mark that an account
was shown a notice to every account, and whether an account is suspended. `/privacy` says them
since 2026-12-16 (under “What the pages will say,” 4).

#### How a client gets it

`GET /account` gains two members, after `serviceKey` (140):

```text
GET /account
  → { …,
      "notices": [ { "id": "<uuid>", "kind": "policy", "text": "…", "link": "/privacy/",
                     "posted": "<time>", "effective": "2027-03-12", "significant": false,
                     "ref": null, "shown": null } ],
      "suspended": null or "<the time the account was suspended>" }
```

- **`notices` is always an array**, oldest first, and empty where there is nothing to list. It
  holds each notice to this account, and each notice to every account that this account is old
  enough to be offered, **that hasn’t been marked shown, or was marked less than 90 days ago**.
  A `suspended` notice is listed for as long as the account is suspended. Two notices written at
  the same moment are listed in the order of their ids, so the order never differs between two
  answers.
- **Every signed-in session of the account is answered it**, open or not, as each is answered
  `waiting`. **A `demand` notice is the exception: it is listed only for an open session.** A
  session that is signed in and no more may be a stolen sign-in, and with “End-to-end
  encryption” on such a session reads nothing else of the reader’s. On an account with no
  notebook no session can be open, so there every signed-in session is listed it. A session
  that is open and new to the notebook is listed it too: it is open, and under the default it
  already reads the notebook. A session that falls behind a change of key is not listed it until
  it has caught up.
- **After a notebook is replaced, the account has none**, so every signed-in session of it is
  then listed a `demand` notice, and may mark it (as built; 155). This is the rule above and
  nothing added to it: replacing a notebook waits seven days in front of every device, and
  afterward the reader’s own devices are signed in and no more, like any other.
- **Nothing new is asked for.** A client reads `notices` wherever it already reads the account,
  and asks no more often for them.
- **A notice whose `shown` is `null` is put in front of the reader once**, the first time the
  client is open and signed in after reading it: in each app as a sheet (BDR, 2026-11-30), and on
  the website on the account page, with a line wherever a reading page already tells of a new
  device. **The website, as built (2026-12-16; 157)**: the account page alone shows a notice in
  full (its home on a computer, and the account’s basics on a phone or with the Study Desk off),
  each one not yet shown above the account’s status, under the title “A notice from LIT Bible,”
  with its words as they came, its reference, its link, and “OK”; a reading page says one line in
  the Notebook’s notice bar (“LIT Bible has put a notice on your account. Choose ‘Review’ to read
  it.”), with “Review,” which opens the account page, once and again a day later for as long as
  any notice waits, and puts a dot on the header’s account button alone, as it does for a device
  that joined. A `policy` notice shows nothing of `effective` or `significant` beside its words,
  which name the day. **A notice whose `shown` is set is only
  listed**, where the client shows the account, until the service stops listing it. So a reader
  who put a notice away can read it again for 90 days. On the website that list is “Notices from
  LIT Bible,” on the account page, each with when it was posted, its reference, and its link.
- **`suspended`** is `null`, or the time the account was suspended: the `posted` of its
  `suspended` notice (under “A suspended account”).

#### Saying it was shown

One request (141):

```text
POST /notices/shown   { "ids": [ "<uuid>", … ] }
  → { "notices": [ … as GET /account lists them now … ] }
```

| Request | From | The service checks | Then |
|---|---|---|---|
| `POST /notices/shown` with 1 to 20 ids | open and not new to the notebook; or signed in, on an account with no notebook | each id’s form | Each id that is a notice listed for this session, and not marked yet, is marked shown at that moment. Any other id is passed over. Answers the list as it then stands |

- **“Shown” means a person saw it and put it away**: the device put the notice’s words in front
  of its reader, and the reader pressed its one button. Reading the list is not showing a notice,
  and neither is listing it on the account’s screen.
- **The mark is the account’s, not the device’s.** Once one device has sent it, no other device
  puts that notice in front of the reader again, so a reader sees a notice once across the
  website and both apps (both apps’ pick). “Once” is exact on a device and close across devices:
  a device that read the list before another device marked it may still show it.
- **The first mark stands.** Marking again changes nothing, and nothing unmarks.
- **The ids travel in the body**, where `DELETE /devices/<id>` carries one in the address. A
  notice to one account names that account, and an address is what Cloudflare sees as a request
  passes and what a stored log would keep (the service’s README, “What is logged”). No request’s
  address carries a notice’s id.
- **An id that isn’t a notice listed for this session is passed over, never refused**, so the
  request tells no one which ids exist: an id that names nothing, another account’s notice, a
  notice to every account that this account is too new to be offered, and a notice the service
  no longer lists are all answered alike, 200 with the list.
- **A session that is new to the notebook can’t send it, and neither can one that is signed in
  and no more on an account that has a notebook.** The first is refused `not_allowed` by the rule
  `new_session` with `until`, and the second `not_open`. **Such a session still shows the
  notice.** It keeps for itself that it did, puts it in front of its reader no more on that
  device, and sends the mark once it may: when its seven days are up, or when it has opened the
  notebook. This is the rule of the record of hand-overs over again. Under the default a stolen
  sign-in opens the notebook at once, so what warns the reader has to be something a newcomer
  can’t put away, and a newcomer who could mark a `demand` notice shown might be the only person
  who ever read it. **The website, as built (2026-12-16; 158)**: it keeps the ids of the notices
  it put in front of its reader and couldn’t mark, in the sync’s own storage, shows each no more,
  drops an id once a pass lists its notice shown, and sends the mark again from the account
  page’s next visit and from a reading page at most every fifteen minutes, from a session that is
  open. `/privacy` names what it keeps since the fourth step, 2026-12-16 (“What the pages will
  say,” 4).
- **The order of its checks** (as built; 151). The session first (`sign_in`); then who may send
  it, `not_open` before `new_session`, whatever the body holds; then the body. `ids` that is
  missing, not a list, empty, or longer than 20 is `bad_request` with `field: "ids"`. An id that
  isn’t a UUID as the interface spells one (lowercase) is `bad_request` with `field: "ids[1]"`,
  naming the first at fault. Any other member of the body is ignored. **An id sent twice is
  marked once**, and is no fault.
- **Who may send it is checked and the mark written as one step** (as built; 151), on the
  account’s `kid` and lists’ version, as every write that rests on a session’s standing is. A
  session closed a moment before its mark was written (a change of key, its device’s removal, a
  notebook set up on an account that had none) marks nothing, and is answered as it would have
  been had it asked a moment later: `not_open`, or `sign_in`.
- **It is counted** under “Everything else” (“How often a client may ask”).

#### Who writes one

**No request writes, changes, or removes a notice, and none suspends an account** (142). The
interface has no request for an administrator, no secret for one, and no page for one, and this
adds none. A request that could write to any account would be a new way in to every account, and
a leaked secret for it would let a stranger speak to every reader as LIT Bible.

**A notice is written by a script that BVJ runs at their own terminal**, as the service key is
made (`scripts/make-service-key.mjs`): `workers/notebook-service/scripts/notice.mjs`, whose
checks, sentences, and statements are in `scripts/notice-lib.mjs` beside it. It checks the
notice’s form by the table above, makes its id, and writes it to that deployment’s database
through Wrangler. It is the only writer, so a notice the service holds has always passed those
checks. Whoever acts for BVJ can run it too (`DISASTER-RECOVERY.md`, “If the owner can’t act”).
**A session never runs it but with `--dry-run`**, which shows the notice and every statement
that would run, asks nothing of any database, and calls nothing (`workers/CLAUDE.md`, “Deploys
are the owner’s”). The service’s README, “A notice from the service,” and `RUNBOOK.md`, 12, are
how it is used.

- **What it reads and writes**: notices and their marks; an account’s id, and whether it is
  suspended; and, to find an account, the ways to sign in. **Nothing else**: no record, device,
  holder, keyring, or session. The rule that no request, script, or tool returns a reader’s key
  or notes to a person is untouched: this one returns an account’s id and a notice’s own fields.
  The service’s tests hold every statement the script can make to those four tables.
- **How it writes** (as built; 152). Each statement is one call to Wrangler and one line of
  printable ASCII: a notice’s words go as the hexadecimal of their UTF-8 bytes, so no terminal
  or shell can change a character of them. A write that needs two statements is made in the
  order that is safe if it stops between them, and everything written is read back and held to
  what was meant. A use that writes shows the notice and asks for “yes” first.
- **It fills each kind’s sentence from its parts, and takes no finished words** (as built; 153),
  for every kind, where the design said so of a demand’s and a suspension’s. The parts are the
  bracketed ones under “The words of each”: a date, a choice among the words given there, or a
  sentence of the writer’s own where the frame has one. A date is written as “December 14,
  2026.” Words outside the frames can’t be written without changing the script, by pull request.
- **Its checks are the table’s, and a little tighter** (as built; 153): the words hold no `<` or
  `>`, no empty paragraph, and no space at a paragraph’s edge; a link holds no two slashes
  together; and a notice to one account gets an id whose reference no other such notice shows.
- **How a person names the one account.** An account has no name and no email address, so it is
  named by an id the service keeps:
  - **for a legal demand**, the demand has to carry one, as `/privacy`’s “Legal demands” already
    says: the account’s own id, the account id Apple or Google gives LIT Bible for the reader, or
    a passkey’s credential id. The script takes any of the three and finds the account among the
    ways to sign in. A name or an email address finds nothing, and the demand is answered so;
  - **for a suspension**, the account was found by what it does (the service’s `RUNBOOK.md`,
    “Switch the service off,” step 3: by its counts), which gives its id;
  - **for a break-in that reached some accounts and not others**, their ids come from whatever
    showed which.
- **From a reader back to us: the reference.** A reader who writes about a notice can’t say who
  they are in a way we could check, and shouldn’t have to. A notice to one account shows `ref`,
  and the script finds the notice, and with it the account, from that. **A reference shows only
  that its writer saw the notice.** What is answered to it is the decision asked about, and never
  more about a demand than the notice itself said.
- **Removing a notice, and lifting a suspension, are the same script.**
- **Each use is written down** in the “LIT Bible — Notices log,” a private doc in the
  Collective’s Google Drive (`DISASTER-RECOVERY.md`; BVJ, 2026-12-17), with the notice’s id, as
  the runbook already asks for a demand, and never in this repository.

**Who else could write one.** Anyone who can write to the database: a member of the Cloudflare
account, or a holder of the deploy token, who could as well deploy code that uses the spare key
(“What this protects, and what it doesn’t”). The limits under “What a notice is” bound what such
a notice could do: words, and a page on `litbible.net`.

#### A suspended account

Before this the service had no code that suspended an account, and the runbook could delete one.
This is the lesser thing (143): **an account can be marked suspended, with a notice that says
why.**

- **The mark** is on the account: when it was suspended, or nothing. The script writes the
  `suspended` notice and sets the mark, and clears both, each as one use of the script. **Each
  use is two writes, in the order that is safe if it stops between them** (as built; 152): to
  suspend, the notice and then the mark, which takes the notice’s `posted` as its time; to lift,
  the mark and then the notice. A stop between the two leaves an account that is not suspended,
  with a notice no device is listed and none can mark. Lifting clears what is left, and the
  script refuses to suspend an account that is suspended already or has such a notice left. An
  account has one `suspended` notice at most, which the database itself holds to.
- **While it is set, every request from a session of the account is refused `suspended`** (status
  403), with the notice in the body, so that a client can say why without a second request:

  ```text
  → 403 { "time": "…", "error": "suspended", "message": "…",
          "notice": { … the account’s `suspended` notice, as GET /account lists it … } }
  ```

  **Five requests are not refused**: `GET /account`, `POST /notices/shown`, `DELETE /session`,
  `DELETE /account`, and `DELETE /waiting`. So a reader whose account is suspended can still read
  why, sign out, and delete the account, at once or after seven days by the rules that already
  stand. Each of the five is answered by its own rules: `POST /notices/shown` from a session
  that isn’t open is still `not_open`. **Signing in is not refused either**: a refusal there
  would leave a reader on a new device with no words and no way to delete. A device that signs
  in to a suspended account gets a session, reads why, and can go no further into the notebook:
  the keyring, the proof, and the spare key are refused like the rest.
- **`suspended` is checked after the session and before everything else.** A request with no
  session is `sign_in` as always; a suspended account’s request is `suspended` whatever it sent
  and whatever the session’s standing, where it would otherwise have been `not_open`,
  `not_allowed`, `bad_request`, `gone`, or `too_large`. A path the service doesn’t have is
  `not_found`, and an address over its limit is `slow_down`, as for anyone.
- **A refused request changes nothing** (as built; 148): it doesn’t make the session longer and
  doesn’t move the device’s “last seen,” as an answered request from an open session does. The
  five are answered as always, so a client that reads its account keeps its session.
- **`notice` is `null`** in the refusal where a suspended account has no `suspended` notice
  (as built; 152). The script never leaves one so; it is what the service answers if a database
  were edited by hand.
- **Nothing is deleted because of it, and nothing in the notebook changes.** Records, lists,
  keys, and sessions stay as they were, and a device syncs again, with no new proof, once the
  suspension is lifted. The hourly run goes on as for any account: it still carries out a
  request to delete or to replace that falls due (one made before the suspension, or a deletion
  asked for during it), and still sweeps what has run out. **One thing it stops doing: the sweep
  of accounts never set up leaves a suspended account alone** (as built; 149), so that an
  account is never closed by the service itself a day after it was suspended.
- **What a client does**: it stops syncing, keeps the notebook on the device, and shows the
  notice’s words wherever it says how syncing stands, with the notice’s link and its own way to
  delete the account. It doesn’t sign its reader out. A device that is signing out and is refused
  sends `DELETE /session` instead, as it does for `own_device`. **The website, as built
  (2026-12-16)**: the pass ends in the stop `suspended`, carrying the notice, whether
  `GET /account` answered `suspended` or a request was refused it; the status line, the Notebook’s
  notice bar, and the account page’s home say the notice’s words with its reference and “Write to
  us,” and the bar and the status line offer “Review,” which opens the account page (nothing to
  reconnect). The home keeps “Delete account…,” “Sign out,” and “Stop syncing in this browser,”
  hides what the service would refuse, and puts the notice in front of the reader with “OK” as any
  notice is (159). Where the refusal carries no notice (152), the website’s own words stand in. A
  suspended browser asks the account again every fifteen minutes, and syncs on by itself once the
  suspension is lifted (156).
- **Closing an account is deleting it** (the runbook’s step, Apple first). **An account is
  closed only after it has been suspended for 30 days**, so that each of its devices has had the
  chance to say why and its reader to ask for a second look or to delete it themselves; sooner
  only where a court or the law requires it. A closed account leaves nothing behind (“What the
  service holds”), so nothing can tell a device that comes back later what happened: it is asked
  to sign in, and finds a new, empty account.
- **Decided from use, never from reading** (the research’s 9.4, on `/terms/` since step SK5): the
  reason in the notice is about how the service was used.

#### The words of each

**BVJ took each of these as written on 2026-12-14** (144 to 146, and the words around a notice),
so they are the words the script and each client use until BVJ changes them; the words an app
shows were for BDR to confirm, and BDR said yes to them on 2026-12-15. The script fills the
bracketed parts and writes nothing else, so
that no one composes these under a deadline (153). A client’s own words around a notice are the
sheet’s title, “A notice from LIT Bible”; its button, “OK”; and the link’s label, by kind: “Read
the change” (`policy`), “How we handle a demand” (`demand`), “Write to us” (`suspended`), “Read
what we know” (`breach`), and “Read more” (a kind it doesn’t know). A notice to one account shows
its reference beneath the words, as “Reference: 3F9A-27C1.”

**“Notebook” takes its capital in a notice’s words** (BVJ, 2026-12-16: “Capitalize Notebook in
the notice’s words”). BDR asked for it that day: a client shows `text` as it comes (153), each
app writes “Notebook” around it, and `/privacy` and the Terms write it so on
`claude/featherboa-build`, so the lowercase n would have shown in both apps (iOS found it). The
sentences name it in three places, each changed in the script with this one: two of a demand’s
*[what]*, and a suspended account’s second sentence. No notice had been written with the
lowercase n. The script doesn’t check a part its writer composes (a suspension’s reason, a
break-in’s sentences, a changed policy’s), so the service’s runbook says to write “Notebook”
there too. Everywhere else, this document writes “notebook” as it did: the capital is for the
words a reader is shown.

**A legal demand** (`demand`; to one account; `link` is `/privacy/#privacy-legal`) (144).

- *Before anything is handed over*: “On [date], we received [a search warrant, a court order, a
  subpoena, or a national security letter] from [the court or agency that issued it], number
  [number], that requires us to give [what]. We have to answer by [date], and we have given
  nothing yet. If you want to oppose it, you may want a lawyer’s help before that date. If you
  write to us about this, include the reference below.”
- *Afterward, where we couldn’t tell first*: “On [date], [a search warrant, a court order, a
  subpoena, or a national security letter] from [the court or agency that issued it], number
  [number], required us to give [what]. We gave it on [date]. We could not tell you first
  because [a court forbade it until [date], the law forbade it until [date], or it had to be
  answered at once]. If you write to us about this, include the reference below.”
- *[what]* is one of three: “details about your account,” “what is in your Notebook,” or, with
  “End-to-end encryption” on, “your Notebook’s locked records, which we cannot open while
  end-to-end encryption is on.”
- **The “afterward” sentence has three reasons, and the script builds those three alone** (as
  built; 154). The design had two. Neither fit a silence the law set with no court, which is the
  case 144 widened the page’s promise for (“a court or the law”), so **BVJ approved a third on
  2026-12-15: “the law forbade it until [date].”** A notice says which is true: “a court” for a
  court’s order of silence, and “the law” only where the silence was the law’s own.
- **A demand has one of four names, and the script takes those four alone** (as built; 154). The
  design had three. The demand 154 is about, the FBI’s request in a national security case, is
  commonly called a national security letter, so **BVJ approved a fourth name on 2026-12-15: “a
  national security letter.”** BVJ asked first what other organizations do. They name it apart:
  the transparency reports of Apple, Google, Zoom, Cloudflare, and Verizon each count national
  security letters separately from subpoenas, court orders, and search warrants, though a court
  has described one as “an administrative subpoena issued by the FBI” (*the Ninth Circuit, 2017;
  all read on 2026-12-15 from search summaries of the sources, not the sources in full*). A
  demand that is none of the four waits on BVJ’s word for it.

**When one is written, and when it isn’t.** The runbook’s step 8 (`DISASTER-RECOVERY.md`, “When
a legal demand arrives”) becomes these, in the step that changes the pages:

1. **Before anything is handed over, wherever the demand leaves time**: once it has been read
   and found valid, and nothing forbids telling.
2. **Afterward, where it couldn’t be first**: the demand had to be answered at once, or telling
   was forbidden for a time. The notice is written the day that time ends.
3. **Not while a court or the law forbids it.** A court can command a provider “not to notify
   any other person of the existence of the warrant, subpoena, or court order,” for as long as
   the court sets (18 U.S.C. 2705(b)). One kind of request forbids it with no court: the FBI’s
   for subscriber records in a national security case, on its own certification (18 U.S.C.
   2709(c); it is written for “a wire or electronic communication service provider,” and whether
   that reaches a service like this one wasn’t settled here). So the page’s promise reads “a
   court or the law,” where the research’s sentence 15.4 says “a court” (*both sections read on
   2026-12-14 from Cornell’s mirror, in part*).
4. **A request to preserve alone gets no notice by rule.** It hands nothing over (18 U.S.C.
   2703(f), which says nothing about telling the subscriber), and the page’s promise is about
   handing over. Whether to tell a reader of one anyway is a question the research didn’t ask;
   until it is asked, BVJ decides each one.
5. **Every demand is counted** for January’s line, told or not.

**A suspended account** (`suspended`; to one account; `link` is `/contact/`) (143): “We have
suspended this account because [the reason, in a few words]. Syncing has stopped. Your Notebook
is still on each of your devices, and you can still delete your account. If you think we got it
wrong, write to us and include the reference below, and we will look again.” Where the account is
to be closed, it ends: “If it is still suspended on [date], we will close it and delete what our
service holds for it.”

**A break-in** (`breach`; to every account, or to each account it reached; `link` is `/privacy/`)
(145): “On [date], we learned that someone got into the LIT Bible account service without
permission. [What may have been exposed, and whose.] [What we have done.] [What you should do, if
anything.] The top of our privacy policy says what we know, and we will add to it as we learn
more.”

- **The page comes first, and the notice when the service is safe to run.** The runbook’s first
  step after a break-in switches the service off, and a service that is off answers no one. So
  `/privacy` is where word comes within days, and the notice reaches a reader’s devices once the
  service answers again.
- **A notice says nothing the page doesn’t.** Someone who had taken the service over could write
  a notice or remove one, so a `breach` notice always points at the page, which the service
  doesn’t serve.

**A changed policy** (`policy`; to every account; `link` is `/privacy/` or `/terms/`) (146):
“Our [Privacy Policy changes, Terms of Use change, or Privacy Policy and Terms of Use change] on
[date]. [What changes, in a sentence.] You can read the change now.” For a change that takes
effect at once, because it only adds protection or a law or a security problem forces it: “Our
[Privacy Policy, Terms of Use, or Privacy Policy and Terms of Use] changed on [date]. [What
changed, in a sentence.] You can read it now.”

- **It rides this notice, and is no client’s own.** Step SK5 wrote that each client shows a
  changed policy by itself, and nothing said how a client would learn of one. Both apps asked on
  2026-11-30 for the service to carry it, so that it needs no release, and that is this notice.
- **It is written the day the change is posted**, 30 days before `effective` (BVJ’s C), and
  stays offered past that day to a reader who hasn’t been shown it (both apps’ ask). The Terms’
  “having been shown it” then has a record behind it: the mark.
- **Where both pages change, the writer says which of the two the notice opens**: a notice has
  one link.
- **What a signed-out reader sees doesn’t change**: the top of each page for 30 days, and the
  apps’ What’s New.

#### What the pages will say

**The pages aren’t changed by the design, or by the service’s step** (147). **The fourth step
changed them on 2026-12-16**, as below: it strengthened three sentences that step SK5 wrote to be
true without the notice, added what is newly kept, added one paragraph on what a notice is, and
moved both pages’ effective dates to 2026-12-17, the day it merged in UTC (the evening of
2026-12-16 for BVJ). **BVJ took each sentence as written by merging its pull request, #902, on
2026-12-16** (`STUDY-DESK.md`, “Decisions,” that day, the words’ step): the request listed twelve
items with the pick where there was a choice and asked for them as written, with 160’s pick, and
BVJ answered “merge with admin bypass.” Where a sentence reads something this design doesn’t
settle, it is 160 under “Still open,” taken with the rest. Until it merged, the service kept a
notice, a mark, and a suspension that `/privacy` didn’t name, for no account but a tester’s.
**Each item below gives the sentence as it was (“Before”) and as the page has it (“Since”).**

1. **`/privacy`, “Legal demands,” “Telling you.”** Before: “We keep no email address for an
   account, and the service has no way yet to put a message on your devices, so we can’t promise
   to tell you about a demand for your account. If that changes, this page will say so.” Since:
   “Unless a court or the law forbids it, we will tell you about a demand for your account by a
   notice on your devices, before we hand anything over if we can and afterward if we can’t.
   Your devices show it the next time you open LIT Bible while signed in. We keep no email
   address for an account, so that notice is the one way we can reach you.” (The second sentence
   is 160.)
2. **`/privacy`, “If someone gets in.”** Before: “If we learn that anyone got into the service in
   a way that could have exposed your notebook or your account, we will say so at the top of this
   page, and say what we know, within days and not weeks.” Since: “If we learn that anyone got
   into the service in a way that could have exposed your notebook or your account, we will say
   so at the top of this page, and say what we know, within days and not weeks. We will also put
   a notice on your devices as soon as the service is safe to run.”
3. **`/terms/`, “Using the service fairly.”** Before: “We may suspend or close an account used in
   these ways. We never open a notebook to decide; we decide only from how the service is being
   used. If you think we got it wrong, write to us and we will look again. Your notebook stays on
   each of your devices.” Since: “We may suspend or close an account used in these ways. We never
   open a notebook to decide; we decide only from how the service is being used. If we suspend an
   account, your devices will say so the next time they try to sync, with the reason in a few
   words and how to write to us. If you think we got it wrong, write to us and we will look
   again. We close an account only after it has been suspended for 30 days, unless a court or
   the law requires it sooner. Your notebook stays on each of your devices.” In an app, the
   sentence is kept by its notice sheet and its stop on `suspended` (ask 41).
4. **`/privacy`, “What the service keeps, and can read,”** gained: “a notice we have put on your
   account, if we ever have (that a court or a government demanded information about your
   account, or that your account is suspended): its words and when we wrote it; whether your
   account is suspended, and since when; and for each notice your devices have shown you, the
   ones we send to every reader included, when a device first showed it.” (The design’s draft
   left out the account’s own mark, suspended and since when; the page names it, since “What
   the service holds” lists it.) **“How long each thing is kept”** gained: “a notice put on your
   account alone: until 90 days after one of your devices shows it, or until you delete your
   account if none ever does; for a suspension, the notice and the note that your account is
   suspended stay until the suspension ends;” and “the note of when you were shown a notice that
   went to every reader: until you delete your account or we remove the notice;” (each a little
   fuller than the draft, to match “How long each thing is kept” above). **And the website’s own
   paragraph on `lit-desk-sync`** (“What we collect”) gained what the website keeps since
   2026-12-16 (158): “So that a page you are reading can tell you when a request is waiting on
   your account, when a device joins your notebook, or that we have put a notice on your account,
   that database also keeps when it last checked and what it has already told you: times, the
   account’s own ids for them, and how the notebook’s encryption was set when it last looked,
   never a device’s name or a notice’s words. It also keeps the ids of the notices this browser
   has shown you and not yet been able to tell our service it did, so that it shows each once; an
   id is dropped once the service lists that notice as shown.”
5. **`/delete-account/`, “What is deleted,”** gained: “every notice we put on the account, and
   the note of which notices it was shown;”.
6. **`DISASTER-RECOVERY.md`**, “When a legal demand arrives,” step 8 (the five points under
   “When one is written, and when it isn’t”), and “Someone got into the service,” a new step 4
   (the notice once the service is safe to run, pointing at the page), changed with the page,
   as that section says they must.
7. **`/privacy`, “Accounts and sync,” a new paragraph, “A notice from us,”** between “Getting
   your notebook back” and “If someone gets in,” so that the page says once what a notice is
   before the three promises lean on it: “An account keeps no name or email address, so the one
   way we can tell you something about your account is a notice that our service puts on it and
   your devices show: that a court or a government has demanded information about your account,
   that your account is suspended, that someone got into the service, or that this policy or our
   Terms of Use change. Your devices show it once, the next time you open LIT Bible there while
   signed in: on the website, on your account page, with a line on the page you are reading, and
   in each app. A notice is words from us, sometimes with a link to a page on this site, and one
   button to put it away. It never asks you to type anything, sign in, or pay, and it never opens
   a page off this site.” The last two sentences are the limits under “What a notice is,” said
   to the reader, so that words shown inside the product that ask for a code or a sign-in are
   known not to be ours. (The second sentence is 160.)

**Not changed by it**: the sentences on a changed policy (“every signed-in reader will see it
once, on the website’s account page and in each app”), which already promise what this carries
once accounts are open; and the Terms’ sentence on the service ending (“we will say so on the
website and in the apps at least 90 days before it ends”), which the research didn’t ask to
change and which a notice of a later kind could carry. **Held by** `test/desk-notice-words.test.js`
(the three pages and `DISASTER-RECOVERY.md`), beside `test/desk-spare-key-words.test.js`.

#### What is left

In order, each a session and a pull request of its own, as the spare key’s steps were:

1. **BDR’s word** on 139 to 147 (`STUDY-DESK-FOR-THE-APPS.md`, ask 38), since each app shows
   these notices and meets `suspended`; and on 148 to 155 (ask 39). **BDR said yes to both, as
   written** (139 to 147 on 2026-12-15, and 148 to 155 on 2026-12-16, with the approval of the
   pull request that built the service’s part). What each app does with a notice, and the
   freeze (ask 38.2 and 38.3): iOS has answered, and Android on 2026-12-18, yes to the freeze as
   built.
2. **The service. Built, 2026-12-15**: migration `0006` for the notices, their marks, and the
   account’s mark; `notices` and `suspended` in `GET /account`; `POST /notices/shown`; the
   refusal; the hourly run’s sweep; the script; and the service’s own runbook. Merging it
   redeploys the preview and applies the migration. **The interface freezes with the record
   format on 2026-12-22**: these members, this request, and this refusal are in what freezes,
   since 139 to 155 are settled (BDR, 2026-12-15 and 2026-12-16) and both apps said they can
   freeze as built (iOS, 2026-12-16; Android, 2026-12-18).
3. **The website. Built, 2026-12-16**: the connector carries `notices` on its status and stops
   on `suspended` with the notice’s words; a reading page says a notice is waiting; the account
   page shows each one, marks it shown, and keeps what it couldn’t mark; and syncing goes on by
   itself once a suspension is lifted. The readings it made are 156 to 159, with the website’s
   own sentences; **BVJ took all four as written on 2026-12-16**, and both apps answered on
   2026-12-17, with BDR’s yes, where each bears on an app (`STUDY-DESK-FOR-THE-APPS.md`, ask 40). Featherboa’s copies take the same
   (`STUDY-DESK.md`, “Order of work,” 4, this step). The interface didn’t change.
4. **The words. Written, 2026-12-16**: the seven changes above, both pages’ effective dates
   (2026-12-17), `DISASTER-RECOVERY.md`’s two steps, and `test/desk-notice-words.test.js`.
   **Merged 2026-12-16** (#902, by squash, on BVJ’s word), each sentence taken as written; one
   reading is 160.
   Featherboa’s copies of the three pages take the same (`STUDY-DESK.md`, “Order of work,” 4,
   this step). The apps are told under ask 41.
5. **Each app’s sheet** (BDR; ask 25.5 for a changed policy, and the same sheet for the rest).
   Until an app has it, and its stop on `suspended` (ask 39), the pages’ “in each app” and
   “your devices will say so the next time they try to sync” are kept by the website alone;
   accounts are closed, so no reader meets the gap, and both come before an app offers accounts.

### How often a client may ask

The service counts requests **by the address they come from**, in three counts:

| Count | What is counted | Limit for one address |
|---|---|---|
| Beginning a sign-in | every `POST` under `/sign-in/` (on the preview, also `POST /preview/session`) | 60 in a minute |
| Pushing rows | `POST /rows` (BVJ, 2026-11-26; Audit 9, SV9-1) | 120 in a minute |
| Everything else | every other request, with a session or without, a path that doesn’t exist included | 1,200 in a minute |

A request over the limit is refused before anything is read or written: status 429,
`{ "error": "slow_down", "retry": 60 }`, and the header `Retry-After: 60`. **A client waits that
many seconds before it sends anything of that kind again**, and never retries in a loop. The
three are counted apart, and a request is counted under one alone: an address that may not begin
a sign-in still syncs, and one that has pushed too much still pulls and reads its account.

- **The numbers are far above what a reader’s devices send.** A sign-in is two requests; a first
  sync of 50,000 records is about a hundred, most of them pushes of up to 500 rows each, so even
  that fits in the 120 pushes of one minute. **`POST /rows` has a limit of its own** because it
  is the one request that can write 500 rows and 4 MB at once, and so spends the database’s
  writes fastest. The 1,200 is sized so that people behind one address
  (a household, a congregation on one network) don’t meet it. **The 60 is 30 sign-ins in a minute
  from one address**: a household never meets it, and a room of people asked to sign in together
  can, each refused device waiting its minute. Whether it should be higher is “Still open,” 68.
- **They are approximate.** The counting is Cloudflare’s, kept for each of its locations and not
  exact across them. A limit slows a client down; nothing’s safety rests on it. What must be
  exact is counted in the database: a session’s wrong proofs, an account’s approvals in progress.
- **The address is kept nowhere.** It is handed to Cloudflare’s limiter as a key for the length of
  one call. The service stores no address and logs none (under “What the service holds”).
- **Nothing in this version tells a person from a program at sign-up.** A passkey or a provider
  account is needed to make an account, and the limit above bounds how fast. Whether the website’s
  sign-in page and the apps should prove more is “Still open,” 68. The website’s does since step
  4h (Turnstile, under “Signing in”); the apps’ is designed and not built (“The apps prove they
  are the apps,” 2026-12-18).

### Signing in

Built in step 4e (2026-11-24). **Signing in tells the service which account a device belongs to,
and opens nothing.** Every request here ends in a session that is signed in, which becomes open
only by the key proof (under “The account”) or by joining. Nothing here carries a key, a keyring,
or a record.

**Three ways in, each on only where the deployment configures it.** A way that is off answers
`not_found` on every path of its own, exactly as a path that was never written does. `GET /sign-in`
says which are on, in the order a client might show them:

```text
GET /sign-in
  → { "ways": ["passkey", "apple", "google"],
      "turnstile": "<Turnstile's site key>" }      only where the check is on
```

On the preview today it answers `["passkey", "apple"]` (Apple since 2026-11-27, for the iOS app). **`turnstile` is there only where the deployment
checks a Cloudflare Turnstile token before a new account** (below, and “Still open,” 86): it is
the site key a browser shows the widget with, public by design. Where the check is off the member
is absent. A client that shows no widget (an app) ignores it. **Sign in with Apple is on in the
preview for the iOS app (2026-11-27), and Sign in with Google is built and off**: their client ids
come from BDR’s Apple developer account and Google Cloud project, Apple’s are configured in the
preview alone (the iOS app’s bundle id, and since 2026-11-30 the Services ID `com.litbible.web`
for Apple’s web flow), and none is guessed (“Still open,” 41).
They have been tested against stand-ins for the two providers; the iOS app’s test is Apple’s
first meeting with the real one.

**Every sign-in answers a challenge the service made**: 32 random bytes, good once and for five
minutes. A passkey signs it. Apple and Google carry it back as the identity token’s `nonce`. So
nothing captured from one sign-in can be played again.

| Request | From | The service checks | Then |
|---|---|---|---|
| `GET /sign-in` | anyone | nothing | Answers which ways to sign in are on, and which of the apps’ proofs are checked, where any is (“The apps prove they are the apps”) |
| `POST /sign-in/passkey/options` | anyone | nothing | A challenge, inside the options a client passes to its platform to use a passkey |
| `POST /sign-in/passkey` with the passkey’s response | anyone | its form, and that it carries no PRF result; the client data’s type, and that it wasn’t made in another site’s frame; the challenge; the origin; that the passkey is one the service knows; the user handle, if one came; the authenticator data (the relying party, presence, verification, the backup flags); the signature; that the counter went forward | A session for the passkey’s account |
| `POST /sign-in/new-passkey/options`, with `{ "turnstile": "<token>" }` from a browser where the check is on | anyone | where Turnstile is on and the request carries an `Origin` header: the token, with Cloudflare, before anything else is done; otherwise nothing | A challenge and a new user handle, inside the options for making a passkey |
| `POST /sign-in/new-passkey` with the new passkey’s response | anyone | the same as far as the origin; then the attestation object’s form; the authenticator data; that the credential id named is the one made; the public key’s algorithm and form; an app’s proof, where one is sent or required (“The apps prove they are the apps”); that no account has the passkey | A new account with the passkey as its one way in, and a session |
| `POST /sign-in/challenge` | anyone | nothing | A challenge for Apple or Google to carry back |
| `POST /sign-in/apple` with the challenge, the identity token, and Apple’s authorization code | anyone | the form; the challenge; the token’s signature under Apple’s published keys, then its issuer, audience, times, nonce, and subject; then, the first time through each client, that Apple trades the code for a refresh token | A session for the account that Apple account signs in to, or for a new account if there is none |
| `POST /sign-in/google` with the challenge and the identity token | anyone | the form; the challenge; the token, as for Apple, under Google’s keys | The same |

```text
POST /sign-in/passkey/options
  → { "publicKey": { "challenge": "<32 bytes>", "rpId": "litbible.net",
                     "timeout": 300000, "userVerification": "required" },
      "expires": "<time>" }

POST /sign-in/new-passkey/options
  { "turnstile": "<the widget's token>" }      only a browser's, and only where the check is on
  → { "publicKey": {
        "rp": { "id": "litbible.net", "name": "LIT Bible" },
        "user": { "id": "<32 bytes>", "name": "LIT Bible notebook",
                  "displayName": "LIT Bible notebook" },
        "challenge": "<32 bytes>",
        "pubKeyCredParams": [ { "type": "public-key", "alg": -7 },
                              { "type": "public-key", "alg": -257 } ],
        "timeout": 300000,
        "excludeCredentials": [],
        "authenticatorSelection": { "residentKey": "required", "requireResidentKey": true,
                                    "userVerification": "required" },
        "attestation": "none" },
      "expires": "<time>" }

POST /sign-in/challenge
  → { "challenge": "<32 bytes>", "expires": "<time>" }

POST /sign-in/passkey       { "credential": <an authentication response> }
POST /sign-in/new-passkey   { "credential": <a registration response> }
POST /sign-in/apple         { "challenge": "<32 bytes>", "idToken": "<the token>",
                              "code": "<Apple's authorization code>",
                              "redirect": "<an https address>" (only if the client's flow used one) }
POST /sign-in/google        { "challenge": "<32 bytes>", "idToken": "<the token>" }
  → { "token": "<43 characters>", "expires": "<time>", "created": false,
      "way": { "id": "<uuid>", "kind": "passkey", "added": "<time>",
               "credential": "<bytes>", "syncs": true } }
```

- **Turnstile, before a new account** (step 4h; the design is Claude’s, answered by BDR on
  2026-11-29: “Still open,” 86). The check is on only where the deployment holds both `TURNSTILE_SITE_KEY`
  and the secret `TURNSTILE_SECRET`; with either missing nothing here changes. Where it is on,
  `POST /sign-in/new-passkey/options` **from a request that carries an `Origin` header** must
  carry `turnstile`, the widget’s token, as text of 1 to 2,048 characters. The service asks
  Cloudflare’s siteverify about it (with the address the request came from) before a challenge
  is made or anything is written, and after the limit on beginning a sign-in is counted. **The
  token must have been made on the site** (BVJ, 2026-11-26; Audit 9, SEC9’s question 2):
  siteverify’s answer names the host the widget was served on (`hostname`), and a token whose
  host isn’t one of the hosts of the origins the deployment accepts from a browser (its CORS
  list: `litbible.net`, and on the preview the website’s dev server, `localhost`) is refused as a
  bad token is. `action` is not checked: there is one widget and one use. A
  missing, malformed, or refused token, or one made on another site, is `not_allowed` by the
  rule `turnstile`; Cloudflare out
  of reach, answering other than 200, answering something unreadable, or refusing for a reason
  that is the deployment’s own (a secret it doesn’t know, most of all) is `provider` with
  `which: "turnstile"`. A token is good once, so a client that is refused gets a new one from
  the widget before it asks again. **A request with no `Origin` (an app’s) is not checked, and
  its body is not read**, as before. Only a browser sends `Origin`, and Turnstile needs a
  browser, so **a program can skip the check by sending no `Origin`**: this closes the website’s
  door and leaves the apps’ open wherever the apps’ proof isn’t required. **What closes the apps’
  door is built, and required nowhere yet** (2026-12-30): “The apps prove they are the apps,”
  below. Every other sign-in request is unchanged by Turnstile, `POST /sign-in/new-passkey`
  included.
- **Every sign-in answers the same four members**: `token`, the session, shown this once;
  `expires`; `created`, true when this request made the account; and `way`, the way in that was
  used, as `GET /account` lists it. The session is signed in. On an account with a notebook the
  client goes on to open it: `POST /session/proof` from a device that has an entry and the key,
  and otherwise by joining (a passkey holder, approval, or the recovery code).
- **A challenge is used up by the first request that reaches it, whatever follows**, so a client
  that is refused asks for a new one. A request refused for its form, for a PRF result, or for
  what its client data says of itself (`client_data`, `type`, `cross_origin`) never reaches the
  challenge and leaves it unused. A challenge that ran out,
  was used, was made by another of the three `options` requests or by `POST /sign-in/challenge`
  for a different kind of sign-in, or never was is `gone` with `what: "challenge"`.
- **The options are in the standard’s JSON form** (WebAuthn Level 3,
  `PublicKeyCredentialRequestOptionsJSON` and `PublicKeyCredentialCreationOptionsJSON`). A browser
  passes `publicKey` to `PublicKeyCredential.parseRequestOptionsFromJSON` or
  `parseCreationOptionsFromJSON`; Android passes it to Credential Manager as text; an iOS app reads
  the members AuthenticationServices asks for. **A client adds one thing itself:
  `extensions.prf`, with the fixed input** (under “The passkey”). The service never sends a PRF
  input, and a client never takes one from it. The sign-in options name no passkey
  (`allowCredentials` is left out), so the platform offers the reader the passkeys it has for
  `litbible.net`.
- **The response is in the standard’s JSON form too**, what `PublicKeyCredential.toJSON()` makes
  (`AuthenticationResponseJSON`, `RegistrationResponseJSON`):
  `{ "id", "rawId", "type": "public-key", "response": { … }, "clientExtensionResults": { … } }`,
  where `response` is `{ "clientDataJSON", "authenticatorData", "signature", "userHandle" }` for a
  passkey that signs in and `{ "clientDataJSON", "attestationObject" }` for a new one, every byte
  string base64url. The service reads `id`, `type`, those members of `response`, and
  `clientExtensionResults.prf`. `rawId`, if it is sent, must equal `id`; `userHandle` may be left
  out, null, or empty; every other member is ignored.
- **A response that still carries a PRF result is refused, whole and first.** If
  `clientExtensionResults.prf` has a `results` member at all, the request is `not_allowed` by the
  rule `prf_results`, before the challenge is used or anything else is read. The standard’s
  `toJSON()` includes the PRF’s output unless the client takes it out, and that output is the
  secret a passkey holder is sealed under (under “The passkey”). A client removes `results`, and
  only `results`, before a response leaves the device, on every platform.
- **The origin.** The client data’s `origin` must be one the deployment accepts. The preview
  accepts `https://litbible.net`, which is the website’s origin and also what a passkey used from
  an iOS app answers with, and the Android app as Android names it: `android:apk-key-hash:`
  followed by the base64url, unpadded, of the SHA-256 of the app’s signing certificate, for each
  of the two certificates the site’s `assetlinks.json` lists for `com.litbible.app`. A response
  made inside another site’s frame (`crossOrigin: true`) is refused.
- **On the preview only, a page on the developer’s own machine may use a passkey**:
  `http://localhost:4321`, the website’s dev server, with the relying party `localhost` (a browser
  allows no other there). The service answers options with `"rpId": "localhost"` to a request
  whose `Origin` header is that address. A passkey made there is a `localhost` passkey and signs
  in from nowhere else. Production is never given this, and the service reads the setting only
  where the deployment names itself the preview.
- **A passkey made on the preview from the website or an app is a real `litbible.net` passkey**
  in the tester’s password manager. After the preview is wiped it signs in to nothing, and the
  tester deletes it there.
- **What a passkey is asked for**: discoverable (`residentKey: "required"`); user verification
  required when it is made and each time it is used, and a response without it is refused; a key
  for ES256 (P-256) or RS256 (RSA of 2,048 bits or more), and no other; no attestation. The
  attestation statement is not read, whatever format it comes in: the service never judges the
  make of a reader’s passkey.
- **What the service keeps of a passkey**: its credential id, its public key, its signature
  counter, and whether it is the kind that syncs. That last is the authenticator’s “backup
  eligible” flag, read when the passkey is made and fixed from then on, and it is the `syncs`
  every other request reads: only a passkey that has it can hold the notebook’s key (under
  “Holders”). A sign-in whose flag differs from the stored one is refused.
- **The user handle** is 32 random bytes the service makes for the account and uses for nothing
  else. **An account has one**, and every passkey of the account is made under it. The standard
  has an authenticator keep one passkey for a relying party and a user handle, so a second made in
  the same password manager may replace the first there; that is why adding one names the
  account’s passkeys in `excludeCredentials` (under “Ways to sign in”), so the platform says the
  reader already has one. **The name a passkey shows in the reader’s password manager is “LIT
  Bible notebook,” the same for every account**, since the service holds no name or address to
  show.
- **The counter.** A passkey that keeps none sends 0 every time, as synced passkeys do, and that
  is accepted. One that counts must send a number higher than the last, checked and written as one
  step; one that doesn’t is refused (`counter`), which is what a copied authenticator looks like.
  **Decided, and not built** (BVJ, 2026-12-21): it is let through, and `counter` is no longer sent
  at sign-in (“Still open,” 51).
- **`passkey_refused` (403) carries `reason`**, the check that failed: `client_data`, `type`,
  `cross_origin`, `origin`, `unknown` (no account has this passkey), `user` (the user handle isn’t
  the account’s), `attestation`, `authenticator_data`, `rp`, `presence`, `verification`, `backup`,
  `credential` (the id named isn’t the one made), `algorithm`, `key`, `signature`, and `counter`.
  A client treats them alike but for `unknown`, where it can offer to make an account; the word is
  for a developer’s log.
- **Apple and Google: the token.** `idToken` is the identity token the provider gave the client,
  asked for with the service’s challenge as its nonce. The service checks its RS256 signature
  under the provider’s published keys, then `iss` (Apple’s `https://appleid.apple.com`; Google’s
  `https://accounts.google.com` or `accounts.google.com`), `aud` (one of the client ids the
  deployment lists, and the only audience), `exp` and `iat` (a minute’s grace each way), `nonce`
  (**equal to the challenge, character for character**), and `sub`. **`token_refused` (403)
  carries `reason`**: `form`, `algorithm`, `key`, `signature`, `issuer`, `audience`, `expired`,
  `issued`, `nonce`, `subject`, and for Apple `code`.
- **Apple: the code.** `code` is the authorization code Apple gave with the token. The first time
  an Apple account signs in through each client id (the iOS app’s, the website’s), the service
  trades the code with Apple for a refresh token **before it writes anything**, so an account is
  never made with an Apple way in that the service couldn’t later revoke. It keeps that token for
  one purpose, to revoke it when the way in is removed or the account is deleted, and never uses
  it otherwise. Every Apple sign-in sends a code, and the service spends it only when it holds no
  token for that client. `redirect` is the redirect address the client’s own flow used, if it used
  one (a web page’s does; an app’s has none), since Apple asks for the same one back. A code Apple
  won’t take is `token_refused` with `reason: "code"`.
- **`provider` (502), with `which`**, means Apple or Google couldn’t be reached or answered
  wrongly: their keys couldn’t be fetched, or Apple didn’t answer for the code. Nothing was
  written, the challenge is spent, and the client starts the sign-in again later.
- **No name and no email address** is read from a token, kept, or logged, even when the provider
  sends one. The service keeps `sub` and nothing else from it.
- **A provider account or a passkey that is no account’s way in.** For Apple and Google the
  sign-in makes a new account (`created: true`), with no notebook: there is no separate “sign up.”
  That includes a provider account that was once a way in and was removed. A passkey the service
  doesn’t know is refused (`unknown`); an account is made with a passkey only by the two
  `new-passkey` requests. **A client reads `created`**, and tells a reader who expected their
  notebook that this is a new, empty account.
- **Signing in never joins two accounts.** A reader who made one account with Apple on a phone and
  another with a passkey on a computer has two, and adding either way in to the other account is
  refused (`exists`) while both stand. Joining accounts is not in version 1 (“Still open,” 55).
- **Two devices signing in at once with a provider account that is new** make one account: the
  second finds the first’s. **A sign-in that meets the removal of its own way in** gets no session:
  it is told `unknown` (a passkey) or `busy`, and the next try finds the way gone.

### Ways to sign in

Built in step 4e (2026-11-24): several ways in to one account (“Add another way to sign in”).

**The rule every request here keeps: once an account has a notebook, adding or removing a way in
needs an open session**, one that has proved the notebook’s key. A sign-in alone is not enough, so
someone who steals a reader’s Apple or Google sign-in can’t add a way in of their own and stay, or
take the reader’s away. Before there is a notebook there is nothing to protect, and a signed-in
session may. As everywhere, the session is checked before the body is read: a signed-in session on
an account with a notebook is told `not_open` whatever it sent.

| Request | From | The service checks | Then |
|---|---|---|---|
| `POST /ways/passkey/options` | open; or signed in, on an account with no notebook | nothing more | A challenge good for this account alone, inside the options for making a passkey: the account’s own user handle, and its passkeys in `excludeCredentials` |
| `POST /ways/passkey` with the new passkey’s response | the same | everything `POST /sign-in/new-passkey` checks, against a challenge made for this account; that no account has the passkey; that the account has fewer than 20 ways in | The passkey is a way in. The lists’ version moves |
| `POST /ways/apple` and `POST /ways/google`, with what the sign-in request carries | the same | everything the sign-in request checks; that the provider account isn’t a way in to any account; fewer than 20 ways in; for Apple, that the code is traded | The provider account is a way in. The lists’ version moves |
| `DELETE /ways/<id>` | the same | the way is one of this account’s; it isn’t the last that can sign the reader in; it isn’t a passkey that has a holder; for Apple, that Apple revokes the refresh tokens kept for it | The way is removed, and every session that came in through it is ended but this one. The lists’ version moves |

```text
POST /ways/passkey/options
  → { "publicKey": { … as POST /sign-in/new-passkey/options answers, with the account's own
                     "user": { "id": … } and
                     "excludeCredentials": [ { "type": "public-key", "id": "<bytes>" }, … ] },
      "expires": "<time>" }

POST /ways/passkey   { "credential": <a registration response> }
POST /ways/apple     { "challenge", "idToken", "code", "redirect" (only if used) }
POST /ways/google    { "challenge", "idToken" }
  → { "way": { "id": "<uuid>", "kind": "passkey", "added": "<time>",
               "credential": "<bytes>", "syncs": true },
      "lists": 8 }

DELETE /ways/<id>
  → { "lists": 9 }
```

- **A change to the ways in moves the lists’ version**, and is checked and written as one step
  against it. These requests carry no `lists` of their own, so a client need not fetch the lists
  to add a way in, and each answers the new version. Moving it is what keeps the requests that
  read an account’s passkeys (`POST /notebook`, `POST /holders`, `POST /notebook/key`) from giving
  the key to a passkey that was removed a moment before: such a request is run again and refused
  (`passkey_unknown` or `lists_changed`). **So the lists’ version can move when neither list
  changed**, and a client that is told `lists_changed` fetches and starts again, as always.
- **A challenge from `POST /ways/passkey/options` is good for the account that asked**, and for
  that request alone. Answered from another account’s session, or sent to
  `POST /sign-in/new-passkey`, it is `gone`, and spent.
- **A new passkey is a way in, and holds nothing.** It becomes a holder only when a device that
  has the key adds one for it (`POST /holders`), which the same screen may do next, and only if
  `syncs` is true.
- **`exists`**: `what: "passkey"` for a passkey that is a way in already, to this account or
  another; `what: "way"` for an Apple or Google account that is. Which account has it is never
  said. For Apple, nothing is asked of Apple for a way in that can’t be added.
- **The last way in.** Removing the only way that can sign the reader in is refused by the rule
  `last_way`. Of two removals sent at once on an account with two ways, one is refused.
- **A passkey that holds the key** is refused by the rule `passkey_holds_key`. The client removes
  it as a holder first, which is a change of key (`POST /notebook/key` with the holder in
  `removeHolders`), and then removes the way in.
- **Removing a way in ends the sessions that came in through it**, open or not, all but the one
  asking. Their devices keep their entries and their keys, since removing a way in is not removing
  a device: each signs in again by a way that remains and proves the key.
- **Apple.** Before an Apple way in goes, the service revokes with Apple each refresh token it
  holds for it. If Apple can’t be told, the request is `provider` (502), nothing is removed, and
  the client tries again later. A Google way in has nothing to revoke.
- **A way in that isn’t this account’s** (another account’s, one already removed, an id in the
  wrong form) is `gone` with `what: "way"`. A twentieth way in is the last: the next is
  `too_many` with `what: "ways"`.

### The apps prove they are the apps (designed 2026-12-18, in the service since 2026-12-30)

**Built in the service on 2026-12-30, as this section says it; the preview takes it when its pull
request merges, and production at BVJ’s next deploy.** It answers “Still open,” 86, and ask 49.3
of `STUDY-DESK-FOR-THE-APPS.md`: what each app sends to prove it is the real app, and when the
service checks it. Every choice it makes is a pick under “Still open,” 161 to 172, **and BVJ took
all twelve as written on 2026-12-18** (“Yes, all twelve”); BDR confirmed them that day (asks 50
and 51). It only adds to the interface: one member of
`GET /sign-in`’s answer, one member of `POST /sign-in/new-passkey`, one rule, and one refusal. A
client that sends nothing new is answered as before until a deployment requires the proof (163).

**Where it stands** (2026-12-30): App Attest is checked wherever an app sends one. Play Integrity
isn’t checked until its two keys arrive and are set, so `with` names `appAttest` alone, and an
Android app’s member is ignored. Nothing requires either. What is owed is under “What the
deployment holds, and who provides it.”

**What attestation is.** Apple and Google each give an app a way to prove to its own service that
a request comes from the real app, unaltered, on a real phone. **On an iPhone it is Apple’s App
Attest**: the app makes a key inside the phone’s security chip, and Apple signs a statement that
the key belongs to this app on a genuine Apple device. **On Android it is Google’s Play
Integrity**: Google Play hands the app a sealed verdict saying whether the app is the copy Play
distributes and whether the phone is a genuine, unmodified Android device. In both, the app asks
for the proof over a value the service chose, so a proof is good for one request and no other. A
program pretending to be the app, on a computer, can make neither.

**Why the service asks for it.** The website’s door to a new account is guarded by Turnstile
(“Signing in”). The apps’ door isn’t: a request with no `Origin` header is not checked, so a
program can make accounts by the thousand by leaving the header off. **BVJ requires the apps to
attest before their public release with accounts** (2026-11-26, Audit 9’s decision 2, in place of
Workers Paid; 2026-12-17, not before the private beta). This section is how that door shuts.

**What it closes, and what it doesn’t.** It makes every passkey account an app makes cost a real
phone running the real app. It doesn’t limit what one account does once it exists (the ceiling and
the limits do: “Records,” “How often a client may ask”), and it doesn’t stop a person with real
phones. Sign in with Apple and with Google are not asked for it (161): an account made that way
already costs an Apple or Google account, and the website asks no Turnstile of them either.

#### Which request carries it

**`POST /sign-in/new-passkey`, from an app** (161, 162). Making an account with a passkey takes two
requests: the options, which hand out a challenge, and the new passkey’s answer, which makes the
account. The proof rides on the second, made over the challenge the first handed out, so the app
can make it while the reader is at the passkey sheet, and needs no request of its own.

```text
GET /sign-in
  → { "ways": [ … ], "turnstile": "<site key>" (where Turnstile is on),
      "attest": { "with": ["appAttest", "playIntegrity"],
                  "required": true } }          only where the deployment checks one or both

POST /sign-in/new-passkey   { "credential": <a registration response>,
                              "appAttest": "<bytes: the attestation object>" }     the iOS app
POST /sign-in/new-passkey   { "credential": <a registration response>,
                              "playIntegrity": "<the integrity token>" }       the Android app
  → as today
```

- **`attest`** is in `GET /sign-in`’s answer only where the deployment checks at least one of the
  two (164). `with` names the members it checks; `required` is true where an app’s new passkey
  account must carry one that passes. **An app sends its member only where `with` names it**, and
  where `required` is true and its device can’t attest, it doesn’t offer a passkey account (“A
  device that can’t attest”).
- **`appAttest`** is the attestation object `DCAppAttestService.attestKey` returns, as bytes (1 to
  16,384). **`playIntegrity`** is the token a classic Play Integrity request returns, as text (1 to
  16,384 characters of base64url and `.`). A request carries at most one: one with both is
  `bad_request` with `field: "body"`. A member `with` doesn’t name is ignored, as an unknown member
  is today, so an app may send its member before a deployment checks it.
- **Which requests need one.** A challenge `POST /sign-in/new-passkey/options` makes for a request
  with no `Origin` is **an app’s challenge**, and the service keeps that with it. **Where `required`
  is true, `POST /sign-in/new-passkey` answering an app’s challenge must carry an attestation that
  passes, whatever its own headers say**, so a program can’t take an app’s challenge and answer it
  as a browser. Answering a browser’s challenge (one made for a request with an `Origin`, after
  Turnstile where Turnstile is on), it needs none. The door is shut only where both are on:
  Turnstile for a request with an `Origin`, attestation for one without.
- **A member the deployment checks is checked whenever it is sent**, required or not, and one
  that fails is refused. `POST /sign-in/new-passkey/options` is unchanged: an app’s body is still
  not read.
- **Nothing else asks for it**: not the options, not a passkey’s sign-in, not Apple’s or Google’s,
  and not adding a way in to an account that exists (“Ways to sign in”).

#### What the app proves it over

Both apps make their proof over the same 32 bytes, **the request’s hash**:

```text
SHA-256( UTF-8( "lit-attest/1" + "\n" + challenge ) )
```

where `challenge` is `publicKey.challenge` from `POST /sign-in/new-passkey/options`, the base64url
text exactly as the service sent it, and `"\n"` is one line feed (the label is under “Labels”).

- **iOS** passes the request’s hash to `attestKey(_:clientDataHash:)` as `clientDataHash`, for a
  key it made with `generateKey()` for this sign-up (168).
- **Android** makes a classic request (`IntegrityManager.requestIntegrityToken`) with the request’s
  hash as its `nonce`, base64url with no line breaks, as Google asks (167). The service reads
  `requestDetails.nonce` back with or without padding and compares bytes.

The challenge is good once and for five minutes, so a proof can’t be played again, and it is the
same challenge the new passkey signs, so the proof belongs to the request that makes the account.

#### What the service checks, and in what order

`POST /sign-in/new-passkey`, with the limit on beginning a sign-in counted first, as always:

1. the form, the attestation member’s now included (`bad_request`);
2. that it carries no PRF result (`not_allowed`, `prf_results`), and what its client data says of
   itself (`passkey_refused`);
3. the challenge, used up whatever follows (`gone`);
4. the origin and the new passkey, as today (`passkey_refused`);
5. **the attestation**: answering an app’s challenge where one is required, a request that carries
   none the deployment checks is `not_allowed` by the rule `attestation`; one that is carried is
   checked as below, and one that fails is `attestation_refused` with its `reason`;
6. then the account is written, or `exists`.

**The attestation is the last check, and nothing is written before it passes** (162). The
passkey’s checks are quick and need nothing from outside, so a request that would fail them never
spends an attestation’s. For a browser, Turnstile’s check on the options request comes first of
all, as today.

#### What passes: App Attest

Apple’s steps (Apple’s page “Validating apps that connect to your server,” “Verify the
attestation”), checked in this order by code written here, on WebCrypto (170). Each failure is
`attestation_refused` with the `reason` beside it:

1. **The form** (`form`): CBOR, with `fmt` `"apple-appattest"`, an `attStmt` holding `x5c` (two
   certificates) and `receipt`, and `authData`.
2. **The certificates** (`chain`): the first, the key’s own certificate, is signed by the second,
   and the second by Apple App Attestation Root CA, whose certificate is written into the service
   (a P-384 key, good from 2020-03-18 to 2045-03-15, from Apple’s certificate authority page); the
   second says it is a certificate authority; each is within its dates now.
3. **The challenge** (`nonce`): the key’s certificate’s extension `1.2.840.113635.100.8.2`, a
   sequence, holds one octet string, and it is SHA-256 of `authData` followed by the request’s hash.
4. **The key** (`key`): `authData`’s credential id is SHA-256 of the key’s certificate’s public
   key, as its uncompressed point. That is the key identifier, so the app needn’t send it.
5. **The app** (`app`): `authData`’s RP ID hash is SHA-256 of the iOS app’s App ID: its prefix
   (normally the team’s id), a period, and its bundle id (`APP_ATTEST_APP_ID`).
6. **The counter** (`counter`): 0.
7. **The environment** (`environment`): `aaguid` is `appattest` followed by seven zero bytes, the
   production environment; on the preview, also `appattestdevelop` or `appattestsandbox`, the two
   names Apple’s pages give the development environment (171).

**The receipt is not read, and nothing of the attestation is kept** (168): not the key, not the
receipt. Apple’s page also lists two newer checks, of the build’s kind and version; the service
reads neither (170).

#### What passes: Play Integrity

The token is a JWE (`A256KW`, `A256GCM`) around a JWS (`ES256`). **The service opens it itself**,
with the two keys Play Console gives a developer who manages them (167), and reads the verdict.
Each failure is `attestation_refused` with the `reason` beside it:

1. **The token** (`form`): it opens with the decryption key, its signature holds under the
   verification key, and the verdict is JSON.
2. **A test** (`test`): in production, a verdict that says it is Play Console’s test response
   (`testingDetails.isTestingResponse`) is refused; the preview takes one (171).
3. **The challenge** (`nonce`): `requestDetails.nonce` is the request’s hash.
4. **The app’s name** (`package`): `requestDetails.requestPackageName` and
   `appIntegrity.packageName` are both `PLAY_INTEGRITY_PACKAGE` (`com.litbible.app`).
5. **The time** (`time`): `requestDetails.timestampMillis` is no more than five minutes before the
   check, with a minute’s grace each way, as for an identity token.
6. **The app** (`app`): `appIntegrity.appRecognitionVerdict` is `PLAY_RECOGNIZED`, and
   `certificateSha256Digest` names one of the signing certificates the deployment’s Android origins
   name (`PASSKEY_ORIGINS`, as `public/.well-known/assetlinks.json` lists them), compared as bytes
   (165).
7. **The device** (`device`): `deviceIntegrity.deviceRecognitionVerdict` includes
   `MEETS_DEVICE_INTEGRITY` (165).

**`accountDetails.appLicensingVerdict` is not read** (165), and neither is any verdict Play Console
must be told to add.

#### A device that can’t attest

- **The iOS app where `DCAppAttestService.isSupported` is false**: Apple says it is false on every
  Mac, the iPhone and iPad app on a Mac with Apple silicon included, and the simulator can’t attest
  either. App Attest is in iOS from 14, and an account needs iOS 26.4, so **every iPhone and iPad
  that can have an account can attest** (169).
- **An Android phone without Google Play** (no Play Store, or no Play services: Play Integrity
  answers `PLAY_STORE_NOT_FOUND` or `PLAY_SERVICES_NOT_FOUND`), or one Google doesn’t call genuine:
  rooted, an unlocked bootloader on Android 13 or later, or an emulator (166). **Only the first is
  known before the app offers a passkey account.** The verdict is sealed to the service’s keys
  (167) and the app never opens it, so a phone Google doesn’t call genuine is learned from
  `attestation_refused`, after the passkey sheet, and the app then shows its words for a device
  that can’t attest. After `device` or `app`, which don’t change from one try to the next, it may stop
  offering a passkey account on that phone.
- **Where the proof is required, neither makes a passkey account from the app.** Reading
  `attest.required`, the app doesn’t offer one there, and offers Sign in with Apple or Google
  instead, where the device can use them, or making the account on litbible.net. One that tries
  anyway is refused. **Signing in to an account that exists never needs the proof**, by any way,
  so the same reader signs in on that device as today, and may add a passkey to the account there
  (“Ways to sign in”).
- **Apple’s server out of reach** (`DCError.serverUnavailable`), or a Play Integrity error on a
  phone that has Play: the challenge runs out in five minutes, so the app starts the sign-up again
  later, or offers the same other ways. What it says is the app’s.
- **A proof that fails after the passkey sheet leaves a passkey with no account** in the reader’s
  password manager, as any failure after the sheet does (162). Each app makes its proof before the
  sheet wherever it sends one, so a proof that can’t be made leaves none. After
  `attestation_refused`, or any later failure, each app reports the new passkey to the password
  manager as unknown (iOS with `ASCredentialDataManager`, Android with Credential Manager’s
  `SignalUnknownCredentialRequest`). What it says is the app’s.

#### The refusals

- **`not_allowed` by the rule `attestation`**: the request answers an app’s challenge, the
  deployment requires the proof, and the request carried none the deployment checks.
- **`attestation_refused` (403) with `reason`**: an attestation was carried and didn’t pass. For
  `appAttest`: `form`, `chain`, `nonce`, `key`, `app`, `counter`, or `environment`. For
  `playIntegrity`: `form`, `test`, `nonce`, `package`, `time`, `app`, or `device`. **A client treats
  them alike**: this device can’t make a passkey account here; the word is for a developer’s log.
  The challenge is spent, so a client that tries again starts from new options (172).
- **`error` (500)** where the deployment’s own settings are broken (a key that won’t import, an App
  ID in the wrong form): sending the request again changes nothing until the deployment is mended,
  as for a broken service key. A token sealed to keys the deployment doesn’t hold can’t be told
  from a forged one, and is `attestation_refused` with `form` (167).
- **No `provider` refusal**: the service calls no one to check either proof (167, 170).

#### What the deployment holds, and who provides it

- **`APP_ATTEST_APP_ID`**, a variable and not a secret: the iOS app’s App ID. App Attest is checked
  where it is set. Its two parts are public (the team’s id is already `APPLE_TEAM_ID`, and the
  bundle id is in `APPLE_CLIENT_IDS`); BDR confirms the prefix.
- **`PLAY_INTEGRITY_PACKAGE`**, a variable, with the secrets **`PLAY_INTEGRITY_DECRYPTION_KEY`** and
  **`PLAY_INTEGRITY_VERIFICATION_KEY`**, the two keys from Play Console. Play Integrity is checked
  where all three are set. The verification key is a public key, but the two arrive and move
  together, so both are secrets.
- **`ATTESTATION_REQUIRED`**, a variable: `on` where an app’s new passkey account must carry a proof
  (163). Production takes it in the change that opens accounts, and the preview never does. A
  deployment that requires the proof must check both, which the service’s config test holds.
- **From BDR, for iOS**: the App Attest capability on the app’s identifier in the Apple developer
  account; the App ID’s prefix (**confirmed**: `9KL9F7A3CR`, the team’s id); and, for the
  service’s tests, attestation objects made over the request’s hash for a challenge the website’s
  side gives, one from the development environment and one from production’s. They hold nothing
  personal: Apple’s certificates, a key identifier, and a receipt. **Not here yet** (2026-12-30).
  Until they are, the check is held to Apple’s own published example, under Apple’s real root, and
  to objects the tests make.
- **From BDR, for Android**: Play Integrity on in Play Console with the Cloud project linked
  (already on BDR’s list); Play Console switched to keys BDR manages, and the two keys handed to BVJ
  as files, the way Apple’s key came; and **no switch back to Google’s keys without telling BVJ
  first**, since switching back stops the downloaded keys at once, and every Android passkey account
  with them (167). And, for the tests, one opened verdict from an internal-testing build, over the
  same challenge. **Neither the keys nor the verdict is here yet** (2026-12-30), so no real token
  has been opened: the first will be the first sign-up the Android app sends the preview once the
  keys are set there.
- **From BVJ**: the picks (taken, all twelve, on 2026-12-18); the two secrets set from BDR’s files
  by path, never opened, pasted, or attached in a conversation (`workers/CLAUDE.md`); and
  `ATTESTATION_REQUIRED` in production’s configuration, in the change that opens accounts.
- **The checks are built** (2026-12-30): `src/attestation.js`, `src/app-attest.js`, and
  `src/play-integrity.js` in `workers/notebook-service/`, whose README has the commands that set the
  two keys (“The apps’ attestation”).

### The preview’s way in

**On the preview only, and never part of the interface.** It was built before sign-in (step 4c)
and stays beside it (step 4e changed neither request), because a client under test needs accounts
without a ceremony and Sign in with Apple and with Google are off until their client ids arrive.
The preview service hands a session for a named test account to whoever holds the preview’s
secret. Both requests answer `not_found`, exactly as a path that was never written does, unless
the deployment’s own configuration turns them on, names itself the preview, and has the secret.
Production is given none of the three.

```text
POST /preview/session    { "secret": "<the preview's secret>", "account": "<a made-up name>" }
  → { "token": "<43 characters>", "expires": "<time>" }

POST /preview/passkeys   { "credential": "<1 to 1,023 bytes>", "syncs": true }
  → { "id": "<uuid>", "credential": "<bytes>", "syncs": true }
```

- **An account’s name** is 1 to 64 of `A`–`Z`, `a`–`z`, `0`–`9`, `.`, `_`, and `-`: a label for a
  test, never a person’s name or address. The same name is always the same account, so several
  devices under test share one by sharing a name, and a new name is a new, empty account.
- **`/preview/passkeys`** lists a passkey as one of the account’s ways in with no ceremony, so a
  client can run the passkey holder’s checks without a real passkey. It follows the rule the real
  request does: once the account has a notebook, it needs an open session. **A passkey listed this
  way has no public key**: it can hold the key if `syncs` is true, it can sign no one in, it
  doesn’t count as a way that can when the last way in is being removed, and listing it doesn’t
  move the lists’ version, as it didn’t before step 4e. A real passkey with the same credential id
  can’t then be added to that account (`exists`).
- **A way in of the kind `preview`** is what `/preview/session` makes, one for each test account.
  An account made this way can add a real passkey (`POST /ways/passkey`) and then be signed in to
  by it.
- **Everything on the preview is test data and may be wiped at any time.**

### What the service answers when it refuses

Each refusal is one word in `error`, with the HTTP status beside it. What else the body carries is
there to save the client a request.

| `error` | Status | Also carries | What it means, and what a client does |
|---|---|---|---|
| `sign_in` | 401 | `reason: "wrong_proofs"` after a fifth wrong proof | No session, or one that ran out or was ended. **Sign in again** |
| `suspended` | 403 | `notice`, the account’s `suspended` notice (or `null`) | **The account is suspended** (under “A notice from the service,” “A suspended account”). Checked after the session and before everything else, on every request but five. **Stop syncing, keep the notebook, and show the notice’s words**; don’t sign the reader out. Syncing starts again once `GET /account` answers `suspended: null` |
| `not_open` | 403 | `kid`, the current one | The session hasn’t proved the current key. **Fetch the keyring, check it, prove** |
| `old_key` | 409 | `kid`, the current one | The request named or was sealed under a key that is no longer current. **The same** |
| `wrong_proof` | 403 | `left`, the tries left | The proof isn’t the current key’s. The device’s keyring is wrong or behind |
| `lists_changed` | 409 | `lists`, the current version | **The lists changed.** Fetch them and start the step again |
| `already_set_up` | 409 | `notebook`, its id | The account has a notebook. **Join it instead** |
| `no_notebook` | 409 | | The account has none yet. Set one up |
| `exists` | 409 | `what`: `device`, `holder`, `recovery`, `passkey`, `approval`, `grant`, `way`, or `waiting` | That id, or the one thing of that kind, is already there. For `passkey` and `way` under “Signing in” and “Ways to sign in”: it is some account’s way in already. For `waiting`: a request to delete or replace is already waiting |
| `gone` | 410 | `what`: `device`, `holder`, `approval`, `challenge`, `way`, or `waiting` | **Gone**: an approval ran out, a device has no entry, the holder a device came in through was removed, a sign-in challenge ran out or was used, a way in isn’t this account’s, or no request is waiting to cancel |
| `not_found` | 404 | `what: "keyring"` from `GET /keyring` | No such path, a way to sign in that is off here, or no sealed keyring for that device |
| `bad_request` | 400 | `field`, the member at fault (`device.card.nonce`, `holders[0].kind`, `put[2].kid`, `credential.response.signature`, `idToken`, `Content-Type`, `body`) | The request isn’t in the form above. A fault in the client |
| `not_allowed` | 422 | `rule`, below | The request is well formed and breaks a rule of the interface |
| `passkey_refused` | 403 | `reason`, the check that failed (under “Signing in”) | A passkey’s answer didn’t pass. **Start the sign-in again** from new options; for `unknown`, the service has no such passkey |
| `token_refused` | 403 | `reason`, the check that failed (under “Signing in”) | An identity token from Apple or Google, or Apple’s code, didn’t pass. **Start the sign-in again** |
| `attestation_refused` | 403 | `reason`, the check that failed (under “The apps prove they are the apps”) | An app’s proof that it is the app didn’t pass, and this device can’t make a passkey account here. **Offer the reader another way**; a retry starts from new options |
| `provider` | 502 | `which`: `apple`, `google`, or `turnstile` | Apple, Google, or Cloudflare’s Turnstile check (under “Signing in”) couldn’t be reached, or answered wrongly. Nothing was written. Try again later (for `turnstile`, with a new token) |
| `too_large` | 413 | `limit`, and `what: "rows"` for too many rows; or, for the account’s ceiling, `what: "account"` and `limits: { rows, bytes }` | **Too large**: a body over 4,194,304 bytes (`limit` alone), or more than 500 rows in one request (`what: "rows"`, `limit`). Or **the account is full** (`what: "account"`, under “Records”): nothing of the push was stored, and sending it again changes nothing until the account shrinks |
| `too_many` | 429 | `what`: `devices`, `holders`, `approvals`, or `ways`; `limit` | A list is full, or three approvals are in progress |
| `slow_down` | 429 | `retry`, the seconds to wait; and the header `Retry-After` | This address has asked too often (under “How often a client may ask”). **Wait that long**, then send it again |
| `busy` | 503 | | The notebook changed three times while the request was being checked, or a way in was removed while a sign-in through it was being checked. Send it again (a sign-in: start it again) |
| `error` | 500 | | The service failed. Send it again later |

The rules a `not_allowed` names: `holder_needed` (a notebook always has a holder), `one_recovery`,
`one_holder_per_passkey`, `passkey_unknown` (the credential isn’t one of this account’s passkeys),
`passkey_not_synced`, `distinct_ids`, `own_device`, `every_device` and `every_holder` (a change of
key must name each one the service has, once), `keep_own_device`, `already_open` (a device that
has the key has no approval to ask for, and no notebook to replace), `requester`, `no_grant`, and from step 4e `prf_results`
(a passkey’s response still carries the PRF’s output), `last_way` (the last way that can sign the
reader in can’t be removed), and `passkey_holds_key` (remove the passkey as a holder first); and
from step 4h `turnstile` (where the check is on, a browser’s request to begin a new account
carried no Turnstile token, one that isn’t text of 1 to 2,048 characters, one Cloudflare
refused, or, from Audit 9, one made on a host that isn’t the deployment’s own: get a new token
from the widget and ask again).

**From draft 3, in the service since step SK3** (under “The spare key”): `not_allowed` gains the
rules `service_key`,
`service_holder`, `one_service`, `fresh_sign_in`, `one_device`, `new_session`, and `own_entry`
(left out of this list until step SK2; the iOS app found the slip), and `exists`
may carry `what: "service"`. `gone` with `what: "holder"` also answers `POST /keyring/service`
where the notebook has no live service’s holder. `error` (500) is also what a deployment
answers when its own service key is broken, or a stored service’s holder no longer passes its
checks: sending the request again changes nothing until the deployment is mended.

**From the notice, in the service since 2026-12-15** (under “A notice from the service”): the
word `suspended`, in the table. Only `not_found` (a path the service doesn’t have), `slow_down`,
and `sign_in` come before it. `POST /notices/shown` answers `not_open`; `not_allowed` by the
rule `new_session`, with `until`; and `bad_request` with `field` `ids` or `ids[1]`.

**From the apps’ attestation, in the service since 2026-12-30** (under “The apps prove they are
the apps”; “Still open,” 172): `not_allowed` gains the rule `attestation` (a new passkey account
from an app, where the deployment requires the proof, carried none), and a new word,
`attestation_refused` (403), carries `reason`: `form`, `chain`, `nonce`, `key`, `app`, `counter`,
or `environment` for App Attest, and `form`, `test`, `nonce`, `package`, `time`, `app`, or
`device` for Play Integrity. A client treats them alike: this device can’t make a passkey account
here, and the reader is offered another way. The rule is answered only where the proof is required,
which is nowhere yet.

**“Conflict” is not a refusal**: it is one row’s answer inside a `POST /rows` that was answered
200 (above). **“Waiting” is not a refusal either**: a request that must wait is answered 200 with
`waiting`, and every session reads it in `GET /account`. The
preview’s way in adds one word of its own, `preview_secret` (401).

## Later

- **Enforcing signatures**, with the keys every device already has (under “The signing key”).
- **A security key as a holder**, for a reader who would rather carry the key than sync it.
- **Moving a holder’s anchor forward** whenever a device that has the keyring uses the passkey, so
  that an anchor never stays older than the last removal for long.
- **A trusted contact** who can approve a device (as Apple offers) would fit as one more holder.
- **The passphrase lock** for a shared computer, and **“Connect your phone”** (both under “Where
  each client keeps its keys” and “The link”), after February 10.
- **A post-quantum key exchange**, when all three platforms have one.
- **A device’s own proof**, so that a session can attach only to the device whose key it holds.
  The key proof shows the notebook’s key and not the device’s, so a session that has the key and
  isn’t new can attach to any listed device’s entry. Draft 3 keeps a session that is new to its
  own entry by the token of the device’s last session (under “A session new to the notebook”). A
  signature by the device’s signing key over a challenge from the service would do it for every
  session, and needs the service to know each device’s public key, which today is inside its
  card.
- **Telling a reader at once** that a new device opened their notebook, by a push notification.
  Today a device says so when it is next opened: no client has push for this, and the service
  keeps no address to write to.

## Sheet links

Short links for shared sheets on the service (`STUDY-DESK.md`, M14) are undecided (the call,
2026-11-23: “let’s brainstorm”). If they come, a shared sheet is sealed under a fresh random key
carried in the link after the `#`, as `share1.` links carry the whole sheet today. It would use
nothing from the notebook’s keys, so sharing one sheet could never open the notebook. Nothing in this
file depends on that choice.

## The test vectors

As with the anchor text and the merge rules, **one file of known inputs and outputs that all three
clients run in their own tests.** BVJ’s side wrote it (BVJ, 2026-11-23), in step 4b, built the
same day against draft 2 as written. **The reference is the code the website ships**, not a second
copy under `scripts/`:

- `src/lib/desk-crypto.mjs`: the reference. Pure, on WebCrypto, with no storage and no network, so
  the website’s connector, the vector builder, and the tests all import the same functions. Every
  random input is an argument with a random default, which is how the builder fixes each one.
- `scripts/build-notebook-crypto-vectors.mjs` (`npm run build:notebook-crypto-vectors`): writes the
  file. On demand only, and the file is committed, like `build:anchor-vectors`. Running it twice
  gives the same bytes. `scripts/lib/p256-fixed.mjs` does the two things WebCrypto can’t, for
  vectors only: a public key from a private scalar, and a signature with a chosen number.
- `test/fixtures/notebook-crypto-vectors.json`: the vectors. Both apps fetch it from this repo, as
  they do the anchor vectors. Its `vectorsVersion` moves whenever a value in it does.
- `test/fixtures/published-crypto-vectors.json`: the few published cases the reference is run
  against first, each with its source named (below).
- `test/desk-crypto.test.js`: checks the file against the reference, in `npm test` and in
  `npm run test:desk`: the published cases first; then that the committed file is byte for byte
  what the builder makes; then every group, from each case’s `given` to its `expected`; then
  `node:crypto` as a second implementation on the file’s own values; then, with real randomness,
  that what the reference seals, it opens.

**The file is not only the reference agreeing with itself.** Before any of LIT’s own vectors, the
reference’s primitives pass published ones, committed with their sources so no test reaches the
network:

| What | Source | What it covers, and doesn’t |
|---|---|---|
| HKDF-SHA-256 | RFC 5869, Appendix A.1 to A.3 | Extract and expand, with a salt, a long input, and the empty salt this file writes as 32 zero bytes |
| HMAC-SHA-256 | RFC 4231, test cases 1 to 7 | Short and long keys and data, and the truncated case |
| AES-256-GCM | Project Wycheproof, `aes_gcm_test.json` (eleven cases with a 256-bit key and a 96-bit nonce, at a named commit) | Seven that must seal and open exactly, with and without AAD and plaintext, and four that must not open (a changed tag). Not other nonce or tag sizes, which this file never uses |
| HPKE, the notebook’s exact suite | The CFRG’s full vector file for RFC 9180 (`test-vectors.json` in `cfrg/draft-irtf-cfrg-hpke`, at a named commit): base mode, KEM `0x0010`, KDF `0x0001`, AEAD `0x0002` | The shared secret, the key schedule, and the seals at sequence numbers 0, 1, 2, 4, 255, and 256, from both the sender’s and the recipient’s side. **RFC 9180’s printed appendix has no case for this suite**, so this file, which the RFC names as the home of its full set, is the published source. Not the PSK and Auth modes, the export interface, or deriving a key pair from a seed, none of which the notebook uses |
| HPKE, the nearest suite the RFC prints | RFC 9180, Appendix A.3.1 (the same KEM and KDF with AES-128-GCM), compared with the RFC’s own text | The same code with one parameter changed, so the hand-written KEM and key schedule are held to the RFC’s page as well as to the CFRG’s file |

On top of those, LIT’s own values are checked against `node:crypto`, a second implementation, in
the builder as each is made and again in the test on the committed file: the `hkdf` group’s
outputs, each record `seal` made (sealed by the one, opened by the other), the key agreement
behind an HPKE seal, every key pair’s public key, both approval MACs, and the signatures in both
encodings. No published vector exists for the notebook’s own constructions (a row’s AAD, a card, a
holder, an approval), which is what the file is for.

**How the file is written.** Every random input (keys, nonces, codes, a passkey’s PRF output, the
sender key of each HPKE seal) is fixed and written into the file, every private key comes with its
public key, and byte strings in it are lowercase hex. That includes a row’s `nonce` and `ct`, which
the service carries in base64url. The exceptions are inside text this file defines: a `plaintext`
(JSON as it is sealed) and a MAC’s input carry their byte strings in base64url, as on a device.
Each case has a `why`, a `given`, and an `expected`, and a case that must be refused has
`expected.refused` with a word from the file’s `refusals` list, plus `aside: true` or a holder’s
`check` where the two kinds of refusal differ. **To reproduce a ciphertext a client seals the
`plaintext` given, byte for byte**; what it makes with its own JSON writer differs, and it checks
that by opening it again. Each group says what it tests:

| Group | Given | Expected |
|---|---|---|
| `hkdf` | an input and each label | each derived key |
| `keyProof` | a notebook key | the proof, and the hash the service stores |
| `recoveryCode`, `approvalCode` | bytes; typed forms (lowercase, spaces, `O`, `I`, `L`; a tab, line breaks, dashes, no-break and zero width spaces, and every removed character at once; an underscore, a full stop, a fullwidth digit, a look-alike letter, `U`, too few and too many characters); for the recovery code, groups typed back | the text; the bytes, or the refusal and why; whether a typed group matches |
| `base64url` | byte strings of several lengths; text with padding, `+`, `/`, a space, an impossible length, leftover bits | the text; refused |
| `seal` | a record’s serialized text, a notebook key, `kid`, nonce | the row, the AAD (as text and as bytes), the padded length, the ciphertext, exactly. Records of several kinds, a trash record, text beyond ASCII, a record that takes no padding, one record written with its keys in another order; refused: a record whose `id` holds a line feed, and one with a lone surrogate |
| `open` | the rows `seal` made, and rows a client must also accept (times written two ways for one instant, a `null` `deletedAt`, an older `kid` the device still holds, bytes that begin with a byte order mark, an emoji written as two `\u` escapes, two member names that are canonically equivalent) | the record |
| `openRefused` | a row with one byte or one plain field changed, the wrong key, a wrong length, bytes that aren’t JSON, a lone surrogate (high, low, a pair reversed, in a member’s name), a record whose `id`, `modified`, or `deletedAt` disagrees with the plain fields (an `id` canonically equivalent but not the same included), a time with a digit that isn’t `0` to `9`, an unknown `v`, a `kid` not held | a refusal, which, and whether it means “aside” |
| `padding` | lengths around each multiple of 256, and at both ends | the padded length and the ciphertext’s; refused: 0, and one byte past the ceiling |
| `keyring` | valid and invalid keyrings (a `kid` missing from 1 to `current`, one repeated, a short key, an unknown `lit` or `v`, a lone surrogate); for a device holding given keys, keyrings from the service that drop a key, change a key’s bytes, name another notebook, or go backward | accepted, or the refusal and why |
| `hpkeOpen` | a private key and its public key, `enc`, a ciphertext; the same with a byte changed, the wrong recipient, an `enc` off the curve | the keyring, with the shared secret, key, and nonce along the way; refused |
| `card` | a notebook key, a card with `public` and `sign`, its AAD fields; a card with a field this version doesn’t know, sealed again under a new key; cards a client won’t write | the sealed card; refused under another device’s id, another notebook, another `kid`, as a holder’s card, and with a lone surrogate in its name; the unknown field still there |
| `holderCard` | a notebook key, a holder card of each of the three kinds, its AAD fields; cards a client won’t write; a card of a kind this version doesn’t know, with a field it doesn’t know, at a change of key | the sealed card; refused under another holder’s id, and as a device card; refused to write: a `service` card with a `credential`, a passkey’s card without one, a kind the client doesn’t know, a `public` that isn’t a point; the unknown kind’s card sealed again with every field still there, and the new keyring sealed to its `public` |
| `prf` | the fixed input | its bytes, its base64url (as Android’s request JSON carries it), and the hashed form the standard sends to the passkey; a passkey response with `prf.results`, and the same response as it may be sent to the service |
| `passkeyHolder` | a PRF output, a nonce, a holder record, the keyring sealed to it | the passkey key; the sealed record and its opening; the keyring accepted. Refused, with the check that stops it: the wrong PRF output; a record of the other kind or another id; a `credential` that isn’t the passkey that answered; a `public` that isn’t `d`’s (another pair’s, and `d`’s with `y` negated); a lone surrogate; a keyring that lacks the anchor’s key, holds other bytes for it, or names another notebook |
| `recoveryHolder` | a code, a nonce, a holder record, the keyring sealed to it | the same, from the code key |
| `serviceHolder` | the service’s two test key pairs, each with its `sk`; a holder record of kind `service`, the sender key of its seal, the keyring sealed to the holder, the `kid` the request is sealed under, and a proof’s hash; records and seals a client won’t write; records to move to the next service key | **the service’s four checks**: the sealed record (`enc` and its ciphertext), its opening with the service key’s private half, with the shared secret, key, and nonce along the way, and the keyring accepted, also after a change of key that keeps the holder. Refused, with the check that stops it: the wrong service key, a changed byte, an `enc` off the curve, a keyring’s label, an AAD; a record of another kind, id, notebook, `v`, or `sk`, with no `sk`, with a `public` that isn’t `d`’s, or with a lone surrogate; a keyring changed, sealed to another key, naming another notebook, or whose `current` isn’t the `kid` given; a keyring that lacks the anchor’s key or holds other bytes for it; a current key whose proof doesn’t hash to the hash given; and three cases that fail two parts at once. Refused to write: a `credential`, no `sk`, an `sk` that is 0, negative, not a whole number, or text, an `sk` on another kind, a service key that isn’t a point, a record sealed to another key than its `sk` names. Two records moved, one of them with white space and members this version doesn’t know: each with only the digits of its `sk` changed, opened under the new key, and refused under the old |
| `handOver` | a device’s key pair, the account’s notebook, a keyring sealed to the device with the `kid` the answer names; for a device that holds keys, its keyring | accepted by a device that holds nothing, and by one that holds older keys or the same ones. Refused: another notebook, a `current` that isn’t the answer’s `kid`, a changed byte, another device’s seal; for a device that holds keys, each of the three checks under “The keyring”; and three cases that fail two checks at once, to fix which is named |
| `holderList` | the keys a device holds, and a holder list as the service answers it: each entry’s id, the service’s word for its kind, `dead`, and its sealed card with the card’s `kid` | for each entry, whether its card opens under the current key, and the card’s own kind; whether “End-to-end encryption” is on; the service’s holder’s id; whether a dead one is to be replaced; whether a kind is unknown; and which holders the next keyring is sealed to. Among them: a removed service’s holder put back with its card under an older key the device still holds (unknown, the option on, no keyring), the same marked dead (no new holder), a dead holder whose card opens, a kind no version knows, the service’s word for a kind contradicted by the card, a card under the current key whose entry names an older `kid` (unknown), a dead entry whose card opens with another kind (nothing made), and two cards of kind `service` |
| `approval` | a code, a request with both public keys, a grant | the approval id and both MACs, with each MAC’s input as text; the grant accepted. Refused: a key, the model, the device id, or the MAC of the request changed; `enc`, the ciphertext, the `kid`, or the MAC of the grant changed; a grant whose `kid` isn’t its keyring’s; a card for another device, or one naming another device key or another signing key |
| `signingKey` | a P-256 signing key pair; a message and its signature as `r ‖ s`; the same signature in DER | the public key as `sign` carries it; the signature verified; a changed byte refused; each form converted to the other; DER that isn’t strict refused |
| `point` | public keys on and off the curve, compressed, too short, with a coordinate past the field’s size | accepted, or refused |
| `walkthrough` | a first device under “follows my account,” a second joined by passkey, a third approved, the first removed, a switch to “this device only” with a recovery code made, a recovery by code, forged keyrings; and, under `spareKey`, a second notebook at the default: a first device, a second handed the keyring, the first removed with the service’s holder kept, the option turned on with a recovery code made, the option turned off again, and the service key replaced | every value along the way, each forgery refused, and what the service has at each of its checks |

HPKE makes a fresh key pair each time it seals, ECDSA a fresh number each time it signs, and
CryptoKit can be handed neither, so the HPKE cases run in the opening direction and the signing
cases in the verifying one. The sender’s key and the signing number are in the file all the same,
for a client that can fix them. Each client also checks that what it seals, it opens, and what it
signs, it verifies.

**What the vectors can’t reach:**

- **The passkey itself.** No test can ask Apple’s or Google’s passkey for its secret. `prf` and
  `passkeyHolder` start from the 32 bytes. That every client gets the *same* 32 bytes from one real
  passkey is a test on real devices (under “Still open”).
- **Where each client keeps its keys.** A non-extractable `CryptoKey`, the Keychain, the Keystore,
  and what a backup copies are each platform’s to test.
- **The service.** What it checks, the key proof as a request, and sessions are tested with the
  service (step 4c). The vectors give the proof and its hash, and the rows a service must accept.
- **Randomness.** The file fixes every random input. That a client’s own nonces, keys, and codes
  come from the platform’s random source is for its own review.

**Version 5, for the spare key (step SK2, built 2026-12-13).** The reference, the file, and the
table above are version 5, which knows the third kind of holder. **No case of version 4
changed**: every value version 4 had is in version 5 byte for byte, but for four that describe
the file (`vectorsVersion`, `specDraft`, the sentence beside the word `record` under
`refusals`, and `holderCard`’s `about`). A client that passes version 4 passes those cases
still. What version 5 adds:

- **The group `serviceHolder`**, as planned: the service’s four checks, for the service’s own
  tests, with its two test key pairs. **A client only ever seals this record**, so each client
  checks its seal by opening it with the vector’s private half, in its tests alone, and runs
  `write`, the records and seals it must refuse to make (from the Android app’s answer). Its
  `move` is the service sealing a record again for a new service key.
- **The group `handOver`**, as planned, with the word for a `current` that isn’t the answer’s
  `kid` and the cases that fail two checks at once (from the Android app’s answer).
- **The group `holderList`**, which the plan didn’t have (from the iOS app’s answer): a whole
  holder list handed to the client, since nothing else tests *which* key a client opens a card
  under.
- **In `holderCard`**: a card of kind `service`; `write`; and `reseal`, a card of a kind no
  version knows with a field no version knows, kept at a change of key (from both apps’ answers).
- **In `openRefused`**: a time with a digit that isn’t `0` to `9` (from the Android app’s
  answer). It isn’t about the spare key.
- **In `walkthrough`**: `spareKey`, a second notebook under the default, which has the case both
  apps asked for (a device removed under the default, the service’s holder kept, the checks
  passing with an anchor older than the current key).
- **The label `lit-notebook/1 service`** in the file’s list of labels.
- **Two new words in `refusals`**, where the plan expected none: `currentKid` (a keyring whose
  `current` isn’t the `kid` it came with: a hand-over’s answer, or the request a service’s holder
  was sent in) and `proof` (a service’s holder whose keyring’s current key doesn’t make the proof
  whose hash was given). The Android app asked which word a hand-over’s case takes, and guessed
  `grantKid`, whose meaning in the file is a grant’s. Each of the two is a check no version 4
  word names (“Still open,” 111).

**What version 5 still can’t reach**, beyond the list above: the service’s own requests and
their order (`service_key`, `fresh_sign_in`, `one_device`, `new_session`, `own_entry`, and
`was`), which the service’s own suite tests (step SK3: `workers/notebook-service/test/`); and
what a client says to its reader.

## Departures from earlier documents

1. **The reader chooses whether the key follows their account, and a passkey carries it.** BDR’s
   proposal (§9) described the key “synced by iCloud between a reader’s Apple devices,” and draft 1
   kept the key on the device only. Neither puts a LIT key in iCloud Keychain now (under “iOS”).
2. **Only a client can drop a trash record’s copy after 30 days.** The proposal’s sketch (§7) had the
   service drop it. Under encryption the service can’t open a trash record, so the first device to
   drop the copy pushes the tombstone (under “Opening”).
3. **The row gains `v`, `kid`, and `nonce`** beside the agreed plain fields. Additions, not changes.
   They are in the format’s “How each store holds the records” since the freeze work (step 4d,
   2026-11-24), which lists the row’s fields and points here for the rest.
4. **The service doesn’t apply the format’s cap on a clock running ahead.** The format says “a sync
   service’s cap is its own clock.” Under encryption the service can’t clamp a sealed time, so each
   receiving device caps against its own clock (under “A record on the service”). The format’s
   sentence changes with the freeze work, if BDR agrees. BVJ said yes on 2026-11-23, with a merge
   test added in the same step: two devices whose clocks differ must still agree on which edit
   wins. **Step 4d changed the sentence and added the test** (2026-11-24; confirmed by BDR on
   2026-12-14, as the format records, and covered again by BDR’s yes of 2026-12-18):
   merge vectors version 9, and the format’s “Clocks,” “Two devices whose clocks differ,” which
   says what the agreement comes to. Within the format’s five minutes of skew the two agree at
   once; further apart, once the slower clock reaches the stamp, the faster clock’s edit winning;
   and an exact tie in `modified`, which differing clocks make likely, is settled only by `rev`.
5. **Passkeys are part of the launch**, where the call had them “if the schedule holds.”
6. **The service holds a key by default** (draft 3). The call of 2026-11-23 chose end-to-end
   encryption at launch, and BDR’s rule of 2026-10-07 was that LIT must hold nothing that opens a
   reader’s notes. Since 2026-11-26 (BVJ, on BDR’s proposal of 2026-11-25) that is each reader’s
   option, and by default the service keeps a spare key (“The service’s holder”). The privacy
   page’s sentence changes with it, in step SK5.

## Order of work

The plan is `STUDY-DESK.md`, “Order of work,” 4, steps 4a to 4l. What this file is to each:

1. **4a, draft 2.** BDR’s Claude reviews it, and BDR confirms or changes the calls marked “for
   BDR to confirm.” Answers go in `STUDY-DESK-FOR-THE-APPS.md`, under “Waiting to hear from the
   apps.”
2. **4b, the reference and the vectors** (under “The test vectors”), by BVJ’s side. **Built
   2026-11-23**, with what it changed here under “Changed in step 4b.”
3. **4c, the service on a preview address**: `workers/notebook-service/`, built to “The service’s
   interface.” With 4a and 4b it is the gate of about December 15. **Built 2026-11-23**, with what
   it changed here under “Changed in step 4c.” Deploying it to the preview address is BVJ’s to do
   or to ask for (the service’s README has the steps).
4. **4d, the freeze**, on 2026-12-22 (tentatively December 24, until BVJ’s answer of 2026-12-18):
   this file freezes with the format. A change after that is a new version (`/2` labels, `v` 2),
   never a quiet edit.
5. **4e and 4f, sign-in and the account work on the service**: the ceremonies this file leaves to
   them, the seven-day wait, and deleting an account. **4e is built (2026-11-24)**: a passkey signs
   in on the preview, and Apple and Google wait on client ids from BDR (“Changed in step 4e”).
   **4f is built (2026-11-24)**, with production prepared and not deployed (“Changed in step 4f”).
6. **4g and 4h, the website’s connector and account pages**, on `src/lib/desk-crypto.mjs`, with the
   full Content Security Policy enforced first (4i).
7. **Both apps build against the vectors and the preview service** (IOS-108, NB15) with sign-in
   (IOS-106, NB13), in January.
8. **4l, the private beta**, where the passkey paths are tried on real Apple and Google accounts.

**The spare key** (BVJ, 2026-11-26) is five more steps in the same plan (“Order of work,” 4, “The
spare key”), each a pull request of its own, in this order, and each before accounts open:

9. **SK1, draft 3 of this file** (2026-11-29): words only. BVJ checks it, and BDR’s Claude reviews
   it before the freeze. Answers go in `STUDY-DESK-FOR-THE-APPS.md`, by the numbers 94 to 110.
10. **SK2, the reference and vectors version 5** (under “The test vectors”). **Built
    2026-12-13**, with what it changed here under “Changed in step SK2,” and its picks under
    “Still open,” 111 to 122, which BVJ took as written that day.
11. **SK3, the service**: the service key, its holder and the four checks, the hand-over, the
    record of hand-overs, and what BVJ decided for 100 and 101. BVJ types the secret for the
    preview first. Its merge redeploys the preview the apps build against. **Built 2026-12-13**,
    with what it changed here under “Changed in step SK3,” and its picks under “Still open,”
    123 to 130. BVJ made the preview’s key that day, and took the eight picks, 129 with a
    change.
12. **SK4, the website**: setup under the default, joining by the spare key, the option on and
    off, the announcements, and Apple and Google first on the sign-in page. **Built
    2026-12-14**, with what it changed here under “Changed in step SK4,” and its picks under
    “Still open,” 131 to 138, which BVJ took as written that day.
13. **SK5, the words**: `/privacy`, the Terms, the help page, and each page’s own lines, true at
    each setting, after Fable’s research on the lawyer questions.

## Where this came from

- Draft 1 of this file, by BDR’s Claude (PR #680, 2026-11-23), and the independent review it was
  given by a separate Claude session, which found that a device would have accepted a keyring the
  service sealed (refused under “The keyring”), that device entries weren’t bound to their devices
  (now cards), and nine smaller points, all kept here.
- BVJ’s answers of 2026-11-23: `STUDY-DESK.md`, “Decisions,” 2026-11-23, and “Order of work,” 4.
- `LIT Handoff/PROPOSAL-ONE-NOTEBOOK-THREE-HOMES-2026-10-06.md`, BDR’s proposal: §4, §6, §6b, §7, and
  §9.
- `STUDY-DESK.md`: “One notebook, three homes,” “To freeze before Christmas,” “What an account system
  takes,” D5, and M14. `STUDY-DESK-FORMAT.md`: “Fields every record carries,” kind 10, “Clocks,” and
  “How each store holds the records.” `src/lib/desk-records.mjs`: `MAX_RECORD_BYTES` and
  `TRASH_DAYS`.
- The Study Desk call worksheet, 2026-11-23, and Claude’s explanation of its item D5 written for
  the call.
- iOS: Linear IOS-106 and IOS-108. Android: `ROADMAP.md` rows NB13, NB15, and NB16. Read by draft
  1’s author, not by this one, which has no access to the apps’ repositories. The iOS app targets
  iOS 26; the Android app supports API 26 and later.
- The documentation listed under “Where a passkey can carry a key,” read on 2026-11-23.
- For step 4b: RFC 5869, RFC 4231, RFC 9180 and the CFRG’s full vector file for it, and Project
  Wycheproof’s AES-GCM cases, each read on 2026-11-23 and named with its address in
  `test/fixtures/published-crypto-vectors.json`.
- For draft 3: BDR’s proposal of 2026-11-25, “Synced notes: three privacy levels”; BVJ’s decision
  of 2026-11-26 and the plan’s steps SK1 to SK5 (`STUDY-DESK.md`, “Decisions,” 2026-11-26, and
  “Order of work,” 4, “The spare key”); and BDR’s answer to ask 23 on 2026-11-27
  (`STUDY-DESK-FOR-THE-APPS.md`). The seal is RFC 9180’s, as every HPKE seal here is. Apple’s
  Stolen Device Protection is named only as the plan names it, for its hour’s wait; its
  documentation was not read for this draft.

## Changed since draft 1

1. **Passkeys carry the key at launch.** Draft 1’s “Later: the passkey carries the key (K2)” is now
   “Holders,” “The passkey,” and “By passkey,” and the recovery code is the fallback.
2. **The reader’s choice**, “follows my account” or “this device only,” with what each means for a
   new device, a lost device, and a removed one (“Where the key lives” and “What removing a device
   means”).
3. **The recovery code is optional where a passkey holds the key**, and a notebook always has at
   least one holder.
4. **The recovery record became a holder record**, the same shape for a code and a passkey, and
   holders have cards as devices do. The keyring no longer names the recovery public key, and its
   `kid`s must run from 1 to `current`.
5. **The signing key**: P-256, made with the device key, carried in the card as `sign` and in an
   approval’s request, checked by nothing yet. Sealing a card again keeps fields a client doesn’t
   know.
6. **The key proof**, and with it “The service’s interface”: every request, and what the service
   checks. Records now go only to a session that has proved the key.
7. **A device makes its own id**, and keeps it across sessions. An approval ends with the new
   device accepting it.
8. **A device told it was removed keeps its keys** until the reader signs it out.
9. **The service leaves the clock cap to devices** and refuses a ciphertext whose length isn’t a
   padded one.
10. **“Where a passkey can carry a key”**: what each platform’s own documentation says, with links.
11. **“The test vectors” and “Order of work”** follow the plan: BVJ’s side writes them, and the
    reference is `src/lib/desk-crypto.mjs`.
12. **Settled, and no longer open**: the setup sentence, two groups typed back, seven days, the
    second way in, `deletedAt`.

## Changed in step 4b

Step 4b built the reference (`src/lib/desk-crypto.mjs`) and the vectors against draft 2 as it
stood. Code can’t leave a sentence half-read, so wherever draft 2 was silent, loose, or wrong, the
text was changed here in the same pull request, and the reference does what the text now says.
**None of these changes a decision of draft 2.** The ones marked **(a choice)** could reasonably
have gone another way: each took the smallest reading, and is under “Still open,” 22 to 30. BVJ
said yes to all nine on 2026-11-23, and BDR said “OK as built” to all nine on 2026-11-29.

1. **HPKE’s published vectors** (“Fixed choices,” “The test vectors”). Draft 2 said the hand-written
   HPKE is checked against “the CFRG’s published RFC 9180 test vectors for this suite.” RFC 9180’s
   printed appendix has no case for this suite: its P-256 case uses AES-128-GCM. The CFRG’s full
   vector file does have it, and the reference passes that case and the RFC’s printed one through
   the same code. A wrong statement, corrected.
2. **Every HPKE seal is single-shot** (“Fixed choices”): `info` is the label’s ASCII bytes, the AAD
   is empty, and one ciphertext comes from each sender key. Draft 2 said so only inside step 5 of
   “By approval.”
3. **What “a valid point” is** (“Fixed choices”): 65 bytes, uncompressed, each coordinate less
   than the field’s size, on the curve; checked by hand before any platform call.
4. **Base64url is read strictly** (“Fixed choices”), so each byte string has one spelling. **(a
   choice)**
5. **“Lines” with an empty last value** (“Fixed choices,” “Sealing”): the line feed before it
   stays, so the AAD of a row that has no `deletedAt` ends with a line feed. Draft 2’s two
   sentences (“none at the end,” “an empty line”) could be read either way. Also that a `kid` in
   lines is decimal digits with no sign and no leading zero.
6. **Ids** (“Fixed choices”): a device makes a version 4 UUID; a check asks for the form only.
7. **Refusals have reasons** (“Fixed choices”), named by one word each in the vectors file.
8. **The keyring’s own checks** (“The keyring”) also refuse bytes that aren’t a JSON object; the
   order of `keys` means nothing; an unknown field is ignored and not carried forward **(a
   choice)**; and where more than one of the three acceptance checks fails, the report is the
   first of “another notebook,” “backward,” “a key changed” **(a choice)**.
9. **A sealed card and a sealed holder record are a nonce and a ciphertext, unpadded** (“Device
   keys and device cards,” “Holders”). Draft 2’s formulas named the nonce and didn’t say where it
   travels. Their spelling in a request is step 4c’s. **(a choice)**
10. **Reading a card** (“Device keys and device cards”): `public` must be a point or the card is
    refused; `sign` isn’t checked on reading. Draft 2 said only what a client won’t write.
11. **Sealing a card again** (“Device keys and device cards”): the opened bytes are sealed again
    as they are, which is how every field is kept; the vector’s ciphertext is those bytes’.
12. **`platform` is `ios`, `android`, or `web`** (“Device keys and device cards,” “By approval”).
    Draft 2 named the field and gave it no values. **(a choice)**
13. **A holder’s second check covers the shape of its keys** (“Holders”), and a client reports
    which of the four checks stopped it. Noted too: the one case no vector tests.
14. **How a typed code is read** (“The recovery code”): only U+0020 and U+002D are removed, other
    white space and dashes are refused, characters are checked before the length, and a group
    typed back is read by the same rules. **(a choice)** **Changed later on 2026-11-23**: white space,
    invisible characters, and dashes are removed, by the list in that section (vectors version 2).
15. **The PRF** (“The passkey”): the hashed form written out, and that `results` is the one member
    removed from a response.
16. **A row’s `deletedAt`** (“A record on the service”): left out for a record that isn’t trash,
    where draft 2’s example showed it on every row; a `null` reads as left out **(a choice)**; and
    a trash record is one whose `kind` is `trash`.
17. **Sealing** (“Sealing”): each client seals its own serialization, and the smallest ciphertext
    is 272 bytes.
18. **Opening, step by step** (“Opening”): the order of checks; which refusals mean “aside”; the
    client’s own check of the ciphertext’s length **(a choice)**; that the opened bytes must be
    UTF-8 and a JSON object; that a row with a `deletedAt` for a record that isn’t trash is
    refused; and the exact rule for “the same instant” **(a choice)**.
19. **By approval**: the grant’s card takes its platform from the request and its `added` from
    the approving device; the card is not under the grant’s MAC, and why that is enough; the order
    of the new device’s checks.
20. **The signing key** (“The signing key”): what the vectors hold for it now, and strict DER for a
    client that converts by hand.
21. **“The test vectors”**: the files as built, the published vectors and what each covers, how the
    file is written, a `base64url` group added to the table, the table’s rows brought up to what
    the file holds, and a longer list of what the vectors can’t reach.

**Noticed, and not changed, since it is the format’s and the service’s to settle** (“Still open,”
31): the format lets a trash record carry times that merely parse, and the service’s check on a
row asks for the format’s form, so a trash record with an old, looser time could never be pushed.

## Changed in step 4c

Step 4c built the service (`workers/notebook-service/`) against “The service’s interface” as step
4b left it. A service can’t leave a check half-read any more than a reference can, so wherever the
section was silent, loose, or wrong, the text was changed here in the same pull request, and the
service does what the text now says. **None of these changes a decision of draft 2, and no path
moved.** The ones marked **(a choice)** could reasonably have gone another way and are under
“Still open,” 32 to 40, for BDR to confirm and BVJ to check.

1. **Every request’s and answer’s shape is written out**, under each table. Draft 2 named what a
   request carries and left its spelling to this step.
2. **“How a request is carried” and “How values are spelled” are new**: the bearer token, one JSON
   object of at most 4,194,304 bytes, `time` first in every answer, strict base64url, and a number
   for every “sizes” the tables asked for. **(a choice)**: the numbers, and the limits of 100
   devices, 20 holders, 500 rows a request, and a page of 500 rows.
3. **The refusals have their final spelling here**, not in the service’s README as the section’s
   opening once said, since both apps switch on these words: one word in `error`, a status, and
   what else the body carries. Two words are new: `busy` (the notebook changed three times under
   one request; send it again) and `no_notebook`. `bad_request` names the member at fault and
   `not_allowed` names the rule. **(a choice)**
4. **The session and the account are checked before the body is read** (“Three kinds of session”),
   so a device that has fallen behind is told `not_open` whatever it sent. **(a choice)**
5. **`POST /session/proof`**: “the account has a notebook” is written into the checks, and so is
   their order, which a client can see (an old `kid` is never counted as a wrong proof; a device
   with no entry is told `gone` only after a right proof). **Wrong proofs are counted for the
   session, and the fifth in a row ends it.** Draft 2 said “counted and limited.” **(a choice)**
6. **`POST /notebook` allows one holder for a passkey.** Draft 2 gave that rule to `POST /holders`
   alone, so a setup naming one credential twice would have passed.
7. **`POST /devices` and `POST /approvals/<id>/accept`** have “the account has a notebook” written
   in, and accept checks again that the device’s id has no entry: one can appear between the
   request and the accept, when the same device also comes in through a holder.
8. **`DELETE /devices/<id>` ends every session attached to that device**, where draft 2 said “the
   session”: a device may hold more than one (two tabs). It needs no open session, and it succeeds
   when the entry is already gone.
9. **`POST /holders` refuses an id a holder already has.**
10. **Every request that changes a list answers the new version**, and `POST /notebook/key` the
    new `kid`, so a device need not fetch what it just changed.
11. **`POST /notebook/key`**: an id named twice is a malformed request; an empty list may be left
    out; “one holder for a passkey” holds across the kept holders and the new ones.
12. **`POST /rows` answers each row for itself.** Draft 2’s one sentence made “conflict” a row’s own
    answer and didn’t say whether a row that fails a check of form refuses the request. It doesn’t:
    that row is answered `refused` with the check’s name, and the rows beside it are stored. The
    whole request is refused only for an old `kid`, a request that isn’t in form, an id named
    twice, or more than 500 rows. **(a choice)**
13. **`POST /rows`, the rest**: a `rev` given for a row the service no longer has is
    `"conflict": "gone"`; removing a row that is already gone succeeds; a removal takes a revision.
    **(a choice)**
14. **`GET /rows` pages**, by `next` and `more`, and the service leaves `deletedAt` out of a row
    that has none (item 24 left the service’s spelling of “none” to this step).
15. **The times’ check is built as the tables state it** (item 31): both in the format’s form, by
    the reference’s own pattern. Being row by row, a trash record with a looser `deletedAt` is
    answered `refused: "deletedAt"` and holds nothing else back. Item 31 is still open.
16. **Approvals**: the “small limit” is 3 in progress for an account **(a choice)**; `platform` is
    at most 16 characters and `model` 64, with no control characters; another account’s session is
    told `gone`; “the session that made the request” is known by its token.
17. **“The preview’s way in” is new**, and outside the interface: how a client gets a session
    before step 4e exists, and why production can’t have it. **(a choice)**: the proposed address.
18. **A session’s token and its 30 days** are written down (“How a request is carried”). Draft 2
    left “how a session is carried” to the README; a client can’t call anything without it.
    **(a choice)**: the 30 days, which step 4e may revisit with real sign-in.
19. **“Open” is worked out on each request, never stored** (“Three kinds of session”), which is
    how removing an entry closes its sessions at once.
20. **“Waiting seven days” and “Ways to sign in” say they are not built yet**, and each names its
    step.

## Changed in step 4e

Step 4e built sign-in on the service (2026-11-24): `src/signin.js`, `src/ways.js`,
`src/webauthn.js`, `src/providers.js`, and their neighbors in `workers/notebook-service/`, with
the database’s second migration. This file left “the rest of the ceremony” to this step, so most
of what follows is new text and not a change to old text. **No decision of draft 2 changed, and no
request that step 4c built changed its path, its body, or its answer**, so a client built against
the preview keeps working. The ones marked **(a choice)** could reasonably have gone another way,
are mine (BVJ’s Claude), and are under “Still open,” 41 to 58, for BDR to confirm and BVJ to
check.

1. **“Signing in” is new** in “The service’s interface”: eight requests, their shapes, and the
   order of their checks. A passkey signs in on the preview today. **(a choice)**: nearly all of
   it, item by item below.
2. **“Ways to sign in” has its requests**, where step 4c left four sentences: adding a passkey,
   Apple, or Google to an account, and removing a way in. The four checks those sentences named
   are kept as written: an open session once there is a notebook, the last way in stays, a passkey
   with a holder stays, and a response with PRF results is refused.
3. **Sign in with Apple and with Google are built, off, and untested against either provider.**
   No client id, bundle id, or team id is written anywhere in this repository. The token check was
   tested with keys made inside the tests, and the two calls to Apple (trading the code, revoking
   a token) against a stand-in for Apple’s addresses. What a real token and a real answer look
   like is taken from each provider’s documentation, and the service’s README lists what to check
   the day the ids arrive.
4. **A passkey’s answer is checked by code written here, on the platform’s own cryptography**,
   and not by a library. The service asks for no attestation, so what it must check is small and
   fixed, and a library would bring a dozen attestation formats it never reads into the one place
   that hands out sessions, without knowing the two rules that are LIT’s own (a PRF result is
   refused; an Android app’s origin is checked against a list). The service’s tests hold the code
   to the examples the standard itself publishes (WebAuthn Level 3, section 16) as well as to a
   software authenticator written beside it. **(a choice)**
5. **The origins a passkey may answer from are written down**: the website’s, which an iOS app
   answers with too; the Android app by its two signing certificates, taken from the site’s
   `assetlinks.json`; and on the preview only, the website’s dev server. **(a choice)**
6. **The two link files have their passkey sections**: `webcredentials` in
   `public/.well-known/apple-app-site-association`, naming the one app the file already named,
   and `delegate_permission/common.get_login_creds` beside the relation the one statement in
   `assetlinks.json` already had. Nothing else in either file changed, and a test now holds both
   files’ shape and keeps the service’s Android origins equal to the certificates listed
   (`test/link-files.test.js`).
7. **How long a session lasts changed for an open session.** Step 4c wrote a flat 30 days and
   said this step might revisit it. A session still starts with 30 days. An open one is now kept
   alive by use, up to 365 days from its sign-in; one that is signed in and no more never is.
   **(a choice)**, and a change to what BVJ said yes to under item 40. **BVJ said yes to the
   change on 2026-11-24** (“Still open,” 52).
8. **`DELETE /session` is new** (“The account”): a device that signed in and never joined had no
   way to sign out.
9. **`GET /sign-in` is new**, and says which ways to sign in are on. `GET /` is unchanged.
   **(a choice)**: a way that is off answers `not_found`, as the preview’s way in does.
10. **Three refusals are new**: `passkey_refused` and `token_refused` (403, each with the
    `reason`), and `provider` (502, with `which`). `gone` may now carry `what: "challenge"` or
    `"way"`, `exists` `what: "way"`, and `too_many` `what: "ways"`; `not_allowed` has three new
    rules, `prf_results`, `last_way`, and `passkey_holds_key`; `busy` has a second cause.
    **(a choice)**: the words.
11. **A change to the ways in moves the lists’ version**, so that a passkey read as one of the
    account’s can’t be removed between that read and the write that makes it a holder.
    `POST /notebook` now holds the lists’ version too as it writes, for the same reason; its
    request and answer are unchanged. **(a choice)**
12. **A session is made only while its way in still stands**, in the same statement. A way in
    removed while a sign-in through it was being checked gets no session that would outlive the
    removal.
13. **“What the service holds”** now lists a passkey’s counter, the account’s user handle, the
    sign-in challenge, which way in a session came through, and that Apple’s refresh token is
    kept for each client and revoked when its way in is removed as well as when the account is
    deleted.
14. **“The preview’s way in” says how it sits beside real sign-in.** Neither of its requests
    changed. A passkey it lists has no public key and can’t sign anyone in.
15. **`GET /account`’s answer is unchanged**, and now says its ways in are listed oldest first.

## Changed in step 4f

Step 4f built the account work on the service (2026-11-24): `src/waiting.js`, `src/scheduled.js`,
and `src/limits.js` in `workers/notebook-service/`, with the database’s third migration. **No
decision of draft 2 changed, and no request that steps 4c and 4e built changed its path or its
body.** One answer grew a member (`GET /account`, item 3), which a client built to “a client
ignores a member of an answer that it doesn’t know” already reads. The ones marked **(a choice)**
could reasonably have gone another way, are mine (BVJ’s Claude), and are under “Still open,” 59 to
73, for BDR to confirm and BVJ to check.

1. **“Waiting seven days” is final**, where step 4c left a sketch of four rows marked “not built
   yet”: the three requests, their shapes, and what each answers. Draft 2’s rule is kept as
   written: at once with the key, seven days without, shown to every device, canceled by any
   device with the key.
2. **Four things the sketch didn’t say, each (a choice)**: an account with no notebook is deleted
   at once; the session that asked may cancel its own request; `DELETE /account` carries
   `platform` in its address, not a body; and a session that was open when it asked to delete and
   was closed while being answered is told `not_open`, never recorded as waiting.
3. **`GET /account` answers `waiting` in full, and a new member, `replaced`.** `waiting` was always
   null before this step. **(a choice)**: what each holds, and that every session of the account
   is answered `waiting`, open or not.
4. **“From what kind of device” is two words**: `platform`, which the asking device says of
   itself, and `through`, the kind of way in its session came through, which the service knows.
   **(a choice)**
5. **The timing is written down exactly**: due seven days to the millisecond after it was asked;
   carried out by the service’s hourly run, so within about an hour after; cancelable until then.
   **(a choice)**: an hour.
6. **“How often a client may ask” is new**: two counts by address, and the refusal `slow_down`
   (429, with `retry` and `Retry-After`). **(a choice)**: all of it, the numbers most of all.
7. **Two refusals carry a new `what`**: `exists` and `gone` may say `waiting`. The rule
   `already_open` now also refuses `POST /notebook/replace` from an open session. Draft 2 expected
   a refusal called “waiting”; there is none, since a request that waits is an answer, not a
   refusal. **(a choice)**: the words.
8. **Deleting an account revokes Apple’s tokens first, and waits for Apple.** That it revokes is
   draft 2’s. That the account stays, whole, while Apple can’t be reached is this step’s. **(a
   choice)**
9. **A replaced notebook leaves every session signed in and no more**, with its proof forgotten.
   Without that, a device that had proved `kid` 1 of the old notebook would be open on `kid` 1 of
   the new one, whose key it never held. The lists’ version moves; the revision counter is not
   reset.
10. **The service now does work on its own, once an hour**: it carries out what is due and deletes
    sessions, approvals, and sign-in challenges that ran out. Each of those was already dead to
    every request, so sweeping changes no answer.
11. **“What the service holds”** lists what a waiting request keeps and what a replacement leaves,
    and says two things the service does not hold: the address a request came from, and anything
    of a deleted account.
12. **Production’s address is written down**, `https://notebook.litbible.net`, and nothing is
    deployed there. **(a choice)**: the name, which is BVJ’s to settle.
13. **Nothing tells a person from a program at sign-up in this version.** The plan asked this step
    to look at it; what it found, and why it waits for the website’s sign-in page (step 4h), is
    “Still open,” 68.
14. **The page Google Play asks for exists**, at `https://litbible.net/delete-account/`, kept out
    of search and the sitemap and linked from nowhere until accounts open. It says what this
    section says, in a reader’s words (“Still open,” 70).

**After the merge, the same day**, the deployed preview was checked and the two vendors’ pages the
step could not reach were read (BVJ’s Claude, 2026-11-24). **No request, answer, or word changed.**
One sentence of “How often a client may ask” was corrected: it said both numbers were sized for a
congregation on one network, and the 60 is not. What the check found is under “Still open,” 68, 70,
and 72, each marked with the date.

## Changed in step 4g

Step 4g built the website’s connector (2026-11-24): `src/lib/desk-sync.mjs` (the rules, whose
header states each one), `src/lib/desk-sync-engine.mjs` (the loop), and `src/scripts/desk/sync/`
(the browser’s half). **No request, answer, size, or word of the interface changed, and nothing
under `workers/notebook-service/` was touched.** One bullet was added under “Records” (a device’s
cursor after its own push) and one under “The website” (what a linked browser keeps). The rest of
this section says what a client does between the requests, which this file had left to the client.
Each item is what the website does today and has a test in `test/desk-sync*.test.js`. The ones
marked **(a choice)** could reasonably have gone another way, are mine (BVJ’s Claude), and are
under “Still open,” 74 to 84, for BDR to confirm. **BVJ was walked through them on 2026-11-24**,
and what BVJ said is written there, item by item.

1. **A pass, in order**: `GET /account`; `GET /keyring` and `POST /session/proof` when the session
   isn’t open on the current key; `GET /rows?since=` until `more` is false; merge; `POST /rows`;
   and, after a change of key, `GET /rows?old=1` and the resealed rows. **Pull always comes before
   push**, so a device never pushes over a row it hasn’t read.
2. **Every row that arrives goes through “Opening” and then the format’s merge**, against this
   device’s clock, with the service’s row as the winner of an exact tie (the format’s rule of
   step 4d, chosen by BDR on 2026-11-29 and by BVJ on 2026-11-30; one constant on the website).
3. **`old_key` and `not_open`** each mean the session is behind: the device fetches its keyring,
   checks it against the one it holds (the same notebook, never backward, no held key changed),
   proves the new key, and starts the pass again, at most three times in a pass. A `kid` in an
   answer that is past the keyring’s means the same.
4. **What ends a pass, and what the device does then.** `sign_in`: the reader is told; nothing is
   removed. `slow_down`: it waits the `retry` given. `busy`: the request is sent again, twice at
   most. `not_found` for its own keyring, or `gone` to its proof: the device was removed; it keeps
   its keys, its notebook, and what it owes. A `notebook` in `GET /account` that isn’t the one it
   was linked to, or `no_notebook`: it stops, and never joins the other notebook by itself. A
   keyring that fails its check, or `wrong_proof` (sent once, never in a loop): it can’t open the
   notebook, and says so. **None of these deletes a key, a session, or a record.**
5. **`POST /rows`, row by row.** Stored: the device notes the new `rev`. `refused`: item 80.
   `conflict: changed` with the row: opened and merged like a pulled row, and the device pushes
   again only if, after the merge, its copy still differs from that row. `changed` without the
   row: it pulls from before that row. `conflict: gone`: its record is owed again as a new row
   (item 36). `removed`: done.
6. **A device keeps a row it can’t use yet, and goes on** (items 74 and 75): one whose `v` or
   `kid` it doesn’t know (“aside”), and one whose times are past its clock (“ahead”). Each is
   judged again every pass. **(a choice)**
7. **A device that pushed a copy doesn’t push it again over another device’s replacement** (item
   76). **(a choice)**
8. **A row is removed only on evidence** (item 77), **and a record that outlives an arriving
   deletion is pushed again** (item 78). **(a choice)**, both.
9. **A row a device can’t read is left exactly as it is** (item 79). **(a choice)**
10. **Requests are sized to the limits**: at most 500 rows, and a body the website holds to
    4,000,000 bytes of the 4,194,304 allowed. A record too large to seal stays on the device and
    is reported.
11. **A change of key from another device** needs nothing of the reader: the next pass meets
    `old_key` or `not_open`, takes the new keyring, and goes on. **Resealing** is “Removing a
    device, and changing the key,” step 5, as written: any device with the new keyring asks for
    the rows still under an older key and finishes them.
12. **The first sign-in is an ordinary pass** from cursor 0 with nothing noted as sent: the
    account’s rows are merged into the notebook in the browser, and what the browser holds that
    the account lacks, or holds newer, goes up. No request is special to it.
13. **A service whose revisions went backward** is noticed, and the device reads everything again
    and gives back what it still holds (item 82). **(a choice)**
14. **Two copies of one trash record** tie toward the service’s row (item 81; the format’s
    “Clocks”). **(a choice)**, in the merge, not in any request.
15. **One thing the run against the real service showed, and no decision**: removing a device ends
    its sessions, so a removed device is told `sign_in` first, and learns that it was removed only
    when its reader signs in again (item 83).
16. **A clock five minutes or more from the service’s is said to the reader, and sync goes on**
    (item 84). **(a choice)**

**Run against a local copy of the service on 2026-11-24** (`wrangler dev`, the Study Desk in a real
browser, a second device in Node): the first sign-in merge, offline edits through a reload, a
change of key and the reseal, deletions each way, a session ended by the service, and a removed
device joining again by approval. **The deployed preview was not called.** What that run did not
reach is listed under step 4g in `STUDY-DESK.md`.

## Changed in step 4h

Step 4h is the website’s account pages, built 2026-11-24 and 25 and closed to every reader
(`STUDY-DESK.md`, “Order of work,” 4h, says what they do and what was and was not seen in a
browser). **One request has changed, and only where a deployment turns the change on** (1,
below): the Turnstile check, which is the one change step 4h makes under
`workers/notebook-service/`. No other request, answer, size, or word of the interface has
changed, and the pages themselves touched nothing there. The
website’s side of every flow in this file is code under `src/lib/` (`desk-passkey.mjs`,
`desk-account-session.mjs`, `desk-account.mjs`) with the pages over it, and its tests run against
the service’s own code, so they are a second reading of “The service’s interface” by a client.
Two things that reading turned up, both as this file already says them and worth a client’s
notice:

- **`DELETE /ways/<id>` checks the last way in before it checks a passkey that holds the key.**
  A reader whose only way in is the passkey that holds the key is told `last_way`, and
  `passkey_holds_key` only once there is a second way in.
- **`DELETE /waiting` from a session that is neither open nor the one that asked is `not_open`
  even when nothing is waiting.** `gone` is for a session that could have canceled.

**One decision changed** (BVJ, 2026-11-24): every setup makes a recovery code (“Where the key
lives,” and “Still open,” 85).

**What the pages chose where this file leaves a client to choose** is “Still open,” 87 to 90:
the link a QR code carries, what the website calls itself in a request to join, what a device
says once its account is deleted, and the website’s half of Sign in with Apple and with Google.

**Seen in the browser run of 2026-11-25** (headless Chrome with a virtual authenticator, against
the service run locally, and then, on BVJ’s go-ahead, against the deployed preview from
`http://localhost:4321`, where the same was seen), and worth a client’s notice though nothing
changed:

- **A copy of a passkey that counts is refused, as 51 said it should be** (until BVJ’s yes of
  2026-12-21 to letting it through, which isn’t built). Chrome’s virtual
  authenticator keeps a signature counter for each copy of a credential, so a credential copied
  to a second browser was answered `passkey_refused` (`counter`) until its counter was ahead. A
  passkey that syncs reports 0 and is never refused this way. **For step 4l**: try a password
  manager that syncs passkeys (20 and 21 name two), since one that both syncs a passkey and
  counts would be refused on its second device.
- **The two steps of 83 were seen again**, and the same shape after a deletion (89).
- **A passkey that can’t open the notebook loses nothing.** The copied credential gave another
  PRF output (DevTools does not copy that secret), so its holder didn’t open; the page said so
  and offered approval and the recovery code, and no holder was touched.

1. **Turnstile before a new account, on the service** (2026-11-24; BVJ said yes to Turnstile on
   the website’s sign-in page under “Still open,” 68, and the design of the check is Claude’s,
   for BDR to confirm: “Still open,” 86). Where the deployment holds both `TURNSTILE_SITE_KEY`
   and `TURNSTILE_SECRET`, `GET /sign-in` gains `turnstile`, the site key, and
   `POST /sign-in/new-passkey/options` from a request with an `Origin` header must carry
   `{ "turnstile": "<token>" }`, checked with Cloudflare before a challenge is made. New: the
   `not_allowed` rule `turnstile`, and `turnstile` as a `which` of `provider`. A request with no
   `Origin` (an app’s) is not checked. Neither key is set on the preview or in production yet,
   so today nothing answers differently. The service’s `src/turnstile.js` and
   `test/turnstile.test.js`; the website already sends the token where `GET /sign-in` names a
   key (`src/lib/desk-account-session.mjs`).

## Changed in Audit 9

Study Desk Audit 9 (`STUDY-DESK-AUDIT-9.md`, 2026-11-25) read plan C’s accounts and sync, and BVJ
decided its open items on 2026-11-26 (`STUDY-DESK.md`, “Decisions,” that day). **One answer has
grown, and nothing else in the interface has changed here** (1); the service’s limits, decided the
same day, are the next section. The rest is what a client does, so each app has the same to build;
each is **for BDR to confirm** (“Still open,” 91):

1. **`GET /approvals/<id>` answers `created` and `through`** (SEC9-1): when the request was made,
   and how the session that made it signed in, `null` once that session has ended. Worked out from
   the session as the answer is made, so no column was added and no migration.
2. **The approving device says when, how, and to approve only a device in hand** (“By approval,”
   step 4), and **one holding the keyring never acts on a link’s code** (“The link”). Both answer
   SEC9-1: a reader could approve a stranger’s request whose code reached them in a link.
3. **Signing out falls back to `DELETE /session`** where `DELETE /devices/<id>` is refused by the
   rule `own_device` (COH9-1), which every session of a removed or replaced device that signed in
   again was. `own_device` is now named for `DELETE` as well as `PUT`.
4. **Stopping syncing ends the session** (SY9b-2), so a browser that stops leaves no session behind
   on the service.

## Changed in Audit 9: the service’s limits

BVJ’s decisions of 2026-11-26 on Study Desk Audit 9 (SV9-1, SEC9-3, and SEC9’s question 2),
built under `workers/notebook-service/` with migration `0004_account_ceiling.sql`. **Four
changes, and one of them is a new refusal a client must handle**; each is in the section named,
and all four are “Still open,” 92, for BDR to confirm.

1. **A ceiling on each account: 100,000 rows and 100 MB** (“Records”). A push that would pass
   either is refused whole as `too_large` with `what: "account"` and
   `limits: { "rows": 100000, "bytes": 100000000 }` (status 413). Nothing of it is stored. A push
   that shrinks the account, or keeps it the same, is never refused for it. **New to a client**:
   `what: "account"` and the `limits` member of `too_large`. Until now `too_large` meant a request
   too big (with `what: "rows"` when it had more than 500 rows, which the service always sent and
   this spec now names), and a smaller request mends that. This one isn’t mended by sending again:
   a client keeps its changes, holds its rows back for a while, keeps pulling, and says the account
   is full.
2. **`POST /rows` has a limit of its own: 120 in a minute from one address** (“How often a client
   may ask”), answered `slow_down` as the other two are, and counted under it alone. A client
   that already waits `retry` seconds on `slow_down` needs nothing new.
3. **An account that never sets up a notebook is deleted** by the hourly run, once it has no
   notebook, no live session, and is more than 30 days old (“Deleting the account”). A client
   sees what it sees after any deletion: `sign_in`, and an empty new account on the next sign-in.
4. **Turnstile checks where its token was made** (“Signing in”): a token whose `hostname` isn’t
   one of the deployment’s own hosts is `not_allowed` by the rule `turnstile`, as a bad token is.
   Only a browser sends a token, so the apps see no change.

What did not change: every other request, answer, word, and size; the limits on beginning a
sign-in (60) and on everything else (1,200); and the sizes of a row and a request.

## Changed for iOS’s answers (vectors version 4)

iOS’s builder found these while building its client (`STUDY-DESK-FOR-THE-APPS.md`, 2026-11-24,
“iOS’s answers,” points 1 to 4 and 17). iOS already does each; this spec, the reference, and the
vectors now say so, and `vectorsVersion` is 4. **No request, answer, or word of the service
changed.**

1. **A leading byte order mark is dropped before sealed JSON is read** (“Opening,” check 6).
2. **No sealed JSON holds a lone surrogate**, raw or as a `\u` escape, in a string or a member’s
   name: a client refuses to seal one and refuses one on opening, both as `json` (“Fixed
   choices”). The reference refused neither before, so the website could have sealed a record no
   Swift client could open.
3. **A holder record’s `public` must be `d`’s own**, checked at step 2 and refused as `record`
   (“Holders”). Until now the reference left it to the platform.
4. **Ids and member names are compared without normalization** (“Fixed choices”; “Opening,” check
   7), with vectors that hold canonically equivalent spellings apart.
5. **A limit in characters counts UTF-16 code units** (“How values are spelled”), as the service
   always has.

## Changed for the spare key

Draft 3 (2026-11-29; the plan’s step SK1) writes in BVJ’s decision of 2026-11-26: a spare key by
default, and “End-to-end encryption” as each reader’s option (`STUDY-DESK.md`, “Decisions,” that
day). **It was words only.** The reference and the vectors were still version 4, the service and the
website were as they were, and nothing here was built until steps SK2 to SK5. (Step SK2 has
since built the reference and vectors version 5: “Changed in step SK2.”) **Nothing of draft 2
is taken away**: with the option on, every key, holder, check, and request is draft 2’s. What BVJ
decided is in the list at the top. Each choice this draft made to carry it out is marked **(a
choice)** and has a number under “Still open,” 94 to 110, with a pick, for BVJ to check and then
BDR to confirm. **Two were put to BVJ on 2026-11-29, and BVJ took the pick for each** (100 and
101). **BVJ took the rest as written on 2026-11-30** (“yes”), save 95’s question of an offline
copy, which is step SK3’s.

1. **A third kind of holder, the service’s** (“The service’s holder”): a holder like the others,
   whose record is sealed with HPKE to a key of the service’s own, named by an id, `sk`. One new
   label, `lit-notebook/1 service`. **(a choice)**: the sealing, and that the holder has a key
   pair of its own (94); the service key’s id, its secret’s name, how it is replaced, and what
   happens if it is lost (95).
2. **The service checks its holder when it is written and at each change of key** (“The service’s
   holder”), by opening it and comparing the key proof. **(a choice)** (96)
3. **“The spare key, and ‘End-to-end encryption’” is new**: what the setting is (whether the
   notebook has the service’s holder, read from the cards), what a client does under the default,
   and turning the option on and off. **(a choice)**: that the setting is read and never stored
   (105); a new recovery code every time the option is turned on (103); that turning it off
   removes nothing (104); no recovery code and no passkey holder under the default, and what
   becomes of ones left from before (106).
4. **A new device under the default asks the service for the keyring** (“By the spare key”), in one
   new request, `POST /keyring/service`, answered sealed to the device’s own key. **(a choice)**:
   the request and what the service checks first, the ten minutes above all (97); that the
   device then joins as through any holder (99).
5. **The service keeps a record of each hand-over** (“The record of hand-overs”), which every
   device announces and no session can remove. **(a choice)** (98)
6. **What a stolen sign-in may read under the default: everything, at once, with that notice**
   (“What this protects, and what it doesn’t”). **BVJ, 2026-11-29**: chosen over a wait and a
   yes from another device (100).
7. **“A session new to the notebook” is new**: for seven days after it first opens a notebook
   that has the service’s holder, a session can’t turn the option on, add a holder, change the
   ways in, approve a device, or delete the account at once. Two rules stand behind it: a new
   session attaches only to its own device entry, and a device that a newcomer removes keeps its
   standing, which it shows by the token of its last session (`was`). It is how “The key proof,”
   the seven days, and “Removing a device” are rewritten for a session that can get the key by
   signing in. **BVJ, 2026-11-29**: the seven days and the five things (101). The two rules
   behind them are **(a choice)**.
8. **“The short version” and “What this protects, and what it doesn’t” are rewritten** for three
   settings, with a table, and say what holds at each. New among what isn’t protected: whoever
   can sign in as the reader, under the default; what the service could already open, once the
   option is turned on; and a new device with nothing to check against.
9. **“The key proof”** says what the proof still does when the service can make it.
10. **“Where the key lives,” “Setting up the first device,” “Adding a device,” “Sign-in,” “Removing
    a device, and changing the key,” “A new recovery code,” “Deleting the account,” and “When a
    reader loses every device”** each say what differs under the default. Setup under the default
    asks nothing and shows one line (102). The removal screen has a third wording, for the
    default (107).
11. **“What the service holds”** lists the service key, the service’s holder, the record of
    hand-overs, and what is kept for a session, and no longer says the service holds no notebook
    key: with the option on it holds none it can open.
12. **“The service’s interface” has one new subsection, “The spare key,”** which holds every
    change to a request: the new one, the holder’s shape in a request and in an answer,
    `serviceKey` and `session.new` in `GET /account`, `handed` in `GET /devices`, a device’s `how`
    of `service`, `was` in two requests, the order of `GET /sign-in`, and seven new rules. Nothing
    else in that section
    changed, so it is still what the service does today. **(a choice)**: the words (109), and
    the order of sign-in as the service answers it (108).
13. **“The test vectors”** says what version 5 will add (110). Its table is version 4’s, since the
    root’s tests hold the table to the file. (Both are version 5’s since step SK2.)
14. **The decided list, “Order of work,” “Later,” and “Where this came from”** are brought up to
    date, and “Still open,” 1 to 3, 7, 11, 15, and 85 each say what the spare key changes for
    them.

**What did not change**: the record format; how a record, a card, a keyring, or a recovery or
passkey holder is sealed; an approval; the recovery code and the passkey; every request the
service has today, in its path, body, answer, and words; and every vector.

## Changed in step SK2

Step SK2 (2026-12-13) built the spare key’s half of the reference and the vectors, version 5,
and wrote in the sentences both apps asked for when they answered draft 3
(`STUDY-DESK-FOR-THE-APPS.md`, ask 24, and the entry “from the apps” of 2026-11-29). **No case of
version 4 changed, and nothing of the service changed**: it is still draft 2’s, and step SK3
builds what is written here. Every reading below that draft 3 didn’t make is a pick, with a
number under “Still open,” 111 to 122. **BVJ took each as written on 2026-12-13, and they wait
on BDR.**

**In the reference and the vectors:**

1. **The reference knows the third kind of holder** (“Holders,” “The service’s holder”):
   `holderRecord` and `readHolderRecord` take `sk`, `holderCard` takes the kind `service`, and
   five functions are new: `sealServiceHolderRecord` (a client’s one new seal),
   `openServiceHolder` (the service’s four checks), `moveServiceHolderRecord` (the service key
   replaced), `acceptHandOver` (a device’s checks of the keyring it is handed), and
   `readHolderList` (the setting, read from the cards). The website’s pages don’t call them yet
   (step SK4), and the service doesn’t either (step SK3).
2. **Two words are new in `refusals`**: `currentKid` and `proof`. The word `record` now also
   covers a service’s holder’s `sk` (“The test vectors”; 111).
3. **The order inside the service’s four checks, and of a device’s checks at a hand-over**, is
   written out, since the vectors name the first check that fails (“The service’s holder”; “By
   the spare key”; 111).
4. **What a client refuses to write** for the service’s holder: a `credential`, a missing or bad
   `sk`, a service key that isn’t a point, a seal to another key than the record’s `sk` names
   (“The service’s holder”; the Android app’s fourth vector).
5. **Moving a record to a new service key writes its `sk` again**, in the record’s own text,
   and changes no other byte (“The service’s holder”; 112).
6. **A device reads the holder list from the cards whose entries name the current `kid` and
   that open under the current key, and from no other** (“The spare key, and ‘End-to-end encryption,’” “How a device reads the holder
   list”; 113). Draft 3 said “the holder cards that open under the current key.” The iOS app
   found that its own code, and the website’s, opened a card under whichever key its entry
   named. The website’s was mended on 2026-11-30 (`readLists` in `src/lib/desk-account.mjs`),
   and the vectors’ `holderList` now holds every client to it.
7. **A time’s digits are `0` to `9`** (“Opening,” check 7; 122), from the Android app’s fifth
   vector. It isn’t about the spare key.

**In the words, for steps SK3 and SK4 to build:**

8. **Two rules for a dead holder** (“The service’s holder”; 113 and 114): a device replaces one
   only if its card opens under the current key with the kind `service`, and a change of key
   keeps one, which the service stores unchecked.
9. **`already_open`, for a device with an open session that can’t open its key** (“By the spare
   key”; 115), **and what counts toward `one_device`** (“The service’s interface,” “The spare
   key”; 116).
10. **One notice for a hand-over and the device that joined from it, and a device that has just
    joined announces only later hand-overs** (“The record of hand-overs”; 117 and 118).
11. **A session that is new can’t add a holder inside a change of key either** (“A session new
    to the notebook,” both the list and the interface’s table; 119).
12. **`was` is the token of the last session that had opened the notebook, and a remembered
    session is forgotten only once the session that named it has opened the notebook** (“A
    session new to the notebook”; the interface’s `POST /keyring/service` and
    `POST /session/proof`; 120).
13. **A client that meets a holder kind it doesn’t know doesn’t turn the option on or switch to
    “this device only,” and “keeps” means it never removes one by itself** (“How a device reads
    the holder list”; the interface’s “The new words”; 121).
14. **Two slips mended.** `own_entry` is in the list of draft 3’s rules under “What the service
    answers when it refuses” (the iOS app found it missing). And “Replacing the service key” no
    longer says “on a schedule BVJ chooses,” which BVJ’s word of 2026-11-30 had already
    replaced (95: only for a reason, never on a schedule).

**What did not change**: every case of version 4 (four values that describe the file moved,
named under “The test vectors”); the record format; how a record, a card, a keyring, a recovery
or passkey holder, or an approval is sealed; the label, which draft 3 already named; every
request the service has today; and the merge vectors.

## Changed in step SK3

Step SK3 (2026-12-13) built the spare key in the service (`workers/notebook-service/`): the third
kind of holder and its four checks, `POST /keyring/service`, the record of hand-overs, the
session that is new, and the hourly run’s move of records to a new service key. **“The service’s
interface,” “The spare key,” is now what the service does**, and no longer says “not built.”
**The preview takes it when the step’s pull request merges**, with one migration (`0005`) that
is applied for good. **BVJ made the preview’s service key that day**: a script made the pair,
handed the private half to Wrangler, and printed only the public half, so the secret
`SERVICE_KEY_1` was seen by no one and written nowhere. BVJ also answered 95’s last question:
no offline copy of the preview’s key, and one for production’s. **No case of the vectors
changed, and the reference didn’t change.** Every reading below that the words didn’t make is a
pick, with a number under “Still open,” 123 to 130. **BVJ was walked through all eight that day:
“yes for all. for 129, keep.”** So 123 to 128 and 130 stand as written, 129 changed in one part
(a replaced notebook keeps its record of hand-overs, where the step first deleted it), and the
service was changed to match before the step merged. **BDR said yes to all eight as written on
2026-12-14** (`STUDY-DESK-FOR-THE-APPS.md`, the entry of that date, “BDR’s answers”).

**What a client meets on the preview that it didn’t before**, each written under “The spare
key”:

1. **`GET /account` carries `serviceKey` and `session.new`.** On the preview `serviceKey` is
   `{ "sk": 1, "public": … }`, so a notebook can be set up at the default there.
2. **`GET /sign-in` answers `ways` with Apple and Google first, then the passkey** (108). It was
   the passkey first. A client that reads the list as a set sees no change.
3. **`GET /devices` carries `handed`**, an empty list for every notebook until a keyring is
   handed over, and a device’s `how` may be `service`.
4. **`GET /holders` and `GET /devices` may list a holder of kind `service`**, with `sk` and
   `dead`. No notebook on the preview has one until a client makes one.
5. **`POST /session/proof` takes `was`**, and may answer `not_allowed` with the rule
   `own_entry`. Neither can meet a client whose notebook has no service’s holder.
6. **Nothing changed for a notebook with no service’s holder**, which is every notebook made by
   a client that doesn’t know the spare key: no session there is ever new, no request is
   refused that was accepted before, and every answer carries what it carried, plus members to
   ignore.

**What the words now say that they didn’t**, each marked “(step SK3)” where it stands:

7. **The names in a deployment’s configuration, when a deployment has a service key, and what a
   broken one answers** (“The service’s holder,” “In a deployment’s configuration”; 123).
8. **A service’s holder’s form and id, and what a dead one still counts toward** (124).
9. **The hand-over as built**: `public` must be a point; all four checks of the stored holder,
   and `error` if one fails; the general limit; a repeat is held to the device id alone;
   `handed` on every deployment; `through` may be `null` (125).
10. **Where `new_session` falls in a change of key’s checks** (126).
11. **Who is marked as never new, exactly**, with a dead holder, at a change of key, and for the
    sessions that were open before the rule existed (127).
12. **`own_entry` comes before `gone`; a proof may use the `was` named with the keyring; a
    malformed `was` is `bad_request`** (128).
13. **What is remembered and when it is forgotten**, and that a replaced notebook keeps its
    record of hand-overs (129, as BVJ changed it).
14. **How records move to a new service key**: the hourly run, three a run, the lists’ version
    untouched (“The service’s holder,” “How the move runs”; 130).
15. **One table row mended.** `POST /notebook/key`’s row said a kept service’s holder gets
    “checks 3 and 4.” “The service’s holder” says all four, the stored record under the key it
    names, and that is what the reference’s `openServiceHolder` and the service do. The row now
    says so.

**Corrected after the step (2026-12-14).** The words on `handed` said that every hand-over from
before a replacement is for a device id on no list. One can be for a device that is on the list:
a device that kept its id and keys through the replacement (the interface, on `handed`; 129).
Found while reviewing BDR’s answers. The service was right as built and didn’t change; a test
was added for the case, and both apps were told (`STUDY-DESK-FOR-THE-APPS.md`, the entry of
2026-12-14, “a correction to step SK3’s entry”).

**A second correction (2026-12-14).** “The service’s holder” and “What this protects, and what
it doesn’t” said the service’s code opens a spare key in two places. It is three: the move of a
record to a new service key, which this step built, opens the record. The words now say so, as
`/privacy` has since step SK5, and the service’s README, `workers/CLAUDE.md`, and the comments
in its `src/` were corrected with them. Found while writing step SK5’s pages. The service was
right as built: no code, check, or answer changed, and nothing changes for a client.

**Built as written, with nothing to decide**: 114 (a kept dead holder is stored unchecked), 116
(only an answered request counts toward `one_device`), 119 (a session that is new can’t bring a
holder in a change of key), and 120 (`was`, and a remembered session forgotten only once the
session that named it has opened the notebook).

**What did not change**: the vectors, the reference, the record format, every seal, and every
request as a client without the spare key sends it.

## Changed in step SK4

Step SK4 (2026-12-14) built the spare key in the website: the connector (`src/scripts/desk/sync/`),
the account pages (`src/scripts/desk/account/`), and their model (`src/lib/desk-account.mjs`).
**It changed nothing in the service, the reference, the vectors, or any request**: the website
now sends what steps SK2 and SK3 wrote down. Its tests run the pages against the service’s own
code with the vectors’ service key, and it was run in a browser against a local copy of the
service. **Accounts stay closed** (behind the account pages’ switch), **and Apple and Google
stay off on the website** until BDR’s ids arrive (41), so what a reader of the preview meets
is the passkey alone, drawn as the only way in. Every reading below that the words didn’t make
is a pick, with a number under “Still open,” 131 to 138. **BVJ took all eight as written on
2026-12-14, and BDR said yes to all eight as written on 2026-12-15.**

**What the website does that it didn’t**, each as the sections above already said a client
would:

1. **Setup asks nothing by default** (“Setting up the first device”): one button, the service’s
   holder alone, no recovery code, and one quiet line that leads to setting up with the option
   on. Where `GET /account` names no service key, setup is draft 2’s.
2. **A device that signs in is handed the key** (“By the spare key”): the holder list is read,
   the keyring asked for and checked with `acceptHandOver`, and the device joins naming the
   service’s holder. The reader sees “Opening your notebook…” and then their account.
3. **The setting is read from the cards** (`readHolderList`), and the account’s home has
   “End-to-end encryption,” on and off, with “Follows my account” and “This device only”
   inside it. Turning it on is one change of key that always makes a recovery code (103);
   turning it off adds a spare key and changes no key.
4. **`was`** (“A session new to the notebook”): the browser keeps the token of the last session
   that opened the notebook, in the sync’s own storage, writes it each time its session is
   found open, forgets it with the link (signing out, or “Stop syncing in this browser”), and
   sends it with the proof, and with the request for the spare key, whenever it names another
   session than the one that is asking.
5. **A session that is new is told so in place of each thing it can’t do yet**, with the day
   from `session.new`: turning the option on, a new recovery code, adding or removing a way to
   sign in, approving a device, and deleting at once (its request waits, and the page says why).
6. **The notices** (“The record of hand-overs,” “Turning the option on,” “Turning it off”): one
   for a device that was handed the key and joined; one for a hand-over whose device isn’t on
   the list; one each for the option turned on and off; none for a device’s own acts. A notice
   of a sign-in is followed by where to remove a device and turn the option on. The record is
   listed under the devices, newest first.
7. **Removing a device** uses 107’s sentence under the default, with the offer to turn the
   option on beside it, and makes no recovery code.
8. **The sign-in page shows Apple and Google first and the passkey as a quieter third** (108),
   once their ids are configured, with one sentence above the buttons that links the Terms and
   the Privacy Policy (Fable’s research, question 4).
9. **A notebook set up on the preview before this step has the option on**, as “The spare key,
   and ‘End-to-end encryption’” says, and nothing is announced of it.

**What the words now say that they didn’t**, each marked “(step SK4)” where it stands:

10. **What a device does when its proof is refused `own_entry`** (“By the spare key”; 131).
11. **A device keeps the device it asks for before it asks, and finishes a join whose answer was
    lost**, as the same device under the same sign-in and as a new one under another (“By the
    spare key”; 132).
12. **When a dead spare key is replaced** (“The service’s holder”; 133).
13. **How a device knows the setting changed, and what it doesn’t announce** (“Turning it off”;
    134).
14. **A passkey holder left over under the default is stopped with no recovery code made**
    (“Under the default”; 135).
15. **“Start a new notebook” isn’t offered while a spare key is live** (“When a reader loses
    every device”; 136).
16. **Approval stays within reach under the default** (“Adding a device”; 137).
17. **A hand-over to a device a client already told its reader of is told by itself** (“The
    record of hand-overs”; 138).

**Built as written, with nothing to decide**: 111 (the order of a device’s checks at a
hand-over, which the reference makes), 115 (a device with an open session that can’t open its
key signs its own entry out and signs in again), 117 and 118 (one notice, and only the
hand-overs later than a device’s own joining), 121 (a kind the page doesn’t know: it says it
needs an update, and turns nothing on), and 125’s `through` of `null` (“signed in,” with no
provider).

**What did not change**: the service, the reference, the vectors, the record format, and every
seal. The pages’ sentences are the website’s own until step SK5, and each new one was put to
BVJ with the step.

## Changed for the service’s notice

The notice’s second step (2026-12-15) built it in the service, to the design of 2026-12-14 as
BVJ took it (139 to 147). BDR had answered none of the nine, so nothing was built to a changed
pick. **The design’s section moved into “The service’s interface,” as “A notice from the
service,”** as the spare key’s did, with what building it settled written in. **It changed no
key, no seal, no record, and no vector, and no request that existed answers differently** to a
client that doesn’t know of it, but for two more members in `GET /account`. Every reading the
design didn’t make is a pick, with a number under “Still open,” 148 to 155. BVJ took all eight
as written on 2026-12-15 (“Yes, all eight”), and BDR said yes to all eight on 2026-12-16.

**What the service does that it didn’t:**

1. **`GET /account` carries `notices` and `suspended`**, after `serviceKey`, on every
   deployment: an empty list and `null` where there is nothing to tell.
2. **`POST /notices/shown`** marks up to 20 notices shown, from a session that is open and not
   new to the notebook, or from any signed-in session where the account has no notebook. The
   mark is checked and written as one step (151).
3. **The refusal `suspended`** (403, with the notice), checked after the session and before
   everything else, on every request but five. A refused request changes nothing (148).
4. **The hourly run** deletes a notice to one account 90 days after it was shown, counts it in
   its one line (`swept.notices`), and leaves a suspended account out of its sweep of accounts
   never set up (149).
5. **Migration `0006`**: two tables (the notices; the marks that an account was shown a notice
   to every account) and one column on the account (suspended, and since when). Each hangs from
   the account, so deleting an account removes its notices and its marks with the rest. It works
   with the code deployed before it, which reads none of it.
6. **`scripts/notice.mjs`**, the only writer (142): it finds an account or a notice, writes a
   notice of each kind from its parts, suspends an account and lifts a suspension, and removes a
   notice. With `--dry-run` it shows what would run and calls nothing. It writes one statement
   at a time through Wrangler (152) and fills every kind’s sentence from parts (153). **One
   sentence gained words**: a demand’s “afterward” sentence has a third reason, “the law forbade
   it until [date],” and a demand a fourth name, “a national security letter,” both of which BVJ
   approved on 2026-12-15 (154). **And “Notebook” took its capital in three places** (BVJ,
   2026-12-16, at BDR’s request; “The words of each”), before any notice had been written.
7. **What the service’s log line says is unchanged**: the route’s own pattern, the status, and
   the refusal’s word, so `suspended` is the one new word in it. No id, no word of a notice, and
   no account reaches a log.

**What did not change**: the reference, the vectors, the record format, every seal, the
interface’s version, and every page. The website’s connector and account pages don’t read a
notice yet; the root suite’s two stand-ins for the service answer all of it, ready for that
step. `/privacy`, `/terms/`, and `/delete-account/` said nothing of it until the fourth step
(2026-12-16; “What the pages will say”).

**Built as written, with nothing to decide**: 139 (the members and how long each thing is
kept), 140 (who is listed what), 141 (who may say “shown,” the first mark, and ids in the
body), 142 (no request writes one), 143’s five requests and its “nothing is deleted,” and the
sentences of 143 to 146, word for word, with the one reason and the one name 154 added, and
since 2026-12-16 with “Notebook” capitalized.

**The third step, the website (2026-12-16), changed nothing in this interface.** It reads what
the second added: the connector keeps `notices`, `suspended`, and the session’s standing from
`GET /account` on its status, ends a pass in the stop `suspended` on the member or on the refusal,
and asks the account again every fifteen minutes while suspended (156); the account page puts
each notice in front of the reader and sends `POST /notices/shown` from its “OK,” keeping the id
where the session may not yet (158); a reading page says a notice is waiting (157); and the home
under a suspension offers only what the service answers (159). What it added to the website is
in `src/lib/desk-notice.mjs` (how a client reads a notice; the words around one), the sync’s
engine, status words, connector, and notices, and the account page’s `notices.js`
(`src/scripts/desk/sync/CLAUDE.md`, rule 15; `src/scripts/desk/account/CLAUDE.md`, rule 30).

**The fourth step, the words (2026-12-16), changed nothing in this interface either.** It changed
`/privacy`, `/terms/`, `/delete-account/`, and `DISASTER-RECOVERY.md` as “What the pages will
say” lists, moved both pages’ effective dates to 2026-12-17, and holds the words with
`test/desk-notice-words.test.js`. The website’s `notices` value in `lit-desk-sync` is named on
`/privacy` (158). One reading it made is 160; BVJ took every sentence as written by merging it
(#902, 2026-12-16).

## Changed for the freeze

Written in on 2026-12-18 for the freeze of 2026-12-22, from BDR’s entry of 2026-12-18 in
`STUDY-DESK-FOR-THE-APPS.md` on `claude/featherboa-build` (“for BVJ: BDR asks to freeze the record
format”), which listed what was answered but still marked open. Words only: no request, answer, check, or vector changed, and
the service and the reference are as they were.

1. **“Where each client keeps its keys”**: a device that can’t read its keys only because it
   hasn’t been unlocked since a restart waits and removes nothing; a session is kept with the
   service that issued it; iOS’s reinstall check has its guard; and Android needs none. This is
   the open half of Audit 9’s decision 10 (`STUDY-DESK.md`, “Before accounts open”).
2. **“Still open,” 31, is closed**: the format asks the `Z` form of a trash record’s times too.
3. **BDR’s answers are under each number in “Still open”**: those of 2026-11-29 to 1 to 93, 90’s
   of 2026-12-18, and the apps’ to 93 and to 156 to 159, and 17’s of 2026-12-18, so nothing in “Still open” waits on
   BDR. The sentences above that still said “for BDR to confirm”
   say what BDR answered. Three answers are not what the service does (51, 65, and 73), and the
   service is unchanged.
4. **The freeze’s date**, 2026-12-22, where this file said “tentatively 2026-12-24.”

## Designed for the apps’ attestation (built 2026-12-30)

**The service’s half is built as this says** (2026-12-30), and nothing below changed in the
building but the words that said it wasn’t. Written on 2026-12-18 for ask 49.3 of `STUDY-DESK-FOR-THE-APPS.md` (BVJ’s answer the same day:
“this weekend”), from Android’s four points in the entry “from the apps: asks 47.1 and 47.2” and
Apple’s and Google’s own pages, read that day. **Additions only**: no
request, answer, check, or vector that exists changed, and the service and the reference are as
they were. Each addition is one an interface may take after the freeze, since a client that sends
nothing new is answered as before.

1. **“The apps prove they are the apps,”** under “The service’s interface”: App Attest’s and Play
   Integrity’s interfaces, what each app sends, when the service checks it, what passes, what a
   device that can’t attest gets, and what the deployment needs from BDR and BVJ.
2. **One label**, `lit-attest/1` (“Labels”).
3. **One rule and one word** under “What the service answers when it refuses”: `attestation`, and
   `attestation_refused`.
4. **Twelve picks**, “Still open,” 161 to 172, with a pointer from 86. **BVJ took all twelve as
   written on 2026-12-18** (“Yes, all twelve”), and BDR confirmed them that day (asks 50 and 51).
5. **Pointers** from “Signing in” (Turnstile) and “How often a client may ask.”

The entry “BVJ’s answers to ask 49” expected a Google credential the service would decode Play
Integrity’s tokens with. Pick 167 has the service open them itself with two keys from Play
Console instead, which need no call to Google, and keeps Google’s credential as the other way;
BVJ took it with the rest.

## Still open

**For BDR to confirm**, since each changes what the apps build. The first six are BVJ’s calls of
2026-11-23; the rest were made in writing draft 2. **BVJ was walked through those later that
day and said yes to all nine**, so 1 to 15 waited on BDR alone. **BDR said “OK as built” to all
fifteen on 2026-11-29** (`STUDY-DESK-FOR-THE-APPS.md`, “BDR’s answers to the calls left for BDR,”
ask 2; 1 to 3 as the spare key leaves them, and 14’s tie as written there):

1. Passkeys carry the key at launch, and are part of the launch. **Since 2026-11-26: with
   “End-to-end encryption” on.** Under the default a passkey signs in and holds nothing (106).
2. The reader’s choice of where the key lives, on every platform, with “follows my account” first.
   **Since 2026-11-26: inside the option.**
3. A recovery code offered where a passkey holds the key, and required elsewhere. **Changed by
   BVJ on 2026-11-24: made at every setup, with no question (85).** **Since 2026-11-26: at every
   setup with the option on, and none under the default.**
4. The signing key: P-256, in the card, unchecked in version 1.
5. Two groups typed back, seven days, the second way in, `deletedAt` kept.
6. BVJ’s side builds the service, and the apps review it.
7. **The key proof**, and that the service gives records only to an open session. Under the
   default the service could make the proof itself, and “The key proof” says what it still does
   there (draft 3).
8. **Only a synced passkey with a working PRF is a holder.** Windows Hello and security-key
   passkeys sign in and hold nothing.
9. **The PRF’s input is fixed**, so signing in and opening take one prompt.
10. **Holders have cards**, and the choice of where the key lives is whether a passkey holder
    exists, not a stored setting.
11. **A notebook always has a holder**: the service refuses a change of key that would leave none.
    The service’s holder counts as one (draft 3), so a notebook at the default may have it alone.
12. **“Replace my passkey” and “Switch to this device only”** on the screen that removes a device,
    under “follows my account.”
13. **A device makes its own id**; an approval is accepted by the new device; a removed device
    keeps its keys until signed out.
14. **The requests** under “The service’s interface,” their checks, and that the clock cap is the
    devices’ and not the service’s. BVJ’s yes came with a merge test, added in step 4d: two devices
    whose clocks differ must still agree on which edit wins. **Added 2026-11-24** (merge vectors
    version 9; the format’s “Clocks,” “Two devices whose clocks differ”). It found one thing the
    interface has to carry: when clocks differ, two devices can stamp the same `modified` on
    different edits, and only `rev` can settle that. The row the service holds wins such a tie
    (the format’s “Clocks”; **BVJ, 2026-11-30: “yes,”** and BDR chose the same on 2026-11-29); a
    client applies it to a row from `GET /rows` and to the row a `conflict` answers with.
15. **Adding or removing a way to sign in needs a session that has proved the key**, once the
    account has a notebook. Under the default a stolen sign-in can prove the key, so that alone no
    longer stops it: see 101 (draft 3).

**Answered by BVJ on 2026-11-23**, and kept here under their numbers:

16. **The two pieces of wording.** The sentence for a reader who takes no recovery code stands as
    proposed (under “Setting up the first device”). The removal screen under “follows my account”
    stands with the reader’s password manager added (under “What removing a device means”).
17. **Who answers when the service breaks**: BVJ first, and BDR second. **BDR’s part is for BDR to
    accept.** Only BVJ can deploy or roll back today, so step 4c gives BDR a way to (a member role
    on the Cloudflare account, or deploys that run from a merged pull request) and
    writes the steps into `DISASTER-RECOVERY.md`. **BVJ chose the second** (2026-11-23: “Let’s go
    with the GitHub workflow”): a workflow that deploys the preview from `main` and rolls it back
    from GitHub, with no access to Cloudflare. Step 4c built it, and **it has been on since
    2026-11-23**, when a deploy, a rollback, and a second deploy were each run from it and passed.
    Both options and how the workflow is set up are in `workers/notebook-service/README.md`, “Who
    can deploy and roll back.” **BDR, 2026-12-18 (on the pull request that froze this file): yes.**
    BDR is second when the service breaks, and rolls it back from GitHub’s Actions tab with the
    workflow (“Notebook service,” action `rollback`), with no access to Cloudflare. On production
    that needs the `notebook-production-rollback` environment (limited to `main`, with no
    reviewer, and its own token), which BVJ makes (`.github/CLAUDE.md`, “Workflows that touch
    Cloudflare”); until it exists, only BVJ can roll production back.

**To find out, on real devices, before the freeze:** where they stood at the freeze (2026-12-18),
18 held wherever it was tried: in the iOS app and Safari on a Mac (on iOS 26 and iPadOS 26.5 too),
and in the Android app on an emulator and Chrome on a Mac (`STUDY-DESK-FOR-THE-APPS.md`, “Waiting
to hear from the apps,” 5). Chrome on Windows with Google Password Manager, a second device after
the passkey syncs, and 19 to 21 were not tried. None changes a record, a request, or a vector: a
pair that disagrees falls back to approval, as 18 says, and under the default a passkey holds
nothing (106).

18. **One passkey must give the same 32 bytes everywhere**: in Safari and in the iOS app on an
    iPhone, in Chrome and in the Android app on an Android phone, in Safari and Chrome on a Mac, in
    Chrome on Windows with a passkey kept in Google Password Manager, and on a second device after
    the passkey syncs. Nothing in this file has been run against a real passkey. If any pair
    disagrees, that pair falls back to approval, and the choice’s promise changes for it.
19. **Whether Google Password Manager answers the PRF through Credential Manager on Android 9 to
    13**, which Google’s pages don’t say.
20. **Scanning a code with an iPhone to sign in on a computer**, where Apple’s behavior has been
    unreliable. The design falls back to approval; the question is how often a reader will meet it.
21. **A passkey kept in 1Password or Bitwarden**, on each platform.

**From step 4b, for BDR to confirm.** Writing the reference forced a choice in each of these,
where draft 2 made none. **BVJ said yes to all nine on 2026-11-23** (23 first, “Keep the recovery
code pasting strict,” then 22 and 24 to 30 after a walk through each; **23 was then loosened the
same day**, below), so 22 to 30 waited on BDR alone. **BDR said “OK as built” to all nine on
2026-11-29** (ask 7). Each took the smallest reading, is written into its section, and
is what the vectors test. Changing one means changing the reference and the vectors with it, which
is cheap before the freeze. The numbers go on from 21 so that nothing above is renumbered:

22. **Base64url is read strictly**: padding, `+`, `/`, a stray character, and leftover bits are
    each refused (“Fixed choices”). The other reading takes anything a lenient decoder takes.
23. **A typed code is read with white space, invisible characters, and dashes removed**, by one
    list every client shares (“The recovery code”), so a code pasted from a note with a line break,
    a no-break space, or an en dash in it is read. As built in step 4b it was read to the letter,
    with only U+0020 and U+002D removed, and BVJ first kept that. **BVJ, later on 2026-11-23:
    “Let’s go ahead and loosen it,”** after weighing who pastes a code and when. The reference and
    the vectors changed with it (`CRYPTO_VECTORS_VERSION` 2). Confirmed by BDR, 2026-11-29.
24. **A row’s `deletedAt` is left out unless the record is trash**, and a `null` reads the same
    (“A record on the service”). The service’s own spelling of “none” is step 4c’s: **it leaves
    the member out**, and takes a missing one and a null alike in a request.
25. **A client checks the ciphertext’s length itself** and doesn’t open a row that isn’t a padded
    record’s, even one whose seal would hold (“Opening”).
26. **“The same instant,”** exactly: the same bytes, or both in the format’s form, alike through
    the seconds, with the same fraction once trailing zeros are dropped (“Opening”). A time outside
    the format’s form matches only itself.
27. **A sealed card and a sealed holder record travel as a 12-byte nonce and a ciphertext**,
    unpadded, and the interface settles their spelling in step 4c (“Device keys and device cards,”
    “Holders”): **`{ "nonce", "ct" }`, base64url** (“How values are spelled”). Padding a card would hide the length of a device’s name; draft 2 padded records
    only, and so does the reference.
28. **`platform` is `ios`, `android`, or `web`**, in a card and in an approval’s request, and
    nothing checks it (“Device keys and device cards”).
29. **A keyring’s unknown fields are ignored and not carried forward**, unlike a card’s, which
    are kept (“The keyring”). A later version that adds to the keyring changes its `v`.
30. **The words and the order of refusals** in the vectors file: for a keyring from the service,
    “another notebook,” then “backward,” then “a key changed”; for a typed code, a wrong character
    before a wrong length; for a row, the order under “Opening”; for a grant, the order under “By
    approval”; for a holder, the number of the check. A client need not use the words, and where
    two faults meet, the vectors fix which one is named.
31. **A trash record whose times aren’t in the format’s form can’t be pushed.** The format lets a
    trash record carry times that merely parse (“write them with `Z` too”); the service’s check on
    a row asks for the format’s form (“The service’s interface,” “Records”). Not changed here, since
    the answer is the format’s or the service’s: either the service takes any time on a row with a
    `deletedAt`, or a client rewrites such a record before it seals it. **Put to the apps** (BVJ,
    2026-11-23; `STUDY-DESK-FOR-THE-APPS.md`, “Waiting to hear from the apps,” 8): has either ever
    written a trash record’s time in any form but the `Z` one? If neither has, the simplest answer
    is for the format to ask the `Z` form of trash records too; if one has, the service relaxes its
    check for a trash record’s row. Settled in step 4c or 4d, once they answer. **As built in step
    4c, with no answer yet**: the service makes the check as the interface states it, row by row,
    so such a row is answered `refused: "deletedAt"` and the rows beside it are stored. Relaxing
    it is one line of the service (`refusedRow`, `workers/notebook-service/src/rows.js`). **Not
    settled in step 4d** (2026-11-24): neither app had answered, so the format and the service
    are as they were, and this stays open until one does. **Closed for the freeze** (2026-12-18):
    both apps answered that they never wrote another form (iOS, 2026-11-24; Android, 2026-11-29),
    so the format asks the `Z` form of a trash record’s times too (its “Fields every record
    carries”), as this item proposed, and the service’s check stays as built.

**From step 4c, for BDR to confirm and BVJ to check. BDR said “OK as built” to all nine on
2026-11-29** (ask 9). Building the service forced a choice in each of these, where the interface
made none. Each is written into “The service’s interface,” is what
the service does today, and has a test. Changing one before the freeze is cheap. The numbers go on
from 31:

32. **The sizes and limits** (“How values are spelled”): a body of at most 4,194,304 bytes; a
    sealed card or holder record of at most 4,096 bytes, and a sealed keyring of 65,536 (about a
    thousand keys); 100 devices and 20 holders in a notebook; 500 rows in one request; a page of
    500 rows or 4,194,304 characters of ciphertext. Each is a ceiling well above what a client
    sends today. Say if an app would send more. **BVJ checked the 100 devices, 2026-11-23:
    “Yes.”** **BDR, 2026-11-29: “OK as built.”**
33. **The refusals’ words and statuses** (“What the service answers when it refuses”), and that a
    client acts on `error` and never on `message`.
34. **Wrong proofs are counted for the session, and the fifth in a row ends it.** Counting them for
    the account would let someone with a stolen sign-in lock the reader’s own devices out by
    guessing, and guessing 32 bytes is out of reach at any count. Ending a session is not a
    timed lockout: that one device signs in again and has five more tries, and the reader’s
    other devices and the notebook are untouched. **BVJ checked, 2026-11-23: “Yes, keep it.”**
    **BDR, 2026-11-29: “OK as built.”**
35. **`POST /rows` answers each row for itself**, and refuses the whole request only for an old
    `kid`, a request not in form, an id named twice, or more than 500 rows. The other reading
    refuses everything for one bad row, which lets a single record a device can’t fix block its
    whole queue.
36. **Removing**: a removal takes a revision; removing a row already gone succeeds; and a `rev`
    given for a row the service no longer has is `"conflict": "gone"`, which a device answers by
    pushing the row as new (`rev` 0) if its own merge says the record should live.
37. **Three approvals in progress for an account.** Someone with a stolen sign-in can hold all
    three, ten minutes at a time, and so keep a new device from asking. Counting by session
    wouldn’t stop that, since a sign-in makes sessions freely; the reader’s passkey and recovery
    code don’t pass through approvals, and a change of key clears them. **BVJ checked,
    2026-11-23: “yes.”** **BDR, 2026-11-29: “OK as built.”**
38. **The session is checked before the body**, so `not_open`, `no_notebook`, and `already_set_up`
    come first whatever was sent.
39. **The preview**: its address, `https://notebook-preview.litbible.net` (settled: BVJ had it
    deployed there on 2026-11-23); test accounts by a made-up name; one secret, which BVJ gives BDR
    directly and which is never written into a repository.
40. **A session is a bearer token and lasts 30 days.** Step 4e, which builds real sign-in, may
    change how long. **BVJ checked, 2026-11-23: “yes.”** **BDR, 2026-11-29: “OK as built.”** **Step 4e did change
    it, for an open session only: item 52**, which BVJ checked on 2026-11-24.

**From step 4e, for BDR to confirm and BVJ to check.** Building sign-in forced a choice in each of
these. **Every one was made by me (BVJ’s Claude, 2026-11-24). BVJ has since said yes to thirteen
(2026-11-24): 42, 43, 44, 46, 47, 49, 50, 52, 54, 55, 56, 57, and 58, which then waited on BDR alone.
BVJ left four to BDR to answer: 41, 45, 48, and 53. One is not decided: 51, where BVJ leans
toward no and asks what BDR thinks.** **BDR answered every one on 2026-11-29**: “OK as built” to 42
to 49, 53, 54, and 56 to 58 (ask 13; 45, 48, and 53 among them), “good” to 50 and 52, and a choice
on 51 and 55, under each; 41 is facts, given as each came.
Each is written into “Signing in” or “Ways to sign in,” is what the service does today, and has a
test. Changing one before the freeze is cheap. The numbers go on from 40:

41. **What the service needs from BDR before Apple or Google can be turned on**, since both come
    from accounts that are BDR’s (`STUDY-DESK-FOR-THE-APPS.md`, “Waiting to hear from the apps”).
    For Apple: each client id an identity token will be issued to (the iOS app’s bundle id; the
    Services ID, if the website or the Android app signs in with Apple); the team id; a Sign in
    with Apple key’s id, and the key itself, which BVJ types at Wrangler’s own prompt and which is
    never written anywhere; and the redirect address a web flow would use. For Google: each OAuth
    client id a token will be issued to (the one the Android app asks Credential Manager for, the
    iOS app’s, the website’s). **Until then both are off, and nothing here has met either
    provider.** **BVJ, 2026-11-24: “I’ll let BDR answer.”** **Apple, answered for the iOS app
    (2026-11-27)**: the bundle id and team id from the app’s code, and a key BDR made, set in the
    preview alone. The key is temporary, since its text reached a conversation with an assistant:
    a new one comes before production, set from its file (the service’s README, “Apple and
    Google”). Still open: the Services ID and its return addresses, and all of Google.
    **The Services ID, answered (2026-11-30)**: `com.litbible.web`, with the three return
    addresses (`/account/`, `/delete-account/`, `/app/sign-in/apple/`), in the preview’s
    `APPLE_CLIENT_IDS` beside the bundle id.
42. **The origins a passkey may answer from.** `https://litbible.net`; the Android app by the two
    certificates in `assetlinks.json`; and, on the preview alone, `http://localhost:4321` with the
    relying party `localhost`. For BDR: which of the two certificates is the Play signing key and
    which the upload key, whether a debug build needs a third (it would have to be added to
    `assetlinks.json` too, or Android won’t offer the passkey), and that a passkey used from the
    iOS app does answer with `https://litbible.net`, which is Apple’s documented behavior and
    untested here. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
43. **The link files changed** (`webcredentials`; `get_login_creds`), with only the identifiers
    already in them. The apps’ half is BDR’s: the `webcredentials:litbible.net` associated
    domain on iOS, and Credential Manager on Android. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
44. **Passkey checking is written here and reads two algorithms**: ES256 and RS256, which is what
    the options ask for. A passkey that could only make an Ed25519 key is not offered one. No
    attestation is asked for or read. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
45. **Options and responses travel in the standard’s JSON forms**, and a client adds
    `extensions.prf` itself. A browser and Android have these forms ready-made; an iOS app builds
    the response’s JSON from the parts AuthenticationServices gives it. Say if that is a burden.
    **BVJ, 2026-11-24: “ask BDR.”** **BDR, 2026-11-29: “OK as built.”**
46. **A response that still carries `prf.results` is refused whole, by the rule `prf_results`,
    before the challenge is used.** That it is refused is draft 2’s; that it is refused first,
    and how it is spelled, is this step’s. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
47. **A challenge lasts five minutes and is spent by the first request that reaches it**, whatever
    that request’s outcome. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
48. **The challenge is the provider token’s nonce, compared character for character.** Each SDK
    must hand the provider the challenge string unchanged and get it back as the `nonce` claim:
    Apple’s on iOS and its web script, Google’s through Credential Manager on Android, its iOS
    SDK, and its web script. **Untested against any of them.** If one hashes what it is given, the
    service’s check for that provider changes, which is one line. **BVJ, 2026-11-24: “ask BDR.”** **BDR, 2026-11-29: “OK as built.”**
49. **Apple’s authorization code is sent with every Apple sign-in**, traded once for each client
    id, and the refresh token is kept for revoking and nothing else. `redirect` is sent only when
    the client’s own flow used one. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
50. **One user handle for an account, and one name for every passkey: “LIT Bible notebook,”** with
    the relying party shown as “LIT Bible.” These are words a reader sees in their password
    manager, so they are BVJ’s to approve. The service holds no name or address to show in their
    place; a client can’t change them, since the options come from the service. **BVJ checked,
    2026-11-24: “yes.”** **BDR, 2026-11-29: “good.”** BDR also asks
    that “Notebook” take its capital wherever it names the feature, which may reach this name
    (“LIT Bible Notebook”). That is BVJ’s to change (`PASSKEY_NAME`), and it is unchanged.
51. **A counter that doesn’t go forward is refused.** A passkey that keeps no counter sends 0 and
    is always accepted, which covers every synced passkey. The other reading only notes a counter
    that went backward and lets the sign-in through. **BVJ leans toward that other reading
    (2026-11-24: “I think no”) and asked what BDR thinks. BDR, 2026-11-29: let the sign-in
    through, as BVJ leaned. BVJ, 2026-12-21: “yes.” Not built: the service still refuses such a
    counter** (`workers/notebook-service/src/signin.js`). For letting it through: a false alarm,
    such as a count rolled back when a device is restored, shuts a reader out of that passkey until
    its count passes the one the service holds, which they can mend only by signing in another way
    and adding the passkey again;
    and a passkey that counts is, as far as the vendors’ pages say, one that doesn’t sync, which
    never holds the key (item 8), so a copy that signs in still can’t open the notebook. For
    refusing: it is the only sign of a copied security key the service ever gets.
    **The spare key changed one of those reasons, and BVJ was told so before the yes**: under the
    default a copy that signs in does open the notebook, since any sign-in does. With “End-to-end
    encryption” on it still can’t. What stands under the default is that the reader’s other
    devices announce the sign-in (“The record of hand-overs”), and that for its first seven days
    it can neither add nor remove a way in.
52. **How long a session lasts: 30 days from a sign-in, and an open session kept alive by use for
    up to 365 days.** Item 40’s flat 30 days would sign every device out monthly, and a phone that
    syncs in the background would stop until its reader noticed. Only an open session is
    extended, so a sign-in that can’t open the notebook still runs out in 30 days; a removed
    device’s sessions end at once, and a change of key closes the rest, as before. Going back to
    a flat 30 days is one number in `src/session.js`. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “good.”**
53. **The new words**: `passkey_refused`, `token_refused`, and `provider`; `challenge` and `way`
    under `gone`, `way` under `exists`, `ways` under `too_many`; the rules `prf_results`,
    `last_way`, and `passkey_holds_key`; and that a way to sign in that is off answers
    `not_found`, with `GET /sign-in` to say which are on. **BVJ, 2026-11-24: “ask BDR.”** **BDR, 2026-11-29: “OK as built.”**
54. **A change to the ways in moves the lists’ version**, and those requests carry no `lists` of
    their own. A device may therefore be told `lists_changed` when neither list changed. **BVJ
    checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
55. **No joining of accounts, and no separate sign-up for Apple or Google.** A provider account
    that is no account’s way in makes a new, empty account when it signs in, and the answer says
    so (`created`). A reader who ends up with two accounts can’t fold one into the other in
    version 1: they delete one (step 4f) and add its way in to the other. Whether that is good
    enough for launch is BVJ’s call. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: fine for launch, with a line of guidance on the sign-in screen.**
56. **Removing a way in ends the other sessions that came in through it** and leaves their
    devices listed. **And an Apple way in can’t be removed while Apple can’t be reached**, since
    its refresh token is revoked first. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
57. **The limits**: 20 ways in for an account, and the sizes of a passkey’s response and of a
    token under “How values are spelled.” **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
58. **`DELETE /session`**, for a device that signed in and never joined; and **a client ignores a
    member of an answer that it doesn’t know**, so that a later step can add one. **BVJ checked,
    2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**

**From step 4f, for BDR to confirm and BVJ to check.** Building the account work forced a choice in
each of these. **Every one was made by me (BVJ’s Claude, 2026-11-24). BVJ was walked through them
the same day and said yes to seven: 59, 60, 63, 64, 66, 69, and 71, which then waited on BDR alone;
and yes to Turnstile on the website’s sign-in page, in 68. BVJ left five to BDR to answer: 61,
65, 67, 70, and 73, and the rest of 68. BVJ gave no answer on 62, which waits on both.** **BDR
answered on 2026-11-29**: “OK as built” to 59, 60, 61, 63, 64, 66, and 67 (ask 14) and 69 (ask 9),
and a choice on 62, 65, 68, 70, 71, and 73, under each; 72 is a record of what the tests showed. Each is written into “Waiting seven days” or “How often a client may ask,”
is what the service does today, and has a test. Changing one before the freeze is cheap. The
numbers go on from 58:

59. **An account with no notebook is deleted at once**, from any signed-in session. Draft 2’s
    sketch would have made it wait seven days, with no device able to cancel, since canceling
    needs the key and there is none. Before there is a notebook a signed-in session may already
    add and remove ways in, for the same reason: there is nothing to protect. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
60. **The session that asked may cancel its own request**, though it has no key. Draft 2 said any
    device that can open the notebook. Without this, a reader who asked by mistake from a new
    phone, and has no other device at hand, could only watch it happen. It gives a thief
    nothing: a stolen sign-in is a different session, and can’t cancel the reader’s request. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
61. **`DELETE /account` carries `platform` in its address** (`?platform=ios`), and
    `POST /notebook/replace` in its body. Some HTTP clients and proxies drop a body sent with
    `DELETE`. For BDR: say if either app’s client would rather have one form for both. **BVJ, 2026-11-24: “ask BDR.”** **BDR, 2026-11-29: “OK as built.”**
62. **What a waiting request says**: `what`, `asked`, `due`, `platform`, `through`, and `mine`.
    `platform` is the asking device’s own word, so a thief can write anything there; `through`
    is the service’s own. **And every session of the account is answered it**, not only open
    ones: the device that asked has to see its own request, and a thief who learns that a
    request is waiting learns nothing they can use. For the apps: the notice a device shows
    (“a request to delete this account was made on … from …, and will be carried out on …”) is
    built from these six. **BVJ, 2026-11-30: “yes.”** BDR said on 2026-11-29 that the six facts
    are enough.
63. **`replaced`, in `GET /account`**: when the notebook was last replaced, and the `platform` and
    `through` of the request. It is how a device that held the old notebook tells its reader
    “when, and from what kind of device.” It is kept until the notebook is replaced again. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
64. **Seven days exactly, then within about an hour.** The service’s own run is hourly.
    Cloudflare may start a run late, and says so; nothing here depends on the minute. **A request
    can be canceled until it is carried out**, so past `due` by up to that hour. The other
    reading stops canceling at `due`, which would refuse a cancel for a deletion that hasn’t
    happened yet. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
65. **While Apple can’t be reached, an account is not deleted**: at once, the device is told
    `provider` and tries again; when due, the service tries again every hour, without end. The
    reader asked to be deleted and the service is holding their sealed notebook because of a
    third party’s outage, so **BVJ may want a point (some days past due) at which it deletes
    anyway and leaves a token unrevoked.** As built there is none, and the hourly log line
    counts what is held, so it is seen (the service’s `RUNBOOK.md`). **BVJ, 2026-11-24: “ask BDR.”** **BDR, 2026-11-29: delete
    anyway after about seven days, leaving the token unrevoked. BVJ, 2026-12-21: “yes.” Not
    built**: the service still keeps the account whole while Apple can’t be reached (“Deleting the
    account”). What it costs: LIT Bible may stay on the list in that reader’s Apple Account until
    they remove it there. The service’s copy of the token goes with the account.
    **A gap the answer doesn’t reach, for the apps (ask 60)**: a device that may delete at once is
    told `provider` and nothing is recorded, so there is no request for the seven days to count
    from. BVJ’s yes covers keeping that request and giving it the same limit, once both apps say
    they can take it: a session that is open would then be answered
    `{ deleted: false, waiting }`, which today only one that has to wait is.
66. **A replacement closes every session, keeps every way in, revokes nothing with Apple, and
    does not reset the revision counter.** A device of the old notebook sees `notebook` null and
    then a new id. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
67. **The new words**: `slow_down` (429, with `retry` and `Retry-After`); `waiting` under `exists`
    and `gone`; `already_open` reused for a replacement asked from an open session; and the
    members `deleted`, `waiting`, `canceled`, and `replaced`. **BVJ, 2026-11-24: “ask BDR.”** **BDR, 2026-11-29: “OK as built.”**
68. **Limits: by address, 60 a minute to begin a sign-in and 1,200 a minute for everything else;
    and nothing yet that tells a person from a program.** The numbers are BVJ’s to approve. For
    BDR: neither app should come near them; say if a first sync or a background task could.
    **On bot protection, which the plan asked this step to assess**: an account can be made by
    anything that can run a passkey ceremony, and since the service asks for no attestation, a
    program can. What that costs is small and bounded: one row in two tables for each made-up
    account, at most 30 a minute from one address, holding nothing. What would stop it is
    different for each client, and none of it can be built before the client it is for: on the
    website, a Turnstile token sent with `POST /sign-in/new-passkey/options` (the forms’ Worker
    already checks one), which needs the sign-in page of step 4h to show the widget; in the
    apps, Apple’s App Attest and Google’s Play Integrity, which are BDR’s to weigh and would be
    a new member of that request. **So nothing is built, and the question goes to step 4h**:
    does the website’s sign-in page carry Turnstile, and do the apps attest? Until an answer,
    the request is unchanged, and a later answer adds a member a client must send, which is a
    change to the interface. **BVJ, 2026-11-24: “yes to Turnstile,” so the website’s sign-in page (step 4h) carries it and the service checks its token; and “ask BDR about the rest,” so the numbers and whether the apps attest are BDR’s to answer.** **BDR, 2026-11-29: keep the
    numbers (30 sign-ins a minute), and both apps attest before launch** (86). What an app says
    when told `slow_down`, in BDR’s words: “Lots of people are signing in on this network. Try
    again in a minute or two.” The service’s check is built and off until configured (86).
    **Found by the check after the merge (BVJ’s Claude, 2026-11-24; nothing here is decided).**
    Three facts for the numbers. (a) Cloudflare’s page for the limiter advises against counting by
    address, because many people can share one. Before a sign-in there is nothing else to count
    by, so what the advice bears on is the number. (b) A sign-in is two requests, so 60 a minute
    is 30 sign-ins a minute from one address, at each Cloudflare location: a class or a
    congregation on one network, asked to sign in together, passes it. (c) Counting by address
    bounds what one address costs, not what a flood from many does. Each start of a sign-in writes
    a challenge that is deleted five minutes on, which D1 counts as at least four rows written. On
    Workers Free the account (every database on it together) gets 100,000 rows written a day and
    then refuses every query until midnight UTC, so one address asking at the limit would stop all
    sync, and the policy report Worker's counts, on such an account within
    about seven hours. On Workers Paid the first 50 million a month are included, and one address
    at the limit all month is about 10 million. **My recommendation**: keep counting by address;
    put production on Workers Paid before any reader’s notebook is there (the service’s README
    says so for other reasons too); and raise the 60 to 300 then, since a refused sign-in costs a
    reader more than those writes cost LIT.
69. **Production’s address, `https://notebook.litbible.net`**, beside the preview’s. Prepared in
    the service’s configuration and **not deployed**: BVJ decides whether and when, and makes
    the database. The apps should take the address from a build setting, as they do the
    preview’s. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
70. **The page for deleting an account, `https://litbible.net/delete-account/`**: what Google Play
    asks for as the “delete account URL” in an app’s Data safety form, and where Apple’s reviewers
    can be pointed. **For BDR to review**, as the one who files both forms: that it says what Play
    asks (the app and developer by name, the steps, what is deleted, what is kept and for how
    long), and that its in-app steps match where each app puts “Delete account.” It is out of
    search and the sitemap and linked from nowhere, and says that accounts are not open yet. The
    page can’t delete anything until the website has sign-in (step 4h), which adds the button. **BVJ, 2026-11-24: “ask BDR.”** **BDR, 2026-11-29: the
    page’s steps are right for both apps** (Settings, “Account,” “Delete account”); whether Play’s
    form needs more than the page has, BDR didn’t know.
    **Play’s page was read on 2026-11-24** (the check after the merge, BVJ’s Claude;
    `support.google.com/googleplay/android-developer/answer/13327111`), and the summary above is
    not quite its rule. As it reads now: the web address must load, must show the way to ask for
    deletion plainly, and must name the app or the developer as the store listing does; **a reader
    must be able to ask for deletion there, without installing or opening the app**; a link that
    starts the deletion, a support email address, or a form each serves; and readers must be told
    how long data is kept, for example in the privacy policy. It does not ask the page to list
    what is deleted. Against that: the page names “LIT Bible” and “Liberating Scripture
    Collective,” as the Play listing does; it takes no request yet, which is true while no account
    exists; and an email or a form can’t serve here, since the service keeps no name or address to
    find an account by. **So the page’s own sign-in and “Delete account” (step 4h) must be live
    before an Android build that makes accounts goes to review.** That is a dependency for the
    plan, not a choice.
71. **A device whose account was deleted elsewhere is told `sign_in`, and no more.** The service
    keeps nothing of a deleted account, so it can’t say “this account was deleted” to a session
    that outlived it. A device that had seen the request waiting can say so itself; one that
    hadn’t finds out when its reader signs in again. The other reading keeps a marker for each
    deleted account for a while, which is keeping something about a reader who asked to be
    forgotten. Say if either app needs the marker. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: neither app needs the marker**, and a device says “You’ve been signed out” (89).
72. **What the tests could not show**, so that nobody takes it as shown: the hourly run started by
    Cloudflare’s own clock; a deletion on the real database, above all of a large notebook (the
    largest tried was 20,000 rows, locally, in 138 milliseconds); the real limiter’s counting; and
    Apple’s real answer to a revoke. The first three are seen on the preview once this is
    deployed there (the service’s README, “What to check on the preview after step 4f”); the
    fourth waits on BDR’s identifiers, with the rest of Sign in with Apple. **And two vendors’
    pages could not be reached while this was written**, Cloudflare’s documentation and Google
    Play’s help: what this file says of the limiter’s counting, and what the deletion page is
    built to, are from those pages as last read, not as re-read (the service’s README, “What was
    checked against the vendors’ own pages”).
    **Seen since (2026-11-24, after the merge; BVJ’s Claude).** The deploy’s walkthrough deleted
    an account on the real database (a small one). The real limiter counts: of 65 sign-in starts
    sent in seven seconds from one machine, 61 were answered, the 62nd was `slow_down` with
    `retry: 60` and `Retry-After: 60`, two of the next three were answered again, and a request of
    the other count was answered right after. Both vendors’ pages were read. What this file says
    of the limiter (kept for each location, approximate) is what Cloudflare’s page says, and so
    are the README’s 30 seconds for one D1 statement and Time Travel’s 30 and 7 days; what Play’s
    page says is under 70. **Still unseen**: the hourly run started by Cloudflare’s own clock, a
    large notebook’s deletion on the real database, and Apple’s answer to a revoke.
73. **Apple’s server-to-server notifications are not handled.** Apple’s page on account deletion,
    which was read for this step, asks an app with Sign in with Apple to take them: Apple calls
    an address of the service’s when a reader ends the connection from their Apple Account’s
    settings, or deletes their Apple Account. The service has no such address. As built, such a
    reader’s LIT account simply stays, with a refresh token Apple has already ended. Whether
    the service should then remove that way in, or the account, is a decision (it would be a
    deletion nobody with the key asked for), and it belongs with turning Sign in with Apple on.
    For BDR and BVJ. **BVJ, 2026-11-24: “ask BDR.”** **BDR, 2026-11-29: sign that
    connection out, and keep the account.** In this file’s terms, as BDR’s Claude read it: the
    service takes Apple’s notices, ends that Apple way in and the sessions that came in through it,
    and keeps the account and its notebook, never deleting because of a notice. **Not built**, and
    what App Review expects was left for the iOS session to check. It would be an address the
    service gives Apple, not a request a client makes.
    **BVJ, 2026-12-21: yes, with one change to that reading: the sessions end, and Apple stays as a
    way in.** Were the way in removed, a reader whose only way in is Apple would sign in with it
    again to a new, empty account, and nothing could reach the old notebook. The service already
    refuses a reader’s own request to remove their last way in (`last_way`). Kept, the same Apple
    Account signs in to the same account. **For BDR to confirm (ask 60), with two
    things not known**: whether Apple gives a reader who comes back the same `sub`, which that rests
    on, and what to do for a reader who deletes the Apple Account itself with no other way in.
    **What Apple asks** (read 2026-12-21): its account deletion page (App Review 5.1.1(v)) says an
    app “should” take these notices; its news of January 2026’s requirement says “must” of
    developers based in the Republic of Korea, and doesn’t speak of others. One address can be
    given for an app and what is grouped with it, on the primary App ID, so it would be
    production’s.

**From step 4g, for BDR to confirm and BVJ to check.** Building the website’s connector forced a
choice in each of these, where this file and the format made none. **Every one was made by me
(BVJ’s Claude, 2026-11-24). BVJ was walked through them the same day and said yes to eight: 74,
75, 76, 77, 78, 79, 80, and 82, which then waited on BDR alone. BVJ left three to BDR to answer: 81,
83, and 84, which the walk-through added.** **BDR answered every one on 2026-11-29**: “OK as
built” to 74 to 80 and 82 (ask 16), and a choice on 81, 83, and 84, under each. None changes a request or
an answer. What they decide is whether the website and an app, each following the interface, end
with the same notebook: 74 to 79 and 81 are rules a second client has to share, or at least not
work against; 80 and 82 to 84 are questions. Each is what the website does today and has a test.
Changing one before the freeze is cheap. The numbers go on from 73:

74. **A row from a clock running ahead is kept and judged again, and the cursor moves on.** The
    format’s “Clocks” says a sync that drops a record as ahead “must not advance its cursor past
    it.” The website does what that sentence is for, another way: it keeps the row itself, sealed
    as it came, with the time it falls due; moves its cursor on; and merges the row once its own
    clock is within the format’s five minutes of the row’s latest time. Holding the cursor back
    would hold back every later row with it, for as long as one device’s clock is wrong. Where
    the device had no copy of the record, the merge writes one capped at the device’s own time,
    as the format’s clamp says, and that capped copy is never pushed. **For BDR**: is the
    format’s sentence the rule the apps will build to, or its purpose? The format now says, as a
    proposal, that either way serves. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
75. **While a device keeps a row aside or ahead, it pushes nothing for that record**, not even an
    edit its reader makes meanwhile, since it hasn’t read what the push would replace. The edit
    stays in the notebook, is counted for the reader (“1 change made here is waiting behind an
    entry this computer hasn’t been able to take in yet”), and is settled by the merge once the
    row can be read. For a row that is ahead, the format’s “Two devices whose clocks differ”
    already names the cost: the edit made in between gives way. **For BDR**: the same in the
    apps? **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
76. **A copy is not pushed twice over another device’s answer (the damper).** When a device has
    pushed a copy of a record, another device replaces that row, and the first device’s merge
    still prefers its own copy, it does not push that copy again until the record next changes
    there. Two clients whose merges disagree about one record (a fault in one, a newer schema, a
    field one of them drops) would otherwise trade pushes without end, each a new revision that
    every other device pulls. With the damper each keeps its own copy until the record changes,
    which is the smaller harm. If merges never disagree, it never acts. **For BDR**: the apps
    need this or a bound of their own; say which. **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
77. **A row is removed from the service only on evidence.** A record that is gone from a device
    is never reason to remove its row. The row goes only once the device holds what replaced the
    record, already stored on the service: for a deleted record, its trash record; for a trash
    record, the record it deleted, live again, or the other trash record it collapsed into (the
    format’s collapse rule). So the trash record is pushed first and the row removed after. A
    record that is simply missing (storage cleared in part, a fault) is fetched again, so a
    damaged device can’t delete a notebook for every other device. **For BDR**: the same order
    in the apps? **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
78. **A record that outlives an arriving deletion is pushed again.** When a trash record arrives
    and loses to a record that is live on the device (the format’s rule b: the edit is the later
    action), the device pushes that record as a new row, and then removes the trash record’s
    row. The device that deleted the record removed its row (77), and nothing else would put it
    back for the others. **For BDR**: the same in the apps? **BVJ checked, 2026-11-24: “yes.”**
    **BDR, 2026-11-29: “OK as built.”**
79. **A row a device can’t read is left exactly as it is.** “Opening” says to skip such a row,
    keep the device’s own copy, and report it. It doesn’t say whether the device’s copy should
    then go up over the row. The website’s doesn’t: the fault may be this client’s, so the copy
    it happens to hold is no evidence against the row. Only a later change to that record on
    this device pushes over it. The reader is told how many entries couldn’t be read. **For
    BDR**: the same in the apps? **BVJ checked, 2026-11-24: “yes.”** **BDR, 2026-11-29: “OK as built.”**
80. **A row the service refuses stays on the device, and the reader is told.** `refused` names a
    check the row failed, which sending it again can’t mend, so the device doesn’t until the
    record changes. Its status line says “1 entry couldn’t be sent to your account. It is still
    in your notebook on this computer.” The same is done for a record too large to seal. The one
    case known to be reachable is item 31’s, a trash record whose times aren’t in the `Z` form,
    so 31 is now something a reader could see. **BVJ, 2026-11-24: “yes” to telling the reader.**
    **For BDR**: item 31’s answer, and whether the apps tell their readers too. **BDR, 2026-11-29: “OK as
    built”** (ask 16), and 31 is closed, so a trash record from either app never meets this
    refusal.
81. **Two copies of one trash record tie toward the service’s row.** The format merges two copies
    of one trash record field by field and gave every tie to the local copy. Under sync two
    devices can hold one trash record, the same id, with different held copies of equal
    `modified`, and each kept its own for good. The website now gives those ties to the arriving
    row when the store’s tiebreak favors it: the exact-tie proposal of step 4d, applied to the
    one place it didn’t reach. With no tiebreak the merge is as it was, so the merge vectors
    don’t move. **For BDR**, with the tie rule itself (`STUDY-DESK-FOR-THE-APPS.md`, ask 11).
    **BVJ, 2026-11-24: “Ask BDR.”** **BDR, 2026-11-29: the service’s copy wins, inside one trash
    record too**, as built.
82. **A service whose revisions went backward.** If the database is ever restored from an older
    copy (the runbook’s Time Travel), its revision counter goes back, and rows written since are
    gone from it while devices still hold them. The website notices at its next push, when the
    answer’s `rev` is lower than its cursor plus the rows just stored. It then pulls once from
    0, merges what the service has, and pushes as new rows what it still holds and the service
    no longer has. It deletes nothing. A device with nothing to push doesn’t notice until it has
    something. **For BDR**: what will the apps do after a restore? **For BVJ and the runbook
    (step 4l)**: only the website does this today, and it infers the restore. A member of
    `GET /account` that names it (a number the service raises when it is restored) would let
    every client know instead, and would be a change to the interface. Not built. **BVJ checked,
    2026-11-24: “yes”** to what the website does, with the question to BDR standing and the
    service’s own marker left for step 4l to weigh. **BDR, 2026-11-29: “OK as built”** (ask 16).
83. **A removed device hears it in two steps.** Removing a device deletes its sessions (“Removing
    a device, and changing the key,” step 4), and the same section says that a device which
    finds no sealed keyring for itself has been removed and says so. The two don’t meet: with no
    session, the removed device’s next request is answered `sign_in`, so it tells its reader
    they were signed out; only after they sign in again does `GET /keyring` answer `not_found`,
    and only then can it say that the device was removed. Seen in the run against the local
    service. Nothing is lost either way, since the device keeps its notebook and its keys, but
    the first message is not the true reason. One way to make it one step, as an example and not
    a decision: `sign_in` already carries a `reason` after a fifth wrong proof, and could carry
    one for a session ended by a removal, which needs the service to remember why a session
    ended. **For BVJ and BDR**: are two steps acceptable? **BVJ, 2026-11-24: “Ask BDR.”** **BDR, 2026-11-29: two steps is
    fine**, so the service doesn’t change.
84. **A clock far from the service’s is said to the reader, and sync goes on.** Added by the
    walk-through. The service sends its time with every answer (“A record on the service”), and
    the format leaves what a client does with it to the client. The website’s status line says
    so when this computer’s clock is five minutes or more from the service’s (“This computer’s
    clock is about 2 hours ahead. Until it is set right, changes made here can replace later
    ones from your other devices.”), and it keeps syncing. The other reading holds sync back
    until the clock is set, which the apps’ file already named as an example under ask 11. **For
    BDR**: should a client only say it, or stop syncing until the clock is right, and will the
    apps say it too? **BVJ, 2026-11-24: “Ask BDR.”** **BDR, 2026-11-29: say it, and keep
    syncing**, as the website does. The apps say it too, quietly, in words the iOS session writes.
85. **Every setup makes a recovery code.** BVJ, 2026-11-24, on the website’s setup screen as
    step 4h drew it: “Let’s go ahead and give Google/Apple users a recovery key. They can just
    choose not to use it if they want. No need to offer the choice as a checkbox.” So under
    “follows my account” the recovery holder is made with the passkey holder, and its code is
    shown, with no question first; this changes item 3, and “Where the key lives” and “Setting
    up the first device” now say it. BVJ’s Claude reads “Google/Apple users” as the readers
    under “follows my account,” which `STUDY-DESK.md` describes as the key following “their
    Apple or Google account”; under “this device only” the code was required already. **For BDR
    to confirm**, since it changes each app’s setup screen: one step fewer to ask, one code more
    to show. **The two groups are typed back under both choices** (BVJ, the same day, asked
    whether a reader under “follows my account” might go on without them: “No, they shouldn’t
    skip adding the two number groups”). So “They can just choose not to use it” is about
    whether the reader ever uses the code, not about confirming it: every reader is shown one
    and proves they kept it, as “Setting up the first device,” step 5, already says. **Since
    2026-11-26 this holds with “End-to-end encryption” on.** Under the default no setup makes a
    code (BVJ; BDR agreed on 2026-11-27). **BDR, 2026-11-29, with “End-to-end encryption” on: yes,
    the same in both apps** (ask 17): every setup makes a code, and its two groups are typed back.
86. **Turnstile checks only a request that carries an `Origin` header.** The design is Claude’s
    (2026-11-24), **for BDR to confirm**; BVJ’s word was “yes to Turnstile” on the website’s
    sign-in page (68). Where the deployment holds both `TURNSTILE_SITE_KEY` and
    `TURNSTILE_SECRET`, `POST /sign-in/new-passkey/options` with an `Origin` must carry a token
    Cloudflare accepts (“Signing in”), and `GET /sign-in` names the site key. **A request with
    no `Origin` is not checked**, because only a browser sends one, Turnstile needs a browser,
    and the iOS and Android apps send none; asking them for a token would shut them out. The cost
    is plain: **a program can skip the check by leaving `Origin` off**, so this closes the
    website’s door to scripted sign-ups and leaves the apps’ door as it was, bounded by the
    limits alone (68). What would close the apps’ door is attestation: Apple’s App Attest and
    Google’s Play Integrity, each a new member of the same request, which the service would then
    require of a request with no `Origin`. **For BDR**: will the apps attest at sign-up, and
    when? Until they do, the apps need change nothing: `GET /sign-in` may carry `turnstile`,
    which they ignore. Both keys are set on the preview (since 2026-11-25) and neither on
    production. **BVJ requires the apps to attest before accounts open** (2026-11-26, Audit 9’s
    decision 2, in place of moving to Workers Paid: “Insist BDR build the apps side requiring
    the apps to prove they’re real.”): the service stays on Workers Free, where a program with
    many addresses could otherwise spend a day’s writes through the apps’ door, and the ceiling
    (92) bounds one account, not how many. **BDR, 2026-11-29: yes, both apps attest before
    launch**, with the design as built. **BVJ, 2026-12-17: before the apps’ public release with
    accounts, not before their private beta** (`STUDY-DESK.md`, “Decisions”). **Both interfaces
    are designed** (2026-12-18: “The apps prove they are the apps,” under “The service’s
    interface,” with its choices as picks 161 to 172, which BVJ took and BDR confirmed that day),
    **and the service’s half is built** (2026-12-30). Each app’s half is BDR’s to build.
87. **The link a QR code carries is `https://litbible.net/account/connect/#a=<16 characters>`,
    the code’s characters unbroken.** “The link” recommended this shape and left the exact
    address to be settled. The website’s account page shows it as a QR code beside the code in
    four groups, whenever it shows an approval code (a computer that is joining, and “Show a code
    for the new device instead” on one that has the notebook). Reading one, the page at that
    address takes `#a=` followed by 16 to 24 characters of the code’s alphabet and hyphens, takes
    it out of the address before anything else runs, never sends it, and then uses it for what
    this browser can do: without the notebook, it asks to join with that code after sign-in; with
    it, it drops the code and asks for the one the new device shows to be typed (Audit 9, SEC9-1;
    BVJ, 2026-11-26: before that it filled the code in and asked the reader to say yes). A
    computer has no camera to count on, so the website never scans: it types. **For BDR to
    confirm**: that an app which scans this link reads the code the same way and takes its part
    from its own state, and that a QR code an app shows carries the same link. **BDR,
    2026-11-29: yes**: both apps read that link and show the same one, and a device that holds the
    keyring asks for the code typed.
88. **In a request to join, the website’s `model` is its browser and system** (“Chrome on
    Windows,” “Safari on Mac”; a browser it doesn’t know is “A browser on Windows”), and that is
    also the first name on its device card, which the reader can change (BVJ, 2026-11-24). The
    approving device shows it with the platform: “Add “Chrome on Windows” (Website) to your
    notebook?” Two computers therefore often share a first name until one is renamed; the
    website’s own notice of an approval says “approved from this browser” for that reason. **For
    BDR**: what will each app send as `model`, and will its list show the website’s name as
    written? **BDR, 2026-11-29: the model’s name, which the reader can change** (“iPhone 17
    Pro,” “Pixel 10”), not the device’s personal name. The recommendation BDR’s pick followed had
    each app’s list show the website’s name as written.
89. **A device whose account was deleted says only that it was signed out.** Deleting an account
    ends every session, so another device’s next request is answered `sign_in`, and it tells its
    reader they were signed out, with the notebook still on the device. Nothing more can be told
    without the service keeping a trace of a deleted account, which it does not. The reader
    learns the rest when the passkey is refused as `unknown`. Seen in the browser run. It is 83’s
    shape with no second step to wait for. **For BVJ and BDR**: is that acceptable, or should the
    sentence for `sign_in` allow for it (“…or your account was deleted from another device”)?
    **BDR, 2026-11-29: keep “You’ve been signed out.”**
90. **The website’s half of Sign in with Apple and with Google, built and off.** It needs, from
    BDR’s accounts (ask 12), a client id of the website’s own at each provider: an Apple Services
    ID, and a Google OAuth client of type “Web application.” Each id goes in two places: the
    service’s `APPLE_CLIENT_IDS` or `GOOGLE_CLIENT_IDS`, and the website’s
    `src/lib/desk-account-providers.mjs`. **What the website does**: it asks the service for a
    challenge (`POST /sign-in/challenge`), keeps it with a random `state` for five minutes, and
    sends the reader to the provider’s own sign-in page (Apple: `response_type=code id_token`,
    `response_mode=fragment`, no scope; Google: `response_type=id_token`, `scope=openid`), with
    the challenge as `nonce`. The provider sends the reader back to the page they left with the
    identity token after the `#`; the page takes it out of the address, checks `state`, and
    posts `{ challenge, idToken }` (for Apple also `code` and `redirect`) as “Signing in” says.
    No name and no email address is asked for. **What must be registered at each provider** as a
    return address: `https://litbible.net/account/` and `https://litbible.net/delete-account/`
    (the second so that an account whose only way in is Apple or Google can be deleted from the
    web page, as Google Play requires). **Neither provider has been tried**: no id exists, none
    was guessed, and the flow has run only against stand-ins that sign real tokens. Apple’s rule
    that an answer after the `#` needs a request with no scope, and Google’s implicit answer for
    `id_token`, are from their documentation. **For BDR to confirm**: the two ids, the two return
    addresses, and that asking for no email address suits the apps’ own use of the same account
    (the service keeps none either way). **BDR, 2026-12-18 (on the pull request that froze this
    file): all three are settled.** The ids are Apple’s Services ID `com.litbible.web` and Google’s
    web client “LIT Bible website,” both already among the service’s `APPLE_CLIENT_IDS` and
    `GOOGLE_CLIENT_IDS`. Both return addresses are registered at both providers, with the beta
    address’s beside them (`STUDY-DESK-FOR-THE-APPS.md`, “BDR’s answers to ask 45 and 47.4”).
    Asking for no email address suits the apps: neither asks Apple for a name or an email. The
    website’s `PROVIDER_CLIENTS` names neither id yet, so its buttons stay off until it does.
91. **Audit 9’s three client changes** (“Changed in Audit 9,” 2 to 4; BVJ, 2026-11-26). **For BDR
    to confirm**, since each is something an app builds too: (a) the approval question says when
    the request was made and how its session signed in, from the answer’s `created` and `through`,
    and says to approve only a device in hand; (b) a device that holds the keyring never acts on a
    code from a link, and asks for it typed; (c) signing out sends `DELETE /session` where the
    session is attached to no device, or where `DELETE /devices/<id>` is refused `own_device`, and
    stopping syncing ends the session. An app opened by a scanned link (87) that holds the keyring
    drops the code, as the website does. **BDR, 2026-11-29: “OK as built”** (ask 16), and to (b),
    “yes” (87).
92. **The service’s limits, from Audit 9** (BVJ’s decisions of 2026-11-26; “Changed in Audit 9:
    the service’s limits”). **For BDR to confirm**, and three of the four ask something of the
    apps. (a) **A new refusal**: a push that would take an account past 100,000 rows or 100 MB is
    refused whole, `too_large` with `what: "account"` and `limits: { rows, bytes }`, status 413.
    An app that reads every `too_large` as “send a smaller request” would split the push and be
    refused again in a loop; it should keep its changes on the device, send no rows for a while
    (the website waits an hour, and tries at once when its reader asks), keep pulling, and tell
    the reader the account is full and nothing was lost. A push that only removes rows, or puts a
    row again no larger, always goes through. (b) **`POST /rows` is limited to 120 in a minute
    from one address**, beside the 1,200 every other request shares; `slow_down` as before. (c)
    **The hourly run deletes an account that never set up a notebook** once it has no live
    session and is more than 30 days old (or 30 days past its notebook’s replacement), revoking
    Apple’s token first, as `/privacy` says. An app that signs a reader in and leaves the account
    without a notebook for a month will find it gone, as after any deletion: `sign_in`, then a new
    empty account. (d) **Turnstile now checks where its token was made**; the apps send no token
    and see no change. **For BDR**: will each app handle (a) as the website does, and what will it
    say to its reader? **BDR, 2026-11-29: “OK as built”** (ask 9), and to (a), “Match the
    website.” BDR gave no words for the reader yet.
93. **Vectors version 4, from iOS’s answers** (“Changed for iOS’s answers”). iOS raised each point
    and already does it, so nothing here is for iOS. **For BDR, Android’s half**: run version 4.
    Two of its checks aren’t a Kotlin default. A Kotlin string holds a lone surrogate as
    JavaScript’s does, so refusing one is a check of its own, when sealing and when opening. And a
    holder record’s `public` is checked against `d` at step 2, not left to the platform’s key
    import. Kotlin’s `==` on strings compares code units, so ids are already compared without
    normalization. **Answered on 2026-12-14: both apps pass version 5**, which holds version 4’s
    cases (`STUDY-DESK-FOR-THE-APPS.md`, “from the apps: steps SK2 and SK3”).

**From draft 3 (the spare key; step SK1, 2026-11-29), checked by BVJ on 2026-11-30.**
What BVJ decided on 2026-11-26, and the four points BDR agreed to on 2026-11-27, are in the
decided list at the top and are not open. Writing them in forced a choice in each of these. Each
has a pick, the draft is written to it, and none is built, so changing one now changes words
only. **Two were put to BVJ on 2026-11-29, and BVJ took the pick for each** (100 and 101).
**BVJ took every other pick as written on 2026-11-30** (“yes”), with the numbers in them: the
ten minutes (97), the 20 and the 90 days (98), and the words (107). 95’s question of an
offline copy was asked in step SK3, and BVJ answered it on 2026-12-13 (under 95). **BDR answered
94 to 109 on 2026-11-29**, “OK as written,”
and both apps answered 101, 109, and 110 with sentences and six vectors to add
(`STUDY-DESK-FOR-THE-APPS.md`, ask 24); step SK2 wrote those in, as picks of its own (111 to
122, after 110). The numbers go on from 93:

94. **The service’s holder is a holder with a key pair of its own, its record sealed with HPKE to
    the service key** under the label `lit-notebook/1 service` (“The service’s holder”). The two
    other ways weighed are there: the keyring sealed straight to the service key, and a device
    sending the holder’s private key for the service to wrap. **The pick**: as written, since the
    service’s secret can then be replaced with no device’s help, and no key crosses in a
    request. **For BDR**: each app seals one more HPKE message, to a public key it reads from
    `GET /account`. Nothing in its cryptography is new.
95. **The service key has an id, `sk`; its secret is `SERVICE_KEY_<sk>`; the service moves its
    records to a new key by itself; and a holder whose secret is lost is “dead”** and is replaced
    by any device that has the key (“The service’s holder”). BVJ decided that the secret is a
    Worker secret, typed at Wrangler’s prompt and named in `DISASTER-RECOVERY.md`; the id, the
    name, and the two procedures are this draft’s. **The pick**: as written. **BVJ, 2026-11-30**:
    the secret is replaced only for a reason, never on a schedule, since each replacement is a
    time when two secrets exist. **Whether a copy is kept offline was step SK3’s question. BVJ,
    2026-12-13: “No copy, but make sure it’s noted in Phase 6 to create one for the live
    version.”** So the preview’s key has no copy anywhere but Cloudflare, and production’s gets
    one when it is made (`STUDY-DESK.md`, Phase 6). A copy
    that is kept goes in the sealed instructions and nowhere else (BVJ, 2026-11-30;
    `DISASTER-RECOVERY.md`, “If the owner can’t act”).
    **For BDR**: an app that finds its notebook’s service’s holder `dead`
    makes a new one.
96. **The service opens and checks its holder whenever one is written, and at each change of key
    that keeps one** (“The service’s holder”), and refuses the request if a check fails. **The
    pick**: as written. Without it, a spare key that doesn’t open is found out on the day a reader
    with no recovery code needs it. The cost is that the service’s code holds the notebook’s key
    in memory at those moments as well as at a hand-over. The other way: the service stores what
    it is sent, as it does for the reader’s own holders, and finds a bad one only when it tries
    to hand it over.
97. **The hand-over is one request, `POST /keyring/service`, answered only to a session that
    signed in no more than ten minutes ago, isn’t open, and has asked for no other device** (“By
    the spare key”; “The service’s interface,” “The spare key”). The answer is the keyring,
    sealed to the device’s own key. **The pick**: as written, with no count by account. **BVJ
    took the ten minutes on 2026-11-30.** Shorter is safer against a session token kept and used
    later, and costs a slow reader a second sign-in. **For BDR**: each app asks within seconds of
    signing in, and signs its reader in again on `fresh_sign_in`.
98. **The service keeps a record of each hand-over that no session can remove**: the newest 20,
    for 90 days, told to every open session (“The record of hand-overs”). **The pick**: as
    written. Without it a session that joins, reads, and signs itself out leaves nothing for the
    reader’s devices to announce, and the “main warning” of BVJ’s decision would say nothing.
    **BVJ took the 20 and the 90 days on 2026-11-30.** **For BDR**: each app announces each
    hand-over it hasn’t announced yet, as it announces a new device, and remembers which it has (the device
    id and the time are enough).
99. **A device that was handed the keyring joins as through any holder**: `POST /devices`, naming
    the service’s holder, listed as added by `service` (“By the spare key”). The hand-over and
    the join are two requests, so the join is the one every device already makes, and the device
    checks the keyring before it joins. **The pick**: as written. The other way is one request
    that hands over and joins at once: one round trip fewer, and no chance for the device to
    refuse a keyring that fails its checks.
100. **What a stolen Apple or Google sign-in may read under the default. BVJ, 2026-11-29: (a),
     “Yes, both picks.” BDR, 2026-11-29: “OK as written.”** The three ways put to BVJ:
     - **(a) It is handed the key at once**, as the reader’s own new device is, and every device
       of the reader’s says so, from the record of hand-overs.
     - **(b) It waits** (an hour, say, which the plan names as what Apple’s Stolen Device
       Protection uses) whenever another device of the account has been active lately, so that
       the reader’s devices can say so first. A reader with no other device waits nothing.
     - **(c) It needs a yes from a device that has the key**, whenever one has been active
       lately.

     **The pick was (a).** BVJ chose the default so that the notes appear on a new device “with no
     code and no approval.” (c) is an approval again. (b) makes every reader wait on every new
     device in order to slow a rare thief, who only has to wait too: no client has a way to
     reach a reader whose other devices are closed, so the hour passes unseen unless the reader
     happens to open one. What (a) rests on is the notice, the rule in 101, the reader’s own
     Apple or Google account’s protections, and the option. The draft is written to (a); (b) or
     (c) would change “By the spare key” and one check of `POST /keyring/service`.
101. **What a stolen sign-in may change under the default: “a session new to the notebook.” BVJ,
     2026-11-29: (b), “Yes, both picks.” BDR, 2026-11-29: “OK as written.”** Draft 2 kept a stolen sign-in from
     changing anything
     because it couldn’t get the key. Under the default it can, and with the key it could do
     everything a device may: turn “End-to-end encryption” on while keeping only itself, which
     would lock the reader out of their own synced notes for good; add a way to sign in and
     stay; or delete the account at once. Four ways:
     - **(a) No rule.** The simplest to build and to explain. The reader has the notice and
       nothing else.
     - **(b) The rule as written** under “A session new to the notebook”: for seven days after
       it first opens a default notebook, a session can’t turn the option on, add a holder, add
       or remove a way to sign in, approve a device, or delete the account at once. Two rules
       stand behind it, so that a newcomer can’t get around it by removing the reader’s devices
       or by taking over their entries: a new session attaches only to its own entry, and a
       device that a newcomer removes keeps its standing.
     - **(c) The same, for a shorter time** (a day, say): less waiting for a reader on a new
       device, and less time for a reader to notice.
     - **(d) Only the two that can never be mended**: turning the option on, and deleting the
       account. A newcomer could still add a way in of its own.

     **The pick was (b).** Seven days is BVJ’s number for the same danger. Its cost is real and
     is said there: for a week after signing in on a new device, those five things are done
     from an older device, or wait. BVJ was told that cost, and that a device a newcomer removes
     keeps its standing; the means (the two rules, and `was`) are this draft’s. **For BDR**: the
     rule, the two behind it, and what each app says to a reader who meets `new_session` (the
     website’s words are step
     SK5’s; the sense is “You can do this from a device you’ve used longer, or here after
     [date]”); and that each app keeps the token of its last session until it has opened the
     notebook again or its reader signs it out, sends it as `was`, and on `own_entry` joins as
     a new device.
102. **Setup under the default asks nothing and shows one line about the option** (“Setting up
     the first device”). BVJ decided the line (2026-11-26; BDR agreed on 2026-11-27), and its
     words are step SK5’s. This draft’s part: the device makes the service’s holder and no other;
     a reader who chooses the option before the notebook is made sets up exactly as draft 2 had
     it; and where `serviceKey` is null a device sets up with the option on. **For BDR to
     confirm.**
103. **Turning the option on always makes a new recovery code**, and removes a recovery holder
     left from an earlier time (“Turning the option on”). **The pick**: as written. The other way
     keeps an old code if the notebook has one. But the reader may no longer have it, the
     option’s promise rests on it, and the change of key that turns the option on carries a new
     one at no cost.
104. **Turning the option off removes nothing** (“Turning it off”): the recovery code and any
     passkey holder keep working. BVJ decided that the key doesn’t change. **The pick**: as
     written, since removing a holder is a change of key. A reader who wants one gone removes it
     as any holder is removed.
105. **The setting is read from the holder cards and stored nowhere** (“The spare key, and
     ‘End-to-end encryption’”), as “follows my account” is (10). **The pick**: as written, since
     the service then can’t turn the option off for a notebook that has it on: it can’t make a
     card that opens. **For BDR**: each app reads the setting this way, and never from a member
     of an answer.
106. **Under the default no client offers a recovery code or makes a passkey holder**, and ones
     left from a time the option was on keep working until the reader removes them (“Under the
     default”). BVJ decided that setup under the default makes no code (BDR agreed). **The pick**
     for the rest: as written. The other way lets a default reader add a code as a second way
     back. It was left out because under the default a code helps only if the service’s secret
     is lost, and a reader who wants a way back that doesn’t rest on LIT has the option for
     that. **BVJ, 2026-11-30: as written.**
107. **The removal screen has a third wording, for the default** (“What removing a device means,
     under each choice”), and offers “Turn on end-to-end encryption” for a device the reader no
     longer trusts. **BVJ took these words on 2026-11-30**, as for 16.
108. **`GET /sign-in` answers `ways` with Apple and Google first, then the passkey** (“The
     service’s interface,” “The spare key”). BVJ decided the order a reader sees (2026-11-26;
     BDR agreed). **The pick**: the service answers in that order, so a client that shows them
     as answered needs no order of its own. **For BDR**: or each client orders them itself, and
     the service’s order means nothing.
109. **The new words and members** (“The service’s interface,” “The spare key”): the rules
     `service_key`, `service_holder`, `one_service`, `fresh_sign_in`, `one_device`,
     `new_session`, and `own_entry`; `what: "service"`; a holder’s `kind` and a device’s `how`
     of `service`; `was` in two requests; and `serviceKey`, `session.new`, `sk`, `dead`, and
     `handed` in answers. **For BDR to confirm**
     before step SK3 builds them, and that each app shows a `kind` or a `how` it doesn’t know as
     unknown, changes nothing because of it, and keeps such a holder at a change of key. An app
     that removed a holder it didn’t know would turn the option on without being asked.
110. **Vectors version 5** (“The test vectors”), step SK2, and what it adds. **For BDR**: say if
     an app needs a case that isn’t listed there, before SK2 is built. **Both apps did**
     (2026-11-29): six cases between them. **Built 2026-12-13**, with all six; what building it
     decided is 111.

**From step SK2 (2026-12-13): the reference, vectors version 5, and the apps’ sentences.**
Building version 5 forced a reading in 111, 112, and 122, and the apps’ answers on draft 3 asked
for a sentence in each of 113 to 121 (`STUDY-DESK-FOR-THE-APPS.md`, ask 24). Each has a pick, and
the spec, the reference, and the vectors are written to the picks. **BVJ took all twelve as
written on 2026-12-13** (`STUDY-DESK.md`, “Decisions,” that day): “yes” to 111 to 114 and 116
to 122, and “As written” to 115 after a longer walk through it (under 115). **BDR said yes to
all twelve as written on 2026-12-14** (`STUDY-DESK-FOR-THE-APPS.md`, the entry of that date,
“BDR’s answers”), and both apps pass version 5. 111, 112, 113, and 122 are in the vectors, so
changing one of them is a new version of the file. 114 to 120 are words that step SK3 builds,
and 113, 117, 118, and 121 are words that step SK4 and both apps build, so each is best settled
before its step starts. The numbers go on from 110:

111. **Vectors version 5 as built** (“The test vectors”; “The service’s holder”; “By the spare
     key”). Three readings. **(a) Two new words in `refusals`, where 110 expected none**:
     `currentKid`, for a keyring whose `current` isn’t the `kid` it came with (a hand-over’s
     answer, and the request a service’s holder was sent in), and `proof`, for a service’s
     holder whose current key doesn’t make the proof whose hash was given. The other way reuses
     a version 4 word: `grantKid` for the first, as the Android app guessed, and `anchor` or
     `keyring` for the second. Each of those already means something else in the file, and a
     client that tells its reader why a join failed would say the wrong thing. **(b) The order
     inside the service’s four checks, and of a device’s checks at a hand-over**, written under
     those two headings, since a case that fails twice has to name one. **(c) The word `record`
     also covers `sk`**: a missing or bad one, one on another kind of record, and a record
     sealed to another service key than its `sk` names. **The pick**: as built. **For BDR**:
     each app adds the two words, runs version 5 (its own six cases are there: `holderList`,
     `holderCard`’s `reseal` and `write`, `serviceHolder`’s `write`, `handOver`,
     `walkthrough`’s `spareKey`, and one in `openRefused`), and says if a case is still
     missing.
112. **Moving a record to a new service key writes its `sk` again** (“The service’s holder,”
     “Replacing the service key”). Draft 3 put `sk` inside the record and has the service check
     it, and also has the service seal each record again for a new key. Both can’t hold of the
     same bytes. **The pick**: the service writes the new id where the old one stands in the
     record’s own text, changes no other byte, and seals that. It doesn’t read the record and
     write it again as JSON, which would respell a later client’s record (the vectors’ second
     `move` case). The other way takes `sk` out of the record, so that a record is
     held to its key by the seal alone and a move changes no byte of the plaintext: simpler,
     and it would change draft 3’s record, which both apps and BVJ have already read. **For
     BDR**: nothing for an app to build. The move is the service’s.
113. **A device opens a card only when its entry names the current `kid`, and then under the
     current key, and replaces a dead service’s holder only if its card opens there with the
     kind `service`** (“How a device reads the
     holder list”; “Two rules for a dead holder”). From the iOS app, which found the fault in
     its own code and half of it in the website’s (mended on 2026-11-30). **The pick**: as
     written, and the vectors’ `holderList` holds every client to it, with the case iOS asked
     for. Without the first half, a service that put a removed holder’s old entry back could
     undo “End-to-end encryption” at the reader’s next change of key. Without the second, a
     service could list a dead entry and have a device turn the option off. Two smaller
     readings go with it, each with a case: an entry that names another `kid` is not opened
     even if its card would open under the current key (the website already reads it so), and
     if two cards open with the kind `service`, the spare key is the first that isn’t dead and
     a new one is made only when all are dead. **For BDR**: both
     apps open cards this way, device cards included.
114. **A change of key keeps a dead holder like any other, the service stores it unchecked, and
     replacing it is a step of its own** (“Two rules for a dead holder”; the interface’s row
     for `POST /notebook/key`). From the iOS app’s question. **The pick**: as written, since a
     device can’t tell a dead holder from a live one but by the service’s word, and treating it
     as any holder needs no rule of its own. If the lost secret is set again, the holder works
     again. The other way has a change of key drop a dead holder: then a device acts on
     `dead` at a change of key, which is the service’s word deciding what is sealed, and a
     secret found again brings nothing back. **For step SK3**: the service skips checks 3 and 4
     for a kept holder it can’t open.
115. **A device whose session is open and that can’t open its key signs its entry out, signs in
     again, and joins as a new device** (“By the spare key”). From the iOS app, which asked if
     that is what the spec wants. **The pick**: yes. `already_open` stays as it is, since an
     open session that could ask for the keyring at any time would make the ten minutes mean
     nothing. The cost: having signed itself out, that device is new to the notebook for seven
     days (101). The other way lets an open session ask when it names its own entry, which
     saves the week and gives a stolen session token the key for as long as the session lasts.
     **BVJ, 2026-12-13: as written**, after a second other way was put as well: the device
     keeps its standing by signing in again and showing its still-open session (`was` naming
     a live session). By this file’s own reading, which no one has reviewed, that is no
     weaker than the pick; it needs new work in the service and both apps, and could be added
     later without breaking a client. **For BDR**: say if either app expects this case to be
     common on its platform.
116. **Only an answered request counts as the session’s one device** (the interface, “The spare
     key,” `POST /keyring/service`). From the iOS app. **The pick**: as written, so a device
     that asks under an id that already has an entry, is told `exists`, and asks again under a
     new id is answered. A refused request hands nothing over, so counting it protects
     nothing. **For step SK3**: the service notes the device id when it answers, not when it
     is asked.
117. **One notice for a hand-over and the device that joined from it** (“The record of
     hand-overs”). From the iOS app, which will say it once and asked if all three clients
     should. **The pick**: yes, all three, with the device and how its reader signed in. A
     hand-over whose device never joined, or has since left, is still announced, from the
     record alone.
118. **A device that has just joined announces only the hand-overs later than its own joining,
     and lists the earlier ones** (“The record of hand-overs”). From the Android app. **The
     pick**: as Android suggested: it announces those whose `when` is later than its own
     entry’s `added`. The other way announces all of them once, in one notice (“5 devices were
     given your notes in the last 90 days”), which tells the reader of a new device more and
     costs every reader a notice at each sign-in. Under either, a reader’s older devices
     announce each hand-over as it happens, which is the warning 100 rests on.
119. **A session that is new can’t add a holder inside a change of key either** (“A session new
     to the notebook”). From the iOS app, which found that the list said a new session can’t
     add a holder while the table refused only `POST /holders`, so a change of key with a
     recovery code in `newHolders` went through. **The pick**: the list is right, and the table
     now refuses `POST /notebook/key` with anything in `newHolders`. BVJ’s five things (101)
     include adding a holder, and a newcomer that could add a recovery code of its own would
     keep a way back after the reader removed it. So no client offers “Make a new recovery
     code” to a session that is new. A change of key that only removes a device is still
     allowed. **For step SK3**: one more line in that check.
120. **`was` names the last session that had opened the notebook, and a remembered session is
     forgotten only once the session that named it has opened the notebook** (“A session new to
     the notebook”; the interface’s `POST /keyring/service` and `POST /session/proof`). Both
     changes are the Android app’s, with the case that needs them: a reader who is slow at the
     ten minutes signs in twice, and as draft 3 stood the second sign-in could name no session
     with a standing. **The pick**: both, as Android wrote them. **For step SK3**: the service
     notes a named session beside the asking one and acts on it at `POST /devices`. **For
     BDR**: each app keeps the token of the last session that opened the notebook, not of the
     last session.
121. **A client that meets a holder kind it doesn’t know doesn’t turn the option on, and doesn’t
     switch to “this device only,” until it is updated; and “keeps” means it never removes
     such a holder by itself** (“How a device reads the holder list”; the interface’s “The new
     words”). From the Android app. **The pick**: as Android suggested, for every client. It
     can’t come up with this version’s three kinds. The other way lets the reader go on after a
     warning, which asks a reader to judge a holder the app itself can’t describe. A reader may
     still remove any holder by choosing to, an unknown one included. **For BDR**: both apps,
     and what each says (the website’s words are step SK5’s; the sense is “Update the app to
     change this”).
122. **A time’s digits are `0` to `9` and no others** (“Opening,” check 7), with the Android
     app’s vector in `openRefused`. It isn’t about the spare key: the format’s form of a time
     was always these digits, and the spec now says that a client checks for them itself.
     **The pick**: as written. The website already refuses such a time, since JavaScript’s
     `\d` is the ten ASCII digits alone. **For BDR**: Android’s fix is its own (its pull request 742); iOS says whether
     its reader of times takes another digit.

**From step SK3 (2026-12-13): the service.** Building the spare key in the service forced a
reading in each of these. Each has a pick, the service is built to it, its tests hold it, and
the words above say it where it belongs, marked “(step SK3).” **BVJ was walked through all
eight on 2026-12-13 and said “yes for all. for 129, keep”** (`STUDY-DESK.md`, “Decisions,” that
day): 123 to 128 and 130 as written, and 129 with one part changed, which the service was
changed to match the same day. **BDR said yes to all eight as written on 2026-12-14**, 129 with
BVJ’s change, and approved the step’s pull request (`STUDY-DESK-FOR-THE-APPS.md`, the entry of
that date, “BDR’s answers”). 124, 125, 126,
128, and 129 touch what an app sends or reads; the rest are the service’s own. Changing one
before a client builds to it changes the service and its tests, and no vector. The numbers go
on from 122:

123. **The service key in a deployment’s configuration, and what a broken one answers** (“The
     service’s holder,” “In a deployment’s configuration”; the interface’s `serviceKey`). 95
     named the secret, `SERVICE_KEY_<sk>`. **(a) The two other names**: the variable
     `SERVICE_KEY_CURRENT` (the current `sk`) and the variable `SERVICE_KEY_PUBLIC_<sk>` (its
     public half). **(b) `serviceKey` is `null` exactly where** the deployment names no current
     `sk`, has no secret for it, or has no public half for it that is a point. **(c) A secret
     that isn’t a private key, or isn’t its public half’s own, is answered `error` (500)** by
     each request that would use it, and `GET /account` still names the key. The other way
     answers `serviceKey: null` there too, which the service can only know by importing the
     secret on every `GET /account`, and which would turn a broken deployment into one that
     quietly makes every new notebook “End-to-end encryption” with no recovery code. **(d) A
     local run and the tests use the vectors’ own key pair** (`.dev.vars.example`), published
     values that protect nothing; no real key is ever in a file. **The pick**: as built. **For
     BDR**: nothing to build. An app that meets `error` at setup or at a hand-over says the
     service is having trouble, as for any `error`.
124. **A service’s holder’s form and id, and what a dead one still counts toward** (the
     interface, “The spare key”). **(a) `sk` on a holder of another kind is `bad_request`**, as
     a `credential` on a kind other than `passkey` already was. **(b) A new service’s holder
     always takes a new id**, also in a dead one’s place: in `POST /holders` an id the notebook
     has is `exists` with `what: "holder"`, before the service looks at the kind, so
     `what: "service"` is only ever about a live one. **(c) A dead holder is still a holder**: it counts toward the
     list’s room and toward `holder_needed`, and at a change of key toward “at most one,” so a
     change of key that brings a new service’s holder must name the dead one in
     `removeHolders` or is refused `one_service`. `POST /holders` is the plain way to replace
     one, and does both in one step. **The pick**: as built. The other way for (c) has a dead
     holder count as none everywhere, as it does for the rules about a session; then a
     notebook whose only holder is dead could not change its key (`holder_needed`), and its
     reader could not remove a lost device until the holder was replaced. **For BDR**: each
     app makes a new id for a holder that replaces a dead one.
125. **The hand-over as built** (the interface, `POST /keyring/service`, and `handed`). **(a)
     `public` that isn’t a point is `bad_request`**, with `field: "public"`. **(b) The service
     makes all four checks of its stored holder before it seals**, and one that fails is
     `error` (500) with nothing handed over or recorded: a stored holder was checked when it
     was written, so a failure now is damage on the service’s side, and handing over a keyring
     the service can’t vouch for is worse than handing over none. **(c) A repeat is held to
     the device id alone**: the service keeps the id it answered, not the public key, and
     answers the same id again whatever `public` the request carries. Keeping the key too would
     refuse a device that lost its first device key between two tries, and protects nothing,
     since the session that asks is the same session either way. **(d) `through` may be
     `null`**, where the way in was removed between the sign-in and the request. **(e) Every
     deployment answers `handed`**, empty or not. **(f) No limit of its own**: the request
     counts under the general limit by address (1,200 a minute), and what bounds it is what 97
     names. **The pick**: as built. **For BDR**: each app reads a `through` of `null` as “signed
     in” with no provider named.
126. **Where `new_session` falls in `POST /notebook/key`** (the interface, “A session new to the
     notebook”). The words said the body decides whether the rule applies, and not where among
     the other checks it stands. **The pick**: after the body’s form, `old_key`, and
     `lists_changed`, and before every other rule. It needs the stored holder list (to know
     that the holder named in `removeHolders` is the live service’s), which is read once the
     `kid` and the lists’ version are known to be current. **For BDR**: an app that shows a
     reader why a change was refused shows `new_session` with its `until` first.
127. **Who is marked as never new, exactly** (the interface, “A session new to the notebook,”
     “As built”). **(a) A dead holder counts as none here too**, as 95 and the interface’s
     `dead` say: a session that opens the notebook while its service’s holder is dead is marked
     as never new and stays so, and while it is dead no session is refused as new. So losing a
     secret ends the seven days for every session of the notebooks sealed to it; the same loss
     means no one new is handed those notebooks’ keys. **(b) At a change of key the one session
     that makes it is marked**, when the change leaves no live service’s holder or brings one.
     `POST /holders` marks every session open at that moment (101); a change of key can’t,
     since every other session stops being open when the key changes, and each is marked or
     not when it proves the new key. The one case the two differ in: a session that was new,
     whose holder then died, and that didn’t open the notebook again before a change of key
     brought a new holder, is new again for what is left of its seven days. **(c) Every session
     attached to a device when migration `0005` ran is never new**, and a session opened by
     the earlier code afterward (a deploy in progress, or a rollback) is taken up at its next
     request as if it had opened then. **The pick**: as built. **For BDR**: nothing to build.
128. **`own_entry`, and `was`, as built** (the interface, `POST /session/proof`). **(a)
     `own_entry` is checked after the proof and before `gone`**, so a session held to its own
     entry can’t use the request to learn which device ids exist. **(b) A proof with no `was`
     uses the one the session named when it asked for the keyring**, and a `was` in the proof
     takes its place. **(c) A `was` that isn’t 43 characters of base64url is `bad_request`**;
     the words said only that one naming nothing is ignored. A malformed one is a fault in the
     client, and tells a guesser nothing about any session. **(d) `POST /devices` takes no
     `was`.** **The pick**: as built. **For BDR**: each app sends `was` as the token’s own 43
     characters or leaves it out.
129. **What is remembered and what is forgotten, as built** (the interface, “What is
     remembered”; `handed`). **(a) `DELETE /devices/<id>` forgets every remembered session of
     that entry**, as a change of key from a session that isn’t new does: the words named the
     sessions it ends and not the remembered ones. **(b) Replacing the notebook keeps the
     record of hand-overs. BVJ, 2026-12-13: “for 129, keep.”** The step first built the other
     way: the record was deleted with the notebook it was about, along with the remembered
     sessions and every session’s standing, on the reasoning that a replacement isn’t one
     session’s act (it waits seven days where every device can cancel it) and that the old
     lines are about a key that no longer opens anything. Put to BVJ, the case for keeping
     was stronger. 98 says no session can remove a hand-over, and under the default a reader
     never needs to replace a notebook, since signing in gets the key back; so a replacement
     there is likely the doing of whoever was handed the key, and deleting the record then
     removes the one line that says the notes were read. The remembered sessions and each
     session’s standing are still forgotten, as built. **(c) A session that never opened the
     notebook is never remembered.** **The pick**: (a) and (c) as built, (b) as BVJ changed
     it. **For BDR**: after a replacement, `handed` may hold lines whose `when` is earlier
     than `replaced.when`. By 118 a device of the next notebook lists them and doesn’t
     announce them. What each app says of such a line is its own. **Corrected 2026-12-14**:
     this item first said those lines are “for device ids on no list.” One can be for a
     device that is on the list, one that kept its id and keys through the replacement and
     set up or joined the next notebook (the interface, on `handed`; the service’s
     `handover.test.js` holds the case). So an app picks its words by whether the line’s
     `device` is on the list. BDR’s line for 129 fits a device that isn’t, and the other case
     is added to ask 35 (`STUDY-DESK-FOR-THE-APPS.md`, the entry of 2026-12-14, “a correction
     to step SK3’s entry”).
130. **How records move to a new service key** (“The service’s holder,” “How the move runs”). 95
     says the service moves them by itself and not how. **The pick**: the hourly run, **three
     records a run** on Workers Free, each write carrying its own condition, **with the lists’
     version left alone** so that no device fetches anything for it. Three is from measuring:
     one move took about 1.5 to 2 ms of CPU in the service’s own runtime on a laptop, a run
     has 10 ms, and it has the rest of its work to do. At three a run a thousand notebooks
     take two weeks, through which both secrets exist; on a paid plan the number can be raised
     a hundredfold, and the service’s README says where. The other way moves every record in
     one run started by hand, which needs a request or a tool that only BVJ may use, and this
     service has none on purpose. **For BDR**: nothing to build. A holder’s `sk` in
     `GET /holders` may change between two reads with no change to `lists`.

**From step SK4 (2026-12-14): the website.** Building the spare key in the connector and the
account pages forced a reading in each of these. Each has a pick, the website is built to it,
its tests hold it, and the words above say it where it belongs, marked “(step SK4).” **BVJ took
all eight as written on 2026-12-14** (`STUDY-DESK.md`, “Decisions,” that day), from a line on
each in the step’s report and their full text here. **Each was then for BDR, who said yes to all
eight as written on 2026-12-15** (`STUDY-DESK-FOR-THE-APPS.md`, ask 36). None changes the service, a
request, or a vector; each is what a client does with what it is answered, so the apps meet the
same questions. The numbers go on from 130:

131. **What a device does when its proof is refused `own_entry`** (“By the spare key”). 128 says
     when the service answers it, and nothing said what the device does next. It can come up
     for a device whose session ran out more than 90 days ago, or that lost the token it would
     name. **The pick**: the device is “joining again”; its session isn’t open, so it asks for
     the spare key at once as a new device with a new id; **and its old entry is left on the
     list for the reader to remove.** The website stops syncing and says “This browser can’t
     open your synced notebook,” with “Join again,” which then asks nothing more. The other way
     has the device remove its old entry once it has joined. That is a change of key for every
     device, made by a session that is new, on no one’s ask, and a device can’t be sure the
     entry is its own once the service has said it isn’t. **For BDR**: each app does the same,
     or says what it does; a reader then sees two entries with one name until they remove the
     older.
132. **A device keeps the device it asks for before it asks** (“By the spare key”). 116 says a
     repeat under the same device id is answered again; nothing said a client must be able to
     repeat it. **The pick**: the device id and key pair are stored before
     `POST /keyring/service` goes, and kept until the device has joined. Then **(a)** a lost
     answer is asked for again; **(b)** a join refused `old_key` asks again, up to three times;
     **(c)** a join whose own answer was lost (`already_open`) is finished from the device’s
     own sealed keyring (`GET /keyring`), checked as one handed over is, and the proof; under
     another sign-in the same try is refused `exists` with `what: "device"` and the proof
     `own_entry`, and the device then joins as a new one, once, leaving the entry it can’t
     take (131); **(d)** a device that kept nothing and
     meets `one_device` or `fresh_sign_in` signs its reader in again. The website keeps the
     device with the sign-in it belongs to, in the sync’s storage, its private keys not
     extractable. The other way makes a new device at each try, which `one_device` refuses, so
     every dropped connection would cost the reader a second sign-in. **For BDR**: each app
     keeps the device before it asks. (c) uses `GET /keyring` as it stands: it answers any
     signed-in session of the account with the sealed keyring of the device it names.
133. **When a dead spare key is replaced** (“The service’s holder,” “If a secret is lost”). The
     words say “at its next chance.” **The pick**: each time a device reads the lists with the
     key in hand, with nothing asked and nothing announced. On the website that is the
     account’s home and a reading page’s notice (at most every fifteen minutes). The other way
     waits for the reader to open the account’s home, and a reader may not for months, through
     which a lost device means lost notes. A failure is tried again at the next read. **For
     BDR**: each app replaces a dead one wherever it already reads the lists.
134. **How a device knows the setting changed, and what it doesn’t announce** (“Turning it
     off,” “How a device knows the setting changed”). The words give the two sentences and not
     how a device tells that either is due. **The pick**: a device keeps which setting it last
     saw beside the ids it has told its reader of. **(a)** “Turned on” is told when it last saw
     the default and no service card opens now; the device and date are the new recovery
     holder’s `by` and `added`, and the holders of that change aren’t announced separately.
     **(b)** “Turned off” is told for a service’s holder it hasn’t announced, unless it last
     saw the default, which makes that holder a replacement for a dead one: no notice. **(c)**
     The device that made the change announces nothing. **(d)** A device that never kept the
     setting takes the present one as known. **(e)** Two changes between two reads are told by
     where they ended: the recovery code the turning-on made is told, with its device and
     date, and the spare key that left and came back (or came and left) is not. Only a
     session that isn’t new can make either change. The other way for (b) announces every new
     service’s holder, which would tell every reader “End-to-end encryption was turned off”
     each time LIT replaced a lost secret, of a notebook where it was never on. **For BDR**:
     each app keeps the same one fact, or says how it tells a replacement from a change.
135. **A passkey holder left over under the default is stopped with no recovery code made**
     (“Under the default”). “Switch to this device only” ends “A recovery code is made in the
     same step if the reader has none,” and 106 says no client offers a code under the
     default. **The pick**: under the default the step removes every passkey holder, changes
     the key, and makes no code; the spare key is the way back. Adding nothing, it is open to
     a session that is new. The website offers it as “Stop my passkey carrying the key…” only
     where such a holder exists. **For BDR**: the same in each app, or no such step at all,
     since the holder can also be removed from the list of what opens the notebook.
136. **“Start a new notebook” isn’t offered while a spare key is live** (“When a reader loses
     every device”). **The pick**: a device that is signed in and can’t open the notebook
     offers to replace it only where the notebook has no service’s holder, or a dead one. With
     a live one the device has the way back, and where a hand-over failed it offers “Try
     again” and the other ways the holders allow. The service would still accept the request
     (it waits seven days); no client makes it. The other way keeps the offer everywhere, with
     words that would be false under the default (the website’s are “no one can open it, and
     we can’t either”). **For BDR**: the same in each app.
137. **Approval stays within reach under the default** (“Adding a device”). **The pick**: a
     device with the key always offers to approve another; under the default the website
     folds the code’s field under one line, “The new device shows a code,” beneath “To add a
     device, sign in to your account on it,” and shows the whole of it with the option on or a
     dead spare key. A session that is new still can’t approve (101). The other way takes
     approval away under the default, and then a device whose hand-over failed, or whose
     notebook’s spare key is dead, could be let in by no one. **For BDR**: each app keeps
     approval available on a device with the key, however quietly.
138. **A hand-over to a device a client already told its reader of is told by itself** (“The
     record of hand-overs”). 117 makes a hand-over and the join that follows it one notice,
     and nothing said what a client does with a hand-over it hasn’t told of whose device it
     told of on an earlier read. The service refuses a hand-over to a device id that has an
     entry, so that is an id that was removed and then handed the key and joined again: a
     removed device that kept its keys and signed in again (a device keeps its id for as long
     as it keeps its keys; the website makes a new device each time it joins, and an app may
     not), or a stolen sign-in that chose a removed device’s id. A device that still
     remembered telling of that id would say nothing of either. **The pick**: 117’s one notice is the notice that
     first tells of the device; any other hand-over a client hasn’t told of is told, with the
     device’s name where it is on the list. Found by a review of step SK4’s code, before
     anything was released. (The reason was reworded on 2026-12-14, after the correction to
     step SK3’s words on `handed`: it first said no client of ours comes back under an id it
     had. The pick is as BVJ took it.) **For BDR**: each app keeps what it has told by
     hand-over (device id and time), never by device id alone.

**139 to 147 are the picks of the notice’s design, built in the service on 2026-12-15 as BVJ
took them**: “A notice from the service,” the way for the service to tell a reader something on
their devices (BVJ, 2026-12-14, step SK5’s decision 4: built before accounts open, as its own
step). They rest on Fable’s research on the lawyer
questions (questions 8, 9, 15, and 18; research, not legal advice), and start from the shape both
apps gave on 2026-11-30. **BVJ took all nine as written on 2026-12-14**, with the draft’s
sentences: asked “Take picks 139 to 147, and the draft sentences, as written?”, BVJ answered
“Yes, all nine.” Each changes what the apps build, so each was for BDR to confirm
(`STUDY-DESK-FOR-THE-APPS.md`, ask 38). **BDR said yes to all nine as written, and to the words
around a notice, on 2026-12-15** (that file’s entry “BDR's answers: the service's notice”); what
each app does with a notice, and the freeze, are with the apps (ask 38.2 and 38.3). **Two things
BVJ’s yes did not settle**: the pages’ own
sentences, which are approved in the step that changes them (147), and whether a reader is told
of a request to preserve alone, which the research hasn’t asked (144).

139. **What a notice is, and how long it is kept** (“What a notice is”). **The pick**: a few
     plain fields in the service’s database: an id, a kind, finished words of up to 1,000
     characters, one path on `litbible.net`, and its dates; written to one account or to every
     account, with nothing personal in it. A notice to one account is kept until 90 days after
     it is shown; a notice to every account until BVJ removes it; and the mark that an account
     was shown one until the account is deleted. The other ways: **(a)** the words live in each
     client, and the service sends only a kind. No one who got into the database could then
     make a client say anything, but a changed policy’s sentence and a break-in’s facts differ
     each time, and each would wait on three releases (both apps asked for finished words).
     **(b)** A file on `litbible.net` that every client reads. It keeps nothing about any
     account, and it can’t carry a notice to one account without publishing it. **(c)** A
     notice is deleted the moment it is shown. That keeps the least, but a reader who pressed
     “OK” could never read a demand’s notice again, and nothing would show that a change was
     shown. **For BDR**: the members, a path in place of a whole address, and showing a kind
     an app doesn’t know as a plain notice.
140. **Who is answered the list** (“How a client gets it”). **The pick**: every signed-in
     session, in `GET /account`, but a `demand` notice only an open session (or, on an account
     with no notebook, any signed-in one). The other way answers every signed-in session
     everything, as the apps’ shape had it. That is simpler, and with “End-to-end encryption”
     on a stolen sign-in, which reads nothing else of the reader’s, would read that a court has
     demanded their account. **For BDR**: each app reads `notices` where it reads the account,
     and lists the ones already shown on its account screen while the service lists them.
141. **What “shown” means, and who may say it** (“Saying it was shown”). **The pick**: shown is
     a person pressing the notice’s one button; the mark is the account’s, so a notice is put
     in front of a reader once across their devices; and only a session that is open and isn’t
     new may send it (any signed-in session, where the account has no notebook). A session
     that may not still shows the notice, remembers that for itself, and sends the mark when
     it may. The ids travel in the body. The other ways: **(a)** any signed-in session may
     mark, as the apps’ shape had it. That is simpler, with one thing fewer for a client to
     remember, and under the default a stolen sign-in could put a `demand` or a `breach`
     notice away before the reader ever saw it. **(b)** No mark: each device remembers for
     itself. Nothing more is kept, a reader with three devices is shown each notice three
     times, and nothing stands behind the Terms’ “having been shown it” (both apps picked the
     mark). **For BDR**: each app keeps the ids it has shown and couldn’t mark, and sends them
     when it may.
142. **Who writes one, and how an account is named** (“Who writes one”). **The pick**: no
     request writes a notice. A script that BVJ runs at their own terminal does, and it reads
     and writes notices, their marks, an account’s id and suspension, and the ways to sign in,
     and nothing else. A person names an account by an id the service keeps, which a legal
     demand has to carry; a reader names their notice back to us by its reference. The other
     ways: **(a)** a request for an administrator, guarded by a secret. It could be used from
     anywhere, and it is a new way in to every account, with a secret to keep and to leak.
     **(b)** Notices to every account written into the service’s configuration by pull
     request. They would be reviewed and public, but a deploy is slow for a break-in, and
     the repository can’t hold one account’s notice, so there would be two mechanisms.
     **(c)** By hand in Cloudflare’s console for the database. Nothing to build, and nothing
     checks the words, the link, or which account. **For BDR**: nothing to build; say if
     either app needs the reference in another form.
143. **A suspended account** (“A suspended account”). **The pick**: a mark on the account and
     a `suspended` notice, written together and cleared together; every request refused
     `suspended` (403) with the notice, but five (reading the account, saying a notice was
     shown, signing out, deleting the account, and canceling a request that waits); signing in
     allowed; nothing deleted; **and an account closed only after it has been suspended for 30
     days**, sooner only where a court or the law requires it. The other ways: **(a)** refuse
     signing in too. Fewer requests would come from an account that is doing harm, and a
     reader on a new device would get no words and no way to delete. **(b)** No 30 days: each
     closing is BVJ’s call, as the runbook has it today. That is freer in an emergency, and
     the Terms could then promise word only of a suspension, since a closed account can tell
     its devices nothing. **(c)** Keep a note of a closed account, so that its devices can be
     told. It breaks “Nor anything of a deleted account, not even that there was one.” **For
     BDR**: what each app does on `suspended`, and its words where it says how syncing stands.
144. **A legal demand’s notice** (“The words of each”). **The pick**: the two sentences there;
     written before anything is handed over wherever the demand leaves time, and afterward
     where it didn’t or telling was forbidden for a time; never while a court or the law
     forbids it; and none, by rule, for a request to preserve alone. **“A court or the law”
     widens the research’s sentence 15.4**, which says “a court”: one kind of request forbids
     telling on the FBI’s own certification, with no court (18 U.S.C. 2709(c)), and a promise
     that left it out could be one a lawful request breaks. The other ways: **(a)** “a court,”
     as researched, which is shorter. **(b)** A notice with no particulars (“We have received
     a legal demand about your account. Write to us.”). Less would sit in the database, and a
     reader would have to write to us to learn what they need in order to act, to someone who
     can’t check who is writing. **For BDR**: nothing but the sheet.
145. **A break-in’s notice** (“The words of each”). **The pick**: the sentence there; to every
     account, or to each account it reached where that is known; the page first, within days,
     and the notice when the service is safe to run; and a notice says nothing the page
     doesn’t. The other way promises the notice itself “within days,” as the research’s
     sentence did. The runbook’s first step after a break-in switches the service off, and a
     service that is off puts nothing on a device. **For BDR**: nothing but the sheet.
146. **A changed policy rides the same notice** (“The words of each”). **The pick**: it does,
     written the day the change is posted, to every account made before the change takes
     effect, with `effective` and `significant`. Step SK5 wrote it as each client’s own. The
     other ways: **(a)** each client’s own. The website could ship the words with the page,
     and each app would need a release for every change, which puts the 30 days in the hands
     of two stores’ reviews. **(b)** A file on `litbible.net` that each client reads. It needs
     no release and works signed out, and it is a second mechanism, shown once on each device
     and not once to each reader, with no record behind “having been shown it.” **For BDR**:
     this is the design ask 25.5 waited for; say what each app does with `significant`.
147. **The pages change when it is built, and not before** (“What the pages will say,” which
     the design called “What the pages say once it is built”). **The pick**: the six changes
     listed there are made by the step that builds the notice, each BVJ’s to approve then. The
     other way strengthens the pages now, and the research’s rule for a promise that needs
     something unbuilt is “don’t write it on trust.” **For BDR**: the apps’ own sections of
     `/privacy` aren’t touched by any of the six. **As built (2026-12-15)**: the service’s step
     changed no page, as its task said; the six are a step of their own (“What is left,” 4),
     after the website’s and before accounts open. **The pages changed on 2026-12-16** (the
     fourth step; “What the pages will say,” now seven items), each taken by BVJ as written that
     day (#902).

**148 to 155 are what building the notice in the service had to decide** (2026-12-15; “Changed
for the service’s notice”). Each is a reading the design didn’t make, the service is built as
each pick says, and the sentence it settles is marked “(as built)” under “A notice from the
service.” **BVJ took all eight as written on 2026-12-15**: each was put to BVJ in plain words
with the other way, and asked “Take picks 148 to 155 as written?”, BVJ answered “Yes, all
eight.” Each then waited on BDR alone (`STUDY-DESK-FOR-THE-APPS.md`, ask 39), **and BDR said
yes to all eight as written on 2026-12-16**; both apps can build them. **BVJ’s yes left one
case with no sentence (154), and BVJ settled it later the same day**: “go with your suggestion
for 154.” So the “afterward” sentence has a third reason, “the law forbade it until [date],” and
the script builds it. **And a fourth name for a demand, “a national security letter”** (BVJ, the
same day: “Yes, add it”), the name that the demand 154 is about commonly goes by.

148. **A request refused `suspended` changes nothing** (“A suspended account”). An answered
     request from an open session makes the session longer and moves its device’s “last seen.”
     **The pick**: a refused one does neither, so that nothing at all is written for a request
     from a suspended account but by the five that are answered. The other way treats a refused
     request as use, which keeps a session alive while its device only meets refusals. A client
     reads its account as it always has, which is one of the five and keeps the session, so the
     difference is only which requests write. **For BDR**: nothing to build.
149. **The sweep of accounts never set up leaves a suspended account alone** (“A suspended
     account”; “Deleting the account”). The hourly run deletes an account with no notebook, no
     live session, and 30 days behind it. **The pick**: not while it is suspended. Otherwise
     the service itself could close an account a day after it was suspended, with no one
     deciding, which 143’s 30 days rule out. The cost: such an account stays until BVJ lifts
     the suspension or closes it, by the runbook. The other way sweeps it like any other.
     **For BDR**: nothing to build.
150. **A notice’s times** (“What a notice is”). **The pick**: `posted` is the database’s own
     clock at the moment the script writes, never the clock of the computer the script runs on;
     “the start of its `effective` day” is 00:00 UTC, as every time in the interface is UTC;
     that time is never earlier than `posted`, so a policy written on or after its day is
     offered to the accounts made before it was written; and “made before” means earlier, to
     the millisecond. The other ways: **(a)** midnight in one of our own time zones, which the
     page’s date doesn’t name; **(b)** the start of the day even where it is already past,
     which would offer a policy that changed at once to no account made that day before it was
     written. **For BDR**: nothing to build; `effective` is a day, shown as a date.
151. **The form of `POST /notices/shown`** (“Saying it was shown”). **The pick**: the session
     first, then who may send it (`not_open` before `new_session`), then the body, as every
     request that needs an open session is ordered; `ids` that is missing, not a list, empty,
     or longer than 20 is `bad_request` with `field: "ids"`, and a malformed id `ids[n]`; other
     members are ignored; an id sent twice is marked once and is no fault; and who may send it
     is checked and the mark written as one step, on the account’s `kid` and lists’ version.
     The other way refuses a repeated id, as `POST /rows` does. A client that gathers ids from
     two lists would then have a mark fail for a slip that harms nothing. **For BDR**: the
     words each app meets, and that a mark sent as a session closes may be answered `not_open`.
152. **A suspension is two writes, in an order that fails safe** (“A suspended account”; “Who
     writes one”). The design said the script sets the mark and writes the notice “in one
     step.” The script writes through Wrangler, one statement to a call, since nothing read in
     Wrangler or in Cloudflare’s documents says that two statements in one call succeed or fail
     together. **The pick**: to suspend, the notice and then the mark; to lift, the mark and
     then the notice. A stop between the two leaves an account that isn’t suspended, with a
     notice that no device is listed and none can mark; lifting clears it, and the script
     refuses to suspend over it. The database allows an account one `suspended` notice. Where
     a suspended account has no notice (only a database edited by hand could make one), the
     refusal’s `notice` is `null`. The other ways: **(a)** both statements in one call, which
     is one step only if D1 makes it so; **(b)** a file of statements, which Wrangler sends to
     D1’s import, with the database refusing requests while it runs. **For BDR**: an app shows
     its own words for `suspended` where `notice` is `null`. **The website’s words** (as built,
     2026-12-16; Claude’s, for BVJ): “This account is suspended, so your notebook has stopped
     syncing. Your notebook is still in this browser, and you can still delete your account.”,
     with “Write to us” opening `/contact/`, the suspended notice’s own link. (iOS’s are in
     `STUDY-DESK-FOR-THE-APPS.md`, the entry of 2026-12-16, “BDR’s answers and both apps’.”)
153. **The script fills every kind’s sentence, and takes no finished words** (“Who writes one”;
     “The words of each”). The design said so of a demand’s and a suspension’s notice. **The
     pick**: of a changed policy’s and a break-in’s too, whose frames hold sentences of the
     writer’s own; and the script’s checks are the design’s and a little tighter: no `<` or
     `>`, no empty paragraph, no two slashes together in a link, a part that is one line, a
     date written as “December 14, 2026,” and an id whose reference no other notice to one
     account shows. So no words outside the approved frames can be written without a change to
     the script by pull request. The other way gives the script an option for finished words,
     which is quicker for a message no frame foresaw, with nothing holding it to words BVJ
     approved. **For BDR**: nothing to build; an app shows `text` as it comes.
154. **A demand answered in a silence the law set with no court: its sentence** (“The words of
     each”). The design’s “afterward” sentence gave one of two reasons: “a court forbade it
     until [date],” or “it had to be answered at once.” 144 widened the page’s promise to “a
     court or the law” for the one case with no court (18 U.S.C. 2709(c)), and neither reason
     is true of it. **The pick**: the script builds the two approved reasons and no other, and
     a third is BVJ’s to word before it is built; Claude’s suggestion for it is “the law
     forbade it until [date].” The other way builds that third reason now, on words no one has
     approved. **BVJ took the pick with the other seven, and then the suggestion** (2026-12-15:
     “go with your suggestion for 154”). **So the third reason is approved and built: “the law
     forbade it until [date].”** The script takes it as `--why law`, beside `--why court` and
     `--why at-once`, and takes no reason but those three. **Then a fourth name for a demand**
     (BVJ, 2026-12-15). The sentence named a demand as a search warrant, a court order, or a
     subpoena, and the FBI’s request this pick is about is commonly called a national security
     letter. Asked whether to add that name, BVJ asked what other organizations do (they name it
     apart; “The words of each” has what was read), and then: “Yes, add it.” The script takes it
     as `--instrument letter`. **For BDR**: nothing to build; these are more words `text` can
     hold.
155. **After a notebook is replaced, every signed-in session reads a `demand` notice and may
     mark it** (“How a client gets it”). 140 and 141 give both to any signed-in session where
     the account has no notebook, and a replaced notebook leaves the account with none. **The
     pick**: as those rules say, with nothing added. Replacing a notebook waits seven days in
     front of every device of the reader’s, and afterward the reader’s own devices are signed
     in and no more, so a stricter rule would hide the notice from the reader as surely as from
     a thief. The other way holds a `demand` notice back, on an account whose notebook was
     replaced, until a new notebook is set up. **For BDR**: nothing to build.

**156 to 159 are what building the notice into the website had to decide** (2026-12-16; the
third step). Each is a reading the design and the service’s step didn’t make, the website is
built as each pick says, and the sentence it settles is marked “the website, as built” under “A
notice from the service.” **BVJ took all four as written on 2026-12-16, with the website’s own
sentences** (`STUDY-DESK.md`, “Decisions,” 2026-12-16, the website’s step): each was put to BVJ
in plain words with the other way, and asked “Take the website’s four picks (156 to 159) and its
new sentences as written?”, BVJ answered “Yes, all four.” Each waited on BDR alone where it bears
on an app (`STUDY-DESK-FOR-THE-APPS.md`, ask 40). **Both apps answered on 2026-12-17, with BDR’s
yes**: each changed one thing for them, and each asks `GET /account` at most every fifteen minutes.

156. **A suspended browser asks the account again every fifteen minutes** (“A suspended
     account”). `suspended` is the one stop its reader can’t settle: only LIT Bible lifts a
     suspension. The website retries a fault on a timer and leaves a stop until the reader acts
     (“Reconnect”); neither fits. **The pick**: the connector asks `GET /account` again at most
     every fifteen minutes, as often as a pass asks the account (one request a quarter hour, and
     one of the five a suspended account is answered), and syncs on by itself once the answer’s
     `suspended` is `null`, with no new proof; “Review” opens the account page and asks nothing
     sooner. The other way makes no request until the reader opens another page or presses a
     button: on the website that is soon (every chapter is a page), but the Study Desk’s page
     can stay open for hours saying “suspended” after the suspension ended. **For BDR**: how
     each app learns that a suspension was lifted (iOS wrote “no retrying until `GET /account`
     answers `suspended: null`”: say what asks that, and how often).
157. **Where the website puts a notice in front of its reader, and how a reading page says one
     is waiting** (“How a client gets it”). The design said “on the account page, with a line
     wherever a reading page already tells of a new device.” **The pick**: the account page
     alone shows a notice in full (the home on a computer; the basics on a phone, or with the
     Study Desk off), each one not yet shown above the account’s status, under “A notice from
     LIT Bible,” with its words as they came, its reference, its link, and “OK”; a reading page
     says one line in the Notebook’s notice bar, “LIT Bible has put a notice on your account.
     Choose ‘Review’ to read it.” (“2 notices … read them” for more), with “Review” alone, once
     and again a day later for as long as any notice waits unshown, and a dot on the header’s
     account button alone, which says “A notice from LIT Bible” to a screen reader, as a device
     that joined is told; never the words themselves, and never a dot on every Notebook button,
     as a request that waits puts one. The other ways: **(a)** the notice’s words in full on
     the reading page’s bar, with “OK” and the link, which would mark it shown from there; a
     demand’s notice is several sentences, and the bar is a line. **(b)** The dot wherever a
     stop’s goes; a notice is weighty, but a request that waits is the one that deletes something
     in seven days, and the dot is one dot. **For BDR**: nothing to build; each app’s sheet is
     its own (ask 38.2).
158. **What the website keeps of the notices it showed and couldn’t mark** (“Saying it was
     shown”: such a session “keeps for itself that it did”). **The pick**: the ids, and no words,
     in the sync’s own storage (`notices` in `lit-desk-sync`: `shown`, the ids, at most 50, the
     oldest dropped past that; and `told`, which notices a reading page last said were waiting
     and when); an id is dropped once a pass lists its notice shown, never on the answer to its
     own mark, since what a page shows is read from the last pass’s list and dropping it sooner
     would show the notice again; the mark is sent again from the account page’s next visit
     (“OK” tries at once) and from a reading page at most every fifteen minutes, from a session
     the account says is open (a refusal costs nothing but the try). **`/privacy` names it since
     the fourth step, 2026-12-16** (“What the pages will say,” 4); the third step was told to
     leave the pages alone. The other way keeps nothing and shows the notice
     again at each visit until a mark lands, which for a session new to the notebook is seven
     days of the same demand. **For BDR**: each app keeps the same already (ask 39); nothing
     new.
159. **What the account’s home shows under a suspension** (“A suspended account”: a client
     shows the notice’s words “with the notice’s link and its own way to delete the account”).
     **The pick**: the stop’s place shows the suspended notice’s words as they came, its
     reference, “Write to us” (its link), and “Stop syncing in this browser”; “Delete account…”
     and “Sign out” stay, and signing out ends the session alone (`DELETE /session`), since
     removing the device’s entry is refused; “End-to-end encryption,” “Devices,” “Recovery
     code,” and “Ways to sign in” are hidden, since the service refuses each change they offer;
     the notice is also put in front of the reader with “OK,” as any notice is, so that a device
     marks it shown (the stop keeps its words after, for as long as the suspension lasts); and a
     change the page still offered and the service refused is said as “Your account is
     suspended, so this can’t be done. The notice on your account page says why. Nothing was
     changed.” The other way leaves every section drawn and lets each refusal say so. **For
     BDR**: nothing to build; the words an app shows beside a suspended account are its own.

**160 is what writing the pages had to decide** (2026-12-16; the fourth step, “What the pages
will say”). The design wrote the pages’ sentences, and the pages carry them as written; this is
the one place a sentence reads something the design didn’t settle. **BVJ took it, with every
sentence of the step, by merging #902 on 2026-12-16**: asked to take the twelve items as written
with 160’s pick, BVJ answered “merge with admin bypass” (`STUDY-DESK.md`, “Decisions,” that day,
the words’ step).

160. **How the page says when a device shows a notice** (“What the pages will say,” 1 and 7;
     “How a client gets it”). The design’s sentence for `/privacy` reads “Your devices show it
     the next time you open LIT Bible while signed in,” and the page’s new paragraph says the
     same. A `demand` notice is listed only for an open session (140), so a device that is
     signed in and hasn’t opened the notebook isn’t shown one: under “End-to-end encryption,” a
     new device not yet approved or given the recovery code. **The pick**: the plain sentence,
     as the design wrote it. The page uses “your devices” throughout for the devices that hold
     your notebook (“every device that holds your notebook shows it,” “Your devices tell you
     each time a device signs in and opens your notebook”), and under the default signing in is
     what opens the notebook, so a signed-in device is one that has opened it. The one exception
     is a device of a reader with the option on that is signed in and not yet let in, which is a
     device the reader is still adding, while the notice waits on the devices they already use.
     The other way says “on a device that has opened your notebook,” which is exact and sends a
     reader to a distinction the page explains two sections earlier. **For BDR**: nothing; an
     app shows a notice as `GET /account` lists it.

**161 to 172 are the apps’ attestation** (designed 2026-12-18, in the service since 2026-12-30;
“The apps prove they are the apps,” and “Designed for the apps’ attestation”). Each is a choice the design made, with a
pick and the other way, and each was put to BVJ in plain words, written for a reader who has never
met attestation (“What attestation is”). **BVJ took all twelve as written on 2026-12-18**: asked
“Take the twelve attestation picks (161 to 172) as recommended?”, BVJ answered “Yes, all twelve”
(`STUDY-DESK.md`, “Decisions,” 2026-12-18, the apps’ attestation). **BDR said all twelve work for
both apps** (`STUDY-DESK-FOR-THE-APPS.md`, asks 50 and 51, 2026-12-18), and the service has them
as written.

161. **Only an app’s new passkey account asks for the proof** (“Which request carries it”). Three
     requests can make an account: a new passkey, and a first Sign in with Apple or with Google.
     **The pick**: the new passkey alone. It is the door a program walks through for nothing,
     since a program can make passkeys by the thousand and can’t make Apple or Google accounts that
     way. It is also the one door Turnstile guards on the website: a program can send Apple’s or
     Google’s sign-in with an `Origin` header, looking like the website, where nothing is asked, so
     asking the apps for a proof there would close nothing. The other ways: **(a)** a first Apple
     or Google sign-in from an app too, which means something only with Turnstile on the website’s
     Apple and Google sign-ins as well, and leaves an Android phone without Google Play no way to
     make an account in the app; **(b)** every sign-in from an app, which guards accounts that have
     already passed the door. **For BDR**: only the passkey sign-up attests.
162. **The proof rides on the new passkey’s answer, made over the options’ challenge** (“Which
     request carries it”; “What the service checks”). **The pick**: `POST /sign-in/new-passkey`
     carries it, made over the challenge `POST /sign-in/new-passkey/options` handed out. The
     service keeps with that challenge that it was made for an app (a request with no `Origin`),
     and the answer to an app’s challenge needs the proof whatever headers it sends. It is checked
     after the passkey and before anything is written. So the app needs no new request, can make
     the proof while the reader is at the passkey sheet (Play Integrity’s classic request takes a
     few seconds), and the proof belongs to the very request that makes the account. The other way
     puts it on the options request, where Turnstile is, over a challenge of its own from a new
     request: three requests where there were two, and the wait before the passkey sheet appears.
     **For BDR**: the member and the request’s hash. **Kept after ask 51** (BVJ, 2026-12-18, on
     the website’s recommendation). Both apps make the proof before the sheet wherever they send
     one, so the wait the other way adds is mostly theirs already. A proof that comes back and
     fails still leaves a passkey with no account, which only the other way would prevent; each
     app reports it to the password manager as unknown, as after any failure past the sheet (a
     dropped connection, `gone`, `exists`), which leaves one anyway. Such a failure should be rare,
     and the other way would still add a third request and reopen the design days before the
     freeze.
163. **Required from the launch, and checked whenever it is sent before then** (“Which requests
     need one”). BVJ wants the proof before the apps’ public release and not before the beta
     (2026-12-17). **The pick**: a deployment setting, `ATTESTATION_REQUIRED`, turned on in
     production by the change that opens accounts and never on the preview. Until then a proof an
     app sends is checked, and refused if it fails, and an app that sends none is answered as
     today. So testers’ builds that don’t attest yet still work through the beta, BDR can try each
     app’s half against the preview with the real checks, and the launch is the day the door
     shuts. The other way turns it on in production as soon as the checks are built, which shuts
     the passkey door to testers’ builds that don’t attest yet (Apple and Google still work for
     them). **For BDR**: a build sends its member wherever `GET /sign-in` names it.
164. **`GET /sign-in` says what is checked, and whether it is required** (“Which request carries
     it”). **The pick**: `attest`, with `with` and `required`, beside `turnstile` and only where a
     proof is checked. An app then doesn’t spend a few seconds where nothing checks, and, more to
     the point, doesn’t offer a passkey account on a device that can’t attest where the proof is
     required, rather than walking the reader through the passkey sheet to a refusal. The other
     way says nothing, and an app learns only from a refusal. **For BDR**: read it before offering
     “make an account with a passkey.”
165. **Play Integrity passes Play’s own copy of the app on a genuine phone, and doesn’t ask whether
     Play licensed it** (“What passes: Play Integrity”). Play’s verdict says three things. **Is the
     app recognized**: the copy running is the one Google Play distributes, signed with LIT Bible’s
     certificate, and not a modified one. **Does the device have integrity**: a genuine, certified
     Android phone, not rooted and not an emulator. Google’s default level, `MEETS_DEVICE_INTEGRITY`,
     is the one Play sends without being asked; a looser “basic” and a stricter “strong” are added
     only if Play Console is told to. **Is the app licensed**: this Google account installed it
     from Play. **The pick**: the app recognized and the device at Google’s default level, both
     required, and the license not read. The app is free, and recognition already proves it is LIT
     Bible’s own copy; the license would refuse a reader who has the real app but isn’t signed in
     to Play, or got it another way, and would stop no program. The other ways: **(a)** require the
     license too; **(b)** accept “basic,” which admits rooted phones and phones Google hasn’t
     certified (on Android 13 and later only with a license), and which Play Console must be told
     to send. **For BDR**: nothing to turn on in Play Console for the pick.
166. **An Android phone without Google Play can’t make a passkey account in the app** (“A device
     that can’t attest”). Play Integrity needs the Play Store and Play services. A phone without
     them (some makers’ phones, and systems people install to leave Google out) gets an error
     instead of a verdict, and a rooted phone gets a verdict that fails. **The pick**: where the
     proof is required, such a phone isn’t offered a passkey account in the app. Its reader makes
     the account with Apple (or Google, where the phone can), or on litbible.net, and then signs in
     on the phone by any way, which never needs the proof. The other way lets a phone that says it
     has no Play through without a proof, but the service can’t tell such a phone from a program
     saying the same thing, so that opens the door again. **For BDR**: Android’s words for it, and
     which ways the app offers instead.
167. **The service opens Play Integrity’s verdict itself, with two keys from Play Console** (“What
     passes: Play Integrity”). Google seals each verdict so that only LIT Bible’s side can read it,
     and there are two ways to open it. **Google’s way**: the service sends the token to Google, and
     Google sends back the verdict. That needs a Google service account’s key, in effect a password
     for a robot account in BDR’s Google Cloud project, kept as a secret, and a call or two to
     Google at every sign-up (within a quota of 10,000 a day), and it works with both of Play’s
     kinds of request. Google calls it the default. **The service’s own way**: BDR tells Play Console that
     LIT Bible will manage the keys, and Play Console gives two, one that opens a verdict and one
     that checks Google signed it, and the service opens the token with WebCrypto, calling no one.
     That works with Play’s “classic” request alone, which takes a few seconds on the phone where
     the newer “standard” one takes a fraction of a second; Google describes classic as made for
     infrequent checks of the most valuable actions, which a sign-up is. **The pick**: the
     service’s own way. No call to Google can fail a sign-up, the secret opens verdicts and nothing
     else, and the check is code written here, as a passkey’s is. Its costs: those few seconds,
     spent while the reader is at the passkey sheet (162), and a rule for BDR, since switching Play
     Console back to Google’s keys stops the downloaded ones at once. The other way is Google’s, as
     Android’s note assumed (“a Google credential on the service to decode the token”). **For
     BDR**: classic requests, and the two keys to BVJ as files.
168. **App Attest at sign-up only, and the service keeps nothing of it** (“What passes: App
     Attest”). App Attest has two parts. **Attestation**: once, the app makes a key in the phone’s
     security chip, and Apple vouches for it. **Assertions**: afterward, the app signs a later
     request with that key, which proves it is the same app on the same phone. **The pick**:
     attestation alone, at sign-up, with a new key for each sign-up (Apple’s advice is a key for
     each account on each device), and nothing of it kept by the service. The door is making an
     account, and a later sign-in is to an account that has already passed it. The other way also
     asks for an assertion at every later sign-in: the service then keeps every device’s key and a
     count for every account (a new table, and a write at every sign-in), the app keeps its key for
     as long as it is signed in, and Android has nothing alike, so the two apps would differ.
     Apple’s measure of fraud (how many keys one phone has made lately) comes only from a later
     call to Apple, after a wait, so it can’t guard a sign-up either way. **For BDR**: after a
     sign-up the app may drop the key.
169. **The iOS app on a device that can’t attest is treated as 166’s phone** (“A device that can’t
     attest”). `isSupported` is false on every Mac, the iPhone and iPad app on a Mac with Apple
     silicon included, and the simulator can’t attest either. An account needs iOS 26.4, so every
     iPhone and iPad that can have one can attest. **The pick**: where the proof is required, the
     app on a Mac doesn’t offer a passkey account and offers Sign in with Apple or Google, or
     litbible.net; the simulator and development builds make accounts on the preview, which never
     requires the proof. The other way lets a device that says it can’t attest through, which, as
     in 166, a program could say. **For BDR**: whether the app is offered on the Mac, or on Vision
     Pro, at all.
170. **App Attest’s certificates are checked on WebCrypto, with no dependency** (“What passes: App
     Attest”). Checking App Attest means reading two certificates in X.509, the form the web’s own
     certificates take, and checking that Apple’s root signed the chain. **The pick**: as passkeys
     are checked (the head of `src/webauthn.js` says why): a short reader of the certificates’
     encoding (DER) written here, beside `src/cbor.js`; Apple’s root certificate written into the
     service; two ECDSA signatures checked with WebCrypto; each certificate’s dates and the second’s
     mark as a certificate authority; and tests held to a real attestation from BDR’s development
     build, as `test/webauthn.test.js` is held to the W3C’s examples. Nothing asks whether Apple has
     withdrawn a certificate (Apple’s steps ask no such check), and the receipt and Apple’s two
     newest steps, the build’s kind and its version, are not read. The other way takes a
     certificate library: the service’s first dependency in sign-in, bringing far more than two
     certificates need into the place that hands out sessions. **For BDR**: the one attestation
     object for the tests.
171. **Which builds pass where** (“What passes”). **The pick**: production accepts App Attest’s
     production environment alone, which is every TestFlight and App Store build (Apple puts a
     distributed build in production whatever it was built with), and refuses Play Console’s test
     responses. The preview also accepts the development environment, by both names Apple’s pages
     give it (`appattestdevelop` and `appattestsandbox`), and Play Console’s test responses, so
     BDR’s development builds and Play’s testing settings can be tried there. The other way accepts
     development builds and test responses everywhere: only BDR can make either, but a test response
     left on in Play Console would then pass whatever device sent it. **For BDR**: try development
     builds against the preview.
172. **The words** (“The refusals”). **The pick**: `not_allowed` by the rule `attestation` where
     the proof is required and none came, as a missing Turnstile token is `not_allowed` by
     `turnstile`; `attestation_refused` (403) with `reason` where one came and failed, as a
     passkey’s answer and an identity token are refused, so a developer’s log says which check; and
     no `provider` refusal, since with 167’s pick nothing is called. The other way answers every
     failure `not_allowed` by `attestation`, one word with no reason, as Turnstile does. **For
     BDR**: the two words, treated alike in what a reader sees.

**173 is what two people using one browser had to decide** (2026-12-18; “Signing out,” and the
item after it, under “Sign-in”).

173. **Signing out takes a synced notebook off the device, and a device asks before its first
     link adds what it holds** (BVJ, 2026-12-18). Until then a device kept its notebook through
     signing out, and the next account set up or signed in there took that notebook in and synced
     it to the new account’s devices: two people sharing a computer merged their notebooks without
     a word, and once synced it could not be undone. **The website, as built**: signing out clears
     the browser’s notebook only where the sync is up to date with nothing waiting, refused, or
     held back (asked when the question is drawn and again at the press), and only once no other
     tab of the browser is syncing (or after ten seconds); otherwise “Keep notebook here and sign
     out” and “Back up…” are the only choices. With the key on “this device only,” keeping it is
     offered beside signing out. A browser holding notes, highlights, bookmarks, saved passages,
     saved footnotes, sheets, or collections asks “Are they yours?” before a first setup or join;
     labels, places, and settings alone ask nothing. Deleting the account and stopping after a stop
     keep the notebook, and without an account nothing removes it but the reader. Nothing in the
     service, the format, or the vectors changes. **For BDR**: whether each app has the same gap
     (signed out of one account, then set up or signed in to another on the same device), and if
     so whether it takes the same two steps.
     **Answered on 2026-12-19** (`STUDY-DESK-FOR-THE-APPS.md`, “from the apps: ask 54” and “BVJ’s
     answer to ask 54”): BDR said yes to both steps. Android has the same gap and takes both, and
     deletes its Auto Backup snapshot when signing out clears the notebook, or the notes would
     come back at the next launch. iOS has it too and takes the question alone, since clearing the
     Notebook would clear it on every Apple device on the Apple Account through iCloud. **BVJ,
     2026-12-19**: “The iOS logic is fine. The reason for the way it’s approached other than with
     Apple is to allow multiple users on the same device. If Apple’s sign in takes care of that,
     it’s fine. Same for Google if it works.” So “Signing out” has a line for iOS. **For BDR**
     (ask 58): confirm iOS’s way, and say whether Android takes both steps or the question alone.
     **Android answered on 2026-12-20** (`STUDY-DESK-FOR-THE-APPS.md`, “from the Android app: ask
     58” and “BVJ’s answer to ask 58”): the question alone, by BDR’s ruling, though Google’s
     sign-in doesn’t keep two people apart on one phone; the Notebook’s lock, off until a reader
     turns it on, keeps it from someone handed the phone unlocked. **BVJ, 2026-12-20**: “I think
     the two users on one device capacity is more important on a computer than on mobile. Most
     mobile devices are only used by one person, so matching iOS is fine if that’s BDR’s
     preference.” So “Signing out” has a line for Android, and the website keeps both steps.
     **For BDR** (ask 58, part 1): confirm iOS’s way.
     **BDR answered on 2026-12-20** (`STUDY-DESK-FOR-THE-APPS.md`, “BDR’s answer to ask 58”): yes
     to iOS’s way, so 173 is settled. Both apps keep the Notebook at signing out and ask before a
     first link, and the website keeps both steps.
