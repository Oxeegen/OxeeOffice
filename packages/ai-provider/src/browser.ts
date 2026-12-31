/** Browser-safe settings surface. Keep Node-backed transports out of renderer bundles. */
export type {
  AiCustomCompat,
  AiCustomEndpoint,
  AiCustomModelProfile,
  AiCustomProfile,
  AiCustomProtocol,
  AiProviderConfig,
  AiProviderId,
  AiProviderMeta,
  AiSettings,
  CodexModelCatalog,
} from './types'
export {
  AI_PROVIDERS,
  activeProvider,
  cloudToolsEnabled,
  DEFAULT_MAX_OUTPUT_TOKENS,
  MAX_MAX_OUTPUT_TOKENS,
  MIN_MAX_OUTPUT_TOKENS,
  clampMaxOutputTokens,
} from './providers'
export {
  activeCustomEndpoint,
  customEndpointLabel,
  newCustomEndpointId,
  removeCustomEndpoint,
  resolveCustomEndpoints,
  selectCustomEndpoint,
  upsertCustomEndpoint,
} from './custom-endpoints'
export {
  AI_CUSTOM_PROTOCOLS,
  declaredModelProfile,
  normalizeCustomProfile,
  resolveCustomProfile,
} from './custom-profile'
export type { ResolvedCustomProfile } from './custom-profile'
export { isOpenAiChatModel, liveModelList } from './live-models'
export { AI_WATCHDOG_MAX_TIMEOUT_MS } from './watchdog'
export {
  endpointSupportsVision,
  getProviderAdapter,
  isUnsupportedImageInputError,
  modelLacksVision,
} from './registry'
export { thinkingShapeFor, type ThinkingEffort, type ThinkingShape } from './thinking-effort'
// OxeeOffice brand hook: Oxee models' effort levels (composer chip, Settings)
export {
  OXEEGEN_EFFORT_LABELS,
  OXEEGEN_EFFORT_LEVELS,
  oxeegenEffortLevel,
  withOxeegenEffort,
} from './oxee-effort'
export {
  AI_MEDIA_PROVIDERS,
  activeMediaConfig,
  imageGenerationAvailable,
  mediaAnalysisAvailable,
} from './media'
export { AI_SEARCH_PROVIDERS } from './search-settings'
// OxeeOffice brand hook: the Oxeegen layer, browser-safe parts
export {
  isHiddenProvider,
  OXEEGEN_DEFAULT_BASE_URL,
  OXEEGEN_REGIONS,
  oxeegenDeckPageConcurrency,
  oxeegenDeckPageReferences,
  oxeegenLayerEnabled,
  oxeegenMediaOf,
  oxeegenRoleSettings,
} from './oxeegen'
export {
  OXEEGEN_TTS_MODEL,
  OXEEGEN_VOICES,
  oxeegenSpeechTurn,
  oxeegenVoiceFor,
  replyLang,
  type OxeegenVoice,
} from './oxeegen-voices'
