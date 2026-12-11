import { describe, expect, it } from 'vitest'
import { contactSchema, type ContactInput } from '../shared/contact'

const valid: ContactInput = {
  name: 'Jeanne Martin',
  phone: '06 12 34 56 78',
  email: '',
  town: 'Bordeaux',
  project: 'volets-roulants',
  message: 'Le volet de la cuisine est bloqué à mi-hauteur.',
}

const errorsOf = (input: ContactInput) => {
  const result = contactSchema.safeParse(input)
  return result.success ? {} : Object.fromEntries(result.error.issues.map(i => [i.path[0], i.message]))
}

describe('contactSchema', () => {
  it('accepte une demande complète, e-mail facultatif', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true)
  })

  it('normalise le téléphone et retire les espaces superflus', () => {
    const data = contactSchema.parse({ ...valid, phone: '06.12.34.56.78', name: '  Jeanne Martin ' })
    expect(data.phone).toBe('0612345678')
    expect(data.name).toBe('Jeanne Martin')
  })

  it.each(['+33 6 12 34 56 78', '0033612345678', '02 41 00 00 00'])('accepte le numéro %s', (phone) => {
    expect(errorsOf({ ...valid, phone }).phone).toBeUndefined()
  })

  it.each(['12', '06 12 34', '1234567890', 'abc'])('refuse le numéro %s avec un message utile', (phone) => {
    expect(errorsOf({ ...valid, phone }).phone).toMatch(/numéro/)
  })

  it('refuse un e-mail incomplet mais accepte un champ vide', () => {
    expect(errorsOf({ ...valid, email: 'jeanne@' }).email).toMatch(/e-mail/)
    expect(errorsOf({ ...valid, email: '' }).email).toBeUndefined()
  })

  it('refuse une menuiserie hors liste et un message trop court', () => {
    const errors = errorsOf({ ...valid, project: 'pergola', message: 'Bloqué' })
    expect(errors.project).toBeDefined()
    expect(errors.message).toMatch(/10 caractères/)
  })
})

describe('contactSchema : saisies refusées', () => {
  it.each([
    'Bordeaux; DROP TABLE clients',
    '<script>alert(1)</script>',
    '33000',
    'Bordeaux 33',
    'http://spam.example',
    'B',
    'Bordeaux-',
  ])('refuse la commune « %s »', (town) => {
    expect(errorsOf({ ...valid, town }).town).toBeDefined()
  })

  it.each(['Bordeaux', 'Saint-Médard-en-Jalles', 'L’Isle-d’Espagnac', "L'Isle-d'Espagnac", 'Le  Bouscat'])('accepte la commune « %s »', (town) => {
    expect(errorsOf({ ...valid, town }).town).toBeUndefined()
  })

  it('ramène les espaces multiples à un seul', () => {
    expect(contactSchema.parse({ ...valid, town: '  Le   Bouscat ' }).town).toBe('Le Bouscat')
  })

  it.each(["Robert'); DROP TABLE--", '<b>Jean</b>', 'Jean 2', 'J'])('refuse le nom « %s »', (name) => {
    expect(errorsOf({ ...valid, name }).name).toBeDefined()
  })

  it.each(['Jean-Pierre O’Neil', 'Marie-Hélène', 'Dr. Martin'])('accepte le nom « %s »', (name) => {
    expect(errorsOf({ ...valid, name }).name).toBeUndefined()
  })

  it('refuse un message avec trop de liens ou des caractères invisibles', () => {
    expect(errorsOf({ ...valid, message: 'Voir http://a.fr http://b.fr www.c.fr' }).message).toMatch(/liens/)
    expect(errorsOf({ ...valid, message: 'Volet bloqué\u0000 depuis hier' }).message).toMatch(/non autorisés/)
  })

  it('refuse un numéro démesuré', () => {
    expect(errorsOf({ ...valid, phone: '0'.repeat(40) }).phone).toBeDefined()
  })
})

describe('contactSchema : téléphone', () => {
  it.each(['06 1 2 3 4 abcd', '06ab345678', '+33 6 12 34 56 7x', '06+12345678'])('refuse « %s »', (phone) => {
    expect(errorsOf({ ...valid, phone }).phone).toBeDefined()
  })
})
