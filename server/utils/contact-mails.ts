/**
 * Les deux e-mails d'une demande d'intervention :
 * - à l'entreprise : toute la demande, « Répondre » écrit directement au client ;
 * - au client (s'il a donné son e-mail) : accusé de réception.
 * Fonctions pures (sans dépendance au serveur) : testées dans tests/contact-mails.test.ts.
 *
 * Sécurité : tout ce qu'a saisi le visiteur est échappé avant d'entrer dans le HTML.
 * L'accusé de réception ne reprend PAS le message libre du visiteur : sinon n'importe qui
 * pourrait faire envoyer son texte (publicité, hameçonnage) à une adresse de son choix,
 * depuis la boîte de l'entreprise.
 */
import { business } from '../../shared/business'
import { type ContactData, projectOptions } from '../../shared/contact'

export interface ComposedMail {
  subject: string
  text: string
  html: string
  replyTo?: string
}

export const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const oneLine = (value: string) => value.replace(/\s+/g, ' ').trim()
/** 0612345678 → 06 12 34 56 78 (les numéros internationaux restent tels quels). */
export const formatPhone = (phone: string) => /^0\d{9}$/.test(phone) ? phone.replace(/(\d{2})(?=\d)/g, '$1 ') : phone
const projectLabel = (data: ContactData) => projectOptions.find(o => o.value === data.project)?.label ?? data.project

/** Gabarit commun : simple, lisible dans Gmail, Outlook et sur téléphone (styles en ligne). */
function layout(title: string, body: string) {
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px 12px;background:#f3f3f1;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1b1d1f;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:28px 24px;">
    <p style="margin:0 0 20px;font-size:15px;font-weight:600;color:#383e42;">${escapeHtml(business.name)}</p>
    ${body}
  </div>
  <p style="max-width:560px;margin:16px auto 0;font-size:12px;color:#50555a;text-align:center;">
    ${escapeHtml(business.name)} · ${escapeHtml(business.activity)} · ${escapeHtml(business.serviceArea.label)}
  </p>
</body></html>`
}

const row = (label: string, value: string) => `
    <tr>
      <td style="padding:8px 12px 8px 0;color:#50555a;font-size:14px;vertical-align:top;white-space:nowrap;">${label}</td>
      <td style="padding:8px 0;font-size:15px;vertical-align:top;">${value}</td>
    </tr>`

/** E-mail reçu par l'entreprise. */
export function ownerMail(data: ContactData): ComposedMail {
  const label = projectLabel(data)
  const phone = formatPhone(data.phone)
  const email = data.email || 'non renseigné'
  return {
    subject: oneLine(`Demande d’intervention · ${label} · ${data.town}`),
    replyTo: data.email || undefined,
    text: [
      'Nouvelle demande d’intervention depuis le site.',
      '',
      `Nom : ${data.name}`,
      `Téléphone : ${phone}`,
      `E-mail : ${email}`,
      `Commune : ${data.town}`,
      `Concerne : ${label}`,
      '',
      'Message :',
      data.message,
      '',
      data.email ? 'Répondre à cet e-mail écrit directement au client.' : 'Pas d’e-mail : rappeler le client par téléphone.',
    ].join('\n'),
    html: layout('Demande d’intervention', `
    <h1 style="margin:0 0 4px;font-size:22px;line-height:1.3;">Nouvelle demande d’intervention</h1>
    <p style="margin:0 0 20px;color:#50555a;font-size:15px;">${escapeHtml(label)} · ${escapeHtml(data.town)}</p>
    <table role="presentation" style="border-collapse:collapse;width:100%;">
      ${row('Nom', escapeHtml(data.name))}
      ${row('Téléphone', `<a href="tel:${escapeHtml(data.phone)}" style="color:#a8431c;font-weight:600;">${escapeHtml(phone)}</a>`)}
      ${row('E-mail', data.email ? `<a href="mailto:${escapeHtml(data.email)}" style="color:#a8431c;">${escapeHtml(data.email)}</a>` : 'non renseigné')}
      ${row('Commune', escapeHtml(data.town))}
      ${row('Concerne', escapeHtml(label))}
    </table>
    <p style="margin:20px 0 6px;color:#50555a;font-size:14px;">Message</p>
    <div style="padding:14px 16px;background:#f3f3f1;border-radius:10px;font-size:15px;line-height:1.55;white-space:pre-wrap;">${escapeHtml(data.message)}</div>
    <p style="margin:20px 0 0;color:#50555a;font-size:13px;">
      ${data.email ? 'Répondre à cet e-mail écrit directement au client.' : 'Pas d’e-mail : rappeler le client par téléphone.'}
    </p>`),
  }
}

/** Accusé de réception envoyé au client, seulement s'il a donné son e-mail. */
export function clientMail(data: ContactData): ComposedMail {
  const label = projectLabel(data)
  return {
    subject: `Votre demande a bien été reçue · ${business.name}`,
    replyTo: business.email,
    text: [
      `Bonjour ${data.name},`,
      '',
      `Nous avons bien reçu votre demande d’intervention (${label}, ${data.town}).`,
      `Nous vous rappelons ${business.responseDelay} au ${formatPhone(data.phone)}.`,
      '',
      `Si c’est urgent, appelez-nous directement au ${business.phone.display}.`,
      '',
      `À bientôt,`,
      business.name,
      '',
      'Vous recevez cet e-mail car votre adresse a été saisie dans le formulaire de contact de notre site.',
      'Si ce n’est pas vous, ignorez simplement ce message.',
    ].join('\n'),
    html: layout('Demande reçue', `
    <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">Votre demande a bien été reçue</h1>
    <p style="margin:0 0 12px;font-size:16px;line-height:1.55;">Bonjour ${escapeHtml(data.name)},</p>
    <p style="margin:0 0 12px;font-size:16px;line-height:1.55;">
      Nous avons bien reçu votre demande d’intervention :
      <strong>${escapeHtml(label)}</strong>, ${escapeHtml(data.town)}.
    </p>
    <p style="margin:0 0 20px;font-size:16px;line-height:1.55;">
      Nous vous rappelons ${escapeHtml(business.responseDelay)} au <strong>${escapeHtml(formatPhone(data.phone))}</strong>.
    </p>
    <p style="margin:0 0 20px;padding:14px 16px;background:#f3f3f1;border-radius:10px;font-size:15px;">
      C’est urgent ? Appelez-nous au
      <a href="tel:${escapeHtml(business.phone.e164)}" style="color:#a8431c;font-weight:600;">${escapeHtml(business.phone.display)}</a>
    </p>
    <p style="margin:0;font-size:16px;">À bientôt,<br>${escapeHtml(business.name)}</p>
    <p style="margin:24px 0 0;color:#50555a;font-size:12px;line-height:1.5;">
      Vous recevez cet e-mail car votre adresse a été saisie dans le formulaire de contact de notre site.
      Si ce n’est pas vous, ignorez simplement ce message.
    </p>`),
  }
}
