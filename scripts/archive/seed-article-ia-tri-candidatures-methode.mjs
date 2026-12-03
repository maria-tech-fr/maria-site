/**
 * Seed de l'article « IA et tri des candidatures : comment gagner des
 * semaines sans renoncer à la qualité »
 *
 * Auteur : Mathieu HERNANDEZ (Directeur produit) — `auteur-equipe-maria` en
 * base.
 * Catégorie : Outils internes.
 * Featured : false.
 *
 * Pattern paire HERNANDEZ / SEILLER sur le tri de candidatures (même CTA
 * /besoins/trier-candidatures) :
 *  - HERNANDEZ (cet article) publié 2026-12-03 (méthode opérationnelle, 4
 *    étapes, 3 paliers de budget, 3 conditions non négociables).
 *  - SEILLER publié 2026-12-10 (angle éthique / AI Act, biais humains,
 *    5 garde-fous d'auditabilité) →
 *    /blog/ia-recrutement-trier-candidatures-sans-biais
 *
 * Cross-link vers l'article SEILLER dans la Condition 2 (motif traçable,
 * article 22 RGPD) — pont naturel vers le cadre AI Act et les garde-fous
 * d'auditabilité. Le lien retour est posé côté SEILLER dans son seed publié
 * dans le même commit.
 *
 * Lien éditorial vers /besoins/trier-candidatures dans la conclusion du
 * « Par où commencer » (en plus du CTA sidebar et de l'inArticleCta).
 *
 * Sources (frontmatter) : APEC, Journal du Net, Usine Digitale.
 *  - APEC : URL hub du brief remplacée par l'URL directe du Baromètre
 *    Apec 4e trimestre 2026 (publié 17 nov. 2026, vérifié live) → LIEN sur
 *    la mention « baromètre APEC du recrutement des cadres ».
 *  - Journal du Net : URL hub générique + source non citée dans le corps →
 *    pas de lien.
 *  - Usine Digitale : citée dans le corps mais le site bloque les
 *    vérifications automatiques (403 CDN), aucune URL directe fiable → pas
 *    de lien, mention en clair conservée.
 *
 * Choix éditoriaux :
 *  - 4 semaines du « Par où commencer » reformatées en paragraphes séparés
 *    (**Semaine X**), pattern maria.
 *  - CITATION HERNANDEZ laissée telle quelle en clôture des « 3 conditions
 *    non négociables » — elle clôt déjà naturellement la section (différent
 *    des briefs précédents où elle était en accroche).
 *  - inArticleCta yellow après le CALLOUT VIGILANCE de la section budget
 *    (moment décision), libellé « En savoir plus → » (règle maria).
 *  - Les italiques du brief (« *(1 semaine)* », « *(3 000 à 9 000 euros
 *    par an)* » etc.) sont conservés tels quels — parseInline les gère en
 *    `em`.
 *  - Le "[CTA]" final du brief est absorbé par sidebarCta.
 *
 * Lancement :
 *   node --env-file=.env.local scripts/seed-article-ia-tri-candidatures-methode.mjs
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
  _id: 'article-ia-tri-candidatures-gagner-semaines-qualite',
  _type: 'article',
  slug: { _type: 'slug', current: 'ia-tri-candidatures-gagner-semaines-qualite' },
  titre: 'IA et tri des candidatures : comment gagner des semaines sans renoncer à la qualité',
  sousTitre:
    'Un guide de cadrage pour mettre en place un tri IA utile, qui priorise les bons CV sans en écarter prématurément.',
  intro:
    'Dans la plupart des entreprises, le tri manuel des candidatures mobilise des jours et laisse passer de bons profils. Voici ce qu’un dispositif d’IA bien cadré change concrètement.',
  publishedAt: '2026-12-03T09:00:00.000Z',
  readingTime: 6,
  featured: false,
  categorie: { _type: 'reference', _ref: 'articleCategorie-outils-internes' },
  auteur: { _type: 'reference', _ref: 'auteur-equipe-maria' },

  tldr: [
    'Sur les postes attractifs, un recrutement cadre génère en moyenne plusieurs centaines de candidatures. Leur traitement manuel mobilise 2 à 5 jours de travail RH par poste.',
    'La qualité du tri manuel se dégrade avec la fatigue : les premiers CV sont lus avec attention, les derniers survolés.',
    'Un agent IA de pré-qualification ne remplace pas vos recruteurs, il priorise les profils pour qu’ils consacrent leur temps aux 20 meilleurs.',
    'Sur les projets que nous accompagnons chez maria, comptez 3 à 5 semaines pour un premier dispositif opérationnel.',
    'Les budgets vont de 3 000 à 24 000 euros par an selon le palier, hors accompagnement.',
  ],

  body: [
    h2('Ce que coûte vraiment un tri manuel'),
    paragraph(
      'Dans les entreprises que nous auditons chez maria, le même scénario revient à chaque recrutement attractif. Un poste publié, 250 à 600 candidatures en quelques jours, un ou deux recruteurs qui s’y attellent le soir, le week-end, entre deux réunions. Le tri prend 2 à 5 jours étalés sur 2 semaines.',
    ),
    paragraph(
      'Pendant ce temps, trois coûts s’accumulent. Le temps RH consommé, d’abord : plusieurs journées entières sur une tâche à faible valeur quand ce temps devrait aller aux entretiens. L’expérience candidat, ensuite : un délai de premier retour supérieur à 10 jours, fréquent, qui laisse partir les meilleurs profils. Le [baromètre APEC du recrutement des cadres](https://corporate.apec.fr/home/nos-etudes/toutes-nos-etudes/barometre-apec-4e-trimestre-2026.html) montre que les candidats cadres les plus recherchés acceptent une offre en moyenne en 3 semaines : chaque semaine de retard dans votre pipeline coûte des profils.',
    ),
    paragraph(
      'Le dernier coût est le moins visible mais le plus pernicieux : la qualité du tri se dégrade avec la fatigue. Les 50 premiers CV sont lus attentivement, les 200 suivants survolés, les 100 derniers ouverts à peine. De bons candidats passent inaperçus parce qu’ils sont arrivés tard, ou parce que leur CV était formaté différemment, ou parce que le recruteur avait mal dormi.',
    ),
    callout(
      'À retenir',
      'Le problème du tri manuel n’est pas sa lenteur. C’est son inégalité. Un dispositif IA bien cadré n’accélère pas seulement la lecture, il uniformise l’attention portée à chaque candidature. C’est ce qui le rend plus équitable qu’un humain fatigué.',
    ),

    h2('Qu’est-ce qu’un agent IA de pré-qualification ?'),
    definition(
      'Agent IA de pré-qualification de candidatures',
      'Un agent IA de pré-qualification est un système qui lit chaque CV reçu, le compare aux critères documentés pour le poste, lui attribue un score et un motif de classement, et remonte au recruteur les profils prioritaires avec leur justification. Il ne décide jamais seul : la décision finale reste humaine, chaque candidat écarté garde un motif traçable, l’algorithme reste auditable.',
    ),
    paragraph(
      'Trois caractéristiques distinguent un bon agent de pré-qualification d’un filtre ATS classique. Il travaille sur des critères explicites et documentés, pas sur un algorithme opaque. Il produit un motif par candidat, pas un simple score. Il peut être audité : chaque décision est reconstructible, chaque critère est modifiable.',
    ),
    paragraph(
      'L’Usine Digitale souligne dans son dossier 2026 sur l’IA en RH que les dispositifs les plus matures intègrent un contrôle humain à chaque étape. Ce n’est pas un détail d’implémentation, c’est le cœur du projet.',
    ),

    h2('Les 4 étapes d’un dispositif maria qui marche'),
    paragraph(
      '**Étape 1 : documenter les critères réels du poste** *(1 semaine)*. Pas ceux de la fiche de poste publiée, ceux qui pèsent vraiment dans la décision finale. Cette étape révèle souvent des critères implicites que personne n’avait formalisés. Elle est aussi le socle de l’auditabilité du dispositif.',
    ),
    paragraph(
      '**Étape 2 : paramétrer et tester sur l’historique** *(1 à 2 semaines)*. L’agent est calibré sur un échantillon de 50 à 100 CV déjà traités par vos recruteurs. On compare ce que l’agent remonte à ce que les recruteurs auraient retenu. Les écarts sont analysés, les critères ajustés.',
    ),
    paragraph(
      '**Étape 3 : pilote sur un recrutement réel** *(1 à 2 semaines)*. Le dispositif tourne en parallèle du tri manuel sur un poste. Les recruteurs comparent, remontent les cas de divergence. C’est à cette étape que la confiance se construit.',
    ),
    paragraph(
      '**Étape 4 : mise en production avec supervision continue** *(1 semaine)*. L’agent devient le premier filtre, les recruteurs valident. Chaque mois, un échantillon de candidats écartés est revu pour vérifier qu’aucun biais ne s’est installé.',
    ),
    avisMaria({
      texte:
        'La mode pousse à automatiser pour « éliminer plus vite ». Notre conviction est inverse. Un dispositif IA de tri n’a pas vocation à écarter plus de candidats, il a vocation à rendre à vos recruteurs les heures nécessaires pour lire vraiment les 20 meilleurs profils. L’économie de temps n’est utile que si elle est réinvestie dans l’entretien et la relation candidat.',
      signature: 'Mathieu HERNANDEZ',
    }),

    h2('Combien ça coûte et combien de temps ça prend'),
    paragraph('Trois paliers structurent le marché.'),
    paragraph(
      '**Palier 1 : module IA embarqué dans votre ATS** *(3 000 à 9 000 euros par an)*. La plupart des ATS modernes *(Welcome to the Jungle, Lever, Greenhouse, Workable, Softy)* proposent un module de scoring IA en option. Adapté aux volumes modestes et aux postes standards. Mise en place en 2 à 4 semaines.',
    ),
    paragraph(
      '**Palier 2 : agent IA connecté à votre ATS** *(9 000 à 24 000 euros par an setup + exploitation)*. Dispositif tiers qui lit vos candidatures, les qualifie selon vos critères spécifiques, remonte dans votre ATS. Adapté aux entreprises avec plusieurs types de postes récurrents. Mise en place en 4 à 6 semaines.',
    ),
    paragraph(
      '**Palier 3 : agent sur-mesure** *(15 000 à 48 000 euros)*. Développement dédié intégré à votre écosystème RH, avec critères très spécifiques, dashboard d’auditabilité, règles d’escalade personnalisées. Recommandé si le recrutement est massif et stratégique. Mise en place en 6 à 10 semaines.',
    ),
    tableau({
      enTetes: ['Palier', 'Budget annuel', 'Délai', 'Pour qui ?'],
      lignes: [
        ['Module ATS', '3 000 à 9 000 €', '2 à 4 semaines', 'Volumes modestes, postes standards'],
        ['Agent connecté', '9 000 à 24 000 €', '4 à 6 semaines', 'Plusieurs types de postes récurrents'],
        ['Sur-mesure', '15 000 à 48 000 €', '6 à 10 semaines', 'Recrutement massif, enjeux stratégiques'],
      ],
    }),
    warning(
      'Point de vigilance',
      'Le coût d’un dispositif IA de tri n’est jamais dans l’outil seul. Comptez 20 à 30 % de budget supplémentaire pour la formation des recruteurs à la supervision du dispositif. Un agent paramétré par un prestataire mais utilisé sans discernement par les équipes RH perd rapidement sa valeur.',
    ),
    inArticleCta({
      titre: 'Choisir le bon palier pour votre contexte RH',
      description:
        '30 minutes pour poser les critères, estimer le volume réel et prioriser le pilote qui convient à vos postes récurrents.',
      lienLibelle: 'En savoir plus →',
      lienHref: '/besoins/trier-candidatures',
      variant: 'yellow',
    }),

    h2('Les 3 conditions non négociables pour que ça tienne'),
    paragraph(
      '**Condition 1 : les critères doivent être explicites et documentés.** Un dispositif IA qui s’appuie sur des critères flous reproduit des biais flous. L’exercice de documentation est pénible mais indispensable.',
    ),
    paragraph(
      '**Condition 2 : chaque candidat écarté doit avoir un motif traçable.** C’est une exigence RGPD *(article 22)* et une exigence éthique. C’est aussi ce qui permet de rouvrir le dossier d’un candidat si un besoin évolue. Les obligations juridiques autour de cette auditabilité (notamment le classement en système à haut risque par l’AI Act) et les garde-fous à poser sont traités dans notre article compagnon [IA et recrutement : comment trier des candidatures sans reproduire les biais humains](/blog/ia-recrutement-trier-candidatures-sans-biais).',
    ),
    paragraph(
      '**Condition 3 : la décision finale reste humaine.** L’agent pré-qualifie, le recruteur décide qui est contacté. Cette ligne ne se négocie pas.',
    ),
    quoteAttribuee({
      texte:
        'Un bon dispositif de tri IA n’est pas celui qui écarte le plus. C’est celui qui permet à vos recruteurs de passer deux heures par jour en entretien au lieu de deux heures sur un stack de CV.',
      auteur: 'Mathieu Hernandez',
      role: 'Directeur produit, maria',
    }),

    h2('Par où commencer'),
    paragraph(
      'Si vous envisagez ce type de projet, voici l’ordre d’action que nous recommandons.',
    ),
    paragraph(
      '**Semaine 1** : identifier les 2 ou 3 postes récurrents qui mobilisent le plus de temps de tri chez vous.',
    ),
    paragraph(
      '**Semaine 2** : documenter précisément les critères qui pèsent dans la décision pour ces postes.',
    ),
    paragraph(
      '**Semaine 3** : choisir un palier et un prestataire en fonction du volume et des enjeux.',
    ),
    paragraph(
      '**Semaine 4** : lancer un pilote sur un seul poste avant toute généralisation.',
    ),
    paragraph(
      'À l’issue de ce mois, vous saurez si un dispositif IA a du sens dans votre contexte, et sur quel périmètre démarrer. Pour une vue d’ensemble de la façon dont maria aborde ce type de projet, voir la page [Trier et qualifier les candidatures plus vite](/besoins/trier-candidatures).',
    ),

    h2('En résumé'),
    paragraph(
      'Un dispositif IA de tri de candidatures bien cadré n’écarte pas plus de profils, il permet à vos recruteurs de consacrer leur temps aux 20 meilleurs. Le gain principal se mesure en délai de premier retour divisé par deux, en temps RH libéré, en qualité d’attention uniforme sur chaque candidature. Les budgets vont de 3 000 à 48 000 euros par an selon le palier, les délais de 2 à 10 semaines. Le facteur de réussite n’est jamais la performance de l’algorithme, c’est la documentation des critères et la supervision des recruteurs.',
    ),
  ],

  faq: [
    {
      _key: 'faq-1',
      question: 'L’IA peut-elle vraiment lire tous les formats de CV ?',
      reponse:
        'Oui, les dispositifs modernes gèrent les PDF, les Word, les CV avec mise en page complexe, les candidatures envoyées par LinkedIn. La qualité de lecture est très stable sur les CV professionnels. Les cas limites restent les CV scannés de mauvaise qualité, rares aujourd’hui.',
    },
    {
      _key: 'faq-2',
      question: 'Que se passe-t-il si un candidat n’a pas renseigné un critère ?',
      reponse:
        'Il n’est pas automatiquement écarté. Le dispositif remonte le critère manquant au recruteur, qui décide de contacter le candidat pour le compléter ou de passer. L’absence d’information n’est jamais traitée comme un rejet.',
    },
    {
      _key: 'faq-3',
      question: 'Comment éviter que l’IA reproduise les biais de nos recrutements passés ?',
      reponse:
        'En ne la calibrant jamais sur « qui a été recruté », mais sur « qui a été considéré comme pertinent ». La différence est majeure : les recrutements passés portent les biais de décision, les présélections portent moins de biais si les critères sont documentés.',
    },
    {
      _key: 'faq-4',
      question: 'Peut-on démarrer sans data RH structurée ?',
      reponse:
        'Oui, sur les paliers 1 et 2. Le dispositif travaille sur les candidatures entrantes, pas sur l’historique. Sur le palier 3, un minimum de données structurées est préférable.',
    },
  ],

  sidebarCta: {
    titre: 'Un tri IA sans renoncer à la qualité ?',
    description: '30 minutes pour poser les critères, choisir le palier adapté et cadrer un pilote sur un seul poste récurrent.',
    lienLibelle: 'En parler →',
    lienHref: '/contact',
    variant: 'green',
  },

  seo: {
    titre: 'IA et tri des candidatures : gagner des semaines sans renoncer | maria',
    description:
      'Comment mettre en place une IA de pré-qualification des CV sans sacrifier la qualité du recrutement. Méthode, budget, délais. Un guide maria.',
  },
}

const result = await client.createOrReplace(ARTICLE)
console.log('ARTICLE OK:', result._id, '(rev:', result._rev + ')')
console.log('URL preview : https://maria.tech/blog/' + ARTICLE.slug.current)
