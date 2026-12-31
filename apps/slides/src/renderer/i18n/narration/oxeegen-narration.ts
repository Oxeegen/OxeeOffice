/**
 * OxeeOffice — narration and short film wording under the Oxeegen layer (fork-owned file).
 *
 * Upstream's texts ask for a Genspark sign-in and speak of its credits. Here the script is
 * voiced by Oxeegen with the key from AI Model. Written in English and French; the other
 * languages show the English wording, as the rest of the Oxeegen settings do.
 */
import { oxeegenLayerEnabled } from '@genoffice/ai-provider/browser'

type Wording = Record<'narrDlgNote' | 'narrSignIn' | 'filmDlgNote', string>

const EN: Wording = {
  narrDlgNote:
    'Oxeegen voices the script, in English, French, Spanish, Italian, Portuguese or Hindi.',
  narrSignIn: 'Add your Oxeegen API key under Settings \u203a AI Model to use voices',
  filmDlgNote:
    'The slide content is sent to the model set in the AI panel, the lines to Oxeegen\u2019s voices, and the pictures it asks for to the image provider set in Settings.',
}

const FR: Wording = {
  narrDlgNote:
    'Oxeegen lit le script, en anglais, fran\u00e7ais, espagnol, italien, portugais ou hindi.',
  narrSignIn:
    'Ajoutez votre cl\u00e9 API Oxeegen dans Param\u00e8tres \u203a Mod\u00e8le IA pour utiliser les voix',
  filmDlgNote:
    'Le contenu des diapositives est envoy\u00e9 au mod\u00e8le choisi dans le panneau IA, les phrases aux voix d\u2019Oxeegen, et les images demand\u00e9es au fournisseur d\u2019images des Param\u00e8tres.',
}

export function withOxeegenNarration<D extends Record<string, Record<keyof Wording, string>>>(
  strings: D,
): D {
  if (!oxeegenLayerEnabled()) return strings
  return Object.fromEntries(
    Object.entries(strings).map(([lang, dict]) => [lang, { ...dict, ...(lang === 'fr' ? FR : EN) }]),
  ) as D
}
