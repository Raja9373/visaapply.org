import {
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_DRAFT_EDITORIAL_SLUGS,
  CANONICAL_PUBLISHED_EDITORIAL_GUIDES,
  CANONICAL_UNINHABITED_TERRITORIES,
  CANONICAL_VERIFIED_SSR_PROGRAMS,
} from '../data/canonicalSsrCatalog.js';
import { EXCLUDED_EDITORIAL_SLUGS } from '../data/defaultArticles.js';
import { applyRestrictedCorsHeaders } from '../utils/authSecurity.js';
import { applySecurityHeaders } from '../utils/securityHardening.js';

function sanitizeFaqInput(value: unknown, maxLen = 120): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
}

export interface FaqItem {
  question: string;
  answer: string;
}

const COUNTRY_NAME_TO_ISO: Record<string, string> = {
  'united states': 'us',
  usa: 'us',
  'u.s.': 'us',
  'u.s.a.': 'us',
  canada: 'ca',
  'united kingdom': 'gb',
  uk: 'gb',
  'great britain': 'gb',
  australia: 'au',
  germany: 'de',
  'united arab emirates': 'ae',
  uae: 'ae',
  dubai: 'ae',
  singapore: 'sg',
  japan: 'jp',
  france: 'fr',
  spain: 'es',
  italy: 'it',
  portugal: 'pt',
  'new zealand': 'nz',
  india: 'in',
  antarctica: 'aq',
  'bouvet island': 'bv',
  'heard island and mcdonald islands': 'hm',
  'british indian ocean territory': 'io',
  'french southern territories': 'tf',
  'south georgia and the south sandwich islands': 'gs',
  'united states minor outlying islands': 'um',
};

function deduplicateFaqs(items: FaqItem[]): FaqItem[] {
  const seen = new Set<string>();
  const unique: FaqItem[] = [];
  for (const item of items) {
    if (!item || typeof item.question !== 'string' || typeof item.answer !== 'string') {
      continue;
    }
    const q = item.question.trim();
    const a = item.answer.trim();
    if (!q || !a) continue;
    const normKey = q.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(normKey)) continue;
    seen.add(normKey);
    unique.push({ question: q, answer: a });
  }
  return unique;
}

function resolveCountryAndRoute(
  rawCountry: string,
  rawSlug: string,
  rawVisaType: string
): {
  destIso: string;
  originIso: string;
  cleanSlug: string;
  category: string;
  isDraftOrExcludedSlug: boolean;
} {
  const cleanSlug = String(rawSlug || '')
    .trim()
    .toLowerCase()
    .replace(/^\/+(?:blogs\/)?/, '')
    .replace(/\/+$/, '');

  const isDraftOrExcludedSlug = Boolean(
    cleanSlug &&
      (CANONICAL_DRAFT_EDITORIAL_SLUGS.has(cleanSlug) ||
        EXCLUDED_EDITORIAL_SLUGS.has(cleanSlug))
  );

  let originIso = '';
  let destIso = '';
  let category = String(rawVisaType || 'tourist').trim().toLowerCase();

  // Check if slug matches `<from>-to-<to>` or `<from>-to-<to>-<cat>`
  const routeMatch = cleanSlug.match(/^([a-z]{2})-to-([a-z]{2})(?:-([a-z0-9_-]+))?$/i);
  if (routeMatch) {
    originIso = routeMatch[1].toLowerCase() === 'uk' ? 'gb' : routeMatch[1].toLowerCase();
    destIso = routeMatch[2].toLowerCase() === 'uk' ? 'gb' : routeMatch[2].toLowerCase();
    if (routeMatch[3] && !rawVisaType) {
      category = routeMatch[3].toLowerCase();
    }
  }

  const countryNorm = String(rawCountry || '').trim().toLowerCase();
  if (countryNorm) {
    if (COUNTRY_NAME_TO_ISO[countryNorm]) {
      destIso = COUNTRY_NAME_TO_ISO[countryNorm];
    } else if (/^[a-z]{2}$/.test(countryNorm)) {
      destIso = countryNorm === 'uk' ? 'gb' : countryNorm;
    }
  }

  if (!destIso) {
    destIso = 'us';
  }

  return {
    destIso,
    originIso,
    cleanSlug,
    category,
    isDraftOrExcludedSlug,
  };
}

export function buildCanonicalFaqs(
  rawCountry: string,
  rawVisaType: string,
  rawSlug = ''
): {
  verificationStatus:
    | 'AVAILABLE_VERIFIED'
    | 'AWAITING_OFFICIAL_SOURCE_VERIFICATION'
    | 'UNINHABITED_TERRITORY'
    | 'DRAFT_OR_EXCLUDED';
  faqs: FaqItem[];
} {
  const { destIso, originIso, cleanSlug, category, isDraftOrExcludedSlug } =
    resolveCountryAndRoute(rawCountry, rawSlug, rawVisaType);

  // 1. Draft or excluded synthetic guide slug
  if (isDraftOrExcludedSlug) {
    return {
      verificationStatus: 'DRAFT_OR_EXCLUDED',
      faqs: deduplicateFaqs([
        {
          question: `Is the guide "${cleanSlug}" a published verified record on VisaApply.org?`,
          answer:
            'No. This guide is either an unpublished editorial draft or a retired legacy record and is excluded from the public verified catalog. VisaApply.org does not publish unverified fee schedules, processing times, or legal guidance for draft records.',
        },
        {
          question: 'Where should I verify official immigration requirements and fees?',
          answer:
            'Always verify visa eligibility, required documentation, current government fee schedules, and processing timelines directly on the destination country’s official government immigration or consular portal.',
        },
        {
          question: 'Is VisaApply.org affiliated with any government agency?',
          answer:
            'No. VisaApply.org is an independent informational reference portal and is not affiliated with any government agency, embassy, consulate, or VFS Global.',
        },
      ]),
    };
  }

  // 2. Uninhabited / non-applicable territories (7 ISO codes)
  if (CANONICAL_UNINHABITED_TERRITORIES.has(destIso)) {
    const codeUpper = destIso.toUpperCase();
    return {
      verificationStatus: 'UNINHABITED_TERRITORY',
      faqs: deduplicateFaqs([
        {
          question: `Does territory ${codeUpper} operate a standard civilian visa or immigration system?`,
          answer: `No. ISO territory ${codeUpper} is classified as an uninhabited or special-status territory without a standard civilian resident immigration or tourist visa regime. Entry, where permitted for scientific or official expeditions, is governed by the administering sovereign authority.`,
        },
        {
          question: 'Is VisaApply.org affiliated with any government authority?',
          answer:
            'No. VisaApply.org is an independent global visa and immigration reference portal and is not affiliated with any government agency or administering authority.',
        },
      ]),
    };
  }

  const activePortal = CANONICAL_ACTIVE_COUNTRY_PORTALS[destIso];

  // 3. Quarantined / awaiting official source verification (228 countries)
  if (!activePortal) {
    const displayTarget =
      rawCountry && rawCountry.trim().length > 2
        ? rawCountry.trim()
        : `ISO country ${destIso.toUpperCase()}`;
    return {
      verificationStatus: 'AWAITING_OFFICIAL_SOURCE_VERIFICATION',
      faqs: deduplicateFaqs([
        {
          question: `What is the verification status of ${displayTarget} immigration records on VisaApply.org?`,
          answer: `${displayTarget} is currently classified as AWAITING_OFFICIAL_SOURCE_VERIFICATION in the VisaApply.org canonical static catalog. Under our verification governance, unverified fee amounts, processing times, and statutory claims are withheld until primary official HTTPS government sources are audited.`,
        },
        {
          question: `Where can I find official visa fees and processing times for ${displayTarget}?`,
          answer: `Because ${displayTarget} is awaiting primary-source verification in our catalog, VisaApply.org does not publish estimated fees or processing windows for this destination. Please consult the official Ministry of Foreign Affairs, embassy, or consular portal of ${displayTarget} directly.`,
        },
        {
          question: 'Is VisaApply.org affiliated with any government embassy or VFS Global?',
          answer:
            'No. VisaApply.org is an independent reference publication and is not affiliated with any government agency, embassy, or VFS Global. Official visa applications must be submitted directly through sovereign government portals.',
        },
      ]),
    };
  }

  // 4. Active Verified Country (14 countries in CANONICAL_ACTIVE_COUNTRY_PORTALS)
  const verifiedPrograms = Object.values(CANONICAL_VERIFIED_SSR_PROGRAMS).filter(
    (p) => p.sourceType === 'STATIC_CATALOG' && p.code.toLowerCase() === destIso
  );
  const matchingCatPrograms = verifiedPrograms.filter(
    (p) => p.category.toLowerCase() === category
  );
  const publishedEditorial = cleanSlug
    ? CANONICAL_PUBLISHED_EDITORIAL_GUIDES[cleanSlug]
    : undefined;
  const corridorKey =
    originIso && destIso ? `${originIso}-to-${destIso}` : '';
  const bilateralOverride = corridorKey
    ? CANONICAL_BILATERAL_ROUTE_OVERRIDES[corridorKey]
    : undefined;

  const programNames = verifiedPrograms.map((p) => p.name).join('; ');
  const primaryProgramUrl =
    matchingCatPrograms[0]?.officialUrl ||
    verifiedPrograms[0]?.officialUrl ||
    activePortal.primaryPortalUrl;

  const faqs: FaqItem[] = [];

  if (publishedEditorial) {
    faqs.push({
      question: `What is the official portal and verification status for ${publishedEditorial.title}?`,
      answer: `${publishedEditorial.description} This published editorial guide is verified against official government references (${publishedEditorial.officialReferences.join(', ')}).`,
    });
  }

  if (bilateralOverride) {
    faqs.push({
      question: `What is the verified bilateral entry pathway for ${originIso.toUpperCase()} to ${activePortal.countryName}?`,
      answer: `${bilateralOverride.eligibilitySummary} Official applications and requirements are administered by ${bilateralOverride.officialSourceTitle} (${bilateralOverride.officialSourceUrl}).`,
    });
  }

  faqs.push(
    {
      question: `Which official government authority administers visas and immigration for ${activePortal.countryName}?`,
      answer: `Official immigration and visa pathways for ${activePortal.countryName} (${activePortal.isoCode}) are administered by ${activePortal.authorityName}. Primary official government portals: ${activePortal.primaryPortalUrl} and ${activePortal.consularPortalUrl}.`,
    },
    {
      question: `Which statutory immigration programs are verified for ${activePortal.countryName} in the VisaApply.org catalog?`,
      answer:
        verifiedPrograms.length > 0
          ? `The canonical static catalog currently includes ${verifiedPrograms.length} verified statutory program(s) for ${activePortal.countryName}: ${programNames}. Official statutory details are referenced at ${primaryProgramUrl}.`
          : `Official statutory immigration pathways for ${activePortal.countryName} are referenced directly at ${activePortal.primaryPortalUrl}.`,
    },
    {
      question: `How do I verify current government visa fees and processing times for ${activePortal.countryName}?`,
      answer: `Government visa fees, biometric charges, and processing timelines for ${activePortal.countryName} are determined solely by ${activePortal.authorityName} and are subject to statutory updates. Always verify current fee schedules and official processing times directly on ${activePortal.primaryPortalUrl} or ${activePortal.consularPortalUrl} before submitting an application.`,
    },
    {
      question: `What core documents are generally required when applying via ${activePortal.officialDomain}?`,
      answer: `Applicants must provide the specific supporting documentation required by ${activePortal.authorityName} for their visa category—typically including a valid passport, official application form submitted via ${activePortal.primaryPortalUrl}, verifiable proof of financial means, and purpose-of-travel or sponsorship evidence as specified on the official government checklist.`,
    },
    {
      question: 'Is VisaApply.org affiliated with any government agency or able to guarantee visa approval?',
      answer: `No. VisaApply.org is an independent informational portal and is not affiliated with ${activePortal.authorityName}, VFS Global, or any government embassy. We never publish visa approval percentages or guarantee eligibility outcomes; all applications are adjudicated solely by sovereign government authorities.`,
    }
  );

  return {
    verificationStatus: 'AVAILABLE_VERIFIED',
    faqs: deduplicateFaqs(faqs),
  };
}

export async function handleFaqRequest(req: any, res: any) {
  applySecurityHeaders(res, { isApi: true });
  applyRestrictedCorsHeaders(req, res, 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method && req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawCountry =
    (req.query?.country as string) ||
    (req.body?.country as string) ||
    'us';
  const rawVisaType =
    (req.query?.type as string) ||
    (req.query?.visaType as string) ||
    (req.body?.visaType as string) ||
    'tourist';
  const rawSlug =
    (req.query?.slug as string) ||
    (req.body?.slug as string) ||
    '';

  const country = sanitizeFaqInput(rawCountry, 80) || 'us';
  const visaType = sanitizeFaqInput(rawVisaType, 60) || 'tourist';
  const slug = sanitizeFaqInput(rawSlug, 120) || '';

  const result = buildCanonicalFaqs(country, visaType, slug);
  return res.status(200).json({
    success: true,
    verificationStatus: result.verificationStatus,
    faqs: result.faqs,
  });
}

export default handleFaqRequest;
