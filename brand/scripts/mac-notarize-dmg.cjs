// electron-builder afterAllArtifactBuild (OxeeOffice): notarize and staple
// each dmg. electron-builder already notarized the .app inside it; stapling the
// dmg too lets the first open pass Gatekeeper without a network round trip.
//
// Credentials: the App Store Connect API key the release job writes out
// (APPLE_API_KEY = path to the .p8, APPLE_API_KEY_ID, APPLE_API_ISSUER).
// Upstream's build/notarize-dmg.js takes an Apple ID or a keychain profile
// instead, which Oxeegen does not use.
const { execFileSync } = require('node:child_process')

exports.notarizeDmgs = function notarizeDmgs(result) {
  if (process.platform !== 'darwin') return []
  const { APPLE_API_KEY, APPLE_API_KEY_ID, APPLE_API_ISSUER } = process.env
  if (!APPLE_API_KEY || !APPLE_API_KEY_ID || !APPLE_API_ISSUER) {
    console.warn('[mac-notarize-dmg] no App Store Connect API key in the environment: dmg left un-notarized')
    return []
  }
  const creds = ['--key', APPLE_API_KEY, '--key-id', APPLE_API_KEY_ID, '--issuer', APPLE_API_ISSUER]
  for (const file of result.artifactPaths.filter((p) => p.endsWith('.dmg'))) {
    execFileSync('xcrun', ['notarytool', 'submit', file, ...creds, '--wait'], { stdio: 'inherit' })
    execFileSync('xcrun', ['stapler', 'staple', file], { stdio: 'inherit' })
  }
  return []
}
