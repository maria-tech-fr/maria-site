/**
 * Seed de l'article « Référent IA interne : le rôle qui accélère l'adoption
 * en entreprise »
 *
 * Auteur : Matthieu SEILLER (Directeur stratégique) — `auteur-matthieu-seiller`.
 * Catégorie : Méthode & gouvernance — `articleCategorie-methode-gouvernance`.
 * Featured : false.
 *
 * Pattern paire HERNANDEZ / SEILLER sur la formation IA (même CTA
 * /besoins/former-equipes-ia) :
 *  - HERNANDEZ publié 2026-12-15 (méthode opérationnelle, vagues, formats,
 *    paliers de budget) → /blog/former-equipes-ia-sans-casser-production
 *  - SEILLER (cet article) publié 2026-12-22 (angle organisationnel : profil,
 *    missions, positionnement, impact du référent IA interne).
 *
 * Cross-link vers l'article HERNANDEZ dans la section « Un profil mi-métier
 * mi-outils » (le référent est l'incarnation de la vague 2 décrite par
 * HERNANDEZ). Le lien retour est posé côté HERNANDEZ dans sa section « La
 * méthode en trois vagues », publié dans le même commit.
 *
 * Lien éditorial vers /besoins/former-equipes-ia dans la conclusion.
 *
 * Sources cliquables (3 URLs 2026 vérifiées HTTP 200) :
 *  - Microsoft France / YouGov, étude 12 fév. 2026 : LIEN sur la mention.
 *  - Institut Montaigne, note d'action juin 2026 (PDF) : LIEN sur la mention.
 *  - BCG Applied AI Index, 30 sept. 2026 : LIEN sur la mention.
 *
 * Choix éditoriaux vs brief :
 *  - DÉFINITION condensée de 417 → 396 chars (limite Sanity 400) sans
 *    perdre les éléments clés du profil référent.
 *  - inArticleCta yellow ajouté après le TABLEAU de positionnement
 *    (moment arbitrage organisationnel), libellé « En savoir plus → ».
 *  - CITATION Matthieu SEILLER laissée telle quelle en clôture d'article
 *    (elle clôt déjà « Comment mesurer son impact »).
 *  - Le "[CTA]" final du brief est absorbé par sidebarCta.
 *
 * Lancement :
 *   node --env-file=.env.local scripts/seed-article-referent-ia-interne.mjs
 */

import { createClient } from '@sanity/client'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-04-19'
const token = process.env.SANITY_API_WRITE_TOKEN

if (!projectId || !dataset || !token) {
  console.error('Variables manquantes')
  process.exit(1)
}

const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false })

let keyCounter = 0
const k = (prefix = 'b') => `${prefix}-${++keyCounter}`

function parseInline(text) {
  const REGEX = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g
  const parts = text.split(REGEX).filter(Boolean)
  const children = []
  const markDefs = []
  for (const part of parts) {
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (linkMatch) {
      const [, linkText, url] = linkMatch
      const isExternal = url.startsWith('http://') || url.startsWith('https://')
      const key = k('link')
      markDefs.push({ _key: key, _type: 'link', href: url, blank: isExternal })
      children.push({ _type: 'span', _key: k('s'), text: linkText, marks: [key] })
    } else if (part.startsWith('**') && part.endsWith('**')) {
      children.push({ _type: 'span', _key: k('s'), text: part.slice(2, -2), marks: ['strong'] })
    } else if (part.startsWith('*') && part.endsWith('*') && !part.startsWith('**')) {
      children.push({ _type: 'span', _key: k('s'), text: part.slice(1, -1), marks: ['em'] })
    } else {
      children.push({ _type: 'span', _key: k('s'), text: part, marks: [] })
    }
  }
  return { children, markDefs }
}

const paragraph = (text) => {
  const { children, markDefs } = parseInline(text)
  return { _type: 'block', _key: k('p'), style: 'normal', markDefs, children }
}
const h2 = (text) => ({
  _type: 'block', _key: k('h2'), style: 'h2', markDefs: [],
  children: [{ _type: 'span', _key: k('s'), text, marks: [] }],
})
const h3 = (text) => ({
  _type: 'block', _key: k('h3'), style: 'h3', markDefs: [],
  children: [{ _type: 'span', _key: k('s'), text, marks: [] }],
})
const callout = (titre, texte) => ({ _type: 'callout', _key: k('co'), titre, texte })
const warning = (titre, texte) => ({ _type: 'warning', _key: k('wa'), titre, texte })
const definition = (terme, def) => ({ _type: 'definition', _key: k('df'), terme, definition: def })
const avisMaria = ({ titre, texte, signature }) => {
  const out = { _type: 'avisMaria', _key: k('am'), texte }
  if (titre) out.titre = titre
  if (signature) out.signature = signature
  return out
}
const tableau = ({ legende, enTetes, lignes }) => ({
  _type: 'tableau', _key: k('tb'),
  ...(legende ? { legende } : {}),
  enTetes,
  lignes: lignes.map((cellules) => ({ _type: 'ligne', _key: k('lg'), cellules })),
})
const quoteAttribuee = ({ texte, auteur, role }) => ({
  _type: 'quoteAttribuee', _key: k('qa'), texte, auteur,
  ...(role ? { role } : {}),
})
const inArticleCta = ({ titre, description, lienLibelle, lienHref, variant = 'yellow' }) => ({
  _type: 'inArticleCta', _key: k('cta'), titre, description, lienLibelle, lienHref, variant,
})

const ARTICLE = {
  _id: 'article-referent-ia-interne-adoption-entreprise',
  _type: 'article',
  slug: { _type: 'slug', current: 'referent-ia-interne-adoption-entreprise' },
  titre: 'Référent IA interne : le rôle qui accélère l’adoption en entreprise',
  sousTitre:
    '80 % des dirigeants français utilisent l’IA chaque semaine, mais 71 % des cadres non-dirigeants n’ont encore reçu aucune formation. Un référent interne est la pièce qui manque.',
  intro:
    'Le référent IA interne n’est pas un expert technique. C’est le profil mi-métier mi-outils qui transforme une intention de direction en pratique quotidienne. Sans lui, un plan IA devient un stock de licences inutilisées.',
  publishedAt: '2026-12-22T09:00:00.000Z',
  readingTime: 6,
  featured: false,
  categorie: { _type: 'reference', _ref: 'articleCategorie-methode-gouvernance' },
  auteur: { _type: 'reference', _ref: 'auteur-matthieu-seiller' },

  tldr: [
    '80 % des dirigeants français utilisent l’IA générative au moins une fois par semaine, mais 71 % des cadres non-dirigeants n’ont encore reçu aucune formation (Microsoft France / YouGov, février 2026).',
    'Le shadow AI est devenu massif : 61 % des utilisateurs passent par des comptes personnels, hors cadre de l’entreprise.',
    'L’Institut Montaigne identifie la qualité de l’intégration organisationnelle comme le facteur décisif, devant le choix des outils.',
    'Le référent IA interne est, selon notre expérience maria, la pièce organisationnelle qui transforme une intention de direction en pratique quotidienne.',
    'Son profil n’est pas technique. C’est un collaborateur métier qui parle outil, avec 0,5 ETP alloué et quatre missions claires.',
  ],

  body: [
    h2('Pourquoi un plan IA sans référent cale'),
    paragraph(
      'L’écart entre l’intention et la pratique IA est aujourd’hui documenté avec précision. L’[étude Microsoft France menée par YouGov en janvier 2026](https://news.microsoft.com/source/emea/2026/02/etude-microsoft-france-lusage-de-lia-progresse-dans-les-entreprises-francaises-mais-se-heurte-a-un-manque-daccompagnement/?lang=fr) auprès de 657 cadres et dirigeants d’entreprises françaises montre que 80 % des dirigeants utilisent l’IA générative au moins une fois par semaine, mais que 71 % des cadres non-dirigeants n’ont encore reçu aucune formation. La direction est embarquée, les équipes ne suivent pas.',
    ),
    paragraph(
      'Deuxième signal fort de la même étude, 61 % des utilisateurs d’IA passent par des comptes personnels pour l’utiliser au travail, en dehors de tout cadre d’entreprise. C’est le « shadow AI » : une adoption de contournement, sans accompagnement, sans validation d’usage, sans traçabilité. Cette pratique signale que les équipes veulent utiliser l’IA, mais qu’elles ne trouvent ni outil interne ni interlocuteur pour les guider.',
    ),
    paragraph(
      'L’[Institut Montaigne, dans sa note d’action de juin 2026 sur l’intégration de l’IA en entreprise](https://www.institutmontaigne.org/ressources/pdfs/publications/note-ia-en-entreprise-le-guide-dune-integration-maitrisee.pdf), formule le constat autrement. Le problème n’est pas un retard d’adoption, il est un défaut d’intégration. Les déploiements restent en surface. La valeur se construit dans la qualité de l’articulation entre métier, technique et gouvernance. Un plan IA qui n’a pas d’interlocuteur dédié côté opérationnel ne produit pas de résultat durable.',
    ),
    callout(
      'À retenir',
      'Le référent IA interne n’est pas un bonus d’organisation, c’est le point de passage qui manque entre la direction qui a voulu le plan, le prestataire qui l’a cadré, et les équipes qui doivent l’utiliser. Sans ce point de passage, les trois se parlent par-dessus l’organisation, et le plan s’essouffle.',
    ),

    h2('Un profil mi-métier mi-outils, pas un expert technique'),
    paragraph(
      'L’erreur classique consiste à chercher un référent IA dans les équipes techniques. C’est la mauvaise piste. Un développeur qui connaît les API est utile pour une intégration ponctuelle, pas pour une démultiplication métier. Le bon référent est ailleurs.',
    ),
    definition(
      'Référent IA interne',
      'Un référent IA interne est un collaborateur métier (3 à 10 ans d’expérience dans son domaine) qui s’est approprié les outils IA génériques et sait traduire les besoins de son équipe en cas d’usage concrets. Il n’écrit pas de code : il écrit des prompts, teste des outils, documente des procédures, forme ses pairs. Son autorité tient à sa connaissance fine du métier, pas à l’expertise technique.',
    ),
    paragraph(
      'Ce profil existe souvent déjà dans l’entreprise, sans qu’on le sache. Sur les projets que nous cadrons chez maria, nous repérons systématiquement ce « référent de fait » qui a construit son propre gabarit de compte-rendu assisté IA, codifié ses prompts dans un document partagé, ou monté un tableau de bord avec l’aide d’un assistant conversationnel. Dans tous les cas, le rôle émerge avant d’être nommé. Le nommer officiellement ne fait que donner du temps et du poids à une pratique existante.',
    ),
    paragraph(
      'L’Institut Montaigne confirme indirectement cette logique quand elle décrit les compétences construites « dans les équipes projet, au fil du travail, plutôt que par la seule formation ». Le référent est le canal par lequel ces compétences se diffusent. Il est aussi l’incarnation concrète de la vague 2 décrite dans notre article compagnon [Former ses équipes à l’IA : par où commencer sans casser la production](/blog/former-equipes-ia-sans-casser-production), celle qui cible les rôles-pivot.',
    ),

    h2('Les quatre missions d’un référent IA'),
    paragraph(
      'Sur nos projets, nous structurons le rôle autour de quatre missions, dans cet ordre de priorité.',
    ),
    paragraph(
      '**La veille outils et pratiques.** Suivre les évolutions des outils IA utilisés dans son métier, tester les nouveautés, trier ce qui est bruit et ce qui est utile.',
    ),
    paragraph(
      '**Le cadrage des cas d’usage.** Transformer une demande vague d’un collègue en un cas d’usage précis, choisir le bon outil, valider que le résultat atteint le niveau attendu.',
    ),
    paragraph(
      '**La démultiplication.** Former ses pairs en interne, animer des ateliers courts, documenter les pratiques qui marchent, partager des prompts et des gabarits.',
    ),
    paragraph(
      '**Le retour terrain.** Faire remonter à la direction et au prestataire les blocages rencontrés, les demandes d’outils manquants, les signaux faibles d’usage.',
    ),
    paragraph(
      'Ces quatre missions définissent une charge d’environ 0,5 ETP sur les 12 premiers mois d’un plan IA. Elle peut descendre à 0,3 ETP une fois que la pratique est installée.',
    ),
    warning(
      'Point de vigilance',
      'Le piège le plus fréquent est de nommer un référent IA sans lui donner le temps du rôle. Une fiche de poste modifiée qui ajoute « sera référent IA » sans ajuster la charge opérationnelle conduit systématiquement à un abandon du rôle dans les 3 à 6 mois. La règle n’est pas négociable : allocation explicite de temps, validée par le manager, protégée en comité.',
    ),

    h2('Dans quelle équipe l’installer, à qui il rapporte'),
    paragraph(
      'Trois options structurent le positionnement du référent IA, chacune avec ses avantages et ses pièges.',
    ),
    tableau({
      enTetes: ['Positionnement', 'Avantage principal', 'Piège à éviter'],
      lignes: [
        ['Rattaché à son équipe métier d’origine', 'Légitimité métier forte, ancrage dans le réel', 'Étouffement si le manager n’ajuste pas la charge'],
        ['Rattaché à une direction transverse (DSI, RH, Transfo)', 'Vue d’ensemble, ressource inter-équipes', 'Perte de légitimité si perçu comme un éloignement du terrain'],
        ['Rattaché directement à la direction générale', 'Poids politique, arbitrage rapide', 'Coût politique élevé en cas d’échec, concentration sur une personne'],
      ],
    }),
    paragraph(
      'Nous recommandons chez maria l’option 1 pour les PME et ETI, l’option 2 pour les groupes multi-sites ou multi-métiers. L’option 3 n’est pertinente qu’en phase de lancement, pour signaler un engagement fort de la direction.',
    ),
    paragraph(
      'Cette grille rejoint ce que l’Institut Montaigne appelle « la redéfinition du rôle des managers intermédiaires, qui deviennent responsables de la délégation et de la qualité des décisions ». Le référent IA est, dans cette lecture, le prolongement opérationnel d’une gouvernance qui doit descendre dans les équipes.',
    ),
    inArticleCta({
      titre: 'Cadrer le rôle de référent IA chez vous',
      description:
        '30 minutes pour identifier les profils, poser l’allocation de temps et aligner le positionnement avec votre organisation.',
      lienLibelle: 'En savoir plus →',
      lienHref: '/besoins/former-equipes-ia',
      variant: 'yellow',
    }),
    avisMaria({
      texte:
        'Le choix du référent IA pèse plus lourd que le choix des outils. Les études convergent sur un point : l’écart entre les entreprises qui tirent de la valeur de l’IA et les autres ne tient ni au budget ni à la technologie choisie, il tient à la qualité de l’intégration organisationnelle. Le référent interne est le levier le plus simple et le moins coûteux pour activer cette intégration.',
      signature: 'Matthieu SEILLER',
    }),

    h2('Comment mesurer son impact'),
    paragraph(
      'Le référent IA n’a pas vocation à produire des livrables comptabilisables. Son impact se lit dans la pratique de son équipe. Quatre indicateurs suffisent à le suivre.',
    ),
    paragraph(
      'Le taux de collaborateurs ayant au moins un usage IA hebdomadaire dans son périmètre, mesuré par trace d’utilisation ou par auto-déclaration encadrée. Le nombre de cas d’usage documentés et partagés dans la bibliothèque interne, mois par mois. Le délai moyen entre une demande d’aide IA et sa résolution, qui mesure la réactivité et l’accessibilité du rôle. La satisfaction des équipes vis-à-vis du soutien IA reçu, mesurée par un sondage trimestriel court.',
    ),
    paragraph(
      'Ces quatre indicateurs ne demandent aucun outil lourd. Un tableur partagé et une revue trimestrielle en comité de direction suffisent à piloter le rôle sur 12 mois.',
    ),
    paragraph(
      'Pour contextualiser, le [BCG dans son Applied AI Index publié le 30 septembre 2026](https://www.bcg.com/press/30september2026-ia-pres-de-50-des-entreprises-en-tirent-desormais-de-la-valeur) projette que la part des effectifs occupant des postes dédiés à l’IA passera de 7 % aujourd’hui à 22 % d’ici 2030. Le référent IA est l’une des portes d’entrée vers ces nouveaux métiers, souvent occupée par un collaborateur déjà présent dans l’entreprise.',
    ),
    quoteAttribuee({
      texte:
        'La seule fois où nous avons vu un plan IA ambitieux échouer malgré un budget conséquent et des outils bien choisis, c’était un cas où personne n’avait été désigné pour porter le sujet. À l’inverse, nous avons vu des plans modestes réussir largement parce qu’une personne motivée avait été nommée et avait eu le temps d’agir. Le référent change tout.',
      auteur: 'Matthieu SEILLER',
      role: 'Directeur stratégique, maria',
    }),

    h2('En résumé'),
    paragraph(
      'L’écart entre intention et pratique IA est aujourd’hui massif : 80 % des dirigeants utilisent l’IA chaque semaine, 71 % des cadres non-dirigeants ne sont pas formés, 61 % des utilisateurs passent par des comptes personnels. Le problème n’est pas l’accès aux outils, c’est l’intégration organisationnelle. Le référent IA interne est, dans notre expérience chez maria, la pièce qui transforme un plan IA en pratique quotidienne. Son profil est métier, pas technique. Son allocation tourne autour de 0,5 ETP sur 12 mois. Ses quatre missions sont la veille, le cadrage, la démultiplication et le retour terrain. Son impact se mesure à la pratique de son équipe, pas à ses livrables. Le désigner coûte un ajustement de fiche de poste. Ne pas le désigner coûte le prix des licences non utilisées et la crédibilité du plan IA tout entier. Pour une vue d’ensemble, voir la page [Former mes équipes à l’IA en interne](/besoins/former-equipes-ia).',
    ),
  ],

  faq: [
    {
      _key: 'faq-1',
      question: 'Faut-il un référent IA par métier ou un seul pour toute l’entreprise ?',
      reponse:
        'Dans une PME, un seul référent peut suffire pour 30 à 50 collaborateurs. Au-delà, il faut un référent par domaine métier, coordonné par un référent central. L’écueil à éviter est le référent isolé qui porte seul un périmètre trop large.',
    },
    {
      _key: 'faq-2',
      question: 'Faut-il recruter un référent IA ou le trouver en interne ?',
      reponse:
        'En interne dans la très grande majorité des cas. Le rôle demande une connaissance fine du métier qui ne s’acquiert pas en quelques semaines. L’Institut Montaigne rappelle que les compétences IA se construisent dans les équipes projet, au fil du travail. Un recrutement externe n’est pertinent que pour les très grands groupes qui créent une fonction transverse dédiée.',
    },
    {
      _key: 'faq-3',
      question: 'Combien de temps consacre un référent IA à son rôle ?',
      reponse:
        'Environ 0,5 ETP sur les 12 premiers mois, soit deux à trois jours par semaine. La charge peut descendre à 0,3 ETP une fois que la pratique est installée dans les équipes.',
    },
    {
      _key: 'faq-4',
      question: 'Faut-il rémunérer différemment un référent IA ?',
      reponse:
        'Pas nécessairement en salaire fixe, mais une reconnaissance formelle du rôle est indispensable : mention au bilan annuel, prime projet éventuelle, visibilité en comité de direction. L’absence totale de reconnaissance tue le rôle en 6 mois.',
    },
  ],

  sidebarCta: {
    titre: 'Un référent IA qui fait la différence ?',
    description: '30 minutes pour identifier le bon profil, poser son allocation de temps et aligner son positionnement avec votre organisation.',
    lienLibelle: 'En parler →',
    lienHref: '/contact',
    variant: 'green',
  },

  seo: {
    titre: 'Référent IA interne : rôle, profil et impact | maria',
    description:
      'Comment le référent IA interne accélère l’adoption en entreprise : profil, missions, allocation de temps, indicateurs de réussite. Un guide maria.',
  },
}

const result = await client.createOrReplace(ARTICLE)
console.log('ARTICLE OK:', result._id, '(rev:', result._rev + ')')
console.log('URL preview : https://maria.tech/blog/' + ARTICLE.slug.current)
