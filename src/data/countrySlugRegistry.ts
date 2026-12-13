import { NAME_MAP_249 } from './countryLightRegistry.js';
import {
  CANONICAL_ACTIVE_COUNTRY_CODES_14,
  CANONICAL_ACTIVE_COUNTRY_SET,
} from './canonicalSsrCatalog.js';

/**
 * Uninhabited or special non-civilian territories (7 ISO codes out of 249).
 * Active habitable jurisdictions = 249 - 7 = 242.
 */
export const UNINHABITED_ISO2_CODES: ReadonlySet<string> = new Set([
  'aq',
  'bv',
  'gs',
  'hm',
  'io',
  'tf',
  'um',
]);

/**
 * Display names preferring standard English forms across all 249 ISO jurisdictions.
 */
const CANONICAL_DISPLAY_OVERRIDES: Record<string, string> = {
  ag: 'Antigua and Barbuda',
  ax: 'Åland Islands',
  ba: 'Bosnia and Herzegovina',
  bl: 'Saint Barthélemy',
  bq: 'Caribbean Netherlands',
  cc: 'Cocos (Keeling) Islands',
  cg: 'Republic of the Congo',
  ci: 'Côte d’Ivoire',
  cw: 'Curaçao',
  cz: 'Czech Republic',
  gs: 'South Georgia',
  hm: 'Heard Island and McDonald Islands',
  io: 'British Indian Ocean Territory',
  kn: 'Saint Kitts and Nevis',
  lc: 'Saint Lucia',
  mf: 'Saint Martin',
  mo: 'Macau',
  mp: 'Northern Mariana Islands',
  pm: 'Saint Pierre and Miquelon',
  pn: 'Pitcairn Islands',
  re: 'Réunion',
  sh: 'Saint Helena',
  st: 'São Tomé and Príncipe',
  tc: 'Turks and Caicos Islands',
  tf: 'French Southern Territories',
  tt: 'Trinidad and Tobago',
  um: 'U.S. Minor Outlying Islands',
  vc: 'Saint Vincent and the Grenadines',
};

/**
 * Common country slug aliases, abbreviations, ISO-3 codes, and historical/variant spellings
 * mapped deterministically to canonical 2-letter lowercase ISO-3166-1 alpha-2 codes.
 */
const SLUG_ALIAS_TO_ISO2: Record<string, string> = {
  // United States
  usa: 'us',
  'u-s-a': 'us',
  'u-s': 'us',
  'united-states-of-america': 'us',
  america: 'us',
  // United Kingdom
  uk: 'gb',
  'u-k': 'gb',
  gbr: 'gb',
  'great-britain': 'gb',
  britain: 'gb',
  england: 'gb',
  scotland: 'gb',
  wales: 'gb',
  'northern-ireland': 'gb',
  // Australia & New Zealand
  aus: 'au',
  nzl: 'nz',
  // United Arab Emirates
  uae: 'ae',
  'u-a-e': 'ae',
  are: 'ae',
  emirates: 'ae',
  // Major high-traffic countries & ISO-3 codes
  ind: 'in',
  can: 'ca',
  deu: 'de',
  fra: 'fr',
  jpn: 'jp',
  sgp: 'sg',
  sau: 'sa',
  ksa: 'sa',
  tha: 'th',
  idn: 'id',
  ita: 'it',
  esp: 'es',
  nld: 'nl',
  holland: 'nl',
  'the-netherlands': 'nl',
  che: 'ch',
  swe: 'se',
  nor: 'no',
  dnk: 'dk',
  fin: 'fi',
  bel: 'be',
  aut: 'at',
  pol: 'pl',
  prt: 'pt',
  irl: 'ie',
  grc: 'gr',
  zaf: 'za',
  bra: 'br',
  mex: 'mx',
  kor: 'kr',
  'republic-of-korea': 'kr',
  'korea-south': 'kr',
  prk: 'kp',
  'korea-north': 'kp',
  chn: 'cn',
  'peoples-republic-of-china': 'cn',
  prc: 'cn',
  hkg: 'hk',
  twn: 'tw',
  'chinese-taipei': 'tw',
  macao: 'mo',
  mac: 'mo',
  vnm: 'vn',
  'viet-nam': 'vn',
  mys: 'my',
  phl: 'ph',
  tur: 'tr',
  turkiye: 'tr',
  egy: 'eg',
  qat: 'qa',
  omn: 'om',
  kwt: 'kw',
  bhr: 'bh',
  jor: 'jo',
  isr: 'il',
  rus: 'ru',
  'russian-federation': 'ru',
  ukr: 'ua',
  rou: 'ro',
  hun: 'hu',
  hrv: 'hr',
  bgr: 'bg',
  cyp: 'cy',
  mlt: 'mt',
  lux: 'lu',
  isl: 'is',
  arg: 'ar',
  chl: 'cl',
  col: 'co',
  per: 'pe',
  nga: 'ng',
  ken: 'ke',
  mar: 'ma',
  eth: 'et',
  gha: 'gh',
  tza: 'tz',
  uga: 'ug',
  rwa: 'rw',
  mus: 'mu',
  pak: 'pk',
  bgd: 'bd',
  lka: 'lk',
  npl: 'np',
  // Variant & diplomatic country names
  czechia: 'cz',
  'czech-republic': 'cz',
  cze: 'cz',
  'ivory-coast': 'ci',
  'cote-d-ivoire': 'ci',
  'cote-divoire': 'ci',
  'dr-congo': 'cd',
  drc: 'cd',
  'democratic-republic-of-the-congo': 'cd',
  'congo-kinshasa': 'cd',
  congo: 'cg',
  'republic-of-the-congo': 'cg',
  'congo-brazzaville': 'cg',
  'cape-verde': 'cv',
  'cabo-verde': 'cv',
  eswatini: 'sz',
  swaziland: 'sz',
  myanmar: 'mm',
  burma: 'mm',
  'timor-leste': 'tl',
  'east-timor': 'tl',
  palestine: 'ps',
  'state-of-palestine': 'ps',
  vatican: 'va',
  'vatican-city': 'va',
  'holy-see': 'va',
  'st-lucia': 'lc',
  'saint-lucia': 'lc',
  'st-kitts-and-nevis': 'kn',
  'st-kitts-nevis': 'kn',
  'saint-kitts-and-nevis': 'kn',
  'st-vincent-and-the-grenadines': 'vc',
  'st-vincent-grenadines': 'vc',
  'saint-vincent-and-the-grenadines': 'vc',
  'antigua-barbuda': 'ag',
  'antigua-and-barbuda': 'ag',
  'trinidad-tobago': 'tt',
  'trinidad-and-tobago': 'tt',
  'bosnia-herzegovina': 'ba',
  'bosnia-and-herzegovina': 'ba',
  bosnia: 'ba',
  'north-macedonia': 'mk',
  macedonia: 'mk',
  'brunei-darussalam': 'bn',
  'lao-pdr': 'la',
  'syrian-arab-republic': 'sy',
  'iran-islamic-republic-of': 'ir',
  'bahamas-the': 'bs',
  'the-bahamas': 'bs',
  'gambia-the': 'gm',
  'the-gambia': 'gm',
  bonaire: 'bq',
  'caribbean-netherlands': 'bq',
  'curacao': 'cw',
  'reunion': 're',
  'aland-islands': 'ax',
  'st-barthelemy': 'bl',
  'saint-barthelemy': 'bl',
  'st-martin': 'mf',
  'saint-martin': 'mf',
  'st-helena': 'sh',
  'saint-helena': 'sh',
  'st-pierre-and-miquelon': 'pm',
  'saint-pierre-and-miquelon': 'pm',
  'sao-tome-and-principe': 'st',
  'sao-tome-principe': 'st',
  'turks-and-caicos': 'tc',
  'turks-and-caicos-islands': 'tc',
  'us-virgin-islands': 'vi',
  'u-s-virgin-islands': 'vi',
  'us-minor-outlying': 'um',
  'us-minor-outlying-islands': 'um',
  'u-s-minor-outlying-islands': 'um',
  'british-indian-ocean': 'io',
  'british-indian-ocean-territory': 'io',
  'french-southern': 'tf',
  'french-southern-territories': 'tf',
  'heard-and-mcdonald': 'hm',
  'heard-island-and-mcdonald-islands': 'hm',
  'south-georgia': 'gs',
  'south-georgia-and-the-south-sandwich-islands': 'gs',
  'cocos-islands': 'cc',
  'cocos-keeling-islands': 'cc',
  'northern-mariana': 'mp',
  'northern-mariana-islands': 'mp',
  pitcairn: 'pn',
  'pitcairn-islands': 'pn',
};

/**
 * Normalizes raw user/URL slug input:
 * - Decodes URI encoding safely
 * - Strips diacritics/accents (e.g. Côte d’Ivoire -> cote-d-ivoire)
 * - Replaces underscores, spaces, & and punctuation with single hyphens
 * - Trims leading/trailing hyphens & slashes and lowercases
 */
export function normalizeCountrySlugInput(rawSlug: string): string {
  let decoded = String(rawSlug || '').trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Keep raw string if malformed URI sequence
  }
  return decoded
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '-')
    .replace(/&/g, ' and ')
    .replace(/[_\s/]+/g, '-')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toAsciiSlug(name: string): string {
  return String(name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '-')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ISO2_TO_CANONICAL_SLUG: Record<string, string> = {};
const SLUG_TO_ISO2: Record<string, string> = { ...SLUG_ALIAS_TO_ISO2 };

for (const [rawIso, rawLightName] of Object.entries(NAME_MAP_249)) {
  const iso = rawIso.toLowerCase();
  const displayName = CANONICAL_DISPLAY_OVERRIDES[iso] || rawLightName;
  const canonicalSlug = toAsciiSlug(displayName);
  ISO2_TO_CANONICAL_SLUG[iso] = canonicalSlug;
  SLUG_TO_ISO2[canonicalSlug] = iso;
  SLUG_TO_ISO2[iso] = iso;

  const lightSlug = toAsciiSlug(rawLightName);
  if (lightSlug) {
    SLUG_TO_ISO2[lightSlug] = iso;
  }
  const ampStrippedSlug = toAsciiSlug(rawLightName.replace(/&/g, ''));
  if (ampStrippedSlug) {
    SLUG_TO_ISO2[ampStrippedSlug] = iso;
  }
}

export const ISO2_TO_CANONICAL_COUNTRY_SLUG_MAP: Readonly<Record<string, string>> = ISO2_TO_CANONICAL_SLUG;
export const COUNTRY_SLUG_TO_ISO2_MAP: Readonly<Record<string, string>> = SLUG_TO_ISO2;

/**
 * Dynamic params enabled flag (mirrors Next.js `dynamicParams = true`) so normalized
 * aliases, underscores, uppercase slugs, and ISO codes resolve cleanly without 404.
 */
export const DYNAMIC_COUNTRY_PARAMS_ENABLED = true;

export interface ResolvedCountrySlugRecord {
  code: string;
  name: string;
  canonicalSlug: string;
  isActive: boolean;
  isUninhabited: boolean;
}

export function getCanonicalCountrySlug(isoCode: string): string {
  const norm = String(isoCode || '').trim().toLowerCase();
  const mappedIso = norm === 'uk' ? 'gb' : norm;
  return ISO2_TO_CANONICAL_SLUG[mappedIso] || mappedIso;
}

/**
 * Normalizes any country slug/alias/ISO code/hyphen/underscore/case variant and resolves
 * the canonical country record. Returns `null` only for genuinely unknown/invalid slugs.
 */
export function getCountryBySlug(slug: string): ResolvedCountrySlugRecord | null {
  const normalized = normalizeCountrySlugInput(slug);
  if (!normalized) return null;

  const directIso = SLUG_TO_ISO2[normalized];
  const fallbackNoStopWords = !directIso
    ? SLUG_TO_ISO2[normalized.replace(/\b(?:the|of|and)\b/g, '').replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '')]
    : undefined;
  const iso = directIso || fallbackNoStopWords;
  if (!iso || !NAME_MAP_249[iso]) {
    return null;
  }

  return {
    code: iso,
    name: CANONICAL_DISPLAY_OVERRIDES[iso] || NAME_MAP_249[iso],
    canonicalSlug: ISO2_TO_CANONICAL_SLUG[iso] || iso,
    isActive: CANONICAL_ACTIVE_COUNTRY_SET.has(iso),
    isUninhabited: UNINHABITED_ISO2_CODES.has(iso),
  };
}

/**
 * Returns canonical `/country/[slug]` parameters for all 242 active habitable jurisdictions
 * (mirrors Next.js `generateStaticParams` for static/prerendered coverage).
 */
export function getAllActiveCountrySlugs(): string[] {
  return CANONICAL_ACTIVE_COUNTRY_CODES_14.map((iso) => getCanonicalCountrySlug(iso));
}
