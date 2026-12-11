# Site vitrine — dépannage de menuiseries aluminium

Nuxt 4 (Vue 3 + TypeScript), pages pré-générées en HTML pour le référencement, servies par un serveur Node sur Fly.io.

```bash
pnpm install
pnpm dev         # http://localhost:3000
pnpm test        # tests unitaires (validation du formulaire, e-mail)
pnpm typecheck
pnpm build       # génère .output/ (serveur Node autonome)
pnpm preview     # build + serveur de production en local
pnpm run deploy  # = fly deploy --remote-only
```

## À remplir avant la mise en ligne

- **`shared/business.ts`** : nom, e-mail, adresse, horaires, zone d'intervention, engagements, mentions légales (SIRET, assurance, médiateur de la consommation). Les valeurs marquées comme exemples sont fausses.
- **`shared/services.ts`** : les réparations proposées (une entrée = une page `/reparations/<slug>`), avec les pannes courantes et les interventions. À faire valider par le réparateur.
- **`draft: false`** dans `business.ts` le jour de la mise en ligne. Tant qu'il vaut `true`, le site est en `noindex` (robots.txt `Disallow: /` + balise meta) : visible avec le lien, invisible pour Google.

## Architecture

```
shared/                  données et règles communes au navigateur et au serveur
  business.ts            infos de l'entreprise (le seul fichier « contenu » à remplir)
  services.ts            réparations proposées
  contact.ts             validation du formulaire (zod) + mise en forme de l'e-mail
server/
  api/contact.post.ts    route : pot de miel, limite de débit, validation, envoi
  utils/mailer.ts        envoi par l'API Brevo : seul fichier qui sait comment partent les e-mails
  utils/contact-mails.ts e-mail à l'entreprise + accusé de réception au client (HTML échappé)
  utils/rate-limit.ts    limiteur en mémoire (5 demandes / 10 min / IP)
app/
  pages/                 index, reparations/, reparations/[slug], contact, mentions-legales
  components/            en-tête, barre d'action mobile, formulaire, pictogrammes, dessin de baie…
  composables/           useMenuOpen (état partagé du menu mobile)
  utils/                 navigation
  plugins/               focus sur le titre après chaque navigation (lecteurs d'écran)
  assets/css/main.css    jetons de design (couleurs, typo, espacements), verre, boutons
tests/                   tests unitaires (Vitest)
Dockerfile, fly.toml     image et configuration Fly.io
```

Principes : le contenu vit dans `shared/` (données typées, pas dans les composants) ; la validation est écrite une fois et appliquée des deux côtés ; la route serveur orchestre, les détails (fournisseur d'e-mail, limite de débit) sont dans `server/utils`.

## Référencement

- HTML complet généré au build pour chaque page.
- Titre et description par page, avec la recherche visée et la ville (« Réparation de baie coulissante à Bordeaux »…).
- Données structurées : `LocalBusiness`, `Service` par réparation, fil d'Ariane.
- `sitemap.xml`, `robots.txt`, URL canoniques, Open Graph. Anciennes URL `/prestations/*` redirigées (301) vers `/reparations`.
- Fichiers pré-compressés (Brotli + gzip) : le serveur Node et le proxy Fly ne compressent pas à la volée.

À faire une fois en ligne : fiche **Google Business Profile**, **Google Search Console** avec le sitemap.

## Formulaire de contact

`POST /api/contact` : JSON du site uniquement (origine vérifiée, 16 Ko max), pot de miel, limite de débit par IP, validation zod (`shared/contact.ts`), commune vérifiée dans la liste officielle de l'Aquitaine (`shared/data/communes-aquitaine.json`, régénérée par `pnpm communes`), puis deux e-mails via l'API **Brevo** (`server/utils/mailer.ts`, société française, données en Europe) :

1. **à l'entreprise** (`NUXT_CONTACT_TO`, par défaut l'e-mail de `business.ts`) : toute la demande ; « Répondre » écrit au client ;
2. **au client**, s'il a donné son e-mail : accusé de réception (`server/utils/contact-mails.ts`), sans reprendre son message libre pour que le formulaire ne puisse pas servir à envoyer du spam. **Désactivé tant que le domaine n'est pas validé dans Brevo** (`NUXT_SEND_CLIENT_CONFIRMATION=true` ensuite) : envoyés depuis une adresse Gmail, ces e-mails finiraient en spam.

| Secret Cloudflare | Rôle |
|---|---|
| `NUXT_BREVO_API_KEY` | clé API Brevo (obligatoire) |
| `NUXT_CONTACT_FROM_EMAIL` | expéditeur vérifié dans Brevo (par défaut l'e-mail de `business.ts`) |
| `NUXT_SEND_CLIENT_CONFIRMATION` | `true` une fois le domaine validé |
| `NUXT_CONTACT_TO` | facultatif : autre adresse de réception |

En local sans clé, les deux e-mails sont écrits dans `.data/mails/` (HTML + texte).

## Déploiement (Cloudflare Workers, gratuit)

```bash
npx wrangler login                          # une fois
npx wrangler secret put NUXT_BREVO_API_KEY  # une fois
pnpm run deploy                             # build + wrangler deploy
pnpm run preview                            # build + test local dans le runtime Workers
```

Les pages pré-générées sont servies par le réseau de Cloudflare ; le worker n'exécute que `/api/contact` et les 404. Les en-têtes de sécurité sont écrits dans `.output/public/_headers` au build. L'ancien hébergement Fly.io (`Dockerfile`, `fly.toml`) reste utilisable avec `NITRO_PRESET=node_server` jusqu'à son arrêt.

## Design

- Sobre : blanc, gris, anthracite (RAL 7016) et **une seule couleur vive, le cuivre, réservée aux actions**.
- Verre (« liquid glass ») uniquement pour la navigation : en-tête flottant, menu, barre d'action mobile. Repli opaque si le navigateur ne floute pas ou si l'utilisateur demande moins de transparence.
- Mobile d'abord : l'appel est l'action principale (barre du bas « Appeler / Nous écrire »), texte de 17 px, cibles tactiles de 44 px, menu accessible au clavier.
- Visuels dessinés comme des plans de menuiserie (baie cotée, pictogrammes), en attendant de vraies photos.
- Lighthouse mobile : performance 97–99, accessibilité 100, bonnes pratiques 100.
