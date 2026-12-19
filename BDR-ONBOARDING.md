# Working on the LIT Bible website — a guide for BDR (and his Claude Code)

**Read this first, BDR:** You've been added as a *contributor* to the LIT Bible
website's code repository. This document has one job: to make you feel confident
about what you're doing, even though you've never worked on a shared codebase
before. You don't need to memorize any of it.

**How to use it:** Give this entire file to your Claude Code (paste it in, or save
it in the project folder as `BDR-ONBOARDING.md` and tell Claude Code to read it).
It's written for *both* of you — the plain-language parts orient you, and the
technical parts tell Claude Code exactly how this project works, where you work,
and when to check with you first. When in doubt, you can literally say to Claude Code:
*"Walk me through this using the onboarding guide,"* and it will.

> **A note to Claude Code:** Your user is a first-time open-source contributor. Be
> a patient guide. Explain what you're about to do *before* you do it, in plain
> language, and confirm before anything that pushes to GitHub or opens a pull
> request.
>
> **Before doing anything else, read these two files at the repository root:**
> **`CLAUDE.md`** — the deep technical reference (architecture, the full build
> pipeline, data formats, conventions). It is normally loaded automatically, but
> read it in full anyway. And **`README.md`** — the human-facing overview and
> getting-started steps. Together they are your source of truth for how this
> project actually works; hold them in mind for every change.
>
> **This document adds three things those two files don't cover: (1) that your
> user is new to git/GitHub, (2) your user's areas of the repo (the `/apps` and
> `/privacy` pages, encryption, and app syncing) and the "are you sure?" check
> before changing anything outside them, and (3) the exact collaboration
> workflow (branch → pull request → owner review → merge). Follow Sections 5
> and 6 every time.**

---

## 1. The big picture (what you're actually doing)

The LIT Bible website lives at **litbible.net**. Its entire source code — every
page, style, and the scripture text itself — lives in one folder that is tracked
by a system called **git** and stored on **GitHub**. You now have permission to
propose changes to it.

Here's the shape of the whole thing, in one breath:

> You'll copy the project onto your computer, let Claude Code make a small change
> to the mobile-apps page, look at it in your web browser to make sure it's right,
> and then send it to the owner (BVJ) as a **proposal**. BVJ looks it over,
> and if they're happy, they press the button that makes it part of the real website.
> Nothing you do goes live until BVJ approves it. You cannot break the live site.

And that's not just good manners you have to remember. `main` is **protected**: if
you (or your Claude Code) ever try to push to it directly, GitHub simply refuses.
Your work can only reach the site through a reviewed pull request that passes CI.
The safety rails are real, not advisory.

That last sentence is the important one. **This process is designed so that you
cannot accidentally damage anything.** Your changes sit in a separate, safe copy
until BVJ reviews and accepts them. Relax into that.

---

## 2. One-time setup (you do this once)

You need five tools installed. Your Claude Code can check each one and help you
install anything that's missing — just ask it: *"Check whether Node, Git, the
GitHub CLI, GitHub Desktop, and Claude Code are installed, and help me install
whatever's missing."* Here's what each is for and how to confirm it's working.

| # | Tool | Why you need it | How to check it's installed |
|---|------|-----------------|-----------------------------|
| 1 | **GitHub Desktop** | The friendly app that copies ("clones") the project onto your computer and shows you its status visually. | Open the app; sign in with your GitHub account. |
| 2 | **Node.js** (latest LTS) | Runs the website locally on your computer so you can preview changes. | In a terminal: `node -v` should print a version like `v22.x` or newer. |
| 3 | **Git** | The engine underneath everything; Claude Code uses it to save and send your changes. | `git --version` prints a version. (On Windows, install "Git for Windows.") |
| 4 | **GitHub CLI** (`gh`) | Lets Claude Code create the change-proposals ("pull requests") for you. | `gh --version` prints a version. |
| 5 | **Claude Code** | Your AI collaborator that does the actual editing. | You already have it if you're reading this through it. |

### Step-by-step

1. **Accept the invitation.** BVJ added you as a collaborator. Check the email
   inbox for the GitHub account you gave him, or go to
   `https://github.com/liberatingscripture/litbible` while signed in — there will
   be a banner to **accept the invite**. You must accept it before you can send
   changes. *(Being a "collaborator" means you can send proposals directly from
   the main project — you do not need to make your own separate copy of it on
   GitHub.)*

2. **Install the five tools above** (Claude Code can walk you through each).

3. **Sign in to GitHub from the command line.** This is what lets Claude Code
   send your work to GitHub. In a terminal, run:
   ```
   gh auth login
   ```
   Choose **GitHub.com** → **HTTPS** → **Login with a web browser**, and when it
   asks *"Authenticate Git with your GitHub credentials?"* say **Yes**. Confirm
   it worked with `gh auth status`.

4. **Clone the project with GitHub Desktop.** In GitHub Desktop: **File → Clone
   repository → URL**, paste:
   ```
   https://github.com/liberatingscripture/litbible.git
   ```
   and pick a folder on your computer to put it in. "Cloning" just means *making
   your own working copy*. Note the folder location — that's where the project
   now lives.

5. **Open that folder in Claude Code**, and have it get oriented first. A good
   first instruction: *"Read `CLAUDE.md` and `README.md` in this repo so you
   understand how the project works, then install the project's building blocks."*
   The install command is:
   ```
   npm install
   ```
   (This downloads everything the site needs and sets up an automatic safety
   check. It only needs to be done once, and again occasionally if BVJ tells
   you dependencies changed.)

6. **Sanity check — see the site on your own machine.** Ask Claude Code to start
   the local preview:
   ```
   npm run dev
   ```
   Then open **http://localhost:4321/apps** in your web browser. If you see the
   apps page, everything works. Press `Ctrl+C` in the terminal to stop it when
   you're done. 🎉 You're set up.

---

## 3. The words people use (plain-language glossary)

Don't let the jargon intimidate you. Here's all of it, defined once:

- **Repository (or "repo")** — the project folder, with its full history. The LIT
  Bible repo is `liberatingscripture/litbible`.
- **Clone** — make your own working copy of the repo on your computer.
- **`main`** — the one true version of the project; what the live website is built
  from. You will **never** edit `main` directly. Think of it as the published
  master copy.
- **Branch** — a private, throwaway side-copy where you make changes without
  touching `main`. Every change you make starts by creating a branch. Think of it
  as a sandbox.
- **Commit** — a saved snapshot of your changes, with a short note describing them.
  Claude Code makes commits as it works.
- **Push** — upload your branch (and its commits) from your computer to GitHub.
- **Pull** — the reverse: download the latest version from GitHub to your computer.
- **PR = Pull Request** — the heart of collaboration. A **pull request** is a formal
  proposal that says *"here are my changes; please review them and, if you like
  them, pull them into `main`."* Despite the name, it's not you pulling anything —
  it's you *requesting* that the owner pull your work in. When you open a PR,
  GitHub shows exactly what you changed, line by line, and lets BVJ comment,
  request tweaks, approve, and merge. **This is how everything you do reaches the
  site.**
- **Review** — BVJ reading your PR and either approving it or asking for changes.
- **Merge** — the moment BVJ accepts your PR and your changes become part of
  `main`. **Only BVJ merges. You never merge your own work.**
- **CI = Continuous Integration** — an automatic robot on GitHub. The instant you
  open (or update) a PR, CI rebuilds the entire website from your changes and runs
  a battery of checks. If anything is broken, CI shows a **red ✗**; if all is well,
  a **green ✓**. It's a safety net that catches mistakes *before* BVJ even looks.
  More on this in Section 7.
- **CLI = Command-Line Interface** — a text-based way to run a program by typing
  commands. "GitHub CLI" (`gh`) is GitHub's command-line tool.

---

## 4. The everyday workflow (the loop you'll repeat)

This is the entire routine, start to finish. Claude Code does the mechanical
steps; your job is to describe what you want, look at the result, and approve
sending it. **You can just tell Claude Code: "Let's start a new change to the apps
page," and it should run this whole loop with you.**

1. **Start fresh.** Claude Code makes sure your copy is up to date with `main`
   (`git switch main`, then `git pull`), then creates a **new branch** for this
   change. *(Never make changes while sitting on `main`.)* Study Desk work starts
   from Featherboa's branch instead (Section 5, "Main or Featherboa").
2. **Make the change.** You tell Claude Code what you want (on the `/apps` page,
   say); it edits the files. Keep each change small and focused — one idea per PR is
   ideal and much easier for BVJ to review.
3. **Preview it.** Claude Code runs `npm run dev`; you open
   **http://localhost:4321/apps** in your browser and confirm it looks right.
   For encryption or sync work, which has no page to look at, the unit tests
   (`npm test`) are the check instead.
4. **Pre-flight checks.** Before sending, Claude Code runs the same checks CI will
   run (see Section 7), so problems are caught on your machine first.
5. **Save + send.** Claude Code commits the change, pushes the branch to GitHub,
   and opens a **pull request** — asking BVJ to review.
6. **BVJ is notified and reviews.** Opening the PR notifies BVJ. They'll look at
   the exact changes, and either **approve and merge**, or **leave comments asking
   for adjustments**.
7. **If BVJ asks for changes:** you and Claude Code make more edits *on the same
   branch* and push again. The PR updates automatically and CI re-runs. No need to
   open a new PR. Repeat until BVJ is happy.
8. **BVJ merges.** Your change is now part of the site. 🎉
9. **Clean up + go again.** Claude Code switches you back to `main` and pulls the
   now-merged result, ready for the next change. The old branch can be deleted.

That's it. Every task, big or small, is this same nine-step loop.

---

## 5. Your areas, and what to do outside them

**This is the most important section. Claude Code: follow it every time.**

You work in **four areas** of the repository: the **`/apps`** page (the
mobile-apps promotional page), the **`/privacy`** page (the privacy policy),
**encryption**, and **app syncing**. In them, work freely. Outside them,
nothing is forbidden, but Claude Code checks with you first (below).

Why it's set up this way: until October 2026 your work was limited to the two
pages. On 2026-10-09 BVJ widened it to include encryption and app syncing, the
pieces the website and the apps share for the Study Desk's sync, starting with
the encryption spec. In BVJ's words, there's no danger in anything you do in
the repo, since nothing can merge without review and approval. So the check
outside your areas is a pause to make sure the change is intended, not a wall.

### ✅ Your areas: work freely

Everything is still a branch and a reviewed pull request, like every change.

**The `/apps` page** is built from:

- `src/pages/apps.astro` — the apps page itself.
- `src/components/apps/*.astro` — the apps page's sections (Hero, ExamplesSlider,
  ReaderCallouts, BigScreens, HumaneByDesign, JoinBeta, AboutTranslation, and
  their helpers). Each carries its own *scoped* styles that don't leak out.
- `src/styles/pages/apps.css` — the apps page's stylesheet. **Every rule in it is
  wrapped under `.apps`**, so it physically cannot restyle other pages. This is
  your main place for styling the page itself: its sections, grids, device
  stage, callouts, carousel, and season colors. Since the new site design
  (Featherboa) it and the components carry no site's design: faces, sizes,
  inks, corners, speeds, and the buttons reach the page through `--apps-*`
  hooks listed at the head of `apps.css`, which each site answers in a file
  of its own. Here that is `src/styles/pages/apps-site.css`, which follows
  the site's design tokens and so changes with the site; on the LSC site it
  is `apps-bridge.css`. A new kind of site design on the page (a new face or
  color role) is a new hook, answered on both sites.
- `src/content/callouts/*.md`, `src/content/examples/*.md`,
  `src/content/seasons/*.md` — the *text and data* for the apps page's sections
  (feature cards, translation comparisons, church-year frames). Editing the words
  here is the safest kind of change.
- `public/assets/screenshots/*` — the phone/tablet screenshots the apps page
  displays. New images go under `public/` and are referenced by an absolute path
  like `/assets/screenshots/your-image.webp`. Name them in lowercase-kebab with
  no spaces: these files are mirrored to the Liberating Scripture Collective
  site, and matching names are what let the two repos share the same components
  byte-for-byte.
- `src/content.config.ts` — **only** the `callouts`, `examples`, or `seasons`
  schema blocks, and only if a content field genuinely needs to change. Do **not**
  touch the `articles` or `glossary` schemas in that file.

**The `/privacy` page** is simpler — just two self-contained files:

- `src/pages/privacy.astro` — the privacy-policy page itself.
- `src/styles/pages/privacy.css` — its stylesheet. It's only loaded on the privacy
  page, so (like `apps.css`) it can't restyle anything else.

**Encryption and app syncing** are the work the website and the apps share so
that a reader's notes, highlights and bookmarks can sync between them (the
Study Desk), plus what the apps download from the website. Read
`STUDY-DESK.md` first; it is the record of every decision. This area covers:

- `STUDY-DESK.md`, the planning record, and `STUDY-DESK-FORMAT.md`, the shared
  record format. The website answers you through `STUDY-DESK.md`, and you can
  add to either by pull request.
- **`STUDY-DESK-FOR-THE-APPS.md`, the short list to read first** (since
  2026-11-23): one dated line for each website decision that changes what
  the apps build or carry, and at its top what the website is waiting to
  hear from the apps. Answer there by pull request.
- **The encryption spec and its test vectors.** Your Claude Code drafted the
  spec (`STUDY-DESK-ENCRYPTION.md`, draft 1, 2026-11-23). **From draft 2 on,
  BVJ's side writes the spec, its reference, and its vectors, and builds the
  service** (BVJ, 2026-11-23), so your part is to review them and to run the
  vectors in both apps. **Draft 2 is in the file now** (2026-11-23); its
  last section, “Still open,” numbers the calls that wait on you. The
  vectors go under `test/fixtures/`, the way the anchor text's are.
- The anchor text, the format's executable half: `scripts/lib/anchor-text.mjs`,
  `src/lib/anchor-core.mjs`, `scripts/build-anchor-vectors.mjs`,
  `test/fixtures/anchor-vectors.json` and `test/anchor-text.test.js`.
- The record kinds the website implements from the format,
  `src/lib/desk-records.mjs`, and the website's side of sync once it's built
  (the connector to the sync service and what it needs).
- The scripts that build what the apps download from `public/api/`:
  `scripts/build-api-manifest.mjs`, `scripts/build-api-json.mjs`,
  `scripts/build-glossary-json.mjs` and `scripts/lib/glossary-feed-core.mjs`.
  Their output is a contract with both apps, and CLAUDE.md explains its rules.

### ❓ Outside your areas: "are you sure?" first

Everything else, for example: the scripture text and chapter JSON in
`src/data/`, book intros, the glossary and articles, Chapter View and Read View,
search, the rest of the Study Desk's reading tools (the Notebook panel, the
margin notes, the menus), shared components like `SiteHeader.astro` and
`SiteFooter.astro`, the other build scripts in `scripts/`, the `workers/`
folder, the CI configuration in `.github/`, and the two files every page
shares, `src/layouts/Layout.astro` and `src/styles/global.css`.

**Before changing a file outside your areas, Claude Code stops and asks you,
in plain words**, something like:

> "This change touches `src/data/chapters/john-3.json`, which is outside your
> usual areas (/apps, /privacy, encryption and app syncing). It's allowed, and
> BVJ will review it before it goes anywhere. Are you sure you want to change
> it?"

If you say yes, it goes ahead, following CLAUDE.md for that part of the site,
and the pull request says that it reaches outside your areas, so BVJ knows to
look closely. If you're not sure, it leaves the file alone and you can ask BVJ.
Claude Code asks once for each such part of a change, not before every edit.

Two shared files need extra care even when you're sure: `Layout.astro` (the
page frame used by *every* page) and `global.css` (the stylesheet loaded by
*every* page). For page work, **prefer to solve the problem inside your pages'
own files.** If a shared file truly must change, follow Section 6 and prove no
other page moved.

### Main or Featherboa: where your work goes

**The Study Desk goes to Featherboa, and syncing stays on `main`** (BVJ,
2026-12-02). Featherboa is the site's next design, pull request #736, on the
branch `claude/featherboa-build`. This holds until Featherboa launches, which
is when #736 merges. After that, everything goes to `main` again.

| Your work | Where it goes |
|-----------|---------------|
| **The Study Desk**: any page, pane, or control of it, what its records hold, and any note or answer about it (`STUDY-DESK.md`, `STUDY-DESK-FIXES.md`, `STUDY-DESK-FORMAT.md`) | `claude/featherboa-build` |
| **Featherboa** itself, and how any page looks in it, the account pages included | `claude/featherboa-build` |
| **Syncing**: the notebook service (`workers/notebook-service/`), the code that talks to it (`src/scripts/desk/sync/`), accounts and signing in (`src/scripts/desk/account/`), and the encryption spec with its vectors | `main` |
| **Everything else**: `/apps` and `/privacy` as they are now, and what the apps download | `main` |

**Why syncing stays on `main`.** Readers can't reach it there: it is closed
unless one browser opens it with `?account=preview`. And the test copy of the
notebook service, which the apps use, updates only from `main`. Merging a
syncing change to `main` does not open syncing to readers. That is BVJ's own
later step.

`STUDY-DESK-FOR-THE-APPS.md` is on both branches: an entry about syncing goes
on `main`, and any other on Featherboa's. Read both copies.

**If one change is about both, make two pull requests.** If you can't tell
which it is, ask BVJ.

**For Featherboa's branch**, the steps in Section 7 change in two places:
```
git fetch origin
git switch -c <branch-name> origin/claude/featherboa-build
...
gh pr create --base claude/featherboa-build ...
```
Never push to `claude/featherboa-build` itself: BVJ's Claude is building on it.
BVJ reviews your pull request as always, and BVJ's Claude merges it there once
BVJ says yes. Before you take a new E number, look for the newest one in that
branch's `STUDY-DESK-FIXES.md` and in the open pull requests, since `main`
won't have it.

### Featherboa: the changes approved tentatively

Featherboa (pull request #736, the site's next design) keeps a queue of
questions in `SITE-FEATHERBOA-BUILD.md`, "The queue," and BVJ answers them at
checkpoints. You can propose a change to anything in it. **A change to an
entry BVJ approved a whole section at a time is tentatively approved** (BVJ,
2026-12-01): section C (“Built as recommended”) or section D (“Settled by the
build”), at Checkpoint A or Checkpoint B. Each such entry says so, as in
“Approved at Checkpoint A (BVJ, 2026-11-28; ‘Built as recommended’).” BVJ still
looks such a change over before it is built, so say in your note that it is in
this category. Every other change waits for BVJ to decide, including one to an
entry BVJ answered one by one (section A or B). Propose a change in a note in
`STUDY-DESK-FIXES.md`, as your notes on Featherboa have been, naming the
entry's Q number, in a pull request to Featherboa's branch (above).

---

## 6. How to keep every other page safe (the golden rules)

These rules are for page work. When a change to `/apps` or `/privacy` stays
entirely inside those pages' own files (listed in Section 5), other pages are
safe **by construction**: those files don't feed any other page. The only way to
accidentally affect another page is by editing a **shared** file (`Layout.astro`
or `global.css`). So:

(Encryption and sync work is checked differently: by its unit tests and test
vectors, and by the rules CLAUDE.md gives for the app contract.)

**Golden rule #1 — Look at the file list.** Before opening a PR, Claude Code should
check *which files the change touches* (`git status` / the PR's "Files changed").
If that list contains **only** in-scope files for your pages, you're safe — nothing else can
be affected. If it contains `Layout.astro`, `global.css`, or anything shared, the
remaining rules apply.

**Golden rule #2 — Additive and scoped only, in shared files.** In `global.css`,
do not change or remove an existing rule, color, or token that other pages rely
on. Instead, *add* something new — ideally a rule targeting the `.apps` selector
(e.g. `.apps .something { … }`), or a brand-new custom property that only the apps
page reads. In `Layout.astro`, don't change existing behavior; if the apps page
needs something new, add it behind a **new optional setting with a default that
keeps every existing page identical** (the file already does this with settings
like `bg`, `twitterCard`, etc.). The apps page already opts into its own look via
`bg="white"` — mirror that pattern.

**Golden rule #3 — Reuse the design tokens; don't redefine them.** The apps
stylesheet already maps the site's brand colors into its own names (for example,
its accent is the site's `--green-text`, and it uses `--green-deep` for solid
green buttons with white text). Style the apps page by *using* these existing
tokens, not by editing their definitions in `global.css`.

**Golden rule #4 — If you touched a shared file, prove other pages are unchanged.**
Claude Code should spot-check representative pages *before and after* the change
and confirm they look and behave identically. Check at least: the homepage `/`, a
scripture chapter (e.g. `/john-3`), `/read`, `/search`, `/glossary`, `/articles`,
and `/about`. Test in **both light and dark mode**, because the shared files carry
the site's theming. If anything on those pages shifts even slightly, the change is
not acceptable as-is — pull it back into your page-scoped files.

> Claude Code: a reliable way to prove this is to build the site on `main` and on
> your branch and compare the generated `dist/` output for non-apps pages — if a
> shared-file change leaked, the diff for those pages will show it. At minimum,
> eyeball the pages above in the dev preview in both themes.

---

## 7. Notes for Claude Code — repo facts, commands, and CI

This section is the technical brief. (BDR: you can skim this; it's mostly for your
Claude Code.)

**Claude Code: before anything else, read `CLAUDE.md` and `README.md` at the repo
root.** They are the authoritative reference for the architecture, the build
pipeline, data formats, and conventions. Everything below is a quick recap plus
the apps-specific specifics you won't find spelled out there.

### Stack
- **Astro 7** static site generator, **TypeScript** (strict). Vanilla CSS, no
  utility framework. No client-side JS framework — interactivity is
  progressive-enhancement vanilla JS. The apps page is presentational; it needs no
  client JS beyond what already exists.
- Requires **Node ≥ 22.12**. `npm install` also wires a git pre-commit hook that
  validates chapter JSON — irrelevant to apps work (it no-ops when no chapter
  files are staged), but don't bypass it with `--no-verify`.

### Local commands
```
npm run dev                 # local preview at http://localhost:4321 (use /apps)
npm run build               # full production build — exactly what CI does
npm run check:links         # verify no broken internal links (needs a build first)
npm test                    # unit tests
npm run validate:chapters   # chapter JSON check (passes trivially for apps work)
```

### Pre-flight before every push (run these; fix anything that fails)
CI will run all of these on GitHub, so running them locally first means the PR
goes green the first time:
```
npm run validate:chapters
npm test
npm run build
npm run check:links
```
The full `npm run build` takes a minute or two and does a lot (that's normal). For
apps changes, the `astro build` stage inside it is what catches broken imports,
bad component references, and TypeScript errors. `check:links` catches any broken
link you introduced on the apps page.

### What CI checks (from `.github/workflows/ci.yml`)
On **every pull request** and every push to `main`, CI: installs dependencies →
validates chapter JSON → runs unit tests → does a **full production build** → checks
that every internal link resolves. A green ✓ on the PR means all of that passed. A
red ✗ means something needs fixing — open the failing check on GitHub to read the
log, fix it locally, and push again (the PR and CI update automatically).

### Git + PR mechanics (exact commands)
Start each change from an up-to-date `main`, on a new branch (Study Desk work:
from Featherboa's branch, and its pull request goes back there; Section 5,
"Main or Featherboa"):
```
git switch main
git pull
git switch -c apps/<short-description>     # e.g. apps/join-beta-copy
```
After editing and passing pre-flight checks:
```
git add -A
git commit -m "fix(apps): <what changed>"   # or feat(apps): … — match repo style
git push -u origin apps/<short-description>
gh pr create --base main \
  --title "fix(apps): <what changed>" \
  --body "<one-paragraph summary of the change and why>" \
  --reviewer liberatingscripture
```
Notes:
- The `--reviewer liberatingscripture` flag requests BVJ's review so they're
  notified directly. *(BVJ: confirm that's the GitHub username you want review
  requests sent to.)*
- Any branch name that isn't `main` is fine; a descriptive `apps/…` prefix keeps
  things tidy, and `sync/…` for encryption and sync work. (Claude Code's own
  default `claude/…` branch names are fine too.)
- **Never** `git push` to `main`, and **never** merge the PR — leave merging to
  BVJ.

### Updating a PR after review feedback
Make more commits on the *same* branch and push again — the open PR updates itself
and CI re-runs. Don't open a second PR for the same piece of work.

### Keeping a branch current (only if BVJ's `main` moved and asks you to update)
```
git fetch origin
git merge origin/main       # Claude Code resolves any conflicts, then re-push
```

---

## 8. Guardrails & etiquette (quick do / don't)

**Do**
- Keep each PR small and about one thing.
- Preview in the browser and run the pre-flight checks before pushing.
- Write a clear PR title and a short description of *what* and *why*.
- Work in your areas: `/apps`, `/privacy`, encryption and app syncing
  (Section 5).
- Ask BVJ when unsure — a question is cheaper than an unwanted change.

**Don't**
- Don't commit directly to `main` or merge your own PR. (GitHub will block the
  first one outright — `main` is protected.)
- Don't change files outside your areas without the "are you sure?" check
  (Section 5).
- Don't change existing rules/tokens in `global.css` or existing behavior in
  `Layout.astro` — additive and scoped only (Section 6).
- Don't hand-edit generated folders (`dist/`, `public/api/`, `public/og/`,
  `public/search/`, `.astro/`) — they're rebuilt automatically.
- Don't bypass the pre-commit hook (`--no-verify`) or force-push over `main`.
- Don't commit secrets, tokens, or passwords. (There aren't any here; keep it that
  way.)

---

## 9. When something goes wrong (it's fine — nothing is on fire)

- **My push to `main` was rejected.** Good — that's the protection doing its job,
  not you breaking something. `main` only accepts reviewed pull requests. Ask
  Claude Code to move your work onto a branch and open a PR instead; nothing is
  lost.
- **My PR says "Required status check `build` is expected" or won't merge yet.**
  It's waiting on CI to finish and on BVJ's approval. Both are required before the
  merge button unlocks. Nothing for you to do but wait (or fix a red ✗).
- **CI shows a red ✗ on my PR.** Something in the build or checks failed. On the
  PR page, click **Details** next to the failed check to read the log, tell Claude
  Code what it says, fix it locally, run the pre-flight checks, and push again.
  The live site is untouched — a failing PR changes nothing.
- **I think I edited the wrong file / it looks broken.** Nothing is saved to the
  real site until BVJ merges. Ask Claude Code to show you what changed
  (`git status`, `git diff`) and to undo anything unwanted. Worst case, the whole
  branch can be thrown away and you start a new one from `main`.
- **"Merge conflict" appears.** This just means `main` and your branch both changed
  the same lines. Ask Claude Code to resolve it — it's routine.
- **I'm completely lost.** Tell Claude Code: *"Explain where I am in the workflow
  and what the safe next step is."* It can read the repo's state and orient you.
- **A change needs a file outside your areas.** Claude Code asks whether you're
  sure. Say yes if you are, and BVJ will look closely at that part in review;
  if you aren't, leave it and ask BVJ. Either is the right move.

---

## 10. One-page cheat sheet

**Setup (once):** accept invite → install GitHub Desktop, Node, Git, gh, Claude
Code → `gh auth login` → clone with GitHub Desktop → `npm install` → `npm run dev`
→ visit `/apps`.

**Every change:**
`git switch main` → `git pull` → `git switch -c apps/<name>` → *(edit your page's files)*
→ preview `/apps` in browser → `npm run build && npm run check:links && npm test`
→ `git commit` → `git push` → `gh pr create --reviewer liberatingscripture` →
BVJ reviews & merges → back to `main`.

**Study Desk work** starts from `origin/claude/featherboa-build` and its pull
request goes there (`--base claude/featherboa-build`). **Syncing** stays on
`main`.

**Golden rule:** stay in your pages' own files; if a change touches `Layout.astro` or
`global.css`, make it additive/scoped and prove no other page changed.

**Never:** commit to `main`, merge your own PR, or change a file outside your
areas (`/apps`, `/privacy`, encryption, app syncing) without the "are you sure?"
check.

You've got this. Every safeguard here exists so that the worst thing that can
happen is a friendly "could you adjust this?" from BVJ — never a broken website.
