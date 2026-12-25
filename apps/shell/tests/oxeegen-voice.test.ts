/** Voice control as OxeeOffice ships it; upstream's voice tests run with the layer off. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanTranscript } from '../src/main/voice/voice-asr'
import { oxeegenVoiceDesc } from '../src/renderer/src/voice/i18n/oxeegen-voice-ui'
import { voiceUiStrings } from '../src/renderer/src/voice/i18n/strings-voice-ui'
import {
  oxeegenCanSpeak,
  oxeegenOneWord,
  oxeegenSpeechSettings,
  oxeegenVoiceProviders,
  replyLang,
} from '../src/shared/oxeegen-voice'
import { chosenVoiceModels, sanitizeVoiceModels, voiceModelGaps } from '../src/shared/voice-models'

const blank = sanitizeVoiceModels(null)
const key = { apiKey: 'test-key', baseUrl: 'https://inference-04.oxeegen.com/v1/' }
const account = (signedIn: boolean, mainModel = 'Oxee-max') => ({
  signedIn,
  speechSignedIn: signedIn,
  mainModel,
  mainNeedsSignIn: false,
})

beforeEach(() => {
  process.env.OXEEGEN_LAYER = '1'
})
afterEach(() => {
  delete process.env.OXEEGEN_LAYER
})

describe('voice control on Oxeegen', () => {
  it('never chooses Genspark, whatever is stored or signed in', () => {
    const stored = sanitizeVoiceModels({
      asr: { provider: 'genspark' },
      tts: { provider: 'genspark' },
      fast: { provider: 'genspark' },
    })
    for (const settings of [blank, stored]) {
      for (const signedIn of [true, false]) {
        expect(chosenVoiceModels(settings, signedIn)).toEqual({
          asr: 'oxeegen',
          tts: 'oxeegen',
          fast: 'main',
        })
      }
    }
    expect(oxeegenVoiceProviders('asr')).toEqual(['oxeegen', 'custom'])
    expect(oxeegenVoiceProviders('fast')).toEqual(['main', 'custom'])
  })

  it('sends speech to the region and key under AI Model', () => {
    const resolved = oxeegenSpeechSettings(blank, key, 'I made the title bold.')
    expect(resolved.asr).toEqual({
      provider: 'custom',
      custom: {
        baseUrl: 'https://inference-04.oxeegen.com/v1',
        apiKey: 'test-key',
        model: 'voxee-stt',
      },
    })
    expect(resolved.tts.custom).toMatchObject({ model: 'voxee-tts-mini', voice: 'af_heart' })
    // resolved for the request only: the stored settings hold no key
    expect(JSON.stringify(blank)).not.toContain('test-key')
  })

  it('falls back to the default region, never to another service', () => {
    const resolved = oxeegenSpeechSettings(blank, { apiKey: 'test-key', baseUrl: '' })
    expect(resolved.asr.custom.baseUrl).toBe('https://inference-02.oxeegen.com/v1')
    expect(chosenVoiceModels(resolved, true)).toMatchObject({ asr: 'custom', tts: 'custom' })
  })

  it('keeps a custom endpoint the user filled in', () => {
    const own = sanitizeVoiceModels({
      asr: { provider: 'custom', custom: { baseUrl: 'http://127.0.0.1:8000/v1', model: 'mine' } },
    })
    expect(oxeegenSpeechSettings(own, key).asr).toEqual(own.asr)
  })

  it('without a key both speech blocks report it and nothing is resolved', () => {
    expect(voiceModelGaps(blank, account(false))).toEqual({ asr: 'sign-in', tts: 'sign-in' })
    expect(voiceModelGaps(blank, account(true))).toEqual({})
    expect(oxeegenSpeechSettings(blank, { apiKey: ' ' })).toBe(blank)
  })

  it('reads a reply in its own language', () => {
    expect(replyLang('I made the title bold.', 'fr')).toBe('en')
    expect(replyLang('Le titre est maintenant en gras.', 'en')).toBe('fr')
    expect(replyLang('La colonne septembre est maintenant en rouge.', 'en')).toBe('fr')
    expect(replyLang('He puesto el título en negrita.', 'en')).toBe('es')
    expect(replyLang('Ho messo il titolo in grassetto.', 'en')).toBe('it')
    expect(replyLang('Coloquei o título em negrito.', 'en')).toBe('pt')
    expect(replyLang('Ich habe die Überschrift fett gemacht.', 'en')).toBe('de')
    expect(replyLang('タイトルを太字にしました。')).toBe('ja')
    expect(replyLang('标题已加粗。')).toBe('zh')
    expect(replyLang('Done.', 'fr-FR')).toBe('fr')
    expect(oxeegenSpeechSettings(blank, key, 'Le titre est en gras.').tts.custom.voice).toBe(
      'ff_siwis',
    )
  })

  it('leaves languages without an Oxeegen voice to the computer', () => {
    expect(oxeegenCanSpeak(blank, 'Le titre est en gras.', 'fr')).toBe(true)
    expect(oxeegenCanSpeak(blank, 'Ich habe die Überschrift fett gemacht.', 'de')).toBe(false)
    expect(oxeegenCanSpeak(blank, '标题已加粗。', 'zh')).toBe(false)
    const own = sanitizeVoiceModels({ tts: { provider: 'custom' } })
    expect(oxeegenCanSpeak(own, '标题已加粗。', 'zh')).toBe(true)
  })

  it('drops what the recognizer writes for silence and noise', () => {
    for (const noise of ['you', ' You. ', '.', 'Thank you.'])
      expect(cleanTranscript(noise)).toBe('')
    expect(cleanTranscript('Undo that.')).toBe('Undo that.')
    expect(cleanTranscript('Stop.')).toBe('Stop.')
  })

  it('answers the stop check without reasoning, on Oxeegen only', () => {
    const picked = { provider: 'oxeegen', config: { model: 'Oxee-pro', apiKey: 'test-key' } }
    expect(oxeegenOneWord(picked)).toEqual({
      provider: 'oxeegen',
      config: { model: 'Oxee-pro', apiKey: 'test-key', oxeegenNoThinking: true },
    })
    expect(picked.config).not.toHaveProperty('oxeegenNoThinking')
    const other = { provider: 'anthropic', config: { model: 'claude-sonnet-5-6' } }
    expect(oxeegenOneWord(other)).toBe(other)
  })

  it('asks for a key, not for a Genspark sign-in', () => {
    for (const lang of ['en', 'fr', 'de', 'zh'] as const) {
      const shown = voiceUiStrings(lang)
      for (const name of ['fastNotReady', 'asrNotReady', 'ttsNotReady', 'signedOut'] as const) {
        expect(shown[name], `${lang} ${name}`).not.toContain('Genspark')
      }
      expect(shown.asrNotReady).toContain(shown.title)
      expect(oxeegenVoiceDesc(lang)).not.toMatch(/Genspark|GenOffice/)
    }
  })
})
