/**
 * OxeeOffice — light / dark switch at the right end of the top bar, beside the
 * window's own buttons (fork-owned file, hooked into TabBar.tsx).
 *
 * It sets the same preference as Settings > General > Theme, so every open tab
 * follows. On "System" it leaves System for the opposite of what is showing;
 * Settings is where System is chosen again.
 */

import { useSyncExternalStore } from 'react'
import { oxeegenLayerEnabled } from '@genoffice/ai-provider/browser'
import { useI18n } from './locale'

/** The main process sets the theme for the whole app, so this query answers for all three choices. */
const DARK = '(prefers-color-scheme: dark)'

function subscribe(changed: () => void): () => void {
  const query = window.matchMedia(DARK)
  query.addEventListener('change', changed)
  return () => query.removeEventListener('change', changed)
}

const TIPS: Record<string, { dark: string; light: string }> = {
  en: { dark: 'Switch to dark mode', light: 'Switch to light mode' },
  fr: { dark: 'Passer en mode sombre', light: 'Passer en mode clair' },
}

const showsDark = (): boolean => window.matchMedia(DARK).matches

export function OxeeThemeButton() {
  return oxeegenLayerEnabled() ? <ThemeButton /> : null
}

function ThemeButton() {
  const { lang, t } = useI18n()
  const dark = useSyncExternalStore(subscribe, showsDark, showsDark)
  const next = dark ? 'light' : 'dark'
  const tip = TIPS[lang]?.[next] ?? `${t('theme')}: ${t(dark ? 'themeLight' : 'themeDark')}`
  return (
    <button
      className="tab-theme-btn"
      title={tip}
      aria-label={tip}
      onClick={() => void window.aiOffice.setTheme(next)}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M12 2.5v2.25M12 19.25v2.25M2.5 12h2.25M19.25 12h2.25M5.28 5.28l1.6 1.6M17.12 17.12l1.6 1.6M18.72 5.28l-1.6 1.6M6.88 17.12l-1.6 1.6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <path
            d="M20.5 14.2A8.75 8.75 0 0 1 9.8 3.5a8.75 8.75 0 1 0 10.7 10.7Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </button>
  )
}
