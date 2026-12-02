/**
 * Vocabulaire du métier expliqué aux clients. Dans les pages réparation, chaque mot
 * reconnu devient cliquable et ouvre une explication avec un schéma où la pièce est
 * mise en évidence (`diagram` + `part`, voir app/components/PartDiagram.vue).
 *
 * `scope` limite une entrée à certaines réparations (slugs de services.ts) : le même mot
 * n'a pas toujours le même sens (les galets d'une baie ne sont pas ceux d'une porte de garage).
 * Pour un même mot, l'entrée propre à la page passe avant l'entrée générale.
 */
export type DiagramName = 'shutter' | 'window' | 'sliding' | 'door' | 'glazing' | 'garage'

export interface GlossaryEntry {
  id: string
  term: string
  /** Formes du mot à reconnaître dans les textes (minuscules, singulier et pluriel). */
  aliases: string[]
  definition: string
  diagram?: DiagramName
  part?: string
  scope?: string[]
}

export const glossary: GlossaryEntry[] = [
  // Volets roulants
  { id: 'coffre', term: 'Coffre', aliases: ['coffre'], diagram: 'shutter', part: 'coffre',
    definition: 'Le caisson placé en haut de la fenêtre. Le volet s’y enroule autour d’un axe, et le moteur y est logé.' },
  { id: 'moteur-volet', term: 'Moteur tubulaire', aliases: ['moteur'], diagram: 'shutter', part: 'moteur', scope: ['volets-roulants'],
    definition: 'Un moteur en forme de tube, glissé dans l’axe d’enroulement à l’intérieur du coffre. S’il tourne sans que le volet bouge, c’est souvent la liaison avec l’axe qui a lâché.' },
  { id: 'lames', term: 'Lames (tablier)', aliases: ['lames', 'tablier'], diagram: 'shutter', part: 'lames', scope: ['volets-roulants'],
    definition: 'Les profilés horizontaux, emboîtés les uns dans les autres, qui forment le rideau du volet. Une seule lame cassée ou sortie peut bloquer tout le volet.' },
  { id: 'coulisses', term: 'Coulisses', aliases: ['coulisses', 'coulisse'], diagram: 'shutter', part: 'coulisse',
    definition: 'Les rails verticaux, de chaque côté de la fenêtre, dans lesquels descend le volet. Un volet bloqué de travers est souvent sorti d’une coulisse.' },
  { id: 'lame-finale', term: 'Lame finale', aliases: ['lame finale'], diagram: 'shutter', part: 'lame-finale',
    definition: 'La dernière lame, plus épaisse, en bas du volet. Elle lui donne son poids et ferme contre l’appui de fenêtre.' },
  { id: 'fins-de-course', term: 'Fins de course', aliases: ['fins de course'], diagram: 'shutter', part: 'lame-finale',
    definition: 'Le réglage du moteur qui fixe où le volet s’arrête, en haut et en bas. Mal réglé, le volet force contre le coffre ou ne ferme pas jusqu’en bas.' },
  { id: 'sangle', term: 'Sangle, treuil et manivelle', aliases: ['sangle'], diagram: 'shutter', part: 'coffre',
    definition: 'Sur un volet manuel, la sangle (ou la manivelle, reliée à un treuil) fait tourner l’axe d’enroulement caché dans le coffre.' },

  // Fenêtres
  { id: 'ouvrant', term: 'Ouvrant', aliases: ['ouvrants', 'ouvrant'], diagram: 'window', part: 'ouvrant',
    definition: 'La partie mobile de la fenêtre. Le cadre fixé au mur, lui, s’appelle le dormant.' },
  { id: 'paumelles-fenetre', term: 'Paumelles', aliases: ['paumelles', 'paumelle'], diagram: 'window', part: 'paumelle',
    definition: 'Les charnières sur lesquelles pivote l’ouvrant. Les régler remet la fenêtre d’aplomb quand elle frotte ou ferme mal.' },
  { id: 'cremone', term: 'Crémone', aliases: ['crémone'], diagram: 'window', part: 'cremone',
    definition: 'Le mécanisme caché dans l’ouvrant, actionné par la poignée, qui verrouille la fenêtre en haut et en bas. Quand la poignée tourne dans le vide, c’est souvent lui.' },
  { id: 'oscillo-battant', term: 'Oscillo-battant', aliases: ['oscillo-battant'], diagram: 'window', part: 'ouvrant',
    definition: 'Une fenêtre qui s’ouvre normalement (battant) ou s’incline par le haut pour aérer (oscillo), selon la position de la poignée.' },
  { id: 'joints', term: 'Joints d’étanchéité', aliases: ['joints d’étanchéité', 'joints', 'joint'], diagram: 'window', part: 'joint', scope: ['fenetres', 'baies-coulissantes'],
    definition: 'Les bandes souples entre la partie mobile et le cadre. Écrasés ou décollés avec les années, ils laissent passer l’air et l’eau.' },

  // Baies coulissantes
  { id: 'roulettes', term: 'Roulettes et galets', aliases: ['roulettes', 'galets'], diagram: 'sliding', part: 'roulette', scope: ['baies-coulissantes'],
    definition: 'Les petites roues sous chaque vantail, qui roulent dans le rail. Usées ou cassées, elles rendent la baie dure à pousser ou la font frotter.' },
  { id: 'rail-baie', term: 'Rail', aliases: ['rails', 'rail'], diagram: 'sliding', part: 'rail', scope: ['baies-coulissantes'],
    definition: 'Le profilé au sol sur lequel roulent les vantaux. Encrassé ou tordu, il fait forcer ou dérailler la baie.' },
  { id: 'vantail-baie', term: 'Vantail', aliases: ['vantaux', 'vantail'], diagram: 'sliding', part: 'vantail', scope: ['baies-coulissantes'],
    definition: 'Chacune des parties vitrées mobiles de la baie (on dit « deux vantaux » pour une baie à deux parties).' },

  // Portes
  { id: 'cylindre', term: 'Cylindre', aliases: ['cylindre'], diagram: 'door', part: 'cylindre',
    definition: 'La pièce où l’on introduit la clé. Il se change seul, sans remplacer toute la serrure, par exemple après une perte de clés.' },
  { id: 'serrure-multipoints', term: 'Serrure multipoints', aliases: ['serrure multipoints'], diagram: 'door', part: 'serrure',
    definition: 'Une serrure qui verrouille la porte en plusieurs points sur toute sa hauteur, et pas seulement au niveau de la poignée.' },
  { id: 'gache', term: 'Gâche', aliases: ['gâche électrique', 'gâche'], diagram: 'door', part: 'gache',
    definition: 'La pièce fixée sur le cadre, dans laquelle s’engage le pêne de la serrure. Une gâche électrique s’ouvre à distance, depuis un interphone par exemple.' },
  { id: 'ferme-porte', term: 'Ferme-porte', aliases: ['ferme-porte'], diagram: 'door', part: 'ferme-porte',
    definition: 'Le bras articulé en haut de la porte, qui la referme toute seule et en douceur.' },
  { id: 'seuil', term: 'Seuil', aliases: ['seuil'], diagram: 'door', part: 'seuil',
    definition: 'Le profilé au sol, sous la porte. Il arrête l’eau et l’air ; abîmé, l’eau passe sous la porte.' },
  { id: 'paumelles-porte', term: 'Paumelles', aliases: ['paumelles', 'paumelle'], diagram: 'door', part: 'paumelle', scope: ['portes'],
    definition: 'Les charnières de la porte. Avec le temps et le poids, la porte s’affaisse : un réglage des paumelles la remet d’aplomb.' },

  // Vitrage
  { id: 'double-vitrage', term: 'Double vitrage', aliases: ['double vitrage'], diagram: 'glazing', part: 'gaz',
    definition: 'Deux verres séparés par une lame d’air ou de gaz isolant, scellés tout autour par un intercalaire. C’est cette lame qui isole du froid et du bruit.' },
  { id: 'buee', term: 'Buée entre les verres', aliases: ['buée'], diagram: 'glazing', part: 'buee', scope: ['vitrage'],
    definition: 'Quand le scellement du double vitrage lâche, l’humidité entre et se condense entre les deux verres. Ça ne se nettoie pas : il faut remplacer le vitrage.' },
  { id: 'feuillete', term: 'Verre feuilleté', aliases: ['feuilleté'], diagram: 'glazing', part: 'verre',
    definition: 'Un verre fait de deux feuilles collées par un film plastique. S’il casse, les morceaux restent collés au film : c’est un verre de sécurité.' },

  // Portes de garage
  { id: 'equilibrage', term: 'Équilibrage (ressorts)', aliases: ['équilibrage'], diagram: 'garage', part: 'ressort', scope: ['porte-garage'],
    definition: 'Des ressorts compensent le poids de la porte pour qu’elle se lève sans effort. Mal réglés ou fatigués, la porte force, retombe ou le moteur peine.' },
  { id: 'galets-garage', term: 'Galets', aliases: ['galets'], diagram: 'garage', part: 'galet', scope: ['porte-garage'],
    definition: 'Les petites roues fixées sur les côtés de la porte, qui roulent dans les rails. Usés, la porte grince et accroche.' },
  { id: 'rails-garage', term: 'Rails', aliases: ['rails', 'rail'], diagram: 'garage', part: 'rail', scope: ['porte-garage'],
    definition: 'Les guides de chaque côté de la porte, dans lesquels roulent les galets. Un choc peut les tordre et faire sortir la porte.' },
  { id: 'cables-garage', term: 'Câbles', aliases: ['câbles'], diagram: 'garage', part: 'cable', scope: ['porte-garage'],
    definition: 'Ils relient les ressorts au bas de la porte et la soulèvent. Un câble effiloché ou cassé bloque la porte de travers.' },

  // Portails
  { id: 'gonds', term: 'Gonds', aliases: ['gonds'], scope: ['portails'],
    definition: 'Les axes fixés au pilier, sur lesquels pivote le vantail du portail. Usés ou mal réglés, le portail s’affaisse et frotte au sol.' },
]

export function findGlossaryEntry(id: string) {
  return glossary.find(e => e.id === id)
}

export interface TextSegment {
  text: string
  /** Présent si ce morceau de texte est un mot du glossaire. */
  termId?: string
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Découpe un texte en morceaux et repère les mots du glossaire pour une réparation donnée.
 * Chaque mot n'est signalé qu'une fois : par texte, ou sur toute une page en partageant
 * le même ensemble `seen` entre plusieurs appels (dans l'ordre de lecture).
 */
export function splitWithTerms(text: string, scope?: string, seen = new Set<string>()): TextSegment[] {
  // Pour chaque forme du mot : l'entrée propre à la page l'emporte sur l'entrée générale.
  const byAlias = new Map<string, GlossaryEntry>()
  for (const entry of glossary) {
    const scoped = entry.scope !== undefined
    if (scoped && !(scope && entry.scope!.includes(scope))) continue
    for (const alias of entry.aliases) {
      const existing = byAlias.get(alias)
      if (!existing || (scoped && existing.scope === undefined)) byAlias.set(alias, entry)
    }
  }
  if (byAlias.size === 0) return [{ text }]

  // Les formes les plus longues d'abord (« lame finale » avant « lames »).
  const aliases = [...byAlias.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp)
  const pattern = new RegExp(`(?<!\\p{L})(${aliases.join('|')})(?![\\p{L}-])`, 'giu')

  const segments: TextSegment[] = []
  let last = 0
  for (const match of text.matchAll(pattern)) {
    const entry = byAlias.get(match[0].toLowerCase())
    if (!entry || seen.has(entry.id)) continue
    seen.add(entry.id)
    if (match.index > last) segments.push({ text: text.slice(last, match.index) })
    segments.push({ text: match[0], termId: entry.id })
    last = match.index + match[0].length
  }
  if (last < text.length) segments.push({ text: text.slice(last) })
  return segments
}
