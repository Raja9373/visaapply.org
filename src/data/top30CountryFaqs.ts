import {
  getCoreDocumentChecklist,
  getCountryProcessingSummary,
  getIndianCitizenVisaAnswer,
  type CountrySeoFaqItem,
} from './countrySeoFaqs.js';
import { TOP_CORRIDORS_20 } from './topCorridors20.js';

export interface Top30CountryFaqEntry {
  iso2: string;
  countryName: string;
  hinglishKeywords: ReadonlyArray<string>;
  questions: readonly [string, string, string, string, string];
}

function makeQuestions(countryName: string): readonly [string, string, string, string, string] {
  return [
    `How to apply for ${countryName} visa online in 2026?`,
    `Do Indians need a visa for ${countryName}?`,
    `What are the ${countryName} visa fees and processing time?`,
    `What documents are required for a ${countryName} visa application?`,
    `How can I check ${countryName} visa application status officially?`,
  ];
}

/**
 * Curated Top 30 destination country FAQ & Hinglish search-intent map
 * attached directly to existing canonical `/immigration/:iso2` routes (zero duplicate URLs).
 */
export const TOP_30_COUNTRY_FAQS: Readonly<Record<string, Top30CountryFaqEntry>> = {
  ca: {
    iso2: 'ca',
    countryName: 'Canada',
    hinglishKeywords: ['Canada ka visa kaise milega', 'Canada visa fees kitni hai'],
    questions: makeQuestions('Canada'),
  },
  us: {
    iso2: 'us',
    countryName: 'USA',
    hinglishKeywords: ['USA ka visa kaise milega', 'USA visa fees kitni hai'],
    questions: makeQuestions('USA'),
  },
  gb: {
    iso2: 'gb',
    countryName: 'UK',
    hinglishKeywords: ['UK ka visa kaise milega', 'UK visa fees kitni hai'],
    questions: makeQuestions('UK'),
  },
  au: {
    iso2: 'au',
    countryName: 'Australia',
    hinglishKeywords: ['Australia ka visa kaise milega', 'Australia visa fees kitni hai'],
    questions: makeQuestions('Australia'),
  },
  ae: {
    iso2: 'ae',
    countryName: 'UAE',
    hinglishKeywords: ['UAE ka visa kaise milega', 'UAE visa fees kitni hai'],
    questions: makeQuestions('UAE'),
  },
  th: {
    iso2: 'th',
    countryName: 'Thailand',
    hinglishKeywords: ['Thailand ka visa kaise milega', 'Thailand visa fees kitni hai'],
    questions: makeQuestions('Thailand'),
  },
  sg: {
    iso2: 'sg',
    countryName: 'Singapore',
    hinglishKeywords: ['Singapore ka visa kaise milega', 'Singapore visa fees kitni hai'],
    questions: makeQuestions('Singapore'),
  },
  de: {
    iso2: 'de',
    countryName: 'Germany',
    hinglishKeywords: ['Germany ka visa kaise milega', 'Germany visa fees kitni hai'],
    questions: makeQuestions('Germany'),
  },
  fr: {
    iso2: 'fr',
    countryName: 'France',
    hinglishKeywords: ['France ka visa kaise milega', 'France visa fees kitni hai'],
    questions: makeQuestions('France'),
  },
  it: {
    iso2: 'it',
    countryName: 'Italy',
    hinglishKeywords: ['Italy ka visa kaise milega', 'Italy visa fees kitni hai'],
    questions: makeQuestions('Italy'),
  },
  es: {
    iso2: 'es',
    countryName: 'Spain',
    hinglishKeywords: ['Spain ka visa kaise milega', 'Spain visa fees kitni hai'],
    questions: makeQuestions('Spain'),
  },
  nl: {
    iso2: 'nl',
    countryName: 'Netherlands',
    hinglishKeywords: ['Netherlands ka visa kaise milega', 'Netherlands visa fees kitni hai'],
    questions: makeQuestions('Netherlands'),
  },
  ch: {
    iso2: 'ch',
    countryName: 'Switzerland',
    hinglishKeywords: ['Switzerland ka visa kaise milega', 'Switzerland visa fees kitni hai'],
    questions: makeQuestions('Switzerland'),
  },
  nz: {
    iso2: 'nz',
    countryName: 'New Zealand',
    hinglishKeywords: ['New Zealand ka visa kaise milega', 'New Zealand visa fees kitni hai'],
    questions: makeQuestions('New Zealand'),
  },
  jp: {
    iso2: 'jp',
    countryName: 'Japan',
    hinglishKeywords: ['Japan ka visa kaise milega', 'Japan visa fees kitni hai'],
    questions: makeQuestions('Japan'),
  },
  kr: {
    iso2: 'kr',
    countryName: 'South Korea',
    hinglishKeywords: ['South Korea ka visa kaise milega', 'South Korea visa fees kitni hai'],
    questions: makeQuestions('South Korea'),
  },
  my: {
    iso2: 'my',
    countryName: 'Malaysia',
    hinglishKeywords: ['Malaysia ka visa kaise milega', 'Malaysia visa fees kitni hai'],
    questions: makeQuestions('Malaysia'),
  },
  id: {
    iso2: 'id',
    countryName: 'Indonesia',
    hinglishKeywords: ['Indonesia ka visa kaise milega', 'Indonesia visa fees kitni hai'],
    questions: makeQuestions('Indonesia'),
  },
  vn: {
    iso2: 'vn',
    countryName: 'Vietnam',
    hinglishKeywords: ['Vietnam ka visa kaise milega', 'Vietnam visa fees kitni hai'],
    questions: makeQuestions('Vietnam'),
  },
  sa: {
    iso2: 'sa',
    countryName: 'Saudi Arabia',
    hinglishKeywords: ['Saudi Arabia ka visa kaise milega', 'Saudi Arabia visa fees kitni hai'],
    questions: makeQuestions('Saudi Arabia'),
  },
  qa: {
    iso2: 'qa',
    countryName: 'Qatar',
    hinglishKeywords: ['Qatar ka visa kaise milega', 'Qatar visa fees kitni hai'],
    questions: makeQuestions('Qatar'),
  },
  ie: {
    iso2: 'ie',
    countryName: 'Ireland',
    hinglishKeywords: ['Ireland ka visa kaise milega', 'Ireland visa fees kitni hai'],
    questions: makeQuestions('Ireland'),
  },
  pt: {
    iso2: 'pt',
    countryName: 'Portugal',
    hinglishKeywords: ['Portugal ka visa kaise milega', 'Portugal visa fees kitni hai'],
    questions: makeQuestions('Portugal'),
  },
  se: {
    iso2: 'se',
    countryName: 'Sweden',
    hinglishKeywords: ['Sweden ka visa kaise milega', 'Sweden visa fees kitni hai'],
    questions: makeQuestions('Sweden'),
  },
  tr: {
    iso2: 'tr',
    countryName: 'Türkiye',
    hinglishKeywords: ['Türkiye ka visa kaise milega', 'Turkey visa fees kitni hai'],
    questions: makeQuestions('Türkiye'),
  },
  om: {
    iso2: 'om',
    countryName: 'Oman',
    hinglishKeywords: ['Oman ka visa kaise milega', 'Oman visa fees kitni hai'],
    questions: makeQuestions('Oman'),
  },
  mv: {
    iso2: 'mv',
    countryName: 'Maldives',
    hinglishKeywords: ['Maldives ka visa kaise milega', 'Maldives visa fees kitni hai'],
    questions: makeQuestions('Maldives'),
  },
  lk: {
    iso2: 'lk',
    countryName: 'Sri Lanka',
    hinglishKeywords: ['Sri Lanka ka visa kaise milega', 'Sri Lanka visa fees kitni hai'],
    questions: makeQuestions('Sri Lanka'),
  },
  np: {
    iso2: 'np',
    countryName: 'Nepal',
    hinglishKeywords: ['Nepal ka visa kaise milega', 'Nepal visa fees kitni hai'],
    questions: makeQuestions('Nepal'),
  },
  za: {
    iso2: 'za',
    countryName: 'South Africa',
    hinglishKeywords: ['South Africa ka visa kaise milega', 'South Africa visa fees kitni hai'],
    questions: makeQuestions('South Africa'),
  },
};

export const TOP_30_COUNTRY_CODES: ReadonlyArray<string> = Object.keys(TOP_30_COUNTRY_FAQS);

export function getTop30CountryFaqEntry(code?: string | null): Top30CountryFaqEntry | null {
  const lower = (code || '').trim().toLowerCase();
  return TOP_30_COUNTRY_FAQS[lower] || null;
}

/**
 * Generates the 5 targeted FAQ items for any of the Top 30 destination countries,
 * pulling strictly from existing VisaApply catalog records (zero fabricated fees or rules).
 */
export function buildTop30CountryFaqs(params: {
  code: string;
  authorityName?: string;
  officialDomain?: string;
  primaryPortalUrl?: string;
  processingWindow?: string;
}): CountrySeoFaqItem[] | null {
  const lower = (params.code || '').trim().toLowerCase();
  const entry = getTop30CountryFaqEntry(lower);
  if (!entry) return null;

  const { countryName, questions } = entry;
  const isoUpper = lower.toUpperCase();
  const authorityDisplay = params.authorityName || `${countryName} official immigration authority`;
  const portalRef =
    params.primaryPortalUrl ||
    (params.officialDomain ? `https://${params.officialDomain}` : `the official ${countryName} government portal`);
  const resolvedWindow = params.processingWindow || getCountryProcessingSummary(lower);
  const windowDisplay =
    resolvedWindow && resolvedWindow !== 'Check Official Portal'
      ? `a typical published range of ${resolvedWindow}`
      : `official processing timelines that vary by visa subclass, post workload, and security checks`;

  const corridorSpec = TOP_CORRIDORS_20.find((c) => c.toCode.toLowerCase() === lower) || null;
  const feeClause = corridorSpec?.visaFee
    ? `Reference short-stay/corridor fee benchmark: ${corridorSpec.visaFee}. Work, student, and residence categories carry separate statutory fees—always confirm exact live tariffs directly on ${portalRef}.`
    : `Exact tourist, work, student, and residence visa fees are set by statute and updated periodically; verify live government fee schedules directly on ${portalRef} ($0 VisaApply.org service fee).`;

  const docs = getCoreDocumentChecklist('general').slice(0, 5).join('; ');

  return [
    {
      question: questions[0],
      answer: `Submit your ${countryName} (${isoUpper}) visa application directly through ${authorityDisplay} at ${portalRef}. Choose your category (Tourist, Work, Student, Business, Family, or PR), complete the official online form, upload compliant supporting documents, pay statutory government fees, and schedule biometrics if required. VisaApply.org charges $0 service fees.`,
    },
    {
      question: questions[1],
      answer: getIndianCitizenVisaAnswer(lower, countryName, portalRef),
    },
    {
      question: questions[2],
      answer: `${countryName} applications typically follow ${windowDisplay}. ${feeClause}`,
    },
    {
      question: questions[3],
      answer: `Core supporting documents typically include: ${docs}. Exact mandatory forms, translations, and financial proof depend on passport nationality and visa category—confirm the final checklist on ${portalRef}.`,
    },
    {
      question: questions[4],
      answer: `Track your ${countryName} visa application status only via your official reference number or applicant account on ${portalRef} (or an authorized visa center expressly listed by ${authorityDisplay}). You can also browse verified global tracking portals at https://www.visaapply.org/visa-tracking.`,
    },
  ];
}
