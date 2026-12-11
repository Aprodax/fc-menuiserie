/**
 * Communes de la zone d'intervention (ancienne région Aquitaine) pour le formulaire de contact.
 * La liste complète (2 247 couples commune + code postal, ~23 Ko compressés) est embarquée
 * dans le site : la recherche se fait dans le navigateur, sans appel réseau à la frappe,
 * et le serveur s'en sert pour vérifier la commune envoyée.
 * Source : geo.api.gouv.fr, régénérée par `pnpm communes` (scripts/update-communes.mjs).
 */

/** [nom officiel, code postal, population] */
export type CommuneRow = [name: string, postalCode: string, population: number]

export interface Commune {
  name: string
  postalCode: string
}

/** Départements de l'ancienne Aquitaine, dans l'ordre d'affichage (la Gironde d'abord). */
export const AQUITAINE = ['33', '24', '40', '47', '64']
export const isAquitainePostalCode = (cp: string) => AQUITAINE.includes(cp.slice(0, 2))

/** « Saint-Médard-en-Jalles » → « saint medard en jalles » : sans casse, accents ni tirets. */
export const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** Liste prête à chercher : le nom normalisé est calculé une seule fois. */
export interface CommuneIndex {
  rows: { name: string, postalCode: string, key: string, dept: number, population: number }[]
}

export function buildIndex(rows: CommuneRow[]): CommuneIndex {
  return {
    rows: rows.map(([name, postalCode, population]) => ({
      name,
      postalCode,
      population,
      key: normalize(name),
      dept: AQUITAINE.indexOf(postalCode.slice(0, 2)),
    })),
  }
}

/**
 * Recherche par nom (« meri », « saint med », « MÉRIGNAC ») ou par code postal, même incomplet
 * (« 337 » propose les 337xx). Ordre : nom qui commence par la saisie, puis un mot du nom qui
 * commence par la saisie (« medard » trouve Saint-Médard-en-Jalles), puis la Gironde d'abord,
 * puis la commune la plus peuplée (Saint-Médard-en-Jalles avant Saint-Médard-d'Eyrans).
 */
export function searchCommunes(index: CommuneIndex, raw: string, limit = 8): Commune[] {
  const q = raw.trim()
  if (/^\d{1,5}$/.test(q)) {
    return index.rows
      .filter(r => r.postalCode.startsWith(q))
      .sort((a, b) => a.postalCode.localeCompare(b.postalCode) || a.name.localeCompare(b.name, 'fr'))
      .slice(0, limit)
      .map(({ name, postalCode }) => ({ name, postalCode }))
  }

  const typed = normalize(q)
  if (typed.length < 2) return []
  const scored: { row: CommuneIndex['rows'][number], tier: number }[] = []
  for (const row of index.rows) {
    const tier = row.key.startsWith(typed) ? 0 : ` ${row.key}`.includes(` ${typed}`) ? 1 : -1
    if (tier >= 0) scored.push({ row, tier })
  }
  return scored
    .sort((a, b) =>
      a.tier - b.tier
      || a.row.dept - b.row.dept
      || b.row.population - a.row.population
      || a.row.name.localeCompare(b.row.name, 'fr')
      || a.row.postalCode.localeCompare(b.row.postalCode))
    .slice(0, limit)
    .map(({ row: { name, postalCode } }) => ({ name, postalCode }))
}

/** Valeur enregistrée dans le champ : « Mérignac (33700) ». */
export const formatCommune = (c: Commune) => `${c.name} (${c.postalCode})`

/**
 * La commune envoyée existe-t-elle dans la zone ? « Mérignac (33700) » doit correspondre
 * exactement à un couple de la liste ; un nom seul (« merignac ») doit correspondre à une commune.
 */
export function isKnownCommune(index: CommuneIndex, value: string) {
  const withCode = /^(.+) \((\d{5})\)$/.exec(value)
  if (withCode) {
    const key = normalize(withCode[1]!)
    return index.rows.some(r => r.postalCode === withCode[2] && r.key === key)
  }
  const key = normalize(value)
  return index.rows.some(r => r.key === key)
}
