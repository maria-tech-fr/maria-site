/**
 * Migration : peupler le champ `besoinLie` sur les articles existants qui
 * forment une paire HERNANDEZ/SEILLER ou BRU/SEILLER autour d'un même besoin.
 *
 * Ce champ sert à la logique « Sur le même sujet » côté frontend : deux
 * articles d'une paire partagent souvent le même CTA besoin mais pas la même
 * catégorie, ce qui empêchait la query GROQ de les suggérer mutuellement.
 *
 * Les articles qui n'appartiennent à aucune paire ne sont pas touchés.
 *
 * Lancement : node --env-file=.env.local scripts/migrate-article-besoin-lie.mjs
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

// Mapping { articleId: besoinId }
// Chaque ligne correspond à un article publié d'une paire existante.
const MAPPING = {
  // Paire sécurité / souveraineté (BRU + SEILLER)
  'article-securiser-usage-ia-entreprise-5-risques': 'besoin-securiser-usage-ia',
  'article-ia-souveraine-entreprise-mistral-claude-openai': 'besoin-securiser-usage-ia',

  // Paire formation IA / référent interne (HERNANDEZ + SEILLER)
  'article-former-equipes-ia-sans-casser-production': 'besoin-former-equipes-ia',
  'article-referent-ia-interne-adoption-entreprise': 'besoin-former-equipes-ia',

  // Paire tri candidatures (HERNANDEZ + SEILLER)
  'article-ia-tri-candidatures-gagner-semaines-qualite': 'besoin-trier-candidatures',
  'article-ia-recrutement-trier-candidatures-sans-biais': 'besoin-trier-candidatures',

  // Paire alertes intelligentes (HERNANDEZ + SEILLER)
  'article-trop-alertes-tuent-alerte-ia-tri': 'besoin-alertes-intelligentes',
  'article-alertes-intelligentes-ia-reperer-problemes-avant': 'besoin-alertes-intelligentes',

  // Paire Excel / tableau de bord (HERNANDEZ + SEILLER)
  'article-excel-tableau-bord-dynamique-ia-automatiser-pilotage': 'besoin-vision-claire-donnees-metier',
  'article-excel-vs-tableau-bord-ia-basculer-sans-casser': 'besoin-vision-claire-donnees-metier',

  // Paire capitalisation du savoir / départ salarié (HERNANDEZ + SEILLER)
  'article-depart-salaries-methode-ia-capitaliser-savoir': 'besoin-capitaliser-expertise-interne',
  'article-depart-salarie-eviter-perte-savoir-ia': 'besoin-capitaliser-expertise-interne',

  // Paire onboarding (HERNANDEZ + SEILLER)
  'article-assistant-ia-onboarding-nouveau-collaborateur-autonome': 'besoin-faciliter-onboarding',
  'article-onboarding-ia-ce-que-le-manager-gagne': 'besoin-faciliter-onboarding',
}

let tx = client.transaction()
for (const [articleId, besoinId] of Object.entries(MAPPING)) {
  tx = tx.patch(articleId, (p) =>
    p.set({ besoinLie: { _type: 'reference', _ref: besoinId } }),
  )
}
const result = await tx.commit()
console.log('Documents patchés :', result.results.length)
for (const r of result.results) console.log(' -', r.id, '(', r.operation, ')')
