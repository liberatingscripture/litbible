# The lawyer questions: Fable's research and recommendations

**Researched 2026-11-29 and written up 2026-11-30 by Claude (Fable 5.2),
for BVJ, for step SK5, and for BDR.** It answers the list in
`STUDY-DESK.md`, “Order of work,” 4, “The lawyer questions, for Fable,” by
the same numbers, and adds one question found on the way (18).

**Added 2026-12-17, by Claude (Fable 5.2), for BDR's questions on what
iOS 2.3 tells App Store Connect** (`STUDY-DESK-FOR-THE-APPS.md`, the entry
of that date, “what iOS 2.3 will tell App Store Connect about accounts”):
**19**, United States export rules for the encryption (BDR's question 3);
an addition to **17**, what counts as “collected,” item by item (question
2); and **20**, found on the way, what Cloudflare keeps of each request
that LIT Bible can read (it bears on question 1). Each says what was read
that day. In these three, “LSC” is the Liberating Scripture Collective,
“LIT Bible” is the site and what keeps a reader's data, and “LIT” is the
translation (BVJ, 2026-12-14); the sections written in November use “LIT”
more loosely.

**This is research, not legal advice.** No lawyer has read it. BVJ decided
on 2026-11-26 that no lawyer is consulted for now, that Fable researches
each question, and that its recommendation is followed, “acknowledging we
understand that it can't give lawyer-level advice” (`STUDY-DESK.md`,
“Decisions,” 2026-11-26; `src/pages/CLAUDE.md`, rule 6). A law here can be
misread, can change, and can apply differently to facts this file doesn't
know. Where a recommendation rests on a source that was not read in full
for this, it says so.

- **Who uses it.** Step SK5 writes `/privacy`, `/terms/`, and the account's
  help and first-time words from these recommendations. Every proposed
  sentence here is a draft: the pages' words are BVJ's once approved. What
  the apps must act on is in `STUDY-DESK-FOR-THE-APPS.md` (the entry of
  2026-11-30, ask 25).
- **Step SK5 wrote the pages on 2026-12-14**, and BVJ answered its nine
  decisions the same day (`STUDY-DESK.md`, “Decisions,” that date, step
  SK5). **Where the pages differ from a sentence drafted here, the pages
  are what BVJ approved**:
  - **15.1** says “a search warrant or court order.” The page keeps that
    for what is in a notebook, and for details about an account adds “or
    … a subpoena the law makes us answer,” since this file's own reading
    of 18 U.S.C. 2703(c)(2) is that a subpoena reaches a short list of
    records.
  - **12.4** says “kept in the United States.” The page says “on servers
    in North America”: the database's location hint names a region, not
    a country, and production's database isn't made.
  - **9.1, 15.4, and 18** need a notice the service can put on a reader's
    devices. BVJ decided it is built before accounts open (2026-12-14),
    and it was (`STUDY-DESK-ENCRYPTION.md`, “A notice from the service”):
    the pages used each one's fallback until 2026-12-16 and carry the
    three promises since (that spec's “What the pages will say”). Two
    differ from the drafts here: 15.4's “Unless a court forbids it” reads
    “Unless a court or the law forbids it,” since one kind of request
    forbids telling with no court (18 U.S.C. 2709(c); the spec's “When
    one is written, and when it isn't”); and 18's “on your devices and on
    this page” is two sentences, the page first and the notice “as soon
    as the service is safe to run,” since a service switched off after a
    break-in answers no one.
  - **16** writes “no person does” and “LIT.” The pages say “No person at
    the Liberating Scripture Collective opens or reads it,” and name the
    site “LIT Bible” (BVJ, 2026-12-14).
  - **The spare key is opened at three moments, not two**: the software
    also opens it to lock it again if the service's secret is replaced
    (the spec's “Moving a record”), and `/privacy` says all three.
- **Each question has**: what the pages say now, what the sources say, one
  recommendation, what it asks of SK5 or of the apps, and how sure it is
  (High, Medium, or Low).
- **How the sources were read.** On 2026-11-29, word for word, from the
  official text, unless marked: *(mirror)* is an unofficial copy of an
  official text (Cornell's Legal Information Institute for the U.S. Code,
  gdpr-info.eu for the GDPR, one reprint of an Oregon opinion);
  *(secondary)* is a law firm's note or a news report; *(memory)* was not
  re-read for this and should be checked before anything leans on it alone.
  The list is at the end.
- **The facts it assumes.** The Liberating Scripture Collective (LSC) is an
  Oregon 501(c)(3). The website, the apps, and the account are free, with
  no ads and nothing sold. About 500 people use the apps and about 25 visit
  the site a day (BVJ, 2026-11-26). Accounts open with the apps on
  2027-02-10. An account keeps no name, email address, age, or address of
  origin. A notebook is at one of three settings (`STUDY-DESK-ENCRYPTION.md`,
  “What this protects, and what it doesn’t”): **the default**, where the
  service keeps a spare key and its code can open the notebook, and **the
  option, “End-to-end encryption,”** in its two forms, where it can't.

## Waiting on BVJ: answered 2026-11-30

Three recommendations would change a decision already recorded, so they
were put to BVJ with options and Fable's pick. **BVJ took the pick on all
three** (2026-11-30: “Yes, all three”; `STUDY-DESK.md`, “Decisions,” that
date). **A, B, and C are each decided as their Option 1.** The options not
taken stay here for the record. Everything else in this file is followed
as it stands.

**A. What `/privacy` promises about fighting a legal demand** (question 15).
- *Recorded* (BVJ, 2026-11-26, pick 2): LIT “answers a legal demand only as
  the law requires, says so on `/privacy`, and challenges demands that go
  too far.”
- *The trouble.* “Challenges” read as a flat promise commits a volunteer
  project to a court fight, with a lawyer, each time, inside a deadline
  that is often two weeks. A promise on a privacy page that isn't kept is
  itself a legal problem (question 16).
- *Option 1 (the pick; **decided**).* Promise what LIT can always do, and say the rest
  honestly: it gives only what a valid court order or warrant requires; it
  refuses or narrows a demand that isn't valid or asks for too much; and
  when that takes a court, it will look for legal help to make the fight.
- *Option 2.* Keep “challenges demands that go too far” as it is, and
  accept that it binds LIT to go to court or be in breach of its own page.
- *Option 3.* Say only “as the law requires,” and nothing about objecting.

**B. Whether the apps ask the App Store and Google Play for a reader's age
range** (questions 6 and 13).
- *Recorded* (BVJ, 2026-11-25, step 4j's decision 1): accounts are for 13
  and older, and “Nothing checks an age, and the service keeps none.”
- *The trouble.* Texas's law (in force since June 2026) and California's
  (from 2027-01-01) require an app's developer to ask the store or the
  system for each user's age category. Neither exempts a free, nonprofit,
  or general-audience app. California then treats the developer as knowing
  the age, which is what turns on the children's privacy law (COPPA) for a
  reader marked under 13.
- *Option 1 (the pick; **decided**).* Each app asks for the age category only where a
  law requires it, uses it for one thing (a device marked under 13 is not
  offered an account; reading and the notebook on the device are
  unchanged), keeps it nowhere, and never sends it to the service.
  `/privacy` says so. The website checks nothing.
- *Option 2.* Leave it as recorded. The apps would then be out of step
  with Texas's law now and California's in January, and `/privacy`'s
  promise not to knowingly collect from children could not be kept true
  in the apps.
- *Option 3.* Ask every reader everywhere the stores offer it. More than
  the laws ask, and California's forbids asking where no law requires it.

**C. How a reader learns that the Terms or the privacy policy changed**
(questions 4 and 8).
- *Recorded* (BVJ, 2026-11-25 and 2026-11-26: step 4j's decision 6 and
  Audit 9's decision 11): the effective date moves the day a material
  change lands, the page says what changed for 30 days, and the apps'
  What's New notes it. The Terms say that using the account after a change
  means accepting it.
- *The trouble.* Under the federal appeals court that covers Oregon, a
  changed term binds only a reader who had notice of it, and a line on a
  page they have no reason to revisit is not notice. For privacy, the
  FTC's stated view is that a quiet change that lets a service do more
  with what it already holds can be unfair or deceptive.
- *Option 1 (the pick; **decided**).* Once accounts are open: a change that matters is
  posted 30 days before it takes effect; each signed-in reader is shown it
  once inside the product (the website's account pages and each app); and
  a change that would let LIT do more with what a reader already synced
  never applies to that data without the reader's own action. The Terms'
  sentence gains “having been shown it.” It needs a small notice built on
  the website and in each app.
- *Option 2.* Keep what is recorded. A reader who never saw the line stays
  under the old terms, and a privacy change rests on the page alone.
- *Option 3.* Post 30 days ahead on the page, with no notice in the
  product. Fairer than today, and still not notice to most readers.

## The recommendations at a glance

| # | Question | Recommendation |
|---|----------|----------------|
| 1 | Minimum age | Keep 13 and the sentence; say “where you live” on both pages; add no parent's-permission rule for 13 to 17 |
| 2 | Liability | Keep the paragraph; name who it covers; add a carve-out, a severability sentence, and a successor sentence; no indemnity |
| 3 | Governing law and courts | Keep Oregon law and Oregon courts; make the courts sentence plainly exclusive; no county, arbitration, or class waiver |
| 4 | Assent | One sentence, the same on the website and in both apps, directly above the sign-in buttons, covering signing in and creating; no checkbox |
| 5 | A passkey's credential id | Yes, it is personal data, like every id the account keeps; write the pages that way |
| 6 | State app-store laws | The apps read the store's age category where a law requires it, and tell the stores before the release that adds accounts (**B; BVJ said yes, 2026-11-30**) |
| 7 | Who licenses, who contracts | Keep both; one sentence in the Terms says who does which; a signed note in LSC's records backs the license (**the note: “Version C,” BVJ, 2026-11-30**) |
| 8 | Notice of a change | 30 days ahead, shown once in the product, never reaching back over synced data (**C; BVJ said yes, 2026-11-30**) |
| 9 | Suspending or closing | Keep the right; say so on the reader's devices, look again when asked, and narrow “a law” |
| 10 | Sensitive data | Treat a default notebook as sensitive data everywhere; get consent at setup by a plain line before the button, with no question |
| 11 | Players and Do Not Track | Keep the words; make the three players load on a press |
| 12 | “Ask what we hold” | One paragraph for every reader: 30 days, who is responsible, why each thing is kept, where, and how to complain; no EU representative for now |
| 13 | Children | Keep the words; add what the apps do with an age range; promise nothing the service can't do |
| 14 | Apple's license, Play's audience | Stay on Apple's standard license; declare 13 and over on Play; LSC as the developer of record, or named |
| 15 | Legal demands | A warrant or court order only, only what it requires, a notice on the reader's devices unless a court forbids it, a yearly count; it refuses or narrows a demand and looks for legal help to contest one in court (**A; BVJ said yes, 2026-11-30**) |
| 16 | What the pages may promise | Ten rules and a table: every sentence names its setting or is true at both |
| 17 | The stores' forms | Answer for the default: the notebook is collected; don't claim Play's end-to-end exemption. **Added 2026-12-17**: everything the service keeps sits under the three types but its record of when and how an account is used, so add a fourth (Apple's “Other Usage Data,” Google's “Other actions”) |
| 18 | A breach (new) | Promise to tell readers on their devices and on the site, whatever the statute requires |
| 19 | U.S. export rules (new, 2026-12-17) | No filing is owed: no yearly report, no classification request, no email notice. Keep a one-page note of why. On iOS, answer that the app uses only the encryption in Apple's operating system, and set `ITSAppUsesNonExemptEncryption` to `NO`; Google Play asks nothing about encryption |
| 20 | What Cloudflare keeps (new, found 2026-12-17) | For a sample of requests, for 30 days, LIT Bible's Cloudflare account shows the caller's IP address, the page or path, and the browser (Cloudflare's documents; BVJ saw it, 2026-12-17). It is true of the live site today. `/privacy` says so, in one new sentence, with the sentences it touches reworded to agree |

## 1. The minimum age's wording

**Now.** `/terms/`: “You must be at least 13 to create an account, or older
if the law where you live sets a higher age for using an online service
without a parent’s permission.” `/privacy`, “Children,” says the same with
“the law of your country.” Nothing checks an age.

**What the sources say.**
- **COPPA** reaches a service directed to children, and “any operator that
  has actual knowledge that it is collecting or maintaining personal
  information from a child” (16 CFR 312.3); a child is under 13. The FTC's
  own guidance: the rule “does not require operators to ask the age of
  visitors,” but if an operator “later determines that a particular user
  is a child under age 13, COPPA’s notice and parental consent
  requirements will be triggered” (COPPA FAQ, A.12).
- **The GDPR**, Article 8: where consent is the basis for an online service
  offered directly to a child, the child must be “at least 16 years old,”
  and a member state may set “a lower age for those purposes provided that
  such lower age is not below 13 years” *(mirror)*. That is the “or older”
  in the sentence.
- **A minor's agreement.** Under the general law of contracts a person
  under 18 can usually walk away from an agreement *(memory; Oregon's age
  of majority, ORS 109.510, not re-read)*. Three state laws now say it for
  apps: a developer may not enforce “a contract or a provision of a terms
  of service agreement against a minor” without the parent's consent that
  the store collects (Texas Bus. & Com. Code 121.056(a)(1); Utah Code
  13-76-202(4)(a) from 2027-05-06; Louisiana from 2027-07-01).
- **Oregon's privacy act** defines a child as under 13 and adds limits for
  13 to 15 only on advertising and selling data (ORS 646A.570(5),
  646A.578(2)(c) and (d)), which LIT does neither of.

**Recommendation.** Keep 13, and keep the sentence. Change two words on
`/privacy` so both pages say “the law where you live” (the newest age laws
are states', not countries'). **Add no rule that a reader of 13 to 17
needs a parent's permission.** No law asks it of a free account with no
ads and nothing sold; a minor can walk away from the Terms whether or not
the page asks for a parent; in the states with app-store laws the store
collects the parent's consent to the download and tells the app; and such
a rule would turn away the readers the LIT most wants to be safe for, a
teenager in a home that rejects them, for no legal gain. Accept that the
Terms may not hold against a reader under 18: they ask almost nothing of a
reader.

**For SK5.** `/privacy`, “Children”: “the law where you live.” Nothing
else. What the apps do with an age range is questions 6 and 13.

**How sure.** High on COPPA and the GDPR ages; Medium on the contract
point, which is general law not re-read for this.

## 2. The paragraph limiting liability

**Now.** `/terms/`, “No promises beyond these”: “To the fullest extent the
law allows, the Liberating Scripture Collective and its volunteers and
contributors are not liable for lost data or for any indirect or
consequential damages from your use of the website, the apps, or the
account. Some places don’t allow these limits, so they may not all apply
to you.”

**What the sources say.**
- **Oregon enforces a limit for ordinary carelessness and not for worse.**
  The Oregon Supreme Court, describing its own earlier case: it
  “distinguished between releases from liability for ordinary negligence
  and releases involving more serious misconduct, concluding that the
  latter violate public policy, but that the former are not necessarily
  unenforceable” (*Bagley v. Mt. Bachelor, Inc.*, 356 Or 543 (2014), note
  10, on *K-Lines v. Roberts Motor Co.*, 273 Or 242 (1975)) *(mirror)*.
  *Bagley* itself threw out a ski pass's release as unconscionable, on
  facts unlike LIT's: a paying customer, no bargaining power, a serious
  injury, and a business that alone could have prevented it. The court
  weighed whether the service was “an essential public service.” A free
  notebook sync that a reader can decline, with a backup file the Terms
  tell them to keep, sits at the easy end of that test.
- **Volunteers have protection of their own**, whatever the Terms say.
  Federal law: “no volunteer of a nonprofit organization or governmental
  entity shall be liable for harm caused by an act or omission of the
  volunteer on behalf of the organization” when acting within their
  responsibilities and when the harm “was not caused by willful or
  criminal misconduct, gross negligence, reckless misconduct, or a
  conscious, flagrant indifference to the rights or safety of the
  individual harmed” (42 U.S.C. 14503(a)) *(mirror)*. Oregon: an unpaid
  director's or officer's liability “shall be limited to gross negligence
  or intentional misconduct,” and that “does not affect the civil
  liability of the entity” (ORS 65.369(1) and (2)). Neither covers the
  Collective itself or anyone paid.
- **Who the words reach.** “Volunteers and contributors” covers BDR if BDR
  is unpaid. A paid contractor, or a company in whose name an app is
  published, is not plainly either word. A person who is not a party can
  rely on a limit only if the words were written to reach them.
- **Apple's rule for any license a developer writes**: it “may not limit
  Your liability to the End-User beyond what is permitted by applicable
  law” (Apple's minimum terms, 5). “To the fullest extent the law allows”
  already matches it.
- **Indemnity** (the reader paying LIT's costs): no source asks for it, and
  Apple's own standard license has none. Against individual readers of a
  free service it would be hard to enforce and out of character.

**Recommendation.** Keep the paragraph and its plain voice, and add four
things. No indemnity clause, no dollar cap, and no arbitration.
1. **Name who is covered**: “the Liberating Scripture Collective, its
   directors, officers, and volunteers, and anyone who builds or runs the
   website, the apps, or the account on its behalf.”
2. **The carve-out**: “This doesn’t limit liability for gross negligence,
   recklessness, or intentional wrongdoing, or any liability the law
   doesn’t let an agreement limit.” It gives up nothing Oregon would
   enforce, and it keeps a court from striking the whole paragraph.
3. **Severability**, in the page's closing section: “If a court finds that
   part of these terms can’t be enforced, the rest still applies.”
4. **A successor**: “If the LIT Bible passes to another organization that
   carries it on, these terms and the promises in our Privacy Policy go
   with it, and we will say so here as we would any change.” Under the
   default a successor would hold the service's secret, so `/privacy`
   carries the same sentence (question 16).

**For SK5.** The four additions to `/terms/`; the successor sentence on
`/privacy` too. Who publishes each app is question 14.

**How sure.** High that the carve-out matches Oregon law; Medium that the
paragraph would be enforced as written for ordinary carelessness (no
Oregon case on a free online service was found).

## 3. Governing law and the courts (Oregon)

**Now.** `/terms/`, “The law that applies”: Oregon and United States law
govern; “A dispute about them is for the state or federal courts in
Oregon, unless the law where you live lets you bring it there. Nothing in
these terms takes away a right that the law where you live gives you and
doesn’t let an agreement change.”

**What the sources say.**
- **Oregon lets parties choose their law**: “the contractual rights and
  duties of the parties are governed by the law or laws that the parties
  have chosen,” and “In a standard-form contract drafted primarily by only
  one of the parties, any choice of law must be express and conspicuous”
  (ORS 15.350(1) and (2)). The choice gives way where it would
  “Contravene an established fundamental policy” of the law that would
  otherwise govern (ORS 15.355(1)(c)). For an Oregon resident who agrees
  in Oregon, Oregon law governs a consumer contract anyway (ORS
  15.320(4)).
- **Oregon protects its own consumers from a faraway court** (ORS
  81.150(2): a consumer may revoke a clause requiring “a forum that is not
  in this state”). LIT's forum is Oregon, so it doesn't bite.
- **Readers elsewhere keep their own protections.** Apple's standard
  license does the same thing the Terms do: for citizens of the EU,
  Switzerland, Norway, and Iceland “the governing law and forum shall be
  the laws and courts of your usual place of residence.” The Terms' two
  “unless” sentences already concede this for every reader.
- **A courts clause is read as optional unless it says otherwise.** Federal
  courts in the Ninth Circuit treat a forum clause as permissive unless it
  has words of exclusivity (*Hunt Wesson Foods v. Supreme Oil Co.*, 817
  F.2d 75 (9th Cir. 1987)) *(memory)*. “Is for the state or federal courts
  in Oregon” could be read either way.

**Recommendation.** Keep Oregon law and Oregon courts as BVJ approved
them, in their own headed section (which is what “conspicuous” asks).
Change one sentence so the choice of courts is plainly exclusive: “A
dispute about them must be brought in the state or federal courts in
Oregon, and not elsewhere, unless the law where you live gives you the
right to bring it where you live.” Add nothing else: no county (any Oregon
court will do, and LSC's county isn't in the repo), no arbitration, no
class-action waiver, no jury waiver, and no shortened time to sue. Each of
those is where consumer terms get struck down, and none protects a free
service.

**For SK5.** The one sentence.

**How sure.** High on Oregon's choice-of-law statutes; Medium on the
exclusivity point, from memory.

## 4. Assent

**Now.** The website's sign-in page says, in the small hint below its
buttons and after a sentence about passkeys, “Creating an account means
you agree to the Terms of Use and are old enough to have one.” The apps'
sign-in shows no Terms line. `/terms/`: “Using the account after a change takes effect means you
accept the new terms.”

**What the sources say.**
- **The test** (*Berman v. Freedom Financial Network*, 30 F.4th 849 (9th
  Cir. 2022), read in the court's own copy): without proof that a reader
  actually knew of the terms, an agreement exists “only if: (1) the
  website provides reasonably conspicuous notice of the terms to which the
  consumer will be bound; and (2) the consumer takes some action, such as
  clicking a button or checking a box, that unambiguously manifests his or
  her assent to those terms.”
- **Conspicuous** means “displayed in a font size and format such that the
  court can fairly assume that a reasonably prudent Internet user would
  have seen it.” The notice that failed was “printed in a tiny gray font
  considerably smaller than the font used in the surrounding website
  elements.” Links must look like links: “Simply underscoring words or
  phrases ... will often be insufficient”; a contrasting color is the
  customary sign.
- **The click must be tied to the terms**: “A user’s click of a button can
  be construed as an unambiguous manifestation of assent only if the user
  is explicitly advised that the act of clicking will constitute assent.”
  The court's own model: “By clicking the Continue >> button, you agree to
  the Terms & Conditions,” and, from an app, “By creating an Uber account,
  you agree to the TERMS OF SERVICE & PRIVACY POLICY.” LIT's sentence is
  of this kind.
- **Context helps LIT.** A person who makes an account expects “some sort
  of continuing relationship” with terms (*Chabolla v. ClassPass*, 9th
  Cir. 2025, quoting earlier cases). The same case refused to find assent
  where the button's label and the notice's words didn't match.
- **A changed term binds only with notice**: “in order for changes in terms
  to be binding pursuant to a change-of-terms provision in the original
  contract, both parties to the contract—not just the drafting party—must
  have notice of the change in contract terms” (*Stover v. Experian*, 978
  F.3d 1082 (9th Cir. 2020)); a reader has “no obligation to check the
  terms on a periodic basis” (*Douglas*, quoted there). The burden of
  showing notice is the drafter's (*Jackson v. Amazon.com*, 65 F.4th 1093
  (9th Cir. 2023)).

**What follows.** The website's sentence has the right words in a weak
place: small, under the button, after another line, and about “creating”
only, while under the spare key plan the first two buttons are “Sign in
with Apple” and “Sign in with Google,” where a first sign-in makes the
account. An account made in an app today agrees to nothing. And “using the
account after a change means you accept” works only for a reader who was
shown the change.

**Recommendation.** One sentence, the same on the website and in both
apps, **directly above the sign-in buttons**, in the page's ordinary text
size and color, with both links styled as the site's links are: “By
signing in or creating an account, you agree to our Terms of Use and
confirm that you are old enough to have an account. Our Privacy Policy
says what we keep.” It shows whenever the buttons show, so a reader who
signs in again after a change agrees to the terms as they then stand. No
checkbox: the Ninth Circuit accepts this form when it is conspicuous, and
a checkbox adds a step for every reader. Assent to changes is question 8.

**For SK5 (and SK4, which rebuilds the sign-in page).** Move and reword
the sentence. **For BDR**: the same sentence in each app (ask 25.4).

**How sure.** High on the test; Medium on how a court would see any one
screen, which is always judged on its own look.

## 5. Whether a passkey's credential id is “personal data”

**What the sources say.** Oregon's act: personal data is “data, derived
data or any unique identifier that is linked to or is reasonably linkable
to a consumer or to a device that identifies, is linked to or is
reasonably linkable to one or more consumers in a household” (ORS
646A.570(13)(a)). A credential id is a unique identifier tied to one
reader's account. So are the account's id, a passkey's public key, the id
Apple or Google gives, and a device entry's id. None is “deidentified
data,” which must be data that cannot “be linked to” a consumer or their
device (646A.570(11)). The GDPR and COPPA count such identifiers too.

**What it changes.** Little today. The act applies at “100,000 or more
consumers” in a year, or 25,000 with a quarter of revenue from selling
data (646A.572(1)(a)), counted in Oregon residents; LIT has about 500 app
users anywhere. Accounts would count toward that number. The act would let
LIT do what it does: it “may require the consumer to use an account the
consumer created previously” to make a request (646A.576(2)), and need not
“comply with a consumer’s request” it “[c]annot reasonably associate ...
with personal data” (646A.583(2)(b)).

**Recommendation.** **Yes: treat every id the account keeps as personal
data**, and write the pages that way. Never call the account anonymous.
That it “keeps no name or email address” stays, because it is true and it
is the point. The list “What the service keeps, and can read” is the
account's personal data. Once a year, count accounts and mailing-list
addresses against the thresholds (Oregon's, and the lower ones in
Delaware and Maryland: 35,000).

**For SK5.** Nothing to add; a check that no sentence says or implies
“nothing personal.” `/privacy` already says “We collect personal
information only when you choose to: when you subscribe, write to us, or
create an account.”

**How sure.** High.

## 6. The state app-store laws (the apps', with BDR)

**Where each stands on 2026-11-29.**

| Law | In force | What it asks of a developer |
|-----|----------|-----------------------------|
| **Texas** SB 2420, Bus. & Com. Code ch. 121 | **Yes, pending appeal.** Blocked 2025-12-23; the Fifth Circuit stayed the block (“Texas has made a strong showing that it is likely to succeed”), and Apple applied it to new Texas accounts “starting June 4, 2026.” The Supreme Court left the stay in place *(secondary)*; the appeal isn't decided | Give each store an age rating (121.052); tell each store “before making any significant change to the terms of service or privacy policy,” which includes a change in “the type or category of personal data collected, stored, or shared” (121.053); “create and implement a system” to use the store's data to verify each user's age category and, for a minor, the parent's consent (121.054); use that data only for age limits, compliance, and safety, and delete it “on completion of the verification” (121.055); don't enforce terms against a minor without that consent, and don't share the data (121.056). Good-faith reliance on the store is a defense (121.056(c)). Enforced as a deceptive trade practice (121.101) |
| **California** AB 1043, as amended by AB 1856 (2026, ch. 184), Civ. Code 1798.500 to 1798.505 | **From 2027-01-01** | “A developer shall request a signal ... when the application is downloaded onto, and launched from, a particular device.” A developer that receives one “shall be deemed to have actual knowledge of the age range of the user,” in the app and on the developer's own website where an account for it is made or signed in to from that device. For an app already installed, ask “before July 1, 2027.” Don't ask where no law requires it (1798.501(e)), and don't share the signal. The Attorney General alone enforces: up to $2,500 “per affected child” for a negligent violation and $7,500 for an intentional one. A developer's good-faith effort is a defense to a wrong signal (1798.503(c)) |
| **Utah** SB 142 (2025), as amended by HB 498 (2026), Utah Code 13-76 | **Developer duties from 2027-05-06** | Verify the age category and a minor's parental consent through the store; “notify app store providers of a significant change”; don't enforce terms against a minor without verified consent; don't share the data. A harmed minor or parent may sue for $1,000 a violation. Good-faith reliance is a safe harbor |
| **Louisiana** HB 977 (2026), replacing Act 481 of 2025 | **From 2027-07-01** | The same shape; the store's signal controls unless the developer actually knows better. The Attorney General enforces *(secondary)* |

None exempts a free app, a nonprofit's app, or an app for a general
audience (the Texas and California texts were read whole for this).

**The stores' tools.** Apple: the Declared Age Range API gives the age
category and says whether a law applies to this reader; PermissionKit's
Significant Change API asks a parent's consent to a significant update;
a server notification reports a parent's revoked consent; all of it needs
a build “against the iOS 26.2 and iPadOS 26.2 SDKs, or later.” Apple's
words: “developers are responsible for their own age restrictions,” and
“it’s the developer’s responsibility to determine when there’s a
significant change.” Google: the Play Age Signals API (beta) gives age
ranges “for eligible users in these states,” and a significant change is
reported on the Age Signals page in Play Console, with no new build.

**Recommendation (B, above; BVJ said yes, 2026-11-30).** For both apps, before the
release that adds accounts:
1. **Ask for the age category where a law requires it**, and nowhere else:
   Texas now, California from 2027-01-01, Utah from 2027-05-06, Louisiana
   from 2027-07-01. The stores' tools say which readers those are.
2. **Use it for one thing.** A device marked under 13 is not offered an
   account, and one already signed in there stops syncing with a plain
   message. Reading, the notebook on the device, and everything else are
   unchanged. A reader of 13 to 17 has the account as anyone does.
3. **Keep it nowhere.** Not stored past the check, not sent to the notebook
   service, not logged.
4. **Tell each store before the accounts release**, as a significant
   change (a new kind of data is kept), and again before the privacy
   policy changes for the spare key if that lands separately.
5. **The website checks nothing.**

**For BDR.** Ask 25.1 and 25.2. **For SK5**: one sentence in `/privacy`,
“Children” (question 13).

**How sure.** High on the texts read; Medium on Texas's future (the appeal
could end it) and on Louisiana, whose final act was not read, only the
bill.

## 7. Who licenses and who contracts

**Now.** `/read`, “License and reuse”: the LIT is “© 2024 by Brandon C.
Vélez Johnson” and “I grant the permissions below,” which “apply to the
LIT text and footnotes, and to the book introductions, glossary, and
articles on this site, as written by the Liberating Scripture Collective.”
`/terms/`: the Collective is the party. (The audit's other point, that the
license didn't name the introductions, glossary, and articles, is already
mended: it names them now.)

**What the sources say.** “Copyright in a work ... vests initially in the
author or authors of the work. The authors of a joint work are coowners”
(17 U.S.C. 201(a)); for a work made for hire the employer is the author
(201(b)); and “A transfer of copyright ownership ... is not valid unless
an instrument of conveyance, or a note or memorandum of the transfer, is
in writing and signed by the owner of the rights conveyed” (204(a))
*(mirror)*. So a license granted by “I” is as good as BVJ's ownership of
each part. If other members of the Collective wrote some of the notes,
introductions, glossary entries, or articles, those parts are theirs, or
jointly owned, unless a signed writing says otherwise.

There is nothing wrong with two names. The owner of a text licenses it;
the organization that runs a service contracts for it. The pages should
say that once.

**Recommendation.** Keep both, and connect them.
1. **One sentence in `/terms/`, “Reading and sharing the LIT”**: “The LIT
   is © Brandon C. Vélez Johnson, who licenses it to you under those
   terms. The Liberating Scripture Collective publishes it and runs the
   website, the apps, and the account.”
2. **A signed note in LSC's records** (BVJ's to do, not SK5's): each person
   who wrote part of the published material confirms in writing that BVJ
   owns the copyright in it (or licenses it to BVJ to sublicense), and BVJ
   gives LSC, and whoever publishes each app, permission to publish the
   LIT. One page, signed, kept with LSC's papers.

**For SK5.** Sentence 1. **For BDR**: who the publisher of each app is
(question 14).

**How sure.** High on the statute; the facts of who wrote what are BVJ's
to know.

**Decided 2026-11-30: “Version C”** (`STUDY-DESK.md`, “Decisions,” that
date). BVJ keeps the copyright, gives LSC a lasting written permission to
publish now, leaves the copyright to LSC by will, and signs a durable power
of attorney. What that settles here:
- **Who wrote what.** BVJ wrote all of the published content (the
  translation, footnotes, book introductions, glossary, and articles), so
  recommendation 2's first half needs no one else's signature. The note
  says so in BVJ's own statement. `/read` is to say “as published by” the
  Collective where “Now,” above, quotes “as written by” (BVJ, the same
  day; its own pull request).
- **Work made for hire.** A work “prepared by an employee within the
  scope of his or her employment” is the employer's unless both “have
  expressly agreed otherwise in a written instrument signed by them” (101
  and 201(b)). The note is that instrument: the LIT is BVJ's, whatever
  BVJ's role at LSC is or becomes.
- **The note is a nonexclusive license**, which is not a “transfer of
  copyright ownership” (17 U.S.C. 101), so BVJ stays the owner. It is
  written and signed because such a license then “prevails over a
  conflicting transfer of copyright ownership” (205(e)).
- **Sentence 1 holds as written**: BVJ is still the owner and the one who
  licenses the LIT to readers. It would change only when the copyright
  passes to LSC.
- **Why the will is part of it.** A grant made during life, “otherwise
  than by will,” can be ended 35 to 40 years after it by the author, or
  after the author's death by the spouse and children, “notwithstanding
  any agreement to the contrary” (203(a)). A gift by will can't.
- **Where it stands.** The note, the will's clauses, and the power of
  attorney are drafted and not signed. They are BVJ's private papers and
  are not in this repository.

## 8. Notice of a change

**Now.** Both pages: the effective date moves, “what changed” stays at the
top for at least 30 days, and the apps note it. (The two different periods
the audit found are already one: both pages say 30 days since Audit 9's
decision 11.) The notice appears when the change is already in force, and
only on the page and in an app store's release notes.

**What the sources say.**
- **Terms**: a change binds a reader who had notice of it, and not one who
  didn't (*Stover*, *Douglas*, and *Jackson*, under question 4).
- **Privacy**: the FTC, 2024: “It may be unfair or deceptive for a company
  to adopt more permissive data practices ... and to only inform consumers
  of this change through a surreptitious, retroactive amendment to its
  terms of service or privacy policy,” and “A business that collects user
  data based on one set of privacy commitments cannot then unilaterally
  renege on those commitments after collecting users’ data.”
- **California's privacy-policy law** asks a policy to “Describe the process
  by which the operator notifies consumers ... of material changes” (Bus.
  & Prof. Code 22575(b)(3)). The page does.
- **Oregon's act**, if it ever applied, asks consent for a new use that is
  not “reasonably necessary for and compatible with” the stated purposes
  (ORS 646A.578(2)(a)).
- **The app-store laws** ask the developer to tell the store first (question
  6), and the store then asks a minor's parent again.

**Recommendation (C, above; BVJ said yes, 2026-11-30).** Once accounts are
open:
1. **Thirty days ahead.** A change that matters is posted, with the date it
   takes effect, 30 days before that date. A change that only adds
   protection, or that a law or a security problem forces, can take effect
   at once.
2. **Shown once in the product.** Every signed-in reader sees it once, on
   the website's account pages and in each app: what changed in a
   sentence, the date, and the link. An app store's What's New stays, as a
   courtesy and not as the notice.
3. **Never reaching back.** A change that would let LIT do more with what
   a reader already synced does not apply to that data without the
   reader's own action. The spare key plan already works this way:
   notebooks set up before it count as having the option on.
4. **The Terms' sentence becomes**: “If you keep using your account after
   a change takes effect, having been shown it, you accept the new terms;
   if you don’t, you can delete your account at any time.”

Until accounts open, a change takes effect when it is posted, as now:
there is no account holder to notify but the testers.

**For SK5**: the words on both pages, and `src/pages/CLAUDE.md`, rule 4,
which still describes today's promise until those words change. The notice in the product is a small build of its own on the
website, and BDR's in the apps (ask 25.5).

**How sure.** High on the cases and the FTC's statement; the remedy is a
judgment about what is proportionate for a small service.

## 9. Suspending or closing an account, and the 90 days' carve-out

**Now.** `/terms/`: “We may suspend or close an account used in these
ways. Since we can’t read notebooks, we would decide only from how the
service is being used.” And the account service ends with 90 days'
notice, “unless a security problem or a law requires us to act sooner.”
The service has no code that suspends an account; the runbook can delete
one.

**What the sources say.** No United States law found requires a free
service to warn or to hear an appeal before closing an account. Fairness
rules for consumer terms elsewhere (the EU's and the UK's) look hard at a
right to end a service without notice or reason *(memory)*, and the EU's
Digital Services Act asks a hosting service offered in the EU to give its
reasons *(memory; whether LIT's service is offered there is the same
question as in 12)*. Apple's standard license, for comparison, keeps the right to
“change, suspend, remove, disable or impose access restrictions or limits
on any External Services at any time without notice or liability.”

**What matters more than the law here.** LIT keeps no email address, so a
reader whose account closes would otherwise see only syncing that fails.
And under the spare key the sentence “Since we can’t read notebooks” is
no longer true of a default reader.

**Recommendation.** Keep the right, and add three small promises.
1. **Say so where the reader will see it.** “If we suspend or close an
   account, your devices will say so the next time they try to sync, with
   the reason in a few words and how to write to us.” This needs the
   service to answer a suspended account with a named refusal that each
   client shows, which doesn't exist yet. If it isn't built, leave this
   promise out; don't write it on trust.
2. **A second look.** “If you think we got it wrong, write to us and we
   will look again.”
3. **What a reader keeps.** “Your notebook stays on each of your devices.”
4. **Replace the reading sentence** with one true at every setting: “We
   never open a notebook to decide; we decide only from how the service is
   being used.”
5. **Narrow the carve-out**: “unless a security problem, a court, or the
   law requires us to act sooner, and then we will say so as soon as we
   can.”

**For SK5.** Sentences 2 to 5 at once; sentence 1 only with the service's
refusal (a new item for the spare key's building session to size, with
the notices in questions 8 and 15).

**How sure.** Medium: the United States side is an absence of a rule, and
the EU side was not read for this.

## 10. Sensitive data

**The question.** Now that the service can open a default reader's
notebook: are notes that may reveal religious belief, sexuality, or abuse
“sensitive data” under Oregon's, Colorado's, and similar acts, and
special-category data in the EU, and what consent or notice does that ask?

**What the sources say.**
- **Oregon**: sensitive data is personal data that “Reveals a consumer’s
  racial or ethnic background, national origin, religious beliefs, mental
  or physical condition or diagnosis, sexual orientation, status as
  transgender or nonbinary, status as a victim of crime or citizenship or
  immigration status” (ORS 646A.570(18)(a)(A)). A controller may not
  “Process sensitive data about a consumer without first obtaining the
  consumer’s consent” (646A.578(2)(b)).
- **Oregon's “consent”**: “an affirmative act by means of which a consumer
  clearly and conspicuously communicates the consumer’s freely given,
  specific, informed and unambiguous assent,” through an interface with no
  mechanism that obtains it “by obscuring, subverting or impairing the
  consumer’s autonomy, decision-making or choice,” and “The consumer’s
  inaction does not constitute consent” (646A.570(6)). Taking it back must
  be “at least as easy” as giving it, and processing then stops within 15
  days (646A.578(1)(d)).
- **Colorado**: “personal data revealing racial or ethnic origin, religious
  beliefs, a mental or physical health condition or diagnosis, sex life or
  sexual orientation, or citizenship or citizenship status,” and no
  processing of it “without first obtaining the consumer’s consent” (C.R.S.
  6-1-1303(24) and 6-1-1308(7), as enacted in 2021; later amendments not
  re-read).
- **Whether either applies.** Not today. Oregon's reaches nonprofits (“The
  law takes effect for nonprofits on July 1, 2025”: Oregon Department of
  Justice) but only at 100,000 Oregon consumers; Colorado's threshold is
  the same size *(secondary)*.
- **The GDPR**: “Processing of personal data revealing ... religious or
  philosophical beliefs ... or data concerning a natural person’s sex life
  or sexual orientation shall be prohibited,” unless, among other grounds,
  “the data subject has given explicit consent,” or the processing is by a
  “not-for-profit body with a ... religious ... aim” about “persons who
  have regular contact with it in connection with its purposes,” with the
  data “not disclosed outside that body without the consent of the data
  subjects” (Article 9(1), 9(2)(a), and 9(2)(d)) *(mirror)*. The EU's top
  court reads “revealing” broadly, to cover what can be inferred
  *(memory: cases C-184/20 and C-252/21)*. Whether the GDPR reaches LIT at
  all is question 12.

**What follows.** A notebook kept beside a Bible translation will often
show what a reader believes. Some will show whom they love, their gender,
their health, or what was done to them. Under the default the service
holds that in a form its code can open, so it processes it. With the
option on it holds sealed records it can't open, and whether holding them
counts as processing what they reveal is unsettled; the same consent
covers it.
The laws that would demand consent don't bind LIT today. The promise the
LIT makes its readers does.

**Recommendation.** **Treat a default notebook as sensitive data,
everywhere, and get consent in the way the strictest of these laws
describes, though none applies yet.**
1. **At setup, one plain line before the button**, in ordinary text: that
   LIT's service keeps a spare key and so can open the notebook, that no
   person does, and where “End-to-end encryption” is turned on. Pressing
   the setup button after reading it is the affirmative act. It stays a
   line and never becomes a question or a checkbox, as BVJ decided; the
   record already has the line “saying what the default is”
   (`STUDY-DESK-ENCRYPTION.md`, “Setting up the first device,” 4). What
   this adds is that the line must say the service *can open the
   notebook*, in those plain terms, and sit where a reader sees it before
   acting.
2. **`/privacy` says what a notebook may reveal**, in a sentence, and that
   the default rests on the reader's choice at setup, which they take back
   by turning the option on or deleting the account.
3. **The contents are used for nothing but syncing**: no reading, no
   analysis, no counting of words, at any setting. Already true; keep it
   said.
4. **A written assessment exists**: the spec's “What this protects, and
   what it doesn’t” with this section is what Oregon's act would ask for
   (ORS 646A.586) if it ever applied. No new document.

**For SK5.** The setup line's words; the `/privacy` sentence. **For BDR**:
the same line at setup in each app (ask 24 already covers setup).

**How sure.** High on the definitions; Medium on the GDPR's reach and on
sealed data.

## 11. The embedded players and Do Not Track

**Now.** `/privacy` says the podcast page's YouTube, Spotify, and Apple
Podcasts players and the Support page's Give Lively form contact those
companies when they load, “before you press play or give,” and may set
cookies under their own policies; and that the site “works the same with
the signal on or off.” BVJ left “whether YouTube moves to its no-cookie
address, or each player loads on a press” for later (2026-11-26).

**What the sources say.** California's law asks a covered policy to
“Disclose how the operator responds to Web browser ‘do not track’
signals” and to “Disclose whether other parties may collect personally
identifiable information about an individual consumer’s online activities
over time and across different Web sites when a consumer uses the
operator’s Web site” (Bus. & Prof. Code 22575(b)(5) and (6)). It covers a
site “operated for commercial purposes” and a “consumer” who “seeks or
acquires, by purchase or lease, any goods, services, money, or credit”
(22577(c) and (d)), so it probably doesn't reach a free site with nothing
to buy. The page meets both duties anyway. Oregon's opt-out signals
concern selling data and targeted advertising (ORS 646A.578(5)(c)); LIT
does neither. In the EU, storing a cookie before a visitor agrees needs
consent *(memory; the ePrivacy Directive, Article 5(3))*.

**Recommendation.** **Keep the words exactly as they are, and make the
three players load only when the reader presses play** (a still picture
and a button until then, in each player's present shape). Then nothing on
the site contacts another company until a reader asks it to, “we don’t
track you across sites” needs no exception for the podcast page, and the
EU cookie question goes away. Give Lively's form stays as it is, with its
sentence: a reader on the Support page came to give. Until the players
change, today's sentences are accurate and enough.

**For SK5.** Nothing in the words. The players are a change to
`found-in-translation-podcast.astro` of its own (`src/pages/CLAUDE.md`,
“The podcast page,” holds their shapes); afterward the “External links”
and Do Not Track sentences get shorter.

**How sure.** High that the words meet California's two duties; Medium on
the rest.

## 12. The worldwide “ask what we hold”

**Now.** `/privacy`, “Your choices”: wherever a reader lives they can ask
what LIT holds and ask to correct or delete it, through the contact page;
an account “keeps no name or email address, so we can’t find it from a
message: what it holds is shown, and deleted, on any device signed in to
it.” There is no time to answer, and nothing on a lawful basis, who is
responsible, where data is kept, or where to complain.

**What the sources say.**
- **Time.** Oregon: “without undue delay and not later than 45 days,” with
  one extension of 45 (ORS 646A.576(5)(a)). The GDPR: one month, which may
  be extended by two *(Article 12(3), memory)*, and a refusal must say so
  “at the latest within one month” with the right to complain (12(4))
  *(mirror)*.
- **An account that can't be found from a message.** Both laws allow it.
  Oregon: a controller “may require the consumer to use an account the
  consumer created previously” (646A.576(2)), need not keep data “in
  identifiable form” in order to authenticate a request (646A.583(2)(a)),
  and may ask for what it needs to authenticate (646A.576(5)(d)). The
  GDPR: where a controller “is not in a position to identify the data
  subject,” the access, correction, and deletion articles “shall not apply
  except where the data subject ... provides additional information
  enabling his or her identification” (Article 11(2)) *(mirror)*. Showing
  and deleting the data inside the signed-in account is the answer both
  expect.
- **An appeal.** Oregon asks for a way to appeal a refusal (646A.576(6)).
- **Whether the GDPR applies.** It reaches a controller outside the EU
  where processing relates to “the offering of goods or services,
  irrespective of whether a payment ... is required, to such data subjects
  in the Union” (Article 3(2)(a)) *(mirror)*. The regulators: “the mere
  accessibility of the controller’s ... website in the Union,” or “the use
  of a language generally used in the third country where the controller
  is established, is insufficient”; what counts is a language or currency
  of a member state, or “the mentioning of customers or users who are in
  the Union” (EDPB Guidelines 3/2018, quoting Recital 23). An English-only
  site by an Oregon nonprofit, promoted nowhere in Europe, is probably
  outside it. The apps being listed in European storefronts is the one
  fact that points the other way, and it is BDR's choice of countries.
- **If it did apply**, Article 13 asks for the controller's identity, the
  purposes and the lawful basis, who receives the data, transfers out of
  the EU, how long, the rights, and the right to complain; and Article 27
  asks for a representative in the EU unless processing is “occasional,”
  which a sync service is not *(mirror)*.
- **Where the data is.** Cloudflare self-certifies to the EU-U.S. Data
  Privacy Framework (its privacy policy), which stands: the EU's General
  Court upheld it on 2025-09-03 and an appeal is pending *(secondary)*.
  Brevo is a French company (its privacy policy). The preview's database
  is in western North America (the service's README); production's
  location is chosen when it is made.

**Recommendation.** **One paragraph for every reader, wherever they live**,
with no section for Europe (naming European readers is itself one of the
signs of offering a service there, and the same facts serve everyone):
1. **A time**: “We answer within 30 days.” It meets both laws' clocks.
2. **Who is responsible**: the Liberating Scripture Collective, reached
   through the contact page (already in “Scope”; repeat it here).
3. **Why each thing is kept**, in plain words that also state a lawful
   basis: the account and syncing, to give you what you asked for; what is
   in a default notebook, because you chose that at setup and can take it
   back; the mailing list, because you subscribed; a message, to answer
   it; security reports and request counts, to keep the site working and
   safe.
4. **Where**: “The account’s data is kept in the United States, on
   Cloudflare. The mailing list is kept by Brevo, a company in France.”
   (BVJ picks a United States location when production's database is
   made, so the sentence is true.)
5. **A second look, and the regulator**: “If you think we got it wrong,
   write to us and we will look again. You can also complain to the
   privacy regulator where you live.”
6. **The account**: keep today's sentence, and add that a request about an
   account is made from a device signed in to it, which is also how it is
   kept from anyone else.
7. **No EU representative for now.** It is the one thing the GDPR would
   ask that this leaves undone, and it is a paid service a volunteer
   project of this size has no clear duty to buy. Look again if the apps
   are promoted in Europe, if European readers write in, or when accounts
   pass a few thousand.

**For SK5.** The paragraph, in “Your choices.” **For BVJ**: production's
database location (the service's README, “Production”).

**How sure.** High on Oregon and on the identification rule; Medium on
whether the GDPR applies, which is a judgment regulators make case by
case.

## 13. Children

**Now.** `/privacy`, “Children”: the site and apps “don’t knowingly
collect personal information from children under 13”; an account keeps no
name, email address, or age, “so we can’t tell a child’s account from
anyone else’s, or find one from a message. If a child under 13 has made an
account, a parent can delete it from any device signed in to it.”

**What the sources say.** COPPA binds a general-audience service only with
“actual knowledge” (16 CFR 312.3; the FTC's FAQ, under question 1). When
it applies, a parent may have the child's information reviewed and
deleted, by a means that must “Ensure that the requestor is a parent of
that child, taking into account available technology” (312.6(a)(3)).
Oregon's act lets a parent act for a child (ORS 646A.576(3)) and excuses
a request the controller can't tie to data (646A.583(2)). From 2027,
California deems an app's developer to know the age range the system
reports (question 6).

**What follows.** The two sentences don't conflict. “We don't knowingly
collect” is true while nothing tells LIT a reader's age. A parent's right
is real, and the way to use it is the one the page gives: from a signed-in
device, which is also the only proof of being the parent that this service
could ever check. What changes is the apps: once a store tells an app that
its reader is under 13, LIT knows, and must not then collect.

**Recommendation.** Keep both sentences. Add one, now that B is decided:
“Where the law has the App Store or Google Play tell an app a reader’s
age range, a device marked under 13 isn’t offered an account. The app
keeps nothing of what it is told.” **Don't add “if we learn that an
account belongs to a child, we delete it”**: the service is never told,
so the promise would be empty. A parent's way stays the one on the page,
including `/delete-account/` with no app installed.

**For SK5.** The one sentence.

**How sure.** High.

## 14. Apple's standard license, and Play's Families and audience rules

**Apple's license.** An app with no license of its own is under Apple's
“Licensed Application End User License Agreement.” It is granted by “the
Application Provider” (whoever's developer account publishes the app). It
says its terms “will govern any content, materials, or services accessible
from or purchased within the Licensed Application,” that a reader uses
“External Services at your sole risk,” that the provider may “change,
suspend, remove, disable or impose access restrictions” on them “at any
time without notice,” and that liability is capped at fifty dollars. A
developer who writes a *custom* license instead must put Apple's ten
“minimum terms” in it (Apple as a third-party beneficiary, support,
warranty, product claims, and more).

**Apple's review rules that touch accounts.** “If your app doesn’t include
significant account-based features, let people use it without a login. If
your app supports account creation, you must also offer account deletion
within the app” (5.1.1(v)). An app that offers a third-party sign-in must
“also offer as an equivalent option another login service” that keeps the
email address private (4.8); Sign in with Apple beside Google meets it.
The Kids Category (1.3, 5.1.4) is a choice, not made here.

**Google Play.** The console asks who an app is “designed for.” “Any apps
that have at least one target audience age group that includes children
must comply with Google Play’s Families Policy Requirements,” and “You
should only select age groups that include both adults and children, if
you truly have designed your app for all ages, not just because you want
your app to be available to users of all ages.” Under the Families
policy, an app for children and adults “must not implement APIs or SDKs
that are not approved for use in child-directed services unless they are
used behind a neutral age screen,” and Google's own example of such an
API is a sign-in service built on OAuth. Play also asks any app with
accounts for deletion inside the app and “a web link resource where users
can request app account deletion.”

**Recommendation.**
1. **Stay on Apple's standard license. Don't file the Terms of Use as a
   custom license.** The Terms then sit beside it as the account's terms,
   and their sentence “that store’s terms apply to it too” is right as it
   stands. Filing a custom license would take on Apple's ten minimum terms
   for no gain.
2. **On Google Play, declare the audience as 13 and over only** (13 to 15,
   16 to 17, and 18 and over), and stay out of the Families program. It is
   the truthful answer (the app isn't designed for children) and it keeps
   the sign-in services clear of that rule. It doesn't stop anyone from
   reading: the
   audience declaration is not an install limit.
3. **The developer of record on both stores should be the Liberating
   Scripture Collective**, since the Terms and the privacy policy speak as
   the Collective and Apple's license is granted by whoever that is. If an
   app is published under another name and moving it before 2027-02-10
   isn't practical, the Terms name that publisher (question 2's wording,
   “anyone who builds or runs ... on its behalf,” already reaches them).
4. **Each app links the Terms, the privacy policy, and account deletion**
   where an account is made and in its settings; Play's web link is
   `https://litbible.net/delete-account/`.

**For BDR.** Ask 25.6 to 25.9. **For SK5.** Nothing, unless 3 needs the
publisher named.

**How sure.** High on the texts; what each app declares today is BDR's to
say.

## 15. Legal demands (new with the spare key)

**The question.** What `/privacy` says about a demand for account data and
for a notebook the service can open; whether LIT tells the reader when the
law allows; and what “challenges demands that go too far” commits a
volunteer project to.

**What the sources say** (the Stored Communications Act, 18 U.S.C. 2701 to
2713) *(mirror)*.
- **LIT's account service is a “remote computing service”**: “the provision
  to the public of computer storage or processing services by means of an
  electronic communications system” (2711(2)).
- **It may not hand contents to anyone on its own**: such a service “shall
  not knowingly divulge to any person or entity the contents of any
  communication which is carried or maintained on that service” for a
  subscriber (2702(a)(2)), nor “a record or other information pertaining
  to a subscriber ... to any governmental entity” (2702(a)(3)), except as
  the Act allows. The exceptions that matter: the government's process
  under section 2703; “the lawful consent of ... the subscriber”
  (2702(b)(3)); and, by the provider's choice, never as a duty, an
  “emergency involving danger of death or serious physical injury”
  (2702(b)(8)).
- **What the government needs.** For contents: “a warrant issued using the
  procedures described in the Federal Rules of Criminal Procedure (or, in
  the case of a State court, issued using State warrant procedures)”
  (2703(b)(1)(A)). The Act's text also allows a subpoena or court order
  with notice to the subscriber (2703(b)(1)(B)); since a 2010 appeals
  decision providers insist on a warrant for contents, and the Justice
  Department's practice follows *(memory: United States v. Warshak, 6th
  Cir. 2010)*. For the account's plain records: a warrant, or a court
  order on “specific and articulable facts” (2703(c)(1) and (d)); a
  subpoena reaches only a short list, of which LIT holds “records of
  session times and durations” and “length of service” (2703(c)(2)). No
  name, address, or payment exists to give.
- **A lawsuit between other people is not the government.** The Act has no
  exception that lets a provider give contents to a private party in a
  divorce, custody, or other civil case, so a civil subpoena can't get a
  notebook's contents from LIT. It can reach the plain records (2702(c)(6):
  records may go “to any person other than a governmental entity”), and a
  court can order a *person* to produce their own notes.
- **Silence can be ordered.** A court may command a provider “not to notify
  any other person of the existence of the warrant, subpoena, or court
  order” (2705(b)).
- **A request to preserve.** On a government request a provider “shall take
  all necessary steps to preserve records and other evidence in its
  possession pending the issuance of a court order,” for 90 days,
  renewable once (2703(f)).
- **Complying is protected.** No suit lies for giving information “in
  accordance with the terms of a court order, warrant, subpoena” (2703(e)),
  and good-faith reliance on one “is a complete defense” (2707(e)). An
  overbroad order can be challenged by “a motion made promptly by the
  service provider” where it is “unusually voluminous” or an “undue
  burden” (2703(d)).
- **How others promise notice.** Apple “will notify customers when their
  Apple account information is sought,” except “[w]here providing notice
  is explicitly prohibited by the legal process itself, by a court order
  ... [or] by applicable law,” and in a few safety cases (Apple's
  guidelines for law enforcement, II.G).

**What LIT could be made to give, at each setting.** At every setting: the
plain fields in “What the service keeps, and can read.” Under the default:
the notebook too, since the service's code can open it; a person would
have to write and run that code, because no tool exists. With the option
on: sealed records that LIT can't open, and nothing that opens them. A
demand would have to name the account by an id LIT keeps (the account's,
a passkey's, or the one Apple or Google gives, which those companies can
tell an investigator); a name or an email address finds nothing.

**Recommendation.**
1. **What it takes**: LIT gives information about an account, or what is in
   a notebook, only to a search warrant or court order that binds it, and
   only what that order requires. It asks for every demand in writing and
   checks that it is valid. It gives nothing on a request, a phone call,
   or a letter from another country's authorities alone, and it makes no
   voluntary disclosures, emergencies included (BVJ's rule that no person
   uses a spare key, kept whole).
2. **Lawsuits**: “A subpoena in a lawsuit between other people can’t make
   us hand over what is in your notebook. United States law forbids it.”
   This sentence matters to a reader leaving an abusive marriage, and it
   is true.
3. **By setting**: say plainly that under the default a court could make
   LIT open a notebook, and that with End-to-end encryption on LIT has
   nothing that opens it. This is the honest center of the choice.
4. **Telling the reader**: “Unless a court forbids it, we will tell you, by
   a notice on your devices, before we hand anything over if we can and
   afterward if we can’t.” LIT has no email address to write to, so this
   needs a way for the service to attach a notice to an account that its
   devices show. If that isn't built, the page says instead that LIT keeps
   no way to reach a reader and so can't promise to. Build it: it is the
   same small mechanism as the notices in questions 8 and 9.
5. **A yearly count**: “Each January we say here how many demands we
   received the year before.” One line and a date. It is not a “canary”
   that must be tended monthly to mean anything.
6. **The fight** (A, above; BVJ said yes, 2026-11-30): “We refuse or narrow a
   demand that isn’t valid or that asks for too much, and when that takes
   a court we will look for legal help to make the fight.” It commits LIT
   to read every demand closely and to say no where the law lets it, which
   costs nothing, and to try to find a lawyer, which it can always do. It
   doesn't promise a court case LIT might be unable to pay for inside a
   two-week deadline.
7. **A hold**: `/privacy`'s “Deleting removes everything” gains “unless a
   court order or a lawful request to preserve it makes us keep something
   for a time.”
8. **A runbook** (not a page): a short “When a legal demand arrives” in
   `DISASTER-RECOVERY.md` or the service's README: who reads it (BVJ),
   what makes it valid, who to call (a lawyer; the Electronic Frontier
   Foundation and the ACLU of Oregon take such questions), give the least
   the order requires, write down what was given, notify the reader, add
   to the count.

**For SK5.** Sentences 1 to 7 on `/privacy`, and a short pointer in
`/terms/`. The runbook and the notice mechanism are the building
session's.

**How sure.** High on the statute's text; Medium on practice (the warrant
rule for contents is a court decision and a policy, not the statute's
words).

## 16. What the pages may promise at each setting (new)

**What the sources say.** The FTC treats a false or misleading statement
about privacy or security as a deceptive practice (section 5 of the FTC
Act, 15 U.S.C. 45 *(memory)*). Its case against Zoom is this question
exactly: “End-to-end encryption is a method of securing communications so
that only the sender and recipient(s)—and no other person, not even the
platform provider—can read the content,” and “Zoom maintained the
cryptographic keys that could allow Zoom to access the content,” which
“gave users a false sense of security.” The order bars Zoom from
misrepresenting its privacy and security. The stores hold the same line:
Google exempts only data “unreadable by you or anyone other than the
sender and recipient,” where “only sender and recipient may have necessary
keys” (question 17). And this repo's own rule: “Every fact about the
account is one the notebook service does” (`src/pages/CLAUDE.md`, rule 2).

**Recommendation: ten rules for SK5.**
1. **Every sentence about who can open a notebook names its setting, or is
   true at all three.**
2. **Under the default, never write**: “end-to-end,” “we can’t read,” “we
   can’t open,” “only you,” “a key we never have,” “locked so that we
   can’t read it,” “zero-knowledge,” or “private” standing alone.
3. **Under the default, write what is true**: your notebook is sealed on
   your device before it is sent and is stored sealed; our service keeps a
   spare key, apart from the database, so that your notes are there when
   you sign in on a new device; that means our service can open your
   notebook.
4. **“No person does” is a promise about conduct, so say it as conduct,
   with what backs it and where it ends**: no one at LIT opens a notebook,
   and there is no tool that lets anyone; the few people who can change
   the service's code, and Cloudflare, which runs it, could in principle;
   a court could order it (question 15); and anyone who can sign in as you
   gets your notebook.
5. **Never use “encrypted” alone to suggest LIT is kept out.** Under the
   default, pair it with who holds a key.
6. **A copy of the database opens nothing, at any setting.** This may be
   said flatly: the service's secret is kept apart from the database and
   its backups.
7. **With the option on, “Only you can open your notes, not even LIT”
   stands**, with two limits in the detail: what was synced before the
   option was turned on can remain where the service could open it for up
   to 30 days, until the backups age out; and it rests on the apps and the
   website running the code they say they run.
8. **The page's summary lines describe the default first**, since most
   readers will have it: the description in the page's head, “In short,”
   and the first sentence of “Accounts and sync.” Today each says “a key
   we never have.”
9. **`/terms/` changes with it**: “we can’t read it” and “We can’t open
   your notebook, so we can’t recover it” hold only with the option on.
   Under the default, signing in again brings the notebook back, and the
   Terms say whose safekeeping that rests on: the reader's Apple account,
   Google account, or passkey.
10. **The same rules hold off the pages**: the first-time card, the tour,
    the help page, the Settings tab, each app's setup, and the stores'
    listings.

| A sentence | Under the default | With End-to-end encryption on |
|------------|-------------------|-------------------------------|
| “Sealed on your device before it is sent, and stored sealed” | True | True |
| “Our service can open your notebook” | True | False |
| “No person at LIT opens a notebook, and no tool lets anyone” | True, with rule 4's limits | True (no one can) |
| “Only you can open your notes, not even LIT” | **False** | True, with rule 7's limits |
| “We can’t recover your notebook for you” | False: sign in on a new device | True: your devices, your recovery code, or your passkey |
| “Someone with a copy of our database can’t read your notes” | True | True |
| “Someone who took over the service itself could read your notes” | True | False |
| “A court could make us open your notebook” | True | False: there is nothing to open it with |
| “Someone who gets into your Apple or Google account can open your notebook” | True; your devices say so | Only under “Follows my account,” and only if they reach your passkeys |
| “We never use what you write for anything but syncing” | True | True |

**For SK5.** The whole of it. **How sure.** High.

## 17. The stores' forms at each setting (new; BDR's)

**What the sources say.**
- **Apple.** “‘Collect’ refers to transmitting data off the device in a way
  that allows you and/or your third-party partners to access it for a
  period longer than what is necessary to service the transmitted request
  in real time,” and, in its questions and answers, “storing it in a
  readable form.” A data type may be left off only if, among other
  things, collection “occurs only in infrequent cases that are not part of
  your app’s primary functionality.” The types: “User ID: Such as screen
  name, handle, account ID”; “Device ID: Such as the device’s advertising
  identifier, or other device-level ID”; “Other User Content: Any other
  user-generated content”; and “Sensitive Info: Such as ... religious or
  philosophical beliefs.”
- **Google.** “End-to-end encryption: User data that is sent off device, but
  that is unreadable by you or anyone other than the sender and recipient
  as a result of end-to-end encryption does not need to be disclosed. The
  encrypted data must not be readable by any intermediary entity,
  including the developer, and only sender and recipient may have
  necessary keys.” The form is “the sum of your app’s data collection and
  sharing across all its versions.” Data is “optional” where a reader “can
  use the app without providing it.” Sending data to a “service provider”
  that works on the developer's instructions is not “sharing.” The types:
  “User IDs”; “Other user-generated content ... For example, user bios,
  notes, or open-ended responses”; “Device or other IDs.”

**What follows.** A form describes an app, not a reader, so it must be
true of a reader who keeps the default. Under the default the notebook is
readable by the service: it is “collected” on Apple's definition, and it
fails Google's exemption, whose keys must be the reader's alone. This
replaces Audit 9's decision 9 on one point (“the notebook as end-to-end
encrypted”), as the spare key's record said it would.

**Recommendation.**
- **App Store privacy labels.** *Identifiers, User ID* (the account's id
  and the id of a passkey, Apple, or Google) and *Identifiers, Device ID*
  (each device entry's id, to be cautious); *User Content, Other User
  Content* (the notebook). Each: linked to the reader, for App
  Functionality, not used for tracking. Not *Sensitive Info*: the app asks
  for none, and what a reader writes is user content; add it if Apple asks.
- **Google Play, Data safety.** *Personal info, User IDs*; *App activity,
  Other user-generated content*; *Device or other IDs*. Each: collected,
  not shared, optional, for App functionality and Account management.
  Encrypted in transit: yes. A way to ask for deletion: yes, in the app
  and at `https://litbible.net/delete-account/`. **Don't use the
  end-to-end exemption.**
- **For a reader with the option on**, the forms don't change. Each store's
  listing and `/privacy` say that End-to-end encryption can be turned on
  and what it changes.

**For BDR.** Ask 25.3, which replaces ask 21.2's reading. **How sure.**
High on the definitions; the choice of “Device ID” and of leaving out
“Sensitive Info” is a judgment.

### Added 2026-12-17: what counts as “collected,” item by item

**The question** (BDR, 2026-12-17, for iOS 2.3's first TestFlight build
with accounts: `STUDY-DESK-FOR-THE-APPS.md`, the entry “what iOS 2.3 will
tell App Store Connect about accounts,” question 2). iOS plans to declare
the three types above. `/privacy` lists more than three things under “What
the service keeps, and can read”: sessions, a record of sign-ins with the
kind of device, a joining device's model, requests that wait, notices and
their marks, a suspension. Does each sit under one of the three types, or
outside the forms, or does the label need more?

**What the sources say** (both pages read again on 2026-12-17).
- **Apple.** “You need to identify all of the data you or your third-party
  partners collect, unless the data meets all of the criteria for optional
  disclosure.” Under “Additional guidance”: “‘Collect’ refers to
  transmitting data off the device and storing it in a readable form for
  longer than the time it takes you and/or your third-party partners to
  service the request. For example, if an authentication token or IP
  address is sent on a server call and not retained, or if data is sent to
  your servers then immediately discarded after servicing the request, you
  do not need to disclose this.” On free text: “Mark ‘Other User Content’
  to represent generic free form text fields ... You’re not responsible
  for disclosing all possible data that users may manually enter in the
  app through free-form fields or voice recordings.” On addresses: “You collect and store IP address from your users.
  Declare the relevant data types based on how you use IP address, such as
  precise location, coarse location, device ID, or diagnostics.” Three
  types the first pass didn't need: “Product Interaction: Such as app
  launches, taps, clicks, scrolling information ... or other information
  about how the user interacts with the app”; “Other Usage Data: Any other
  data about user activity in the app”; and “Other Data Types: Any other
  data types not mentioned.” The purpose App Functionality is “Such as to
  authenticate the user, enable features, prevent fraud, implement
  security measures, ensure server up-time.”
- **Google.** “‘Collect’ means transmitting data from your app off a
  user’s device,” with no length of time in it. The one exception by time
  is narrower than Apple's: “Processing data ‘ephemerally’ means accessing
  and using it while the data is only stored in memory and retained for no
  longer than necessary to service the specific request in real-time.”
  “User data collected pseudonymously must be disclosed.” Two types the
  first pass didn't need: “App interactions: Information about how a user
  interacts with the app. For example, the number of times they visit a
  page, screenshots taken, or sections they tap on,” and “Other actions:
  Any other user activity or actions in-app not listed here such as
  gameplay, likes, and dialog options.” On identifiers: “an identifier
  related to a specific in-app event, but that does not reasonably relate
  to an individual device, browser or app, would not need to be disclosed
  as ‘Device or other identifiers.’” On addresses: “you should disclose
  your collection, use and sharing of IP addresses based on their
  particular usage and practices.” Two purposes: “Account management: Used
  for the setup or management of a user’s account with the developer,” and
  “Fraud prevention, security, and compliance ... For example, monitoring
  failed login attempts to identify possible fraudulent activity.” An
  example of optional collection: “User data that is only collected when a
  user signs in where users have the ability to engage with the app
  without being signed-in.”

**What follows.** Two tests, in order. Is the thing collected: sent off
the device and kept, readable, past the request it came with? If so, which
type names it? A form names types of data, not tables, so several things
the service keeps can sit under one type. Checked against `/privacy`'s
list, the spec's “What the service holds,” and the six migrations:

| What the service keeps | Collected? | Apple | Google |
|---|---|---|---|
| The account's id; for a passkey, its public key, its id, whether it syncs, its use count, and the handle the account's passkeys are made under; the account id Apple or Google gives; Apple's token | Yes | User ID | User IDs |
| The fingerprint of a session's token, while it lives and for 90 days after some sessions end | Yes | User ID: it names one sign-in to one account | User IDs |
| Each device entry's id, wherever it is kept: the device list, a session, the record of sign-ins, “which device added each” | Yes | Device ID | Device or other IDs |
| The notebook's records, sealed, with each one's id and size | Yes, under the default (17, above) | Other User Content | Other user-generated content |
| The devices' names, sealed the same way | Yes, under the default: the key that opens the notebook opens them too (the card key comes from the notebook's key) | Other User Content: free text a reader may type | Other user-generated content |
| The sealed copies of the notebook's key | They are how the notebook is kept, and say nothing about a reader | With Other User Content | With Other user-generated content |
| **When and how an account is used**: for a session, how it signed in, when, when it ends, and when it first opened the notebook; for a device, when it was added and how, and when it last synced; for a record, when it changed or was deleted; the record of sign-ins that were given the key (the kind of device, how it signed in, when; the newest 20, for 90 days); when the notebook was last replaced, and from what; a request to delete or to replace, while it waits; when a device first showed a notice; whether end-to-end encryption is on, and what else opens the notebook | Yes: each is sent or made by a device's request and kept, readable, for days to years | **None of the three. “Other Usage Data”** | **None of the three. “Other actions”** |
| A joining device's kind and model, for up to ten minutes | Apple: no. It is kept only while the request it came with waits for an answer, then deleted. Google: yes. It is written to the database, so it isn't “only stored in memory” | None. If Apple ever reads it otherwise, it is a fact about a device and sits with Device ID | Device or other IDs: a fact kept beside the device's id |
| A notice's words and when it was written; whether the account is suspended, and since when | No. LIT Bible writes these. Nothing is sent off a device | None | None |
| The address a request comes from, in the service: a count for one minute, in Cloudflare's limiter | No. Never stored, and nobody can read the count | None | None (ephemeral) |
| The address, in Cloudflare's own record of requests | Yes: a sample, for 30 days, which LIT Bible can read (BVJ saw it, 2026-12-17; question 20) | Device ID, by Apple's own guidance on a stored address | Device or other IDs |
| The age range an app reads from its store | No. It never leaves the device (question 6) | None | None |

**So one thing on `/privacy`'s list has no home in the three types: the
record of when and how an account is used.** A session's times, a
device's last sync, and the record of sign-ins are not identifiers and
not what a reader wrote. They are, in Apple's words, “data about user
activity in the app,” tied to an account and kept for days, for months,
or for as long as the account lasts. Apple wants “all of the data”
identified, and its optional disclosure needs
collection “only in infrequent cases that are not part of your app’s
primary functionality,” which syncing isn't.

A narrower reading is possible: that a time kept beside an id or a record
is part of that id's or record's type, so the three are enough. Neither
store says which reading is right. The stricter one adds a line to each
label and can't be wrong. The narrower one saves a line and could be.
`/privacy` already tells a reader about every item, so the stricter label
is also the one that matches the page.

**Recommendation.**
- **Keep the three types as 17 gives them**, with what the table puts
  under each.
- **Add a fourth type on each form for the record of when and how an
  account is used.**
  - *App Store*: *Usage Data, Other Usage Data*. Linked to the reader, for
    App Functionality, not used for tracking. Not “Product Interaction”:
    the service never learns what a reader taps or opens, only that a
    device signed in or synced. Not “Other Data Types”: that is for data
    no type describes, and one does.
  - *Google Play*: *App activity, Other actions*. Collected, not shared,
    optional, for App functionality, Account management, and Fraud
    prevention, security, and compliance.
- **On Google Play, add “Fraud prevention, security, and compliance” to
  User IDs and to Device or other IDs** as well. The record of sign-ins,
  the note that keeps a returning device from being treated as new, and
  the seven days' wait exist so that a stolen sign-in is noticed and
  slowed. Apple's App Functionality already covers “prevent fraud,
  implement security measures.”
- **Add nothing else.** Not Location (LIT Bible never uses an address to
  place a reader; question 20), not Diagnostics (the apps send none), not
  Contact Info (no name or email address is kept, even when Apple or
  Google sends one), and not Sensitive Info (17, above).
- **`/privacy` needs no change for the forms.** It already lists each of
  these. Question 20 asks for one sentence about Cloudflare.

**For BDR.** Ask 42, in `STUDY-DESK-FOR-THE-APPS.md`. **How sure.** High
that each item is or isn't collected, on the definitions quoted. Medium
on the fourth type: it is the stricter of two readings the stores leave
open, chosen because it can't understate. Medium on the ten minutes: the
two stores' definitions differ, and the table follows each.

## 18. A breach, now that a spare key exists (new, found 2026-11-29)

**The question.** Under the default, someone who took both the database
and the service's secret, or took over the service's code, could read
default readers' notebooks. What would LIT owe those readers?

**What the sources say.** Oregon's breach law lists what counts: a name
with a Social Security, license, passport, financial, biometric, health
insurance, or medical element, or “A user name or other means of
identifying a consumer for the purpose of permitting access to the
consumer’s account, together with any other method necessary to
authenticate” it (ORS 646A.602(12)(a)). Notice goes to the person “not
later than 45 days after” discovery, and to the Attorney General when
more than 250 people are affected (646A.604). A notebook's free text is
not on the list, unless what a reader wrote happens to be. A passkey's
public half authenticates nothing, so a stolen database alone is not a
breach of account access either. So the statute would often ask nothing
of LIT. That is the gap: the readers would still have had their notes
read.

**Recommendation.** **Promise more than the statute**: “If we learn that
anyone got into the service in a way that could have exposed your notebook
or your account, we will tell you on your devices and on this page, and
say what we know, within days and not weeks.” One sentence on `/privacy`,
and the same notice mechanism as questions 8, 9, and 15. The runbook
gains a line: after any such event, replace the service's secret, which
turns every default reader's spare key over at their next sign-in (the
spec's “The service’s holder” says how).

**For SK5.** The sentence. **How sure.** High on the statute; the promise
is a choice, not a duty.

## 19. United States export rules for the encryption (new, 2026-12-17; BDR's)

**The question** (BDR, 2026-12-17: `STUDY-DESK-FOR-THE-APPS.md`, the entry
“what iOS 2.3 will tell App Store Connect about accounts,” question 3).
The apps and the website encrypt a reader's notebook. Does LSC owe the
United States government a filing for that, such as the yearly
self-classification report Apple's documentation mentions? How should App
Store Connect's export questions be answered, and does Google Play ask
anything like them?

**The facts it assumes** (`STUDY-DESK-ENCRYPTION.md`, “Building blocks”).
Every algorithm is published and in wide use: HPKE (RFC 9180) with P-256,
HKDF-SHA256, and AES-256-GCM; P-256 signatures; SHA-256 and HMAC; and
HTTPS. iOS calls Apple's CryptoKit for all of it, HPKE included. The
website calls the browser's WebCrypto and puts HPKE together from those
calls in its own code. Android calls the platform's libraries and either
does the same or takes Google's Tink. The apps are free, for anyone, on
the App Store and Google Play. The website's code, this spec, and the
notebook service's code are in a public repository (checked 2026-12-17).

**What the sources say** (read 2026-12-17; the eCFR showed Title 15 “up to
date as of 12/16/2026”).
- **The stores say the law applies.** Apple: “When you submit your app to
  TestFlight or the App Store, you upload your app to a server in the
  United States. If you distribute your app outside the U.S. or Canada,
  your app is subject to U.S. export laws, regardless of where your legal
  entity is based.” Google: “the United States government considers it an
  export when someone outside the US downloads software from our servers.”
- **What the rules control.** The Export Administration Regulations (EAR)
  list encryption items in Category 5, Part 2. The main entry, 5A002.a
  (5D002.c.1 for software), covers items “Designed or modified to use
  ‘cryptography for data confidentiality’ having a ‘described security
  algorithm’” that are one of: “Items having ‘information security’ as a
  primary function”; “Digital communication or networking systems”;
  “Computers, other items having information storage or processing as a
  primary function”; or items whose encryption “supports a non-primary
  function” and “is performed by incorporated equipment or ‘software’ that
  would, as a standalone item, be specified” there. The Bureau of Industry
  and Security (BIS) gives this example in its guidance: “an app designed
  for your local car shop to securely communicate between you and your
  mechanic about the status of your vehicle repair or maintenance would be
  considered outside of Cat. 5, Part 2, 5A002 a.1 – a.4. The app is using
  communications only in the context of vehicle repair.” The primary
  function is “the obvious or main purpose of the item.”
- **The mass market note.** Note 3 to Category 5, Part 2 takes out of
  5A002 and 5D002 an item that is “Generally available to the public by
  being sold, without restriction, from stock at retail selling points by
  means of ... Electronic transactions,” whose “cryptographic
  functionality cannot be easily changed by the user,” that is “Designed
  for installation by the user without further substantial support by the
  supplier,” and whose details “will be provided, upon request, to the
  appropriate authority.” Such software is 5D992.c, “‘Software’ classified
  as mass market encryption software in accordance with § 740.17(b) of the
  EAR,” controlled for anti-terrorism reasons only. The note to 740.17(b)
  speaks of “Mass market encryption software that would be considered
  publicly available,” so software given away to the public is within it.
- **The yearly report.** Section 740.17(e)(3), as it reads today: “this
  reporting requirement applies to ‘mass market’ encryption components and
  ‘executable software’ that meet the criteria of the Cryptography Note
  ... and are classified under ECCN 5A992 or 5D992 following
  self-classification, as well as to non-‘mass market’ encryption
  commodities and software that remain classified in ECCN 5A002, 5B002, or
  5D002 following self-classification.” Its note: “‘executable software’
  means ‘software’ in executable form, from an existing hardware component
  excluded from ECCN 5A002 by the Cryptography Note. ‘Executable software’
  does not include complete binary images of the ‘software’ running on an
  end item.” So among mass market items, only chips and other hardware
  components, and the software taken from them, are reported. An app is
  neither.
- **The 2021 change.** The rule of March 29, 2021 (86 FR 16482) made it
  so: “Under these revisions, ‘mass market’ encryption items that fall
  under § 740.17(b)(1) no longer require classification by BIS or
  submission of a self-classification report except as noted above.” BIS's
  own table of that rule's changes has the row “5x992.c –mass market items
  described in 740.17(b)(1)”: before, “Required self-classification report
  or classification”; after, “No self-classification report or
  classification required.” Note 3's N.B. now ends: “For mass market
  commodities and software that do not require a self-classification
  report ... such items are also released from ‘EI’ and ‘NS’ controls and
  controlled under ECCN 5A992 or 5D992.” Section 740.17 has been amended
  three times since (2022, 2023, and 2024), and none of them brought the
  report back: today's text is the one quoted.
- **Where the old rule still shows.** BIS's how-to pages were not all
  brought up to date, and one still says “If an exporter chooses to
  self-classify an item under 740.17(b)(1), they must submit an annual
  self-classification report.” Apple's documentation says “If your app uses exempt forms of
  encryption, you might alternatively be required to submit a year-end
  self-classification report to the U.S. government.” That “might” is true
  of an app that is not mass market. The regulation's text and BIS's table
  are what govern.
- **“Non-standard cryptography”** is what keeps the older duties: “any
  implementation of ‘cryptography’ involving the incorporation or use of
  proprietary or unpublished cryptographic functionality, including
  encryption algorithms or protocols that have not been adopted or approved
  by a duly recognized international standards body (e.g., IEEE, IETF, ISO,
  ITU, ETSI, 3GPP, TIA, and GSMA) and have not otherwise been published”
  (section 772.1). An item with it needs a classification by BIS, mass
  market or not. The definition needs both halves: not adopted by a
  standards body and not otherwise published. LIT Bible's cryptography
  has none. AES-GCM, P-256, SHA-256, HMAC, and HKDF are NIST's and the
  IETF's standards, HPKE is published as RFC 9180, and the way they are
  put together is published in this repository.
- **Public source code.** Section 742.15(b)(1): “publicly available ...
  encryption source code classified under ECCN 5D002 is not subject to the
  EAR.” Since 2021 the email to BIS and the NSA is owed only “For publicly
  available encryption source code classified under ECCN 5D002 that
  provides or performs ‘non-standard cryptography’” (742.15(b)(2)).
- **Records.** Section 740.17 reminds exporters of items “excluded from
  paragraph (e) reporting requirements” of “the recordkeeping requirements
  in part 762 of the EAR and that they may be required to make such
  records available upon request.” Part 762 itself was not read for this.
- **Apple's questions.** Apple's table of what App Store Connect asks for:
  “Your app uses encryption limited to that within the Apple operating
  system”: “No documentation required in App Store Connect.” “Your app
  uses an industry standard algorithm, not provided within the Apple
  operating system”: “Upload your French encryption declaration,” which
  “is only required if you’re distributing your app on the App Store in
  France.” “Your app uses proprietary encryption algorithms not accepted
  by international standard bodies”: a classification from BIS, and the
  French declaration. The key: “Set the value to NO if your app—including
  any third-party libraries it links against—doesn’t use encryption, or if
  it only uses forms of encryption that are exempt from export compliance
  documentation requirements,” and “Typically, the use of encryption
  that’s built into the operating system ... is exempt.” The questions
  themselves are inside App Store Connect and were not seen.
- **Google Play asks one thing, once, and nothing about encryption.**
  Creating an app in Play Console includes a step to “Acknowledge the
  ‘Developer Program Policies’ and ‘US export laws’ declarations,” which
  was done when the Android app was made. Google's page on the subject
  says the law may apply, that “it's up to you to determine your
  compliance requirements,” that “Even if your application doesn't
  contain a crypto library, it may call up crypto functionality in
  another program,” and that “Google Play applications may be prohibited
  from transfers to embargoed countries. Accordingly, Google blocks
  downloads to these countries.” No page found describes a form about an
  app's encryption, as Apple has.

**What follows.** There are two ways to read where the apps sit, and both
end in the same place.
- *Outside Category 5, Part 2 altogether.* The apps' main purpose is
  reading and studying a Bible translation. The encryption serves one
  feature, keeping a reader's own notes in step, as the car shop app's
  encryption serves repair. On that reading the encryption rules ask
  nothing.
- *Mass market, 5D992.c.* If keeping notes in step makes the apps items
  of “information storage,” they still meet Note 3: offered to everyone
  through the stores, installed by the user, with encryption a user can't
  change, and with the details published. They are finished apps, not
  components, and use no non-standard cryptography, so they fall under
  740.17(b)(1) and are classified by LSC itself, with no request to BIS
  and no report.
- The only reading that would owe a report is that the apps are within
  5A002.a and are not mass market. That is hard to hold of a free app
  offered to everyone in two public stores.

The website's code is public source that uses standard cryptography, so
742.15(b) asks for no email.

**Recommendation.**
1. **File nothing.** No yearly self-classification report, no
   classification request, and no email notice, for the apps, the website,
   or the service.
2. **Keep a one-page note in LSC's records** saying so: what the apps and
   the website use (the “facts it assumes,” above), that every algorithm
   is published and in wide use, that the apps are free to the public in the
   stores, that LSC therefore classes them as mass market (5D992.c) at
   most, the date, and who decided. A printed copy of this section with a
   date and BVJ's name does it. That is the “self-classification” the rule
   speaks of, and it is what LSC would show if BIS ever asked.
3. **On iOS, answer that the app uses encryption, and only the encryption
   within Apple's operating system**: whichever choice in App Store
   Connect matches the table's first row. No document is uploaded. Set
   `ITSAppUsesNonExemptEncryption` to `NO` in the app's `Info.plist`, so
   the questions aren't asked with every build. **This holds only while
   nothing in the app brings its own implementation of an algorithm.** BDR
   checks the libraries the app links, as Apple's wording asks.
4. **On Google Play, there is nothing new to answer or file.** The
   declaration made when the app was created stays true: the app may be
   exported under the rules above.
5. **Look again if the cryptography changes**: an algorithm that no
   standards body has adopted and that isn't published; on iOS, an
   algorithm implemented in the app or brought by a library and not
   provided by the system (Apple then asks for a French declaration where
   the app is offered in France); or a library or kit of LSC's own offered
   to other developers.

**What this doesn't cover.** Sanctions are a different body of law (the
Treasury's, not the EAR), and were not researched: where the apps are
offered is set in each store, and Google says it blocks embargoed
countries itself. For Russia and Belarus, where the EAR asks for a license
for listed items, a license exception read for this covers “Consumer
‘software’ ... classified under ECCNs 4D994, 5D991, or 5D992.c or
designated EAR99” to individuals (740.19(b)(8)). France's own rules on
encryption were not read: Apple, which enforces them for the App Store,
asks for nothing when an app uses only the system's encryption.

**For BDR.** Recommendations 3 and 4, and the check in 3 (ask 42). **For
BVJ.** Recommendation 2. **How sure.** High that no report is owed: the
regulation's current text, the rule that changed it, and BIS's table say
the same thing. Medium on which of the two readings a regulator would
take, which doesn't change the answer. High on Apple's table; the exact
words of App Store Connect's questions were not seen.

## 20. What Cloudflare keeps of each request, and what LIT Bible can read of it (new, found 2026-12-17)

**The question** (found while answering BDR's question 1 of 2026-12-17:
“Can BVJ, or anyone on LIT's Cloudflare account, read request data tied
to an account, and for how long?”). The notebook service keeps and logs
no address. Does Cloudflare, which runs it, keep anything about a request
that LIT Bible's own account can read?

**What the pages say now.** `/privacy`, under “What we never have”: “The
service doesn’t keep or log the address your requests come from:
Cloudflare counts requests by address for one minute, to slow down floods,
and that count is all.” Under “What can still be seen”: “Like any website,
Cloudflare sees the address and time of each request as it passes.” For
the whole site: “Cloudflare, the hosting provider, may log basic request
data at the network level for security and performance.” For the security
reports, the page says a reader's IP address is “used only in the moment”
and that “we do not store or log it.”

**What the sources say** (Cloudflare's documentation, read 2026-12-17).
- **The service's own lines are not stored.** Workers Logs is off
  (`workers/notebook-service/wrangler.jsonc`), and “Real-time logs does
  not store Workers Logs.” A live line, while someone watches with
  `wrangler tail`, carries the request's `url`, `method`, `headers`, and
  `cf`.
- **The domain's Security Analytics is another matter.** “Security
  Analytics displays information about all incoming HTTP requests for your
  domain, including requests not handled by Cloudflare security products.”
  “Zone/domain-level analytics are included with all plans,” and for Free
  the table's “Historical time (data retention)” is “Up to the last 31
  days.” It shows
  “detailed log information for individual (sampled) requests,” with the
  status, the cache status, and “Request properties,” and its filters
  include “Source IP.” It counts a request answered by a Worker on the
  domain. The page says “displayed statistics, and filter options vary by
  plan” and doesn't list what a Free domain shows.
- **The same record can be queried.** “Adaptive datasets, such as
  `httpRequestsAdaptiveGroups` and `firewallEventsAdaptive`, retain at
  least 31 days of data on every plan,” and both “are available on all
  plans.”
- **Through a summarizing reader, not checked word for word**: the older
  traffic page gives a Free domain requests, bandwidth, visitors, and
  countries, with path and address filters from Pro up; Security Events
  lists requests a security product acted on, with address, path, and
  user agent, for 31 days; a Worker's metrics are totals with no single
  request; the limiter's counts are “not currently visible in the
  Cloudflare dashboard”; and D1's query record keeps a query's text but
  “Bound parameters are not captured.”

**What follows.** What `/privacy` says of the service is true: it keeps no
address. But the service answers on a name inside LIT Bible's domain, and
for every request to that domain Cloudflare keeps its own record, of
which the account's owner can read a sample for up to 31 days. On a
domain with little traffic a sample may be most of it. If a line there
shows the address a request came from and the address it asked for, then:
- “that count is all” is not all;
- four of the service's routes put an id in the address
  (`/devices/:id`, `/approvals/:id`, `/ways/:id`, and `?device=`), which
  is why stored Workers Logs were turned off (BVJ, 2026-11-26, Audit 9's
  decision 4). This record would hold the same address, with the caller's
  beside it, and this pass found no setting that turns it off;
- the same is true of every page of the site, the forms, and the security
  reports, where the page's general sentence about Cloudflare is the only
  one that covers it.

**BVJ looked on 2026-12-17, and it is so.** One row of the domain's
sampled logs, opened in LIT Bible's own dashboard, showed: the time to the
second, the caller's IP address, its country and network, the user agent,
the method, the host, and the path. The time picker reaches back 30 days.
The row was a visitor reading a chapter on the public site. It showed no
query string. The Free plan's filters have neither host nor path among
them, though Source IP is one. (The address in that row is a reader's and
is recorded nowhere.)

**So this is true today, of the live site, and not only of accounts to
come.** For a sample of requests, for 30 days, LIT Bible can see which
address asked for which page, with what browser, and when. That reaches
every reader of the website, every request an app makes to litbible.net
(its content checks included), the forms, the security reports, and the
notebook service once it has readers. For the service, only the preview
exists, with test data.

**The sentences of `/privacy` it touches**, each true of LIT Bible's own
code and short of what Cloudflare's record lets LIT Bible see:
- “The site collects personal information only when you choose to give
  it.” An IP address is personal information under most privacy laws, and
  question 5 already treats every id that way.
- “Cloudflare, the hosting provider, may log basic request data at the
  network level for security and performance.” True, and it doesn't say
  that LIT Bible can read it.
- Security reports: “we do not store or log it,” of a reader's IP address.
  The counting Worker doesn't. Cloudflare's record holds the address the
  report's request came from, not what the report said.
- Accounts: “that count is all,” and “Cloudflare sees the address and time
  of each request as it passes.”
- The apps' sentences, which are BDR's to correct: “Without an account,
  the app does not collect your name, email address, device identifiers,
  or other identifying information,” and, under “Content updates (app),”
  “with no information about you, your device, or reading activity
  transmitted to the servers.” Each such request is in the record with
  its address and the app's user agent.

**Recommendation.**
1. **`/privacy` says what LIT Bible can see, for the website now and for
   the service before accounts open**, by question 16's rule that no
   sentence promises more than is true. One new sentence does most of it,
   beside the one about Cloudflare. A draft: “Cloudflare keeps its own
   record of requests to this site, and for about 30 days we can see a
   sample of it: the IP address a request came from, its country and
   network, the kind of browser or app, the page or file asked for, and
   when. We look at it only to deal with an attack or a fault, and never
   to follow what a reader reads.” The other sentences above then point
   to it or are reworded to agree: “only when you choose to give it”
   gains “apart from what every visit sends, described below”; “that
   count is all” becomes “and Cloudflare’s own record of requests,
   described above, holds the address beside what was asked for.” Every
   word is BVJ's, and the apps' two sentences are BDR's.
2. **It is a change that matters, so the effective date moves** and the
   apps' What's New notes it (`src/pages/CLAUDE.md`, rule 4). Nothing
   new is kept: the page catches up with what Cloudflare's record already
   holds.
3. **The forms need nothing more for it once 2.3's are filed.** Apple's
   guidance for a stored address is to declare the type that fits how it
   is used, “such as precise location, coarse location, device ID, or
   diagnostics.” LIT Bible uses it for nothing but security, and Device
   ID is declared from 2.3 on, with Other Usage Data for the request
   beside it (17, added 2026-12-17). No Location: LIT Bible never uses an
   address to place a reader. Whether today's labels, filed before
   accounts, want the same two types sooner is BDR's to weigh; this
   research would add them with 2.3 and not before, since the label for
   2.3 replaces today's within weeks.
4. **One thing to decide while the interface can still change** (it
   freezes with the record format, tentatively on 2026-12-24): whether the
   three ids in the service's paths (`/devices/:id`, `/approvals/:id`,
   `/ways/:id`) move into the request's body, so that this record can't
   tie a caller's address to a device entry. The fourth, `?device=`, is a
   query string, which the row BVJ opened didn't show. It is a design
   question for BVJ and BDR, not a legal one, and it is named here
   because the freeze would close it.

**For BVJ.** 1, 2, and 4. **For BDR.** 3, the apps' two sentences, and 4
with BVJ (ask 42). **How sure.** High on what the record holds and for how
long: Cloudflare's pages say it and BVJ saw it. High that the page should
say so. Medium on recommendation 3's timing, which is a judgment.

**Written into `/privacy` on 2026-12-17, effective 2026-12-18, and BVJ
approved the words as written** (“They stand”; BVJ's decision 7 of that
day, `STUDY-DESK.md`, “Decisions”; `src/pages/CLAUDE.md`, “The privacy
page and the Terms of Use,” rule 10, has what the page now says and what
keeps it true). **On recommendation 4, BVJ decided the same day that the
three ids stay in the service's paths** (decision 8), so the page names
those requests. Three things in the words go past the sentence above, each
for the same rule, and BVJ kept each:
- **It says “we can see requests in that record,” not “a sample of it.”**
  How much of the traffic Cloudflare's sample holds was not measured, and
  for a quiet site it may be most of it, so “a sample” could say less
  than is true.
- **It promises a use, not a look**: “We use it only to keep the site
  working and safe.” The dashboard's first screen lists addresses to
  anyone who opens it, so “we look at it only to …” is a promise a person
  could break by opening the page.
- **It names the record in three more places**: among what a legal demand
  could reach (with `DISASTER-RECOVERY.md`'s step 5), in “Why we keep
  each thing,” and on `/delete-account/` among what is not deleted. A
  list that reads as complete has to hold it.

Left for later: “Your choices” doesn't yet say how a reader asks about
the record. Whether LIT Bible can remove a line from Cloudflare's record
was not checked, so the page says nothing either way.

## What this asks to be built

Words alone can't make these true. Each is small, and none changes the
record format.
- **The sign-in sentence**, moved above the buttons and reworded, on the
  website (SK4) and in each app (question 4).
- **A notice the service can attach to an account, or to every account,
  that each client shows once**: a change to the Terms or policy (8), a
  suspended or closed account (9), a legal demand (15), a breach (18).
  One mechanism; without it, the promises in 9.1, 15.4, and 18 are left
  out.
- **A named refusal for a suspended account** (9).
- **The apps' age category** (6, 13; B).
- **The players on a press** (11).
- **Production's database in the United States** (12).
- **A runbook for a legal demand, and the yearly count** (15).
- **A signed note on who owns the published text** (7): BVJ's. BVJ chose
  “Version C” on 2026-11-30; it is drafted and not signed.

Added 2026-12-17, none of it code yet:
- **A fourth type on each store's form** (17's addition): BDR's, with the
  first build that offers accounts.
- **A dated one-page note in LSC's records** that the apps and the
  website are mass market at most and use only standard cryptography
  (19): BVJ's.
- **Sentences on `/privacy` for what Cloudflare's record shows LIT Bible**
  (20; BVJ looked on 2026-12-17, and it shows the address and the page):
  BVJ's words, with the apps' two sentences BDR's, for the website now
  and for the service before accounts open. And a decision, before the
  interface freezes, on whether the ids leave the service's paths.
  **The website's sentences were written and approved by BVJ on
  2026-12-17** (20's last paragraphs), and BVJ decided the ids stay; the
  apps' two sentences are still open (ask 42.4).

## Sources

Read on 2026-11-29. Official text unless marked. What was read on
2026-12-17, for 19, 20, and 17's addition, is at the end.

**Oregon.** ORS chapter 646A (646A.570 to 646A.589, the Consumer Privacy
Act; 646A.600 to 646A.604, breaches), chapter 15 (15.320 to 15.360),
chapter 81 (81.150), chapter 65 (65.369):
https://www.oregonlegislature.gov/bills_laws/ors/ors646A.html and its
sister pages `ors015.html`, `ors081.html`, `ors065.html`. Oregon
Department of Justice, “Privacy Law FAQs for Nonprofits”:
https://www.doj.state.or.us/consumer-protection/for-businesses/privacy-law-faqs-for-nonprofits/.
*Bagley v. Mt. Bachelor, Inc.*, 356 Or 543, 340 P3d 27 (2014) *(mirror:
https://hallapproved.com/or/cases/supreme/2014/2762408/; the official
copy at law.justia.com refused the request)*.

**United States.** 16 CFR part 312 (COPPA):
https://www.ecfr.gov/current/title-16/part-312. FTC, “Complying with
COPPA: Frequently Asked Questions”:
https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions.
FTC, “AI (and other) Companies: Quietly Changing Your Terms of Service
Could Be Unfair or Deceptive” (2024-02):
https://www.ftc.gov/policy/advocacy-research/tech-at-ftc/2024/02/ai-other-companies-quietly-changing-your-terms-service-could-be-unfair-or-deceptive.
FTC, “FTC Requires Zoom to Enhance its Security Practices as Part of
Settlement” (2020-11-09):
https://www.ftc.gov/news-events/news/press-releases/2020/11/ftc-requires-zoom-enhance-its-security-practices-part-settlement.
18 U.S.C. 2702, 2703, 2705, 2707, and 2711; 42 U.S.C. 14503; 17 U.S.C.
201 and 204 *(mirror: https://www.law.cornell.edu/uscode/text/18/2702 and
its sister pages)*. For section 7's note of 2026-11-30, read that day:
17 U.S.C. 101 (“transfer of copyright ownership”), 201, 203, 204, and 205,
from the Copyright Office's own copy of Title 17:
https://www.copyright.gov/title17/92chap1.html and
https://www.copyright.gov/title17/92chap2.html.

**The Ninth Circuit** (the court's own copies). *Berman v. Freedom
Financial Network*, 30 F.4th 849 (2022):
https://cdn.ca9.uscourts.gov/datastore/opinions/2022/04/05/20-16900.pdf.
*Chabolla v. ClassPass* (2025-02-27):
https://cdn.ca9.uscourts.gov/datastore/opinions/2025/02/27/23-15999.pdf.
*Stover v. Experian Holdings*, 978 F.3d 1082 (2020):
https://cdn.ca9.uscourts.gov/datastore/opinions/2020/10/21/19-55204.pdf.
*Jackson v. Amazon.com*, 65 F.4th 1093 (2023):
https://cdn.ca9.uscourts.gov/datastore/opinions/2023/04/19/21-56107.pdf.

**The app-store laws.** Texas SB 2420, enrolled:
https://capitol.texas.gov/tlodocs/89R/billtext/html/SB02420F.htm. The
Fifth Circuit's order staying the injunction, No. 26-50001:
https://www.ca5.uscourts.gov/opinions/pub/26/26-50001-CV0.pdf. California
Civil Code 1798.500 to 1798.505 and AB 1856 (chaptered 2026-09-10,
chapter 184):
https://leginfo.legislature.ca.gov/faces/billTextClient.xhtml?bill_id=202520260AB1856.
Utah HB 498 (2026), enrolled:
https://le.utah.gov/Session/2026/bills/enrolled/HB0498.pdf. Louisiana HB
977 (2026), a legislative version, not the final act:
https://legis.la.gov/legis/ViewDocument.aspx?d=1465290. Dates of
signing, the district court's injunction, and the Supreme Court's order
*(secondary: news and law-firm reports found by search; the Future of
Privacy Forum's comparison chart of 2026-06)*.

**California.** Business and Professions Code 22575 and 22577:
https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=22575.

**Colorado.** SB 21-190 as enacted (C.R.S. 6-1-1303 and 6-1-1308):
https://coag.gov/app/uploads/2022/01/SB-21-190-CPA_Final.pdf.

**The EU.** GDPR Articles 3, 8, 9, 11, 12, 13, and 27 *(mirror:
https://gdpr-info.eu/)*. European Data Protection Board, Guidelines
3/2018 on the territorial scope of the GDPR:
https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_3_2018_territorial_scope_after_public_consultation_en_1.pdf.
The Data Privacy Framework's standing *(secondary)*.

**Apple.** Licensed Application End User License Agreement:
https://www.apple.com/legal/internet-services/itunes/dev/stdeula/.
Instructions for Minimum Terms of Developer's End-User License Agreement:
https://www.apple.com/legal/internet-services/itunes/dev/minterms/. App
privacy details on the App Store:
https://developer.apple.com/app-store/app-privacy-details/. App Review
Guidelines: https://developer.apple.com/app-store/review/guidelines/. Age
assurance for developers: https://developer.apple.com/support/age-assurance/.
“Update for Apps Distributed in Texas” (2026-06-03):
https://developer.apple.com/news/?id=sg176nne. Legal Process Guidelines,
United States:
https://www.apple.com/legal/privacy/law-enforcement-guidelines-us.pdf.

**Google.** Data safety:
https://support.google.com/googleplay/android-developer/answer/10787469.
Families policies:
https://support.google.com/googleplay/android-developer/answer/9893335.
Target audience and content:
https://support.google.com/googleplay/android-developer/answer/9867159.
Account deletion:
https://support.google.com/googleplay/android-developer/answer/13327111.
“Changes to Google Play for upcoming app store bills”:
https://support.google.com/googleplay/android-developer/answer/16569691.
Play Age Signals API:
https://developer.android.com/google/play/age-signals/overview.

**The services LIT uses.** Cloudflare's privacy policy (its
self-certification to the Data Privacy Framework):
https://www.cloudflare.com/privacypolicy/. Brevo's privacy policy:
https://www.brevo.com/legal/privacypolicy/.

**Earlier research this builds on.** Step 4j's state-law research of
2026-11-25 (a Sonnet subagent, through a summarizing reader; outside the
repo, in that session's shared notes). Where the two differ, this file is
the later one: Texas's, Utah's, and Oregon's acts and California's AB 1856
were read directly for it.

### Read on 2026-12-17, for 19, 20, and 17's addition

Word for word from the page itself, unless marked. A date in parentheses
is the page's own “last updated.”

**The Export Administration Regulations** (the eCFR, which showed Title 15
“up to date as of 12/16/2026,” last amended 12/15/2026). 15 CFR 740.17:
https://www.ecfr.gov/current/title-15/subtitle-B/chapter-VII/subchapter-C/part-740/section-740.17.
In the same place: 742.15, 734.3, 734.7, 734.17, and 740.19, whole; 772.1,
the definitions of “non-standard cryptography,” “encryption object code,”
“encryption source code,” and “open cryptographic interface”; 746.8, its
exclusion for mass market software and its list of license exceptions
only; and from Supplement No. 1 to part 774, Category 5, Part 2: Note 3
with its N.B., 5A002.a with its notes, 5D002, and 5D992. Not read: part
762 (recordkeeping).

**The rule of March 29, 2021**, 86 FR 16482, its preamble on Category 5,
Part 2:
https://www.federalregister.gov/documents/2021/03/29/2021-05481/export-administration-regulations-implementation-of-wassenaar-arrangement-2019-plenary-decisions.

**BIS's guidance.** “Encryption controls”:
https://www.bis.gov/learn-support/encryption-controls, and four of its
pages: `/mass-market`, `/license-exception-enc-740.17-b-1`,
`/annual-self-classification`, and `/5a002-a.1-a.5`. Its table of the 2021
rule's changes (two pages; the file is dated 2021-05-28):
https://www.bis.gov/media/documents/table-changes-enc-wa2019-rule-final-version.pdf.
Its “Encryption FAQs” (“Last Updated: March 2017”; it has nothing on apps
or free software):
https://www.bis.gov/media/documents/encryption-faqs.pdf.

**Apple, on export.** “Complying with Encryption Export Regulations”:
https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations.
`ITSAppUsesNonExemptEncryption`:
https://developer.apple.com/documentation/bundleresources/information-property-list/itsappusesnonexemptencryption.
“Overview of export compliance”:
https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance.
“Determine and upload app encryption documentation”:
https://developer.apple.com/help/app-store-connect/manage-app-information/determine-and-upload-app-encryption-documentation.
“Export compliance documentation for encryption”:
https://developer.apple.com/help/app-store-connect/reference/app-information/export-compliance-documentation-for-encryption.
Not seen: the questions inside App Store Connect.

**Google, on export.** “Export compliance”:
https://support.google.com/googleplay/android-developer/answer/113770.
“Create and set up your app”:
https://support.google.com/googleplay/android-developer/answer/9859152.

**The stores' forms, again.** Apple's app privacy details and Google's
Data safety page, at the addresses above.

**Cloudflare.** “Security Analytics” (Oct 27, 2026):
https://developers.cloudflare.com/waf/analytics/security-analytics/.
GraphQL Analytics API, “Limits” (Nov 23, 2026):
https://developers.cloudflare.com/analytics/graphql-api/limits/.
“Real-time logs” (Nov 30, 2026):
https://developers.cloudflare.com/workers/observability/logs/real-time-logs/.
*(Through a summarizing reader: a Sonnet subagent's report, with quotes
its fetch tool relayed)*: Workers Logs, Workers metrics, zone analytics,
Security Events, the rate limiting binding, D1's metrics, Logpush, and
Instant Logs, each under `developers.cloudflare.com`. LIT Bible's own
dashboard: BVJ opened one row of its Security Analytics sampled logs on
2026-12-17 and sent a picture of it, with the list of the Free plan's
filters.

**Not researched.** The Treasury's sanctions rules, and France's rules on
encryption.
