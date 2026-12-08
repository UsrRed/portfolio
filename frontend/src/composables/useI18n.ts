import { ref, watchEffect } from 'vue'
import { updateHead } from '../head'
import dictionary from '../i18n/en.json'

export type Lang = 'fr' | 'en'

const STORAGE_KEY = 'lang'

// Traductions anglaises, indexées par le texte français exact (interface ET
// contenu de la base). Un texte absent s'affiche en français : après une
// modification de contenu dans l'admin, mettre à jour la clé correspondante
// (en dev, la console signale les textes sans traduction).
// L'API lit le même fichier pour la page servie aux robots.
const en: Record<string, string> = dictionary

// /en est toujours en anglais. Ailleurs : choix mémorisé du visiteur, sinon
// langue du navigateur (français → fr, toute autre langue → anglais).
// Googlebot se présente en anglais : sans exception, « / » serait indexée en
// anglais et la version française ne le serait jamais.
function initialLang(): Lang {
  if (location.pathname === '/en') return 'en'
  if (/Googlebot|Google-InspectionTool/i.test(navigator.userAgent)) return 'fr'
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'fr' || saved === 'en') return saved
  } catch {
    // stockage indisponible (navigation privée stricte)
  }
  return /^fr\b/i.test(navigator.language || '') ? 'fr' : 'en'
}

const lang = ref<Lang>(initialLang())

watchEffect(() => updateHead(lang.value))

function setLang(value: Lang) {
  lang.value = value
  // Quitter /en, qui imposerait l'anglais au prochain chargement
  if (value === 'fr' && location.pathname === '/en') history.replaceState(history.state, '', '/' + location.hash)
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // choix non mémorisé, sans conséquence
  }
}

// Traduit un texte français (interface ou contenu) dans la langue courante.
function t(fr?: string | null): string {
  if (!fr) return ''
  if (lang.value === 'fr') return fr
  const translated = en[fr.trim()]
  if (translated === undefined) {
    if (import.meta.env.DEV && /\p{L}/u.test(fr)) console.warn('[i18n] sans traduction :', fr)
    return fr
  }
  return translated
}

export function useI18n() {
  return { lang, setLang, t }
}
