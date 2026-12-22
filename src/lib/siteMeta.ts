import { DEFAULT_URL } from './siteUrl.ts'
const SITE_URL = import.meta.env.VITE_SITE_URL || DEFAULT_URL

export const SITE_META = {
  title: 'Criação de sites e landing pages em Belo Horizonte | Filipe Studio',
  description:
    'Sites e landing pages em BH e em todo o Brasil. Design exclusivo, performance e SEO técnico do briefing ao deploy. Peça seu orçamento.',
  url: SITE_URL,
  image: `${SITE_URL}og-image.png`,
} as const

/* FS-024 · quick win 7: `buildProfessionalServiceJsonLd()` e
 * `buildFaqJsonLd()` (JSON-LD builders) foram REMOVIDOS — código morto:
 * nenhum import em src/, scripts/ ou index.html (grep confirmou; o único
 * consumidor era a própria exportação). Os 3 blocos JSON-LD vivos
 * (ProfessionalService, WebSite, FAQPage) continuam em `index.html`, com a
 * sincronia FAQS × FAQPage garantida por `scripts/check-jsonld.test.mjs`
 * (`npm test`), que só lê `src/data/content.ts` e o `index.html` — não
 * importava os builders.
 */
