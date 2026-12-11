import { business } from './shared/business'

const preset = process.env.NITRO_PRESET || 'cloudflare_module'
const onCloudflare = preset.startsWith('cloudflare')

if (business.draft) {
  console.warn('\n⚠️  shared/business.ts : draft = true → le site est marqué « noindex » (invisible pour Google).\n')
}

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },

  modules: ['@nuxtjs/seo', '@nuxt/fonts', '@nuxt/icon'],

  css: ['~/assets/css/main.css'],

  // Ce fichier n'importe business.ts qu'au démarrage (description Google, fiche entreprise…) :
  // on redémarre le serveur de dev quand il change, sinon ces valeurs resteraient figées.
  watch: [/shared[\\/]business\.ts$/],

  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [
        { name: 'theme-color', content: '#ffffff' },
        // Le site est dessiné en clair : on interdit l'assombrissement automatique
        // de certains navigateurs (Chrome, Samsung Internet), qui inverse les couleurs.
        { name: 'color-scheme', content: 'only light' },
      ],
    },
  },

  /** Configuration commune à tous les modules SEO (sitemap, robots, schema.org, balises meta). */
  site: {
    url: business.url,
    name: business.name,
    description: `${business.activity} à ${business.address.city} : baies coulissantes, volets roulants, fenêtres, portes, vitrages et portails. Réparation et dépannage.`,
    defaultLocale: 'fr',
    separator: '·',
    indexable: !business.draft,
  },

  /** Fiche entreprise lue par Google (données structurées LocalBusiness). */
  schemaOrg: {
    identity: {
      '@type': ['Organization', 'LocalBusiness', 'HomeAndConstructionBusiness'],
      'name': business.name,
      'url': business.url,
      'logo': '/favicon.svg',
      'telephone': business.phone.e164,
      'email': business.email,
      'address': {
        addressLocality: business.address.city,
        addressRegion: business.address.region,
        addressCountry: business.address.country,
      },
      'geo': business.geo,
      'areaServed': business.serviceArea.areas,
      'openingHoursSpecification': business.openingHours,
    },
  },

  // Images Open Graph générées : à activer plus tard, avec de vraies photos.
  ogImage: { enabled: false },
  // Service worker anti-décalage de versions : inutile pour un site vitrine.
  skewProtection: { enabled: false },
  // llms.txt et copies Markdown des pages pour les IA : superflu ici, et alourdit le worker.
  aiReady: { enabled: false },

  fonts: {
    // Téléchargée au build et servie depuis le site : aucun appel à Google côté visiteur (RGPD).
    families: [{ name: 'Instrument Sans', provider: 'google', weights: ['400 700'], subsets: ['latin'], global: true }],
  },

  icon: {
    mode: 'svg',
    serverBundle: { collections: ['lucide'] },
    clientBundle: { scan: true },
  },

  /**
   * Envoi des e-mails par l'API Brevo (secrets Cloudflare, jamais dans le code) :
   * - NUXT_BREVO_API_KEY : clé API Brevo (obligatoire) ;
   * - NUXT_CONTACT_TO : qui reçoit les demandes (par défaut l'e-mail de business.ts) ;
   * - NUXT_CONTACT_FROM_EMAIL / NUXT_CONTACT_FROM_NAME : expéditeur, vérifié dans Brevo ;
   * - NUXT_SEND_CLIENT_CONFIRMATION=true : envoyer l'accusé de réception au client. À activer
   *   une fois le nom de domaine validé dans Brevo : depuis une adresse Gmail, ces e-mails
   *   finiraient le plus souvent dans les spams.
   */
  runtimeConfig: {
    brevoApiKey: '',
    contactTo: business.email,
    contactFromEmail: business.email,
    contactFromName: business.name,
    sendClientConfirmation: false,
  },



  // Anciennes adresses (avant le passage au dépannage) : on renvoie vers les réparations.
  routeRules: {
    // En-têtes de sécurité, en production seulement (le serveur de dev a besoin d'outils
    // que ces règles bloqueraient). Le site ne charge rien d'extérieur : tout vient de lui.
    ...(process.env.NODE_ENV === 'production'
      ? {
          '/**': {
            headers: {
              'Content-Security-Policy': [
                "default-src 'self'",
                "script-src 'self' 'unsafe-inline'",
                "style-src 'self' 'unsafe-inline'",
                "img-src 'self' data:",
                "font-src 'self'",
                "connect-src 'self'",
                "object-src 'none'",
                "base-uri 'self'",
                "form-action 'self'",
                "frame-ancestors 'none'",
              ].join('; '),
              'Strict-Transport-Security': 'max-age=31536000',
              'X-Content-Type-Options': 'nosniff',
              'X-Frame-Options': 'DENY',
              'Referrer-Policy': 'strict-origin-when-cross-origin',
              'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
            },
          },
        }
      : {}),
    '/prestations': { redirect: { to: '/reparations', statusCode: 301 } },
    '/prestations/**': { redirect: { to: '/reparations', statusCode: 301 } },
  },

  nitro: {
    // Cloudflare Workers (gratuit) : les pages, générées au build, sont servies directement
    // par le réseau de Cloudflare ; le worker n'exécute que /api/contact et les pages 404.
    // L'ancien serveur Node (Fly.io, Dockerfile) se construit avec NITRO_PRESET=node_server.
    preset,
    // Cloudflare compresse lui-même ; le serveur Node, non.
    compressPublicAssets: onCloudflare ? false : { gzip: true, brotli: true },
    prerender: {
      crawlLinks: true,
      routes: ['/', '/sitemap.xml', '/robots.txt'],
      // Sur Cloudflare : /reparations → reparations.html (et non reparations/index.html),
      // sinon Cloudflare redirige /reparations vers /reparations/.
      autoSubfolderIndex: !onCloudflare,
    },
  },
})
