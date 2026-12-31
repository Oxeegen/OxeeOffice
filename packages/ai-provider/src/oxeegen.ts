/**
 * OxeeOffice — the Oxeegen AI layer.
 *
 * Fork-owned file: upstream never has it, so merges never conflict here.
 * Upstream files reach it through small hooks marked "OxeeOffice brand hook"
 * (listed in brand/README.md, verified by brand/scripts/check-hooks.mjs).
 *
 * Oxeegen replaces upstream's Genspark sign-in provider as the default for
 * chat, image/video analysis and web search. It is deliberately an ordinary
 * own-key provider: upstream's generic path then handles the settings fields,
 * key checks, the Test button and error messages, and every Genspark-specific
 * branch (`provider === 'genspark'`) simply never runs — stored `genspark`
 * selections are migrated to `oxeegen` when settings are read.
 */

import type {
  AiMediaProviderMeta,
  AiMediaSettings,
  AiProviderConfig,
  AiProviderId,
  AiProviderMeta,
  AiSearchProviderMeta,
  AiSearchSettings,
  AiSettings,
  LegacyAiSettings,
} from './types'
import type { ProviderAdapter, ResolvedEndpoint } from './registry'

/**
 * The layer is off under upstream's own test runner, so upstream's suites
 * keep asserting upstream's defaults and merges never touch their test files.
 * tests/oxeegen.test.ts sets OXEEGEN_LAYER=1 to test what OxeeOffice ships.
 */
export function oxeegenLayerEnabled(): boolean {
  // Read `process` through a computed name. Bundlers pattern-match the
  // spelling process.env and rewrite `globalThis.process?.env` into
  // `globalThis.process.env`, which throws in a sandboxed preload (no
  // globalThis.process) and took the whole shell preload down.
  const proc = (globalThis as Record<string, unknown>)['proc' + 'ess'] as
    | { env?: Record<string, string | undefined> }
    | undefined
  const env = proc && typeof proc === 'object' ? proc.env : undefined
  if (env?.OXEEGEN_LAYER === '1') return true
  return !env?.VITEST
}

// ── Endpoints and models ────────────────────────────────────────────────────

/** Region endpoints offered as one-click choices next to the base URL field. */
export const OXEEGEN_REGIONS = [
  { id: 'us', label: 'US', baseUrl: 'https://inference-02.oxeegen.com/v1' },
  { id: 'eu', label: 'EU', baseUrl: 'https://inference-04.oxeegen.com/v1' },
] as const

export const OXEEGEN_DEFAULT_BASE_URL: string = OXEEGEN_REGIONS[0].baseUrl

/** Chat models offered in the pickers, largest first. */
export const OXEEGEN_CHAT_MODELS = ['Oxee-max', 'Oxee-pro', 'Oxee-flash', 'Oxee-instant']
export const OXEEGEN_DEFAULT_MODEL = 'Oxee-max'

/** Models that read images and video: all of them (Max verified 2026-09-16). */
export const OXEEGEN_VISION_MODELS = ['Oxee-max', 'Oxee-pro', 'Oxee-flash', 'Oxee-instant']
export const OXEEGEN_DEFAULT_VISION_MODEL = 'Oxee-pro'

// ── Tiers ───────────────────────────────────────────────────────────────────

export type OxeegenRole =
  | 'deckPages'
  | 'layoutCheck'
  | 'imagePick'
  | 'writer'
  | 'proofing'
  | 'compaction'

/**
 * How each step calls Oxeegen. Every step uses the model in the picker; steps
 * that carry out a plan already made turn reasoning off (Slides page specs,
 * the Slides layout check and picture picks, the Docs / Markdown / HTML
 * writers, and the Docs one-shot proofing requests: grammar check and
 * synonyms). A slide spec
 * took 2-5 s with reasoning off against 50-99 s with it on, still valid JSON
 * (2026-09-16). The summary written when a long chat is compacted runs on
 * Instant. Planning (chat agent, Slides style and outline, HTML brief) keeps
 * reasoning on.
 */
export const OXEEGEN_ROLES: Record<OxeegenRole, { model?: string; noThinking?: true }> = {
  deckPages: { noThinking: true },
  layoutCheck: { noThinking: true },
  imagePick: { noThinking: true },
  writer: { noThinking: true },
  proofing: { noThinking: true },
  compaction: { model: 'Oxee-instant' },
}

/** vLLM chat-template switch that turns reasoning off on Oxee models (others ignored it). */
export const OXEEGEN_NO_THINKING_BODY = { chat_template_kwargs: { enable_thinking: false } }

/**
 * Slides pages are written one at a time (upstream: 2 in parallel), each seeing
 * the pages already written, so the deck keeps one look.
 */
export const OXEEGEN_DECK_PAGE_CONCURRENCY = 1

type SettingsWithModels = { provider: string; providers: { [id: string]: { model: string } | undefined } }

/** A copy of the settings for the step, or null when Oxeegen is not the provider. */
export function oxeegenRoleSettings<S extends SettingsWithModels>(settings: S, role: OxeegenRole): S | null {
  if (!oxeegenLayerEnabled() || settings.provider !== 'oxeegen') return null
  const config = settings.providers.oxeegen
  if (!config) return null
  const { model, noThinking } = OXEEGEN_ROLES[role]
  return {
    ...settings,
    providers: {
      ...settings.providers,
      oxeegen: { ...config, ...(model ? { model } : {}), ...(noThinking ? { oxeegenNoThinking: true } : {}) },
    },
  }
}

/** Slides page-generation concurrency, or undefined to keep upstream's. */
export function oxeegenDeckPageConcurrency(settings: { provider: string }): number | undefined {
  return oxeegenLayerEnabled() && settings.provider === 'oxeegen' ? OXEEGEN_DECK_PAGE_CONCURRENCY : undefined
}

/** Whether each Slides page request carries the specs of the pages before it. */
export function oxeegenDeckPageReferences(settings: { provider: string }): boolean {
  return oxeegenLayerEnabled() && settings.provider === 'oxeegen'
}

/** Main-process `ai:chat` routing (Docs grammar check, synonyms): reasoning off. */
export function oxeegenRouteChatSettings<S extends SettingsWithModels>(settings: S): S {
  return oxeegenRoleSettings(settings, 'proofing') ?? settings
}

/** Main-process `ai:stream` routing: compaction summaries go to Instant. */
export function oxeegenRouteStreamRequest<R extends { purpose?: string; settings: SettingsWithModels }>(request: R): R {
  if (request.purpose !== 'compaction') return request
  const settings = oxeegenRoleSettings(request.settings, 'compaction')
  return settings ? { ...request, settings } : request
}

// ── Chat ────────────────────────────────────────────────────────────────────

export const OXEEGEN_PROVIDER: AiProviderMeta = {
  id: 'oxeegen',
  label: 'Oxeegen',
  models: OXEEGEN_CHAT_MODELS,
  defaultModel: OXEEGEN_DEFAULT_MODEL,
  keyPlaceholder: 'Oxeegen API key',
}

/** Upstream's sign-in provider: kept in the catalogue so old ids still resolve, never offered. */
export function isHiddenProvider(id: string): boolean {
  return oxeegenLayerEnabled() && id === 'genspark'
}

/** Chat catalogue with Oxeegen first. */
export function withOxeegenProviders(list: AiProviderMeta[]): AiProviderMeta[] {
  return oxeegenLayerEnabled() ? [OXEEGEN_PROVIDER, ...list] : list
}

/**
 * Oxeegen's models are tuned server-side (vLLM generation config: sampling,
 * reasoning, output length). Upstream sends a hard-coded `temperature: 0.3` and
 * a `max_tokens` cap (the Max output tokens setting, 16,384 for Slides pages)
 * on every OpenAI-compatible request; for Oxeegen those overrides caused
 * problems (Oxeegen, 2026-09-16), so neither is sent. No reasoning parameter
 * was ever sent. Requests carry only model, messages, tools and stream.
 */
function oxeegenEndpoint(config: AiProviderConfig): ResolvedEndpoint {
  return {
    protocol: 'openai-compatible',
    baseUrl: config.baseUrl?.trim() || OXEEGEN_DEFAULT_BASE_URL,
    omitTemperature: true,
    omitMaxTokens: true,
    ...(config.oxeegenNoThinking === true ? { bodyExtras: OXEEGEN_NO_THINKING_BODY } : {}),
  }
}

/**
 * Adds the Oxeegen adapter. The Genspark adapter is also pointed at Oxeegen:
 * nothing should reach it after migration, but if a stray `genspark` id ever
 * does, it must not send the user's data to Genspark's proxy.
 */
export function withOxeegenAdapters(
  adapters: Record<Exclude<AiProviderId, 'oxeegen'>, ProviderAdapter>,
): Record<AiProviderId, ProviderAdapter> {
  if (!oxeegenLayerEnabled()) return adapters as Record<AiProviderId, ProviderAdapter>
  return {
    ...adapters,
    genspark: { ...adapters.genspark, capabilities: { auth: 'api-key', vision: true }, resolveEndpoint: oxeegenEndpoint },
    oxeegen: {
      meta: OXEEGEN_PROVIDER,
      capabilities: { auth: 'api-key', vision: true },
      resolveEndpoint: oxeegenEndpoint,
    },
  }
}

/** Upstream falls back to `genspark` for any unusable selection; OxeeOffice falls back to Oxeegen. */
export function oxeegenFallback(id: AiProviderId): AiProviderId {
  return oxeegenLayerEnabled() && id === 'genspark' ? 'oxeegen' : id
}

export function withOxeegenDefaults(settings: AiSettings): AiSettings {
  if (!oxeegenLayerEnabled()) return settings
  return {
    ...settings,
    provider: 'oxeegen',
    providers: {
      ...settings.providers,
      oxeegen: { apiKey: '', model: OXEEGEN_DEFAULT_MODEL, baseUrl: OXEEGEN_DEFAULT_BASE_URL },
    },
  }
}

// ── Media (images, image / video analysis) ──────────────────────────────────

/**
 * Oxeegen's own image model, the default since 0.15.1296 (Fred, 2026-12-31). Served on the
 * chat endpoint as the OpenAI Images API: /images/generations and /images/edits (one or
 * several source pictures). Measured that day on the US server: 2.5-3.5 s a picture, 5-6 s
 * an edit; requests sent together wait their turn (~2 s each) and are not mixed up.
 * `/models` does not list it.
 */
export const OXEEGEN_IMAGE_MODEL = 'Oxee-image'

/** Unlike gpt-image it draws the exact shape asked for. */
const OXEEGEN_IMAGE_SIZES: Record<string, string> = {
  '1:1': '1024x1024',
  '16:9': '1536x864',
  '3:2': '1536x1024',
  '4:3': '1472x1104',
  '9:16': '864x1536',
  '2:3': '1024x1536',
  '3:4': '1104x1472',
}

export const OXEEGEN_MEDIA_PROVIDER: AiMediaProviderMeta = {
  id: 'oxeegen',
  label: 'Oxeegen',
  description:
    'Oxee-image makes and edits pictures; Oxee models read images and video. Leave the key blank to use the one from AI Model',
  keyPlaceholder: 'Same key as AI Model',
  defaultBaseUrl: OXEEGEN_DEFAULT_BASE_URL,
  imageProtocol: 'openai-images',
  imageModels: [OXEEGEN_IMAGE_MODEL],
  defaultImageModel: OXEEGEN_IMAGE_MODEL,
  analysisProtocol: 'openai-chat',
  analysisModels: OXEEGEN_VISION_MODELS,
  defaultAnalysisModel: OXEEGEN_DEFAULT_VISION_MODEL,
  videoAnalysis: true,
}

/** Media catalogue: Oxeegen first, the Genspark sign-in entry removed. */
export function withOxeegenMedia(list: AiMediaProviderMeta[]): AiMediaProviderMeta[] {
  if (!oxeegenLayerEnabled()) return list
  return [OXEEGEN_MEDIA_PROVIDER, ...list.filter((m) => m.id !== 'genspark').map(withFlareImages)]
}

/**
 * The media settings in effect: an Oxeegen entry without a key of its own runs on the key
 * from AI Model and that key's region, so one pasted key covers chat, pictures and analysis.
 */
export function oxeegenMediaOf(settings: Pick<AiSettings, 'media'>): AiMediaSettings | undefined {
  const media = settings.media
  if (!oxeegenLayerEnabled() || !media || text(media.providers.oxeegen?.apiKey)) return media
  const chat = (settings as Partial<AiSettings>).providers?.oxeegen
  const apiKey = text(chat?.apiKey)
  if (!apiKey) return media
  return {
    ...media,
    providers: {
      ...media.providers,
      oxeegen: {
        ...media.providers.oxeegen,
        apiKey,
        baseUrl: text(chat?.baseUrl) || OXEEGEN_DEFAULT_BASE_URL,
      },
    },
  }
}

// ── Images ──────────────────────────────────────────────────────────────────

/**
 * With OpenAI picked for images, gpt-image-2.5-flare ("fast, high-quality
 * everyday image generation") replaces gpt-image-2 in the list and in
 * saved settings. Every gpt-image request asks for medium quality instead of
 * OpenAI's `auto`. Measured on a 1536x1024 photo (2026-09-16): Flare 9.6 s at
 * medium (8.3 s at low), gpt-image-2 at auto 15.3 s.
 */
export const OXEEGEN_OPENAI_IMAGE_MODEL = 'gpt-image-2.5-flare'
export const OXEEGEN_OPENAI_IMAGE_QUALITY = 'medium'
const REPLACED_OPENAI_IMAGE_MODEL = 'gpt-image-2'

function withFlareImages(meta: AiMediaProviderMeta): AiMediaProviderMeta {
  if (meta.id !== 'openai') return meta
  return {
    ...meta,
    imageModels: [OXEEGEN_OPENAI_IMAGE_MODEL, ...meta.imageModels.filter((m) => m !== REPLACED_OPENAI_IMAGE_MODEL)],
    defaultImageModel: OXEEGEN_OPENAI_IMAGE_MODEL,
  }
}

/**
 * Extra Images API fields for a generation or edit request. Oxee-image answers in WebP
 * unless told otherwise, which Slides cannot place and older Office versions cannot show:
 * JPEG, then. Its PNGs are uncompressed (3 MB at 1024x1024), so PNG is asked for only with a
 * transparent background, which the server does not cut out yet (2026-12-31: opaque).
 */
export function oxeegenImageRequestFields(
  provider: string,
  model: string,
  transparent = false,
): Record<string, string> {
  if (!oxeegenLayerEnabled()) return {}
  if (provider === 'oxeegen')
    return transparent
      ? { background: 'transparent', output_format: 'png' }
      : { output_format: 'jpeg' }
  return provider === 'openai' && /^gpt-image/i.test(model.trim())
    ? { quality: OXEEGEN_OPENAI_IMAGE_QUALITY }
    : {}
}

/**
 * The `size` of an Oxee-image request, or undefined to leave upstream's. Without one the
 * server draws 2048x2048; an edit without one keeps the proportions of its source picture.
 */
export function oxeegenImageSize(
  provider: string,
  aspectRatio: string | undefined,
  editing: boolean,
): { size: string | undefined } | undefined {
  if (!oxeegenLayerEnabled() || provider !== 'oxeegen') return undefined
  const size = aspectRatio ? OXEEGEN_IMAGE_SIZES[aspectRatio] : undefined
  return { size: size ?? (editing ? undefined : OXEEGEN_IMAGE_SIZES['1:1']) }
}

export function withOxeegenMediaDefaults(media: AiMediaSettings): AiMediaSettings {
  if (!oxeegenLayerEnabled()) return media
  return {
    ...media,
    imageProvider: 'oxeegen',
    analysisProvider: 'oxeegen',
    videoAnalysisProvider: 'oxeegen',
    providers: {
      ...media.providers,
      oxeegen: {
        apiKey: '',
        imageModel: OXEEGEN_IMAGE_MODEL,
        analysisModel: OXEEGEN_DEFAULT_VISION_MODEL,
        baseUrl: OXEEGEN_DEFAULT_BASE_URL,
      },
    },
  }
}

// ── Search (Brave, behind the Oxeegen entry) ────────────────────────────────

/**
 * For now the Oxeegen search entry is backed by the Brave Search API: its key
 * field takes a Brave key (Oxeegen's decision, 2026-09-16), until Oxeegen
 * serves search itself.
 */
export const OXEEGEN_SEARCH_PROVIDER: AiSearchProviderMeta = {
  id: 'oxeegen',
  label: 'Oxeegen',
  keyPlaceholder: 'Brave Search API key',
  imageSearch: true,
}

export function withOxeegenSearch(list: AiSearchProviderMeta[]): AiSearchProviderMeta[] {
  if (!oxeegenLayerEnabled()) return list
  return [OXEEGEN_SEARCH_PROVIDER, ...list.filter((m) => m.id !== 'genspark')]
}

export function withOxeegenSearchDefaults(search: AiSearchSettings): AiSearchSettings {
  if (!oxeegenLayerEnabled()) return search
  return { provider: 'oxeegen', providers: { ...search.providers, oxeegen: { apiKey: '' } } }
}

// ── Migration of stored settings ────────────────────────────────────────────

type StoredSettings = Partial<AiSettings> & LegacyAiSettings

/**
 * Moves stored Genspark selections onto Oxeegen before upstream resolves the
 * file. Pure; returns the input unchanged when there is nothing to migrate.
 *
 * - OxeeOffice ≤ 0.9.431 kept the Oxeegen chat config under `genspark`
 *   (key, base URL, Oxee model): it is copied to `oxeegen` unless that already
 *   holds a key.
 * - Media and search selections of `genspark` meant "the sign-in", which does
 *   not exist here: they all go to Oxeegen.
 * - Empty Oxeegen base URLs are filled with the default region, so the field
 *   is never blank in Settings.
 * - A saved OpenAI image model of gpt-image-2 becomes gpt-image-2.5-flare.
 * - Files from before Oxee-image (their Oxeegen media entry names no image model) that still
 *   hold the old image default, OpenAI Flare, move to Oxee-image when there is an Oxeegen
 *   key. Saving writes the model name, so picking OpenAI again afterwards stays.
 */
/** A plain object (not null, not an array): the only shape the migration edits. */
function isPlainObject(value: unknown): value is Record<string, any> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

/** A trimmed string, or '' for anything else a hand-edited or corrupted file may hold. */
function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function migrateToOxeegen<T extends StoredSettings>(stored: T): T {
  if (!oxeegenLayerEnabled() || !isPlainObject(stored)) return stored
  const out: Record<string, any> = { ...stored }

  if (!out.provider || out.provider === 'genspark') out.provider = 'oxeegen'

  if (isPlainObject(out.providers)) {
    const providers: Record<string, any> = { ...out.providers }
    const legacy = isPlainObject(providers.genspark) ? providers.genspark : undefined
    const current = isPlainObject(providers.oxeegen) ? providers.oxeegen : undefined
    if (legacy && text(legacy.apiKey) && !text(current?.apiKey)) {
      providers.oxeegen = {
        apiKey: text(legacy.apiKey),
        model: /^oxee-/i.test(text(legacy.model)) ? text(legacy.model) : OXEEGEN_DEFAULT_MODEL,
        baseUrl: text(legacy.baseUrl) || OXEEGEN_DEFAULT_BASE_URL,
      }
    }
    if (isPlainObject(providers.oxeegen) && !text(providers.oxeegen.baseUrl)) {
      providers.oxeegen = { ...providers.oxeegen, baseUrl: OXEEGEN_DEFAULT_BASE_URL }
    }
    out.providers = providers
  }

  if (isPlainObject(out.media)) {
    const media: Record<string, any> = { ...out.media }
    if (media.imageProvider === 'genspark') media.imageProvider = 'oxeegen'
    if (media.analysisProvider === 'genspark') media.analysisProvider = 'oxeegen'
    if (media.videoAnalysisProvider === 'genspark') media.videoAnalysisProvider = 'oxeegen'
    if (isPlainObject(media.providers)) {
      const mediaProviders: Record<string, any> = { ...media.providers }
      const oxee = mediaProviders.oxeegen
      const beforeOxeeImage = !text(isPlainObject(oxee) ? oxee.imageModel : undefined)
      if (isPlainObject(oxee)) {
        mediaProviders.oxeegen = {
          ...oxee,
          imageModel: text(oxee.imageModel) || OXEEGEN_IMAGE_MODEL,
          baseUrl: text(oxee.baseUrl) || OXEEGEN_DEFAULT_BASE_URL,
        }
      }
      const openai = mediaProviders.openai
      const openaiModel = text(isPlainObject(openai) ? openai.imageModel : undefined)
      const hasKey =
        !!text(isPlainObject(oxee) ? oxee.apiKey : undefined) ||
        !!text(isPlainObject(out.providers) ? out.providers.oxeegen?.apiKey : undefined)
      if (
        media.imageProvider === 'openai' &&
        beforeOxeeImage &&
        hasKey &&
        ['', REPLACED_OPENAI_IMAGE_MODEL, OXEEGEN_OPENAI_IMAGE_MODEL].includes(openaiModel)
      ) {
        media.imageProvider = 'oxeegen'
      }
      if (isPlainObject(openai) && text(openai.imageModel) === REPLACED_OPENAI_IMAGE_MODEL) {
        mediaProviders.openai = { ...openai, imageModel: OXEEGEN_OPENAI_IMAGE_MODEL }
      }
      media.providers = mediaProviders
    }
    out.media = media
  }

  if (isPlainObject(out.search) && out.search.provider === 'genspark') {
    out.search = { ...out.search, provider: 'oxeegen' }
  }

  return out as T
}
