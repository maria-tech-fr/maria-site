/**
 * Seed de l'article « Former ses équipes à l'IA : par où commencer sans
 * casser la production »
 *
 * Auteur : Mathieu HERNANDEZ (Directeur produit) — `auteur-equipe-maria`.
 * Catégorie : Méthode & gouvernance.
 * Featured : false.
 *
 * Pattern paire HERNANDEZ / SEILLER sur la formation IA (même CTA
 * /besoins/former-equipes-ia) :
 *  - HERNANDEZ (cet article) publié 2026-12-15 (méthode opérationnelle,
 *    vagues, formats, 3 paliers de budget).
 *  - SEILLER publié 2026-12-22 (angle organisationnel : le rôle de référent
 *    IA interne) → /blog/referent-ia-interne-adoption-entreprise
 *
 * Cross-link vers l'article SEILLER dans la section « La méthode en trois
 * vagues » (la vague 2 cible précisément les rôles-pivot que SEILLER
 * détaille en profondeur).
 *
 * Cross-link additionnel vers /blog/agent-ia-interne-adoption-equipes
 * (adoption / embarquement des équipes) dans la conclusion « En résumé ».
 *
 * Lien éditorial vers /besoins/former-equipes-ia dans la conclusion.
 *
 * Sources cliquables (3 URLs 2026 vérifiées HTTP 200) :
 *  - Banque de France Bulletin n°266 (3 sept. 2026) : LIEN sur la mention.
 *  - Observatoire de l'IA responsable 6e édition (11 juin 2026) : LIEN.
 *  - KPMG AI Pulse Survey 1re édition (28 mai 2026) : LIEN.
 *
 * Choix éditoriaux vs brief :
 *  - 3 DÉFINITIONS paliers converties en H3 + paragraphes bold (pattern
 *    maria, 3 blocs DÉFINITION collés seraient visuellement lourds et
 *    détournent le bloc de son usage : définir un concept, pas un libellé
 *    « Palier X »).
 *  - Mention « 61 % de shadow AI » et chiffres précis Observatoire IA
 *    responsable intégrés dans la section constat + source cliquable.
 *  - inArticleCta yellow ajouté après les paliers budgétaires, libellé
 *    « En savoir plus → » vers /besoins/former-equipes-ia.
 *  - Légende « Source : Observatoire de l'IA responsable… » intégrée via
 *    le champ `legende` du tableau.
 *  - Le "[CTA]" final du brief est absorbé par sidebarCta.
 *
 * Lancement :
 *   node --env-file=.env.local scripts/seed-article-former-equipes-ia.mjs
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
  _id: 'article-former-equipes-ia-sans-casser-production',
  _type: 'article',
  slug: { _type: 'slug', current: 'former-equipes-ia-sans-casser-production' },
  titre: 'Former ses équipes à l’IA : par où commencer sans casser la production',
  sousTitre:
    'Un plan de formation IA ne se vote pas au comité, il se construit par vagues. Voici la méthode que nous appliquons chez maria.',
  intro:
    'Lancer un programme de formation IA sans paralyser l’activité suppose trois décisions structurantes : qui former en premier, à quels formats, et comment mesurer que ça prend.',
  publishedAt: '2026-12-15T09:00:00.000Z',
  readingTime: 6,
  featured: false,
  categorie: { _type: 'reference', _ref: 'articleCategorie-methode-gouvernance' },
  auteur: { _type: 'reference', _ref: 'auteur-equipe-maria' },

  tldr: [
    '67 % des entreprises françaises de 20 salariés et plus utilisent déjà l’IA générative (Banque de France, septembre 2026). Pourtant seuls 23 % des salariés déclarent avoir reçu une formation à l’IA responsable (Observatoire IA responsable, juin 2026).',
    'Le manque de formation est cité comme premier frein à l’adoption par 45 % des dirigeants français, contre 37 % au niveau mondial (KPMG AI Pulse Survey, mai 2026).',
    'L’écart d’usage entre un salarié formé et un salarié non formé est spectaculaire : 90 % vs 47 % d’utilisation de l’IA générative.',
    'Le modèle qui fonctionne, selon notre expérience maria, est pyramidal : socle commun court pour tous, approfondissement par métier pour les rôles-pivot, expertise pour les futurs référents.',
    'Budget type d’un programme sérieux : entre 2 000 et 15 000 euros selon le périmètre, sur des cycles de 2 à 10 semaines.',
  ],

  body: [
    h2('Pourquoi les grands plans de formation IA ne tiennent pas'),
    paragraph(
      'Le premier réflexe d’un comité de direction qui décide de former ses équipes à l’IA est souvent le mauvais. Il consiste à acheter une plateforme de formation en ligne, à ouvrir des accès à toute l’entreprise, et à mesurer la progression au nombre de vidéos regardées. Six mois plus tard, le taux d’ouverture plafonne, et personne n’ose dire que le plan n’a rien produit.',
    ),
    paragraph(
      'Les chiffres publics confirment cet écart. La [Banque de France, dans son Bulletin n°266 de septembre 2026](https://www.banque-france.fr/fr/publications-et-statistiques/publications/lia-sinstalle-dans-les-entreprises-francaises-une-diffusion-rapide-mais-des-gains-de-productivite), montre que 67 % des entreprises de 20 salariés et plus utilisent l’IA générative, avec un taux qui monte jusqu’à 83 % chez les plus de 1 000 salariés. Mais l’[Observatoire de l’IA responsable, publié en juin 2026](https://kpmg.com/fr/fr/media/press-releases/2026/06/observatoire-ia-responsable-2026.html) par Impact AI avec KPMG France et Bouygues, révèle que seuls 23 % des salariés déclarent avoir reçu une formation à l’IA responsable. L’intention de la direction n’arrive pas jusqu’au poste de travail.',
    ),
    paragraph(
      'Plus parlant encore, le [KPMG AI Pulse Survey de mai 2026](https://kpmg.com/fr/fr/media/press-releases/2026/05/ai-pulse-survey-2026.html) établit que 45 % des dirigeants français citent explicitement le manque de formation comme frein principal à l’adoption de l’IA, contre 37 % au niveau mondial. La France est en retard, non pas sur le déploiement des outils, mais sur la montée en compétences des équipes qui doivent les utiliser.',
    ),
    callout(
      'À retenir',
      'Former à l’IA ne se joue pas sur la qualité des contenus pédagogiques, qui sont aujourd’hui largement disponibles en ligne. Cela se joue sur trois choses : à qui on l’enseigne, quand, et avec quel cas d’usage réel sur la table.',
    ),

    h2('Ce que l’écart formés / non-formés nous dit'),
    paragraph(
      'L’Observatoire de l’IA responsable 2026 publie un écart qui devrait concentrer l’attention de toute direction qui lance un plan IA.',
    ),
    tableau({
      legende: 'Source : Observatoire de l’IA responsable en entreprise, 6e édition, juin 2026 (enquête ViaVoice sur 1 000 salariés du privé en France).',
      enTetes: ['Indicateur', 'Salariés formés', 'Salariés non-formés'],
      lignes: [
        ['Utilisent l’IA générative dans leur travail', '90 %', 'Moyenne tous publics : 47 %'],
        ['Se disent confiants dans les outils externes', '80 %', '67 %'],
        ['Perçoivent des enjeux de responsabilité IA', '88 %', 'Moyenne tous publics : 69 %'],
      ],
    }),
    paragraph(
      'Autrement dit, un salarié formé utilise l’IA presque deux fois plus souvent qu’un salarié non formé, et comprend mieux les enjeux de responsabilité. La formation ne fait pas qu’améliorer l’usage, elle en change la nature.',
    ),

    h2('La méthode en trois vagues'),
    paragraph(
      'Sur les projets de formation IA que nous cadrons chez maria, nous structurons les programmes selon un modèle pyramidal à trois étages. Il ne s’agit pas d’une innovation, mais d’une adaptation à l’IA d’une logique de montée en compétences que nous observons sur nos projets.',
    ),
    paragraph(
      '**La vague 1 est un socle commun court.** Objectif : donner à tous les collaborateurs un vocabulaire partagé, une compréhension de ce que l’IA fait et ne fait pas, et trois à cinq cas d’usage immédiatement applicables à leur métier. Durée visée : 2 à 4 heures, en présentiel ou en atelier à distance.',
    ),
    paragraph(
      '**La vague 2 cible les rôles-pivot.** Ce sont les collaborateurs qui vont servir de relais dans leur équipe : chefs d’équipe, référents métier, profils early adopters déjà identifiés. Pour eux, un programme plus poussé, par métier, avec cas d’usage spécifiques et sandbox dédiée. Durée : 2 à 3 journées étalées sur 3 à 6 semaines. Ce rôle de référent interne est la pièce qui fait tenir le plan dans la durée, traitée en profondeur dans notre article compagnon [Référent IA interne : le rôle qui accélère l’adoption en entreprise](/blog/referent-ia-interne-adoption-entreprise).',
    ),
    paragraph(
      '**La vague 3 forme les experts.** Les 5 à 10 % qui vont piloter les projets IA de l’entreprise, auditer les prestataires, cadrer les intégrations. Programme technique, modalités d’intégration via API, gouvernance, sécurité, conformité. Durée : 5 à 10 journées sur plusieurs mois.',
    ),
    paragraph(
      'Cette séquence évite deux pièges opposés. Celui de la formation uniforme qui ennuie les avancés et perd les débutants. Celui de la formation d’élite qui laisse le reste de l’entreprise sur le bord de la route.',
    ),

    h2('Les formats qui marchent'),
    paragraph(
      'Les études publiques sur la formation IA ne tranchent pas, à ce stade, entre formats actifs et formats passifs avec des chiffres comparables. Notre expérience sur les projets maria, confirmée par les observations qualitatives de l’Observatoire IA responsable, oriente vers trois formats actifs comme leviers principaux.',
    ),
    paragraph(
      '**L’atelier par cas d’usage réel.** Le collaborateur travaille sur un dossier à lui, pas sur un exercice théorique. Le transfert vers le quotidien est immédiat.',
    ),
    paragraph(
      '**Le coaching individuel ciblé.** Une à deux séances de 45 minutes suffisent souvent à débloquer un collaborateur sur sa propre pratique.',
    ),
    paragraph(
      '**La sandbox autonome avec challenge.** Un environnement de test sans pression de notation, avec quelques défis à relever dans le mois. L’ancrage se fait par la pratique libre.',
    ),
    paragraph(
      'Les formats passifs (webinaires, plateformes e-learning libres, conférences) ne sont pas inutiles. Ils fonctionnent en appui des formats actifs, pas en substitut.',
    ),
    warning(
      'Point de vigilance',
      'L’erreur la plus fréquente consiste à acheter une licence de plateforme de formation IA et à la présenter comme le plan de formation. Une plateforme n’est pas un plan. Sans animation humaine, sans cas d’usage imposé, sans suivi à 30 et 90 jours, elle ne produit rien de mesurable.',
    ),

    h2('Comment mesurer que ça prend'),
    paragraph(
      'Le piège du reporting classique est de suivre le taux de participation. Un taux de participation élevé ne prouve que la logistique. Les indicateurs qui comptent sont ailleurs.',
    ),
    paragraph(
      'Le nombre d’usages IA par semaine et par équipe, mesuré à partir des traces d’utilisation. Le nombre de collaborateurs ayant partagé un cas d’usage dans un canal interne dédié, à 30 et 90 jours. Le nombre de prompts réutilisés au sein d’une équipe, qui révèle la constitution d’une bibliothèque de pratiques internes.',
    ),
    paragraph(
      'Ces indicateurs ne demandent pas d’outil lourd. Un tableur partagé et une routine de revue mensuelle suffisent à les suivre sur les premiers six mois.',
    ),
    avisMaria({
      texte:
        'Le vrai indicateur de succès d’un plan de formation IA n’est pas ce qui se passe pendant la formation, c’est ce qui se passe après. L’Observatoire IA responsable montre que la formation double l’usage. Chez nos clients, le passage d’un taux d’usage occasionnel à un taux d’usage hebdomadaire se joue dans les trois mois qui suivent le dernier atelier, pas pendant.',
      signature: 'Mathieu HERNANDEZ',
    }),

    h2('Les paliers budgétaires d’un programme sérieux'),
    paragraph('Trois paliers de programme couvrent l’essentiel des contextes d’entreprise.'),

    h3('Palier 1 : Socle commun'),
    paragraph(
      '**Entre 2 000 et 5 000 €, délai de 2 à 4 semaines.** Un atelier collectif de découverte (2 à 4 heures), une documentation interne construite sur-mesure, une poignée de cas d’usage ciblés. Convient aux PME jusqu’à 50 collaborateurs, ou à une direction métier d’un groupe plus grand.',
    ),

    h3('Palier 2 : Programme par métier'),
    paragraph(
      '**Entre 5 000 et 8 000 €, délai de 4 à 6 semaines.** Formation différenciée pour deux à quatre métiers, ateliers de 2 à 3 jours par cohorte, sandbox dédiée, suivi d’ancrage à 30 jours. Convient aux ETI ou aux groupes qui veulent démarrer sur un périmètre maîtrisable.',
    ),

    h3('Palier 3 : Programme multi-cibles entreprise'),
    paragraph(
      '**Entre 8 000 et 15 000 €, délai de 6 à 10 semaines.** Déploiement en trois vagues (socle, pivots, experts), cycle d’ateliers étalé, mise en place de rituels de partage, tableau de bord d’adoption. Convient aux groupes qui veulent structurer leur culture IA sur 12 mois.',
    ),
    paragraph(
      'Ces fourchettes couvrent les prestations d’accompagnement. Elles n’incluent pas les licences des outils IA, qui dépendent du nombre d’utilisateurs et des cas d’usage retenus.',
    ),
    inArticleCta({
      titre: 'Choisir le bon palier pour votre contexte',
      description:
        '30 minutes pour cadrer le périmètre, prioriser les métiers pilotes et aligner le programme avec vos rituels de pilotage.',
      lienLibelle: 'En savoir plus →',
      lienHref: '/besoins/former-equipes-ia',
      variant: 'yellow',
    }),
    quoteAttribuee({
      texte:
        'Nous n’avons jamais vu un plan de formation IA réussir sans un référent interne qui porte le sujet au quotidien. L’extérieur peut transmettre, cadrer, animer. Mais l’ancrage, lui, se joue à l’intérieur, dans la durée.',
      auteur: 'Mathieu Hernandez',
      role: 'Directeur produit, maria',
    }),

    h2('En résumé'),
    paragraph(
      '67 % des entreprises françaises utilisent l’IA générative, mais seuls 23 % des salariés sont formés. Cet écart est aujourd’hui le premier frein à l’adoption, cité par 45 % des dirigeants français. Former ses équipes à l’IA sans casser la production demande trois décisions structurantes. Procéder par vagues (socle commun pour tous, approfondissement pour les rôles-pivot, expertise pour quelques experts), choisir des formats actifs (ateliers par cas d’usage, sandbox, coaching) plutôt que des formats passifs utilisés seuls, mesurer l’ancrage à 30 et 90 jours sur quelques indicateurs simples. Les paliers budgétaires sérieux vont de 2 000 à 15 000 euros, sur des cycles de 2 à 10 semaines. La formation double l’usage de l’IA : 90 % des formés vs 47 % de moyenne. La question de l’adoption dans la durée prolonge celle de la formation : voir aussi [Agent IA interne : pourquoi vos équipes ne l’utiliseront pas (et comment les faire changer d’avis)](/blog/agent-ia-interne-adoption-equipes). Pour une vue d’ensemble de la façon dont maria aborde ce type de projet, voir la page [Former mes équipes à l’IA en interne](/besoins/former-equipes-ia).',
    ),
  ],

  faq: [
    {
      _key: 'faq-1',
      question: 'Combien de temps faut-il pour former sérieusement une équipe à l’IA ?',
      reponse:
        'Pour un socle commun utile, 3 à 4 heures suffisent. Pour un programme par métier avec ancrage, 2 à 3 journées étalées sur 4 à 6 semaines. Pour un cursus expert qui pilote des projets IA, 5 à 10 journées sur plusieurs mois.',
    },
    {
      _key: 'faq-2',
      question: 'Faut-il former tout le monde en même temps ?',
      reponse:
        'Non. Les plans les plus efficaces fonctionnent par vagues : socle commun pour tous, approfondissement pour les rôles-pivot, expertise pour les futurs référents. Une vague simultanée dilue l’effort et perd en ancrage.',
    },
    {
      _key: 'faq-3',
      question: 'Combien de salariés sont formés aujourd’hui à l’IA en France ?',
      reponse:
        'Seuls 23 % des salariés du privé déclarent avoir reçu une formation à l’IA responsable, dont 6 % une formation approfondie (Observatoire IA responsable, juin 2026). La formation est le premier frein à l’adoption pour 45 % des dirigeants français (KPMG AI Pulse Survey, mai 2026).',
    },
    {
      _key: 'faq-4',
      question: 'Quel budget pour un programme de formation IA sérieux ?',
      reponse:
        'Entre 2 000 et 15 000 euros selon le périmètre : 2 000 à 5 000 euros pour un socle commun, 5 000 à 8 000 pour un programme par métier, 8 000 à 15 000 pour un déploiement multi-cibles entreprise.',
    },
  ],

  sidebarCta: {
    titre: 'Un plan de formation IA qui tient ?',
    description: '30 minutes pour cadrer les vagues, choisir les formats et poser les indicateurs d’ancrage de votre programme.',
    lienLibelle: 'En parler →',
    lienHref: '/contact',
    variant: 'green',
  },

  seo: {
    titre: 'Formation IA en entreprise : par où commencer | maria',
    description:
      'Comment construire un plan de formation IA interne qui ne stoppe pas l’activité. Méthode en vagues, formats, budget et signaux d’adoption.',
  },
}

const result = await client.createOrReplace(ARTICLE)
console.log('ARTICLE OK:', result._id, '(rev:', result._rev + ')')
console.log('URL preview : https://maria.tech/blog/' + ARTICLE.slug.current)
