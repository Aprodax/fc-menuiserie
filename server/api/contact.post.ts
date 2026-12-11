import { z } from 'zod'
import { buildIndex, type CommuneRow, isKnownCommune } from '#shared/communes'
import { contactSchema } from '#shared/contact'
import communes from '#shared/data/communes-aquitaine.json'

const communeIndex = buildIndex(communes as CommuneRow[])

/** Reçoit une demande d'intervention, la valide et l'envoie par e-mail à l'entreprise. */
export default defineEventHandler(async (event) => {
  // Seulement du JSON (le formulaire du site) : un autre site ne peut pas envoyer de JSON
  // sans autorisation du navigateur, ce qui bloque les envois forgés depuis l'extérieur.
  if (!getRequestHeader(event, 'content-type')?.startsWith('application/json')) {
    throw createError({ statusCode: 415, statusMessage: 'Format non accepté' })
  }
  // Si le navigateur indique d'où vient la requête, ce doit être ce site.
  const origin = getRequestHeader(event, 'origin')
  const originHost = origin ? URL.parse(origin)?.host : undefined
  if (origin && originHost !== getRequestHost(event, { xForwardedHost: true })) {
    throw createError({ statusCode: 403, statusMessage: 'Origine refusée' })
  }
  // Un formulaire rempli au maximum pèse moins de 5 Ko : on refuse les envois démesurés.
  if (Number(getRequestHeader(event, 'content-length') ?? 0) > 16_384) {
    throw createError({ statusCode: 413, statusMessage: 'Demande trop volumineuse' })
  }

  const body = await readBody<Record<string, unknown> | null>(event)

  // Pot de miel : champ invisible pour un humain, rempli par les robots.
  // On répond « OK » sans rien envoyer pour ne pas les renseigner.
  if (typeof body?.website === 'string' && body.website !== '') {
    return { ok: true }
  }

  // Cloudflare transmet l'adresse réelle du visiteur dans CF-Connecting-IP.
  const ip = getRequestHeader(event, 'cf-connecting-ip') ?? getRequestIP(event, { xForwardedFor: true }) ?? 'inconnue'
  if (isRateLimited(ip)) {
    throw createError({ statusCode: 429, statusMessage: 'Trop de demandes' })
  }

  const parsed = contactSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Formulaire incomplet',
      data: { fieldErrors: z.flattenError(parsed.error).fieldErrors },
    })
  }

  // La commune doit exister dans la zone d'intervention (liste officielle embarquée).
  if (!isKnownCommune(communeIndex, parsed.data.town)) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Formulaire incomplet',
      data: { fieldErrors: { town: ['Cette commune n’est pas dans notre zone (Bordeaux et Aquitaine). Choisissez-la dans la liste.'] } },
    })
  }

  const data = parsed.data
  const config = useRuntimeConfig(event)
  const toOwner = ownerMail(data)
  const toClient = data.email ? clientMail(data) : undefined

  if (!config.brevoApiKey) {
    if (import.meta.dev) {
      // En local sans clé : les e-mails sont écrits dans .data/mails pour les relire.
      const { previewMails } = await import('../utils/mail-preview')
      await previewMails([['entreprise', toOwner], ...(toClient ? [['client', toClient] as const] : [])])
      return { ok: true }
    }
    console.error('[contact] NUXT_BREVO_API_KEY manquante : aucun e-mail ne peut partir')
    throw createError({ statusCode: 503, statusMessage: 'Envoi indisponible' })
  }

  const brevo = { apiKey: config.brevoApiKey, fromEmail: config.contactFromEmail, fromName: config.contactFromName }

  // 1. La demande à l'entreprise : si elle ne part pas, le visiteur doit le savoir (et appeler).
  try {
    await sendMail({ ...toOwner, to: config.contactTo }, brevo)
  }
  catch (error) {
    console.error('[contact] Échec de l’envoi à l’entreprise', error)
    throw createError({ statusCode: 502, statusMessage: 'Envoi impossible' })
  }

  // 2. L'accusé de réception au client, une fois le domaine validé (NUXT_SEND_CLIENT_CONFIRMATION).
  // Un échec ne bloque rien : la demande, elle, est bien arrivée.
  if (toClient && config.sendClientConfirmation) {
    try {
      await sendMail({ ...toClient, to: data.email }, brevo)
    }
    catch (error) {
      console.error('[contact] Demande transmise, mais échec de l’accusé de réception au client', error)
    }
  }

  return { ok: true }
})
