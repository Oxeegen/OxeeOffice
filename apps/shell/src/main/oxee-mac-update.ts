/**
 * OxeeOffice: updates on a Mac build that is not signed with a Developer ID.
 *
 * Squirrel.Mac (electron-updater's MacUpdater) only installs an update whose
 * signature matches the running app's, so an ad-hoc signed build (released
 * before Oxeegen's Developer ID certificate was in the release job) can never
 * install one. Instead of offering "Update Now" and failing twice before the
 * download link appears, the update card opens on that link straight away.
 * A Developer ID build updates normally.
 */
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { app } from 'electron'

let cached: boolean | null = null

/** True on a packaged Mac app that is not signed with a Developer ID certificate. */
export function oxeeMacManualUpdate(): boolean {
  if (cached !== null) return cached
  cached = false
  if (process.platform !== 'darwin' || !app.isPackaged) return cached
  // <bundle>.app/Contents/MacOS/<exe>
  const bundle = path.resolve(path.dirname(process.execPath), '..', '..')
  const r = spawnSync('codesign', ['-dvv', bundle], { encoding: 'utf8', timeout: 10_000 })
  // codesign could not run: keep upstream's behaviour (try the update)
  if (r.error) return cached
  // codesign prints the signature details on stderr
  const details = `${r.stdout ?? ''}${r.stderr ?? ''}`
  cached = !/Authority=Developer ID Application/.test(details)
  return cached
}

const TEXT: Record<string, string> = {
  en: 'This Mac version installs updates by hand: download the new version, open it and drag OxeeOffice to Applications to replace this one.',
  fr: 'Sur Mac, cette version se met à jour à la main : téléchargez la nouvelle version, ouvrez-la et glissez OxeeOffice dans Applications pour remplacer celle-ci.',
}

/** The update card's text for that case (English for languages without one). */
export function oxeeMacManualText(lang: string): string {
  return TEXT[lang] ?? TEXT[lang.slice(0, 2)] ?? TEXT.en!
}
