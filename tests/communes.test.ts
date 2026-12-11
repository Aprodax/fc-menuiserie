import { describe, expect, it } from 'vitest'
import { buildIndex, type CommuneRow, formatCommune, isKnownCommune, searchCommunes } from '../shared/communes'
import { contactSchema } from '../shared/contact'
import communes from '../shared/data/communes-aquitaine.json'

const index = buildIndex(communes as CommuneRow[])
const names = (q: string) => searchCommunes(index, q).map(c => `${c.name} ${c.postalCode}`)

describe('liste des communes d’Aquitaine', () => {
  it('couvre les cinq départements, rien d’autre', () => {
    const depts = new Set((communes as CommuneRow[]).map(([, cp]) => cp.slice(0, 2)))
    expect([...depts].sort()).toEqual(['24', '33', '40', '47', '64'])
  })
})

describe('searchCommunes', () => {
  it('ignore la casse et les accents', () => {
    expect(names('MERI')).toEqual(names('méri'))
    expect(names('meri')[0]).toBe('Mérignac 33700')
  })

  it('trouve par début de nom, puis par mot (« medard »), Gironde d’abord', () => {
    expect(names('saint med')[0]).toBe('Saint-Médard-en-Jalles 33160')
    expect(names('medard')).toContain('Saint-Médard-en-Jalles 33160')
  })

  it('met Bordeaux avant les noms plus longs qui commencent pareil', () => {
    expect(names('bordeaux').slice(0, 5).every(n => n.startsWith('Bordeaux 33'))).toBe(true)
  })

  it('cherche aussi par code postal, même incomplet', () => {
    expect(names('33700')).toEqual(['Mérignac 33700'])
    expect(names('331').every(n => / 331\d\d$/.test(n))).toBe(true)
    expect(names('75001')).toEqual([])
  })

  it('ne propose rien pour une saisie trop courte ou hors zone', () => {
    expect(names('m')).toEqual([])
    expect(names('paris')).toEqual([])
  })
})

describe('isKnownCommune', () => {
  it('accepte une commune de la liste, avec ou sans code postal', () => {
    expect(isKnownCommune(index, 'Mérignac (33700)')).toBe(true)
    expect(isKnownCommune(index, 'merignac')).toBe(true)
    expect(isKnownCommune(index, 'Saint-Médard-en-Jalles (33160)')).toBe(true)
  })

  it('refuse une commune inventée, hors zone ou avec un mauvais code postal', () => {
    expect(isKnownCommune(index, 'Groland')).toBe(false)
    expect(isKnownCommune(index, 'Paris (75001)')).toBe(false)
    expect(isKnownCommune(index, 'Mérignac (33000)')).toBe(false)
  })

  it('produit une valeur que le formulaire accepte', () => {
    const value = formatCommune({ name: 'Saint-Médard-en-Jalles', postalCode: '33160' })
    expect(contactSchema.shape.town.safeParse(value).success).toBe(true)
  })
})
