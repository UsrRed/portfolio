// Contenu du <head> posé par le script plutôt que dans index.html, pour que le
// code source de la page reste vide. Google exécute JavaScript et le lit ici ;
// les robots d'aperçu de lien reçoivent public/apercu.html (voir nginx.conf).
function add(tag: string, attributes: Record<string, string>, text = '') {
  const el = document.createElement(tag)
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value)
  el.textContent = text
  document.head.append(el)
  return el
}

const structuredData = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "mainEntity": {
    "@type": "Person",
    "name": "Yohann Denoyelle",
    "url": "https://yohann.denoyelle.eu/",
    "jobTitle": "Étudiant en BUT Réseaux et Télécommunications",
    "knowsAbout": ["Réseaux informatiques", "Cybersécurité", "Télécommunications", "Développement web", "Administration système"],
    "knowsLanguage": "fr"
  }
}

add('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap' })
add('link', { rel: 'canonical', href: 'https://yohann.denoyelle.eu/' })
add('script', { type: 'application/ld+json' }, JSON.stringify(structuredData))

export const descriptionTag = add('meta', { name: 'description' }) as HTMLMetaElement
