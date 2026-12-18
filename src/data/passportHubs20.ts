import { ALL_249_ISO_FORCED } from './all249Countries.js';
import { evaluateVisaFreeEligibility, getCountryCardProcessingWindow } from './anyToAnyLight.js';
import { CANONICAL_ACTIVE_COUNTRY_PORTALS } from './canonicalSsrCatalog.js';
import { getCanonicalCountrySlug } from './countrySlugRegistry.js';
import { FLAG_MAP_249, NAME_MAP_249 } from './countryLightRegistry.js';

export type HubKind = 'passport' | 'evisa-india' | 'voa-india' | 'schengen';

export interface PassportHubSpec {
  slug: string;
  routePath: string;
  kind: HubKind;
  passportCode: string;
  passportName: string;
  passportFlag: string;
  shortLabel: string;
  title: string;
  h1: string;
  description: string;
  introSummary: string;
  faqs: Array<{ question: string; answer: string }>;
}

export interface HubDestinationRow {
  toCode: string;
  toName: string;
  toFlag: string;
  toCountrySlug: string;
  corridorSlug: string;
  entryStatus: 'Visa-Free' | 'Visa on Arrival' | 'eVisa' | 'Embassy / Pre-Visa';
  typicalWindow: string;
  officialDomain: string;
  officialPortalUrl: string;
  maxStayNote: string;
}

const SLUG_TO_ISO_ALIASES: Record<string, string> = {
  usa: 'us',
  us: 'us',
  'united-states': 'us',
  uk: 'gb',
  gb: 'gb',
  'united-kingdom': 'gb',
  uae: 'ae',
  ae: 'ae',
  'united-arab-emirates': 'ae',
  india: 'in',
  indians: 'in',
  indian: 'in',
  canadian: 'ca',
  canada: 'ca',
  australian: 'au',
  australia: 'au',
  pakistan: 'pk',
  pakistani: 'pk',
  philippines: 'ph',
  filipino: 'ph',
  nigeria: 'ng',
  nigerian: 'ng',
  schengen: 'fr',
};

const PASSPORT_ROUTE_SLUG_COUNTRY_MAP: Record<string, string> = {
  india: 'in',
  us: 'us',
  usa: 'us',
  uk: 'gb',
  canada: 'ca',
  australia: 'au',
  pakistan: 'pk',
  philippines: 'ph',
  nigeria: 'ng',
  uae: 'ae',
  singapore: 'sg',
  germany: 'de',
  france: 'fr',
  japan: 'jp',
  bangladesh: 'bd',
  'south-africa': 'za',
  malaysia: 'my',
  indonesia: 'id',
  'saudi-arabia': 'sa',
  brazil: 'br',
  egypt: 'eg',
};

export const SCHENGEN_29_MEMBER_CODES = [
  'at', 'be', 'bg', 'ch', 'cz', 'de', 'dk', 'ee', 'es', 'fi',
  'fr', 'gr', 'hr', 'hu', 'is', 'it', 'li', 'lt', 'lu', 'lv',
  'mt', 'nl', 'no', 'pl', 'pt', 'ro', 'se', 'si', 'sk',
] as const;

const ACTIVE_242_DESTINATIONS = ALL_249_ISO_FORCED.filter(
  (c) => CANONICAL_ACTIVE_COUNTRY_PORTALS[c.code.toLowerCase()]
);

const PASSPORT_CORRIDOR_SLUGS: Array<{
  routeSlug: string;
  code: string;
  countryNoun: string;
  demonym: string;
}> = [
  { routeSlug: 'indian-passport-visa-free-countries-2026', code: 'in', countryNoun: 'India', demonym: 'Indian' },
  { routeSlug: 'us-passport-visa-free-countries-2026', code: 'us', countryNoun: 'United States', demonym: 'U.S.' },
  { routeSlug: 'uk-passport-visa-free-countries-2026', code: 'gb', countryNoun: 'United Kingdom', demonym: 'UK' },
  { routeSlug: 'canadian-passport-visa-free-countries-2026', code: 'ca', countryNoun: 'Canada', demonym: 'Canadian' },
  { routeSlug: 'australian-passport-visa-free-countries-2026', code: 'au', countryNoun: 'Australia', demonym: 'Australian' },
  { routeSlug: 'pakistan-passport-visa-free-countries-2026', code: 'pk', countryNoun: 'Pakistan', demonym: 'Pakistani' },
  { routeSlug: 'philippines-passport-visa-free-countries-2026', code: 'ph', countryNoun: 'Philippines', demonym: 'Philippine' },
  { routeSlug: 'nigeria-passport-visa-free-countries-2026', code: 'ng', countryNoun: 'Nigeria', demonym: 'Nigerian' },
  { routeSlug: 'uae-passport-visa-free-countries-2026', code: 'ae', countryNoun: 'UAE', demonym: 'UAE' },
  { routeSlug: 'singapore-passport-visa-free-countries-2026', code: 'sg', countryNoun: 'Singapore', demonym: 'Singapore' },
  { routeSlug: 'germany-passport-visa-free-countries-2026', code: 'de', countryNoun: 'Germany', demonym: 'German' },
  { routeSlug: 'france-passport-visa-free-countries-2026', code: 'fr', countryNoun: 'France', demonym: 'French' },
  { routeSlug: 'japan-passport-visa-free-countries-2026', code: 'jp', countryNoun: 'Japan', demonym: 'Japanese' },
  { routeSlug: 'bangladesh-passport-visa-free-countries-2026', code: 'bd', countryNoun: 'Bangladesh', demonym: 'Bangladeshi' },
  { routeSlug: 'south-africa-passport-visa-free-countries-2026', code: 'za', countryNoun: 'South Africa', demonym: 'South African' },
  { routeSlug: 'malaysia-passport-visa-free-countries-2026', code: 'my', countryNoun: 'Malaysia', demonym: 'Malaysian' },
  { routeSlug: 'indonesia-passport-visa-free-countries-2026', code: 'id', countryNoun: 'Indonesia', demonym: 'Indonesian' },
  { routeSlug: 'saudi-arabia-passport-visa-free-countries-2026', code: 'sa', countryNoun: 'Saudi Arabia', demonym: 'Saudi' },
  { routeSlug: 'brazil-passport-visa-free-countries-2026', code: 'br', countryNoun: 'Brazil', demonym: 'Brazilian' },
  { routeSlug: 'egypt-passport-visa-free-countries-2026', code: 'eg', countryNoun: 'Egypt', demonym: 'Egyptian' },
];

export function resolveIsoSlugPart(code: string): string {
  const lower = code.toLowerCase();
  if (lower === 'in') return 'india';
  if (lower === 'us') return 'usa';
  if (lower === 'gb') return 'uk';
  if (lower === 'ae') return 'uae';
  return getCanonicalCountrySlug(lower) || lower;
}

export function resolveCountryCodeFromPart(rawPart: string): string | null {
  const norm = rawPart.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!norm) return null;
  if (SLUG_TO_ISO_ALIASES[norm]) return SLUG_TO_ISO_ALIASES[norm];
  if (PASSPORT_ROUTE_SLUG_COUNTRY_MAP[norm]) return PASSPORT_ROUTE_SLUG_COUNTRY_MAP[norm];
  if (norm.length === 2 && CANONICAL_ACTIVE_COUNTRY_PORTALS[norm]) return norm;
  for (const c of ACTIVE_242_DESTINATIONS) {
    const slug = getCanonicalCountrySlug(c.code);
    if (slug === norm) return c.code.toLowerCase();
  }
  return null;
}

function buildRowsForPassport(fromCode: string): HubDestinationRow[] {
  const lowerFrom = fromCode.toLowerCase();
  const fromSlugPart = resolveIsoSlugPart(lowerFrom);
  const rows: HubDestinationRow[] = [];

  for (const dest of ACTIVE_242_DESTINATIONS) {
    const toCode = dest.code.toLowerCase();
    if (toCode === lowerFrom) continue;

    const evalRes = evaluateVisaFreeEligibility(lowerFrom, toCode);
    let entryStatus: HubDestinationRow['entryStatus'] = 'Embassy / Pre-Visa';
    let maxStayNote = 'Apply via official embassy or consular visa system before travel';

    if (evalRes.visaFree && !evalRes.voaEligible) {
      entryStatus = 'Visa-Free';
      maxStayNote = 'Visa-exempt short stay (passport & return ticket required; verify max days)';
    } else if (evalRes.voaEligible) {
      entryStatus = 'Visa on Arrival';
      maxStayNote = 'Eligible for Visa on Arrival (bring passport, hotel & return ticket proof)';
    } else if (evalRes.eVisaEligible) {
      entryStatus = 'eVisa';
      maxStayNote = 'Online eVisa / Electronic Travel Authorization prior to departure';
    }

    const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[toCode];
    const toSlugPart = resolveIsoSlugPart(toCode);
    rows.push({
      toCode: toCode.toUpperCase(),
      toName: NAME_MAP_249[toCode] || dest.name,
      toFlag: FLAG_MAP_249[toCode] || dest.flag || '🏳️',
      toCountrySlug: getCanonicalCountrySlug(toCode) || toCode,
      corridorSlug: `${fromSlugPart}-to-${toSlugPart}`,
      entryStatus,
      typicalWindow: getCountryCardProcessingWindow(lowerFrom, toCode),
      officialDomain: portal?.officialDomain || 'Official Portal',
      officialPortalUrl: portal?.primaryPortalUrl || `https://www.visaapply.org/country/${getCanonicalCountrySlug(toCode)}`,
      maxStayNote,
    });
  }

  const orderWeight: Record<HubDestinationRow['entryStatus'], number> = {
    'Visa-Free': 0,
    'Visa on Arrival': 1,
    eVisa: 2,
    'Embassy / Pre-Visa': 3,
  };
  rows.sort((a, b) => orderWeight[a.entryStatus] - orderWeight[b.entryStatus] || a.toName.localeCompare(b.toName));
  return rows;
}

const rowsCache = new Map<string, HubDestinationRow[]>();

export function getHubDestinationRows(hub: PassportHubSpec): HubDestinationRow[] {
  const cacheKey = `${hub.kind}:${hub.passportCode}`;
  const cached = rowsCache.get(cacheKey);
  if (cached) return cached;

  let result: HubDestinationRow[];
  if (hub.kind === 'evisa-india') {
    result = buildRowsForPassport('in').filter((r) => r.entryStatus === 'eVisa' || r.entryStatus === 'Visa on Arrival');
  } else if (hub.kind === 'voa-india') {
    result = buildRowsForPassport('in').filter((r) => r.entryStatus === 'Visa on Arrival' || r.entryStatus === 'Visa-Free');
  } else if (hub.kind === 'schengen') {
    const schengenSet = new Set<string>(SCHENGEN_29_MEMBER_CODES);
    result = buildRowsForPassport('in').filter((r) => schengenSet.has(r.toCode.toLowerCase()));
  } else {
    result = buildRowsForPassport(hub.passportCode);
  }

  rowsCache.set(cacheKey, result);
  return result;
}

export function getHubCounts(hub: PassportHubSpec): {
  total: number;
  visaFree: number;
  voa: number;
  eVisa: number;
  preVisa: number;
} {
  const rows = getHubDestinationRows(hub);
  let visaFree = 0;
  let voa = 0;
  let eVisa = 0;
  let preVisa = 0;
  for (const r of rows) {
    if (r.entryStatus === 'Visa-Free') visaFree++;
    else if (r.entryStatus === 'Visa on Arrival') voa++;
    else if (r.entryStatus === 'eVisa') eVisa++;
    else preVisa++;
  }
  return { total: rows.length, visaFree, voa, eVisa, preVisa };
}

function buildPassportHubSpecs(): PassportHubSpec[] {
  return PASSPORT_CORRIDOR_SLUGS.map((entry) => {
    const flag = FLAG_MAP_249[entry.code] || '🛂';
    const previewRows = buildRowsForPassport(entry.code);
    const vf = previewRows.filter((r) => r.entryStatus === 'Visa-Free').length;
    const voa = previewRows.filter((r) => r.entryStatus === 'Visa on Arrival').length;
    const ev = previewRows.filter((r) => r.entryStatus === 'eVisa').length;
    const easyAccessCount = vf + voa + ev;

    return {
      slug: entry.routeSlug,
      routePath: `/passport/${entry.routeSlug}`,
      kind: 'passport',
      passportCode: entry.code.toUpperCase(),
      passportName: entry.countryNoun,
      passportFlag: flag,
      shortLabel: `${entry.countryNoun} Passport (2026)`,
      title: `${entry.demonym} Passport Visa-Free, VOA & eVisa Countries (2026): ${easyAccessCount > 0 ? `${easyAccessCount} Easy-Entry` : '241 Verified'} Destinations`,
      h1: `${flag} ${entry.demonym} Passport Visa-Free & eVisa Countries (2026 Directory)`,
      description: `Compare 2026 entry rules for ${entry.demonym} passport holders across 241 active destinations (${vf} Visa-Free, ${voa} Visa-on-Arrival, ${ev} eVisa verified entries) with direct official embassy links.`,
      introSummary: `Explore the verified 2026 global travel access directory for ${entry.countryNoun} (${entry.code.toUpperCase()}) ordinary passport holders. Filter destinations by Visa-Free, Visa on Arrival (VOA), eVisa, or Embassy application and jump straight into sovereign portal checklists.`,
      faqs: [
        {
          question: `How many destinations can ${entry.demonym} passport holders visit with simplified entry in 2026?`,
          answer: `Across our 2026 verified bilateral dataset for ${entry.countryNoun} ordinary passports, ${vf} destinations have confirmed visa-free entry, ${voa} offer Visa on Arrival (VOA), and ${ev} offer verified online eVisa processing—while the remaining destinations should be checked directly on each country's official sovereign portal linked in the table.`,
        },
        {
          question: `Do ${entry.demonym} travelers still need 6 months passport validity for visa-free or eVisa travel?`,
          answer: `Yes. Nearly all sovereign immigration authorities enforce at least 6 months of passport validity beyond your planned arrival or return date plus 2 blank pages, even for visa-free and eVisa corridors.`,
        },
        {
          question: `Where do ${entry.demonym} citizens apply officially for eVisas or sticker visas?`,
          answer: `Every destination row above links directly to the country route guide and its official .gov / sovereign immigration domain so you can submit forms directly with $0 VisaApply.org service fees.`,
        },
        {
          question: `Can a valid US, UK, or Schengen visa unlock extra visa-free/VOA destinations for ${entry.demonym} passports?`,
          answer: `Several destinations (including UAE 14-day VOA for Indians and select Latin American/Caribbean states) offer conditional entry exemptions to holders of valid US, UK, or Schengen visas. Always verify carrier TIMATIC and embassy portal conditions prior to boarding.`,
        },
      ],
    };
  });
}

export const PASSPORT_HUBS_20: ReadonlyArray<PassportHubSpec> = buildPassportHubSpecs();

const EVISA_FOR_INDIANS_PREVIEW = buildRowsForPassport('in').filter(
  (r) => r.entryStatus === 'eVisa' || r.entryStatus === 'Visa on Arrival'
);
const VOA_FOR_INDIANS_PREVIEW = buildRowsForPassport('in').filter(
  (r) => r.entryStatus === 'Visa on Arrival' || r.entryStatus === 'Visa-Free'
);

export const SPECIAL_FILTER_HUBS_3: ReadonlyArray<PassportHubSpec> = [
  {
    slug: 'evisa-countries-for-indians',
    routePath: '/evisa-countries-for-indians',
    kind: 'evisa-india',
    passportCode: 'IN',
    passportName: 'India',
    passportFlag: '🇮🇳',
    shortLabel: 'eVisa Countries for Indians',
    title: `eVisa Countries for Indians (2026): ${EVISA_FOR_INDIANS_PREVIEW.length} Official Online Visa & VOA Portals`,
    h1: `🇮🇳 eVisa Countries for Indians (2026) — ${EVISA_FOR_INDIANS_PREVIEW.length} Official Electronic Visa Destinations`,
    description: `Complete 2026 list of ${EVISA_FOR_INDIANS_PREVIEW.length} countries offering official online eVisa or eTA / VOA access for Indian passport holders with typical processing times and sovereign portal links.`,
    introSummary:
      'Skip embassy queues: browse every country offering verified electronic visas (eVisa / eTA / Electronic Entry Permit) or online-assisted Visa on Arrival for Indian ordinary passport holders in 2026.',
    faqs: [
      {
        question: 'Which official websites issue eVisas for Indian citizens?',
        answer:
          'Only apply through sovereign government eVisa domains listed in each destination row (such as icp.gov.ae, thaievisa.go.th, evisa.xuatnhapcanh.gov.vn, or homeaffairs.gov.au). Avoid unofficial third-party lookalike websites.',
      },
      {
        question: 'How fast is eVisa processing for Indian passport holders?',
        answer:
          'Most standard eVisas process within 24 hours to 5 working days (e.g., Sri Lanka 24–72h, Vietnam ~3 working days, UAE 3–7 business days), though applying at least 7–14 days before flight departure is recommended.',
      },
      {
        question: 'Do I need to print my eVisa ETA approval before flying from India?',
        answer:
          'Yes — carry a printed hard copy and PDF backup of your Electronic Travel Authorization (ETA) or eVisa grant letter along with hotel confirmations, return ticket, and financial proof for Indian departure immigration.',
      },
      {
        question: 'What documents are universally required for Indian eVisa applications?',
        answer:
          'Upload a clear passport bio-page scan (valid 6+ months), white-background digital photo (use our free 300 DPI Visa Photo Resizer), confirmed travel dates, and a valid international debit/credit card for official government fees.',
      },
    ],
  },
  {
    slug: 'visa-on-arrival-countries-for-indians',
    routePath: '/visa-on-arrival-countries-for-indians',
    kind: 'voa-india',
    passportCode: 'IN',
    passportName: 'India',
    passportFlag: '🇮🇳',
    shortLabel: 'Visa on Arrival for Indians',
    title: `Visa on Arrival & Visa-Free Countries for Indians (2026): ${VOA_FOR_INDIANS_PREVIEW.length} Destinations`,
    h1: `🇮🇳 Visa on Arrival & Visa-Free Countries for Indians (2026) — ${VOA_FOR_INDIANS_PREVIEW.length} Destinations`,
    description: `Browse ${VOA_FOR_INDIANS_PREVIEW.length} verified Visa-Free and Visa on Arrival (VOA) countries for Indian passport holders in 2026 with cash/card requirements, stay durations, and official entry links.`,
    introSummary:
      'Verified 2026 Visa on Arrival (VOA) and Visa-Free travel directory for Indian passport holders. Review arrival counter requirements, hotel/return ticket checks, and border cash guidelines before boarding.',
    faqs: [
      {
        question: 'How many Visa-Free and Visa on Arrival countries can Indians visit in 2026?',
        answer: `This verified directory tracks ${VOA_FOR_INDIANS_PREVIEW.length} destinations offering Visa-Free entry or Visa on Arrival (VOA) access for Indian ordinary passport holders, including Thailand, Malaysia, Maldives, Mauritius, Indonesia, Nepal, Bhutan, and Sri Lanka / Seychelles / Rwanda / Tanzania / Qatar / Oman.`,
      },
      {
        question: 'What documents must Indian travelers carry at a Visa on Arrival airport counter?',
        answer:
          'Always carry a printed return flight ticket, confirmed hotel vouchers, 6+ months passport validity, passport photos, USD/local cash or international cards for VOA fees, and any required free digital arrival card (e.g., Indonesia ECD / Maldives IMUGA / Malaysia MDAC).',
      },
      {
        question: 'Can airlines deny boarding if a digital arrival card or VOA proof is missing?',
        answer:
          'Yes. Check-in desks verify return tickets, hotel reservations, and mandatory pre-arrival declarations (such as Malaysia MDAC, Singapore SGAC, or Indonesia All Indonesia / ECD) before issuing boarding passes.',
      },
      {
        question: 'Are VOA fees refundable if entry is denied at the border?',
        answer:
          'No — government VOA fees are non-refundable and border admission always remains at the discretion of arrival immigration officers.',
      },
    ],
  },
  {
    slug: 'schengen-visa-checklist-2026',
    routePath: '/schengen-visa-checklist-2026',
    kind: 'schengen',
    passportCode: 'IN',
    passportName: 'Schengen 29 Member States',
    passportFlag: '🇪🇺',
    shortLabel: 'Schengen Checklist (2026)',
    title: 'Schengen Visa Checklist & 29 Member States Official Portals (2026): €90 Fee & Rules',
    h1: '🇪🇺 Schengen Visa Checklist & All 29 European Member States (2026)',
    description:
      'Complete 2026 Schengen Type C visa checklist covering all 29 European member states, €90 adult fee, €30,000 travel insurance rule, daily bank balance calculation, and official embassy portals.',
    introSummary:
      'Plan a compliant Schengen Type C short-stay visa filing across all 29 European Union & EFTA Schengen countries. Confirm the right main-destination embassy, mandatory €30,000 medical insurance, and statutory daily funds.',
    faqs: [
      {
        question: 'How many countries are inside the Schengen Area in 2026?',
        answer:
          'In 2026, 29 European countries participate in the Schengen Area (including full air, sea, and land members Bulgaria and Romania). A single Uniform Type C Schengen visa generally covers short stays of up to 90 days in any 180-day period across all 29 states.',
      },
      {
        question: 'What is the official Schengen visa fee and processing timeline in 2026?',
        answer:
          'The harmonized EU Visa Code Type C fee is €90 for adults, €45 for children aged 6–11, and €0 for children under 6. Standard embassy adjudication is 15 calendar days, extendable up to 45 days during summer peaks.',
      },
      {
        question: 'Which documents are mandatory on every 2026 Schengen tourist visa checklist?',
        answer:
          'Mandatory items include a signed application form, valid passport (issued within 10 years, valid 3+ months past departure), €30,000 Schengen travel medical insurance, cover letter, round-trip flight itinerary, hotel bookings, employment/business proof, and 3–6 months stamped bank statements.',
      },
      {
        question: 'How much daily bank balance is needed for a Schengen visa?',
        answer:
          'Minimum daily subsistence benchmarks vary by member state (roughly €45 to €120 per day). Use our Schengen Bank Statement Calculator (/tools/schengen-bank-statement-calculator) and Schengen 90/180 Stay Calculator (/tools/stay-calculator) to verify exact totals.',
      },
    ],
  },
];

export const ALL_PROGRAMMATIC_HUBS: ReadonlyArray<PassportHubSpec> = [
  ...PASSPORT_HUBS_20,
  ...SPECIAL_FILTER_HUBS_3,
];

const HUB_BY_PATH_MAP: Record<string, PassportHubSpec> = Object.fromEntries(
  ALL_PROGRAMMATIC_HUBS.map((h) => [h.routePath.toLowerCase(), h])
);

export function getProgrammaticHubByPath(pathname?: string | null): PassportHubSpec | null {
  if (!pathname || typeof pathname !== 'string') return null;
  const clean = pathname.split('?')[0].split('#')[0].trim().toLowerCase().replace(/\/+$/, '') || '/';
  return HUB_BY_PATH_MAP[clean] || null;
}

export function getAllProgrammaticHubPaths(): string[] {
  return ALL_PROGRAMMATIC_HUBS.map((h) => h.routePath);
}
