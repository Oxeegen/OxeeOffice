/**
 * OxeeOffice — Oxeegen's voices (fork-owned file).
 *
 * What voxee-tts-mini can read, and in whose voice: shared by voice control's
 * spoken replies, Slides narration and the command line, so a language is
 * supported everywhere or nowhere. Electron-free and browser-safe.
 */

/** The larger voxee-tts answered HTTP 500 to every request on 2026-12-21 and 2026-12-31. */
export const OXEEGEN_TTS_MODEL = 'voxee-tts-mini'

export interface OxeegenVoice {
  id: string
  name: string
  gender: 'Female' | 'Male'
  /** Its language as upstream's voice list names it */
  language: string
  /** The same as a primary language code */
  lang: string
}

const voice = (
  id: string,
  name: string,
  gender: OxeegenVoice['gender'],
  language: string,
  lang: string,
): OxeegenVoice => ({ id, name, gender, language, lang })

/**
 * The voices offered, a language's default first. Each was written back word for word
 * by voxee-stt on 2026-12-31. German came out accented with wrong words, Japanese
 * unintelligible, and Chinese is refused by the service: none of them is offered.
 */
export const OXEEGEN_VOICES: readonly OxeegenVoice[] = [
  voice('af_heart', 'Heart', 'Female', 'English', 'en'),
  voice('af_bella', 'Bella', 'Female', 'English', 'en'),
  voice('af_sarah', 'Sarah', 'Female', 'English', 'en'),
  voice('am_michael', 'Michael', 'Male', 'English', 'en'),
  voice('am_fenrir', 'Fenrir', 'Male', 'English', 'en'),
  voice('bf_emma', 'Emma (British)', 'Female', 'English', 'en'),
  voice('bm_george', 'George (British)', 'Male', 'English', 'en'),
  voice('ff_siwis', 'Siwis', 'Female', 'French', 'fr'),
  voice('ef_dora', 'Dora', 'Female', 'Spanish', 'es'),
  voice('em_alex', 'Alex', 'Male', 'Spanish', 'es'),
  voice('if_sara', 'Sara', 'Female', 'Italian', 'it'),
  voice('im_nicola', 'Nicola', 'Male', 'Italian', 'it'),
  voice('pf_dora', 'Dora', 'Female', 'Brazilian Portuguese', 'pt'),
  voice('pm_alex', 'Alex', 'Male', 'Brazilian Portuguese', 'pt'),
  voice('hf_alpha', 'Alpha', 'Female', 'Hindi', 'hi'),
  voice('hm_omega', 'Omega', 'Male', 'Hindi', 'hi'),
]

/**
 * The voice that reads `lang`: the one chosen when it speaks that language, otherwise
 * that language's own, of the same gender where there is one. A voice reads text in
 * another language as if it were its own, which cannot be understood. Null when Oxeegen
 * has no voice for the language.
 */
export function oxeegenVoiceFor(lang: string, chosen = ''): string | null {
  const code = lang.toLowerCase().split('-')[0]!
  const own = OXEEGEN_VOICES.filter((v) => v.lang === code)
  if (own.some((v) => v.id === chosen)) return chosen
  const gender = OXEEGEN_VOICES.find((v) => v.id === chosen)?.gender
  return (own.find((v) => v.gender === gender) ?? own[0])?.id ?? null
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

/** The language a text to be spoken is written in; `fallback` (the app's language) when it does not say. */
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

// ── One request at a time ───────────────────────────────────────────────────

const TURNS = Symbol.for('oxeeoffice.speech.turns')

/**
 * Runs `run` once every speech request before it has ended. The service mixes the audio
 * of requests it answers together: three sent at once came back with words of one another
 * in 3 tries of 3, two at once and one after the other did not (2026-12-31). The queue
 * hangs off globalThis because the shell and the editors it hosts are separate bundles
 * in one process.
 */
export function oxeegenSpeechTurn<T>(run: () => Promise<T>): Promise<T> {
  const holder = globalThis as unknown as Record<symbol, Promise<unknown> | undefined>
  const turn = (holder[TURNS] ?? Promise.resolve()).then(run)
  holder[TURNS] = turn.catch(() => undefined)
  return turn
}
