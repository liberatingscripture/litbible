# GitHub configuration

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory.

## What CI runs, and when

`workflows/ci.yml` has four jobs: `build` (the chapter validator, the
type-check, `npm test`, the full build, `check:links`), and one test job for
each Worker (`worker-tests`, `notebook-service-tests`, `csp-reports-tests`).
**Each run does only what its change can affect** (BVJ, 2026-12-04): Actions
minutes are free while the repository is public, but a private repository on
the nonprofit Team plan gets 3,000 a month, and the 30 days to 2026-12-04 used
about 6,250 (1,220 runs).

- **`build` decides first**, with `scripts/ci-changes.mjs` (rules unit-tested
  in `test/ci-changes.test.js`). It lists the changed files: for a pull
  request, the diff of GitHub's merge commit against its first parent (the
  base branch's tip), which is exactly what merging would change; for a push
  of one commit to `main`, HEAD against HEAD^1. Hence `fetch-depth: 2`.
- **A docs-only change skips the build.** Docs means a Markdown file at the
  repo's root (`STUDY-DESK*.md`, `SITE-FEATHERBOA*.md`, `API-2-FORMAT.md`,
  `README.md`, ...) or a `CLAUDE.md` anywhere but `src/pages/` (Astro makes a
  page of it) and `src/content/`. Nothing in the build or the tests reads
  those files except `test/claude-docs.test.js`, so a docs-only run runs that
  test alone, on the runner's own Node, and `build` still reports a result.
  Other Markdown under `src/` is the site's content and always builds.
- **Each Worker job runs only when its Worker was touched**: its folder in
  `workers/`, and for the notebook service also what its tests read from
  outside it (`src/lib/desk-crypto.mjs`, `test/fixtures/notebook-crypto-vectors.json`,
  `workflows/notebook-service-deploy.yml`). Each pins its own wrangler in its
  own lockfile, so the folder covers that. The jobs wait for `build`
  (`needs: build`), which costs no minutes, only time, and run even when it
  failed (`!cancelled()`).
- **A change to `ci.yml` or `scripts/ci-changes.mjs` runs everything**, and so
  does anything the script can't list exactly (another event, a push of
  several commits, an empty diff, a git error). Skipping wrongly would let a
  broken change merge green; running wrongly costs a few minutes.
- **Never filter the workflow by path** (`on: paths`/`paths-ignore`). `build`
  is the one required check in `main`'s ruleset, and GitHub leaves a
  workflow's checks "Pending" when a path filter skips it, which blocks the
  merge. A step or a job skipped by `if:` reports success, and a skipped job
  "will not prevent a pull request from merging, even if it is a required
  check" (GitHub Docs, "Using conditions to control job execution").
- **A new Worker, or a Worker test that reads a new file outside its folder,
  needs a rule** in `WORKERS` in `scripts/ci-changes.mjs`; the test fails for
  a Worker that `dependabot.yml` knows and the script doesn't, not for a new
  import.

## Dependabot

```
.github/dependabot.yml  # Five update streams: npm at `/`, npm at
                     #   `/workers/contact-form`, `/workers/notebook-service`,
                     #   and `/workers/csp-reports` (separate dep trees), and
                     #   github-actions. Minor/patch are grouped into one weekly
                     #   PR per stream; majors stay ungrouped so each gets the
                     #   hand-checked treatment (`scripts/CLAUDE.md`, "The toolchain's pins").
                     #   0.x direct deps (@astrojs/check, sharp) are excluded
                     #   from the groups too, since Dependabot grades a 0.x
                     #   bump "minor" although `^0.35` won't admit 0.36; keep
                     #   those lists in step with package.json. A group PR can
                     #   still carry a transitive major (see the file's
                     #   header comment).
                     #   Each Worker's stream has a second group
                     #   (`worker-runtime`, `notebook-runtime`,
                     #   `csp-reports-runtime`), so
                     #   @cloudflare/vitest-plugin and wrangler always bump
                     #   together (bumped apart, they split that Worker's tree).
                     #   The three Workers' lockfiles are independent, so their
                     #   runtime PRs arrive separately: verify each the same way.
                     #   Dependabot can't follow a package rename: the plugin
                     #   was @cloudflare/vitest-pool-workers until 2026-08, and
                     #   the frozen old name drew no PRs for six weeks while the
                     #   new one shipped the fixes. When an upstream package
                     #   goes quiet while its siblings keep releasing, check its
                     #   repo for a rename.
                     #   Security-advisory PRs are a SEPARATE track this file
                     #   doesn't configure — grouped by the repo's "Grouped
                     #   security updates" setting, and they can carry a major
                     #   (see the file's header comment)
```

## Workflows that touch Cloudflare

`workflows/notebook-service-deploy.yml` deploys the notebook service's
preview from `main` and rolls it back. BVJ chose it on 2026-11-23 as the way
BDR rolls the service back. **It is on (since 2026-11-23), so a merge to
`main` that touches `workers/notebook-service/` deploys the preview.** Both
jobs are skipped unless the repository variable `NOTEBOOK_PREVIEW_DEPLOYS` is
`on`, which is its switch (`workers/CLAUDE.md`). Its secrets belong in a GitHub
environment limited to `main` (`notebook-preview`), never in plain repository
secrets, so that a workflow pushed on another branch can't read the
Cloudflare token. **Since step 4f (2026-11-24) the same file holds two
production jobs, on since 2026-12-18**: they run only from "Run workflow"
with environment `production`, never on a push, only while
`NOTEBOOK_PRODUCTION_DEPLOYS` is `on` (a repository variable, never an
environment's: the job reads it before it enters one), and from
environments of their own, both limited to `main`: `notebook-production`
for the deploy, with BVJ as a required reviewer, and
`notebook-production-rollback` for the rollback, with none, so BDR can roll
back alone (BVJ, 2026-11-26; Study Desk Audit 9, SV9-2). **The required
reviewer works only while the repository is public**: on Free, Pro, and
Team, GitHub offers required reviewers in public repositories alone, so
making `litbible` private on Team loses it (`DISASTER-RECOVERY.md`, the
Collective organization's plan). **It will go private on Team** (BVJ,
2026-12-18), and before it does, a check in the workflow replaces the
reviewer: the production deploy job runs only when BVJ's own account
started the run (and any re-run), guarded by the service's config test;
the rollback stays open to BDR. The first
production deploy from the workflow passed on 2026-12-18. **Tests and the
Cloudflare token never share a job** (SEC9-2): the `test` job has no
secret, and every job holding the token starts fresh, installs with
`npm ci --ignore-scripts`, and runs only wrangler and the repository's own
scripts. **A deploy and a rollback queue apart** (job-level `concurrency`,
one group for each), so a merge can't cancel a waiting rollback (SV9-3).
The service's `test/config.test.js` holds all three, and fails if either
production job gains a `push` condition. It deploys with the wrangler in
the package's own lockfile, not with an action that brings its own.
**Every action is pinned by its commit**, with the version in a comment
(`actions/checkout@<sha> # v7.0.1`); Dependabot's `github-actions` stream
moves both (BVJ, 2026-11-26). **A workflow's own GitHub token reads only**:
`ci.yml`, `apps-mirror-notify.yml`, and the deploy workflow say
`permissions: contents: read`, and their checkouts keep no token on disk
(`persist-credentials: false`); `release-notes.yml` asks for write itself
and pushes with its own token (SEC9-6). The repository's default for a
workflow's token is read as well (BVJ set it on 2026-11-26: Settings,
Actions, General, Workflow permissions), so a workflow that names no
`permissions` reads only. A new workflow still says its own. The
other workflows (`ci.yml`,
`release-notes.yml`, `apps-mirror-notify.yml`) never touch Cloudflare: the
site deploys through the Pages project's own git connection. **The forms'
Worker and the policy's report Worker have no workflow**: each deploys by
hand, the owner's `npm run deploy` in its directory. `ci.yml` has a test
job for each Worker (`worker-tests`, `notebook-service-tests`,
`csp-reports-tests`); a new job is not a required check until BVJ adds it
to the branch ruleset.
