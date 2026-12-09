# CoTranslators SEO implementation and audit

27 November 2026. This audit covers the six canonical public pages, the root redirect, sitemap, robots rules and IndexNow production workflow.

## Keyword research

The [keyword database](seo-keywords.csv) contains 300 unique phrases. Public search results give topic evidence for 136 phrases, and the existing CoTranslators pages give content evidence for another 38. The remaining 126 are explicitly marked as unverified suggestions. The sources establish relevance and help interpret intent. First-party query data, search volumes and keyword difficulty were unavailable. Priority reflects content fit, intent and specificity.

| Category | Phrases |
| --- | ---: |
| Marketing for translators | 45 |
| Translation business development | 40 |
| Client acquisition | 40 |
| Freelance translation careers | 30 |
| Translation agency relationships | 30 |
| Translator profile development | 25 |
| Translation pricing and negotiation | 25 |
| Professional development and training | 25 |
| Translation business management | 20 |
| Branded and personal keywords | 20 |
| **Total** | **300** |

| Canonical page | Primary phrase | Selected supporting topics |
| --- | --- | --- |
| `/AboutMe/` | translation marketing consultant | Hani Abu Saada, translator marketing services, business development for translators |
| `/OpeningDoors/` | freelance translation career guidance | Freelancing after university, negotiating translation rates, invoicing and payment follow-up |
| `/Steps/` | client acquisition for translators | Translator profile and CV development, approach to translation agencies, fee-sharing process |
| `/Certifications/` | Hani Abu Saada engineering qualifications | Engineering degree and UNRWA experience |
| `/VoicesOfTranslators/` | CoTranslators translator testimonials | Freelance translator experiences working with Hani Abu Saada and professional references |
| `/ContactMe/` | contact Hani Abu Saada | CoTranslators partnership enquiries, email and WhatsApp |

The six primary targets and 59 supporting phrases are covered in page titles, descriptions, visible copy or contextual links. There are 234 phrases for future content and one alternate spelling kept for brand research. The strongest future clusters include marketing plans for freelance translators, finding direct clients, agency-facing CVs and applications, minimum rates, and late invoices. A detailed guide can own each of those queries while the current pages continue to cover the profile, career guidance and partnership process.

## Changes by file

| Files | Changes |
| --- | --- |
| `src/data/published-pages.ts`, `src/data/page-schema.ts` | Page-specific metadata, editorial freshness dates, and linked Person, Brand, Service, WebSite, ProfilePage and BreadcrumbList data. CoTranslators is represented as Hani’s consulting brand. |
| `src/pages/AboutMe/index.astro`, `src/pages/OpeningDoors/index.astro`, `src/components/sections/WorkSteps.astro`, `src/data/work-steps.ts` | Clearer descriptions of Hani’s work, career guidance and the client acquisition process, with contextual links between the pages. |
| `src/pages/Certifications/index.astro`, `src/pages/VoicesOfTranslators/index.astro`, `src/pages/ContactMe/index.astro` | Distinct qualifications, testimonials and contact intent. Existing qualification and testimonial records remain the source for those pages. |
| `astro.config.mjs`, `package.json`, `package-lock.json`, `public/_headers` | Sitemap dates and build validation, with `noindex` scoped to the deployment manifest and the production `.pages.dev` alias. `parse5` was already in the dependency tree and is now declared directly for build and CI use. |
| `scripts/build-search-release.mjs`, `scripts/search-pages.mjs`, `scripts/submit-indexnow.mjs`, `scripts/submit-indexnow.test.mjs`, `.github/workflows/indexnow.yml` | Canonical release fingerprints, production verification, key handling, submission and acceptance state, and targeted tests. |
| `readme.md`, `docs/seo-keywords.csv`, `docs/seo-audit.md` | Deployment setup, internal keyword inventory and verification evidence. |

## Verification

| Signal | Baseline | Updated build |
| --- | --- | --- |
| About Me mobile lab LCP | 1.966 s median, range 1.963–1.969 s | 1.964 s median, range 1.963–1.967 s |
| Opening Doors mobile lab LCP | 0.912 s median, range 0.910–0.914 s | 0.911 s median, range 0.910–0.912 s |
| About Me / Opening Doors Lighthouse Performance | 99 / 100 | 99 / 100 |
| Lighthouse SEO, Accessibility, Best Practices, Agentic Browsing | 100 on both baseline pages | 100 on all six updated pages |
| Lighthouse CLS and TBT | 0 on both baseline pages | CLS 0–0.020 and TBT 0 across the six updated pages |

Lighthouse 13.6 used Chrome 158 on local Cloudflare Pages emulation with a 412 × 823 viewport, cold storage, simulated mobile throttling and three runs per compared page. The other four pages had one run each. Field Core Web Vitals and INP were outside this lab measurement.

- `npm run build` passed. The six generated pages passed checks for unique titles and descriptions, one H1 per page, matching canonical and Open Graph URLs, HTML links and fragment targets, and JSON-LD type and property checks against the published Schema.org vocabulary. The sitemap matches all six rendered canonicals and their editorial dates.
- Live HTTP checks verified the root and lowercase About Me redirects, six canonical `200` responses, a missing route returning `404`, and `ETag` revalidation returning `304`. The local Pages emulator reproduced these responses and served the production-build fixture key as plain text. A preview build omitted the key. The generated 404 document and release manifest carry indexing exclusions.
- Chrome rendered all six pages without horizontal overflow at 320, 390, 768 and 1440 pixels with JavaScript disabled. The mobile menu opened by keyboard, and navigation and the diagram transcript worked at all four widths.
- The seven IndexNow tests exercised initial baselining, additions, edits and deletions, duplicate suppression, preview and failed deployments, key and content mismatch, and rate limits. The workflow also passed a local Git integration check with mocked Cloudflare and IndexNow responses. The first successful production run records a baseline without sending a site-wide notification. The receipt is saved after IndexNow acceptance, so a failure between acceptance and receipt storage can lead to one retry of the batch.

## Remaining production checks

- Configure the GitHub and Cloudflare values in the [deployment instructions](../readme.md#indexnow), publish the changes, then verify the workflow receipt and sitemap in Bing Webmaster Tools. Production submission, Search Console index coverage, rankings and Copilot citations remain unverified. [IndexNow protocol](https://www.indexnow.org/documentation?hl=en) · [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a)
- Cloudflare injects `Content-Signal: search=yes,ai-train=no,use=reference` and crawler-specific rules. Requests using Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot and Claude-User user agents received `200`. The PerplexityBot user agent received a Cloudflare `403` even though the live `robots.txt` has no matching ban. Check Cloudflare Security Events and AI Crawl Control for the matching rule and any verified-bot exception. The probe used a user-agent string from the audit connection, so actual verified-crawler access needs dashboard evidence. [Cloudflare managed robots documentation](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/)
- The live production Pages alias also serves the site. Apply a Cloudflare Bulk Redirect to the custom domain and verify the status after deployment. Alternate-host root redirects can point directly to `/AboutMe/` to avoid an extra hop. [Cloudflare custom domain redirect instructions](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/)
