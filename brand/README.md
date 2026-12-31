# brand/

Everything specific to the OxeeOffice fork of upstream
[GenOffice](https://github.com/genspark-ai/genoffice) lives here. The goal is a
**small, stable diff against upstream**: upstream source stays untouched wherever
possible, and the few upstream files that must change carry a marked one-line hook.
Merging a new upstream release should be mechanical.

This mirrors the layout used by the OxeeUI fork of Orca.

## Layout

| Path | Purpose |
| --- | --- |
| `config/brand.config.json` | Single source of truth: product name, appId, description, GitHub publish target, release tag prefix, Linux package names. |
| `rename/core.mjs` | Rewrites `GenOffice` → `OxeeOffice`, `Genspark` → `Oxeegen` inside **string literals** of built JS. Shared by the renamer and the scanner. |
| `rename/roots.mjs` | Which build outputs are renamed and scanned, plus the reasoned allowlist. |
| `scripts/rename-built-output.mjs` | Applies the rename to `apps/*/out` and the CLI bundle, in place, idempotently. |
| `scripts/scan-visible-names.mjs` | Fails (`--fail`) when a user-visible upstream name survives. Also scans an extracted package. |
| `scripts/apply-brand-assets.mjs` | Copies the app icon set and the wordmark over upstream's files before the build (file-type icons stay upstream's). `--restore` puts upstream's back. |
| `scripts/make-icons.ps1` | Regenerates the app icon set in `assets/build/` from `assets/icon.png` (Windows, GDI+). Outputs are committed. |
| `scripts/check-ee.mjs` | Licence guard: fails if code appears under upstream's enterprise-licensed `ee/`. |
| `scripts/check-hooks.mjs` | Fails if a merge dropped a hook, or upstream added a new reference to its own repo. |
| `scripts/verify-package.mjs` | Checks a **packaged** app: productName, version, update feed, exe name, no analytics credentials, visible names. |
| `scripts/smoke-launch.mjs` | **Launches** the packaged app (or `--dev` build): Home renders, preload bridge up, Oxeegen is the default provider. |
| `scripts/render-svg.mjs` | Dev helper: rasterize an SVG through the system browser to eyeball it. |
| `assets/` | `icon.png` master, generated `build/` icon set, renderer app icon and wordmark. |
| `theme/shell.css` | Style overrides layered after upstream's shell CSS. |
| `linux/after-*.sh` | deb/rpm scripts: expose the CLI without clobbering a real GenOffice install. |

Outside this directory, fork-owned files:

| Path | Purpose |
| --- | --- |
| `apps/shell/electron-builder.brand.cjs` | Wraps upstream's `electron-builder.cjs`: identity, GitHub update feed, artifact and package names, brand steps in `beforePack`. Sits next to upstream's file because electron-builder resolves resource paths against the app directory. |
| `.github/workflows/release-oxeeoffice.yml` | Tag `oxeeoffice-vX.Y.Z` → Windows + Linux build, verify, publish. |
| `.github/workflows/brand-ci.yml` | `check-ee` + `check-hooks` on every push and PR. |
| `packages/ai-provider/src/oxeegen.ts` (+ `tests/oxeegen.test.ts`) | The Oxeegen AI layer: chat/media/search catalogue entries, US/EU endpoints, models, adapter, defaults, settings migration, layer switch. |
| `packages/ai-search/src/brave.ts` (+ `tests/oxeegen-search.test.ts`) | Brave web and image search behind the Oxeegen search entry. |
| `apps/shell/src/shared/oxeegen-voice.ts`, `apps/shell/src/renderer/src/voice/i18n/oxeegen-voice-ui.ts` (+ `tests/oxeegen-voice.test.ts`) | Voice control on Oxeegen: models, voices, endpoint, wording. |
| `packages/ai-provider/src/oxeegen-voices.ts`, `packages/ai-search/src/oxeegen-speech.ts` (+ `tests/oxeegen-speech.test.ts`), `apps/slides/src/renderer/i18n/narration/oxeegen-narration.ts` | The voices and the one-at-a-time speech queue; narrated video and short film on Oxeegen; their wording (see "Narrated video and short film"). |
| `apps/shell/src/renderer/src/oxeegen-settings.tsx` | Settings pieces: region buttons, hints, hidden Account section, Settings button glyph, onboarding slide filter. |
| `apps/shell/src/renderer/src/oxee-help/` | OxeeOffice's own manual pages (see "The user manual"). |
| `brand/scripts/make-help-figures.mjs`, `help-extra-figures.ts`; `brand/assets/help/` | The manual's figures captured on OxeeOffice. |
| `packages/ui/src/oxee-mark.tsx` | The Oxee mark (data URI and component) for AI buttons, panel headers and Oxeegen's provider logo. |
| `README.md`, `PRIVACY.md` | Replaced outright with OxeeOffice versions (structure follows upstream's README). On an upstream merge, take ours and port any new upstream section worth having. The README uses upstream's app screenshots from `docs/assets/readme/` (Oxeegen's decision; they are credited to GenOffice), but not the hero banner or the translated READMEs. |
| `NOTICE`, `CHANGELOG.md`, `CONTRIBUTING.md` | Upstream notice kept in full with an Oxeegen section appended; changelog is ours; contributing guide has a fork section prepended. |

## How the product name is changed

The built apps carry ~1,800 user-visible occurrences of the upstream names:
window and tab titles, dialogs, the 21-language UI catalogues, MCP server names,
the AI User-Agent. Editing upstream source for each would conflict on every merge and
break upstream's tests, which assert upstream's strings. Instead the **built output**
is rewritten after `build:all` and before packaging:

- **String literals only.** `GenOffice` and `Genspark` are also identifiers
  (`GensparkMark`, `GENOFFICE_USER_DATA`), and only literal AST nodes are visited.
- **Case-sensitive, capitalized names only.** Lowercase `genoffice` / `genspark` are
  load-bearing contracts: the `@genoffice/*` npm scope, IPC channels, storage keys, a
  clipboard MIME type, `genspark.ai` API hosts, the `genoffice` CLI. None can match.
- **Font aliases are protected.** Upstream names CSS fallback faces
  `'GenOffice Batang'`, `'GenOffice Poppins'`, … and references them from JS. They are
  never shown to users, but renaming one side breaks font loading. The protected set
  is derived from what the build's CSS declares, because a hand-kept list went stale
  within one release.
- **CSS attribute selectors follow their literal.** A stylesheet that selects
  `[aria-label='Genspark AI']` (the Whiteboard's AI button, 0.14.953) would stop
  matching once the label is renamed, so the values of attribute selectors get the same
  rules; the rest of the CSS is left alone.
- **Module paths and object keys are reported, never rewritten.**

`scan-visible-names.mjs --fail` then proves nothing visible survived, and
`verify-package.mjs` repeats that on the extracted installer contents.

Images carry no text, so the wordmark and icons are swapped by an explicit list in
`apply-brand-assets.mjs`, which fails if upstream moves one.

## The Oxeegen AI layer

Upstream defaults to a **Genspark sign-in provider**: a special `genspark` entry in
the chat, media and search catalogues that routes through Genspark's cloud. OxeeOffice
adds **Oxeegen as an ordinary own-key provider** instead of re-purposing that entry.
Upstream's generic path then handles its settings fields, key checks, Test button and
error messages, and every `provider === 'genspark'` branch in upstream code simply
never runs:

- `oxeegen` is first in all three catalogues; the Genspark entry is removed from
  media/search and hidden from the chat picker (kept so old ids still resolve).
- Defaults and the unusable-selection fallback are Oxeegen, images included.
- **Stored settings migrate on read** (`migrateToOxeegen`): 0.9.431 kept the Oxeegen
  chat config under `genspark`, so upgrades keep their key, endpoint and model. The
  settings file itself is only rewritten when the user saves.
- A stray `genspark` id resolves to Oxeegen, never to Genspark's proxy.
- `gskApiKey()` is always empty: a Genspark CLI login elsewhere on the machine must not
  switch Genspark cloud tools back on. With it empty, Slides' `generate_deck` takes
  upstream's **local** deck pipeline through the app's own AI (Oxeegen).
- Search: the Oxeegen entry's key is a **Brave** key (`brave.ts`).
- Images: **Oxee-image** (Fred, 2026-12-31), on the chat endpoint's `/images/generations` and
  `/images/edits`; own sizes, JPEG (`oxeegenImageSize`, `oxeegenImageRequestFields`). A blank
  media key runs on the chat key (`oxeegenMediaOf`). Files still on the old default (OpenAI
  Flare, no Oxeegen image model named) move over once, on read. The server makes no
  transparent background yet, and `/models` does not list the model.
- With OpenAI picked: **gpt-image-2.5-flare** at **medium** quality. It replaces gpt-image-2 in the
  OpenAI list and in saved settings; `oxeegenImageRequestFields` adds `quality` to
  generations and edits (hook in `media-protocols.ts`). Measured 9.6 s against 15.3 s.
- Models: Max (default), Pro, Flash, Instant. All four read images and video; analysis
  defaults to Pro in AI Media & Search.
  Endpoints: US `inference-02`, EU `inference-04` (each region has its own keys).
- **Requests carry no sampling or length settings.** Oxeegen's endpoint sets
  `omitTemperature` and `omitMaxTokens`, so a chat body is only `model`, `messages`,
  `stream` and `tools`: temperature and output cap are configured on the vLLM side. The
  Max output tokens field is hidden for Oxeegen because it has no effect. The one field
  added is the reasoning-off switch for execution steps (below).
- **One model, reasoning switched per step** (`OXEEGEN_ROLES` in `oxeegen.ts`). Every
  step uses the model in the picker. Planning runs at the picked reasoning level (below):
  the chat agent, Slides style and outline, the HTML brief, Ask AI. Steps that carry out a plan turn it off with
  `chat_template_kwargs: {enable_thinking: false}` (the only switch the Oxee vLLM models
  honour): Slides page specs and their correction rounds, the Slides photo picks (a
  vision call that must answer within seconds), the Slides layout check, the Docs /
  Markdown / HTML writers, Docs grammar check and synonyms.
  `oxeegenRoleSettings` puts `thinking: false` on a request-only copy of the settings;
  `oxeegenEndpoint` turns it into `bodyExtras`. Measured on one slide spec: 2-5 s with
  reasoning off, 50-99 s with it on, both valid. The summary written when a long chat is
  compacted runs on **Oxee-instant**, in every editor (tagged in agent-core, routed in the
  shell's `ai:stream` handler in `docs-main.ts`; the standalone Slides/Sheets dev handlers
  are not routed). Upstream's Slides swap to a larger Anthropic model is off.
- **Reasoning level per model** (`oxee-effort.ts`). Oxee Max, Pro and Flash take
  **No reasoning** (`chat_template_kwargs: {enable_thinking: false}`), **Low**,
  **Extra High** or **Max** (top-level `reasoning_effort`), picked from the chip beside
  the model in every composer or in Settings, and stored per model in the provider's
  `thinking` map. Until a level is picked, Oxee Max runs with **No reasoning** and Pro
  and Flash at **Max** (`oxeegenDefaultEffort`). Planning steps run at that level;
  the execution steps above stay off whatever is picked. Oxee-instant gets no effort
  field (it turns slow and verbose with one) and Oxee-ultra ignores the off switch, so
  neither is offered a level.
- **Slides pages are written one at a time**, each request carrying the JSON specs of the
  pages already written (`oxee-deck-references.ts`: page 1 plus the most recent pages,
  24k characters). Upstream writes 2 pages in parallel from the style text alone; pages
  written in parallel came out visibly mismatched.

**Testing.** The layer is **off under vitest** (`oxeegenLayerEnabled()`), so upstream's
test suites keep asserting upstream's defaults and their files never need merging.
`tests/oxeegen.test.ts` and `tests/oxeegen-search.test.ts` set `OXEEGEN_LAYER=1` and
test what ships.

**Two traps, both hit once:**
- The switch reads `process` through a computed name. A bundler rewrote
  `globalThis.process?.env` into `globalThis.process.env`, which throws in a sandboxed
  preload and left the shell a blank window — while every file-based check passed.
  That is why the release workflow now **launches** the packaged app
  (`smoke-launch.mjs`).
- Upstream's AI settings schema check (`ai-settings-guard.ts`, from 0.11.411) rebuilds
  each provider config from known fields only, which silently dropped the per-request
  `thinking: false` and put Slides back on slow reasoning. It now keeps `thinking` when
  it is a boolean; a test in `oxeegen.test.ts` covers the round trip.

**Retired in 0.11.411 because upstream shipped the same thing:** our header model
picker (upstream's `AiModelPicker` chip in every composer lists each provider with a
key, saves globally and reloads every editor on a settings-changed broadcast; Oxeegen
only needed its logo in `packages/ui/src/provider-logos.tsx`), and our tab tear-off
(upstream detaches every editor, by menu or by dragging the tab off the strip, and
docks a window back by dragging it onto the strip).

## Voice control

Upstream's voice control (since 0.15.259, off by default; its own Settings page since
0.15.1296) follows the Genspark
sign-in for all three of its services. `apps/shell/src/shared/oxeegen-voice.ts` replaces
that:

| Block | OxeeOffice |
| --- | --- |
| Speech recognition | `voxee-stt`, `/audio/transcriptions`, 0.2-0.4 s a command |
| Spoken replies | `voxee-tts-mini`, `/audio/speech`, about 0.7 s; voice picked by the reply's language |
| Commands | the model in the picker, at its reasoning level |
| Stop check (0.15.549) | the model in the picker, reasoning off: one word, wanted within 3 s (`oxeegenOneWord`) |

- A block on Oxeegen is turned into a custom endpoint **for the request only**, so
  upstream's custom path does the work and the key is never copied to `voice-models.json`.
  `chosenVoiceModels` never returns `genspark`; without a key the readiness check stops
  the request before anything is sent. A new request path in `voice-control.ts` must take
  its settings from `speechModels()`: upstream's fallback is its own service.
- Look texts up by property (`s.asrGenspark`), never by a template key such as
  `${block}Genspark`: the renamer rewrites names inside literals, so the built app would
  look for `asrOxeegen` and show nothing.
- Upstream primes the recognizer with a **Chinese** sentence. With it, `voxee-stt` wrote a
  French command as Chinese text; `OXEEGEN_ASR_PROMPT` is English and leaves the other
  languages alone.
- Checked on 2026-12-21: `voxee-tts`, `Oxee-whisper` and `voxee-stt-realtime` answered HTTP
  500 on the US endpoint. `voxee-tts-mini` garbles German and Japanese and has no Chinese
  voice, so those replies go to the computer's own voice (`oxeegenCanSpeak`).
- **One speech request at a time** (`oxeegenSpeechTurn`). Checked on 2026-12-31: three
  requests sent together to `voxee-tts-mini` came back with each other's words in three
  tries out of three; two together were clean. Until 0.15.1296 the pieces of a long reply
  went out together. Take the queue out only once the service is fixed.
- The page for recording a voice of your own is hidden: Genspark makes that voice.

## Narrated video and short film

Upstream (0.15.1296) voices both with the Genspark CLI behind a sign-in. `speechService()`
answers the same three questions (is there a service, which voices, speak this into a file)
with `voxee-tts-mini` and the AI Model key; the ipc files and `slides narrate` call it.

- Voices were checked by transcribing them back: good in English, French, Spanish, Italian,
  Portuguese and Hindi. Another language is refused with a message that says so.
- In French the service reads its phonemizer's language marks aloud: "le design" is heard as
  "le in-design freu", "d'aujourd'hui" and "e-bike" likewise (2026-12-31). Italian, Spanish and
  Portuguese are clean. The cure is on the server (espeak's `(en)…(fr)` flags removed before
  synthesis), not here.
- The service answers 503 after about 14 quick requests and recovers by itself, so a busy
  answer is retried after 1, 2, 4 and 8 seconds.
- Upstream's scripts start sentences with tone marks (`[happy] `) for its own voice model;
  they are taken off, or the voice would read them out.
- Scripts, questions and the film are written by the picker model at its level.
- The command line keeps upstream's path beside ours: its tests replace the whole of
  `@genoffice/ai-search`.

## The user manual

Upstream's in-app manual (Help tab, F1; `apps/shell/src/renderer/src/i18n/help/`,
from 0.11.505) is bundled as string literals, so the build-time rename already turns
"GenOffice" into "OxeeOffice" in every language. Two things the rename cannot fix:

- **Pages that describe upstream-only features** — a Genspark sign-in, Genspark-hosted
  models, cloud projects, the analytics switch, upstream's installers. Those topics
  (`ai-models`, `home-screen`, `install`, `settings-integrations`) are served from
  `apps/shell/src/renderer/src/oxee-help/` instead (hook in `help-registry.ts`), in
  English and French; other languages read our English page. Each is upstream's page
  with only the inaccurate sections rewritten. **When upstream changes one of these
  topics, refresh our copy from its new English and French text.** The manual renders
  only internal `help://` links, so write addresses as plain text.
- **Figures that show upstream's branding.** `node brand/scripts/make-help-figures.mjs`
  runs upstream's three generators (on a temporary copy, with OxeeOffice seed data)
  plus `help-extra-figures.ts` for the four figures upstream captured by hand, on a
  built, renamed app with the brand assets applied. The PNGs land in
  `brand/assets/help/` and `apply-brand-assets.mjs` copies them over upstream's at
  build time. Rerun it when upstream changes a figure or the UI it shows.

## Hooks in upstream files

If a merge conflicts, these are the places to re-apply. `check-hooks.mjs` fails when
one is lost to a silent resolution rather than a visible conflict. Each carries the
comment `OxeeOffice brand hook`.

| File | Hook |
| --- | --- |
| `apps/shell/src/renderer/src/main.tsx` | Imports `brand/theme/shell.css` after upstream's stylesheets. |
| `apps/shell/src/main/updater.ts` | Manual-download page → our releases; `beta` channel maps to the published `latest` feed. |
| `apps/shell/src/main/index.ts` | About-page star count from our repository. |
| `apps/shell/src/renderer/src/TabBar.tsx`, `tabbar.css` | Light / dark button beside the window buttons (`oxee-theme-button.tsx`). |
| `apps/shell/src/renderer/src/SettingsModal.tsx` | About-page repository label. |
| `apps/shell/src/renderer/src/IntegrationsPane.tsx` | `npx skills add Oxeegen/OxeeOffice`. |
| `packages/electron-utils/src/github-menu.ts` | Help-menu / star CTA repository URL. |
| `.github/workflows/ci.yml` | Upstream's CI runs in the fork only on demand. |
| `SECURITY.md` | Vulnerability reports go to this repository's advisories. |
| `apps/shell/tests/updater.test.ts`, `…/settings-integrations.test.ts` | Assert the hooked values. |
| `packages/ai-provider/src/{types,providers,registry,media,search-settings,index,browser}.ts` | Oxeegen ids; catalogue wrappers (`withOxeegen*`), defaults, `activeProvider` fallback, `migrateToOxeegen` on read; exports. |
| `packages/ai-search/src/{index,search-tools,gsk}.ts` | Brave first for the Oxeegen search entry; Test button against Brave; `gskApiKey()` empty. |
| `apps/shell/src/preload/index.ts` | Genspark sign-in provider filtered out of the picker. |
| `apps/shell/src/renderer/src/SettingsModal.tsx` | Account section hidden, opens on AI Model; US/EU region rows; no cloud-tools or analytics switch; Oxeegen and Brave hints. |
| `apps/shell/src/renderer/src/{Home,Onboarding,provider-logos}.tsx` | Sidebar button is Settings; no GenTeam/credits slide or analytics notice; Oxeegen logo. |
| `apps/shell/tests/privacy-doc.test.ts` | Asserts PRIVACY.md's no-analytics statement instead of an event list. |
| AI panels and ribbon icons of sheets, slides, pdf, markdown, html; `packages/ui/src/GensparkPanel.tsx` (the shared panel of Docs and Whiteboard, since 0.14.953) | `GensparkMark` renders the Oxee mark. |
| `apps/shell/native/build-win.mjs` | The desktop helper also compiles against the runtime's WPF assemblies (no 4.8 targeting pack needed); `verify-package.mjs` fails a Windows or Mac package without the helper. |
| `apps/shell/src/shared/voice-models.ts`, `voice-shell-api.ts` | Voice control: speech on Oxeegen, commands on the picker model; Genspark is never chosen. |
| `apps/shell/src/main/voice/voice-control.ts`, `voice-asr.ts` | Speech requests go to the Oxeegen endpoint with the AI Model key; our recognizer hint; silence ("you") and noise (".") are not commands. |
| `apps/shell/src/renderer/src/voice/` (`VoiceModelsSettings.tsx`, `shell-entry.tsx`, `voice.ts`, `i18n/strings-voice-ui.ts`) | Oxeegen in the provider lists, wording without a sign-in, the computer's voice in the reply's language; no page for a voice of your own. |
| `apps/slides/src/main/{narration-ipc,film-ipc,slides-main}.ts`, `apps/slides/src/renderer/{components/VoicePicker.tsx,i18n/strings.ts}`, `packages/cli/src/commands/slides.ts`, `packages/pipelines/src/slides/guides/narration.md` | Narrated video, short film and `slides narrate` voiced by Oxeegen. |
| `apps/shell/src/main/file-index/decider.ts` | No `X-Pplx-Integration: genoffice` tag on the reranker's Perplexity calls. |
| `apps/shell/electron-builder.brand.cjs` (brand file) | AppImage desktop entry (upstream's names its repository); `x-oxeeoffice-whiteboard` MIME id. |
| `packages/ui/src/index.ts`, `provider-logos.tsx` | Oxee mark export; Oxeegen logo in the shared provider logos (model picker, Settings). |
| `packages/ai-provider/src/ai-settings-guard.ts` | The settings schema check keeps the per-request reasoning switch. |
| `apps/markdown/src/renderer/styles.css` | Page width 90% instead of 860px. |

## Releasing

1. Update `CHANGELOG.md` (include the upstream base there).
2. Tag and push — the annotated tag message becomes the release notes. **Release
   notes never mention GenOffice, Mainfunc or the upstream repository** (no
   "Built from GenOffice vX", no "Built on GenOffice … Mainfunc"); the workflow
   refuses to publish notes that do. Attribution lives in README, NOTICE and LICENSE.
   ```bash
   git tag -a oxeeoffice-v0.10.488 -m "OxeeOffice 0.10.488"
   git push origin oxeeoffice-v0.10.488
   ```
3. The workflow builds Windows (NSIS), Linux (AppImage, deb, rpm) and macOS (Apple
   silicon dmg + zip, on `macos-15`), verifies each package, and publishes one release
   with `latest.yml` / `latest-linux.yml` / `latest-mac.yml`. Installed apps pick it up
   from there.

**macOS signing.** Apple silicon only (no Intel build: Oxeegen's decision). The Mac app
is signed with a Developer ID and notarized when these Actions secrets exist, and
ad-hoc signed otherwise (`apps/shell/electron-builder.brand.cjs` switches on `CSC_LINK`):

| Secret | Value |
| --- | --- |
| `CSC_LINK` | Developer ID Application certificate + private key, `.p12` in base64 |
| `CSC_KEY_PASSWORD` | the `.p12` password |
| `APPLE_API_KEY` | App Store Connect API key, the `.p8` file's contents (notarization) |
| `APPLE_API_KEY_ID` | its key id |
| `APPLE_API_ISSUER` | its issuer id |

An ad-hoc build asks the user to allow it once (Privacy & Security → Open Anyway), and
cannot install updates (Squirrel.Mac only installs signed ones): its update card opens
on the download page (`apps/shell/src/main/oxee-mac-update.ts`). The first signed release
therefore has to be installed by hand once; from then on Macs update themselves.

For a **test build** without publishing: Actions → *Release (OxeeOffice)* → Run
workflow, leave *Publish* unchecked, and download the artifacts from the run.

Auto-update covers the Windows installer, the Linux AppImage and deb, and the Mac app
once it is signed. rpm installs update through the package manager.

### Versioning

The first build on upstream `vX.Y.Z` is OxeeOffice `X.Y.Z`. An Oxeegen-only fix bumps
the patch (`0.10.489`) so installed apps receive it. On the next upstream release, take
its number if it is higher. Auto-update only installs a strictly higher version.

### The Windows installer test

Since 0.15.549 a silent update installs into `<folder>.update` and swaps it in with two
renames (`apps/shell/build/installer.nsh`). Unit tests only read that script, and a broken
updater cannot be repaired by another update, so the release workflow's Windows job runs
`brand/scripts/test-installer.ps1`: it installs the published release, updates it the way
the app does (`--updated /S`), checks the version, leftovers, shortcuts, registry entries
and file types, starts the app and uninstalls. It refuses to run outside GitHub Actions,
because it replaces the installed OxeeOffice. To try a merge before tagging it, push it to
a temporary branch and start the workflow there with `publish` unchecked.

## Taking a new upstream release

Once per clone, add the upstream remote and pin `gh` to this repository (in a GitHub
fork, `gh pr create` otherwise opens pull requests against upstream):

```bash
git remote add upstream https://github.com/genspark-ai/genoffice.git
gh repo set-default Oxeegen/OxeeOffice
```

GenOffice release tags are linear on `main` (each release is ahead of the previous,
never behind), so a plain merge works:

```bash
git fetch upstream --tags
git merge v0.10.600            # resolve any hook conflicts using the table above
node brand/scripts/check-hooks.mjs
node brand/scripts/check-ee.mjs
```

Then run a test build of the release workflow before tagging. Watch for:

- **`check-ee` failing** — upstream put code under `ee/`, which OxeeOffice may not
  distribute. Stop and decide; do not work around it.
- **`apply-brand-assets` failing** — upstream moved or added an icon.
- **The scan failing** — upstream added visible text the renamer cannot reach
  (for example text inside an image or a structural literal).

## Local development

```bash
npm ci
node brand/scripts/apply-brand-assets.mjs     # optional for dev; --restore to undo
npm run build:all                              # the Sheets sidecar needs Rust (cargo)
node brand/scripts/rename-built-output.mjs
node brand/scripts/scan-visible-names.mjs --fail
```

`npm run dev` runs upstream's unbranded dev build; the rename only applies to built
output. Packaging locally needs Rust for the Sheets sidecar; without it, use the
workflow's test-build mode.

On Windows, a number of upstream unit tests fail identically on pristine upstream
(path separators, dialog mocks). Compare against a baseline before attributing a
failure to the brand layer.

## Porting status

The pre-fork OxeeOffice (≤ 0.9.431) was produced by patching upstream's compiled
bundles. Where that behaviour now lives in source:

| Area | Status |
| --- | --- |
| Visible product name, window/taskbar identity, userData folder | Done |
| App icon (purple), wordmark, dark-mode logo; file-type icons are upstream's | Done |
| Auto-update from GitHub Releases | Done |
| Windows + Linux release workflow, package check, launch check | Done |
| Oxeegen as the provider in AI Model and AI Media & Search, US/EU endpoints pre-filled; no Genspark sign-in, account page, credits, cloud tools or cloud projects | Done |
| Brave search behind the Oxeegen search entry; Oxee-image for images | Done |
| Model picker in each AI panel (Max, Pro, Flash, Instant) | Upstream's picker since 0.11.411 |
| Native slide-deck building | Done — upstream builds decks locally when Genspark's cloud is off |
| Markdown page width | Done |
| Onboarding without GenTeam, credits or analytics claims | Done |
| Theme toggle in the tab bar | Not ported (not in the 0.10.488 scope) |
| `genoffice` command line, MCP server name and agent skill → `oxeeoffice` (one unit, with the Linux executable name) | Planned for 0.10.489 |

Until the command-line row is done, the CLI, `~/.genoffice/launcher` and the Linux
executable keep upstream's lowercase name on purpose: they locate each other by it,
so renaming only some of them would break the CLI.
