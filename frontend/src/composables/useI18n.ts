import { ref, watchEffect } from 'vue'
import { descriptionTag } from '../head'
import { en } from '../i18n/en'

export type Lang = 'fr' | 'en'

const STORAGE_KEY = 'lang'

// Choix mémorisé du visiteur, sinon langue du navigateur : français → fr,
// toute autre langue → anglais.
function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'fr' || saved === 'en') return saved
  } catch {
    // stockage indisponible (navigation privée stricte)
  }
  return /^fr\b/i.test(navigator.language || '') ? 'fr' : 'en'
}

const lang = ref<Lang>(initialLang())

const head = {
  fr: {
    title: 'Yohann Denoyelle — Réseaux & Télécommunications | Portfolio',
    description:
      'Portfolio de Yohann Denoyelle, étudiant en BUT Réseaux & Télécommunications : compétences en réseaux, cybersécurité et développement, projets, formations et expériences. CV téléchargeable en PDF.',
  },
  en: {
    title: 'Yohann Denoyelle — Networks & Telecommunications | Portfolio',
    description:
      'Portfolio of Yohann Denoyelle, cybersecurity engineering student: skills in networks, cybersecurity and development, projects, education and experience. Résumé available as a PDF.',
  },
}

watchEffect(() => {
  document.documentElement.lang = lang.value
  document.title = head[lang.value].title
  descriptionTag.content = head[lang.value].description
})

function setLang(value: Lang) {
  lang.value = value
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
