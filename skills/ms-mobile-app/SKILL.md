---
name: "ms-mobile-app"
description: "Scaffold, build, release and maintain any Machine Saver iPhone/Android application — the ms-mobilekit shell every one of them imports (signature footer, tab bar, Lucide icons, the button register, report a problem, update check, settings), the Capacitor repo and CI/CD layout, store accounts and versioning, and the lessons already paid for. Use when creating a new Machine Saver mobile app or working on an existing one."
---

# Machine Saver mobile applications

**Skill version 1.4.0.** Published at `github.com/Machine-Saver-Inc/shared-skills`,
alongside **`ms-mobilekit`** — the JavaScript package that *is* the shell this
skill describes. It is the mobile counterpart of `ms-desktop-app` **2.8.0** and
follows its section numbers, so a reader of one knows where to look in the
other. Read §0 first.

For any app Machine Saver puts on a technician's or customer's phone: a sensor
companion that reads a unit over NFC or BLE, a field commissioning aid, a label
scanner, a site walk-down checklist. Installed from the App Store or Google Play
(or TestFlight / sideload while in test), from a repo in the `Machine-Saver-Inc`
org.

**The user is not a developer, and is probably standing next to a machine.**
One hand, gloves, sunlight, poor signal. They opened the app to do one thing. If
it fails they need to be told what to do — not what went wrong.

## The point of this skill

Every Machine Saver mobile app should feel like the same product family as every
Machine Saver desktop tool. Somebody who has used one must already know, without
being told, how to report a problem, see what changed, get the latest version,
and find their way around.

1. **§1 defines the shell** — same contract as desktop, with the concessions
   named and justified.
2. **§2 is the button register** — the *same* register; marks carry across.
3. **§3–§7 scaffold and run the project** — Capacitor, CI/CD, stores, versioning.
4. **§8–§12 carry the lessons**, including the ones learned on the AirVibe
   Cellular app, which is this skill's provenance, not its scope.

**A skill enforces nothing.** The rules that can be machine-checked are functions
in `ms-mobilekit/housekeeping`, called from a ~10-line
`tests/house_rules.test.mjs` copied from `packages/ms-mobilekit/template/`.
They fail a build regardless of what anyone remembers. Every one of them has been
proved to go red against its own violation.

### How this differs from desktop — the short list

| Desktop rule | Mobile | Why |
| --- | --- | --- |
| Footer on every screen | **Tab bar** on every screen; the signature (Report a problem · Created by Machine Saver · version · Check for updates) lives on **Home** and on **More**, one tap from anywhere | 60 px of footer on a 390 px-wide phone is a quarter of the content; a tab bar *is* the always-present bar, and More is the family's fixed place for the signature |
| Check at launch and while open → download → verify → install → tidy up | **The same**, as far as the phone allows: the check runs by itself at launch, on return to the foreground and when the connection returns, hourly at most, from the family's mobile release store. **Android**: Update now downloads the signed APK with progress, verifies it against the published checksum and hands it to the system installer, which replaces the old version; the download is deleted at the next launch. **iPhone**: Update now opens TestFlight or the App Store and says so. **Web**: the release page | iOS lets nothing but the store install; Android lets an app hand a signed APK to its installer, and that is the whole gap |
| Settings file in `~/.<app>/` | `localStorage` through `ms-mobilekit/settings`, **exported whole into every report** | No user-visible filesystem; the report is where a settings file would have been read over a shoulder |
| Results in `Documents/<App>/` | **Share sheet** (`navigator.share`) and, when native, the Files app via a Capacitor plugin | There is no desktop to find a folder on |
| Log file, log tail in the report | **Action trail + "last thing seen"** in the report; no persistent log | Nothing on a phone reads a log; the trail is what diagnosed the last three reports |
| `--version` on the command line | Version in the signature **and** in the top bar's title on long-press | The phone call "what version are you on" still happens; two taps max |
| Simulator for the hardware | **The same, shipped in the app**: Help → *Status examples* reaches every state without hardware | Testers, support and store reviewers all need to see the screens; a store reviewer has no sensor |
| Python / PySide6 / PyInstaller / Inno | **HTML + ES modules, no framework, in a Capacitor shell**; Android built in CI, iOS archived in Xcode until signing secrets exist | The web app runs unchanged in Chrome on Android for day-one field use; the shell adds Core NFC / BLE / camera |

Everything not in that table is the same rule as desktop.

---

## 0. Do not build the shell. Import it.

npm cannot install a subfolder of a git repository (the pip-style
`#subdirectory=` suffix is silently wrong — it cost the first app its first CI
run). So the kit is not a dependency; it is fetched. Copy
`template/tools/fetch_kit.mjs` into the app and set, in `package.json`:

```json
"scripts": { "postinstall": "node tools/fetch_kit.mjs" },
"msKit": { "repo": "Machine-Saver-Inc/shared-skills", "ref": "ms-mobilekit/v1.3.0" }
```

`npm install` downloads the shared-skills tarball at `ref`, extracts
`packages/ms-mobilekit` into `node_modules/`, then runs `tools/vendor_kit.mjs`,
which copies the kit's runtime into `www/vendor/ms-mobilekit/` so the app ships
self-contained (Capacitor copies `www/` as-is; there is no bundler to resolve
`node_modules` at runtime). `ref` is always a kit tag (`ms-mobilekit/vX.Y.Z`), never `main`; the family
sweep in shared-skills moves it and runs the house rules (desktop skill §13).

```html
<!-- www/index.html -->
<link rel="stylesheet" href="vendor/ms-mobilekit/kit.css">
<div class="ms-shell"><div class="ms-phone">
  <header class="ms-top">…<div class="ms-header-action"></div></header>
  <main class="ms-main">
    <section class="ms-screen" data-screen="home" data-title="Home">…</section>
  </main>
  <nav class="ms-tabs">
    <button class="ms-tab" data-mark="home" data-go="home">Home</button>
    <button class="ms-tab" data-mark="help" data-go="help">Help</button>
    <button class="ms-tab" data-mark="more" data-go="more">More</button>
  </nav>
</div></div>
<script type="module" src="js/app.js"></script>
```

The More screen carries `<div data-ms-appearance></div>`; the shell fills it with
the Appearance control (System, Light, Dark).

```js
// www/js/app.js — the whole entry point
import { shell, signature, openReport, watchForUpdates, installUpdate, feedUrl } from '../vendor/ms-mobilekit/index.js';
import { VERSION } from './version.js';
const ms = shell({ app: 'AirVibe Cellular', version: VERSION, home: 'home' });
window.ms = ms;   // the UI gate and screenshot tool drive the app through this
```

Everything below `www/vendor/` is the kit. An application never copies a line of
it; it calls it.

---

## 1. The shared shell — identical in every application

The contract `ms-mobilekit` implements. **Do not reimplement any of it.**

### The frame

- One column, `max-width: 430px`, centred and framed as a phone on a wide screen
  (so the same page is a usable desktop preview and a usable store screenshot).
- A **top bar** on every screen: app name or the current screen's title on the
  left. The right corner is one optional slot, `<div class="ms-header-action"></div>`,
  written with nothing between its tags. An app fills it with `headerAction(node)`
  with one control that belongs to what the person is doing now (AirVibe
  Cellular: the count of records that wait to be sent), or leaves it empty;
  empty, it takes no room. Whatever goes in is at least 44 × 44 px, and the UI
  gate measures it. It is not a toolbar: one control, and never a setting.
  **No theme button in the header** (kit 1.6.0, shared-skills#66): it held the
  best corner of every screen for a choice people make once. House rule 17.
- `viewport-fit=cover` and safe-area insets on `:root`, the sticky top bar and
  the tab bar. A page that ignores this draws under the notch and the home bar.
- **A tab bar on every screen**, 3–5 tabs, **the last one always *More***.
- Light and dark: tokens on `:root`, redefined under `prefers-color-scheme` and
  under `[data-theme]`. The choice is **Appearance** on the More tab: System,
  Light or Dark, drawn by the kit's `appearance()` in any `[data-ms-appearance]`
  element. The shell applies the stored choice at start, so it holds after a
  restart.

### The signature — the family's footer

```
[🐞 Report a problem]  [⟳ Check for updates]
[MS mark] Created by Machine Saver Inc
AirVibe Cellular 1.2.0 · last checked 19 Sep 14:02
```

On **Home** (below the fold is fine) and at the bottom of **More**. Built by
`signature()`; never laid out by hand. Somebody three screens deep reading the
version out over the phone taps More and it is there.

### Navigation — Back on the LEFT

```
[← Back]                                   [secondary]  [Continue →]
```

Same rule as desktop: **Back is left, the forward action is right**, and
`actionBar({ back, forward, extras })` is the only place that is decided. A full
screen's one primary action may instead be a full-width filled button at the
bottom of the content (the thumb zone) — that is still "right". Where a screen
has no Back, the action that leaves it takes that place.

**The OS back gesture / Android back button must do what Back does.** The kit
listens to `popstate`; a screen opened with `screens.go()` is a history entry.

- **Home** carries: the app name, a one-line description, **one filled primary
  action**, the other destinations as equal-width outlined buttons, a status
  line about whatever the app connects to, then the signature.
- A long screen scrolls; it never crushes its controls. Nothing is fixed to the
  bottom except the tab bar.
- **Every tap target is at least 44 × 44 px.** The UI gate measures this.

### Update banner

```
Version 1.3.0 is available.    [What's new]  [Update now]  [Later]
```

Same wording as desktop. **Update now** calls the kit's `installUpdate`: on
Android the banner then says where the download is (`Downloading version
1.3.0… 40% of 6.1 MB`, `Checking the download…`, `Opening the installer…`); on
iPhone it says it is opening TestFlight or the App Store; on the web it opens
the release page. **What's new** shows the feed's notes, which are the
CHANGELOG entry, which is why the entry must lead with the changes (§7).

### Button roles

Three, from **one shared helper** (`button` / `primary` / `danger`, or
`<button class="btn" data-mark="…">` enhanced at load), each with hover, pressed,
focus and disabled described in `kit.css`:

| Role | Looks like | Used for |
| --- | --- | --- |
| primary | filled accent, dark text | the one action that moves forward on this screen |
| secondary | outlined, surface background | everything else |
| danger | outlined, red text | stop, cancel a job, anything destructive |

The accent pair (`--ms-accent`, `--ms-accent-ink`) is the only token an app
overrides, from its product's brand. AirVibe Cellular: `#FFFF00` on black.
**Accent text on a light panel must pass 4.5:1 or be used as a fill only** —
yellow text on white does not pass; the gate catches it.

### Where things live on the phone

| What | Where |
| --- | --- |
| Settings | `localStorage`, via `settings(key, defaults)`; `export()` goes into every report |
| Results and outputs | the share sheet (`navigator.share`), or a Files/Documents plugin when native |
| What the app last saw | in memory, handed to the report as `lastSeen` |
| Appearance (theme) | `localStorage` `ms-theme`: `auto` (System), `light` or `dark` |

### Always present

- The version on screen (signature) — and the kit shows `<App> X.Y.Z` on a
  long-press of the top bar title.
- Settings reachable from More, holding **every** value the program uses.
- The problem report and the action trail behind it (§5).
- **Status examples** in Help: every state the app can show, reachable with no
  hardware (§8).

---

## 2. Icons and the button register

### The library is Lucide — the same one

The kit vendors **74 marks** from `lucide-static` 1.50.0: the desktop kit's 59,
so every word in the desktop register carries its mark unchanged, plus the
mobile set: `home`, `nfc`, `sound`, `play`, `share`, `camera`, `bluetooth`,
`more`, `phone`, `magnet`, `battery`, `signal`, `location`, `store`, `theme`.
`icons/LICENSE` (ISC) and `icons/SOURCE.md` ship inside `www/vendor/`.

**The file name is the name a button asks for, not the Lucide name.**
`data-mark="back"`, never `arrow-left`. Adding a mark is a change to the kit.

### The register

**The desktop register applies in full** — same words, same mark, same role
(`ms-desktop-app` §2). Rows that are mobile-specific or re-stated here:

| Button | What it does | Mark | Lucide | Role |
| --- | --- | --- | --- | --- |
| **Home** (tab) | the first screen | `home` | `house` | tab |
| **Help** (tab) | status examples + questions | `help` | `circle-help` | tab |
| **More** (tab) | settings, signature, about | `more` | `ellipsis` | tab |
| **Read** / **Scan** (tab) | the app's main sensing job | `nfc` / `scan` / `camera` | | tab |
| **Sounds** (tab) | the device's tone library | `sound` | `volume-2` | tab |
| **Play** | play one tone | `play` | `play` | secondary |
| **Share** | hand the report / result to another app | `share` | `share-2` | secondary |
| **Send to Machine Saver** | post the report to the intake | `send` | `send` | primary |
| **Try again** | retry the failed read | `retry` | `rotate-cw` | primary |
| **Read again** | start another read | `nfc` | `nfc` | primary |
| **Open the store** | go to the listing | `store` | `store` | secondary |
| **System** · **Light** · **Dark** | Appearance, on More; the chosen one is shown pressed | none | n/a | secondary, from `appearance()` |

### How to add a button

Identical to desktop: search the register, reuse the words; look for an
existing mark; add to the kit, never the app; add a row in the same change;
build it with the helper or `class="btn" data-mark`. Two checks hold it: every
button asks for a mark the kit holds, and the same label always carries the same
mark.

---

## 3. Scaffolding a new application

### Ask first

1. Name, and the one sentence on Home.
2. Who holds the phone, and the single job they open it to do.
3. What it talks to — NFC tag, BLE device, camera/QR, a web service, nothing?
4. Does it have to work with no signal? (Usually yes. Design offline-first.)
5. Public repo (GitHub issue reports) or private (email reports)?
6. Which stores, and under which account (§6).

### The layout

```
<repo>/
├─ www/
│  ├─ index.html           screens, each <section class="ms-screen" data-screen="…">
│  ├─ js/version.js        the only place a version is written
│  ├─ js/<domain>.js       the actual work — parsing, rules, state. No DOM.
│  ├─ js/<device>.js       the adapter: native plugin / web API / none
│  ├─ js/app.js            UI wiring only; the shell is the kit
│  ├─ assets/              the app's own art and sounds (never icons)
│  └─ vendor/ms-mobilekit/ written by vendor_kit.mjs; gitignored
├─ native.json             every capability (nfc, camera, …) with its usage string
├─ capacitor.config.json   appId net.machinesaver.<app>, appName
├─ tests/house_rules.test.mjs   copied from the kit's template, day one
├─ tests/<domain>.test.mjs      the work, under Node
├─ tools/fetch_kit.mjs     copied from the template; installs the kit on npm install
├─ tools/screenshots.mjs
├─ .github/workflows/      ci.yml  release.yml
└─ CHANGELOG.md  README.md  package.json
```

**Everything except `app.js` and the adapter must import and run under Node,
with no DOM and no hardware.** That is what makes the hint engine, the parser
and the rules testable in CI.

### Build in this order

1. `version.js`, `package.json` (with `msKit` and the `postinstall`),
   `tools/fetch_kit.mjs`, `capacitor.config.json`, `native.json`, `.gitignore`
   — then `npm install` so the kit fetches and vendors.
2. `tests/house_rules.test.mjs`, copied. It fails; fine.
3. `ci.yml` from the template.
4. **The status examples** — the record or state for every situation the app
   will ever show, as data. This is the simulator (§8).
5. The domain module and its tests, driven by those examples.
6. The adapter, with the `none` backend first so the web build works.
7. **The shell with one screen** — before the second screen exists.
8. The screens.
9. `tools/screenshots.mjs`, README written around its output.
10. `release.yml`, store listing (§6), first tag.

### The stack

| Concern | Choice | Why |
| --- | --- | --- |
| The shell | **`ms-mobilekit`** | §0 |
| Language | HTML + ES modules, **no framework, no bundler** | runs unchanged in a browser; nothing to build to test; what the team can read |
| Native shell | **Capacitor 7** | wraps `www/` as-is; one codebase, two stores |
| NFC | `@capgo/capacitor-nfc` (MIT; iOS Core NFC + Android) with Web NFC in Chrome/Android | the two free, maintained paths |
| BLE / camera | Capacitor community plugins, chosen per app and named in `native.json` | |
| Fonts | IBM Plex Sans from Google Fonts **with a real fallback stack** | the kit's face; offline the fallback is fine |
| Tests | `node --test`; Playwright for the gate and screenshots | no test framework to install |
| Android build | Gradle in CI, unsigned AAB; **Play App Signing** signs it | no keystore in the repo, ever |
| iOS build | Xcode archive → TestFlight, locally, until signing secrets exist for a macOS runner | §6 |

---

## 4. Updating: the app checks by itself, and installs where the phone allows

The desktop bar is: check at launch and while the program stays open, download,
verify against the published checksum, install silently, delete the installer.
`ms-mobilekit/update` meets it as far as each platform allows and says plainly
where it cannot.

### The version source is the family's mobile release store

```
https://storage.googleapis.com/machinesaver-mobile-releases/<slug>/latest.json
```

One small file per app, written **last** by the app's `release.yml` (§6) with
`tools/publish_feed.mjs`: version, tag, the CHANGELOG entry as notes, the
release page, and per platform where to install from —
`android.apk` + `android.sha256` + `android.size` (only when the APK is
signed), `android.store`, `ios.testflight`, `ios.store` (from `package.json`
`msStores`). The feed and the files beside it are **world-readable**; the
bucket is written keylessly by the release workflow through the organisation's
Workload Identity provider, the same way the desktop store is.

**Why not GitHub.** An app repository is private, so the Releases API answers
404 to an anonymous phone — the first consumer's check said "could not tell"
on every phone for three weeks (shared-skills issue 9). A token in a phone is
a token lost. A public "feed" repository would need a cross-repository token
in every app's release workflow. The desktop bucket itself cannot hold the
feed: it enforces public-access prevention because its installers are for
machinesaver.net accounts, and a phone has no such sign-in. So: a sibling
bucket, `machinesaver-mobile-releases`, public, mobile only. What this
publishes to the world is the app's APK — the same build the Play listing
would publish — and nothing else.

### The check runs by itself

```js
const updates = watchForUpdates({ version: VERSION, feed: feedUrl('airvibe-cellular-app'), onResult: (r, { forced }) => {
  if (r.status === 'newer') show(banner({ version: r.latest, onWhatsNew: () => alert(r.notes), onUpdate: (e, el) => installUpdate(r, { onStatus: (s) => el.say(s) }) }));
  else if (forced) say(describeOutcome(r, VERSION));
} });
signature({ …, onCheck: () => updates.check(true) });   // the footer button forces it
```

At launch (after the first idle second), whenever the app returns to the
foreground (Capacitor's `appStateChange` and the page's `visibilitychange`),
and when the connection returns; **only when online; at most once an hour**
(the timestamp lives in `localStorage`; a failed check leaves none, so the next
return tries again). Three outcomes, as on desktop: **newer** shows the banner;
**current** and **could not tell** are said only when the person pressed the
button — nobody wants "you are current" every time they switch apps.
`explainNetworkError` turns a failure into a sentence; a 404 is "This app has
no published version yet", never "up to date".

| Platform | "Update now" does | Then |
| --- | --- | --- |
| Android, signed APK in the feed | downloads it into the app's cache (`@capacitor/file-transfer`, progress in the banner), reads it back and compares its SHA-256 with the feed's, hands it to the system installer (`@capacitor-community/file-opener`, `application/vnd.android.package-archive`) | the installer replaces the old version in place and keeps its data; the next launch — the new version's first — deletes the download folder. If the phone has never allowed this app to install, Android asks once; the banner says so |
| Android, mismatched checksum | deletes the file, installs nothing, says so | — |
| Android, no signed APK (keystore secrets not set) or the Play listing exists | opens the Play listing when the feed has one, else the release page, and says why | — |
| iPhone | opens the TestFlight link, else the App Store listing, and says so | Apple installs; nothing else is possible |
| Web | opens the release page | — |

1. **Compare versions numerically.** `compareVersions` — `1.10.0` beats `1.9.0`.
2. **A failed check is not "up to date".** Three outcomes. A download that does
   not match its checksum is not installed and is not kept.
3. **Every `fetch` carries `AbortSignal.timeout`.** A bare fetch on a phone with
   one bar of signal hangs the screen. The housekeeping check refuses one.
4. **The Android build a phone installs must be signed with one key, release
   after release.** Android refuses an unsigned APK outright and refuses one
   signed with a different key than the installed copy ("App not installed").
   `release.yml` signs with the keystore in the repository secrets and lists
   the APK in the feed only then; without the secrets it publishes the unsigned
   file and the feed carries no install link. A phone that installed the
   sideloaded APK and later takes the app from Play must uninstall first: Play
   App Signing uses another key.
5. **`REQUEST_INSTALL_PACKAGES` is declared in `native.json`** (capability
   `update`, with a usage string). Google Play restricts that permission to
   apps with a reason; a build for the Play listing may drop the capability,
   since there Update now opens the listing.
6. **Never check during the job.** The automatic check waits for the first
   idle second and never interrupts a screen; the banner sits under the title.

Certificates: not the family's problem on mobile — the OS trust store is used
and is current. Keep the lesson anyway: if a check ever fails with a certificate
error, explain it, do not quote it.

`checkUpdateFeed` enforces all of this: `watchForUpdates` with the manifest
slug's feed, `installUpdate` on the banner, `onCheck` on the signature, no
GitHub API, the permission declared, and a `release.yml` that signs in
keylessly and uploads the files before the feed.

---

## 5. Report a problem

`ms-mobilekit/report` does this; an application supplies `context()` and its
identity (`slug` and `visibility` as in `ms-app.json`, given to `shell()`).

**One form for the family.** The dialog is drawn from `report_form.json`, the
kit's copy of `registry/report-form.json` in shared-skills; the desktop kit and
apps.machinesaver.com draw the same file, so the questions, the limits and
every sentence are the same on a phone, a PC and the web. Nothing on the dialog
is written in code: a change of wording is a change to the registry file,
vendored into both kits by `tools/check_report_form.py`.

**The dialog:** *What is it?* (Something is broken / An improvement or
question), *App version* prefilled, *In one line* (140 characters), *What
happened, and what you expected*, *Your email* (optional, for a reply), and
*Screenshots and files*: a file picker, a drop zone, and **paste** — a
screenshot on the clipboard becomes `paste-1.png`, the next `paste-2.png`.
Each file shows a thumbnail where it is an image, its size, and a way off the
list. Up to 5 files, 5 MB each, 10 MB in all, by extension; a refused file is
named with the form's *That file was not added:* wording and nothing is sent.
The automatically collected details sit behind a fold as an editable box: what
the box says is what goes, appended to the body.

**Send to Machine Saver** (primary, mark `send`) posts JSON with the
attachments base64-encoded to the report intake, `intake_url + /v1/reports`,
with the app's slug; the intake files the GitHub issue. A private repository
is told *Report #N received*; a public one gets the link. When the intake
cannot be reached the whole report is put on the clipboard and the dialog says
so, naming the support address — no GitHub page, no mail client. **Share**
(the OS share sheet, when present), **Copy to clipboard** and **Cancel** stay
as secondary actions. Inside Capacitor the post goes through the native HTTP
plugin (`CapacitorHttp`), because the intake answers CORS only for
apps.machinesaver.com; served in a browser it uses `fetch`.

**Gather:** app and version; platform (ios / android / web) and device string;
the screen; what it is connected to; the settings record; what it last saw
(the last NFC record, the last BLE packet — truncated to ~1500 chars); the
action trail.

**Record what they did.** The same ring buffer as desktop — screens opened and
buttons pressed, **labels only, never anything typed** — last fifteen into the
report, repeated presses collapsed with a count. Recorded in the two places
everything passes through: the button helper and `screens.go()`.

**Name a screen before you show it.** `data-screen` on every `.ms-screen`, or
the first line of every report reads *opened ?*. Checked.

**Pitfalls carried across:** the state block is one contiguous Markdown table;
the context gatherer is wrapped so it can never stop the report opening; the
post carries a 10 s timeout and is made once (the intake retries on its side);
the report is copied to the clipboard before any failure is shown, so it is
never lost.

**Mobile-specific:** serial numbers and ICCIDs are not personal data but *are*
identifying; the intake files them in the app's own repository, private or
public as `ms-app.json` says, never on a public tracker by accident.
`checkReportForm` fails a build whose code opens GitHub or a mail client for a
report, draws its own dialog, edits the vendored form, or builds the footer
without `onReport`.

---

## 6. CI/CD and the stores

### `ci.yml` — every push and pull request

Node 20 and 22. 0. **`shell: bash` once, in `defaults`.** 1. `npm install`
(fetches and vendors the kit; there is no lockfile, so never `npm ci`). 2. **Packaging inputs tracked by git** — `git ls-files --error-unmatch`
on `capacitor.config.json`, `native.json`, `www/index.html`, `www/js/*.js`.
3. Version consistency. 4. House rules and unit tests. 5. Playwright, then the
**UI gate**: seven widths from 360 to 1024 × light and dark; fails on horizontal
scroll, clipped text, contrast under 4.5:1, and any tap target under 44 px.
6. Screenshots, uploaded as an artifact. **Read the run to completion.**

### `release.yml` — on a `v*` tag, plus `workflow_dispatch`

1. **Refuse a tag not on `main`.** 2. Stamp `version.js` and `package.json`
from the tag. 3. `cap add android` if absent, **`apply_native.mjs`** (writes
`native.json` into the manifest), `cap sync`. 4. Build the AAB (unsigned; Play
App Signing signs it) and the APK. 5. **Sign the APK** with the keystore in
`ANDROID_KEYSTORE_BASE64` / `ANDROID_KEYSTORE_PASSWORD` / `ANDROID_KEY_ALIAS` /
`ANDROID_KEY_PASSWORD` when they exist (`zipalign`, `apksigner sign`,
`apksigner verify`); otherwise publish the unsigned file with a warning.
6. `SHA256SUMS`, body from `release_notes.mjs` (§7), `latest.json` from
`publish_feed.mjs` (§4). 7. Publish the GitHub release. 8. Sign in to Google
keylessly (`google-github-actions/auth` with `id-token: write`; the repository
variables `MS_RELEASE_WIF_PROVIDER` and `MS_RELEASE_SA`, no secret; their own names, since a mobile app often has a cloud project of its own), upload the files
to `gs://machinesaver-mobile-releases/<slug>/v<version>/`, **then the feed**.
9. **Read the feed back anonymously** as a phone would, and check the APK
against `SHA256SUMS`. Uploading is not the same as being downloadable.

**Write workflow YAML in block form.** A one-line `with: { name: x-${{ matrix.node }} }`
is a nested map to YAML, the file is invalid, and nothing runs. The first
consumer's first run died on exactly this line.

iOS archives need a macOS runner and four secrets (`APPLE_CERT_P12`,
`APPLE_CERT_PASSWORD`, `APPLE_PROVISION`, `ASC_API_KEY`). Until they exist:
`npx cap open ios` → Xcode → Signing & Capabilities → add the capability named
in `native.json` → Product → Archive → Distribute → TestFlight. Say so in the
README; do not pretend the workflow does it.

### Store accounts — the expensive lesson in this family

- **Enroll as an organisation, never a personal account.** Google exempts
  organisation accounts from the 12-tester / 14-day closed-testing gate that
  personal accounts created after 13 Nov 2023 must pass. Apple requires a
  D‑U‑N‑S number and verifies signing authority by phoning the reference you
  name — tell that person to expect the call.
- **Use the legal name exactly as D&B has it.** Apple's D‑U‑N‑S lookup returned
  `MACHINE SAVER INC.`; Nelly's records say `Machine Saver, Inc.`; a directory
  said `MachineSaver, Inc.`. Only the D&B form passes verification.
- **Company-owned accounts** (an Apple ID and a Google account on the
  machinesaver.net domain), not a person's. The account outlives the person.
- Budget: Apple approval a day to a week after the call; Play verification a
  few days. Neither is Monday. **Day-one field use is the web app in Chrome on
  Android** (Web NFC works) plus TestFlight internal testing the day Apple
  approves.
- The listing needs a **privacy policy URL** (on machinesaver.com), store
  screenshots (`tools/screenshots.mjs` at 1290×2796 and 1080×1920 — generate,
  do not take), and a "what's new" text — which is the CHANGELOG summary (§7).

---

## 7. Versioning and the release page

- **Semantic versioning**, tags `vMAJOR.MINOR.PATCH`. The store build number is
  the CI run number; it only ever goes up.
- **`www/js/version.js` is the only place a version is written.** The check
  fails if `package.json` or `CHANGELOG.md` disagree.
- **A release is a tag push and nothing else.** Push `main`, confirm it landed,
  then tag.
- **Every `CHANGELOG.md` entry opens with a plain-language summary** before the
  first `###`, written for the person using the app, free of repo jargon. The
  check refuses `CI`, `workflow`, `refactor`, `lint` and file names. That
  summary is also the store's "what's new" and the banner's **What's new**.
- **The release body leads with the changes, then where to get it.**
- Never pipe a test run into `tail`.

---

## 8. Talking to hardware, services and the phone

**Ship the simulator in the app.** On desktop the simulator is a fake device on
a pseudo-terminal; on mobile it is **Help → Status examples**: one button per
situation the app can be in, each driving the real parser and the real hint
engine with a stored record. Testers see every screen without a sensor; store
reviewers can exercise the app; support can say "tap *Weak signal* and compare".
A house-rule check refuses an app with no `data-ex` examples.

**The adapter has three backends and the app never knows which:** `native`
(Capacitor plugin), `web` (the browser API), `none`. One `readOnce()` resolves
to the same shape from all three. Write `none` first so the page works in a
browser from the first commit.

**Ask for a permission at the moment of use, with the reason in the OS prompt.**
`native.json` holds the usage string (≥ 20 characters, checked); nothing is
requested on launch.

**Never block on I/O without a timeout**, and show *what the user should do
while waiting* ("hold the phone still"), not a spinner.

**Remember hardware by its stable identity** — a unit number, a serial — never
by the order it was seen.

**Errors say what happened, what it means, and what to do**, with the fix as a
button. For a tag or device read, usually four kinds:

| Kind | Headline |
| --- | --- |
| nothing there | *Nothing to read here — move the phone slowly over the sticker* |
| wrong thing | *That is a tag, but not one of ours* |
| not allowed | *This phone will not let the app use NFC* (with the Settings deep link) |
| cancelled / timed out | *Scan stopped — open Read again to retry* |

---

### Sign-in (single sign-on)

An app that needs to know who someone is offers **Sign in with Google, Apple
and Microsoft**, all three, drawn by the kit — never by hand:

```js
import { mountSignIn } from '../vendor/ms-mobilekit/index.js';
const sso = mountSignIn(document.getElementById('signin'), { onPick: (provider) => auth.signIn({ provider }) });
sso.only(readyProviders);   // from the service's /health; keep all three if it cannot be reached
```

- **Wording is "Sign in with …"**, not "Continue with …". Light theme is the
  "Unified Brand" stack, dark theme "Sleek Dark"; the Apple button is black in
  both (Apple allows only black or white).
- **Apple is not optional on iPhone**: App Review 4.8 requires it once Google or
  Microsoft sign-in is offered. Offer it on Android too, so one account works
  on both phones.
- **The phone holds no secret.** The system browser runs the OAuth flow against
  the app's own service, which keeps the client secrets (Apple's is a short
  ES256 JWT signed with the Sign in with Apple key) and hands back a signed
  session. Reference: `airvibe-cellular-mobile-app/infra/ingest/auth.mjs`.
- **Deleting an account must revoke Apple's token** (App Review 5.1.1(v)), so
  the service keeps Apple's refresh token for that one purpose.

## 9. Making it simple to use

Everything in `ms-desktop-app` §9 applies. Additions:

- **One hand.** The primary action sits in the lower half. Nothing important
  lives in the top corners.
- **Gloves and sunlight.** 16 px minimum body text, 44 px targets, 4.5:1
  contrast — the gate enforces all three.
- **Status is a sentence with a colour, and a chip.** *Last check-in failed —
  weak signal* beats `SESSION: FAILED`. Protocol words (RSSI, ICCID, NDEF) go
  behind a fold labelled *Everything the unit reported*.
- **Say what the user will hear and see.** If the device has a buzzer or LED,
  the app carries the tone library and the LED table, and the instructions name
  them ("listen for the join melody; LED off").
- **Teach the vocabulary once.** Introduce each product term (TPM, VSM) with its
  plain name the first time, then use the term.

---

## 10. Controls and forms

`ms-desktop-app` §10 applies. The kit's `kit.css` describes every state for every
control it styles. Two mobile additions:

- **Native inputs, not custom ones.** `<select>`, `<input type=number>`, the OS
  keyboard. Custom pickers break accessibility and the share sheet.
- **One screen, one scroll.** Never nest a scrolling region inside the page
  except for a wide table (`overflow-x: auto` on the table alone).

---

## 11. If the app runs long or unattended

Rare on a phone. If it does (a timed capture, a walk-down): keep the screen on
with a wake-lock plugin, write each result as it arrives to `localStorage`,
resume on relaunch, and put a hard cap on anything open-ended. The desktop
rules on measurements that are not facts apply verbatim.

---

## 12. README, screenshots, and how to work on these

**The README describes the current release and shows it**: the four header
sections every Machine Saver repo carries (Scope / Owner / Ownership
boundaries / Development tracking), what it does with generated screenshots,
running it, building for Android, building for iPhone, the layout, versioning,
reporting a problem.

**Generate screenshots, do not take them.** `tools/screenshots.mjs` drives the
app through `window.ms.screens.go()` and the status examples at 390 × 844 @2×.
Then **look at them**, light and dark.

**When an issue arrives:** read the version and platform in the report first.
**Fix the class, not the case**: a bare `fetch` became a housekeeping check, an
unnamed screen became a check, a Lucide icon copied into an app became a check.

**When a new lesson arrives, ask whether it can be a test**, and prove the test
fails when the rule is broken.

---

## 13. The shared-skills repository

**Kits are tagged and the family sweep moves the pin.** `msKit.ref` is always a
kit tag (`ms-mobilekit/vX.Y.Z`); `release-kit.yml` in shared-skills releases a
kit from such a tag, and `family-sweep.yml` (weekly, and after every kit
release) runs `tools/sweep.py` against every app in `registry/apps.yaml`: it
moves the pin, refreshes `tests/house_rules.test.mjs` from the template, bumps
`ms-app.json`, runs the app's house rules and opens one pull request. Red means
a person is needed, with the rule named. Every app is in the registry, added in
the pull request that creates its repository. (Desktop skill §13 has the full
account.)

```
shared-skills/
├─ skills/ms-desktop-app/SKILL.md     desktop, 2.5.0
├─ skills/ms-mobile-app/SKILL.md      this file, 1.4.0
├─ packages/ms-appkit/                the desktop shell (Python)
└─ packages/ms-mobilekit/             the mobile shell (JavaScript), 1.6.0
   ├─ src/                            kit.css, kit.js, report.js, update.js (feed, automatic check, install), settings.js, icons/
   ├─ housekeeping/index.mjs          the checks
   ├─ tools/                          vendor_kit, apply_native, ui_gate, static, release_notes, version_check, publish_feed
   ├─ template/                       a runnable three-tab app to copy (incl. tools/fetch_kit.mjs)
   └─ tests/                          the kit's own
```

**The two kits share the register and the rules, not the code.** A new row in
the desktop register gets its mark vendored into both kits in the same change.
A lesson that applies to both gets a check in both.

---

## What the repository enforces for you

`ms-mobilekit/housekeeping`, called from `tests/house_rules.test.mjs`:

| Rule | Why it exists |
| --- | --- |
| One version, in `version.js`; `package.json` and `CHANGELOG` agree; `appId` is `net.machinesaver.*` | desktop lesson, carried over |
| The changelog entry opens with a summary a user can read, free of repo jargon | a release page told a user how to install what they were running |
| Every button is built from the helper, asks for a mark the kit holds, and one label always carries one mark | one asked for `speed`, vendored as `gauge`, and rendered nothing |
| Every screen has a `data-screen` name | the first line of every report read *opened ?* |
| Tab bar present; signature present; version on screen; safe areas; light/dark | the shell is what makes it one family |
| Icons are the kit's, with the Lucide licence shipped; none copied into the app | two hand-drawn ones shipped illegible |
| `native.json` declares every capability with a usage string; the generated Info.plist / manifest carry it | an NFC read with no usage string crashes on iOS, silently on review |
| No `fetch` without a timeout | a dead network hung the Read screen |
| The app checks for updates by itself from the store feed for its slug, Update now calls `installUpdate`, the footer button forces a check, Android declares the install permission, and `release.yml` signs in keylessly and writes the feed last (`checkUpdateFeed`) | the first consumer checked only on a button press, asked GitHub for a private repository and got 404 on every phone, and Update now opened a web page |
| CI declares bash, proves inputs are tracked, runs the gate and screenshots; release refuses off-`main` tags, writes sums, composes the body | each cost a release |
| `ms-app.json` agrees with the code and `msKit.ref` is a kit tag, never `main` (`checkManifest`) | nothing recorded which kit an app came from, and no build could be reproduced |
| A report address is the family's (`checkSupportEmail`) | two apps used two mailboxes |
| Report a problem is the kit's form: `report_form.json` vendored unchanged, no GitHub or mailto link, no dialog of the app's own, the footer calls `openReport` with the manifest's slug (`checkReportForm`) | three forms asked three sets of questions, and a mail client dropped the screenshot |
| Copied template files carry the kit's current marker (`checkTemplateDrift`) | a lesson added to the template reached no existing app |
| README has the four header sections and shows screenshots | the family's repos look alike |
| Status examples ship in the app | every state reachable without hardware |
| UI gate: no horizontal scroll, no clipping, ≥ 4.5:1 contrast, ≥ 44 px targets (buttons, tabs, links and whatever is in the header slot), 7 widths × 2 themes | gloves, sunlight, review rejections |
| No theme control in the header, no `data-ms-theme` hook, and the Appearance control is offered (`checkHeader`) | the theme button held the top-right corner of every screen for a setting chosen once |
| Sign-in buttons come from `mountSignIn`; no hand-made "Continue with …" button | AirVibe Cellular drew its own Google/Microsoft buttons and had no Apple |

Still yours: read a CI run to completion, look at the screenshots, tell the
person Apple will phone.
