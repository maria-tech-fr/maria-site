/**
 * Seed de l'article « IA et recrutement : comment trier des candidatures
 * sans reproduire les biais humains »
 *
 * Auteur : Matthieu SEILLER (Directeur stratégique) — `auteur-matthieu-seiller`
 * en base.
 * Catégorie : Méthode & gouvernance — `articleCategorie-methode-gouvernance`.
 * Featured : false.
 *
 * Pattern paire HERNANDEZ / SEILLER sur le tri de candidatures (même CTA
 * /besoins/trier-candidatures) :
 *  - HERNANDEZ publié 2026-12-03 (méthode opérationnelle, 4 étapes, paliers
 *    de budget) → /blog/ia-tri-candidatures-gagner-semaines-qualite
 *  - SEILLER (cet article) publié 2026-12-10 (angle éthique / AI Act, biais
 *    humains, 5 garde-fous d'auditabilité)
 *
 * Cross-link vers l'article HERNANDEZ dans un paragraphe transitionnel juste
 * après l'AVIS MARIA (« l'IA bien cadrée est plus défendable… ») — pont
 * naturel vers la méthode concrète. Le lien retour est posé côté HERNANDEZ
 * dans sa Condition 2 (motif traçable, article 22 RGPD), publié dans le
 * même commit.
 *
 * Sources cliquables :
 *  - AI Act : URL directe EUR-Lex vers le règlement officiel → LIEN sur la
 *    mention dans « Pourquoi l'AI Act classe le tri de CV en haut risque ».
 *  - Défenseur des droits : URL directe vers le guide « Pour un
 *    recrutement sans discrimination » → LIEN sur la mention dans « Les
 *    biais du tri humain ». L'URL `/fr/publications/pour-un-recrutement-
 *    sans-discrimination` du brief est 404, remplacée par l'URL canonique
 *    `/guide-pour-un-recrutement-sans-discrimination-175` vérifiée live.
 *  - Usine Digitale : URL hub trop générique → pas de lien.
 *
 * Lien éditorial vers /besoins/trier-candidatures ajouté dans la conclusion
 * du « Par où commencer ».
 *
 * Choix éditoriaux :
 *  - DÉFINITION condensée de 428 → 377 chars (limite Sanity 400) sans
 *    perdre les obligations clés de l'AI Act.
 *  - 4 semaines du « Par où commencer » reformatées en paragraphes séparés
 *    (**Semaine X**), pattern maria.
 *  - CITATION Matthieu SEILLER laissée en clôture de la section « Ce que la
 *    décision finale doit rester humaine » (option A, elle clôt déjà
 *    naturellement une section avant « Par où commencer »).
 *  - inArticleCta yellow ajouté après l'AVIS MARIA et le cross-link
 *    HERNANDEZ (moment « on en parle »), libellé « En savoir plus → »
 *    (règle maria pour /besoins/* et /services/*).
 *  - Les italiques du brief (« *(article 22)* ») sont conservés tels quels
 *    (parseInline les gère en `em`).
 *  - Le "[CTA]" final du brief est absorbé par sidebarCta.
 *
 * Lancement :
 *   node --env-file=.env.local scripts/seed-article-ia-recrutement-sans-biais.mjs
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
  _id: 'article-ia-recrutement-trier-candidatures-sans-biais',
  _type: 'article',
  slug: { _type: 'slug', current: 'ia-recrutement-trier-candidatures-sans-biais' },
  titre: 'IA et recrutement : comment trier des candidatures sans reproduire les biais humains',
  sousTitre:
    'Un dispositif IA bien cadré reproduit moins de biais qu’un recruteur fatigué. Encore faut-il qu’il soit auditable. Voici les garde-fous à poser.',
  intro:
    'Le tri de candidatures est classé système à haut risque par l’AI Act européen. Voici ce que ça change dans la conception d’un dispositif IA de recrutement.',
  publishedAt: '2026-12-10T09:00:00.000Z',
  readingTime: 6,
  featured: false,
  categorie: { _type: 'reference', _ref: 'articleCategorie-methode-gouvernance' },
  auteur: { _type: 'reference', _ref: 'auteur-matthieu-seiller' },

  tldr: [
    'Le règlement européen sur l’IA, l’AI Act, classe le tri de CV comme un système à haut risque. Les obligations s’appliquent progressivement depuis 2026.',
    'Les biais du tri humain sont documentés depuis longtemps : fatigue, effet de halo, préférence pour les profils ressemblants.',
    'Une IA mal conçue reproduit ces biais à grande échelle. Une IA bien conçue les réduit, à condition d’être auditable et supervisée.',
    'Cinq garde-fous structurent un dispositif conforme et éthique : critères explicites, auditabilité complète, motif tracé par candidat, supervision humaine, revue régulière des écarts.',
    'La décision finale reste humaine. L’IA pré-qualifie, le recruteur décide. Cette ligne est juridique autant qu’éthique.',
  ],

  body: [
    h2('Les biais du tri humain, ce que les études mesurent'),
    paragraph(
      'Avant de parler des risques de l’IA, il faut rappeler ce que fait un recruteur humain. Le [Défenseur des droits](https://www.defenseurdesdroits.fr/guide-pour-un-recrutement-sans-discrimination-175) documente depuis des années des biais systématiques à l’embauche en France : préférence pour les profils ayant un nom à consonance européenne, pour les candidats issus des mêmes écoles, pour ceux qui ressemblent socialement au recruteur. Ces biais ne sont pas des intentions, ce sont des réflexes cognitifs documentés par la recherche.',
    ),
    paragraph(
      'À ces biais stables s’ajoutent des biais de situation : la fatigue, l’heure de la journée, le volume déjà traité. Les 50 premiers CV sont lus avec attention, les 200 suivants sont survolés, les 100 derniers ouverts à peine. Les études menées sur le tri de candidatures montrent que les profils reçus en fin de pile ont statistiquement moins de chances d’être retenus, indépendamment de leur qualité.',
    ),
    paragraph(
      'Le tri manuel n’est donc pas un étalon éthique neutre. C’est une baseline dégradée qu’une IA peut aggraver, ou améliorer, selon la manière dont elle est conçue.',
    ),
    callout(
      'À retenir',
      'Le vrai sujet n’est pas « IA ou pas IA ». C’est « quel système reproduit le moins de biais, avec le plus d’auditabilité ». Un tri manuel est opaque par nature : personne ne peut reconstruire pourquoi tel CV a été écarté. Un tri IA bien conçu est reconstructible à 100 %.',
    ),

    h2('Pourquoi l’AI Act classe le tri de CV en haut risque'),
    paragraph(
      'Le [règlement européen sur l’intelligence artificielle, publié en 2024](https://eur-lex.europa.eu/eli/reg/2024/1689/oj), s’applique progressivement depuis 2026. Il classifie les systèmes IA par niveau de risque. Le tri automatisé de candidatures, le scoring de CV et l’évaluation des candidats sont explicitement listés comme systèmes à haut risque dans l’annexe III du texte.',
    ),
    definition(
      'Système IA à haut risque',
      'Un système IA à haut risque, au sens de l’AI Act, est un système dont l’usage touche des droits fondamentaux ou des décisions à fort impact sur les personnes. Le recrutement en fait partie. Les obligations : documentation technique, journalisation des décisions, supervision humaine, information des personnes concernées, évaluation des risques, auditabilité par les autorités.',
    ),
    paragraph(
      'Pour une entreprise qui utilise un dispositif IA de tri de candidatures, les obligations pratiques sont concrètes. Elle doit pouvoir démontrer que le système a été testé pour les biais discriminatoires. Elle doit journaliser les décisions prises par le système. Elle doit informer les candidats que leur candidature est traitée en partie par un système automatisé. Elle doit conserver un contrôle humain significatif sur chaque décision individuelle.',
    ),
    paragraph(
      'L’Usine Digitale rappelle dans son dossier 2026 sur l’AI Act que les sanctions pour non-conformité peuvent atteindre plusieurs pourcents du chiffre d’affaires mondial de l’entreprise. Ce n’est plus un sujet de veille réglementaire, c’est un sujet opérationnel.',
    ),

    h2('Qu’est-ce qu’un dispositif auditable, concrètement ?'),
    paragraph(
      'Trois caractéristiques définissent un dispositif auditable, et aucune ne se négocie.',
    ),
    paragraph(
      '**La reconstructibilité des décisions.** Pour chaque candidat écarté, le dispositif doit pouvoir produire le motif précis du rejet, avec les critères qui l’ont fondé. Pas « score insuffisant », mais « ne répond pas au critère expérience minimum 5 ans, critère expérience secteur santé ».',
    ),
    paragraph(
      '**La transparence des critères.** Les critères utilisés par le dispositif doivent être documentés, lisibles par un humain, modifiables sans réécrire le code. Un recruteur doit pouvoir dire « ce critère n’est plus pertinent pour ce poste » et le retirer.',
    ),
    paragraph(
      '**La journalisation des décisions.** Chaque passage d’une candidature dans le dispositif laisse une trace horodatée : quels critères ont été appliqués, quelle version du paramétrage, quel score produit. Cette journalisation permet les audits internes et les audits réglementaires.',
    ),
    paragraph(
      'Un dispositif qui ne remplit pas ces trois conditions n’est pas un outil de pré-qualification, c’est une boîte noire. Il expose l’entreprise à un risque juridique et éthique.',
    ),

    h2('Les 5 garde-fous d’un dispositif maria'),
    paragraph(
      'Sur les projets que nous cadrons chez maria, cinq garde-fous structurent systématiquement la conception.',
    ),
    tableau({
      enTetes: ['Garde-fou', 'Ce qu’il empêche', 'Comment il s’implémente'],
      lignes: [
        ['Critères explicites', 'Discrimination indirecte', 'Chaque critère est nommé, pondéré, documenté'],
        ['Motif tracé par candidat', 'Rejet non justifiable', 'Chaque écarté a une ligne de motif reconstructible'],
        ['Supervision humaine', 'Décision automatique opaque', 'Un recruteur valide chaque passage à l’étape suivante'],
        ['Revue mensuelle des biais', 'Dérive statistique silencieuse', 'Audit sur 100 candidats écartés, lecture des motifs'],
        ['Information du candidat', 'Non-conformité RGPD et AI Act', 'Mention claire dans l’avis de recrutement'],
      ],
    }),
    paragraph(
      'Ces cinq garde-fous ne sont pas optionnels. Leur mise en œuvre est ce qui différencie un dispositif IA défendable d’un filtre automatique à risque. Le coût d’implémentation est marginal par rapport au coût d’une plainte pour discrimination algorithmique ou d’un rappel à l’ordre de l’autorité de contrôle.',
    ),
    avisMaria({
      texte:
        'La mode pousse à craindre l’IA sur le recrutement, en raison des cas de discrimination algorithmique largement médiatisés. Notre conviction est inverse. L’IA bien cadrée est plus défendable juridiquement et éthiquement que le tri humain, précisément parce qu’elle est auditable. Le vrai risque n’est pas d’utiliser l’IA, c’est de l’utiliser sans la cadrer. Et c’est aussi de continuer un tri manuel opaque en pensant qu’il est neutre.',
      signature: 'Matthieu SEILLER',
    }),
    paragraph(
      'La méthode concrète pour mettre ces garde-fous en œuvre (documenter les critères réels, calibrer sur l’historique, piloter avant généralisation, choisir le bon palier de budget) est traitée en détail dans notre article compagnon [IA et tri des candidatures : comment gagner des semaines sans renoncer à la qualité](/blog/ia-tri-candidatures-gagner-semaines-qualite).',
    ),
    inArticleCta({
      titre: 'Cadrer un dispositif IA auditable pour vos recrutements',
      description:
        '30 minutes pour poser les critères, préparer la supervision humaine et aligner le dispositif avec les obligations AI Act.',
      lienLibelle: 'En savoir plus →',
      lienHref: '/besoins/trier-candidatures',
      variant: 'yellow',
    }),

    h2('Ce que la décision finale doit rester humaine'),
    paragraph(
      'L’AI Act impose une supervision humaine significative sur les systèmes à haut risque. Dans le recrutement, cela signifie précisément trois choses.',
    ),
    paragraph(
      'Un candidat ne peut pas être définitivement écarté sur la seule décision d’un dispositif IA. Un recruteur doit avoir validé le rejet, ou à défaut avoir validé la règle qui conduit au rejet avec un contrôle a posteriori.',
    ),
    paragraph(
      'Un candidat doit pouvoir contester une décision. Cela suppose qu’il soit informé qu’un dispositif automatisé est intervenu, et qu’il puisse demander une nouvelle évaluation par un humain.',
    ),
    paragraph(
      'Un candidat doit pouvoir être rappelé. Un dossier écarté n’est pas effacé : il est tracé, motif à l’appui, et peut être réouvert si un besoin évolue.',
    ),
    paragraph(
      'Ces trois points ne sont pas des contraintes bureaucratiques. Ce sont les fondements d’un recrutement défendable.',
    ),
    warning(
      'Point de vigilance',
      'Le piège le plus fréquent dans les dispositifs IA de recrutement est de laisser l’algorithme filtrer sans regard humain sur les candidats écartés, en ne regardant que les candidats retenus. C’est à partir de ce moment que les biais s’installent sans être vus. La revue mensuelle des candidats écartés est la garantie la plus simple et la plus efficace contre ce piège.',
    ),
    quoteAttribuee({
      texte:
        'Un dispositif IA défendable n’est pas celui qui se présente comme neutre. C’est celui qui documente ses biais possibles, les surveille activement, et laisse une trace reconstructible de chaque décision. La vraie éthique n’est pas dans l’absence d’algorithme, elle est dans sa transparence.',
      auteur: 'Matthieu SEILLER',
      role: 'Directeur stratégique, maria',
    }),

    h2('Par où commencer sans tomber dans la boîte noire'),
    paragraph(
      'Si vous envisagez un dispositif IA de tri de candidatures, voici l’ordre d’action que nous recommandons.',
    ),
    paragraph(
      '**Semaine 1** : lire l’annexe III de l’AI Act sur les systèmes à haut risque dans le domaine de l’emploi et identifier avec votre DPO les obligations qui vous concernent.',
    ),
    paragraph(
      '**Semaine 2** : documenter précisément les critères de sélection de vos postes récurrents, avec leur pondération.',
    ),
    paragraph(
      '**Semaine 3** : interroger les prestataires sur l’auditabilité de leur dispositif, exiger une démonstration de la reconstructibilité des décisions.',
    ),
    paragraph(
      '**Semaine 4** : lancer un pilote avec revue hebdomadaire des candidats écartés sur les quatre premières semaines.',
    ),
    paragraph(
      'À l’issue de ce mois, vous saurez si le prestataire choisi offre les garanties nécessaires, et si vos critères internes sont suffisamment solides pour nourrir un dispositif auditable. Pour une vue d’ensemble, voir la page [Trier et qualifier les candidatures plus vite](/besoins/trier-candidatures).',
    ),

    h2('En résumé'),
    paragraph(
      'Le tri IA de candidatures est un système à haut risque au sens de l’AI Act européen. Les biais du tri humain existent et sont documentés : fatigue, effet de halo, préférence pour les profils ressemblants. Une IA mal conçue amplifie ces biais à grande échelle. Une IA bien conçue les réduit, à condition d’être auditable : critères explicites, motif tracé par candidat, supervision humaine, revue mensuelle des écarts, information des candidats. La décision finale reste humaine. Cette ligne est juridique, éthique, et c’est ce qui rend un dispositif défendable face à un recours ou à un contrôle.',
    ),
  ],

  faq: [
    {
      _key: 'faq-1',
      question: 'Les dispositifs IA de tri de candidatures sont-ils autorisés en France ?',
      reponse:
        'Oui, à condition de respecter le RGPD et l’AI Act. Ils sont classés systèmes à haut risque, ce qui impose une documentation, une supervision humaine et une information des candidats. L’interdiction concerne les systèmes entièrement automatisés sans contrôle humain significatif, pas les dispositifs d’aide à la décision.',
    },
    {
      _key: 'faq-2',
      question: 'Un candidat peut-il contester une décision prise avec l’aide d’une IA ?',
      reponse:
        'Oui. Le RGPD (article 22) donne à toute personne le droit de ne pas faire l’objet d’une décision fondée exclusivement sur un traitement automatisé. L’AI Act renforce ce droit pour les systèmes à haut risque. L’entreprise doit prévoir un canal de contestation et un réexamen humain.',
    },
    {
      _key: 'faq-3',
      question: 'Comment prouver qu’un dispositif n’est pas discriminatoire ?',
      reponse:
        'En conservant la journalisation des décisions sur une période longue, en réalisant des audits statistiques réguliers sur les candidats écartés, en documentant les critères utilisés. La preuve est construite dans la durée, pas lors d’un contrôle ponctuel.',
    },
    {
      _key: 'faq-4',
      question: 'Faut-il informer les candidats que leur CV sera traité par une IA ?',
      reponse:
        'Oui, de manière claire et accessible. L’information figure généralement dans l’avis de recrutement et dans les mentions de confidentialité du formulaire de candidature. Cette transparence est à la fois une obligation réglementaire et un levier de confiance.',
    },
  ],

  sidebarCta: {
    titre: 'Tri IA défendable et conforme ?',
    description: '30 minutes pour poser les garde-fous AI Act, préparer la supervision humaine et cadrer un pilote auditable.',
    lienLibelle: 'En parler →',
    lienHref: '/contact',
    variant: 'green',
  },

  seo: {
    titre: 'IA recrutement : trier sans reproduire les biais humains | maria',
    description:
      'Comment concevoir un dispositif IA de tri de candidatures auditable, conforme à l’AI Act, sans discrimination algorithmique. Un guide maria.',
  },
}

const result = await client.createOrReplace(ARTICLE)
console.log('ARTICLE OK:', result._id, '(rev:', result._rev + ')')
console.log('URL preview : https://maria.tech/blog/' + ARTICLE.slug.current)
