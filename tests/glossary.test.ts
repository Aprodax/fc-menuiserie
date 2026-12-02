import { describe, expect, it } from 'vitest'
import { glossary, splitWithTerms } from '../shared/glossary'
import { services } from '../shared/services'

const terms = (text: string, scope?: string) =>
  splitWithTerms(text, scope).filter(s => s.termId).map(s => `${s.text}→${s.termId}`)

describe('splitWithTerms', () => {
  it('reconstitue toujours le texte d’origine', () => {
    for (const s of services) {
      for (const text of [s.intro, ...s.problems, ...s.repairs]) {
        expect(splitWithTerms(text, s.slug).map(p => p.text).join('')).toBe(text)
      }
    }
  })

  it('préfère la forme la plus longue et ignore les mots dans d’autres mots', () => {
    expect(terms('Réglage des fins de course', 'volets-roulants')).toEqual(['fins de course→fins-de-course'])
    expect(terms('La lame finale est tordue', 'volets-roulants')).toEqual(['lame finale→lame-finale'])
    expect(terms('Coffret électrique', 'volets-roulants')).toEqual([])
  })

  it('choisit le sens du mot selon la réparation', () => {
    expect(terms('Remplacement des galets', 'baies-coulissantes')).toEqual(['galets→roulettes'])
    expect(terms('Remplacement des galets', 'porte-garage')).toEqual(['galets→galets-garage'])
    expect(terms('Réglage des paumelles', 'portes')).toEqual(['paumelles→paumelles-porte'])
    expect(terms('Réglage des paumelles', 'fenetres')).toEqual(['paumelles→paumelles-fenetre'])
  })

  it('ne signale un mot qu’une fois par texte et respecte la casse d’origine', () => {
    expect(terms('Coulisse gauche et coulisse droite', 'volets-roulants')).toEqual(['Coulisse→coulisses'])
  })

  it('ne signale un mot qu’une fois sur la page quand les appels partagent « seen »', () => {
    const seen = new Set<string>()
    const first = splitWithTerms('Le moteur tourne', 'volets-roulants', seen)
    const second = splitWithTerms('Remplacement du moteur', 'volets-roulants', seen)
    expect(first.some(s => s.termId)).toBe(true)
    expect(second.some(s => s.termId)).toBe(false)
  })

  it('chaque entrée avec schéma désigne une pièce, et les identifiants sont uniques', () => {
    expect(new Set(glossary.map(e => e.id)).size).toBe(glossary.length)
    for (const e of glossary) if (e.diagram) expect(e.part).toBeTruthy()
  })
})
