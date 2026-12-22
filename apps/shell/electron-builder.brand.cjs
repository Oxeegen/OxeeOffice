/**
 * OxeeOffice electron-builder configuration.
 *
 * Wraps upstream's electron-builder.cjs instead of editing it, so upstream
 * packaging changes (new extraResources, sidecars, signing) arrive on merge
 * untouched. Only identity, the update feed and artifact names are replaced.
 * Values come from brand/config/brand.config.json.
 *
 * Use through brand/scripts/dist.mjs (which applies brand assets and builds
 * first), or directly after a full build:
 *   npx electron-builder --config electron-builder.brand.cjs --win
 *
 * It sits next to upstream's file (not in brand/) because electron-builder
 * resolves relative resource paths against the app directory.
 */

const { execFileSync } = require('node:child_process')
const { join } = require('node:path')

const upstream = require('./electron-builder.cjs')
const brand = require('../../brand/config/brand.config.json')

const ROOT = join(__dirname, '..', '..')
const brandStep = (script, ...args) =>
  execFileSync(process.execPath, [join(ROOT, 'brand', 'scripts', script), ...args], { stdio: 'inherit' })

// macOS (Apple silicon only). Signed with the Developer ID Application
// certificate when the release job provides one (CSC_LINK / CSC_KEY_PASSWORD),
// and notarized with an App Store Connect API key (APPLE_API_KEY = path to the
// .p8, APPLE_API_KEY_ID, APPLE_API_ISSUER). Without them the app is ad-hoc
// signed, the minimum Apple silicon runs: macOS then asks the user to allow it
// once (System Settings › Privacy & Security › Open Anyway), and updates are
// installed by hand, because Squirrel.Mac only installs signed updates (the
// updater shows the download link instead, see apps/shell/src/main/oxee-mac-update.ts).
const macSigned = Boolean(process.env.CSC_LINK)
const macNotarized =
  macSigned && Boolean(process.env.APPLE_API_KEY && process.env.APPLE_API_KEY_ID && process.env.APPLE_API_ISSUER)

/** @type {import('electron-builder').Configuration} */
const config = {
  ...upstream,
  appId: brand.appId,
  productName: brand.productName,
  copyright: brand.copyright,

  // Written into the packaged app's package.json. `productName` is what
  // app.getName() returns, which names the window class, the userData folder
  // (%APPDATA%\OxeeOffice, ~/.config/OxeeOffice) and the Windows taskbar entry.
  // Without it the renamed installer still runs as "GenOffice" underneath.
  // the MIME ids register with the desktop (Linux shared-mime-info, macOS UTIs)
  fileAssociations: (upstream.fileAssociations ?? []).map((assoc) =>
    typeof assoc.mimeType === 'string' && assoc.mimeType.includes('x-genoffice-')
      ? { ...assoc, mimeType: assoc.mimeType.replace('x-genoffice-', 'x-oxeeoffice-') }
      : assoc,
  ),

  extraMetadata: {
    ...upstream.extraMetadata,
    productName: brand.productName,
    // upstream's reads "Unified GenOffice shell: …" and becomes the deb/rpm
    // package description shown by Linux software centres
    description: brand.description,
    author: brand.company,
    homepage: brand.homepage,
  },

  // Auto-update from GitHub Releases on Oxeegen/OxeeOffice. Releases are
  // created as drafts (both platform jobs upload into the same one) and
  // published by the workflow once every artifact is in. electron-updater
  // resolves /releases/latest, so the tag prefix never has to parse as semver.
  publish: [
    {
      provider: brand.publish.provider,
      owner: brand.publish.owner,
      repo: brand.publish.repo,
      releaseType: 'draft',
      tagNamePrefix: brand.releaseTagPrefix,
    },
  ],

  nsis: {
    ...upstream.nsis,
    // name used by every OxeeOffice release so far
    artifactName: 'OxeeOffice-${version}-setup.${ext}',
    shortcutName: brand.productName,
    uninstallDisplayName: brand.productName,
  },

  mac: {
    ...upstream.mac,
    // upstream's permission prompts name GenOffice; Info.plist is written after the
    // renamer ran, so the names are replaced here (verify-package.mjs checks them)
    extendInfo: Object.fromEntries(
      Object.entries(upstream.mac.extendInfo ?? {}).map(([key, value]) => [
        key,
        typeof value === 'string' ? value.replace(/\bGenOffice\b/g, brand.productName) : value,
      ]),
    ),
    // ad-hoc signing cannot use the hardened runtime without extra entitlements,
    // and only notarization needs it
    ...(macSigned ? {} : { identity: '-', hardenedRuntime: false }),
    notarize: macNotarized,
  },
  dmg: {
    ...upstream.dmg,
    artifactName: 'OxeeOffice-${version}-${arch}.${ext}',
    sign: macSigned,
  },
  // the zip (OxeeOffice-<v>-arm64-mac.zip, electron-builder's default name from
  // productName) is what latest-mac.yml points at; the dmg is for first installs
  // upstream's step notarizes the dmg with an Apple ID or a keychain profile;
  // ours uses the App Store Connect API key, and does nothing off macOS
  afterAllArtifactBuild: (result) =>
    macNotarized ? require('../../brand/scripts/mac-notarize-dmg.cjs').notarizeDmgs(result) : [],

  linux: {
    ...upstream.linux,
    maintainer: brand.maintainer,
    vendor: brand.company,
    executableName: brand.linux.executableName,
    desktop: {
      entry: { Name: brand.productName, Comment: 'AI office suite' },
    },
  },
  appImage: {
    ...upstream.appImage,
    artifactName: 'OxeeOffice-${version}.${ext}',
    // the AppImage's desktop options replace linux.desktop (shallow merge), and
    // upstream's point AppImage managers at its own repository
    desktop: {
      entry: {
        Name: brand.productName,
        Comment: 'AI office suite',
        'X-AppImage-Homepage': brand.homepage,
        'X-AppImage-UpdateURL': brand.homepage,
      },
    },
  },
  // Package names are permanent: apt/dnf treat a later rename as an unrelated
  // app, which breaks upgrades. They are oxeeoffice from the first release.
  deb: {
    ...upstream.deb,
    artifactName: 'oxeeoffice_${version}_${arch}.deb',
    packageName: brand.linux.packageName,
    afterInstall: '../../brand/linux/after-install.sh',
    afterRemove: '../../brand/linux/after-remove.sh',
  },
  rpm: {
    ...upstream.rpm,
    artifactName: 'oxeeoffice-${version}.${arch}.rpm',
    packageName: brand.linux.packageName,
    afterInstall: '../../brand/linux/after-install.sh',
    afterRemove: '../../brand/linux/after-remove.sh',
  },

  beforePack: async (context) => {
    // licence gate first: nothing enterprise-licensed may be packed
    brandStep('check-ee.mjs')
    // upstream's step can rebuild the CLI bundle (to stamp the release version into
    // `genoffice --version`), which would undo a rename made before it: 0.11.411's
    // first build shipped 252 upstream names in resources/cli that way
    await upstream.beforePack(context)
    // user-visible names in the built bundles, then prove none survived
    brandStep('rename-built-output.mjs')
    brandStep('scan-visible-names.mjs', '--fail')
  },
}

module.exports = config
