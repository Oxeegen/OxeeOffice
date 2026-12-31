#!/usr/bin/env node
// Verify every OxeeOffice hook in upstream files is still in place.
//
//   node brand/scripts/check-hooks.mjs
//
// A merge that resolves a conflict in upstream's favour does not fail to
// compile — it silently ships upstream behaviour again (the pre-fork patch
// pipeline shipped broken builds twice that way). This makes a lost hook a
// red CI run instead. Every hook is listed in brand/README.md; keep the two
// in step.

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const brand = JSON.parse(readFileSync(join(ROOT, 'brand/config/brand.config.json'), 'utf8'))
const REPO = `${brand.publish.owner}/${brand.publish.repo}`
const UPSTREAM = brand.upstream.repo

/** Each hook: file, strings it must contain, strings it must not. */
const HOOKS = [
  {
    file: 'apps/shell/src/renderer/src/main.tsx',
    why: 'brand stylesheet imported after upstream CSS',
    must: ["import '../../../../../brand/theme/shell.css'"],
  },
  {
    file: 'packages/electron-utils/src/github-menu.ts',
    why: 'Help menu / star CTA repository',
    must: [`GITHUB_REPO_URL = 'https://github.com/${REPO}'`],
  },
  {
    file: 'apps/shell/src/main/index.ts',
    why: 'About page star count',
    must: [`'https://api.github.com/repos/${REPO}'`],
  },
  {
    file: 'apps/shell/src/main/updater.ts',
    why: 'manual download page + stable-only feed; an unsigned Mac build updates by hand',
    must: [
      `DOWNLOAD_PAGE_URL = 'https://github.com/${REPO}/releases/latest'`,
      "{ stable: 'latest', beta: 'latest' }",
      "import { oxeeMacManualText, oxeeMacManualUpdate } from './oxee-mac-update'",
      "manualDesc: oxeeMacManualUpdate() ? oxeeMacManualText(lang) : tUpd(lang, 'updManual')",
      'if (oxeeMacManualUpdate()) {',
    ],
  },
  {
    file: 'apps/shell/src/renderer/src/SettingsModal.tsx',
    why: 'About page repository label',
    must: [`'github.com/${REPO}'`, `\`github.com/${REPO} · ★`],
  },
  {
    file: 'apps/shell/src/renderer/src/IntegrationsPane.tsx',
    why: 'agent skill install source',
    must: [`'npx skills add ${REPO}'`],
  },
  {
    file: 'SECURITY.md',
    why: 'vulnerability reports go to the fork',
    must: [`https://github.com/${REPO}/security/advisories/new`],
  },
  {
    file: '.github/workflows/ci.yml',
    why: "upstream's CI runs in the fork only on demand",
    must: ["if: github.repository == 'genspark-ai/genoffice' || github.event_name == 'workflow_dispatch'"],
  },
  // ── Oxeegen AI layer (packages/ai-provider/src/oxeegen.ts) ──────────────
  {
    file: 'packages/ai-provider/src/types.ts',
    why: 'oxeegen provider ids',
    must: ["| 'oxeegen' // OxeeOffice brand hook", "AiSearchProviderId =\n  | 'oxeegen'\n", 'oxeegen?: AiSearchProviderConfig', "purpose?: 'compaction'", 'oxeegenNoThinking?: boolean | undefined'],
  },
  {
    file: 'packages/ai-provider/src/media-protocols.ts',
    why: 'Oxee-image gets its own sizes and JPEG; OpenAI gpt-image requests ask for medium quality',
    must: [
      "import { oxeegenImageRequestFields, oxeegenImageSize } from './oxeegen'",
      'const oxee = oxeegenImageSize(provider, input.aspectRatio, refs.length > 0) // OxeeOffice brand hook',
      'const size = oxee ? oxee.size : style.size(input.aspectRatio)',
      '...oxeegenImageRequestFields(provider, model, input.transparent), // OxeeOffice brand hook',
      '    oxeegenImageRequestFields(provider, model, input.transparent),\n  ))\n    form.set(k, v)',
    ],
  },
  {
    file: 'packages/ai-provider/src/ai-settings-guard.ts',
    why: "the settings schema check keeps the per-request reasoning switch",
    must: ['if (raw.oxeegenNoThinking === true) config.oxeegenNoThinking = true'],
  },
  {
    file: 'packages/ui/src/provider-logos.tsx',
    why: 'Oxeegen logo in the shared provider logos (model picker, Settings)',
    must: ["import { OXEE_MARK_DATA_URI } from './oxee-mark'", 'oxeegen: ('],
  },
  {
    file: 'apps/shell/src/renderer/src/i18n/help/help-registry.ts',
    why: "the user manual serves OxeeOffice's own pages where upstream's describe Genspark",
    must: ["import { oxeeHelpBody, oxeeHelpHasBody } from '../../oxee-help'", 'const oxee = await oxeeHelpBody(id, helpLangSuffix(lang))', 'const oxee = oxeeHelpHasBody(id, helpLangSuffix(lang))'],
  },
  {
    file: 'apps/shell/src/main/default-app.ts',
    why: 'the Linux default-app check and claim use our desktop entry',
    must: [`oxeegenLayerEnabled() ? '${brand.linux.desktopName}' : 'genoffice.desktop'`],
  },
  {
    file: 'packages/agent-core/src/types.ts',
    why: 'compaction request tagged for worker-model routing',
    must: ["purpose?: 'compaction'"],
  },
  {
    file: 'packages/agent-core/src/loop.ts',
    why: 'compaction request tagged for worker-model routing',
    must: ["purpose: 'compaction', // OxeeOffice brand hook"],
  },
  {
    file: 'packages/agent-core/src/electron-transport.ts',
    why: 'request purpose reaches the main process',
    must: ["purpose?: 'compaction'", '...(request.purpose ? { purpose: request.purpose } : {})'],
  },
  {
    file: 'apps/docs/src/main/docs-main.ts',
    why: "shell's ai:stream runs compaction summaries on the worker model",
    must: ["import { oxeegenRouteChatSettings, oxeegenRouteStreamRequest } from '@genoffice/ai-provider'", 'request = oxeegenRouteStreamRequest(request)'],
  },
  {
    file: 'apps/docs/src/main/docs-main.ts',
    why: "docs' one-shot ai:chat (grammar check, synonyms) runs with reasoning off on Oxeegen",
    must: ['const settings = oxeegenRouteChatSettings(sanitized)'],
  },
  {
    file: 'apps/slides/src/renderer/ai/slides-skill.ts',
    why: 'deck pages one at a time on Oxeegen, each seeing the pages before it',
    must: [
      "import { pickReferencePages, type DeckPageSpec } from './oxee-deck-references'",
      'pageConcurrency?(): number | undefined',
      'pageReferences?(): boolean',
      'references?: DeckPageSpec[]',
      'imageFailures?: string[]; spec?: string }>',
      'const PAGE_REFS = access.pageReferences?.() ?? false',
      'const GEN_CONCURRENCY = access.pageConcurrency?.() ?? 2',
      '...(PAGE_REFS ? { references: pickReferencePages(pageSpecs, pageIndex) } : {})',
      'pageSpecs[pageIndex - 1] = { pageIndex, title: pageArgs.title, spec: res.spec }',
    ],
  },
  {
    file: 'packages/ai-provider/src/providers.ts',
    why: 'Oxeegen chat catalogue, defaults, fallback and settings migration',
    must: ['withOxeegenProviders([', 'return withOxeegenDefaults({', 'return oxeegenFallback(activeProviderUpstream(settings))', 'const stored: unknown = isRecord(storedRaw) ? migrateToOxeegen(storedRaw as StoredAiSettings) : storedRaw'],
  },
  {
    file: 'packages/ai-provider/src/registry.ts',
    why: 'Oxeegen adapter',
    must: ['= withOxeegenAdapters({'],
  },
  {
    file: 'packages/ai-provider/src/protocols/openai-compatible.ts',
    why: 'Oxeegen requests send no max_tokens (server decides)',
    must: ['omitMaxTokens?: boolean | undefined', '...(options.omitMaxTokens'],
  },
  {
    file: 'packages/ai-provider/src/stream.ts',
    why: 'omitMaxTokens reaches the protocol',
    must: ['omitMaxTokens: endpoint.omitMaxTokens'],
  },
  {
    file: 'packages/ai-provider/src/registry.ts',
    why: 'omitMaxTokens on the resolved endpoint',
    must: ['omitMaxTokens?: boolean'],
  },
  {
    file: 'packages/ai-provider/src/media.ts',
    why: 'Oxeegen media entry and defaults; a blank Oxeegen media key uses the chat key',
    must: ['= withOxeegenMedia([', 'return withOxeegenMediaDefaults({', 'const media = oxeegenMediaOf(settings)', 'config: oxeegenMediaOf(settings)!.providers[provider]'],
  },
  {
    file: 'packages/ai-provider/src/search-settings.ts',
    why: 'Oxeegen (Brave) search entry and defaults',
    must: ['= withOxeegenSearch([', 'return withOxeegenSearchDefaults({', "['serper', 'serply', 'searchapi', 'tavily', 'parallel', 'exa', 'firecrawl', 'keenable', 'oxeegen']"],
  },
  {
    file: 'packages/ai-provider/src/index.ts',
    why: 'Oxeegen layer exported',
    must: ["} from './oxeegen'"],
  },
  {
    file: 'packages/ai-provider/src/browser.ts',
    why: 'Oxeegen layer exported to renderers',
    must: ["} from './oxeegen'", 'isHiddenProvider', 'OXEEGEN_REGIONS', 'oxeegenDeckPageConcurrency', 'oxeegenDeckPageReferences', 'oxeegenLayerEnabled', 'oxeegenRoleSettings'],
  },
  {
    file: 'packages/ai-search/src/index.ts',
    why: 'Brave runs first for the Oxeegen search entry',
    must: ["braveKey: o.braveKey ?? ''", 'await braveWebSearch(o.braveKey, q, max)', 'await braveImageSearch(o.braveKey, q, max)'],
  },
  {
    file: 'packages/ai-search/src/search-tools.ts',
    why: 'Oxeegen search entry routes to Brave',
    must: ["braveKey: settings.search!.providers.oxeegen?.apiKey ?? ''", "provider === 'oxeegen' && r.method === 'brave'"],
  },
  {
    file: 'packages/ai-search/src/gsk.ts',
    why: 'no Genspark sign-in or Genspark CLI key',
    must: ["if (oxeegenLayerEnabled()) return ''"],
  },
  {
    file: 'apps/shell/src/preload/index.ts',
    why: 'Genspark sign-in provider not offered',
    must: ['AI_PROVIDERS.filter((meta) => !isHiddenProvider(meta.id))'],
  },
  {
    file: 'apps/shell/src/renderer/src/SettingsModal.tsx',
    why: 'no Account page, region buttons, no cloud-tools switch, Brave hint',
    must: ["initialSettingsSection(target?.section ?? 'account')", 'setSection(initialSettingsSection(target.section))', 'visibleSettingsSections(SECTIONS)', 'id="set-ai-region"', 'id={`set-ai-${cap}-region`}', '{!oxeegenLayerEnabled() && (', '? OXEEGEN_SEARCH_HINT', '? OXEEGEN_CHAT_HINT', "{provider !== 'oxeegen' && ("],
  },
  {
    file: 'apps/shell/src/renderer/src/TabBar.tsx',
    why: 'light / dark button beside the window buttons',
    must: ["import { OxeeThemeButton } from './oxee-theme-button'", '<OxeeThemeButton />', '<div className="tab-bar-caption-spacer" />'],
  },
  {
    file: 'apps/shell/src/main/title-bar-overlay.ts',
    why: 'the window buttons sit on the colour of the tab strip (--tabstrip-bg)',
    must: ["color: '#1f2020'", "color: '#f5f5f5'"],
  },
  {
    file: 'apps/shell/src/renderer/src/tabbar.css',
    why: 'the light / dark button is styled as a top bar button',
    must: ['--tabstrip-bg: #f5f5f5;', '--tabstrip-bg: #1f2020;', '.tab-theme-btn {\n  margin', '.tab-theme-btn,\n.tab-app-menu-btn {', '.tab-theme-btn:hover,'],
  },
  {
    file: 'apps/shell/src/renderer/src/SettingsModal.tsx',
    why: 'the media test uses the chat key when its own is blank',
    must: ['config: oxeegenMediaOf({ ...settings, media })?.providers[id] ?? mediaConfigOf(id),'],
  },
  {
    file: 'apps/shell/src/renderer/src/Onboarding.tsx',
    why: 'no GenTeam/credits slide, no analytics notice on first run',
    must: ['const SLIDES: readonly Slide[] = brandOnboardingSlides(['],
  },
  {
    file: 'apps/shell/src/main/file-index/decider.ts',
    why: "no Perplexity integration tag naming upstream's app (0.14.953)",
    must: ["if (!oxeegenLayerEnabled() && new URL(url).hostname.toLowerCase() === 'api.perplexity.ai') {"],
  },
  {
    file: 'apps/shell/src/renderer/src/SettingsModal.tsx',
    why: 'no analytics switch in General',
    // the guard must wrap the analytics field and nothing else: in 0.14.953 a merge slid
    // upstream's new Stay-on-Home switch inside it (and broke the JSX)
    must: [
      '{/* OxeeOffice brand hook: no analytics to switch off (PRIVACY.md), so no switch */}',
      `{!oxeegenLayerEnabled() && (
                <div className="set-field">
                  <div className="set-field-text">
                    <div className="set-field-stack">
                      <div className="set-field-label">{t('setAnalytics')}</div>`,
    ],
  },
  {
    file: 'apps/shell/src/renderer/src/Home.tsx',
    why: 'sidebar button is Settings, not Genspark sign-in',
    must: ['const settingsOnly = oxeegenLayerEnabled()', '<SettingsGlyph />'],
  },
  {
    file: 'apps/shell/src/renderer/src/KbAskPanel.tsx',
    why: 'Ask AI on Home shows no Genspark sign-in line',
    must: ["{gskEmail === null && provider === 'genspark' && !oxeegenLayerEnabled() && ("],
  },
  {
    file: 'apps/shell/src/renderer/src/KbAskPanel.tsx',
    why: 'no stale "conversation is not saved" notice (threads are kept since 0.12.29)',
    must: ['{messages.length > 0 && !oxeegenLayerEnabled() && ('],
  },
  {
    file: 'apps/shell/tests/privacy-doc.test.ts',
    why: 'privacy test asserts the no-analytics statement',
    must: ['sends no usage analytics'],
  },
  // ── Voice control on Oxeegen (apps/shell/src/shared/oxeegen-voice.ts) ──
  {
    file: 'apps/shell/src/shared/voice-models.ts',
    why: 'voice control never picks Genspark: speech on Oxeegen, commands on the picker model',
    must: ['const oxeegen = oxeegenVoiceChoice(settings)\n  if (oxeegen) return oxeegen', "if (provider === 'genspark' || provider === 'oxeegen') {"],
  },
  {
    file: 'apps/shell/src/main/voice/voice-control.ts',
    why: 'every speech request goes through the Oxeegen endpoint; upstream falls back to its own service',
    must: [
      'await recognizeWith(speechModels(voiceModels()), pcm, stream, said)',
      'const settings = speechModels(voiceModels(), text)',
      "const settings = speechModels(chosen, 'Test.')",
      'if (!oxeegenCanSpeak(voiceModels(), text, getUiLang())) return text',
      "if (gap === 'sign-in' && oxeegenLayerEnabled()) {",
      'Boolean(oxeegenConfig()?.apiKey?.trim())',
    ],
  },
  {
    file: 'apps/shell/src/main/voice/voice-control.ts',
    why: "upstream's Chinese vocabulary hint turns French speech into Chinese",
    must: ['oxeegenLayerEnabled() ? OXEEGEN_ASR_PROMPT : asrPrompt(getUiLang())'],
  },
  {
    file: 'apps/shell/src/main/voice/voice-control.ts',
    why: 'the one-word "is that a stop?" check answers within its 3 s: no reasoning, whatever level is picked',
    must: [
      'const target = oneWord ? oxeegenOneWord(mainModel()!) : mainModel()!',
      'ask: (request, signal) => fastRound(voiceModels(), request, signal, true)',
    ],
  },
  {
    file: 'apps/shell/src/main/voice/voice-asr.ts',
    why: 'silence and noise ("you", ".") are not commands',
    must: ['if (!text || isOxeegenAsrJunk(text)) return'],
  },
  {
    file: 'apps/shell/src/renderer/src/voice/voice.ts',
    why: "the computer's own voice reads a reply in its language",
    must: ['? replyLang(text, document.documentElement.lang)'],
  },
  {
    file: 'apps/shell/src/renderer/src/voice/VoiceModelsSettings.tsx',
    why: 'Oxeegen offered for speech, Genspark not',
    must: [
      'oxeegenVoiceProviders(block) ??',
      "(provider === 'genspark' || provider === 'oxeegen') && (",
      // not s[`${block}Genspark`]: the renamer turns that key into one that does not exist
      '{ asr: s.asrGenspark, tts: s.ttsGenspark, fast: s.fastGenspark }[block]',
    ],
  },
  {
    file: 'apps/shell/src/renderer/src/voice/i18n/strings-voice-ui.ts',
    why: 'no Genspark sign-in wording in voice control',
    must: ['oxeegenVoiceUi(dicts[lang] ?? dicts.en, lang)'],
  },
  {
    file: 'apps/shell/src/renderer/src/voice/shell-entry.tsx',
    why: 'the switch says where speech goes',
    must: ["oxeegenVoiceDesc(lang) ?? t('setVoiceControlDesc')"],
  },
  {
    file: 'apps/shell/src/renderer/src/SettingsModal.tsx',
    why: 'the Voice page is a page of its own, outside the analytics guard (a merge put it inside in 0.15.259)',
    must: ["{section === 'voice' && <VoiceSettingsSection t={t} languages={LANG_OPTIONS} />}"],
  },
  {
    file: 'apps/shell/src/renderer/src/voice/shell-entry.tsx',
    why: 'no page for recording a voice of your own: only Genspark makes one',
    must: ['{!oxeegenLayerEnabled() && <VoiceOwnVoiceSettings'],
  },
  {
    file: 'apps/shell/src/main/voice/voice-control.ts',
    why: 'speech requests go out one at a time, the piece heard first ahead of the others: the service mixes simultaneous ones',
    must: [
      'return onPart({ audio: await oxeegenSpeechTurn(spoken) })',
      'the piece heard first takes its turn first\n    await null',
    ],
  },
  // ── Narrated video and short film on Oxeegen (packages/ai-search/src/oxeegen-speech.ts) ──
  {
    file: 'packages/ai-search/src/index.ts',
    why: 'narration on Oxeegen',
    must: ["export * from './oxeegen-speech'"],
  },
  {
    file: 'apps/slides/src/main/narration-ipc.ts',
    why: 'scripts are voiced by Oxeegen, without a sign-in and without a voice of your own',
    must: [
      'const speech = speechService(aiSettingsPath, getUiLang)',
      "ipcMain.handle('slides:narration-available', () => speech.ready())",
      "if (oxeegenLayerEnabled()) return 'unavailable'",
      "if (!speech.ready()) return { slides: null, voiced: 0, error: 'signin' }",
      'await speech.voices()',
    ],
    mustNot: ['hasGskAuth(', 'gskSpeech(', 'gskSpeechVoices('],
  },
  {
    file: 'apps/slides/src/main/film-ipc.ts',
    why: 'film lines are spoken by Oxeegen',
    must: ['const speech = speechService(aiSettingsPath)', 'await speech.speak('],
    mustNot: ['hasGskAuth(', 'gskSpeech('],
  },
  {
    file: 'apps/slides/src/main/slides-main.ts',
    why: 'narration reads the key from the AI settings',
    must: ['registerNarrationIpc(ipcMain, sessionTxn, AI_SETTINGS_PATH)'],
  },
  {
    file: 'apps/slides/src/renderer/components/VoicePicker.tsx',
    why: "the bundled clips are of upstream's voices",
    must: ['oxeegenLayerEnabled() ? undefined : clips['],
  },
  {
    file: 'apps/slides/src/renderer/i18n/strings.ts',
    why: 'no Genspark sign-in or credits wording for videos',
    must: ['const narrationStrings = withOxeegenNarration(upstreamNarrationStrings)'],
  },
  {
    file: 'packages/cli/src/commands/slides.ts',
    why: '`slides narrate` voices with Oxeegen',
    must: ['const speech = oxeegenLayerEnabled()\n    ? speechService(() => aiSettingsPath(ctx.env))', 'gskSynth(speech.speak, ('],
  },
  {
    file: 'packages/pipelines/src/slides/guides/narration.md',
    why: 'the guide agents read names the languages the voices speak',
    must: ['The voices speak English, French, Spanish, Italian,'],
  },
  {
    file: 'apps/shell/native/build-win.mjs',
    why: "the desktop helper compiles without the .NET 4.8 targeting pack",
    must: ["join(framework, 'WPF', name)"],
  },
  // ── Reasoning levels for Oxee models (packages/ai-provider/src/oxee-effort.ts) ──
  {
    file: 'packages/ai-provider/src/thinking-effort.ts',
    why: 'Oxee models in the effort table and their request fields',
    must: ["| 'oxeegen' // OxeeOffice brand hook", 'const oxee = oxeegenThinkingShape(model)', 'const oxee = oxeegenThinkingBody(config)'],
  },
  {
    file: 'packages/ai-provider/src/browser.ts',
    why: 'effort helpers for the composer chip and Settings',
    must: ['oxeegenEffortLevel,', "} from './oxee-effort'"],
  },
  {
    file: 'packages/ui/src/AiModelPicker.tsx',
    why: 'reasoning level chip next to the model',
    must: ["import { OxeeEffortChip } from './oxee-effort-chip'", '<OxeeEffortChip'],
  },
  {
    file: 'apps/docs/src/renderer/styles.css',
    why: 'the File button keeps its own label colour (it was grey on blue)',
    must: ['.ribbon-tab:not(.ribbon-tab-file) {', '.ribbon-tab:not(.ribbon-tab-file):hover {'],
  },
  {
    file: 'apps/shell/src/renderer/src/SettingsModal.tsx',
    why: 'Oxee reasoning levels in Settings > AI Model',
    must: ['<OxeegenEffortField', "{thinkingLevels.length > 0 && provider !== 'oxeegen' ? ("],
  },
  {
    file: 'apps/shell/src/renderer/src/SettingsModal.tsx',
    why: 'no account card in the Settings sidebar (no sign-in in OxeeOffice)',
    must: ['{/* OxeeOffice brand hook: no account, so no account card'],
  },
  // ── Oxee mark in the editors (packages/ui/src/oxee-mark.tsx); the model picker is upstream's ──
  {
    file: 'packages/ui/src/index.ts',
    why: 'Oxee mark exported',
    must: ["export { OXEE_MARK_DATA_URI, OxeeMark } from './oxee-mark'"],
  },
  ...[
    // 0.14.953: Docs re-exports the shared mark from packages/ui
    'packages/ui/src/GensparkPanel.tsx',
    'apps/sheets/src/renderer/ribbon-icons.tsx',
    'apps/slides/src/renderer/components/icons.tsx',
    'apps/pdf/src/renderer/ai/AiPanel.tsx',
    'apps/markdown/src/renderer/ai/AiPanel.tsx',
    'apps/html/src/renderer/ai/AiPanel.tsx',
  ].map((file) => ({ file, why: 'Oxee mark in place of the Genspark mark', must: ['if (oxeegenLayerEnabled()) return <OxeeMark size={size} />'] })),
  ...[
    ['apps/docs/src/renderer/ai/AiPanel.tsx', 'settingsRef.current', 'streamText({\n        transport: writerTransportRef.current!'],
    ['apps/markdown/src/renderer/ai/AiPanel.tsx', 'settingsRef.current!', 'streamText({\n        transport: writerTransportRef.current!'],
    ['apps/html/src/renderer/ai/AiPanel.tsx', 'settingsRef.current!', 'streamPage({\n        transport: writerTransportRef.current!'],
  ].map(([file, settings, call]) => ({
    file,
    why: 'writer runs with reasoning off',
    must: [`oxeegenRoleSettings(${settings}, 'writer') ?? ${settings}`, call],
  })),
  {
    file: 'apps/slides/src/renderer/ai/AiPanel.tsx',
    why: 'style/outline with reasoning; pages (and their repairs), picture picks and layout check with reasoning off; pages see earlier pages',
    must: [
      "import { referenceBlock } from './oxee-deck-references'",
      'pageConcurrency: () => oxeegenDeckPageConcurrency(settingsRef.current)',
      'pageReferences: () => oxeegenDeckPageReferences(settingsRef.current)',
      'referenceBlock(args.references) + // OxeeOffice brand hook',
      'pageUser.slice(0, sharedChars) +',
      "const worker = oxeegenRoleSettings(settingsRef.current, 'deckPages')",
      'builtSpecs.set(page.marker, specJson) // OxeeOffice brand hook',
      'return spec ? { ...res, spec } : res',
      'runLlmAttempt(worker, sys, user, 120000, args.signal, cap, opts)',
      "oxeegenRoleSettings(settingsRef.current, 'layoutCheck') ?? settingsRef.current",
      'const transport = createElectronTransport(qcSettings)',
      'settingsSupportVision(qcSettings())',
      "const picker = oxeegenRoleSettings(settingsRef.current, 'imagePick')",
    ],
  },
  {
    file: 'apps/markdown/src/renderer/styles.css',
    why: 'wider Markdown page',
    must: ['/* OxeeOffice brand hook: 860px squeezed tables into tall, narrow cells.', 'max-width: var(--md-page-width, 90%);'],
  },
  // upstream tests updated to assert what ships
  {
    file: 'apps/shell/tests/updater.test.ts',
    why: 'tests follow the updater hooks',
    must: [`'https://github.com/${REPO}/releases/latest'`, "vi.mock('../src/main/oxee-mac-update'"],
  },
  {
    file: 'apps/shell/tests/settings-integrations.test.ts',
    why: 'test follows the skill-install hook',
    must: [`'npx skills add ${REPO}'`],
  },
]

/** Fork-owned files the hooks import; a merge must never lose them. */
const FORK_FILES = [
  'packages/ai-provider/src/oxeegen.ts',
  'packages/ai-provider/tests/oxeegen.test.ts',
  'packages/agent-core/tests/oxee-compaction-purpose.test.ts',
  'apps/slides/tests/oxee-page-concurrency.test.ts',
  'apps/slides/src/renderer/ai/oxee-deck-references.ts',
  'packages/ai-search/src/brave.ts',
  'packages/ai-search/tests/oxeegen-search.test.ts',
  'apps/shell/src/renderer/src/oxeegen-settings.tsx',
  'apps/shell/src/renderer/src/oxee-theme-button.tsx',
  'apps/shell/tests/oxee-theme-button.test.ts',
  'packages/ui/src/oxee-mark.tsx',
  'packages/ai-provider/src/oxee-effort.ts',
  'packages/ui/src/oxee-effort-chip.tsx',
  'packages/ai-provider/src/oxeegen-voices.ts',
  'packages/ai-search/src/oxeegen-speech.ts',
  'packages/ai-search/tests/oxeegen-speech.test.ts',
  'apps/slides/src/renderer/i18n/narration/oxeegen-narration.ts',
  'apps/shell/src/shared/oxeegen-voice.ts',
  'apps/shell/src/renderer/src/voice/i18n/oxeegen-voice-ui.ts',
  'apps/shell/tests/oxeegen-voice.test.ts',
  'apps/shell/src/renderer/src/oxee-help/index.ts',
  ...['ai-models', 'home-screen', 'install', 'settings-integrations'].flatMap((t) => ['en', 'fr'].map((l) => `apps/shell/src/renderer/src/oxee-help/${t}.${l}.md`)),
  'brand/scripts/make-help-figures.mjs',
  'brand/scripts/help-extra-figures.ts',
  'apps/shell/electron-builder.brand.cjs',
  'apps/shell/src/main/oxee-mac-update.ts',
  'brand/scripts/mac-notarize-dmg.cjs',
  'brand/assets/build/icon.icns',
  'brand/assets/build/icon-mac.png',
]

const problems = []
for (const f of FORK_FILES) {
  try { readFileSync(join(ROOT, f)) } catch { problems.push(`${f}: fork-owned file missing`) }
}
for (const h of HOOKS) {
  let text
  try {
    text = readFileSync(join(ROOT, h.file), 'utf8')
  } catch {
    problems.push(`${h.file}: file missing (${h.why})`)
    continue
  }
  for (const s of h.must) if (!text.includes(s)) problems.push(`${h.file}: lost hook (${h.why}) — expected ${s}`)
  for (const s of h.mustNot ?? []) if (text.includes(s)) problems.push(`${h.file}: upstream code is back (${h.why}) — found ${s}`)
}

// New upstream references to its own repository inside string literals of
// shipped source. Comments (issue links like genspark-ai/genoffice#135) are fine.
const literalRef = new RegExp(`['"\`][^'"\`\\n]*${UPSTREAM.replace('/', '\\/')}`)
function* sources(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'out' || e.name === 'dist' || e.name === 'tests' || e.name === '__tests__') continue
    const p = join(dir, e.name)
    if (e.isDirectory()) yield* sources(p)
    else if (/\.(ts|tsx)$/.test(e.name) && !/\.(test|spec)\.tsx?$/.test(e.name)) yield p
  }
}
for (const top of ['apps', 'packages']) {
  for (const p of sources(join(ROOT, top))) {
    const lines = readFileSync(p, 'utf8').split('\n')
    lines.forEach((line, i) => {
      // block-comment lines (JSDoc ` * "Selection only" (genspark-ai/genoffice#3161)`) are comments too
      if (/^\s*(\/\*|\*)/.test(line)) return
      const code = line.replace(/\/\/.*$/, '')
      if (literalRef.test(code)) problems.push(`${relative(ROOT, p).split(sep).join('/')}:${i + 1}: new reference to ${UPSTREAM}`)
    })
  }
}

if (problems.length) {
  console.error('check-hooks: brand hooks missing or new upstream references:')
  for (const p of problems) console.error('  ' + p)
  console.error('Re-apply the hook (brand/README.md lists each one) or add a new one.')
  process.exit(1)
}
console.log(`check-hooks: ok (${HOOKS.length} hooks, no stray ${UPSTREAM} references)`)
