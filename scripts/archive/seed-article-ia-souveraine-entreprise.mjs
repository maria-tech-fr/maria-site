/**
 * Seed de l'article « IA souveraine en entreprise : Mistral, Claude ou
 * OpenAI ? »
 *
 * Auteur : Matthieu SEILLER (Directeur stratégique) — `auteur-matthieu-seiller`.
 * Catégorie : Stratégie IA — `articleCategorie-strategie-ia`.
 * Featured : false.
 *
 * Pattern paire BRU / SEILLER sur sécurité & souveraineté IA (même CTA
 * /besoins/securiser-usage-ia) :
 *  - BRU publié 2026-12-29 (technique : 5 risques à cadrer, grille sécurité
 *    CNIL/ANSSI) → /blog/securiser-usage-ia-entreprise-5-risques
 *  - SEILLER (cet article) publié 2027-01-05 (stratégique : souveraineté,
 *    hybridation Mistral / Claude / OpenAI).
 *
 * Cross-link bidirectionnel :
 *  - SEILLER → BRU : déjà posé dans le brief, dans la section « La grille
 *    d'évaluation maria », juste après le TABLEAU comparatif.
 *  - BRU → SEILLER : déjà posé dans le seed BRU, dans la section Risque 4
 *    (dépendance fournisseur).
 *
 * Sources cliquables (5 URLs vérifiées HTTP 200) :
 *  - Banque des Territoires (Localtis), Fauvel, 23 juin 2026 : LIEN sur la
 *    mention dans « La coupure de juin 2026 ».
 *  - ChannelNews, Robet, 17 juin 2026 (objectifs UGAP 2026-2028 — corrigé
 *    depuis le 2026-2029 du brief) : LIEN sur la mention UGAP.
 *  - Journal du Net, Mesere, 29 juin 2026 (chronique) : LIEN sur la mention.
 *  - Anthropic « Redeploying Fable 5 » (30 juin 2026) : LIEN sur la mention
 *    de restauration. L'URL `/news/fable-mythos-access` du brief pointait en
 *    fait vers la statement de suspension (12 juin 2026) ; remplacée par
 *    `/news/redeploying-fable-5` qui correspond à la restauration citée.
 *  - Claude regional-compliance : LIEN sur la mention (Microsoft Foundry UE
 *    précisé « à venir », conforme à la page).
 *
 * Lien éditorial vers /besoins/securiser-usage-ia dans la Semaine 3,
 * reformulé pour plus de clarté.
 *
 * Choix éditoriaux :
 *  - Brief déjà aux normes maria : H3 pour les 3 fournisseurs, 4 semaines
 *    en paragraphes séparés, légende TABLEAU en italique, CITATION en
 *    clôture de la section principes.
 *  - inArticleCta yellow ajouté après l'AVIS MARIA (basculement constat →
 *    décision), libellé « En savoir plus → » (règle maria).
 *  - Guillemets américains « " » du brief convertis en guillemets français
 *    « ... » dans les citations CNIL et interne.
 *  - Le "[CTA]" final du brief est absorbé par sidebarCta.
 *
 * Lancement :
 *   node --env-file=.env.local scripts/seed-article-ia-souveraine-entreprise.mjs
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
  _id: 'article-ia-souveraine-entreprise-mistral-claude-openai',
  _type: 'article',
  slug: { _type: 'slug', current: 'ia-souveraine-entreprise-mistral-claude-openai' },
  titre: 'IA souveraine en entreprise : Mistral, Claude ou OpenAI ?',
  sousTitre:
    'La coupure de Claude pour les utilisateurs européens en juin 2026 a montré que la souveraineté IA n’est plus un débat théorique. Voici la grille de choix à appliquer.',
  intro:
    'Le 12 juin 2026, les utilisateurs européens de Claude ont perdu l’accès à Fable 5 et Mythos 5 sans préavis. L’épisode a réveillé le débat sur la souveraineté IA dans les entreprises. Entre Mistral, Claude et OpenAI, le choix n’est plus seulement technique.',
  publishedAt: '2027-01-05T09:00:00.000Z',
  readingTime: 7,
  featured: false,
  categorie: { _type: 'reference', _ref: 'articleCategorie-strategie-ia' },
  auteur: { _type: 'reference', _ref: 'auteur-matthieu-seiller' },
  besoinLie: { _type: 'reference', _ref: 'besoin-securiser-usage-ia' },

  tldr: [
    'Le 12 juin 2026, l’accès à Claude Fable 5 et Mythos 5 a été suspendu pour les utilisateurs non américains, sans préavis (Banque des Territoires, juin 2026).',
    'L’accès a été restauré le 1er juillet 2026 après la levée des restrictions américaines, selon la statement officielle d’Anthropic.',
    'L’État français a généralisé Mistral à plus d’un million de fonctionnaires le 17 juin 2026 et intégré la souveraineté aux critères d’achat UGAP (ChannelNews, juin 2026).',
    'Mistral AI est valorisée à 11,7 milliards d’euros, avec Airbus, EDF, BMW et SAP comme partenaires (Journal du Net, juin 2026).',
    'La question n’est plus « faut-il de la souveraineté », mais « sur quels usages » : la grille maria propose un hybridage selon la criticité des données.',
  ],

  body: [
    h2('La coupure de juin 2026, un électrochoc'),
    paragraph(
      'Le 12 juin 2026, les utilisateurs européens de Claude ont perdu l’accès aux modèles Fable 5 et Mythos 5 d’Anthropic, sans préavis. La décision a été attribuée au gouvernement américain au titre de la sécurité nationale, comme le documente l’[article de la Banque des Territoires publié le 23 juin 2026](https://www.banquedesterritoires.fr/souverainete-numerique-la-coupure-des-modeles-anthropic-sonne-lalarme-en-europe). L’accès a été restauré le 1er juillet 2026, après la levée des restrictions par le Département américain du Commerce, selon la [statement officielle d’Anthropic](https://www.anthropic.com/news/redeploying-fable-5).',
    ),
    paragraph(
      'Entre les deux dates, une évidence s’est installée dans toute entreprise européenne qui avait construit un workflow autour de Claude. L’outil peut disparaître du jour au lendemain, sur décision d’un gouvernement tiers. Le Conseil de l’IA et du numérique (CIANum) a qualifié l’événement d’« étape supplémentaire, significative et inédite » vers la généralisation de ce risque.',
    ),
    paragraph(
      'Au même moment, l’État français accélérait sur Mistral. Le 17 juin 2026, le ministre David Amiel annonçait la généralisation du Chat de Mistral à plus d’un million de fonctionnaires, pour un coût de 750 000 euros. Début juin 2026, un [accord UGAP avait inclus la souveraineté numérique dans les critères d’achat public pour la période 2026-2028](https://www.channelnews.fr/letat-francais-deploie-mistral-ai-aupres-dun-million-de-fonctionnaires-et-inclut-la-souverainete-numerique-dans-les-objectifs-2026-2029-de-lugap-157317), avec une cartographie des dépendances critiques attendue au premier semestre 2027.',
    ),
    callout(
      'À retenir',
      'La souveraineté IA n’est plus un débat théorique entre acheteurs et DSI. C’est devenu un risque opérationnel documenté par un cas réel, avec un délai d’arrêt de 19 jours sur un service productif. Toute entreprise qui construit son activité sur un fournisseur IA doit intégrer ce risque dans sa cartographie.',
    ),

    h2('Qu’est-ce qu’une IA « souveraine », concrètement'),
    definition(
      'IA souveraine',
      'Une IA souveraine cumule trois dimensions : hébergement des données en UE, droit applicable au fournisseur européen (non soumis au Cloud Act américain), et portabilité technique vers d’autres solutions. Peu d’offres remplissent les trois critères à 100 %. Le choix se fait en évaluant chaque dimension selon la criticité des données concernées, cas d’usage par cas d’usage.',
    ),
    paragraph(
      'Le terme circule beaucoup, souvent avec des définitions floues. Pour cadrer les choix, trois dimensions se cumulent.',
    ),
    paragraph(
      '**La localisation des données.** Où les prompts, les documents envoyés en RAG, et les logs d’utilisation sont-ils stockés et traités ? Dans l’UE ? Aux États-Unis ? Chez quel sous-traitant ?',
    ),
    paragraph(
      '**Le droit applicable au fournisseur.** Une entreprise américaine, même hébergeant en Europe, reste exposée au Cloud Act américain, qui permet aux autorités US de requérir l’accès aux données. Une entreprise française ou européenne ne l’est pas.',
    ),
    paragraph(
      '**La portabilité et la réversibilité.** Peut-on migrer vers un autre fournisseur sans tout réécrire ? Le modèle est-il open weight (téléchargeable, déployable ailleurs) ou propriétaire ?',
    ),
    paragraph(
      'Une solution n’est pas souveraine en noir ou blanc. Elle l’est sur certains plans, moins sur d’autres. Le choix d’une entreprise consiste à évaluer chaque dimension selon la criticité des données concernées.',
    ),

    h2('Les trois options principales sur le marché entreprise'),

    h3('Mistral AI'),
    paragraph(
      '**Entreprise française, valorisation 11,7 milliards d’euros en 2025**, modèles open weight pour certains, API et déploiement sur site possibles. Partenaires industriels majeurs cités par le [Journal du Net](https://www.journaldunet.com/intelligence-artificielle/1551881-la-souverainete-de-l-ia-en-france-2026-2027-l-annee-du-basculement/) : Airbus, EDF, BMW, SAP. Hébergement possible chez OVHcloud, Scaleway ou sur site. L’offre Mistral Enterprise cible explicitement les usages sensibles. Point de vigilance : la performance pure reste en retrait des leaders US sur les tâches les plus complexes, mais reste suffisante pour 80 % des cas d’usage d’entreprise.',
    ),

    h3('Anthropic (Claude)'),
    paragraph(
      '**Entreprise américaine, hébergement possible en Europe via AWS Bedrock et GCP Vertex, Microsoft Foundry à venir** ([page conformité régionale Claude](https://claude.com/fr/regional-compliance)). Conformité SOC 2 Type 2, ISO 27001/27017/27018, CSA STAR, RGPD avec DPA. Performance de pointe, notamment sur les tâches de raisonnement. Point de vigilance majeur : l’exposition au Cloud Act américain et au risque de restriction extraterritoriale documenté par la coupure de juin 2026.',
    ),

    h3('OpenAI'),
    paragraph(
      '**Entreprise américaine, hébergement majoritairement US** (points régionaux Azure OpenAI disponibles en Europe mais avec des contraintes). Modèles les plus répandus, écosystème le plus riche, performance maximale sur certaines tâches multimodales. Mêmes points de vigilance que Claude sur le droit américain, plus une opacité historique plus forte sur les conditions de traitement des données.',
    ),

    h2('La grille d’évaluation maria'),
    paragraph(
      'Sur les projets que nous cadrons chez maria, nous appliquons une grille de 5 critères, pondérés selon la criticité du cas d’usage.',
    ),
    tableau({
      legende: 'Grille d’évaluation construite par maria à partir des pages de conformité fournisseurs et des données publiques, décembre 2026.',
      enTetes: ['Critère', 'Mistral', 'Claude (via Bedrock/Vertex UE)', 'OpenAI (via Azure UE)'],
      lignes: [
        ['Hébergement UE possible', 'Oui (OVHcloud, Scaleway, on premise)', 'Oui (régions UE)', 'Oui (régions UE)'],
        ['Droit applicable au fournisseur', 'Français / européen', 'Américain (Cloud Act)', 'Américain (Cloud Act)'],
        ['Réversibilité (open weight)', 'Partielle (certains modèles)', 'Non', 'Non'],
        ['Risque extraterritorial', 'Faible', 'Élevé (cas documenté juin 2026)', 'Élevé'],
        ['Performance sur raisonnement complexe', 'Bonne', 'Excellente', 'Excellente'],
      ],
    }),
    paragraph(
      'Pour la cartographie précise des risques sécurité (shadow AI, prompt injection, chaîne d’approvisionnement), lire notre article [Sécuriser l’usage de l’IA en entreprise : les 5 risques à cadrer](/blog/securiser-usage-ia-entreprise-5-risques).',
    ),
    avisMaria({
      texte:
        'La bonne question n’est pas « quel fournisseur unique choisir ». C’est « quel fournisseur pour quel usage ». Sur les projets que nous accompagnons chez maria, l’hybridation est la norme : Mistral pour les données sensibles et les cas réglementaires, Claude ou OpenAI pour les tâches complexes non critiques. Un choix unique sur l’ensemble des usages est un pari politique, pas une décision rationnelle.',
      signature: 'Matthieu SEILLER',
    }),
    inArticleCta({
      titre: 'Cadrer votre stratégie fournisseur IA',
      description:
        '30 minutes pour cartographier vos cas d’usage, les classer par criticité et poser la grille d’hybridation adaptée à votre contexte.',
      lienLibelle: 'En savoir plus →',
      lienHref: '/besoins/securiser-usage-ia',
      variant: 'yellow',
    }),

    h2('Les 5 principes à respecter pour un choix défendable'),
    paragraph(
      'Au-delà du nom du fournisseur, cinq principes structurent un choix qui tiendra dans la durée.',
    ),
    paragraph(
      '**Hybrider selon la criticité.** Classer les cas d’usage en trois niveaux (public, interne, sensible) et affecter un fournisseur par niveau. Jamais un seul fournisseur sur l’ensemble.',
    ),
    paragraph(
      '**Exiger un contrat de sous-traitance (DPA).** Pour toute donnée personnelle, exiger un DPA conforme RGPD précisant localisation, conservation, suppression, et sous-traitants ultérieurs.',
    ),
    paragraph(
      '**Vérifier la portabilité technique.** Chaque intégration doit permettre la bascule vers un autre fournisseur sans réécrire les prompts et les workflows. Préférer les architectures via orchestrateurs (LangChain, LlamaIndex, ou gateway interne).',
    ),
    paragraph(
      '**Documenter le risque extraterritorial.** Pour tout fournisseur non européen, acter par écrit en comité de direction le risque de coupure ou de restriction, et prévoir un plan de continuité.',
    ),
    paragraph(
      '**Garder une veille active.** Le marché bouge vite. Une décision prise en 2025 n’est plus valide en 2026. Revue annuelle obligatoire, revue extraordinaire en cas d’événement majeur comme celui de juin 2026.',
    ),
    warning(
      'Point de vigilance',
      'Le piège le plus fréquent est de choisir un fournisseur « parce que les équipes connaissent ». La facilité d’adoption ne doit pas primer sur la souveraineté quand les données concernées sont sensibles. Un référent IA externe peut aider à trancher sans conflit d’intérêt.',
    ),
    quoteAttribuee({
      texte:
        'La souveraineté IA n’est pas un choix patriotique, c’est une gestion de risque. L’épisode de juin 2026 a montré qu’un fournisseur peut devenir inaccessible sur décision d’un État tiers. Toute entreprise qui ignore ce risque le découvrira un jour, dans de mauvaises conditions.',
      auteur: 'Matthieu SEILLER',
      role: 'Directeur stratégique, maria',
    }),

    h2('Par où commencer'),
    paragraph(
      '**Semaine 1.** Cartographier les usages IA actuels de l’entreprise par fournisseur, et classer chaque cas selon la criticité des données concernées : public, interne, sensible. Un simple tableur suffit pour la v1.',
    ),
    paragraph(
      '**Semaine 2.** Pour chaque fournisseur utilisé, récupérer le DPA, la page de conformité régionale, et acter la localisation effective des données. Documenter l’exposition au Cloud Act le cas échéant.',
    ),
    paragraph(
      '**Semaine 3.** Construire la grille maria sur vos 5 cas d’usage prioritaires. Identifier, pour chaque usage sensible, une alternative souveraine testable (Mistral, Jamba, Pleias, ou autre acteur européen). Voir aussi la page [Sécuriser l’usage de l’IA dans mon entreprise](/besoins/securiser-usage-ia) pour le cadre complet.',
    ),
    paragraph(
      '**Semaine 4.** Réaliser un POC rapide sur une alternative souveraine pour un usage sensible, et mesurer l’écart de performance réel sur votre cas précis. Formaliser une décision en comité de direction, avec traçabilité écrite du choix et du plan de continuité associé.',
    ),

    h2('En résumé'),
    paragraph(
      'La coupure des modèles Anthropic pour les utilisateurs européens en juin 2026 a transformé la souveraineté IA d’un débat théorique en un risque opérationnel documenté. Mistral AI est désormais généralisée à plus d’un million de fonctionnaires français, avec Airbus, EDF, BMW et SAP parmi ses partenaires industriels. La bonne stratégie pour une entreprise européenne n’est pas de choisir un fournisseur unique, mais d’hybrider selon la criticité des données : Mistral pour le sensible, Claude ou OpenAI pour le complexe non critique. Cinq principes structurent un choix défendable : hybridation, DPA, portabilité, documentation du risque extraterritorial, veille active. Ignorer la question, c’est la découvrir dans de mauvaises conditions.',
    ),
  ],

  faq: [
    {
      _key: 'faq-1',
      question: 'Qu’est-ce qu’une IA souveraine ?',
      reponse:
        'Une IA souveraine cumule trois critères : hébergement des données en UE, droit applicable au fournisseur européen, et portabilité technique vers d’autres solutions. Peu d’offres remplissent les trois à 100 %.',
    },
    {
      _key: 'faq-2',
      question: 'Faut-il abandonner Claude et OpenAI pour Mistral ?',
      reponse:
        'Non. La bonne approche est l’hybridation : Mistral pour les données sensibles, Claude ou OpenAI pour les usages complexes non critiques. Un choix unique sur l’ensemble des usages est rarement rationnel.',
    },
    {
      _key: 'faq-3',
      question: 'Qu’est-ce que le Cloud Act américain ?',
      reponse:
        'Le Cloud Act est une loi américaine qui permet aux autorités US de requérir l’accès aux données détenues par une entreprise américaine, même si ces données sont stockées hors des États-Unis. Il s’applique à Google, Microsoft, AWS, OpenAI, Anthropic.',
    },
    {
      _key: 'faq-4',
      question: 'Mistral est-elle vraiment souveraine ?',
      reponse:
        'Mistral AI est une entreprise française de droit français. Ses modèles sont déployables en Europe, chez OVHcloud, Scaleway ou sur site. Point de vigilance : une partie de ses infrastructures GPU dépend de fournisseurs non européens.',
    },
    {
      _key: 'faq-5',
      question: 'Combien coûte un POC d’alternative souveraine ?',
      reponse:
        'Un POC ciblé sur un cas d’usage prend 2 à 4 semaines et mobilise entre 2 000 et 8 000 euros de prestation externe, hors coûts d’infrastructure et licences. L’objectif est de mesurer l’écart de performance réel sur votre cas, pas une démo générique.',
    },
  ],

  sidebarCta: {
    titre: 'Un choix fournisseur IA défendable ?',
    description: '30 minutes pour cartographier vos usages, classer la criticité des données et poser la grille d’hybridation Mistral / Claude / OpenAI.',
    lienLibelle: 'En parler →',
    lienHref: '/contact',
    variant: 'green',
  },

  seo: {
    titre: 'IA souveraine en entreprise : Mistral, Claude ou OpenAI ? | maria',
    description:
      'Comment choisir son fournisseur IA (Mistral, Claude, OpenAI) selon la criticité des données : critères souveraineté, hébergement, droit applicable, performance.',
  },
}

const result = await client.createOrReplace(ARTICLE)
console.log('ARTICLE OK:', result._id, '(rev:', result._rev + ')')
console.log('URL preview : https://maria.tech/blog/' + ARTICLE.slug.current)
