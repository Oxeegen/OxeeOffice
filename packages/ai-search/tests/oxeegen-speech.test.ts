// OxeeOffice — narration on Oxeegen's voices (fork-owned). The Oxeegen layer is
// switched on for this file only.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

type Search = typeof import('../src/index')
type Provider = typeof import('@genoffice/ai-provider')
let search: Search
let provider: Provider
let dir: string

beforeAll(async () => {
  vi.stubEnv('OXEEGEN_LAYER', '1')
  vi.resetModules()
  provider = await import('@genoffice/ai-provider')
  search = await import('../src/index')
})

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'oxee-speech-'))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  rmSync(dir, { recursive: true, force: true })
})

afterAll(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

interface Sent {
  url: string
  headers: Record<string, string>
  body: Record<string, unknown>
}

function answers(reply: (n: number) => Response | Promise<Response>): Sent[] {
  const sent: Sent[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: URL | string, init: RequestInit) => {
      sent.push({
        url: String(url),
        headers: init.headers as Record<string, string>,
        body: JSON.parse(String(init.body)) as Record<string, unknown>,
      })
      return reply(sent.length)
    }),
  )
  return sent
}

const mp3 = (): Response => new Response(new Uint8Array([255, 243, 132, 196]))

function service(apiKey = 'test-key', baseUrl = 'https://inference-04.oxeegen.com/v1/') {
  const file = join(dir, 'ai-settings.json')
  writeFileSync(
    file,
    JSON.stringify({
      provider: 'oxeegen',
      providers: { oxeegen: { apiKey, baseUrl, model: 'Oxee-max' } },
    }),
  )
  return search.speechService(() => file, () => 'fr')
}

const out = (name = 'a.mp3'): string => join(dir, name)

describe('narration on Oxeegen', () => {
  it('is ready with the key from AI Model, never with a sign-in', () => {
    expect(service('').ready()).toBe(false)
    expect(service('test-key').ready()).toBe(true)
  })

  it('lists its own voices, each with a language it can read', async () => {
    const voices = await service().voices()
    expect(voices.map((v) => v.id)).toContain('ff_siwis')
    expect(new Set(voices.map((v) => v.language))).toEqual(
      new Set(['English', 'French', 'Spanish', 'Italian', 'Brazilian Portuguese', 'Hindi']),
    )
  })

  it('sends the sentence to the region set, without the tone mark, and writes the MP3', async () => {
    const sent = answers(mp3)
    await service().speak({
      text: '[happy] Sales are up.',
      outputPath: out(),
      voice: 'am_michael',
      language: 'en-US',
      speed: 1.25,
    })
    expect(sent).toHaveLength(1)
    expect(sent[0]!.url).toBe('https://inference-04.oxeegen.com/v1/audio/speech')
    expect(sent[0]!.headers.Authorization).toBe('Bearer test-key')
    expect(sent[0]!.body).toEqual({
      model: 'voxee-tts-mini',
      input: 'Sales are up.',
      voice: 'am_michael',
      response_format: 'mp3',
      speed: 1.25,
    })
    expect(readFileSync(out()).byteLength).toBe(4)
  })

  it('reads a language in a voice that speaks it, whichever voice is picked', async () => {
    const sent = answers(mp3)
    const { speak } = service()
    await speak({ text: 'Las ventas suben.', outputPath: out(), voice: 'am_michael', language: 'es' })
    await speak({ text: 'Les ventes sont en hausse.', outputPath: out(), voice: 'am_michael' })
    await speak({ text: 'Sales are up.', outputPath: out() })
    expect(sent.map((s) => s.body.voice)).toEqual(['em_alex', 'ff_siwis', 'af_heart'])
  })

  it('refuses a language it has no voice for, in the language of the app, before sending', async () => {
    const sent = answers(mp3)
    await expect(
      service().speak({ text: '売上が増えました。', outputPath: out(), language: 'ja' }),
    ).rejects.toThrow(/japonais/)
    expect(sent).toHaveLength(0)
    expect(search.oxeegenNoVoice('de')).toMatch(/no voice for German yet/)
  })

  it('sends one request at a time, and goes on after one that failed', async () => {
    let open = 0
    let most = 0
    answers(async (n) => {
      most = Math.max(most, ++open)
      await new Promise((resolve) => setTimeout(resolve, 5))
      open--
      return n === 2 ? new Response('{"detail":"bad"}', { status: 400 }) : mp3()
    })
    const { speak } = service()
    const said = await Promise.allSettled(
      ['One.', 'Two.', 'Three.', 'Four.'].map((text, i) =>
        speak({ text, outputPath: out(`${i}.mp3`), language: 'en' }),
      ),
    )
    expect(most).toBe(1)
    expect(said.map((s) => s.status)).toEqual(['fulfilled', 'rejected', 'fulfilled', 'fulfilled'])
  })

  it('waits and asks again when the service is busy, then says why it gave up', async () => {
    vi.useFakeTimers()
    let sent = answers((n) => (n < 3 ? new Response('', { status: 503 }) : mp3()))
    const ok = service().speak({ text: 'One.', outputPath: out(), language: 'en' })
    await vi.advanceTimersByTimeAsync(3000)
    await ok
    expect(sent).toHaveLength(3)
    sent = answers(() => new Response('', { status: 503 }))
    const failed = expect(
      service().speak({ text: 'One.', outputPath: out(), language: 'en' }),
    ).rejects.toThrow('HTTP 503')
    await vi.advanceTimersByTimeAsync(15000)
    await failed
    expect(sent).toHaveLength(5)
  })

  it('stops when it is cancelled', async () => {
    const sent = answers(() => new Response('', { status: 503 }))
    const abort = new AbortController()
    const run = service().speak({ text: 'One.', outputPath: out(), language: 'en' }, abort.signal)
    setTimeout(() => abort.abort(), 10)
    await expect(run).rejects.toThrow()
    expect(sent).toHaveLength(1)
  })
})

describe('oxeegenVoiceFor', () => {
  it('keeps the voice picked, or the gender, or gives the default of the language', () => {
    expect(provider.oxeegenVoiceFor('en', 'bf_emma')).toBe('bf_emma')
    expect(provider.oxeegenVoiceFor('it', 'bm_george')).toBe('im_nicola')
    expect(provider.oxeegenVoiceFor('fr', 'bm_george')).toBe('ff_siwis')
    expect(provider.oxeegenVoiceFor('pt-BR')).toBe('pf_dora')
    expect(provider.oxeegenVoiceFor('zh')).toBeNull()
  })
})
