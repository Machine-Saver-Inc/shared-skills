# Changelog

Both things in this repository carry a version. They move together: a change to
the shell bumps `ms-appkit`, and bumps `ms-desktop-app` as well when it changes
what the skill says.

## 2026-12-06 - The theme choice moves to More; the header corner is a slot

From issue #66 (Leo, 2026-12-03; slot name and size from the second AirVibe
Cellular UI review, 2026-12-04).

### ms-mobilekit 1.6.0

- **`src/kit.js`**: `appearance()` draws the System / Light / Dark control and
  `shell()` puts it in any `[data-ms-appearance]` element; `applyTheme()` and
  `storedTheme()` apply and read the stored choice, and `shell()` applies it at
  start. `headerAction(node)` fills or empties the `.ms-header-action` slot.
  `theme(button)` is kept for one version for pages not changed yet.
- **`src/kit.css`**: `.ms-header-action` (44 × 44 px minimum, hidden when
  empty) and `.ms-appearance` / `.ms-seg`.
- **`tools/ui_gate.cjs`**: the 44 px check also measures what is in the header
  slot.
- **`housekeeping/index.mjs`**: house rule 17, `checkHeader` — no theme control
  in the header, no `data-ms-theme`, and the Appearance control is offered.
- **`template/www/index.html`**: the header button is gone; the slot and the
  Appearance control are in.

### ms-mobile-app 1.4.0

- §0 and §1 (the frame): the top bar's right corner is the optional
  `ms-header-action` slot; the theme choice is Appearance on More.
- §1 (where things live), §2 (the register) and the rules table follow.

## 2026-12-01 - Dated steps in a report

### ms-mobilekit 1.5.1

- **`src/kit.js`**: `trail.lines()` puts the date (YYYY-MM-DD) before the time
  of any step from an earlier day than today; today's steps read as before.

## 2026-11-25 - Sign-in buttons for every app

### ms-mobilekit 1.5.0

- **`src/signin.js`**: `mountSignIn` draws the family's "Sign in with Google /
  Apple / Microsoft" stack; `kit.css` styles it in light ("Unified Brand") and
  dark ("Sleek Dark"), Apple black in both.
- **`housekeeping/signin.mjs`**: house rule 16 — sign-in buttons come from the
  kit. Desktop parity is an `ms-appkit` issue.
- **`skills/ms-mobile-app/SKILL.md`** §8: how an app offers sign-in.

## 2026-11-24 (night) - Three kinds of report, Done, signed-in email, numbered steps

### ms-mobilekit 1.4.0

- **`registry/report-form.json`** (and both copies): kinds are `bug` (Bug),
  `improvement` (Improvement or feature request) and `question` (Question);
  new sentences `done` and `email_signed_in`. `tools/check_report_form.py`
  and the desktop kit's test expect the three kinds. The intake accepts
  `question` from ms-report-intake #1; it must be deployed first.
- **`src/report.js`**: Done after a report is received; `reporterEmail`
  fills and hides the email box; the steps are numbered in the text with a
  note on whether the list is complete.
- **`src/kit.js`**: the trail keeps 40 steps (was 15), records the time of
  each, counts the dropped ones, and turns "pressed X" followed at once by
  "opened X" into one step.
- Desktop: the form file now offers three kinds to the desktop dialog too; it
  sends them as they are, which the intake accepts. Done and the signed-in
  email are added to #59.

## 2026-11-24 (evening) - The email is checked first; Share sends the whole report

### ms-mobilekit 1.3.5

- **`registry/report-form.json`** (and its two packaged copies): three new
  sentences, `email_invalid`, `share` and `attachments_heading`.
  `tools/check_report_form.py` knows them.
- **`src/report.js`**: `emailLooksValid()` applies the intake's rule
  (empty, or name@domain.tld); the dialog shows `email_invalid` under the box
  once it is left and keeps Send off while the address is wrong
  (airvibe-cellular-mobile-app#60).
- **`src/report.js`**: a 4xx answer's `detail` list is turned into the reason
  (`field: message`), so `not_accepted` says what was refused.
- **`src/report.js`**: Share and Copy start with the kind, app and version and
  email lines (the labels the intake adds to the issue), end with the file
  names under `attachments_heading`, and Share attaches the files when
  `navigator.canShare({ files })` allows it. Checked against a report Leo
  shared by email on 0.5.7, which had none of these.
- The desktop dialog reads the same new sentences but does not use them yet;
  added to #59.

## 2026-11-24 (later) - A report waits long enough for the service

### ms-mobilekit 1.3.4

- **`src/report.js`**: new `REPORT_SEND_TIMEOUT_MS` (45 seconds), used by
  `post()` for the read time-out of the native request and for the web-view
  `fetch`. `INTAKE_TIMEOUT_MS` (10 seconds) stays for connecting and for
  loading the form. The detail line from 1.3.3 read "native:
  SocketTimeoutException timeout" on an Android tablet while the report was
  filed as an issue: the intake needs more than ten seconds when it has been
  idle. This is the cause of airvibe-cellular-mobile-app#44; an iPhone report
  from 0.5.6 had arrived the same way.
- Not changed: the desktop kit's own time-out; check it under #59.

## 2026-11-24 - A failed report says why, and a report needs a title

### ms-mobilekit 1.3.3

- **`registry/report-form.json`** (and its two packaged copies): the one-line
  field is labelled **Title** instead of "In one line", and there is one new
  sentence, `failed_detail` ("Detail for support: {detail}").
  `tools/check_report_form.py` knows the new key.
- **`src/report.js`**: the Send button is off until the title has text (it was
  the title or the description), and the click handler refuses the same case.
- **`src/report.js`**: `post()` keeps what it tried and why each way failed
  (`native: ...`, then `web: ...`) and `sendReport()` puts that, or the code
  the service answered with, after the usual sentence using `failed_detail`.
  The result also carries it as `detail`. Every failure read "Machine Saver
  could not be reached" before, so a send that fails on an iPhone while the
  intake is up could not be diagnosed (airvibe-cellular-mobile-app#44).
- The desktop dialog (`ms-appkit`) reads the new label from the same file but
  does not yet require a title or show the detail; that is a separate issue.

## 2026-11-23 (later) - An empty report cannot be sent

### ms-mobilekit 1.3.2

- **`src/report.js`**: the Send button of Report a problem is disabled until
  the one line or the description has text, and the click handler refuses the
  same case. An empty report could be sent before
  (airvibe-cellular-mobile-app#43). No new wording: nothing is said, the button
  is simply off, so `registry/report-form.json` is unchanged.

## 2026-11-23 - Reports from the phone apps reach the intake

### ms-mobilekit 1.3.1

- **`src/report.js`**: `post()` finds native HTTP with
  `Capacitor.registerPlugin('CapacitorHttp')` when `Capacitor.Plugins` has no
  entry for it, which is every family app (no bundler). Until now each report
  from a phone went out by `fetch` from the web view and the intake, which gives
  no cross-origin permission, refused it: "Machine Saver could not be reached"
  on every send (airvibe-cellular-mobile-app#44). If the native request throws,
  `fetch` is still tried.

## 2026-11-05 - The main tier commits as the App

### repo-maintainability 0.3.0

- **`commit_via_api.py`**: the main-tier bot commits through GitHub's
  `createCommitOnBranch` as the repo's App, signed by GitHub, only changed
  paths, refused if `main` moved. The App is a ruleset bypass actor. A
  runner's `git push` cannot pass a signature rule or a PR rule; this can.
- **`maintainability-main.yml` rewritten** around it: context map (ctxmap
  0.1.0, structural, timestamp line stripped), `STATUS.md` from the board, a
  Windows job that lowers the PowerShell baseline, one API commit.
- **Code graph deferred** (§6): the chosen tool's index is per user and
  built through MCP calls. Pin tools against the registry before the ADR.
- `render_status.py` writes UTF-8 whatever the console. 23 guard tests.

## 2026-11-04 (night) - The release App must be on the review allowlist

### repo-maintainability 0.2.5

- §1b: a repo with an AI review actor allowlist must list the release
  App's `[bot]` login next to Renovate, or the required review check refuses
  the signed release PR. To make an open release PR see a changed trusted
  base, update its branch; a rerun reuses the old event. Proven on
  platform: the first release PR with a GitHub-signed commit, green checks,
  a clean review and no bypass.

## 2026-11-04 (later) - Bots that commit need an App, not a PAT

### repo-maintainability 0.2.4

- **release-please runs under a GitHub App installation token** (§1b): a
  personal token gets the release PR its checks, but the commit it creates
  is unsigned and a `required_signatures` rule blocks the merge. GitHub
  signs an App's API commits.
- §6 records the empty-pipe weakness of the ratchet steps (a crashed tool
  looks like zero findings) as the next thing to build.

## 2026-11-04 - Baselines are seeded where they are checked

### repo-maintainability 0.2.3

- **`ratchet.py` normalises path separators** on both sides, so a finding
  reported by a Windows runner matches the same finding from Linux. Red-first
  test; 19 guard tests.
- **PSScriptAnalyzer findings use repo-relative paths** in the PR template,
  not the runner's absolute checkout path.
- **Baselines are seeded on the CI runners** through a temporary dispatch
  workflow (`assets/workflows/maintainability-seed.yml`) whose artifacts are
  committed, never from a developer machine with other tool versions.

## 2026-11-03 (late) - The release PR is an ordinary PR

### repo-maintainability 0.2.2

- **release-please runs with its own token** (§1b): a `GITHUB_TOKEN` PR
  never triggers workflows, so the release PR had no checks and needed an
  admin merge past every gate. With a token it is reviewed like any PR; the
  PR-links step exempts it by its fixed branch prefix, since a token-authored
  release PR is no longer a bot.

## 2026-11-03 (night) - The archive PR's lessons

### repo-maintainability 0.2.1

- **Decisions and archives are records, not consumers.** The reference
  check skips `docs/adr/` and `docs/archive/`: an ADR that says a script
  was removed, and an archived page that once called it, must keep naming
  the old path. Test went red first; 18 guard tests.
- **Commit before proving a gate** (§4): a staged deletion is invisible to a
  `base..HEAD` diff, and the proof passes for the wrong reason.

## 2026-11-03 (evening) - Project state moves to issues

### repo-maintainability 0.2.0

Owner decision after platform's `project-tracker.html` reached 591 KB and
411 timeline entries: bookkeeping lives in GitHub Issues and the organisation
board, cleanliness is enforced by lint and CI, comments say why or go.

- **§1b, rules R1–R7**, each with its check. `check_ledgers.py` fails a PR
  that adds a hand-written tracker, ledger or status file; `check_pr_links.py`
  fails a PR that names no issue or ADR; `render_status.py` writes the only
  status file, from the board, on `main`.
- **Assets for both cleanup and greenfield:** four issue templates, a labels
  list, `project-sync.yml` (board auto-add), a ruff config with `ERA001`
  (commented-out code) and complexity ceilings, a review role for records and
  comments, and an ADR template for moving a ledger into issues.
- **§8, starting a new repository**: the order to lay the rules down before
  the first feature commit, with every baseline empty from day one.
- **The skill's scripts pass their own lint**; `check_layout.py` was split
  when ruff found `main` too complex. shared-skills CI now lints the skill with
  its own config.
- Four new guard tests, 14 in all; the three new scripts were stubbed to
  `exit 0` and the tests watched go red first.

## 2026-11-03 (later) - Repo maintainability after its first run

### repo-maintainability 0.1.1

What platform's first PR (ADR 0019, layout gate, reference index) taught.

- **The ratchet compares findings, not counts.** `update` let a fixed
  finding pay for a new one, and stopped guarding once a baseline was empty.
  Both now refuse anything new without `--allow-growth`, proved by two tests
  that went red first.
- **The shim pointer names the right section** (§3, not §4), with a test.
- **§0 counts the flat directory correctly** and sorts every file into a
  family before `layout.json` is written; a leftover group goes to the owner.
- **The trusted-base guard watches `ci.yml` and the review machinery, not
  every workflow**, so the gates ship as their own workflow file.

## 2026-11-03 - Repo maintainability

### repo-maintainability 0.1.0 — first release

A skill for fitting an existing, agent-developed repository with free,
open-source tooling that keeps it understandable and stops agents from
leaving it messier than they found it. First run: `Machine-Saver-Inc/platform`.

- **Audit first.** §0 reads what the repo already enforces and writes a
  conflict table before proposing a tool; on platform two of the obvious
  additions would have competed with ADR 0006 and the "reproducible from
  git" principle.
- **Three guards**, each proved to fail against its own violation in
  `tests/test_guards.py`: `check_path_references.py` (a textual index that
  catches a move while a Makefile, runbook, TSV or workflow still names the
  old path — the thing a code graph cannot see), `check_layout.py` (no new
  top-level files in a directory that must grow in families), `ratchet.py`
  (baselines fail only on new findings, ignore line shifts, and refuse to
  grow).
- **Three workflow templates**: PR tier (deterministic, no keys), main tier
  (bot-commits `CONTEXT.md` and the code graph index, lowers every baseline),
  burn-down (one Draft PR every other day, serial, budget-capped).
- **An ADR template** with a "what this does not change" section.
- **`references/LESSONS.md`**, append-only; the first entry records why the
  plan changed on contact with the repo, and a bug the proof caught (the
  reference check flagged its own tolerated-list file as a consumer).

## 2026-10-26 - A phone app checks for updates by itself and installs one

### ms-mobilekit 1.3.0 / ms-mobile-app 1.3.0

The mobile kit's update path reached the desktop bar as far as a phone allows.
The app checks by itself when it opens, when it comes back to the foreground
and when the connection returns, hourly at most and only when online; the
banner appears on a newer version; the footer button still forces a check with
the three honest outcomes. On Android, Update now downloads the signed APK with
progress, verifies it against the published checksum, hands it to the system
installer and deletes the download at the next launch; on iPhone it opens
TestFlight or the App Store and says so; on the web the release page.

The version source is a world-readable `latest.json` per app in a new mobile
release store, `gs://machinesaver-mobile-releases/<slug>/`, written last by the
app's release workflow through the organisation's Workload Identity provider
(no key in any app repository). Not GitHub: a private repository's Releases
API answers 404 to a phone, which is why every check said "could not tell"
(issue 9). Not the desktop bucket: it enforces public-access prevention for
installers meant for machinesaver.net accounts, and a phone has no such
sign-in. Skill §4 carries the decision and the Android signing rule (one key,
release after release, in the repository secrets; without it the feed carries
no install link and the app says so). `checkUpdateFeed` enforces the shell
side and the release side; template v3.
## 2026-10-26 - Every Windows program is signed as Machine Saver Inc

### ms-appkit 1.8.0 / ms-desktop-app 2.8.0

Until now every installer was unsigned, so Windows greeted each download with
"Windows protected your PC — Unknown publisher", and the program's own
updater ran that same unsigned file without asking. From this version the
program, its installer and its uninstaller are signed as Machine Saver Inc
through Azure Artifact Signing (formerly Trusted Signing). Windows names
Machine Saver Inc as the publisher. For the first weeks after a release it may
still show its blue notice until enough people have installed it; the install
steps now say to check that the publisher is Machine Saver Inc, and never to
run a copy that says Unknown publisher.

- The template's `release.yml` and `release-private.yml` run in the `release`
  environment, sign in to Azure with GitHub's OIDC proof (`azure/login`,
  client and tenant id only, no secret), sign the PyInstaller program with
  `azure/artifact-signing-action@v2`, and have Inno Setup sign the setup
  program and the uninstaller it writes (`ISCC /DSign /Sartifactsigning=...`;
  `SignTool=artifactsigning` and `SignedUninstaller=yes` inside `#ifdef Sign`
  in the `.iss`). `Get-AuthenticodeSignature` must report each one `Valid`
  and Machine Saver's before `SHA256SUMS` is written. A release with any of
  the five repository variables missing (`AZURE_TENANT_ID`, `AZURE_CLIENT_ID`,
  `SIGNING_ENDPOINT`, `SIGNING_ACCOUNT`, `SIGNING_PROFILE`) stops instead of
  shipping unsigned.
- `housekeeping.signing_faults` holds the rule, and the template's
  `test_house_rules.py` runs it (template v4). Proved red against the
  unsigned 1.7.0 template, then green.
- In `release-private.yml`, `frozen_check` now runs after signing, so it
  reads the program that ships.
- Skill §6 gains *Signing*: the one-time Azure set-up, the per-application
  federated credential (GitHub's immutable subject,
  `repo:Machine-Saver-Inc@<org id>/<repo>@<repo id>:environment:release`)
  and what SmartScreen reputation does and does not promise. §12 and the
  template's README and release notes no longer describe the warning as
  expected.
## 2026-10-26 - A toolkit release that crashed on close

### ms-appkit 1.7.1

Nothing changes on screen. PySide6 6.12.0, the toolkit every program's
window is drawn with, lost a reference to None on every button click under
Python 3.10 and 3.11; after enough clicks a program aborted as it closed. No
installed program was affected, because builds use Python 3.12, but anyone
running one from source on 3.10 or 3.11 could see it, and the Power
Profiler's tests did. The kit now refuses that release.

- `PySide6-Essentials>=6.6,!=6.12.0`. Reproduced in a python:3.10 container:
  -1.0 references to None per click on 6.12.0, none on 6.11.3, 6.11.1,
  6.11.0 or 6.10.2.
- `test_a_click_does_not_drain_none` clicks a kit button 500 times and fails
  if None is drained, so the next such release is caught by a check rather
  than by a crash at exit. Seen red on 6.12.0 and green on 6.11.3.

## 2026-10-23 (late night) - Past results open in the program

### ms-desktop-app 2.7.2

Nothing changes in a kit. The button register said **Open past results**
opens the results folder; the first program to be asked for more (the Power
Profiler, report 17) showed that people expect it to open the tests in the
program, with their trace. The register now says so, and the folder keeps a
button of its own.

- **Open past results**: show the tests this program has recorded, in the
  program, to open one. Mark `folder`, secondary.
- **Open the results folder**: new; open the folder the results are kept in,
  in the file manager. Mark `folder`, secondary.

## 2026-10-23 (late) - A new program is private by default

### ms-desktop-app 2.7.1

The skill called public the default, so a program scaffolded without thought
released on GitHub, outside the Machine Saver release store that
apps.machinesaver.com and the other private programs use. A new program is now
private, releasing to the store, unless there is a stated reason for it to be
used outside Machine Saver. Section 1a and the scaffolding questions say so,
the template says how to start private (it ships public only because this
repository is public and must not carry the family's sign-in settings), and the
public/private table's Report a problem row now describes the family's form.
`tools/check_registry.py` refuses a private desktop program that does not
release to the store, and a public one that does. Skill text and registry check
only; no kit change.

## 2026-10-23 (night) - An update tidies up, and a program left open hears of one

### ms-appkit 1.7.0 / ms-desktop-app 2.7.0

Two gaps in the updater. Every update left its installer in a `<slug>-update-*`
folder in the temp folder for good. And the check ran once, at launch, so a
program left open for a multi-day burn-in never heard of a release.

- The helper deletes the download folder once the installer exits with code
  0, before it starts the new version; a failed install keeps the file. It
  deletes only a folder the kit made (`installer.is_download_folder`). Paths
  are now quoted for PowerShell, so an apostrophe in a user's folder no
  longer breaks the helper.
- When the window opens, `installer.remove_leftover_downloads()` deletes any
  `<slug>-update-*` folder in the temp folder in which nothing has changed
  for a day. Never a link, never another program's folder, never the one
  this process is downloading into.
- `start_update_check()` also starts a timer that checks again every twelve
  hours (`shell.RECHECK_INTERVAL_S`), reading the automatic-check setting at
  every tick. A release found during a job waits for `busy()` as before.
- **Later** is remembered for that release: neither the timer nor a job
  finishing brings the banner back for it. A newer release, the footer's
  **Check for updates** or a restart does. `UpdateBanner.dismissed` carries it.
- Skill §4 rules 9 and 10, §11 and the enforcement table say so; the kit's
  tests are `tests/test_update_upkeep.py`. No program needs a change: the
  family sweep's pin move is the whole upgrade.

## 2026-10-23 (later) - The sweep meets its first public application

### family-sweep workflow

Nothing changes in a kit or on any screen. The first sweep over Espec Burn-In,
the family's first public application on the kit, went red on a rule it did
not break, and the Power Profiler's job failed on a pull request that already
existed. Both were the sweep's own faults, now fixed.

- The visibility house rule is given the repository's real visibility from
  GitHub instead of a hard-coded "private", which was only ever true of the
  first two applications.
- An existing sweep pull request is found by its head branch through the list
  endpoint and updated; the by-branch view that failed under the App token is
  gone.

## 2026-10-23 (evening) - Two checks that misread the first older program

### ms-appkit 1.6.1

Espec Burn-In, the first program moved onto the kit rather than written from
its template, showed two house rules reading files wrongly.

- `dependency_faults` read a requirement with an environment marker
  (`python_version < '3.12'`) as dependencies called ", " and "3.12": the
  pattern accepted either quote mark and paired them across the marker. It now
  drops comments and reads each string by its own quote mark.
- `spec_faults` refused a spec that names its modules with
  `collect_submodules("pkg")`, which covers the package and everything under
  it, including the stamped key; that form now counts.

## 2026-10-23 - One Report a problem form on the phone

### ms-mobilekit 1.2.0 / ms-mobile-app 1.2.0

The mobile kit's Report a problem is now the family's form
(`registry/report-form.json`, vendored as `src/report_form.json`): the same
questions as the desktop kit and apps.machinesaver.com, a screenshot pasted or
files attached, and **Send to Machine Saver** posting JSON to the report
intake, which files the issue. No GitHub page or mail client any more; a
failure leaves the report on the clipboard with the support address.

- `checkReportForm` in `ms-mobilekit/housekeeping`: the vendored form is
  unchanged, the app opens no GitHub or mailto link and draws no dialog of its
  own, the footer calls `openReport` with the manifest's slug. Template v2.
- `shell({ slug, visibility })` gives the kit the app's identity.
- Mobile skill §5 rewritten; the register row *Send by email* becomes *Send to
  Machine Saver* (mark `send`).

## 2026-10-23 (later) - One Report a problem form for the family

### ms-appkit 1.6.0 / ms-desktop-app 2.6.0

A person reporting a problem from a desktop program saw a different form from
the one on apps.machinesaver.com, could not paste a screenshot, and the report
opened a browser or an email program instead of reaching Machine Saver. Now the
dialog is the family's form, read from `registry/report-form.json` (carried in
the kit as `resources/report_form.json`; `tools/check_report_form.py` keeps the
copies identical): the same two kinds, the same six questions in the same
words, screenshots pasted with Ctrl+V or the button, files dropped or chosen,
the intake's limits explained before sending, and **Send to Machine Saver**
posting to the report intake, which files the issue and stores the files. The
text stays on the clipboard whatever the network does.

- `ms_appkit.report_form`: the form, the limits, the payload and the sender,
  Qt-free; `MS_REPORT_INTAKE=off` for tests and bench runs.
- `housekeeping.report_path_faults`: a program draws no report dialog of its
  own, builds no issue or mailto address, and does not override
  `report_problem`. Template house-rules test v3 carries the rule.
- New buttons in the register: Paste a screenshot (`clipboard`), Choose files
  (`upload`), Remove (`remove`), Send to Machine Saver (`send`).

## 2026-10-23 - The key has to be in the build

### ms-appkit 1.5.1 / ms-desktop-app 2.5.1

The first report through apps.machinesaver.com (Power Profiler report 5) said a
fresh download could not sign in: "built without its sign-in key". The release
workflow had stamped the key correctly; the packager had left it out, because
the key module is loaded by name and PyInstaller only follows `import`
statements. Every Power Profiler release up to 0.2.5 shipped that way.

- `housekeeping.spec_faults`: the spec's `hiddenimports` must name the package,
  `certifi` and, for a private program, `<package>._client_secret`.
- `ms_appkit.frozen_check`: reads the built archive and fails when a named
  module is missing; the private release template runs it after PyInstaller,
  and `release_workflow_faults` refuses a release that stamps the key without it.
- Template house-rules test v2 carries the new rule; the sweep refreshes it.
- The template spec no longer lists the Power Profiler's own serial drivers.

## 2026-10-22 (follow-ups) - What the first sweep taught

### ms-mobilekit 1.1.1 / ms-mobile-app 1.1.1

- `checkCI` insists on a `schedule:` trigger, as the desktop kit does; the
  1.1.0 checks have their own red-then-green tests.
- Mobile skill §13 says how kits are tagged and how the sweep moves the pin.

### Repository

- The family sweep acts as the family's GitHub App when
  `FAMILY_SWEEP_APP_ID` and `FAMILY_SWEEP_APP_KEY` are set, and as the personal
  `FAMILY_SWEEP_TOKEN` otherwise, and says so when neither exists.
- `release-kit.yml` starts the sweep only when `FAMILY_SWEEP_TOKEN` exists: an
  event raised with the workflow's own token never starts another workflow.
- Proven on 2026-10-22: with the token, the sweep found both applications
  current and opened nothing; from a branch with a deliberately failing
  template rule it opened a red pull request naming the rule.

## 2026-10-22 (family) - One bar, lessons that travel

### ms-appkit 1.5.0

A rule exists only if a check enforces it. The first update through the
release store installed and never reopened because the rule for it was a
sentence in the skill and nowhere else; everything the skill promised about
builds, releases and updates is now a `housekeeping` function the template's
house rules run.

- New checks: `changelog_faults`, `ci_workflow_faults`, `release_workflow_faults`,
  `installer_script_faults`, `manifest_faults` (with `kit_pin`),
  `template_drift_faults`, `dependency_faults` (`allowed_dependencies.txt`),
  `bare_urlopen_faults`, `update_path_faults`, `readme_faults`,
  `family_support_email_faults` (`identity.FAMILY_SUPPORT_EMAIL`). Each proved
  red on a broken copy of the template and green on the template
  (`tests/test_housekeeping_family.py`).
- The template is complete: `pyproject.toml` with the kit pinned to a tag,
  `ms-app.json`, `ci.yml` (with a monthly schedule), `release.yml` and
  `release-private.yml`, the PyInstaller spec, the per-user Inno Setup script
  with a placeholder `AppId`, `README.md` with the scope block, `CHANGELOG.md`,
  `tools/release_notes.py`, `.gitignore`. `tests/test_template_complete.py`
  runs every check against it.
- Template files an app copies carry an `ms-appkit template vN` marker.

### ms-desktop-app 2.5.0

- Kits are tagged (`ms-appkit/vX.Y.Z`); an application always pins a tag, and
  the family sweep moves it. Every application is in `registry/apps.yaml`.
- §3 points at the completed template; the enforcement table names a check for
  every rule and states the rule that a rule exists only if a check enforces it.

### ms-mobilekit 1.1.0 / ms-mobile-app 1.1.0

- `checkManifest`, `checkSupportEmail`, `checkTemplateDrift`; `ms-app.json`
  in the template; the template pins `ms-mobilekit/v1.1.0`; a monthly schedule
  in the template's `ci.yml`; `tools/check_template.mjs`. The mobile skill now
  pairs with desktop 2.5.0 and says `ref` is always a tag.

### Repository

- `registry/apps.yaml`, `registry/schema.json`, `tools/check_registry.py`.
- CI tests the mobile kit and its template, and `tools/check_versions.py`
  checks all four artifacts' versions, changelog entries and the README table.

## 2026-10-22 (later) - The helper has to actually run

### ms-appkit 1.4.2

1.4.1's helper was right and never ran: a console program started with
`DETACHED_PROCESS` from a windowless (PyInstaller `console=False`) program
does not start at all on Windows 11, probed with pythonw. And the "Updating"
message box was modal, so the program sat open until somebody pressed OK
while the installer waited for it to be gone. Both seen on the bench going
0.2.2 → 0.2.3.

- The helper is started with `CREATE_NO_WINDOW` and its handles sent nowhere;
  no `-WindowStyle Hidden`, since there is no console window to hide.
- `AppWindow._apply` no longer shows a modal box: the banner says what is
  happening (`UpdateBanner.say`) and the window closes at once.
- Tests for both, and the kit test asserts the exact process flags.

### ms-desktop-app 2.4.5

- §4 rule 2 names the two traps: the process flags, and never blocking on a
  dialog between launching the installer and closing.

## 2026-10-22 - The program comes back after a Windows update

### ms-appkit 1.4.1

The family's first update through the release store (AirVibe Power Profiler
0.2.0 → 0.2.1) downloaded, verified and installed correctly, and then the
program never reopened. Inno Setup's `/RESTARTAPPLICATIONS` restarts only
programs registered with the Windows Restart Manager, which a Qt program is
not, and the program itself has to be gone before the installer can replace
its files, so nothing was left to start it.

- `update.installer.apply_update` now launches a detached PowerShell helper
  that runs the installer (`/SILENT /CLOSEAPPLICATIONS /NOCANCEL`), waits for
  it, and starts the program again (`windows_update_command`). From a source
  checkout there is nothing to restart and the message says to open the
  program again. `/RESTARTAPPLICATIONS` is gone.
- `apply_update` removes Windows' mark of the web (the `Zone.Identifier`
  stream) from the installer first. A browser-saved file carries one and the
  shell then asks "The publisher could not be verified" before running it, a
  dialog the hidden helper would wait behind for ever; the program's own
  downloads carry none, but the check costs nothing.
- Tests: the helper's command, its order (wait, then start), the detached
  process flags, the source-checkout case, the frozen default target, and the
  mark of the web removed (for real, on Windows).

### ms-desktop-app 2.4.4

- §4: the platform table and a new rule, *The program brings itself back*,
  say how and why, and that a program inherits it by using `apply_update`
  unchanged.

## 2026-10-02 (later) - First consumer's CI lessons

### ms-mobilekit 1.0.1

Nothing changes on screen. The AirVibe Cellular app's first three CI runs each
failed on something the template had wrong; all three are fixed in the template.

- npm cannot install a subfolder of a git repository, so the kit is no longer a
  dependency: `template/tools/fetch_kit.mjs`, run from `postinstall`, fetches
  the shared-skills tarball at `msKit.ref` and extracts `packages/ms-mobilekit`
  into `node_modules/`, then vendors it.
- `ci.yml`: a one-line `{ … }` map containing `${{ matrix.node }}` is a nested
  map to YAML; the workflow was invalid and nothing ran. Block form now.
- `npm install`, not `npm ci` — the template carries no lockfile.
- `release.yml`: verify the published asset with the workflow token
  (`gh release download`); an anonymous `curl` cannot reach a private repo.

### ms-mobile-app 1.0.1

- §0 describes the fetch, not a dependency line that never worked.
- §3 and §6 carry the three lessons: `npm install`, block-form YAML, token
  for the verify step.

## 2026-10-02 - Mobile applications

### ms-mobile-app 1.0.0 — first release

The mobile counterpart of `ms-desktop-app`, for anything Machine Saver puts on
a technician's or customer's phone. Same section numbers, same button register,
same rules; the concessions a phone forces are listed up front with the reason
for each — a tab bar in place of the footer (the signature lives on Home and
More), **Update now** opens the store instead of installing, settings in
`localStorage` but exported whole into every report, the share sheet in place
of a results folder, the action trail in place of a log, and the simulator
shipped *inside* the app as Help → Status examples. §6 records the store-account
lessons: enrol as an organisation, use the legal name exactly as D&B has it,
company-owned accounts, tell the reference to expect Apple's call.

### ms-mobilekit 1.0.0 — first release

The JavaScript package that *is* the mobile shell. HTML + ES modules, no
framework, no bundler, inside a Capacitor 7 shell; vendored into `www/vendor/`
by `postinstall` so the app ships self-contained.

- **The shell** — tab bar, signature (Report a problem · the Machine Saver
  mark · version · Check for updates), update banner with the family's
  wording, Auto / Light / Dark, safe-area insets, the OS back gesture doing
  what Back does, long-press the title for the version.
- **`actionBar`** — Back on the left, the forward action on the right, decided
  in one place.
- **`button` / `primary` / `danger`** — one helper, three roles with every
  state described, and the place a press is recorded for the problem report.
- **74 Lucide marks** — the desktop kit's 59 so the register carries across,
  plus `home`, `nfc`, `sound`, `play`, `share`, `camera`, `bluetooth`, `more`,
  `phone`, `magnet`, `battery`, `signal`, `location`, `store`, `theme`; licence
  and `SOURCE.md` ship with the app.
- **The problem report** — GitHub issue for a public repo, email for a private
  one, the share sheet where the OS has it; DOM-free builder so its output is
  asserted; issue URLs trimmed under 6000 chars with the full text copied first.
- **The update check** — numeric version comparison, three honest outcomes,
  network failures explained rather than quoted, the store link per platform.
- **`housekeeping`** — ten checks an application's `tests/house_rules.test.mjs`
  calls: one version written once; a changelog summary a user can read;
  buttons from the helper with a mark the kit holds and one mark per label;
  every screen named; the shell parts present; icons the kit's with licence;
  `native.json` declaring each capability with a usage string, carried into
  Info.plist and the manifest by `apply_native.mjs`; no `fetch` without a
  timeout; CI and release rules; README sections; status examples on screen.
  Each one was broken on purpose and watched go red.
- **`tools/ui_gate.cjs`** — seven widths × light and dark; fails on
  horizontal scroll, clipping, contrast under 4.5:1 and any tap target under
  44 px. Caught a 36 px link in its first consumer the hour it was written.
- **`template/`** — a runnable three-tab app to copy, with its own house-rules
  test and CI.

First consumer: `airvibe-cellular-app`.

## 2026-09-29 - Print a test label

### ms-desktop-app 2.4.3

- The register gains **Print a test label** (`printer`, secondary): prints the
  shared calibration label from `ms-labels` at the printer's saved Label
  position. First used by TriVibe & T-Port Labels; the AirVibe rebuild uses the
  same words. `printer` moves from the ready-for-later list into the register.

## 2026-09-29 - Espec integration

### ms-appkit 1.4.0

- Helper text and status colors now stay readable in both light and dark themes.
- Closing waits for network workers to finish and cancels an active download.

Programs stay open reliably and wait for hardware work to finish before
showing or installing an update. Reporting a problem still opens if the
program cannot read part of its current state.

- Retain the main window throughout the application event loop. `run()` in
  1.3.x discarded it right after building it (introduced in 1.3.0).
- Defer update offers while busy and re-check before invoking an installer.
- Add `refresh_busy_state()` for application job start/finish hooks.
- Keep running update workers alive across repeated checks and window close.
- Keep the report dialog available when an application's context hook fails.
- Five lifecycle regressions were proved failing against 1.3.0 before fixing.

### ms-desktop-app 2.4.2

Document the job lifecycle hook used to defer and re-offer updates.

## 2026-09-28 (evening)

### ms-appkit 1.3.1

Nothing changes on screen in a released program. A copy built without its
sign-in key now says so when asked to sign in, instead of failing at Google.

- `identity.stamped_secret(package)` — the OAuth client secret the release
  build wrote into `<package>/_client_secret.py`, else `MS_GOOGLE_CLIENT_SECRET`,
  else empty.
- `tracked_secret_faults` now also fails a tracked `_client_secret.py`.
- Three new tests, each proved to fail against its own violation.
- The template's **Sign out** sits beside the name of whoever is signed in, sized
  to its words rather than stretched across the window.

### ms-desktop-app 2.4.1

- §1a said to put the client secret in `_private.py`. The family's own
  credential rule fails that file, correctly. The secret now comes from the
  repository secret `GOOGLE_CLIENT_SECRET`, stamped in by the release workflow;
  *Using it* and the `release.yml` fragment say how. Found while setting up the
  first private program.

## 2026-09-28 (later)

### ms-appkit 1.3.0

A program can now be **private**. The person using it signs in with their
machinesaver.net Google account before it opens, it updates from Machine
Saver's own release store instead of GitHub, the passwords it needs are fetched
after sign-in instead of being kept in a file, and **Report a problem** emails
the support group. Public programs are unchanged.

- `configure(..., visibility="private", private=PrivateConfig(...))`, and the
  same two arguments on `bootstrap.run`. A private program without its sign-in
  settings, or a public one with them, is refused at startup.
- `ms_appkit.auth` — sign-in through the system browser (PKCE, loopback on
  `127.0.0.1`), only the configured domain let in, the sign-in kept in the
  operating system's credential store, 14 days offline, locked out at once if
  Google says the account is suspended. No Qt, so every path is tested.
- `ms_appkit.signin` — the sign-in screen, and the gate `run` passes through
  before it builds the window.
- `GoogleCloudStorage` release channel, and `channel.feed()` to write the
  `latest.json` it reads. Not being signed in is a failed update check with a
  sentence, not a crash.
- `ms_appkit.secrets.get(name)` — Secret Manager, with the person's own token.
- **Email it to support** replaces **Open GitHub to post it** in a private
  program's report dialog; `diagnostics.redact` now also removes anything
  shaped like a Google credential, from every report.
- The footer says who is signed in, and when the program is working offline.
- Three new house rules: `visibility_faults`, `tracked_secret_faults`,
  `private_config_faults`. The template carries them, a **Sign out** on its
  Settings screen for private programs, and `VISIBILITY` / `PRIVATE`.
- The `private` extra installs `keyring`.
- 34 new tests; each new guard was broken on purpose and watched go red (13
  breaks, 13 failures).

### ms-desktop-app 2.4.0

- §1a describes what is built rather than what is planned: *Using it* (the
  extra, `_private.py`, `secrets.get`, **Sign out**, hidden imports, the CI
  variable), the checks and where each one lives, and a `release.yml` fragment
  for a private release — feed written last, an anonymous download proved
  refused, the published files checked against `SHA256SUMS`.
- The offline notice lives in the footer on every screen, and a clock set back
  ends the grace period rather than extending it.

## 2026-09-28

### ms-desktop-app 2.3.0

A program can now be **private** as well as public. The people who run a
private program sign in with their machinesaver.net Google account before it
opens; its downloads, updates and the credentials it uses are only reachable
after that sign-in. Public programs, including the Espec burn-in program, work
exactly as before.

- New §1a, *Public or private*: what each one means, what private promises and
  what it does not, sign-in through the system browser (whole machinesaver.net
  domain, Internal consent screen, `hd` checked), a 14-day offline grace period
  that ends at once if Google says the account is suspended, releases in a
  domain-only Cloud Storage bucket, credentials in Secret Manager instead of a
  tracked `.env`, **Email it to support** in place of a GitHub issue, and a
  release workflow that must prove an anonymous download is *refused*.
- §3 asks it as question 6, before anything is written.
- The register gains **Sign in with Google**, **Sign out** and **Email it to
  support**, using marks the kit already holds.
- The kit implements private programs from 1.3.0. Until then every program is
  public.

### ms-appkit 1.2.0

Nothing changes on screen in this version.

- `ms_appkit.update.channel` — where releases come from, behind one small
  interface: the feed address and headers, how the answer is read, the headers
  a download needs, the release page, and what to call the host in a sentence.
  `GitHubReleases` is the only channel and behaves exactly as the code it
  replaced; the private channel in 1.3.0 plugs in here.
- The checker, the downloader, the checksum fetch, the footer and the window
  now ask the channel instead of naming GitHub. An error on a host that is not
  GitHub will no longer blame GitHub's hourly limit.
- `CheckOutcome.reached` — whether the host answered. `reached_github` stays as
  a name for existing callers.
- Five new tests, each proved to fail against its own violation: a public
  program's channel is the GitHub feed it always was; the feed is read by the
  channel; every download and checksum request carries the channel's headers
  (where a private host's token will go); an error names the host it was
  talking to; and no update code outside `channel.py` names GitHub.

## 2026-09-20

### ms-appkit 1.1.0

**What's new** is now a window rather than a message box, because a message box
sizes itself to its text and does not scroll. One release made it 2042 pixels
tall on a 1080-pixel screen: the bottom half was unreachable, including the
button that closes it. Reported against the Espec program as issue #9.

- `NotesWindow` — a resizable dialog holding a `QTextBrowser` that renders the
  Markdown, capped at 60% of the available screen height, with **Close** on the
  left and **Open the release page** on the right.
- `ms_appkit.update.notes.what_changed()` — the part of a release body above
  the first horizontal rule. Somebody who pressed **What's new** has already
  installed the program and does not need the install steps; that was the other
  half of the release-page complaint. Qt-free, so what the window will show can
  be asserted without building one.
- `housekeeping.lint_faults()` — runs `ruff` from the test suite, and complains
  rather than passing quietly when it is not installed. The rule set is now
  stated in `pyproject.toml` so it means the same thing here and in the build.
- `misplaced_back_buttons()` no longer closes over a loop variable — found by
  the wider rule set, and it would have read the wrong file's labels the first
  time the closure outlived its iteration.
- `housekeeping.notes_window_faults()` — four checks, each proved to fail
  against its own violation: the window fits the screen, it scrolls *with the
  bar left on*, the notes are rendered rather than shown as source, and the
  install steps are not shown to somebody already running the program.

### ms-desktop-app 2.2.0

- §4 gains the rule this cost: a dialog that sizes itself to its content is a
  clipping bug waiting for a long enough input. `QMessageBox` for a sentence;
  a scrollable window for anything a person wrote.
- A checked range is not a usable one — a scrollbar switched off still reports
  its range, and the first version of that guard passed against its own
  violation because of it.
- §6 and §7: run the build's lint from the test suite, and wait for `main` to
  go green *before* tagging. Both learned the same afternoon, from an import
  in the wrong order that went out with a tag on it.
- §6 again, ten minutes later: **state the lint's rule set.** With no
  `[tool.ruff]` section each side fell back to its own installed default —
  nothing found locally, twenty-one findings in CI, same commit. A lint whose
  configuration is implicit is two different lints sharing a name.

## 2026-09-19

### ms-appkit 1.0.0 — first release

The shared shell, lifted out of the first application built on it and made
general. What an application gets by importing it, rather than by copying it:

- **The footer** — Report a problem, the Machine Saver mark, the version and
  when it last checked, on every screen.
- **`AppWindow`** — the update banner, the screens, the footer, the problem
  report and the action trail already wired. An application adds screens and
  answers two questions: what to put in a report, and when it is a bad moment.
- **`action_bar`** — Back on the left, the action that moves forward on the
  right, decided in one place.
- **59 Lucide icons**, vendored with their licence, tinted to the colour of the
  text beside them so they survive a machine set to dark.
- **`button` / `primary`** — one helper, three roles, and the place a press is
  recorded for the problem report.
- **The update check** — one trust context carrying both certificate stores,
  numeric version comparison, checksum verification, and three honest outcomes
  rather than two.
- **The problem report** — Qt-free so its output can be asserted, home paths
  redacted because the repository is public, and an editable preview so what is
  posted is what the person agreed to.
- **`housekeeping`** — the house rules as functions an application's own test
  suite calls, so a lesson learned in one program gates all of them.
- **`bootstrap.run`** — logging, the stylesheet chosen for the machine's theme,
  `--version`, and an optional single-instance lock.
- **`template/`** — a runnable two-screen application to copy.

### ms-desktop-app 2.1.0

- §0 is new: do not build the shell, import it. Every section that described
  something the kit now provides says so and stays as the reasoning.
- The house rules moved from a file each repo copies to functions in
  `ms_appkit.housekeeping` that each repo calls, so they stop drifting.
- Icons ship with the kit; adding one is a change to the kit, not to an app.
- §13 describes this repository and how the two versions move together.
- A third guard found passing against its own violation is recorded: a base
  button role was being satisfied by one of its own sub-roles.

## Before this repository

`ms-desktop-app` 1.x and 2.0.0 were maintained as a personal skill while the
pattern was worked out on `espec-temperature-cycling`. 2.0.0 is the version
that first named Lucide, reversed the navigation order and introduced the
button register.
