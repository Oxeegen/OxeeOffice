/**
 * OxeeOffice — Slides narration and short films on Oxeegen (fork-owned file).
 *
 * Upstream voices a script with the Genspark CLI, behind a Genspark sign-in. Here the
 * same three questions (is there a voice service, which voices, speak this into a file)
 * are answered by Oxeegen's speech model with the key and region set under AI Model.
 * `narration-ipc.ts`, `film-ipc.ts` and the `slides narrate` command reach it through
 * hooks marked "OxeeOffice brand hook"; with the layer off they get upstream's functions.
 */

import { writeFile } from 'node:fs/promises'
import {
  OXEEGEN_DEFAULT_BASE_URL,
  OXEEGEN_TTS_MODEL,
  OXEEGEN_VOICES,
  oxeegenLayerEnabled,
  oxeegenSpeechTurn,
  oxeegenVoiceFor,
  replyLang,
} from '@genoffice/ai-provider'
import {
  gskSpeech,
  gskSpeechVoices,
  hasGskAuth,
  type GskSpeech,
  type GskSpeechOptions,
  type GskVoice,
} from './gsk'
import { readAiSettingsFile } from './media-tools'

export interface SpeechService {
  /** Whether a script can be voiced now */
  ready(): boolean
  voices(): Promise<GskVoice[]>
  /** Speaks `text` into an MP3 file */
  speak(options: GskSpeechOptions, signal?: AbortSignal): Promise<GskSpeech>
}

const TIMEOUT_MS = 60_000
/** Waits before a request the service was too busy for is sent again. */
const RETRY_AFTER_MS = [1000, 2000, 4000, 8000]
const BUSY = new Set([429, 502, 503, 504])

/** `[happy] ` and the like steer upstream's voice model; this one would read the word out. */
const TONE_TAG = /^\s*\[[a-z]+\]\s+/

/** What to say when Oxeegen has no voice for the language of a script. */
export function oxeegenNoVoice(lang: string, uiLang = 'en'): string {
  const french = uiLang.toLowerCase().startsWith('fr')
  let name = lang
  try {
    name = new Intl.DisplayNames([french ? 'fr' : 'en'], { type: 'language' }).of(lang) ?? lang
  } catch {
    // not a language code: named as it was given
  }
  return french
    ? `Oxeegen n\u2019a pas encore de voix pour cette langue (${name}). Les voix parlent anglais, fran\u00e7ais, espagnol, italien, portugais et hindi.`
    : `Oxeegen has no voice for ${name} yet. Its voices speak English, French, Spanish, Italian, Portuguese and Hindi.`
}

const pause = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new Error('aborted'))
    const onAbort = (): void => {
      clearTimeout(timer)
      reject(new Error('aborted'))
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal?.addEventListener('abort', onAbort, { once: true })
  })

async function failure(response: Response): Promise<Error> {
  const body = (await response.json().catch(() => null)) as {
    detail?: unknown
    error?: { message?: unknown }
  } | null
  const detail = body?.error?.message ?? body?.detail
  return new Error(
    typeof detail === 'string' && detail ? detail : `Speech failed (HTTP ${response.status}).`,
  )
}

/** The voice service for the settings stored at `settingsPath`. */
export function speechService(
  settingsPath: () => string,
  uiLang: () => string = () => 'en',
): SpeechService {
  if (!oxeegenLayerEnabled())
    return { ready: hasGskAuth, voices: () => gskSpeechVoices(), speak: gskSpeech }
  const account = (): { apiKey: string; baseUrl: string } => {
    const config = readAiSettingsFile(settingsPath()).providers.oxeegen
    return {
      apiKey: config?.apiKey?.trim() ?? '',
      baseUrl: config?.baseUrl?.trim().replace(/\/+$/, '') || OXEEGEN_DEFAULT_BASE_URL,
    }
  }
  const request = async (
    text: string,
    voice: string,
    speed: number | undefined,
    signal?: AbortSignal,
  ): Promise<Uint8Array> => {
    const { apiKey, baseUrl } = account()
    if (!apiKey) throw new Error('Oxeegen API key missing')
    for (let tried = 0; ; tried++) {
      signal?.throwIfAborted()
      const limit = AbortSignal.timeout(TIMEOUT_MS)
      const response = await fetch(`${baseUrl}/audio/speech`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: OXEEGEN_TTS_MODEL,
          input: text,
          voice,
          response_format: 'mp3',
          ...(speed && speed !== 1 ? { speed } : {}),
        }),
        signal: signal ? AbortSignal.any([signal, limit]) : limit,
      })
      if (response.ok) {
        const audio = new Uint8Array(await response.arrayBuffer())
        if (!audio.byteLength) throw new Error('Speech sent no audio.')
        return audio
      }
      const wait = RETRY_AFTER_MS[tried]
      if (!BUSY.has(response.status) || wait === undefined) throw await failure(response)
      void response.body?.cancel()
      await pause(wait, signal)
    }
  }
  return {
    ready: () => account().apiKey !== '',
    voices: async () =>
      OXEEGEN_VOICES.map(({ id, name, gender, language }) => ({
        id,
        name,
        gender,
        language,
        scenario: '',
      })),
    speak: async (options, signal) => {
      const text = options.text.replace(TONE_TAG, '').trim()
      const lang = options.language?.trim() || replyLang(text)
      const voice = oxeegenVoiceFor(lang, options.voice)
      if (!voice) throw new Error(oxeegenNoVoice(lang, uiLang()))
      const audio = await oxeegenSpeechTurn(() => request(text, voice, options.speed, signal))
      await writeFile(options.outputPath, audio)
      return { path: options.outputPath, durationMs: null }
    },
  }
}
