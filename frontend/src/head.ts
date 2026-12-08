import seo from './i18n/seo.json'

// Contenu du <head> posé par le script plutôt que dans index.html, pour que le
// code source de la page reste vide. Google exécute JavaScript et le lit ici ;
// les autres robots reçoivent la page rendue par l'API (voir nginx.conf).
function add(tag: string, attributes: Record<string, string>) {
  const el = document.createElement(tag)
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value)
  document.head.append(el)
  return el
}

add('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap' })
add('link', { rel: 'alternate', hreflang: 'fr', href: seo.fr.url })
add('link', { rel: 'alternate', hreflang: 'en', href: seo.en.url })
add('link', { rel: 'alternate', hreflang: 'x-default', href: seo.fr.url })
add('link', { rel: 'canonical', href: location.pathname === '/en' ? seo.en.url : seo.fr.url })
const description = add('meta', { name: 'description' })
const structuredData = add('script', { type: 'application/ld+json' })

export function updateHead(lang: 'fr' | 'en') {
  document.documentElement.lang = lang
  document.title = seo[lang].title
  description.setAttribute('content', seo[lang].description)
  structuredData.textContent = JSON.stringify(seo[lang].structuredData)
}
