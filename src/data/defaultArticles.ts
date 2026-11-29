import { marked } from 'marked';
import type { Article } from '../components/BlogArticleView';

/**
 * Canonical published editorial guide slugs verified in `data/editorial/published/*.md`
 * and emitted in `public/catalog/index-editorial.*.json`.
 */
export const CANONICAL_PUBLISHED_GUIDE_SLUGS = [
  'in-to-ca-tourist',
  'us-to-uk-tourist',
] as const;

/**
 * Draft editorial slugs (`data/editorial/drafts/*.md`) and retired legacy synthetic
 * guide slugs that must never be returned by `/api/guides` or hydrated publicly.
 */
export const EXCLUDED_EDITORIAL_SLUGS = new Set<string>([
  // Draft editorial guides (data/editorial/drafts/)
  'ga-to-fj-student',
  'ga-to-fj-work',
  'jp-to-ae-business',
  // Retired legacy synthetic/unverified guides
  'india-to-canada-work-visa-atlxt',
  'usa-to-schengen-tourist-visa-2026-complete-guide-7d0ed',
  'india-to-uk-visitor-visa-2026-complete-guide-157ax',
  'india-to-usa-student-visa-2026-complete-guide-8432s',
  'india-to-uae-dubai-tourist-visa-2026-complete-guide-7o1ju',
  'in-to-au-work',
  'in-to-de-student',
  'in-to-sg-tourist',
]);

export const DEFAULT_PUBLISHED_GUIDES: Article[] = [
  {
    slug: 'in-to-ca-tourist',
    title: 'India to Canada Tourist Visa (Visitor Visa) Complete Guide',
    description:
      'Planning a trip from India to Canada? This guide covers official IRCC requirements for a Canadian Visitor Visa (Temporary Resident Visa - TRV).',
    from: 'IN',
    to: 'CA',
    type: 'tourist',
    originCountryIso: 'IN',
    destinationCountryIso: 'CA',
    category: 'tourist',
    editorialStatus: 'published' as const,
    schemaVersion: '2.0.0',
    date: '2026-11-23',
    publishedDate: '2026-11-23',
    publicationDate: '2026-11-23',
    updatedDate: '2026-11-23',
    createdAt: '2026-11-23T00:00:00.000Z',
    updatedAt: '2026-11-23T00:00:00.000Z',
    fees: 'Verify current fee on official IRCC portal (canada.ca)',
    docs: 'Valid Passport, Proof of Financial Support, Travel Itinerary & Purpose of Visit, Ties to Home Country',
    excerpt:
      'Planning a trip from India to Canada? This guide covers official IRCC requirements for a Canadian Visitor Visa (Temporary Resident Visa - TRV).',
    officialReferences: [
      {
        label: 'IRCC Visit Canada Official Portal',
        url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html',
        authorityName: 'Immigration, Refugees and Citizenship Canada (IRCC)',
      },
    ],
    content: `# India to Canada Tourist Visa (Visitor Visa) Complete Guide

Planning a trip from India to Canada? This guide outlines the general framework for applying for a Canadian Visitor Visa (Temporary Resident Visa - TRV) through Immigration, Refugees and Citizenship Canada (IRCC).

## 1. Overview & Eligibility
Citizens of India holding an ordinary passport generally require a Temporary Resident Visa (TRV) to enter Canada for tourism, visiting family, or short business visits. Applicants must demonstrate that they meet IRCC entry requirements and intend to leave Canada at the end of their authorized stay.

## 2. Official Visa Fees & Biometrics
Visa application fees and biometric collection requirements are set by the Government of Canada and are subject to regulatory updates. Always verify current fee amounts directly on the official IRCC fee schedule before submitting payment.

## 3. Core Supporting Documentation
1. **Valid Passport:** Must meet IRCC validity and blank-page requirements.
2. **Proof of Financial Support:** Recent bank statements or financial documentation demonstrating sufficient funds for the duration of the stay.
3. **Travel Itinerary & Purpose of Visit:** Details of planned travel, accommodation arrangements, or an invitation letter if visiting family or friends.
4. **Ties to Home Country:** Employment verification, leave approval, business registration, or family ties demonstrating intent to return after the visit.

## 4. Official Application Process
1. **Review Official Eligibility:** Check current requirements on the Government of Canada Visit Canada portal.
2. **Submit Online Application:** Create an account and complete the required visitor visa forms via the official IRCC online portal.
3. **Upload Supporting Documents:** Provide clear digital copies of required identification and supporting documents.
4. **Biometrics Appointment:** If instructed by IRCC via a Biometric Instruction Letter (BIL), schedule and attend a biometrics appointment at an authorized Visa Application Centre.
5. **Passport Submission:** Wait for official IRCC decision notifications and follow instructions for passport submission if approved.`,
  },
  {
    slug: 'us-to-uk-tourist',
    title: 'United States to United Kingdom Standard Visitor Visa Guide',
    description:
      'Traveling from the United States to the United Kingdom? Review official UK Electronic Travel Authorisation (ETA) and Standard Visitor Visa guidance on GOV.UK.',
    from: 'US',
    to: 'GB',
    type: 'tourist',
    originCountryIso: 'US',
    destinationCountryIso: 'GB',
    category: 'tourist',
    editorialStatus: 'published' as const,
    schemaVersion: '2.0.0',
    date: '2026-11-23',
    publishedDate: '2026-11-23',
    publicationDate: '2026-11-23',
    updatedDate: '2026-11-23',
    createdAt: '2026-11-23T00:00:00.000Z',
    updatedAt: '2026-11-23T00:00:00.000Z',
    fees: 'Verify current fee on official GOV.UK portal (gov.uk)',
    docs: 'Valid US Passport, Proof of Visitor Purpose, Financial Means, Accommodation and Return Travel Details',
    excerpt:
      'Traveling from the United States to the United Kingdom? Review official UK Electronic Travel Authorisation (ETA) and Standard Visitor Visa guidance on GOV.UK.',
    officialReferences: [
      {
        label: 'GOV.UK Standard Visitor Overview',
        url: 'https://www.gov.uk/standard-visitor',
        authorityName: 'UK Visas and Immigration (UKVI)',
      },
      {
        label: 'GOV.UK Electronic Travel Authorisation (ETA)',
        url: 'https://www.gov.uk/guidance/apply-for-an-electronic-travel-authorisation-eta',
        authorityName: 'UK Visas and Immigration (UKVI)',
      },
    ],
    content: `# US to UK Standard Visitor & ETA Guide

Traveling from the United States to the United Kingdom? Depending on citizenship, US residents and citizens may require either an Electronic Travel Authorisation (ETA) or a Standard Visitor Visa administered by UK Visas and Immigration (UKVI).

## 1. Entry Pathways & Official Fees
Entry rules and fee schedules depend on your passport nationality, duration of stay, and purpose of visit. Always verify current ETA eligibility and Standard Visitor Visa fees directly on GOV.UK prior to travel.

## 2. General Supporting Documentation
* Valid passport (and proof of legal US residence status if applying as a non-US citizen residing in the United States)
* Documentation of sufficient financial means to support yourself during the trip
* Accommodation and return or onward travel details
* Evidence of employment, study, or ties to your country of residence when required for a Standard Visitor Visa application

## 3. Official Application Steps
1. Check whether you need a UK visa or an Electronic Travel Authorisation (ETA) using the official GOV.UK check tool.
2. Complete the online application on GOV.UK and pay the applicable government fee.
3. If applying for a Standard Visitor Visa requiring biometrics, schedule an appointment at an approved application support center.
4. Follow official UKVI instructions for passport submission or digital status confirmation.`,
  },
].map((item) => ({
  ...item,
  rawContent: item.content,
  contentHtml: String(marked.parse(item.content || '')),
}));

export function isRichContent(text?: string | null): boolean {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.trim();
  if (trimmed.length < 120) return false;
  if (/^sample guide for/i.test(trimmed)) return false;
  return true;
}

export function isRichExcerpt(text?: string | null): boolean {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.trim();
  if (trimmed.length < 30) return false;
  if (/^sample guide for/i.test(trimmed)) return false;
  return true;
}

export function normalizeBlogSlug(slug?: string | null): string {
  if (!slug || typeof slug !== 'string') return '';
  return slug.replace(/^\/+|\/+$/g, '').trim().toLowerCase();
}

export function isCanonicalPublishedGuideSlug(slug?: string | null): boolean {
  const clean = normalizeBlogSlug(slug);
  if (!clean || EXCLUDED_EDITORIAL_SLUGS.has(clean)) return false;
  return (CANONICAL_PUBLISHED_GUIDE_SLUGS as readonly string[]).includes(clean);
}

export function findDefaultGuideMatch(
  slugOrTitle?: string | null,
  fromCode?: string | null,
  toCode?: string | null,
  visaType?: string | null
): Article | undefined {
  const cleanSlug = normalizeBlogSlug(slugOrTitle);
  if (cleanSlug) {
    if (EXCLUDED_EDITORIAL_SLUGS.has(cleanSlug)) {
      return undefined;
    }
    const exact = DEFAULT_PUBLISHED_GUIDES.find(
      (g) => normalizeBlogSlug(g.slug) === cleanSlug
    );
    if (exact) return exact;
  }

  if (!cleanSlug && fromCode && toCode && visaType) {
    const f = fromCode.toUpperCase();
    const t = toCode.toUpperCase() === 'UK' ? 'GB' : toCode.toUpperCase();
    const v = visaType.toLowerCase();
    return DEFAULT_PUBLISHED_GUIDES.find(
      (g) =>
        g.from.toUpperCase() === f &&
        g.to.toUpperCase() === t &&
        g.type.toLowerCase() === v
    );
  }

  return undefined;
}

/**
 * Deprecated legacy fallback builder retained only as a safe no-op export for callers;
 * public APIs and hydration no longer fabricate unverified markdown guides.
 */
export function buildFallbackMarkdownForArticle(art: Partial<Article>): string {
  const cleanSlug = normalizeBlogSlug(art.slug);
  const match = DEFAULT_PUBLISHED_GUIDES.find((g) => normalizeBlogSlug(g.slug) === cleanSlug);
  return match?.content || '';
}

export function hydrateArticleWithCacheAndFallback(
  incoming: any,
  cachedOrExisting?: Partial<Article> | null
): Article | null {
  if (!incoming && !cachedOrExisting) return null;

  const rawSlug = normalizeBlogSlug(
    incoming?.slug ||
      incoming?.route ||
      incoming?.id ||
      cachedOrExisting?.slug ||
      (cachedOrExisting as any)?.route
  );
  if (!rawSlug) return null;

  // Never hydrate drafts, quarantined guides, or retired legacy synthetic slugs
  if (
    EXCLUDED_EDITORIAL_SLUGS.has(rawSlug) ||
    incoming?.editorialStatus === 'draft' ||
    cachedOrExisting?.editorialStatus === 'draft' ||
    incoming?.verificationStatus === 'QUARANTINED' ||
    incoming?.isQuarantined === true
  ) {
    return null;
  }

  const defaultMatch = DEFAULT_PUBLISHED_GUIDES.find(
    (g) => normalizeBlogSlug(g.slug) === rawSlug
  );

  // Strict canonical enforcement: if not a canonical published guide, do not fabricate fallback markdown
  if (!defaultMatch) {
    return null;
  }

  // Always prefer the canonical verified markdown and metadata from DEFAULT_PUBLISHED_GUIDES
  const bestRawContent = defaultMatch.rawContent || defaultMatch.content || '';
  const bestContentHtml = defaultMatch.contentHtml || String(marked.parse(bestRawContent));
  const bestExcerpt = defaultMatch.excerpt || defaultMatch.description || '';
  const resolvedDate = defaultMatch.publicationDate || defaultMatch.date || '2026-11-23';

  return {
    ...defaultMatch,
    slug: defaultMatch.slug,
    title: defaultMatch.title,
    description: defaultMatch.description,
    from: defaultMatch.from,
    to: defaultMatch.to,
    type: defaultMatch.type,
    originCountryIso: defaultMatch.originCountryIso,
    destinationCountryIso: defaultMatch.destinationCountryIso,
    category: defaultMatch.category,
    editorialStatus: 'published',
    schemaVersion: defaultMatch.schemaVersion,
    date: resolvedDate,
    publishedDate: resolvedDate,
    publicationDate: resolvedDate,
    updatedDate: defaultMatch.updatedDate || resolvedDate,
    createdAt: defaultMatch.createdAt || '2026-11-23T00:00:00.000Z',
    updatedAt: defaultMatch.updatedAt || '2026-11-23T00:00:00.000Z',
    fees: defaultMatch.fees,
    docs: defaultMatch.docs,
    excerpt: bestExcerpt,
    officialReferences: defaultMatch.officialReferences,
    content: bestRawContent,
    rawContent: bestRawContent,
    contentHtml: bestContentHtml,
  };
}

export function mergeArticleCollections(
  ...collections: Array<any[] | undefined | null>
): Article[] {
  const bySlug = new Map<string, Article>();

  for (const def of DEFAULT_PUBLISHED_GUIDES) {
    const hydrated = hydrateArticleWithCacheAndFallback(def, null);
    if (hydrated) {
      bySlug.set(normalizeBlogSlug(hydrated.slug), hydrated);
    }
  }

  for (const list of collections) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item) continue;
      const slug = normalizeBlogSlug(item.slug || item.route || item.id);
      if (!slug || !isCanonicalPublishedGuideSlug(slug)) continue;
      const existing = bySlug.get(slug);
      const hydrated = hydrateArticleWithCacheAndFallback(item, existing);
      if (hydrated) {
        bySlug.set(slug, hydrated);
      }
    }
  }

  return Array.from(bySlug.values());
}

export function getArticleRichnessScore(article?: Partial<Article> | any | null): number {
  if (!article) return 0;

  let score = 0;
  const rawBody = String(article.rawContent || article.content || '').trim();
  const htmlBody = String(article.contentHtml || '').trim();
  const excerpt = String(article.excerpt || '').trim();
  const fees = String(article.fees || '').trim();
  const docs = String(article.docs || '').trim();

  if (isRichContent(rawBody)) {
    score += 1000 + rawBody.length;
  }
  if (isRichContent(htmlBody)) {
    score += 500 + Math.min(htmlBody.length, 2000);
  }
  if (isRichExcerpt(excerpt)) {
    score += 150 + Math.min(excerpt.length, 300);
  }
  if (fees && fees !== 'Standard Govt Fees') {
    score += 75;
  }
  if (docs && docs !== 'Passport, Financial Proofs') {
    score += 75;
  }

  return score;
}

export function hasRicherRemoteArticles(
  cachedArticles: Article[],
  remoteList: any[] | undefined | null
): boolean {
  if (!Array.isArray(remoteList) || remoteList.length === 0) {
    return false;
  }

  const cachedBySlug = new Map<string, Article>();
  for (const cached of cachedArticles) {
    if (!cached) continue;
    const slug = normalizeBlogSlug(cached.slug || (cached as any).route || (cached as any).id);
    if (slug && isCanonicalPublishedGuideSlug(slug)) {
      cachedBySlug.set(slug, cached);
    }
  }

  for (const remoteItem of remoteList) {
    if (!remoteItem) continue;
    const slug = normalizeBlogSlug(remoteItem.slug || remoteItem.route || remoteItem.id);
    if (!slug || !isCanonicalPublishedGuideSlug(slug)) continue;

    const existing = cachedBySlug.get(slug);
    if (!existing) {
      return true;
    }

    const remoteRaw = String(remoteItem.rawContent || remoteItem.content || '').trim();
    const existingRaw = String(existing.rawContent || existing.content || '').trim();

    if (
      isRichContent(remoteRaw) &&
      (!isRichContent(existingRaw) || remoteRaw.length > existingRaw.length)
    ) {
      return true;
    }

    if (getArticleRichnessScore(remoteItem) > getArticleRichnessScore(existing)) {
      return true;
    }
  }

  return false;
}
