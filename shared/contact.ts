import { z } from 'zod'
import { isAquitainePostalCode } from './communes'
import { services } from './services'

/** Choix proposés dans le formulaire : les menuiseries réparées + « Autre ». */
export const projectOptions = [
  ...services.map(s => ({ value: s.slug, label: s.title })),
  { value: 'autre', label: 'Autre' },
]

const projectValues = projectOptions.map(o => o.value) as [string, ...string[]]

/** Accepte « 06 12 34 56 78 », « 06.12.34.56.78 », « +33 6 12 34 56 78 »… */
export const normalizePhone = (value: string) => value.replace(/[\s.\-()]/g, '')
const phonePattern = /^(?:0[1-9]\d{8}|\+\d{8,15}|00\d{8,15})$/

/** Espaces multiples (et espaces insécables) ramenés à un seul espace. */
const collapseSpaces = (value: string) => value.replace(/\s+/g, ' ').trim()
/** Nom de personne : lettres (accents compris), espaces, tirets, apostrophes, points. */
const personPattern = /^\p{L}[\p{L}\p{M} '’.-]*$/u
/**
 * Commune : lettres, espaces, tirets, apostrophes (« Saint-Médard-en-Jalles », « L’Isle-d’Espagnac »),
 * suivie du code postal quand elle a été choisie dans la liste : « Mérignac (33700) ».
 */
const townPattern = /^\p{L}[\p{L}\p{M} '’-]*\p{L}(?: \(\d{5}\))?$/u
/** Caractères de contrôle invisibles (sauf retours à la ligne et tabulations). */
const controlChars = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/
const countLinks = (value: string) => (value.match(/https?:\/\/|www\./gi) ?? []).length

/**
 * Règles de validation partagées : le formulaire les utilise pour guider
 * la saisie, et l'API les réapplique (ne jamais faire confiance au navigateur).
 */
export const contactSchema = z.object({
  name: z.string().transform(collapseSpaces)
    .pipe(z.string()
      .min(2, 'Indiquez votre nom.')
      .max(80, 'Ce nom est trop long (80 caractères maximum).')
      .regex(personPattern, 'Utilisez uniquement des lettres, espaces, tirets ou apostrophes.')),
  phone: z.string().trim()
    .min(1, 'Indiquez votre numéro de téléphone pour que nous puissions vous rappeler.')
    .max(30, 'Ce numéro est trop long.')
    .regex(/^\+?[\d\s.\-()]+$/, 'Ce numéro ne doit contenir que des chiffres (et le signe + pour l’indicatif).')
    .transform(normalizePhone)
    .pipe(z.string().regex(phonePattern, 'Ce numéro ne semble pas valide : 10 chiffres, par exemple 06 12 34 56 78.')),
  email: z.string().trim()
    .max(254, 'Cette adresse est trop longue.')
    .refine(v => v === '' || z.email().safeParse(v).success, 'Adresse e-mail incomplète, par exemple nom@exemple.fr.'),
  town: z.string().transform(collapseSpaces)
    .pipe(z.string()
      .min(2, 'Indiquez votre commune.')
      .max(70, 'Ce nom de commune est trop long.')
      .regex(townPattern, 'Choisissez votre commune dans la liste, ou écrivez son nom en lettres (par exemple Mérignac).')
      .refine(v => !/\(\d{5}\)$/.test(v) || isAquitainePostalCode(v.slice(-6, -1)), 'Nous intervenons uniquement à Bordeaux et en Aquitaine.')),
  project: z.enum(projectValues, 'Choisissez ce qui est en panne dans la liste.'),
  message: z.string().trim()
    .min(10, 'Décrivez la panne en quelques mots (10 caractères minimum).')
    .max(3000, 'Votre message est trop long (3 000 caractères maximum).')
    .refine(v => !controlChars.test(v), 'Votre message contient des caractères non autorisés.')
    .refine(v => countLinks(v) <= 2, 'Votre message contient trop de liens.'),
})

/** Ce que saisit le visiteur. */
export type ContactInput = z.input<typeof contactSchema>
/** Ce qui sort de la validation (espaces retirés, téléphone normalisé). */
export type ContactData = z.output<typeof contactSchema>
export type ContactField = keyof ContactInput
