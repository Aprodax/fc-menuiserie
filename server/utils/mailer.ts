/**
 * Envoi d'e-mails par l'API de Brevo (société française, données hébergées en Europe) :
 * c'est le seul fichier qui sait comment les e-mails partent.
 * (Cloudflare Workers ne permet pas l'envoi SMTP classique, d'où une API.)
 * Doc : https://developers.brevo.com/reference/sendtransacemail
 */
export interface Mail {
  to: string
  subject: string
  text: string
  html: string
  replyTo?: string
}

export interface BrevoOptions {
  apiKey: string
  /** Expéditeur : adresse vérifiée dans Brevo (expéditeur ou domaine validé). */
  fromEmail: string
  fromName: string
}

export async function sendMail(mail: Mail, { apiKey, fromEmail, fromName }: BrevoOptions) {
  await $fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': apiKey, 'accept': 'application/json' },
    body: {
      sender: { name: fromName, email: fromEmail },
      to: [{ email: mail.to }],
      replyTo: mail.replyTo ? { email: mail.replyTo } : undefined,
      subject: mail.subject,
      textContent: mail.text,
      htmlContent: mail.html,
    },
    timeout: 10_000,
  })
}
