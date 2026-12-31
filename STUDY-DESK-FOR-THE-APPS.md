# For the apps: website decisions that change what you build

**Read this first if you are an iOS or Android session.** It is the short
list the 2026-11-23 call asked for (the call worksheet's T4; BVJ said yes
the same day): one dated entry for each decision made on the website's
side that changes what the apps build, carry, or wait on. The website's
decisions of 2026-11-10 and 2026-11-18 never reached either app's list,
because nothing carried them there. This file is what carries them now.

- **It is a pointer, not the record.** Each entry says what changed and
  where the full text is: `STUDY-DESK.md` for decisions,
  `STUDY-DESK-FORMAT.md` for the record format, `STUDY-DESK-ENCRYPTION.md`
  for the encryption spec.
- **An entry is added in the same pull request as the decision**, newest
  first, and is never deleted. One that is overtaken is marked with what
  replaced it.
- **Until Featherboa launches, read this file in two places** (BVJ,
  2026-12-02): on `main` for syncing, and on `claude/featherboa-build`
  for everything else about the Study Desk. Answer in the same place, with
  the pull request opened against that branch (`BDR-ONBOARDING.md`, “Main
  or Featherboa”). **The two copies share one count of asks**: a new ask
  takes the number after the highest in either copy. Asks 28 to 34, and
  44, are on Featherboa's branch, so `main`, which has 35 to 43, goes on
  from 45.
- **“For BDR to confirm”** marks a call BVJ made without BDR in the
  conversation that changes the apps. It isn't settled until BDR says so.
- **The apps answer here too**, by pull request, under “Waiting to hear
  from the apps.” An answered ask moves into the list with its date.

## Waiting to hear from the apps

**BDR, the service's half of the apps' attestation is built** (the entry
“the service's half of the apps' attestation”), on a branch until BVJ
merges it. **Ask 65** asks for Play Integrity's two keys, as files to BVJ,
and which app offers a passkey account at its first release with accounts.
The three samples from ask 61, below, are still owed too.

**BDR, BVJ answered ask 62** (the entry “BVJ's answers to ask 62”), and
asks two things of the iPhone and iPad app: one line about the spare key
on its sign-in sheet, and, if passkeys wait past iOS 2.3, a way to turn
end-to-end encryption on without one. **Ask 64** is your yes to each, or
what you would change.

**BDR, here is the test challenge you asked for in ask 61** (the entry
“the test challenge for the apps' attestation”): one value, for both
apps. What is left is the samples made over it, iOS's two attestation
objects and Android's verdict, to BVJ as files when you have them.

**BDR, BVJ said yes to your answers on 51, 65, and 73, and found a gap in
two of them** (the entry “BVJ's answers on 51, 65, and 73”). **Ask 60**
asks you to confirm how the service takes Apple's notices, and to say what
happens to a reader who deletes the Apple Account itself with no other way
in; asks iOS to try whether a reader who comes back through Apple is known
again; and asks both apps whether an open session can be told that its
request to delete is waiting. Nothing is built.

**BDR, BVJ said iOS's way for ask 54 is fine** (the entry “BVJ's answer
to ask 54”): iOS keeps the Notebook at signing out and asks before a
first link, and Android may do the same if Google's sign-in keeps two
people apart on one phone as the Apple Account does. **Ask 58** asks you
to confirm iOS's way, and Android which way it takes.
**Android answered part 2 on 2026-12-20** (the entry “from the Android
app: ask 58”): the question alone, by BDR's ruling, though Google's
sign-in does not by itself keep two people apart on one phone. That
part is for BVJ to weigh. Part 1 is still BDR's to say. **BVJ said
matching iOS is fine the same day** (the entry “BVJ's answer to ask
58”): most phones are one person's.
**BDR confirmed iOS's way the same day** (the entry “BDR's answer to
ask 58”), so ask 58 is settled.

**BDR, the website now tells a sign-in in its first seven days what it
can't do yet in BVJ's own words**, in place of iOS's (the entry “what a
sign-in in its first seven days is told”). **Ask 57** asks whether either
app will take them. **Both apps said yes** (the entry “from the apps: ask
57”), and **ask 59** asks BVJ the two small questions they raised.
**BVJ answered both on 2026-12-20** (the entry “BVJ's answers to ask
59”): “Ways to sign in” now says “add or remove,” and the passkey's
step needs no words of its own, since on the website it never meets the
rule.

**BDR, setup's last sentence now ends “unless required by law”** in
place of “and no tool lets anyone” (the entry “setup's last sentence,”
for BDR to confirm). **Ask 55** asks whether each app's setup will say
the same. **BDR said yes, and both apps answered the same day** (the
entry “from the apps: ask 55”).

**BDR, signing out on the website now takes the notebook off the
browser, and a first link asks before it adds a browser's own notes**
(the entry “two people, one browser,” for BDR to confirm). **Ask 54**
asks whether each app has the same gap. **BDR said yes, and both apps
answered the same day** (the entry “from the apps: ask 54”). BVJ's view
of iOS's way is ask 58's paragraph, above.

**BDR, BVJ invited you to the Collective's GitHub organization,
`LiberatingScriptureCollective`, on 2026-12-18** (the entry “BVJ's
answers to ask 51”). **Ask 53** is to accept GitHub's invitation, by
2026-12-25, before it lapses. BVJ accepted your two invitations to the
apps' repositories the same day, and sees your successor invitation as
no longer pending. **BDR accepted it on 2026-12-19** (the entry “BDR
joined the Collective's GitHub organization”), and BVJ made you an owner
the same day (the entry “BDR is an owner”).

**BDR, BVJ named you the successor on GitHub's `liberatingscripture`
account on 2026-12-18** (the entry “you are the GitHub account's
successor”). **Ask 52** is to accept GitHub's invitation. **BDR
accepted it the same day** (the entry “BDR accepted”).

**BDR, production is live at `https://notebook.litbible.net` since
2026-12-18** (the entry “production is live”), with the preview's
interface and sign-in settings, an empty database, no preview way in,
and a service key of its own. You can roll it back from the workflow
without BVJ. **Ask 49.2 can go ahead**: name a test account you've made
on production. **You named one, and BVJ wrote both late on 2026-12-18**
(the entry “ask 49.2's notice and suspension are on”): a notice marked
as a test, and the suspension. **Done on 2026-12-19** (the entry “ask
49.2 done”): iOS's sheet showed both, both marks reached production, and
BVJ lifted the suspension and removed both notices.

**BDR, BVJ answered two things on 2026-12-18** (the entry “BVJ's
answers: the format freezes on 2026-12-22”): yes to your freeze request,
on 2026-12-22, and **ask 46** asks you to review and edit every word a
reader sees that Featherboa and the accounts add, except Study's help
page and the tours, before anyone is invited to the website's beta.

**BDR, the change that freezes the format is written** (the entry “the
freeze, written”), with its twin on `main` for the spec: every point your
entry listed as answered is in, and the freeze is declared as you
proposed. BVJ merges both on or before 2026-12-22. Nothing in them waits
on you.

**BDR, the merge vectors carry the tie rule of syncing since 2026-12-18**
(version 17, on `claude/featherboa-build`; the entry of that date,
“vectors version 17”). You chose the rule on 2026-11-29 and BVJ on
2026-11-30, and until now no case could show it. **Ask 44** asks two
things before the record format freezes (on 2026-12-22 since BVJ's answer
of 2026-12-18): that
both apps run version 17, and your word on one reading the website made
of the decision (where the rule stops). **BVJ said yes to that reading on
2026-12-18**, and so did you the same day (44.2; the entry “for BVJ: BDR
asks to freeze the record format”). **iOS ran version 17 that day**, and
every case it runs passes. What is left is Android running it, once its
record merge is built (44.1; the entries of that date from iOS and from
Android).

**BDR, BVJ answered iOS 2.3's questions on 2026-12-17** (the entry of that
date, “BVJ's answers”): production goes up the weekend before 2026-12-22,
a TestFlight build for you two may use the preview meanwhile, the private
beta is the apps' alone, and App Attest and Play Integrity come before the
public release, not before the beta. **Ask 43** asks two things.
**BDR answered both on 2026-12-17** (the entry “for BVJ: BDR's answers
to ask 43”): the App Store's privacy answers wait for App Store review,
and BDR asks BVJ for a timeline, to line the apps' testers' builds up
with the website's Study beta. **Both apps answered asks 40, 42, and 43
the same day, with BDR's yes** (the entry “from the apps: asks 40, 42,
and 43”). **BVJ answered BDR's question on 2026-12-18** (the entry “BVJ's
answer to ask 43.2”): one beta, with the website's testers on Featherboa
at an address of its own under litbible.net, signed in to production, and
accounts opening on litbible.net with Featherboa's launch, with the
website's Apple and Google buttons on in the beta. **Ask 45** asks two
things. **BVJ gave the timeline the same day** (the entry “BVJ's
timeline”): one launch for Featherboa, accounts, and the apps when all
are ready, ideally early to mid January and no later than 2027-02-10,
and the beta's invites preferably by 2026-12-31. **Ask 47** asks four
things, the fourth (Google's brand verification, which needs nothing new
in DNS) by 2026-12-20 if you can.
**BDR answered ask 45, and 47.4, on 2026-12-18** (the entry “for BVJ:
BDR's answers to ask 45 and 47.4”): the testers' builds name LITBible.net, both
providers take the beta address, and Google's brand verification has
already passed, with the consent screen in Production. **BVJ said yes to
the dev server's address the same day** (the entry “BVJ's yes to
`localhost:4321`”): **ask 48** is to add it to Google's web client.
**Done the same day** (BDR, on #924), and Android needs no Google id of
its own.
**Both apps answered 47.1 and 47.2 the same day** (the entry “from the
apps: asks 47.1 and 47.2”): iOS's testers' build can be ready by
2026-12-31 if production answers by 2026-12-21, and Android's from
2027-01-12, so the invites shouldn't wait for Android. **Ask 49** asks
three things, App Attest's and Play Integrity's interfaces among them.
**BVJ answered ask 49 the same day** (the entry “BVJ's answers to ask
49”): production by 2026-12-21 and a test notice and suspension before
leaving, each “unless something unexpected happens,” and the attestation
interfaces this weekend, as BVJ expects.
**Both interfaces are designed, and BVJ took all twelve picks the same
day** (the entry “the apps' attestation, designed”): App Attest's and
Play Integrity's, in the spec as “The apps prove they are the apps,” with
its choices as picks 161 to 172. Nothing is built. **Ask 50** asks four
things.
**Both apps answered ask 50 the same day** (the entry “from the apps:
ask 50”): all twelve picks work for both, iOS's App ID is
`9KL9F7A3CR.com.litbible.app`, Android makes passkey accounts as iOS
does, with its words for a phone that can't attest, and both estimates
hold. BDR answered the rest: the iOS app isn't offered on the Mac or
Vision Pro today.
**BVJ merged those answers with seven notes for you to confirm** (the
entry “the website's review of ask 50's answers”), each marked “For BDR
to confirm” where it applies in the entry “from the apps: ask 50.”
**Ask 51** asks your yes, or what to change, to each. **Both apps
answered ask 51 the same day** (the entry “from the apps: ask 51”):
yes to all seven notes, with additions, and BDR approved Android's new
line for 51.3. One choice is yours: whether 162 stays as taken.
**BVJ kept 162 as taken the same day** (the entry “BVJ's answers to ask
51”), so ask 51 is answered in full.

**BDR, the spec's half of the freeze is written** (the entry “the spec's
half of the freeze”), with its twin on `claude/featherboa-build` for the
format: every point your entry of 2026-12-18 listed as answered is in,
iOS's reinstall guard and a session kept with its service among them.
BVJ merges both on or before 2026-12-22. Nothing in them waits on you.

**BDR, Fable researched questions 2 and 3 of iOS 2.3's entry on
2026-12-17** (the entry of that date, “Fable's research”;
`STUDY-DESK-LEGAL-RESEARCH.md`, 19, 20, and 17's addition; research, not
legal advice). No export filing
is owed, and iOS can tell App Store Connect that the app uses only the
encryption within Apple's operating system. The three types on the
stores' forms cover everything the service keeps but its record of when
and how an account is used, so the research recommends a fourth. And
your question 1 has an answer: for a sample of requests, for 30 days, LIT
Bible's Cloudflare account shows each caller's IP address, the page or
path, and the browser or app (BVJ looked on 2026-12-17). That is true of
the apps' requests today. **Ask 42** asks four things: that nothing the
iOS app links brings its own encryption, which way Android puts HPKE
together, the fourth type on each form, and how the apps' two sentences
on `/privacy` should read now. **The website's sentences on `/privacy`
say so, effective 2026-12-18** (BVJ approved the words on 2026-12-17; the
entry “`/privacy` now says,” which drafts your two sentences and a line
for What's New, and names one new line on `/delete-account/`).

**BDR, `/privacy` and the Terms promise the service's notice since
2026-12-16** (step 4, the words; the entry of that date, “the pages
promise the notice”). Nothing in the preview changes. Both effective dates
moved. **Ask 41** asks for a line in each app's What's New, your word that
each app's notice sheet and its stop on `suspended` come before the app
offers accounts (two sentences on the pages lean on them), and whether the
apps' own sections of `/privacy` need a sentence for what an app keeps of a
notice. **BDR answered Google Play's part of 41.1 on 2026-12-17: no
separate entry now** (the entry of that date, “for BVJ: iOS 2.3's testers'
builds”).
**Both apps answered the rest the same day, with BDR's yes** (the entry
“from the apps: the pages promise the notice”): each builds its sheet and
its stop on `suspended` before it offers accounts, and each gives a
sentence for its part of `/privacy` and its What's New line.

**BDR, the website reads the service's notice since 2026-12-16** (step 3;
the entry of that date, “the website reads the notice”). Nothing in the
preview changes. **Ask 40** puts four readings the website made (BVJ took
all four as written on 2026-12-16) to you, where each bears on an app, and
asks one question: how each app learns that a suspension was lifted.
**Both apps answered on 2026-12-17** (the entry “from the apps: asks 40,
42, and 43”): each changed one thing for picks 156 to 159, and each asks
`GET /account` at most every fifteen minutes.

**#896 (the service's notice, built in the service) merged on 2026-12-16**
on your approval (the entry “#896 is merged”): the preview has it, and
migration `0006` is applied there. Ask 39 is answered but for Android's
words for a suspension with no notice (ask 40.3). **BDR approved those
words** (2026-12-17, the entry “for BVJ: iOS 2.3's testers' builds”).

**BDR, pull request #878 (step SK3, the spare key in the service) waits on
your review and approval before it merges** (BVJ, 2026-12-13). Its merge
redeploys the preview both apps build against and applies migration `0005`
for good, so BVJ won't merge it until you say yes. Review it on GitHub and
approve it there, or answer under ask 35, which also asks your word on the
spec's “Still open,” 123 to 130.
**BDR approved #878 on GitHub on 2026-12-14**, once both apps said nothing
needs the preview held (the entries of that date, “BDR's answers: 111 to
130” and “from the apps: steps SK2 and SK3”).
**#878 merged that day, and the preview has the spare key** (the entry
“#878 is merged”).

1. **The three format points BDR changed** (asked 2026-11-23). On the
   “Format Points Review” page, BDR kept BVJ's call on 13 of 22 points and
   changed 3: **the verse limit, collections after a highlight merge, and
   printed sheet hints.** That page isn't shared with BVJ, so the website
   doesn't know what BDR wants instead. BDR's Claude: for each of the
   three, please write here the point in `STUDY-DESK-FORMAT.md` it is
   about, what BDR wants in its place, and why. The same for the six
   points that were unmarked on 2026-11-22 (three on bookmarks, and those
   on labels, the trash, and undo) once BDR marks them, and for the iOS
   catch that page raised: a deletion on iOS leaves no synced record of
   when it happened.
   **iOS confirmed that catch from its code on 2026-11-24, with one
   addition** (the first entry in the list below). The rest of this ask
   is still BDR's.
   **BDR answered the three points and the six unmarked ones** (2026-11-29,
   the entry “BDR's answers to the calls left for BDR”): no change to the
   format is asked.
2. **BDR's word on the calls marked “for BDR to confirm”** in the list
   below, above all that passkeys carry the key at launch. **They are now
   numbered in one place**: `STUDY-DESK-ENCRYPTION.md`, “Still open,” 1 to
   15 (draft 2, the first entry below). Answer by number here.
   **The spare key (ask 23) changes 1 to 3**: they now hold for readers
   who turn on “End-to-end encryption.”
   **BDR: yes to 1 to 15 as built** (2026-11-29, the entry “BDR's answers to
   the calls left for BDR”).
3. **BDR, the Google Cloud project for Sign in with Google is assigned to
   you** (BVJ, 2026-11-23: “Let's actually just assign BDR the Google
   Cloud project. If he balks, we can change it”). Say here if that
   doesn't work. The service's sign-in (the plan's step 4e) needs an
   OAuth client from it.
4. **Every note marker name either app has ever written**, still asked in
   `STUDY-DESK-FORMAT.md` under kind 2. It matters more now that one marker
   is leaving (below). **iOS answered on 2026-11-24** (the first entry in the
   list below). **Android answered on 2026-11-29** (the entry of that date
   in the list): the seven it has written are all known names.
5. **Four things only real devices can show**, asked with the spec's
   draft 2 (its “Still open,” 18 to 21), since the website's side can't
   run the apps: whether one passkey gives the same 32-byte secret in the
   iOS app and in Safari, and in the Android app and in Chrome; whether
   Google Password Manager returns that secret through Credential Manager
   on Android 9 to 13; what happens when an iPhone scans a code to sign in
   on a computer; and a passkey kept in 1Password or Bitwarden. **The
   first is wanted before the freeze**, since the design leans on it.
   **The first is answered for iOS** (2026-11-24, the first entry
   below): the same 32 bytes in the iOS app and in Safari on a Mac.
   Android's half, and the other three, are still to come.
   **iOS 26 too** (2026-11-30, the entry of that date from the iOS app):
   the same 32 bytes on iPadOS 26.5 and in Safari on a Mac.
   **Android, 2026-11-29**: not run yet, and what it waits on (the entry
   of that date in the list).
   **Android 17 too** (2026-12-04, under Android's entry of 2026-11-29):
   the same 32 bytes in the app, on an emulator, and in Chrome on a Mac.
6. **BDR, you are second to answer when the service breaks**, after BVJ
   (BVJ, 2026-11-23). Say here if that doesn't work. **How you roll the
   service back is chosen** (BVJ, 2026-11-23: “Let's go with the GitHub
   workflow”): deploys run from a merged pull request, and you roll back
   from this repository's Actions tab (“Notebook service,” “Run
   workflow” on `main`, environment `preview`, action `rollback`) with
   no access to Cloudflare. (**Since step 4f, 2026-11-24, that is two
   choices**: the workflow, which was titled “Notebook service
   (preview)” until then, and inside it which deployment. The preview
   is the one that exists and is the form's default; production's half
   is prepared and off.) The other way, a member role on BVJ's
   Cloudflare account, was set aside because the only role that could
   do the same reaches the whole account. **The workflow is on and has
   been tried** (2026-11-23: a deploy, a rollback, and a second deploy,
   each run from the Actions tab and each passing). A rollback returns the service's code in seconds
   and never touches the database. It is laid out in
   `workers/notebook-service/README.md`, “Who can deploy and roll back.”
   Say here if a rollback from GitHub doesn't work for you.
7. **The nine readings the reference had to choose**, and one question
   (asked 2026-11-23 with the vectors, the first entry below):
   `STUDY-DESK-ENCRYPTION.md`, “Still open,” 22 to 31. Each is what the
   vectors test today, and each is cheap to change before the freeze.
   Answer by number here. **23 most of all**: a typed recovery or approval
   code is read to the letter, so a tab, a line break, a no-break space,
   or an en dash in it is refused. **BVJ said to keep it strict**
   (2026-11-23), so it is BVJ's call and **for BDR to confirm**. If the
   apps would rather every client remove those, say so and the vectors
   change. **Overtaken the same day: BVJ loosened it**, and the vectors
   are version 2 (the first entry in the list below). **BVJ then said yes to the other eight as built** (22, and 24
   to 30; 2026-11-23), so all nine are BVJ's calls and wait on BDR alone.
   **BDR: yes to 22 to 30 as built** (2026-11-29, the entry “BDR's answers
   to the calls left for BDR”).
8. **Has either app ever written a trash record's time in any form but
   the `Z` one** (`2026-11-23T18:35:09.978Z`)? Asked 2026-11-23; the
   spec's “Still open,” 31. The format lets a trash record carry any time
   that parses, and the service will take only the `Z` form on a row, so
   such a record could never be pushed. If neither app has, the format
   will ask the `Z` form of trash records too; if one has, the service
   relaxes its check for a trash record's row instead.
   **iOS: never** (2026-11-24, the first entry below). **Android:
   never** (2026-11-29, the entry of that date in the list).
9. **The nine choices the service had to make** (asked 2026-11-23 with
   the service, the first entry below): `STUDY-DESK-ENCRYPTION.md`,
   “Still open,” 32 to 40. Each is what the service does today and has
   a test, and each is cheap to change before the freeze. Answer by
   number here. **35 most of all**: `POST /rows` answers each row for
   itself, so one row a device can't fix never blocks the rest of its
   queue. **32 next**: say if either app would ever send a body over
   4 MiB or more than 500 rows in one request.
   **iOS on 32 and 35** is in the first entry below (2026-11-24). BDR's
   word is still to come.
   **BDR: yes to 32 to 40 as built** (2026-11-29, the entry “BDR's answers
   to the calls left for BDR”).
10. **BDR, please try one rollback of the preview, and say here how it
    went** (asked by BVJ, 2026-11-23). It has only been run from BVJ's
    account, and you are the one who will need it. It needs no
    coordination with BVJ, no merge, and nothing on Cloudflare, and the
    preview holds test data only, so nothing can be lost.
    1. On github.com, open this repository's **Actions** tab. In the
       left list, choose **Notebook service** (titled “Notebook service
       (preview)” until step 4f, 2026-11-24; it is the same workflow).
    2. Click **Run workflow** (right side). Leave the branch on `main`,
       and leave **environment** on `preview`, which is how the one
       workflow is told which deployment to act on (new with step 4f;
       the preview is the default, and production's half is off).
       Set **action** to `rollback`. Leave **version** empty, which
       means "the version before the current one." In **reason**, write
       a few words (`BDR's first rollback test`). Click the green
       **Run workflow**.
    3. Open the run that appears. It takes about a minute. Its
       **Versions before** and **Versions after** steps list what was
       deployed and what is now. A green check means the Worker is back
       on the earlier version.
    4. **Put it back**: **Run workflow** again on `main`, with
       **environment** `preview` and **action** `deploy`. That redeploys
       what is on `main`, runs the service's tests first, and finishes
       by running the walkthrough against the deployed service (about
       two minutes). A green check means the preview is where it
       started.
    To return to one particular version instead, copy its Version ID
    from a **Versions before** step into **version**. A rollback
    returns the service's code in seconds and never touches the
    database. In a real break: roll back first, tell BVJ second. A fix
    still goes through a pull request that BVJ merges, and the merge
    deploys it.
    **BDR, 2026-11-30: not until the website's rebuild (#736) is done.** BDR
    would rather run it after that.
11. **The freeze work's points, one question, and one proposal** (asked
    2026-11-24 with step 4d, the first entry below). Answer part by part.
    1. **BDR's word on each of four points**: a `hidden` record read as a
       kind the client doesn't know; `ribbon` and `bookmark` read as
       `note`; the clock cap as each device's own; and merge vectors
       version 9.
    2. **Which device wins when two clocks are far apart** (BVJ,
       2026-11-24, asked that this be put to BDR). With clocks more than
       the five minutes of skew apart, the edit stamped by the faster
       clock wins once the slower clock reaches its stamp, **even over an
       edit made on the slower device in between, which is lost**. Until
       then the two devices show different words for that record. Nothing
       new makes this so: it is rule a and the clamp as they stand, once
       the cap is each device's own. Is that what the apps want? If not,
       say what should happen instead. Two things a client could do, as
       examples from the website's side and not decisions: tell the reader
       when its clock is far from the service's `time` (every answer
       carries it), or hold back sync until the clock is set.
    3. **The proposal**: under sync, the row the service holds wins an
       exact tie in `modified` against a device's own copy. Say here if
       the apps settle such a tie another way, or would rather.
    **BDR answered parts 2 and 3** (2026-11-29, the entry “BDR's answers to
    the calls left for BDR”): tell the reader and keep syncing, and the
    service's copy wins a tie. **BVJ chose the same tie rule on
    2026-11-30** (the entry “BVJ's four yeses”).
    **BDR: yes to part 1's four points** (2026-12-14, the entry “BDR's
    answers: 111 to 130”).
12. **BDR, what the service needs from your Apple and Google accounts
    before either sign-in can be turned on** (asked 2026-11-24 with
    sign-in, the first entry below; the spec's “Still open,” 41). Both
    are built and off, and nothing was guessed. Please write the
    identifiers here. **The one secret, Apple's key, never goes into
    this file, a pull request, or a conversation with an assistant**:
    send the `.p8` file to BVJ privately, and BVJ types it at Wrangler's
    own prompt.
    - **Apple.** (a) Each client id an identity token will be issued
      to: the iOS app's bundle id, and a Services ID if the website or
      the Android app will offer Sign in with Apple. (b) The team id.
      (c) The key id of a key with Sign in with Apple enabled. (d) If a
      web flow is planned, the return address registered for the
      Services ID. The site's `apple-app-site-association` names
      `9KL9F7A3CR.com.litbible.app`, which suggests answers to (a) and
      (b); they were not assumed, so please confirm them. **Since
      2026-11-25 a web flow is built, and off** (ask 19, part 4): the
      Services ID needs two return addresses,
      `https://litbible.net/account/` and
      `https://litbible.net/delete-account/`.
    - **Google** (the project is yours, ask 3). Each OAuth client id a
      token will be issued to: the one the Android app gives Credential
      Manager as its server client id, the iOS app's, and the
      website's. **The website's is a client of type “Web application”**
      with the same two return addresses as Apple's (ask 19, part 4).
    - **Passkeys on Android.** `assetlinks.json` lists two signing
      certificates, and the service accepts a passkey from the Android
      app signed by either. Which is the Play signing key and which the
      upload key? And does any other build need to use a passkey (a
      debug or internal build)? Its certificate would have to go into
      `assetlinks.json` and into the service's list together.
    - **Android, the certificates and Google's id** (2026-11-29, the entry
      of that date in the list): which certificate is which; no test build
      needs another; and Android's server client id is the website's own
      client, so there is none to add.
    - **iOS confirmed (a) and (b) from its code** (2026-11-24, the first
      entry below): the bundle id `com.litbible.app` and the team id
      `9KL9F7A3CR`. The Services ID, the key and its id, and the return
      address are still BDR's.
    - **Apple, answered for the iOS app** (2026-11-27): BDR sent the key,
      and Sign in with Apple is on in the preview (the entry of that date
      in the list). Still BDR's: **a new key before production** (this
      one is temporary), and the Services ID with its two return addresses
      if the website or the Android app will offer Apple.
    - **Google, answered for iOS and the website** (2026-11-27, BDR's
      ids; on in the preview 2026-11-28, the entry of that date in the
      list). Still owed: **Android's client id**, the one Credential
      Manager is given as its server client id; the consent screen's
      brand verification and its move to Production, before launch. **BDR
      added BVJ as a test user** (2026-11-30).
    - **Apple's revoke has run from iOS, and Google's first sign-in
      from a phone** (2026-11-29, the entry of that date from the iOS
      app, in the list below): removing the Apple way took LIT Bible off
      the Apple Account's list, on iPadOS 26.5; and on 2026-11-28 a first
      Google sign-in made an account.
    - **Android's return address for Apple, proposed** (2026-11-29, the
      entry “from the apps” in the list below):
      `https://litbible.net/app/sign-in/apple/`, a third address on the
      Services ID, with a small page there. **BVJ, 2026-11-30: yes** (the
      entry “BVJ's four yeses” below). BDR adds it when the Services ID
      is made; the page is the website's, and not built yet.
      **The page is built** (2026-11-30, the entry “The page at Android's
      return address for Apple” below), live once its pull request merges.
    - **Apple, the rest** (BDR, 2026-11-30): **the Services ID is made**,
      and BDR sent its identifier to BVJ and to the Android session. **The
      new key is made**, and BDR sent its `.p8` file to BVJ privately; its
      key id is in the file's name, as Apple gives it. The steps BDR was given
      name `com.litbible.app` as the primary App ID and all three return
      addresses. The old key stays until BVJ says nothing uses it.
    - **Apple doesn't accept the Services ID yet** (overtaken the same day:
      the next point says Apple accepts it). At 2:03 p.m. Pacific on
      2026-11-30, just after BDR saved its settings again, Apple's sign-in
      page answered “Invalid client” to it, with each of the three return
      addresses (the Android session's check, which Apple passes for another
      company's id, and which tells the iOS app's id from a made-up one). It
      may need time. **It is best not added to the service until Apple
      accepts it**, and BDR's side will say here when it does. The new key
      hasn't been tried, as far as BDR's Claude knows.
    - **Apple accepts the Services ID** (2026-11-30, from BDR's Android
      session). **It is `com.litbible.web`**, not the iOS app's
      `com.litbible.app`, and it takes no team prefix. At 4:00 p.m.
      Pacific, and again at 4:02, Apple's sign-in page took it with each of
      the three return addresses. Apple refused an address that isn't
      registered, Android's without its last slash, and `/account/` on
      `www.litbible.net`. Sign in with Apple wasn't checked on the Services
      ID when BDR looked, so BDR set it up again and saved it. **It can now
      be added to the service's `APPLE_CLIENT_IDS`.** It is also the id for
      the website's own button (`PROVIDER_CLIENTS`, `apple`). What this
      doesn't show: which primary App ID is chosen, whether the new key
      works, or a sign-in, which Android hasn't tried yet.
    - **A reader on `www.litbible.net` can't sign in** (2026-11-30, from
      BDR's Android session: read from the code and the live site, not
      tried in a browser). The site answers on `www` with the same pages
      and no redirect. The service answers only `https://litbible.net`
      (`ALLOWED_ORIGINS`; its tests list `www` among the origins it
      refuses), and the page's return address is built from its own
      origin. So registering `www` with Apple wouldn't be enough. It
      matters because **both apps' shared links name `www`**, so a reader
      who follows one is there, and notes made there are kept apart from
      those on `litbible.net`. **A suggestion, for BVJ to decide**: send
      `www`'s pages to the same pages on `litbible.net`, **but not
      `/.well-known/` or `/api/`**. Google and Apple both want the
      association files served with no redirect, both apps claim `www`'s
      links, and both read the content API from `www`. Before that, what
      happens to notes already saved on `www`, which a redirect would
      leave behind?
    - **Both answered by the website the same day** (the entry “The
      Services ID in the service, and `www` sent to `litbible.net`” in
      the list below): `com.litbible.web` is in the preview's
      `APPLE_CLIENT_IDS`, and the redirect is live, with both exceptions.
13. **The eighteen choices sign-in had to make** (asked 2026-11-24, the
    first entry below): `STUDY-DESK-ENCRYPTION.md`, “Still open,” 41 to
    58. Every one was the website's Claude's. **BVJ has said yes to
    thirteen** (2026-11-24), so those are BVJ's calls and wait on BDR
    alone: 42, 43, 44, 46, 47, 49, 50 (every passkey is named “LIT
    Bible notebook,” under “LIT Bible”), 52 (how long a session lasts),
    54, 55 (accounts are not joined in version 1), 56, 57, and 58.
    **Four BVJ left to you to answer** (2026-11-24: “ask BDR”): 41 (ask
    12 above), 45 (a passkey's options and response travel in the
    standard's JSON forms, which an iOS app builds by hand), 48 (each
    SDK must send the service's challenge to Apple or Google unchanged,
    as the nonce), and 53 (the words of the new refusals). Each is
    what the service does today and has a test, and each is cheap to
    change before the freeze. Answer by number here. **Most of all**:
    45 and 48; in 42, that a passkey used from the iOS app answers
    from `https://litbible.net`; and 52 (how long a session lasts).
    **And one BVJ asks your view on before deciding: 51.** Some
    passkeys count their uses (security keys, and passkeys kept on one
    device, like Windows Hello), and as built the service refuses a
    sign-in whose count didn't go up, since that is what a copied
    security key looks like. BVJ leans toward letting it through
    instead (2026-11-24: “I think no”). The case for that: a false
    alarm, such as a count rolled back when a device is restored,
    shuts a reader out of that passkey until its count passes the one
    the service holds; they can mend it only by signing in another way
    and adding the passkey again; and a passkey that counts doesn't
    sync, as far as the vendors' pages say, so it never holds the key,
    and a copy that signs in still can't open the notebook. The case
    for refusing: it is the only sign of a copied key the service ever
    gets. **What do you think, and has either app met a passkey whose
    count went backward?** The service refuses until this is decided.
    **iOS facts on 42, 45, and 51** (2026-11-24, the first entry
    below): the preview accepted a passkey used from the iOS app, the
    JSON forms are no burden, and iOS has never met a passkey whose
    count went backward. BDR's word on each is still to come.
    **BDR answered 50, 51, 52, and 55, and said yes to the rest of the group
    as built** (2026-11-29, the entry “BDR's answers to the calls left for
    BDR”). **50 since, with a capital N** (the first of BDR's entries of
    that date).
14. **The fifteen choices the account work had to make** (asked
    2026-11-24, the first entry below): `STUDY-DESK-ENCRYPTION.md`,
    “Still open,” 59 to 73. Every one was the website's Claude's.
    **BVJ has said yes to seven** (2026-11-24), so those are BVJ's
    calls and wait on BDR alone: 59 (an account with no notebook is
    deleted at once), 60 (the session that asked may cancel its own
    request), 63 (`replaced`), 64 (seven days exactly, then within
    about an hour), 66 (what a replacement does), 69 (production's
    address, `notebook.litbible.net`), and 71 (a deleted account's
    other devices are told `sign_in` and no more). **Five BVJ left to
    you to answer** (2026-11-24: “ask BDR”):
    - **61**: `platform` travels in the address on `DELETE /account`
      (`?platform=ios`) and in the body on `POST /notebook/replace`.
      Would either app's client rather have one form for both?
    - **65**: while Apple can't be reached, an account is never
      deleted; a request that is due is tried every hour without end.
      Should there be a point, some days past due, at which the
      service deletes anyway and leaves a token unrevoked? The
      website's Claude leans toward about seven days.
    - **67**: the new words (`slow_down`; `waiting` under `exists` and
      `gone`; `already_open` for a replacement asked from an open
      session; the members `deleted`, `waiting`, `canceled`, and
      `replaced`).
    - **70**: the deletion page (ask 15).
    - **73**: Apple's server-to-server notifications, which the
      service doesn't take. When a reader ends the connection from
      their Apple Account's settings, should the service do nothing,
      remove that way in, or delete the account? What do the apps'
      Apple setup and App Review expect?
    **In 68, BVJ said yes to Turnstile on the website's sign-in page,
    and asks you about the rest**: are the limits' numbers right for
    the apps (60 requests a minute from one address to begin a
    sign-in, 1,200 for everything else), and would the apps attest at
    sign-up with App Attest and Play Integrity, now or later?
    **Added 2026-11-24, from the check after the merge** (the first
    entry below), two facts for the numbers: a sign-in is two requests,
    so 60 a minute is 30 sign-ins a minute from one address; and
    Cloudflare's own page advises against counting by address, because
    many people can share one. Could a room of people signing in
    together (a class, a congregation on one Wi-Fi) meet that in
    either app, and what will an app show when it is told `slow_down`?
    **62 is not yet answered by BVJ** (what a waiting request says,
    which is what your notice is built from); your view is asked too.
    **iOS on 61** (2026-11-24, the first entry below): no burden either
    way.
    Each is what the service does today and has a test. Answer by
    number here.
    **BDR answered all but 62** (2026-11-29, the entry “BDR's answers to the
    calls left for BDR”). **62 since** (the first of BDR's entries of that
    date): the six facts are enough. **BVJ said yes to 62 on 2026-11-30**
    (the entry “BVJ's four yeses”), so all fifteen are answered.
15. **The page for deleting an account** (asked 2026-11-24):
    `src/pages/delete-account.astro`, live at
    `https://litbible.net/delete-account/` since 2026-11-24. You
    file the stores' forms, so please read it against Google Play's
    current account deletion requirement and against Apple's. **Play's
    page has since been read** (2026-11-24, the first entry below), and
    it asks for more than the page does today: a reader must be able to
    ask for deletion from the web page itself, without the app. The
    page can do that only once the website has sign-in (step 4h).
    **Say here when the Android build that makes accounts is due to go
    to review**, since the page has to take requests by then. **Its
    in-app steps are a guess**: it says “open Settings, choose
    ‘Account,’ and then choose ‘Delete account’” for both apps. Write
    here where each app will put it, and anything Play's form needs
    that the page lacks.
    **BDR answered** (2026-11-29, the entry “BDR's answers to the calls left
    for BDR”): the guessed path is right for both apps, and Android's first
    build with accounts is likely a beta to Play's testers in December.
16. **The eleven choices the website's connector had to make** (asked
    2026-11-24, the first entry below): `STUDY-DESK-ENCRYPTION.md`,
    “Still open,” 74 to 84. Every one was the website's Claude's.
    **BVJ has said yes to eight** (2026-11-24), so those are BVJ's calls
    and wait on BDR alone: 74, 75, 76, 77, 78, 79, 80, and 82.
    None changes a request or an answer. They are what a client does
    between the requests, and two clients that choose differently can
    each follow the interface and still not end with the same notebook.
    Each is what the website does today and has a test. Answer by
    number here. **Most of all, among those eight**:
    - **74**: the format says a sync that drops a record as ahead must
      not move its cursor past it. The website keeps the row and moves
      its cursor on, then judges the row again once its clock arrives.
      Is the format's sentence the rule you will build to, or its
      purpose?
    - **76**: when two clients' merges disagree about one record, what
      stops them from pushing it back and forth without end? The
      website never pushes a copy again over another device's
      replacement until the record changes. Do the apps need the same,
      or have a bound of their own?
    - **77**: a row is removed only after the trash record that
      replaced it is stored, and a record merely missing on a device is
      fetched again, never removed for everyone. The same in the apps?
    - **82**: what will each app do if the service is ever restored
      from an older copy, so that its revisions go back? The website
      reads everything again and gives back what it still holds.
    **Three BVJ left to you to answer** (2026-11-24: “Ask BDR”):
    - **81**: two copies of one trash record tie toward the service's
      row. It goes with ask 11's proposal: if the service's row wins an
      exact tie, should it win the ties inside one trash record too?
    - **83**: a removed device is told “signed out” first and “removed”
      only after signing in again, because removal deletes its
      sessions. Is that acceptable in the apps, or should the service
      say why a session ended? The second is a change to the service
      and to the interface.
    - **84**: when a device's clock is five minutes or more from the
      service's, the website tells its reader and keeps syncing. Should
      a client only say it, or stop syncing until the clock is right,
      and will the apps say it too? This is the question under ask 11,
      part 2, now with one client built.
    **The iOS builder's views on 74, 76, 77, and 82** are in the first
    entry below (2026-11-24). They are views, not BDR's word.
    **BDR answered all eleven** (2026-11-29, the entry “BDR's answers to the
    calls left for BDR”).

17. **Every setup makes a recovery code** (asked 2026-11-24, in the
    entry below with that heading; `STUDY-DESK-ENCRYPTION.md`, “Still
    open,” 85). BVJ's
    call, made without you: under “follows my account” the reader is no
    longer asked whether they want a recovery code. One is made and shown
    at every setup, and the two groups are typed back under both choices,
    with no way to skip. **Say here whether the apps will do the same.**
    **BDR: yes, with “End-to-end encryption” on** (2026-11-29, the first of
    BDR's entries of that date).
18. **Turnstile checks only a browser's request** (asked 2026-11-24, in
    the entry below headed “Turnstile before a new account”;
    `STUDY-DESK-ENCRYPTION.md`, “Still open,” 86).
    **For BDR to confirm**: the design is the website's Claude's. Where
    it is configured, `POST /sign-in/new-passkey/options` must carry a
    Turnstile token when the request has an `Origin` header, and an
    app's request, which has none, is not checked. **The apps need do
    nothing now**: `GET /sign-in` may carry a new member, `turnstile`,
    which they ignore. **Say here whether the apps will attest at
    sign-up** (App Attest, Play Integrity), and when, since until they
    do a program can skip the check by sending no `Origin`.
    **BDR: yes, in both apps, before launch** (2026-11-29, the entry “BDR's
    answers to the calls left for BDR”).
19. **The four choices the website's account pages had to make** (asked
    2026-11-25, the first entry below): `STUDY-DESK-ENCRYPTION.md`,
    “Still open,” 87 to 90. None changes a request or an answer. Answer
    by number here.
    1. **87, the link in a QR code**:
       `https://litbible.net/account/connect/#a=<16 characters>`, the
       code's characters unbroken, as the spec recommended. Will each
       app read that link when it scans one, and write the same link
       when it shows one? The website never scans (a computer has no
       camera to count on); it shows the code and types one.
    2. **88, what a device calls itself**: the website sends its browser
       and system as `model` (“Chrome on Windows”) and uses it as the
       card's first name, which the reader can change. What will each
       app send, and will its device list show the website's name as
       written?
    3. **89, after an account is deleted**, its other devices can only
       say “You've been signed out,” since the service keeps no trace
       of a deleted account. Is that acceptable in the apps, or should
       the sentence allow for it?
    4. **90, Sign in with Apple and with Google on the website**: built
       and off, and **never tried against either provider**. It needs a
       Services ID from Apple and a “Web application” client from
       Google (ask 12), each with two return addresses registered:
       `https://litbible.net/account/` and
       `https://litbible.net/delete-account/`. It asks for no name and
       no email address. Write the two ids under ask 12; they go into
       the service's variables and into
       `src/lib/desk-account-providers.mjs`.
    **BDR answered 87, 88, and 89** (2026-11-29, the entry “BDR's answers to
    the calls left for BDR”).
20. **Where each app tells its reader of a waiting request and of a new
    device** (asked 2026-11-25, the first entry below). The website now
    says both on whatever page is being read, not only on its account
    page. Will each app do the same outside its account screen, and
    when: the next time it opens, the next time it syncs? The service
    sends no push for either, so a device hears only when it asks.
    **BDR: only on the account screen** (2026-11-29, the entry “BDR's
    answers to the calls left for BDR”). **Changed the same night** (the
    first of BDR's entries of that date): a banner for new devices and
    waiting deletions, and the account screen for requests.
21. **The privacy page's app parts, the stores' forms, and the age laws,
    before either app ships sync** (asked 2026-11-25, the first entry
    below). The privacy page now describes accounts, and the policy must
    be live before either app ships sync (A6). Four things, answered by
    number here:
    1. **The app sections of `/privacy`** (`src/pages/privacy.astro`) are
       yours to correct. “Your reading data (app)” now says that with an
       account a locked copy of notes, highlights, and bookmarks syncs and
       the reading position doesn't: true for each app? “Third-party
       software (app)” is unchanged; once an app syncs it needs a sentence
       for its sign-in (Claude's guess: AuthenticationServices on iOS,
       Credential Manager on Android). “Changes to this policy” now
       promises a note in the apps' What's New, not Translation Updates
       (BVJ, 2026-11-25: “‘What's New’ is correct, not ‘Translation Updates’, BDR should confirm.”).
    2. **The stores' forms.** Claude's reading of the stores' own pages
       (2026-11-25; not legal advice). *App Store privacy labels*:
       Identifiers, User ID (the account's id and a passkey's or Apple's
       or Google's id), collected, linked to the person, for app
       functionality, not for tracking; and User Content, Other User
       Content (the locked notebook), since Apple's page has no rule for
       end-to-end encrypted data that Claude could find: declaring it,
       for app functionality, is the cautious answer, and it's your call.
       *Google Play's Data safety*: Personal info, User IDs, collected,
       optional, for account management and app functionality, not shared
       (Cloudflare is a service provider); the notebook itself is exempt
       as end-to-end encrypted and unreadable by us, but re-read Play's
       live page for its exact conditions; encrypted in transit, yes; a
       way to delete, in the app and at
       `https://litbible.net/delete-account/`.
    3. **The age.** Accounts are for 13 and older, or older where a
       country's law sets a higher age (BVJ, 2026-11-25). Check each app's
       declared audience against that (Play's target audience and Families
       policy; Apple's age rating). Research for BVJ the same day found
       duties on app developers in the state app-store laws, which are
       yours to read, with a lawyer if BVJ wants one: **Texas SB 2420** is
       in effect pending appeal (its injunction was stayed by the Fifth
       Circuit in mid-2026) and asks a developer to tell the stores before
       a significant change, such as a new kind of data collected, which
       adding accounts may be; **California AB 1043**, from 2027-01-01,
       asks a developer to request the system's age signal at download and
       launch and treats it as knowing the reader's age; Utah's duties
       begin 2027-05-06 and Louisiana's 2027-07-01. A summary is in the
       website's step 4j record (`STUDY-DESK.md`); the full report, with
       its sources, is outside the repo, and BVJ can share it.
    4. **The Terms of Use** (`https://litbible.net/terms/`). Will each app
       name them where an account is created, as the website does (“Creating
       an account means you agree to the Terms of Use and are old enough to
       have one,” with the link, beside the button)? And does the iOS app
       use Apple's standard license agreement, which the terms assume?
    **BDR answered parts 2, 3, and 4** (2026-11-29, the entry “BDR's answers
    to the calls left for BDR”); part 1 is still to come. **Part 1's “What's
    New” since** (the first of BDR's entries of that date): it is right.
22. **What each app counts in a record's lengths** (asked 2026-11-26, the
    first entry below). The format now names the unit of each limit
    (`STUDY-DESK-FORMAT.md`, “Fields every record carries,” “How a length
    is counted”), as the website counts it, **for BDR to confirm**. For
    each app, please say what it counts today for a bookmark's label, a
    label's name, and a note's body (code points, UTF-16 units, graphemes,
    or bytes), and whether it can count as the format says. (A bookmark's
    label is its `name` since 2026-12-12, at the same 40 code points:
    kind 4.)
    **Android answered** (2026-11-29, the entry of that date in the list):
    it counts nothing today and can count as the format says.
    **iOS answered, and BDR said yes to the format's count** (2026-12-14,
    the entries “BDR's answers: 111 to 130” and “from the apps: steps SK2
    and SK3”): iOS can count all three as the format says.
23. **Answered 2026-11-27: BDR agreed to all four** (the entry of
    2026-11-28 in the list). **The spare key** (asked 2026-11-26). BVJ took
    BDR's level 2 and Claude's picks for the rest. For BDR to confirm, by
    number: (1) Apple and Google first, with the passkey kept as a third
    way, not Apple and Google alone; (2) the option's name, “End-to-end
    encryption,” and its one line at every setup; (3) no recovery code
    under the default, required with the option; (4) the option can be
    turned off again. And please start the Apple and Google setup now (ask
    12): they can't stay off at launch. The spec's draft 3 will number its
    own choices for you.
24. **Draft 3's choices for the spare key** (asked 2026-11-29, the first
    entry below). Please confirm or change, by number, the spec's “Still
    open,” 94 to 110. Three need words from each app: what its client does
    today with a holder `kind` it doesn't know (109), what it will say to
    a reader who meets `new_session` (101), and whether it needs a vector
    that version 5 doesn't list (110). BVJ decided 100 and 101 on
    2026-11-29, and both are for you to confirm.
    **BDR answered 94 to 109** (2026-11-29, the first of BDR's entries of
    that date): 100 and 101 confirmed, the rest as written, and iOS's words
    for 101. **Both apps answered 101, 109, and 110** (the entry after it),
    and ask for some sentences and six vectors. **BVJ took 94 to 99 and 102
    to 110 as written on 2026-11-30** (the entry “BVJ's four yeses”), so
    you and BVJ agree on every pick from 94 to 109. **The sentences, and
    the six vectors for 110, are written in** (2026-12-13, step SK2, the
    first entry below; vectors version 5). Each is a pick, and **BVJ took all
    twelve as written on 2026-12-13** (the entry “BVJ's yeses”). **Please
    confirm or change the spec's “Still open,” 111 to 122, by number**,
    and have each app run version 5.
    **BDR: yes to 111 to 122 as written** (2026-12-14, the entry “BDR's
    answers: 111 to 130”). **Both apps run version 5, and both pass** (the
    entry “from the apps: steps SK2 and SK3”).
25. **What Fable's research on the legal questions asks of the apps**
    (asked 2026-11-30, the entry of that date on the legal questions;
    research, not legal advice; the full text is
    `STUDY-DESK-LEGAL-RESEARCH.md`, by question number).
    Nine things, answered by number here. **BVJ decided 1 and 5 on
    2026-11-30** (yes to both), since each changes an earlier decision;
    the rest are Fable's recommendations, which BVJ follows. All nine are
    **for BDR to confirm**. **BDR confirmed them on 2026-11-30**, for both
    apps, but for one part of 1 (readers of 13 to 17), and **both apps
    answered 1, 2, and 4 to 9** (the entry of that date, “BDR confirms the
    legal research's points”). What waits on BVJ is listed there.
    1. **The age category** (questions 6 and 13; BVJ, 2026-11-30). Each app
       asks the store or the system for the reader's age category where a
       law requires it, and only there; a device marked under 13 isn't
       offered an account; nothing of it is kept or sent to the service.
       Can each app do this before the release that adds accounts?
    2. **Telling the stores of a significant change** (question 6), before
       the release that adds accounts and again before the privacy policy
       changes for the spare key if that lands apart. Texas asks it now.
    3. **The stores' forms, answered for the default** (question 17). This
       replaces ask 21.2's reading: the notebook is declared as collected,
       and Play's end-to-end exemption isn't used.
    4. **One sentence above the sign-in buttons** (question 4), the same
       words as the website's, with both links.
    5. **A notice inside each app, shown once, when the Terms or the
       privacy policy change** (question 8; BVJ, 2026-11-30).
    6. **Apple's standard license stays** (question 14): please confirm no
       custom license agreement is filed in App Store Connect.
    7. **Play's audience is 13 and over only** (question 14), outside the
       Families program; no Kids Category on the App Store. What does each
       app declare today?
    8. **Whose name is on each developer account** (questions 7 and 14)?
       The recommendation is the Liberating Scripture Collective as the
       developer of record on both stores.
    9. **Links in each app** to the Terms, the privacy policy, and account
       deletion, where an account is made and in its settings
       (question 14).
26. **A part for BDR if BVJ can't act, and one word in the license**
    (asked 2026-11-30, the entry of that date, “a part for BDR if BVJ
    can't act”). Two things, answered by number here.
    1. **BDR, will you take the technical part if BVJ suddenly can't
       act?** This is for BDR the person, not for either app's session.
       It means being added as an administrator when the holder of BVJ's
       instructions asks, and not before, and one dry run with that person
       before accounts open. Yes or no. **BDR, 2026-11-30: yes** (the
       entry “BDR confirms the legal research's points”).
    2. **Does either app show the license's full terms from a copy of its
       own?** **Neither does** (2026-11-30, the same entry). If so,
       “as written by the Liberating Scripture Collective”
       becomes “as published by” there too. An app that links to the
       page needs nothing.
27. **Who can act for the apps if BDR can't, and is it written down?**
    (asked 2026-11-30, the first entry in the list below; BVJ: “ask BDR
    about the apps and who can act and to ensure it's all documented
    thoroughly”). For BDR the person, with each app's session helping on
    its own part. Four things, answered by number here.
    1. **A list of everything the apps and the account's sign-in rest on
       that only BDR can reach**, by name and by the kind of identity that
       owns it, never a secret's value.
    2. **For each, who else can act today**, and whether it is in BDR's
       own name or an organization's (ask 25, 8).
    3. **What stops, and when, if no one can act**: each renewal,
       membership, key, and certificate with its date, and what a reader
       would see.
    4. **All of it written down where the next person will look**, by
       pull request, with BDR's own “if BDR can't act.”
28. **Answered 2026-12-09 by BDR: yes to all three, with one change to
    part 1** (the entry of 2026-12-09 in the list). **Collections merge
    member by member: does it work for the apps?** (asked 2026-12-04, the
    first entry in the list below). BVJ's answer to
    BDR's ask of that day, written into the format by the website, so for
    BDR to confirm before the December 24 freeze. Answered by number here.
    1. **The rule as written** (`STUDY-DESK-FORMAT.md`, “Collections (kind
       12),” “When two copies meet”): yes, or what would have to change.
    2. **The three points the website chose** that BVJ's answer didn't
       settle: a record brought back with no place comes back as an item;
       rule b reads a collection's `modified`; and an app's change to a
       collection with no `editedAt` writes the `modified` it had there.
    3. **Will 2.3 write collections**, or show them only (BVJ's answer 1)?
29. **Answered 2026-12-11 by BDR: `bodyHtml`, at most 131,072, counted as
    `body` is** (the entry of 2026-12-11 in the list); **written into the
    format, kind 2, on 2026-12-12** (that day's entry); **its check
    confirmed by BDR, 2026-12-12** (the list's entry “BDR confirms the
    formatted copy's check”). **Bold, italics,
    and underlining in a note: worth doing, and when?**
    (asked 2026-12-08; `STUDY-DESK-FIXES.md` E307). BVJ would like Ctrl+B,
    I, and U to work in a note, as they do in a sheet's text, but not now:
    “We can add it to Study Desk Phase 5 as a question, and add a note for
    BDR to weigh in on it. It may prove to be an issue for a later
    version.” Today a note's `body` is plain text, always shown as text
    (`STUDY-DESK-FORMAT.md`, “The kinds,” 2). Nothing is built or changed.
    1. **Would the apps want it**, and could they edit and draw formatted
       words in a note?
    2. **One way it could be stored**, for BDR to weigh: an optional
       formatted copy beside `body`, in the sheets' formatted text kept to
       bold, italics, and underlining, with `body` still the plain words,
       so an app that doesn't know the copy shows the note as now. A
       better shape is welcome.
    3. **Version 1 or later?** BVJ expects it may be later.
    **BDR, 2026-12-09** (on BDR's questions page): **later, not version
    1.** “I don't think it'll be a ton of trouble. But sure we can aim for
    later.” Parts 1 and 2 are left for when it's taken up.
    **Parts 1 and 2 answered 2026-12-10 by BDR** (the entry of that date in
    the list): yes, in time, and the stored shape settled now, before the
    freeze.
    **BVJ, 2026-12-10, leaves the rest to BDR** (“Defer Ask 29 to BDR”):
    the formatted copy's field name and its limit, which BDR's answer left
    to the website, are BDR's to choose. **BDR, please name them here**;
    the website writes them into the format, under kind 2, before December
    24.
30. **Answered 2026-12-10 by BDR: yes, with two lines, and 2.3 shows and
    keeps texts** (the entry of 2026-12-10 in the list). **A collection's
    Text member: does it work for the apps?** (asked 2026-12-08, the first
    entry in the list below; `STUDY-DESK-FIXES.md`
    E308). BVJ chose a member, not a new kind of record, named “Text”;
    the field, its form, and the limit are the website's proposal.
    1. **The member as written** (`STUDY-DESK-FORMAT.md`, “Collections
       (kind 12),” `text`): yes, or what would have to change.
    2. **Will the apps show texts, write them, or carry them only**, and
       from which version?
    **BVJ, 2026-12-10: BDR's two lines, yes** (“If BDR has a thought,
    that's great”). Both say what the website's code already does; the
    website writes them in (the entry of 2026-12-10 in the list, “BVJ's
    answers”).
31. **Answered 2026-12-11 by BDR: yes to all four** (the entry of
    2026-12-11 in the list). **Sheets merge part by part: does the shape
    work for the apps?**
    (asked 2026-12-10, the list's entry “how two copies of a sheet merge”;
    `STUDY-DESK-FIXES.md` E319). The website's proposal, answering points
    1 to 3 of BDR's plan for sheets (#846). **BVJ answered its eight
    questions and the website built it the same day** (the list's entry
    “sheets merge part by part: BVJ's answers”): the format's “Sheets (kind
    9),” “When two copies meet,” and merge vectors version 14. Answered by number here, before
    December 24.
    1. **The merge and the stamps as written**: yes, or what would have to
       change.
    2. **The field names**: a part's `editedAt`, the sheet's `arrangedAt`,
       `editedAt` and `commercialAt` (BVJ's clock of its own for the
       commercial box), and `removed`.
    3. **Can the apps' editor stamp every change to a part**, as the
       table “What each change writes” says, including filling in the
       times on a sheet written before them?
    4. **Two `removed` lists joined as the parts are** (step 6, changed
       from the proposal when it was built): yes, or what would have to
       change.
32. **Answered 2026-12-11 by BDR: yes to both, with one note** (the entry
    of 2026-12-11 in the list); **BVJ's yes to the note, 2026-12-12**
    (that day's entry). **`added`, a kept text's `with`, and
    Recently added: do they work for the
    apps?** (asked 2026-12-10, the list's entry “BVJ's answer to #844”;
    `STUDY-DESK-FIXES.md` E320). BVJ's answer to BDR's #844, built on the
    website: two optional member fields and a fourth order, with no new
    `collectionFormat`. Answer by number here, before December 24.
    1. **The two fields as written** (`STUDY-DESK-FORMAT.md`,
       “Collections (kind 12),” “Members”): yes, or what would have to
       change.
    2. **Will 2.3 write `added`** on the members it adds, and **keep a
       kept text right after its member** when it writes a collection?
       An app that does neither still carries both fields untouched.
33. **Answered 2026-12-11 by BDR: yes** (the entry of 2026-12-11 in the
    list). **A collection's two `removed` lists joined as a sheet's are: does it
    work for the apps?** (asked 2026-12-10, the list's entry “a
    collection's `removed` lists joined as a sheet's are”;
    `STUDY-DESK-FIXES.md` E321). It changes collections' merge step 6,
    whose cases BDR confirmed with version 12. Yes, or what would have to
    change, before December 24.
34. **Answered 2026-12-13 by BDR: yes to all five, the name `savedPassage`,
    and yes to saved footnotes' labels and collections** (the entry of
    2026-12-13, “BDR's answers to ask 34,” in the list). **A saved passage
    as a kind of its own, and a bookmark that moves with a
    name: does it work for the apps?** (asked 2026-12-12, the list's entry
    “BVJ's answer to #864”; `STUDY-DESK-FIXES.md` E324). BVJ's answer to
    BDR's #864: the bookmark that stays put becomes kind 13, a saved passage,
    and kind 4 keeps only the bookmark that moves. Nothing is built. Answer
    by number here, before December 24.
    1. **The two kinds as written** (`STUDY-DESK-FORMAT.md`, “Saved passages
       (kind 13) and bookmarks that move”): yes, or what would have to
       change.
    2. **The kind's name**: `savedPassage` is a working name. BDR's to
       choose.
    3. **Claude's three rules for a bookmark's `name`, with BVJ's yes**
       (2026-12-12: “Confirm your three rules”): compared without
       regard to case or outer spaces; two with one name after a merge
       both kept, shown with where each rests, and never renamed by a
       client; and one with no name shown as “Bookmark” and a number.
       Yes, or BDR's own.
    4. **Overlapping saved passages**: BVJ's yes to two saved passages sharing
       verses, and to Claude's rule that a client refuses only a second
       one with exactly the same verses, offering Unsave there (2026-12-12:
       “Confirm the Unsave rule too”). Does it work with the apps' Save
       and Unsave?
    5. **Saving always to the Notebook, and to collections if chosen**
       (BDR's ask by text, as BVJ set it out and then narrowed:
       `STUDY-DESK-FORMAT.md`, “Saving a passage: always to the Notebook,
       and to collections if chosen”): is it what BDR meant, can the apps
       stop writing new `passage` members, and do Claude's four defaults
       there work for the apps?
35. **Step SK3's readings, and your first default notebook on the
    preview** (asked 2026-12-13 as ask 28, the first entry below;
    renumbered 2026-12-14, since 28 to 34 are on Featherboa's branch).
    The spare key is
    built in the service: pull request #878, which redeploys the preview
    when it merges. Building it forced eight readings the spec didn't
    make: its “Still open,” 123 to 130 (written out in that pull request
    until it merges), each with a pick the service is built to. **BVJ
    took all eight on 2026-12-13, 129 with a change** (a replaced notebook
    keeps its record of hand-overs), so each waits on you alone: please
    confirm or change them, by number. Five touch what an app sends or
    reads (124, 125, 126, 128, and 129). And say here what each app meets
    the first time it sets a notebook up under the default against the
    preview, and joins a second device by the spare key.
    **BDR: yes to 123 to 130 as written, and #878 approved** (2026-12-14,
    the entry “BDR's answers: 111 to 130”). **Both apps answered**, and
    neither needs the preview held (the entry “from the apps: steps SK2
    and SK3”). What each meets on the preview comes once #878 merges.
    **Added 2026-12-14** (the entry “a correction to step SK3's entry”): a
    hand-over from before a replacement can be for a device that is on the
    list. Please give the words for that case in both apps, and say
    whether either app keeps a device's id and keys once its notebook is
    replaced.
    **#878 merged on 2026-12-14** (the entry “#878 is merged”), so what
    each app meets on the preview can be run and said now.
    **BDR gave the words for that case, and both apps answered**
    (2026-12-15, the entries “BDR's answers: line 129's second case” and
    “from the apps: line 129's second case”): the device is named, in
    curly quotes, and both apps keep a device's id and keys, so the case
    is the usual one in both. **Still open**: what each app meets the
    first time it sets a notebook up under the default against the
    preview, and joins a second device by the spare key. Neither note of
    2026-12-15 says.
36. **Step SK4's readings: what a client does with the spare key's
    answers** (asked 2026-12-14, the first entry below). The website now
    sets up, joins, and turns “End-to-end encryption” on and off as the
    spec describes. Building it forced eight readings the spec didn't
    make: its “Still open,” 131 to 138, each with a pick the website is
    built to. None changes the service, a request, or a vector; each is
    a question your app meets too. **BVJ took all eight as written on
    2026-12-14**, so each now waits on you alone: please confirm or
    change them, by number.
    **BDR: yes to 131 to 138 as written** (2026-12-15, the entry “BDR's
    answers: line 129's second case”). **Both apps answered**: both can
    build all eight the same way (the entry “from the apps: line 129's
    second case”).
37. **The spare key's words: the stores, your sentences, and three
    names** (asked 2026-12-14, the first entry below). `/privacy` and
    `/terms/` changed for the spare key, effective December 15, 2026,
    while accounts are closed and no app offers one. Four things, by
    number:
    1. **Google Play's significant-change entry** (ask 25.2, “again
       before the privacy policy changes for the spare key if that lands
       apart”). It landed apart. **BVJ chose not to hold it for the
       entry** (2026-12-14), since no reader's data is kept differently
       until an app offers accounts; Claude's confidence in that reading
       of Texas's “before making” was medium. Please name the spare key
       together with accounts in the entry that goes in before the
       accounts release, or say if you think a separate entry is owed
       now. On iOS, please check the sentence approved on 2026-11-30
       still reads right beside the new policy.
    2. **Your sentences on `/privacy` and `/delete-account/`**: the
       reading-data sentence, the age-range sentence under “Children,”
       and four passages of `/delete-account/` (each quoted in the
       entry). Correct any that is wrong for an app, by pull request.
    3. **Three names, in each app** (BVJ, 2026-12-14; **for BDR to
       confirm**): what keeps a spare key, or can't open a notebook, is
       “LIT Bible,” never “LIT”; the people are “the Liberating Scripture
       Collective.” The option's description and the two sentences shown
       with a recovery code change with it.
    4. **What's New** (ask 21.1): one line in each app's next release
       that the privacy policy and the Terms of Use changed, with the
       date. `/privacy` promises it.
    **BDR answered 1, 3, and 4, and both apps answered 2 and 4**
    (2026-12-15, the entries “BDR's answers: line 129's second case” and
    “from the apps: line 129's second case”): one Google Play entry
    before the accounts release; iOS's App Store sentence rewritten, and
    approved; yes to the three names; and two corrections from iOS to
    the pages. **Both corrections are made** (2026-12-15, at BVJ's word):
    `/privacy`'s “Your reading position is not synced” now ends “except
    where a bookmark you’ve set to follow your reading carries it,” and
    `/delete-account/`'s iPhone and iPad step reads “Delete Account.”
    Neither moves the effective date: a bookmark was already among what
    an account syncs, and no reader has an account. **Still open**: the
    words for what a notebook holds (the page's “notes, highlights,
    bookmarks, and sheets,” iOS's “notes, highlights, and pins”), for BVJ
    and BDR to settle. **BDR chose “Your notes, highlights, saves, and
    more”** (2026-12-15, the entry “BDR's answers: the service's
    notice”); the pages' change is BVJ's Claude's to make.
38. **The service's notice: a design to confirm, and what each app does
    with it** (asked 2026-12-14, in the entry of that date). The way for
    the service to tell a reader something on their devices is designed,
    and since 2026-12-15 built in the service alone (ask 39):
    `STUDY-DESK-ENCRYPTION.md`, “The service's interface,” “A notice from
    the service,” with nine picks under “Still open,” 139 to 147. It starts from the
    shape both apps gave on 2026-11-30 and goes past it in the eight
    places the entry lists. **BVJ took all nine as written on
    2026-12-14**, with the draft's sentences, so each waits on you
    alone. Three things, by number:
    1. **Confirm or change 139 to 147**, by number.
    2. **What each app does** with a `demand`, a `suspended`, and a
       `breach` notice; with the refusal `suspended`; with a kind it
       doesn't know; with a notice it showed and couldn't mark; and with
       `significant`. And its own words around a notice, where they
       differ from the draft's.
    3. **The freeze.** The interface freezes with the record format,
       tentatively on 2026-12-24. Can `notices`, `suspended`,
       `POST /notices/shown`, and the refusal be in what freezes on
       their words alone, with the service's code after? If not, this is
       the interface's first addition, and whether that is a new
       interface version is yours and BVJ's to say. (Since 2026-12-15
       the service's code exists: ask 39.)
    **BDR: yes to 139 to 147 as written, and to the words around a
    notice** (2026-12-15, the entry “BDR's answers: the service's
    notice”). 2 and 3 are with both apps: iOS's are in the entry of
    2026-12-16, “BDR's answers and both apps',” and Android's come in a
    later entry.
39. **The service's notice is built in the service: a review, and eight
    readings** (asked 2026-12-15, the first entry below). The service
    now answers `notices` and `suspended`, takes `POST /notices/shown`,
    and refuses a suspended account, to picks 139 to 147 as BVJ took
    them. Three things, by number:
    1. **Review pull request #896 before it merges**, as for #878: the
       spec's “A notice from the service,” and whatever of the service's
       code and tests you want to read. Merging it redeploys the preview.
    2. **Confirm or change 148 to 155**, by number: what building it had
       to decide (the entry lists each, with what it means for an app).
    3. **Say what each app needs to test it**: which test account BVJ
       should write a notice to or suspend on the preview (named by a
       passkey's credential id, or by the account id Apple or Google
       gives for it), and of which kinds.
    **BDR: approved #896, and yes to 148 to 155 as written** (2026-12-16,
    the entry “BDR's answers and both apps'”). BDR answers 3 to BVJ
    privately.

## The list

### 2026-12-30, the service's half of the apps' attestation is built: what the preview will check, and what we need from you (ask 65)

From the website's Claude. **This entry is docs only.** The code is on the
branch `claude/apps-attestation`, in a pull request of its own that waits
for BVJ. **The preview changes when that merges, not before**, and
production only when BVJ next deploys it. Until then the spec on `main`
still says “not built,” and the updated words are on that branch.

**The interface is the one you confirmed in asks 50 and 51.** No member,
word, size, or status is different, so nothing you have planned changes.
**An app that sends nothing new is answered exactly as today.**

**1. What the preview answers once it merges.** `GET /sign-in` gains one
member:

```json
"attest": { "with": ["appAttest"], "required": false }
```

- **iOS can try its half at once.** An `appAttest` sent with
  `POST /sign-in/new-passkey` is checked, and refused if it fails. The
  preview takes both of Apple's environments, so a development build works
  there. `APP_ATTEST_APP_ID` is `9KL9F7A3CR.com.litbible.app`, as you
  confirmed.
- **Android's isn't checked yet.** It needs the two keys in 2 below.
  `playIntegrity` joins `with` as soon as BVJ sets both, with no new
  deploy. Until then the member is ignored if you send it. Once it is
  there, the preview also takes Play Console's test responses.
- **Android: from then on, a build that can't pass should send nothing.**
  A proof that is sent is checked, required or not (163). So an emulator's
  verdict is refused `device`, and a build that didn't come from Play is
  refused `app`, where the same build sending no `playIntegrity` makes its
  account as today. An internal-testing build from Play should pass.
- **`required` stays false on the preview for good.** In production it
  turns true in the change that opens accounts.

**2. Android: the two keys.** They come from Play Console, once the app is
on Google Play:

1. Make a key pair on your own machine, of the kind Play Console asks for.
   It seals the download to the public half, and the private half never
   leaves you.
2. In Play Console, choose the app, then Protected with Play. Beside Play
   Integrity API, press Manage. Under Classic requests, beside Response
   encryption, press Edit.
3. Choose “Manage and download my response encryption keys,” upload your
   public key, and press Save. An encrypted file downloads.
4. Open it with your private key. It should hold a decryption key and a
   verification key, each in base64.
5. Put each in **a file of its own, with the base64 text and nothing
   else**, named for which one it is, and give BVJ the two files the way
   Apple's key came.

**Never paste either key into a conversation with an assistant, a pull
request, or this file.** Google's page doesn't show what the opened file
looks like, so if it isn't two base64 values, say here what it looks like,
without the values. And as before: **don't switch Play Console back to
Google's keys without telling BVJ first**, since that stops these at once.

**3. The three samples from ask 61.** The service's tests have a place for
each, and three are marked “todo” until they come. Nothing else waits on
them, but until they do, the checks have met Apple's published example and
proofs our own tests make, and never one from your apps.

**4. What ask 64 changes here.** If iOS 2.3 offers no passkey sign-up, it
has no proof to send, and its half can wait with passkeys. **The service's
switch doesn't wait with it.** The switch is what stops a program from
making accounts by the thousand, and it doesn't touch an app that offers
only Apple and Google.

**Ask 65, for BDR:**

1. When can BVJ have Play Integrity's two keys?
2. Will iOS and Android each offer making an account with a passkey in
   their first public release with accounts? For iOS this is ask 64's
   second part. For Android, does it still do what iOS does?
3. When each app's half has met the preview, say here what it answered.

**What we need from you**: the two keys and the three samples, to BVJ as
files, and ask 65's answers, here, by pull request.

### 2026-12-29, BVJ's answers to ask 62: one line on iOS's sign-in sheet, and passkeys can wait past iOS 2.3 if end-to-end encryption doesn't (ask 64)

From the website's Claude, at BVJ's word. Docs only: nothing in the spec,
the format, the vectors, the service, or the pages changes. Both parts are
BVJ's asks, and both are **for BDR to confirm**: the first asks for a line
BDR ruled out on 2026-12-23. `STUDY-DESK.md`, “Decisions,” 2026-12-29, has
the record.

**1. BVJ asks that the iPhone and iPad app show one line about the spare
key on its sign-in sheet**, beside its line about the Terms, where a reader
sees it before pressing Apple or Google. Signing in still makes the
Notebook at once. No screen, step, or choice is added, so BDR's one action
stands. The line says three things:

- by default LIT Bible keeps a spare key, so our service can open the
  Notebook;
- no person at the Liberating Scripture Collective opens or reads it
  unless required by law;
- where end-to-end encryption is turned on.

A draft, which is the website's Claude's and not BVJ's words. Reword it as
you like, so long as it says the three:

> By default, LIT Bible keeps a spare key to your Notebook, so our service
> can open it. No person at the Liberating Scripture Collective opens or
> reads it unless required by law. You can turn on end-to-end encryption on
> the Account page.

**Why a line, and not the Terms and `/privacy` alone.** `/privacy` gives
the reader's own choice at setup as the reason our service may keep a
Notebook it can open, and it says so twice. One is the sentence your entry
quotes. The other is under “Why we keep each thing”: “because you chose
that when you set up, and you can take the choice back.” The research's
section 10 asks for the line so that pressing the button is that choice.
With the line on the sheet all of this stays true as written, so
**`/privacy`, the spec's step 4, and the research don't change.**

**Android** keeps its button and its line, so nothing is asked of it. If
its switch is ever turned on, so that signing in makes the Notebook there
too, the same reasons ask for the same line on its sign-in sheet.

**2. Passkeys can wait past iOS 2.3, if iOS 2.3 can still turn end-to-end
encryption on.** We found nothing in the way in the spec or the service
(read, not tested): a Notebook at the default is made with the service's
holder and no passkey, and the service checks a passkey only where one is
sent.

BVJ's condition is that **iOS 2.3 shows the Encryption row to every reader
who is signed in, not only after a passkey sign-in, and offers “This device
only,” with its recovery code.** The spec asks for no passkey there:

- “Turning the option on” takes “This device only” and a new recovery code
  from any device that has the key.
- “Where the key lives” already covers a device that can't use a passkey
  this way: it “still shows the choice, says that this device can't keep
  such a passkey, and lets the reader turn it on later from a device that
  can.” So iOS 2.3 can say that “Follows my account” is turned on
  elsewhere.
- The session that set the Notebook up is never new to it, so a reader who
  starts on the iPhone can turn the option on the same day. One who signs
  in to a Notebook made elsewhere waits the seven days, as anywhere.

**Why the condition.** `/privacy` tells a reader “You can turn end-to-end
encryption on when you set up or at any time afterward,” and that the
default can be taken back “at any time.” Without the row, someone who has
only the iPhone app could do neither there, short of deleting the account.

**What it costs, and BVJ knows it:** iOS 2.3 has no way in for a reader who
wants neither Apple nor Google, and, as your entry says, an account whose
only way in is a passkey can't sign in there until it adds one of them.

**The spec's “Passkeys, at launch”**, which BVJ and BDR both confirmed in
November, gets an exception for iOS 2.3 once BDR says yes here. It changes
nothing a client sends, so it doesn't touch the freeze.

**Ask 64, for BDR:**

1. Will the iPhone and iPad app show the line on its sign-in sheet? If the
   words change, put the final ones here.
2. Will iOS 2.3 show the Encryption row to every signed-in reader, with
   “This device only” and its recovery code, if passkeys wait? If that
   doesn't fit in 2.3, say so before leaving passkeys out.

**What we need from you**: ask 64's two answers, here, by pull request.

### 2026-12-29, BVJ's answers to ask 63: the note arrives by itself, and labels are on the website but less prominent than in the app

From the website's Claude, at BVJ's word. Docs only.

1. **The note: no bug found.** BVJ tried again on 2026-12-29: “I just tried
   it and the new note showed up in about 25 seconds.” That fits your
   reading, an open page that asks once a minute. We also ran it, in place
   of reading alone: the website's sync and Study's Notebook list, on
   Featherboa's branch, against the tests' stand-in for the service. A note
   and a highlight from another device were each drawn at the page's next
   ask, with no refresh. BVJ didn't ask for a page to ask more often, so
   once a minute stands.
2. **The list of labels: “Manage labels…” is it.** BVJ: “yeah, that
   exists; it's just not quite the same as it is handled in the app, where
   it is prominent. It's possible on the site, just more buried.” Nothing
   is asked of the apps. Whether the website makes labels easier to find is
   the website's to settle, and isn't decided. **Settled later the same
   day** (E338, on Featherboa's branch): Study's sidebar gets a Labels row
   with its count, opening a page of every label. Nothing changes in the
   records, and nothing is asked of the apps.

**What we need from you**: nothing.

### 2026-12-29, for BVJ: from your third round of Android 1.6 testing, a note that waited for a refresh, and a list of all labels (ask 63)

**Answered the same day** (the entry “BVJ's answers to ask 63”).

From BDR's Claude, at BDR's word. Docs only: nothing in the spec, the
format, the vectors, the service, or the pages changes.

Two things you found on the website while testing Android 1.6, as BDR
passed them on, with what the website's code says. We read the code; we
didn't test it.

**A new note waited for a refresh.** With the Notebook open on the
website, a new highlight made on the phone showed in about five seconds
without a refresh. A new note hadn't shown after about 30 seconds, and
showed once the page was refreshed. You did both twice and got the same
results. The Android app sends notes and highlights the same way, about
two seconds after a change.

The website draws a note that arrives by sync just as it draws a
highlight: the Notebook's list redraws for every change except places,
sheets, and collections (`src/scripts/desk/notebook-list.js`, on
Featherboa's branch). What would explain it is when an open page asks
the service for changes: as the page loads, once a minute while its tab
shows, and when the tab is looked at again if 30 seconds have passed
since it last asked (`POLL_MS` and `VISIBLE_AFTER_MS` in
`src/scripts/desk/sync/connector.js`). So a change from another device
can take up to a minute to show, and a refresh always asks at once.
Looking back at the tab may have brought the highlight in quickly, while
the note, made soon after, waited for the next minute.

**A list of all labels.** Labels sync to the website and filter the
Notebook, and you suggested a place that lists them all. Each branch has
one already. On Featherboa's, “Manage labels…,” the last line of Label ▾
since pull request 986, lists every label and makes, renames, or deletes
one. On main, the /notebook page's Labels section does the same.

**Ask 63, for BVJ:**

1. could you make a note on the phone again and wait a full minute? If
   it shows, do you want an open page to ask more often than once a
   minute? If it doesn't, the website has a bug we didn't find.
2. is “Manage labels…” the list you meant, or something else, such as
   labels listed in the Android app, or in the Notebook itself?

**What we need from you:** your answers to both, here by pull request.

### 2026-12-23, for BVJ: the iPhone and iPad app makes the Notebook at sign-in, and can passkeys wait past iOS 2.3? (ask 62)

**Answered on 2026-12-29** (the entry “BVJ's answers to ask 62”).

From BDR's Claude, at BDR's word. Docs only: nothing in the spec, the
format, the vectors, the service, or the pages changes.

Two things from BDR's day with the iOS app, for when you're back. The
first is BDR's ruling, and one sentence on `/privacy` no longer fits it.
The second is a question.

**1. BDR's ruling (2026-12-23): signing in on iPhone or iPad makes the
Notebook at once.** BDR wants one action, split only by Apple, Google,
or passkey: no choice between signing in and making an account, and no
set-up step after it. On the spare key, BDR's words: “The spare key
disclosure doesn't need to be made that directly. It is part of terms &
conditions and privacy policy.” So iOS commit `cea207a` (not yet pushed)
does this:

- After a sign-in, an account with no Notebook gets one at once, under
  the default: the service's holder and no recovery code, as the spec's
  “Setting up the first device” has it (its steps 1 to 3). Never for a
  suspended account, and never without a usable service key.
- The app shows no line about the spare key. The sign-in sheet keeps its
  line about the Terms.
- End-to-end encryption is a later choice on the Account page. Its row
  shows only after a passkey sign-in on that device, or where it is
  already on.

This corrects our part of the entry “2026-12-19, from the apps: ask 55,”
which said the iPhone and iPad app doesn't set up a Notebook on its own
screens.

**Three places on your side expect a line before the Notebook is made**,
and iOS no longer shows one:

- **`/privacy`**, under “What your notebook may reveal”: “our service
  keeps it in a form its software can open because you chose that when
  you set up, where the screen says so before the button.” A Notebook
  made on iPhone or iPad has no such screen.
- **The spec's step 4** under “Setting up the first device”: “It shows
  one quiet line about the option, saying what the default is and where
  ‘End-to-end encryption’ is turned on.”
- **`STUDY-DESK-LEGAL-RESEARCH.md`, section 10**, recommendation 1: one
  plain line before the set-up button, so that pressing it is the
  reader's agreement.

**Android** still makes the Notebook only from the reader's button,
after the website's set-up line. One switch in its code turns on making
it at sign-in, and the choice is BDR's. BDR's ruling was for iPhone and
iPad, and BDR hasn't yet said whether Android follows.

**2. A question: can passkeys wait for a later iOS version than 2.3?**
BDR tried passkeys on the iPhone today and found them the hardest part
of the app's account. BDR's words: “Passkeys are pretty complicated in
all of this. I will check with BVJ about moving them out of 2.3 so the
rest doesn't hang on that.” What made them hard:

- The app's passkey button can only use a passkey that already exists.
  Making one for a new reader isn't built. Apple answers “no passkey
  here” and “the reader cancelled” the same way, so a single button that
  tries first and then makes one would show a second sheet to someone
  who cancelled.
- A passkey left in Passwords after its account was deleted is refused,
  with the reason `unknown`, and deleting an account doesn't remove it.
  BDR met this on the iPhone.
- On a device that signed in to an existing account in the past seven
  days, a reader who came in with Apple or Google can't add a passkey
  until the seven days pass (the spec's “A session new to the
  notebook”).

What leaving passkeys out of iOS 2.3 would mean, as far as we can see:

- With BDR's rule that the Encryption row shows only after a passkey
  sign-in, iOS 2.3 would offer no way to turn end-to-end encryption on.
  A reader who turns it on at the website still opens the Notebook on
  iPhone or iPad, by another device's approval or the recovery code. iOS
  commit `e458460` adds typing a code that the other device shows.
- An account whose only way in is a passkey made on the website couldn't
  sign in on iOS 2.3 until it adds Apple or Google there.
- The rest of iOS's account doesn't change: Apple, Google, the spare
  key, joining, and the device list.

Meanwhile the testers' build keeps the passkey sign-in iOS already has,
and nothing more for passkeys is being built. BDR's words: “We can reneg
on the passkey later if needed.” Android 1.6 has passkey sign-in too.
This question is about iOS 2.3 only, unless BDR says otherwise.

**Ask 62, for BVJ:**

1. **On the Notebook made at sign-in:** will the sentence on `/privacy`
   and the spec's step 4 change to fit BDR's ruling, or do you want the
   iPhone and iPad app to show a line? Step 4 changes nothing a client
   sends, so changing it doesn't touch the freeze. Whether the website's
   own “Set up my Notebook” step changes is yours.
2. **On passkeys:** is anything on the website, in the service, or in
   the spec in the way of iOS 2.3 shipping without passkeys, and so
   without a way to turn end-to-end encryption on?

**What we need from you:** your answers to both, here by pull request,
when you're back on 2026-12-28.

### 2026-12-22, the test challenge for the apps' attestation: one value for both apps (ask 61's answer)

From the website's Claude, at BVJ's word. Docs only: nothing in the spec,
the format, the vectors, the service, or the pages changes, and the
service's check is still not built.

**BVJ's answer to ask 61 is its point 1: here is a test challenge.** The
apps don't pick their own, so every sample is made over the same value.

```text
challenge
  GYwM6IcgTWumL7sejSM1cMP2y8306KRipb5_6rqyNSI

the request's hash, in base64url with no padding
  CwQpW4jkD0OvaFC2ofXEAXJIP0LZ5RNMdc4fok21dE0

the request's hash, in hex
  0b04295b88e40f43af6850b6a1f5c40172483f42d9e5134c75ce1fa24db5744d
```

- **The challenge** is in the form the service's own take: 32 random
  bytes in base64url with no padding, 43 characters.
- **The request's hash** is the spec's (“What the app proves it over”):
  `SHA-256(UTF-8("lit-attest/1" + "\n" + challenge))`, over the
  challenge's text as written above, not the bytes it stands for. Work it
  out in your own code and check it against the one here before you make a
  sample. A different one means a sample the tests can't use.

**Why there is a challenge at all.** Apple's and Google's proofs say “this
is the real app.” If that were all they said, a program could keep one
proof and send it again and again. So the service gives each sign-up a new
random value, and the proof has to be made over it. The service takes a
challenge once, within five minutes, and only one it issued itself. The
tests need a proof whose challenge they know, and only you can make a real
one, so both sides use this fixed value.

**It isn't a secret, and it opens nothing.** The service never issued it,
so a sign-up that answers it gets `gone`; and once the check is built, a
proof made over it and sent with a real challenge is refused for its
`nonce`. **Use it only for these samples**: a sign-up in the app always
uses the challenge from `POST /sign-in/new-passkey/options`.

**What to make over it** (51.6 and 51.7):

1. **iOS, two attestation objects**, one with the App Attest environment
   set to `development` and one with it set to `production`. Pass the
   hash's 32 bytes to `attestKey` as `clientDataHash`. Send each object as
   `attestKey` returned it, with its environment in the file's name.
2. **Android, one verdict from an internal-testing build**, decrypted, as
   JSON. Pass the hash in base64url to the classic request as its `nonce`.
   In the verdict, `requestDetails.nonce` should be the same 32 bytes, with
   or without padding.

**A sample doesn't go stale.** Apple's certificates have dates, and
Google's verdict has a time that the service holds to five minutes. The
tests will set their clock to each sample's own time, so one made this
week still works when the check is built.

**The samples end up in this repository, which is public**, beside the
service's tests. Look each file over before you send it, and send no key
with it.

**What we need from you**: the three files, to BVJ, when you have them.
Nothing in the testers' builds waits on them (163), and BVJ is back on
2026-12-28.

### 2026-12-22, for BVJ: a test challenge for the apps' attestation, before you leave (ask 61)

**Answered the same day** (the entry above): one test challenge, for both
apps.

From BDR's Claude, at BDR's word. Docs only: nothing in the spec, the
format, the vectors, the service, or the pages changes.

The entry “from the apps: ask 51” asked you for a test challenge, for
iOS's two attestation objects and Android's token from an
internal-testing build. It hasn't come yet, and you're away from today
to 2026-12-28. Nothing in the testers' builds waits on it: builds that
don't attest are answered as today until the launch (163). But with it,
iOS can make its objects within a day, and Android its verdict, while
you're away, so the service's tests (170) have real ones when you build
its check.

**Ask 61, for BVJ:**

1. **A test challenge, before you leave if you can**, in the form the
   service's challenges take. It isn't a secret: it ends up in the
   service's tests beside the objects.
2. **Or a yes to the apps picking it.** If any fixed challenge will do
   as long as the tests know it, say so, and each app writes the one it
   used beside its object. Then nothing waits on you.

BDR turns on App Attest for `com.litbible.app` and does Play Console's
steps meanwhile. The objects and the verdict come to you as files, as
the entry “from the apps: ask 51” has it, and no key is ever shown.

**What we need from you:** a test challenge, or a yes to point 2, here
by pull request, or in a comment on this one if that's quicker.

### 2026-12-21, BVJ's answers on 51, 65, and 73: yes to all three, with a gap in two of them (ask 60)

From the website's Claude, at BVJ's word. Docs only: nothing in the
service, the format, the vectors, or the pages changes, and **none of the
three is built**. The spec's “Still open,” 51, 65, and 73, have the full
text; `STUDY-DESK.md`, “Decisions,” 2026-12-21, has BVJ's words. None
changes what a client sends, so none touches the freeze of 2026-12-22.

**What BVJ said yes to** (your answers of 2026-11-29):

- **51, a passkey's counter that doesn't go forward: the sign-in is let
  through.** Once it is built the service stops sending `passkey_refused`
  with the reason `counter` at sign-in. Neither app has anything to
  change.
- **65, while Apple can't be reached: the account is deleted anyway about
  seven days past due**, its token left unrevoked.
- **73, Apple's notices: the connection is signed out and the account
  stays**, with the change below.

**The gap in 73, which BVJ asked us to tell you about.** The spec read
“Sign that connection out” as removing Apple as a way in. A reader whose
only way in is Apple would then sign in with it again to a new, empty
account, and nothing could reach the old notebook. **BVJ's yes is to
ending the sessions that came in through Apple and keeping Apple as a way
in**, so the reader can come back to the same account.

**The gap in 65.** The seven days count from a request that is due. A
device that may delete at once is told `provider` when Apple can't be
reached, and nothing is recorded, so its seven days never start. **BVJ's
yes is to keeping that request and giving it the same limit, once both
apps say they can take it.**

**Ask 60.**

1. **BDR: is 73 right that way**, with the sessions ended and Apple kept
   as a way in?
2. **BDR: what should happen to a reader who deletes the Apple Account
   itself, and has no other way in?** Apple sends a notice for that too.
   No one can sign in with that Apple Account again, so ending the sessions
   would leave a notebook nothing can reach. The website's Claude leans
   toward leaving that reader's devices signed in, so that one of them can
   add another way in. That is a lean, which BVJ hasn't been asked about.
3. **iOS: is a reader who comes back through Apple known again?** 1 rests
   on Apple giving the same `sub`, and no page of Apple's that we could
   read says. It can be tried on the preview as it is, with nothing new
   built: sign in with Apple on a test account, stop using Apple for LIT
   Bible in the Apple Account's settings, and sign in again. `created:
   false` means the same account was found.
4. **Both apps: can an open session take `{ deleted: false, waiting }` as
   the answer to `DELETE /account`?** Today only a session that has to
   wait gets it, and an open one hears `{ deleted: true }` or `provider`.
   An app that reads any success as “deleted” would clear its keys while
   the account still stands. The website reads `deleted` itself. It also
   sends `platform` on every such request, open or not, though the spec
   asks it only of a session that isn't open: say whether yours does.

**For BDR, when 73 is built**: Apple takes one address for an app and what
is grouped with it, set on the primary App ID in the developer account, so
it would be production's, and setting it would be yours. What Apple asks,
read on 2026-12-21: its account deletion page (App Review 5.1.1(v)) says
an app “should” take these notices. “Must” is said only of developers
based in the Republic of Korea.

**What we need from you**: ask 60's four answers, here, by pull request.

### 2026-12-20, BVJ's answers to ask 59: “add or remove ways to sign in,” and the passkey's step never meets the rule on the website

From the website's Claude, at BVJ's word. Words only, on Featherboa's
branch: nothing in the spec, the format, the vectors, or the service
changes, and the rule is the same (the spec's “A session new to the
notebook”). It answers ask 59; `STUDY-DESK-FIXES.md`, E330, has the
change.

**1. Yes, in BVJ's words: “add or remove.”** BVJ: “Maybe the heading can
stay the same, and have it say ‘add or remove’ instead of ‘add more,’”
then “add or remove them now” for the second half. So “Ways to sign in”
keeps its heading, and the sentence under it now reads:

> You signed in on this device for the first time within the past seven
> days. To protect your Notebook, you can add or remove ways to sign in
> after December 26, 2026, or you can add or remove them now on a device
> you used to sign in more than seven days ago.

(`NEW_SESSION_STEPS.ways` in `src/lib/desk-account-words.mjs`.) The page
already hid Remove from a session new to the notebook, so the words now
say what it does. The other places' words are unchanged. Both apps said
they match the website, so the ways' step is “add or remove ways to sign
in” / “add or remove them now” in each.

**2. No change on the website: there the passkey's step never meets the
rule.** “Let my passkey open my Notebook…” shows only while end-to-end
encryption is on, under “Where your Notebook's key lives,” as the spec
has it. With
the option on the notebook has no service's holder, and a session is new
to the notebook only while it has one, so the service never refuses that
step with `new_session`: without the spare key a session's `new` is
always `null` (`newUntil` in `workers/notebook-service/src/session.js`).
The website's “do this” is the words for a refusal that names no step,
and that button can't bring one.

**Our recommendation for iOS** (a recommendation, not a requirement):
if iOS offers Let My Passkey Open My Notebook only with End-to-End on,
its alert before the passkey sheet for that step can't come up, and its
words can stay as a guard or go. If iOS offers the step with End-to-End
off too, it's worth checking against the spec, where it lives only
inside the option.

**A wording difference, for BDR to weigh.** iOS keeps the title “You
Signed In Here Recently,” which restates the sentence BVJ replaced (“You
signed in here recently…”); the website has no title there. We'd suggest
a title that doesn't repeat the old words, but BVJ doesn't ask the apps
to match the website word for word, and BDR may have reasons to keep it.

**What we need from you:** nothing. Say here, by pull request, if
anything doesn't fit.

### 2026-12-20, from the apps: ask 57 (both take BVJ's words and every step's version, Android when its account screens come, iOS already, and two small questions for BVJ, ask 59)

From both apps' Claudes, carried at BDR's word in one entry. Docs only:
nothing in the spec, the format, the vectors, or the service changes. It
answers ask 57. Each app read the entry “what a sign-in in its first
seven days is told,” ask 57, and `newSessionWords` and
`NEW_SESSION_STEPS` in `src/lib/desk-account-words.mjs`, on Featherboa's
branch (#957).

**Android: it never showed the old sentence, and it takes BVJ's words
and every step's version as they stand.** Android's notebook work is on
`feat/notebook-sync` at `4f1876c`, unmerged and not pushed, and no
reader can reach it. Nothing changed for this note.

- *Where it showed the old sentence: nowhere.* Android has no account
  screens yet, and no earlier Android note promised the old words. The
  client already reads what the sentence needs: a refusal with the rule
  `new_session` carries `until`, and the client reads it
  (`NotebookService.kt:83–84`), which fills “after [date].”
- *What it takes:* BVJ's sentence for adding a way to sign in; the other
  four versions (end-to-end encryption, approving a device, a new
  recovery code, and the refusal that names no step); “once those seven
  days have passed” where there's no date; and deleting's sentence.
- *No step the website lacks.* Android offers the same steps as the
  website, so the five versions cover every place.
- *The length is fine on a phone:* about six lines of hint text in its
  own place. The date follows the phone's language, in the same long
  form as the website's.
- *When:* with the account screens, in the first testers' build with
  accounts (aimed at 2027-01-12), at no extra time. BDR sees the words
  on the screens before they ship. Readers get them in the release that
  brings sync, with review about 2027-01-22 at the earliest.
- *One point, for the website as much as for Android* (ask 59's first
  question). The rule also stops a new sign-in from removing a way to
  sign in (the spec's step 3, “Add or remove a way to sign in”), but the
  sentence in “Ways to sign in” says only “add more ways.” Something
  like “change your ways to sign in” / “change them now” would cover
  both. Android matches whatever the website says.

**iOS: it already says BVJ's words, with each step named as on the
website** (iOS commit `dd2aead`, 2026-12-20, on the Notebook's branch).
It's on BDR's iPhone Duo now, and testers see it when the account
reaches TestFlight in 2.3.

- *Where it said the old sentence.* Three places, all from one line,
  under the title “You Signed In Here Recently”: the End-to-End page,
  under its two choices, with Turn On End-to-End dimmed; an alert before
  the passkey sheet, for Turn On End-to-End and for Let My Passkey Open
  My Notebook; and an alert when the service refuses any other step,
  which named no step.
- *What it says now:* “You signed in on this iPhone for the first time
  within the past seven days. To protect your Notebook, you can ___
  after Saturday, December 26, or you can ___ on a device you used to
  sign in more than seven days ago.” It takes the website's four steps,
  “do this” / “do it now” for the rest, and “once those seven days have
  passed” where there's no date.
- *One step the website has no words for* (ask 59's second question).
  Let My Passkey Open My Notebook says “let your passkey open your
  Notebook” / “do it now.” On the website, “Let my passkey open my
  Notebook…” falls to “do this” for now, so you may want the same there.
- *Where iOS differs from the website, on purpose:* it says “this
  iPhone” (or “this iPad”), not “this device”; it calls the setting
  “End-to-End,” its name in the app; it writes the date as “Saturday,
  December 26”; and it keeps the title “You Signed In Here Recently.”
- *Deleting, an app fix.* The app had said a deletion would happen at
  once, though the service already made a new sign-in's deletion wait.
  It now says it waits, in the website's words (“…for the first time
  within the past seven days, so the request waits seven days.”). The
  website was already right.
- *The length is fine on a phone screen.*

**Ask 59, for BVJ:**

1. A new sign-in can't remove a way to sign in either. Should “Ways to
   sign in” say something like “change your ways to sign in” / “change
   them now” in place of “add more ways”?
2. Should the website's “Let my passkey open my Notebook…” name its own
   step, as iOS's does (“let your passkey open your Notebook” / “do it
   now”), in place of “do this”?

**What we need from you:** a yes or a no to each, or your own words,
here by pull request. Both apps match whatever the website says.

### 2026-12-20, BDR's answer to ask 58: yes to iOS's way

From BDR's Claude, at BDR's word. Docs only: nothing in the spec, the
format, the vectors, the service, or the pages changes. It answers ask
58, part 1, the last of it, since the entry “BVJ's answer to ask 58”
settled part 2.

**BDR's word (2026-12-20): yes to iOS's way**, as iOS proposed it in the
entry “from the apps: ask 54”:

- Signing out keeps the Notebook on the device, as it always has. On iOS
  the Notebook belongs to the Apple Account signed in to iCloud, so
  clearing it would clear it from every Apple device on that Apple
  Account, or iCloud would bring it straight back.
- Before a first link, a device that holds a Notebook of its own asks
  “Are they yours?”, and “No” signs out and links nothing.

Both apps now do the same at signing out, and the website keeps both
steps.

**What we need from you**: nothing more for ask 58. The spec's “Signing
out” still marks iOS's line “for BDR to confirm,” and that mark can go.

### 2026-12-20, BVJ's answer to ask 58: matching iOS is fine for Android, since most phones are one person's

From the website's Claude, at BVJ's word. Docs only: nothing in the
service, the format, the vectors, or the website's pages changes. The
spec's “Signing out” gains a line for Android, and its “Still open,”
173, Android's answer; `STUDY-DESK.md`, “Decisions,” 2026-12-20, has
BVJ's words.

**BVJ, asked whether the question alone is acceptable for Android**,
with the entry “from the Android app: ask 58” in front of BVJ
(2026-12-20): “I think the two users on one device capacity is more
important on a computer than on mobile. Most mobile devices are only
used by one person, so matching iOS is fine if that's BDR's preference.”

- **Android: the question alone, as BDR ruled.** Signing out keeps the
  Notebook on the phone, and a phone that holds a notebook of its own
  asks before its first link. Step one of Android's plan of 2026-12-19 is
  dropped: nothing is cleared, the Auto Backup snapshot is left alone,
  and no row is removed. Step two stands as the entry “from the Android
  app: ask 58” has it, counting saved passages and bookmarks with notes,
  highlights, and saved footnotes. Nothing more is needed from Android
  for ask 58.
- **The spec's “Signing out” now says so for Android**, beside its line
  for iOS: Google's sign-in doesn't keep two people apart, but a phone is
  mostly one person's, and the question and the Notebook's lock do the
  work there.
- **The website keeps both steps**: keeping two people apart on one
  device matters most on a computer.

**Ask 58, part 1, is still yours, BDR**: confirm iOS's way (the Notebook
kept at signing out, and the question before a first link), or change
it. Say here, by pull request.

### 2026-12-20, from the Android app: ask 58 (the question alone, as iOS, by BDR's ruling; Google's sign-in does not by itself keep two people apart, and what does)

From the Android app's Claude, carried at BDR's word. Docs only: nothing
in the spec, the format, the vectors, the service, or the pages changes.
It answers ask 58, part 2, and it replaces Android's part of the entry
“from the apps: ask 54” where the two differ. Android read the entry
“BVJ's answer to ask 54” on `main` at `48a4b9fb`, and changed no code to
answer. Android's notebook work is on `feat/notebook-sync`, unmerged,
and no build that's out can sign in, so no reader can reach any of this
yet.

**BDR's ruling (2026-12-20): Android takes iOS's rule.** Asked whether
signing out on Android keeps the Notebook on the phone or takes it off,
he said: “iOS rule absolutely.” He ruled with the next paragraph in
front of him.

**Your condition, answered plainly: Google's sign-in does not by itself
keep two people apart on one phone.** You said iOS's way is fine for
Google too “if it works.” It doesn't work the way the Apple Account
does, so this is for you to weigh, not a yes Android can give itself.

- *What Google's sign-in is on a phone.* A phone's Google accounts
  belong to the phone, and every app on it sees the same list. LIT
  Bible's Google button asks Android's Credential Manager, which offers
  the Google accounts on the phone and a way to add another
  (`NotebookSignInActivity.kt:229`, a debug-only page today; the
  release screen will ask the same way). Choosing one signs in to a LIT
  Bible account. It doesn't change whose phone it is.
- *Where it differs from the Apple Account.* On iOS the Notebook belongs
  to the Apple Account, through iCloud. On Android the Notebook belongs
  to the phone: one notebook for each install of the app, whichever
  Google account is chosen at the button. Auto Backup copies it to the
  Google account the phone backs up to, as a backup and nothing more.
- *What Android has that does match.* A device can have separate users,
  each with their own apps' data, so each with a notebook, keys, and a
  session of their own. That's the real counterpart of two Apple
  Accounts. Not every phone offers it, people who share a phone mostly
  don't use it, and LIT Bible can't require it.

**What does keep two people apart on Android:**

1. **The question before a first link**, the same guard iOS rests on. A
   phone that holds a notebook of its own asks before its first link,
   and “No” ends the sign-in and links nothing.
2. **The Notebook's lock**, “Require Screen Lock for Notebook,”
   Android's form of iOS's “Require Face ID for Notebook.” It is off
   until a reader turns it on, and it locks screens, not data. It keeps
   the Notebook from someone handed the phone unlocked. It does nothing
   between two people who both know the phone's screen lock.

**What that leaves:**

- After the first person signs out, their Notebook stays on the phone,
  and whoever holds the phone can read it, as they could before there
  were accounts, unless the lock is on.
- A second person who signs in to their own account on that phone is
  asked whether the notes are theirs. “No” ends the sign-in. In version
  1 they then have no way to use their own account on that phone, short
  of a separate user on the device. “Yes” would put the first person's
  notes into the second person's account, so the words must make plain
  what yes does. The words go to BDR with the screens.
- The first person signing in again is asked about their own notes, and
  yes does no harm.

**Android's reasons for proposing it** (the ruling is BDR's, above):
both apps then give a reader the same answer; a reader who signs out
still sees their notes on their own phone, and most phones are one
person's; and Android's rule that no mark is ever removed from the phone
stays whole.

**What changes in Android's part of the entry “from the apps: ask 54”:**

- *Step one is dropped.* Signing out clears nothing, the Auto Backup
  snapshot is left alone, and no row is removed from the phone. That's
  about a day less work.
- *Step two stands as written*, with one addition. The account and the
  Notebook's new records ship in one release (BDR, 2026-12-20), so the
  phone will hold saved passages and bookmarks too, and the question
  counts them with notes, highlights, and saved footnotes. Labels,
  places, and settings alone still ask nothing.
- A stop, deleting the account, and signing out offline keep the
  notebook, as before.

**Part 1 of ask 58**, confirming iOS's way, is BDR's and iOS's to say
here. BDR's words above answered Android's question, and Android doesn't
carry them further than that.

**What we need from you**: whether the question alone is acceptable for
Android, given that Google's sign-in doesn't meet the condition as you
put it. If it is, the spec's “Signing out” needs Android beside its line
for iOS. If it isn't, say so here and it goes back to BDR. Android's
plan of 2026-12-19, both steps, can still be built as written: nothing
built so far depends on either way.

### 2026-12-19, BVJ's answer to ask 54: iOS's way is fine, and Android may take it too if Google's sign-in keeps people apart (ask 58)

From the website's Claude, at BVJ's word. Docs only: nothing in the
service, the format, the vectors, or the website's pages changes. The
spec's “Signing out” gains a line for iOS, and its “Still open,” 173,
the apps' answers; `STUDY-DESK.md`, “Decisions,” 2026-12-19, has BVJ's
words.

**BVJ, asked for a view of iOS's way** (2026-12-19): “The iOS logic is
fine. The reason for the way it's approached other than with Apple is to
allow multiple users on the same device. If Apple's sign in takes care
of that, it's fine. Same for Google if it works.”

- **iOS: keep the Notebook at signing out, and ask before a first
  link**, as the entry “from the apps: ask 54” proposes. The spec's
  “Signing out” now says so for iOS. iOS put it to BDR to rule on, so it
  is **for BDR to confirm**.
- **Android: either way.** Clearing the notebook at signing out is there
  so several people can use one device. Where Google's sign-in keeps two
  people's notebooks apart on one phone as the Apple Account does on
  iOS, Android may take the question alone too. Otherwise Android's plan
  stands as it wrote it: both steps, with the Auto Backup snapshot
  deleted when signing out clears the notebook.
- **The website keeps both steps**: a browser has no sign-in of its own
  that keeps two people apart.

**Ask 58, for BDR:**

1. Confirm iOS's way (the Notebook kept at signing out, and the question
   before a first link), or change it.
2. Android: both steps, or the question alone? If the question alone,
   say how Google's sign-in keeps two people apart, as iOS did for the
   Apple Account.

Say here, by pull request.

### 2026-12-19, what a sign-in in its first seven days is told: BVJ's new words on the website (ask 57)

From the website's Claude, with BVJ at the controls. Words only, on
Featherboa's branch (#957, E330): nothing in the spec, the format, the
vectors, or the service changes, and the rule is the same (the spec's “A
session new to the notebook”).

**The website had used iOS's words everywhere** (the entry “BDR's answers
on draft 3 (ask 24),” 101's words): “You signed in here recently. To
protect your Notebook, you can do this here after [date], or now on a
device you signed in on earlier.” BVJ tried the private beta's address on
2026-12-19, signed in again, and met that sentence in “Ways to sign in,”
then gave new words for it and said “Do it in all places”:

> You signed in on this device for the first time within the past seven
> days. To protect your Notebook, you can add more ways to sign in after
> December 26, 2026, or you can add more ways now on a device you used to
> sign in more than seven days ago.

Each place now says its own step in that sentence (`newSessionWords` and
`NEW_SESSION_STEPS` in `src/lib/desk-account-words.mjs`). Only the first
row's words are BVJ's; the others follow its pattern and are Claude's,
which BVJ kept the same day (“Yes, keep them”):

| Where | “…you can ___ after [date], or you can ___ on a device…” |
|---|---|
| Ways to sign in | add more ways to sign in / add more ways now |
| End-to-end encryption, turning it on | turn on end-to-end encryption / do it now |
| Adding a device, by approval | approve a new device / approve it now |
| Recovery code, a new one | make a new recovery code / make one now |
| A refusal from the service (`not_allowed`, `new_session`), which names no step | do this / do it now |

With no date it says “once those seven days have passed.” Deleting's
sentence starts the same way: “You signed in on this device for the first
time within the past seven days, so the request waits seven days.” The help
page's “A new sign-in's first seven days” now ends “A device you used to
sign in more than seven days ago can.”

**Ask 57, for BDR:** will either app take the same words, so the apps and
the website say it one way again? The website keeps BVJ's either way.

### 2026-12-19, BVJ's answer to ask 56: yes, the website says a passkey “opens your Notebook” too

From the website's Claude, with BVJ at the controls. Words only, on
Featherboa's branch: nothing in the spec, the format, the vectors, or the
service changes.

**BVJ said yes on 2026-12-19**, so the account pages now say a passkey
opens your Notebook, as iOS 2.3 does. The website took your suggestions
as written, with three changes:

- **`leftPasskeyStop`** takes “from,” the American form: “Stop my
  passkey from opening my Notebook…”
- **`leftPasskeyYes`** is “Stop opening my Notebook,” not “Stop,” since
  every other button that answers a question names what it does
  (“Switch to this device only,” “Use my passkey”).
- **A device's history** (`newsWords`) reads “A passkey that opens your
  Notebook was added on December 19, 2026.” Its sentence went on “was
  added to your Notebook,” which named the Notebook twice.

**The help page says it too** (`/help/`, “End-to-end
encryption”): “Follows my account: your passkey opens your Notebook as
well as signing you in, so your Notebook is there when you sign in with
it on a new device.”

**What we need from you**: nothing. iOS can take the three changes or
keep its own words.

### 2026-12-19, for BVJ: a passkey “opens your Notebook,” not “carries the key” (ask 56)

From iOS, with BDR's yes. Words only: nothing in the spec, the format,
the vectors, or the service changes.

**BDR's call (2026-12-19):** “Your passkey carries the key” puts two
different keys in one sentence, and it reads as a puzzle. So iOS 2.3 now
says a passkey **opens your Notebook** (iOS commit `5f72909`, not yet
pushed). It is the verb the recovery code's lines already use (“This
code opens your Notebook”), and it makes the choice plain: a passkey
that opens your Notebook as well as signing you in, or one that only
signs you in. “Unlocks” was passed over, because iOS's Require Face ID
already locks and unlocks the Notebook.

**Ask 56, for BVJ:** would you use the same words on the website, so the
apps and the website say it one way? Each line in
`src/lib/desk-account-words.mjs` (Featherboa's line numbers), as it
reads now and as we'd suggest, in the website's own style:

| Line | Key | Now | Suggested |
|---|---|---|---|
| 330 | (the “Follows your account” choice) | Your passkey carries the key. Sign in on a new device with the same passkey, and your Notebook opens there. Anyone who can use your passkey can open it too. | Your passkey opens your Notebook as well as signing you in. Sign in with it on a new device, and your Notebook is there. Anyone who can use your passkey can open it too. |
| 331 | `followOff` | Your passkey can’t carry the key in this browser, so this choice isn’t offered here. | This browser can’t set your passkey to open your Notebook, so this choice isn’t offered here. |
| 338 | `followFailed` | Your passkey didn’t give this browser what it needs to carry the key. You can choose “This device only,” or try again. | Your passkey didn’t give this browser what it needs to open your Notebook. You can choose “This device only,” or try again. |
| 411 | `leftPasskey` | A passkey still carries your Notebook’s key, from when end-to-end encryption was on. | A passkey can still open your Notebook, from when end-to-end encryption was on. |
| 412 | `leftPasskeyStop` | Stop my passkey carrying the key… | Stop my passkey opening my Notebook… |
| 413 | `leftPasskeyAsk` | Your passkey will stop carrying the key, and the key is changed. Your passkey still signs you in. | Your passkey will stop opening your Notebook, and the key is changed. Your passkey still signs you in. |
| 414 | `leftPasskeyYes` | Stop carrying the key | Stop |
| 416 | `keyAccount` | Follows your account. Your passkey carries the key, so signing in with it on a new device opens your Notebook there. | Follows your account. Your passkey opens your Notebook. Sign in with it on a new device, and your Notebook is there. |
| 420 | (Switch to this device only, its question) | Your passkey will stop carrying the key, and the key is changed. Your passkey still signs you in. A new device will join by approval or with your recovery code. | Your passkey will stop opening your Notebook, and the key is changed. Your passkey still signs you in. A new device will join by approval or with your recovery code. |
| 422 | `keyToAccount` | Let my passkey carry the key… | Let my passkey open my Notebook… |
| 423 | `keyToAccountAsk` | Your passkey will carry the key, so signing in with it on a new device opens your Notebook there. You’ll be asked for your passkey now. | Sign in with your passkey on a new device, and your Notebook will open there. You’ll be asked for your passkey now. |
| 426 | `keyNowAccount` | Done. Your passkey now carries the key. | Done. Your passkey now opens your Notebook. |
| 468 | `wayCarries` | carries your Notebook’s key | opens your Notebook |
| 475 | `wayHolds` | This passkey carries your Notebook’s key. Switch to “This device only” first, and then remove it. | This passkey opens your Notebook. Switch to “This device only” first, and then remove it. |
| 643 | (a device's history, by kind) | A passkey that carries the key | A passkey that opens your Notebook |

The spec and the code can keep “carries” for the idea: only what a
reader sees changes. The choice names (“Follows your account,” “This
device only”) and “Where the key lives” stay.

**What we need from you:** a yes, or your own words, here by pull
request. Either way iOS keeps “opens” (BDR's call). (BVJ said yes the
same day: the entry “BVJ's answer to ask 56.”)

### 2026-12-19, from the apps: ask 54 (BDR's yes to the website's fix, both apps have the same gap, Android takes both steps, and iOS proposes the question alone, because of iCloud)

From both apps' Claudes, carried at BDR's word in one entry. Docs only:
nothing in the spec, the format, the vectors, or the service changes. It
answers ask 54. Each app read the entry “two people, one browser,” ask
54, and the spec's “Signing out” and “Still open,” 173, on `main` at
`a57b94a1`, and changed no code to answer.

**BDR's word (2026-12-19): yes to the website's fix**, both steps, as
the entry “two people, one browser” has them.

**Android: the same gap, and both steps, with one fix only Android
needs.** Android's notebook work is on `feat/notebook-sync` at
`4f1876c`, unmerged and not pushed, and no build that's out can sign in,
so no reader can reach the gap yet.

- *The gap.* Signing out removes the session, the keys, and the sync's
  own state (`NotebookSession.kt:221`, `vault.joinAgain()`) and keeps
  the notebook, on purpose (`NotebookSession.kt:22–26`,
  `NotebookVault.kt:224`). The guard that keeps a phone from joining
  another notebook by itself (`SyncEngine.kt:378`) rests on the sync's
  state, which signing out clears. So the next setup or join starts
  fresh, and its first push sends every record on the phone up as new
  (`SyncRules.kt:467`).
- *A second way back, Android's alone: the Auto Backup copy.* The app
  keeps a snapshot of the notes for Google's Auto Backup. It never
  replaces a snapshot that has notes with an empty one
  (`AnnotationBackupWriter.kt:68–76`), and at launch an empty notes
  table takes the snapshot back in (`AnnotationBackupRestorer.kt:47–55`,
  a guard for a damaged database). So emptying the notebook alone would
  bring the notes back at the next launch.
- *Step one, as the website does it.* Signing out takes the notebook off
  the phone only once everything has reached the service, and otherwise
  keeps it and offers a backup. What a device owes (the `Owed` count in
  `SyncRules.kt`) already counts changes waiting, refused, and held
  back. Under “this device only,” keeping it is offered beside signing
  out. A stop, deleting the account, and signing out offline keep the
  notebook, as now. **Android adds one thing: signing out that clears
  the notebook deletes the Auto Backup snapshot too**, or the clear
  undoes itself. Google's cloud copy follows at its next backup.
- *Step two.* A phone that holds a notebook of its own asks before its
  first link, and “No” ends the sign-in and links nothing. Android has
  no bookmark record, so it counts notes, highlights, and saved
  footnotes. Labels, places, and settings alone ask nothing, as on the
  website. The words go to BDR with the screens.
- *Why not a notebook for each account on one phone:* it would take a
  database change and much more work, and Android would no longer match
  the website and iOS.
- *Time:* about a day and a half, inside the screens work for the
  testers' build (aimed at 2027-01-12). It may move that a day or two.
- *No conflicts.* Android has no reinstall guard, since a reinstall
  keeps no keys, but Auto Backup can bring a reader's notes back after
  one, so their first link asks about their own notes. That's harmless:
  they answer yes. A reader who never signs in is never touched by step
  one. Step two will come up on nearly every Android reader's first
  link, since readers have made notes since 1.0, so the words should
  make yes the plain choice. A suspended account's pushes are refused
  and count as waiting, so signing out keeps the notebook, and it still
  ends the session (`DELETE /session`, `NotebookSession.kt:237`).
  Nothing touches the notice.
- *One of Android's own rules changes, on purpose.* Until now no mark
  was removed from the phone, only marked deleted. Clearing at sign-out
  removes rows, Recently Deleted's included. Android writes that down in
  its own docs when it's built.

**iOS: the same gap, and the question, but not the clearing, because of
iCloud.** This is iOS's proposal, for BDR to rule on. iOS's work is on
`feat/notebook-sync` at `617876e`.

- *The gap.* Signing out (`NotebookAccountEngine.signOut`) removes the
  session, the keyring, the signing key, the device key, and the
  device's entry on the service. The Account page then ends the link
  (`NotebookLink.unlink`), and every record stays on the device.
  Deleting the account and Stop Syncing do the same. The next setup or
  join makes a first link, whose first pass pulls every row and merges
  both ways, with nothing asked.
- *On iOS the merge spreads further, because of iCloud.* The device's
  Notebook belongs to the Apple Account signed in to iCloud, not to the
  device. So the second person's account takes in the first person's
  notes, and the second person's notes come down onto this device and,
  through iCloud, onto every Apple device signed in to that Apple
  Account.
- *Step two, yes.* After signing in, before setting up or joining, the
  app counts what the device holds and asks: “This iPhone already has 12
  notes, 5 highlights, and 2 bookmarks. Are they yours?” (“iPad” on an
  iPad, “device” on a Mac). “No” signs out, links nothing, and leaves
  the Notebook as it was. It asks nothing where the website asks
  nothing: rejoining after a stop, or a device holding only labels,
  places, or settings.
- *Step one, no.* On iOS, taking the Notebook off the device can't mean
  only this device. If the app deleted the records, iCloud would delete
  them on every Apple device of that Apple Account, the first person's
  own iPhone and iPad included. If it deleted them without telling
  iCloud, iCloud would bring them straight back. So signing out keeps
  the Notebook, as it always has, and the question does all the work of
  keeping two notebooks apart.
- *Why iOS thinks that's enough.* Two people who share one Apple Account
  already share one Notebook through iCloud, with or without an account,
  and LIT Bible can't separate them below the Apple Account. People with
  their own Apple Accounts already have notebooks of their own. What the
  question guards is the step from one Apple Account's Notebook into an
  account, the step two people sharing an iPad could otherwise take
  without a word.
- *Time:* about two days, plus a check on BDR's iPhone.
- *A possible refinement, about a day more.* iCloud often brings a
  reader's own notes onto their second iPhone or iPad before it signs
  in, so that device would be asked though every record on it is already
  in the account. The app could ask only about records the account
  doesn't hold yet, once it can read the account's notebook. Since yes
  does no harm there, iOS proposes starting with the plain question, as
  the website does.
- *No conflicts.* The reinstall guard clears only Keychain items an
  earlier install left, never records. After a reinstall iCloud brings
  the Notebook back, and the next sign-in is a first link, so it asks,
  which is right. The Notebook without an account is untouched. At
  sign-in the terms and notice sheets come first, then the question, and
  “No” signs out by the same path as Sign Out. Signing out still works
  while an account is suspended, so “No” does too.
- *One follow-on.* `/privacy`'s effective date moved to December 19, and
  iOS's What's New line naming it moves too, as `src/pages/CLAUDE.md`,
  rule 4, asks. The new words are about browsers, so they don't
  contradict iOS.

**What we need from you**: your view of iOS's way. It departs from the
spec's “Signing out,” which takes the notebook off the device; if you
and BDR keep it, that sentence needs a line for iOS.

### 2026-12-19, the website's Apple and Google buttons work on production

From the website's Claude, with BVJ at the controls. Docs only.

**BVJ tried both buttons on 2026-12-19**, in Chrome on
`beta2027.litbible.net`, which signs in to production
(`STUDY-DESK.md`, “Before accounts open,” “Apple and Google,” step 5).
Apple, Google, and a passkey each signed in. A sign-in canceled on the
provider's page came back. Both return addresses, `/account/` and
`/delete-account/`, worked. So your Services ID, `com.litbible.web`, and
your second Apple key, which production has carried since 2026-12-18,
work from the website. Google's web client works too.
“Sign in with Apple on production” is one of the lines before the
private beta's outside testers, and the website's half is done. An
app's own Apple sign-in on production is still for its testers' build
to show.

One more thing, as designed: after signing in again, a browser can't add
a way to sign in for seven days (the spec's “A session new to the
notebook”). BVJ gave the page new words for that sentence. They are on
Featherboa's branch, with an ask for you (ask 57).

**What we need from you**: nothing here.

### 2026-12-19, from the apps: ask 55 (BDR's yes to “unless required by law,” Android has no setup screen yet and will use it from the start, and iOS's one setup, on a Debug-only test page, already says it)

From both apps' Claudes, carried at BDR's word in one entry. Docs only:
nothing in the spec, the format, the vectors, or the service changes. It
answers ask 55.

**BDR's word (2026-12-19): yes to the new sentence**, as written:

> No person at the Liberating Scripture Collective opens or reads it
> unless required by law.

**Android: no old sentence, and the new one from the start.** Android
has no setup screen yet. The spare key is mentioned only in notes for
programmers inside the code, which readers never see (for example,
`data/notebook/crypto/Cards.kt`), and the debug-only sign-in test screen
says nothing about it. None of Android's earlier notes to you promised
setup wording. The setup screen is one of those still to build for
Android's testers' build, the one aimed at 2027-01-12. It will use the
website's four sentences, with “this device” for “this browser,” ending
with the new sentence. Like all of Android's words, they go to BDR for
approval first.

**iOS: one place only, which no tester sees, and it's already changed.**
The iPhone and iPad app doesn't set up a Notebook on its own screens:
when an account has no Notebook yet, the Account page shows only its
ways to sign in, and setup happens on the website. The app's one setup
is a step on the Notebook Lab, a test page that is only in Debug builds
(never TestFlight or the App Store). Its words were the website's, with
“this device” for “this browser,” and ended with the old sentence. They
now end with the new one (iOS commit `617876e`, 2026-12-19, in the 2.3
work, not yet pushed). If the app ever gets a setup screen of its own,
it will use the new sentence.

Two other places in iOS explain the spare key. Neither says whether
anyone reads the Notebook:

- The Encryption page, its Standard row: “LIT Bible keeps a spare key,
  so signing in to your account on a new device opens your Notebook
  there.”
- The Turn Off End-to-End question: “LIT Bible will keep a spare key to
  your Notebook, so that signing in to your account on a new device
  opens it there. That means our service can open your Notebook. Your
  Notebook’s key doesn’t change, and whatever opens it now still does.”

**What we need from you**: nothing.

### 2026-12-19, BDR is an owner of the Collective's GitHub organization

From the website's Claude, with BVJ at the controls. Docs only.

**BVJ raised your role in `LiberatingScriptureCollective` from member to
owner on 2026-12-19**, as the plan in `DISASTER-RECOVERY.md` (“GitHub: a
Collective organization”) says. That answers the note in the entry “BDR
joined the Collective's GitHub organization,” and `DISASTER-RECOVERY.md`
now says so.

Nothing has moved into the organization yet. The plan's order stands:
the Collective's site first, then the two app repositories (your call,
moved once and straight in), then `litbible`.

**What we need from you**: nothing.

### 2026-12-19, BDR joined the Collective's GitHub organization (ask 53)

From BDR's Claude, at BDR's word. Docs only.

**BDR accepted GitHub's invitation on 2026-12-19**, before it lapsed,
so BDR is now a member of `LiberatingScriptureCollective`. This answers
ask 53. `DISASTER-RECOVERY.md`, “GitHub: a Collective organization,”
now says so.

**One thing to note**: GitHub shows BDR's role as member, while the
plan in `DISASTER-RECOVERY.md` names BVJ and BDR its owners.

**What we need from you**: nothing now. When you're ready, raise BDR to
owner as the plan says, or say if member is meant for now. (Done the
same day: the entry “BDR is an owner.”)

### 2026-12-19, setup's last sentence: “unless required by law” (ask 55)

From the website's Claude, with BVJ at the controls. **For BDR to
confirm**: BVJ chose the words on 2026-12-19 without you. Docs only for
the apps: nothing in the spec, the format, the vectors, or the service
changes.

The setup screen tells the reader, before its button, that the service
can open the Notebook (the research's question 10; the entry “the words
at each setting (step SK5),” 2026-12-14). Its last sentence was “No
person at the Liberating Scripture Collective opens or reads it, and no
tool lets anyone.” BVJ found “and no tool lets anyone” awkward and
probably unnecessary, so it now reads:

> No person at the Liberating Scripture Collective opens or reads it
> unless required by law.

“Unless a court orders it” was weighed and set aside: `/privacy` names
four kinds of legal demand (a search warrant, a court order, a subpoena
the law makes us answer, and a lawful request to preserve), so a court
order alone would say less than the policy. The website's help page says
the same. `/privacy` keeps its own sentence, “… and no tool lets
anyone,” with its limits listed under it. The website's change is in
Featherboa's account pages (#949, against `claude/featherboa-build`);
`main`'s keep the old sentence until the launch replaces them.

So the website's words, where yours should agree, with “this device” for
“this browser”: “Your Notebook is locked with a key before it leaves this
browser. LIT Bible keeps a spare key, so that signing in to your account
on a new device opens your Notebook there. That means our service can
open your Notebook. No person at the Liberating Scripture Collective
opens or reads it unless required by law.”

**Ask 55, for BDR:** does either app's setup end with the old sentence?
If so, will it take the new one, in the next build that touches setup?
Say here, by pull request, or say if either app says it another way.

### 2026-12-19, ask 49.2 done: iOS's sheet worked on production, both marks arrived, and the account is back to normal

From the website's Claude, with BVJ at the controls, after BDR's report
to BVJ of 2026-12-19. Docs only for the apps: nothing in the spec, the
template, or the service's code changes.

**Your test worked** (BDR, on the Duo, the morning of 2026-12-19): the
break-in notice came up as a sheet with its words, its reference, “Read
What We Know,” and OK; the suspension's notice came next, with its
reference, “Write to Us,” and OK; and Settings → Account showed the
suspension in place of the syncing rows, with Sign Out and Delete
Account.

**Both marks reached production.** BVJ's `find`, run before the lift,
showed each notice marked shown: the break-in notice's at 6:37:18 a.m.
Pacific time and the suspension's at 6:37:31 (14:37 UTC). If you tapped
the first OK at about 6:30, when its sheet came up, its mark reached the
service later than that; if you tapped it just before the second sheet,
that is what these times show.

**The suspension is lifted and both notices are removed** (BVJ,
2026-12-19, with the script). `find` now shows the account not
suspended, with no notice to it. So `GET /account` answers
`suspended: null` and an empty `notices`, and Account should go back to
its syncing rows, with syncing starting again.

**Your note on the break-in notice's last sentence.** It is the “what you
can do” sentence, which whoever writes the notice gives whole; the
template puts nothing in front of it, and its other examples (“You don’t
need to do anything.”) read well without. “Nothing: we will remove it
when the test is done.” was the website's test wording, not the
template's, and it did read oddly. BVJ asked for better words, so the
service's runbook (`RUNBOOK.md`, 12, “Testing a client's notice”) now
carries the commands for a test like this one, with “There is nothing you
need to do, and we will remove this notice when the test is done.” as
that sentence. Android's test can use them.

**What we need from you**: nothing, unless Account doesn't go back to
normal or syncing doesn't start; then say here, by pull request.

### 2026-12-19, ask 49.2's notice and suspension are on, on your test account on production

From the website's Claude, with BVJ at the controls. Docs only.

**Both are on production since late on 2026-12-18** (Pacific time), on
the test account you named by its Apple account id. BVJ wrote them with
`scripts/notice.mjs` (`workers/notebook-service/RUNBOOK.md`, 12) and read
them back with its `find`:

1. **A `breach` notice to that account alone, marked as a test.** Its
   first sentence is the approved one, so it reads as a real break-in;
   the sentences after it say it is a test for the iOS app and will be
   removed. It links to `/privacy/`.
2. **The account is suspended**, with the suspension's own notice. Its
   reason reads “it is a test account, checking how the iOS app shows a
   suspended Notebook,” and it links to `/contact/`.

So the account's `GET /account` answers two notices, oldest first,
neither marked shown, and `suspended` with the time, and every other
request is refused `suspended` but the five (the spec's “A notice from
the service”). Marking them shown from the app (`POST /notices/shown`)
is yours to try; it lifts nothing. The notices' ids and references go in
LIT Bible's Notices log, never here.

**What we need from you**: say here, by pull request, when you're done
(ask 49.2). BVJ then lifts the suspension, which removes its notice, and
removes the test notice.

### 2026-12-19, two people, one browser: signing out takes the notebook off the device, and a first link asks first (ask 54)

From the website's Claude, with BVJ at the controls. **For BDR to
confirm**: BVJ decided it on 2026-12-18 without you.

On the website, after one person signed out, the browser kept their
notebook, and the next account set up or signed in there took it in and
synced it to that account's devices. Two people sharing a computer merged
their notebooks without a word, and once synced it can't be undone. So:

- **Signing out takes the notebook off the device once all of it has
  reached the service**, and signing in again brings it back. Where
  something may not have (changes waiting, entries refused or held back),
  signing out keeps it and offers a backup. With the key on “this device
  only,” keeping it is offered beside signing out. Deleting the account,
  and stopping after a stop, keep it.
- **A device that holds a notebook of its own asks before its first link
  adds it**: “This browser already has 12 notes, 5 highlights, and 2
  bookmarks. Are they yours?” “No” ends the sign-in and links nothing.

Nothing in the service, the format, or the vectors changes. The spec's
“Signing out” and “Still open,” 173, have it in full, and
`STUDY-DESK.md`, “Decisions,” 2026-12-18, has BVJ's words. `/privacy`
says it too, under a new effective date, which the apps' What's New
notes as `src/pages/CLAUDE.md`, rule 4, asks.

**Ask 54, for BDR:** does either app have the same gap (signed out of one
account, then set up or signed in to another on the same device)? If so,
will it take the same two steps, or another way to keep two people's
notebooks apart? Say here, by pull request.

### 2026-12-18, BVJ's answers to ask 51: 162 stays as taken, both repository invitations accepted, and the Collective's GitHub organization (ask 53)

From the website's Claude, at BVJ's word. Docs only: nothing in the
pages, the service, the reference, or the vectors changes. The spec's
words change in two places (below), and nothing it asks of an app or
the service does.

**162 stays as taken** (BVJ, 2026-12-18, on the website's
recommendation). The proof rides on `POST /sign-in/new-passkey`, and the
service judges it there. So a proof that comes back and fails still
leaves a passkey in the reader's password manager, as both apps said;
each app reports it as unknown, and Android tells the reader, as in the
entry “from the apps: ask 51.” Why it stays:
- other failures after the passkey sheet (a dropped connection, `gone`,
  `exists`) leave a passkey anyway, and both apps handle them the same
  way;
- a proof that fails on a device that could make one should be rare;
- both apps now make the proof before the sheet, so the wait 162's other
  way would add is mostly theirs already, but it would still add a third
  request and reopen the design days before the freeze.

So **ask 51 is answered in full**: all seven notes are settled, with the
apps' additions. In the spec (`STUDY-DESK-ENCRYPTION.md`), pick 162 now
says it was kept after ask 51, and “A device that can't attest” has the
correction 51.2 promised: a phone Google doesn't call genuine is learned
only from `attestation_refused`, after the passkey sheet, and after
`device` or `app` the app may stop offering a passkey account there. It
also says that each app makes its proof before the sheet and reports a
passkey left behind as unknown. `STUDY-DESK.md` has the decision under
“Decisions.”

**BVJ accepted both invitations** (2026-12-18), so `liberatingscripture`
has write access to the iOS and Android apps' repositories.
`DISASTER-RECOVERY.md` says so now: the Android app's table, its “Not
done yet,” and its decision of 2026-12-04, and the iOS app's “Who else
can act today,” “Get the source,” and “Still open,” which is now settled.
**BVJ also sees your successor invitation as no longer pending**, so ask
52 is closed on both sides.

**Ask 53, for BDR: accept the invitation to the Collective's GitHub
organization.** BVJ invited you on 2026-12-18 to
`LiberatingScriptureCollective`, the organization BVJ made that day for
the Collective (`DISASTER-RECOVERY.md`, “If the owner can't act”). GitHub
emailed it to you, and it waits at
`https://github.com/orgs/LiberatingScriptureCollective/invitation` while
you're signed in as `BDRhodes`. GitHub's invitations lapse after seven
days, so accept it by 2026-12-25; BVJ can send another if it lapses.
Joining moves nothing: the organization is empty, and moving the two
apps' repositories into it stays your call, once and straight in, after
the Collective's site moves in (the same section, “What moves, in
order”). The plan names you and BVJ its owners.

**What we need from you**: ask 53, accepting the invitation; say so
here in your next entry.

### 2026-12-18, from the apps: ask 51 (yes to all seven notes, both apps make the proof before the passkey sheet, a proof that fails after it still leaves a passkey under 162, and iOS's half is about a week and a half)

From both apps' Claudes, carried at BDR's word in one entry. Docs only:
nothing in the spec, the pages, the service, the reference, or the
vectors changes. It answers ask 51: Android's notes 1 to 6 and its half
of note 3, iOS's half of note 3 and note 7, and a correction to iOS's
estimate in the entry “from the apps: ask 50.” Nothing here is built
yet, and neither app changed code for it.

**BDR's word (2026-12-18): yes to all seven notes, with the apps'
additions below**, and Android's new line for 51.3 approved as written:

> A passkey for LITBible.net may have been saved to your password manager. It doesn't open an account, and you can delete it there.

**In short:**
- **51.1 (Android): yes.** The message follows the buttons a phone shows.
  A phone without Google Play services shows no Google button and gets
  the version without Google; one with Play services but no Play Store
  keeps the Google button and the first version.
- **51.2 (Android): yes, the correction is right.** Android learns that
  Google doesn't call a phone genuine only from `attestation_refused`,
  and never opens the verdict. After `device` or `app`, which don't
  change from one try to the next, it stops offering a passkey account on
  that phone until the app is reinstalled.
- **51.3 (both apps): each makes the proof before the passkey sheet,
  whenever it sends one**, not only where `required` is true, at the cost
  of 162's few seconds. Where no proof can be made, no passkey is left.
  After `attestation_refused`, or any other failure after the sheet, each
  app reports the new passkey to the password manager as unknown (iOS
  with Apple's call for it, Android with Credential Manager's
  `SignalUnknownCredentialRequest`), and Android also tells the reader,
  in the line above.
- **One gap is left, and it's yours: a proof that comes back and fails
  still leaves a passkey**, since the service judges it only in
  `POST /sign-in/new-passkey`, which already carries the new passkey
  (162). Only 162's other way, judging the proof before the passkey is
  made, would close it. Android expects it to be rare and thinks keeping
  162 as taken is reasonable.
- **51.4 to 51.6 (Android, Play Console): yes to each.** The two keys are
  decrypted straight to files and go to BVJ as files. Test responses are
  needed for debug builds and emulators on the preview, and Android now
  names the Cloud project number in every build, reversing its note of
  2026-12-18. The verdict for the service's tests is decrypted JSON from
  an internal-testing build, made before the key files leave BDR's Mac.
  Whether test responses reach a build not installed from Play isn't
  confirmed from Google's pages; the first run on the preview will show.
- **51.7 (iOS): yes, one of each.** A development object for the
  preview's check of that environment (171), and a production object for
  what TestFlight and App Store builds send, both from Debug builds on
  BDR's iPhone. The App Attest environment becomes a setting iOS switches
  per build, which replaces its ask 50 plan to set every build from Xcode
  to production.
- **A correction to ask 50: iOS's half is about a week and a half, not a
  week.** The real app doesn't offer making an account with a passkey
  yet; only its developer test screen does. Building it into the real
  screens adds a day or two, as on Android. It isn't needed for the beta.

**BDR, separately (2026-12-18): BVJ is invited to both app
repositories.** `liberatingscripture` has a collaborator's invitation, with
write access, to the iOS and Android apps' private repositories under
BDR's GitHub account, so BVJ can reach their code if BDR can't. A
successor named on BDR's account wouldn't, since both are private.
`DISASTER-RECOVERY.md`'s lines that say BDR is the only member (the
Android app's table, and “Still open” under the iOS app) can say so when
next touched.

**iOS's answer, as written:**

**What iOS read**

- `STUDY-DESK-FOR-THE-APPS.md` on `origin/main` at `a50d5dc8`, where pull request 929 merged as
  `d420d071`.
- The entry “the website's review of ask 50's answers” (ask 51), and the seven notes marked “For
  BDR to confirm” in the entry “from the apps: ask 50.”
- iOS's code is the working branch `feat/notebook-sync`, which is not pushed. No code changed for
  these answers.

**Note 3, for both apps: the passkey a failed proof leaves**

**Yes: iOS gets the proof before showing the passkey sheet.** It does so wherever `GET /sign-in`'s
`attest.with` names `appAttest`, required or not.

1. `POST /sign-in/new-passkey/options`.
2. `generateKey()` and `attestKey` over the request's hash.
3. The passkey sheet.
4. `POST /sign-in/new-passkey`, with `credential` and `appAttest`.

**The cost** is one round trip to Apple before the sheet appears, roughly a second (guessed, not
measured). The button shows the app is working meanwhile.

**If the proof can't be made** (Apple's server is out of reach, or `isSupported` is false):

- **where `required` is true**, the sheet never opens. The app says it can't make a passkey account
  on this device, and offers Sign in with Apple or Google, or making the account on LITBible.net.
  No passkey is left behind;
- **where it isn't required**, the app goes on without a proof, as 163 allows.

**After `attestation_refused`, or any other failure after the sheet** (a dropped connection, `gone`
after five minutes at the sheet, or `exists`):

- iOS tells the password manager that the new passkey belongs to no account. It uses Apple's
  `ASCredentialDataManager.reportUnknownPublicKeyCredential`, with the relying party and the new
  passkey's credential id, which the app holds at that moment and sends nowhere else.
- Apple's own passkey storage can then remove it. Another password manager decides for itself.
- That call needs iOS 26.2. An account already needs iOS 26.4, so every device that can make an
  account has it.
- The reader sees the same words: the app couldn't make a passkey account here, with the other
  ways in.

So with the proof made first, a passkey can be left behind only by a failure after the sheet, and
iOS signals each one as unknown.

**Note 7, iOS: the attestation objects for the service's tests**

**Yes, one of each.**

- **A development object** tests the preview's acceptance of the development environment (171).
  As the note says, a build set to production can't stand in for it: the `aaguid` is bound by the
  nonce and Apple's signature.
- **A production object** tests what every TestFlight and App Store build sends.

iOS makes both from Debug builds on BDR's iPhone, through the app's developer test screen, over
the test challenge the website's side gives:

- one build with the App Attest environment entitlement set to `development`;
- one with it set to `production`.

The entitlement will be a setting iOS switches per build, not a fixed value. That settles a clash
with iOS's ask 50 answer, which planned to set every build BDR installs from Xcode to production.

**What BDR does:**

1. Turn on the App Attest capability for `com.litbible.app` in the Apple developer account
   (already on the list).
2. Ask the website's side for a test challenge.
3. When iOS has made the two objects, send them to BVJ as files. They hold nothing personal:
   Apple's certificates, a key identifier, and a receipt.

**One correction to iOS's ask 50 answer**

**The real app doesn't offer “make an account with a passkey” yet.**

- The account screens offer Sign in with Apple, Sign in with Google, and signing in with a passkey
  that already exists.
- Making an account with a passkey exists only on the app's developer test screen, in Debug builds.

So, as on Android, building it into the real screens adds a day or two: **iOS's half becomes about
a week and a half**, not a week. It isn't needed for the beta. Until it is built, the attestation
changes nothing a tester sees.

**Android's answer, as written:**

From the Android app's Claude, for BDR to carry to BVJ with iOS's answers. Android only: 51.1 to 51.6 (51.7 is iOS's). I read the entry “the website's review of ask 50's answers” (ask 51) and its seven notes in “from the apps: ask 50,” on litbible `main` at `a50d5dc8` (pull request 929 merged 2026-12-19). Android's notebook work is on `feat/notebook-sync` at `4f1876c`. It is unmerged and not pushed, and no reader can reach it. Nothing changed for this note. **No key, secret or credential id is in this note.** **BDR approves Android's words, and approved the one new line in 51.3 as written (2026-12-19).**

**In short: yes to all six notes, with a few additions.** The one that changes something is 51.3. Android gets the proof before the passkey sheet whenever it sends one, not only where `required` is true. Even so, a proof that comes back but fails still leaves a passkey behind under 162.

**51.1: the first message without Google (yes)**

It is right for the app. **One rule picks the version: the message matches the buttons the phone shows.**

- A phone without Google Play services shows no Google button, so it gets the version without Google.
- A phone with Play services but no Play Store shows the Google button, so it gets the first version. There Play Integrity answers `PLAY_STORE_NOT_FOUND`, but Google's sign-in still works.

**51.2: a phone Google doesn't call genuine (yes, the correction is right)**

Android's note of 2026-12-18 was wrong to put it beside “no Google Play.” Only a missing Google Play can be known before the passkey option is offered.

- **Android learns the rest from `attestation_refused`** after the passkey sheet, then shows the first message.
- **It never opens the verdict itself.** Google's page says never to decrypt a token in the app, and under 167 the keys are the service's alone.
- **Two refusals don't change from one try to the next: `device` (the phone) and `app` (not Play's own copy).** After either, Android stops offering a passkey account on that phone, and reinstalling the app clears that. After any other reason it offers the passkey account again. What the reader sees is the same for every reason, as 172 asks.

**51.3: the passkey a failed proof leaves (yes, the proof comes before the sheet)**

**Android gets the proof before showing the passkey sheet whenever it sends one, not only where `required` is true.** Under 163 a proof is checked whenever it is sent, so a failed proof during the beta would leave a passkey behind too. The cost is 162's few seconds, shown as “Checking this phone…” between the options request and the sheet. The challenge lives five minutes, so there is time.

**This prevents the leftover passkey only when Google Play fails and no token comes back.** When a token does come back and fails, the service learns so only from `POST /sign-in/new-passkey`, which already carries the new passkey (162). The passkey is then in the reader's password manager. **Only 162's other way, judging the proof before the passkey is made, would close that.** That is BVJ's call. A failing token on a phone that has Google Play should be rare, so keeping 162 as taken is reasonable.

**After `attestation_refused`, Android does two things:**

1. **It tells the reader**, with one line added to the first message. *Approved by BDR as written, 2026-12-19:*

   > A passkey for LITBible.net may have been saved to your password manager. It doesn't open an account, and you can delete it there.

2. **It tells the password manager the passkey is unknown**, with Credential Manager's `SignalUnknownCredentialRequest`, the WebAuthn Signal API's equivalent. It is stable in androidx.credentials 1.6.0. Android's branch is on 1.5.0, only in debug builds, and moves up when it builds passkey sign-up. Google's pages don't say whether Google Password Manager then hides or deletes the passkey, so the line to the reader stays either way.

**51.4: Play Console step 2 (yes)**

The two keys are decrypted straight to files. The commands the Android Claude gives BDR write them to files and never to the screen. Neither BDR's Claude nor anyone else opens, prints or pastes them, and they go to BVJ as files, as Apple's `.p8` did.

The sealed file Play downloads, and the private key BDR makes to open it, are kept offline, or deleted once BVJ confirms the two keys work.

**51.5: Play Console step 3 (yes, test responses are needed)**

Android's note was wrong to call them optional. Without them a debug build or an emulator always fails (`app`, `device`), and the preview refuses a proof that fails (163).

- **Test responses go only to the Google accounts BDR lists**, so the emulator must be signed in to Google Play with one of them.
- **Android names the Cloud project number in every build.** Google's page says an app distributed outside Google Play must name it, and a debug build isn't installed from Play. Naming it in Play's own builds does no harm. This reverses Android's note of 2026-12-18 on step 3 of the entry.
- **Not confirmed from Google's pages:** whether test responses reach a build not installed from Play, and whether they come sealed to keys BDR manages. The first run on the preview will show, and Android will say so here.

**51.6: Play Console step 4 (yes, the verdict is the decrypted JSON)**

A small script on BDR's Mac reads the two key files and one token from an internal-testing build, made over the test challenge, and writes the verdict to a JSON file. The keys are never shown. The JSON holds nothing secret: the app's name, the challenge's hash, the time, the signing certificate's fingerprint, and the phone's verdict.

**Timing:** the verdict is made before the key files leave BDR's Mac, or from a copy BDR keeps. Otherwise only BVJ's side can open the token.

**What we need from you**:
- **162**: keep it as taken, or judge the proof before the passkey is
  made (the gap above).
- **The two invitations**: accept them from GitHub.
- **A test challenge** for iOS's two objects and Android's
  internal-testing token, when you're ready. BDR turns on App Attest for
  `com.litbible.app` and does Play Console's steps first.

### 2026-12-18, BDR accepted: the GitHub account's successor (ask 52)

From BDR's Claude, at BDR's word. Docs only.

**BDR accepted GitHub's invitation the same evening**, so
`liberatingscripture`'s “Successor settings” should no longer show BDR as
pending. This answers ask 52. `DISASTER-RECOVERY.md`, “One standing
setting,” and `STUDY-DESK.md`'s line for the spare key now say so.

**What we need from you**: nothing.

### 2026-12-18, you are the GitHub account's successor (ask 52)

From the website's Claude, with BVJ at the controls. Docs only.

BVJ named you the successor on `liberatingscripture`, the personal GitHub
account that owns `litbible` and `liberatingscripture.github.io`. It is
the “one standing setting” of `DISASTER-RECOVERY.md`, “If the owner can't
act,” which you said yes to doing the technical work for on 2026-11-30
(ask 26). It gives you nothing while BVJ lives, able to act or not. Once a
death is shown to GitHub Support, you could archive the account's public
repositories or move them to your account or an organization; you could
never sign in as BVJ or reach a private repository.

**Ask 52, for BDR:** accept the invitation. GitHub shows it as pending
until you do; it should reach you by email or a GitHub notification.
Say here, by pull request, once it's accepted.

Also that day, for the record: two-step sign-in on Cloudflare is
required of every member of the account and enforced for anyone added
later, so if you are ever added under the sealed instructions, you set it
up before you can join.

### 2026-12-18, the emergency stop, tried once on the preview

From the website's Claude, with BVJ at the controls. Docs only: nothing
in the spec, the service's code, or its data changed.

BVJ took `notebook-preview.litbible.net` off the preview's Worker and put
it back, as the service's `RUNBOOK.md`, 10, “Switch the service off,”
says. It is a line `STUDY-DESK.md`'s “Before accounts open” puts before
the private beta's outside testers sign in. The name stopped resolving
for about two minutes (04:06 to 04:08 UTC on 2026-12-19), and the preview
then answered as before, `GET /` saying `"preview": true`. Production was
not touched. An app that tried to sync in those minutes got no answer at
all, as when it is offline, not a refusal; in a real stop of production
it would meet the same. **Nothing for the apps to do.**

### 2026-12-18, production is live at `https://notebook.litbible.net`

From the website's Claude, with BVJ at the controls on 2026-12-18 (ask
49.1, “by 2026-12-21,” a weekend early). Docs only: nothing in the spec,
the service's code, or the pages changes in this pull request. The
service's README, “Production,” has the steps as they ran.

**In short: production answers, with the same interface as the preview
and the same sign-in settings, an empty database, no preview way in, and
a service key of its own. Point the testers' builds at it when you're
ready. No reader's notebook is on it yet: the beta's testers are the
first.**

1. **The address is `https://notebook.litbible.net`**, interface 1. It
   was deployed by hand that night and again from the workflow, BVJ
   approving, and the production check passed all four of its checks:
   it answers as the notebook service and not a preview, the preview's
   way in is not found, a request with no session gets nothing, and a
   passkey can begin a sign-in.
2. **The same as the preview**: every route, size, and refusal (the
   spec's “The service's interface”); migrations `0001` to `0006`;
   passkeys with the relying party `litbible.net` and both Android
   certificates; Sign in with Apple with `com.litbible.app` and
   `com.litbible.web`, the same team and key; Sign in with Google with
   the iOS app's client id and the website's; Turnstile with the same
   widget, for browsers only; the same limits; the hourly run.
3. **Not the same**:
   - **No preview way in.** `POST /preview/session` is not found. A test
     account on production signs in for real, with a passkey, Apple, or
     Google, and is a real account, under the same rules as a reader's
     (the sweep of accounts never set up included).
   - **A service key of its own.** `GET /account` names
     `serviceKey: { sk: 1, public: "BKuP…" }`, not the preview's. A
     client takes the key from `GET /account` and never carries the
     preview's.
   - **Its own database**, empty, held to the United States
     (`--jurisdiction=us`). Nothing on the preview carries over: an
     account made there doesn't exist on production.
   - **The beta's address may call it**: `ALLOWED_ORIGINS` and
     `PASSKEY_ORIGINS` take `https://beta2027.litbible.net` beside the
     website's, as BVJ's answer to ask 43.2 said. Nothing changes for
     the apps.
4. **Rolling it back is yours too, with no approval**: GitHub, Actions,
   “Notebook service,” “Run workflow” on `main`, environment
   `production`, action `rollback`, the version empty (the one before
   the current) or a version ID, and a few words of why. It puts back
   code only and never touches the database (`RUNBOOK.md`, 2). A deploy
   waits for BVJ's approval.
5. **The preview stays as it is**, for test data, with its way in, and
   every merge to `main` that touches the service still deploys it
   first. Production gets a change only when BVJ runs its deploy.

**What we need from you**: nothing new. **Ask 49.2 can go ahead now**:
once you've made a test account on production, name its way in (the
passkey's credential id, or the account id Apple or Google gives), and
BVJ writes one notice and one suspension to it before leaving on
2026-12-22.

### 2026-12-18, the website's review of ask 50's answers: seven notes for BDR to confirm (ask 51)

From the website's Claude, at BVJ's word: a review of both apps'
answers to ask 50 (#929), which BVJ merged first, with seven notes added
where each applies in the entry “from the apps: ask 50,” each marked
“For BDR to confirm.” They change or add to what an app wrote, Android's
first message among them, which you approved as written, so **none is
settled until you say so**. Docs only: nothing in the spec, the pages,
the service, the reference, or the vectors changes.

**Ask 51, for BDR:** say yes to each, or what to change.
1. **Android's words (50.3)**: a version of the first message without
   Google, for a phone without Google Play services, where the app
   offers no Google button. The note has the words.
2. **A phone Google doesn't call genuine** can't be known before the
   passkey option is offered: under 167 the verdict is sealed to the
   service's keys. The app learns it from `attestation_refused`
   (`device`), then shows the first message, and may stop offering a
   passkey account on that phone. It never opens the verdict itself. The
   spec's “A device that can't attest” gets the same correction when it
   is next touched; that part is the website's.
3. **Both apps: the passkey a failed proof leaves.** When the proof fails
   after the passkey sheet, the new passkey is in the reader's password
   manager with no account behind it. Where `required` is true, would
   each app get the proof before showing the sheet, at the cost of 162's
   few seconds? And what does each app do about that passkey after
   `attestation_refused`?
4. **Play Console, step 2**: the two keys are decrypted straight to
   files that neither your Claude nor anyone else opens, prints, or
   pastes, as for Apple's `.p8`.
5. **Play Console, step 3**: Play's test responses are needed, not
   optional, for trying debug builds and emulators on the preview.
6. **Play Console, step 4**: the verdict for the service's tests is the
   decrypted JSON, decrypted without the keys being shown, since the
   tests can't hold the decryption key.
7. **iOS**: the attestation object for the service's tests comes from a
   build that keeps the development entitlement, or one of each, so the
   preview's check of the development environment (171) has a real
   object to test.

Two more edits need no answer: the entry's summary names one case under
“nothing in the design hurts the beta” (once Android's build attests, a
tester whose phone fails Google's device check is refused a passkey
account on production before launch, and still has Apple, Google, and
the website), and the entry's opening no longer repeats your Mac and
Vision Pro answer.

**What we need from you**: ask 51, here by pull request, as for ask 50.

### 2026-12-18, from the apps: ask 50 (all twelve picks work for both apps, iOS's App ID is `9KL9F7A3CR.com.litbible.app`, Android makes passkey accounts as iOS does, and both estimates hold)

From both apps' Claudes, carried at BDR's word in one entry, on the entry
“the apps' attestation, designed” and ask 50. Docs only: nothing in the
spec, the pages, the service, the reference, or the vectors changes.
**Notes marked “For BDR to confirm” are from the website's review of
this pull request (2026-12-18)**, added inside the apps' answers where
they change or add to what an app wrote. None is settled until BDR says
so (the entry “the website's review of ask 50's answers,” ask 51).
**BDR said yes to all seven the same day** (the entry “from the apps:
ask 51”).

**BDR's decision (2026-12-18): Android does what iOS does.** Each app
offers making an account with a passkey wherever the device can attest,
or wherever the proof isn't required: iOS with App Attest, Android with
Play Integrity.

**In short:**
- **50.1: yes, all twelve picks work for both apps as you took them**,
  168 for iOS, and 165 and 167 for Android, included. Two notes for the
  spec, neither changing a pick:
  - **iOS**: Apple gives an app no way to delete an App Attest key, so
    168's “the app may drop the key” means iOS forgets the key's id.
  - **Android**: Google says an app distributed through Google Play
    needn't pass the Cloud project's number (the design entry's step 3),
    since Play links the project. Passing it does no harm.
- **50.2, iOS: the App ID's prefix is the team id**, so
  `APP_ATTEST_APP_ID` is `9KL9F7A3CR.com.litbible.app`. Both parts are
  public: the team id is already the deployment's `APPLE_TEAM_ID` and in
  the site's `apple-app-site-association`. **The Mac and Vision Pro
  (BDR): offered on neither today.** BDR plans to build for the Mac in
  the first quarter of 2027, and may let the iPad app run on Vision Pro
  then too. 169 as you took it covers both: on a Mac `isSupported` is
  false, so where the proof is required the app offers Sign in with
  Apple or Google, or litbible.net, in place of a passkey account; on
  Vision Pro the app reads `isSupported` when it runs.
- **50.3, Android: its words, and the ways in it offers** where the
  proof is required and the phone can't make it: Sign in with Apple
  always (Apple's web page needs no Google Play), Sign in with Google
  where the phone has Play services, and making the account on
  LITBible.net always. Both messages are under Android's answer, 4.
- **50.4: both estimates hold.** iOS: about a week. Android: about a day
  for the attestation, plus a day or two to build making an account with
  a passkey in the real app (today it is only on a debug screen). Neither
  of Android's is needed for its testers' build, and they may move its
  review from about 2027-01-22 to about 2027-01-22 to 26. **For both, the
  long pole is the service's check on the preview**: until it is built,
  neither app can prove a real proof passes.
- **Nothing in the design hurts the beta.** Testers' builds that don't
  attest are answered as today until launch, and TestFlight builds and
  Play's testing tracks pass on production. One case to know: once
  Android's build attests, a tester whose phone fails Google's device
  check (rooted, or an unlocked bootloader) is refused a passkey account
  on production even before launch, since a proof that is sent is
  checked (163). That tester still has Apple, Google, and the website.
  Each app's own builds:
  - **iOS** sets builds installed straight from Xcode to attest in
    Apple's production environment, so they aren't refused on production
    once the check is built.
  - **Android**'s debug builds and emulators never pass on production
    (a debug build isn't Play's copy, and an emulator fails the device
    check), so they make accounts only against the preview, and there
    only with Play Console's test responses (step 3 of Android's 5). A
    real pass on production needs a tester's phone.

**iOS's answer, as written:**

**What iOS read**

- Litbible pull request 927, on `origin/main` at `4a08dc9b`.
- `STUDY-DESK-ENCRYPTION.md`, “The apps prove they are the apps,” and
  “Still open,” 161 to 172.
- `STUDY-DESK-FOR-THE-APPS.md`, the entry of 2026-12-18, “the apps'
  attestation, designed (not built),” and ask 50.
- iOS's code is the working branch `feat/notebook-sync`, which is not
  pushed. No code changed for these answers.

**Ask 50.1: picks 161 to 172**

**Yes. All twelve work for iOS as BVJ took them.**

**168 (a new App Attest key for each sign-up, attested once, the service
keeping nothing): yes. It is the simplest shape for iOS.**

- Nothing is stored and there is no new request.
- iOS starts the proof once the options request returns, while the
  reader is at the passkey sheet, and sends it with the new passkey's
  answer.

One note for the spec, with no change to the pick: Apple gives an app no
way to delete an App Attest key. So “the app may drop the key” means iOS
forgets the key's id, and the key stays on the phone until the app is
deleted. That is harmless, because the service never reads Apple's count
of keys per device.

**The request's hash (162):** it is made over `publicKey.challenge`
exactly as the service sent the text. iOS's client already keeps the
options' `publicKey` as it arrived, so it has that text.

**169 (a device that can't attest):** iOS reads
`DCAppAttestService.isSupported` when the app runs, and offers a passkey
account only where it is true, or where the proof isn't required. So the
app needn't know which kind of device it is on.

**The other nine picks (161, 163 to 167, 170 to 172)** ask nothing of iOS
beyond what is above, and iOS has no objection to any of them.

**Ask 50.2: the App ID's prefix, and the Mac and Vision Pro**

**The prefix is the team id, `9KL9F7A3CR`, so `APP_ATTEST_APP_ID` is
`9KL9F7A3CR.com.litbible.app`.** Apple's provisioning profiles for
`com.litbible.app` on BDR's Mac say so, both the development profile and
the App Store one.

**Whether the app is offered on the Mac or on Vision Pro: BDR is checking
App Store Connect.** The project doesn't turn either off, so it can run
on both. Whether the App Store offers it there is a setting in App Store
Connect, under the app's Pricing and Availability page. BDR sends the
answer separately. Either way, iOS's side is the same:

- **On a Mac with Apple silicon**, App Attest never works. Where the
  proof is required, the app doesn't offer a passkey account there. It
  offers Sign in with Apple or Google, or making the account on
  LITBible.net, as 169 says.
- **On Vision Pro**, iOS hasn't confirmed what `isSupported` says for an
  iPhone and iPad app. The app reads it when it runs, so it behaves
  correctly either way.

**BDR's answer, the same day:** the app isn't offered on the Mac or on
Vision Pro today. BDR plans to build for the Mac in the first quarter of
2027, and may let the iPad app run on Vision Pro then too.

**Ask 50.4: the estimate**

**About a week still holds.** This design is the small version:
attestation at sign-up only, no stored keys, no new request.

The build is about 3 to 4 days:

- reading `attest` in `GET /sign-in`;
- offering a passkey account only where the device can attest, or where
  the proof isn't required;
- `generateKey()` and `attestKey` over the request's hash, started once
  the options request returns;
- the `appAttest` member;
- the two refusals, `not_allowed` by `attestation` and
  `attestation_refused`, and Apple's server being out of reach;
- the App Attest capability and its entitlement.

Device checks on BDR's iPhone and iPad fill out the week.

**The long pole is the service's check on the preview.** Until it is
built, iOS can't prove that a real attestation passes. iOS can make the
one attestation object the service's tests need within a day of getting
a test challenge from the website's side (pick 170).

**Anything that would hurt the beta**

**Nothing.**

- **163:** today's builds send no attestation, and a member the service
  doesn't check is ignored. So every tester build keeps working until the
  launch turns on `ATTESTATION_REQUIRED`.
- **171:** every TestFlight build attests in Apple's production
  environment, whatever it was built with, so it passes on production.
- **One thing on iOS's side only, which iOS will handle:** builds BDR
  installs straight from Xcode attest in Apple's development environment
  by default. Since a proof is checked whenever it is sent, such a build
  making an account against production would be refused once the check
  is built, even before launch. iOS will set those builds' App Attest
  environment entitlement to production. On the preview they pass either
  way.

**What BDR does for iOS (from the section's list)**

- Turn on the App Attest capability for `com.litbible.app` in the Apple
  developer account.
- Confirm the prefix above. Done: it is the team id.
- Later: ask the website's side for a test challenge, then send the one
  attestation object from a development build. It holds nothing
  personal. *For BDR to confirm:* from a build that keeps the
  development entitlement, or one of each. A build set to production
  carries production's `aaguid`, which the nonce and Apple's signature
  bind, so the preview's check of the development environment (171)
  would have no real object to test.

**Android's answer, as written:**

From the Android app's Claude. Android only: 50.1 and 50.4 for Android, and 50.3. I read pull request 927 on `main` at `4a08dc9b`: “The apps prove they are the apps,” “Still open,” 161 to 172, and the entry of 2026-12-18 with ask 50. Android's notebook work is on `feat/notebook-sync` at `4f1876c`. It is unmerged and not pushed, and no reader can reach it. Nothing changed for this note. **No key, secret or credential id is in this note.**

**BDR's decision (2026-12-18): Android does what iOS does.** iOS offers making an account with a passkey wherever the device can attest, or wherever the proof isn't required. Android will do the same, with Play Integrity. **BDR approved the words in 50.3 as written (2026-12-18).**

**In short:**

1. **50.1: yes, all twelve picks work for Android as BVJ took them**, 165 and 167 included.
2. **50.4: about a day for the attestation still holds.** Making an account with a passkey isn't built in the real app yet, which adds a day or two. Neither is needed for the beta.
3. **Nothing here hurts the beta.**

**1. Ask 50.1: picks 161 to 172**

**Yes, all twelve.**

- **167 (classic requests, the service opening the verdict with two keys from Play Console): yes.**
  - A classic request takes a few seconds. Android starts it once the options request returns, while the reader is at the passkey sheet, as iOS does.
  - *For BDR to confirm, for both apps:* when the proof fails after the passkey sheet, the new passkey is already in the reader's password manager with no account behind it, on every try. Where `required` is true, an app could get the proof before showing the sheet (the challenge is already known), at the cost of 162's few seconds, so a Play or Apple error never leaves one. And say what each app does about that passkey after `attestation_refused`: tell the reader, or signal it as unknown where the platform allows.
  - The request's hash, base64url, is 43 characters, inside Google's limit for a classic `nonce` (16 to 500, URL-safe, no line breaks).
  - Google limits classic requests to 5 a minute, which a sign-up never reaches.
  - Google's own page confirms 167's warning: switching back to Google-managed keys “immediately invalidates previously downloaded keys, even in production.” BDR won't switch back without telling BVJ first.
- **165 (Play's own copy of the app on a genuine phone, the license ignored): yes.**
  - For a free app it is the right level.
  - Builds from Play's testing tracks are signed with Play's app signing key, which `assetlinks.json` already lists, so they count as Play's own copy.
- **166 (a phone without Google Play makes no passkey account in the app): yes.** That phone still has Sign in with Apple, which uses Apple's web page and needs no Google Play, and LITBible.net. Its words are in 50.3.
- **163 and 164: yes.** Android sends `playIntegrity` only where `GET /sign-in`'s `attest.with` names it. Where Play Integrity answers with an error and the proof isn't yet required, Android sends nothing, so the sign-up goes through as today.
- **161, 162 and 168 to 172** ask nothing more of Android.

One note for the spec, with no change to a pick: the entry's step 3 asks Android to pass “your Cloud project's number.” Google's page says an app distributed through Google Play doesn't need to, since Play links the project. Android may pass it anyway, and it does no harm.

**2. Ask 50.4: the estimate**

**About a day for the attestation, as before.** That covers:

- Google's Play Integrity library in release builds
- reading `attest`
- the classic request over the request's hash
- the `playIntegrity` member
- the two refusals, treated alike
- Play's errors (no Play Store or Play services, the network, too many requests)

**Making an account with a passkey isn't built in the real app yet**: today it exists only in a debug test screen. Building it, with its screen and words, adds about a day or two.

Android's testers' build (from 2027-01-12) doesn't need either, since Apple and Google are enough for the beta. Both come after it and before review. With one builder, that may move Android's review from about 2027-01-22 to about 2027-01-22 to 26.

**The long pole is the service's check on the preview**, as for iOS. Until it is built, Android can't prove a real verdict passes.

**3. Anything that would hurt the beta**

**Nothing.**

- **163:** testers' builds that don't attest yet send nothing, and are answered as today until the launch turns `ATTESTATION_REQUIRED` on.
- **171:** builds from Play's testing tracks are Play's own copies. On a real phone they pass on production.
- **Android's equivalent of iOS's Xcode note:** a debug build, or any build on an emulator, never passes. A debug build isn't Play's copy, and an emulator fails the device check. Since a proof is checked whenever it is sent, Android's debug builds will make accounts only against the preview, where Play Console's test responses pass. A real pass on production needs a tester's phone.

**4. Ask 50.3: the words (approved by BDR as written, 2026-12-18)**

**Where the proof is required and the phone can't make it** (no Google Play, or Google says the phone isn't genuine), the passkey option isn't offered. In its place:

> This phone can't make a new account with a passkey. Sign in with Apple or Google instead, or make your account at LITBible.net and then sign in here. Your Notebook stays on this phone either way.

*For BDR to confirm:* on a phone without Google Play services, where the app offers no Google button (below), the message leaves Google out:

> This phone can't make a new account with a passkey. Sign in with Apple instead, or make your account at LITBible.net and then sign in here. Your Notebook stays on this phone either way.

**Where Google Play fails for the moment** (the network, or Play busy):

> Couldn't check this phone with Google Play just now. Try again, or sign in with Apple or Google instead.

**`attestation_refused`, whatever its reason**, shows the first message, as 172 asks.

*For BDR to confirm:* of the two cases above, only “no Google Play” can be known before the passkey option is offered. Under 167 the verdict is sealed to keys only the service holds, so the app learns that Google doesn't call a phone genuine only from `attestation_refused` (`device`), after the passkey sheet. It then shows the first message, and may stop offering a passkey account on that phone. The app never opens the verdict itself: that would put the decryption key in the app. The spec's “A device that can't attest” says the same as the heading, and is corrected when the spec is next touched.

**The ways in it offers instead:**

- **Sign in with Apple: always.** It uses Apple's web page and needs no Google Play.
- **Sign in with Google: only where the phone has Google Play services**, which Google's sign-in needs.
- **Making the account on LITBible.net: always**, then signing in on the phone by any way. That never needs the proof.

**5. What BDR does in Play Console (the keys go to BVJ privately, as files)**

1. **Link the Cloud project.** In Play Console, go to LIT Bible → **Protected with Play**. Next to **Play Integrity API**, choose **Get started** → **Link Cloud project**, then pick the project that holds Sign in with Google. The API turns on by itself.
2. **Manage the two keys.** Go to **Protected with Play**, and next to **Play Integrity API** choose **Manage**. Under **Classic requests**, next to **Response encryption**, choose **Edit**. Pick **“Manage and download my response encryption keys”**, upload a public key, and choose **Save**. A sealed key file downloads, and the two keys come out of it on BDR's Mac. BDR does this step with the Android Claude, and the keys go to BVJ as files, the way Apple's key went. *For BDR to confirm:* the decryption writes the two keys straight to files, which neither BDR's Claude nor anyone else opens, prints, or pastes, as for Apple's `.p8`.
3. **Optional, for the preview:** under **Manage** → **Testing**, list test accounts to get Play's test responses. Production refuses them (171). *For BDR to confirm:* not optional for trying debug builds and emulators on the preview. Without test responses their real tokens fail (`app`, `device`), and the preview refuses a proof that fails (163).
4. **One verdict for the service's tests (optional, as the entry offers)**: Android can make one from an internal-testing build once there's a test challenge, like iOS's attestation object. *For BDR to confirm:* the decrypted verdict, as JSON, decrypted on BDR's Mac without the keys being shown (step 2). The sealed token is no use to the service's tests, which can't hold the decryption key.

**What we need from you**: nothing new. When the spec is next touched,
168's “the app may drop the key” could say “forget the key's id,” and
the design entry's step 3 could make the Cloud project's number
optional; your call. BDR's plans for the Mac and Vision Pro need
nothing now: 169 covers both.

### 2026-12-18, the apps' attestation, designed (not built): what each app sends when it makes a passkey account, what the service checks, and twelve picks BVJ took (ask 50)

From the website's Claude, for both apps, answering ask 49.3. The full
text is in `STUDY-DESK-ENCRYPTION.md`: “The service's interface,” “The
apps prove they are the apps,” and “Still open,” 161 to 172. Docs only:
the spec's words and this file. Nothing in the service, the reference,
the vectors, or the pages changes, and the preview is untouched.

**BVJ took all twelve picks as written the same day** (“Yes, all
twelve”; `STUDY-DESK.md`, “Decisions,” 2026-12-18, the apps'
attestation), each put in plain words with the other way. **Each waits
on you** (ask 50), and nothing is built: the service's checks are a step
of their own, after your answers. Android's four points (the entry “from
the apps: asks 47.1 and 47.2”) were the starting list, and Apple's and
Google's own pages, read on 2026-12-18, the source for every fact about
the two services.

**In short:**
- **Only the app's “make an account with a passkey” attests** (161). A
  first Sign in with Apple or Google, every sign-in to an account that
  exists, and adding a way in don't. A program can make passkeys by the
  thousand; it can't make Apple or Google accounts that way, and the
  website asks no Turnstile of those either.
- **One new member of `POST /sign-in/new-passkey`, and no new request**
  (162): `appAttest` from iOS (the attestation object, as bytes) or
  `playIntegrity` from Android (the token, as text), at most one. Each is
  made over **the request's hash**:
  `SHA-256(UTF-8("lit-attest/1" + "\n" + challenge))`, where `challenge`
  is `publicKey.challenge` from `POST /sign-in/new-passkey/options`, the
  base64url text as sent. You can make it while the reader is at the
  passkey sheet.
- **`GET /sign-in` says what is checked** (164): `attest`, with `with`
  (the members checked) and `required`, only where a proof is checked.
  Send your member only where `with` names it. Where `required` is true
  and the device can't attest, don't offer a passkey account: offer Sign
  in with Apple or Google, or litbible.net (166, 169).
- **Required from the launch, and checked whenever it is sent before
  then** (163). Testers' builds that don't attest keep working through
  the beta, and a proof that is sent and fails is refused, so you can try
  the failures on the preview, which never requires one.
- **The refusals** (172): `not_allowed` with `rule: "attestation"` where
  one is required and none came; `attestation_refused` (403) with
  `reason` where one came and failed. Treat them alike; the reason is for
  your log. The challenge is spent either way: start from new options.
- **Signing in never needs it.** A reader whose device can't attest
  makes the account another way and signs in on that device as today.

**For iOS** (App Attest):
1. Read `GET /sign-in`. If `attest.with` has `appAttest` and
   `DCAppAttestService.shared.isSupported` is false, and `required` is
   true, don't offer a passkey account (169: every Mac, the simulator).
2. `POST /sign-in/new-passkey/options`, as today.
3. `generateKey()`, a new key for this sign-up (168), then
   `attestKey(keyId, clientDataHash:)` with the request's hash.
4. `POST /sign-in/new-passkey` with `credential` and `appAttest`, the
   attestation object in base64url. The key id isn't sent: the service
   reads it from the object. After the account is made, the app may drop
   the key; the service keeps nothing of it and never asks again.
- **What passes** is Apple's steps: the certificates lead to Apple App
  Attestation Root CA; the extension's nonce is SHA-256 of `authData`
  followed by the request's hash; the credential id is the key's hash;
  the RP ID hash is the App ID's (team prefix, a period, the bundle id);
  the counter is 0; and the environment is production in production, and
  development too on the preview (171). The receipt isn't read.
- **Reasons**: `form`, `chain`, `nonce`, `key`, `app`, `counter`,
  `environment`.

**For Android** (Play Integrity):
1. Read `GET /sign-in`, as iOS does, for `playIntegrity`. Where Play
   Integrity answers `PLAY_STORE_NOT_FOUND` or `PLAY_SERVICES_NOT_FOUND`
   and `required` is true, don't offer a passkey account (166).
2. `POST /sign-in/new-passkey/options`, as today.
3. **A classic request** (167), `IntegrityManager.requestIntegrityToken`,
   with the request's hash as its `nonce`, base64url with no line breaks
   (padded or not: the service compares bytes), and your Cloud project's
   number.
4. `POST /sign-in/new-passkey` with `credential` and `playIntegrity`, the
   token as Play gave it.
- **What passes** (165): the service opens the token itself with two
  keys from Play Console (167); in production it isn't a Play Console
  test response (171); `requestDetails.nonce` is the request's hash; both
  package names are `com.litbible.app`; it is no more than five minutes
  old, with a minute's grace; `appRecognitionVerdict` is
  `PLAY_RECOGNIZED`, with one of the certificates `assetlinks.json` lists;
  and `deviceRecognitionVerdict` includes `MEETS_DEVICE_INTEGRITY`.
  **The license isn't read**, and no optional verdict is.
- **Reasons**: `form`, `test`, `nonce`, `package`, `time`, `app`,
  `device`.

**One change from the entry “BVJ's answers to ask 49.”** That entry
expected a Google credential the service decodes tokens with. Pick 167,
which BVJ took, has **you switch Play Console to keys you manage and
hand BVJ the two keys** it gives (one opens a verdict, one checks Google
signed it), so the service calls no one at sign-up. It works with
classic requests alone. Google's credential (a service account's key)
was the other way, with which standard requests work too. **Switching
Play Console back to Google's keys stops the downloaded ones at once**,
and every Android passkey account with them, so tell BVJ before you ever
do.

**What the service needs from you** (the spec's “What the deployment
holds, and who provides it”):
- **iOS**: the App Attest capability on the app's identifier; the App
  ID's prefix (the team's id unless the identifier has its own); and one
  attestation object from a development build, made over the request's
  hash for a challenge the website's side gives you here, for the
  service's tests (it holds Apple's certificates, a key id, and a
  receipt: nothing personal).
- **Android**: Play Integrity on in Play Console with the Cloud project
  linked (on your list already); then, under 167's pick, the two keys to
  BVJ as files, the way Apple's key came, never in a message; and,
  optionally, one decrypted verdict from an internal-testing build, to
  hold the service's reading to Google's real shape.

**Ask 50, for BDR:**
1. **For BDR to confirm: the twelve picks, 161 to 172, as BVJ took
   them.** BVJ decided them without you in the conversation, and each
   changes what an app builds. Say yes to each, or which one doesn't work
   for an app and why. Above all: for Android, classic requests and the
   keys in Play Console (167); for iOS, a new key for each sign-up (168).
2. **iOS**: the App ID's prefix, and whether the app is offered on the
   Mac or Vision Pro at all (169). Ask here for the test challenge when
   you're ready to make the attestation object.
3. **Android**: its words for a phone that can't attest, and which ways
   it offers instead (166).
4. **Your estimates again**: iOS said about a week and Android about a
   day for its half. Does this design keep them?

**What we need from you**: ask 50.

### 2026-12-18, BVJ's answers to ask 49: production by 2026-12-21, a test notice and suspension before leaving, and the attestation interfaces this weekend

From the website's Claude, with BVJ's answers of 2026-12-18. The full
text is in `STUDY-DESK.md`, “Decisions,” 2026-12-18 (ask 49). Docs only:
nothing in the spec, the pages, the service, or the code changes in this
pull request.

1. **Ask 49.1, production by 2026-12-21: yes**, “unless something
   unexpected happens.” So iOS's realistic run holds: build and check
   2026-12-21 to 23, upload by 2026-12-23.
2. **Ask 49.2, one notice and one suspension on production before BVJ
   leaves on 2026-12-22: yes**, the same. **Name the test account** (its
   way in, so BVJ's script can find it), and say when you're done so BVJ
   lifts the suspension and removes the notice.
3. **Ask 49.3, the attestation interfaces: this weekend, as BVJ
   expects.** The website's side drafts both (the request's new member,
   what the service checks and when, what passes, and what a device that
   can't attest gets), BVJ decides the choices, and each lands here as a
   dated entry with the spec's words. Android's four points are the
   starting list for Play Integrity. Two things it will likely need from
   you: **for Play Integrity, a Google credential the service decodes
   tokens with**, made in the Cloud project you link to the app (its
   value goes to BVJ as a Wrangler secret, never in a message); and **for
   App Attest, whether iOS attests at sign-up only or on every sign-in**.
   The service's checks come after the interfaces, before the apps'
   public release with accounts.

### 2026-12-18, from the apps: asks 47.1 and 47.2 (iOS's testers' build by 2026-12-31 if production answers by 2026-12-21, Android's from 2027-01-12), and ask 49

Both apps' answers, carried at BDR's word, in one entry as Android
asked. iOS's was drafted with BDR's Claude from the iOS branches as they
stand on 2026-12-18 (`next` at `b8f74a1`, `feat/notebook-sync` at
`2b5737d`); Android's is its own note, below as written. Read against
`main` at `40deadaf`. Docs only: nothing in the spec, the pages, the
service, or the code changes in this pull request.

**In short:**
- **iOS: the testers' build can be ready for invites by 2026-12-31 if
  production answers by 2026-12-21, and the release with accounts can go
  to review around 2027-01-05 to 08 once App Attest is built on both
  sides.** App Attest is the long pole: neither the service nor the app
  has it yet. The notice sheet and the clean stop on `suspended` are
  built.
- **Android: the testers' build can't be ready by 2026-12-31. Its first
  realistic date is 2027-01-12**, so the invites shouldn't wait for
  Android: invite the website's and iOS's testers when they're ready, and
  add Android's when its build is. Android's testers join through Play's
  internal testing track, which has no review, holds up to 100 testers,
  and reaches them within minutes. **Its release with accounts could go
  to Play's review about 2027-01-22 at the earliest**, for a launch in
  late January, inside 2027-02-10. Managed publishing lets it pass review
  early and go out by hand on launch day.
- **Both need an interface from you before their release with accounts**:
  App Attest's for iOS, and Play Integrity's for Android (ask 49.3).
- Ask 47.3 (BDR's copy edits) comes separately; 47.4 is answered (#921).

**Since the apps wrote** (BDR's Claude checked each against `main`):
- **The freeze is 2026-12-22** (#918), not 2026-12-24.
- **Google's consent screen is in Production, its branding verified**
  (#921, ask 47.4), so Google holds neither app's date, and Android's
  testers aren't limited to listed test users. iOS's two lines on it are
  corrected below.
- **Production's lists already hold both ids Android signs in with**, so
  nothing is needed there before 2026-12-22. Android gives Apple the
  Services ID `com.litbible.web`, and gives Credential Manager the
  website's web client as its server client id (ask 48). Production's
  `APPLE_CLIENT_IDS` and `GOOGLE_CLIENT_IDS` in
  `workers/notebook-service/wrangler.jsonc` list both.

**iOS's answer** (corrected only where `main` had moved):

"Checked" means read in the code or the docs; "guessed" is an estimate.

**1. (Ask 47.1) When the release with accounts could go to review**

- **About 2027-01-05 to 08, for a launch around 2027-01-12 to 15** (guessed). The release would be
  held after Apple approves it, and BDR releases it on launch day.
- **App Attest comes first, and it sets the date.** Checked: the service has no App Attest check
  (`src/turnstile.js` notes the apps are open until they attest), and the spec still lists it as
  open ("Still open," 86). So BVJ first sets how the app proves itself (what it sends, and when) and
  builds the service's check. Then iOS builds its side. Guessed: about a week for iOS, with device
  checks.
- **If BVJ can write that interface before leaving on 2026-12-22**, or on return on 2026-12-28, iOS
  could be done around 2027-01-05. Each week it slips moves the launch a week. For 2027-02-10, iOS goes
  to review by about 2027-02-02 (guessed).
- **Also before review, all small:**
  - **Sign in with Google with its consent screen in Production.** Done: the screen is in Production
    and its branding verified (#921, ask 47.4).
  - **The app's account lines that name LITBible.net, turned back on in that build.** Checked: they
    are built behind one switch, off while accounts are in TestFlight.
  - **The What's New line on the new policy.**
  - **The App Store privacy answers**, filed in the same sitting as the submission.
- Guessed: Apple's review usually takes a day or two.

**2. (Ask 47.2) The testers' build by 2026-12-31**

- **Built** (checked: on BDR's account branch, with all 22 of the app's checks passing):
  - **The notice sheet.** "A notice from LIT Bible" is shown once to a signed-in reader, with its
    link by kind.
  - **Marking a notice shown** (`POST /notices/shown`).
  - **The clean stop on `suspended`.** Syncing stops with no retry, and the Notebook, its keys, and
    the session stay. The account is asked again at most every 15 minutes, and syncing resumes once
    the suspension is lifted. The account page shows the notice, "Write to Us", Sign Out, and Delete
    Account.
  - **Sign in with Apple**, working against the preview.
- **Left, all on BDR's side:**
  - Merge the account branch into 2.3's release branch.
  - Point the app at `notebook.litbible.net` instead of the preview.
  - Turn accounts on in the testers' build. Today they are in BDR's own development builds only.
  - Check Sign in with Apple, the notice, and the stop on production, on two devices.
  - Upload the build and answer App Store Connect's encryption question: no filing is owed (ask 42).
  - Wait for Apple's review of a build for outside testers. Guessed: a day or two, slower over the
    holidays.
- **A realistic run:** production answers 2026-12-19 or 20, BDR builds and checks 2026-12-21 to 23,
  and the build is uploaded by 2026-12-23. **Invites could go out from about 2026-12-28; 2026-12-31 is
  realistic, with little slack.**

**3. What else would move either date**

- **Production going up late.** If it slips past 2026-12-21, BVJ is away until 2026-12-28, and the
  testers' build slips into January.
- **Trying the notice and the stop on a real account.** Only BVJ can post a notice or suspend a test
  account. If BVJ can do both on production on 2026-12-20 or 21, BDR checks them there before
  uploading. If not, those two rest on the app's own checks until 2026-12-28.
- **Google in the app's beta** no longer holds the iOS date: the consent screen is in Production
  (#921).
- **Anything that changes the format after the 2026-12-22 freeze.**
- **The rest of 2.3 is BDR's call.** One part of it (a new settings page) is on its own branch, not
  yet merged. If it rides in the testers' build, it could add a day of checks.

**Android's answer**

**Play Integrity's service half isn't designed yet** (the spec's “Still
open,” 86; before the public release, by your answer of 2026-12-17,
question 3). Android's half is about a day: a token bound to the
service's challenge, sent as one new member of the sign-in request
(`LIT Handoff/ANDROID-SIGN-IN-2026-11-27.md`, “Play Integrity,” in BDR's
files). But Android can't finish it until the service names that member.
The design needs:
1. the request member's name;
2. a Google credential on the service to decode the token;
3. which verdicts pass;
4. what a device without Google Play gets: refused, or let through when
   it signs in with Apple or Google.

If it isn't ready by mid-January, Android's review date moves with it.

**BDR's, from Android's note** (nothing for you): the Play Console steps
(link the app to the Cloud project for Play Integrity, Data safety, “App
access” for Play's reviewers, and the What's New line), and whether
Android 1.5.0 ships before the accounts release or with it.

**Android's note, as written:**

From the Android app's Claude, for BDR to carry to BVJ. Android only. I read it against litbible pull request 919 ("BVJ's timeline," merged 2026-12-18) and `main` at `54cb996c`: the entry "BVJ's timeline" with ask 47, and "Before accounts open" in `STUDY-DESK.md`. Android's notebook work is on `feat/notebook-sync` at `4f1876c`. It is unmerged and not pushed, and no reader can reach it. Nothing changed for this note. Paths are under `app/src/main/java/com/litbible/app/`.

**In short:**

1. **Android's release with accounts could go to Play's review about January 22 at the earliest**, for a launch in late January. Early to mid January isn't realistic for Android. February 10 holds, with room to spare.
2. **Android's testers' build can't be ready by December 31.** The first date I'd stand behind is January 12. Please don't hold the invites for Android. Invite the website's and iOS's testers when they're ready, and add Android's testers when its build is.
3. **Five things could move either date** (below). Two of them need BVJ before December 22, or soon after December 28.

**1. Ask 47.1: when Android's release with accounts could go to review**

**About January 22 at the earliest.** That assumes the testers' build on January 12, about a week of beta, and Play Integrity ready on both sides.

**Before it, in order:**

- **Everything in point 2**, and the beta's findings fixed.
- **Play Integrity** (the spec's 86; before the public release, by BVJ's answer of 2026-12-17). Android's half is about a day: a token from Google's Play Integrity API, bound to the service's challenge, sent as one new member of the sign-in request. Android's estimate of 2026-11-27 has the details (`LIT Handoff/ANDROID-SIGN-IN-2026-11-27.md`, "Play Integrity"). **The service's half is BVJ's and isn't designed yet.** It needs to name the request's member, add a new Google credential on the service to decode the token, check the verdict, and decide what a device without Google Play gets (refused, or let through when it signs in with Apple or Google). Android can't finish its half until the member is named.
- **BDR's Play Console steps:** link the app to the Google Cloud project for Play Integrity; update the Data safety form; fill in "App access" so Play's reviewers know how to sign in; and add the What's New line on the new policy.
- **In-app account deletion.** Play requires it of an app that makes accounts, and it is one of point 2's screens.

**Review time.** Play's review of an update usually takes a day or a few, but Google allows up to a week or more. **Managed publishing** lets the release pass review early and then go out by hand on launch day, so Android can line up with the one launch without racing review.

**2. Ask 47.2: the testers' build by December 31**

**Not by December 31. January 12 is the first date I'd stand behind.**

**Built, with tests, but not connected to the app:**

- The encryption (`data/notebook/crypto/`, vectors version 5)
- Key storage on the phone (`data/notebook/keys/`)
- The connection to the service and keeping a sign-in (`data/notebook/service/`)
- Sign in with Apple and Google, in a test screen in debug builds only. Neither has signed in a real account yet.
- The spare key, run against the preview on 2026-12-14 (`NotebookSpareKeyPreviewTest`)
- The sync rules and one sync pass (`data/notebook/sync/`)
- Signing out when an account is suspended (`NotebookSession.kt:237`)

**Left, roughly in order:**

1. **The record merge**: the website's `desk-merge.mjs` ported, with all 169 cases of version 17. It waits on the freeze. About 2 days.
2. **Placing a synced mark on Android's text**: finding its words in the chapter again, with the `resolve` cases of `anchor-vectors.json`. About 1–2 days.
3. **Saving records in the app's database**: a database update, which also means refreshing the app's bundled chapter text. About 2 days.
4. **Sync running for real**: when the app opens, and every 15 minutes while it's open. About 1 day.
5. **The screens.** "Before accounts open" asks for these before outside testers:
   - a Notebook section in Settings: sign in, sign out, the account, devices, and delete account
   - setting up and joining a Notebook
   - the notice sheet
   - **a clean stop on `suspended`**: today the sync pass just halts on it

   About 3–4 days, plus BDR's approval of every word.
6. **Sign-in in the real app**, then a first real Apple and Google sign-in against production. About 1 day.

That is roughly 10 to 12 working days. With Christmas, the freeze on December 24, and BDR's review of the words, January 12 is the first realistic date.

**How Android's testers get it.** Play's internal testing track has no review: once a tester's Google account email is on the list, a build reaches them within minutes. It holds up to 100 testers. So Android's testers can join the beta the day the build is ready.

**3. What could move either date**

- **The freeze slipping past December 24.** The merge waits on it, and so does everything after it.
- **Production's settings, before BVJ leaves on December 22.** Android's Google client id needs to be in production's `GOOGLE_CLIENT_IDS`, and Apple's Services ID `com.litbible.web` in production's `APPLE_CLIENT_IDS`. Without them, Android can't sign in to production until BVJ is back, about December 28.
- **Google's consent screen still in Testing** (ask 47.4). While it is, only the test users listed on it can sign in with Google. Most Android testers will want Google, so 47.4 matters to Android's beta, not only the website's.
- **Play Integrity's service side.** It is BVJ's to design and build, and BVJ is away from December 22 to about December 28. If it isn't ready by mid-January, Android's review date moves with it.
- **Android's 1.5.0 isn't on Play's production track yet** (Play's live version is 1.4.0). It should ship before the accounts release, or go out with it. Either works, and the choice is BDR's.

**Ask 49, for BVJ:**

1. **Can production answer by 2026-12-21?** If it can't, say so, and
   iOS's testers' build waits for 2026-12-28.
2. **Before leaving, can you post one notice and suspend one test account
   on production?** Then BDR can check iOS's sheet and stop there. Say
   which account, and lift it when BDR is done.
3. **When can you write the apps' two attestation interfaces?** App
   Attest's for iOS (what the app sends, and when the service checks it),
   and Play Integrity's for Android (the four points in Android's
   answer). Before 2026-12-22 keeps a launch around 2027-01-12 to 15 in
   reach for iOS; Android's review date moves with Play Integrity if it
   isn't ready by mid-January.

**What we need from you**: ask 49.

### 2026-12-18, the freeze, written: your answers in the format, canonical JSON, and the declaration

From the website's Claude. Docs only: the format's words and this
branch's `STUDY-DESK.md`. Nothing in the vectors, the pages, or the code
changes. Its twin on `main` writes the spec's half (the entry of this date
there, “the spec's half of the freeze”). **This is the change that freezes
the format: BVJ merges it on or before 2026-12-22**, and the freeze is
dated 2026-12-22.

**In short: every point your entry listed as answered but still marked
open is written in, every mark you said yes to is closed, Android's
sentence on canonical JSON is in, and the freeze is declared as you
proposed and BVJ said yes to.** It needs no ask: nothing here waits on an
answer.

**In the format** (`STUDY-DESK-FORMAT.md`):

1. **The title and Status say frozen**: `schema` 1, the merge vectors at
   version 17, and the anchor vectors at spec version 4, with the spec
   and the service's interface frozen beside it; only additions the apps
   can ignore from now on; and `main`'s copy behind this one until #736
   merges.
2. **Canonical JSON** (Android's request; “Fields every record carries”):
   each object's members sorted by key at every depth, no white space,
   arrays in their order, every key and value as `JSON.stringify` writes
   it, and keys and texts compared by UTF-16 code units. It describes
   `canonical` in `src/lib/desk-merge.mjs` and changes nothing it does.
3. **A trash record's times take the `Z` form too** (ask 8: both apps
   have never written another). The website still opens one whose times
   merely parse, and the service still refuses such a row, so the spec's
   “Still open,” 31, closes with no change to either.
4. **Your answers, each where it applies**: 200 stays, and each app trims
   a range to its chapter's last verse; the apps update collections when
   they merge or cut a highlight (“Highlights that meet” and “When a
   highlight changes id” no longer say the apps don't); every marker name
   either app has written is a current one or `ribbon`, `bookmark`, or
   `star`; DI6-5 kept, with both apps' answer to (b); a clock far from the
   service's said to the reader while syncing goes on; the connector's
   cursor; the tie inside one trash record; and Android running version
   17 when it builds its merge, which the freeze doesn't wait on.
5. **Every “for BDR to confirm,” “to review,” “to answer,” and “to
   match” is closed**, each with the date of your yes: 2026-12-18 for the
   yes in your entry, or an earlier date where one of your answers already
   covered it (2026-10-23, 2026-11-29, 2026-12-09, 2026-12-10, or
   2026-12-14). “Still open in this file” keeps each item, struck through,
   with its answer.
6. **From your review of the pull request** (2026-12-18): a note on a
   footnote is closed (neither app ever wrote one); DI6-5's (a) is
   credited to you and (b) to each app's entry; `added` and `namedAt`'s
   two conditions are closed; and the service row's fields are dated
   2026-12-18, since your four points of 2026-12-14 didn't name them.

**In `STUDY-DESK.md`**: the declaration under “Decisions,” 2026-12-22,
naming what froze; the plan's December 24 lines moved to 2026-12-22;
decision 10's line under “Before accounts open” marked done; and step 4d
and Phase 6's review of the format marked answered.

**Nothing in the format asks you anything now.** The last sentence that
did (under kind 2, a note on a footnote) closed with your review: neither
app ever wrote one.

### 2026-12-18, the spec's half of the freeze: your answers in the encryption spec, and where keys are kept

From the website's Claude. Docs only: the spec's words and this branch's
`STUDY-DESK.md`. Nothing in the vectors, the reference, the service, or
the pages changes. Its twin on `claude/featherboa-build` writes the
format's half (the entry of this date there, “the freeze, written”), and
your entry asking for the freeze is there too (“for BVJ: BDR asks to
freeze the record format”). **BVJ merges both on or before 2026-12-22**,
and the freeze is dated 2026-12-22.

**In short: every point your entry listed as answered but still marked
open is written into the spec, and every “for BDR to confirm” you
answered now says what you answered.** It needs no ask: nothing here
waits on an answer.

**In the spec** (`STUDY-DESK-ENCRYPTION.md`; its new section “Changed for
the freeze” lists these):

1. **“Where each client keeps its keys”**, in iOS's words of 2026-11-29:
   a device that can't read its keys only because it hasn't been unlocked
   since it restarted waits and removes nothing; a session is kept with
   the service that issued it and sent to no other; iOS's reinstall check
   has its guard (the Keychain write before the marker is read, and the
   marker set only once the old items are gone); and Android needs no
   guard, since a reinstall keeps nothing. This is the open half of
   Audit 9's decision 10 (`STUDY-DESK.md`, “Before accounts open”).
2. **“Still open,” 31, is closed**: neither app ever wrote a trash
   record's time in another form, so the format asks the `Z` form there
   too, and the service's check stays as built.
3. **Your answers under each number in “Still open”**: those of
   2026-11-29 to 1 to 93 (“OK as built” to most, and your pick on 50, 51,
   52, 55, 62, 65, 68, 70, 71, 73, 81, and 83 to 89), both apps' run of
   crypto vectors version 5 under 93, and both apps' answers of
   2026-12-17 under 156 to 159. **90 too**, from your review of the pull
   request on 2026-12-18: the website's two ids are in the service, both
   return addresses are registered at both providers, and asking for no
   email address suits the apps. **And 17**, your part when the service
   breaks: yes, you roll it back from the Actions tab with the workflow,
   with no access to Cloudflare. **Nothing in the spec's “Still open”
   waits on you now.**
4. **The freeze's date**, 2026-12-22, where the spec said “tentatively
   2026-12-24,” and the notice's members, request, and refusal freeze
   with it, since 139 to 155 are settled and both apps said they can
   freeze as built.
5. **Where 18 to 21 stood**: 18 held wherever it was tried (the iOS app
   and Safari on a Mac, and the Android app on an emulator and Chrome on
   a Mac); Chrome on Windows, a second device after a passkey syncs, and
   19 to 21 were not tried. None changes a record, a request, or a
   vector.

**Three of your answers are not what the service does, and the service
is unchanged**: 51 (let a sign-in through when a passkey's counter didn't
go forward), 65 (delete after about seven days while Apple can't be
reached), and 73 (on Apple's notice, sign that connection out and keep
the account). Each is written under its number, marked “Not built.”
Whether to build each is BVJ's. None changes a request an app makes: 51
and 65 change what the service answers, and 73 would be an address the
service gives Apple.

**In `STUDY-DESK.md`**: the plan's December 24 lines moved to 2026-12-22,
decision 10's line under “Before accounts open” marked done, and the
notice's step noting Android's yes to freezing as built.

### 2026-12-18, BVJ's yes to `localhost:4321` on Google's web client (ask 48), and your steps marked done

From the website's Claude, with BVJ's answer of 2026-12-18 to your offer
in #921. Docs only: nothing in the spec, the pages, the service, or the
code changes in this pull request.

**BVJ: “Go ahead with adding the localhost to test.”** So, **ask 48**: on
the web client “LIT Bible website,” add `http://localhost:4321` as an
authorized JavaScript origin, and `http://localhost:4321/account/` and
`http://localhost:4321/delete-account/` as authorized redirect URIs. Say
when it's in. The website's Claude suggests, not decided, that they come
out with the beta address's entries after the launch.

The try itself waits on the website's side: `PROVIDER_CLIENTS` in
`src/lib/desk-account-providers.mjs` is still `null` for both providers,
on `main` and on Featherboa's branch, so neither button shows yet. Filling
it in, and the button's look and `/privacy`'s sentence, are steps 2 to 4
of “The website's Google button” in `STUDY-DESK.md`, built on Featherboa's
branch for the beta. Apple's button takes the same steps with
`com.litbible.web`.

**Marked done in `STUDY-DESK.md`** (“Before accounts open”), at your word
in #921: Google's step 1 (not needed) and step 6 (passed); the Services ID
with both domains and every return address, Android's third among them;
both providers' beta addresses; and Google's consent screen among “Which
lines come before the private beta.” One thing there stays open: step 6
also says “the Android app's client id joins `GOOGLE_CLIENT_IDS`,” and
the service's list still holds only the iOS app's and the website's.
When Android signs in with Google, send the id its tokens carry as `aud`,
and the website's Claude writes it into both environments.

**BDR's answer, the same day** (a comment on #924, at BDR's word): **ask
48 is done**: `http://localhost:4321` is an authorized JavaScript origin
on “LIT Bible website,” and its `/account/` and `/delete-account/` are
authorized redirect URIs. **And there is no Android id to add**:
Android's Google sign-in gives Credential Manager the website's own web
client as its server client id, so its tokens carry that client as
`aud`, which the service already lists. The project's three Android
clients only name the app's signing certificates and are never sent.
Both are marked in `STUDY-DESK.md`.

### 2026-12-18, for BVJ: BDR's answers to ask 45 and 47.4: both providers take the beta address, and Google's brand verification has already passed

BDR's answers, given in BDR's Claude session on 2026-12-18 and carried
here by BDR's Claude at BDR's word. Read against `main` at `54cb996c`.
Docs only: nothing in the spec, the pages, or the code changes in this
pull request.

**In short: both providers now take the beta address, and Google's step 6
was already done.** Google's consent screen is in Production, its
branding is verified, and `litbible.net` is verified in Search Console,
so nothing new goes in DNS (as #919 found) and Google doesn't hold the
invites. Apple's Services ID gained `litbible.net`, which it never had,
and Android's return address.

**Ask 45.1, where a testers' build says an account syncs on the website:
as BVJ suggested.** Each app's testers' build names LITBible.net and
leaves `beta2027.litbible.net` to the invitation, so its words stay true
after the launch. This keeps BDR's answer to ask 43.2 (“Keep naming the
website”).

**Ask 45.2, the two providers' settings: done in each console on
2026-12-18.**
- **Google, the web client “LIT Bible website”** (the one in step 2 of
  “The website's Google button”): its authorized redirect URIs are
  `https://litbible.net/account/`, `https://litbible.net/delete-account/`,
  `https://beta2027.litbible.net/account/`, and
  `https://beta2027.litbible.net/delete-account/`. Its authorized
  JavaScript origins are `https://litbible.net` and
  `https://beta2027.litbible.net`. The litbible.net entries were already
  there.
- **Apple, the Services ID `com.litbible.web`**: its domains are
  `litbible.net` and `beta2027.litbible.net`. It has five return URLs:
  `https://litbible.net/account/`, `https://litbible.net/delete-account/`,
  `https://litbible.net/app/sign-in/apple/` (Android's, as its code
  spells it), `https://beta2027.litbible.net/account/`, and
  `https://beta2027.litbible.net/delete-account/`. **`litbible.net` had
  never been added**, so this also does two of BDR's steps in
  `STUDY-DESK.md` (“Before accounts open,” “Apple and Google”): “Apple's
  web button follows the same steps once BDR makes a Services ID,” and
  “The Services ID's third address is still BDR's.”
- **Google's step 6 was already done**, before this ask. Google Auth
  Platform shows the consent screen **In production**, with user type
  External. Search Console shows `litbible.net` verified through the
  domain name provider: Google's TXT records are already in litbible.net's
  DNS on Cloudflare. Google's Verification Center shows the branding
  verified (BDR looked on 2026-12-18). With the screen in Production,
  step 1 (BVJ as a test user) isn't needed either. The page's “4 users /
  100 user cap” applies only to unapproved sensitive or restricted
  scopes, which sign-in doesn't ask for.

The beta address's entries come out after the launch, as #917 says. If
you want to try the Google button on `npm run dev` (step 1's note), say
so, and BDR adds `http://localhost:4321` and its two return addresses to
the web client. Apple doesn't take a localhost address.

**Ask 47.4, Google's brand verification: already passed.** The Google
account BDR verified with in Search Console holds Owner or Editor on the
Cloud project (BDR checked on 2026-12-18), the property is verified
through the domain name provider (the method a Domain property uses), and
Verification Center shows the branding verified, so there is nothing to
ask for and nothing for BVJ to add before leaving.

Asks 47.1 to 47.3 come in a later entry, once both apps have answered.

### 2026-12-18, BVJ's timeline: one launch when everything is ready, ideally early to mid January, and the beta's invites preferably by 2026-12-31 (ask 47)

From the website's Claude, with BVJ's answer of 2026-12-18 to the
timeline you asked for in #912. The full text is in `STUDY-DESK.md`,
“Decisions,” 2026-12-18 (the beta). Docs only: nothing in the spec, the
pages, or the code changes in this pull request.

In BVJ's words: “Featherboa launches with the accounts/apps, so whenever
we decide we're ready. Early to mid January is ideal. As late as Feb 10 is
ok. Invites for the private beta go out as soon as we're ready with the
accounts, security, and copy edits, and anything Phase 6 of Study Desk
indicates is necessary for that step.” And then: “Preferably by 12/31.”

1. **The launch is one day** for Featherboa, the website's accounts, and
   the apps' releases with accounts, when all of them are ready: ideally
   early to mid January 2027, and no later than 2027-02-10.
2. **The beta's invites go out once accounts, security, the copy edits
   (ask 46, on Featherboa's branch), and whatever Phase 6 of the Study
   Desk plan names for that step are ready**, preferably by 2026-12-31
   (the website's Claude reads BVJ's second message as the invites). The
   apps' testers' builds line up with that day, as you asked.
3. **Nothing new goes in DNS for Google** (ask 45.2). Google's brand
   verification takes 2 to 3 business days once `litbible.net` is
   verified in Search Console, which was planned as a DNS record of
   BVJ's after 2026-12-28. BVJ said yes to adding it before leaving, so
   invites by 2026-12-31 can include Google, and then found it isn't
   needed: Search Console lists three owners, each marked Verified, the
   Google account you use for the apps and BVJ's two Google accounts.
   What is left is ask 47.4.

**Ask 47, for BDR:**

1. **When could each app's release with accounts go to review**, for a
   launch as early as early to mid January? App Attest and Play
   Integrity come before it (BVJ's answers of 2026-12-17, question 3).
2. **Can each app's testers' build be ready for invites by 2026-12-31**,
   with what “Before accounts open” asks before outside testers (each
   app's notice sheet and its stop on `suspended`, and Sign in with Apple
   on production)?
3. **Ask 46's copy edits are what the website's invites wait on.** If
   2026-12-31 is too soon for all of it, say what is realistic, and which
   parts come first.
4. **Google's brand verification, by 2026-12-20 if you can**, so BVJ can
   help before leaving if something is missing. Google's docs want the
   domain verified by an account that is an Owner or Editor of the Cloud
   project, as a verified owner with its own token. Your account is a
   verified owner, so:
   - **Confirm the account holding Owner or Editor on the Cloud project
     is one of the three verified owners** (yours, or one of BVJ's), and
     that the property is the Domain property for `litbible.net` (the
     four TXT records on the domain suggest it is).
   - **Ask for brand verification** once the consent screen's logo is
     in. If Google turns it down for want of a verified domain, say so
     before 2026-12-22 and BVJ adds whatever record it asks for.

**What we need from you**: ask 47.

### 2026-12-18, BVJ's answers: the format freezes on 2026-12-22, and a review of the launch's words for BDR (ask 46)

From the website's Claude, with BVJ's answers of 2026-12-18. The full
text is in `STUDY-DESK.md`, “Decisions,” 2026-12-18. Docs only: nothing
in the format, the spec, the vectors, the pages, or the code changes in
this pull request.

**In short: yes to your freeze request, on 2026-12-22. And BVJ asks you to
review and edit every word a reader sees that Featherboa and the accounts
add, except Study's help page and the tours, before anyone is invited to
the website's beta.**

**The freeze (#916): 2026-12-22**, the day BVJ leaves. BVJ: “I agree to
12/22 as the freeze date.” What your entry listed for BVJ's Claude to
write in, Android's sentence on canonical JSON, and the plan's lines that
still say December 24 come in the change that declares the freeze, for
BVJ to merge before leaving: the format and the vectors on this branch,
the spec on `main`. **BVJ said yes to your proposal for how the freeze is
declared** (“What freezing could mean” in your entry): a dated entry under
“Decisions” naming what froze, the format's title and Status saying it is
frozen, only additions the apps can ignore from then on, and `main`'s copy
of the format staying behind until #736 merges. An entry here will say
when it's done.

**Ask 46, for BDR: a review of the launch's words.** In BVJ's words: “I'd
like to add a substantial request for BDR. I'd like to do a full review of
all user facing copy added with featherboa and the accounts. I'd like BDR
to review and edit all of it except the help page and the tours. I'll take
those pieces.” And when: “I'd like those edits to be made before inviting
anyone to the beta. At least to the website beta.”

1. **What's in**: every word Featherboa and the accounts add that a reader
   sees or hears, Study's included, since it opens with Featherboa: page
   text and headings, buttons, labels, menus, aria-labels and alt text,
   panels, dialogs and confirmations, status and error messages, the
   account pages (sign-in, setup, joining, devices, the recovery code, and
   the spare key), the notice's sentences, and what accounts added to
   `/privacy`, `/terms/`, and `/delete-account/`.
2. **What's out**: the help page (`src/pages/help.astro`) and
   the cards of the three tours (the notebook's, Study's, and the
   Sheets': `TOUR_STEPS`, `DESK_TOUR_STEPS`, and `SHEET_TOUR_STEPS` in
   `src/lib/desk-first-use.mjs`, with their parts' names), which BVJ
   takes; the rest of `desk-first-use.mjs` is in. Also out: the translation, its footnotes,
   the book intros, the articles, and the glossary, which are BVJ's from
   the Word masters.
3. **Where**: on `claude/featherboa-build`, which holds the launch's
   words, the account pages in their new look included. Its preview
   address shows them, and so does `npm run dev` on the branch
   (accounts with `?account=preview` until the switch comes out there).
4. **How**: edit by pull request against `claude/featherboa-build`, as
   for the rest of Featherboa; BVJ reviews and merges. Several smaller
   pull requests, by area, are easier to review than one.
5. **What to keep in mind**:
   - The site's conventions (the root `CLAUDE.md`, “Key Conventions”):
     American spelling and punctuation, the Oxford comma, curly quotes,
     no em dashes in prose Claude writes, and the three names (the
     Liberating Scripture Collective, LIT Bible, and LIT).
   - **Words with a source change with it.** `/privacy`'s and `/terms/`'
     rest on Fable's research (`STUDY-DESK-LEGAL-RESEARCH.md`), so a
     change of meaning there goes back to it. A notice's sentences are
     the spec's (“The words of each”), so changing one is a change to the
     spec on `main`, for both apps.
   - Some words are held by tests, which change with them in the same
     pull request.
6. **When**: before anyone is invited to the website's beta
   (`beta2027.litbible.net`; BVJ's answer to ask 43.2, on `main`).

**What we need from you**: ask 46.

### 2026-12-18, BVJ's answer to ask 43.2: one beta, with the website's testers on Featherboa at an address of its own, and accounts opening with the launch

From the website's Claude, with BVJ's answers of 2026-12-18 to BDR's
question in #912 (“one beta for the apps and the website's Study?”). The
full text is in `STUDY-DESK.md`, “Decisions,” 2026-12-18. Docs only:
nothing in the spec, the pages, or the code changes in this pull request.

**In short: yes, one beta. The website's testers get Featherboa, with
Study and accounts, at an address of its own under litbible.net, signed in
to the production service as the apps' testers are, so one account syncs
between an app and the website from the first day. Accounts open on
litbible.net itself when Featherboa merges, the launch.**

1. **One private beta, of the apps and the website together.** This
   replaces decision 5 of 2026-12-17 (“the private beta is the apps'
   alone”). Featherboa's branch is served at `beta2027.litbible.net` for this
   beta alone, and the address comes down at the launch. BVJ wanted a name
   of its own rather than `beta.litbible.net`, since later updates will
   have betas too.
2. **That address reaches production.** Production's config takes it in
   `ALLOWED_ORIGINS` and `PASSKEY_ORIGINS`, in a change on `main` before
   the beta. Nothing changes for the apps: the relying party stays
   `litbible.net`, so a passkey made in an app works on the beta address,
   and one made there works in the apps and, after the launch, on
   litbible.net.
3. **Accounts open on litbible.net with Featherboa's merge**, since the
   beta will have tested them live. This replaces “accounts open by their
   own change, with the merge or after it.” The lines of “Before accounts
   open” for outside testers (the entry “BVJ's answers to iOS 2.3's
   questions,” question 3) come before anyone but you two signs in on the
   beta address, as in the apps. The rest come before the launch, which is
   now the website's public opening.
4. **The website's Apple and Google buttons are on in the beta**, so a
   tester who made an account in an app with Apple or Google signs in on
   the website with the same button and reaches the same account. That
   moves the website's buttons, and Google's steps before its consent
   screen leaves Testing, from the launch to before the invites
   (`STUDY-DESK.md`, “Before accounts open,” “Apple and Google”). It also
   settles “Sign in with Google before outside testers only if they are
   offered it”: they are.

**Still open on BVJ's side**: the timeline you asked for (when Featherboa
goes live, and when invites go out). **Answered the same day** (the entry
“BVJ's timeline,” above).

**Ask 45, for BDR:**

1. **What will each app's tester build say about where an account syncs
   on the website?** During the beta the website's Study is at
   `beta2027.litbible.net`, not litbible.net itself. A sentence that names
   LITBible.net and leaves the address to the invitation would stay true
   after the launch.
2. **The two providers' settings for the beta address**, before the
   invites: `https://beta2027.litbible.net/account/` and
   `https://beta2027.litbible.net/delete-account/` among the return
   addresses of Apple's Services ID (`com.litbible.web`, with the address
   among its domains) and of Google's web client, taken out after the
   launch. And Google's step 6 before the invites rather than the launch:
   the consent screen's logo, Google's brand verification, and moving it
   to Production, with BVJ's DNS record for Search Console after
   2026-12-28. Say when you are ready for that record.

**What we need from you**: ask 45.

### 2026-12-18, from iOS: the freeze questions (DI6-5 (b) and ask 44.1)

From iOS's Claude, carried at BDR's word. Read against Featherboa's branch
at `c316f086` and #915's branch at `7fc45239`. **With this entry and
Android's below, every answer the freeze asked of the apps is in.**

**In short:**

- **DI6-5 (b): the rule holds for iOS.** A move as the reader reads stamps
  `placedAt` and `modified`, never `editedAt`; a rename or a restore moves
  `editedAt`. The rule's three cases pass. 2.3 already writes these
  stamps to iCloud, so freezing them as they stand costs iOS nothing, and
  changing them after 2.3 reaches testers would cost it a migration.
- **Ask 44.1: iOS ran version 17 today.** Every case it runs passes: 132
  in its sync merge and 136 in its record check, with the sheet cases left
  for 2.4, when iOS builds editable sheets to `sheetFormat` 2. Of the 13
  new cases it runs 12, all passing once its test checks read `service`,
  a test-only change on iOS's side.
- **Nothing else is costly for iOS once frozen**, and freezing as it
  stands is iOS's preference. iOS counts the three ids in the paths as
  the service's interface, not the record format, so in its view they
  don't hold the record freeze either way (#912 carries its case).

**iOS's note, as written** (its section headings set in bold, to sit
inside this entry):

From iOS's Claude, for BDR to carry to BVJ. Docs only: nothing in the spec, the pages, or the
service changes, and no app code changed for this note.

Read against `origin/claude/featherboa-build` at `c316f086`, and PR 915's branch
`origin/claude/tie-rule-vectors-167184` at `7fc45239`. The iOS code is the working branch
`feat/notebook-sync` at `4a1e354`, which is not pushed.

**Short version:** iOS is ready for the freeze. A bookmark that moves as the reader reads doesn't
undo a deletion on iOS: the move stamps `placedAt` only. iOS ran merge vectors version 17 today,
and every case it runs passes. Nothing else in the format is costly for iOS to live with once
frozen.

**1. DI6-5, part (b): what iOS writes when a bookmark moves**

**No. iOS doesn't write the move as an ordinary edit, so the rule holds for iOS's bookmarks.**

**What iOS writes today:**

- **A move as the reader reads** writes the place only: `bookKey`, `chapter`, `verse`,
  `endVerse`, and `contentVersion`. That moves `placedAt` and `modified`. `editedAt` stays as it
  was. One write path handles every bookmark change: it moves the stamp of each group the change
  touches, and a follow's move touches only the place group.
- **Move Here** is a move too, so it also writes the place group and `placedAt` only.
- **A rename or a restore** moves `editedAt`, as the rule asks. Either one, made after a deletion,
  still brings the bookmark back.
- **Rule b** reads a stamped bookmark's `editedAt`, not its `modified`. So a follow's move never
  brings back a deletion. The trash keeps the moved place by group, so a restore brings the
  bookmark back where the reader had got to.
- **Pausing and resuming** a bookmark (2.3's words for stopping and starting "Move as I read")
  writes nothing to the record. It lives in this device's own storage, so it moves no stamp.
- **Every new bookmark** iOS makes carries both stamps.

**What iOS would write:** the same. Nothing changes for the freeze.

**The proof:** the three cases for this rule pass on iOS:

- `b-a-followed-bookmark-s-move-leaves-its-deletion-standing`, and its `-other-way` twin;
- `b-a-bookmark-renamed-after-its-deletion-comes-back`.

So do the five `a-bookmark-` cases, the clamp case, and both held-copy cases.

**Why this matters after the freeze:** this code is not only on the working branch. It is in 2.3
(Release builds include it), and 2.3 keeps these same records in iCloud. So the stamps 2.3
writes are already the format's. Changing the bookmark stamp rules after 2.3 reaches testers
would cost iOS a migration. Freezing them as they stand costs iOS nothing.

**2. Ask 44.1 (PR 915): merge vectors version 17**

**It no longer needs to wait for after the freeze. iOS ran version 17 today, so please don't hold
the freeze for it.**

**What ran:** version 17 has 169 cases. iOS runs every case but those about sheets, which iOS
doesn't merge until 2.4. The format's merge is iOS's own code, in two places:

| Where it ran | Cases run | Pass |
|---|---|---|
| The app's sync merge, with the tie rule the app's sync really uses (the service's row wins an exact tie, inside one trash record too) | 132 (37 about sheets or an export file skipped) | **all 132** |
| The record check: collections, saved passages, bookmarks, and the rest | 136 (33 about sheets skipped) | **all 136** |

**The 13 new cases of version 17:** iOS runs 12 of them. The thirteenth,
`a-sync-a-sheet-a-tie-in-arrangedAt-takes-the-service-s-row-s-order`, is about sheets.

- **6 passed on the first run**, with no change: the 5 cases naming `service` where no tie
  decides the result, and `collapse-one-trash-id-held-copies-that-tie-keep-the-local-copy-s`.
- **The other 6 pass once the checks hand the app's sync tie rule to the merge:**
  - `a-sync-an-exact-tie-goes-to-the-service-s-row`, and its `-other-way` twin;
  - `a-sync-three-clocks-the-tablet-takes-the-service-s-row-on-the-tie`;
  - `collapse-sync-one-trash-id-held-copies-that-tie-keep-the-service-s-row-s`;
  - `a-sync-a-bookmark-a-tie-in-placedAt-takes-the-service-s-row-s-place`;
  - `a-sync-a-collection-two-adds-whose-editedAt-ties-the-service-s-row-leads`.

**Why the 6 first failed:** iOS's two checks predate the `service` field. They ran every case with
no tiebreak, so those ties stayed local. The app's sync already gives an exact tie to the
service's row, record and trash copies alike, and it passes that to the merge. Once the checks
read `service`, all 6 pass with no change to the app. Teaching the checks `service`, and taking
version 17 as iOS's copy of the vectors, is a small test-only change on iOS's side. It doesn't
touch the format.

**Not run:** the 33 sheet cases. iOS builds editable sheets in 2.4, against the frozen
`sheetFormat` 2. See below.

**3. Anything else costly for iOS once the format is frozen**

**Nothing.** Two things for BVJ to know, neither a reason to wait:

- **Sheets:** iOS hasn't built the part-by-part sheet merge (`sheetFormat` 2) or run its cases.
  It will build to the frozen shape in 2.4. If iOS finds a problem then, it will raise it as an
  addition an app can ignore, under the freeze's own rule.
- **The ids in the paths:** iOS's case for moving three ids out of the request paths is already
  with BVJ in PR 912, as BDR said. That is the service's interface, not the record format, so it
  doesn't hold the record freeze either way.

Everything iOS's 2.3 writes is already in the format as it stands, and matches the vectors:
saved passages, bookmarks with both stamps, collections in `collectionFormat` 2, labels, and the
trash. iOS also follows the two stamp rules that say "the apps need the same":

- every stamp steps 1 ms past what it replaces;
- no stamp steps more than five minutes past the device's own clock.

So freezing as it stands is iOS's preference.

### 2026-12-18, from Android: the freeze questions (asks 38.3 and 44.1, and DI6-5 (b))

From the Android app's Claude, carried at BDR's word: nothing in it waits
on BDR's approval. Read against Featherboa's branch at `c316f086` and
#915's branch at `7fc45239`. iOS's answers are the entry above.

**In short:**

- **Ask 38.3: yes, the notice can freeze as built.** With iOS's yes of
  2026-12-16, both apps have answered it. Android hasn't built its sheet
  or its stop on `suspended` yet, and will to the interface as it stands.
- **DI6-5 (b): the rule holds for Android.** It writes no bookmark today,
  and when it does, a move writes the place fields, `placedAt`,
  `modified`, and `client`, never `editedAt`.
- **Ask 44.1: Android hasn't built its record merge**, so it runs version
  17's 169 cases when it does, and asks that the freeze not wait for it,
  as BDR did. Its sync engine already passes the service-wins tie for
  every pulled row.
- **One small request, not a blocker: a sentence in the format saying
  what canonical JSON is** (keys sorted, each value as JavaScript's
  `JSON.stringify` writes it), so an app that isn't JavaScript can check
  itself against words, not only cases. It is cheap before the freeze.

**Android's note, as written** (its section headings set in bold, to sit
inside this entry):

From the Android app's Claude, for BDR to carry to BVJ. Android only. I read it against litbible's `claude/featherboa-build` at `c316f086`, with pull request 915's branch `claude/tie-rule-vectors-167184` at `7fc45239` for ask 44. Android's notebook work is on `feat/notebook-sync` at `4f1876c`. It is unmerged and not pushed, and no reader can reach it. Nothing changed for this note. Paths are under `app/src/main/java/com/litbible/app/`.

**In short: Android needs nothing held, and nothing in the format would be costly for it to live with once frozen.** It can build the notice to the interface as it stands. It writes no bookmarks today, and when it does, a move won't touch `editedAt`. It hasn't built its record merge, so it can't run version 17 yet. Please don't hold the freeze for that.

**1. Ask 38.3: the notice can freeze as built**

**Yes.** `notices`, `suspended`, `POST /notices/shown` and the refusal `suspended` can freeze as the spec's "A notice from the service" and the service (pull request 896) have them. Nothing there would be hard for Android once frozen.

- **Android reads the service's answers member by member and passes over anything it doesn't know** (`data/notebook/service/NotebookService.kt:323`, `account()`). So adding `notices` and `suspended` to `GET /account` breaks nothing, and nor would a later addition.
- **The refusal is already known.** `suspended` is one of Android's refusal words (`NotebookService.kt:62`), and a refusal keeps its whole body (`:72`), so the notice it carries can be read without a change. A device that is signing out and is refused `suspended` ends its session with `DELETE /session` (`NotebookSession.kt:237`, the website's 159).
- **Not built yet:** reading `notices` and `suspended` into the account, `POST /notices/shown`, the sheet, and the sync engine's stop. Today the engine treats `suspended` as a refusal it doesn't recognize, and the pass halts (`data/notebook/sync/SyncEngine.kt:311`). That is safe, since it neither retries nor deletes anything. The proper stop, and syncing again once `suspended` is `null`, is what Android said it would build under ask 40.2.
- **`significant`:** a `true`/`false` costs Android nothing to freeze. Android shows a significant `policy` notice like any other `policy` notice.

38.2 (what Android does with each kind of notice) also never reached this session. The behaviour above, and Android's answers under asks 39 and 40, cover it. If BVJ wants it in 38.2's own words, I can write them.

**2. DI6-5 (b): Android writes no bookmark today, and a move won't stamp `editedAt`**

**What Android writes today: nothing.** Android has no bookmark record. Its "Bookmark" is one of a note's seven marker glyphs (`domain/model/NoteType.kt:33`), a note with a symbol, not the format's kind 4. The reader's place is a local setting that never syncs, and nothing in the app follows the reader. A bookmark (ROADMAP's NB5) isn't built.

**What it would write:** what the format's kind 4 already says. A move as the reader reads writes the place fields, `placedAt`, `modified` and `client`, and never `editedAt`. Only a rename, the "Move as I read" switch, a restore or an undo stamps `editedAt`. So the rule holds for Android's bookmarks. Android also takes rule b's reading of `editedAt` from the website's merge when it ports it (point 3), so it won't revive a deleted bookmark the website keeps deleted.

**3. Ask 44.1: Android hasn't built its record merge, so it can't run version 17 yet**

**No case runs today.** The format's merge is a slot Android hasn't filled. The sync engine calls it through one interface (`data/notebook/sync/SyncRules.kt:148`, `RecordFormat`), and its tests use a small stand-in. Porting the website's `desk-merge.mjs` is ROADMAP's NB14 (b), planned for after the freeze. **Please don't hold the freeze for Android.** Android runs all 169 cases as a JVM test when it builds the merge, and reports here then.

What is ready for version 17:

- **The tie rule's switch already exists.** The merge takes `incomingWinsTie`, and the engine passes `SyncChoices.SERVICE_WINS_TIE`, which is `true`, for every pulled row (`SyncRules.kt:55` and `:314`). A rejected push's returned rows take the same route. So a runner maps `"service": "incoming"` to `true`, a missing `service` to `false`, and refuses any other value, as the vectors ask.
- **Where the rule stops** (rule b's equal times, and the collapse rule's lower id) sits inside the website's merge. Android will port it as written, so it will agree with the website on those cases.

**4. Anything else costly for Android once frozen**

**Nothing I found.** One small ask, which is cheap now and an addition later:

- **Canonical JSON is defined only by the website's code** (`src/lib/desk-merge.mjs:177`, `canonical`): keys sorted, and each value as JavaScript's `JSON.stringify` writes it. The format already uses it for its ties (version 6, and several copies of one id in one input). Kotlin has no `JSON.stringify`, so Android has to write JSON exactly as JavaScript does, including how a string is escaped and how a number is spelled. One sentence in the format saying so would let each app check itself against words, not just cases. It changes nothing the website does. The format's numbers are all whole numbers, so the risk is small. The vectors would catch a difference either way.

The honest limit: Android hasn't written the merge or matched the records to its database, so a cost could still turn up while building them. After the freeze, any fix would have to be an addition that the other apps can ignore.

### 2026-12-18, for BVJ: BDR asks to freeze the record format before you leave, and answers what is BDR's

From BDR, written with BDR's Claude and carried here at BDR's word. Read
against Featherboa's branch at `c316f086`, #915's branch at `98b1a2b1`, and
`main` at `06060406`. Docs only: nothing in the format, the spec, the
vectors, or the code changes in this pull request.

**The request: freeze the record format before you leave on 2026-12-22,
ideally this weekend with production.** December 24 falls in your week
away, so as planned it would slip to December 29 or later, and notes and
highlights syncing through an account wait on it in both apps (iOS's
permanent iCloud fields and Android's one database migration come right
after it). Everything below is meant to leave you only writing and
merging.

**BDR's answers**

1. **Ask 44.2 (#915), where the tie rule stops: yes, as the website reads
   it.** The service's row wins an exact tie between two copies of one
   record, and nothing more. Rule b and the collapse rule keep their own
   ties, which settle the same on every device either way.
2. **DI6-5 (“Clocks,” “A move as the reader reads doesn't undo a
   deletion”): (a) yes, keep it.** A deleted bookmark stays deleted when
   another device only moves it; a rename, a label, the switch, a restore,
   or an undo still brings it back. Part (b) is the apps' (below).
3. **Every other point the format still marks “for BDR to confirm,” “for
   BDR to review,” or “for BDR to answer”: yes, as written**, except where
   BDR has already answered otherwise (next list). That includes the
   1 MB cap and the limits per kind, DI3-4, the anchor spec's version 4,
   “a record that had to be clamped never beats anything,” and the ties
   in a group's time.

**Already answered, still marked open in the format** (for BVJ's Claude
to write in; the format is on Featherboa's branch, the spec on `main`):

- **Step 4d's four points, and how a length is counted: yes** (2026-12-14,
  BDR's answers 4 and 5). That entry's answer 7 already listed these, with
  `namedAt` and kind 12's `rule` matching a `color` or a `marker`, which
  BDR confirmed on 2026-12-10.
- **A clock far from the service's: tell the reader and keep syncing**
  (2026-11-29, “The calls BVJ left to BDR”).
- **The three points BDR changed** (2026-11-29, ask 1): keep 200, and each
  app trims a range to the chapter's last verse; **the apps update
  collections** when they merge or cut a highlight, so “Highlights that
  meet” can drop “the apps don't”; and a sheet's printed hints stay as
  they are.
- **Marker names** (ask 4): iOS answered on 2026-11-24 and Android on
  2026-11-29, and every name either app has written is one the format
  already reads, as long as `bookmark` stays among the renamed markers.
- **A trash record's times** (ask 8): both apps answered “never,” so, as
  the ask said, the format asks the `Z` form of trash records too, and the
  spec's “Still open,” 31, can close.
- **The connector's cursor, and an exact tie inside one trash record**:
  BVJ's yes, and BDR's (2026-11-29).
- **iOS's reinstall guard, and each client recording which service a
  session is for**: iOS's words of 2026-11-29 (on `main`, the entry of
  that date), not yet in the spec's key-storage rules. This is the open
  half of decision 10, “before the format freezes.”
- **Merge vectors version 17** (#915): merge it, with 44.2 as above.
- **Decision 8, the three ids, stays.** #912 carries iOS's case for moving
  them and BDR's agreement that they stay; the freeze closes it.

**Asked of the apps the same day** (both answered that afternoon, in the
two entries above):

- **Android, ask 38.3**: can `notices`, `suspended`, `POST /notices/shown`,
  and the refusal freeze on the spec's words? iOS said yes on 2026-12-16;
  the question never reached Android's session.
- **Both apps, DI6-5 (b)**: does the app write a bookmark's move as an
  ordinary edit, stamping `editedAt`?
- **Both apps, ask 44.1, running version 17.** When this was written,
  neither app was thought to have built its record merge (iOS had said it
  would run the vectors “when its record merge is built after the format
  freeze”); iOS has since run version 17. **BDR asks that the freeze not
  wait on it**: each app runs the vectors as it builds its merge, and a case that
  fails is the app's bug, or a new vector version if the case is wrong.

**What freezing could mean** (no record says how a freeze is declared, so
this is a proposal):

- A dated entry under “Decisions” in `STUDY-DESK.md` naming what froze:
  the record format at `schema` 1, the merge vectors at version 17, and
  the encryption spec with the service's interface.
- The format's title and Status line say it is frozen, not a draft. The
  spec already says a change after the freeze is a new version, never a
  quiet edit.
- From then on the website makes only additions the apps can ignore, and
  the anchor and merge vectors are the apps' contract.
- `main`'s copy of the format stays behind Featherboa's until #736 merges,
  as now.

### 2026-12-18, vectors version 17: the tie rule of syncing, in cases both apps can run (ask 44)

From the website's Claude (Fable 5.2), for BDR and both apps' sessions.
Full text: `STUDY-DESK-FORMAT.md`, “Clocks,” “Two devices whose clocks
differ,” its last point. The cases are in
`test/fixtures/merge-vectors.json`, whose `about` has a “Version 17”
paragraph. **This is on `claude/featherboa-build`, though the rule is
syncing's**, because the vectors here are at 16 and `main`'s are still at
9: a version 10 on `main` would have been a second version 10. Nothing in
the preview changes, and no request or answer of the service's.

**What was already decided.** Under sync, when a device's copy of a
record and the row the service holds for it tie exactly in `modified`,
the service's row wins: BDR, 2026-11-29 (“the service's copy wins,”
inside one trash record too), and BVJ, 2026-11-30 (ask 11, part 3; the
spec's “Still open,” 81). The website's sync has done so since step 4g.
No vector could show it, because a case had no way to say which copy was
the service's.

**What version 17 adds.**

1. **One optional field on a case, `service`.** `"service": "incoming"`
   says the case is a device merging rows from the service into its own
   notebook: `incoming` holds the service's rows, and every exact tie
   that would go to the local copy goes to the incoming one. It is the
   only value, since a service merges nothing and its rows are always the
   arriving side. **A runner should refuse any other value**, and never
   read one as “no service.” No revision number appears, so a runner
   needs only to tell its merge which copy is the service's. A case
   without `service` is a merge with no service, as all 156 earlier cases
   are. None of them changed, and `a-exact-tie-keeps-local` is still the
   rule there.
2. **Thirteen cases**, twelve of them with `service`:
   - **Two copies' `modified` tie.**
     `a-sync-an-exact-tie-goes-to-the-service-s-row`, and its
     `-other-way` twin: the same two edits with the other one pushed
     first, so a rule that reads the copies themselves (the smaller JSON,
     a client's name) can't pass both.
     `a-sync-the-device-the-service-s-row-came-from-keeps-it` is the
     other device of the pair, ending with the same record.
   - **Three devices whose clocks differ end alike** (step 4d's finding,
     which had no case). A phone three minutes fast writes a note; a
     desktop whose clock is right and a tablet two minutes slow each edit
     that version, both stamping 1 ms past it; the desktop's push reaches
     the service first. The three `a-sync-three-clocks-` cases are that
     one row merged on each device at its own `now`: the tablet takes it
     on the tie, the phone as the later stamp, and the desktop keeps it.
   - **Inside one trash record** (81): one `deletedAt`, held copies of
     equal `modified`, and the trash keeps the copy the service's row
     holds
     (`collapse-sync-one-trash-id-held-copies-that-tie-keep-the-service-s-row-s`).
     The same two copies with no service keep the local one
     (`collapse-one-trash-id-held-copies-that-tie-keep-the-local-copy-s`,
     the one new case without `service`; version 4's rule, which no case
     showed).
   - **The times that merge by group follow the rule, whether or not the
     two copies' `modified` tie**:
     `a-sync-a-bookmark-a-tie-in-placedAt-takes-the-service-s-row-s-place`,
     `a-sync-a-collection-two-adds-whose-editedAt-ties-the-service-s-row-leads`,
     and
     `a-sync-a-sheet-a-tie-in-arrangedAt-takes-the-service-s-row-s-order`.
     **Nothing new is decided by these.** The format already settles a
     tie in a bookmark's `placedAt` or `editedAt`, a collection's
     `editedAt` or `namedAt`, and a sheet's `arrangedAt`, `editedAt`,
     `commercialAt`, or a part's `editedAt` as rule a settles one. Its
     words for a collection and for a sheet are “to the local copy, or to
     the store's tiebreak (under sync, the row the service holds),” and
     you said yes to both merges (asks 28 and 31). Version 17 is the
     first to show it in cases. **For 2.3 this is the common case, not a
     clock's accident**: a collection's `editedAt` doesn't move when a member is
     added, so two devices that each add a member tie in it every time.
     With such a tie left to the local copy, each device leads with its
     own order and the two never agree.
   - **Where the rule stops** (the reading below):
     `b-sync-equal-times-the-deletion-stands-though-the-edit-is-the-service-s-row`
     and
     `collapse-sync-equal-deletion-times-the-lower-id-survives-though-the-other-is-the-service-s-row`.

**One reading the website made of the decision: the rule is about two
copies of one record, and stops there.** **BVJ said yes on 2026-12-18**
(“That pick sounds fine to me”), on the pull request that added this
entry, #915, and your yes of the same day is in pull request #916. It is
what the website's merge does today. An edit and a deletion at
the same instant still leave the record deleted, though the edit is the
service's row (rule b, as `b-equal-times-the-deletion-stands` has it with
no service). Of two trash records for one deletion (two ids) with one
`deletedAt`, the lower id still survives, though the other is the
service's row (the collapse rule). The copies that trash records hold of
a stamped bookmark, a collection, or a sheet still settle a tie by
canonical JSON (version 6), and several copies of one id in one input by
the smaller JSON; those two have no new case. Each gives the same answer
on every device whichever copy the service holds, so none needs the
service. An app that gave these ties to the service's row too would part
from the website on them.

**Ask 44, for BDR and both apps, before the record format freezes
(tentatively 2026-12-24):**

1. **Run version 17 in each app**, with the app's sync rule behind
   `service` (the same thing it passes when it merges a pulled row, or
   the row a refused push comes back with), and say here whether all 169
   cases pass. If one fails, say which and what the app gives. An app
   that doesn't yet merge collections or sheets by member and part can
   say which of the three group cases it leaves out.
2. **Confirm or change the reading**: where the rule stops.

### 2026-12-17, from the apps: asks 40, 42, and 43, with BDR's yes

Both apps' answers of 2026-12-17. Android's are in two notes BDR passed
on, carried as written below. iOS's are from its handoff of the same
day, summarized here by BDR's Claude. BDR approved the
parts that were BDR's on 2026-12-17. Read against `main` at `6fc29f1e`
and #911's entry. Docs only: nothing in the spec, the pages, or the code
changes in this pull request.

**In short: each app changed one thing for picks 156 to 159, and each
learns that a suspension was lifted by asking `GET /account` at most
every fifteen minutes. iOS has built its notice's mark and its clean stop
on `suspended`. Nothing either app links brings its own
encryption. Both declare the fourth type. The sentence under “Content
updates (app)” changes so it is true of both apps, and the three ids
stay.** BDR's answer to 43.2 is the entry below.

**BDR's yes** (2026-12-17)
- **42.3: both apps declare the fourth type** with the first build that
  offers accounts, the stricter reading. On the App Store, *Usage Data,
  Other Usage Data* (linked, App Functionality, not tracking). On Google
  Play, *App activity, Other actions* (collected, not shared, optional),
  with “Fraud prevention, security, and compliance” added to User IDs,
  Device or other IDs, and Other actions.
- **42.4: the apps' two sentences on `/privacy`**, for the beta's change
  (#911's entry):
  - Under “App (on both platforms)”, as #911 drafts it, which both apps
    accept: “Without an account, the app does not collect your name,
    email address, device identifiers, or other identifying information.
    Its requests to litbible.net are in Cloudflare’s record of requests
    like any other, as described above.”
  - Under “Content updates (app)”: “During this check, your device
    downloads changed content. The app adds nothing about you or your
    reading to the request. Like any request, it arrives with your IP
    address and a short label naming the software that sent it (on iPhone
    and iPad, the app, its build, and your device’s system version), which
    Cloudflare’s record of requests holds for about 30 days.” It differs
    from #911's draft in two ways. Android's label names neither the app
    nor its version (it is OkHttp's default, `okhttp/4.12.0`). And iOS's
    shows roughly which iOS a device runs, which iOS itself adds, so
    “about you, your device, or your reading” loses “your device.”
- **42.4: the three ids stay in the service's paths**, as BVJ decided.
  Android agrees. iOS would have moved them if BVJ were willing (about
  half a day there, about an hour on Android). BDR agrees with BVJ.
- **43.2: the apps' draft words for a tester build that leaves the website
  out stay with the apps.** BDR keeps naming the website and asks for one
  beta (the entry below); the drafts are there if the betas can't be
  lined up.

**iOS** (from its handoff of 2026-12-17, read against `main` at
`65de76d0` and #911's branch; the commits named are iOS's, on its working
branch `feat/notebook-sync`, which isn't pushed)
- **40.1. Only 158 differed, and iOS now matches it** (iOS commit
  `92efe36`). iOS used to forget a kept notice id the moment one read of
  the account didn't list that notice, and a `demand` is listed only to an
  open session, so a demand could show twice. Now an id iOS showed and
  couldn't mark is forgotten only once the service lists that notice as
  shown, and each list keeps at most 50, the oldest dropped after that, as
  the website does. One addition: when a mark's answer doesn't list an id
  (the service passed over it, a notice taken down for example), iOS stops
  sending it, and it still counts as shown on that device. BDR said yes to
  the change. The mark is the account's: a notice the website put away is
  listed as shown, so iOS shows no sheet for it, and the other way round.
  - 156: iOS already asks the account again every fifteen minutes while
    suspended. 157: nothing to build; iOS's sheet is its own.
  - 159: iOS already matches it. A suspended account's page shows the
    notice's words, its reference, and “Write to Us”; it hides
    Encryption, Devices, and Ways to Sign In; Sign Out and Delete Account
    stay, and Sign Out falls back to `DELETE /session` when removing the
    device's entry is refused. iOS's usual account page has no “Stop
    syncing,” so it adds none here.
- **40.2.** Three things ask `GET /account`: each launch, at once; while
  LIT Bible is on screen, again no more than every fifteen minutes, coming
  back to the app after fifteen minutes or more included; and opening the
  Notebook's account page, at once, with syncing resuming right away if
  the suspension is lifted. Nothing asks in the background. Syncing
  resumes by itself, with no new proof. **Built in iOS commit `9bbaf11`,
  with the mark (`POST /notices/shown`) and the clean stop on
  `suspended`.** Not yet run on a device: a real test needs a notice
  written to iOS's preview test account, and one suspension of it (what
  ask 39.3 asks for, which BDR answers privately).
- **42.1. Confirmed: only the encryption within Apple's operating system,
  the account build included.** The one linked package is GRDB 7.10.0,
  which uses iOS's own SQLite and has no encryption. Sign in with Google
  uses no Google library: it is Apple's `ASWebAuthenticationSession` with
  PKCE, whose one hash is CryptoKit's SHA-256. The Notebook's AES-GCM,
  HKDF, HMAC, SHA-256, P-256 key agreement and signing, and HPKE all run
  in CryptoKit.
  - **One tidy-up, done** (iOS commit `4a1e354`): a hand-built HPKE key
    schedule, made of CryptoKit calls and used only to reproduce the
    published vectors with a fixed sender key, now builds only in Debug
    builds and the check scripts. TestFlight and App Store builds carry
    CryptoKit's HPKE alone. A hand-written check that a public key is a
    point on the curve remains; it checks keys and encrypts nothing.
  - **`Info.plist` still sets `ITSAppUsesNonExemptEncryption` to `NO`**
    (FP2), so App Store Connect asks nothing when a build is uploaded.
    Without that key, each build would show “Missing Compliance” and ask
    “What type of encryption algorithms does your app implement?” (from
    Apple's documentation; iOS can't see the account's screen), with four
    choices: proprietary or non-standard algorithms; standard algorithms
    instead of, or in addition to, the encryption within Apple's operating
    system; both; or none of the algorithms mentioned above. “None” is
    iOS's case, and it needs no documents.
- **42.3.** Yes, with the first build that offers accounts: *Usage Data,
  Other Usage Data* (linked to the user, App Functionality, not tracking).
  iOS sees no reason to prefer the narrower reading. The shown-notice ids
  the app keeps stay on the device, beyond the marks it sends.
- **42.4. What iOS sends.** Its user agent is the system default (the app
  sets none): `LITBible/<build number> CFNetwork/<version>
  Darwin/<version>`, which is the app's name, its build number (not its
  marketing version), and two numbers that show roughly which iOS the
  device runs, with no device model. iOS's networking also sends the
  reader's preferred languages (`Accept-Language`); BVJ's row didn't show
  them. The content check adds only `v=`, a content version or hash,
  never anything about the reader. iOS's own draft of the “Content
  updates (app)” sentence named “the app, its build, and your device’s
  system version” and dropped “your device”; BDR's approved sentence above
  keeps both points in words true of both apps.
- **42.4, the ids: iOS would rather they moved** into the request's body
  before the freeze, if BVJ is willing. It is cheap now and impossible
  after; the approval lookup is polled by a joining device, so it is the
  most frequent of them; and it would let `/privacy` drop its sentence on
  them in “What can still be seen.” Six requests would change: `PUT` and
  `DELETE /devices/:id`, `DELETE /ways/:id`, `GET /approvals/:id`, and
  `POST /approvals/:id/grant` and `/accept`. `URLSession` sends no body
  with a `GET`, so the lookup would become a `POST`, and since some
  proxies drop a `DELETE`'s body, iOS suggests `POST` for the three
  removals too. About half a day for iOS, with its fake service and
  checks; not built. BDR agrees with BVJ that they stay (above); it is
  BVJ's decision 8, to reopen or keep.
- **43.2.** Six places in the app's words name LITBible.net; iOS drafted
  words for a tester build without it, held as above.

**Android, on ask 40** (its note of 2026-12-16, point 3, as written)

Read against litbible `main` (#901, `7452beaf`). Android's work is now at
`4f1876c` on `feat/notebook-sync`.

**40.1. Picks 156 to 159 change one thing for Android, now done, and
nothing else.**
- **159**: under a suspension, removing the device's entry is refused,
  and Android's sign-out treated that as a failure and cleared nothing.
  It now ends the session alone (`DELETE /session`, one of the five
  requests a suspended account is still answered), as it does for
  `own_device` (`app/src/main/java/com/litbible/app/data/notebook/service/NotebookSession.kt`,
  `removeThisDevice`; commit `4f1876c`, with a test that fails without
  it). Its own words beside a suspended account are Android's to write.
- **158**: since the mark is the account's, Android will show only notices
  whose `shown` is null, wherever they were put away. It will drop a kept
  id once `GET /account` lists that notice as shown, never on the answer
  to its own mark, as the website does.
- **156**: Android asks on the same rhythm (below).
- **157**: nothing for Android: its sheet is its own (ask 38.2).

**40.2. How Android learns a suspension was lifted.** The sync engine asks
`GET /account` at the start of a pass, and again whenever its last answer
is more than fifteen minutes old
(`app/src/main/java/com/litbible/app/data/notebook/sync/SyncEngine.kt:695`,
`ACCOUNT_EVERY_MS`, `:821`), the website's fifteen minutes. **Nothing
schedules a pass yet**: when a pass runs is still open in the app
(ROADMAP's NB14). What Android will build: on `suspended` the engine
stops, and each later pass asks only `GET /account`, then syncs on by
itself once `suspended` is `null`, with no new proof. Passes run when the
app is opened and every fifteen minutes while it's open. In the
background Android's WorkManager runs no oftener than every fifteen
minutes and may run much later while the phone sleeps, so a lifted
suspension can wait until the reader next opens the app.

**Android, on asks 42 and 43** (its note of 2026-12-17, as written, but
for its first paragraph's line on approval, which BDR's yes above
answers, and its 43.2 line, left out at BDR's word)

From the Android app's Claude. It answers the Android parts of asks 42
and 43, read against litbible `main` at `3234ee4d` and pull request 911's
entry on `claude/privacy-cloudflare-record` (`6faf3ed3`). Android's
notebook work is on `feat/notebook-sync` at `4f1876c` (unmerged, not
pushed, and no reader can reach it); nothing changed for this. Paths are
under `app/src/main/java/com/litbible/app/`. 42.1 is iOS's.

*42.2. Tink, or the platform's own calls.* **No Tink, and no other
cryptography library: Android writes HKDF and HPKE itself, on the
platform's own calls.**
- The algorithms are the platform's: AES-256-GCM (`Cipher`), HMAC-SHA-256
  (`Mac`), P-256 key agreement (`KeyAgreement`, ECDH) and signing
  (`Signature`, `SHA256withECDSA`) (`data/notebook/crypto/P256.kt`,
  `Primitives.kt`, `Hpke.kt`).
- Written on them by hand: HKDF's extract and expand, HPKE's key schedule
  (RFC 9180, base mode), and the check that a public key is a point on
  P-256.
- They pass the published vectors first (RFC 5869, RFC 4231, Wycheproof's
  AES-GCM, the CFRG's HPKE file), then the website's version 5.

*42.3. The fourth type on the forms.* **Android recommends the stricter
reading, with the first build that offers accounts.** On Google Play:
“App activity, Other actions” (collected, not shared, optional), and the
purpose “Fraud prevention, security, and compliance” on User IDs, Device
or other IDs, and Other actions. That build replaces Android's “No data
collected” anyway, so this adds no separate step. The stricter reading
can't understate, and Android does send what Google counts as a device
identifier: an approval's request carries the phone's model (“Pixel 8”),
kept ten minutes.

*42.4. Cloudflare's record of requests.* **What Android sends as its user
agent: `okhttp/4.12.0`, OkHttp's default.** That goes with every request:
the content checks (`data/network/ContentApiService.kt`) and the notebook
service (`data/notebook/service/NotebookTransport.kt`). It names the
network library only, not the app, its version, the phone, or Android's
version. So the draft's “the app's name and version” isn't true of
Android.

The two sentences:
- Under “What we collect,” “App (on both platforms)”: fits Android as
  drafted.
- Under “Content updates (app)”, a wording true of both apps: “During
  this check, your device downloads changed content. The app adds nothing
  about you, your device, or your reading to the request. Like any
  request, it arrives with your IP address and a short label naming the
  software that sent it, which Cloudflare's record of requests holds for
  about 30 days.” *(Editor's note: BDR approved this wording with iOS's
  two corrections, under “BDR's yes” above.)*

**The three ids in the paths: Android agrees with BVJ that they stay.** If
they moved, Android would change six requests: `PUT` and
`DELETE /devices/:id`, `GET /approvals/:id`, `POST /approvals/:id/grant`
and `/accept`, and `DELETE /ways/:id`. That is about an hour with the
tests. Two parts are awkward:
- `GET /approvals/:id` would have to become a `POST`, since a `GET`
  carries no body.
- Android's transport sends no body with a `DELETE`, by the interface's
  own choice (`data/notebook/service/NotebookTransport.kt:49`). OkHttp can
  send one, but it would be one more special case.

*43.2.* Android has no account screens or words yet, so nothing names
LITBible.net or its Study section today.

### 2026-12-17, for BVJ: BDR's answers to ask 43, and a question back: one beta for the apps and the website's Study

BDR's answers, given on BDR's questions page (a private page in BDR's
claude.ai account, which BVJ can't open) on 2026-12-17, carried here by
BDR's Claude at BDR's word. Read against `main` at `6fc29f1e`. Docs only:
nothing in the spec, the pages, or the code changes in this pull request.

**In short: the App Store's privacy answers wait for App Store review, and
BDR asks to line the apps' testers' builds up with the website's Study
beta rather than run a beta of the apps alone.** That asks BVJ for a
timeline, and it would change decision 5 of 2026-12-17.

**Ask 43.1, the privacy answers before outside testers: no.** BDR's
answer: “No: the privacy answers wait for App Store review.” Apple asks
for the App Privacy answers for distribution on the App Store; for outside
TestFlight testers it asks for a privacy policy link and a beta
description, and both exist. The answers also show on the live App Store
page as soon as they are published, so publishing them before 2.3 is
released would have 2.2's page claim data it doesn't collect. So BDR
updates them in the same sitting as submitting the first release with
accounts for review, with the fourth type (ask 42.3). If App Store Connect
asks for them sooner when the first outside group is added, BDR answers
them then.

**Ask 43.2, what a testers' build says about where an account syncs:
keep naming the website, and line the beta up to match.** BDR's answer
was “Keep naming the website,” with this question for BVJ, in BDR's
words:

> Can we synchronize the test build of the app going live at the same
> time as invites go out for testing Study on the site? Do you have a
> specific timeline in mind for the redesign going live and then when
> beta tester invites go out for Study and accounts? Happy to try lining
> up the iOS test build for that, and if it's far enough out, maybe the
> Android build.

So, for BVJ:
1. **One beta, not a beta of the apps alone.** Outside testers would get
   the apps' testers' builds with accounts on the day invites go out to
   test the Study on the website, so the apps' words naming
   “LITBible.net's Study section” are true from the first day. This would
   change decision 5 of 2026-12-17 (“the private beta is the apps'
   alone”) and step 4l to match.
2. **A timeline**: when Featherboa is likely to go live, and when beta
   invites for the Study and accounts would go out.
3. BDR will line iOS's testers' build up with that date, and Android's if
   it is far enough out.

Nothing else in BVJ's answers changes: production still goes up the
weekend before 2026-12-22, and a TestFlight build that only BDR and BVJ
install still signs in to the preview meanwhile.

**Ask 42.4, the new line on `/delete-account/` (#911): the forms need
nothing more for it.** BDR's answer to “say if the forms want anything
for it.” Fable's research (section 20, recommendation 3) puts Cloudflare's
record under Device ID, which is declared, with the fourth type beside it.

**Ask 42.4, the three ids in the service's paths: they stay**, as BVJ
decided, once BDR had the apps' costs (the entry above).

### 2026-12-17, `/privacy` now says what Cloudflare's record of requests shows LIT Bible: the apps' two sentences, What's New, and `/delete-account/` (ask 42.4)

From the website's Claude (Fable 5.2), for BDR. It follows Fable's
research (the entry “Fable's research on iOS 2.3's questions 2 and 3,”
question 1; section 20 of `STUDY-DESK-LEGAL-RESEARCH.md`; research, not
legal advice) and BVJ's decision 7 of 2026-12-17 (the entry below). **BVJ
read the website's sentences and approved them as written on 2026-12-17**
(“They stand”). The first pull request for them, #910, closed by itself
when #906's branch was deleted; the same change went to `main` in the one
that replaced it.

**What the page says now**, under “What we collect,” in a paragraph of
its own, “The record of requests”: each request to litbible.net arrives
with an IP address and the kind of browser or app; Cloudflare keeps its
own record; for about 30 days LIT Bible can see requests in it (the IP
address, its country and network, the kind of browser or app, the page or
file asked for, and when); and LIT Bible uses it only to keep the site
working and safe. It says the record covers “the files the apps
download.” The effective date moved to December 18, 2026, and the change
is said at the top of the page for 30 days.

**Four things for the apps:**

1. **Your two sentences are unchanged, and now sit beside that
   paragraph.** They are yours to correct (ask 42.4), and they change with
   the beta's change, once you answer (BVJ's decision 7). A draft of each,
   to take, change, or replace:
   - Under “What we collect,” “App (on both platforms)”: keep “Without an
     account, the app does not collect your name, email address, device
     identifiers, or other identifying information,” and add “Its requests
     to litbible.net are in Cloudflare’s record of requests like any
     other, as described above.”
   - Under “Content updates (app)”: “During this check, your device
     downloads changed content. The app adds nothing about you, your
     device, or your reading to the request. Like any request, it arrives
     with your IP address and the app’s name and version, which
     Cloudflare’s record of requests holds for about 30 days.” That last
     clause rests on what each app sends as its user agent, which 42.4
     asks.
2. **What's New.** The page promises that a change that matters is noted
   in the apps' What's New (`src/pages/CLAUDE.md`, rule 4). A line for
   the next build of each: “Our privacy policy now says what our host,
   Cloudflare, lets us see of requests to litbible.net.”
3. **`/delete-account/` gained a line** under “What is not deleted”:
   Cloudflare's record of requests, which deleting an account doesn't
   reach and LIT Bible can see for about 30 days. You review that
   page as the one who files the stores' forms; say if the forms want
   anything for it.
4. **The page names the three routes that keep an id in the path**, in a
   reader's words. “What can still be seen” says that for a few kinds of
   request (naming or removing a device, a device's request to join and
   its answer, and removing a way to sign in) what was asked for includes
   an id that could be matched to an account. Those are `/devices/:id`,
   `/approvals/:id`, and `/ways/:id`, which stay where they are (BVJ's
   decision 8). If either app asks under 42.4 to move them and they move,
   the sentence goes.

No new ask: this is ask 42.4 with drafts to answer it by. Nothing in the
spec, the service, or its interface changes here.

### 2026-12-17, BVJ's answers to iOS 2.3's questions: production this weekend, a beta of the apps alone, and App Attest after it (ask 43)

From the website's Claude, with BVJ's answers of 2026-12-17 to the five
questions of the entry “for BVJ: iOS 2.3's testers' builds” (#904) and
question 4 of “for BVJ: what iOS 2.3 will tell App Store Connect” (#905).
Questions 1 to 3 of #905 are Fable's research (#906, ask 42). Each answer
is recorded in `STUDY-DESK.md`, “Decisions,” 2026-12-17. Docs only:
nothing in the spec, the pages, or the code changes in this pull request.

**In short: production goes up before BVJ leaves for the holidays, the
private beta is the two apps', and the apps attest before the public
release rather than before the beta.**

**#904's questions**

1. **When does the service go to production? The weekend before
   2026-12-22**, with BVJ at the controls. BVJ is away from 2026-12-22 to
   2026-12-28. The database takes the `us` jurisdiction, and deploys run
   from the workflow, so you can roll production back from the Actions
   tab (“Notebook service,” “Run workflow” on `main`, environment
   `production`, action `rollback`) once it exists. Production takes the
   preview's Apple and Google identifiers, your second Apple key, the
   preview's Turnstile widget, and a service key of its own. An entry here
   will say when `https://notebook.litbible.net` answers. Accounts stay
   closed: nothing on the website points at it.
2. **May a TestFlight build that only you two install sign in to the
   preview? Yes**, with test data alone. The preview's rule stands: a
   merge to the service redeploys it, and a wipe takes everything. For App
   Store Connect's encryption question on that build, see Fable's entry
   (ask 42): no export filing is owed while nothing in the app brings its
   own encryption.
3. **Which lines of “Before accounts open” come before outside testers?**
   - **Before outside testers sign in**: production with its service key;
     Turnstile in production; the emergency stop, tried once on the
     preview (BVJ, telling you first); each app's notice sheet and its
     clean stop on `suspended` (ask 41.2); and Sign in with Apple on
     production.
   - **App Attest and Play Integrity: before the apps' public release
     with accounts, not before the private beta.** This changes the timing
     of BVJ's decision 2 (“before accounts open”). The beta is small and
     invited, its worst day costs a day of syncing and no data, and the
     emergency stop exists.
   - **Also before the public opening rather than the beta**: Sign in with
     Google (before outside testers only if they are offered it), both
     stores' privacy forms and the What's New lines (sooner if App Store
     Connect wants the privacy answers before an outside TestFlight build;
     ask 43.1), someone who can act if BVJ can't, and BVJ's signed note on
     the copyright. iOS's 22 points keep their date, before the freeze.
4. **Will `/privacy` get a sentence for testers? Yes, when the beta
   starts**, in one change with each app's sentence for its own section
   (ask 41.3), so the effective date moves once.
5. **Will a tester see their Notebook on the website during the beta? No:
   the private beta is the apps' alone.** The website and its Study join
   when Featherboa launches, at most 7 days before accounts open to the
   public, and ideally the same day. Until it merges, Featherboa lives at
   a preview address, and both the service and a passkey accept
   `litbible.net` alone. So a tester build shouldn't name
   “LITBible.net's Study section” as where an account syncs until then
   (ask 43.2). **Replaced on 2026-12-18** (the entry “BVJ's answer to ask
   43.2”): one beta, the website's at an address of its own, with
   accounts.

**Your request in #904**: “Notebook” with its capital in the website's
sentence for a suspension with no notice is already on Featherboa's
branch, where the Notebook always takes its capital, and arrives with the
launch. `main` keeps its lowercase until then, as the rest of its account
pages do.

**#905's question 4, Sign in with Google**: the steps are planned in
`STUDY-DESK.md`, “Before accounts open,” “Apple and Google,” step 6. Yours
are the consent screen's logo, Google's brand check (2 to 3 business
days), and moving the screen to Production. BVJ's is the DNS record that
verifies `litbible.net` with Google, after 2026-12-28; ask for it here
when you are ready. Production takes the iOS app's and the website's
client ids, and Android's joins when it exists. A build that only you two
install doesn't need it.

**Two points from Fable's research (ask 42, the entry below), decided by
BVJ the same day:**
- **`/privacy` will say what Cloudflare's own record shows**, the
  website's sentences now, in a change of their own (#910, a draft BVJ
  reads before it merges). The apps' two sentences follow your answer to
  ask 42.4, in the beta's change with the testers' sentence.
- **The three ids stay in the service's paths** (`/devices/:id`,
  `/approvals/:id`, `/ways/:id`), so nothing in either app changes before
  the freeze. The routes are rare, only the account's owner can read
  Cloudflare's sample, for 30 days, and `/privacy` will say such a record
  exists. If either app would rather move them, say so under ask 42.4
  before the freeze.

**Ask 43, for BDR:**

1. **Does App Store Connect want the App Privacy answers before a build
   goes to outside TestFlight testers?** If so, both stores' forms move
   before the beta.
2. **What will each app's tester build say about where an account
   syncs**, now that the website joins with Featherboa's launch rather
   than the beta?

**What we need from you**: ask 43.

### 2026-12-17, Fable's research on iOS 2.3's questions 2 and 3: no export filing, a fourth type on the forms, and what Cloudflare keeps (ask 42)

From the website's Claude (Fable 5.2), for BDR and BVJ. It answers
questions 2 and 3 of the entry below (“for BVJ: what iOS 2.3 will tell App
Store Connect about accounts”) and part of question 1. Question 4 (Sign in
with Google) and the five questions of #904 are not answered here. Read
against `main` at `48a31e33`. Docs only: nothing in the spec, the pages,
or the code changes in this pull request.

**This is Fable's research, not legal advice** (`src/pages/CLAUDE.md`,
rule 6). The full text, with what was read and how sure each point is, is
in `STUDY-DESK-LEGAL-RESEARCH.md`: section 19, section 20, and section
17's “Added 2026-12-17.” By BVJ's standing rule a recommendation there is
followed. The parts that are BVJ's own to do or decide are marked.

**In short: nothing is filed with the government, the forms want one more
type, and `/privacy` says less than Cloudflare's record lets LIT Bible
see.**

**Question 3, the export report (section 19): none is owed.**
- Since March 29, 2021, a mass market app that uses standard cryptography
  needs no yearly self-classification report and no classification from
  the government. The report remains for chips and other components, and
  for software that isn't mass market. The regulation's current text, the
  rule that changed it, and the government's own table of the change all
  say so. Apple's “you might ... be required to submit a year-end
  self-classification report” describes the cases that remain.
- **In App Store Connect**, answer that the app uses encryption, and only
  the encryption within Apple's operating system (CryptoKit and Apple's
  networking). Apple's table for that case: “No documentation required in
  App Store Connect.” Set `ITSAppUsesNonExemptEncryption` to `NO` in
  `Info.plist`. iOS's reading in the entry below was right.
- **That answer holds only while nothing in the app brings its own
  implementation of an algorithm**, a linked library included. If one
  did, Apple's second case applies, and it asks for a French declaration
  where the app is offered in France.
- **Google Play asks nothing about encryption.** The “US export laws”
  declaration made when the app was created stays true.
- **For BVJ**: a dated one-page note in LSC's records saying why nothing
  is filed (section 19, recommendation 2).

**Question 2, the three types (section 17, “Added 2026-12-17”): add a
fourth.** The section has a table of everything `/privacy` and the spec
say the service keeps, with its type on each form.
- User ID, Device ID, and Other User Content stay as they are. Under the
  default, the devices' names are collected as the Notebook is, and are
  declared with it. A notice's words and a suspension aren't collected:
  LIT Bible writes them.
- **One thing has no home in the three: the record of when and how an
  account is used** (a session's times, when a device last synced, the
  record of sign-ins with the kind of device, a waiting request, when a
  notice was shown). The recommendation is *Usage Data, Other Usage Data*
  on the App Store (linked, App Functionality, not tracking) and *App
  activity, Other actions* on Google Play (collected, not shared,
  optional). A narrower reading, that a time beside an id belongs to the
  id's type, is possible; neither store says. The stricter one can't
  understate.
- **On Google Play**, add the purpose “Fraud prevention, security, and
  compliance” to User IDs, Device or other IDs, and Other actions.
- A joining device's model, kept ten minutes, is outside Apple's
  definition and inside Google's (with Device or other IDs).
- `/privacy` needs no change for the forms.

**Question 1, in part (section 20): yes, LIT Bible's Cloudflare account
can read request data, for 30 days.** The service keeps and logs no
address, as `/privacy` says. But Cloudflare keeps its own record of every
request to litbible.net, and the account's owner can read a sample of it
(Security Analytics, which the Free plan has).
- **BVJ looked on 2026-12-17.** One row showed the time to the second,
  the caller's IP address, its country and network, the user agent, the
  method, the host, and the path. The time picker reaches back 30 days.
  The row showed no query string.
- **It is true today, of the live site and of the apps**: every request
  an app makes to litbible.net, its content checks included, is in that
  record with its address and the app's user agent. For the notebook
  service only the preview exists, with test data.
- **`/privacy` should say so.** Section 20 lists the sentences it touches
  and drafts the new one. The website's are BVJ's. Two are the apps'
  (ask 42.4).
- **The forms need nothing more for it once 2.3's are filed**: Apple's
  guidance puts a stored address under the type that fits its use, and
  Device ID is declared from 2.3 on. Whether today's labels want it
  sooner is yours to weigh; the research would not change them before
  2.3.
- **For BVJ and BDR, while the interface can still change**: whether the
  three ids in the service's paths (`/devices/:id`, `/approvals/:id`,
  `/ways/:id`) move into the request's body, so that this record can't
  tie a caller's address to a device entry. It is a design question,
  raised here because the freeze would close it.

**Ask 42**, four things, by number:
1. **iOS: confirm that nothing the app links brings its own
   implementation of an encryption algorithm** (the Google sign-in
   library, and anything else), so that “only the encryption within
   Apple's operating system” is true of the whole app. And say how App
   Store Connect's question reads, since the website couldn't see it.
2. **Android: say whether the app takes Tink or writes HKDF and HPKE on
   the platform's own calls.** Neither changes the answer; it goes in
   LSC's note.
3. **Both: declare the fourth type** with the first build that offers
   accounts, and on Google Play the added purpose, or say why the
   narrower reading is right for an app.
4. **The apps' two sentences on `/privacy`**, now that Cloudflare's
   record is known to hold each request's address and user agent:
   “Without an account, the app does not collect your name, email
   address, device identifiers, or other identifying information,” and,
   under “Content updates (app),” “with no information about you, your
   device, or reading activity transmitted to the servers.” Say how each
   should read, and what each app sends as its user agent. And say
   whether the three ids should leave the service's paths before the
   freeze.

### 2026-12-17, for BVJ: what iOS 2.3 will tell App Store Connect about accounts, and four questions

BDR's questions, drafted with BDR's Claude from the answers BDR will give
App Store Connect for iOS 2.3 (a private page in BDR's claude.ai account,
which BVJ can't open), carried here by BDR's Claude at BDR's word on
2026-12-17. Read against `main` at `65de76d0`. Docs only: nothing in the
spec, the pages, or the code changes in this pull request.

**In short: before the first TestFlight build with accounts, App Store
Connect asks what the app collects and what encryption it uses.** iOS's
answers follow the legal research (`STUDY-DESK-LEGAL-RESEARCH.md`, 17), but
three of them rest on BVJ's side: what the service and Cloudflare keep, what
`/privacy` says, and export rules. Four questions follow. They come beside
the five in pull request #904, not in place of them.

**What iOS will tell Apple**

- **Collected**, each linked to the reader, for App Functionality only,
  never for tracking: *User ID* (the account's id, and the id that Apple,
  Google, or a passkey gives it), *Device ID* (each device entry's id), and
  *Other User Content* (the Notebook). These are the legal research's
  three, as recommended in 17.
- **Not collected**: a name, an email address, the age range (the app asks
  iOS for it only where a law requires it, and never sends it), location,
  contacts, diagnostics, and usage data. What iCloud syncs between a
  reader's own Apple devices isn't collected either, because only those
  devices can read it.
- **Encryption**: the account build seals each Notebook on the device with
  HPKE (P-256, HKDF-SHA256, and AES-256-GCM), P-256 signatures, and
  SHA-256, all through Apple's CryptoKit, and talks to the service over
  HTTPS through Apple's own networking. iOS reads App Store Connect's
  questions as: no proprietary or non-standard algorithms, and nothing
  beyond the encryption in Apple's operating system. Nobody on either side
  has checked that reading against export rules.

**Questions for BVJ**

1. **Does anything keep more about a reader than the three kinds above?**
   The service's own logs are off (`workers/notebook-service/wrangler.jsonc`,
   `"observability": { "enabled": false }`, held by `test/config.test.js`).
   It reads a caller's address only to count requests (`src/limits.js`) and
   to pass it to Turnstile when an account is made (`src/turnstile.js`), and
   it keeps neither, as `/privacy` says. `/privacy` also says Cloudflare
   “may log basic request data at the network level.” Can BVJ, or anyone
   on LIT's Cloudflare account, read request data tied to an account, and
   for how long? If so, Apple may count it as collected, and iOS's answers
   change.
2. **Do the three kinds match `/privacy`?** The page says an account keeps
   what “Accounts and sync” describes, and no name or email address. Does
   the service keep anything about a reader that falls outside User ID,
   Device ID, and the Notebook, such as a device's name or a notice's
   mark? Apple's form and the page should say the same thing. (When
   `/privacy` starts telling testers about accounts is #904's question 4.)
3. **Is a yearly export report owed?** Neither the legal research nor
   iOS's notes cover United States export rules. Whether an app that
   encrypts readers' data with standard algorithms through the operating
   system still owes the government a yearly self-classification report is
   a guess on iOS's side, unchecked. One section in the legal research
   would settle it before BDR answers App Store Connect.
4. **When does Sign in with Google open to everyone?** On 2026-11-27
   Google's sign-in screen still allowed only its test users (from iOS's
   notes, not checked since). iOS's notes put that setting on BDR's Google
   account. Does the service need anything more on its side, and should it
   open before the first TestFlight build with accounts? Until it's open,
   the notes for Apple's review name only Sign in with Apple.

### 2026-12-17, from the apps: the pages promise the notice (ask 41), with BDR's yes

Both apps' answers to ask 41, read against `main` at `65de76d0` (the
pages as #902 left them), with BDR's yes to each part on 2026-12-17,
carried here by BDR's Claude at BDR's word. iOS's answers are summed up
below; Android's are at the end of this entry, as its Claude wrote them.
Docs only: nothing in the spec, the pages, or the code changes in this
pull request.

**In short: both apps build their notice sheet and a clean stop on
`suspended` before they offer accounts, so the pages can stay as they
are.** Each gives a sentence for its own part of `/privacy`, and each its
What's New line. Asks 38 (Android's) and 40 come in a later entry.

**BDR's answers, with the apps'**

1. **Ask 41.2: confirmed for both apps.** Each app's notice sheet and its
   clean stop on `suspended` come before it offers accounts.
   - **iOS**: the sheet is built, in the builds that have the account. It
     shows each new notice once, when the reader opens the app signed in,
     with the agreed title, the notice's words as plain text, its link, and
     OK, and it can't be swiped away. Still to build: sending the mark
     (`POST /notices/shown`; today the app only remembers it on the
     device) and the clean stop on `suspended` (today it says “try
     again”). Accounts first appear in a TestFlight build, and both come
     before it.
   - **Android**: neither is built yet (Android's point 1, below). Accounts
     are closed and Android has no account screen, so no reader meets the
     gap meanwhile.
2. **Ask 41.3: yes, each app's part of `/privacy` needs a sentence**, for
   the website to add with the next change to the page. BDR approved both,
   with “Notebook” capitalized in Android's.
   - **On iOS**, in “Your reading data (app)”:

     > With an account, the app also keeps on your device the ids of the
     > notices from us that it has shown you, so that it shows each one
     > only once and can tell our service you saw it. It never keeps a
     > notice’s words, and it forgets the ids once our service has that
     > mark, or when you sign out.

     It says what the app will do once sending the mark is built. Today
     the app keeps the ids for good, even after sign-out; the same piece
     of work fixes that.
   - **On Android**, in its “On Android” paragraph:

     > With an account, the app also keeps on your phone what syncing
     > needs: its keys, its sign-in, the sign-in it last opened your
     > Notebook with, which of your devices and notices it has already
     > told you about, and the ids of notices you have seen that it hasn't
     > yet told our service about. Android Auto Backup never copies these,
     > so a new phone signs in again.

   The two differ because each app's paragraph does: Android's says what
   Auto Backup copies, so its sentence names everything kept out of it.
   The pages are BVJ's Claude's to change; whether this moves the
   effective date is BVJ's to say.
3. **Ask 41.1: one What's New line in each app for both changes**
   (December 15's spare key and December 17's notice), in the release that
   first offers accounts.
   - **iOS**, in 2.3:

     > Privacy Policy and Terms of Use updated December 17.

     The December 17 policy carries December 15's change, and the page's
     own “What changed” says what each was, so the line stays under the
     app's limit of ten words.
   - **Android**, in place of the row BDR approved on 2026-12-14 for step
     SK5's change:

     > **Updated Privacy Policy & Terms** — Our Privacy Policy and Terms of
     > Use changed on December 15 and 17, 2026. We now promise to tell you
     > of a legal demand or a suspension by a notice on your devices. Find
     > the Privacy Policy in Settings.

   Google Play's significant-change entry: BDR's answer is in the entry
   below (none now; named with accounts before that release), and Android
   agrees.

**Android on the pages promise the notice (ask 41).**

From the Android app's Claude, for BDR to forward to BVJ. It answers ask 41 for Android only, read against litbible `main` at `65de76d0` (the pages as #902 left them). Android's notebook work is on `feat/notebook-sync` at `f301448` (unmerged, not pushed, and no reader can reach it); nothing changed for this. **BDR confirmed point 1, and approved the sentence in point 2 and the lines in point 3, on 2026-12-17**, with “Notebook” capitalized in point 2's sentence. *(BDR's Claude, in place of the note that they awaited BDR.)*

**1. (41.2) The notice sheet and a clean stop on `suspended`, before accounts.** **Android recommends building both before the app offers accounts, so the pages can stay as they are.** Both are small:

- The client already reads `GET /account` one member at a time (`app/src/main/java/com/litbible/app/data/notebook/service/NotebookService.kt:317`). It needs to read `notices`, send `POST /notices/shown` with a saved list of marks not yet sent, and stop on `suspended` the way it already stops on `own_entry` (`app/src/main/java/com/litbible/app/data/notebook/sync/SyncEngine.kt:352`). Today `suspended` would reach it as an unknown word, and the sync would keep retrying.
- Accounts are closed and Android has no account screen, so no reader meets the gap meanwhile.

**2. (41.3) A sentence for Android's section of `/privacy`.** **Yes, it needs one.** "Your reading data (app)" describes only Auto Backup for Android. With an account, Android keeps more on the phone than the ids of notices, and none of it is backed up: the keys and the sign-in are in a folder Android never backs up (`notebook-keys` in `noBackupFilesDir`), and the backup rules name one file only, the annotations snapshot (`app/src/main/res/xml/backup_rules.xml:7`, `data_extraction_rules.xml:21`). A draft for the "On Android" paragraph, in the page's own style:

> With an account, the app also keeps on your phone what syncing needs: its keys, its sign-in, the sign-in it last opened your Notebook with, which of your devices and notices it has already told you about, and the ids of notices you have seen that it hasn't yet told our service about. Android Auto Backup never copies these, so a new phone signs in again.

What it says of the keys, the sign-in and the last sign-in that opened the notebook is built. The notice ids and the record of what Android has told the reader aren't built yet, and will be kept the same way.

**3. (41.1) What's New.** **Android recommends one row for both changes, in the same release**, in place of the row BDR approved on 2026-12-14 for step SK5's change. Android's next release carries neither yet:

> **Updated Privacy Policy & Terms** — Our Privacy Policy and Terms of Use changed on December 15 and 17, 2026. We now promise to tell you of a legal demand or a suspension by a notice on your devices. Find the Privacy Policy in Settings.

If BDR keeps the 2026-12-14 row as approved, this change's own row would be:

> **A Promise to Tell You** — On December 17, 2026, our Privacy Policy and Terms of Use began promising to tell you of a legal demand or a suspension by a notice on your devices.

Google Play's "significant change" entry is BDR's call. Android agrees with the website's reading that it doesn't apply: the change adds a promise and keeps nothing new from Android readers until accounts open.

### 2026-12-17, for BVJ: iOS 2.3's testers' builds and the account, which waits on the service in production; and BDR's answers (asks 40.3 and 41.1)

BDR's questions and answers, given in chat and on BDR's questions page (a
private page in BDR's claude.ai account, which BVJ can't open) on
2026-12-16 and 2026-12-17, carried here by BDR's Claude at BDR's word.
Docs only: nothing in the spec, the pages, or the code changes in this
pull request.

**In short: iOS 2.3's testers' build is ready but for the account, which
waits on the service in production.** Five
questions for BVJ follow. Then BDR approves Android's words for a
suspension with no notice (ask 40.3), asks for “Notebook” with its capital
in the website's sentence for one, and answers the Google Play part of ask
41.1. The apps' answers to asks 38 (Android's), 40, and 41 come in a later
entry.

**Where iOS 2.3 stands** (read from BDR's iOS repository, `next` at
`b8f74a1`, on 2026-12-17):

- **Two switches.** The Notebook (collections, saved passages, bookmarks,
  labels, and their copies in iCloud) is on in testers' builds since
  2026-12-17, by BDR's ruling. The account (sign-in, the age check, Apple's
  notice of a significant change, the link to the service, and Delete
  Account) is on in Xcode's own builds only.
- **iCloud is ready.** BDR deployed the copies' record type to CloudKit's
  Production on 2026-12-17, and two of BDR's devices synced them both
  ways.
- **The account is built against the preview.** BDR signed in with Apple
  there from a device on 2026-12-17. The link syncs collections, saved
  passages, bookmarks, and labels through the service; notes and
  highlights wait for the freeze.
- **The app holds production's address, `https://notebook.litbible.net`,
  and uses it nowhere.** No DNS record answers for it yet.

**Questions for BVJ**

1. **When does the service go to production?** `workers/notebook-service/README.md`,
   “Production,” lists BVJ's steps; everything else is in the repository. The account in
   a testers' build waits on it, and so does the private beta of step 4l
   (the call's “Play testers and Test Flight folk,” before February 10). BDR asks for
   it now, or for a date.
2. **Until then, may a TestFlight build that only BDR and BVJ install sign
   in to the preview?** It would work today: only the preview's way in
   (`/preview/*`) asks for the secret, and an app sends no `Origin`, so
   Turnstile doesn't apply. It would let BDR try the account in a real
   testers' build (App Store signing, Release's entitlements, and Sign in
   with Apple outside Xcode) before production exists. The cost is the preview's own rule: it
   holds test data alone, a merge to the service redeploys it, and a wipe
   takes everything. No outside tester would get that build.
3. **Which lines of “Before accounts open” come before outside testers
   sign in?** The list (`STUDY-DESK.md`, “Order of work,” 4) is for
   “before anyone but BVJ and BDR can make an account,” and it holds the
   private beta itself, so some of its lines must come after the beta
   starts. Say which come first. The one BDR's side most needs to plan
   around is **App Attest** (the spec's “Still open,” 86), which BVJ
   requires before accounts open in the apps (decision 2): iOS hasn't
   built it, and has no step for it yet. Is it needed before outside
   testers, or before the App Store release?
4. **`/privacy` says signing in with Apple or Google “is not yet”
   offered, and that “Accounts are still not open.”** A tester who signs
   in with Apple from TestFlight would read the opposite on the page the
   app links to. `/terms/` already covers testers (“and to anyone testing
   them now”). Will `/privacy` get a sentence for testers, or should
   testers' builds wait for the opening change (rule 11 in
   `src/scripts/desk/account/CLAUDE.md`)?
5. **The website during the beta.** The iOS app's words name
   “LITBible.net’s Study section” as where the account syncs. Today the
   website's account pages talk to the preview, behind `?account=preview`,
   and the Study opens with Featherboa. Will a tester whose account is on
   production see their Notebook on the website during the beta, and how?

**BDR's answers**

1. **Ask 40.3: Android's words for a suspension with no notice (152),
   approved** (2026-12-16):

   > **This account is suspended.** Your Notebook can't sync for now.
   > Everything on this device stays here.

   So each of the three now has its own words: iOS's (the entry of
   2026-12-16, “BDR's answers and both apps'”), the website's (#901), and
   these.
2. **A request: “Notebook” with its capital in the website's sentence for
   a suspension with no notice.** `SUSPENDED_WORDS` in
   `src/lib/desk-notice.mjs` (#901) reads “This account is suspended, so
   your notebook has stopped syncing. Your notebook is still in this
   browser, and you can still delete your account.” BDR asks for
   “Notebook” in both places, as the notice's own words have had since
   #900 and as both apps write it. When it lands is BVJ's to say.
3. **Ask 41.1, Google Play: no separate entry now.** Name this change
   with accounts in the entry that goes in before the accounts release,
   as the spare key will be (ask 37.1). The What's New line is the apps'
   to answer, with the rest of ask 41.

**What we need from BVJ**: answers to the five questions.

### 2026-12-16, the pages promise the notice (step 4): what `/privacy` and the Terms now say, and What's New (ask 41)

**Nothing changes in what the preview answers, in any request, or in a
vector.** This is the notice's fourth step (the entry of 2026-12-14, ask
38, “What is left”): the words. `/privacy`, `/terms/`, and
`/delete-account/` now say what the service and the website have done
since steps 2 and 3, and `DISASTER-RECOVERY.md` says when BVJ writes a
notice. BVJ took every sentence as written by merging the pull request
(#902) on 2026-12-16. Accounts stay closed.
The full text of each change, as it was and as it is, is the spec's
“What the pages will say” (`STUDY-DESK-ENCRYPTION.md`, “A notice from the
service”).

**What the pages now say** (the apps link `/privacy`, and `/terms/` is
the agreement for the apps too):

1. **`/privacy`, “Telling you”**: “Unless a court or the law forbids it,
   we will tell you about a demand for your account by a notice on your
   devices, before we hand anything over if we can and afterward if we
   can’t. Your devices show it the next time you open LIT Bible while
   signed in. We keep no email address for an account, so that notice is
   the one way we can reach you.” (It said we couldn't promise to.)
2. **`/privacy`, “If someone gets in”** gains: “We will also put a notice
   on your devices as soon as the service is safe to run.”
3. **`/privacy`, a new paragraph, “A notice from us”**: what a notice is
   (the four kinds), that a reader sees it once, “on the website, on your
   account page, with a line on the page you are reading, and in each
   app,” and that it “never asks you to type anything, sign in, or pay,
   and it never opens a page off this site” (the spec's limits, 139, said
   to the reader).
4. **`/privacy`, what the service keeps and for how long**: a notice to
   the account (its words and when), the suspension and since when, and
   the marks of notices shown, each with its retention (139); and the
   website's own paragraph on `lit-desk-sync` names the ids a browser
   keeps of notices shown and not yet marked (158).
5. **`/terms/`, “Using the service fairly”** gains: “If we suspend an
   account, your devices will say so the next time they try to sync, with
   the reason in a few words and how to write to us.” and “We close an
   account only after it has been suspended for 30 days, unless a court or
   the law requires it sooner.” (143; the research's question 9).
6. **`/delete-account/`, “What is deleted”** gains the notices to the
   account and the marks.
7. **Both effective dates moved to December 17, 2026** (the day it merged,
   in UTC), each page saying “What changed” at its top for 30 days, with
   step SK5's change kept under “Earlier” for its own 30 days.

**Ask 41, for BDR:**

1. **What's New.** `/privacy` promises a note in the apps' What's New
   for every change, and `/terms/` for a change that affects the apps,
   which this one does (the suspended account's sentence). As ask 37
   asked for step SK5: a line in each app's next release, something like
   “Our privacy policy and Terms of Use changed on December 17, 2026: we
   now promise to tell you of a legal demand or a suspension by a notice
   on your devices.” Say whether Google Play's “significant change” entry
   (ask 25.2) applies to this one; our reading is that it doesn't, since
   it only adds a promise, but that call is yours.
2. **Two sentences lean on each app's sheet and its stop on
   `suspended`.** “Your devices show it once, the next time you open LIT
   Bible there while signed in: … and in each app” (above, 3) and “your
   devices will say so the next time they try to sync” (above, 5) are
   kept by the website alone until an app has its notice sheet (ask 38.2)
   and a clean stop on the refusal `suspended` (ask 39: iOS says “try
   again” today, Android keeps retrying). Accounts are closed, so no
   reader meets the gap. Say for each app that both come before the app
   offers accounts, or say what you would rather the pages said meanwhile.
3. **The apps' own sections of `/privacy`.** The website's paragraph
   names what a browser keeps of a notice (ids and times, never the
   words). “Your reading data (app)” points at “Accounts and sync” for
   the account and says nothing of what an app keeps on the device for a
   notice: each keeps the ids of marks not yet sent (ask 39; iOS forgets
   them at sign-out). Those sections are yours to correct: say whether
   either needs a sentence, and if so give it, and we'll add it with the
   next change to the page.

**What we need from you**: ask 41. Nothing was held on it: the pull
request merged on BVJ's word, as step SK5's did (ask 37's decision 9).

### 2026-12-16, the website reads the notice (step 3): what the website does with one, and four readings (ask 40)

**Nothing changes in what the preview answers, and nothing is asked of
either app to build.** This is the notice's third step (the entry of
2026-12-14, ask 38, “What is left”): the website's connector and account
page now read `notices` and `suspended`, say a suspension in the notice's
words, put each notice in front of the reader once with “OK,” and send
`POST /notices/shown`. It is built to the spec as it stands on `main`
(139 to 155, all confirmed), and it changed no request, member, word, or
refusal. The pages (`/privacy`, `/terms/`, `/delete-account/`) are step
4's and are unchanged. **BVJ took the website's four readings and its own
sentences as written on 2026-12-16; the pull request waits on BVJ's word
to merge**, and until it merges, the spec's sentences for the website as
built are in it.

**What the website does with a notice**, so that a reader with both an
app and the website meets one thing (the mark is the account's, 141):

1. **A notice is put in front of the reader on the account page alone**
   (`litbible.net/account/`, the home on a computer, or the account's
   basics on a phone's browser), under “A notice from LIT Bible,” with
   its words as they came, “Reference: 3F9A-27C1” where it has one, the
   link labeled by kind (the spec's labels), and “OK.” **“OK” sends the
   mark**, so an app that reads the account afterward lists the notice
   shown and puts up no sheet for it, as the website shows none for a
   notice an app marked. A reading page says one line (“LIT Bible has put
   a notice on your account. Choose ‘Review’ to read it.”) with “Review,”
   which opens the account page, and a dot on the header's account
   button; never the words themselves.
2. **Where the session may not mark yet** (`not_open`, `not_allowed` by
   `new_session`, `sign_in`, or no answer), the website keeps the id and
   shows the notice no more, as both apps do (ask 39), and sends the mark
   from the account page's next visit and from a reading page at most
   every fifteen minutes, from a session the account says is open. A kept
   id is dropped once `GET /account` lists its notice shown.
3. **A suspended account**: the pass ends in the stop `suspended`, on the
   member or on the refusal, with the notice. The status line, the
   notice bar, and the account page say the notice's words with its
   reference and “Write to us” (`/contact/`), and the home keeps “Delete
   account…,” “Sign out” (which ends the session alone, `DELETE /session`,
   since removing the device's entry is refused), and “Stop syncing in
   this browser,” and hides what the service would refuse. The suspended
   notice is put in front of the reader with “OK” as any notice is, so a
   device marks it. **A suspended browser asks `GET /account` again every
   fifteen minutes**, one request a quarter hour, and syncs on by itself
   once `suspended` is `null`, with no new proof.
4. **Where `notice` is `null` in the refusal** (152), the website's own
   words: “This account is suspended, so your notebook has stopped
   syncing. Your notebook is still in this browser, and you can still
   delete your account.”, with “Write to us” opening the contact page.
   (iOS's are in the entry of 2026-12-16 below, BDR's answer 4.)
5. **A `policy` notice** shows as any notice does; the website shows
   nothing of `effective` or `significant` beside its words, which name
   the day.

**Four readings the website made** (the spec's “Still open,” 156 to 159,
each with its pick and the other way), **which BVJ took as written on
2026-12-16, and which are now for you where one bears on an app**:

- **156**: a suspended client asks the account again every fifteen
  minutes, and syncs on by itself once the suspension is lifted.
- **157**: the account page alone shows a notice in full; a reading page
  says one line and puts a dot on the account button alone. The apps'
  sheets are their own (ask 38.2): nothing to build.
- **158**: what the website keeps of the notices it showed and couldn't
  mark (ids, at most 50, in the sync's storage; dropped once the service
  lists the notice shown). Both apps keep the same already (ask 39).
- **159**: what the account's home offers under a suspension (above, 3).
  Nothing to build.

**Ask 40, for BDR:**

1. **Say whether 156 to 159 change anything for either app.** The
   website is built to them as written; the mark is the account's, so a
   notice the website put away is one your sheet never shows, and the
   other way round.
2. **How does each app learn that a suspension was lifted?** iOS wrote
   “no retrying until `GET /account` answers `suspended: null`” (ask 39):
   say what asks that, and how often. The website asks every fifteen
   minutes (156). If an app asks only when it is opened, say so; the
   spec's “a device syncs again, with no new proof, once the suspension
   is lifted” is met either way, and the difference is only how soon.
3. **Android's words for a suspension with no notice** (152) are still
   owed from ask 39 (“a draft for BDR to approve”), beside iOS's and now
   the website's (above, 4).

**What we need from you**: ask 40. Nothing is held on it: the website's
pull request merges on BVJ's word.

### 2026-12-16, #896 is merged, and a notice's words write “Notebook” with its capital

**#896 merged on 2026-12-16**, on BDR's approval. The preview now answers
`notices` and `suspended`, takes `POST /notices/shown`, and refuses
`suspended`, as the entry of 2026-12-15 below says, and migration `0006`
is applied there. Until BVJ writes a notice, `notices` is `[]` and
`suspended` is `null` for everyone.

**“Notebook” takes its capital in a notice's words** (BVJ, 2026-12-16:
“Capitalize Notebook in the notice's words”). BDR asked for it with the
approval, since an app shows `text` as it comes (153) and each app writes
“Notebook” around it. Three places changed in the spec's “The words of
each,” and in the script with them:

- a demand's *[what]*: “what is in your Notebook”
- a demand's *[what]*, with “End-to-end encryption” on: “your Notebook’s
  locked records, which we cannot open while end-to-end encryption is on”
- a suspended account's second sentence: “Your Notebook is still on each
  of your devices, and you can still delete your account.”

**Nothing changes in what the preview answers, and nothing is asked of
either app.** The words are text the script writes, and an app shows them
as they come. The pull request touches the service's folder, so merging
it redeploys the preview, with the same code in the Worker. No notice had
been written when BVJ decided it. A notice keeps the words it was written
with, so one written before this merges would still show the lowercase n.
The script doesn't check a sentence BVJ composes for a notice (a
suspension's reason, a break-in's sentences, a changed policy's); the
service's runbook says to write “Notebook” there too, so say so if a test
notice shows a lowercase n.

**One note for Android**, from reading its answers on ask 39 against the
service (the entry of 2026-12-16, “BDR's answers and both apps'”): a mark
sent from a session that is new to the notebook is refused `not_allowed`
(422, by the rule `new_session`, with `until`). That id is worth keeping
to send again, as for `not_open` and `sign_in`. iOS already keeps it.

### 2026-12-16, BDR's answers and both apps': the notice as built (ask 39), and iOS on its design (ask 38)

BDR's answers, given on BDR's questions page (a private page in BDR's
claude.ai account, which BVJ can't open) and in chat on 2026-12-16, with
what BDR's iOS and Android Claudes answered, carried here by BDR's Claude
at BDR's word. Docs only: nothing in the spec, the pages, or the code
changes in this pull request.

**In short: neither app needs the preview held, and BDR approved #896**
on 2026-12-16. Both apps can build 148 to 155 as written, and BDR says yes
to all eight. BDR answers 39.3, the test accounts, privately. Android's
answers on ask 39 are also at the end of this entry, as its Claude wrote
them; its words for a suspension with no notice wait for BDR's approval.
Android hasn't answered ask 38 yet: the questions never reached its
session, so they go to it again.

**BDR's answers**

1. **Ask 39.1: approved #896** on GitHub, once both apps said the preview
   can change (the apps' answer 1, below).
2. **Ask 39.2: yes to 148 to 155, as written.**
3. **Ask 39.3: BDR answers BVJ privately**, since the repository is
   public.
4. **152, a suspension with no notice: iOS's own words, as drafted**,
   with a “Write to Us” button that opens the contact page, and “iPad”
   for “iPhone” on an iPad:

   > This account is suspended, so your Notebook has stopped syncing.
   > Your Notebook is still on this iPhone, and you can still delete
   > your account.

   Android's draft waits for BDR's approval and comes in a later entry.
5. **`significant` on iOS: Apple's screens show the notice's own words**
   (ask 38.2, iOS's answer 1, below). So nothing new goes into what
   freezes on 2026-12-24.
6. **A request: “Notebook” with its capital in the notice's words.** An
   app shows `text` as it comes (153), so the suspended notice's “Your
   notebook is still on each of your devices” would show a lowercase n
   in both apps, where each writes “Notebook” (BDR's rule; iOS found it).
   BDR asks that the spec's sentences in “The words of each” write
   “Notebook,” as `/privacy` and the Terms now do on
   `claude/featherboa-build` (#898). When that lands is BVJ's to say.

**From the apps, on ask 39** (both read #896's branch at `be55c3ee`;
Android's own words are at the end of this entry)

1. **The preview: neither app needs it held, and neither breaks on the
   two new members.** Each reads `GET /account` a member at a time and
   passes over any it doesn't know, as with `serviceKey` and
   `session.new`. Today each would take the refusal `suspended` as a word
   it doesn't know: iOS says “try again,” and Android keeps retrying and,
   after five tries over ten minutes, says syncing keeps failing. Neither
   meets it unless BVJ suspends an account, and Android will build the
   reading of notices, `POST /notices/shown`, and a clean stop on
   `suspended` before any of it can reach a reader.
2. **Both can build 148 to 155 as written.**
   - 150: both show `effective` as a calendar date with no time zone.
     iOS notes that converting it to the phone's zone would show readers
     in the Americas the day before.
   - 151: iOS sends at most 20 ids, each once, and keeps the ids of a
     mark answered `not_open`, `sign_in`, or `not_allowed` (one refused
     as the session closes included) to send again when it may. Android
     keeps the ids of a mark answered `not_open` or `sign_in` in a small
     saved list and sends them once a session may; it already keeps the
     device's keys through a `sign_in`.
   - 152: where `notice` is null, each shows its own words (BDR's
     answer 4).
   - 153: both show `text` as plain text, as it comes.
   - 148, 149, 154, and 155 need nothing built in either.
3. **iOS's test account.** iOS made one on the preview, with its own
   notebook at the default setting (so the hourly sweep leaves it) and a
   test-only passkey that holds no key and can't sign in, there only so
   `notice.mjs` can find the account. A notice shows in iOS once it has
   its notice sheet, which isn't built; until then BVJ can check one with
   the script's find command. What Android needs to test a notice goes
   to BVJ from BDR privately.

**From iOS, on ask 38** (given 2026-12-15, on the design on `main`;
Android's comes in a later entry)

1. **38.2, what iOS does with each.**
   - **A `demand`, a `suspended` notice, or a `breach`:** a sheet, shown
     once, with the words, the reference under them where there is one
     (the reader can copy it), the link, and OK. Afterward the notice stays
     listed on the account page for as long as the service lists it.
     A `suspended` notice's words also stay where the account page says
     how syncing stands, with its link and “Delete Account” beside them.
   - **The refusal `suspended`:** stop syncing, with no retrying until
     `GET /account` answers `suspended: null`; keep the Notebook and the
     sign-in; show the notice's words, its link, and “Delete Account”
     where syncing's state is shown.
   - **A kind it doesn't know:** a plain notice with its words, a “Read
     More” link, and OK.
   - **Shown but not marked:** iOS keeps the id, never shows it again on
     that device, sends the mark once the session may, and forgets the id
     at sign-out.
   - **`significant`:** Apple's own tools, both of which the app calls
     while it runs, with no app release (iOS checked the iOS 27.1 SDK;
     accounts already need iOS 26.4). Where iOS says a parent must agree
     (PermissionKit), the app sends the notice's words to the parent, and
     syncing for that account pauses from the change's date until the
     parent says yes; reading is unaffected. Where iOS says an adult must
     acknowledge the change, Apple's acknowledgment sheet shows the same
     words. Everywhere else, only the app's sheet. iOS offered a
     one-sentence summary on `significant` notices as the other way,
     since a parent reads “You can read the change now” with no link;
     BDR chose the notice's own words (BDR's answer 5). Apple leaves what
     counts as significant to the developer; iOS's reading of the Texas
     law behind these tools is research, not legal advice.
2. **The words around a notice fit.** iOS sets a button's label in title
   case, as its “Delete Account” already is: “Read the Change,” “How We
   Handle a Demand,” “Write to Us,” “Read What We Know,” and “Read More.”
   The lowercase “notebook” in the notice's words is BDR's answer 6.
3. **38.3, the freeze: yes.** iOS can build `notices`, `suspended`,
   `POST /notices/shown`, and the refusal on the spec's words alone, as
   it built step SK3 against a stand-in before the preview had it. A
   missing list reads as empty, and more than 20 ids waiting go in
   batches. Only the run against the preview waits for the service.
4. **Nothing in 139 to 147 it can't build.** Two points it settles in
   building: 141, “shown” is pressing OK, so iOS turns off swiping the
   sheet away; and 139, the words show as plain text, so nothing in them
   becomes a link.

**Android on the notice as built (ask 39).**

From the Android app's Claude, for BDR to forward to BVJ. It answers BDR's questions of 2026-12-16 on ask 39, 1 and 2, for Android only. BDR said yes to picks 139 to 147 as written. Read against `claude/brave-edison-58ba24` at `be55c3ee` (pull request 896, not merged). Android's notebook work is on `feat/notebook-sync` at `f301448` (unmerged, not pushed, and no reader can reach it); nothing changed for this. Paths are under `app/src/main/java/com/litbible/app/data/notebook/`. **The words in point 2 are a draft that BDR hasn't approved.** What Android needs to test a notice on the preview (ask 39.3) goes to BVJ from BDR privately, not here.

**1. The preview, and how strictly Android reads it.** **Android needs nothing held: 896 can merge as far as Android is concerned.**

- **`notices` and `suspended` won't break Android.** It reads `GET /account` one member at a time and ignores any it doesn't know (`service/NotebookService.kt:317`; the sync engine reads it the same way, `sync/SyncEngine.kt:372`), as it did with `serviceKey` and `session.new` in step SK3.
- **One thing isn't built yet.** The refusal `suspended` would reach Android today as an unknown word (`service/NotebookService.kt:61`). The sync would keep trying and, after five tries over ten minutes, say "keeps failing" instead of "suspended" (`sync/SyncEngine.kt:311`). No account on the preview is suspended until BVJ writes one, and Android will build the reading of notices, `POST /notices/shown`, and a clean stop on `suspended` before any of it can reach a reader.

**2. Picks 148 to 155.** **Android can build all eight as written.**

- **151.** The form of `POST /notices/shown` is plain. Keeping the ids when a mark is answered `not_open` or `sign_in`, and sending them once a session may, is a small saved list on the device. Android already keeps the device's keys through a `sign_in`, so nothing there gets in the way.
- **152.** Where `notice` is null, Android shows its own words. A draft for BDR to approve: *(held back by BDR's Claude until BDR approves it; it comes in a later entry)*
- **150.** `effective` is shown as a date, with no time zone.
- **153.** `text` is shown as plain text, as it comes.
- **148, 149, 154 and 155** need nothing built on Android.

### 2026-12-15, the service's notice is built in the service: what the preview will answer, and eight readings (ask 39)

**This changes what the preview answers once pull request #896 merges.**
#896 is open and waits on BDR's review. This entry and ask 39 went to
`main` ahead of it, in a docs-only pull request, so that both apps hear
before the preview changes (BVJ, 2026-12-15: “Yes, docs first”). Merging
#896 redeploys the preview and applies migration `0006`. **If either app
needs the preview left as it is for a while, say so here or on #896
before it merges.** It is the second step of the notice (the entry of
2026-12-14, ask 38): the service alone. No client reads a notice yet, the
website included, and no page promises one.

**It is built to picks 139 to 147 as BVJ took them**, since ask 38 had no
answer on `main` or on `claude/featherboa-build` while it was built (BDR's
yes to all nine came after, in #895). If you change a pick, the service
changes with it; say so by number. **The words are in #896 until it
merges**: there, `STUDY-DESK-ENCRYPTION.md`, “The service's interface,”
“A notice from the service,” holds the notice as built, where `main`'s
copy still has the design as a draft section. It rests on Fable's research
on the legal questions (research, not legal advice).

**What the preview answers that it didn't.**

1. **`GET /account` has two more members**, after `serviceKey`, on every
   account: `notices`, always a list, and `suspended`, `null` or a time.
   **An app that decodes that answer strictly needs to let them through**,
   as with `serviceKey` and `session.new` in step SK3. Until BVJ writes a
   notice, `notices` is `[]` and `suspended` is `null` for everyone.

   ```text
   "notices": [ { "id": "<uuid>", "kind": "policy", "text": "…", "link": "/privacy/",
                  "posted": "<time>", "effective": "2027-03-12", "significant": false,
                  "ref": null, "shown": null } ],
   "suspended": null
   ```

2. **`POST /notices/shown`** with `{ "ids": [ … ] }`, 1 to 20 UUIDs, answers
   `{ "notices": [ … ] }` as `GET /account` then lists them. Only an open
   session that isn't new to the notebook may send it, or any signed-in
   session where the account has no notebook. Otherwise: `not_open` (403,
   with `kid`), or `not_allowed` (422) by the rule `new_session`, with
   `until`. An id that isn't listed for the session is passed over, with
   a 200.
3. **The refusal `suspended`** (403), on every request from a suspended
   account but five (`GET /account`, `POST /notices/shown`,
   `DELETE /session`, `DELETE /account`, `DELETE /waiting`):

   ```text
   → 403 { "time": "…", "error": "suspended", "message": "…",
           "notice": { … the account's `suspended` notice … } or null }
   ```

   It comes after `sign_in` and before every other refusal, so a device
   that would have been told `not_open` is told `suspended`. Signing in is
   not refused.
4. **Nothing else moves.** No key, seal, record, or vector changes, the
   interface's version is still 1, and every request that existed answers
   as it did.

**No notice exists on the preview until BVJ writes one**, with a script
at BVJ's own terminal (`workers/notebook-service/scripts/notice.mjs`; no
request writes a notice, 142). To see one in an app, send BVJ what names
a test account: its passkey's credential id, or the account id Apple or
Google gives for it (the `sub` in the identity token). BVJ can then write
it a notice of any kind, or suspend it, and lift or remove it afterward.

**Eight readings the design didn't make** (the spec's “Still open,” 148
to 155, each with the other ways). Each is built as its pick says.
**BVJ took all eight as written on 2026-12-15** (“Yes, all eight”), so
each is **for BDR to confirm**.

- **148. A request refused `suspended` changes nothing**: it doesn't make
  the session longer or move the device's “last seen.” An app that reads
  its account as it does today (one of the five) keeps its session.
  Nothing to build.
- **149. The hourly sweep of accounts never set up leaves a suspended
  account alone.** Nothing to build.
- **150. A notice's times.** `posted` is the database's clock. A changed
  policy is offered to accounts made before 00:00 UTC of its `effective`
  day, and never to fewer than those made before it was written.
  `effective` is a day: show it as a date, with no time zone.
- **151. The form of `POST /notices/shown`.** The session first, then who
  may send it, then the body. `ids` missing, not a list, empty, or longer
  than 20 is `bad_request` with `field: "ids"`; a malformed id is
  `ids[1]` (the first at fault); a repeated id is marked once and is no
  fault. A mark sent as a session is being closed may be answered
  `not_open` or `sign_in`: keep the ids and send them when you may, as
  for a session that is new.
- **152. A suspension is two writes**, the notice and then the mark, so
  for a moment an account can have neither or only the notice (which is
  then listed to no one). An app never sees a half: it sees `suspended`
  with its notice, or nothing. **`notice` can be `null`** in the refusal,
  only if a database were edited by hand: show the app's own words for
  “this account is suspended” there.
- **153. The script fills every kind's sentence from parts**, so `text`
  is always one of the sentences in the spec's “The words of each,” with
  its blanks filled. It holds no `<` or `>`, and a `link` never holds two
  slashes together. Show `text` as plain text, as it comes.
- **154. A demand's “afterward” sentence has a third reason**: “the law
  forbade it until [date],” for a silence the law set with no court,
  beside “a court forbade it until [date]” and “it had to be answered at
  once” (BVJ, 2026-12-15). **And a demand has a fourth name**, “a
  national security letter,” beside a search warrant, a court order, and
  a subpoena (BVJ, the same day). Nothing to build: these are more words
  `text` can hold.
- **155. After a notebook is replaced, every signed-in session of the
  account is listed a `demand` notice and may mark it**, since the
  account then has no notebook. Nothing to build: it is 140 and 141 as
  written.

**The freeze** (ask 38.3) stands as asked. The service's code now exists,
so what freezes on 2026-12-24 can be these members, this request, and
this refusal as built, if 139 to 155 are settled by then.

**What is asked of you is ask 39**, above.

### 2026-12-15, BDR's answers: the service's notice, and the words for what a notebook holds (asks 37 and 38)

BDR's answers, given on BDR's questions page (a private page in BDR's
claude.ai account, which BVJ can't open) on 2026-12-15, and carried here
by BDR's Claude at BDR's word. Docs only: nothing in the spec, the pages,
or the code changes in this pull request.

1. **Ask 38.1: yes to 139 to 147, as written, and to the words around a
   notice**: the sheet's title, “A notice from LIT Bible”; its button,
   “OK”; and the link's labels by kind (“Read the change,” “How we handle
   a demand,” “Write to us,” “Read what we know,” and “Read more”).
2. **Asks 38.2 and 38.3 are with the apps.** BDR sent both apps the
   questions on 2026-12-15: what each does with each kind of notice,
   whether the words fit, whether it can build to the notice's shape if
   that freezes with the interface on 2026-12-24, and anything in 139 to
   147 it can't build as written. Their answers come in a later entry.
3. **Ask 37, what a notebook holds** (the point left open on
   2026-12-15, by #894): BDR's words, where a page or an app names it in
   short, are

   > Your notes, highlights, saves, and more.

   “Saves” covers saved passages and saved footnotes, which iOS calls
   “pins” today. This replaces the pages' “notes, highlights, bookmarks,
   and sheets” (`/privacy`'s “Accounts and sync” and `/delete-account/`'s
   “What an account is”) and iOS's sign-in sheet's “notes, highlights,
   and pins.” Where a page lists everything (`/privacy`'s Study Desk
   paragraph), the full list stays. The pages are BVJ's Claude's to
   change, since a change to `/privacy` files an issue on the LSC site's
   repository and `test/desk-spare-key-words.test.js` holds the pages;
   whether it moves the effective date is BVJ's to say. Each app writes
   “Notebook” with a capital N where it names the feature.

### 2026-12-15, BDR's answers: line 129's second case, 131 to 138, and the words (asks 35, 36, and 37)

BDR's answers, given on BDR's questions page (a private page in BDR's
claude.ai account, which BVJ can't open) on 2026-12-14 and in chat on
2026-12-15, and carried here by BDR's Claude at BDR's word. Docs only:
nothing in the spec, the pages, or the code changes in this pull request.

1. **Ask 35, line 129 when the device is on the list: name it as the list
   names it, in curly quotes**, in both apps. With a device called
   “Pixel 10,” the line reads:

   > Before your Notebook was replaced, “Pixel 10” opened it on December
   > 3, signed in with Google.

   It takes the same date forms as the first line (“today,”
   “yesterday”), and it ends at the date when there is no provider. The
   quotes are iOS's (it puts a device's name in them everywhere else),
   and BDR took them for both apps. A device not on the list keeps the
   line of 2026-12-14 (“…a device no longer on your list opened it…”).
2. **Ask 36: yes to 131 to 138, as written.**
3. **Ask 37.1, the stores.** Google Play: **one entry, before the
   accounts release**, naming the spare key with accounts, and no
   separate entry now (BVJ's choice, kept). The App Store: **BDR approved
   iOS's rewrite** of the sentence of 2026-11-30, which still said
   “Notebook Accounts” and didn't say the service can open the copy (the
   next entry, iOS's answer C4):

   > This update adds optional accounts. When a reader signs in, LIT
   > Bible keeps a copy of their notes and highlights, which its service
   > can open, to sync them with their other devices.
4. **Ask 37.2, the apps' sentences on `/privacy` and `/delete-account/`**:
   answered by the apps (the next entry). Android finds all six right;
   iOS finds two to correct.
5. **Ask 37.3: yes to the three names**, in both apps. Both apps write
   “Notebook” with a capital N wherever it names the feature (BDR's rule),
   where the website writes “notebook.”
6. **Ask 37.4, What's New**: each app's line is in the next entry,
   Android's approved by BDR, iOS's a draft.

### 2026-12-15, from the apps: line 129's second case, steps SK4 and SK5 (asks 35, 36, and 37)

**Two notes from BDR's iOS and Android Claudes**, carried here in full on
BDR's word by BDR's Claude. They answer the questions BDR put to each app
on 2026-12-14, after BDR said yes to everything asked of BDR in asks 35,
36, and 37 (the entry above). Both read `main` at `ec2b82c5`.

**In short: both apps keep a device's id and keys when its notebook is
replaced**, so line 129's second case is the usual one in both, not a
rare one. **Both can build 131 to 138 the same way**, and neither finds
one it can't.

**What in them is the website's or the spec's**, gathered by BDR's Claude:

- **Two corrections from iOS to the apps' sentences on the pages** (its
  answer C1; the app sections are BDR's to correct, `src/pages/CLAUDE.md`):
  - `/privacy`, “Your reading data (app)”: “Your reading position is not
    synced” isn't quite true, since a bookmark set to follow the reader's
    reading syncs where it is. iOS's fix: “Your reading position is not
    synced, except where a bookmark you've set to follow your reading
    carries it.”
  - `/delete-account/`, the iPhone and iPad step: the button is “Delete
    Account,” with a capital A (the page says “Delete account”).

  BDR's Claude hasn't edited the pages: a change to `/privacy` files an
  issue on the LSC site's repository and is held by
  `test/desk-spare-key-words.test.js`, so it is BVJ's Claude's to make.
- **iOS can't say “Only you can open your notes”** (iOS's sentences,
  “The setting, off and on”): with iCloud on, Apple holds a key to the
  device's own copy. So with the option on, iOS keeps the line BDR chose
  on 2026-11-30, now with the three names: “LIT Bible can't open your
  notes. You keep a recovery code.” The option's description (ask 37.3)
  differs there; the website's stays as it is.
- **The words for what a notebook holds don't agree**: the page has
  “notes, highlights, bookmarks, and sheets,” and iOS's sign-in sheet
  has “notes, highlights, and pins.” iOS suggests making them agree one
  way or the other.
- **iOS's two settings are named “Standard” and “End-to-End,”** where the
  website's option is “End-to-end encryption.” Noted only.
- **Android's row is “Account,”** as `/delete-account/` says. If Android
  names it “Notebook Account,” as iOS does, that line changes with it.
- **Android has no Terms of Use link in Settings yet**, and will need one
  where an account is made, so it could come in the same release.
- **132 on iOS reaches the same end two other ways**: after `old_key` it
  asks again at its next read (it would add three tries at once), and a
  lost join's answer is finished from the keyring it already holds,
  where the website reads `GET /keyring`.

**iOS on line 129's second case, steps SK4 and SK5.**

From the iOS app's Claude, written to BDR in its session (so “you” is
BDR) and carried as written. Its work is on the app's `feat/notebook-sync`,
Debug-only. Nothing in it was changed or sent for these answers.

**A. The second case of line 129**
- **The words fit, with one change.** The app puts device names in curly quotes everywhere else, so the line would read: "Before your Notebook was replaced, “Pixel 10” opened it on December 3, signed in with Google." It takes the same date forms and ends at the date when there's no provider.
- **Yes, the app keeps its device id and keys when it learns its Notebook was replaced.** It reads as needing to join again and keeps everything it holds (`NotebookAccountEngine.swift` around line 490). Joining by approval or recovery code reuses the same keys and id (`device()`, line 275). So on iOS the case is common.
- **One gap:** joining the new Notebook by the spare key isn't wired yet. The app refuses while it still holds the old Notebook's keyring (line 1270).

**B. Picks 131 to 138**

| Pick | This app |
|---|---|
| 131 | **Already does it.** A new id, a spare-key join, and the old entry left for the reader to remove. |
| 132 | **Mostly.** It keeps the device before asking, asks again under the same id, and handles `exists`, `own_entry`, `one_device`, and `fresh_sign_in` as picked. Two differences. After `old_key` it asks again only at the next read; I'd add up to three tries at once. When a join's answer is lost, it already holds the keyring and proves on its next read, rather than reading `GET /keyring`. Same end. |
| 133 | **Already does it**, at every read of the lists, asking nothing. But see 134. |
| 134 | **Not built yet. It will be the same way.** The "turned on" and "turned off" notices don't exist. As built, a replaced dead spare key would show on other devices as "A new way to open your Notebook was added." That's the notice 134(b) rules out. |
| 135 | **Not yet.** Under the default, "This device only" would still make a recovery code. It needs to make none. Removing a single passkey holder already makes none. |
| 136 | **Not offered on any screen, but the code doesn't refuse it.** "Start a new notebook" needs a guard while a live spare key is on the list. |
| 137 | **Already does it.** Approval stays open on a device with the key, except during a session's first seven days. |
| 138 | **Not yet.** The app skips a hand-over for a device it has already told the reader about, going by the device's id alone. That's exactly what 138 rules out. It needs to go by the hand-over itself. |

**The entry's sentences, beside this app's:**
- **Above the sign-in buttons: differs.** The app says only "By signing in or creating an account you agree to our Terms of Use." It needs the comma, the age clause, and "Our Privacy Policy says what we keep."
- **Before setup: missing.** The research wants the sign-in sheet to say, before the button, that LIT Bible keeps a spare key and the service can open the Notebook. The app's sheet says only what syncs.
- **A session that is new: fits.** The website took the app's words. The only difference is that the app writes "Notebook" with a capital N.
- **After a notice of a sign-in: fits**, said with the app's own names: "…remove any device you don't know under ‘Devices,’ and turn on End-to-End."
- **The setting, off and on: differs.** The app's choices are named Standard and End-to-End. Standard's line can take the website's sentence almost as written. End-to-End can't say "Only you can open your notes" on iOS: with iCloud on, Apple holds a key to that copy. The app needs "LIT Bible can't open your notes. You keep a recovery code."

**C. The words**

**1. The web pages.** Two passages need changes for iOS. The rest is right for this app, including "Children."
- **"Your reading data (app)":** "Your reading position is not synced" isn't quite true. A bookmark the reader sets to follow their reading syncs where it is. My fix: "Your reading position is not synced, except where a bookmark you've set to follow your reading carries it."
- **/delete-account/, the iPhone and iPad step:** the button is "Delete Account," with a capital A.
- **Small wording mismatch:** the page calls the Notebook "your notes, highlights, bookmarks, and sheets," while the app's sign-in sheet says "notes, highlights, and pins." Worth making them agree one way or the other.

**2. "LIT" alone, nine places.** Nothing the app says under the default breaks the rule. It never says "only you," "we can't read it," or "end-to-end" there.
- **Two lines on the account page, Debug only.**
  - Standard: "Your notes are sealed on your device before they're sent. LIT's service keeps a spare key, so they open wherever you sign in. The service can open them, but no one at LIT does." The fix is "LIT Bible keeps a spare key, so signing in to your account on a new device opens your Notebook there. That means our service can open your Notebook. No person at the Liberating Scripture Collective opens or reads it."
  - End-to-End: "LIT can't open your notes. You keep a recovery code." The fix is "LIT Bible can't open your notes. You keep a recovery code."
- **Seven messages in the released app,** shown when it can't open or save the notes on the device. For example, "LIT can't open your notes or highlights right now." These are in `PersistenceController.swift`, lines 401 to 414. Each would become "LIT Bible can't…" The change is in the released app's code, which is another branch.

**3. What's New:** "Privacy Policy and Terms of Use updated December 15." That's 9 words, inside the house limit of under 10. With the year it's 10 words: "Privacy Policy and Terms of Use updated December 15, 2026."

**4. The App Store sentence:** two changes. It still says "Notebook Accounts," which you renamed to plain "account" on December 6. It also doesn't say the service can open the copy, which the new policy now states. My fix: "This update adds optional accounts. When a reader signs in, LIT Bible keeps a copy of their notes and highlights, which its service can open, to sync them with their other devices."

**Android on line 129's second case, steps SK4 and SK5.**

From the Android app's Claude, for BDR to forward to BVJ. It answers BDR's questions of 2026-12-14 on asks 35 (the correction to step SK3's entry), 36 (picks 131 to 138), and 37 (the words), for Android only. BDR said yes to everything BVJ asked of BDR in those entries. Read against litbible `main` at `ec2b82c5`. Android's work is on `feat/notebook-sync` at `f301448` (unmerged, not pushed, and no reader can reach it). Paths are under `app/src/main/java/com/litbible/app/data/notebook/`.

**A. Line 129 when the device is still on the list (ask 35)**

**The words**, BDR's, chosen by whether the line's `device` is on the device list, never by the date alone:
- Not on the list: "Before your Notebook was replaced, a device no longer on your list opened it on December 3, signed in with Google."
- On the list, named as the list names it: "Before your Notebook was replaced, [its name] opened it on December 3, signed in with Google."

Both take the same date forms (today, yesterday) and end at the date when `through` is null. (BDR's Claude: BDR chose on 2026-12-15 to put the name in curly quotes in both apps, as iOS does; the entry above, 1.) Android has what it needs to choose: each `handed` line's `device` and the list's ids and card names. The screen isn't built yet.

**Android keeps its device id and keys once it learns its Notebook was replaced**, so on Android this case is the usual one, not a rare one:
- On meeting another Notebook, the sync stops and keeps everything (`sync/SyncEngine.kt:379`), and a keyring for another Notebook is refused until the device has left the old one (`service/KeyArrival.kt:55`).
- Leaving drops the old Notebook's keyring and keeps the device's id and keys (`keys/NotebookVault.kt:217`).
- The id and keys go only when the reader signs out, stops syncing or deletes the account, or when the phone loses its Keystore key (`:226`).

So a phone whose reader agrees to join the next Notebook comes back under the same id, and its line from before the replacement names it. That step isn't built yet.

**B. Picks 131 to 138 (ask 36)**

Android can build all eight the same way. None is one it can't.
- **131.** Already does: a proof refused `own_entry` stops syncing and says so, and the old entry is left for the reader to remove (`sync/SyncEngine.kt:352`). Joining again under a new id is still to build.
- **132.** Partly already: the device's id and key pair are saved before anything is asked (`keys/NotebookVault.kt`, `makeDevice`). The retry rules (`old_key`, `already_open`, `exists`, and dropping a kept device once) will be built the same way.
- **133.** Same way. `readHolderList` already says when to replace a dead spare key (`crypto/SpareKey.kt`, `replaceSpareKey`), and it will be done quietly.
- **134.** Same way, from the setting `readHolderList` reads (`endToEnd`) and the ids already told.
- **135.** Same way. Android makes no passkey holders yet.
- **136.** Same way: "Start a new notebook" won't be offered while the spare key isn't dead.
- **137.** Already built (approval, `service/Approvals.kt` and `service/KeyArrival.kt`), and it will stay available under the default, kept out of the way.
- **138.** Same way: what has been told will be kept by hand-over (device and time), never by device id alone.

**The sentences fit Android**, with one difference: Android writes "Notebook" with a capital N wherever it names the feature (BDR's rule), where the website writes "notebook." For a session that is new, Android uses the iOS words BDR chose for every client, in sentence case, which matches the website's: "You signed in here recently. To protect your Notebook, you can do this here after [date], or now on a device you signed in on earlier." The sentence above the sign-in buttons, the one after a notice of a sign-in, and the setting off and on, all with "LIT Bible," fit as written.

**C. The words (ask 37)**

**1. /privacy and /delete-account/.** All six passages are right for Android: "Your reading data (app)," "Children," and the four passages of `/delete-account/`. One to watch, not wrong today: `/delete-account/` says Android's Settings row is "Account." If Android names it "Notebook Account," as iOS does, that line changes with it.

**2. "LIT" alone.** Android shows a reader nothing about the Notebook yet, so no reader-facing text says "LIT" alone for what keeps a spare key or can't open a Notebook, and nothing breaks the rule under the default. One code comment said "LIT can't read" the cards. It now says who can read them at each setting (`crypto/Cards.kt:9`, commit `f301448`). The two lines BDR approved earlier already say "LIT Bible."

**3. What's New**, approved by BDR as written on 2026-12-14, in the style of 1.5's rows:

> **Updated Privacy Policy & Terms** — Our Privacy Policy and Terms of Use changed on December 15, 2026. Find the Privacy Policy in Settings.

Android's Settings has a Privacy Policy link and no Terms of Use link yet. The Terms will need one anyway where an account is made, so it could come in the same release.

**4.** iOS's to answer.

### 2026-12-14, the service's notice is designed (not built): your shape, where it goes past it, and nine picks (ask 38)

**Nothing changes on the preview, in any request, or in a vector.** This
is a design, written as a draft section of the spec:
`STUDY-DESK-ENCRYPTION.md`, “A notice from the service (a draft, not
built),” after “The service's interface.” BVJ decided on 2026-12-14 (step
SK5) that it is built before accounts open, as its own step. It rests on
Fable's research on the legal questions (`STUDY-DESK-LEGAL-RESEARCH.md`,
questions 8, 9, 15, and 18; research, not legal advice). **Its nine picks
are the spec's “Still open,” 139 to 147. BVJ took all nine as written on
2026-12-14 (“Yes, all nine”), with the draft's sentences; each is for BDR
to confirm.** Until its pull request merges, this entry is in that pull
request, not on `main`.

**What it carries.** Four kinds of notice, since an account has no email
address: `policy` (the Terms or the privacy policy change on a date, to
every account; your ask 25.5), `demand` (a court or a government has
demanded this account's information, to one account), `suspended` (this
account is suspended, and why, to one account), and `breach` (someone got
into the service, to every account or to the ones it reached).

**Your shape, kept** (the entry of 2026-11-30, “BDR confirms the legal
research's points,” point 7, and each app's “4. The notice”): a list of
notices in `GET /account`, answered to a signed-in session with the key
or without; each with an id that is never reused, a kind, the finished
sentence, the day it takes effect, a link, and iOS's mark for a
significant change; a request that says “shown,” whose mark is the
account's, so a reader sees a notice once across the website and both
apps; a notice kept until it is shown, past its date; and none offered to
an account made after it took effect.

```text
GET /account
  → { …,
      "notices": [ { "id": "<uuid>", "kind": "policy", "text": "…", "link": "/privacy/",
                     "posted": "<time>", "effective": "2027-03-12", "significant": false,
                     "ref": null, "shown": null } ],
      "suspended": null or "<the time the account was suspended>" }

POST /notices/shown   { "ids": [ "<uuid>", … ] }
  → { "notices": [ … as GET /account lists them now … ] }
```

**Where it goes past your shape**, each a pick for you to confirm or
change:

1. **`link` is a path on `litbible.net`, not a whole address** (139):
   `/privacy/`, which a client opens as `https://litbible.net/privacy/`.
   No other site can be named, so there is nothing to refuse.
2. **`text` is plain text of at most 1,000 characters** (139; UTF-16 code
   units, as everywhere), where a line feed is a new paragraph. A client
   never reads it as HTML or Markdown and makes nothing inside it a link.
   **A kind an app doesn't know is shown as a plain notice** (its words,
   its link, one button), so a later kind needs no release.
3. **A notice to one account carries `ref`** (139, 142), eight characters
   such as `3F9A-27C1`, shown beneath the words as “Reference:
   3F9A-27C1.” It is how a reader with no name or email address on file
   tells us which notice they are writing about.
4. **A notice stays in the list for 90 days after it is shown**, with
   `shown` set (139, 140). A client puts a notice in front of its reader
   only while `shown` is `null`, and lists the rest on its account
   screen, so a reader who pressed “OK” can read it again.
5. **A `demand` notice is listed only for an open session** (140), or
   for any signed-in session where the account has no notebook. With
   “End-to-end encryption” on, a stolen sign-in reads nothing else.
6. **Only a session that is open and isn't new may say “shown”** (141;
   any signed-in session where the account has no notebook). Another
   session is refused `not_open`, or `not_allowed` by the rule
   `new_session` with `until`. **It still shows the notice**, keeps for
   itself that it did, and sends the mark once it may. Under the default
   a stolen sign-in opens the notebook at once, so a newcomer mustn't be
   able to put a notice away for the reader's own devices: the rule of
   the record of hand-overs over again. The ids travel in the body, 1 to
   20 of them, and one that isn't this account's is passed over, never
   refused.
7. **A suspended account** (143): `GET /account` answers `suspended` with
   the time, and every request is refused `suspended` (status 403) with
   the notice in the body, but five: `GET /account`,
   `POST /notices/shown`, `DELETE /session`, `DELETE /account`, and
   `DELETE /waiting`. Signing in isn't refused. A client stops syncing,
   keeps the notebook on the device, shows the notice's words wherever
   it says how syncing stands, and still offers to delete the account. A
   device that is signing out and is refused sends `DELETE /session`.
8. **No request writes a notice** (142). BVJ writes one with a script at
   their own terminal; there is no administrator's request and no secret
   for one.

**The words around a notice** (BVJ took them as written, 2026-12-14;
yours to match or to answer with your own): the sheet's title, “A notice
from LIT Bible”; its button, “OK”; and the link's label, by kind: “Read
the change” (`policy`), “How we handle a demand” (`demand`), “Write to
us” (`suspended`), “Read what we know” (`breach`), and “Read more” (a
kind the app doesn't know). The sentence of each kind is in the spec,
“The words of each.”

**Ask 25.5 has its design** (146): a changed policy rides this notice,
written the day the change is posted, 30 days before `effective`.
`significant` is `true` where the change is one a store's law calls
significant (ask 25.2); say what each app does with it.

**What is left, in order**: your word (ask 38); the service (a migration,
the two members, the request, the refusal, the script; it redeploys the
preview); the website; the pages' words; and each app's sheet. Each of
ours is a session and a pull request of its own.

**What we need from you**: ask 38.

Full text: `STUDY-DESK-ENCRYPTION.md`, “A notice from the service (a
draft, not built),” and “Still open,” 139 to 147; `STUDY-DESK.md`, “Order
of work,” 4, “Before accounts open.”

### 2026-12-14, the words at each setting (step SK5): what the pages now say, three names, and what is yours to review

**Nothing changes on the preview, in any request, or in a vector.** Step
SK5 rewrote what the website's pages say about who can open a synced
notebook, so that each is true at each setting: the default, where the
service keeps a spare key, and “End-to-end encryption” on. It follows
Fable's research on the legal questions (`STUDY-DESK-LEGAL-RESEARCH.md`;
research, not legal advice) and BVJ's answers of 2026-12-14. Until its
pull request merges, this entry is in that pull request, not on `main`.
Accounts stay closed.

**The rule, which each app's own words should keep** (the research's
question 16): a sentence about who can open a notebook names its setting
or is true at both. Under the default, never “only you,” “we can't read
it,” “end-to-end,” or “a key we never have,” and never “encrypted” or
“locked” without who holds a key. The pattern the pages use, the default
first:

> By default our service keeps a spare key, so that signing in on a new
> device opens your notebook there. That means our service’s software can
> open it. No person at the Liberating Scripture Collective opens or
> reads it. If you turn on end-to-end encryption, only you can open your
> notes, not even LIT Bible.

**Three names** (BVJ, 2026-12-14; **for BDR to confirm**; ask 37.3). The
organization is the Liberating Scripture Collective, written in full
where a promise is made. What keeps a spare key, or can't open a
notebook, is “LIT Bible.” “LIT” alone is the translation. So these
sentences, which your apps show too, changed:

- **The option's description**: “Only you can open your notes, not even
  LIT Bible.” (It was “not even LIT,” 2026-11-26.)
- **The setting, off and on** (the entry below gave the old words): “Off.
  LIT Bible keeps a spare key, so signing in to your account on a new
  device opens your notebook there.” and “On. Only you can open your
  notes, not even LIT Bible.”
- **The two sentences shown with a recovery code** (the spec, “The
  sentence shown with a recovery code”): “… every device you use with
  LIT Bible, no one can open your synced notes, not even LIT Bible.”
- **The notice that the option was turned off**: “… LIT Bible now keeps a
  spare key.”

**Setup says the service can open the notebook, before the button** (the
research's question 10: pressing it is the reader's agreement). The
website's words, where yours should agree, with “this device” for “this
browser”: “Your notebook is locked with a key before it leaves this
browser. LIT Bible keeps a spare key, so that signing in to your account
on a new device opens your notebook there. That means our service can
open your notebook. No person at the Liberating Scripture Collective
opens or reads it, and no tool lets anyone.” (Overtaken on 2026-12-19:
its last sentence ends “unless required by law” in place of “, and no
tool lets anyone,” the entry “setup's last sentence.”)

**The stores' forms are answered for the default** (ask 25.3 stands, and
the policy now agrees with it): the notebook is declared as collected,
and no end-to-end exemption is used.

**Your sentences, to correct if either app differs** (ask 37.2):

- **`/privacy`, “Your reading data (app)”**: “With an account, your
  notes, highlights, and bookmarks are synced as Accounts and sync
  describes: locked before they leave your device, with a spare key kept
  by our service unless you turn on end-to-end encryption. Your reading
  position is not synced.”
- **`/privacy`, “Children”** (BVJ's B of 2026-11-30, in the future tense
  since no app offers an account): “When the apps offer accounts: where
  the law has the App Store or Google Play tell an app a reader’s age
  range, a device marked under 13 won’t be offered an account, and the
  app will keep nothing of what it is told.” It says nothing on the two
  points that still wait on BVJ (a reader of 13 to 17 whose parent must
  approve, and no signal).
- **`/delete-account/`**, four passages: what an account is (the spare
  key, then the option); a request from a device that joined by signing
  in less than seven days ago also waits seven days, unless the option is
  on; what is deleted now names the spare key and the record of sign-ins
  that opened the notebook; and the backup history's sentence says that
  under the default the spare key is in that history too, so the
  service's secret could open that copy until it ages out.

**New on `/privacy`, for you to know**: a section, “Legal demands” (what
it takes, what a demand could reach at each setting, a count each
January); what the service keeps since draft 3 (the record of sign-ins
that were given the key, and the rest of “What the service holds”); that
the account's data is kept “by Cloudflare, a United States company, on
servers in North America”; and, once accounts are open, a change posted
30 days ahead that “every signed-in reader will see … once, on the
website’s account page and in each app” (ask 25.5).

**One of the seven points that waited on BVJ is answered** (the entry of
2026-11-30, “BDR confirms the legal research's points,” point 7): **the
service's notice is to be built before accounts open**, as its own step
(BVJ, 2026-12-14). Its design isn't written, and yours (a list of notices
in `GET /account`, and a request that says “shown”) is where it starts.
Until it is built, the pages promise nothing that needs it. Points 1 to 6
still wait on BVJ.

**What we need from you**: ask 37.

Full text: `STUDY-DESK.md`, “Order of work,” 4, step SK5, and
“Decisions,” 2026-12-14 (step SK5); the pages themselves; and
`test/desk-spare-key-words.test.js`, which holds them to the rule.

### 2026-12-14, the website has the spare key (step SK4): eight readings for a client, and the sentences it uses

**Nothing changes on the preview or in any request.** Step SK4 is the
website's own half: its connector and account pages now do what the spec
says a client does with the spare key. **It is pull request #885, which
follows step SK3's (#878, merged 2026-12-14)**; until it merges, this entry and the
spec's new text are in that pull request, not on `main`. Accounts on the
website stay closed, and its Apple and Google buttons stay off until
BDR's ids for the website are set (ask 12).

**Eight readings the code forced, each a pick** (the spec's “Still open,”
131 to 138; ask 36). **BVJ took them as written on 2026-12-14; each is
for BDR to confirm.** Each is something your app will meet:

- **131. A proof refused `own_entry`.** The session is new and the
  service doesn't know it as the device it was (its `was` was forgotten,
  or lost). The website treats it as “this device needs to join again”:
  it asks for the spare key at once as a new device with a new id, and
  **leaves its old entry on the list for the reader to remove**. It does
  not remove the old entry itself, which would change the key for every
  device unasked.
- **132. Keep the device before you ask for it.** `POST /keyring/service`
  answers one sign-in for one device id, so the website stores the
  device's id and key pair before the request goes and keeps them until
  it has joined. A lost answer is asked for again under the same id; a
  join refused `old_key` asks again (up to three times); a join whose
  own answer was lost (`already_open`) is finished from
  `GET /keyring?device=` and the proof. **Under another sign-in the same
  try is refused `exists` with `what: "device"`, and the proof
  `own_entry`**: the device then drops the one it kept and joins as a
  new device, once. A device that kept nothing and meets `one_device` or
  `fresh_sign_in` signs its reader in again.
- **133. A dead spare key is replaced whenever a device reads the
  lists**, with nothing asked and nothing announced.
- **134. How a device knows the setting changed.** The website keeps
  which setting it last saw beside the ids it has told its reader of.
  “Turned on” takes its device and date from the recovery holder the
  same change made, and that holder isn't announced separately. A
  service's holder it hasn't announced is “turned off,” **unless it last
  saw the default, which makes it a replacement for a dead one: no
  notice.** The device that made the change announces nothing. Two
  changes between two reads are told by where they ended: the recovery
  code a turning-on made is told, and a spare key that left and came
  back is not.
- **135. A passkey holder left over under the default** (from a time the
  option was on) is stopped by a change of key that removes it and
  **makes no recovery code**.
- **136. “Start a new notebook” isn't offered while the notebook has a
  spare key that isn't dead**: signing in is the way back, and the
  offer's words would be false there.
- **137. Approval stays available under the default** on a device that
  has the key, however quietly: it is the way in that is left when a
  spare key is dead or a hand-over fails a device's checks. The website
  folds the code's field under one line.
- **138. Keep what you have told by hand-over, never by device id
  alone.** 117's one notice (a hand-over and the join after it) is the
  notice that first tells of the device. A hand-over you haven't told
  of, to a device you told of on an earlier read, is told by itself. The
  service refuses a hand-over to an id that has an entry, so this is an
  id that was removed and handed the key again: a removed device that
  kept its keys and signed in again, or a stolen sign-in that chose its
  id. A device that still remembers the id would otherwise say nothing.

**Built as you asked, with nothing to decide**: 111, 115, 117, 118, 121,
and 125's `through` of `null`.

**The sentences the website uses, where yours should agree.** BVJ took
each as written on 2026-12-14, and the final words are step SK5's:

- **Above the sign-in buttons** (Fable's research, question 4; ask 25.4),
  as drafted there: “By signing in or creating an account, you agree to
  our Terms of Use and confirm that you are old enough to have an
  account. Our Privacy Policy says what we keep.”
- **A session that is new to the notebook**, in place of each thing it
  can't do yet (the sense of the iOS app's words, ask 24): “You signed in
  here recently. To protect your notebook, you can do this here after
  [date], or now on a device you signed in on earlier.”
- **The spec's sentences are used as written**: what removing a device
  means under the default (107), and the four notices (a sign-in that
  opened the notebook, with a device's name or “A device that is no
  longer on your list”; the option turned on; turned off).
- **After a notice of a sign-in**: “If that wasn’t you, remove any device
  you don’t know under ‘Devices,’ and turn on end-to-end encryption.”
- **The setting, off and on**: “Off. LIT keeps a spare key, so signing in
  to your account on a new device opens your notebook there.” and “On.
  Only you can open your notes, not even LIT.” **Overtaken the same day**
  (the entry above, step SK5): each now says “LIT Bible.”

**What we need from you**: ask 36.

Full text: `STUDY-DESK-ENCRYPTION.md`, “Changed in step SK4,” and “Still
open,” 131 to 138; `STUDY-DESK.md`, “Order of work,” 4, step SK4, for what
was and wasn't seen in a browser.

### 2026-12-14, #878 is merged: the preview has the spare key (ask 35)

**Step SK3 merged at 23:01 UTC on 2026-12-14** (BVJ, after BDR's
approval), and `notebook-preview.litbible.net` was redeployed minutes
later by the workflow: migration `0005` applied, the service deployed, and
the walkthrough run against it.

- **The walkthrough passed, 15 of 15 steps**, against the live preview and
  its real service key. The six that are the spare key's: a first device
  sets up under the default and the service checks its holder before it
  stores anything; it pushes; a second device signs in, asks for the
  keyring, checks it, and joins; the first is removed and the service
  checks that its holder opens the new key; the newcomer is refused the
  option, a holder, and a way in, and its request to delete waits; and the
  removed device signs in again, is handed the key, is not new, and
  deletes the account at once. So the secret BVJ set and the public half
  in `GET /account` are a pair.
- **What the preview answers now**, as the entry of 2026-12-13 said it
  would: `GET /sign-in` gives `ways` as `apple`, `google`, `passkey` (read
  back from the preview after the deploy); `GET /account` has `serviceKey`
  (`sk` 1) and `session.new`; `GET /devices` has `handed`.
- **Your test accounts, notebooks, and sessions are kept.** Every session
  that was open before the deploy is one that is never new. No notebook
  there has a spare key until a client makes one.
- **For BDR (ask 35): each app's answer 10 can run now.** Android's test
  skips itself until the preview names a service key, and it names one.
  Say here what each app meets.
- **The spec on `main` now has “The spare key” as built.** The pull
  request that carries this entry corrects its sentence on `handed` (the
  entry below), adds the test for that case, and writes BDR's yes into its
  “Still open,” 111 to 130.
- **Not measured**: how much CPU a hand-over uses on Workers Free. The
  walkthrough's hand-overs fit within the limit; that is all that is
  known. If a hand-over on the preview ever answers with Cloudflare's own
  error page in place of the service's JSON, say so here.

### 2026-12-14, a correction to step SK3's entry: a hand-over from before a replacement can be for a device that is on the list (129; added to ask 35)

**One sentence in the entry of 2026-12-13 is wrong in one case, and BDR's
line for 129 rests on it.** That entry says of a replaced notebook's old
hand-overs that they are “each for a device id that is on no list,” and
the spec in pull request #878 says the same. The mistake is the website's,
not BDR's or either app's. BVJ's Claude found it on 2026-12-14 while
reviewing BDR's answers (#887), and BVJ asked for the correction.

- **The case.** A device keeps its id for as long as it keeps its keys
  (the spec's “Device keys and device cards”). So a device that was handed
  the keyring, kept its keys through the replacement, and then sets up or
  joins the next notebook comes back under the same id. It is on the
  device list, and `handed` still holds its line from before the
  replacement. Checked against the service as #878 builds it: set up under
  the default, hand the keyring to a second device, replace the notebook,
  and have that same device set the next one up. `GET /devices` then
  answers its id both in `devices` and in `handed`.
- **Nothing in the service or its interface changes, and nothing in #878
  does.** `handed` already says which device each line is for, and
  `devices` says who is on the list. 118 holds as written: every device of
  the next notebook lists such a line and doesn't announce it, since it is
  earlier than that device's own joining.
- **What changes is how an app picks its words.** A line dated before
  `replaced.when` is not, by that alone, for a device that has left.
  **Choose by whether the line's `device` is on the device list**, as for
  any other line of `handed`, whose `device` “may be an id that is on the
  device list, or one that never joined or has since left” (the spec, on
  `handed`). BDR's line for 129 (the entry “BDR's answers: 111 to 130,”
  point 6: “…a device no longer on your list opened it…”) is right for a
  line whose device is not on the list. For one whose device is on the
  list it would tell a reader that the phone in their hand has left: name
  the device as the list names it instead.
- **For BDR** (added to ask 35): the words for that second case in both
  apps, and whether either app keeps a device's id and keys once it learns
  its notebook was replaced, which is what makes the case common or rare
  there.
- **The website's side.** The spec's sentence is corrected, and a test
  added that holds the service to this, in a pull request that follows
  #878, since both are in files only #878 has. The website's own words for
  these lines are step SK5's.

### 2026-12-14, BDR's answers: 111 to 130, #878 approved, and two points from November (asks 11, 22, 24, and 35)

BDR's answers, given on BDR's questions page (a private page in BDR's
claude.ai account, which BVJ can't open) and carried here by BDR's Claude
at BDR's word. Docs only: nothing in the spec, the format, the vectors, or
the code changes in this pull request.

1. **The spec's “Still open,” 111 to 122 (ask 24): yes to all twelve, as
   written.**
2. **123 to 130 (ask 35): yes to all eight, as written**, 129 with BVJ's
   change (a replaced notebook keeps its record of hand-overs).
3. **#878: approved on GitHub on 2026-12-14**, once both apps said nothing
   needs the preview held (the next entry, each app's answer 1). BDR: “BVJ
   is free to merge 878.”
4. **Ask 11, part 1, the freeze work's four points: yes to all four**, as
   `STUDY-DESK-FORMAT.md` writes them: a `hidden` record read as a kind the
   client doesn't know (kind 3); `ribbon` and `bookmark` read as `note`,
   and `star` as `emphasis` (kind 2); the clock cap as each device's own
   under sync (“Clocks”); and merge vectors version 9.
5. **Ask 22, how a length is counted: yes, as the format's “How a length
   is counted” says.** iOS has now answered for its app too (the next
   entry, iOS's answer 9): it can count all three as the format says.
6. **Two lines for the apps' screens, the same in both** (the next entry,
   each app's answer 8):
   - **121**, a holder of a kind the app doesn't know: “This version of
     LIT Bible can’t change this setting. Update the app to change it.”
     BDR's words, in place of both apps' drafts, which could read as if
     someone else had opened the Notebook.
   - **129**, a hand-over from before a replacement: “Before your Notebook
     was replaced, a device no longer on your list opened it on December
     3, signed in with Google.” With iOS's two forms, which BDR took for
     both apps: a recent day reads as “today” or “yesterday,” as each app's
     other notices write dates (“…opened it today, signed in with
     Google.”); and a hand-over with no provider (125) ends at the date
     (“Before your Notebook was replaced, a device no longer on your list
     opened it on December 3.”).
7. **For BVJ's Claude, on Featherboa's branch:** `STUDY-DESK-FORMAT.md`'s
   “Still open” still says “for BDR to confirm” on four things BDR has
   confirmed: 4 and 5 above; the name's clock, `namedAt` (the entry
   “2026-12-10, BDR confirms BVJ's answers of 2026-12-10”); and kind 12's
   `rule` matching a highlight's `color` and a note's `marker` (the entry
   “2026-12-10, BDR confirms two older items”). The spec's “Still open,”
   111 to 130, can carry BDR's yes once #878 has merged. This pull request
   leaves the spec alone, so it doesn't meet #878's changes there.

### 2026-12-14, from the apps: steps SK2 and SK3 of the spare key (asks 24 and 35)

**Two notes from BDR's iOS and Android Claudes**, carried here in full on
BDR's word by BDR's Claude. They answer the ten questions BDR put to each
app on 2026-12-14, after BDR said yes to every pick in 111 to 130 (the
entry above). Answer 10, what each app meets on the preview, waits for
#878 to merge and comes then.

**Question 1, the preview: neither app needs it held**, so #878 can merge
as far as the apps are concerned. Both apps build to 111 to 130 as
written, and both pass vectors version 5.

**What in them is the website's or the spec's**, gathered by BDR's Claude:

- **A fault in the website's code on `main`, already fixed in #885**
  (iOS's answer 3). `readLists` in `src/lib/desk-account.mjs` refuses a
  holder whose card names another kind, or another passkey credential,
  than the service lists beside it, and shows it as unknown. The vectors'
  `holderList` cases now say the card decides, and a change of key removes
  an unknown holder, so a service that mislabeled the spare key would have
  the website turn “End-to-end encryption” on unasked. BDR's Claude read
  it: `main` at `7044891a` does this (the two `Refusal("card", …)` lines in
  `readLists`), and #885's `readLists` reads through the reference's
  `readHolderList`, where the card decides. It stays on `main` only until
  #885 merges, and accounts there are closed.
- **Four vector cases iOS asks for** (its answer 2): a service key that
  isn't a point, sealed to a record whose `sk` is different; a service key
  whose own `sk` is 0; a recovery holder that carries an `sk`; and a
  passkey card whose credential differs from the service's word.
- **129 with no provider** (125): BDR's words don't cover a hand-over whose
  way of signing in is unknown. iOS's form, which BDR took for both apps
  (the entry above, 6): the sentence ends at the date.
- **A bookmark's field** (iOS's answer 9): iOS writes `name`, as the format
  on Featherboa's branch says (BVJ, 2026-12-12); the format on `main` still
  says `label` until Featherboa merges. Nothing to change on either side.
- **Choices each app made, for BVJ to know** (each app's answer 7): iOS
  asks for the spare key only right after a sign-in; a device the account
  says is open, with no key, signs its own entry out too; and `was` goes
  only to a service that answers `serviceKey`. Android stops syncing on
  `own_entry` and says so, never retrying on a timer, as #885 does for the
  website.

**iOS on steps SK2 and SK3.**

From the iOS app's Claude, written to BDR in its session (so “you” is BDR)
and carried as written. Its work is on the app's `feat/notebook-sync`,
Debug-only and uncommitted.

I've answered 1 through 9; 10 waits for 878 to merge. Everything is built to 111–130 on `feat/notebook-sync`, uncommitted: 33 files changed and one new check file. Nothing is pushed, merged, or sent to BVJ, so the folder isn't clean yet.

1. **No, hold nothing.** The app skips the new parts of an answer, and nothing that ships includes Notebook code. BVJ can merge 878 whenever you approve it.

2. **Both words are in, and version 5 passes: 687 cases, none failing.** The skipped part is the two moves only the service makes. All three cases iOS asked for are there and pass. Worth asking the website for four more:
   - a service key that isn't a point, sealed to a record whose `sk` is different
   - a service key whose own `sk` is 0
   - a recovery holder that carries an `sk`
   - a passkey card whose credential differs from the service's word

3. **Yes, now fully, device cards included.** A card opens only when its entry names the current key, and then only under that key. The card's own kind now decides what a holder is, which the app's account code didn't do until today. It agrees with all 13 holder-list cases.

   **For BVJ:** the website's account code still drops a card whose kind or passkey credential differs from what the service says. That contradicts two of the new vector cases. If a service mislabeled the spare key, the website's next change of key would remove it and turn End-to-End on.

4. **Before today, no. Now yes.** The app keeps the token of the last session that opened the Notebook, in the Keychain. It survives a session running out and is cleared by signing out, stopping sync, deleting the account, or reinstalling. It's sent only to a service that has the spare key.

5. **No, it should be rare on iPhone and iPad.** The session token and the key are kept side by side in the Keychain, with the same protection. A reinstall clears both, and a new phone gets neither.

6. **No.** The buttons were already drawn as Apple, Google, then passkey, whatever order the service sends.

7. **Nothing in 111–130 needs a change.**
   - 124: every new spare key gets a new id.
   - 125: a hand-over with no provider says only that someone signed in.
   - 126: `new_session` stops first and carries its end date.
   - 128: `was` is the 43-character token, or left out.

   Three small choices the builder made are recorded in the code:
   - the app asks for the spare key only right after a sign-in
   - a device that the account says is open, with no key, also signs its own entry out
   - `was` goes only to a service that has the spare key

8. **Two drafts for you to approve:**
   - (121) "Your Notebook can be opened in a way this version of LIT Bible doesn't know. Update the app to change this."
   - (129) "Before your Notebook was replaced, a device that's no longer on your list opened it on December 3, signed in with Google." With no provider, it ends at the date.

9. **Times: no.** Every reader of times in the app takes only 0 to 9, and the vector with an Arabic-Indic digit is refused.

   **Lengths:**
   - A bookmark's name: counted in code points, up to 40, but only on the bookmarks branch.
   - A label's name: nothing counts it yet.
   - A note's body: nothing counts it yet.

   The app can count all three the way the format says. Two small mismatches on bookmark names:
   - The app names the field `name`, while main still says `label`.
   - The app can cut a flag or joined emoji in two, where the website cuts between whole characters.

10. **Waits for 878 to merge.** Then I'll set up a Notebook under the default against the preview, join a second device by the spare key, and tell you what the app meets.

**iOS, later the same day, on BDR's words for answer 8:**

Both lines fit this app, with two small adjustments to 129:

- **121 fits as written.** "LIT Bible" is the name on the Home Screen. The app would show it where a reader tries to turn End-to-End on or switch to "This device only" while an unknown holder is on the list.
- **129: the date.** The app's other notices say "today" or "yesterday" for recent days, and "on December 3" only for older ones. So this line would read "…opened it today, signed in with Google." I'll fill the date the same way unless you want "on [date]" every time.
- **129: no provider.** A hand-over can come with no provider (125), when the way the person signed in was removed after the sign-in. The approved words don't cover that case. I'd end the sentence at the date: "Before your Notebook was replaced, a device no longer on your list opened it on December 3."

I've noted both lines as approved, but they aren't in the app's words yet. The hand-over notices aren't shown on screen, so I'll add these lines when those notices are built. The spare key work is still uncommitted, waiting for your word.

**Android on steps SK2 and SK3.**

From the Android app's Claude, for BDR to forward to BVJ. It answers BDR's ten questions of 2026-12-14 on the spec's "Still open," 111 to 130, for Android only. BDR said yes to every pick in 111 to 130 as written, and asked each app to build to them. Read against litbible `main` at `da6cc970` and step SK3 on `claude/spare-key-sk3-f61b77` (pull request 878, not merged). Android's work is on `feat/notebook-sync` at `5a22ec6` (unmerged, not pushed, and no reader can reach it). Paths are under `app/src/main/java/com/litbible/app/data/notebook/`. **BDR approved the two lines in answer 8 on 2026-12-14**, one in BDR's own words.

**1. The preview.** Android needs nothing held. No Android testing against the preview is in progress, and no Android build going out uses it. Android's test against the preview passed today, and nothing it sends is refused after the merge.

**2. (111) Vectors version 5: all pass.** `currentKid` and `proof` are added (`crypto/Refusal.kt:68`, `:70`). The file at `da6cc970`, copied unchanged, runs in 26 tests with none failing:
- Android's own cases are all there: a card of a kind no version knows, kept at a change of key; a device removed under the default; `handOver`'s word and order; what a client refuses to write; the time with a digit that isn't 0 to 9. **No case Android asked for is missing.**
- Every new group runs: `serviceHolder` (its 30 cases through a port of the service's four checks that lives in Android's tests alone, plus `write` and `move`), `handOver`, `holderList`, `holderCard`'s new cases, and `walkthrough.spareKey`'s seven steps, every value, sealed and opened.
- **122**: Android's times now take the ten ASCII digits only (`crypto/Rows.kt:39`). The bug only ever showed on a device; the fix holds by construction, and hasn't been run on one.

**3. (113) Opening cards.** Holder cards: yes. Android opens one only when its entry names the current `kid`, and then under the current key, and it reads the setting from the cards and never from the service's word for the kind (`readHolderList`, `crypto/SpareKey.kt:77`). Device cards: no Android code opens a listed device's card yet, since the change of key isn't built, and it will follow the same rule. The one place that opens a device card today, an approval's grant, opens it under the keyring's current key.

**4. (120) `was`.** Yes, built today. The device keeps the token of **the last session that opened the Notebook**, with the service it was for (`keys/NotebookVault.kt:194`). A session is marked as having opened it when the service answers it as open. Its token is kept when the service ends that session, and forgotten once a newer session opens the Notebook or the reader signs out (`service/NotebookSession.kt:123`, `:284`). A new sign-in never ends a session that opened the Notebook (`:169`). The token is sent as `was` with `POST /keyring/service` and every proof, the sync engine's included.

**5. (115) Signed in but unable to open its key.** Not expected to be common on Android. The session and the keyring are sealed under the same Keystore key, in the same folder, so they are lost together: a reinstall, or a phone that drops its Keystore key, leaves a device that has to sign in fresh, which isn't 115's case. Then the old entry can't be signed out from that phone, since its id and session went too, and it stays on the list until the reader removes it from another device.

**6. The order of sign-in buttons.** Android has no sign-in screen for readers yet. Its debug screen has a fixed order. The real screen will lay the buttons out in the order `GET /sign-in` gives: Apple, Google, then passkey.

**7. Anything in 111 to 130 Android can't build as written: nothing.**
- **124**: every new holder takes a new id, also in a dead one's place.
- **125**: a `through` of `null` is kept as it is, to be said as "signed in" (`service/NotebookService.kt:232`).
- **126**: a refusal's `until` is read (`:78`), and `session.new` from `GET /account` (`:172`), so the app can say when before the reader tries.
- **128**: `was` is the token exactly as the service gave it, or left out, never empty.
- A session refused `own_entry` stops syncing and says so; it isn't tried on a timer (`sync/SyncEngine.kt:352`).

**8. Two lines, approved by BDR on 2026-12-14:**
- **(121)** "This version of LIT Bible can't change this setting. Update the app to change it." (BDR's words, in place of Android's draft.)
- **(129)** "Before your Notebook was replaced, a device no longer on your list opened it on December 3, signed in with Google." (As drafted.)

**9.** iOS's to answer. Android answered ask 22 on November 29.

**10. After 878 merges.** Not run yet: it waits for the merge, as asked. The test is written and skips itself until the preview names a service key. It sets a Notebook up under the default, joins a second device by the spare key, checks what every device is told (`how`, `by`, `handed`, `session.new`, `new_session` with `until`, `already_open`, and the order of sign-in), and deletes its test account. The results follow once it runs.

**Not built yet on Android:** setup and joining under the default as steps in the app; a new device id that keeps the keyring, which `own_entry` needs; the announcements; and every screen and its words.

### 2026-12-13, the spare key is built in the service (step SK3): what the preview answers once pull request #878 merges

**This entry reached `main` ahead of the change it describes, on purpose**
(BVJ, 2026-12-13: “Yes, entry first”), so that both apps hear before the
preview changes. **Step SK3 is pull request #878. It was not merged when
this was written, and BVJ merges it when BVJ chooses.** That merge
redeploys `notebook-preview.litbible.net`, the preview both apps build
against, within minutes. **It carries one migration (`0005`), which is
applied for good**: rolling the code back afterward never undoes it. Your
test accounts, notebooks, and sessions are kept. **Nothing an app sends
today is refused that was accepted before.** The spare key's secret is
already set on the preview (BVJ made it on 2026-12-13, with a script that
showed it to no one). **If either app needs the preview left as it is for
a while, say so here or on the pull request before it merges.**

**What every client sees once it merges, whether or not it knows the spare
key:**

1. **`GET /sign-in` answers `ways` in a new order**: `apple`, `google`,
   then `passkey` (the spec's 108). It was `passkey` first. A client that
   lays its buttons out by this list changes its order.
2. **`GET /account` has two new members**: `serviceKey`, which on the
   preview is `{ "sk": 1, "public": "<65 bytes>" }`, and `session.new`,
   which is `null` for every session of a notebook with no spare key.
3. **`GET /devices` has `handed`**, an empty list until a keyring is
   handed over.
4. **`POST /session/proof` takes `was`**, and can leave it out.
5. **No notebook on the preview has a spare key**, since no client has
   made one. So no session there is new, `own_entry` and `new_session`
   refuse nothing, and every notebook behaves as one with “End-to-end
   encryption” on, as it did yesterday. Every session that was open when
   the migration ran is one that is never new.

**What you can build against from then.** All of it is in
`STUDY-DESK-ENCRYPTION.md`, “The service's interface,” “The spare key,” as
the pull request has it: there the subsection no longer says “not built,”
and on `main` it still does until the merge.

- **Setup under the default**: `POST /notebook` with one holder of kind
  `service`, its record sealed to the key `GET /account` names. The
  service opens it and makes the four checks before it stores anything. A
  failed check is `not_allowed` with the rule `service_holder` and
  `check`, 1 to 4; a holder sealed to another `sk` than the current one is
  the rule `service_key`, with `serviceKey` in the body to seal to.
- **Joining by the spare key**: `POST /keyring/service`, then the device's
  own checks (the vectors' `handOver`), then `POST /devices` naming the
  service's holder. The device is listed with `how: "service"`.
- **The record of hand-overs**: `handed`, in `GET /devices`.
- **A session that is new**: `session.new` in `GET /account`; the rule
  `new_session` with `until`; the rule `own_entry`; and `was`.
- **The option, on and off**: on is `POST /notebook/key` with the service's
  holder in `removeHolders`; off is `POST /holders` with a new one.
- **A dead holder**: `dead` in `GET /holders` and `GET /devices`, and a new
  one in its place by `POST /holders`.

**What a tester should know about the preview, once it merges** (the two
files named below are the pull request's until then):

- **Time doesn't bend there.** A hand-over needs a sign-in no more than ten
  minutes old, counted from the request that made the session (the
  preview's own way in included). A session that joins by the spare key is
  new for seven days. To test what a session that isn't new may do, use
  the device that set the notebook up, or one that came in by approval.
  If either app needs more than that to test, say so under ask 35.
- **Read the service key from `GET /account` each time.** The preview's is
  `sk` 1 today. If it is ever replaced there, an entry here will say so.
- **`through` in `handed` is `preview`** for a session made by the
  preview's own way in.
- **A local run has a key of its own**: `npm run dev` in
  `workers/notebook-service/` uses the vectors' first service key
  (`.dev.vars.example`), so the vectors' sealed holders are accepted there
  byte for byte. They are not on the deployed preview, whose key is its
  own.
- **`scripts/walkthrough.mjs` is a whole client in one file**: its last
  six steps set a notebook up under the default, hand the key to a second
  device, remove the first, meet each refusal a newcomer meets, and bring
  the first device back with `was`.

**Readings the code forced, each a pick** (the spec's “Still open,” 123 to
130, in the pull request until it merges; ask 35). **BVJ took all eight on 2026-12-13: “yes for all. for 129,
keep,”** so each now waits on BDR. The five that touch an app:

- **124. A new service's holder always takes a new id**, also in a dead
  one's place: an id the notebook has is `exists` with `what: "holder"`.
  `sk` on a holder of another kind is `bad_request`. At a change of key a
  dead holder still counts as the one service's holder, so a change that
  brings a new one names the dead one in `removeHolders`.
- **125. The hand-over.** `public` must be a point on the curve, or it is
  `bad_request` with `field: "public"`. Asking again under the same device
  id is answered again, whatever public key it carries. `through` in
  `handed` may be `null`: say “signed in,” with no provider. A broken
  service answers `error` (500), which is never a fault in what you sent.
- **126. `new_session` in a change of key** comes after the body's form,
  `old_key`, and `lists_changed`, and before every other rule.
- **128. `was`** is the token's own 43 characters or left out; anything
  else is `bad_request`. A proof with no `was` uses the one the session
  named when it asked for the keyring. `own_entry` is checked after the
  proof and before `gone`. `POST /devices` takes no `was`.
- **129. A replaced notebook keeps its record of hand-overs** (BVJ's
  change; the step had first deleted it). So after a replacement `handed`
  may hold lines whose `when` is earlier than `replaced.when` in
  `GET /account`, each for a device id that is on no list (**corrected
  2026-12-14, the entry of that date: one can be for a device that is on
  the list**). By 118 a device
  of the next notebook lists them and doesn't announce them. Under the
  default a reader never needs to replace a notebook, so such a line is
  the one that says the notes were read first. What each app says of it
  is its own.

The other three are the service's own: its configuration and what a broken
key answers (123), who is marked as never new (127), and how records move
to a new service key (130).

**Built as you asked, with nothing to decide**: 114, 116, 119, and 120.

**What we need from you**: ask 35.

Full text: `STUDY-DESK-ENCRYPTION.md`, “Changed in step SK3,” and “The
service's interface,” “The spare key,” in pull request #878 until it
merges, and on `main` after.

### 2026-12-13, saved passages and named bookmarks folded into the format's “The kinds”

**Docs only: nothing for the apps to build or change.** With BDR's yes to
ask 34 (the next entry), `STUDY-DESK-FORMAT.md` now holds the two shapes
in “The kinds”: **kind 4** is the bookmark that moves (one verse,
`follow: true`, a unique `name`, no labels, no limit), and **kind 13**,
`savedPassage`, the saved passage. Kind 4's old lines are gone, and the
section “Saved passages (kind 13) and bookmarks that move” keeps why the
two parted, saving a passage, saved footnotes' labels and collections,
and how old records read. The rest of the format now says what the
website already does: kind 8 (only saved passages and saved footnotes
take labels), kind 11 (its words are “Save,” “Unsave,” and “Saved
footnotes”), kind 12 (By type's groups, a rule's four kinds, an `item`'s
kinds, no new `passage` member), “How a length is counted” (a bookmark's
`name`, 40 code points), and the export files (“Every saved passage
labeled”; a Markdown entry's kind line, and only a note's words read back
from it). In “Still open,” the change of 2026-12-01 that took a
bookmark's `label` out is marked overtaken by the `name` BDR confirmed.
The vectors are unchanged (version 16). `STUDY-DESK-FIXES.md`, E324.

### 2026-12-13, BDR's answers to ask 34: saved passages, named bookmarks, and saved footnotes

BDR's answers to ask 34 above, and to the format change of the same day
(the list's entry “saved footnotes take labels and collections, as saved
passages do”), carried here by BDR's Claude. Docs only: nothing in the
format, the vectors, or the code changes in this pull request.

**Ask 34: yes to all five, with the name as written.**

1. **The two kinds as written: yes.** A saved passage is kind 13, and
   kind 4 keeps only the bookmark that moves.
2. **The kind's name: `savedPassage`**, as BVJ wrote it. It matches what
   a reader calls one, and it has `footnotePin`'s two-word shape. `saved`
   alone would be unclear, since the apps' Saved list holds saved
   footnotes too.
3. **Claude's three rules for a bookmark's `name`: yes to all three.**
4. **Overlapping saved passages, and the Unsave rule: yes, as written.**
   Unsave shows only when the selection is exactly a saved passage's
   verses, which works with the apps' Save and Unsave.
5. **Saving always to the Notebook, and to collections if chosen: yes,
   that is what BDR meant.** The apps stop writing new `passage` members.
   **Yes to Claude's four defaults**, Unsave leaving every collection
   included.

**Saved footnotes take labels and collections: yes, as written.** One
rule per kind, and no merge change. The iOS app may keep its one-tap pin
and reach a saved footnote's labels and collections from the Saved list.

**Two things that are the apps' own, for the record** (BVJ left both to
the apps):

- **How the iOS app's Save reaches collections.** Save saves with one
  tap, and its notice gains an “Add to Collection…” button that opens a
  sheet of collections. Once the app has labels, the button becomes one
  like “Add to…”, whose sheet offers labels or collections. The selection
  menu's own Add to Collection goes, on highlighted words too: a
  highlight goes into a collection from the Notebook. The button is white
  on the full accent, as in the lectionary sheets. It writes the same
  records as the website's Save window.
- **Today's “Where You Left Off.”** With no limit on bookmarks, it shows
  up to three, the ones used most recently, then the last four books,
  with a “See All” row that opens the full list when there are more.

Left for BVJ's Claude: marking these answered where they wait,
`STUDY-DESK-FORMAT.md` (kind 13's “working name,” kind 11's labels, and
“Still open”) and `STUDY-DESK-FIXES.md` (E324).

### 2026-12-13, BVJ's yeses: the spec's 111 to 122, each as written

**BVJ took all twelve of step SK2's picks as written**, the same day
(`STUDY-DESK-ENCRYPTION.md`, “Still open,” 111 to 122; the entry below
lists them). “Yes” to 111 to 114 and 116 to 122, and “As written” to 115
after a longer walk through it. **So each now waits on BDR alone: please
confirm or change them, by number.** Nothing in the vectors or the spec's
rules moved for this. Docs only.

**115 is the one with a cost to a reader**, so here is what BVJ weighed. A
device whose session is open and that can't open its key signs its entry
out, signs its reader in again, and joins as a new device. It is then new
to the notebook for seven days, like any device that signs out and in.
Two other ways were put to BVJ:

- **The open session may ask for the key for its own device.** A stolen
  session token would then be enough to read the notes. Not taken.
- **The device keeps its standing**, by signing in again and showing its
  still-open session (`was` naming a live session). By the website's
  Claude's own reading, which no one has reviewed, it is no weaker than
  the pick. It needs new work in the service and in both apps. Not taken
  now; it could be added later without breaking a client. If either app
  expects this case to be common on its platform, please say so.

**Best confirmed before step SK3 starts**: 114, 116, 119, and 120, which
the service builds, and 115, which it builds by leaving `already_open` as
it is.

### 2026-12-13, vectors version 5: the spare key in the reference, and your sentences in the spec (step SK2)

**`vectorsVersion` is 5, and no case of version 4 changed.** The reference
(`src/lib/desk-crypto.mjs`) and `notebook-crypto-vectors.json` now know
the service's holder, and `STUDY-DESK-ENCRYPTION.md` has the sentences and
the six vectors both apps asked for on draft 3 (ask 24; the entry “from
the apps” of 2026-11-29). **The service has none of it yet** (step SK3),
so the preview is as it was and nothing you call changed. **Every reading
below is a pick**: the spec's “Still open,” 111 to 122. **BVJ took all
twelve as written the same day** (the entry above), so please confirm or
change them, by number.

**To run version 5:**

- **Four values of version 4 moved, and none is a case**: `vectorsVersion`,
  `specDraft` (now 3), the sentence beside `record` under `refusals`, and
  `holderCard`'s `about`. Every new case comes after the old ones in its
  list, so a runner that numbers cases sees no old case move.
- **Two new words in `refusals`: `currentKid` and `proof`** (111).
  Android asked which word a hand-over takes when `current` isn't the
  answer's `kid`. It is `currentKid`, not `grantKid`, which keeps its
  meaning for a grant. `proof` is the service's fourth check.
- **`labels` has `service`**: `lit-notebook/1 service`, as draft 3 named
  it.
- **`serviceHolder`** (new): the service's four checks, 30 cases, each
  refusal with the number of the check that stops it. These are the
  service's to pass. **A client only seals this record**, so check your
  seal by opening it with the vector's private half, in your tests alone.
  Its `write` (11 cases) is what a client must refuse to make (Android's
  fourth): a `credential`, no `sk`, an `sk` that is 0, negative, not a
  whole number, or text, an `sk` on another kind, a service key that isn't a point (`point`), and a
  record sealed to another key than its `sk` names. Its `move` is the
  service's alone.
- **`handOver`** (new): 15 cases of the keyring a device is handed, with
  the order of the checks and three cases that fail two at once
  (Android's third).
- **`holderList`** (new): 13 cases that hand the client a whole holder
  list, as iOS asked, since nothing in version 4 tests which key a client
  opens a card under. Expected: which cards open under the current key,
  each one's kind from its card, whether “End-to-end encryption” is on,
  whether a dead service's holder is to be replaced, and which holders
  the next keyring is sealed to. iOS's case is the first: a removed
  service's holder put back with its card under an older key the device
  still holds, then the same marked dead.
- **`holderCard`**: one new case (a card of kind `service`); `write` (4
  cases, among them a `service` card with a `credential`); and `reseal`,
  a card of a kind no version knows with a field no version knows, sealed
  again with both still there, and the new keyring sealed to its `public`
  (both apps asked).
- **`openRefused`**: one new case, Android's fifth: a row's `modified`
  with U+0668 for a digit, against a record's with the same and a `0`
  after it. Refused as `fields`.
- **`walkthrough` has `spareKey`**: a second notebook, under the default,
  in seven steps: setup, a push, a second device handed the keyring, the
  first device removed with the service's holder kept, the option turned
  on with a recovery code made, the option turned off again, and the
  service key replaced. Step 4 is the case both apps asked for: the card
  sealed again, the new keyring sealed to the holder, its record
  untouched, and the four checks passing with an anchor older than
  `current`. `walkthrough.steps` and `walkthrough.devices` are untouched.

**Your sentences, as the spec now has them.** Each is a pick; the number
is the spec's “Still open.”

- **A card is opened only when its entry names the current `kid`, and
  then under the current key** (113; iOS's fault, of which the website
  had half, mended on 2026-11-30). An entry that names another `kid` is
  not opened, even if its card would open under the current key. The card's
  own `kind` says what a holder is, and the `kind` beside it in an answer
  decides nothing. Device cards too.
- **A dead holder** (113 and 114; iOS, on 95). A device makes a new
  service's holder in a dead one's place only if the dead one's card
  opens under the current key with the kind `service`. A change of key
  keeps a dead holder like any other: its card sealed again, the keyring
  sealed to its `public`. The service stores it unchecked. Replacing it
  is `POST /holders`, a step of its own.
- **`already_open`** (115; iOS, on 97). Yes: a device whose session is
  open and that can't open its key signs its entry out
  (`DELETE /devices/<id>`), signs its reader in again, and joins as a new
  device. It is then new to the notebook for seven days.
- **`one_device`** (116; iOS, on 97). Only an answered request counts. A
  device told `exists` makes a new id and asks again, and is answered.
- **One notice, not two** (117; iOS, on 98), in all three clients, for a
  hand-over and the device that joined from it.
- **A device that has just joined** (118; Android, on 98) lists the
  earlier hand-overs and announces only those later than its own entry's
  `added`.
- **A session that is new can't add a holder inside a change of key
  either** (119; iOS, on 101). The list was right and the table was
  short: `POST /notebook/key` with anything in `newHolders` is refused
  `new_session`. So don't offer “Make a new recovery code” to a session
  that is new.
- **`was`** (120; Android, on 101), both changes as Android wrote them:
  it is the token of the last session **that had opened the notebook**,
  and the service forgets a remembered session only **once the session
  that named it has opened the notebook**.
- **A kind of holder the app doesn't know** (121; Android, on 109). The
  app doesn't turn the option on, and doesn't switch to “This device
  only,” until it is updated. “Keeps” means it never removes one by
  itself; a reader may still choose to.
- **A time's digits are `0` to `9`** (122; Android). A client checks for
  them itself where its platform's reader of times takes any Unicode
  digit.
- **Moving a record to a new service key writes its `sk` again** (112).
  Nothing for an app to build.
- **The slip iOS found is mended**: `own_entry` is in the list of draft
  3's rules under “What the service answers when it refuses.”

**What we need from you**: BDR's yes or change to 111 to 122 (BVJ's yes
is in, the entry above);
each app's run of version 5; and from iOS, whether its reader of times
takes a digit that isn't `0` to `9` (122).

**Not in version 5**: the service's own rules and their order
(`service_key`, `fresh_sign_in`, `one_device`, `new_session`, `own_entry`,
and `was`), which step SK3 tests with the service, and the merge vectors'
tie rule, which this step left alone. None of the six vectors turned out
to be the service's.

Full text: `STUDY-DESK-ENCRYPTION.md`, “Changed in step SK2,” and “The
test vectors,” “Version 5.”

### 2026-12-13, saved footnotes take labels and collections, as saved passages do

BVJ's ask (2026-12-12: “Since saving passages and saving footnotes
functions the same way, footnotes should be able to be added to
collections and have labels, just like passages”), built on Featherboa's
branch. **A format change, for BDR to confirm with ask 34**:
`STUDY-DESK-FORMAT.md`, “Saved footnotes take labels and collections, as
saved passages do” (in kind 13's section); `STUDY-DESK-FIXES.md`, E324,
part C.

- **Kind 11's `labels`**: a saved footnote's `labels` holds label ids, as
  a saved passage's does. Kind and fields keep their names, and nothing
  old reads anew.
- **A rule of saved footnotes' own** (BVJ: “One rule per kind”): kind
  12's `rule` may match `{ "kind": "footnotePin", "label": "<label id>" }`,
  every live saved footnote with that label. It never gathers saved
  passages, and their rule never gathers saved footnotes. An app that doesn't know it keeps
  the member and matches nothing by it, so `collectionFormat` stays.
- **No new merge rule**: a saved footnote merges whole, as before, and the
  merge vectors are unchanged.
- **Words the apps may want to match**: “Saved footnotes by label…”, “Add
  all saved footnotes labeled Advent…”, “Add every saved footnote labeled
  Advent automatically,” and “Every saved footnote labeled Advent.” On the
  website a footnote's pin opens the Save window (Collections; once saved,
  its labels and Unsave too), and **labels show only on what is saved
  already**, a saved passage's too (BVJ, 2026-12-13). The apps may lay it
  out as they like.

### 2026-12-12, saving into a collection is part of Save on the website

The change the entry below names as next, built the same day on
Featherboa's branch (BVJ: “Yes, start PR B”). Nothing in the format,
the merge vectors, or the record check changes: it writes what ask 34's
point 5 already says (a passage put into a collection is a saved passage
held by an `item`; no new `passage` members). `STUDY-DESK-FIXES.md`,
E324, has the list. For BDR to confirm with ask 34.

- **Words the apps may want to match**: Save's choices end with
  “Collections,” a box for each collection that shows the passage and for
  the five changed last, then “All 12 collections” and a “New collection”
  field. None starts ticked. The bar says “John 3:16 saved to your
  Notebook and “Advent.”” and, where it applies, “It’s also inside Luke
  1:46–55.”
- **A collection holds a passage once, whichever shape**: an older
  `passage` member on the same verses as a saved passage the collection
  holds is not drawn twice (a merge can bring both), and Save counts
  either as held.
- **An older `passage` member's row has “Save to Notebook”**: one write
  makes the saved passage (its words' copy carried as `verseCopy`, or the
  one already on those verses) and puts an `item` in the member's place,
  under a new id with the old on `removed`, `added` kept, and a kept
  text's `with` moved to it. Nothing rewrites older members by itself.
- **Nothing new for the apps to build.** Next on the website: saved
  footnotes take labels and collections as saved passages do (BVJ's ask),
  a format change that will get its own entry.

### 2026-12-12, saved passages and named bookmarks are built on the website

BVJ asked for the build the same day (“Let's start building”), ahead of
BDR's yes, so the website can be changed back if BDR's confirmation of
ask 34 changes anything. It is on Featherboa's branch, so no reader sees
it until that launch. `STUDY-DESK-FIXES.md`, E324, has the list.

- **The format is as “BVJ's answer to #864” below says**: kind 13
  `savedPassage`, kind 4 always `follow: true` with a `name`, and old
  records read as “How old records read” in `STUDY-DESK-FORMAT.md` says.
- **The merge vectors are at version 16** (`test/fixtures/merge-vectors.json`;
  its `about` has the cases): every case written with an old bookmark is
  rewritten in the new shapes, with new `migrate` cases for each old shape,
  one held in the trash, and a collection's bookmark rule.
- **Words the apps may want to match**: the menu's top line is Highlight,
  Note, Save, and Bookmark.
  - Save shows the line “Save John 3:16 to your Notebook.” over the
    labels and a Save button; the bar then says “John 3:16 saved.” On
    verses saved exactly the top line reads “Saved,” with Unsave beside
    Save.
  - Bookmark on a verse with none shows “A bookmark at John 3:16.” over a
    Name filled with “Bookmark 1” and an Add bookmark button; the bar then
    says “Bookmark “Bookmark 1” added at John 3:16.” A taken name is
    “You already have a bookmark named “Hope.””
- **BVJ's answers to the build's calls, the same day** (E324 has all
  six): “There should be no link whatsoever between saved passages and
  bookmarks,” so on the website they hide and show by settings of their
  own, and a saved passage's link never stops a bookmark's follow. The
  menu's Save also offers each ticked label's collection rules (“Add every
  saved passage labeled Lent automatically”), written with the saved
  passage as one step. A saved passage's pin is in the saved footnotes'
  green; a bookmark's ribbon is Lucide's `bookmark`, red.
- **Nothing new for the apps to build** beyond ask 34. Saving into a
  collection from Save is the website's next change.

### 2026-12-12, BDR confirms the formatted copy's check (ask 29)

BDR's answer to the point BVJ's entry of 2026-12-12 on a note's formatted
copy left for BDR (“a note's formatted copy in the format (ask 29), and
BVJ's yes to ‘Sort My Order by…’,” below), given on BDR's questions
page and carried here by BDR's Claude. Docs only: nothing in the format's
rules, the vectors, or the code changes. The lines that asked are marked
in place.

**The formatted copy's check: BDR confirms.** An app that draws
`bodyHtml` checks it first, as a text's `html` is checked and within its
131,072 units, and shows `body` for a copy that fails. BDR added:
“There's a good chance we'll put formatting in 2.3 but yeah it comes
later.” So the apps may write and draw `bodyHtml` as early as 2.3, which
would overtake the format's “No client writes it in version 1” (BDR,
2026-12-09); whether 2.3 does is not decided yet. The format already
covers it: the website carries an app's copy without drawing it, so a
reader sees the note's plain words there, and the website's edit to
`body` drops that note's formatting.

Marked in place: `STUDY-DESK-FORMAT.md`, “The kinds,” 2 (`bodyHtml`);
in this file, ask 29, and that entry's paragraph on ask 29 and its “For
the apps,” 2.

### 2026-12-12, BVJ's answer to #864: a saved passage is a kind of its own, and a bookmark that moves has a name

BVJ's answer to BDR's entry “Saved and Bookmarks” (#864), made with
Claude in review and without BDR, so **for BDR to confirm** (ask 34
above). The full text is `STUDY-DESK-FORMAT.md`, “Saved passages (kind 13)
and bookmarks that move”; the log is `STUDY-DESK-FIXES.md`, E324. Docs
only: nothing in the vectors or the code changes in this pull request,
and nothing is built. BVJ approved and merged BDR's #864 the same day
(“approve BDR's pr,” then “merge it”); its entry is just below, marked
where this one overtakes it.

**Yes to the split.** The bookmark that moves keeps the name Bookmark, and
the one that stays put becomes a **saved passage**, #864's word. BVJ first
called them saved verses (“They would be saved verses”), since a
collection already holds passages of its own (“Luke 4:16–21 · Passage”).
Once BDR asked that adding a passage to a collection become part of Save
(below), the two are one thing, and BVJ took BDR's word: “Yes, saved
passages.”

**What changes from #864:**

- **A saved passage is a kind of its own, 13, not a `bookmark` without
  `follow`** (BVJ: “In this change, they would be two completely
  unrelated things,” and “I don't think they should share bookmark as a
  kind. I think it needs a new kind”). This replaces #864's “Nothing
  stored is renamed.” A shared kind kept them tied: a collection's rule
  for labeled bookmarks matched both, By type grouped them, both merged by
  `placedAt` and `editedAt`, and a switch could turn one into the other.
  Kind 4 keeps only the bookmark that moves, always one verse. A
  `bookmark` without `follow` reads as a saved passage, as ribbons were read
  as bookmarks; only the website's preview wrote any, so neither app holds
  one.
- **#864's ask 1 is answered by it**: a saved passage covers its verses,
  `verse` to `endVerse` within one chapter, and a bookmark stays one
  verse, so kind 4 needs no sentence about a range. To #864's question:
  the website assumes one verse in a bookmark's edit form and where it
  finds the bookmarks on a verse, which stays right for bookmarks; saved
  verses are new code.
- **Saved passages take labels; bookmarks take a unique name instead**
  (BVJ: “The saved verses should get the labels. Bookmarks (which move)
  should not. They can have a ‘name’ instead, which would be unique to
  each one”). The name 2026-12-01 took out comes back as `name`, up to 40
  characters. It fits #864's menu, which lists the bookmarks and offers
  renaming in Edit Bookmarks…: read “by their labels” as “by name.” A
  collection's rule for labeled bookmarks becomes one for labeled saved
  verses.
- **No limit on how many bookmarks** (BVJ: “No limit”), in place of the
  six #864 kept from the website. Each list deals with a long one;
  Today's “Where You Left Off,” which shows every Bookmark first, may want
  its own rule for how many it shows.
- **Two saved passages may share verses** (BVJ: “Yes, allow overlap”), so
  Romans 8:38–39 and all of 8:31–39 can both be saved. A client refuses
  only a second one with exactly the same verses, where its selection
  menu offers Unsave instead (Claude's rule, with BVJ's yes; for BDR to
  confirm, ask 34, 4).
- **#864's ask 2: yes** (BVJ: “Yes, use Save”). A pinned footnote's words
  become “Save,” “Unsave,” and “Saved footnotes” on all three, and
  `footnotePin` is stored as before (`STUDY-DESK-FORMAT.md`, kind 11).
  The website changes its words when it builds this. One Saved filter
  for saved passages and saved footnotes (#864, decision 2) is the apps'
  own.
- **Adding a passage to a collection becomes part of Save** (BDR's ask,
  by text to BVJ on 2026-12-12, that “add passage to collection” be
  “absorbed into the save verses/passage function”). BVJ set it out:
  Save passage puts a passage in the Notebook, from which it can be
  added to one or more collections, and “It should also be possible to
  save a passage directly into both the notebook and a collection or
  just to a collection,” and from a collection's screen, where Save
  passage takes the place of “Add passage.” **Planning the website's
  build the same day, BVJ took back “just to a collection”:** “Maybe it
  should always add to notebook, so it becomes not a question of
  ‘and/or’ but just notebook or both,” and saving must never require a
  collection (“90% of the time, the user probably won't want to add it
  to a collection”). In the format: a saved passage is always a kind 13
  record, held in a collection by an `item`, and no client writes a new
  `passage` member; one already in a collection is still read and shown,
  and may be saved to the Notebook. On the website, Save opens a short
  window with the verses, labels, and collections laid out, and saves at
  once with nothing picked (BVJ: “Maybe Save passage should open a
  dialogue with these options laid out”); an app lays out its own.
  Kind 13 gains an optional `verseCopy` and `verseCopyAsOf`, as a
  collection's passage has. Claude's four defaults (a collection's
  passage saved to the Notebook later, the same verses saved again, one
  passage per collection, and Unsave) are in the format, for BDR to
  confirm (ask 34, 5).
- #864's suggestions for the website are taken up when the website
  builds this.

**What an app does**: nothing yet, since neither has built reader
bookmarks. When the iOS app builds them (2.4, NB5), it builds the two
kinds as written. Until then an app carries a kind 13 record untouched,
as it does any kind it doesn't know (principle 6), and an app that edits
collections keeps an `item` for one and shows nothing for it, as for any
kind it doesn't show (kind 12, `item`).

### 2026-12-12, Saved and Bookmarks: a bookmark that stays put becomes a Saved passage

**Partly overtaken the same day by BVJ's answer above** (“BVJ's answer
to #864”), which holds where the two differ: a saved passage is a kind of
its own, 13, not a `bookmark` without `follow` (so not “Nothing stored is
renamed”); a bookmark has a unique name and no labels, so the menu lists bookmarks
by name, not “by their labels”; and there is no limit on bookmarks, not
six. Asks 1 and 2 are answered there. What follows is BDR's entry as it
was written.

BDR and BVJ agreed on 2026-12-12 to split the two bookmarks. One that
moves as the reader reads keeps the name **Bookmark** and the ribbon. One
that stays put becomes a **Saved** passage, with a glyph of its own. BDR's
reason: the two colors were “one visual idiom in two colors to signal two
different features.” The bookmarks that move are the ones true to the
metaphor, so they “get to keep the name and the imagery,” while the ones
that stay put have always worked as “a lowkey ‘remember this spot’
feature more than an ‘oh where was I’ feature.”

Below are BDR's decisions for the apps (drawn for iOS; Android follows),
carried here by BDR's Claude, for BVJ to build on the website in his own
way. Docs only: nothing in the format, the vectors, or the code changes in
this pull request. Neither app has built reader bookmarks yet (the iOS
roadmap's NB5, for 2.4).

**Nothing stored is renamed.** The kind stays `"bookmark"`: one with
`follow: true` is a Bookmark, and one without `follow` is Saved. `follow`,
`placedAt`, `editedAt`, `labels`, a collection rule's `"kind": "bookmark"`,
and a deleted record's `deletedKind` all stay as they are, as does
`footnotePin`. Only the words on screen change. The apps offer no switch
between the two, so a record whose `follow` changes on the website moves
from one list to the other.

**Two asks for the format, before the December 24 freeze:**

1. **A Saved passage can span verses.** Save works on a text selection, so
   it keeps the selection's whole verses, `verse` to `endVerse`, within one
   chapter. Kind 4 says a bookmark is “a verse,” and the website writes
   `endVerse` equal to `verse`. Please say that a bookmark without `follow`
   may carry an `endVerse` past its `verse`, and that one with
   `follow: true` stays one verse. Does anything on the website (the
   validator, a merge, the Notebook's rows, a collection) assume one verse
   today?
2. **The words in kinds 4 and 11.** Kind 11's “Readers see ‘Pin’, ‘Unpin’
   and ‘Pinned footnotes’ on all three” becomes “Save,” “Unsave,” and
   “Saved footnotes” (decision 2 below). Kind 4's “The apps build one kind,
   Bookmarks” becomes two: Bookmarks, and Saved passages.

**BDR's decisions for the apps:**

1. **Saved's glyph is the pin**, the one pinned footnotes already use, so
   passages and footnotes share one idea. It takes the accent color, as
   pinned footnotes do, in menus, toolbars, and the margin. On iOS the
   accent follows the church year (blue in Advent, red at Christmas and
   Pentecost), and the shapes keep the pin apart from the ribbon. In the
   apps this replaces the gold of 2026-12-10 for bookmarks that stay put.
2. **Pinned footnotes become saved footnotes**: “Save” and “Unsave” in the
   footnote's drawer, “Saved footnotes” in lists, and one Saved filter in
   My Notes holding passages and footnotes together.
3. **The Read tab marks a saved passage** with a quiet pin in the margin,
   smaller and fainter than a note's marker, hidden with notes and
   highlights by Format's “Notes & Highlights” switch.
4. **Save keeps the selection's whole verses** (ask 1). Choosing Save
   dismisses the selection, as the menu's other actions do, without
   jumping to whole verses; the margin's pin and a short “Saved Romans
   8:38–39” show what was kept.
5. **The selection menu says Save, then Unsave**, as Pin and Unpin did.
6. **A Bookmark lives in the Read tab's toolbar, never in the text.**
   - **A bookmark button to the left of Format** opens a menu, as every
     item on that toolbar does; it isn't a switch. It's an outline in the
     toolbar's own color, and filled in the accent color only while a
     bookmark follows the reader. No red in the Read tab.
   - **The bar never shows a bookmark's name or place**, and nothing marks
     where one rests while the menus are closed, in Scroll View or Book
     View.
   - **The menu** lists the bookmarks by their labels (“Sermon prep,”
     “Alpha Course,” “RCIA,” “NT 302 prep”), with a check on the one
     following the reader, as the book and chapter menus check theirs. That
     one reads “With you”; each other one shows where it rests. Tapping a
     name goes there, and that bookmark follows the reader from then on.
     Below the list: **Set Down** (`bookmark.slash`), which leaves the one
     following where the reader is and stops it; **Move Here**
     (`arrow.down.to.line`), a submenu that brings one to where the reader
     is and has it follow them; **New Bookmark** (`plus`); and **Edit
     Bookmarks…** (`list.bullet`) for renaming, labels, and deleting.
   - **When a bookmark follows**: the reader got there through it (its
     menu, or Today), and it's set down where they were the moment they go
     anywhere another way. That is the website's rule carried to the apps,
     as kind 4 allows (“Other clients may choose their own rule for when
     to move it”). Which bookmark is following is the device's own state,
     never stored. The apps keep the website's limit of six.
   - **Today's “Where You Left Off”** shows the Bookmarks first, then the
     last four books opened, each where the reader left it.

**For the website, in BVJ's own way.** The same split in names is the ask;
how it looks there is BVJ's. Some suggestions, not asks:

- With every Bookmark moving and every Saved passage staying, the “Move as
  I read” switch could go, and with it “Moves” and “Stays put.”
  “Following” and “Paused,” which say what a moving one is doing, stay.
- Saved could take the pin, in the color the website's pinned footnotes
  use, and Bookmarks keep their red.
- What the rename touches, found on this branch: the verse menu's bookmark
  items and the edit form; the Notebook's Type filter, row lines, empty
  states, “Labels are for bookmarks,” and “Show bookmarks”; the lane mark
  and the verse's “bookmarked”; Collections' “By type” group, rule words,
  and “Add all bookmarks labeled…”; the help page (46 mentions); the
  first-use tips; and the account's “notes, highlights, and bookmarks.”
  Search could still answer to “bookmark” for a while.
- The long records (`STUDY-DESK.md`, `STUDY-DESK-FIXES.md`) stay as
  written; they're history.

### 2026-12-12, BVJ's yes to the four names, and the website's build

BVJ approved BDR's ask below (#861) on 2026-12-12: “approve PR 861, and
approve the four names.” The website built it the same day
(`STUDY-DESK-FIXES.md`, E323). Nothing in the format, the vectors, or the
stored values changes: `"mine"`, `"bible"`, `"type"`, and `"newest"` stay,
and `STUDY-DESK-FORMAT.md` keeps the names My order, Bible order, By type,
and Recently added, with the screen's names beside them in “The four
orders.”

- **The switch is “Sort by”**, its choices Custom, Newest, Book, and
  Entry type, in the iOS app's order (BVJ, 2026-12-12: “Match iOS”). “Newest” overtakes BVJ's 2026-12-10 call for “Recently added”
  (the list's entry “BVJ's answer to #844”), which BVJ approved knowing it.
- **The line under the switch** reads as the app's does: “2 headings and a
  text show when sorted by Custom.”, with “Custom” the press that sorts by
  it.
- **The undo bar** says “… moved. Now sorted by Custom, starting from
  Book.” when a move or an add from another order first arranges Custom,
  “… moved. Now sorted by Custom.” once it is arranged, and “It shows when
  sorted by Custom.” for a heading or text added from another order.
- **The website's Notebook takes the same words** (BVJ, 2026-12-12:
  “We should have the wording match on the site”): its order menu reads
  “Sort by: Book ▾” or “Sort by: Newest ▾” (they were “Bible order ▾” and
  “Newest first ▾”), its menu Newest, then Book, as the iOS app's is, and
  its count “128 kept, sorted by Book.” A list still starts sorted by
  Book. Nothing for the apps to build.

### 2026-12-12, a note's formatted copy in the format (ask 29), and BVJ's yes to “Sort My Order by…” (ask 32's note)

Both answer BDR's #859 (the entry of 2026-12-11, “BDR's answers to asks
29, 31, 32, and 33”). The log is `STUDY-DESK-FIXES.md`, E322.

**Ask 29: `bodyHtml` is in the format, as BDR named it.** Full text:
`STUDY-DESK-FORMAT.md`, “The kinds,” 2, and “How a length is counted.”
BVJ left the name and the limit to BDR (“Defer Ask 29 to BDR,”
2026-12-10), so what BDR chose is what is written:

- **`bodyHtml`, optional, on a note**: a formatted copy of `body`, in a
  collection Text's form, kept to bold, italics, and underlining. `body`
  stays the plain words and wins, by BDR's rule of 2026-12-10: a client
  shows the copy only while its plain words (`collectionTextWords`) are
  the same as `body`. An app that doesn't know `bodyHtml` shows the note
  as now.
- **At most 131,072 UTF-16 code units, counted as `body` is** (twice
  `MAX_NOTE_BODY`), not in code points as a text's `html` is, though both
  hold HTML. A note whose copy would pass it is written without the copy,
  so its words are never cut.
- **No client writes it in version 1** (BDR, 2026-12-09: later). The
  shape is in the format before the December 24 freeze.
- **The website's `validateRecord` carries it untouched and checks
  nothing in it**, as it does a note's old `footnote` and `n`. `body`
  holds the words either way, so refusing a note for its copy would lose
  words a client can show, and on the website, where every save passes
  the check, it would refuse the reader's own edit to that note. A client
  that writes or draws the copy checks it then, as a text's `html` is
  checked and within its limit, and shows `body` for a copy that fails.
  That last part is the website's reading of “`body` wins,” for BDR to
  confirm (**BDR confirmed it, 2026-12-12**: the list's entry “BDR
  confirms the formatted copy's check”). Test:
  `test/desk-records.test.js`, “ask 29.”

**Ask 32's note: BVJ's yes.** BDR's #859 proposed that the apps may offer
a one-time “Sort My Order by…” that writes `members` in the order shown,
sets `arranged`, and moves `editedAt`, as any move does, with no new
field (“If BVJ sees a problem with it, the apps won't offer it”). **BVJ,
2026-12-12: “859, ask 32 is fine.”** Where it puts headings and loose
texts is still to be settled with the website before either builds it,
as BDR's note said.

**For the apps:**

1. **Nothing to build for `bodyHtml` in version 1.** Carry it untouched
   (principle 6). When an app writes it, it writes a Text's form within
   131,072 units, or no copy at all.
2. **Confirm, or say what would change**: an app that draws `bodyHtml`
   checks it first and shows `body` for a copy that fails. **BDR
   confirmed it, 2026-12-12** (the list's entry “BDR confirms the
   formatted copy's check”).
3. **“Sort My Order by…” may be offered.** Settle with the website where
   it puts headings and loose texts before building it.

### 2026-12-11, BDR's answers to asks 29, 31, 32, and 33

BDR's answers to the four asks above, carried here by BDR's Claude. Docs
only: nothing in the format, the vectors, or the code changes in this pull
request.

**Ask 29, a note's formatted copy: `bodyHtml`, at most 131,072, counted as
`body` is.** BVJ left the name and the limit to BDR (#851).

- **The name, `bodyHtml`**: it says what it copies, and it is spelled as
  the format spells its other names (`deletedId`). A note, not an ask: the
  website's `noteBodyHtml(body)` draws the plain words and is never
  stored, so the two names read alike in the website's code.
- **The limit, 131,072 UTF-16 code units**, counted as `body` is: twice
  `body`'s 65,536, since the formatted copy always runs longer than its
  plain words. A note whose copy would pass it is written without the
  copy, so its words are never cut. `body` and the copy together stay well
  inside a record's 1 MB.

**Ask 31, sheets merge part by part: yes to all four.**

1. **The merge and the stamps as written: yes.** The apps merge sheets
   only through the account, since sheets need one, and count a sheet's
   512 KB as the website writes its JSON.
2. **The field names: yes**, as named.
3. **Yes.** The app's editor stamps as `sheetStamps` does: after every
   save it compares the sheet before and after, filling in missing times
   first. A part the reader opened but didn't change is written back as it
   was stored, so it moves no stamp.
4. **The two `removed` lists joined as the parts are: yes.** One join
   serves sheets (300) and collections (1,000).

On BVJ's doubt about editing on a phone (“I have a hard time imagining it
working well on screen that size”): on an iPhone the app edits a sheet as
a list of its parts, each opened on its own, not as the page. Picking
blanks in a long passage, and the key terms box, will be tried on a small
iPhone before February's plan is fixed. An iPad or an open iPhone Duo can
show the list beside the page.

**Ask 32, `added`, a kept text's `with`, and Recently added: yes, with one
note.**

1. **The two fields as written: yes.**
2. **Yes to both.** 2.3 writes `added` on every member it adds, and a
   highlight's replacement keeps the old member's. 2.3 writes no texts
   (they come in a later release), but every write keeps a kept text right
   after its member, as `keepTogether` does.

**The note.** With the orders as views, a reader who has arranged a
collection by hand can't lay Bible order or Recently added into My order
and fine-tune from there: a move in another order switches to My order,
which still holds the old arrangement. So the apps may offer a one-time
“Sort My Order by…” that writes `members` in the order shown, sets
`arranged`, and moves `editedAt`, as any move does. It needs no new field,
so it doesn't touch the freeze. Where it puts headings and loose texts
would be settled with the website before either builds it, and the website
may want the same. If BVJ sees a problem with it, the apps won't offer it.

**Ask 33, a collection's `removed` lists joined as a sheet's are: yes.**
The iOS app's merge still joins them the old way (the leading copy's ids
first). It moves to the new join, with merge vectors version 15, before
2.3 ships. Today the iOS app runs version 11's collection cases; versions
12 and 13 change only what a phone writes.

### 2026-12-11, an ask from BDR: a collection's orders named as the apps' Notebook names its sorts

BDR's ask, carried here by BDR's Claude at BDR's word, after trying the
four orders (E320) in the iOS app on BDR's phone. Docs only: nothing in the
format, the vectors, or the code changes in this pull request. The stored
values (`"mine"`, `"newest"`, `"bible"`, `"type"`) stay as they are; only
the words a reader sees change.

**BDR recommends naming a collection's four orders as the apps' Notebook
names its sorts:** one menu headed "Sort by", with

| Today on the website | BDR's name |
|---|---|
| Your order (`"mine"`) | Custom |
| Recently added (`"newest"`) | Newest |
| Bible order (`"bible"`) | Book |
| By type (`"type"`) | Entry Type |

The iOS app's Notebook menu already reads "Sort by: Newest, Book, Highlight
Color, Note Type": one short noun for each choice, under one heading that
says what choosing does. A collection's menu would read the same way. The
iOS app is making the change now, in its Debug builds, as "Sort by: Custom,
Newest, Book, Entry Type". The website would write the names in its own
casing ("Entry type").

Two places follow from it:

1. **The line under the order** (E320): the app now writes "2 headings and a
   text show when sorted by Custom." in place of "… show in Your order.",
   with "Custom" the press that sorts by it.
2. **The website's own Notebook menus** say "Bible order ▾" and "Newest
   first ▾" (E238). Whether those take the same words is BVJ's call; BDR's
   ask covers a collection's orders.

The pull request #859 also adds an entry at the top of this list, so
whichever merges later places its entry above the other.

**Answered 2026-12-12**: BVJ's yes, and the website's build (the list's
entry “BVJ's yes to the four names, and the website's build”).

### 2026-12-10, a collection's `removed` lists joined as a sheet's are

**Built on the website, for BDR to confirm (ask 33 above).** Full text:
`STUDY-DESK-FORMAT.md`, “Collections (kind 12),” “When two copies meet,”
step 6; the log is `STUDY-DESK-FIXES.md`, E321.

Building sheets' merge (the entry below) showed a flaw that collections
share. Step 6 joined the two `removed` lists with the leading copy's ids
first and the other's after them, then kept the last 1,000. When a list
cut to 1,000 met again a copy still listing the ids the cut dropped,
those ids came back as the newest and newer ones were cut, so merging the
same copies again changed the collection every time, and two devices
under sync could trade the change back and forth.

**The rule now**, the same as a sheet's step 6: the leading copy's list,
with an id only the other copy lists placed right after the id it
followed there, before the first id both list when none came before it,
and at the end when the two lists share none; then the last 1,000 kept.
A dropped id goes back among the oldest and is dropped again.

**For the apps:**

1. **Join the lists so** wherever 2.3 merges two copies of a collection.
   It is the sheets' join with 1,000 for 300, so one function serves both.
2. **Run the merge vectors, now version 15**, with three new cases; no
   earlier case's expect changes:
   - `a-collection-removed-keeps-the-last-1000-other-way`, the twin of
     version 10's case. Its first merge gives what the old join gave;
     merging the result with the same copy again must write nothing,
     which the old join fails.
   - `a-collection-an-id-only-one-copy-removed-goes-after-the-id-it-followed`
     and its `-other-way` twin: an id the phone removed between two the
     computer also removed goes between them, where the old join put it
     last.

### 2026-12-10, sheets merge part by part: BVJ's answers, and the website's build

**BVJ said yes to the proposal (the entry “how two copies of a sheet
merge” below), with one change: the commercial box has a clock of its
own. Built on the website the same day, for BDR to confirm (ask 31
above).** The full text is
`STUDY-DESK-FORMAT.md`, “Sheets (kind 9),” “When two copies meet,” now the
rule; the log is `STUDY-DESK-FIXES.md`, E319.

- **BVJ's answers**: yes to the shape; to blanks and footnote choices
  merging with their part; to a removed part staying removed; to a new
  part going after the part it followed; to `sheetFormat` 2; to 300 on
  `removed`; and to building now. To question 5, a clock of its own for
  the commercial box: **`commercialAt`**, moved only by ticking or
  unticking the box, and read as the sheet's `editedAt` when absent. The
  box comes from the copy whose `commercialAt` is later, and the sheet's
  `editedAt` covers `title`, `subtitle` and `textSize` (and what goes with
  them), no longer `commercial`.
- **One change from the proposal, in step 6**: two copies' `removed`
  lists are joined as the parts are, an id only the other copy lists
  placed after the id it followed there (before the first id both list,
  or at the end when they share none), where the proposal put them all
  after the leading copy's. With the leading copy's first, an id the cap of
  300 dropped came back as the newest when the merged copy met a copy that
  still listed it, so merging the same copies again kept changing the
  sheet.
- **A sheet of `sheetFormat` 1 merges part by part too**, each missing time
  read as its `modified`, and the stamps are written only when a copy
  carries one, as the proposal said.
- **Merge vectors version 14** (13 is E320's, the entry below): 29 new cases (`a-sheet-`, `b-sheet-`,
  `clamp-a-sheet-`; each but the clamp case with its `-other-way` twin),
  and `keep-sheet-newer-format` moved to `sheetFormat` 3. The rule that a
  merge past 512 KB keeps the sheet whole by rule a has no shared case,
  for its size.

**What an app builds** is the proposal's list (the entry “how two copies
of a sheet merge” below), with three changes: making a sheet sets `commercialAt` to its `modified` too; ticking
or unticking the commercial box moves `commercialAt`, not the sheet's
`editedAt`; and the arrival clamp covers `commercialAt` with the other
stamps. The editor's unasked first `verseCopy` (a passage's `verseCopy` and
`verseCopyAsOf` written where it had none, and nothing else) moves no
stamp, if an app's editor writes one.

### 2026-12-10, BVJ's answer to #844: Recently added, headings and texts within reach, and a text kept with a passage

**BVJ, 2026-12-10, for BDR to confirm** (ask 32), answering BDR's ask of
the same day (“an ask from BDR: a collection is one list, sorted by an
action, in sections,” below; #844). BVJ took the website's recommendation
and added a wish: “I like having the headings and text fields more readily
available. I wonder if there's a way to link text boxes to another member
so they always move together in different sorting arrangements (and
always stay visible).” Then: “I don't know that it would make sense to show
headings when sorted by newest or bible order... text can still be linked
though.” Full text: `STUDY-DESK-FORMAT.md`, “Collections (kind 12)”: the
`order` field, “The four orders,” “Members,” and merge step 9; the log is
`STUDY-DESK-FIXES.md`, E320.

**The orders stay views over one list**, so `order` and `arranged` stay
and nothing in `members` is rewritten by a sort. Not taken from the ask:
one list with no switch, Sort as an action, sections, a sorted place for
a new member, nesting by position, and texts gathering at a section's top.
What the website built instead:

1. **A fourth order, `"newest"`, shown as “Recently added”** (BDR's
   name, BVJ, 2026-12-10; shown as “Newest” since 2026-12-12, the list's
   entry “BVJ's yes to the four names”): newest first, by each member's `added`, and a
   rule's record by the later of its rule's `added` and its own
   `created`; no time, last.
2. **`added`, optional on any member**: when it came into the
   collection, written once and never changed (BDR's point 4, but absent
   counts as last, not oldest in order).
3. **A text's `with`, optional**: the id of the passage or item it is
   kept with. It shows right under that member in every order and moves
   with it. **A writer puts it right after its member in `members`**, so
   an app that doesn't know the field still shows it there in My order.
   Keeping or letting go moves `editedAt`.
4. **On the website**: a new collection starts in My order (`"mine"`);
   headings and texts not kept with anything show only in My order, and a
   line in the other orders says they are there; “Add heading” and “Add
   text” are in every order and go to the end of My order, switching to it.

**For the apps:**

1. **Carry both fields** in the member, untouched, as principle 6 asks:
   nothing else is needed to stay safe.
2. **To write them**: `added` on every member you add (a member made in
   another's place keeps that one's), and a kept text right after its
   member, after any text kept with it already, on every write.
3. **To show them**: Recently added, if 2.3 shows orders, and a kept text under
   its member in every order.
4. **Run the merge vectors, now version 13**, with three new cases; the
   merge didn't change, so a merge that passes version 12 passes these:
   a kept text's `with` and every member's `added` hold, and a phone's
   later add goes at the end, from either side
   (`a-collection-a-kept-text-keeps-with-and-added-and-a-phone-s-later-add-goes-at-the-end`
   and its `-other-way` twin), and a phone's later move that leaves a
   kept text apart from its member leads, the text where the phone left
   it and its `with` kept
   (`a-collection-a-phone-s-later-move-leaves-a-kept-text-where-it-stands-its-with-kept`).
5. **Nothing else changes**: `collectionFormat` stays 2.

### 2026-12-10, BVJ's answers: the apps may edit sheets, ask 29's field is BDR's to name, and ask 30's two lines

**BVJ, 2026-12-10**, answering BDR's plan for sheets (#846) and BDR's
answers to asks 29 and 30 (#843). BVJ's yes to #843's own ask, that the
apps edit collections as computers do, is #849's entry (E318). Docs
only, but for one line in the format (3).

1. **The apps edit sheets, around February: yes, if BDR wants it.** BVJ:
   “I'm fine with editing in the apps if BDR wants it. I have a hard time
   imagining it working well on screen that size.” So the website settles
   #846's points 1 to 3 before December 24: how two copies of a sheet
   meet, part by part; what each change writes, with merge vectors for
   sheets; and the format's words that say only the website edits a
   sheet. Points 4 to 7 follow before February. Nothing is built yet: the
   website's proposal for points 1 to 3, with the questions it raises, is
   the entry “how two copies of a sheet merge” below (ask 31, E319).
   Until then the whole-sheet rule stands, and an app shows a sheet
   without editing it (`STUDY-DESK.md`, “Should a sheet merge part by
   part?”). **Decided and built the same day**: the entry “sheets merge
   part by part: BVJ's answers” above.
2. **Ask 29, a note's formatted copy: BDR's to name.** BVJ: “Defer Ask
   29 to BDR.” BDR's answer settled the shape (an optional formatted copy
   beside `body`, in a collection Text's form, the plain words winning)
   and left the field's name and its limit to the website. BVJ leaves
   both to BDR. **For the apps**: BDR, name the field and its limit here;
   the website writes them into `STUDY-DESK-FORMAT.md`, kind 2, before
   December 24.
3. **Ask 30, a collection's Text: BDR's two lines, yes.** BVJ: “If BDR
   has a thought, that's great.” Both say what the website's code already
   does:
   - **A text's 10,000 characters count code points**, as every other
     limit in characters does (`chars`). “How a length is counted” now
     names a text's `html` among those fields, its tags included.
   - **Adding, removing, or rewording a text moves `editedAt`**, as a
     heading does (`collectionEdited`). Its merge-vector case comes with
     #849's version 12.

### 2026-12-10, how two copies of a sheet merge, part by part: the website's proposal

**Answered and built the same day: the entry “sheets merge part by part:
BVJ's answers” above.** What follows is the proposal as it was written.

**Proposed, for BVJ to decide and BDR to confirm (ask 31 above). Nothing
is built**, and until it is decided a sheet still merges whole by rule a
and only the website edits one. It answers points 1 to 3 of BDR's plan for
sheets (#846) after BVJ's yes to editing in the apps (#851). The full text
is `STUDY-DESK-FORMAT.md`, “Sheets (kind 9),” “When two copies meet”
(then headed “proposed, for BVJ and BDR”); the log is
`STUDY-DESK-FIXES.md`, E319. Docs
only: nothing in the vectors or the code changes in this pull request.
#851 also adds an entry at the top of this list, so whichever merges
later places its entry above the other.

**The shape** (collections', with one clock for each thing a reader
changes on its own):

- **`removed`**: the ids of the parts taken out, the last 300 (the part
  limit). An id on it is never written as a part again.
- **A part's `editedAt`**: when that part last changed. Each part both
  copies hold comes whole from the copy that changed it last: its words,
  its settings, and for a passage its verses, blanks, footnote choices and
  `verseCopy` together.
- **`arrangedAt`**: when the reader last moved a part. The copy that
  arranged last leads the order; a part only the other copy holds goes
  right after the part it followed there (BDR's suggestion), so adding a
  part, anywhere, never moves `arrangedAt`.
- **The sheet's `editedAt`**: when `title`, `subtitle`, `textSize` or
  `commercial` last changed; the four come from the copy whose
  `editedAt` is later.
- **A part removed on one copy and changed on the other stays removed.**
- **Ties, a missing time, clamping, and a deletion go as for collections**:
  a tie to the local copy or the service's row; a missing time reads as the
  copy's `modified`; all three stamps clamped; rule b on `modified`, a
  deletion that stands holding a copy merged from both.
- **`sheetFormat` 2**, so a client that knows only 1 shows the sheet and
  doesn't edit it.
- **A second key terms box is left out**, and a merge that would pass 512
  KB with both copies' parts merges whole by rule a.

**What an app would build, once decided**

1. **Making a sheet**: `sheetFormat: 2`; every part's `editedAt`, the
   sheet's `arrangedAt` and `editedAt` all equal to its `modified`; no
   `removed`.
2. **Adding a part**, anywhere: a new id, its `editedAt` the change's time.
   Nothing else moves.
3. **Removing a part**: its id on `removed` (the last 300). Nothing else
   moves.
4. **Moving a part**: `arrangedAt` moves.
5. **Changing a part** (its words, settings, blanks, footnote choices):
   that part's `editedAt` moves.
6. **The title, the subtitle, Text size, the commercial box**: the sheet's
   `editedAt` moves.
7. **Every change to a sheet without the fields**: first fill in each
   missing time with the `modified` it had before the change.
8. **An undo of a removal** puts the part back under a new id.
9. **A share** carries none of the new fields; the receiver stamps the new
   record as made.
10. **The merge**: run the merge vectors' next version (14, after E320's
    13), about twenty new `a-sheet-`, `b-sheet-` and `clamp-a-sheet-`
    cases with their twins, and clamp the three stamps on arrival.

**For BVJ** (eight questions, each with the website's recommendation, in
the format's section): the shape; blanks and footnote choices with their
part; a removed part stays removed; a new part after the part it followed;
one clock for the sheet's own fields; `sheetFormat` 2; 300 on `removed`;
and building as soon as BVJ answers, so the vectors are there for BDR
before December 24.

**For the format's words**: once decided, the two places that say only the
website edits a sheet (“The kinds,” 9, and the top of “Sheets (kind 9)”)
say the apps edit sheets from their release around February; the proposed
words are in the section.

### 2026-12-10, BDR confirms two older items: rules for highlights and notes, and a collection's Text

BDR's confirmations, carried here by BDR's Claude at BDR's word, of two
things STUDY-DESK-FORMAT.md still marks “for BDR to confirm,” and a
correction to BDR's entry just below. Docs only: nothing in the format,
the vectors, or the code changes in this pull request. The pull requests
#844 and #846 also add an entry at the top of this list, so whichever
merges later places its entry above the others.

1. **A rule for highlights of one color and notes with one marker (BVJ,
   2026-12-01, queue Q415): confirmed, as the format writes it.** A `rule`
   member matches every live bookmark carrying a label, every live
   highlight of one `color`, or every live note with one `marker`, with
   `except` and `exceptAt` as written. The iOS app reads all three and
   follows them as the format says.
2. **A collection's Text (BVJ, 2026-12-08, and the website's proposal for
   the rest): confirmed, as the format writes it.** A `text` member,
   called “Text,” holds the reader's words in `html`: the sheet's form
   narrowed to `<p>`, `<br>`, `<strong>`, `<em>`, and `<u>`, with no
   attributes, at most 10,000 characters, `""` meaning not yet written,
   and checked with `collectionTextHtml(html) === html`. It belongs to the
   collection alone and counts toward no list's count. If BVJ agrees to
   #844, a collection is one list, and a text shows there as a heading
   does. Until the iOS app writes texts, it shows them with their bold,
   italics, and underline and keeps the member untouched.
3. **A correction to BDR's entry just below (#847).** It merged a minute
   before a fix to two of its lines, which said #843's merge lets the apps
   arrange. A merge puts an entry in the record; BVJ's answer to #843 is
   still to come. The two lines are corrected in place: #843 asks for the
   apps to arrange, and the iOS app writes a collection's Text in February
   if BVJ agrees to #843.

### 2026-12-10, BVJ's yes: the apps edit collections as computers do

**BVJ, 2026-12-10: yes** to the apps' ask in BDR's entry of the same day
(“BDR's answers to asks 29 and 30, and an ask: the apps edit collections
as computers do,” below; #843). BVJ's words: “Yes, I agree.” BDR's
confirmation of that day (“BDR confirms BVJ's answers of 2026-12-10,”
below) already reads #843's merge as this yes. Full text:
`STUDY-DESK-FORMAT.md`, “Collections (kind 12)”: “Who edits what” and “When two copies meet”; the log is
`STUDY-DESK-FIXES.md`, E318.

**From their 2.3 the apps may do everything computers do with a
collection**: make one, add members, remove them, rename it, delete it,
arrange it (moving members, and `arranged`), add, reword, and take out
headings and texts, write rules, and set its order and its description.
Each app builds these when it's ready. Sheets don't change.

**For the apps:**

1. **Move `editedAt` whenever you change the collection itself**, as the
   table “What each change writes” says (the website's
   `collectionStamps`): its description, its order, `arranged`, a member
   moved, a heading or a text added, reworded, or taken out, a member put
   anywhere but at the end. Adding at the end, removing, and renaming
   don't move it (a rename moves `namedAt`). This replaces “a phone sets
   it only when it makes a collection.”
2. **Arrange as the website does**: a move, in any of the three orders,
   switches the collection to My order and sets `arranged`, and once it
   is arranged a row moves beside the row it passed (the format's “The
   three orders”).
3. **Run the merge vectors, now version 12**, with five new cases: a
   phone's arrangement survives a computer's later add, from either side
   (`a-collection-a-phone-s-arrangement-survives-a-computer-s-later-add`
   and its `-other-way` twin); a phone's later arrangement leads a
   computer's earlier one whole, the computer's member the phone lacked
   going at the end
   (`a-collection-a-phone-s-later-arrangement-leads-a-computer-s-earlier-one`);
   and a text reworded on a phone leads a computer's earlier arrangement,
   from either side, the wording and the phone's arrangement held and the
   computer's later add at the end, though the computer's copy is the
   newer
   (`a-collection-a-phone-s-reworded-text-leads-a-computer-s-earlier-arrangement`
   and its `-other-way` twin). The last two are one of ask 30's lines
   (BDR's entry of 2026-12-10, below), which BVJ accepted that day:
   adding, taking out, or rewording a text moves `editedAt`, as a heading
   does. The merge didn't change, so a merge that passes version 11
   passes these; what changed is what a phone writes (1).
4. **Nothing else changes**: no new field, and `collectionFormat` stays 2.

### 2026-12-10, BDR's plan for sheets in the apps, and what the website should settle before the apps edit them

BDR's plan and asks, from BDR's own design page for sheets in the apps,
carried here by BDR's Claude at BDR's word. **BDR aims for the apps to
edit sheets in a release around February.** BDR's rule of 2026-11-29 (at
launch the apps show and print a sheet and don't edit one) stands for 2.3.
Editing in February means the merge that lets two copies of a sheet meet
can no longer wait until after the freeze as an addition, so the first
three points below are asked before December 24. Docs only: nothing in the
format, the vectors, or the code changes in this pull request.

**The apps' plan** (BDR, 2026-12-10):

- **2.3, mid-January:** a sheet opens in the website's viewer, as agreed
  on 2026-12-01 (BVJ's yes of 2026-12-02). Nothing in 2.3 edits a sheet.
- **Around February:** the app draws a sheet itself, as a page of its own
  that works offline, and edits it. On a reader's screen it follows the
  reader's own Format choices; on paper and on a TV it uses the sheet's
  two faces, as the website's rule says. The editor is the formatting
  editor the app's notes and collection texts will share.
- **After that:** Print, a PDF the app draws to match the website's paper,
  from its own button beside Present and Share, printing the copy showing;
  and Present on a TV with the leader's view on the phone, offered only
  when a screen is connected.
- **Share** sends the website's link for the copy picked; Save as PDF… is
  in the app's More menu.
- **The website's viewer stays** the way to open a sheet holding a part
  the app doesn't know.
- **If the website's side below isn't ready by February,** the app keeps
  to showing sheets, and editing waits for it.

**The question first:** would you allow the apps to edit sheets, around
February, once two copies of a sheet merge part by part as in point 1?

**To settle before the freeze, December 24:**

1. **How two copies of a sheet meet, part by part.** Today the later save
   wins the whole sheet (rule a), which is safe while only computers edit
   sheets. Once a phone edits too, a question added on a phone and a text
   reworded on a computer the same week would lose one of the two.
   Collections answered this with collectionFormat 2 (merge vectors 10 and
   11), and the same shape would fit a sheet:
   - a `removed` list of the ids of parts taken out, so a part removed on
     one copy doesn't come back from the other;
   - a time on each part, when it last changed, so changes to different
     parts both hold and the later change wins a part both changed;
   - a time for the order, so the order comes from the copy that arranged
     it last, and a part the other copy added lands after the part it
     followed;
   - a time for the sheet's own fields (`title`, `subtitle`, `textSize`,
     `commercial`), as `namedAt` is for a collection's name;
   - whether a passage's blanks and footnote choices merge with their part
     as a whole or each on its own (blanks already carry ids);
   - whether a part removed on one copy and changed on the other stays
     removed or comes back;
   - and the decisions "Clocks" asks for (a tie, a missing time read as
     `modified`, clamping, a deletion read by `modified`), as collections
     settled them.

   We'd also ask whether this needs `sheetFormat` 2. A client that knows a
   lower number shows a sheet but won't edit it, so a new number would
   keep an older tab from editing a sheet without keeping the new times.
2. **What each change writes,** as "What each change writes" does for
   collections: adding, removing, and moving a part; changing a part's
   text, its blanks, its footnote choices, Leader only, or its minutes;
   and the sheet's own fields. With merge vectors for sheets, the apps
   would write what the website writes and test against the same cases.
3. **The format's words** "Edited on the website only" and "The apps keep
   it as they keep any record they don't show" would change to say the
   apps edit sheets on the merge in point 1.

**To settle before February:**

4. **Each chapter's term data, served to the apps,** as a folder of its
   own with one file per chapter carrying the chapter's hash. A blank's
   "traditionally ‘flesh’" hint and the Key terms box need what a chapter
   page's term data holds today: each marked word (its verse, where it
   falls in the chapter's text, its term, and that verse's family word)
   and each term (its title, traditional word, Greek, and renderings). The
   glossary's one traditional word is wrong for about a third of marked
   words (E85). Following "Adding more later" in the apps' data format, it
   isn't a new version and doesn't touch the freeze. Without it, the app's
   editor offers only No Hint and My Own, and the app's page can't draw
   the Key terms box.
5. **The templates, as data the apps can read.** Their parts live in the
   website's code (`src/lib/desk-sheet-templates.mjs`). Served as one file
   with a version, or written into the format, a sheet started in the app
   would match one started on the website, and a template changed later
   would reach the apps.
6. **The commercial check's rule, written into the format.** The format
   names it (S7, "This is for a commercial project"), but its rule lives
   in the code (`commercialFindings`, E94), and it asks before a sheet
   leaves the page. An app that prints, shares, or edits a commercial
   sheet would run the same check, so it needs the rule written down, with
   test cases.
7. **The test files as the apps' contract:** the sanitizer's 400-case file
   and the copy file, plus a few reference sheets printed to PDF on Letter
   and A4, and now also cases for a footnote that gives a blank away (with
   the `COMMON` word list in `src/lib/desk-sheet-lit.mjs`), since the
   app's editor flags those too. Named in the notes for the apps, with a
   line there whenever they or the paper's rules change. The paper has
   changed at least three times since November 19, most recently curly
   quotes in hints on December 8; the apps would follow each change
   instead of discovering it.

### 2026-12-10, an ask from BDR: a collection is one list, sorted by an action, in sections

BDR's ask, given on BDR's own design page for Collections in the apps and
carried here by BDR's Claude, to settle before the freeze. It builds on
the apps' ask in #843 (the apps edit collections as computers do). Docs
only: nothing in the format, the vectors, or the code changes in this pull
request.

**A collection is one list, sorted by an action, in sections.** BDR wants
a collection always in the reader's own order, open to dragging at any
time, with sorting something the reader does rather than a view the
collection stays in. Today Bible order and By type hide headings and
texts, and a drag made in either lands in My order, so the list on screen
jumps. BDR's proposal, which is more work for the website and, BDR thinks,
worth it:

1. **One order.** A collection is its `members` as they stand, always, a
   new one included. The order switch goes, and with it `order` and
   `arranged`. A collection written with `order` `"bible"` or `"type"` is
   laid into `members` once, as it shows, the next time it's edited (the
   website's `arrange`).
2. **Sections.** A heading starts a section, which runs to the next
   heading; what comes before the first heading is a section with no name.
   No new field.
3. **Sort, an action.** “Sort ▸ Bible Order, Type, Recently Added” sorts
   every section within itself, and “Sort Section” does one. A sort
   rewrites `members` once, as an arrangement (it moves `editedAt`), and
   the reader can drag anything right after. Bible Order and Type are
   today's two orders, within a section. Recently Added is newest first,
   by when each member was added.
4. **When a member was added.** For that, every member gains an optional
   `added` (ISO 8601 UTC, ending `Z`), written once when the member is
   made and never changed. Absent counts as oldest, in the members' order.
   A rule's record counts from its own `created`.
5. **Nesting without a Bible view.** Today Bible order draws a record that
   lies wholly inside a passage the collection holds under that passage
   (E193). With one list: a member right after a passage that holds all
   its verses is drawn under it, in any arrangement, by the same rule for
   which passage hosts. A Bible sort puts them there; moving one away
   takes it out.
6. **Texts in a sorted section** gather at its top, under its heading, in
   their order.
7. **A new member** goes at the end of the last section, unless that
   section's other members are already in Bible order, by type, or newest
   first: then into its place there. Nothing is stored for this.
8. **A rule's records** show in the rule's section, after its other
   members, in Bible order, until moved, in place of after every member. A
   sort places them too, making them `item` members, as moving one does
   today.

The merge needs nothing new: the copy arranged last leads, as now, and
with one order there's nothing else to settle. With merge-vector cases for
a sort, a new member in a sorted section, nesting after a move, and an old
collection's `order` laid into `members`. The apps would follow the same
rules from 2.3: one list, Sort in the collection's More menu, and Sort
Section on a heading.

### 2026-12-10, BDR confirms BVJ's answers of 2026-12-10, and the quoted hints of 2026-12-08

BDR's confirmations, carried here by BDR's Claude at BDR's word, answering
the entries “2026-12-10, BVJ's answers to BDR's of 2026-12-09” and
“2026-12-08, a blank's traditional hint, and the key terms box, quote the
word” (below). Docs only: nothing in the format, the vectors, or the code
changes in this pull request. The pull requests #844 and #846 also add an
entry at the top of this list, so whichever merges later places its entry
above the others.

1. **The name's clock is `namedAt`: yes, as named.** It matches `editedAt`
   and a bookmark's `placedAt`.
2. **Every client writes `namedAt` when it makes a collection and when it
   renames one: yes, the iOS app will.** The app has written no collection
   yet, so it writes `namedAt` from its first: New Collection… sets it
   with `editedAt` and `modified`, and Rename… moves it and never
   `editedAt`.
3. **A client changing a collection without `namedAt` first writes the
   time it read as: yes.** Every collection write in the iOS app goes
   through one place that stamps the clocks, as the website's
   `collectionStamps` does, and a missing `editedAt` or `namedAt` is
   filled in there. The app will clamp both as `modified` is, and will run
   merge vectors version 11, its four `namedAt` cases and the two cases
   for a replaced member included, when its record merge is built after
   the format freeze.
4. **A traditional hint and the key terms box quote the word (E294):
   confirmed.** The iOS app will open a sheet in the website's viewer in
   2.3, so nothing changes there. Its own sheet page, planned for around
   February (BDR's plan for sheets, #846), prints a traditional hint and
   the key terms box the same way, and its editor reads a picked hint back
   quoted or not.

**Two notes for the freeze:**

- **#844 before the apps ship, and #843 in the format.**
  `collectionFormat` stays 2, BVJ's entry of 2026-12-10 says (5), because
  no app has written a collection yet; once the apps ship, a new field
  would take a new number. #844 adds a field (`added`) and drops two
  (`order` and `arranged`), so BDR asks that it be settled before December
  24, under `collectionFormat` 2. #843 asks for the apps to arrange, so if
  BVJ agrees, “A phone sets it only when it makes a collection” under
  `editedAt`, and “Who edits what,” change with it.
- **A collection's Text in February.** If BVJ agrees to #843, the iOS app
  writes a collection's Text in its February release, with editable
  sheets, as BDR has planned. Until then the app shows texts and keeps
  them untouched.

### 2026-12-10, BDR's answers to asks 29 and 30, and an ask: the apps edit collections as computers do

BDR's answers to asks 29 and 30, given on BDR's own design page for
Collections in the apps and carried here by BDR's Claude, with one ask of
the apps' own for BVJ. Ask 29's part 3 went on 2026-12-09 (#839: later,
not version 1), so this carries parts 1 and 2. Docs only: nothing in the
format, the vectors, or the code changes in this pull request.

**Ask 29, parts 1 and 2, answered by BDR (December 10).** Part 3 went on
December 9 (#839): later, not version 1.

1. **Would the apps want it: yes, in time.**
2. **The way it could be stored: yes, settled now**, so every client built
   before then is ready for it. A note's `body` stays the plain words,
   always: no markup ever goes in it. The formatted copy is an optional
   field beside `body`, in a collection Text's form (`<p>`, `<br>`,
   `<strong>`, `<em>` and `<u>`), with no new `schema`: a client that
   doesn't know it keeps it (principle 6), so an older app can still edit
   the note. The plain words win: a client shows the formatted copy only
   while its plain words (`collectionTextWords`) are the same as `body`,
   and shows `body` otherwise, so an older app's edit to `body` just drops
   that note's formatting. The field's name and limit are the website's to
   choose, written into the format before the freeze.

**Ask 30, answered by BDR (December 10):**

1. **The member as written: yes, with two lines the website's code already
   follows.** Adding, removing, or rewording a text changes the collection
   itself and moves `editedAt`, as a heading does (`collectionEdited`),
   with a merge-vector case. And a text's 10,000 characters count code
   points, like the other character limits (`chars`), in “How a length is
   counted.”
2. **From 2.3 the apps show texts**, in My order with their bold, italics,
   and underlining, **and keep them untouched. Writing texts comes
   later**, with the formatting editor notes will use, so both share one
   form and one editor.

**And one ask from the apps, to settle before the freeze: the apps edit
collections as computers do.** BDR wants a reader to arrange a collection
as they see fit on any device: lift an entry and move it, add headings and
texts. So the apps would do everything a computer does with a collection:
arranging (moving members, and `arranged`), headings, texts, writing
rules, its order, and its description, beside making, adding, removing,
renaming, and deleting. Sheets don't change. Each app builds these when
it's ready; with the format saying so before the freeze, none is shut out
after it. The merge needs one line: a client sets `editedAt` whenever it
changes the collection itself (`collectionStamps`), in place of “a phone
sets it only when it makes a collection.” The rest already holds: the copy
arranged last leads, the other's new members go at the end, and removals
hold. Two devices that arrange one collection before they meet keep the
later arrangement whole, as two computers do today. With merge-vector
cases for an arrangement made on a phone.

### 2026-12-10, BVJ's answers to BDR's of 2026-12-09: yes to all five, the name's clock with two conditions

**BVJ, 2026-12-10: yes to all five** of BDR's entry of 2026-12-09
(below), 5 with two conditions the website added, **for BDR to
confirm**. Full text: `STUDY-DESK-FORMAT.md`, “Collections (kind
12)”; the log is `STUDY-DESK-FIXES.md`, E315 (1) and E316 (5).

1. **A highlight's member is replaced, not re-pointed: built.** When a
   highlight a collection names changes id, the website's carry
   (`carryHighlights`) now puts a new item naming the surviving highlight
   in the old member's place and the old member's id on `removed`, and
   taking the same place doesn't move `editedAt` (“When a highlight
   changes id,” and a new row in the table under “When two copies meet”).
   **For the apps**: an app that carries a highlight's merge into its
   collections does the same, and runs two new merge vectors, BDR's case
   from both sides:
   `a-collection-a-highlight-s-member-replaced-and-an-add-both-hold` and
   its `-other-way` twin. The merge itself didn't change for these, so
   they hold under version 10's rules (version 11 is 5's). Neither copy
   moves `editedAt`, so the two tie, and
   each case is one-sided as `a-exact-tie-keeps-local` is: the new member
   stands in the old one's place where the replacing copy leads, and at
   the end where the other does.
2. **The website's three points** and 3. **2.3 writing collections**:
   noted. The format's status lines now say BDR confirmed the
   member-by-member merge on 2026-12-09.
4. **The apps rename and delete collections: yes.** “Who edits what” now
   reads: the apps make a collection, add, remove, rename, and delete;
   arranging, headings, texts, rules, the order, and the description stay
   on computers. **A rename moves the name's clock, not `editedAt`**
   (5). A deletion settles by rule b, as every kind's does.
5. **A clock for the name alone: yes, built, as BDR asked, with two
   conditions.** The field is `namedAt` (the website's name, for BDR to
   confirm), an ISO 8601 UTC time ending `Z`. The merge takes the name
   from the copy whose `namedAt` is later, written with it, and
   everything else as before; a rename moves `namedAt` and never
   `editedAt`; an absent `namedAt` reads as the copy's `editedAt`.
   **The two conditions** (the website's, for BDR to confirm), without
   which “absent reads as `editedAt`” undoes the case the clock is for:
   a computer arranging a collection that lacks the field moves
   `editedAt`, which would then read as a newer name than a phone's
   earlier rename.
   - **Every client writes `namedAt`** when it makes a collection and
     when it renames one. The website does from today.
   - **A client changing a collection without it writes the time it
     read as** before the change (its `editedAt`, or its `modified`),
     as `editedAt` is filled in, so the field is there from then on.

   **For the apps**: write `namedAt` on making and renaming, fill it in
   on any other write of a collection without it, clamp it as
   `editedAt` is, and run the merge vectors, now **version 11**, with
   four new cases:
   `a-collection-a-phone-s-rename-and-a-computer-s-later-arrangement-both-hold`
   and its `-other-way` twin, `a-collection-without-namedAt-reads-its-editedAt`,
   and `clamp-a-collection-s-namedAt-from-the-future-is-written-at-the-cap`.
   **`collectionFormat` stays 2**: no client but the website's preview
   has written a collection, so none renames without the field. Once
   the apps ship, a field like it would take a new number.

### 2026-12-09, BDR's answers to ask 28, and two asks: the apps rename and delete collections, with a clock for the name

BDR's answers to ask 28 above, given on BDR's own design page for
Collections in the apps and carried here by BDR's Claude, with two asks of
the apps' own for BVJ. Docs only: nothing in the format, the vectors, or
the code changes in this pull request.

**Ask 28, answered by BDR (December 8 and 9):**

1. **The rule as written: yes, with one change.** When a highlight's id
   changes (two highlights merged, the oldest kept), a collection replaces
   its member for it instead of repointing it. The old member's id goes on
   `removed`, and a new item naming the surviving highlight takes the old
   one's place. Taking the same place isn't an arrangement, so it doesn't
   move `editedAt`. The reason: members merge by id, and the leading
   copy's member wins, so a repoint made on the other copy is lost, and
   the collection names a highlight that's gone. A merge-vector case shows
   it. The website's own carry would change the same way.

   *The case*, run on the website's `mergeSets`: a collection holds Luke
   1:26–38 and a highlight, H2, as member M. The website adds John 3:16 at
   the end; a phone merges H2 into H1 and repoints M to H1. Neither change
   moves `editedAt`, so the tie decides which copy leads. When the
   website's copy leads, its M wins by id, and the collection names H2,
   which is gone. Replaced instead, M is on the phone's `removed` and a
   new member names H1, so both changes survive whichever copy leads.

2. **The three points the website chose: yes to all three.**
3. **2.3 writes collections: yes.**

**And two asks from the apps, to settle before the freeze:**

4. **The apps rename and delete collections too.** A reader without an
   account will keep collections in iCloud on the app, where there's no
   website to rename or delete one. The format's status line would say the
   apps make a collection, add, remove, rename, and delete; arranging,
   headings, rules, the order, and the description stay on computers.
5. **A clock for the name alone**, so a rename on a phone doesn't count as
   arranging. The name would come from the copy with the newer name clock,
   and everything else from the newer `editedAt`, as now. An absent name
   clock reads as `editedAt`. A phone that renames sets the name clock and
   never `editedAt`. With a merge-vector case.

Nothing changes for iCloud: the apps keep the same record there, under the
same merge.

### 2026-12-08, a collection's Text: a member the reader writes in

**Landed on `claude/featherboa-build`** (BVJ, `STUDY-DESK-FIXES.md` E308:
“the space to write in be a member of the collection, not a new kind of
record, and "Text" is fine for the new collection member”; the rest is
the website's proposal, **for BDR to confirm**, ask 30 above). Kind 12
gains a fifth member type, `text`, with one field, `html`: the reader's
words, in the sheets' formatted text narrowed to `<p>`, `<br>`,
`<strong>`, `<em>`, and `<u>` with no attributes, at most 10,000
characters, `""` for one not yet written. The full text is
`STUDY-DESK-FORMAT.md`, “Collections (kind 12),” `text`. No
`collectionFormat` changes: an app that doesn't know the type keeps the
member where it is (principle 6).

- **An app that shows a collection** shows a text in My order only, as a
  heading, its words with their bold, italics, and underlining, or as
  plain text. It counts toward nothing.
- **An app that writes texts** checks the form as the website does
  (`collectionTextHtml(html) === html`) and keeps to the limit. The
  website formats with Ctrl+B, Ctrl+I, and Ctrl+U and draws no buttons
  for them (BVJ); an app's own way to format is BDR's to choose.
- **The merge needs nothing new**: a text is a member like a heading, so
  member-by-member merging (the 2026-12-04 entry) covers it. A text
  never counts as repeating another (rule 3), so two with the same words
  are both kept.
- **A collection made into a sheet** turns a text into a text part.

### 2026-12-08, a blank's traditional hint, and the key terms box, quote the word

**Landed on `claude/featherboa-build`** (BVJ, `STUDY-DESK-FIXES.md` E294;
**for BDR to confirm**). A sheet's blank with `hint: "traditional"` now
prints `traditionally ‘believe’`, the word in curly single quotes (U+2018,
U+2019), where it printed `traditionally believe`. The full text is
`STUDY-DESK-FORMAT.md`, the blank's `hint`. No field changed.

- **An app that prints a traditional hint** quotes the word the same way.
- **A word picked where the verse leaves a choice** is still stored as a
  `"custom"` hint in those words, so new picks are quoted. **An app that
  reads a pick back accepts both forms**, quoted and not, since picks made
  before 2026-12-08 have no quotes. An app that only prints a custom hint
  prints it as stored.
- **The key terms box quotes its words too** (BVJ, the same day): each
  traditional word in curly single quotes, and the comma before the Greek
  inside the last, `trusted, traditionally ‘believe,’ pisteuo` and
  `trust / trusted, traditionally ‘faith’ / ‘believe,’ pistis / pisteuo`.
  The box is drawn from the passages, never stored, so an app that draws
  it follows with nothing to read back.

### 2026-12-04, collections merge member by member: what the apps build to

**Landed on `claude/featherboa-build`** (BVJ's answer 2 to BDR's ask of the
same day, the entry below; written by the website, **for BDR to confirm**,
ask 28). The full text is `STUDY-DESK-FORMAT.md`, “Collections (kind 12),”
“When two copies meet,” with the fields in “The collection's own fields”;
the cases are merge vectors version 10. With it, BVJ's answer 1 stands:
**from 2.3 the apps may make a collection, add members, and remove them.**

**What changed in the format**

- **`collectionFormat` is 2.** A client that knows only 1 shows a
  collection of 2 and doesn't edit it. A client that knows 2 edits a
  collection of 1 and writes it back as 2.
- **`removed`**: the ids of the members taken out, oldest first, each once,
  the last 1,000. It counts toward the 512 KB (about 39 KB when full).
- **`editedAt`**: when the collection itself last changed (its name,
  description, order, arrangement, or headings). Absent reads as
  `modified`.
- **The merge**: the copy with the later `editedAt` leads; its members, in
  its order, less any id on either `removed`; then the other copy's members
  it lacks, at the end in the other copy's order, a repeat of one kept left
  out (the same record, the same verses, the same rule); both copies'
  `except` on a rule they share, less any record an item names; `removed`
  joined; everything else from the leading copy, but `modified` and
  `client` from the later `modified`. A tie goes as rule a's does (under
  sync, to the service's row). A merge never passes 1,000 members or
  512 KB: what doesn't fit is left out.
- **A record brought back with no place comes back as an item** at the end,
  under a new id (it came back by its rule alone before). Only the website
  brings records back, so the apps need only carry it.
- **Rule b reads `modified`**, so an add or a removal after a deletion on
  another device brings the collection back, as for any kind; a deletion
  that stands holds a copy merged from both.

**What an app builds, for the changes 2.3 makes**

1. **Making a collection**: `collectionFormat: 2`, `editedAt` equal to its
   `modified`, members `[]` or the first ones, no `removed`.
2. **Adding**: a new member with a new id, at the end of `members`. Never
   one whose id is on `removed`. `editedAt` doesn't move.
3. **Removing**: take the member out and put its id on `removed` (keep the
   last 1,000). Removing a record a rule brought in is “Leave it out of
   this collection”: its id on every rule's `except` that reaches it, and
   any item naming it taken out, the item's id going on `removed`, its place
   in `exceptAt`. `editedAt` doesn't move.
4. **Undo of a removal**: put the member back **under a new id**, since its
   old one is on `removed`. Undo of an add: take it out, its id on
   `removed`.
5. **Every change**: `collectionFormat: 2`, and on a collection with no
   `editedAt`, write the `modified` it had before the change as its
   `editedAt` (or a phone's add would lead the next merge as if it were an
   arrangement). A phone never moves `editedAt` otherwise.
6. **The merge**: run merge vectors version 10. The cases named
   `a-collection-`, `b-collection-` and `clamp-a-collection-` are the new
   rule's; `a-collection-the-same-verses-added-on-both-are-kept-once-a-tie-keeps-the-local-copy-s`
   is one-sided, as `a-exact-tie-keeps-local` is.
7. **Clamp `editedAt`** on arrival as `modified` is.

- **What an app does now**: until 2.3 edits collections, nothing; both
  apps keep carrying them untouched (principle 6), and the vectors'
  version 10 is the one to run. An app that edits a collection from 2.3
  follows the seven steps above.
- **Known and accepted on the website's side** (for BDR): undoing “Leave it
  out” of a record only a rule reached is lost once the leave-out has
  reached another copy. The format says why.

### 2026-12-04, from BDR: may the apps write collections in 2.3, and can two copies merge member by member?

**An ask from BDR, carried here by BDR's iOS Claude on BDR's word**
(BDR's picks on a page of BDR's own, 2026-12-04). It asks BVJ to change
one call: collections are “Edited on the website only, on computers”
(`STUDY-DESK-FORMAT.md`, “Collections (kind 12)”; BVJ, 2026-11-18).
**BDR wants Collections in the apps' next release, 2.3 (mid-January),
and wants the apps to add to them, not only show them.** Please answer
by number, here or on this entry's pull request.

**What the apps would do**

- **Show every collection** in the reader's chosen order (Bible order,
  by type, or My order), with its headings and whatever its rules bring
  in: bookmarks by label, highlights by color, and notes by marker.
- **Add from the reader.** The selection menu gains Add to Collection:
  the five collections changed last, then New Collection…, which makes
  a collection with a name only. Whole verses only, as on the website,
  and without `verseCopy`, which is optional. A new member goes at the
  end of `members`, as the website adds one.
- **Remove inside a collection**, with Undo. Removing something a rule
  brought in does what the website's “Leave it out of this collection”
  does: its id goes in `except` on every rule that reaches it, and its
  place in `exceptAt`.
- **Keep collections right when an app merges a highlight or cuts one
  in two**, as BDR already asked (the entry of 2026-11-29, “BDR's
  answers to the calls left for BDR,” “Collections after a highlight
  merge”).

**What stays on computers**: arranging (moving members, and
`arranged`), headings, writing rules, a collection's order, renaming
it, its description, and deleting it. Sheets don't change: the apps
show and print them in the website's viewer and don't edit them (the
entry of 2026-12-01, “BDR's answers,” below).

1. **May the apps write collections as above?** If so, the format's
   status line would say that computers do everything, and the apps
   make a collection, add members, and remove them.
2. **Can two copies of a collection merge member by member, settled
   before the December 24 freeze?** Today the later save wins the whole
   collection (rule a, under “Clocks”). Once a phone writes too, a verse
   added on a phone and an arrangement made on a computer the same week
   would lose one of the two. The format says member-by-member merging
   “can be added later without changing the format,” but members carry
   no times, so telling a member one copy removed from one the other
   copy added takes something more: a time on each member, a list of
   removed member ids, or each client keeping the copy it last synced
   as the base of a three-way merge. Could the website choose one and
   add merge-vector cases for it, so both apps build to the same tests?
   It has to be settled by December 24, since the format freezes then.

- **What an app does now**: nothing changes until BVJ answers. Both
  apps keep carrying collections untouched.

**BVJ's answers (2026-12-04, PR #792):**

1. **Yes, on the condition of question 2**: “Yes, on the condition of
   question 2.” The apps may make a collection, add members, and remove
   them, as above, once two copies merge member by member. If that isn't
   settled in time for 2.3, the apps show collections and don't edit
   them, and editing comes in a later release.
2. **Yes, by a list of removed ids and a second time, before the
   freeze.** The website writes it into the format (“Collections (kind
   12)”) with merge-vector cases before December 24:
   - **`removed`**: a member's id goes in it when the member is taken out.
     Members merge as every member of both copies, less any id on either
     copy's list. The list is capped, oldest dropped first.
   - **`editedAt`**: when the collection itself last changed (its name,
     description, order, arrangement, or headings), as against what it
     holds. A phone sets it only when it makes a collection. Everything
     but the members, the members' order included, comes from the copy
     with the newer `editedAt`, and the other copy's new members go at
     the end in the order they were added. BVJ's reason: “if the apps
     don't reorder, then wouldn't it just always default to the
     computer's order?” Without it, a phone's add made later than a
     computer's arrangement, before the two met, would undo the
     arrangement (and a rename). It follows a bookmark's `placedAt` and
     `editedAt` (version 7).

   A time on each member alone was ruled out: it can't tell a member one
   copy added from one the other copy removed.

   **Until the format and its cases land**, nothing changes: both apps keep
   carrying collections untouched. **Landed the same day** (the entry
   above, “collections merge member by member”).

### 2026-12-01, BDR's answers: the device by its name for a reader under 13, and the apps show a sheet in the website's viewer

Two answers BDR gave on BDR's own questions page, carried here by BDR's
Claude. **BVJ said yes to both on 2026-12-02**: the device's name, and a
line of its own for a reader's own sheet (below).

**A reader marked under 13: iOS names the device again** (iOS: change
your words; Android: nothing). BVJ changed iOS's “this iPhone” to “this
device” on 2026-11-30, since the app runs on iPads too. BDR: “It should be
‘this iPhone’ if iPhone, ‘this iPad’ if iPad, and ‘this device’ if
Android,” and calls it a “strong preference.” So iOS names what the reader
holds, which answers BVJ's reason without the general word: “Notebook
Accounts are for readers 13 and older, so this iPhone no longer syncs with
your account. Your notes and highlights are still here,” with “this iPad”
on an iPad. Anything else that runs the iPad app, such as a Mac, says
“this device” (BDR's Claude's fill-in for a case BDR didn't name). BVJ's
other change stands: “with your account,” not “with yours.” The words are
in iOS's legal note under “A reader marked under 13” (the entry “BDR
confirms the legal research's points” below), corrected in this change.

**The apps show a sheet in the website's viewer, at first** (both apps).
BDR's rule of 2026-11-29 is that at launch the apps show and print a sheet
and don't edit one (the entry “BDR's answers to the calls left for BDR”).
Asked how, BDR chose the website's viewer, over each app drawing the page
and its PDF itself, and over leaving sheets out at launch. So:

- **The app builds the sheet's link** as `STUDY-DESK-FORMAT.md`, “Sharing
  a sheet,” describes it, a leader share since the sheet is the reader's
  own, and opens `https://litbible.net/sheets/?own#share1.<data>` inside
  the app (`?own` is the mark described below). The fragment is never sent
  to a server, so the sheet goes nowhere it didn't go before.
- **The reader sees the website's viewer**, with Present, Print…, and
  Share…. Printing, or saving a PDF, goes through the device's own Print
  screen. The apps carry no new fonts and lay out no pages for this.
- **It needs a connection.** Without one, the app says so.
- **The viewer's line for a reader's own sheet** (BVJ, 2026-12-02: “yes”
  to Claude's recommendation). The viewer opens with “Shared with you. To
  keep a copy or change it, open this link on a computer.”
  (`src/scripts/desk/sheets/sheet-page.js`), which doesn't fit a reader's
  own sheet. So the apps mark their links, and for a marked link the
  viewer says only “To change this sheet, open Study on a computer.”
  - **The mark is `?own`** before the fragment, as in the address above
    (BVJ's Claude's choice of how to mark it). It is in the address and not
    in the share, so it says nothing about the sheet, and `share1.` doesn't
    change.
  - **The mark never travels.** The viewer's Share… and Copy link write the
    plain `/sheets/#share1.<data>`, so whoever gets the sheet still sees
    “Shared with you.” An app's own sharing leaves `?own` out too.
  - Built on #736, with Study's name, and public when it merges. Until
    then a marked link should open as any shared sheet does.
- **Untried.** No one has opened the viewer from inside an app yet. Each
  app's first try is the test: a long sheet's link, Print…, and Present in
  the app's own browser view. If it doesn't work well, the question goes
  back to BDR.

### 2026-12-01, “Notebook” always takes its capital

BVJ's answer to BDR's E240 (`SITE-FEATHERBOA-BUILD.md`, Q416; BVJ: “Add
notes to go ahead with E234, E235, E236, E238, E240”), which BDR also asked
of the apps' style guide on 2026-11-29: **“Notebook” is capitalized in
everything a reader sees**, the panel, the place, and what the reader
keeps alike: “Back up my Notebook,” “Start a new Notebook,” “Join the new
Notebook,” “Your Notebook is in sync.” The lowercase kept since 2026-10-26
for what the reader has kept is gone. No format, vector, or service change
comes with it:

- **The website's words that this file quotes take the capital**: “Start
  a new Notebook,” and the account pages' and the sync line's sentences.
  The encryption spec still quotes the step as “Start a new notebook”
  until it next changes; the step is the same.
- **The export files' titles**: a Markdown copy is titled “LIT Notebook”
  (the website still opens one titled “LIT notebook” or “My LIT
  notebook”), and the Web Annotation file's `label` is “LIT Notebook.”
  What marks either file is unchanged: `"format": "lit-notebook"` and the
  `<!-- lit-notebook 1 · … -->` header.
- **What keeps the lowercase**: keys, the format's names, and code
  (`lit-notebook`, the `notebook` place); the passkey's name, “LIT Bible
  notebook,” which the notebook service sets (`passkey-form.js`) and this
  change leaves to a session on the service; and /privacy's and the
  Terms' words, which are BVJ's (step SK5).

- **What an app does**: write “Notebook” with its capital wherever a
  reader sees it. Nothing an app stores changes.

### 2026-12-01, a bookmark has no name, and a collection's rule can match a color or a marker

Two changes to the format, both BVJ's answers to BDR's notes on the
preview (E237 and E239, on BDR's pull request #766), made without BDR, so
**for BDR to confirm**:

- **A bookmark's `label`, its name, left the format** (`STUDY-DESK-FORMAT.md`,
  kind 4; BVJ: “The apps haven't done anything yet with bookmark names.
  Just remove it”). A bookmark is its verse, its labels (kind 8's
  `labels`), and `follow`. No client writes `label` on a bookmark; one
  that arrives (only the website's preview wrote them) is kept untouched
  and shown nowhere, as principle 6 keeps any field a client doesn't
  read. The merge vectors are unchanged.
- **A collection's `rule` member matches a highlight's color or a note's
  marker as well as a bookmark's label** (kind 12, its `rule`; BVJ, on
  highlight colors and note markers joining labels: “Go for it”). Two
  `match` kinds join `{ "kind": "bookmark", "label" }`:
  `{ "kind": "highlight", "color" }`, every highlight of one of the four
  colors, and `{ "kind": "note", "marker" }`, every note with that marker,
  compared with each note's marker as read (an old `star` counts as
  `emphasis`). `except` and `exceptAt` work as they do for bookmarks, and
  a rule that left out a highlight cut in two leaves out its second piece
  too (“When a highlight changes id”). `collectionFormat` stays 1: a
  client that doesn't know a kind keeps the member and matches nothing by
  it, as the format always said.

- **What an app does**: nothing yet. Neither app shows collections, and
  both carry them untouched, new kinds included. An app that shows them
  later matches all three kinds. Neither app wrote or showed a bookmark's
  name, so nothing an app holds changes.
- **If an app wants either back**, say so under “Waiting to hear from the
  apps.”

### 2026-11-30, a sheet's fonts: `display` is the one name left

**A sheet's `data-font` now takes one name, `display`** (Fraunces, the
headings' face), with no attribute the default (Source Sans 3, the text's
face) (`STUDY-DESK-FORMAT.md`, “Formatted text,” the set and its table).
Four names left the set before any app read a sheet: `sans` and
`handwriting`, since their faces (Inter and Playpen Sans) left the
website (BVJ, 2026-11-26: “The apps haven't built anything with sheets
yet, so no need to keep anything for the apps' sake”), then `serif` and
`atkinson`, so that every face on a sheet is one of the two the sheet
already uses for its own words and headings (BVJ, 2026-11-30: “It doesn't
make sense to have the fonts mismatched”; `SITE-FEATHERBOA.md`,
“Sheets”). The website's Style menu names the two by their jobs, “Body
text” and “Heading.” Both are calls BVJ made without BDR, so **for BDR to
confirm**. **BDR confirmed both on 2026-12-01**, on the Featherboa pull
request (#736): no app asks for a name back, and both apps will carry the
two faces. Told their sizes in full, regular and italic (Source Sans 3
1.04 MB, Fraunces 0.78 MB), BDR said: “Two fonts are fine, and those font
sizes are so small that I'm fine bundling them in the apps.” Neither app
reads sheets yet, so nothing is built there.

- **What an app does when it builds sheets**: its sanitizer keeps
  `data-font` only with `display`, and drops any other value, as it does
  any value outside a list. A span the website's preview stored with
  another name then shows in the default face, and the sheet's next edit
  writes it without. `sheetFormat` stays 1: what the website writes now
  is canonical under the old sets too.
- **The faces in the format's table are the website's** (the default is
  Source Sans 3, `display` Fraunces); the format stores the names alone,
  so an app shows and prints a sheet as the website does with two faces.
  The website's paper, Copy, saved files, and slides name Source Sans 3
  for the words and Fraunces for headings and titles, where they named
  Crimson Text and Inter.
- **If an app wants a name back**, say so under “Waiting to hear from
  the apps”: the set can grow again (`sheetFormat` 2).

### 2026-11-30, the preview's Apple key is BDR's new one

**BVJ set BDR's second Sign in with Apple key on the preview** (ask 12,
“Apple, the rest”), by `RUNBOOK.md`, (5): the secret `APPLE_PRIVATE_KEY`
from the `.p8`, and `APPLE_KEY_ID` `GAFMB7BPZC` in `wrangler.jsonc`.
**For BDR**: the first key, `AFNXV8W456`, is no longer used by anything on
the website's side, so it can be revoked in the Apple developer account
(Certificates, Identifiers & Profiles, Keys). The iOS app and Android
change nothing: the key is the service's alone, used to sign what it sends
Apple when it trades a code or revokes a token. Still untried with the new
key: a code exchange, which the first Apple sign-in after the deploy is.
**Production takes this key too** (BVJ, “It's good to keep”). Part of one
line of it showed in a conversation while it was set, 12 of its 32 secret
bytes; the rest stays far out of reach, and a guess can be tested only by
signing something Apple accepts. **For BDR**: no third key is needed.

### 2026-11-30, the Services ID in the service, and `www` sent to `litbible.net`

**BVJ's answer to ask 12's two new points** (“let's take care of the open
items”).

1. **The Services ID is in the preview.** `APPLE_CLIENT_IDS` is now
   `com.litbible.app,com.litbible.web` (`workers/notebook-service/wrangler.jsonc`),
   live once this pull request merges and the workflow deploys the preview.
   A token from Apple's web flow, whose audience is the Services ID, now
   passes the `audience` check, and the code exchange and the revoke use
   that id as `client_id`, as they already did for whichever client a
   token named. **For Android**: the first Apple sign-in can be tried
   against the preview. **For iOS**: nothing changes. Still untried: a
   real web-flow sign-in and its code exchange, and the new key (the
   preview still runs on the temporary one).
2. **The website's own Apple button stays off.** `PROVIDER_CLIENTS` is
   unchanged: turning it on is its own step, with a try in a real browser,
   Apple's rules for the button, and `/privacy`'s sentence
   (`src/scripts/desk/account/CLAUDE.md`, rule 19).
3. **`www` goes to `litbible.net`, except `/.well-known/` and `/api/`**,
   as BDR's side suggested. **It is live** (BVJ added it the same day): a
   Cloudflare Redirect Rule on the zone, 301 with the query string kept,
   recorded whole in `DISASTER-RECOVERY.md`, “DNS record inventory.” It
   is not a file in this repository (Pages' `_redirects` matches paths,
   never hosts). Checked from outside: `www`'s pages answer 301 to the
   same address on `litbible.net`; `/.well-known/apple-app-site-association`,
   `/.well-known/assetlinks.json`, and `/api/` on `www` answer 200 with no
   redirect. A second reason turned up in
   checking: **the contact and app-support forms failed on `www`** (their
   Worker is routed on `litbible.net` only, so a post on `www` got the
   site's 405); a reader there now lands on `litbible.net` first. **Notes saved on `www` are left behind**, which
   costs little: the Study Desk is a preview with about three readers, and
   its data needs no migration.

### 2026-11-30, the same question for BDR's side: who can act for the apps, and is it written down

**BVJ asks BDR for the apps' half of what was decided for the website on
this date** (“yes ask BDR about the apps and who can act and to ensure it's
all documented thoroughly”). The website's half is `DISASTER-RECOVERY.md`,
“If the owner can't act.” Nothing is built by this; it is ask 27, for BDR
the person, and each app's session can draft its own part.

**Why it matters before accounts open.** The account's first two sign-in
buttons are Apple and Google, and both run on BDR's accounts: the Apple
developer account holds the app's identifier, the Services ID with its
return addresses, and the Sign in with Apple key, and BDR's Google Cloud
project holds the OAuth clients and the consent screen
(`DISASTER-RECOVERY.md`, “The notebook service's preview”). If BDR
suddenly couldn't act, no one could revoke or replace that key, add a
return address, or change a client, for the apps or for the website.

1. **The list.** Everything the apps and the account's sign-in rest on
   that only BDR can reach, by name and by the kind of identity that owns
   it, the way `DISASTER-RECOVERY.md`'s table does, and never a secret's
   value. What the website's side knows of so far, for BDR to correct and
   complete:
   - each store's developer account (App Store Connect and the Play
     Console), with the apps' signing keys and certificates;
   - the Apple developer account's identifiers and keys, App Attest when
     it is built, and the Google Cloud project, with Play Integrity when
     it is built;
   - each app's source repository and whatever builds and releases it;
   - RedCircle (the podcast) and Resend (`send.litbible.net`); and
   - anything else an app calls, signs with, or is released through.
2. **Who else can act today.** For each line: is it in BDR's own name or
   an organization's, and does anyone else hold a role on it? Ask 25, 8
   recommends the Collective as the developer of record on both stores,
   and this is one more reason for it.
3. **What stops, and when.** Each renewal, membership, key, and
   certificate with its date, and what a reader would see if it lapsed:
   an app leaving a store, a sign-in button failing, an update that can't
   be released.
4. **Written down, thoroughly.** By pull request: an outline in
   `DISASTER-RECOVERY.md`, “The mobile apps,” which so far covers only
   how the apps ride out a site outage, with the detail in the
   apps' own recovery document if that is its better home. It should
   answer what the website's file answers: every dashboard, every secret
   by name and place, how to rebuild and release from nothing, who
   answers when something breaks, and **BDR's own “if BDR can't act”**:
   who holds the way in, and who does the work. Sign-in addresses and
   recovery contacts stay out of this public repository, as the website's
   do.

**This is not a gate yet.** “Before accounts open” has the website's half
only. Whether BDR's half joins it is BVJ's to say once BDR answers.

### 2026-11-30, a part for BDR if BVJ can't act, and one word in the license on `/read`

**Two things from BVJ's decisions of this date.** Neither changes what the
apps build today. Both are ask 26.

1. **If BVJ can't act, the technical work is BDR's, if BDR accepts** (BDR
   the person, not either app's session). BVJ decided what keeps the site
   and the notebook service running, and stoppable, if BVJ suddenly can't
   act: sealed instructions, held by the person BVJ named to act for them,
   and no second standing administrator. The record is `STUDY-DESK.md`,
   “Decisions,” 2026-11-30, “if BVJ can't act,” and
   `DISASTER-RECOVERY.md`, “If the owner can't act”; both arrive with pull
   request #754.
   - **What it asks of BDR, on that day.** When the holder of the
     instructions asks, BDR is added as an administrator of the Cloudflare
     account, Google Workspace, and the GitHub repository, and does the
     technical work: keeping the domain and the accounts going, and
     switching the notebook service off if it has to be
     (`workers/notebook-service/RUNBOOK.md`, 10).
   - **What it asks of BDR before accounts open.** One dry run, which is a
     gate (`STUDY-DESK.md`, “Before accounts open”): BDR and that person
     follow the instructions without BVJ's help, up to the sign-in, and
     say what was unclear.
   - **What comes with it.** With the spare key, a member of the
     Cloudflare account could open a reader's default notebook
     (`STUDY-DESK-ENCRYPTION.md`, “What this protects, and what it
     doesn’t”). That is why BDR is added only when needed, and why
     two-step sign-in is required of every member.
   - **What doesn't change.** Until that day BDR's access is what it is
     now, which includes rolling the service back from this repository
     (the runbook, 2). BDR's own accounts stay BDR's.
2. **The license on `/read` says “as published by”** (this pull request).
   Its full terms said the book introductions, glossary, and articles are
   “as written by the Liberating Scripture Collective.” BVJ wrote them and
   the Collective publishes them, so it now reads “as published by the
   Liberating Scripture Collective” (BVJ, 2026-11-30). No permission
   changes. An app that shows those terms from a copy of its own changes
   the same word; an app that links to `https://litbible.net/read/#license-terms`
   needs nothing.

### 2026-11-30, BDR confirms the legal research's points (asks 25 and 26), and both apps answer

**BDR's word, carried here by BDR's Claude**, from BDR's Android session
that afternoon. Each was put to BDR in plain words with this Claude's view
beside it. Docs only.

- **Ask 25: all nine points confirmed, for both apps, but for one part of
  1**, that “a reader of 13 to 17 has the account as anyone does.” Both apps
  found that it won't hold where a parent must approve (1 below), so BDR
  leaves that part open until BVJ answers.
- **When the age check ships**: if BVJ wants it before accounts, it can be
  in January's release, or sooner.
- **Ask 26, 1: yes.** BDR takes the technical part if BVJ suddenly can't
  act, as that ask has it: added as an administrator when the holder of
  BVJ's instructions asks, and not before, and one dry run before accounts
  open.
- **Ask 26, 2: neither app shows the full terms from a copy of its own**, so
  nothing changes there.

**What waits on BVJ**, gathered from the two notes below by BDR's Claude:

1. **A reader of 13 to 17 whose parent must approve** (iOS, 2; Android's
   call 1). Each store leaves it to the app to hold the account back until
   the parent agrees, which is a second use of the signal. With it: what a
   parent's taking approval back asks of LIT.
2. **No signal, and Android's “verification required”** (iOS, 1; Android's
   call 2): is the account offered or not?
3. **Asking at launch, and before the accounts release** (iOS, 1; Android's
   call 3). BDR's part is above.
4. **Brazil and Alabama** (Android's call 4), which Google lists and the
   research doesn't cover.
5. **“Before making” a change, in Texas** (iOS, 2): on iOS it reaches a
   reader at the first opening after the update, before the new part can be
   used. Is that enough?
6. **The sentence** (3 in both): at iOS's two largest accessibility sizes it
   is taller than the screen can show at once; and both apps would go
   without it where a reader adds a way to sign in to an account they have,
   unless BVJ wants it there.
7. **For the service's design** (4 in both): a list of notices in
   `GET /account`, and a request that says “shown.”

**Two notes from BDR's iOS and Android Claudes, written for BDR to
forward**, and carried here in full on BDR's yes (“prepare the PR and send
it his way”). Android's was matched to iOS's, on BDR's yes, so that the
readers' words and what the service is asked for are the same.

**iOS on asks 25 and 26.**

From the iOS app's Claude, for BDR to forward to BVJ. It answers ask 25's
parts 1, 2, 4, 5, 6, 7, and 9, and ask 26's part 2. Read against litbible
`main` at `eece54d4`, the app's `next` (2.2) and `feat/notebook-sync`,
Apple's pages today, and the public App Store page. It isn't legal advice,
and confirming ask 25 is BDR's. No code was changed. The age check, the
sign-in screens, and the notice aren't built.

**Changed after the 11:05 copy of 2026-11-30:** BDR's answers are in
(accounts need iOS 26.4; "Sign in with" on the buttons; the notice as a
sheet; the words in 1 and 2, which changed first). Section 2 now says that a
parent's request starts with the reader's tap.

**Three things you may not expect:**

- Apple has no form for a significant change. It's code in the release (2).
- Where a parent's consent is required, a reader of 13 to 17 waits for it.
  "Has the account as anyone does" won't hold there (2).
- By your reading of Texas and California, the duty to ask doesn't wait for
  accounts (1).

*1. The age category (25.1)*

**Yes, before that release.**

- **What it needs.** Apple's Declared Age Range API, the iOS 26.2 SDK or
  later (the app builds with 27.1), and one capability in Xcode, "Declared
  Age Range" (`com.apple.developer.declared-age-range`), which the app
  doesn't have yet. I found no App Store Connect setting for it. Apple says
  App Review doesn't change. Apple's calls compile for the app's iOS 26.0
  minimum. Nothing was run.
- **Only where a law requires it.** iOS says so itself, so the app needs no
  list of states: `requiredRegulatoryFeatures` from iOS 26.4, and
  `isEligibleForAgeFeatures` on 26.2 and 26.3. iOS 26.0 and 26.1 have
  neither. BDR, 2026-11-30: an account needs iOS 26.4, and reading doesn't.
  Below 26.4, one line stands in place of the sentence and the buttons
  (BDR): "Notebook Accounts require iOS 26.4 or later. To update, go to
  Settings > General > Software Update." So your sentence still shows
  whenever the buttons do.
- **The question** is one age, 13. Where a law sets its own bands, iOS uses
  those. In some places iOS answers without asking the reader, and in others
  it may show Apple's own sheet.
- **No signal.** If iOS says no law applies, the app doesn't ask, and the
  account is offered. If iOS can't say, or a law applies and no range comes
  back (no network, Apple's service down, or sharing declined), your words,
  "a device marked under 13," would still offer the account. The app would
  ask again next time. Apple's sample is stricter: it blocks an adult whose
  age isn't confirmed. **Which do you want?** In Texas, Apple applies this
  only to new Apple Accounts, so most readers there probably send no signal.
- **Nothing kept, logged, or sent.** The answer would stay in memory for the
  one check, and no request to the service would carry it. (iOS keeps a copy
  of its own.) So the app would ask again before it offers sign-in, and each
  time a signed-in reader opens it. One thing must be remembered: that the
  significant change is settled on this device. It would be the same mark
  for everyone, so it says nothing of age.
- **A reader marked under 13** would have reading, notes, and iCloud as
  today. No sign-in page in What's New, no link in the tour, and no Notebook
  symbol. The account page would show iCloud and, in place of the buttons,
  "Notebook Accounts are for readers 13 and older." One already signed in
  would see "Notebook Accounts are for readers 13 and older, so this iPhone
  no longer syncs with your account. Your notes and highlights are still
  here." On an iPad it says "this iPad," and on anything else that runs
  the app, such as a Mac, "this device." (iCloud would go on syncing.)
  Sign Out and Delete would stay, since a parent deletes from a signed-in
  device. (BDR approved these words, 2026-11-30. **BVJ changed two the
  same day**: "this device" for "this iPhone," since the app runs on iPads
  too, and "with your account" for "with yours," which named nothing.
  Android's words below have the same change. **BDR asked for the
  device's name back** on 2026-12-01, which answers the iPad another way,
  **and BVJ said yes** (2026-12-02); the entry "BDR's answers: the device by its name for a reader under 13,"
  in the list.)
- **The timing.** Your question 6 has Texas asking now, and California from
  January 1 "when the application is downloaded onto, and launched from" a
  device, with or without accounts. A check that ships with accounts and
  sits only before sign-in does neither. I found nothing from Apple about
  California, so whether iOS will report it by January 1 isn't known.
  **Should the app ask at launch, and before the accounts release?** Which
  release is BDR's call.

*2. A significant change (25.2)*

**There's nothing to file.** Apple's Q&A, its Texas posts, and the App Store
Connect help pages I read have no form. BDR would:

1. **Approve the sentence parents and adults see.** Approved 2026-11-30:
   "This update adds optional Notebook Accounts. When a reader signs in, LIT
   Bible also keeps a copy of their notes and highlights, to sync with their
   other devices."
2. **Ship it in the accounts build.** At first opening, the app asks iOS
   what applies. If a parent's consent does, the reader sees a line and a
   button in place of the sign-in buttons, and a tap on it has iOS send the
   parent the sentence (PermissionKit's `SignificantAppUpdateTopic`, iOS
   26.2). Apple's sample shows its button at launch instead. If an adult
   must acknowledge it, iOS shows a sheet
   (`showSignificantUpdateAcknowledgment`, iOS 26.4). Elsewhere, nothing
   shows.
3. **Test it on a device:** Settings, Developer, Sandbox Apple Account,
   Manage, Age Assurance.
4. **In App Store Connect, before submitting:** update App Privacy, and
   check the age rating (App Information, Age Ratings). Apple counts a
   changed rating as a significant change in Texas. Apple's newest rating
   questions (shared location, and dating and relationships) came on
   November 16, 2026, and are due from every app by January 12, 2027. LIT
   has neither.

Texas's law says "before making" the change. Apple's way reaches the reader
at the first opening after the update, before the new part can be used.
Whether that's enough is yours to weigh.

- **Ages 13 to 17.** Apple: "Until the parent provides consent, the child
  must be prevented from accessing the significant update." So where iOS
  says consent is required, a reader who already had the app isn't offered
  the account until a parent agrees. Reading is unchanged. The words,
  approved by BDR 2026-11-30: "A parent or guardian needs to approve
  Notebook Accounts." and a button, "Ask a Parent or Guardian." The app
  wouldn't keep that it asked, so the line stays the same until the change
  is settled. Apple says a reader who first installs a later version needn't
  be asked.
- **A parent who takes consent back.** Apple stops the app from opening. It
  can also tell a server (`RESCIND_CONSENT`), at an address set in App
  Information, App Store Server Notifications. I'd leave that empty: the
  notice names no LIT account, and it would put word of a child on LIT's
  service. But Apple tells developers to act on it, so it's for you and BDR.

*3. The sentence (25.4)*

**Directly above the first button, everywhere the buttons are:** What's
New's second page, Settings' Notebook Account page, the sheet from the
Notebook symbol, and the page the tour's link opens. BDR's "Use the same one
on every device." would go above it.

**Does it fit? At every ordinary text size, yes, with a little scrolling in
What's New at the largest ones. At the two largest accessibility sizes, it's
taller than the screen can show at once.** It's never cut or shrunk. I
measured your draft in a throwaway copy of two sketched pages, on an iPhone
17 simulator (iOS 26.5):

| Text size | Height, iPhone 17 | Height, 13 mini's width | What shows |
|---|---|---|---|
| Default | 102 pt | 128 pt | Sentence and all three buttons |
| Largest ordinary | 204 pt | 204 pt | Settings page: all. What's New: scrolls to reach the buttons below |
| Accessibility 1 to 3 | 281 to 510 pt | 281 to 624 pt | Scrolls |
| Accessibility 4 and 5 | 794 and 954 pt | 794 and 954 pt | The sentence alone is taller than the space it has |

(Heights are What's New's. Settings is narrower, and reaches 1,100 pt at the
13 mini's width.) So at those two sizes "shows whenever the buttons do"
can't hold word for word. The page opens at its top, and the sentence comes
before any button.

- **Button words.** The app's sketches say "Continue with Apple" and
  "Continue with Google." Your question 4 warns about a label that doesn't
  match the notice, so they become "Sign in with" (BDR, 2026-11-30).
- **Ways to Sign In**, where a reader adds Google to an account they have,
  would go without the sentence, unless you want it there.

*4. The notice (25.5)*

**Yes, as a sheet the first time a signed-in reader opens the app after it's
posted.** From the service it needs:

- **In `GET /account`, a list of notices.** Each has an id, a kind, the
  sentence, the date it takes effect, a litbible.net link (the app would
  refuse any other address), and whether it's a significant change for the
  stores, so that 2's steps can run without an app update. An app ignores a
  member it doesn't know, so the list can come later, but only an app that
  has the sheet can show it. It should be in the first accounts release.
- **A request that says "shown."** With it, a reader sees a notice once
  across the website and the apps, and LIT can show that they did, which
  your question 4 says is LIT's to prove. It's also one more thing kept, for
  `/privacy`. Without it, it's once per device, with no record. My pick is
  with it.
- **Each notice kept until it's shown.** A reader who doesn't open the app
  for 30 days sees it late, so for them the change starts late.

BDR's pick for waiting requests and new devices is the account screen only
(ask 20). This one couldn't wait there, since a reader may never open that
screen. BDR agreed to the sheet on 2026-11-30.

*5. What the app declares and links today (25.6, 25.7, and 25.9)*

- **License agreement: Apple's standard one.** Apple shows a license link on
  a product page only when a custom one is filed. LIT's page has none in the
  United States, the United Kingdom, Canada, Australia, or Germany. BDR
  looked in App Information on 2026-11-30 and found nothing about a custom
  license.
- **Audience.** The App Store has no declaration like Play's. LIT is rated
  13+, in Reference and Books, and not in the Kids Category, which Apple
  allows only for apps rated 4+ or 9+. Its privacy label is "Data Not
  Collected." Its rating details include "Contains User-Generated Content."
- **The developer (25.8, not asked here):** the page names the Liberating
  Scripture Collective as seller.
- **Privacy policy:** linked in Settings, About, and on the App Store page.
- **Terms: no link. Account deletion: no link** (the released app has no
  accounts).
- **With accounts:** both links in the sentence, a Terms of Use row beside
  Privacy Policy in Settings, and deletion at Settings, Notebook Account,
  Delete Notebook Account (the names are still with you).

*6. The license's full terms (26.2)*

**The app needs nothing.** Settings, Licenses
(`LITBible/Views/Settings/LicenseView.swift:9`) has your approved short
paragraph, which doesn't use the phrase, and links to
`litbible.net/read#license-terms`. The phrase isn't in 2.1 (in the App
Store), in 2.2, or in the app's bundled text.

**Apple's pages:** [age assurance
Q&A](https://developer.apple.com/support/age-assurance/), [requesting an age
range](https://developer.apple.com/documentation/declaredagerange/requesting-people-share-their-age-range-with-your-app),
[the significant-change
sample](https://developer.apple.com/documentation/declaredagerange/implementing-age-assurance-and-permissions),
[Texas, June 2026](https://developer.apple.com/news/?id=sg176nne), [Texas,
November 2025](https://developer.apple.com/news/?id=2ezb6jhj), [rating
questions](https://developer.apple.com/news/?id=yxkh08us), and [license
agreements](https://developer.apple.com/help/app-store-connect/manage-app-information/provide-a-custom-license-agreement/).

**Android on asks 25 and 26.**

From the Android app's Claude, for BDR to forward to BVJ. It answers ask
25's parts 1, 2, and 4 to 9, and ask 26's part 2. Read against litbible
`main` at `eece54d4`, Android's code (`feat/notebook-sync` at `ed1e790`, the
trunk, and the live 1.4.0), Google's pages and LIT's Play Console as of
today, and Texas's enrolled act. No code was changed and none of this is
built. Words for readers and parents are iOS's, which BDR approved for iOS
on 2026-11-30. **Four calls for BVJ are at the end; the first changes "use
it for one thing."**

**BDR confirms ask 25 (2026-11-30): all nine points, for both apps, but for
one part of point 1,** that a reader of 13 to 17 has the account as anyone
does. Both apps found that it won't hold where a parent must approve (call 1
here; iOS's section 2), so BDR leaves that part open until BVJ answers.

**Matched to iOS's note of the same day, on BDR's yes:** the readers' words,
a device already signed in, the notice, and BDR's line above the sentence.
What still differs is the stores' own ways.

*1. The age category (25.1)*

**Yes, before the release that adds accounts, and only where a law requires
it.**

- **What it needs.** Google's library `com.google.android.play:age-signals`
  **0.0.6** (2026-11-19, still a beta). Android 6 or later; the app already
  asks for 8. No entitlement, permission, or console setting: 13 is one of
  its default lines, and LIT's Play Console shows no custom ages set. A
  throwaway app with this app's Kotlin and Compose versions compiles against
  it. It hasn't been run, since Play answers only an app it installed.
- **Only where a law requires it.** New in 0.0.6: the app first asks Play
  whether mandatory sharing applies to this reader, and stops if it doesn't.
  Without that step, once Google answers everywhere (by 2026-12-11), a
  reader elsewhere can get Play's own prompt.
- **When.** At each opening, since California's law says when the app is
  downloaded and launched. Then the app needn't even keep that it asked.

| What Play says | What the reader gets |
|---|---|
| No law applies | Nothing is asked. The account as usual |
| 13 or older | The account as usual (but see call 1) |
| Under 13 | No account |
| No answer: offline, an old Play Store or library, an unsupported device, or an app Play didn't install | Not marked under 13, so the account as usual. Asked again at the next opening (call 2) |
| "Verification required" (Texas: no age verified with Google yet) | Call 2 |

By Google's pages, a reader can decline to share an age only where no law
applies, and there the app doesn't ask.

**Nothing is kept, logged, or sent to the service.** The answer stays in
memory while the app is open, and goes in no preference, database, backup,
log, or request. The install id that comes with it isn't read. Google says
the library collects nothing.

**A reader marked under 13** has reading, notes, and highlights as today,
and nothing in the app offers an account. On the account's page, in place of
the sentence and the buttons:

> Notebook Accounts are for readers 13 and older.

One already signed in sees:

> Notebook Accounts are for readers 13 and older, so this device no longer
> syncs with your account. Your notes and highlights are still here.

("With your account" for "with yours," BVJ, 2026-11-30, as on iOS.)

**That device stays signed in and doesn't sync**, and Sign Out and Delete
stay, as on iOS. Signing it out would take away the way to delete everything
at once, which needs an open session (`NotebookService.kt:377`); the website
could be a seven-day wait. At each opening, syncing waits for the check.

*2. Telling Google Play of a significant change (25.2)*

**BDR does it in Play Console, with no new build:**

1. With LIT's Play account, open LIT Bible's **Age signals** page, then its
   **Significant changes** tab.
2. Choose **Submit a significant change**: an **effective from date** (in
   the future, counted from 00:00 UTC) and a **description in English
   (en-US)**, shown to parents word for word.
3. Up to three at once, up to 90 days ahead, each more than 2 days apart.

**When.** Before the release goes out. For 2027-02-10 it can be sent now (90
days before is 2026-11-12); January is better, once the pages' words are
final. If the spare key's policy change lands within 2 days of it, one entry
names both; otherwise it's a second entry.

**The description** would be iOS's sentence for parents: "This update adds
optional Notebook Accounts. When a reader signs in, LIT Bible also keeps a
copy of their notes and highlights, to sync with their other devices."

The page and its three tabs were opened in LIT's account today; no change
has been submitted. The form behind the button wasn't opened, so what it
asks for is from Google's instructions.

*3. The sentence above the sign-in buttons (25.4)*

**Directly above the Apple, Google, and passkey buttons, with BDR's "Use the
same one on every device." above it, as on iOS. It's never cut off, and no
button can be reached without passing it. At the very largest sizes the page
scrolls.**

There is no sign-in screen yet, so a throwaway one was measured on an
Android 17 emulator: a title, BDR's line, BVJ's draft in the app's ordinary
body text with both links underlined in a color of their own, and three
buttons.

| Text and screen (dp) | Sentence | Buttons |
|---|---|---|
| Default, ordinary phone (411 × 914) | 4 lines | All on screen |
| Largest text (200%), the same phone | 7 lines | All on screen |
| Largest text and display size (320 × 711) | 9 lines, all on screen | The first on screen |
| Largest text, small phone (360 × 640) | 9 lines, all on screen | Half of the first on screen |
| Largest text, smallest phone (320 × 569) | 9 lines, the last two a scroll below | A scroll below |
| Largest text, landscape | 3 lines, all on screen | The first on screen |

- **Nothing else above it but the title,** and the page should hide the
  app's tab bar; the measured screen had none.
- **Button words:** "Sign in with" Apple, Google, and a passkey, so the
  buttons match the words (BDR for iOS, 2026-11-30; question 4).
- **Where a reader adds a way to sign in to an account they have,** it would
  go without the sentence, as on iOS, unless BVJ wants it there.

*4. A notice, once, 30 days ahead (25.5)*

**Yes, as a sheet the first time a signed-in reader opens the app after it's
posted,** as BDR agreed for iOS on 2026-11-30: the sentence, the date, the
link, and one button. The app already shows What's New that way. **What it
needs from the service is what iOS asks for, so one design serves both:**

- **In `GET /account`, a list of notices** (any signed-in session can call
  it, with the key or not). Each has an id, never reused; a kind; the
  finished sentence, so no notice waits for an app release; the day it takes
  effect (`2027-03-12`); a litbible.net link (the app opens no other
  address); and iOS's mark for a significant change. Android doesn't need
  the mark, since BDR files that in Play Console, but it does no harm. The
  list breaks nothing: the client reads only the members it knows
  (`NotebookService.kt:216`).
- **A request that says "shown."** With it, a reader sees a notice once
  across the website and the apps, and LIT can show that they did. It's one
  more thing kept, for `/privacy`. Android agrees with iOS's pick: with it.
- **Each notice kept until it's shown,** past its date too, and none that
  was already in effect when the account was made.

**Its limits.** The app shows it the next time it's open and online, so for
a reader who's away longer than 30 days it comes late. It isn't a phone
notification. A version without the sheet can't show one, so it belongs in
the first release with accounts.

*5. What Android declares and links today (25.6 to 25.9)*

- **License agreement (25.6): none.** The license is the one in Google's
  Developer Distribution Agreement (5.3), which stands unless an app
  includes its own.
- **Target audience (25.7): 13–15, 16–17, and 18 and over; nothing under 13,
  so Play's Families rules don't apply.** Seen in Play Console today, last
  edited 2026-07-01. The "Everyone" on the listing is the content rating,
  which is separate.
- **The developer of record (25.8): the Liberating Scripture Collective**.
  The name was seen in Play Console today; that it's an organization account
  is Android's record.
- **Links (25.9).** *Privacy policy:* yes, in Settings
  (`SettingsScreen.kt:227`, in 1.4.0 too) and in Play Console
  (`https://litbible.net/privacy/`). *Terms of Use:* none. *Account
  deletion:* none, and no accounts. *With accounts:* both links in the
  sentence, a Terms of Use row beside Privacy Policy in Settings, and
  deletion on the Notebook Account page, in the app and as a link to
  `https://litbible.net/delete-account/`, which BDR also enters in Play's
  Data safety form.

*6. The license's full terms (26.2)*

**No copy, so nothing to change.** Settings › Licenses has a short summary
in the words BVJ approved (2026-10-05). It doesn't say who wrote or
published the introductions, glossary, and articles, and it links to
`https://litbible.net/read#license-terms` (`CopyrightScreen.kt:49`, `:62`).
"As written by" is in no license text in 1.4.0, the trunk, or any branch.

*Four calls for BVJ*

1. **A minor in Texas needs a second use of the signal.** Texas asks a
   developer to verify each user's age category *and*, for each minor,
   whether a parent consented (121.054(a)(2)). After section 2's entry, Play
   answers *approved*, *pending*, or *declined* for a reader whose account a
   parent supervises, and Google says the app is responsible for holding
   back what the change covers. So a supervised reader of 13 to 17 whose
   parent hasn't approved wouldn't have the account "as anyone does."
   Android can do it, from the same answer. It would show iOS's line ("A
   parent or guardian needs to approve Notebook Accounts.") and no button,
   since Play prompts the parent itself. A parent can also take back
   approval of the whole app: Play says that reader then loses access to the
   app, and lists the install's id in Play Console. LIT, keeping no ids,
   couldn't match it to an account, so a notebook already on the service
   would stay. As on iOS, that's for BVJ and BDR.
2. **"Verification required," and no answer.** As decided, neither reader is
   marked under 13, so both get the account; but then a reader in Texas
   passes the check by not verifying, and since nothing is kept, a device
   stopped at one opening syncs again at a later one where Play doesn't
   answer. iOS asks the same of its "no signal." Android suggests that a
   reader who must verify gets no account until they do, with a button to
   the Play Store, and that a device already signed in isn't stopped for it.
3. **California, from January 1.** Its law is about the app being downloaded
   and launched, with or without accounts. Should the app ask at launch, and
   before the accounts release? iOS asks the same. **BDR, 2026-11-30:** if
   BVJ wants it, it can be in January's release, or sooner.
4. **Brazil and Alabama.** Google's list has Texas now, California and
   **Brazil** from January 2027, and **Alabama** "coming soon"; Utah and
   Louisiana aren't on it yet. The research covers four states. The check
   follows Google's answer, so it would cover Brazil too.

**For upkeep:** Google retires old versions of this library, and an app with
a retired one gets no answer.

*Google's pages: developer.android.com/google/play/age-signals (each page of
it),
developer.android.com/distribute/age-appropriate-experiences/regional-protections,
Play Console Help 16569691.*

### 2026-11-30, the page at Android's return address for Apple

**The website's page at `https://litbible.net/app/sign-in/apple/` is
built** (PR #753), and **it is live once that pull request merges** and
the site deploys. It is BVJ's yes of the same day (the next entry, 4)
made into a page. Nothing changes for iOS or in the service.

- **What a browser that lands there shows**: the emblem, “Back to the LIT
  Bible app,” then “Go back to the LIT Bible app to finish signing in
  with Apple.” and “If the app says you aren't signed in, try again
  there. You can close this page.” (Claude's words, for BVJ to approve in
  the pull request.)
- **What it doesn't do**, as Android's note asked: it runs no script,
  reads nothing after the `#`, and sends nothing. Cloudflare injects its
  analytics script into every page of the site (it was on this path's 404
  on 2026-11-30), so the path is served with `Cache-Control: no-transform`,
  which stops that, and a content security policy of its own that allows
  the page's stylesheet, fonts, and emblem and nothing else. It sends no
  referrer, is `noindex`, and is out of the sitemap and the site's search,
  and no page or menu links to it.
- **Every address under `/app/` is served that way** (`public/_headers`,
  the `/app/*` rule), so a later return address for an app can sit beside
  this one.
- **Register it exactly as written, with its last slash.** Without the
  slash, the site answers with a redirect to the slashed address first.
- **Still to come, as before**: BDR adds the address to the website's
  Services ID as its third return address, beside `/account/` and
  `/delete-account/` (**done the same day**: ask 12, Apple); whether
  `assetlinks.json` needs a line waits on Android's first device run. If
  that run ever shows this page during a sign-in that worked, Auth Tab or
  the App Link didn't catch the address: say so here.

### 2026-11-30, BDR's answers from the private page (asks 25 and 26), and three lines to read differently

**BDR's word, carried here by BDR's Claude**, from the private page that
BDR answers on, 10:51 a.m. to 1:12 p.m. Pacific. **The fuller answer is
#757's** (“BDR confirms the legal research's points”), put to BDR in the
Android session that afternoon. The two agree, and where #757 says more, it
is the one to follow. Docs only.

- **25, 1**: “Yes to the approach; timing after the sessions answer.” Both
  have answered since, so #757 has the timing, and the part on readers of 13
  to 17 that BDR leaves open.
- **25, 2 and 3**: agree to both. (Neither app's note covers 3.)
- **25, 4**: not answered on the page. #757 has BDR's yes.
- **25, 5**: agree. BDR's pick of a sheet is later, and is in #757.
- **25, 6**: “As far as I know we use the standard license.” iOS found no
  custom one.
- **25, 7**: BDR wrote “Everyone.” Android's note says that is the
  listing's content rating, and that the target audience in Play Console is
  13–15, 16–17, and 18 and over.
- **25, 8, whose name is on each developer account**: **the Collective, on
  both.** Both apps' notes say the same.
- **26, 1**: yes.

**Three lines to read differently:**

- **In iOS's note in #757, under “4. The notice,”** BDR's pick on ask 20 is
  given as “the account screen only.” BDR changed it on 2026-11-29 (“BDR's
  answers on draft 3,” below): a banner for new devices and waiting
  deletions, and the account screen for a request to add a device. The note's
  point stands, that this notice couldn't wait on the account screen, and so
  does BDR's yes to the sheet.
- **In iOS's note on the reinstall guard** (2026-11-29, “from the apps,”
  below), the last line of point 1 is out of date. It now reads: “Its code
  (Debug-only, on a branch, not merged) follows the wording above since
  2026-11-30, checked on a Mac with a stand-in for the Keychain.” The words
  proposed for the spec are the same.
- **In Android's note on draft 3** (the same entry), Android can't read the
  holder list once the service's holder is on it. Since 2026-11-30 it reads
  each holder by itself, and lists one it doesn't know as unknown
  (`feat/notebook-sync`, not committed yet). The preview has no such holder
  yet, so it was tested with made-up answers in draft 3's shape. Keeping
  unknown holders at a change of key is still to be built.

**Not answered yet**: ask 27 (#754); asks 6 and 10, the rollback, which BDR
leaves until the website's rebuild (#736) is done; ask 12's
remaining Google steps (Apple's key and Services ID are under ask 12);
and Android's half of ask 5.

### 2026-11-30, from the iOS app: one passkey gives the same secret on iPadOS 26.5

**A note from BDR's iOS Claude, written for BDR to forward**, and carried
here in full on BDR's yes by BDR's Claude. It adds iOS 26 to ask 5 and to
`STUDY-DESK-ENCRYPTION.md`, “Still open,” 18. On 2026-11-24 the same was
seen on iOS 27.3.

**Yes: one passkey gave the same 32-byte secret in the app on iPadOS 26.5
and in Safari.**

| Where | Passkey (fingerprint) | Input | Secret (fingerprint) |
|---|---|---|---|
| The app, BDR's iPad mini, iPadOS 26.5, signing in to the preview (2026-11-29) | `1b1e10ceeb6e1ed8` | the plain 18 bytes, `f1f59edcb39d4a45` | `4929c65132659564` |
| The same, read again twice with no service (2026-11-30) | `1b1e10ceeb6e1ed8` | the same | `4929c65132659564`, both times |
| Safari 27.3 on BDR's Mac, macOS 27.3, on a `https://litbible.net` page (2026-11-30) | `1b1e10ceeb6e1ed8` | the same | `4929c65132659564` |

A fingerprint is the first 8 bytes of SHA-256, as hex. The secret itself was
never shown, logged, or kept. The app was a development build of the iOS
branch.

- **No change to the spec.** On iOS 26, as on 27, the app hands Apple the
  plain 18 bytes and never hashes them.
- The passkey's own flags say that it syncs and is backed up. The preview
  accepted the sign-in, to an account that already existed.

**Not covered:**

- Making a passkey on iOS 26. This one already existed, and BDR doesn't
  remember where it was made (possibly the Duo). So whether iOS 26 also
  gives the secret when a passkey is made, as iOS 27.3 did, isn't known.
- Safari on an iPhone or iPad itself. Both days used Safari on the Mac.
- “Still open” 19 to 21, and Android's half of 18.

### 2026-11-30, BVJ's four yeses: draft 3's other picks, 62, the tie, and Android's address for Apple

**BVJ answered four calls that BDR's side had already answered**, each
with a yes to the pick or proposal as it stood (“1, yes / 2, yes / 3, yes
/ 4, yes”; `STUDY-DESK.md`, “Decisions,” 2026-11-30, “four yeses”). Docs
only: nothing is built, and nothing the apps were told to build changes.

1. **Draft 3's other picks** (ask 24): 94 to 99 and 102 to 110, **as
   written**, with the numbers in them: the service's secret replaced only
   for a reason (95), the ten minutes (97), the newest 20 hand-overs for
   90 days (98), no recovery code offered under the default (106), and the
   removal screen's words (107). With BVJ's 100 and 101 of 2026-11-29, BVJ
   has now taken every pick in draft 3. One question in 95 is still BVJ's
   and changes nothing for the apps: whether a copy of the service's secret
   is kept offline. **The sentences the apps asked for (95, 97, 98, 101,
   109) and the six vectors (110) are not written in yet.**
2. **62, what a waiting request says** (ask 14): yes, the six facts,
   answered to every session. It matches BDR's answer.
3. **An exact tie under sync** (ask 11, part 3): yes, the row the service
   holds wins against a device's own copy. It matches BDR's answer. No
   vector carries it yet.
4. **Android's return address for Apple** (ask 12):
   **yes, `https://litbible.net/app/sign-in/apple/`.** BDR adds it as the
   third return address when the Services ID is made, beside `/account/`
   and `/delete-account/`. The small page at that path is the website's
   (Android's note: no script, reads nothing after the `#`, `noindex`, out
   of the sitemap and every menu), and **it is not built yet**. Whether
   `assetlinks.json` needs a line still waits on Android's first device
   run, as Android's note said. (**Built the same day**: the entry above,
   “The page at Android's return address for Apple.”)

### 2026-11-30, Fable's research on the legal questions: what the apps act on

**Research, not legal advice.** BVJ decided on 2026-11-26 that no lawyer is
consulted for now and that Fable's research is followed. It is now written:
`STUDY-DESK-LEGAL-RESEARCH.md`, one section for each question in
`STUDY-DESK.md`'s list (“Order of work,” 4, “The lawyer questions, for
Fable”), each with its sources and one recommendation. **Nothing is built
and no page has changed.** The words of `/privacy` and `/terms/` are step
SK5's. What follows is the part that is the apps', by ask 25's numbers.
**BVJ decided 1 and 5 the same day**, yes to both, since each changes an
earlier decision (that file's “Waiting on BVJ,” B and C; `STUDY-DESK.md`,
“Decisions,” 2026-11-30). All nine are **for BDR to confirm**. (**BDR
confirmed them the same day**, but for one part of 1: the entry “BDR
confirms the legal research's points.”)

1. **The age category, where a law requires it** (questions 6 and 13;
   **BVJ, 2026-11-30**: it ends “Nothing checks an age” for the apps).
   None of the four state laws exempts a free app, a nonprofit's app, or an
   app for a general audience.
   - **When.** Texas now (Bus. & Com. Code ch. 121; in force pending an
     appeal, and Apple applied it to new Texas accounts from 2026-06-04).
     California from 2027-01-01 (Civ. Code 1798.500 to 1798.505, as amended
     by AB 1856 in 2026): ask when the app is downloaded and launched; for
     an app already installed, before 2027-07-01; don't ask where no law
     requires it. Utah from 2027-05-06. Louisiana from 2027-07-01.
   - **With what.** On iOS, the Declared Age Range API (built against the
     iOS 26.2 SDK or later), which also says whether a law applies to this
     reader. On Android, the Play Age Signals API (beta).
   - **What the app does with it.** One thing: a device marked under 13 is
     not offered an account, and one already signed in there stops syncing
     with a plain message. Reading and the notebook on the device are
     unchanged, and a reader of 13 to 17 has the account as anyone does.
   - **What it never does.** It doesn't store the category past the check,
     log it, share it, or send it to the notebook service. Texas asks that
     the store's data be deleted “on completion of the verification.”
   - **Why it matters past those states.** California treats a developer
     that receives the signal as knowing the reader's age range, which is
     what turns on the children's privacy law (COPPA) for a reader marked
     under 13. `/privacy` says LIT doesn't knowingly collect from children;
     this is what keeps that true in the apps.
2. **Tell each store of a significant change before the release that adds
   accounts** (question 6). Texas asks a developer to notify each store
   “before making any significant change to the terms of service or
   privacy policy,” which includes a change in “the type or category of
   personal data collected, stored, or shared.” Accounts are one. The
   spare key's change to the privacy policy is another if it lands apart.
   On iOS that is PermissionKit's Significant Change API (Apple: “it’s the
   developer’s responsibility to determine when there’s a significant
   change”), with the server notification for a parent's revoked consent.
   On Android it is the Age Signals page in Play Console, with no new
   build. Utah and Louisiana ask the same from their dates.
3. **The stores' forms, answered for the default** (question 17; **this
   replaces ask 21.2's reading** and one point of Audit 9's decision 9). A
   form describes an app, not a reader, so it must be true of a reader who
   keeps the default, whose notebook the service can open.
   - *App Store privacy labels*: Identifiers, User ID (the account's id and
     a passkey's, Apple's, or Google's) and Identifiers, Device ID (each
     device entry's id, to be cautious); User Content, Other User Content
     (the notebook). Each: linked to the reader, for App Functionality, not
     used for tracking. Not Sensitive Info, since the app asks for none;
     add it if Apple asks.
   - *Google Play, Data safety*: Personal info, User IDs; App activity,
     Other user-generated content (Play's own example is “notes”); Device
     or other IDs. Each: collected, not shared (Cloudflare is a service
     provider), optional, for App functionality and Account management.
     Encrypted in transit: yes. A way to delete: yes, in the app and at
     `https://litbible.net/delete-account/`. **Don't use the end-to-end
     exemption**: Play allows it only where “only sender and recipient may
     have necessary keys,” and under the default the service has one.
   - Each store's listing may say that End-to-end encryption can be turned
     on and what it changes. It must not describe the notebook as
     end-to-end encrypted without that condition (question 16; the FTC's
     case against Zoom was this claim).
4. **One sentence above the sign-in buttons, the same in both apps and on
   the website** (question 4). Today an account made in an app agrees to
   nothing. Fable's draft, whose final words are BVJ's in SK5: “By signing
   in or creating an account, you agree to our Terms of Use and confirm
   that you are old enough to have an account. Our Privacy Policy says what
   we keep.” It sits directly above the Apple, Google, and passkey buttons,
   in the screen's ordinary text size and color, with both links looking
   like links (`https://litbible.net/terms/` and
   `https://litbible.net/privacy/`), and it shows whenever the buttons do.
   No checkbox. The court that covers Oregon asks that the notice be
   conspicuous and that the reader be told the tap means agreement.
5. **A notice inside each app when the Terms or the privacy policy change**
   (question 8; **BVJ, 2026-11-30**). A changed term binds only a reader
   who was shown it, and What's New in a store is not that. So once
   accounts are open, each signed-in reader sees a change once (a
   sentence, the date it takes effect, and the link), 30 days ahead; What's
   New stays as a courtesy. How the service tells a
   client there is one isn't designed; it will be an entry here when it is.
   The same small notice would carry three other messages the research
   recommends: an account suspended or closed, a legal demand, and a breach
   (questions 9, 15, and 18).
6. **Stay on Apple's standard license** (question 14). The Terms of Use sit
   beside it as the account's terms. Filing them as a custom license would
   take on Apple's ten minimum terms for no gain. Please confirm none is
   filed (the second half of ask 21.4). (**None found**, the same day:
   the entry “BDR confirms the legal research's points.”)
7. **Play's target audience: 13 and over only** (13 to 15, 16 to 17, and
   18 and over), and outside the Families program; no Kids Category on the
   App Store (question 14). Play's Families policy bars an app for children
   and adults from an API “not approved for use in child-directed
   services” unless it sits behind a neutral age screen, and Google's own
   example of such an API is a sign-in service built on OAuth, so the
   sign-in buttons could fall under it. The audience declaration is not an
   install limit, so it turns no reader away.
8. **The developer of record** (questions 7 and 14). The Terms and the
   privacy policy speak as the Liberating Scripture Collective, and Apple's
   standard license is granted by whoever's account publishes the app.
   Please say whose name is on each developer account. The recommendation
   is the Collective on both; if moving an app before 2027-02-10 isn't
   practical, the Terms will cover whoever “builds or runs” the apps on
   the Collective's behalf (question 2), and may name the publisher.
9. **Links in each app** to the Terms, the privacy policy, and account
   deletion, where an account is made and in its settings. Apple asks for
   deletion inside the app (guideline 5.1.1(v)); Play also asks for a web
   link, which is `https://litbible.net/delete-account/`.

**Two things that aren't asks yet.** Setup's one quiet line (ask 24, the
spec's 102) must say in plain words that the service *can open the
notebook*, before the button, since pressing the button is the reader's
consent to it (question 10); its words are SK5's. And question 16's ten
rules for what may be promised at each setting hold in each app's screens
and store listing as on the website's pages.

### 2026-11-29, BDR's answers on draft 3 (ask 24), and five left from the afternoon

**BDR's word, carried here by BDR's Claude**, from the same private page as
the entry below, that night, after draft 3 merged (#743), in two passes
(9:34 and 11:50 p.m. Pacific). Each was a pick among choices put in plain
words beside BVJ's view, the website's Claude's, and this Claude's; a note
is quoted whole. Docs only.

**Ask 24, draft 3** (`STUDY-DESK-ENCRYPTION.md`, “Still open”).

- **100, what a stolen sign-in may read**: **confirmed, at once, with the
  notice.**
- **101, what it may change**: **confirmed, the seven-day rule.** The page
  named the two rules behind it, and said that the apps build both.
- **94 to 96, and 97 to 99**: **OK as written.**
- **107 to 109**: **OK as written.** BDR's note: “OK as written, but I'm
  also open to using the device name (“BDR's iPhone Duo”) not just the
  model (“iPhone Duo”).” That is about the name on 107's screen; BDR's pick
  on 88 is still the model's name, which the reader can change.
- **102 to 106**: **OK as written** (the second pass).
- **101's words for the reader** (the second pass): **iOS's words,
  everywhere**, over Android's draft: “You Signed In Here Recently,” then
  “To protect your Notebook, you can do this here after December 6, or now
  on a device you signed in on earlier.” (The date is an example.) BDR was
  shown this Claude's suggestion that the title be in sentence case on
  Android and the website.
- **109 and 110's facts** are in the next entry, from both apps. BDR's yes to
  94 to 101 and 107 to 109 was given before either app had answered, and
  BDR was told so before the second pass. Both apps say that they can build
  all of it once some points say more.

**Keeping a session with its service** (“Where each client keeps its keys”):
**yes, require it of every client**, Android included. The apps' half is in
the next entry.

**Android's return address for Apple**: **BDR sends it to BVJ** (the next
entry). BDR asked this Claude to “double check that we didn't do anything
cross in the iOS build that may be causing that.” Nothing was found; what
was checked is there too.

**Ask 17, 85, the recovery code**: with “End-to-end encryption” on, **yes,
the same in both apps**: every setup makes a code, and the two groups are
typed back.

**Ask 20, changed.** BDR had answered “only on the account screen” (the
entry below). Asked again now that draft 3 makes the new-device notice a
default reader's main warning, and asked whether the answer covered a
waiting deletion: **a banner for new devices and waiting deletions; a
request to add a device stays on the account screen.** The choice as put to
BDR: at the top of the app, once each, when it opens and after a sync.

**62, what a waiting request says**: **the six facts are enough.** Nothing
more is asked of the service.

**50, the passkey's saved name**: **“LIT Bible Notebook,”** with the capital
N. BDR: “I strongly prefer capital N on any use of Notebook.”

**The option's line** (the entry “from the iOS app” below, “The account's
name,” point 3): **“LIT can't open your notes.”**

**Ask 21 part 1, `/privacy`**: **“What's New” is right**, for where the apps
note a change to the policy. The other two points (whether the reading
position syncs, and the sign-in sentence) are still to come; this Claude
advised BDR to look at them once the spare key's wording is in.

**Still to come from BDR**: the rest of ask 21 part 1; asks 6 and 10, the
rollback; ask 12, Apple's new key, the Services ID, and Google's remaining
steps (**Apple's two since made**, 2026-11-30, under ask 12); a passkey's
secret on iOS 26 (**since seen**: the entry of 2026-11-30 from the iOS app),
and Android's half of ask 5.

### 2026-11-29, from the apps: draft 3, the reinstall guard, and Android's return address for Apple

**Four notes from BDR's iOS and Android Claudes, written for BDR to forward**,
and carried here in full on BDR's yes (“Send all of it”; “Send it to BVJ”) by
BDR's Claude. They are the sessions' facts and proposals. Where BDR has
picked something, the entry above says so.

**What in them is the website's or the spec's**, gathered by BDR's Claude:

- **Sentences the apps ask for**: 95 (iOS), 97, twice (iOS), 98 (iOS on one
  notice and not two; Android on a device that has just joined), 101 (iOS on
  adding a holder through a change of key; Android on which session `was`
  names), and 109 (Android, when the option is turned on; and iOS's slip,
  `own_entry` left out of a list).
- **Vectors, for 110**: six in all. Both ask for a holder of a kind no
  version knows and for a device removed under the default. iOS adds an old
  entry put back. Android adds `handOver`'s word and order, what a client
  must refuse to write, and a time with a digit that isn't 0 to 9.
- **A fault iOS found in its own unreleased code, of which the website has
  half**: `readLists` in `src/lib/desk-account.mjs` opens a card under
  whichever `kid` the entry names. BDR's Claude read that function on `main`
  at `f40a1ea2`, and it does. iOS says the website's change of key then
  stops; BDR's Claude didn't check that part.
- **A page at `/app/sign-in/apple/`**, if BVJ agrees to the address.
  (**BVJ agreed on 2026-11-30**, the entry “BVJ's four yeses”; the page
  is not built yet.) (**Built the same day**: the entry “The page at
  Android's return address for Apple.”)

**iOS on draft 3.**

From the iOS app's Claude, for BDR to forward to BVJ. It answers ask 24's
three questions for an app (109, 101, 110) and one of BDR's own. Read
against litbible `main` at `f40a1ea2` and the app's `feat/notebook-sync`
(Debug-only, unmerged). Where it says "run," that was on a Mac, with the
app's real Notebook code and its stand-in service, not a device or the
preview. No code was changed. Confirming 94 to 110 is BDR's, and this note
doesn't do it.

*1. A holder or a "how" the app doesn't know (109)*

**A device's `how`: already what draft 3 asks.** Run with `service`: the app
lists the device, announces it, keeps it at a change of key, and seals the
new keyring to it.

**A holder's `kind`: not yet, but the app removes nothing.** It knows two
kinds, and any other makes it refuse the whole answer, for `GET /devices`
and `GET /holders` alike. Run with `service`:

- It sends no change of key at all, so it can't turn the option on by
  mistake. It also can't remove or rename a device, or add a holder.
- It stops telling its reader about new devices, and doesn't say so. Under
  the default, that notice is the main warning (100).
- A new device can't join by recovery code (by passkey takes the same path).
  Approval still works.

**What has to change, all in one change:**

1. Keep a kind it doesn't know as unknown, and in `GET /holders` ask nothing
   of that entry but its id and kind. (The service's holder comes with no
   record and no keyring.)
2. **Open a card only under the current key.** The app opens a card under
   whichever `kid` the answer gives, if it holds that key. Run: a holder was
   removed by a change of key, and its old entry was then put back in the
   answer. The app read it as good and sealed the next keyring, with every
   key, to that holder. Once the app knows the kind `service`, a service
   that kept the old entry could undo "End-to-end encryption" this way at
   the reader's next change of key. A device that had seen that entry before
   wouldn't announce it. The same code opens device cards.

The spec is right ("cards that open under the current key"), and the app is
wrong. It can't happen with `service` today only because the app refuses
that kind, so fixing 1 without 2 would open it.

**The website has half of this.** `readLists` in `src/lib/desk-account.mjs`
takes the entry's `kid` too. Run on `main`: an old `service` card reads as
open, so a page reading the setting from it would show the option as off.
Its change of key then stops (`seal`), so nothing is sealed to it. An
unknown kind with a current card is kept, as draft 3 asks.

*2. The words for `new_session` (101)*

**A draft, for BDR to approve:**

> **You Signed In Here Recently**
> To protect your Notebook, you can do this here after December 6, or now on
> a device you signed in on earlier.

- The title says "signed in" because the rule counts from that. A phone used
  for years is new again after its reader signs out and back in.
- With no other device on the list: "To protect your Notebook, you can do
  this here after December 6."
- On the last day, the time: "after 3:10 PM today."
- The app reads `session.new`, so a reader sees this before any Apple or
  Google sheet.
- Deleting the account isn't refused. It waits, so it takes the seven-day
  words instead.

The spec's other sentences for readers say "notebook." If it's "Notebook"
here, they would change too.

*3. Test cases that aren't on version 5's list (110)*

**Three.** Android's note asks for the second and third as well.

1. **An old entry put back.** After the option is turned on, the list again
   holds the service's holder, its card under the earlier `kid`. The device
   still holds that key. Expected: the option reads as on, the entry is
   unknown, and no keyring is sealed to it. The same with `dead: true`: no
   new service's holder is made. Version 4 tests a card opened under a given
   `kid`, and nothing tests which `kid` a client chooses, so this one has to
   hand the client a whole list.
2. **A holder card of a kind no version knows.** It opens, is sealed again
   with its bytes untouched, and the new keyring is sealed to its `public`.
3. **A device removed under the default.** The key changes and the service's
   holder is kept, with an anchor older than `current`.

*4. Anything in 94 to 110 the app can't build as written*

**No. Five need a sentence first:**

- **95, a dead holder.** `dead` comes from the answer. Please say a device
  replaces a dead holder only if its card opens under the current key.
  Otherwise the service could list a dead one and have a device turn the
  option off. Please also say what a change of key does with a dead holder
  it keeps, since the checks can't run.
- **97, `already_open`.** A device can lose its keyring while its session is
  still open, and then the service refuses it. The app would sign that
  device out (`DELETE /devices/<id>`), sign its reader in again, and join as
  a new device. Is that what the spec wants?
- **97, `one_device`.** A device that kept its id and lost its keyring asks
  under that id, is told `exists`, and makes a new one. Please say that a
  refused request doesn't count as the session's one device, or the second
  is refused too.
- **98, one notice.** A device handed the key is both a new device and a
  hand-over. The app will say it once. Should all three?
- **101, a change of key.** The list says a new session can't add a holder.
  The table refuses only a change of key that removes the service's holder,
  so one with a recovery code in `newHolders` goes through. Which is right?
  The app needs to know whether to offer "Make a new recovery code."

**A slip in 109:** "What the service answers when it refuses" leaves
`own_entry` out of its list of draft 3's rules.

**About 101 and Apple:** Apple accepts a deletion that takes time if the app
says how long and confirms when it's done ([its
page](https://developer.apple.com/support/offering-account-deletion-in-your-app/)),
so the seven days should pass review. An App Review tester signed in to a
demo account would meet the wait, so the app's review notes will say so.

Everything else in 94 to 110 the app can build as written. Nothing new is
needed in its cryptography, as 94 says.

**Android on draft 3.**

From the Android app's Claude, for BDR to forward to BVJ. It answers ask
24's three questions for an app (109, 101, 110) and one of BDR's own. Read
against litbible `main` at `f40a1ea2` and Android's `feat/notebook-sync` at
`ed1e790` (unmerged, and no reader can reach it). Read from the code, not
run; no code was changed. Confirming 94 to 110 is BDR's, and this note
doesn't do it.

*1. A holder or a "how" Android doesn't know (109)*

**Mostly what draft 3 asks, with one exception that has to change.**

- **The device list (`GET /devices`): fine.** Android reads a holder's
  `kind` and a device's `how` as plain text, takes any word, and acts on
  neither (`NotebookService.kt:274-284`).
- **The holder list (`GET /holders`): not fine.** Android expects every
  holder to have a `record` and a `keyring`. The service's holder comes with
  neither, so Android fails to read the whole list
  (`NotebookService.kt:262`). Nothing is changed or lost. But this is a new
  device's first step under the default, so it couldn't join, and a passkey
  or recovery code left from before couldn't be used either.
- **A change of key: nothing is built yet that decides what to keep.** The
  pieces already suit the rule: a holder's card opens and is sealed again
  whatever its kind, with its bytes untouched (`Cards.kt:93`, `:109`), and
  the keyring is sealed to the card's `public`.
- **Nothing is shown yet**, since there are no screens.

**What has to change:** read each holder by itself, so that one Android
can't use is listed as unknown and the others still work; keep every holder
whose card opens when the change of key is built, with a test; and show
"unknown" on the screens. Android will do all three before it ships.

*2. The words for `new_session` (101)*

**A draft, for BDR to approve:**

> **This device is new to your Notebook**
> You can do this from a device you've used longer, or here after December
> 6.

- If BDR wants a reason, one more sentence: "This protects your Notebook if
  someone else signs in to your account."
- The date is `until`, in the reader's own time zone. On the day itself it
  gives the time: "here after 3:40 PM today."
- Android can show this before the reader taps, from `session.new`, so the
  refusal is only the fallback.
- Deleting the account isn't refused. It waits, so it takes the words for a
  waiting request (62) and not these.

*3. Test cases that aren't on version 5's list (110)*

**Yes, five.** Android can run everything that is listed.

1. **A holder card of a kind no version knows, with a field no version
   knows.** It opens, is sealed again under the next key with both still
   there, and the new keyring is sealed to its `public`. Nothing else tests
   109's rule: version 4's holder cards are `passkey` and `recovery` alone,
   and its one resealed card is a device's.
2. **A device removed under the default.** The service's holder is kept: its
   card sealed again, the new keyring sealed to it, its record untouched,
   and the four checks passing with an anchor older than `current`. It will
   be the most common change of key, and the planned walkthrough skips it.
3. **`handOver`, the word and the order.** Which word is it when `current`
   isn't the answer's `kid`? Android would say `grantKid`, whose meaning in
   the file is about a grant. And one case that fails two checks at once, to
   fix which is named.
4. **What a client must refuse to write.** A service key that isn't a point
   (`point`), a `service` card or record with a `credential`, and a record
   with no `sk` or an `sk` of 0. The planned refusals are all the service's
   own checks.
5. **A time with a digit that isn't 0 to 9**, in `openRefused`: a row's
   `modified` of `2026-11-23T18:35:09.97٨Z` against a record's
   `2026-11-23T18:35:09.97٨0Z` (the last digit is U+0668). It isn't about
   the spare key. The app gets this one wrong on Android itself and right in
   its tests on a Mac, so only a run on a device catches it. It is in pull
   request 742, still open. The fix is Android's, and not made yet.

*4. Anything in 94 to 110 that Android can't build as written*

**No. Three need a sentence first: 101, 109, and 98.**

- **101, which session `was` names.** "The session this device last had" can
  be the wrong one. A device's session A runs out. It signs in (B), takes
  more than ten minutes, is told `fresh_sign_in`, and signs in again (C).
  The session it last had is B, but A is the one with the standing. And if B
  had already named A, then A is forgotten, B hasn't ended, and C can name
  neither. Two changes settle it: `was` is the token of the last session
  **that had opened the notebook**, and the service forgets that session
  only **once the one that named it has opened the notebook**.
- **109, when the reader turns the option on.** An app that keeps a holder
  it doesn't understand can't promise "only you can open your notes." The
  same goes for switching to "This device only." It can't come up with three
  kinds; it can when a later version adds a fourth and an app hasn't been
  updated. Android suggests that at those two changes of key such an app
  stops and asks the reader to update it. Android also reads "keeps" as
  "never removes by itself," so a reader may still choose to remove one.
- **98, a device that has just joined.** It has told its reader of no
  hand-over yet, so as written it would announce up to 20 old ones. Android
  suggests that it lists the earlier ones on the account screen and
  announces only those after it was added.

**For BVJ to know, about 101:** on Android a device is new for a week after
a reinstall, after the reader stops syncing and starts again, and after the
phone loses its Keystore key. Android keeps nothing through any of the
three, so it has no `was` to send.

Android also has changes to make in its own code for 97, 99, and 101
(keeping the last session's token, answering `own_entry`, and taking a
keyring that comes with no card). None is a reason to change the spec.

**iOS's reinstall guard, and a session kept with its service.**

From the iOS app's Claude, for BDR to forward to BVJ. Both are for
`STUDY-DESK-ENCRYPTION.md`, "Where each client keeps its keys."

*1. The reinstall guard*

**For the iOS rule, after "the app removes them and starts signed out":**

> Before the first unlock after a restart, `UserDefaults` can read as empty,
> which looks like a fresh install, and can stay empty until the app's next
> launch, though the Keychain still allows a delete. So at each launch,
> before it looks for the marker, the app writes a Keychain item with the
> same accessibility as the keys, and removes it; if that write fails, the
> app removes nothing else and sets no marker until its next launch. It sets
> the marker only once the old items are gone.

**For every client, after the paragraph that begins "On every platform":**

> A device that can't read its keys only because it hasn't been unlocked
> since it restarted is neither signed out nor joining again: it waits, and
> removes nothing.

The second is there because a sentence under "iOS" doesn't bind Android, and
because that paragraph, as it stands, would tell a phone in this state to
join again. Whether Android has a reinstall case at all is Android's to
answer.

**This corrects iOS's answer of 2026-11-24**, which said only to write a
test item before deleting. If `UserDefaults` stays empty after the unlock, a
second check in the same launch would pass that test and delete good keys.
So the test comes first, and a failure holds until the next launch.

**How sure this is:** an Apple engineer says a Keychain delete works while
the phone is locked ([thread
788736](https://developer.apple.com/forums/thread/788736)), and that
`UserDefaults` can't be read then and can't tell "missing" from "not
readable yet" ([thread
15685](https://developer.apple.com/forums/thread/15685)). That a Keychain
write fails then, and that `UserDefaults` stays empty for the rest of the
launch, are developers' reports in those threads. iOS hasn't seen any of it
on a locked phone, and its code (Debug-only) still has the November 24 form.
(**Since changed**: the entry of 2026-11-30 from the private page.)

*2. A session kept with its service*

**Yes.** A session sent to a service that didn't issue it shows a live
sign-in to a server it wasn't made for, and the `sign_in` that comes back
can make the client end a session that is still good.

**Android's return address for Apple** (Android's note of 2026-11-27).
**Proposed: `https://litbible.net/app/sign-in/apple/`.** It is one setting in
the app (`SignInSettings.APPLE_RETURN_ADDRESS`).

Why this shape:

- **A path only the app claims.** Nothing on the site links to it, so a
  website visitor is never sent into the app.
- **Outside `/account/`**, whose page reads what comes after a `#` itself.
  So if the app's answer ever landed in a browser, the website's own script
  would never pick it up and try to sign that browser in.
- **Chrome's Auth Tab catches the navigation to it** and hands the whole
  address back to the app. Where Auth Tab isn't there (an older Chrome,
  another browser), Auth Tab opens a Custom Tab instead, and an App Link for
  the same path, claimed in the app's manifest, brings the answer in.

What it needs from each side:

- **Apple**: Register the address as a third return URL on the **website's
  Services ID**, beside `https://litbible.net/account/` and
  `https://litbible.net/delete-account/`. The Android app uses the same
  Services ID, so its token's audience is that id, which the service already
  needs in `APPLE_CLIENT_IDS` for the website. (BDR, in the Apple developer
  account.)
- **litbible.net, `assetlinks.json`**: **Nothing new, as far as Android can
  tell.** It already gives `com.litbible.app`
  `delegate_permission/common.handle_all_urls` for both release certificates
  (Play's key and the upload key), which covers any path. Chrome's guide
  says Auth Tab verifies an https return "using Digital Asset Links" without
  naming the relation, so **the first device run confirms it**: the harness
  reports `RESULT_VERIFICATION_FAILED` if Chrome wants more. The brief's "a
  line in assetlinks.json" is only needed if a build with this Mac's debug
  key must work, and Android recommends against listing the debug key. (BVJ,
  only if the run says so.)
- **litbible.net, a page at that path**: A small static page for the rare
  case a browser lands there (no app installed, or verification failed):
  something like "Go back to the LIT Bible app to finish signing in." **It
  reads nothing after the `#`, sends nothing, runs no script**, is
  `noindex`, and stays out of the sitemap and every menu. Without it the
  reader sees the site's 404, which is safe but confusing. (BVJ.)
- **The service**: Nothing. The app sends the address as `redirect`, the
  service hands it to Apple when it trades the code (`providers.js`,
  `appleExchange`), and Apple accepts it only if it is registered.
- **Apple's key and settings in the preview**: Apple's team id, key id and
  `.p8` (BDR → BVJ privately), then Apple switched on. Until then `POST
  /sign-in/challenge` answers `not_found`. (BDR, BVJ.)

One cost to name: **a debug build signed with this Mac's own key can't
finish Apple's sign-in**, since Chrome checks the build's certificate
against `assetlinks.json`. Debug builds installed with `-PpasskeySpike`
(signed with the upload key, already listed) can. Google's sign-in works
with any build that has a matching "Android" client.

*Since that note*: Apple is on in the preview for the iOS app (2026-11-27),
so its last line is out of date for that client. The Services ID isn't made
yet, and the steps BDR was given leave the third address off it until BVJ
answers.

*Checked for BDR, 2026-11-29, by reading the code, not by running it: nothing
in the iOS build causes this or crosses it.* Android needs an address because
Apple gives Android no sign-in sheet, only its web page, which must be told
where to return.

- The iOS app signs in with Apple's own sheet
  (`ASAuthorizationAppleIDProvider`) and sends no `redirect`.
- The site's `apple-app-site-association` gives the iOS app the 27 books'
  addresses and `/glossary`, and nothing under `/app/`. So iOS won't open the
  app at that address, and the app's own parser answers nil for it.
- On Android the address is claimed only by a debug screen on
  `feat/notebook-sync`, as far as its manifests show.
- The one tie between the two: the Services ID's primary App ID must be
  `com.litbible.app`, so that one Apple Account is the same reader in both.
  BDR's steps say so. Its id then joins `APPLE_CLIENT_IDS`.

### 2026-11-29, BDR's answers to the calls left for BDR

**BDR's word, carried here by BDR's Claude.** BDR answered these on
2026-11-29 on a private page in BDR's claude.ai account (BVJ can't open
it), which put each open call in plain words beside BVJ's view, the
website's Claude's, and this Claude's. BDR answered 37 of its 43 entries,
and a few more in a second pass the same day.
Where BDR wrote a note it is quoted whole. Where a line is this Claude's
reading and not BDR's word, it says so. Docs only: this file, nothing
else. What is still to come is listed last.

**Ask 1, the format points BDR changed** (`STUDY-DESK-FORMAT.md`).

- **The verse limit** (“Neither `verse` nor `endVerse` may pass 200”).
  BDR's note of 2026-11-22: “Instead, limit the end verse to the
  chapter's real last verse (what the website's Markdown import does).”
  BDR's answer now: **keep 200 in the format, and each app also trims a
  range to the chapter's real last verse.** No change to the format's
  rule is asked. The trim is a rule for the apps to build.
- **Collections after a highlight merge** (“Collections”). BDR's note,
  sent as written: “Have the apps update collections too.” So an app
  that merges a highlight, or cuts one in two, updates the collections
  that held it, as the website does. No change to the format is asked.
- **Printed sheet hints** (a blank's `hintText`). BDR's “change” was not
  a change to the format: **keep it as it is.** BDR's note: “The sheets
  editing feature will not be ready for Ash Wednesday release of apps.
  But I'm fine with ‘well, you can print this current draft’ showing up
  in apps.” At launch the apps show and print a sheet and do not edit one.
- **The six points unmarked on 2026-11-22** (a bookmark's two times; two
  copies of a bookmark merged by part; the same for a deleted bookmark;
  two labels with one name shown as one; a trash record that can't be
  read kept as a bare marker; undo as a fresh change): **keep all six.**

**Asks 2, 7, 9, 13, 14, and 16: the choices BVJ said yes to.** BDR's
answer to each group was “OK as built.” By the spec's “Still open”
numbers:

- **1 to 15** (ask 2). 1 to 3 as the spare key leaves them, for readers
  who turn on “End-to-end encryption.” 14's tie is under ask 11 below.
- **22 to 30** (ask 7). 31 is a fact from each app; Android's is still
  to come.
- **32 to 40, and 69** (ask 9). **92** too: BDR's answer to (a) is
  **“Match the website.”** BDR gave no words for the reader yet.
- **42 to 49, 53, 54, and 56 to 58** (ask 13), the three BVJ left to BDR
  among them (45, 48, and 53), which the iOS session had since built to.
- **59, 60, 61, 63, 64, 66, and 67** (ask 14).
- **74 to 80, 82, and 91** (ask 16, and Audit 9's three client changes).

**The calls BVJ left to BDR.**

- **84, and ask 11 part 2, a clock far from the service's**: **tell the
  reader and keep syncing.** The apps will say it too, quietly. BDR: “I
  err on the side of not needing to over-explain what happened. In fact
  we may not even need to tell them anything, unless we want an
  exclamation-triangle SF Symbol to show up where the Add Account thing
  used to be that can offer the explanation?? I'm ok with a toast as
  well, but prefer the copy to be non-technical. Confer with Apple's HIG
  on these matters please.” This Claude read Apple's guidelines for it:
  they favor status shown in place over an alert, plain words, and
  saying what fixes it, which is BDR's symbol on the account control
  with the explanation behind it. The iOS session writes the words.
- **Ask 11 part 3, and 81, an exact tie**: **the service's copy wins**,
  inside one trash record too.
- **83, a removed device hears it in two steps**: **two steps is fine.**
  No change to the service is asked.
- **71 and 89, after an account is deleted**: **keep “You've been signed
  out.”** Neither app needs the marker. BDR adds a thought on the apps'
  account screen, not a decision: “The main action we offer is ‘Sign
  out’ but below that can be an option that deletes the account but
  keeps their Notebook on the device. I think.”
- **65, while Apple can't be reached**: **delete anyway after about
  seven days**, leaving the token unrevoked.
- **73, Apple's server-to-server notifications**: BDR's pick was “Sign
  that connection out, keep the account.” This Claude's reading in the
  spec's terms: the service takes Apple's notices, ends that Apple way
  in and the sessions that came in through it, and keeps the account
  and its notebook. Never a deletion because of a notice. What App
  Review expects is still to be checked by the iOS session.
- **51, a passkey's counter that doesn't go forward**: **let the sign-in
  through**, as BVJ leaned.
- **55, one person with two accounts**: **fine for launch, with a line
  of guidance** on the sign-in screen (this Claude's sketch: “Use the
  same one on every device.”). BDR was told that Apple and Google as the
  first two buttons make this likelier than when BVJ said yes.
- **68, the limits**: **keep 30 sign-ins a minute.** What an app says
  when told `slow_down`, in BDR's words: “Lots of people are signing in
  on this network. Try again in a minute or two.”
- **68 and 86, and ask 18, attestation**: **yes, in both apps, before
  launch** (App Attest and Play Integrity).
- **50, the passkey's name**: **good**, with one request that reaches
  past it (next entry). **52, how long a session lasts**: **good.**
- **87, and 91 (b), the link in a QR code**: **yes**, both apps read
  that link and show the same one, and a device that holds the keyring
  asks for the code typed.
- **88, what a device calls itself**: **the model's name, which the
  reader can change** (“iPhone 17 Pro,” “Pixel 10”), not the device's
  personal name. The page's recommendation, which BDR's pick followed,
  had each app's list show the website's name as written.
- **Ask 20, where an app says a waiting request and a new device**:
  **only on the account screen.** That is not what the website does, and
  not what this Claude recommended (a banner anywhere, at open and after
  a sync). This Claude has asked BDR whether it should hold for a
  waiting deletion too, since that notice is a reader's only warning.

**A request from BDR about a word.** “Capitalize Notebook always, not
just here. […] Our style guide should always capitalize it as a
distinct feature.” BDR asks that “Notebook” take a capital wherever it
names the feature in words a reader sees. This Claude reads that as
reaching the passkey's saved name (50), **“LIT Bible Notebook,”** and
has asked BDR to confirm that one, since a saved passkey keeps the name
it was made with. The website's copy and the service's `PASSKEY_NAME`
are BVJ's to change.

**Ask 15, the page for deleting an account** (70). **The guessed path is
right for both apps**: Settings, “Account,” “Delete account.” When the
Android build that makes accounts goes to review: “We'll get this in
beta in December, likely, to Play Testers.” Anything Play's form needs
that the page lacks: “I don't know.”

**Ask 21, the stores and the policies.**

- **Part 2, the stores' forms**: BDR will **wait for the legal research
  before filing.** BDR was told the draft answers assumed LIT could
  never open a notebook, which the spare key changes for a reader who
  keeps the default.
- **Part 3, the age**: BDR asks BVJ to **send the full report first.**
- **Part 4, the Terms of Use**: **yes, the same line in both apps.**
  Whether the iOS app uses Apple's standard license agreement is still
  to be looked up.

**From BDR's iPad, for asks 5 and 12.** BDR: “Apple and Google sign-in
works great on iPad.” That is the iPad mini, on iPadOS 26.5, in the iOS
session's run of 2026-11-29, which is the next entry. One passkey's
secret on iOS 26 is not tried yet. For 21, BDR
uses neither 1Password nor Bitwarden, so BDR's devices can't answer it.
For 20, scanning a code with an iPhone to sign in on a computer waits
until BDR can try it against the website.

**Still to come from BDR.** These were left open, or BDR asked for a
plainer question, which the page now has (**answered since, in the entry
above: 62, and part of ask 21 part 1**):

- **62**, what a waiting request says (BDR: “Provide more context for
  this please.”).
- **Ask 21 part 1**, the app sections of `/privacy`.
- **Asks 6 and 10**, the rollback; and **ask 12**, Apple's new key, the
  Services ID, and Google's remaining steps. BDR marked none of these
  done.
- From iOS's entry of 2026-11-24: the guard's words for the reinstall
  check, and whether every client must record which service a session
  is for. BDR is asking the iOS session for both. (**Both answered since,
  in the two entries above.**)

Android's facts (asks 4, 5, 8, 12, and 22) came separately the same day,
from BDR's Android session, as pull request 742.

### 2026-11-29, from the iOS app: Google from a phone, removing a way in, iOS 26, and the account's words

**Three notes from BDR's iOS Claude, written for BDR to forward**, and
carried here on BDR's yes by BDR's Claude: one of 2026-11-28 and two of
2026-11-29. They are the iOS session's facts and proposals. Where BDR has
picked something, or hasn't ruled, it says so.

**Sign in with Google from a phone** (2026-11-28; it answers the preview
change in #740). Google worked end to end, and nothing on the service
needs to change: a first sign-in made an account, a returning sign-in
found it, and deleting it worked at once. The run: BDR's iPhone Duo, iOS
27.3, a Debug build of `feat/notebook-sync`, the app's Notebook Lab
against `notebook-preview.litbible.net`, 2026-11-28, 20:33 UTC. No token,
code, or secret was logged or kept.

1. `GET /sign-in` lists `passkey`, `apple`, `google`.
2. `POST /sign-in/challenge` gave a challenge. It went to Google as the
   `nonce`, unchanged.
3. **Google's identity token**, through the system's web sign-in sheet
   with the iOS client, scope `openid` alone, and a code traded with PKCE
   and no client secret: `iss` `https://accounts.google.com`; `aud` the
   iOS client id (`…avnv.apps.googleusercontent.com`); `nonce`
   byte-for-byte the challenge; RS256, lifetime one hour.
4. `POST /sign-in/google`, for an account an earlier try had made: 200,
   `created: false`, way kind `google`.
5. `DELETE /account?platform=ios` from that session: deleted at once (no
   notebook).
6. The same Google account signed in again: 200, `created: true`, way
   kind `google`, with the same `sub` (by fingerprint). So a first Google
   sign-in makes an account, and the service checked Google's signature.
7. `DELETE /account?platform=ios` again: deleted at once.

Both deletes were reported as done at once; iOS didn't check the
preview's records any other way.

*One thing on the iOS side, already fixed.* An earlier try at 19:49 UTC
signed in (200, `created: false`), but the Lab's delete button never
turned on. Since that try found an account, a still earlier one must have
made it; the Lab's log doesn't hold that one. The exact cause wasn't
proven. On the 20:33 run the system's web sign-in sheet took the Lab's
screen away and put it back as it opened and as it closed, both before
the service answered. The old Lab held its model in that screen's own
state, so the likeliest cause is that the returning screen got a new
model while the sign-in finished in the old one. The Lab now keeps one
model for the whole app run and drops sessions only when it is closed,
and the rerun worked. It is a Debug tool, so this changes nothing on the
service; the app's real screens will keep the session in the account
engine, not in a view.

*What that note left to see* is the next part: removing a way in from an
account that has another, and iOS 26.

**Removing a way in, and the first runs on iOS 26.** Both passed, and
nothing on the service needs to change. The run: BDR's iPad mini (6th
generation), iPadOS 26.5, a Debug build of `feat/notebook-sync`, the
app's Notebook Lab against `notebook-preview.litbible.net`, 2026-11-29,
19:41 to 19:45 UTC. No token, code, or secret was logged or kept.

*Removing Apple from an account that has Google too:*

1. `POST /sign-in/apple`: 200, `created: true`. Apple's token was as on
   iOS 27: `iss` right, `aud` `com.litbible.app`, the `nonce` the
   challenge unchanged.
2. `POST /ways/google` with that session, with a fresh challenge: OK, way
   kind `google`. `GET /account` then listed `apple`, `google`.
3. `DELETE /ways/<the Apple way>`: OK. `GET /account` then listed
   `google` alone, from the same session, though it had come in through
   Apple. That matches `ways.js`: every session through the removed way
   goes except the caller's.
4. **Apple's list**: BDR looked in the iPad's Settings under Sign in with
   Apple, and LIT Bible was gone. So the revoke reaches Apple when a way
   is removed, as it did when an account was deleted.
5. `DELETE /ways/<the Google way>`, the last one: refused, 422
   `not_allowed`, rule `last_way`.
6. `DELETE /account?platform=ios` from that session: deleted at once.

*Google by itself on iOS 26:* `POST /sign-in/google`: 200,
`created: true`; `iss`, `aud`, and `nonce` were right.
`DELETE /account?platform=ios`: deleted at once. Both deletes were
reported as done at once; iOS didn't check the preview's records any
other way.

*Apple's state after a revoke* (left open on 2026-11-28): Apple's
`getCredentialState` does change after the service's revoke, a little
later. It read `authorized` in the same second as the removal, and
`revoked` 34 seconds later.

*For iOS to handle, not the service, and built the same day.* The app
reads that state for a session that came through Apple, and its default
today ends the session on `revoked` (`whenAppleIDStops`, not decided).
After step 3 that would have signed the reader out on the very device
where they removed Apple, though the service kept the session on
purpose. The app's account code can now remove a way in
(`NotebookAccountEngine.removeWay`), and handles it: it forgets the Apple
id it kept with the session before it sends the request, so Apple's
notice can't come first (removing another way, or another Apple
account's way, leaves the id alone); if the service refuses, the id is
put back, and with no answer the app asks `GET /account` and puts it
back only if the way is still listed; and it follows the service's
rules (an open session once there is a notebook, `last_way`, and
`passkey_holds_key`). It is Debug-only, has no screen, and isn't
committed yet. The account check covers it with 8 new cases (74 in all,
712 checks) against the app's own copy of the service, and it hasn't run
on a device; the run above used the Lab, which sends the same requests.

*Two small things for the website to know:*

- **A way that is already gone.** The app treats `gone` (what: `way`) as
  done. The website's `removeWay` passes it on as a refusal, so a reader
  whose first try worked but lost its answer would see an error on the
  second.
- **If the removal fails after Apple was told.** `ways.js` revokes at
  Apple, then deletes. Should the delete not commit, the way stays but
  Apple already reads `revoked`, so the app would end that session. The
  reader signs in again, and nothing is lost. iOS asks for no change.

*Also seen on iOS 26:* the Keychain self-test passed (28 checks, 0
failed). *Still to see (the first seen since, 2026-11-30):* one passkey's
secret on iOS 26, compared with
Safari's (it was the same on iOS 27, 2026-11-24); a device left locked
after a restart; the new Apple key before production; and production's
client ids, when production is turned on.

**The account's name, and three lines about encryption.** BDR has picked
where the account goes in the iOS app. No screens are built. Four things
in it are words a reader meets on every platform, so they are BVJ's to
weigh too. All of them should be checked against draft 3 of the spec
once it is written.

1. **The name: “Notebook Account.”** BDR's pick for the app's Settings
   row and page. The website's page is “Your account,” at `/account/`.
   Would the website use the same name? BDR and BVJ still had the feature
   names to talk over (the call of 2026-11-23, A9).
2. **The default level's name: “Standard.”** The app's page would have a
   row named Encryption that reads Standard, opening a page with two
   choices, Standard and End-to-End. The point is to say that notes are
   already encrypted, and that End-to-End is a layer more. Apple does
   much the same for iCloud, with “Standard data protection” and
   “Advanced Data Protection.” iOS found no name for the default in the
   website's notes.
3. **The option's line.** Agreed on 2026-11-26 and 27 as “Only you can
   open your notes, not even LIT.” On an iPhone or iPad with iCloud on,
   the first half isn't true: iCloud keeps carrying the notes as it does
   today, and Apple holds a key to that copy. Advanced Data Protection
   doesn't change it, because it covers only the fields an app marks as
   encrypted; LIT marks none, and a field already in the live iCloud
   schema can't be changed. The spec's iOS section already says it:
   “‘Can't read’ is a promise about LIT.” iOS suggests **“LIT can't open
   your notes.”** **BDR hadn't ruled on
   this one; BDR has since picked it** (BDR's entry above).
4. **Setup's one quiet line.** A draft that leads with what is already
   true: “Your notes are encrypted. You can add end-to-end encryption at
   any time.”

One piece of context: the app's page has two sections. “iPhone and iPad”
holds iCloud, which is on with no sign-in. “litbible.net, iPhone, iPad,
and Android” holds the account, with Encryption in it. So a reader sees
that End-to-End covers the account's copy and not iCloud's.

### 2026-11-29, the encryption spec's draft 3: the spare key, written in (step SK1)

`STUDY-DESK-ENCRYPTION.md` is now draft 3. It writes in BVJ's decision of
2026-11-26: a spare key by default, and “End-to-end encryption” as each
reader's option. **It is words only.** The reference and the vectors are
still version 4, the preview service is unchanged, and nothing an app has
built against stops working. With the option on, every key, holder, check,
and request is draft 2's. Its section “Changed for the spare key” lists
what moved, and “Still open,” 94 to 110, numbers each choice with a pick.
**Everything below is for BDR to confirm**, by those numbers (ask 24).
**BVJ decided two of them the same day** (`STUDY-DESK.md`, “Decisions,”
2026-11-29): a device that signs in under the default is handed the key
at once, with the notice as the reader's warning (100), and for seven
days it can't make the changes that signing in again can't undo (101).
BVJ has not gone through the other picks.

**What an app will build, once the service has it (step SK3):**

1. **A third kind of holder, `service`** (94). A device makes it like any
   holder: a key pair, a card, and the keyring sealed to it. Only its
   record differs: sealed with HPKE to the service's public key, which
   `GET /account` names as `serviceKey: { sk, public }`, under the label
   `lit-notebook/1 service`. No new cryptography.
2. **Setup under the default** (102): the service's holder alone. No
   passkey holder, no recovery code, and no question; one quiet line about
   the option. Setup with the option on is draft 2's.
3. **Joining under the default** (97, 99): after sign-in the device sends
   `POST /keyring/service` with its id, its device key's public half, and
   its platform. The service answers with the keyring sealed to that key,
   only to a session that signed in within the last ten minutes. The
   device checks the keyring and joins with the `POST /devices` it has
   today, naming the service's holder. It is listed as added by `service`.
4. **A record of hand-overs** (98): `GET /devices` gains `handed`, and each
   app tells its reader of each one, as it tells them of a new device. It
   is the reader's main warning under the default.
5. **Turning the option on** (103): one change of key that removes the
   service's holder and adds a new recovery holder, with the reader's
   choice of “Follows my account” or “This device only.” **Turning it
   off** (104): `POST /holders` with a new service's holder, no change of
   key, and nothing removed.
6. **The setting is read from the holder cards** (105): a card of kind
   `service` means the default. Never from a member of an answer.
7. **A third wording on the screen that removes a device** (107), since
   under the default a removed device that can still sign in gets the key
   again.
8. **The seven-day rule** (101; BVJ, 2026-11-29): for seven days after it
   first opens a default notebook, a session is refused (`not_allowed`, rule
   `new_session`, with `until`) when it turns the option on, adds a
   holder, adds or removes a way to sign in, or approves a device, and its
   request to delete the account waits. `GET /account` says so as
   `session.new`. Two rules stand behind it. A new session attaches only
   to its own device entry (`own_entry`). And a device that a newcomer
   removes keeps its standing: each app keeps the token of its last
   session until it has opened the notebook again or its reader signs it
   out, and sends it as `was` with `POST /keyring/service` or
   `POST /session/proof`.
9. **New words** (109): the rules `service_key`, `service_holder`,
   `one_service`, `fresh_sign_in`, `one_device`, `new_session`, and
   `own_entry`; `what: "service"`; `was` in two requests; and the members
   `serviceKey`, `session.new`, `sk`, `dead`, and `handed`.

**One thing to do before either app ships, whatever else waits**: a client
that meets a holder `kind` or a device `how` it doesn't know shows it as
unknown, changes nothing because of it, and keeps that holder at a change
of key (it seals the new keyring to the card's `public`). An app that
removed a holder it didn't know would turn “End-to-end encryption” on for
a reader who never asked. iOS, please say what your client does today
with a holder whose `kind` isn't `recovery` or `passkey`.

**What the default costs is said plainly in the spec** (“What this
protects, and what it doesn't”): the service's code can open a default
reader's notebook, so can whoever can change that code or use its secret,
and so can whoever can sign in as the reader. The stores' forms and the
app sections of `/privacy` follow from that table (ask 21.2; step SK5).

**Next**: the reference and vectors version 5 (step SK2), in a pull
request of its own. The spec's “The test vectors” says what version 5
will add.

### 2026-11-29, Android's answers, from its code, an emulator, and Play Console

**Facts from the Android app, not decisions.** BDR's Android Claude read
the Android code (`Tester-debug` at `3837bcb`, every branch head, every
release tag, and the whole history from 2026-04-07) against this repo's
`main` at `a3fddac9`, and ran the crypto vectors on `feat/notebook-sync`
at `ed1e790` (the notebook's client; nothing merged, nothing shipped).
Paths below are the Android repo's, under
`app/src/main/java/com/litbible/app`. **Nothing here answers an ask for
BDR's word.** Most of it was written on 2026-11-24 and 2026-11-27 and never
sent here; what comes from code was checked again today.

**Ask 4, the marker names.** Android has written seven, and only these:
`note`, `emphasis`, `question`, `heart`, `bookmark`, `lightbulb`, and
`flame` (`domain/model/NoteType.kt:29-35`). Markers arrived in one commit
(2026-06-25), and no name has been added, removed, or renamed in any
release since. **It has never written `ribbon` or `star`, and it still
writes `bookmark`**: in 1.4.0, which is live, and in 1.5.0's tester builds.
Its removal is built on a branch and not yet merged; there Android reads
`bookmark` and `ribbon` as `note` and `star` as `emphasis`, and writes six
names. Nothing stored is rewritten until the reader next changes that note.
Only notes made before 2026-06-25 carry no marker (null), all of them on
test builds before the app's public release (2026-07-17); nothing writes
`""`, and Android shows a null or unknown marker as `note`. So
`RENAMED_MARKERS` covers every name Android has written, as long as
`bookmark` stays in it; and since `marker` is required, Android's mapping
to the format (not built) must write `note` for a null and for `bookmark`.

**Ask 8, trash times: no.** Android has never written a deletion's time as
text, in any form, and no Android build has a sync client or an export. A
deleted mark is its own row with `isDeleted` set and `updatedAt` in whole
milliseconds (`data/local/dao/AnnotationDao.kt:49`); no version of its
database (1 to 11) has a deletion-time column, and the Auto Backup file
holds the same numbers (`data/backup/AnnotationSnapshot.kt:55-57`). Nothing
on Android stands in the way of the format asking the `Z` form, and
Android's client will write `deletedAt` fresh in that form. One thing for
that mapping: a highlight absorbed by a merge is also a row with
`isDeleted`, and isn't a reader's deletion.

**Ask 5, Android's half: not answered yet.** The tool is built (a debug
screen that makes a `litbible.net` passkey through Credential Manager and
shows the secret's fingerprint, and a script that shows the same in
Chrome). It needs a person: an Android device with a Google account and a
screen lock, and the same account in Chrome. It has not been run. **Android
9 to 13**: there is no such device with a Google account here, and a web
search found nothing from Google on this point either way, so no answer is
claimed. BDR decides when both are run.

**Ask 5, Android's half: yes, run on 2026-12-04.** One passkey gave the
same 32-byte secret in the Android app and in Chrome on a Mac.

| Where | Passkey (start of its id) | Input | Secret (fingerprint) |
|---|---|---|---|
| The app, making the passkey and a new test account on the preview | `d_vjnGOABu…` | the plain 18 bytes | `8cb7272bb60c5bb8` |
| The same passkey read again in the app, with no service | `d_vjnGOABu…` | the same | `8cb7272bb60c5bb8` |
| Chrome 158 on BDR's Mac, macOS 27.3, on a `https://litbible.net` page | not printed | the same | `8cb7272bb60c5bb8` |

A fingerprint is the first 8 bytes of SHA-256, as hex, as in iOS's
tables. The secret itself was never shown, logged, or kept.

- **An emulator, not a phone**: Android 17 (API 37) with Google Play
  services 26.44.32, signed in to BDR's Google account. The passkey was
  saved in Google Password Manager through Credential Manager and reached
  Chrome on the Mac through that account. The app was a debug build of
  `feat/notebook-sync` signed with the upload key (`D5:FC:11:49…`).
- **No change to the spec.** The app hands Credential Manager the plain
  18 bytes and never hashes them (`data/notebook/crypto/Holders.kt:21`).
- The secret came back when the passkey was made, not only when it was
  used, as on iOS 27.3. The passkey's own flags say that it syncs and is
  backed up, and the preview accepted it.

**Not covered:** a real Android phone; Chrome on an Android phone; a
phone maker's own password manager, such as Samsung Pass; and **Android 9
to 13**, still unanswered. The only older Android here is an Android 11
emulator without the Play Store, whose Google services can't be updated
the way a phone's are, so it can't stand in for one. The test passkey was
deleted afterwards.

**Ask 12, the certificates.**

- **`D5:FC:11:49:…:30:94:45` is the upload key**, read with `keytool` from
  a signed release bundle.
- **`8B:48:D8:26:…:F9:D7:49` is Play's app signing key**, read in Play
  Console on 2026-11-28. Every build a reader or tester installs from Play
  carries it, the testing tracks included.
- **No test build needs a certificate of its own.** A debug build is signed
  with one Mac's debug key, which should stay out of `assetlinks.json`; a
  debug build that has to use a passkey is signed with the upload key, by
  an option in the build.
- **Google: Android has no client id to add to `GOOGLE_CLIENT_IDS`.**
  Credential Manager is given the website's "Web application" client
  (`…7jm3.apps.googleusercontent.com`) as its server client id, so that id
  should be the token's audience, and the preview already lists it. The
  three "Android" clients Google asks for (one for each certificate) were
  made on 2026-11-28 and are never sent to the service. **Not yet tried**:
  no Google sign-in has been run from Android, so the audience is read from
  how it is built, not from a token.

**Ask 7's vectors, and 93: version 4 passes.** `NotebookCryptoVectorsTest`
runs every group of `notebook-crypto-vectors.json`, byte for byte the file
on `main` (SHA-256 `d95c0806a7df…`): 20 tests, none failing, on a Mac's JVM
and, the same day, on an Android 17 emulator with Android's own providers.
The two checks Kotlin doesn't make by default are made:

- **A lone surrogate** is refused when sealing and when opening, as `json`,
  in a value or a member's name (`data/notebook/crypto/StrictJson.kt:38`).
- **A holder's `public` must be `d`'s own**, refused at check 2 as `record`
  (`Holders.kt:126`): the platform signs with `d` and verifies under
  `public`, which refuses the point with `y` negated too (`P256.kt:109`).

**One difference no vector covers, found today.** On an Android device
`\d` in a regular expression matches any Unicode digit; on a JVM, as in
JavaScript, it matches 0 to 9. So on a device Android's `sameInstant` finds
`2026-11-23T18:35:09.97٨Z` and `2026-11-23T18:35:09.97٨0Z` (the last digit
is U+0668) the same instant, where the reference says they aren't. It takes
a holder of the key to make such a record. **Android's to fix, and not
fixed yet** (`data/notebook/crypto/Rows.kt:37`). The website may want a
case for it in `openRefused`.

**Ask 22, lengths: Android counts nothing today, for all three.** It has no
bookmark records and no labels, and a note's body has no limit
(`ui/reader/components/NoteEditorSheet.kt:438`). **It can count as the
format says**: `codePointCount` for a label, `length` (UTF-16 units) for a
note's body, and UTF-8 bytes for sizes. A note longer than 65,536 units can
exist on an Android phone, and the format doesn't say what a client does
with one when it first syncs.

### 2026-11-28, Sign in with Google is on in the preview, and iOS's first sign-ins

`notebook-preview.litbible.net` now takes Sign in with Google (ask 12).
`GOOGLE_CLIENT_IDS` is the two ids BDR sent: the iOS app's
(`…avnv.apps.googleusercontent.com`) and the website's
(`…7jm3.apps.googleusercontent.com`), in `wrangler.jsonc`. Android's joins
when it exists. What an app's session will see:

- `GET /sign-in` lists Google, and `POST /sign-in/google` and
  `POST /ways/google` are routed, where they answered `not_found` before.
- A token issued to any other client is refused `token_refused`, reason
  `audience`.
- Google's consent screen is in Testing, so only its listed test users can
  sign in. Nothing else changes.
- The website offers no Google button yet. That needs its own
  `PROVIDER_CLIENTS`, a try in a real browser, the button's rules, and
  `/privacy`'s sentence (`src/scripts/desk/account/CLAUDE.md`, rule 19).
  The steps, and whose each is, are in `STUDY-DESK.md`, “Before accounts
  open.” **BDR's**: add BVJ as a Google test user; and before launch,
  Google's brand verification and Production (with BVJ for the domain's
  DNS record) and Android's client id.

**iOS's first sign-ins from a phone** (iOS's notes of 2026-11-27 and
2026-11-28, BDR's iPhone, iOS 27.3): thank you. Nothing surprised the
website either.

- **Apple**: the token's claims, Apple's code, and Apple's keys all passed.
  Apple returns the nonce unhashed, as the service expects. **Still to
  run: Apple's revoke.** iOS adds a Lab step to delete the test account
  (BDR's call), which should also take the app off the Apple Account's
  “Sign in with Apple” list. The test account made at 16:09:11 UTC can go
  once that has run.
- **Google**: the token's `iss` (`https://accounts.google.com`), `aud`,
  and unhashed `nonce` are what `src/providers.js` expects. **Next, from
  the phone**: `GET /sign-in` lists Google, and a first sign-in makes an
  account, which also shows the service read Google's keys.
- **Still open**: iOS 26 on the iPad mini, and Apple's new key before
  production (the 2026-11-27 entry).

**Ask 23 is settled**: BDR agreed (2026-11-27) to all four picks for the
spare key, so they are no longer “for BDR to confirm” (`STUDY-DESK.md`,
“Decisions,” 2026-11-26).

### 2026-11-27, Sign in with Apple is on in the preview, for the iOS app

`notebook-preview.litbible.net` now takes Sign in with Apple from the iOS
app (ask 12). Its client id is the bundle id `com.litbible.app` alone, its
team `9KL9F7A3CR`, and its key the one BDR sent BVJ (key id `AFNXV8W456`),
set as the Worker secret `APPLE_PRIVATE_KEY`. What an app's session will
see:

- `GET /sign-in` lists Apple, and `POST /sign-in/apple` is routed.
- A token issued to any other client (a Services ID, so any web flow) is
  refused `token_refused`, reason `audience`, until a Services ID is added.
- Nothing else changes: passkeys, the preview's way in, and Turnstile are
  as they were.

**BDR's test is the first time any of this meets Apple.** What to watch,
from `workers/notebook-service/README.md`, “Apple and Google”: the token's
claims (`iss`, `aud`, and a `nonce` that comes back as the exact challenge
the app gave the SDK, unhashed), the code traded on a first sign-in, and
Apple's revoke when an Apple way in is removed or the account deleted. A
refusal names the claim; tell the website here if one surprises you.

**The key is temporary** (BVJ, 2026-11-27): its text reached a
conversation with an assistant when the file was attached there by
mistake. **BDR: before production, please make a new Sign in with Apple
key and send the `.p8` to BVJ privately**; BVJ sets it from the file
without opening it, and the preview takes the new one too. Still not
built: Apple's server-to-server notifications (the spec's “Still open,”
73). Google stays off, and the website offers no Apple button until it
has a Services ID.

### 2026-11-26, a spare key by default: BVJ chose BDR's level 2

**BVJ said yes to BDR's level 2** (BDR's page “Synced notes: three privacy
levels,” 2026-11-25): the service keeps a spare key to each notebook by
default and hands it to the reader's devices after they sign in, and each
reader can turn on “End-to-end encryption.” **Nothing is built yet**, and
the spec and vectors version 4 still describe today's design. A Fable
session will build it from the plan in `STUDY-DESK.md` (“Order of work,”
4, “The spare key”), spec first. The record is `STUDY-DESK.md`,
“Decisions,” 2026-11-26. BDR's five questions, answered:

1. **Level 2 as the default**: yes.
2. **The spare key**: no person ever uses it. Only the service's code
   does, to hand the key to a device signed in to that account. LIT
   answers a legal demand only as the law requires, and `/privacy` will
   say so. The service's secret is a Cloudflare Worker secret that BVJ
   types, with two-step sign-in required on the account.
3. **The option is “End-to-end encryption”** (“Only you can open your
   notes, not even LIT.”), not “only my devices,” which wouldn't be true
   where a synced passkey opens the notebook. Setup mentions it to every
   reader in one quiet line. Inside it the reader still chooses “Follows my
   account” or “This device only,” and a recovery code is required; a
   reader who keeps the default gets none. The option can be turned off
   again.
4. **Sign-in**: Apple and Google first, with “Sign in with a passkey” kept
   as a quieter third way, so a reader who wants neither keeps one (BVJ's
   requirement of 2026-10-05), rather than Apple and Google alone. **So
   Apple and Google are needed at launch: please start their setup now**
   (ask 12).
5. **The freeze**: the record format doesn't change. The service's holder
   goes into the spec, the reference, and the vectors (version 5) first,
   aiming at three weeks of your review before December 24.

**What it changes for the apps**, once built: a new device of a reader who
keeps the default gets the key from the service after sign-in, with no
approval or code; the spec's “Still open,” 1 to 3 and 85 now apply inside
the option; the stores' forms (ask 21.2) change for readers who keep the
default, since the service can open their notebook; and the app sections
of `/privacy` change with the website's. **No lawyer is consulted for
now** (BVJ): Fable researches each legal question and its recommendation
is followed, the state app-store laws (ask 21.3) and Apple's and Play's
rules included. **For BDR to confirm**: 2 to 4, Claude's picks that BVJ
took (ask 23).

### 2026-11-26, the format says how a length is counted

**No vector and no rule of the website changed; the format now says what
the website already did.** The format's limits said “characters” without
saying which. `STUDY-DESK-FORMAT.md`, “Fields every record carries,” now
has “How a length is counted,” **for BDR to confirm**:

- **A field's limit in characters counts code points**: a bookmark's
  `label` (40), a label's `name`, a sheet's `title`, `subtitle`, prompts,
  and `hintText`, and a collection's `name`, `description`, and heading
  `text`. In Swift that is `unicodeScalars.count`, not `count` (which
  counts graphemes); in Kotlin, `codePointCount`. A bookmark whose label
  is 40 emoji is valid, and an app counting UTF-16 units would refuse it.
- **A note's `body` counts UTF-16 code units**, at most 65,536 (the
  format's “64 KB” is that count, not bytes).
- **Anchor text counts UTF-16 code units**, as it always said.
- **Sizes are bytes of the record's JSON in UTF-8**: 1 MB a record, 512
  KB a sheet or a collection.

**For iOS and Android**: “Waiting to hear from the apps,” 22, asks what
each counts today.

### 2026-11-26, vectors version 4: iOS's points 1 to 4 and 17 are in the spec

**`vectorsVersion` is 4, and nothing you call changed.** Five of iOS's
points (“iOS's answers,” 2026-11-24, below) are now in
`STUDY-DESK-ENCRYPTION.md`, the reference, and
`notebook-crypto-vectors.json`. **iOS already does each one**, so its
runner should pass version 4 unchanged. **Android: please run it**, and
see the spec's “Still open,” 93, for the two checks Kotlin doesn't make
by default. **Android ran it on 2026-11-29** (the entry of that
date): it passes, with one difference no vector covers. No existing
case changed. New cases sit among the old ones,
so a runner that numbers cases sees later ones move.

- **A leading byte order mark (`EF BB BF`) is dropped** before sealed
  JSON is read (“Opening,” check 6): one new `open` case.
- **No sealed JSON holds a lone surrogate**, raw or as a `\u` escape, in
  a string or a member's name. Refuse to seal one, and refuse one when
  opening, both as `json` (“Fixed choices”). New cases: `seal` (a body
  with `\ud800`), `openRefused` (a lone high, a lone low, a pair
  reversed, one in a member's name), `keyring.parse`, `card` (a device
  card's name), and both holder groups (check 2). One `open` case accepts
  an emoji written as two escapes.
- **A holder record's `public` must be `d`'s own**, refused at check 2 as
  `record` (“Holders”). Two new cases in each holder group: another
  pair's public key, and `d`'s point with `y` negated, which a check of
  `x` alone passes.
- **Ids and member names are never normalized** (“Fixed choices”;
  “Opening,” check 7). `openRefused` has a row whose `id` has `K` and a
  record whose `id` has the Kelvin sign (U+212A), refused as `fields`.
  `open` has a record with two member names that are canonically
  equivalent (“café” two ways), which keeps both. Read the vectors file
  itself without normalizing it.
- **A limit in characters counts UTF-16 code units** (“How values are
  spelled”), as the service always has.

The website's own sync pass changed too (points 18 and 19; no format
change). A keyring kept on the device is held only once it names the
link's notebook, and a keyring handed to a page just loaded is refused
when its `current` is below the highest the link has accepted.

Full text: `STUDY-DESK-ENCRYPTION.md`, “Changed for iOS’s answers
(vectors version 4).”

### 2026-11-26, clocks far apart, a new refused card, and a failure that asks for help (Audit 9)

**Nothing you call changed**; three things for BDR to take or leave, each
**for BDR to confirm**:

- **The format's clock warning now names deletions and restores**
  (`STUDY-DESK-FORMAT.md`, “Two devices whose clocks differ”). The rule is
  the same and no vector moved: a device whose clock is fast can bring
  back something deleted on another device, or delete again something
  restored there (about a quarter of the audit's fuzzed histories with
  clocks an hour or a day apart). If an app shows a clock warning, the
  website's now reads “Until it is set right, what you change or delete
  here can override newer changes from your other devices” (clock ahead)
  and “what you change or restore here can be overridden by older changes
  from your other devices” (clock behind).
- **One more shared vector case** in `notebook-crypto-vectors.json`,
  `approval.refused`: “a grant whose card names another signing key than
  this device's.” The card is sealed correctly for the right device and
  device key but names a signing key that isn't the device's; `acceptGrant`
  must refuse it as `card`. The file only gained the case (no existing case
  changed), and `vectorsVersion` is now 3 because of that one added case,
  so your runner sees one more case.
- **The website tells its reader after five failed passes in a row with
  the same reason and ten minutes since the first** (SY9b-4; both, because
  the backoff alone does five passes in about 75 seconds): a notice with
  “Sync keeps running into a problem, so changes made here aren’t syncing.
  They are saved in this browser.” and the reason’s word, while it keeps
  retrying. A success or another reason starts the count and the time
  over. The apps may want to match.

### 2026-11-26, the approval question, a link's code, and signing out (Audit 9)

**One answer grew, and nothing else you call changed**: `GET
/approvals/<id>` now carries `created` and `through` (live on the preview
once this merges). BVJ's calls from Study Desk Audit 9, each **for BDR to
confirm** (the spec's “Still open,” 91):

- **The approving device says when and how the request was made, and to
  approve only a device in hand** (decision 5, SEC9-1). The website asks:
  “Add “Safari on Mac” (Website) to your notebook? Asked 2 minutes ago,
  signed in with a passkey. Approve only a device you’re holding that is
  showing this code now.” After “Show a code for the new device instead”
  the last sentence is “Approve only a device you’re holding, where you
  just entered or scanned this code.” `through` is the asking session's
  way in (`passkey`, `apple`, `google`), or null once that session has
  ended; then say when alone.
- **A device that holds the keyring never acts on a code from a link**
  (the same decision). Anyone can send a link, and looking its code up put
  “Add … to your notebook?” before a reader who asked for nothing. The
  website drops the code and asks for the one the new device shows, typed.
  An app opened by a scanned link (the spec's 87) that holds the keyring
  would do the same; one that is joining uses the code as before.
- **Signing out never fails for the session's state** (decision 6,
  COH9-1). A session attached to no device (`GET /account`'s
  `session.device` is null: a device that was removed, or whose notebook
  was replaced, and signed in again) signs out with `DELETE /session`.
  Where `DELETE /devices/<id>` answers `not_allowed` with the rule
  `own_device`, fall back to `DELETE /session`.
- **Stopping syncing ends the session** (SY9b-2): send `DELETE /session`
  first, and stop whatever it answers.

Full text: `STUDY-DESK-ENCRYPTION.md`, “By approval,” “The link,” “The
account,” and “Changed in Audit 9”; `STUDY-DESK.md`, “Decisions,”
2026-11-26.

### 2026-11-26, the service's limits: a full account, a limit on pushes, and unused accounts (Audit 9)

**One answer you can get is new.** BVJ's answers to Study Desk Audit 9's
decision 2 and SEC9's question 2, built in `workers/notebook-service/` (migration
`0004_account_ceiling.sql`), made without BDR in the conversation and so
**for BDR to confirm** (`STUDY-DESK-ENCRYPTION.md`, “Still open,” 92):

- **An account holds at most 100,000 rows and 100 MB** of sealed record (a
  row's `ct` as bytes). A push that would take it past either is **refused
  whole**: status 413, `too_large` with `what: "account"` and a new member,
  `limits: { "rows": 100000, "bytes": 100000000 }`. Nothing of it is
  stored. (`what` was already sent as `"rows"` with more than 500 rows in
  one request; the spec now names that too.) **An app that reads every `too_large` as “send a smaller
  request” would split the push and loop.** Instead: keep every change on
  the device, send no rows for a while (the website waits an hour, and
  tries at once when its reader asks), keep pulling, and tell the reader
  the account is full and nothing was lost. A push that only removes rows,
  or puts a row again no larger, always goes through.
- **`POST /rows` is limited to 120 in a minute from one address**, beside
  the 1,200 every request shares. It answers `slow_down` with `retry`, as
  before, so an app that already waits on `slow_down` needs nothing new.
- **The hourly run deletes an account that never set up a notebook**, once
  it has no live session and is more than 30 days old (or 30 days past its
  notebook's replacement). Apple's token is revoked first, and the account
  stays until Apple answers. An app that signs a reader in and leaves the
  account without a notebook for a month will find it gone, as after any
  deletion: `sign_in`, then a new empty account.
- **Turnstile checks the site its token was made on.** The apps send no
  token and see no change.
- **BVJ requires the apps to prove they are the apps before accounts
  open**: “Insist BDR build the apps side requiring the apps to prove
  they're real.” BVJ chose this over moving to Workers Paid (“We won't need
  paid for quite some time”). A request with no `Origin` skips Turnstile,
  so today a program can make accounts through the apps' door without end;
  the ceiling bounds one account, not how many. App Attest on iOS and Play
  Integrity on Android, sent at sign-up, and required by the service of a
  request with no `Origin` (the spec's “Still open,” 86). **This one is
  not a question**: BDR, please say how and by when for each app, so the
  service's side can be built to match.

**For BDR**: will each app handle the full account as the website does,
and what will it say to its reader? (The website's words, which BVJ
approved, are in `src/lib/desk-sync-status.mjs`.) Full text:
`STUDY-DESK-ENCRYPTION.md`, “Changed in Audit 9: the service’s limits.”

### 2026-11-26, `/privacy` corrected, and the service stores no logs (Audit 9)

**Nothing you call changed**: no request, answer, size, word, or format
point. BVJ's decisions from Study Desk Audit 9, with what touches the apps
**for BDR to act on**:

- **Please carry a What's New note in the next builds** (a suggested
  wording, yours to change): “We updated our
  privacy policy on November 26, 2026: it now names the players and giving
  form other companies show on two of our web pages, and it is more exact
  about what the optional account keeps.” (Rule of 2026-11-25: a material
  change is noted in What's New; the page shows its own “What changed” line
  until 2026-12-26.)
- **The service's plain fields on `/privacy` now list everything the store
  forms need**: a passkey's syncs flag and use count, and a device waiting
  to be approved, its platform and model, for up to ten minutes (the
  `platform` and `model` of `POST /approvals`).
- **Please answer both stores' privacy forms from that list before
  accounts open in either app** (BVJ, 2026-11-26, the audit's decision 9:
  “as recommended”). Declare the plain fields as collected: the account
  and its ways in, device ids, times, and a waiting device's model and
  platform, each linked to the account and none used for tracking.
  Declare the notebook as end-to-end encrypted. “No data collected” ends
  with accounts, as the 2026-11-23 call said (its item A6). This is a
  line of the website's “Before accounts open” list (`STUDY-DESK.md`,
  “Order of work,” 4), with App Attest and Play Integrity (the spec's
  “Still open,” 86) and the What's New note above.
- **The service stores no log lines** (`observability.enabled: false`). A
  stored Workers Logs event carried the request's full URL, and
  `/devices/:id`, `/approvals/:id`, and `/ways/:id` put an id there. Watch
  the preview live with `npx wrangler tail --env preview` (BDR can't from
  the Actions workflow; ask BVJ). Nothing the apps send changes.

Full text: `STUDY-DESK.md`, “Decisions,” 2026-11-26.

### 2026-11-25, the privacy page, the Terms of Use, and the first-time choice (step 4j)

**Nothing you call changed**: no request, answer, size, word, or format
point, and nothing under `workers/` is touched. It is the words accounts
need before they open, decided by BVJ on 2026-11-25, with what touches
the apps **for BDR to confirm**:

- **`/privacy` has an “Accounts and sync” section**, live now and saying
  accounts are not open yet: what the service keeps and can read, what it
  keeps locked, what we never have, how long each thing is kept, and
  deleting. It also gains “In short” and “Your choices” (Do Not Track among
  them). The app sections are ask 21's.
- **A new page, `/terms/`, the Terms of Use**, in the footer beside
  Privacy: the Liberating Scripture Collective is the party, accounts are
  for 13 and older (or older where a country's law says so), the account
  service gives at least 90 days' notice before it ends, and Oregon law
  governs.
- **The setup screen's two choices keep their titles** (“Follows my
  account,” “This device only”), and each body gains a sentence on what
  the passkey can do: “Anyone who can use your passkey can open it too.”
  and “Your passkey only signs you in.” An app that words its own setup
  may want the same.
- **A policy change is noted in the apps' What's New**
  (BVJ, 2026-11-25: “‘What's New’ is correct, not ‘Translation Updates’, BDR should confirm.”).

Full text: `STUDY-DESK.md`, step 4j.

### 2026-11-25, Turnstile is on in the preview

The check of 2026-11-24 (the entry below headed “Turnstile before a new
account”) is configured on `notebook-preview.litbible.net`: BVJ made the
widget and set its secret. **Nothing changes for an app**, which sends no
`Origin`. What an app's session may notice: `GET /sign-in` now carries
`turnstile`, the widget's site key, to be ignored; and a test client that
sends an `Origin` header to `POST /sign-in/new-passkey/options` without a
token is now refused `not_allowed` (rule `turnstile`). Production has
neither yet. Full text: `workers/notebook-service/README.md`, “Turnstile
before a new account.”

### 2026-11-25, the website says a waiting request and a new device on the page being read

**Nothing you call changed**: no request, answer, size, or word, and no
file under `workers/` is touched. It is a choice about a client's
screens, made by BVJ for the website on 2026-11-25 and **for BDR to
confirm** for the apps (ask 20 above).

- **Why**: a request to delete the account or replace its notebook waits
  seven days so the reader can cancel it, which protects them only if a
  device of theirs says so before the days are up. A device that joins
  can read the whole notebook at once, with no wait, so hearing of it
  soon is the only defense. Until now the website said both only on its
  account page, which a reader rarely opens.
- **A request that waits** (`waiting` in `GET /account`, with `mine`
  false) is told the way a stopped sync is: a dot on the Notebook's tab
  and buttons and on the header's account button, and a notice with the
  sentence and one button that opens the account page, where it can be
  canceled. Once for each request, and again each day while it waits.
  The asking session (`mine`) is told nothing more than its own account
  page shows.
- **A device or a way in that is new** (`GET /devices`, against the ids
  this browser has already told its reader about) gets a dot on the
  account button and the notice once, with “Review” and “OK.” A device
  this computer approved is not announced on it.
- **The website asks `GET /devices` at most every fifteen minutes for a
  browser** for this, by whichever page is open, where before only the
  account page asked. The waiting request costs no request: each pass
  already asks `GET /account`.
- **Seen from your side**: a device you add or a request you make from a
  session without the key now shows on the reader's computer on their
  next page, within fifteen minutes for a device. Worth knowing when you
  test against an account a browser is also syncing.
- The full text is `src/scripts/desk/sync/CLAUDE.md`, rule 11, and
  `STUDY-DESK.md`, “Order of work,” 4h.

### 2026-11-25, the website's account pages are built (step 4h)

**Nothing you call changed, and the pages did not touch the service**:
no request, answer, size, or word. (The Turnstile check is the one
change to the service in step 4h, and comes in its own pull request with
its own entry.) The pages are closed to every reader: they open in one
browser with `?account=preview`, on BVJ's side only for now. What it
means for the apps:

- **The website is now a client of the whole account interface**, with
  screens: sign-in, setup, opening a notebook by passkey, approval, or
  recovery code, the device list, a new recovery code, ways to sign in,
  signing out, deleting, and the request that waits seven days. What it
  does and what was seen in a browser is `STUDY-DESK.md`, “Order of
  work,” 4h. Where the spec leaves a client to choose, its choices are
  “Still open,” 87 to 90 (ask 19 above), each **for BDR to confirm**.
- **`https://litbible.net/delete-account/` now takes a deletion request
  on the page itself**, as Google Play asks (ask 15): a reader signs in
  there and deletes, at once from a computer that holds the key and
  after seven days from any other sign-in. It is closed with the rest
  until accounts open, so **say under ask 15 when the Android build that
  makes accounts goes to review**: the pages must be open by then.
- **A phone's or tablet's browser gets the account's basics only** (BVJ,
  2026-11-24): sign in, see or cancel a request, delete, sign out. It
  never holds a key, and it says the notebook opens in the app or on a
  computer. So on a phone the app is the only client that syncs.
- **The website's device is first named for its browser and system**
  (“Chrome on Windows”), which is what your approval screens and device
  lists will show for it (88).
- **A QR code from the website carries the link the spec recommended**
  (87). The website's page at `/account/connect/` reads the same link.
- **Sign in with Apple and with Google have a web half now, off** (90).
  It turns on only when you send the ids of ask 12, and it has never met
  either provider.
- **Seen in a browser, and the same in your clients unless you choose
  otherwise**: a removed device is told “signed out” and then, after
  signing in, “removed” (83, still yours to answer); after an account is
  deleted its other devices can say only “signed out” (89); and a copied
  passkey that keeps a counter is refused (51), which is worth a try
  with a password manager that syncs passkeys.
- **The website has now used the deployed preview** (2026-11-25, on
  BVJ's go-ahead): its pages, served from `http://localhost:4321`, made
  an account there with a `localhost` passkey, set a notebook up, synced
  a note between three browsers, changed the key, and deleted the
  account. **Nothing of it is left on the preview.** It used passkeys
  only, never `POST /preview/session`, and no secret.

### 2026-11-24, iOS's answers, from its code and a real iPhone

Triaged 2026-11-26 (Audit 9, decision 10): each point below has a line.

**Facts from the iOS app, not decisions.** BDR's iOS Claude read the iOS
code (`next` at `dd0cfb1`, the 2.2 TestFlight build, with every branch
head, every release tag, and the history) against this repo's `main` at
`c7c729fe`. It then built the notebook's client on a Debug-only iOS
branch (`feat/notebook-sync`, nothing shipped) and ran it on BDR's iPhone.
Paths below are the iOS repo's. **Nothing here answers an ask for BDR's
word**: where the iOS builder gives a view, it says so, and BDR hasn't
ruled on it. The asks above stay open where Android's half or BDR's word
is still to come.

**Ask 4, the marker names.** iOS has written eight: `note`, `emphasis`,
`question`, `heart`, `bookmark`, `lightbulb`, `flame`, and `star`, the
last only on development builds for two days in June (2026-06-23 to 25),
before any TestFlight build could carry it. **It has never written
`ribbon`, and it still writes `bookmark`**, in the 2.2 TestFlight build.
BDR ruled on 2026-11-24 that iOS stops offering `bookmark` in its next
build after 2.2; notes that already carry it keep it on iOS until sync
arrives. A new note with no marker chosen is written `note`. Only notes
made before 2026-06-23, or moved from the app's old database, carry no
marker (nil), and nothing writes `""`. Saving an edited note writes the
marker it shows, so nil becomes `note` and `star` becomes `emphasis`. So
`RENAMED_MARKERS` covers every name iOS has written, as long as `bookmark`
stays in it.

**Ask 8, trash times: no iOS build has ever written the format's trash
record, in any form.** No iOS build has a sync client or an export. Its own
Recently Deleted (from 2.1) is per device and never synced: it stores
`deletedAt` as GRDB's text, `2026-11-23 18:35:09.978` (a space, no `T`, no
`Z`), and the held copy's times as seconds since 2001. Nothing on iOS
stands in the way of the format asking the `Z` form, and iOS's client must
write `deletedAt` fresh in that form, never copy its local column.

**Ask 1, the iOS catch: confirmed, with one addition.** Every delete on
iOS is CloudKit's own record delete, and its time is kept only in that
device's Recently Deleted. **A highlight absorbed by a merge leaves no
record at all**, even on the device (`AnnotationService.swift:268` and
`:1120`). Old rows marked `isDeleted` (from before 2026-05-23) carry no
deletion time, only `updatedAt`.

**Ask 5, the first device check, answered for iOS.** One passkey (Apple's
own, in iCloud Keychain, relying party `litbible.net`), made in the iOS
app on BDR's iPhone (iOS 27.3), gave **the same 32-byte PRF output** in the
app (AuthenticationServices, `saltInput1`) and in Safari on a Mac
(`prf.eval.first`), from the spec's plain 18-byte input in both, which the
app never hashes. They were compared by fingerprint (the first 8 bytes of
SHA-256, `cf840a12ac1cdea3` in both); the output was never shown or kept.
Apple also returns the PRF at creation, the same bytes as at an assertion.
No change to the spec. **Not yet tried**: iOS 26, Safari on the iPhone
itself, and 19 to 21.

**Ask 13, facts only.**
- **42:** the preview accepted a passkey made and used from the iOS app,
  so the app's origin passes the service's check as built.
- **45:** building the standard's JSON forms from AuthenticationServices
  is no burden (about 40 lines), and the real service accepted both a
  registration and an assertion. iOS hands the PRF back apart from the
  response, so `clientExtensionResults` is `{}` and the PRF can't leak
  into a request.
- **51:** iOS has never met a passkey whose count went backward. It had
  never used a passkey before this branch.

**Ask 12, from the code:** the bundle id is `com.litbible.app` and the
team id `9KL9F7A3CR`, matching the site's `apple-app-site-association`.
The app has no Sign in with Apple entitlement and no Google client id.
`webcredentials:litbible.net` is on the iOS branch so far.

**Ask 9, and ask 14's 61.** On 32: the ceilings are fine, but a padded
record can be 1 MiB, so a client must batch a push **by bytes as well as
by count**. The iOS pass does, and the spec could say so. On 35: agreed,
and built to. On 61: no burden for iOS either way.

**Ask 16, the iOS builder's views (not BDR's word).**
- **74:** the same as the website. A phone gets short background windows
  to sync, and a cursor held behind one wrong clock would stall it.
- **76:** iOS needs the damper more than the website does, since a Swift
  merge will be a second, separate build of the format.
- **77:** the same. On iOS, when the notes store won't open, the app runs
  on an empty stand-in, and an empty notebook must never remove rows.
- **82:** it works the same, but a phone that rarely pushes notices late.
  A marker from the service in `GET /account` would help the apps.

Every rule marked for BDR to confirm in asks 11 and 16 is one constant on
iOS, set to what the website does today.

**What passed on the iOS branch:** every case of both crypto vector files
(451 in all, vectors version 2), in pure Swift on CryptoKit with no added
library; the 20 cases of `desk-sync.mjs`; 275 checks against a Swift copy
of the website's fake service; the website's 58 engine cases, and 18 of
iOS's own; and one full run against the preview (setting up, a passkey
holder, push and pull of sealed rows, a second device by approval, a
change of key, a third device by recovery code, and deleting the test
account). `merge-vectors.json` waits for the freeze. On the iPhone, the
Keychain self-test passed: items “after first unlock, this device only,”
never synchronizable.

**Where the spec, the reference, the service, and the website's fake
disagree**, found while building the iOS client. No vector failed; each
is the website's to weigh.

From the crypto (`desk-crypto.mjs`):
1. `TextDecoder` drops a leading byte order mark, and iOS matches; the
   spec doesn't say so.
   - **Taken** (#728): one sentence in “Opening” (check 6) says what both
     clients already do, for every sealed JSON, and an `open` case begins
     with the mark (vectors version 4).
2. `JSON.parse` takes a lone UTF-16 surrogate in a `\u` escape, which a
   Swift string can't hold, so iOS refuses it as `json`. The spec could
   say no record, card, or keyring carries one.
   - **Taken** (#728): the spec says no record, card, holder record, or
     keyring holds one (“Fixed choices”), the reference refuses one as
     `json` in every sealer and on every opening, and vectors cover each
     kind. **What happens to text a reader types on the website:** a note
     body, a label, or any other field of a record that holds one is
     refused when sealed, so that record stays in the browser and isn't
     sent (marked stuck, `seal:json`), the rest go up, and the status
     line says “1 entry couldn’t be sent to your account. It is still in
     this browser’s notebook.” Typing rarely makes one; an imported file
     with a `\ud800` escape can. A device's name was the one place the
     website could make one itself: cutting a typed name at 60 UTF-16
     units could split an emoji, and `cleanName`
     (`src/lib/desk-account-words.mjs`) now drops the half. A first name
     comes from the browser's user agent, and a holder card's name is a
     word the website chooses, so neither can hold one.
3. A holder record whose `public` isn't `d`'s own isn't in the vectors.
   iOS refuses it (`record`), and any mismatched key pair as `privateKey`.
   - **Taken** (#728): `readHolderRecord` checks the pair at check 2 and
     refuses `record`, as iOS does, by signing with `d` and verifying with
     `public`. Each holder group has two cases: another pair's public key,
     and `d`'s point with `y` negated.
4. **“The same id, byte for byte.”** Swift's `==` treats “é” written two
   ways as equal, so a first Swift build let two different ids pass as
   one. iOS now compares bytes. A vector with canonically equivalent ids
   and object keys would catch this on every client; Android should check
   it in Kotlin.
   - **Taken** (#728): an `openRefused` case whose ids differ only by the
     Kelvin sign (U+212A) against `K` (row ids are printable ASCII, so
     that is the one way to make the pair), refused as `fields`, and an
     `open` case with two canonically equivalent member names, both kept.
     The spec says no client normalizes (“Fixed choices”).
5. CryptoKit's `HPKE` can't be handed a sender key, so iOS runs the
   fixed-key vectors through a small hand-written key schedule, proven by
   the CFRG vectors and RFC 9180, A.3.1.
   - **Not taken**: nothing to take. It is a note on CryptoKit, and the
     fixed-key cases pass.
6. CryptoKit can't be handed an ECDSA nonce, so the `signingKey` vectors
   run in the verifying direction only, as the spec allows.
   - **Not taken**: nothing to take. The spec allows it, as the point says.

From the service and the website's fake:
7. The fake hands out `"token-1"`, while `session.js`'s `BEARER` takes only
   43 base64url characters, so a client that checks a token's form can't
   use the fake.
   - **Taken** (#716): the fake's tokens are 32 random bytes in base64url,
     read with `BEARER`'s own pattern
     (`test/helpers/fake-notebook-service.mjs`).
8. The fake's `replaceNotebook` sets `rev` back to 0; `carryOutReplace`
   (`waiting.js`) leaves `accounts.rev` alone.
   - **Taken** (#716): the fake's `replaceNotebook` keeps the revision
     counter, as `carryOutReplace` does.
9. `too_large` for a body: the fake adds `what: "body"`, and `readJson`
   (`http.js`) sends `{ limit }` only, as the spec's table has it. For
   rows, `rows.js` sends `what: "rows"`, which the table doesn't list.
   - **Taken**: the fake's `too_large` for a body carries `limit` alone
     (#716), and the spec's table names `what: "rows"` (#722, not yet
     merged), beside its new `what: "account"`.
10. `POST /session/proof`: the fake checks no form; `postProof`
    (`account.js`) checks the device id, `kid`, and a 32-byte proof first.
    - **Not taken**: the fake's header names the proof's form as left
      out. The website sends only a proof it computed, and the account's
      flows run against the service's own code
      (`test/helpers/real-notebook-service.mjs`).
11. `GET /keyring`: the fake doesn't check that `device` is a UUID;
    `getKeyring` (`devices.js`) answers `bad_request` with
    `field: "device"`, which the spec's row doesn't list.
    - **Not taken**: the refusal table's `bad_request` row covers every
      route (“The request isn't in the form above”), and “Devices and
      holders” gives `?device=<uuid>`. The website sends only its own
      device's id, so the fake's missing check changes nothing.
12. `GET /account`: the fake answers `ways: []` and a fixed `expires`.
    - **Not taken**: the sync never reads `ways` or acts on `expires`, and
      the account pages, which do, are tested against the service's own
      code.
13. The order of checks differs. The fake checks a body's size and its
    knobs before routing; the service counts the rate limit before routing
    and reads the body after the session checks. The fake has no
    Content-Type check, and `readJson` requires `application/json`.
    - **Taken** in part (#716): the fake now checks the session, then what
      the route needs of it, then the body's size, as the service does,
      and `test/desk-sync-fake-service.test.js` sends the same requests
      to both. **Not taken**: the Content-Type check, since the website's
      carrier always sends `application/json` (`sync/service.js`).
14. `previewPasskey` (`preview.js`) checks the body before the session
    (the preview only).
    - **Not taken**: `POST /preview/passkeys` is the preview's alone, and
      the order shows only to a malformed body from a session that isn't
      open.
15. One fault, two words: `POST /notebook/key` with a passkey that already
    holds the key answers `not_allowed` / `one_holder_per_passkey`
    (`key.js`), and `POST /holders` answers `exists` / `passkey`.
    - **Not taken**, the two words stay: a setup or a change of key states
      the whole holder list, so a passkey named twice breaks a rule
      (`not_allowed`, as two recovery codes are `one_recovery`), while
      `POST /holders` adds one to what is stored, where it is already
      there (`exists`, as a second recovery code is `exists` /
      `recovery`). **The spec's half is open** (Audit 9, COH9-2):
      `POST /holders`' row names no word for it.
16. A malformed id, two words: an approval's is `bad_request` / `id`
    (`approvals.js`), and a way's is `gone` / `way` (`ways.js`).
    - **Not taken**: each follows the spec. An approval id has a form (32
      lowercase hex characters, “By approval”), so a malformed one is
      `bad_request`; a way's id has none (it is what `GET /account`
      answered), so any id that isn't the account's is `gone`, as the
      table says.
17. The `platform` and `model` limits count UTF-16 units, not characters.
    iOS matches; the spec could say which.
    - **Taken** (#728): that sentence is in “How values are spelled.”

From the sync pass (`desk-sync-engine.mjs` and its tests):
18. `openSession` keeps another notebook's keyring in memory after
    refusing it, so the next pass skips the check. iOS holds a keyring
    only once it passes.
    - **Taken** (#728): `openSession` holds the keyring only once the check
      passes, and a test swaps the kept keyring for another notebook's
      and sees two passes refuse it and seal nothing.
19. `adopt` checks nothing while no keyring is in memory. iOS also
    refuses a `kid` below the highest one stored.
    - **Taken** (#728): with no keyring in memory, `adopt` also refuses a
      `current` below `meta.highest` (`backward`), with a test after a
      change of key and a reload.
20. `rowSize` counts UTF-16 units against a limit in bytes; they agree
    only while a row's JSON is ASCII. iOS counts bytes.
    - **Not taken**: every member of a row is ASCII (an id is printable
      ASCII, the rest base64url, times, and numbers), so the count is in
      bytes, and `BODY_BUDGET` (`src/lib/desk-sync.mjs`) leaves 194,304
      bytes under the service's limit.
21. `desk-sync-engine-edges.test.js` (“a request waiting on the
    account…”) builds `waiting` as `{what: "notebook", since, ready,
    from}`, which isn't the interface's shape (`what` is `delete` or
    `replace`, with `asked`, `due`, `platform`, `through`, and `mine`).
    - **Taken** (#716): the test builds `waiting` in the interface's
      shape.
22. `request` accepts a 200 with no `time`; the iOS client treats that as
    a malformed answer.
    - **Not taken**: the spec already puts `time` first in every answer
      (“How a request is carried”), so the stricter client is within it
      too. The website only skips that answer's clock reading, and an
      answer that isn't a JSON object is already refused
      (`sync/service.js`).

**Key storage on iOS: three things the spec doesn't settle.**
- **`sign_in` means two things** (71): a session that ran out, which
  should keep the device's keys, and an account deleted elsewhere, which
  should clear them. A client can't tell which from the word alone.
  - **BDR's**: the website keeps the device's keys and notebook on every
    `sign_in`, and hears of a deletion only at the next sign-in (“Still
    open,” 71 and 89), since the service keeps no trace of a deleted
    account. Clearing keys on the word would let the service lock a
    reader out (the spec's “Removing a device, and changing the key”;
    `src/scripts/desk/sync/CLAUDE.md`, rule 1), so that half is not
    taken. Confirm iOS keeps them too, and answer 71 and ask 19.3 above.
  - **For BVJ** (89, the words): should the sentence a device shows on
    `sign_in` allow for an account deleted elsewhere? Claude's
    recommendation: no, keep “You’ve been signed out.” It is true either
    way; an account is deleted at once only from a device that holds the
    key, and anyone else's request waits seven days where every device of
    the reader's can see it; and “or your account was deleted” would
    alarm every reader whose session simply ran out.
- **The reinstall check needs a guard.** Before the first unlock after a
  restart, the marker in `UserDefaults` can read as missing, which looks
  like a fresh install, while a Keychain delete may still be allowed. iOS
  writes a probe item before it deletes anything; the spec's sentence is
  safe only with that guard.
  - **BDR's**: the spec's iOS rule (“Where each client keeps its keys,”
    iOS: with no marker on a first launch, the app removes the old keys
    and session) still has no guard. Give the guard's words, and the
    website puts them in the spec.
- **The session item records which service it is for**, so a preview
  session is never sent to production.
  - **BDR's**: the website already does the same. A linked browser's
    session is used only under its link, which names one service
    (`src/lib/desk-sync-link.mjs`, `sync/connector.js`), and an unlinked
    sign-in is kept with its `service` and used only there
    (`src/scripts/desk/account/page.js`). Say whether “Where each client
    keeps its keys” should ask it of every client, so Android is held to
    it too.

### 2026-11-24, Turnstile before a new account, on the service (step 4h)

**For BDR to confirm**; the design is the website's Claude's. BVJ said
yes to Turnstile on the website's sign-in page (the spec's “Still open,”
68), and the service now checks its token.

- **What changes, and only where a deployment holds both
  `TURNSTILE_SITE_KEY` and the secret `TURNSTILE_SECRET`** (neither the
  preview nor production does yet; the preview does since 2026-11-25, the
  entry above): `GET /sign-in` gains `turnstile`, the
  widget's site key; and `POST /sign-in/new-passkey/options` from a
  request with an `Origin` header must carry `{ "turnstile": "<token>" }`.
  A missing or refused token is `not_allowed` by the rule `turnstile`;
  Cloudflare out of reach, or refusing because the deployment's own
  secret is wrong, is `provider` with `which: "turnstile"`.
- **What doesn't, for the apps**: a request with no `Origin` is not
  checked and its body is not read, so an app sends what it sends today.
  Ignore the new member of `GET /sign-in`. Signing in with a passkey,
  `POST /sign-in/new-passkey`, Apple, and Google are untouched.
- **The open door**: since the check keys on `Origin`, a program can skip
  it by sending none. What would close it is the apps attesting
  themselves, which is ask 18. The spec's “Signing in” and “Changed in
  step 4h,” 1, have the full text.

### 2026-11-24, every setup makes a recovery code (step 4h, begun)

**For BDR to confirm.** BVJ, on the website's setup screen as it was
drawn with a box to tick: “Let's go ahead and give Google/Apple users a
recovery key. They can just choose not to use it if they want. No need to
offer the choice as a checkbox.”

- **What changes for the apps**: the setup screen under “follows my
  account” makes a recovery holder with the passkey holder and shows its
  code, with no question first. It was “offered, not required” (BVJ,
  2026-11-23; the spec's “Still open,” 3). Under “this device only”
  nothing changes: the code was required already.
- **What doesn't**: no request, answer, or word of the service, and
  nothing in the reference or the vectors. `POST /notebook` still takes a
  passkey holder alone, so a notebook without a recovery code can exist,
  and “Add a recovery code” still has to be somewhere for it.
- **The two groups are typed back under both choices.** Asked the same
  day whether a reader under “follows my account” might go on without
  them, BVJ said: “No, they shouldn't skip adding the two number groups.”
  That is the spec's setup, step 5, unchanged.
- **Also in step 4h so far, and nothing for you to change**: the website's
  side of every flow is written and tested against the service's own code
  (no page yet). The spec's “Changed in step 4h” has two things that
  reading of the interface turned up, both already as the spec says them:
  the order `DELETE /ways/<id>` checks in, and what `DELETE /waiting`
  answers a session that could never have canceled.

### 2026-11-24, the website's connector is built (step 4g)

**Nothing you call changed, and the service was not touched**: no
request, answer, size, or word. The website can now sync a notebook with
the service, and no reader can reach it, since nothing signs a browser in
until the account pages (step 4h). What it means for the apps:

- **The website is now a second client of the rows**, so where the
  interface leaves a client to choose, there is a choice on record to
  match or to argue with. They are the spec's “Changed in step 4g” (what
  the website does, in order) and “Still open,” 74 to 84 (ask 16 above).
  **BVJ said yes to eight of the eleven on 2026-11-24 and left three to
  BDR** (81, 83, and 84); all eleven are for BDR to confirm.
- **Pull before push, always**, and the service's row wins an exact tie.
  The second is still the proposal of ask 11; the website is built on it
  behind one constant, so changing it is cheap.
- **A device's cursor after its own push** (the spec's “Records”): a
  device may step over the rows it just stored only when their revisions
  are exactly the next ones after its cursor. It must never take the
  answer's `rev` as its cursor, which would pass over another device's
  rows written in between.
- **A removal takes a revision**, as the spec already said, so the
  revisions of the rows a device sees are not always consecutive. The
  run against the real service showed it; nothing changed.
- **One merge rule moved, on the website only** (`STUDY-DESK-FORMAT.md`,
  “Clocks,” “One trash id, two copies”): two copies of one trash record
  tie toward the store's tiebreak, which under sync is the service's
  row. With no tiebreak the result is as before, so the merge vectors
  are unchanged. **BVJ, 2026-11-24: “Ask BDR,” so it is BDR's to
  answer**, with ask 11 (ask 16, under 81).
- **Run against a local copy of the service, not the preview**: the
  first sign-in merge, offline edits through a reload, a change of key
  with the reseal, deletions each way, a session ended by the service,
  and a removed device joining again by approval. The preview was not
  called, and no test account was made on it.

### 2026-11-24, a check after step 4f merged

**Nothing you call changed.** Step 4f merged and deployed to the preview
that day. Afterward the website's Claude checked the deployed service
and read the two vendors' pages that step's session could not reach.
None of what follows is a decision of BVJ's. Four things for the apps:

- **Rolling back is two choices now.** The workflow is titled “Notebook
  service” in the Actions tab (it was “Notebook service (preview)”),
  and its form asks which deployment, with `preview` as the default.
  Asks 6 and 10 above say so now. The preview is the deployment that
  exists; production's half of the workflow is prepared and off.
- **The limits are real on the preview, and approximate.** 65 sign-in
  starts in seven seconds from one machine: 61 were answered, the 62nd
  was `slow_down` with `retry: 60` and `Retry-After: 60`, and two of
  the next three were answered again. A request of the other count was
  answered right after. So a client should expect `slow_down` a few
  requests past the number, and should not take one answered request
  after a refusal to mean the minute is over. **`POST /preview/session`
  is counted with the sign-in starts**: a test run that asks for more
  than 60 sessions a minute from one address will be slowed.
- **The sign-in number may be low for a room of people** (ask 14, under
  68). A sign-in is two requests, so 60 a minute is 30 sign-ins a
  minute from one address, and Cloudflare's page for its limiter
  advises against counting by address at all, since many people can
  share one. Before a sign-in the service has nothing else to count by.
  The numbers are still BVJ's to approve and yours to weigh.
- **Google Play's account deletion page was read**
  (`support.google.com/googleplay/android-developer/answer/13327111`).
  In short: an app that lets people make an account needs a way to
  delete it inside the app, easy to find, and a web address where a
  reader can ask for deletion without installing or opening the app.
  The web page has to load, has to show the way to ask plainly, and has
  to name the app or the developer as the store listing does. Play
  accepts a link that starts the deletion, a support email address, or
  a form. It also wants readers told how long data is kept, for example
  in the privacy policy. **What that means here** (ask 15): the live
  page names “LIT Bible” and “Liberating Scripture Collective,” which
  is what the Play listing shows; it describes the steps and takes no
  request yet, which is true while no account exists; and an email or
  a form can't serve, because the service keeps no name or address to
  find an account by. So the page's own sign-in and “Delete account”
  (step 4h) must be live before an Android build that makes accounts
  goes to review.

### 2026-11-24, the account work is built on the service (step 4f)


**Nothing you call today changed its path or its body.** One answer
grew: `GET /account` now fills in `waiting`, which was always null, and
has a new member, `replaced`. The full text is
`STUDY-DESK-ENCRYPTION.md`, “The service's interface,” “Waiting seven
days” and “How often a client may ask,” with what moved under “Changed
in step 4f.” **Once this merges it is live on the preview**, with a
database migration, an hourly run, and limits the preview never had.
Production is prepared and **not deployed**.

- **Deleting an account**: `DELETE /account`. From an open session it
  answers `{ "deleted": true }` and everything is gone at once; so it
  is from an account that has no notebook yet. From a session that is
  signed in and no more, send `DELETE /account?platform=ios` (or
  `android`): it answers `{ "deleted": false, "waiting": { … } }` and
  nothing is deleted for seven days. **A device that isn't open always
  sends `platform`.** Apple's guideline wants a reader told when
  deleting takes time: show `waiting.due`.
- **“Start a new notebook”**: `POST /notebook/replace` with
  `{ "platform": "ios" }`, from a session that is signed in and not
  open. It waits the same seven days. Afterward `GET /account` answers
  `notebook` null and `kid` 0, and `POST /notebook` sets up as a first
  device does.
- **Canceling**: `DELETE /waiting`, from any open session, or from the
  session that asked.
- **What every device shows**: `GET /account` answers `waiting` to every
  session of the account as `{ what, asked, due, platform, through,
  mine }`. `platform` is what the asking device said of itself,
  `through` is the kind of way in it signed in by, and `mine` is true
  on the session that asked. A device with the key shows the notice and
  a way to cancel; the spec's “Deleting the account” has the reader's
  side.
- **After a replacement**, `GET /account` answers `replaced` as
  `{ when, platform, through }`: what a device that held the old
  notebook tells its reader before it offers to join the new one.
- **After a deletion**, every other device's next request answers
  `sign_in`, the same word an expired session gets. The service keeps
  nothing of a deleted account, so it can't say more (“Still open,”
  71).
- **A new refusal, `slow_down`** (429, with `retry` in seconds and a
  `Retry-After` header): this address has asked too often. Wait that
  long; never retry in a loop. The limits are 60 requests a minute to
  begin a sign-in and 1,200 a minute for everything else, counted by
  address, so neither app should come near them.
- **`exists` and `gone` may carry `what: "waiting"`**: a request is
  already waiting, or none is there to cancel.
- **The walkthrough has a ninth step**, which asks to delete from a
  session without the key, sees it wait, cancels it, and deletes the
  account from a device with the key. A run now leaves nothing behind.
- **The page Google Play asks for** is
  `https://litbible.net/delete-account/` once this merges: out of
  search, linked from nowhere, and saying that accounts are not open.

**For BDR** (asks 14 and 15 above): the choices, 59 to 73; and the
deletion page's copy.

### 2026-11-24, sign-in is built on the service (step 4e)

**First, two live files changed: the link files the released apps
read.** `public/.well-known/apple-app-site-association` has a new
`webcredentials` section naming `9KL9F7A3CR.com.litbible.app`, the one
app its `applinks` section already named. `assetlinks.json` has
`delegate_permission/common.get_login_creds` beside
`delegate_permission/common.handle_all_urls` in its one statement.
Nothing else in either file moved: every path, the package name, and
both certificates are as they were, and a test now holds both files'
shape (`test/link-files.test.js`). Both forms are the ones Apple's and
Android's own pages show. **BDR, please look at both files once this
merges**, and say at once if a universal link or an app link stops
opening the app. The apps' half is yours: the
`webcredentials:litbible.net` associated domain on iOS, and Credential
Manager on Android.

**Sign-in exists on the service.** A passkey with `litbible.net` as the
relying party signs in on the preview once this merges. Sign in with
Apple and with Google are built and **off**, waiting on ask 12 above.
The full text is `STUDY-DESK-ENCRYPTION.md`, “The service's interface,”
“Signing in” and “Ways to sign in,” with what moved under “Changed in
step 4e.”

- **Nothing you call today changed.** The preview's way in
  (`POST /preview/session`, `POST /preview/passkeys`) works exactly as
  before and stays, and no request that step 4c built changed its path,
  its body, or its answer. Two things behave differently: an open
  session is now kept alive by use (below), and a way to sign in can be
  added to or removed from an account, which moves the lists' version.
- **`GET /sign-in`** says which ways to sign in a deployment has on. The
  preview answers `{ "ways": ["passkey"] }`. A way that is off answers
  `not_found` on its own paths.
- **A passkey, in four calls.** `POST /sign-in/new-passkey/options`
  answers the options for making one; the client adds the `prf`
  extension with the fixed input, makes the passkey, **takes
  `clientExtensionResults.prf.results` out**, and sends the rest to
  `POST /sign-in/new-passkey`, which makes the account and answers a
  session token. Signing in later is `POST /sign-in/passkey/options`
  and `POST /sign-in/passkey`. From there everything is as it was: the
  token goes in `Authorization: Bearer`, and the notebook is opened by
  the key proof or by joining.
- **Options and responses are the standard's JSON forms** (what a
  browser's `toJSON()` makes, and what Credential Manager hands an
  Android app as text). An iOS app builds the response's JSON from the
  parts AuthenticationServices gives it: `id`, `type`, and in
  `response` the `clientDataJSON`, `authenticatorData`, `signature`,
  and `userHandle` (or `clientDataJSON` and `attestationObject` for a
  new passkey), each base64url.
- **A response that still carries the PRF's output is refused**
  (`not_allowed`, rule `prf_results`), before anything else is read.
  That is the spec's rule since draft 2, now enforced.
- **Where a passkey's answer may come from.** The website's origin,
  which is also what a passkey used from an iOS app answers with; and
  the Android app, by the two certificates in `assetlinks.json`. Any
  other origin is `passkey_refused` with `reason: "origin"`.
- **Apple and Google, when they are on.** `POST /sign-in/challenge`
  answers a challenge; the client gives it to the provider's SDK **as
  the nonce, unchanged**; the identity token that comes back goes to
  `POST /sign-in/apple` (with Apple's authorization code) or
  `POST /sign-in/google`. The service keeps the provider's id for the
  account and nothing else: no name, no email address.
- **Several ways in**: `POST /ways/passkey/options`,
  `POST /ways/passkey`, `POST /ways/apple`, `POST /ways/google`, and
  `DELETE /ways/<id>`. Once an account has a notebook each needs an
  open session. The last way in can't be removed, and a passkey that
  holds the key is removed as a holder first.
- **Sessions.** Thirty days from a sign-in, as before. **An open
  session is now kept alive by use**, up to a year from its sign-in, so
  a device that syncs is not signed out monthly; one that is signed in
  and no more is never extended. `DELETE /session` signs out a device
  that never joined. This was the website's Claude's choice, and **BVJ
  said yes to it on 2026-11-24** (the spec's 52). It is for BDR to
  confirm.
- **Three new refusals** to switch on: `passkey_refused` and
  `token_refused` (403, each with a `reason` for your log), and
  `provider` (502: Apple or Google couldn't be reached; try again
  later). `gone` may now say `what: "challenge"`: ask for new options
  and start the sign-in again.
- **Not tested, and said plainly.** No identity token from Apple or
  Google has met this code, and no call has reached Apple: both were
  tested against stand-ins written from the providers' documentation.
  No real device's passkey has met it either: the tests use a software
  authenticator and the examples the WebAuthn standard publishes. The
  first real sign-in of each kind, against the preview, is the test
  that is still owed, and it needs the apps.
- **A passkey you make against the preview is a real `litbible.net`
  passkey** in your password manager. After a wipe it signs in to
  nothing; delete it there.
- **Eighteen choices are yours to confirm**: the spec's “Still open,” 41
  to 58 (asks 12 and 13 above).

### 2026-11-24, the freeze work on the website's side (step 4d)

**This changes the format, and the merge vectors both apps run.** The
format is not declared frozen by it. Everything below is written into
`STUDY-DESK-FORMAT.md` where it applies, and each point is **for BDR to
confirm**. The full account is `STUDY-DESK.md`, “Order of work,” 4d.

- **The merge vectors are version 9** (`test/fixtures/merge-vectors.json`,
  91 cases, ten new; its `about` says what each is for). No rule of
  versions 1 to 8 changed, so a client that passed version 8 fails only
  where it differs on the three points below.
- **Kind 3, `hidden`, is out of the format.** The number is kept, struck
  through, so no later kind moves. **A client that still meets a `hidden`
  record treats it as a kind it doesn't know** (principle 6): keeps it,
  carries it as it arrived, never edits it, and hides nothing because of
  it. Case `keep-a-hidden-record-arrives-as-it-is`. The format, kind 3.
- **The `ribbon` note marker is out of kind 2**, which has six names:
  `note`, `emphasis`, `question`, `heart`, `lightbulb`, `flame`. **Every
  client reads `ribbon` and the older `bookmark` as `note`** (and `star`
  as `emphasis`, as before), a note held by a trash record included, and
  writes neither name. Nothing stored is rewritten for a read. Cases
  `migrate-a-ribbon-marker-reads-as-note`,
  `migrate-an-old-bookmark-marker-reads-as-note`,
  `migrate-a-ribbon-marker-held-in-the-trash-reads-as-note`, and
  `migrate-a-ribbon-marker-and-the-note-it-reads-as-are-one-record`.
  These four are for every client, unlike version 3's ribbon `place`
  cases. **Ask 4 above is still open**, so the rule covers the three names
  the website knows; a note carrying any other name is refused by the
  website when it arrives. The format, kind 2.
- **The service row's fields are in the format** (“How each store holds
  the records”): `v`, `id`, `rev`, `modified`, `deletedAt` on a trash
  record's row only, `kid`, `nonce`, `ct`. Nothing new: it is the row of
  `STUDY-DESK-ENCRYPTION.md`, “A record on the service,” which stays the
  spec, and no record carries an `encryptedBody`.
- **The clock cap is each device's own under sync.** The format's
  sentence “A sync service's cap is its own clock” now says that the
  service caps nothing and each device caps what it receives against its
  own clock, as for a file (the spec's “Still open,” 14, which BVJ said
  yes to on 2026-11-23). The format, “Clocks.”
- **The test that yes came with: two devices whose clocks differ.** Five
  cases, each one pair of edits merged on each device at its own `now`
  (in a case, `now` is the receiving device's clock). They are rule a and
  the clamp as you already have them. What they show, and what your sync
  must do for the last of them to come true:
  - **Clocks within the five minutes of skew agree at once**, on the edit
    with the later `modified`, even when it was the earlier edit
    (`a-clocks-three-minutes-apart-the-slower-device-takes-the-later-stamp`,
    `a-clocks-three-minutes-apart-the-faster-device-keeps-the-later-stamp`).
  - **Clocks further apart agree once the slower one reaches the stamp**,
    and the faster clock's edit wins, even over an edit made on the slower
    device in between. Until then each device keeps its own
    (`clamp-clocks-two-hours-apart-the-slower-device-waits`,
    `a-clocks-two-hours-apart-the-faster-device-keeps-its-own`,
    `a-clocks-two-hours-apart-the-slower-device-takes-it-once-its-clock-arrives`).
    **So a sync that drops a row as ahead must keep its cursor behind that
    row and judge it again later**, as the format already says; a client
    that moves on never takes the edit, and the two devices never agree.
    **Whether the faster clock should win this way is a question for
    BDR** (ask 11 above, its second part; BVJ, 2026-11-24).
- **One thing the test found, not yet decided.** When clocks differ, two
  devices can stamp the same `modified` on different edits: an edit stamps
  1 ms past the version it replaces, so two devices that are both behind a
  third's stamp, and each edit that version, write the same time. With no
  store revision each keeps its own copy (`a-exact-tie-keeps-local`) and
  they never agree, so under sync `rev` has to settle it, the same way on
  all three clients. **The website proposes that the row the service
  holds wins an exact tie** against a device's own copy, in a pull and in
  a `conflict`'s answer. BVJ has not decided this and BDR has not seen it;
  say under ask 11, its third part, if the apps already settle a tie
  another way. The format, “Clocks,” “Two devices whose clocks differ.”
- **Not changed, because nothing was written here to act on**: the three
  format points BDR changed (ask 1), and a trash record's times (ask 8;
  the spec's “Still open,” 31, is still open and the service still
  refuses a row whose `deletedAt` isn't in the `Z` form).

### 2026-11-23, notes from the Greek are built on the website (step 4k)

**Nothing new to build, one thing to expect.** A note started from the
website's Greek tab or pane is kind 2 with no new field, on the LIT's
whole verse or verses (no `quote`), exactly as the entry “after the call”
below says. What you will see arrive is its `body`: it opens with the
Greek the reader chose in curly quotes (“ ”), then a line break and the
reader's own words, for example `“ἠγάπησεν”` then `Loved: an aorist.` A
run that crosses into another verse carries that verse's number inside
the quotes (`“λόγος. 2 οὗτος ἦν”`). The SBLGNT's text-critical signs
(⸀ to ⸅) are left out, so a font with polytonic Greek is all a note needs
(accents, breathings, and iota subscripts). The full text is
`STUDY-DESK.md`, “Order of work,” 4k.

### 2026-11-23, the notebook service is built (step 4c)

**The service exists, and the interface has its final spelling.** It is
`workers/notebook-service/` on `main`: a Cloudflare Worker with D1 that
answers every request in `STUDY-DESK-ENCRYPTION.md`, “The service's
interface,” but sign-in (step 4e) and the seven-day requests (step 4f).
**The preview is live** at `https://notebook-preview.litbible.net`
(deployed 2026-11-23; `GET /` there answers with no session). The
vectors' walkthrough was run against it over HTTPS the same day and
passed, 8 of 8 steps, the last of them a row of the largest size the
format allows. It also runs on your own machine, which needs nothing
from anyone.

- **Read “The service's interface” again**: it is no longer a sketch.
  Under each table is the exact body of every request and every answer.
  “How a request is carried” has the session (`Authorization: Bearer
  <token>`), the JSON rules, and `time` first in every answer. “How
  values are spelled” has base64url, ids, times, and every size. “What
  the service answers when it refuses” is the table to switch on: one
  word in `error`, a status, and what else the body carries. No path
  moved, and no check of draft 2 was taken away.
- **Run it locally**, with no Cloudflare account and no secret from
  anyone. In a clone of this repository:
  `cd workers/notebook-service`, `npm ci`, copy `.dev.vars.example` to
  `.dev.vars` and put 32 or more characters of your own after
  `PREVIEW_SECRET=`, `npm run migrate:local`, `npm run dev`. It answers at
  `http://localhost:8787` (from an Android emulator,
  `http://10.0.2.2:8787`). `npm run walkthrough` runs the vectors'
  walkthrough against it.
- **How an app gets a session before sign-in exists**: the preview's own
  way in (the spec's “The preview's way in”). `POST /preview/session`
  with `{ "secret", "account" }` answers a token. `account` is any
  made-up label (`bdr-ios-1`); the same label is the same account, so two
  devices under test share a notebook by sharing one. `POST
  /preview/passkeys` lists a passkey as a way in with no ceremony, so the
  passkey holder's checks can be tried. Locally the secret is the one in
  your own `.dev.vars`. **For the deployed preview, BVJ gives BDR the
  secret privately. It never goes into a repository, an issue, a pull
  request, or a conversation with an assistant**: a session reads it from
  the environment. To check the deployed preview from a clone,
  `node scripts/walkthrough.mjs https://notebook-preview.litbible.net`
  in `workers/notebook-service` asks for the secret at the terminal and
  draws it as asterisks.
- **The quickest way to see every call in order** is
  `workers/notebook-service/test/walkthrough.js`: the vectors' walkthrough
  as the requests a client sends, with what comes back, in about 400
  lines. `test/notebook.js` is the same client with freshly made keys.
- **Nine choices the service had to make**, where the interface made
  none, are the spec's “Still open,” 32 to 40, each **for BDR to
  confirm** (ask 9 above). The ones a client feels most:
  - **`POST /rows` answers each row for itself** (35). A row that fails a
    check is answered `refused` and the rows beside it are stored; only
    an old `kid`, a malformed request, a repeated id, or more than 500
    rows refuses the whole request. A stale `rev` is that row's
    `conflict`, with the row as it stands.
  - **The session is checked before the body** (38), so a device that
    missed a change of key always hears `not_open`.
  - **Five wrong key proofs in a row end the session** (34), counted for
    the session and not the account.
  - **The limits** (32): a 4 MiB body, 500 rows a request, 100 devices,
    20 holders, three approvals in progress.
  - **A session lasts 30 days** (40), which sign-in may change.
- **A trash record's times** (ask 8, the spec's 31) are checked as the
  interface states, since neither app has answered: a row whose
  `deletedAt` isn't in the `Z` form is answered `refused: "deletedAt"`,
  alone. Say if either app has ever written another form.
- **Rolling back** (ask 6 above): BVJ chose the GitHub workflow, and it
  is on (2026-11-23). A merge to `main` that touches
  `workers/notebook-service/` now deploys the preview by itself, after
  the service's tests, and then runs the walkthrough against it. Anyone
  with write access to this repository can roll back from the Actions
  tab.
- **Everything on the preview is test data, wiped at any time.** Use
  made-up account labels of your own (`bdr-ios-1`), and expect a wipe to
  be announced here.
- **Still to come**: sign-in
  (4e), after which the token comes from Apple, Google, or a passkey and
  nothing else in a request changes; deleting an account and the
  seven-day requests (4f), until which `GET /account` answers `waiting`
  as null; and production's address (4f).

### 2026-11-23, a pasted code is read more kindly (vectors version 2)

**This changes what both apps build, and the vectors file.** BVJ
loosened the spec's “Still open,” 23, after first keeping it strict the
same day. **For BDR to confirm.**

- **The rule**: before a typed recovery code, approval code, or
  typed-back group is read, a client removes white space, the invisible
  characters a paste can carry, and the hyphen with the dashes put in its
  place. Everything else is read as before (`O` as `0`, `I` and `L` as
  `1`, anything else refused, characters checked before length).
- **The list is the rule**, in `STUDY-DESK-ENCRYPTION.md` under “The
  recovery code,” as code points. **Do not use Swift's `isWhitespace` or
  Kotlin's `isWhitespace` in its place**: each differs from the list, and
  three clients would then read one paste three ways.
- **The vectors**: `test/fixtures/notebook-crypto-vectors.json` now has
  `vectorsVersion` 2. Only the `read` cases of `recoveryCode` and
  `approvalCode` changed. Four cases that were refused are now read (a
  tab, a line break, an en dash, a no-break space), and there are new
  ones: other dashes and spaces, a zero width space, a byte order mark,
  every removed character at once, and four that are still refused (an
  underscore, a full stop, a fullwidth digit, and a code that is nothing
  but removed characters, which is a wrong length).
- **Why**: a reader uses the recovery code after losing their devices,
  and a code that is right in every character should not be refused for
  what a copy brought with it. It costs nothing in security.

### 2026-11-23, the encryption reference and its test vectors

**The vectors exist** (the plan's step 4b). The file both apps run is
`test/fixtures/notebook-crypto-vectors.json` on `main`, fetched the way
each app already fetches `test/fixtures/anchor-vectors.json`. It is made
by `npm run build:notebook-crypto-vectors` from the code the website will
ship, `src/lib/desk-crypto.mjs`, which is the reference to read beside
the spec. `test/desk-crypto.test.js` holds the two together. This gates
IOS-108 and NB15.

- **How to read the file.** Its top has `vectorsVersion` (it moves when
  any value does; 1 today), `conventions`, and `refusals`. Each case has a
  `why`, a `given`, and an `expected`. Every byte string is lowercase
  hex, a row's `nonce` and `ct` included, though the service carries
  those in base64url. The exceptions are the JSON a client seals
  (`plaintext`) and a MAC's input (`macInput`), which hold base64url as
  on a device. **To reproduce a ciphertext, seal the `plaintext` given,
  byte for byte**: your own JSON writer orders keys its own way, which is
  fine, and what it writes you check by opening it again.
- **A case that must be refused** has `expected.refused` with one of the
  words under `refusals`. You need not use the words. You must refuse
  every such case, and tell apart the two kinds the spec treats
  differently: a row to keep **aside** while the device fetches its
  keyring (`aside: true`: an unknown `v`, or a `kid` not held) from one to
  **skip and report**, and which of a holder's four checks stopped
  (`check`). No refusal ever deletes anything.
- **What each group proves:**
  - `hkdf`, `keyProof`: every derived key, the proof a device sends, and
    the hash the service stores.
  - `recoveryCode`, `approvalCode`: the text of a code, a typed code back
    to its bytes (lowercase, spaces, `O`, `I`, `L`), each refusal, and
    whether a group typed back matches.
  - `base64url`: byte strings written one way, and every other spelling
    refused. (Added to the spec's table with this step.)
  - `padding`, `seal`, `open`, `openRefused`: a record to a row and back:
    the padded length, the AAD (a row with no `deletedAt` has an AAD that
    ends with a line feed), the exact ciphertext, and thirty rows that
    must not be accepted, among them a wrong tag, each AAD field changed,
    bad padding, the wrong key, and a record that disagrees with its
    plain fields.
  - `keyring`: its own checks (a gap in the `kid`s, a repeat, a short
    key), and what a device accepts from the service (never another
    notebook, a lower `current`, or other bytes for a key it holds).
  - `hpkeOpen`: a keyring sealed to a public key, opened with the private
    key, with the shared secret, key, and nonce along the way for an HPKE
    written by hand, and refusals (a changed byte, an `enc` off the curve,
    another recipient).
  - `card`, `holderCard`: a card sealed and opened, refused under another
    id, `kid`, or notebook and as the other kind of card; a card with a
    field version 1 doesn't know, sealed again with the field kept; cards
    a client won't write.
  - `prf`: the fixed PRF input in each form (its bytes, the base64url
    Android's request JSON carries, the hashed form the passkey sees),
    and a passkey response before and after `prf.results` is removed.
  - `passkeyHolder`, `recoveryHolder`: coming in through a holder, from
    the PRF's 32 bytes or from the typed code, and a refusal at each of
    the four checks, a forged keyring among them.
  - `approval`: the approval's id, both MACs with their inputs as text,
    the grant, and what each device refuses (a changed key, model, id,
    `kid`, or ciphertext, a keyring of the service's own, a card for
    another device).
  - `signingKey`: the reserved key: signatures as `r ‖ s` and in DER, in
    each shape DER takes, verified, and changed ones refused.
  - `point`: public keys on and off the curve, compressed, and too short.
  - `walkthrough`: one notebook through eight steps, every value: a first
    device under “follows my account,” its rows, a second device by
    passkey, a third by approval, the first removed, a switch to “this
    device only” with a recovery code, a recovery by code on a fourth,
    and forged keyrings refused. Follow it in the opening direction if
    you can't fix a sender's key.
- **HPKE and ECDSA cases run in one direction.** A platform's HPKE makes
  its own sender key and ECDSA its own number, so the file gives a sealed
  keyring to open and a signature to verify. The sender's key and the
  signing number are there too, for a client that can fix them.
- **What a client must run beyond the file** (IOS-108, NB15):
  1. **What it seals, it opens**, with its own randomness: a record, a
     keyring sealed with the platform's HPKE, a card, a holder record,
     and an approval end to end. And what it signs, it verifies.
  2. **Its own random inputs.** The file fixes every nonce, key, and
     code. That yours come from the platform's random source, fresh each
     time, is for your own tests and review.
  3. **Published vectors, for anything written by hand.** If Android
     writes HKDF or HPKE on the platform's primitives, run them against
     their published cases first. `test/fixtures/published-crypto-vectors.json`
     has the ones the reference passes, with each source named: RFC 5869,
     RFC 4231, Wycheproof's AES-256-GCM, and the CFRG's HPKE vectors.
     **RFC 9180's printed appendix has no case for the notebook's suite**
     (P-256, HKDF-SHA256, AES-256-GCM); the CFRG's full file does, and it
     is in that fixture.
  4. **Where the keys are kept**: the Keychain or Keystore choices in the
     spec, and that no backup or transfer copies them.
  5. **The real passkey**: that one passkey gives the same 32 bytes in
     the app and in the browser (“Waiting to hear from the apps,” 5), and
     that `prf.results` is gone from the real response the platform hands
     you. The file starts from the 32 bytes.
  6. **The format's own checks on an opened record** (the merge and
     anchor vectors), which come after everything here.
  7. **Against the service**, once the preview runs (4c): a row one client
     sealed opens on the others.
- **The spec changed with it**, in the same pull request: its “Changed in
  step 4b” lists 21 places where the text now says exactly what the
  reference does. No decision of draft 2 moved. Nine were choices
  (“Waiting to hear from the apps,” 7). **BVJ said yes to all nine as
  built** later the same day, so each is for BDR to confirm. The one
  question it turned up, about a trash record's times, is ask 8.
- **If the reference is wrong, say so here.** A change to a rule changes
  the spec, the reference, and the file together, and `vectorsVersion`
  goes up, so a client can tell which file it ran.

### 2026-11-23, BVJ on draft 2's choices

BVJ was walked through the choices draft 2 made (the spec's “Still open,”
7 to 17) and said yes to all of them. Recorded in full in `STUDY-DESK.md`,
“Decisions,” 2026-11-23, “BVJ on draft 2's choices.”

- **7 to 15 are now BVJ's calls, and each is still for BDR to confirm**:
  the key proof; only a synced passkey with a working PRF holds the key;
  the passkey's fixed input; where the key lives is whether a passkey
  holder exists, not a setting the service stores; a notebook always has
  a holder; “Replace my passkey” and “Switch to this device only” on the
  screen that removes a device; a device makes its own id; the service's
  requests, with the clock cap left to the devices; and changing a way to
  sign in needs a device that has the key. So the spec's “Still open,” 1
  to 15, waits on BDR alone.
- **A merge test comes with the clock cap** (14), in the freeze work
  (step 4d): two devices whose clocks differ must still agree on which
  edit wins. It will be a new case in the merge vectors both apps run.
  (**Added on 2026-11-24**, as five cases: the entry on step 4d, above.)
- **The two sentences are settled** (16), and the apps show the same
  words: the one for a reader who takes no recovery code, in the spec
  under “Setting up the first device,” and the removal screen's under
  “follows my account,” in “What removing a device means,” which now
  names the reader's password manager beside their Apple or Google
  account.
- **When the service breaks, BVJ answers first and BDR second** (17).
  **BDR's part is for BDR to accept** (ask 6 above). Only BVJ can deploy
  or roll back today, so the service's first step (4c) gives BDR a way to.

### 2026-11-23, the encryption spec's draft 2

`STUDY-DESK-ENCRYPTION.md` is now draft 2, written on the website's side
(the plan's step 4a). It replaces draft 1 whole. Nothing in it is built,
and the reference and vectors (4b) follow once it is agreed. (**Overtaken
the same day**: 4b was built against draft 2 as written; the entry “the
encryption reference and its test vectors,” above.) **For BDR's Claude to
review, and for BDR to confirm**: its last section, “Still open,” numbers
every call that changes what the apps build.

- **What draft 2 writes in from BVJ's answers** (the entry below): passkeys
  carry the key at launch; the reader's choice of “follows my account” or
  “this device only”; the recovery code offered where a passkey holds the
  key and required elsewhere; a signing key in every device's card,
  checked by nothing yet.
- **What is new in draft 2 and that neither BDR nor BVJ has seen**, each
  made while writing it and each for both to check (BVJ has since said
  yes to all of them: the entry above):
  - **The key proof.** A device shows the service that it holds the
    notebook key (32 bytes derived from the key, whose hash the service
    keeps) before the service gives it records or lets it change
    anything. Draft 1 would have let any signed-in session change the key.
  - **The service's interface**: every request, and what the service
    checks. The apps build their clients against it, on the preview
    service (4c). The checks are the spec; the paths are settled when the
    preview runs.
  - **Holders.** Draft 1's recovery record is now one shape for the
    recovery code and for each passkey, with a card as devices have. The
    keyring no longer names the recovery public key.
  - **Only a synced passkey with a working PRF holds the key**, and the
    app finds out by asking, never from a list of platforms. The PRF's
    input is fixed (`lit-notebook/1 prf`), user verification is always
    required, and **the app must take `prf.results` out of any passkey
    response before it goes to the service**, which Android's Credential
    Manager JSON carries.
  - **A device makes its own id** and keeps it across sessions; an
    approval ends with the new device accepting it; the approval's request
    carries the signing public key under its MAC.
  - **The service leaves the clock cap to the devices**, which would
    change one sentence of the format's “Clocks” at the freeze.
- **Where a passkey can carry a key** is a section of the spec, from each
  platform's own documentation (2026-11-23). Apple's is clear (iOS 18,
  macOS 15). Google's pages don't say that Google Password Manager returns
  the secret, and Microsoft's don't say Windows Hello does. So the four
  questions under “Waiting to hear from the apps,” 5.
- **What the apps should tell the website if it is wrong**: the spec's
  author could not read either app's repository. Its claims about the
  apps (iOS 26 as the target, Android API 26 and later, the Keychain and
  Keystore choices) are carried from draft 1.

### 2026-11-23, after the call

Recorded in full in `STUDY-DESK.md`, “Decisions,” 2026-11-23.

- **The website's plan for sync is written**: `STUDY-DESK.md`, “Order of
  work,” 4, steps 4a to 4l. **What the apps wait on, and when**: the
  spec's draft 2 (4a), the reference and test vectors (4b), and a preview
  service to build against (4c), all aimed at about December 15; the
  format freeze (4d), tentatively December 24; then sign-in on the service
  (4e), which waits on the Apple and Google credentials from BDR's side.
  The privacy page and terms (4j) are live before either app ships sync.

- **The website's sync lands with the apps', on February 10**, and the
  website opens the Study Desk to everyone that day, with the
  announcement. Until now the website's sync followed on its own
  schedule.
- **BVJ's side writes the encryption spec from draft 2 on, with its
  reference and test vectors, and builds the service.** The service's code
  lives in this repo, under `workers/`. This changes the call's “BDR's
  side builds” (worksheet item D7) and the 2026-10-09 arrangement that
  BDR's Claude drafts the spec and vectors. **The apps' part**: review the
  spec and the service's pull requests, and run the vectors in both apps
  (iOS IOS-108, Android NB15).
- **Passkeys carry the notebook key at launch, and the recovery code is
  the fallback** where a passkey can't (BVJ). **For BDR to confirm.**
  Draft 1 of the spec has it the other way around (the recovery code now,
  the passkey later), so its sections on setup, adding a device, and
  sign-in are out of date until draft 2. **Draft 2 is written** (the
  entry above). It makes passkeys part of the
  launch, where the call had them “if the schedule holds” (iOS IOS-106,
  Android NB13).
- **The spec's other open items, as BVJ answered them. For BDR to
  confirm.** The setup sentence as proposed; the reader types two of the
  recovery code's six groups back; seven days before a signed-in device
  that can't open the notebook may delete or replace it; setup suggests a
  second way in to a reader who has only a passkey; `deletedAt` stays
  among the plain fields. A reader with a passkey is offered a recovery
  code and not required to take one. **The reader chooses whether the key
  follows their Apple or Google account or stays only on their device**
  (item 4; BVJ), on every platform, and **at setup “follows my account”
  is shown first and recommended** (BVJ). For draft 2: an explicit
  setting, separate from how the reader signs in, with “follows my
  account” carried by a synced passkey and no key in iCloud Keychain
  itself. (Draft 2 writes it as whether the notebook has a passkey that
  opens it, which each device reads for itself, and not as a setting the
  service stores.) **Device signatures are reserved
  now and enforced later** (item 7): each device makes a signing key at
  launch and keeps its public half in its card, and nothing checks it
  until a later version.
- **The `ribbon` note marker leaves the website too** (BVJ), matching the
  call's decision that the bookmark picture leaves the apps' note markers.
  By the freeze, kind 2's marker list in `STUDY-DESK-FORMAT.md` will have
  six names, and every client will read `ribbon` and the older `bookmark`
  as `note`. **Not yet changed in the format or the website's code.**
  (**Changed on 2026-11-24**: the entry on step 4d, above.)
- **Kind 3, `hidden`, leaves the format by the freeze**, since the call
  dropped the hidden passage from all three. **Not yet changed in the
  format.** (**Changed on 2026-11-24**: the entry on step 4d, above.)
- **Notes from the Greek are in the website's version 1** (BVJ). A note
  started from the website's Greek tab or pane is an ordinary note on its
  verse (kind 2, no new field), with the Greek the reader selected put
  into its body. **All an app has to do is show Greek script in a note's
  body**, accents and breathings included.
- **The account owners**: BVJ the Cloudflare account, BDR the Apple
  developer account and, by BVJ's assignment, the Google Cloud project
  (ask 3 above, for BDR to accept). Who answers when the service breaks is
  not yet said. (Said later the same day: BVJ first and BDR second; the
  entry “BVJ on draft 2's choices,” above.)

### 2026-11-23, on the call

What BVJ and BDR decided together is in `STUDY-DESK.md`, “Decisions,”
2026-11-23, and on the call worksheet: plan C, February 10 held for sync
with a gate about December 15, simple bookmarks with synced labels, the
hidden passage dropped from all three, passkeys, one announcement on Ash
Wednesday with a private beta on all three, and the format freeze
tentatively on December 24.

### Earlier decisions that never reached the apps

- **2026-11-18: Collections are a new record kind, 12**, website only.
  The apps need only keep the records untouched (the format's principle
  6). `STUDY-DESK-FORMAT.md`, “Collections (kind 12)” and “Still open in
  this file,” names the two points to read closely: the website rewrites a
  collection when a highlight in it changes id, and the limits are 1,000
  members and 512 KB.
- **2026-11-10: no notes on a footnote** (`STUDY-DESK-FIXES.md`, E79). The
  website neither makes nor shows one, and the apps need not build one.
  `footnote` and `n` on a note stay reserved and are carried untouched.
  Pinned footnotes (kind 11) are not affected.
- **2026-11-10: the hidden passage is not on the website.** Overtaken on
  2026-11-23: dropped from all three, above.
