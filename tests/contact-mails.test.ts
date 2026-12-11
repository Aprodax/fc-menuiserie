import { describe, expect, it } from 'vitest'
import { business } from '../shared/business'
import { contactSchema, type ContactInput } from '../shared/contact'
import { clientMail, escapeHtml, ownerMail } from '../server/utils/contact-mails'

const input: ContactInput = {
  name: 'Jeanne Martin',
  phone: '06 12 34 56 78',
  email: 'jeanne@exemple.fr',
  town: 'Mérignac (33700)',
  project: 'volets-roulants',
  message: 'Le volet de la cuisine est bloqué <b>à mi-hauteur</b>. Voir http://pirate.example',
}
const data = contactSchema.parse(input)

describe('e-mail à l’entreprise', () => {
  const mail = ownerMail(data)

  it('a un sujet clair sur une ligne et permet de répondre au client', () => {
    expect(mail.subject).toBe('Demande d’intervention · Volets roulants · Mérignac (33700)')
    expect(mail.replyTo).toBe('jeanne@exemple.fr')
    expect(mail.text).toContain('Téléphone : 06 12 34 56 78')
  })

  it('échappe tout ce qu’a saisi le visiteur dans le HTML', () => {
    expect(mail.html).not.toContain('<b>à mi-hauteur</b>')
    expect(mail.html).toContain('&lt;b&gt;à mi-hauteur&lt;/b&gt;')
    expect(escapeHtml(`"<x>'&`)).toBe('&quot;&lt;x&gt;&#39;&amp;')
  })

  it('sans e-mail client : pas d’adresse de réponse, consigne de rappel', () => {
    const noEmail = ownerMail(contactSchema.parse({ ...input, email: '' }))
    expect(noEmail.replyTo).toBeUndefined()
    expect(noEmail.text).toContain('rappeler le client par téléphone')
  })
})

describe('accusé de réception au client', () => {
  const mail = clientMail(data)

  it('confirme la demande, le rappel et le numéro de l’entreprise', () => {
    expect(mail.subject).toBe(`Votre demande a bien été reçue · ${business.name}`)
    expect(mail.text).toContain('Bonjour Jeanne Martin')
    expect(mail.text).toContain('Volets roulants, Mérignac (33700)')
    expect(mail.text).toContain(business.phone.display)
    expect(mail.replyTo).toBe(business.email)
  })

  it('ne reprend jamais le message libre (sinon le formulaire servirait à envoyer du spam)', () => {
    expect(mail.text).not.toContain('pirate.example')
    expect(mail.html).not.toContain('pirate.example')
    expect(mail.html).not.toContain('mi-hauteur')
  })
})
