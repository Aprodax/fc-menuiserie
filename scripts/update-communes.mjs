// Régénère shared/data/communes-aquitaine.json depuis l'API officielle geo.api.gouv.fr.
// À relancer rarement (fusions de communes) : pnpm communes
import { writeFileSync } from 'node:fs'

const DEPARTEMENTS = ['33', '24', '40', '47', '64'] // Gironde d'abord
const rows = []
for (const dep of DEPARTEMENTS) {
  const res = await fetch(`https://geo.api.gouv.fr/departements/${dep}/communes?fields=nom,codesPostaux,population`)
  if (!res.ok) throw new Error(`geo.api.gouv.fr ${dep} : ${res.status}`)
  for (const c of await res.json()) for (const cp of c.codesPostaux) rows.push([c.nom, cp, c.population ?? 0])
}
const file = new URL('../shared/data/communes-aquitaine.json', import.meta.url)
writeFileSync(file, JSON.stringify(rows))
console.log(`${rows.length} couples commune + code postal écrits dans shared/data/communes-aquitaine.json`)
