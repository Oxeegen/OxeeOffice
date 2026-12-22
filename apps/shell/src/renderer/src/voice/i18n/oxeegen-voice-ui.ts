/**
 * OxeeOffice — voice control wording under the Oxeegen layer (fork-owned file).
 *
 * Upstream's texts ask for a Genspark sign-in, which OxeeOffice does not have:
 * the speech blocks run on Oxeegen with the key from AI Model. Written in
 * English and French; the other languages show the English wording, as the
 * rest of the Oxeegen settings do.
 */

import { oxeegenLayerEnabled } from '@genoffice/ai-provider/browser'
import { OXEEGEN_STT_MODEL, OXEEGEN_TTS_MODEL } from '../../../../shared/oxeegen-voice'
import type { VoiceUiStrings } from './strings-voice-ui'

const en = (title: string): Partial<VoiceUiStrings> => {
  const custom = `or set up another provider under Settings \u203a General \u203a ${title}.`
  return {
    fastNotReady: `The fast model is not set up. Add your Oxeegen API key under Settings \u203a AI Model, ${custom}`,
    asrNotReady: `Speech recognition is not set up, so only typed commands work. Add your Oxeegen API key under Settings \u203a AI Model, ${custom}`,
    ttsNotReady: `Spoken replies are not set up, so the computer\u2019s own voice reads them. Add your Oxeegen API key under Settings \u203a AI Model, ${custom}`,
    asrGenspark: `Oxeegen\u2019s ${OXEEGEN_STT_MODEL}, with the key from AI Model. Each command is sent once you stop speaking.`,
    ttsGenspark: `Oxeegen\u2019s ${OXEEGEN_TTS_MODEL}, with the key from AI Model. Speaks English, French, Spanish, Italian, Portuguese and Hindi; the computer\u2019s own voice reads other languages.`,
    signedOut:
      'No Oxeegen API key yet. Add it under AI Model, or fill in your own providers below.',
    needsSignIn: 'Oxeegen API key missing',
  }
}

const fr = (title: string): Partial<VoiceUiStrings> => {
  const custom = `ou configurez un autre fournisseur dans Param\u00e8tres \u203a G\u00e9n\u00e9ral \u203a ${title}.`
  const key = 'Ajoutez votre cl\u00e9 API Oxeegen dans Param\u00e8tres \u203a Mod\u00e8le IA,'
  return {
    fastNotReady: `Le mod\u00e8le rapide n\u2019est pas configur\u00e9. ${key} ${custom}`,
    asrNotReady: `La reconnaissance vocale n\u2019est pas configur\u00e9e : seules les commandes saisies fonctionnent. ${key} ${custom}`,
    ttsNotReady: `Les r\u00e9ponses vocales ne sont pas configur\u00e9es : la voix de l\u2019ordinateur les lit. ${key} ${custom}`,
    asrGenspark: `${OXEEGEN_STT_MODEL} d\u2019Oxeegen, avec la cl\u00e9 de Mod\u00e8le IA. Chaque commande est envoy\u00e9e d\u00e8s que vous cessez de parler.`,
    ttsGenspark: `${OXEEGEN_TTS_MODEL} d\u2019Oxeegen, avec la cl\u00e9 de Mod\u00e8le IA. Parle anglais, fran\u00e7ais, espagnol, italien, portugais et hindi ; la voix de l\u2019ordinateur lit les autres langues.`,
    signedOut:
      'Pas encore de cl\u00e9 API Oxeegen. Ajoutez-la dans Mod\u00e8le IA, ou renseignez vos propres fournisseurs ci-dessous.',
    needsSignIn: 'Cl\u00e9 API Oxeegen manquante',
  }
}

export function oxeegenVoiceUi(dict: VoiceUiStrings, lang: string): VoiceUiStrings {
  if (!oxeegenLayerEnabled()) return dict
  return { ...dict, ...(lang === 'fr' ? fr : en)(dict.title) }
}

/** The text under the Voice control switch, or null when the layer is off. */
export function oxeegenVoiceDesc(lang: string): string | null {
  if (!oxeegenLayerEnabled()) return null
  return lang === 'fr'
    ? 'Dites ou saisissez une commande et OxeeOffice modifie le document ouvert, ou ouvre, lit et utilise d\u2019autres applications pour vous. Votre voix est envoy\u00e9e \u00e0 Oxeegen pour \u00eatre reconnue, et la commande au mod\u00e8le choisi dans Mod\u00e8le IA. L\u2019activation ajoute un bouton de microphone \u00e0 la barre d\u2019onglets.'
    : 'Speak or type a command and OxeeOffice edits the open document, or opens, reads and operates other applications for you. Your speech goes to Oxeegen to be recognized, and the command to the model chosen under AI Model. Turning this on adds a microphone button to the tab bar.'
}
