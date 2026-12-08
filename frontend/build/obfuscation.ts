import { createHash } from 'node:crypto'
import type { Plugin } from 'vite'
import JavaScriptObfuscator from 'javascript-obfuscator'

// Rend le site publié illisible à l'œil : classes CSS remplacées par des noms
// opaques, JavaScript obfusqué (textes compris). Purement dissuasif : le
// navigateur reçoit tout ce qu'il affiche, rien de secret ne doit s'y trouver.

// Classes assemblées à l'exécution (`toast-${type}`) : noms à conserver.
const DYNAMIC = /^toast-/

const opaque = (name: string) => 'x' + createHash('sha256').update(name).digest('hex').slice(0, 7)

export function obfuscation(): Plugin {
  return {
    name: 'obfuscation',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = Object.values(bundle)
      const css = files.filter((f) => f.type === 'asset' && f.fileName.endsWith('.css'))

      // Seules les classes à tiret sont renommées : sans risque de confusion
      // avec un identifiant JavaScript ou un mot du contenu.
      const names = new Set<string>()
      for (const f of css) {
        if (f.type !== 'asset') continue
        for (const m of String(f.source).matchAll(/\.([a-z][a-z0-9]*(?:--?[a-z0-9]+)+)(?=[\s.,:{>+~[)])/g)) {
          if (!DYNAMIC.test(m[1]!)) names.add(m[1]!)
        }
      }
      const swap = (name: string) => (names.has(name) ? opaque(name) : name)

      for (const f of css) {
        if (f.type !== 'asset') continue
        f.source = String(f.source).replace(/\.([a-z][\w-]*)/g, (_m, name: string) => '.' + swap(name))
      }
      for (const f of files) {
        // Vue est public et déjà minifié : l'obfusquer ne ferait que ralentir.
        if (f.type !== 'chunk' || f.name === 'vendor') continue
        const code = f.code.replace(/(?<![\w/-])[a-z][a-z0-9]*(?:--?[a-z0-9]+)+(?![\w-])/g, swap)
        f.code = JavaScriptObfuscator.obfuscate(code, {
          target: 'browser-no-eval', // la CSP interdit eval
          seed: 1, // build reproductible
          compact: true,
          ignoreImports: true,
          identifierNamesGenerator: 'hexadecimal',
          stringArray: true,
          stringArrayThreshold: 1,
          stringArrayEncoding: ['base64'],
          transformObjectKeys: true, // les clés de i18n/en.json sont des textes du site
        }).getObfuscatedCode()
      }
    },
  }
}
