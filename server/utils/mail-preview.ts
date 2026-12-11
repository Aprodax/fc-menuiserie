import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { ComposedMail } from './contact-mails'

/** En développement : écrit les e-mails dans .data/mails (HTML + texte) au lieu de les envoyer. */
export async function previewMails(mails: (readonly [string, ComposedMail])[]) {
  const dir = join(process.cwd(), '.data', 'mails')
  await mkdir(dir, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  for (const [who, mail] of mails) {
    const base = join(dir, `${stamp}-${who}`)
    await writeFile(`${base}.html`, mail.html)
    await writeFile(`${base}.txt`, `Objet : ${mail.subject}\nRépondre à : ${mail.replyTo ?? '-'}\n\n${mail.text}`)
    console.info(`[contact] Aperçu de l’e-mail « ${who} » : ${base}.html`)
  }
}
