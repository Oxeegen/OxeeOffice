import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** The light / dark button of the top bar (fork-owned: oxee-theme-button.tsx). */
async function render(dark: boolean, lang: string): Promise<string> {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: dark }) })
  const { OxeeThemeButton } = await import('../src/renderer/src/oxee-theme-button')
  const { LocaleProvider } = await import('../src/renderer/src/locale')
  return renderToStaticMarkup(
    createElement(LocaleProvider, { initial: lang as never }, createElement(OxeeThemeButton)),
  )
}

describe('top bar light / dark button', () => {
  beforeEach(() => vi.resetModules())
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('names the mode a press leads to, in English, French and any other language', async () => {
    vi.stubEnv('OXEEGEN_LAYER', '1')
    expect(await render(false, 'en')).toContain('aria-label="Switch to dark mode"')
    expect(await render(true, 'en')).toContain('aria-label="Switch to light mode"')
    expect(await render(false, 'fr')).toContain('aria-label="Passer en mode sombre"')
    expect(await render(true, 'zh')).toContain('aria-label="主题: 浅色"')
  })

  it('is not there without the Oxeegen layer', async () => {
    expect(await render(false, 'en')).toBe('')
  })
})
