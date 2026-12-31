export type {
  AiCustomCompat,
  AiCustomEndpoint,
  AiCustomModelProfile,
  AiCustomProfile,
  AiCustomProtocol,
  AiChatRequest,
  AiChatResponse,
  AiMediaProviderConfig,
  AiMediaProviderId,
  AiMediaProviderMeta,
  AiMediaSettings,
  AiAnalysisProtocol,
  AiImageProtocol,
  AiSearchProviderId,
  AiSearchProviderMeta,
  AiSearchSettings,
  CodexModelCatalog,
  AiProviderConfig,
  AiProviderId,
  AiProviderMeta,
  AiSettings,
  AiStreamChunk,
  AiStreamRequest,
  AiTokenUsage,
  GenSparkAccountStatus,
  LegacyAiSettings,
} from './types'
export {
  AI_PROVIDERS,
  DEFAULT_MAX_OUTPUT_TOKENS,
  GENSPARK_LLM_BASE_URLS,
  MAX_MAX_OUTPUT_TOKENS,
  MIN_MAX_OUTPUT_TOKENS,
  activeProvider,
  clampMaxOutputTokens,
  cloudToolsEnabled,
  defaultAiSettings,
  maxOutputTokensOf,
  resolveAiSettings,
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
export { resolveProfileCredential } from './credential-env'
export type { EnvLookup } from './credential-env'
export {
  AI_MEDIA_PROVIDERS,
  GEMINI_MEDIA_BASE_URL,
  OPENAI_IMAGES_BASE_URL,
  activeMediaConfig,
  activeMediaProvider,
  defaultAiMediaSettings,
  getMediaProviderMeta,
  imageGenerationAvailable,
  mediaAnalysisAvailable,
  mediaConfigUsable,
  providerHasCapability,
  resolveAiMediaSettings,
  videoAnalysisAvailable,
} from './media'
export type { MediaCapability } from './media'
export {
  AI_SEARCH_PROVIDERS,
  activeSearchProvider,
  defaultAiSearchSettings,
  resolveAiSearchSettings,
} from './search-settings'
export {
  analyzeMediaWithProvider,
  generateImageWithProvider,
  sniffImageMime,
  testMediaProvider,
} from './media-protocols'
export type {
  AnalyzeMediaInput,
  ByokMediaProviderId,
  GenerateImageInput,
  MediaBlob,
} from './media-protocols'
export {
  AI_PROVIDER_ADAPTERS,
  getProviderAdapter,
  isUnsupportedImageInputError,
  modelLacksVision,
  normalizeBaseUrl,
} from './registry'
export type {
  AiProtocol,
  ProviderAdapter,
  ProviderCapabilities,
  ResolvedEndpoint,
} from './registry'
export { sanitizeAiSettings, sanitizeCliPath, validCliPath } from './ai-settings-guard'
export {
  isThinkingEffort,
  resolveThinkingEffort,
  thinkingShapeFor,
  THINKING_LEVELS,
  type ThinkingEffort,
  type ThinkingShape,
} from './thinking-effort'
// OxeeOffice brand hook: Oxee models' effort levels
export {
  OXEEGEN_DEFAULT_EFFORT,
  OXEEGEN_EFFORT_LABELS,
  OXEEGEN_EFFORT_LEVELS,
  oxeegenDefaultEffort,
  oxeegenEffortLevel,
  oxeegenThinkingBody,
  withOxeegenEffort,
} from './oxee-effort'
export { chatForProvider } from './chat'
export { setAiUserAgent, setGskAppId, setRescueFetch } from './fetch'
export { isAiNetworkError } from './network-error'
export { isAiOverloadedError } from './overload-error'
export { isAiRegionBlockedError } from './region-error'
export { parseOutputCapRejection } from './output-cap'
export { AiCreditsError, sseLines, streamForProvider } from './stream'
export type { StreamCallbacks } from './stream'
export {
  AI_CHAT_RESPONSE_TIMEOUT_MS,
  AI_CONNECT_TIMEOUT_MS,
  AI_IDLE_TIMEOUT_MS,
  AI_WATCHDOG_HEARTBEAT_MS,
  AI_WATCHDOG_MAX_TIMEOUT_MS,
  AiTimeoutError,
  createEndpointWatchdog,
  createStreamWatchdog,
} from './watchdog'
export type { StreamWatchdog } from './watchdog'
// OxeeOffice brand hook: the Oxeegen layer (fork-owned, see oxeegen.ts)
export {
  isHiddenProvider,
  migrateToOxeegen,
  OXEEGEN_CHAT_MODELS,
  OXEEGEN_DEFAULT_BASE_URL,
  OXEEGEN_DEFAULT_MODEL,
  OXEEGEN_REGIONS,
  OXEEGEN_DECK_PAGE_CONCURRENCY,
  OXEEGEN_IMAGE_MODEL,
  OXEEGEN_NO_THINKING_BODY,
  OXEEGEN_OPENAI_IMAGE_MODEL,
  OXEEGEN_OPENAI_IMAGE_QUALITY,
  oxeegenImageRequestFields,
  OXEEGEN_ROLES,
  OXEEGEN_VISION_MODELS,
  oxeegenDeckPageConcurrency,
  oxeegenDeckPageReferences,
  oxeegenLayerEnabled,
  oxeegenMediaOf,
  oxeegenRoleSettings,
  oxeegenRouteChatSettings,
  oxeegenRouteStreamRequest,
} from './oxeegen'
export {
  OXEEGEN_TTS_MODEL,
  OXEEGEN_VOICES,
  oxeegenSpeechTurn,
  oxeegenVoiceFor,
  replyLang,
  type OxeegenVoice,
} from './oxeegen-voices'
