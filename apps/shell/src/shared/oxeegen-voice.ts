/**
 * OxeeOffice — voice control on Oxeegen (fork-owned file).
 *
 * Upstream's voice control follows the Genspark sign-in for speech recognition,
 * spoken replies and the model that carries out a command. Here speech runs on
 * Oxeegen's own speech models, with the key and region set under AI Model, and
 * commands run on the model in the picker. A custom endpoint can still be
 * chosen for each of the three. Genspark is never offered and never contacted.
 *
 * Electron-free and shared by the main process and the windows; upstream files
 * reach it through hooks marked "OxeeOffice brand hook".
 */

import { OXEEGEN_DEFAULT_BASE_URL, oxeegenLayerEnabled } from '@genoffice/ai-provider/browser'
import type { VoiceModelChoice } from './voice-models'
import type { VoiceModelBlock, VoiceModelSettings } from './voice-shell-api'

/** English, French, Spanish, Italian, Portuguese and Hindi verified (2026-12-21); a clip takes 0.2-0.4 s. */
export const OXEEGEN_STT_MODEL = 'voxee-stt'
/** The larger voxee-tts answered HTTP 500 to every request on 2026-12-21. */
export const OXEEGEN_TTS_MODEL = 'voxee-tts-mini'

/**
 * Vocabulary for the recognizer. Upstream's hint is written in Chinese and turned
 * a French command into Chinese text; this one left French, Spanish, Italian and
 * Portuguese alone, and spells the product names.
 */
export const OXEEGEN_ASR_PROMPT =
  'Office commands: center, bold, italic, underline, font size, heading, paragraph, table, insert a row, delete a column, sum, cell, slide, text box, undo, Oxeegen, OxeeOffice.'

/** What runs each block, or null when the layer is off (upstream then decides). */
export function oxeegenVoiceChoice(settings: VoiceModelSettings): VoiceModelChoice | null {
  if (!oxeegenLayerEnabled()) return null
  return {
    asr: settings.asr.provider === 'custom' ? 'custom' : 'oxeegen',
    tts: settings.tts.provider === 'custom' ? 'custom' : 'oxeegen',
    fast: settings.fast.provider === 'custom' ? 'custom' : 'main',
  }
}

/** The providers offered in Settings for a block, or null when the layer is off. */
export function oxeegenVoiceProviders(
  block: VoiceModelBlock,
): ReadonlyArray<'oxeegen' | 'main' | 'custom'> | null {
  if (!oxeegenLayerEnabled()) return null
  return block === 'fast' ? ['main', 'custom'] : ['oxeegen', 'custom']
}

// ── Voices ──────────────────────────────────────────────────────────────────

/** Languages voxee-tts-mini reads well; German, Japanese and Chinese came out garbled. */
const VOICES: Readonly<Record<string, string>> = {
  en: 'af_heart',
  fr: 'ff_siwis',
  es: 'ef_dora',
  it: 'if_sara',
  pt: 'pf_dora',
  hi: 'hf_alpha',
}

const SCRIPTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/[\u3040-\u30ff]/, 'ja'],
  [/[\uac00-\ud7af]/, 'ko'],
  [/[\u4e00-\u9fff]/, 'zh'],
  [/[\u0900-\u097f]/, 'hi'],
  [/[\u0400-\u04ff]/, 'ru'],
  [/[\u0600-\u06ff]/, 'ar'],
  [/[\u0590-\u05ff]/, 'he'],
  [/[\u0e00-\u0e7f]/, 'th'],
]

const words = (list: string): ReadonlySet<string> => new Set(list.split(' '))
/** Small words that tell the Latin-script languages apart in one short sentence. */
const COMMON: ReadonlyArray<readonly [string, ReadonlySet<string>]> = [
  [
    'en',
    words(
      "the is are was and of to in it i i've your you now with this that has have there for on",
    ),
  ],
  [
    'fr',
    words(
      "le la les un une des du est sont et j'ai dans avec votre vos vous sur pour ce cette que il elle maintenant au aux pas",
    ),
  ],
  [
    'es',
    words('el la los las un una es está son y he en con su sus para que ahora del al se no hay'),
  ],
  [
    'it',
    words('il lo la i gli le un una è sono e ho nel nella con per che ora del della di si non'),
  ],
  [
    'pt',
    words('o a os as um uma é está são e em no na com para que agora do da seu sua não há foi'),
  ],
  [
    'de',
    words(
      'der die das ein eine ist sind und ich habe in im mit für dass jetzt den dem ihr nicht wurde auf',
    ),
  ],
]

/** The language a spoken reply is written in; `fallback` (the app's language) when it does not say. */
export function replyLang(text: string, fallback = 'en'): string {
  const script = SCRIPTS.find(([pattern]) => pattern.test(text))
  if (script) return script[1]
  const said =
    text
      .toLowerCase()
      .replace(/\u2019/g, "'")
      .match(/[\p{L}']+/gu) ?? []
  const scores = COMMON.map(
    ([lang, common]) => [lang, said.filter((word) => common.has(word)).length] as const,
  )
  const best = Math.max(...scores.map(([, score]) => score))
  const leaders = scores.filter(([, score]) => score === best).map(([lang]) => lang)
  const home = fallback.toLowerCase().split('-')[0]!
  if (best === 0) return home
  return leaders.includes(home) ? home : leaders[0]!
}

/** Whether Oxeegen has a voice for this reply; the computer's own voice reads the others. */
export function oxeegenCanSpeak(
  settings: VoiceModelSettings,
  text: string,
  uiLang: string,
): boolean {
  return oxeegenVoiceChoice(settings)?.tts !== 'oxeegen' || replyLang(text, uiLang) in VOICES
}

// ── Endpoints ───────────────────────────────────────────────────────────────

/**
 * The settings a speech request is made with: a block on Oxeegen becomes an
 * OpenAI-compatible endpoint holding the key from AI Model, which is never
 * written to the voice settings. Without a key they come back as they are, and
 * the readiness check reports the missing key before anything is sent.
 */
export function oxeegenSpeechSettings(
  settings: VoiceModelSettings,
  config: { apiKey?: string; baseUrl?: string } | undefined,
  reply = '',
  uiLang = 'en',
): VoiceModelSettings {
  const choice = oxeegenVoiceChoice(settings)
  const apiKey = config?.apiKey?.trim() ?? ''
  const baseUrl = config?.baseUrl?.trim().replace(/\/+$/, '') || OXEEGEN_DEFAULT_BASE_URL
  if (!choice || !apiKey) return settings
  return {
    ...settings,
    ...(choice.asr === 'oxeegen'
      ? { asr: { provider: 'custom', custom: { baseUrl, apiKey, model: OXEEGEN_STT_MODEL } } }
      : {}),
    ...(choice.tts === 'oxeegen'
      ? {
          tts: {
            provider: 'custom',
            custom: {
              baseUrl,
              apiKey,
              model: OXEEGEN_TTS_MODEL,
              voice: VOICES[replyLang(reply, uiLang)] ?? VOICES.en!,
            },
          },
        }
      : {}),
  }
}

/**
 * The model for the stop check: said mid-command, is it "stop"? One word, wanted within
 * 3 s while the command waits, so it does not reason, whatever level is picked.
 */
export function oxeegenOneWord<T extends { provider: string; config: object }>(target: T): T {
  if (!oxeegenLayerEnabled() || target.provider !== 'oxeegen') return target
  return { ...target, config: { ...target.config, oxeegenNoThinking: true } }
}

/** voxee-stt writes "you" for silence and "." for noise: neither is a command. */
const SILENCE = new Set(['', 'you', 'thankyou'])

export function isOxeegenAsrJunk(text: string): boolean {
  return oxeegenLayerEnabled() && SILENCE.has(text.replace(/[\s\p{P}]/gu, '').toLowerCase())
}
