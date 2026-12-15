/**
 * Seed de l'article « Sécuriser l'usage de l'IA en entreprise : les 5 risques
 * à cadrer avant tout déploiement »
 *
 * Auteur : Alexandre BRU (Directeur technique) — `auteur-alexandre-bru`.
 * Catégorie : Méthode & gouvernance.
 * Featured : false.
 *
 * Premier article Alexandre BRU de la série maria (après HERNANDEZ et
 * SEILLER). Publication 2026-12-29.
 *
 * Sources cliquables (5 URLs vérifiées HTTP 200) :
 *  - CNIL Q&R IA générative (18 juil. 2024) : LIEN sur la mention.
 *  - CNIL IA et RGPD recommandations (7 fév. 2025) : LIEN.
 *  - ANSSI / Campus Cyber, Guide implémentation Sécurité IA (29 avril 2024,
 *    PDF) : LIEN.
 *  - Verizon DBIR 2026 : LIEN.
 *  - Microsoft France / YouGov (12 fév. 2026) : LIEN (déjà utilisé dans la
 *    paire formation).
 *
 * Cross-link vers /blog/ia-souveraine-entreprise-mistral-claude-openai dans
 * Risque 4 (dépendance fournisseur). ⚠️ Cet article n'existe pas encore en
 * base — option C validée par l'auteur : le cross-link est conservé en
 * attendant la publication de l'article IA souveraine dans une prochaine
 * paire. Risque de 404 temporaire tant que l'article n'est pas publié.
 *
 * Lien éditorial vers /besoins/securiser-usage-ia reformulé pour plus de
 * clarté dans la Semaine 4 du « Par où commencer ».
 *
 * Choix éditoriaux :
 *  - Brief déjà aux normes maria : paliers en H3 + paragraphes bold, 4
 *    semaines en paragraphes séparés, CITATION en clôture de « Les
 *    conditions non négociables », pas de DÉFINITIONS pour les paliers.
 *  - inArticleCta yellow ajouté après les paliers budgétaires (moment
 *    décision), libellé « En savoir plus → » (règle maria).
 *  - Le "[CTA]" final du brief est absorbé par sidebarCta.
 *
 * Lancement :
 *   node --env-file=.env.local scripts/seed-article-securiser-usage-ia-5-risques.mjs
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
  _id: 'article-securiser-usage-ia-entreprise-5-risques',
  _type: 'article',
  slug: { _type: 'slug', current: 'securiser-usage-ia-entreprise-5-risques' },
  titre: 'Sécuriser l’usage de l’IA en entreprise : les 5 risques à cadrer avant tout déploiement',
  sousTitre:
    'Shadow AI, fuite de données, hallucinations, prompt injection, dépendance fournisseur : cinq risques que la CNIL et l’ANSSI documentent, et que tout déploiement IA doit cadrer dès le premier jour.',
  intro:
    'Déployer l’IA en entreprise sans cadre de sécurité, c’est accepter des fuites de données, des décisions erronées et une dépendance opaque à des fournisseurs tiers. Les cinq risques identifiés par la CNIL et l’ANSSI structurent la grille de cadrage à appliquer.',
  publishedAt: '2026-12-29T09:00:00.000Z',
  readingTime: 7,
  featured: false,
  categorie: { _type: 'reference', _ref: 'articleCategorie-methode-gouvernance' },
  auteur: { _type: 'reference', _ref: 'auteur-alexandre-bru' },
  besoinLie: { _type: 'reference', _ref: 'besoin-securiser-usage-ia' },

  tldr: [
    '80 % des dirigeants français utilisent l’IA chaque semaine (Microsoft / YouGov 2026), mais 61 % des salariés utilisateurs passent par des comptes personnels, hors cadre entreprise.',
    'Le shadow AI est la 3e action interne non malveillante la plus fréquente dans les incidents de fuite de données (Verizon DBIR 2026).',
    'La CNIL recommande explicitement de privilégier le déploiement « on premise » pour les données sensibles, et d’encadrer tout service cloud par un contrat de sous-traitance.',
    'L’ANSSI publie 35 recommandations techniques (R1 à R35) pour sécuriser un système d’IA générative, dont le filtrage entrées/sorties et la journalisation.',
    'Cinq risques structurent tout cadrage sécurité IA : fuite de données, hallucinations, prompt injection, dépendance fournisseur, chaîne d’approvisionnement.',
  ],

  body: [
    h2('Le constat chiffré : l’IA est partout, le cadre nulle part'),
    paragraph(
      'L’adoption de l’IA générative en entreprise a dépassé la phase d’expérimentation. L’[étude Microsoft France menée par YouGov en janvier 2026](https://news.microsoft.com/source/emea/2026/02/etude-microsoft-france-lusage-de-lia-progresse-dans-les-entreprises-francaises-mais-se-heurte-a-un-manque-daccompagnement/?lang=fr) auprès de 657 cadres et dirigeants établit que 80 % des dirigeants utilisent l’IA générative au moins une fois par semaine. Mais la même étude révèle que 61 % des utilisateurs d’IA passent par des comptes personnels pour l’utiliser au travail, sans aucun cadre d’entreprise.',
    ),
    paragraph(
      'Le [Verizon Data Breach Investigations Report 2026](https://www.verizon.com/business/resources/reports/dbir/) confirme à plus grande échelle. L’usage de l’IA sur appareils professionnels est passé de 15 % en 2025 à 45 % en 2026, et 67 % des utilisateurs accèdent à des services d’IA publics depuis des comptes non professionnels sur leurs appareils d’entreprise. Le shadow AI est désormais la troisième action interne non malveillante la plus fréquente dans les jeux de données de prévention de la perte de données (DLP).',
    ),
    paragraph(
      'La CNIL et l’ANSSI ont publié des cadres de référence que peu d’entreprises appliquent réellement. La CNIL a diffusé un [questions-réponses dédié à l’IA générative dès le 18 juillet 2024](https://www.cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative), puis de [nouvelles recommandations RGPD-IA le 7 février 2025](https://www.cnil.fr/fr/ia-et-rgpd-la-cnil-publie-ses-nouvelles-recommandations-pour-accompagner-une-innovation-responsable). L’ANSSI a publié ses [recommandations de sécurité pour un système d’IA générative le 29 avril 2024](https://wiki.campuscyber.fr/images/6/65/Guide_impl%C3%A9mentation_S%C3%A9curit%C3%A9_IA.pdf), déclinées en 35 mesures opérationnelles.',
    ),
    callout(
      'À retenir',
      'Sécuriser l’IA ne commence pas au déploiement d’un outil. Cela commence par la cartographie des usages déjà en place dans les équipes, souvent invisibles de la direction et de la DSI. Sans cette cartographie, tout plan de sécurité est bâti sur une fiction.',
    ),

    h2('Risque 1 : fuite de données via le shadow AI'),
    definition(
      'Shadow AI',
      'Usage d’outils d’IA par les collaborateurs sans validation ni cadre officiel, le plus souvent via des comptes personnels sur des appareils professionnels. Ni la direction, ni la DSI, ni le DPO n’ont connaissance ni contrôle des données envoyées, de leur conservation ou de leur réutilisation par le fournisseur tiers.',
    ),
    paragraph(
      'Le premier risque n’est pas technique, il est comportemental. Un collaborateur qui colle un contrat, une liste de clients ou un bout de code dans un ChatGPT personnel envoie ces données vers un service tiers, sans contrat, sans traçabilité, sans contrôle sur leur conservation ou leur réutilisation.',
    ),
    paragraph(
      'Le Verizon DBIR 2026 établit que le code source est le type de donnée le plus envoyé vers des outils d’IA générative, suivi des images, des données structurées et de la documentation technique. En moyenne, plus de 15 % des utilisateurs d’une entreprise ont installé des extensions IA non autorisées dans leur navigateur professionnel.',
    ),
    paragraph(
      'La parade commence par la mise à disposition d’un outil interne validé. Interdire sans alternative pousse à la clandestinité. La CNIL rappelle dans son Q&R 2024 que tout déploiement cloud d’IA doit être encadré par un contrat de sous-traitance précisant la localisation des données, les durées de conservation et les conditions de suppression.',
    ),

    h2('Risque 2 : hallucinations et décisions erronées'),
    paragraph(
      'Les grands modèles de langage fonctionnent de manière probabiliste. La CNIL le formule directement dans son Q&R 2024 : « ces modèles peuvent produire des réponses fausses mais plausibles, appelées hallucinations ». Le risque opérationnel est direct : une décision prise sur une sortie IA erronée engage l’entreprise comme n’importe quelle décision humaine.',
    ),
    paragraph(
      'La CNIL recommande de « ne jamais reprendre une sortie telle quelle » et de garder un contrôle humain significatif, en suggérant par exemple de proposer au moins deux réponses pour que l’humain puisse choisir. Pour les usages sensibles (santé, finance, RH, juridique), elle recommande la mise en place d’un comité éthique ou la désignation d’un référent.',
    ),

    h2('Risque 3 : prompt injection et manipulation des sorties'),
    definition(
      'Prompt injection',
      'Attaque qui insère, dans une donnée traitée par un modèle d’IA (email, document, page web lue par un agent), des instructions cachées qui modifient son comportement. Objectif : exfiltrer des données, exécuter des actions non prévues, ou détourner l’agent de son périmètre de supervision humaine.',
    ),
    paragraph(
      'La prompt injection consiste à insérer, dans une donnée traitée par le modèle (un email, un document, une page web lue par un agent), des instructions cachées qui modifient son comportement. Un agent IA qui lit automatiquement les emails entrants peut ainsi être détourné pour exfiltrer des données ou exécuter des actions non prévues.',
    ),
    paragraph(
      'Le guide d’implémentation ANSSI documente ce risque sous sa recommandation R9 : « proscrire l’usage automatisé de systèmes d’IA pour des actions critiques sur le SI ». Il recommande le filtrage systématique des entrées et des sorties, la journalisation des traitements et la prévision d’un mode dégradé en cas de détection.',
    ),

    h2('Risque 4 : dépendance fournisseur et souveraineté'),
    paragraph(
      'Un déploiement IA crée une dépendance technique et contractuelle à un fournisseur, souvent américain ou asiatique. Cette dépendance se joue sur trois plans : la localisation des données, la portabilité du modèle, et l’exposition aux lois extraterritoriales (CLOUD Act, par exemple).',
    ),
    paragraph(
      'La CNIL recommande, pour les données sensibles, de privilégier le « on premise » (hébergement interne) ou, à défaut, des solutions qualifiées SecNumCloud par l’ANSSI. Le choix du fournisseur est traité en profondeur dans notre article [IA souveraine en entreprise : Mistral, Claude ou OpenAI ?](/blog/ia-souveraine-entreprise-mistral-claude-openai), qui détaille la grille d’évaluation maria.',
    ),

    h2('Risque 5 : chaîne d’approvisionnement'),
    paragraph(
      'Un système d’IA ne se résume pas à un modèle. Il comprend des bibliothèques Python, des connecteurs, des bases vectorielles, des données d’entraînement ou de RAG, parfois générées par d’autres IA. Chaque maillon est un point d’entrée possible pour une vulnérabilité.',
    ),
    paragraph(
      'L’ANSSI documente ce risque à travers plusieurs recommandations : évaluer la confiance dans les bibliothèques et modules externes, utiliser des formats de modèles sécurisés, auditer le système avant déploiement, et proscrire la réutilisation de données générées par IA d’origine inconnue. Le guide Campus Cyber cite explicitement l’empoisonnement des données d’entraînement comme risque majeur.',
    ),
    avisMaria({
      texte:
        'Sur les projets que nous accompagnons chez maria, la sécurité IA ne se joue pas sur la qualité du modèle choisi, mais sur l’architecture du dispositif qui l’entoure. Un modèle de pointe mal intégré expose plus qu’un modèle moyen bien cloisonné. L’approche ANSSI DevSecOps appliquée à l’IA (MLSecOps) est la grille que nous appliquons systématiquement.',
      signature: 'Alexandre BRU',
    }),

    h2('Les paliers d’un audit sécurité IA'),
    paragraph(
      'Trois paliers couvrent l’essentiel des contextes d’entreprise sur le cadrage sécurité IA.',
    ),

    h3('Palier 1 : Audit express de cartographie'),
    paragraph(
      '**Entre 2 000 et 4 000 €, délai de 2 à 3 semaines.** Cartographie des usages IA déclarés et des outils en shadow, inventaire des données concernées, identification des 5 à 10 risques prioritaires, note de synthèse pour la direction. Convient aux PME jusqu’à 50 collaborateurs ou à une direction métier d’un groupe plus grand.',
    ),

    h3('Palier 2 : Audit complet avec plan d’action'),
    paragraph(
      '**Entre 4 000 et 6 500 €, délai de 4 à 6 semaines.** Palier 1 étendu, plus revue des contrats fournisseurs, évaluation de la conformité CNIL / ANSSI / RGPD, plan de remédiation priorisé, maquette de charte interne. Convient aux ETI ou aux groupes qui veulent démarrer sur un périmètre maîtrisable.',
    ),

    h3('Palier 3 : Audit et accompagnement de sécurisation'),
    paragraph(
      '**Entre 6 500 et 12 000 €, délai de 6 à 10 semaines.** Palier 2 étendu, plus accompagnement sur la mise en place (filtrage entrées/sorties, journalisation, environnement cloisonné), formation du référent interne, revue à 30 et 90 jours. Convient aux groupes qui structurent leur gouvernance IA sur 12 mois.',
    ),
    paragraph(
      'Ces fourchettes couvrent les prestations d’accompagnement. Elles n’incluent pas les licences des outils IA, ni les investissements d’infrastructure éventuels (SecNumCloud, hébergement on premise).',
    ),
    inArticleCta({
      titre: 'Cadrer la sécurité de votre déploiement IA',
      description:
        '30 minutes pour cartographier les usages existants, prioriser les 5 risques et choisir le palier d’audit adapté à votre contexte.',
      lienLibelle: 'En savoir plus →',
      lienHref: '/besoins/securiser-usage-ia',
      variant: 'yellow',
    }),
    warning(
      'Point de vigilance',
      'Le piège classique est de traiter la sécurité IA comme un sujet DSI isolé. Elle est transverse : DSI, RSSI, DPO, direction métier et direction juridique doivent tous être impliqués dès le cadrage. Une sécurité IA portée par une seule fonction échoue dans les 6 mois.',
    ),

    h2('Les conditions non négociables d’un déploiement sécurisé'),
    paragraph(
      'Quatre conditions structurent tout déploiement IA défendable, selon la grille maria et les recommandations officielles.',
    ),
    paragraph(
      '**Cartographie préalable des usages.** Rien ne se cadre sans savoir ce qui est déjà en place, officiellement et en shadow. Un questionnaire anonyme auprès des équipes, croisé avec la journalisation DLP, donne la vraie photo.',
    ),
    paragraph(
      '**Charte interne co-construite.** La CNIL recommande explicitement l’adoption d’une charte précisant les usages autorisés et interdits. Co-construite avec les équipes, pas imposée d’en haut.',
    ),
    paragraph(
      '**Contrat de sous-traitance avec le fournisseur.** Toute donnée personnelle ou sensible traitée par un service cloud doit faire l’objet d’un contrat précisant localisation, conservation et suppression.',
    ),
    paragraph(
      '**Supervision humaine formalisée.** Aucune décision à impact significatif ne doit reposer sur une sortie IA brute. Le contrôle humain doit être tracé, pas supposé.',
    ),
    quoteAttribuee({
      texte:
        'La sécurité IA ne s’achète pas comme un pare-feu. Elle se construit comme une gouvernance, avec des règles écrites, des outils adaptés, et des équipes formées. Le pire déploiement n’est pas celui qui a des failles, c’est celui qui ne sait pas qu’il en a.',
      auteur: 'Alexandre BRU',
      role: 'Directeur technique, maria',
    }),

    h2('Par où commencer'),
    paragraph(
      '**Semaine 1**. Lancer une cartographie des usages IA réels dans trois équipes pilotes : questionnaire anonyme, revue des outils installés sur les postes, analyse des logs DLP si disponibles. L’objectif est d’avoir une photo honnête, pas accusatrice.',
    ),
    paragraph(
      '**Semaine 2**. Lister les 10 cas d’usage les plus fréquents, et identifier pour chacun les données concernées et le fournisseur utilisé. Classer chaque cas en zone verte (autorisé en l’état), orange (à encadrer), rouge (à bloquer ou remplacer).',
    ),
    paragraph(
      '**Semaine 3**. Co-construire la charte interne avec un atelier d’une demi-journée réunissant DSI, RSSI, DPO, et deux référents métier. Rédiger une v1 courte, pas un texte de 30 pages.',
    ),
    paragraph(
      '**Semaine 4**. Formaliser le plan de remédiation sur les zones orange et rouge. Mettre en place une permanence hebdomadaire d’une heure pour répondre aux questions des équipes pendant les deux premiers mois. Pour une vue d’ensemble de la façon dont maria aborde ce type de projet, voir la page [Sécuriser l’usage de l’IA dans mon entreprise](/besoins/securiser-usage-ia).',
    ),

    h2('En résumé'),
    paragraph(
      'Déployer l’IA en entreprise sans cadre de sécurité, c’est accepter cinq risques majeurs : fuite de données via shadow AI, décisions sur hallucinations, manipulation par prompt injection, dépendance fournisseur, chaîne d’approvisionnement non maîtrisée. La CNIL et l’ANSSI ont publié des cadres de référence opérationnels qu’il suffit d’appliquer. L’audit sécurité IA se cadre en 3 paliers (2 000 à 12 000 €, 2 à 10 semaines) et les conditions non négociables tiennent en quatre lignes : cartographie, charte, contrat, supervision humaine. Le risque n’est pas d’aller trop vite, c’est de ne pas voir les usages qui sont déjà là.',
    ),
  ],

  faq: [
    {
      _key: 'faq-1',
      question: 'Faut-il interdire ChatGPT et les IA grand public en entreprise ?',
      reponse:
        'Non. L’interdiction sans alternative pousse au shadow AI. Il faut proposer un outil interne validé, encadrer les usages par une charte, et traiter l’interdiction comme un dernier recours.',
    },
    {
      _key: 'faq-2',
      question: 'Quelle est la différence entre IA on premise et IA cloud ?',
      reponse:
        'L’IA on premise fonctionne sur l’infrastructure de l’entreprise, sans sortie de données. L’IA cloud utilise les serveurs d’un fournisseur tiers. La CNIL recommande l’on premise pour les données sensibles.',
    },
    {
      _key: 'faq-3',
      question: 'Qu’est-ce que le shadow AI ?',
      reponse:
        'Le shadow AI est l’usage d’outils IA par les collaborateurs sans validation ni cadre de l’entreprise, le plus souvent via des comptes personnels sur appareils professionnels. Il représente 61 % des usages IA selon Microsoft France 2026.',
    },
    {
      _key: 'faq-4',
      question: 'Faut-il un DPO et un RSSI pour un projet IA ?',
      reponse:
        'Oui pour tout projet traitant des données personnelles ou sensibles. Le DPO valide la conformité RGPD, le RSSI valide l’architecture de sécurité. Les deux doivent être associés dès le cadrage, pas en fin de projet.',
    },
    {
      _key: 'faq-5',
      question: 'Combien coûte un audit sécurité IA ?',
      reponse:
        'Entre 2 000 et 12 000 € selon le périmètre : 2 000 à 4 000 pour une cartographie express, 4 000 à 6 500 pour un audit complet avec plan d’action, 6 500 à 12 000 pour un accompagnement complet de sécurisation.',
    },
  ],

  sidebarCta: {
    titre: 'Un déploiement IA défendable ?',
    description: '30 minutes pour cartographier les usages, prioriser les 5 risques et poser la gouvernance CNIL / ANSSI adaptée à votre contexte.',
    lienLibelle: 'En parler →',
    lienHref: '/contact',
    variant: 'green',
  },

  seo: {
    titre: 'Sécurité IA entreprise : 5 risques à cadrer | maria',
    description:
      'Fuite de données, shadow AI, hallucinations, prompt injection, dépendance fournisseur : les 5 risques IA à cadrer en entreprise, par la méthode maria.',
  },
}

const result = await client.createOrReplace(ARTICLE)
console.log('ARTICLE OK:', result._id, '(rev:', result._rev + ')')
console.log('URL preview : https://maria.tech/blog/' + ARTICLE.slug.current)
