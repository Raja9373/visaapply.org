import {
  resolveStaticRouteSeoMetadata,
  normalizeCanonicalUrl,
  inspectRouteIndexingDirective,
  resolveValidOgImageUrl,
  getHreflangAlternatesForRoute,
  isMultiLanguageLocalizedRoute,
  resolveOgLocaleForPath,
} from './seoMetadataManager.js';
import { getLangFromUrlPath } from './autoLanguage.js';
import { SUPPORTED_LANGUAGES_15, UI_TRANSLATIONS_15, type SupportedLangCode } from '../i18n/config.js';
import {
  CANONICAL_ACTIVE_COUNTRY_CODES_14,
  CANONICAL_ACTIVE_COUNTRY_SET,
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_PUBLISHED_EDITORIAL_GUIDES,
  CANONICAL_DRAFT_EDITORIAL_SLUGS,
  CANONICAL_EXPIRED_OR_QUARANTINED_PROGRAM_IDS,
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_VERIFIED_SSR_PROGRAMS,
  getCanonicalStaticCatalogProgramsForDestinationCategory,
  type CanonicalPublishedEditorialMeta,
} from '../data/canonicalSsrCatalog.js';
import {
  TRENDING_TIER1_HUB_CODES,
  TRENDING_HUB_DISPLAY_NOTES,
  getGroupedActiveCountriesByRegion,
  getNeighboringActiveCountries,
  getRelatedCountryGuides,
} from '../data/regionDirectory.js';
import {
  getCoreDocumentChecklist,
  getCountryAndCategoryFaqs,
  getCountryHubTitle,
  getCountryProcessingSummary,
  getCountryQuickAnswerText,
  type CountrySeoFaqItem,
} from '../data/countrySeoFaqs.js';
import {
  buildTop30CountryFaqs,
  getTop30CountryFaqEntry,
} from '../data/top30CountryFaqs.js';
import { getCanonicalCountrySlug, getCountryBySlug } from '../data/countrySlugRegistry.js';
import { TOP_CORRIDORS_20, getRelatedCorridors, getTopCorridorBySlug } from '../data/topCorridors20.js';
import {
  ALL_PROGRAMMATIC_HUBS,
  SCHENGEN_29_MEMBER_CODES,
  getHubCounts,
  getHubDestinationRows,
  getProgrammaticHubByPath,
  type PassportHubSpec,
} from '../data/passportHubs20.js';
import {
  VISA_AUTOFILL_FAQS,
  VISA_AUTOFILL_PRIVACY_BADGE,
  VISA_AUTOFILL_ROUTE_PATH,
  VISA_AUTOFILL_TITLE,
} from '../data/visaAutofillConfig.js';
import {
  PET_TRAVEL_FAQ_HEADING,
  PET_TRAVEL_FAQS,
  PET_TRAVEL_H1,
  PET_TRAVEL_QUICK_ANSWER,
  PET_TRAVEL_ROUTE_PATH,
} from '../data/petTravelConfig.js';
import {
  AIRLINE_PET_POLICIES,
  getPetImportRuleByIso2,
  PET_IMPORT_COUNTRY_RULES,
} from '../data/petTravelRules.js';
import {
  INTAKES_2027_BREADCRUMB_NAME,
  INTAKES_2027_FAQ_HEADING,
  INTAKES_2027_FAQS,
  INTAKES_2027_H1,
  INTAKES_2027_PATHWAYS,
  INTAKES_2027_QUICK_ANSWER,
  INTAKES_2027_ROUTE_PATH,
} from '../data/intakes2027.js';
import {
  SCHENGEN_AREA_COUNTRIES,
  SCHENGEN_BORDERS_CODE_URL,
  SCHENGEN_CALC_BREADCRUMB_NAME,
  SCHENGEN_CALC_FAQ_HEADING,
  SCHENGEN_CALC_FAQS,
  SCHENGEN_CALC_H1,
  SCHENGEN_CALC_QUICK_ANSWER,
  SCHENGEN_CALC_ROUTE_PATH,
  SCHENGEN_OFFICIAL_CALCULATOR_URL,
} from '../data/schengenCalculator.js';
import {
  CUSTOMS_DUTY_BREADCRUMB_NAME,
  CUSTOMS_DUTY_FAQ_HEADING,
  CUSTOMS_DUTY_FAQS,
  CUSTOMS_DUTY_H1,
  CUSTOMS_DUTY_QUICK_ANSWER,
  CUSTOMS_DUTY_ROUTE_PATH,
  CUSTOMS_DUTY_RULES,
} from '../data/customsDutyRules.js';
import {
  DRIVING_PERMIT_RULES,
  IDP_BREADCRUMB_NAME,
  IDP_FAQ_HEADING,
  IDP_FAQS,
  IDP_H1,
  IDP_QUICK_ANSWER,
  IDP_ROUTE_PATH,
} from '../data/drivingPermitRules.js';
import {
  HOMEPAGE_FAQ_HEADING,
  HOMEPAGE_FAQS,
  HOMEPAGE_QUICK_ANSWER_TEXT,
  HOMEPAGE_SEO_DESCRIPTION,
  HOMEPAGE_SEO_TITLE,
  HOMEPAGE_TRENDING_HEADING,
  HOMEPAGE_TRENDING_LINKS,
} from '../data/homepageSeoConfig.js';
import {
  US_COUNTRY_FAQ_HEADING,
  US_COUNTRY_FAQS,
  US_COUNTRY_HUB_PATH,
  US_COUNTRY_QUICK_ANSWER_TEXT,
  US_COUNTRY_SEO_DESCRIPTION,
  US_COUNTRY_SEO_TITLE,
} from '../data/usCountrySeoConfig.js';

export interface SsrRouteRenderResult {
  statusCode: number;
  redirectLocation?: string;
  canonicalUrl: string;
  cleanPath: string;
  title: string;
  description: string;
  ogImage: string;
  ogType: string;
  robots: string;
  htmlLang: string;
  htmlDir: 'ltr' | 'rtl';
  ogLocale: string;
  requestedLang: string;
  isEnglishFallback?: boolean;
  jsonLdGraph: Record<string, unknown>;
  ssrBodyHtml: string;
}

export const ISO2_COUNTRY_NAMES: Record<string, string> = {
  ad: 'Andorra', ae: 'United Arab Emirates', af: 'Afghanistan', ag: 'Antigua and Barbuda',
  ai: 'Anguilla', al: 'Albania', am: 'Armenia', ao: 'Angola', aq: 'Antarctica', ar: 'Argentina',
  as: 'American Samoa', at: 'Austria', au: 'Australia', aw: 'Aruba', ax: 'Åland Islands',
  az: 'Azerbaijan', ba: 'Bosnia and Herzegovina', bb: 'Barbados', bd: 'Bangladesh', be: 'Belgium',
  bf: 'Burkina Faso', bg: 'Bulgaria', bh: 'Bahrain', bi: 'Burundi', bj: 'Benin', bl: 'Saint Barthélemy',
  bm: 'Bermuda', bn: 'Brunei', bo: 'Bolivia', bq: 'Caribbean Netherlands', br: 'Brazil',
  bs: 'Bahamas', bt: 'Bhutan', bv: 'Bouvet Island', bw: 'Botswana', by: 'Belarus', bz: 'Belize',
  ca: 'Canada', cc: 'Cocos (Keeling) Islands', cd: 'DR Congo', cf: 'Central African Republic',
  cg: 'Republic of the Congo', ch: 'Switzerland', ci: 'Côte d’Ivoire', ck: 'Cook Islands',
  cl: 'Chile', cm: 'Cameroon', cn: 'China', co: 'Colombia', cr: 'Costa Rica', cu: 'Cuba',
  cv: 'Cape Verde', cw: 'Curaçao', cx: 'Christmas Island', cy: 'Cyprus', cz: 'Czechia',
  de: 'Germany', dj: 'Djibouti', dk: 'Denmark', dm: 'Dominica', do: 'Dominican Republic',
  dz: 'Algeria', ec: 'Ecuador', ee: 'Estonia', eg: 'Egypt', eh: 'Western Sahara', er: 'Eritrea',
  es: 'Spain', et: 'Ethiopia', fi: 'Finland', fj: 'Fiji', fk: 'Falkland Islands', fm: 'Micronesia',
  fo: 'Faroe Islands', fr: 'France', ga: 'Gabon', gb: 'United Kingdom', gd: 'Grenada', ge: 'Georgia',
  gf: 'French Guiana', gg: 'Guernsey', gh: 'Ghana', gi: 'Gibraltar', gl: 'Greenland', gm: 'Gambia',
  gn: 'Guinea', gp: 'Guadeloupe', gq: 'Equatorial Guinea', gr: 'Greece', gs: 'South Georgia',
  gt: 'Guatemala', gu: 'Guam', gw: 'Guinea-Bissau', gy: 'Guyana', hk: 'Hong Kong',
  hm: 'Heard Island and McDonald Islands', hn: 'Honduras', hr: 'Croatia', ht: 'Haiti', hu: 'Hungary',
  id: 'Indonesia', ie: 'Ireland', il: 'Israel', im: 'Isle of Man', in: 'India',
  io: 'British Indian Ocean Territory', iq: 'Iraq', ir: 'Iran', is: 'Iceland', it: 'Italy',
  je: 'Jersey', jm: 'Jamaica', jo: 'Jordan', jp: 'Japan', ke: 'Kenya', kg: 'Kyrgyzstan',
  kh: 'Cambodia', ki: 'Kiribati', km: 'Comoros', kn: 'Saint Kitts and Nevis', kp: 'North Korea',
  kr: 'South Korea', kw: 'Kuwait', ky: 'Cayman Islands', kz: 'Kazakhstan', la: 'Laos',
  lb: 'Lebanon', lc: 'Saint Lucia', li: 'Liechtenstein', lk: 'Sri Lanka', lr: 'Liberia',
  ls: 'Lesotho', lt: 'Lithuania', lu: 'Luxembourg', lv: 'Latvia', ly: 'Libya', ma: 'Morocco',
  mc: 'Monaco', md: 'Moldova', me: 'Montenegro', mf: 'Saint Martin', mg: 'Madagascar',
  mh: 'Marshall Islands', mk: 'North Macedonia', ml: 'Mali', mm: 'Myanmar', mn: 'Mongolia',
  mo: 'Macau', mp: 'Northern Mariana Islands', mq: 'Martinique', mr: 'Mauritania', ms: 'Montserrat',
  mt: 'Malta', mu: 'Mauritius', mv: 'Maldives', mw: 'Malawi', mx: 'Mexico', my: 'Malaysia',
  mz: 'Mozambique', na: 'Namibia', nc: 'New Caledonia', ne: 'Niger', nf: 'Norfolk Island',
  ng: 'Nigeria', ni: 'Nicaragua', nl: 'Netherlands', no: 'Norway', np: 'Nepal', nr: 'Nauru',
  nu: 'Niue', nz: 'New Zealand', om: 'Oman', pa: 'Panama', pe: 'Peru', pf: 'French Polynesia',
  pg: 'Papua New Guinea', ph: 'Philippines', pk: 'Pakistan', pl: 'Poland', pm: 'Saint Pierre and Miquelon',
  pn: 'Pitcairn Islands', pr: 'Puerto Rico', ps: 'Palestine', pt: 'Portugal', pw: 'Palau',
  py: 'Paraguay', qa: 'Qatar', re: 'Réunion', ro: 'Romania', rs: 'Serbia', ru: 'Russia',
  rw: 'Rwanda', sa: 'Saudi Arabia', sb: 'Solomon Islands', sc: 'Seychelles', sd: 'Sudan',
  se: 'Sweden', sg: 'Singapore', sh: 'Saint Helena', si: 'Slovenia', sj: 'Svalbard and Jan Mayen',
  sk: 'Slovakia', sl: 'Sierra Leone', sm: 'San Marino', sn: 'Senegal', so: 'Somalia',
  sr: 'Suriname', ss: 'South Sudan', st: 'São Tomé and Príncipe', sv: 'El Salvador',
  sx: 'Sint Maarten', sy: 'Syria', sz: 'Eswatini', tc: 'Turks and Caicos Islands', td: 'Chad',
  tf: 'French Southern Territories', tg: 'Togo', th: 'Thailand', tj: 'Tajikistan', tk: 'Tokelau',
  tl: 'Timor-Leste', tm: 'Turkmenistan', tn: 'Tunisia', to: 'Tonga', tr: 'Turkey',
  tt: 'Trinidad and Tobago', tv: 'Tuvalu', tw: 'Taiwan', tz: 'Tanzania', ua: 'Ukraine',
  ug: 'Uganda', um: 'U.S. Minor Outlying Islands', us: 'United States', uy: 'Uruguay',
  uz: 'Uzbekistan', va: 'Vatican City', vc: 'Saint Vincent and the Grenadines', ve: 'Venezuela',
  vg: 'British Virgin Islands', vi: 'U.S. Virgin Islands', vn: 'Vietnam', vu: 'Vanuatu',
  wf: 'Wallis and Futuna', ws: 'Samoa', ye: 'Yemen', yt: 'Mayotte', za: 'South Africa',
  zm: 'Zambia', zw: 'Zimbabwe',
};

/**
 * Uninhabited or non-passport territories that should not be included in active bilateral route sitemaps.
 */
export const UNINHABITED_TERRITORY_CODES = new Set<string>([
  'aq', // Antarctica
  'bv', // Bouvet Island
  'gs', // South Georgia and the South Sandwich Islands
  'hm', // Heard Island and McDonald Islands
  'io', // British Indian Ocean Territory
  'tf', // French Southern Territories
  'um', // U.S. Minor Outlying Islands
]);

const COUNTRY_SLUG_TO_ISO2: Record<string, string> = (() => {
  const map: Record<string, string> = {
    usa: 'us',
    uk: 'gb',
    uae: 'ae',
    'czech-republic': 'cz',
    'ivory-coast': 'ci',
    'south-korea': 'kr',
    'north-korea': 'kp',
  };
  for (const [iso, name] of Object.entries(ISO2_COUNTRY_NAMES)) {
    const slug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (slug) map[slug] = iso;
    map[iso] = iso;
  }
  return map;
})();

function normalizeBilateralIso(code: string): string {
  return code === 'uk' ? 'gb' : code;
}

function resolveSsrLanguageContext(rawRequestPath: string, cleanPath: string) {
  const { lang } = getLangFromUrlPath(rawRequestPath || '/');
  const requestedLang: SupportedLangCode = lang || 'en';
  const langOption = SUPPORTED_LANGUAGES_15.find((l) => l.code === requestedLang);
  const requestedDir: 'ltr' | 'rtl' = langOption?.dir === 'rtl' ? 'rtl' : 'ltr';
  const isLocalizedRoute = isMultiLanguageLocalizedRoute(cleanPath);
  const isNonEnglishRequest = requestedLang !== 'en';

  if (isNonEnglishRequest && isLocalizedRoute) {
    return {
      requestedLang,
      htmlLang: requestedLang,
      htmlDir: requestedDir,
      ogLocale: resolveOgLocaleForPath(rawRequestPath),
      isEnglishFallback: false,
      langNativeName: langOption?.nativeName || requestedLang.toUpperCase(),
      langEnglishName: langOption?.name || requestedLang.toUpperCase(),
    };
  }

  return {
    requestedLang,
    htmlLang: 'en',
    htmlDir: 'ltr' as const,
    ogLocale: 'en_US',
    isEnglishFallback: isNonEnglishRequest && !isLocalizedRoute,
    langNativeName: langOption?.nativeName || requestedLang.toUpperCase(),
    langEnglishName: langOption?.name || requestedLang.toUpperCase(),
    requestedDir,
  };
}

function prependLanguageContextBanner(
  bodyHtml: string,
  langCtx: ReturnType<typeof resolveSsrLanguageContext>,
  englishCanonicalPath: string
): string {
  if (langCtx.requestedLang === 'en') {
    return bodyHtml;
  }
  const ui = UI_TRANSLATIONS_15[langCtx.requestedLang as SupportedLangCode] || UI_TRANSLATIONS_15.en;
  if (langCtx.isEnglishFallback) {
    const banner = `<aside role="note" data-language-fallback="true" style="max-width:1120px;margin:12px auto 0;padding:12px 16px;background:#fef3c7;border:1px solid #f59e0b;border-radius:10px;font-family:system-ui,-apple-system,sans-serif;font-size:13px;color:#78350f;">
  <p style="margin:0;"><strong>Language Notice:</strong> Official immigration reference text on this page is published in English (not yet verified in ${escapeHtml(langCtx.langEnglishName)}). <span lang="${escapeHtml(langCtx.requestedLang)}" dir="${langCtx.requestedLang === 'ar' ? 'rtl' : 'ltr'}">${escapeHtml(ui.heroSubtitle)}</span> • <a href="${escapeHtml(englishCanonicalPath)}" style="color:#0B3D91;font-weight:700;">View canonical English guide</a></p>
</aside>`;
    return `${banner}\n${bodyHtml}`;
  }

  const localizedBar = `<div role="region" aria-label="Localized interface summary" lang="${escapeHtml(langCtx.htmlLang)}" dir="${langCtx.htmlDir}" style="max-width:1120px;margin:12px auto 0;padding:10px 16px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;font-family:system-ui,-apple-system,sans-serif;font-size:13px;color:#1e3a8a;">
  <strong>${escapeHtml(ui.heroTitle)}</strong> — ${escapeHtml(ui.heroSubtitle)}
</div>`;
  return `${localizedBar}\n${bodyHtml}`;
}

function buildNotFoundSsrHtml(rawRequestPath: string): string {
  const safePath = escapeHtml(rawRequestPath || '/');
  return `<main class="ssr-not-found" style="max-width:860px;margin:48px auto;padding:32px 20px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;line-height:1.6;">
  <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#b91c1c;margin:0 0 8px 0;">HTTP 404 • Not Found</p>
  <h1 style="font-size:30px;font-weight:800;margin:0 0 12px 0;color:#0f172a;">404 – Page Not Found</h1>
  <p style="font-size:16px;color:#334155;margin:0 0 16px 0;">The requested page (<code>${safePath}</code>) could not be found on VisaApply.org. It may have moved, never existed, or correspond to an unverified, quarantined, draft, or expired pathway.</p>
  <p style="font-size:13px;color:#475569;margin:0 0 24px 0;">VisaApply.org is an independent global visa information portal and is not affiliated with any government, embassy, or VFS Global.</p>
  <nav aria-label="Helpful VisaApply.org links" style="border-top:1px solid #e2e8f0;padding-top:20px;">
    <h2 style="font-size:18px;font-weight:700;margin:0 0 12px 0;">Explore Verified Pages</h2>
    <ul style="padding-left:20px;margin:0;color:#1e40af;">
      <li><a href="/">VisaApply.org Home</a></li>
      <li><a href="/country">All 249 Countries Directory</a></li>
      <li><a href="/immigration">Global Immigration Hub (Verified Countries)</a></li>
      <li><a href="/routes">All Bilateral Visa Routes Directory</a></li>
      <li><a href="/tools/visa-comparison">Visa Comparison Tool</a></li>
      <li><a href="/blogs">Visa Guides &amp; Editorial Articles</a></li>
      <li><a href="/sitemap">Complete HTML Sitemap</a></li>
    </ul>
  </nav>
</main>`;
}

const CATEGORY_LABELS: Record<string, string> = {
  tourist: 'Tourist & Short-Stay Visitor Visa',
  tour: 'Tourist & Visitor Visa',
  work: 'Work Permit & Employment Visa',
  wrk: 'Skilled Work & Employment Visa',
  student: 'Student & Academic Study Visa',
  stu: 'Student & University Visa',
  family: 'Family Reunification & Dependent Visa',
  fam: 'Family & Partner Visa',
  business: 'Business, Investor & Commercial Visa',
  biz: 'Business & Investor Visa',
  bus: 'Business Visitor & Trade Visa',
  pr: 'Permanent Residency & Settlement Pathway',
  gold: 'Golden Visa & Residency by Investment',
  green: 'Green Visa & Long-Term Residency',
  tal: 'Global Talent & Highly Skilled Visa',
  spc: 'Specialist & High-Potential Pass',
  nat: 'Naturalization & Citizenship Pathway',
  med: 'Medical Treatment & Escort Visa',
  medical: 'Medical Treatment Visa',
  trans: 'Airport & Seafarer Transit Visa',
  hum: 'Humanitarian & Protection Visa',
  prot: 'Temporary Protection & Asylum Pathway',
  reg: 'Regional Sponsored Migration Visa',
  sup: 'Parent & Super Visa',
  leg: 'Legal & Long-Term Residence Permit',
  legacy: 'Legacy & Historical Status Pathway',
  entry: 'Entry Permit & Pre-Arrival Clearance',
  eu: 'EU Blue Card & Mobility Permit',
};

/**
 * Restricted strictly to the 14 canonical ACTIVE verified countries so SSR internal navigation
 * never points Googlebot to quarantined, uninhabited, expired, draft, or unverified pages.
 */
export const POPULAR_DESTINATION_CODES: readonly string[] = CANONICAL_ACTIVE_COUNTRY_CODES_14;
export const POPULAR_ORIGIN_CODES: readonly string[] = CANONICAL_ACTIVE_COUNTRY_CODES_14;

export const VERIFIED_BILATERAL_ROUTE_LINKS: ReadonlyArray<{
  href: string;
  label: string;
  fromCode: string;
  toCode: string;
}> = [
  { href: '/us-to-ae', label: 'United Arab Emirates Visa for United States Citizens (US to AE)', fromCode: 'us', toCode: 'ae' },
  { href: '/us-to-in', label: 'India Visa for United States Citizens (US to IN)', fromCode: 'us', toCode: 'in' },
  { href: '/ae-to-us', label: 'United States Visa for United Arab Emirates Citizens (AE to US)', fromCode: 'ae', toCode: 'us' },
];

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function humanizeSlug(slug: string, destCode?: string): string {
  const cleaned = slug
    .replace(new RegExp(`^${destCode || ''}-`, 'i'), '')
    .replace(/^(?:ukb|uke|ukf|ukg|uks|ukt|ukv|us|ca|au|de|fr|ae|sg|jp|in|es|it|nl|ch|nz|ie|pt|se)-/i, '')
    .replace(/-/g, ' ')
    .trim();

  const acronymMap: Record<string, string> = {
    h1b: 'H-1B Specialty Occupation',
    b1b2: 'B-1/B-2 Visitor',
    f1: 'F-1 Academic Student',
    j1: 'J-1 Exchange Visitor',
    l1: 'L-1 Intracompany Transferee',
    o1: 'O-1 Extraordinary Ability',
    eb1: 'EB-1 Priority Worker Green Card',
    eb2: 'EB-2 Advanced Degree / NIW Green Card',
    eb3: 'EB-3 Skilled Worker Green Card',
    eb5: 'EB-5 Immigrant Investor',
    n400: 'Form N-400 Naturalization',
    staag: 'StAG Citizenship & Naturalization',
    innov: 'Innovator Founder',
    ep: 'Employment Pass (EP)',
    spass: 'S Pass Mid-Skilled Employment',
    onepass: 'Overseas Networks & Expertise Pass (ONE Pass)',
    pep: 'Personalised Employment Pass (PEP)',
    ltvp: 'Long-Term Visit Pass (LTVP)',
    dp: 'Dependant’s Pass (DP)',
    bluecard: 'EU Blue Card Skilled Residence',
    schengen: 'Schengen Type C Short-Stay',
    workingholiday: 'Working Holiday (Youth Mobility)',
    digitalnomad: 'Digital Nomad Remote Work',
  };

  const compactKey = cleaned.replace(/\s+/g, '').toLowerCase();
  if (acronymMap[compactKey]) {
    return acronymMap[compactKey];
  }

  return cleaned
    .split(/\s+/)
    .map((word) => {
      const lower = word.toLowerCase();
      if (['usa', 'uk', 'uae', 'eu', 'pr', 'ep', 'ict', 'niw', 'stem', 'gv', 'vfs'].includes(lower)) {
        return lower.toUpperCase();
      }
      if (/^[a-z]{1,3}\d{1,3}[a-z]?$/i.test(word)) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

function getDeterministicCorridorMetrics(fromCode: string, toCode: string) {
  const overrideKey = `${fromCode}-to-${toCode}`;
  const override = CANONICAL_BILATERAL_ROUTE_OVERRIDES[overrideKey];
  if (override) {
    return {
      entryRegime: override.eligibilitySummary,
      processingWindow: override.processingTimeSummary,
      standardFeeUsd: override.feeSummary,
      stayDuration: override.maxStayDays
        ? `Up to ${override.maxStayDays} Days (Subject to Statutory Entry Category & Consular Grant)`
        : 'Depends on Authorized Visa Subclass & Consular Grant',
      isVerifiedCorridor: true,
      officialSourceUrl: override.officialSourceUrl,
      officialSourceTitle: override.officialSourceTitle,
      lastVerifiedDate: override.lastVerifiedDate,
      passportValidity: 'Minimum 6 months beyond intended departure date with blank visa pages (check embassy specifics)',
    };
  }

  return {
    entryRegime: 'Awaiting Bilateral Verification — Verify on Official Destination Government / Embassy Portal',
    processingWindow: 'Awaiting Bilateral Verification — Subject to Official Embassy / Consular Schedule',
    standardFeeUsd: 'Verify on Official Destination Government / Embassy Portal',
    stayDuration: 'Depends on Authorized Visa Subclass & Consular Grant',
    isVerifiedCorridor: false,
    officialSourceUrl: CANONICAL_ACTIVE_COUNTRY_PORTALS[toCode]?.consularPortalUrl || '',
    officialSourceTitle: CANONICAL_ACTIVE_COUNTRY_PORTALS[toCode]?.authorityName || '',
    lastVerifiedDate: '',
    passportValidity: 'Minimum 6 months beyond intended departure date with blank visa pages (check embassy specifics)',
  };
}

/**
 * Resolves full SEO metadata, canonical URL, 301 redirect rules, JSON-LD, and server-side HTML body
 * for any URL path requested by Googlebot or users.
 */
export function renderRouteSsrPayload(rawRequestPath: string): SsrRouteRenderResult {
  const directive = inspectRouteIndexingDirective(rawRequestPath);

  // 1. Immediate 301 redirect for self-origin-to-same-destination invalid URLs (e.g. /in-to-in-student -> /immigration/in)
  //    or mixed-case slugs (e.g. /in-to-at-family-at-FAM-005 -> /in-to-at-family-at-fam-005)
  if (directive.canonicalRedirectPath && directive.canonicalRedirectPath !== directive.rawCleanPath) {
    const targetCanonical = `https://www.visaapply.org${directive.canonicalRedirectPath}`;
    return {
      statusCode: 301,
      redirectLocation: targetCanonical,
      canonicalUrl: targetCanonical,
      cleanPath: directive.canonicalRedirectPath,
      title: 'Redirecting – VisaApply.org',
      description: `Redirecting to canonical URL ${targetCanonical}`,
      ogImage: 'https://www.visaapply.org/og-image.jpg',
      ogType: 'website',
      robots: 'noindex, follow',
      htmlLang: 'en',
      htmlDir: 'ltr',
      ogLocale: 'en_US',
      requestedLang: 'en',
      jsonLdGraph: {},
      ssrBodyHtml: `<main style="max-width:860px;margin:40px auto;padding:24px;font-family:system-ui,sans-serif;"><h1>Permanent Redirect</h1><p>This page has moved to <a href="${escapeHtml(directive.canonicalRedirectPath)}">${escapeHtml(targetCanonical)}</a>.</p></main>`,
    };
  }

  const cleanPath = directive.normalizedLowerPath || '/';
  const langCtx = resolveSsrLanguageContext(rawRequestPath, cleanPath);
  const canonicalUrl = normalizeCanonicalUrl(rawRequestPath, 'https://www.visaapply.org');
  const isAdminOrAudit = cleanPath === '/admin' || cleanPath.startsWith('/admin/') || cleanPath === '/audit';
  const indexableRobots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const robots = isAdminOrAudit ? 'noindex, nofollow' : indexableRobots;

  const COUNTRY_CATEGORY_ALIAS_MAP: Record<string, { canonicalKey: string; label: string }> = {
    work: { canonicalKey: 'work', label: 'Work Visas & Employment Permits' },
    student: { canonicalKey: 'student', label: 'Student & Study Visas' },
    study: { canonicalKey: 'student', label: 'Student & Study Visas' },
    tourist: { canonicalKey: 'tourist', label: 'Tourist & Short-Stay Visitor Visas' },
    visitor: { canonicalKey: 'tourist', label: 'Tourist & Short-Stay Visitor Visas' },
    business: { canonicalKey: 'business', label: 'Business, Startup & Investor Visas' },
    investor: { canonicalKey: 'business', label: 'Business, Startup & Investor Visas' },
    family: { canonicalKey: 'family', label: 'Family Reunification & Dependent Visas' },
    pr: { canonicalKey: 'pr', label: 'Permanent Residency & Long-Term Settlement' },
    'permanent-residency': { canonicalKey: 'pr', label: 'Permanent Residency & Long-Term Settlement' },
    citizenship: { canonicalKey: 'citizenship', label: 'Citizenship & Naturalization' },
    digital_nomad: { canonicalKey: 'digital_nomad', label: 'Digital Nomad & Remote Work Visas' },
    'digital-nomad': { canonicalKey: 'digital_nomad', label: 'Digital Nomad & Remote Work Visas' },
  };

  // 1b. Legacy 301 redirects for /countries/:slug(/category) and single-segment /visa/:slug -> /country/:canonicalSlug
  const legacyCountriesMatch = cleanPath.match(/^\/countries\/([^/]+)(?:\/([a-z0-9_-]+))?$/i);
  if (legacyCountriesMatch) {
    const resolvedLegacy = getCountryBySlug(legacyCountriesMatch[1]);
    const rawLegacyCat = (legacyCountriesMatch[2] || '').toLowerCase();
    const resolvedLegacyCat = rawLegacyCat ? COUNTRY_CATEGORY_ALIAS_MAP[rawLegacyCat]?.canonicalKey || '' : '';
    if (resolvedLegacy && (!rawLegacyCat || resolvedLegacyCat)) {
      const targetPath = resolvedLegacyCat
        ? `/country/${resolvedLegacy.canonicalSlug}/${resolvedLegacyCat}`
        : `/country/${resolvedLegacy.canonicalSlug}`;
      const targetCanonical = `https://www.visaapply.org${targetPath}`;
      return {
        statusCode: 301,
        redirectLocation: targetCanonical,
        canonicalUrl: targetCanonical,
        cleanPath: targetPath,
        title: 'Redirecting – VisaApply.org',
        description: `Redirecting to canonical URL ${targetCanonical}`,
        ogImage: resolveValidOgImageUrl(resolvedLegacy.code),
        ogType: 'website',
        robots: 'noindex, follow',
        htmlLang: 'en',
        htmlDir: 'ltr',
        ogLocale: 'en_US',
        requestedLang: 'en',
        jsonLdGraph: {},
        ssrBodyHtml: `<main style="max-width:860px;margin:40px auto;padding:24px;font-family:system-ui,sans-serif;"><h1>Permanent Redirect</h1><p>This page has moved to <a href="${escapeHtml(targetPath)}">${escapeHtml(targetCanonical)}</a>.</p></main>`,
      };
    }
  }

  const singleVisaCountryMatch = cleanPath.match(/^\/visa\/([^/]+)$/i);
  if (singleVisaCountryMatch) {
    const resolvedVisaCountry = getCountryBySlug(singleVisaCountryMatch[1]);
    if (resolvedVisaCountry) {
      const targetPath = `/country/${resolvedVisaCountry.canonicalSlug}`;
      const targetCanonical = `https://www.visaapply.org${targetPath}`;
      return {
        statusCode: 301,
        redirectLocation: targetCanonical,
        canonicalUrl: targetCanonical,
        cleanPath: targetPath,
        title: 'Redirecting – VisaApply.org',
        description: `Redirecting to canonical URL ${targetCanonical}`,
        ogImage: resolveValidOgImageUrl(resolvedVisaCountry.code),
        ogType: 'website',
        robots: 'noindex, follow',
        htmlLang: 'en',
        htmlDir: 'ltr',
        ogLocale: 'en_US',
        requestedLang: 'en',
        jsonLdGraph: {},
        ssrBodyHtml: `<main style="max-width:860px;margin:40px auto;padding:24px;font-family:system-ui,sans-serif;"><h1>Permanent Redirect</h1><p>This page has moved to <a href="${escapeHtml(targetPath)}">${escapeHtml(targetCanonical)}</a>.</p></main>`,
      };
    }
  }

  // 2. Check Level-2 / Level-3 Bilateral Route or Editorial Guide: /:from-to-:to-:rest
  const bilateralDetailMatch = cleanPath.match(/^\/([a-z]{2})-to-([a-z]{2})-([a-z0-9-]+)$/);
  const detailFromCode = bilateralDetailMatch ? normalizeBilateralIso(bilateralDetailMatch[1]) : '';
  const detailToCode = bilateralDetailMatch ? normalizeBilateralIso(bilateralDetailMatch[2]) : '';
  if (bilateralDetailMatch && ISO2_COUNTRY_NAMES[detailFromCode] && ISO2_COUNTRY_NAMES[detailToCode]) {
    const rawCorridorSlug = cleanPath.replace(/^\/+/, '');

    // 2a. Explicit Draft Editorial Articles must return genuine HTTP 404 + noindex, nofollow
    if (CANONICAL_DRAFT_EDITORIAL_SLUGS.has(rawCorridorSlug)) {
      return {
        statusCode: 404,
        canonicalUrl: '',
        cleanPath,
        title: '404 – Draft Editorial Article Not Published | VisaApply.org',
        description:
          'This editorial draft is awaiting primary official government source verification and is not published for public indexing on VisaApply.org.',
        ogImage: 'https://www.visaapply.org/og-image.jpg',
        ogType: 'website',
        robots: 'noindex, nofollow',
        htmlLang: 'en',
        htmlDir: 'ltr',
        ogLocale: 'en_US',
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: false,
        jsonLdGraph: {},
        ssrBodyHtml: buildNotFoundSsrHtml(rawRequestPath),
      };
    }

    // 2b. Canonical Published Editorial Guides (corridor guides: in-to-ca-tourist, us-to-uk-tourist, ga-to-fj-student, ga-to-fj-work, jp-to-ae-business)
    const publishedEditorial = CANONICAL_PUBLISHED_EDITORIAL_GUIDES[rawCorridorSlug];
    if (publishedEditorial) {
      const fromCode = publishedEditorial.originIso;
      const toCode = publishedEditorial.destinationIso;
      const fromName = ISO2_COUNTRY_NAMES[fromCode] || fromCode.toUpperCase();
      const toName = ISO2_COUNTRY_NAMES[toCode] || toCode.toUpperCase();
      const title = `${publishedEditorial.title} (2026) | VisaApply.org`;
      const description = publishedEditorial.description;
      const ogImage = resolveValidOgImageUrl(toCode);
      const metrics = getDeterministicCorridorMetrics(fromCode, toCode);

      const jsonLdGraph = buildPublishedEditorialJsonLd({
        canonicalUrl,
        title,
        description,
        editorial: publishedEditorial,
        inLanguage: langCtx.htmlLang,
      });

      const ssrBodyHtml = prependLanguageContextBanner(
        buildPublishedEditorialSsrHtml({
          cleanPath,
          canonicalUrl,
          editorial: publishedEditorial,
          fromCode,
          fromName,
          toCode,
          toName,
          metrics,
        }),
        langCtx,
        cleanPath
      );

      return {
        statusCode: 200,
        canonicalUrl,
        cleanPath,
        title,
        description,
        ogImage,
        ogType: 'article',
        robots: indexableRobots,
        htmlLang: langCtx.htmlLang,
        htmlDir: langCtx.htmlDir,
        ogLocale: langCtx.ogLocale,
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: langCtx.isEnglishFallback,
        jsonLdGraph,
        ssrBodyHtml,
      };
    }

    const fromCode = detailFromCode;
    const toCode = detailToCode;
    const restSlug = bilateralDetailMatch[3];
    const fromName = ISO2_COUNTRY_NAMES[fromCode];
    const toName = ISO2_COUNTRY_NAMES[toCode];
    const metrics = getDeterministicCorridorMetrics(fromCode, toCode);

    // 2c. Level-2 Category Route: /:from-to-:to-(tourist|work|student|family|business|pr)
    //     Only indexable when an exact canonical bilateral route override exists, both countries are canonical ACTIVE,
    //     and destination has AVAILABLE_VERIFIED static catalog program(s) in that category.
    if (['tourist', 'work', 'student', 'family', 'business', 'pr'].includes(restSlug)) {
      const hasBilateralOverride = Boolean(CANONICAL_BILATERAL_ROUTE_OVERRIDES[`${fromCode}-to-${toCode}`]);
      const verifiedCatPrograms =
        hasBilateralOverride &&
        CANONICAL_ACTIVE_COUNTRY_SET.has(fromCode) &&
        CANONICAL_ACTIVE_COUNTRY_SET.has(toCode)
          ? getCanonicalStaticCatalogProgramsForDestinationCategory(toCode, restSlug)
          : [];
      const isVerifiedCategoryCorridor = hasBilateralOverride && verifiedCatPrograms.length > 0;
      const catLabel = CATEGORY_LABELS[restSlug] || `${restSlug.toUpperCase()} Visa`;
      const catShort = restSlug === 'pr' ? 'Permanent Residency (PR)' : `${restSlug.charAt(0).toUpperCase() + restSlug.slice(1)} Visa`;
      const title = isVerifiedCategoryCorridor
        ? `${toName} ${catShort} for ${fromName} Citizens (2026) – Requirements & Guide | VisaApply.org`
        : `${fromName} to ${toName} Visa & Immigration Route Overview (Unverified Corridor) | VisaApply.org`;
      const description = isVerifiedCategoryCorridor
        ? `2026 ${toName} ${catShort} guide for ${fromName} citizens: verified ${verifiedCatPrograms[0].name} requirements, document checklist, and official portal links.`
        : `Bilateral route status for ${fromName} to ${toName}. This corridor is not yet verified in the canonical bilateral dataset; consult official ${toName} government immigration portals.`;
      const ogImage = resolveValidOgImageUrl(toCode);

      const jsonLdGraph = buildBilateralJsonLd({
        canonicalUrl,
        title,
        description,
        fromCode,
        fromName,
        toCode,
        toName,
        categorySlug: restSlug,
        categoryLabel: catLabel,
        metrics,
        inLanguage: langCtx.htmlLang,
        includeFaqSchema: isVerifiedCategoryCorridor,
      });

      const ssrBodyHtml = prependLanguageContextBanner(
        buildBilateralSsrHtml({
          cleanPath,
          canonicalUrl,
          heading: isVerifiedCategoryCorridor
            ? `${toName} ${catShort} for ${fromName} Citizens (2026 Official Pathway Reference)`
            : `${toName} ${catShort} for ${fromName} Citizens (Corridor Overview — Awaiting Bilateral Verification)`,
          subheading: isVerifiedCategoryCorridor
            ? `Verified ${catLabel} pathway reference (${verifiedCatPrograms.map((p) => p.name).join(', ')}) for ${fromName} (${fromCode.toUpperCase()}) citizens traveling to ${toName} (${toCode.toUpperCase()}).`
            : `General ${catLabel} reference for ${fromName} (${fromCode.toUpperCase()}) passport holders traveling to ${toName} (${toCode.toUpperCase()}). Confirm current statutory rules directly on the official destination government portal.`,
          fromCode,
          fromName,
          toCode,
          toName,
          categorySlug: restSlug,
          categoryLabel: catLabel,
          metrics,
          isVerifiedRoute: isVerifiedCategoryCorridor,
          scopeNote: isVerifiedCategoryCorridor
            ? `Backed by verified ${toName} statutory program(s): ${verifiedCatPrograms.map((p) => `${p.name} (${p.id})`).join(', ')}.`
            : undefined,
        }),
        langCtx,
        cleanPath
      );

      return {
        statusCode: 200,
        canonicalUrl,
        cleanPath,
        title,
        description,
        ogImage,
        ogType: 'article',
        robots: isVerifiedCategoryCorridor ? indexableRobots : 'noindex, follow',
        htmlLang: langCtx.htmlLang,
        htmlDir: langCtx.htmlDir,
        ogLocale: langCtx.ogLocale,
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: langCtx.isEnglishFallback,
        jsonLdGraph,
        ssrBodyHtml,
      };
    }

    // 2d. Unverified Level-3 Visa Subtype Route: emit noindex, follow and honest awaiting-verification disclosure
    const tokens = restSlug.split('-');
    const firstToken = tokens[0];
    const detectedCategoryLabel = CATEGORY_LABELS[firstToken] || 'Visa & Immigration Pathway';
    const subtypeRemainder = CATEGORY_LABELS[firstToken] && tokens.length > 1 ? tokens.slice(1).join('-') : restSlug;
    const visaTitleReadable = humanizeSlug(subtypeRemainder, toCode);

    const title = `${fromName} to ${toName} Visa & Immigration Route Overview (Unverified Corridor) | VisaApply.org`;
    const description = `Bilateral route status for ${fromName} to ${toName}. This corridor is not yet verified in the canonical bilateral dataset; consult official ${toName} government immigration portals.`;
    const ogImage = resolveValidOgImageUrl(toCode);

    const parentCategory = ['tourist', 'work', 'student', 'family', 'business', 'pr'].includes(firstToken)
      ? firstToken
      : firstToken === 'biz' || firstToken === 'bus' || firstToken === 'gold'
        ? 'business'
        : firstToken === 'fam' || firstToken === 'sup'
          ? 'family'
          : firstToken === 'wrk' || firstToken === 'tal' || firstToken === 'spc' || firstToken === 'eu'
            ? 'work'
            : firstToken === 'stu'
              ? 'student'
              : firstToken === 'nat' || firstToken === 'green' || firstToken === 'reg' || firstToken === 'leg'
                ? 'pr'
                : 'tourist';

    const jsonLdGraph = buildBilateralJsonLd({
      canonicalUrl,
      title,
      description,
      fromCode,
      fromName,
      toCode,
      toName,
      categorySlug: parentCategory,
      categoryLabel: `${visaTitleReadable} (${detectedCategoryLabel})`,
      visaSubtypeName: visaTitleReadable,
      metrics,
      inLanguage: langCtx.htmlLang,
      includeFaqSchema: false,
    });

    const ssrBodyHtml = prependLanguageContextBanner(
      buildBilateralSsrHtml({
        cleanPath,
        canonicalUrl,
        heading: `${toName} ${visaTitleReadable} for ${fromName} Citizens (Corridor Overview — Awaiting Bilateral Verification)`,
        subheading: `Informational overview for ${fromName} citizens researching the ${toName} ${visaTitleReadable} (${detectedCategoryLabel}). Verify current statutory requirements on the official ${toName} immigration portal.`,
        fromCode,
        fromName,
        toCode,
        toName,
        categorySlug: parentCategory,
        categoryLabel: `${visaTitleReadable} — ${detectedCategoryLabel}`,
        visaSubtypeName: visaTitleReadable,
        metrics,
        isVerifiedRoute: false,
      }),
      langCtx,
      cleanPath
    );

    return {
      statusCode: 200,
      canonicalUrl,
      cleanPath,
      title,
      description,
      ogImage,
      ogType: 'article',
      robots: 'noindex, follow',
      htmlLang: langCtx.htmlLang,
      htmlDir: langCtx.htmlDir,
      ogLocale: langCtx.ogLocale,
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: langCtx.isEnglishFallback,
      jsonLdGraph,
      ssrBodyHtml,
    };
  }

  // 3. Check Level-1 Bilateral Route: /:from-to-:to (e.g. /in-to-us, /us-to-gb, /br-to-jp) or short /:to-visa
  const bilateralMatch = cleanPath.match(/^\/([a-z]{2})-to-([a-z]{2})$/);
  const shortCountryVisaMatch = !bilateralMatch ? cleanPath.match(/^\/([a-z]{2})-visa$/) : null;
  const lvl1FromCode = bilateralMatch ? normalizeBilateralIso(bilateralMatch[1]) : 'in';
  const lvl1ToCode = bilateralMatch
    ? normalizeBilateralIso(bilateralMatch[2])
    : shortCountryVisaMatch
      ? normalizeBilateralIso(shortCountryVisaMatch[1])
      : '';
  if (
    (bilateralMatch && ISO2_COUNTRY_NAMES[lvl1FromCode] && ISO2_COUNTRY_NAMES[lvl1ToCode]) ||
    (shortCountryVisaMatch && ISO2_COUNTRY_NAMES[lvl1ToCode])
  ) {
    const fromCode = lvl1FromCode;
    const toCode = lvl1ToCode;
    const fromName = ISO2_COUNTRY_NAMES[fromCode];
    const toName = ISO2_COUNTRY_NAMES[toCode];
    const corridorKey = `${fromCode}-to-${toCode}`;
    const verifiedOverride = CANONICAL_BILATERAL_ROUTE_OVERRIDES[corridorKey];
    const isVerifiedCorridor = Boolean(verifiedOverride) && !shortCountryVisaMatch;
    const metrics = getDeterministicCorridorMetrics(fromCode, toCode);

    const title = isVerifiedCorridor
      ? `${toName} Visa for ${fromName} Citizens – 2026 Requirements & Official Guide | VisaApply.org`
      : `${fromName} to ${toName} Visa & Immigration Route Overview (Unverified Corridor) | VisaApply.org`;
    const description = isVerifiedCorridor
      ? `Check 2026 ${toName} visa requirements for ${fromName} citizens. Review tourist, work, student, family, and residency pathways with official portal links.`
      : `Bilateral route status for ${fromName} to ${toName}. This corridor is not yet verified in the canonical bilateral dataset; consult official ${toName} government immigration portals.`;
    const ogImage = resolveValidOgImageUrl(toCode);
    const bilateralRobots = isVerifiedCorridor ? indexableRobots : 'noindex, follow';

    const jsonLdGraph = buildBilateralJsonLd({
      canonicalUrl,
      title,
      description,
      fromCode,
      fromName,
      toCode,
      toName,
      metrics,
      inLanguage: langCtx.htmlLang,
      includeFaqSchema: isVerifiedCorridor,
    });

    const ssrBodyHtml = prependLanguageContextBanner(
      buildBilateralSsrHtml({
        cleanPath,
        canonicalUrl,
        heading: isVerifiedCorridor
          ? `${toName} Visa Requirements for ${fromName} Citizens (2026 Verified Corridor Guide)`
          : `${toName} Visa Information for ${fromName} Citizens (Awaiting Bilateral Source Verification)`,
        subheading: isVerifiedCorridor
          ? `Verified bilateral immigration & travel reference for ${fromName} (${fromCode.toUpperCase()}) passport holders traveling to ${toName} (${toCode.toUpperCase()}): ${verifiedOverride.eligibilitySummary}`
          : `Bilateral passport rules for ${fromName} (${fromCode.toUpperCase()}) to ${toName} (${toCode.toUpperCase()}) are awaiting primary government source verification. Verify current visa requirements directly on the official destination embassy portal.`,
        fromCode,
        fromName,
        toCode,
        toName,
        metrics,
        isVerifiedRoute: isVerifiedCorridor,
      }),
      langCtx,
      cleanPath
    );

    return {
      statusCode: 200,
      canonicalUrl,
      cleanPath,
      title,
      description,
      ogImage,
      ogType: 'website',
      robots: bilateralRobots,
      htmlLang: langCtx.htmlLang,
      htmlDir: langCtx.htmlDir,
      ogLocale: langCtx.ogLocale,
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: langCtx.isEnglishFallback,
      jsonLdGraph,
      ssrBodyHtml,
    };
  }

  // 4. Check Global Immigration Country Hub (/immigration/:code)
  const immMatch = cleanPath.match(/^\/immigration\/([a-z]{2})$/);
  if (immMatch && ISO2_COUNTRY_NAMES[immMatch[1]]) {
    const code = immMatch[1];
    const countryName = ISO2_COUNTRY_NAMES[code];
    const ogImage = resolveValidOgImageUrl(code);

    // 4.1 Uninhabited territory (7 territories: aq, bv, gs, hm, io, tf, um) -> noindex, follow + honest status
    if (UNINHABITED_TERRITORY_CODES.has(code)) {
      const title = `${countryName} (${code.toUpperCase()}) – Uninhabited Territory Status | VisaApply.org`;
      const description = `${countryName} (${code.toUpperCase()}) is an uninhabited territory. Standard civilian immigration, residency, and work visa programs do not apply.`;
      const jsonLdGraph = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': `${canonicalUrl}#webpage`,
            url: canonicalUrl,
            name: title,
            description,
            inLanguage: langCtx.htmlLang,
            isPartOf: { '@id': 'https://www.visaapply.org/#website' },
          },
        ],
      };
      const ssrBodyHtml = prependLanguageContextBanner(
        buildUninhabitedCountryHubSsrHtml({ code, countryName }),
        langCtx,
        cleanPath
      );

      return {
        statusCode: 200,
        canonicalUrl,
        cleanPath,
        title,
        description,
        ogImage,
        ogType: 'website',
        robots: 'noindex, follow',
        htmlLang: langCtx.htmlLang,
        htmlDir: langCtx.htmlDir,
        ogLocale: langCtx.ogLocale,
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: langCtx.isEnglishFallback,
        jsonLdGraph,
        ssrBodyHtml,
      };
    }

    // 4.2 Quarantined country (228 countries awaiting primary official source verification) -> noindex, follow
    if (!CANONICAL_ACTIVE_COUNTRY_SET.has(code)) {
      const title = `${countryName} (${code.toUpperCase()}) Immigration – Verification Pending | VisaApply.org`;
      const description = `${countryName} (${code.toUpperCase()}) immigration records are currently quarantined pending primary sovereign government HTTPS portal verification on VisaApply.org.`;
      const jsonLdGraph = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': `${canonicalUrl}#webpage`,
            url: canonicalUrl,
            name: title,
            description,
            inLanguage: langCtx.htmlLang,
            isPartOf: { '@id': 'https://www.visaapply.org/#website' },
          },
        ],
      };
      const ssrBodyHtml = prependLanguageContextBanner(
        buildQuarantinedCountryHubSsrHtml({ code, countryName }),
        langCtx,
        cleanPath
      );

      return {
        statusCode: 200,
        canonicalUrl,
        cleanPath,
        title,
        description,
        ogImage,
        ogType: 'website',
        robots: 'noindex, follow',
        htmlLang: langCtx.htmlLang,
        htmlDir: langCtx.htmlDir,
        ogLocale: langCtx.ogLocale,
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: langCtx.isEnglishFallback,
        jsonLdGraph,
        ssrBodyHtml,
      };
    }

    // 4.3 Canonical Active Verified Country -> index, follow
    const activePortal = CANONICAL_ACTIVE_COUNTRY_PORTALS[code];
    const title = getCountryHubTitle(countryName);
    const description = `Explore official 2026 ${countryName} visa categories, work permits, permanent residency pathways, citizenship rules, and government links on VisaApply.org.`;
    const verifiedCountryPrograms = Object.values(CANONICAL_VERIFIED_SSR_PROGRAMS).filter(
      (p) => p.code === code && p.sourceType === 'STATIC_CATALOG'
    );

    const jsonLdGraph = buildCountryHubJsonLd({
      canonicalUrl,
      title,
      description,
      code,
      countryName,
      portal: activePortal,
      programs: verifiedCountryPrograms,
      inLanguage: langCtx.htmlLang,
    });

    const ssrBodyHtml = prependLanguageContextBanner(
      buildCountryHubSsrHtml({
        cleanPath,
        canonicalUrl,
        code,
        countryName,
        portal: activePortal,
      }),
      langCtx,
      cleanPath
    );

    return {
      statusCode: 200,
      canonicalUrl,
      cleanPath,
      title,
      description,
      ogImage,
      ogType: 'website',
      robots: indexableRobots,
      htmlLang: langCtx.htmlLang,
      htmlDir: langCtx.htmlDir,
      ogLocale: langCtx.ogLocale,
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: langCtx.isEnglishFallback,
      jsonLdGraph,
      ssrBodyHtml,
    };
  }

  // 4.0b Check Global Immigration Country Category (/immigration/:code/:category)
  const immCategoryMatch = cleanPath.match(/^\/immigration\/([a-z]{2})\/([a-z0-9_-]+)$/);
  if (immCategoryMatch && ISO2_COUNTRY_NAMES[immCategoryMatch[1]]) {
    const code = immCategoryMatch[1];
    const rawCat = immCategoryMatch[2].toLowerCase();
    const IMM_CATEGORY_META: Record<string, { canonicalKey: string; label: string }> = {
      work: { canonicalKey: 'work', label: 'Work Visas & Employment Permits' },
      student: { canonicalKey: 'student', label: 'Student & Study Visas' },
      study: { canonicalKey: 'student', label: 'Student & Study Visas' },
      tourist: { canonicalKey: 'tourist', label: 'Tourist & Short-Stay Visitor Visas' },
      visitor: { canonicalKey: 'tourist', label: 'Tourist & Short-Stay Visitor Visas' },
      business: { canonicalKey: 'business', label: 'Business, Startup & Investor Visas' },
      investor: { canonicalKey: 'business', label: 'Business, Startup & Investor Visas' },
      family: { canonicalKey: 'family', label: 'Family Reunification & Dependent Visas' },
      pr: { canonicalKey: 'pr', label: 'Permanent Residency & Long-Term Settlement' },
      'permanent-residency': { canonicalKey: 'pr', label: 'Permanent Residency & Long-Term Settlement' },
      citizenship: { canonicalKey: 'citizenship', label: 'Citizenship & Naturalization' },
      digital_nomad: { canonicalKey: 'digital_nomad', label: 'Digital Nomad & Remote Work Visas' },
      'digital-nomad': { canonicalKey: 'digital_nomad', label: 'Digital Nomad & Remote Work Visas' },
    };
    const catMeta = IMM_CATEGORY_META[rawCat];
    if (catMeta) {
      const countryName = ISO2_COUNTRY_NAMES[code];
      const ogImage = resolveValidOgImageUrl(code);
      const canonicalCatPath = `/immigration/${code}/${catMeta.canonicalKey}`;
      const canonicalCatUrl = `https://www.visaapply.org${canonicalCatPath}`;

      if (UNINHABITED_TERRITORY_CODES.has(code)) {
        const title = `${countryName} (${code.toUpperCase()}) ${catMeta.label} – Uninhabited Territory Status | VisaApply.org`;
        const description = `${countryName} (${code.toUpperCase()}) is an uninhabited territory. Standard civilian ${catMeta.label.toLowerCase()} do not apply.`;
        const jsonLdGraph = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${canonicalCatUrl}#webpage`,
              url: canonicalCatUrl,
              name: title,
              description,
              inLanguage: langCtx.htmlLang,
              isPartOf: { '@id': 'https://www.visaapply.org/#website' },
            },
          ],
        };
        return {
          statusCode: 200,
          canonicalUrl: canonicalCatUrl,
          cleanPath: canonicalCatPath,
          title,
          description,
          ogImage,
          ogType: 'website',
          robots: 'noindex, follow',
          htmlLang: langCtx.htmlLang,
          htmlDir: langCtx.htmlDir,
          ogLocale: langCtx.ogLocale,
          requestedLang: langCtx.requestedLang,
          isEnglishFallback: langCtx.isEnglishFallback,
          jsonLdGraph,
          ssrBodyHtml: prependLanguageContextBanner(
            buildUninhabitedCountryHubSsrHtml({ code, countryName }),
            langCtx,
            canonicalCatPath
          ),
        };
      }

      if (!CANONICAL_ACTIVE_COUNTRY_SET.has(code)) {
        const title = `${countryName} (${code.toUpperCase()}) ${catMeta.label} – Verification Pending | VisaApply.org`;
        const description = `${countryName} (${code.toUpperCase()}) ${catMeta.label.toLowerCase()} are currently quarantined pending primary sovereign government HTTPS portal verification on VisaApply.org.`;
        const jsonLdGraph = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${canonicalCatUrl}#webpage`,
              url: canonicalCatUrl,
              name: title,
              description,
              inLanguage: langCtx.htmlLang,
              isPartOf: { '@id': 'https://www.visaapply.org/#website' },
            },
          ],
        };
        return {
          statusCode: 200,
          canonicalUrl: canonicalCatUrl,
          cleanPath: canonicalCatPath,
          title,
          description,
          ogImage,
          ogType: 'website',
          robots: 'noindex, follow',
          htmlLang: langCtx.htmlLang,
          htmlDir: langCtx.htmlDir,
          ogLocale: langCtx.ogLocale,
          requestedLang: langCtx.requestedLang,
          isEnglishFallback: langCtx.isEnglishFallback,
          jsonLdGraph,
          ssrBodyHtml: prependLanguageContextBanner(
            buildQuarantinedCountryHubSsrHtml({ code, countryName }),
            langCtx,
            canonicalCatPath
          ),
        };
      }

      const activePortal = CANONICAL_ACTIVE_COUNTRY_PORTALS[code];
      const title = `${countryName} ${catMeta.label} (2026) | VisaApply.org`;
      const description = `Verified 2026 ${countryName} ${catMeta.label.toLowerCase()} backed by official ${activePortal ? activePortal.authorityName : `${countryName} government`} HTTPS portals on VisaApply.org.`;
      const matchingPrograms = Object.values(CANONICAL_VERIFIED_SSR_PROGRAMS).filter(
        (p) => p.code === code && p.category.toLowerCase() === catMeta.canonicalKey && p.sourceType === 'STATIC_CATALOG'
      );
      const catProcessingWindow = getCountryProcessingSummary(code);
      const catFaqs = getCountryAndCategoryFaqs({
        code,
        countryName,
        authorityName: activePortal?.authorityName,
        officialDomain: activePortal?.officialDomain,
        primaryPortalUrl: activePortal?.primaryPortalUrl,
        categoryKey: catMeta.canonicalKey,
        categoryLabel: catMeta.label,
        processingWindow: catProcessingWindow,
      });

      const jsonLdGraph = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': `${canonicalCatUrl}#webpage`,
            url: canonicalCatUrl,
            name: title,
            description,
            inLanguage: langCtx.htmlLang,
            dateModified: '2026-12-28',
            isPartOf: { '@id': 'https://www.visaapply.org/#website' },
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalCatUrl}#breadcrumb`,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
              { '@type': 'ListItem', position: 2, name: 'Global Immigration Hub', item: 'https://www.visaapply.org/immigration' },
              { '@type': 'ListItem', position: 3, name: `${countryName} Immigration Hub`, item: `https://www.visaapply.org/immigration/${code}` },
              { '@type': 'ListItem', position: 4, name: catMeta.label, item: canonicalCatUrl },
            ],
          },
          {
            '@type': 'CollectionPage',
            '@id': `${canonicalCatUrl}#collection`,
            name: `${countryName} ${catMeta.label}`,
            about: `${countryName} ${catMeta.label}`,
            url: canonicalCatUrl,
            inLanguage: langCtx.htmlLang,
            dateModified: '2026-12-28',
            publisher: { '@id': 'https://www.visaapply.org/#organization' },
            ...(activePortal?.primaryPortalUrl ? { citation: activePortal.primaryPortalUrl } : {}),
          },
          buildFaqPageSchemaNode(canonicalCatUrl, catFaqs),
        ],
      };

      const programListHtml = matchingPrograms
        .map(
          (p) =>
            `<li><a href="${escapeHtml(p.url)}">${escapeHtml(p.name)} (${escapeHtml(p.id)})</a> — <a href="${escapeHtml(p.officialUrl)}" rel="noopener noreferrer">Official Government Source</a></li>`
        )
        .join('\n');

      const studyCountrySlug = countryName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      const studyAbroadCompanionHtml =
        catMeta.canonicalKey === 'student'
          ? `\n  <aside aria-label="Study Abroad Companion Resource" style="margin:0 0 20px 0;padding:16px 18px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;">
    <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin:0 0 6px 0;">Independent Study Companion Resource</p>
    <h2 style="font-size:17px;font-weight:700;margin:0 0 6px 0;color:#0f172a;">Compare ${escapeHtml(countryName)} Universities, Tuition &amp; Scholarships</h2>
    <p style="font-size:14px;color:#334155;margin:0 0 10px 0;">Planning your ${escapeHtml(countryName)} student visa alongside university admissions? Explore verified degree programs, tuition benchmarks, and scholarship databases on our companion study platform.</p>
    <a href="https://www.studyabroadfinder.com/study-in-${escapeHtml(studyCountrySlug)}" target="_blank" rel="noopener" style="font-size:14px;font-weight:700;color:#1d4ed8;text-decoration:underline;">Explore Universities &amp; Scholarships in ${escapeHtml(countryName)} on StudyAbroadFinder.com &rarr;</a>
  </aside>`
          : '';

      const catSnapshotHtml = buildPortalSnapshotSsrHtml({
        code,
        countryName,
        portal: activePortal,
        categoryKey: catMeta.canonicalKey,
        categoryLabel: catMeta.label,
      });
      const siblingCategoryLinksHtml = COUNTRY_CATEGORY_SUBPATHS.filter((c) => c.slug !== catMeta.canonicalKey)
        .map(
          (c) =>
            `<li><a href="/immigration/${escapeHtml(code)}/${escapeHtml(c.slug)}">${escapeHtml(countryName)} ${escapeHtml(c.label)}</a></li>`
        )
        .join('\n');
      const neighborLinksHtml = buildNeighboringCountriesSsrHtml(code, countryName);
      const catFaqHtml = buildFaqSectionSsrHtml(
        `Frequently Asked Questions — ${countryName} ${catMeta.label}`,
        catFaqs
      );

      const categoryBodyHtml = `<main class="ssr-active-country-category" data-active-country="true" data-immigration-category="${escapeHtml(catMeta.canonicalKey)}" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;">
    <a href="/">Home</a> &rsaquo; <a href="/immigration">Global Immigration Hub</a> &rsaquo; <a href="/immigration/${escapeHtml(code)}">${escapeHtml(countryName)} Immigration Hub</a> &rsaquo; <span>${escapeHtml(catMeta.label)}</span>
  </nav>
  <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#047857;margin:0 0 8px 0;">
    Verified Sovereign Category Guide • ${escapeHtml(code.toUpperCase())} (${escapeHtml(catMeta.canonicalKey.toUpperCase())})
  </p>
  <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;">${escapeHtml(countryName)} ${escapeHtml(catMeta.label)} — Official Visa Portal &amp; Requirements (2026)</h1>
  <p style="font-size:16px;color:#334155;margin:0 0 14px 0;">${escapeHtml(description)}</p>
  ${catSnapshotHtml}
  ${programListHtml ? `<h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Verified ${escapeHtml(countryName)} ${escapeHtml(catMeta.label)}</h2>\n  <ul style="padding-left:20px;margin:0 0 24px 0;">${programListHtml}</ul>` : ''}${studyAbroadCompanionHtml}
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Other ${escapeHtml(countryName)} Visa Categories</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">${siblingCategoryLinksHtml}</ul>
  ${neighborLinksHtml}
  ${catFaqHtml}
  <p style="font-size:12px;color:#475569;margin:0 0 16px 0;">Independent Information Portal: VisaApply.org is not affiliated with any government, embassy, or VFS Global.</p>
  <p><a href="/immigration/${escapeHtml(code)}">All ${escapeHtml(countryName)} Immigration Categories</a> • <a href="/immigration">Global Immigration Hub</a> • <a href="/sitemap">Full HTML Sitemap</a></p>
</main>`;

      return {
        statusCode: 200,
        canonicalUrl: canonicalCatUrl,
        cleanPath: canonicalCatPath,
        title,
        description,
        ogImage,
        ogType: 'website',
        robots: indexableRobots,
        htmlLang: langCtx.htmlLang,
        htmlDir: langCtx.htmlDir,
        ogLocale: langCtx.ogLocale,
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: langCtx.isEnglishFallback,
        jsonLdGraph,
        ssrBodyHtml: prependLanguageContextBanner(categoryBodyHtml, langCtx, canonicalCatPath),
      };
    }
  }

  // 4.0c Check Canonical Slug Country Hub (/country/:slug) & Category (/country/:slug/:category)
  const countrySlugCategoryMatch = cleanPath.match(/^\/country\/([^/]+)\/([a-z0-9_-]+)$/);
  const countrySlugHubMatch = !countrySlugCategoryMatch ? cleanPath.match(/^\/country\/([^/]+)$/) : null;
  if (countrySlugHubMatch || countrySlugCategoryMatch) {
    const rawSlugToken = (countrySlugHubMatch ? countrySlugHubMatch[1] : countrySlugCategoryMatch?.[1]) || '';
    const resolvedCountry = getCountryBySlug(rawSlugToken);
    const rawSlugCat = countrySlugCategoryMatch ? countrySlugCategoryMatch[2].toLowerCase() : '';
    const slugCatMeta = rawSlugCat ? COUNTRY_CATEGORY_ALIAS_MAP[rawSlugCat] : undefined;

    if (!resolvedCountry || (rawSlugCat && !slugCatMeta)) {
      return {
        statusCode: 404,
        canonicalUrl: '',
        cleanPath,
        title: '404 – Country Visa Hub Not Found | VisaApply.org',
        description:
          'The requested country visa hub could not be found on VisaApply.org. Browse all 249 countries and territories.',
        ogImage: 'https://www.visaapply.org/og-image.jpg',
        ogType: 'website',
        robots: 'noindex, nofollow',
        htmlLang: 'en',
        htmlDir: 'ltr',
        ogLocale: 'en_US',
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: false,
        jsonLdGraph: {},
        ssrBodyHtml: buildNotFoundSsrHtml(rawRequestPath),
      };
    }

    const code = resolvedCountry.code;
    const countryName = resolvedCountry.name;
    const canonicalBasePath = `/country/${resolvedCountry.canonicalSlug}`;
    const canonicalCountryUrl = `https://www.visaapply.org${canonicalBasePath}`;
    const ogImage = resolveValidOgImageUrl(code);

    if (UNINHABITED_TERRITORY_CODES.has(code)) {
      const targetPath = slugCatMeta ? `${canonicalBasePath}/${slugCatMeta.canonicalKey}` : canonicalBasePath;
      const targetUrl = `https://www.visaapply.org${targetPath}`;
      const title = slugCatMeta
        ? `${countryName} (${code.toUpperCase()}) ${slugCatMeta.label} – Uninhabited Territory Status | VisaApply.org`
        : `${countryName} (${code.toUpperCase()}) – Uninhabited Territory Status | VisaApply.org`;
      const description = `${countryName} (${code.toUpperCase()}) is an uninhabited territory. Standard civilian immigration, residency, and work visa programs do not apply.`;
      return {
        statusCode: 200,
        canonicalUrl: targetUrl,
        cleanPath: targetPath,
        title,
        description,
        ogImage,
        ogType: 'website',
        robots: 'noindex, follow',
        htmlLang: langCtx.htmlLang,
        htmlDir: langCtx.htmlDir,
        ogLocale: langCtx.ogLocale,
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: langCtx.isEnglishFallback,
        jsonLdGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${targetUrl}#webpage`,
              url: targetUrl,
              name: title,
              description,
              inLanguage: langCtx.htmlLang,
              isPartOf: { '@id': 'https://www.visaapply.org/#website' },
            },
          ],
        },
        ssrBodyHtml: prependLanguageContextBanner(
          buildUninhabitedCountryHubSsrHtml({ code, countryName }),
          langCtx,
          targetPath
        ),
      };
    }

    if (!CANONICAL_ACTIVE_COUNTRY_SET.has(code)) {
      const targetPath = slugCatMeta ? `${canonicalBasePath}/${slugCatMeta.canonicalKey}` : canonicalBasePath;
      const targetUrl = `https://www.visaapply.org${targetPath}`;
      const title = `${countryName} (${code.toUpperCase()}) Immigration – Verification Pending | VisaApply.org`;
      const description = `${countryName} (${code.toUpperCase()}) immigration records are currently quarantined pending primary sovereign government HTTPS portal verification on VisaApply.org.`;
      return {
        statusCode: 200,
        canonicalUrl: targetUrl,
        cleanPath: targetPath,
        title,
        description,
        ogImage,
        ogType: 'website',
        robots: 'noindex, follow',
        htmlLang: langCtx.htmlLang,
        htmlDir: langCtx.htmlDir,
        ogLocale: langCtx.ogLocale,
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: langCtx.isEnglishFallback,
        jsonLdGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${targetUrl}#webpage`,
              url: targetUrl,
              name: title,
              description,
              inLanguage: langCtx.htmlLang,
              isPartOf: { '@id': 'https://www.visaapply.org/#website' },
            },
          ],
        },
        ssrBodyHtml: prependLanguageContextBanner(
          buildQuarantinedCountryHubSsrHtml({ code, countryName }),
          langCtx,
          targetPath
        ),
      };
    }

    const activePortal = CANONICAL_ACTIVE_COUNTRY_PORTALS[code];

    if (slugCatMeta) {
      const canonicalCatPath = `${canonicalBasePath}/${slugCatMeta.canonicalKey}`;
      const canonicalCatUrl = `https://www.visaapply.org${canonicalCatPath}`;
      const title = `${countryName} ${slugCatMeta.label} (2026 Official Guide) – VisaApply.org`;
      const description = `Verified 2026 ${countryName} ${slugCatMeta.label.toLowerCase()} backed by official ${activePortal ? activePortal.authorityName : `${countryName} government`} HTTPS portals on VisaApply.org.`;
      const matchingPrograms = Object.values(CANONICAL_VERIFIED_SSR_PROGRAMS).filter(
        (p) => p.code === code && p.category.toLowerCase() === slugCatMeta.canonicalKey && p.sourceType === 'STATIC_CATALOG'
      );
      const catProcessingWindow = getCountryProcessingSummary(code);
      const catFaqs = getCountryAndCategoryFaqs({
        code,
        countryName,
        authorityName: activePortal?.authorityName,
        officialDomain: activePortal?.officialDomain,
        primaryPortalUrl: activePortal?.primaryPortalUrl,
        categoryKey: slugCatMeta.canonicalKey,
        categoryLabel: slugCatMeta.label,
        processingWindow: catProcessingWindow,
      });

      const jsonLdGraph = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': `${canonicalCatUrl}#webpage`,
            url: canonicalCatUrl,
            name: title,
            description,
            inLanguage: langCtx.htmlLang,
            dateModified: '2026-12-09',
            isPartOf: { '@id': 'https://www.visaapply.org/#website' },
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalCatUrl}#breadcrumb`,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
              { '@type': 'ListItem', position: 2, name: 'All Countries', item: 'https://www.visaapply.org/country' },
              { '@type': 'ListItem', position: 3, name: `${countryName} Visa Hub`, item: canonicalCountryUrl },
              { '@type': 'ListItem', position: 4, name: slugCatMeta.label, item: canonicalCatUrl },
            ],
          },
          {
            '@type': 'CollectionPage',
            '@id': `${canonicalCatUrl}#collection`,
            name: `${countryName} ${slugCatMeta.label}`,
            about: `${countryName} ${slugCatMeta.label}`,
            url: canonicalCatUrl,
            inLanguage: langCtx.htmlLang,
            dateModified: '2026-12-09',
            publisher: { '@id': 'https://www.visaapply.org/#organization' },
            ...(activePortal?.primaryPortalUrl ? { citation: activePortal.primaryPortalUrl } : {}),
          },
          buildFaqPageSchemaNode(canonicalCatUrl, catFaqs),
        ],
      };

      const programListHtml = matchingPrograms
        .map(
          (p) =>
            `<li><a href="${escapeHtml(p.url)}">${escapeHtml(p.name)} (${escapeHtml(p.id)})</a> — <a href="${escapeHtml(p.officialUrl)}" rel="noopener noreferrer">Official Government Source</a></li>`
        )
        .join('\n');

      const catSnapshotHtml = buildPortalSnapshotSsrHtml({
        code,
        countryName,
        portal: activePortal,
        categoryKey: slugCatMeta.canonicalKey,
        categoryLabel: slugCatMeta.label,
      });
      const siblingCategoryLinksHtml = COUNTRY_CATEGORY_SUBPATHS.filter((c) => c.slug !== slugCatMeta.canonicalKey)
        .map(
          (c) =>
            `<li><a href="${escapeHtml(canonicalBasePath)}/${escapeHtml(c.slug)}">${escapeHtml(countryName)} ${escapeHtml(c.label)}</a></li>`
        )
        .join('\n');
      const relatedGuidesHtml = buildRelatedCountryVisaGuidesSsrHtml(code, countryName);
      const catFaqHtml = buildFaqSectionSsrHtml(
        `Frequently Asked Questions — ${countryName} ${slugCatMeta.label}`,
        catFaqs
      );

      const categoryBodyHtml = `<main class="ssr-active-country-category" data-active-country="true" data-immigration-category="${escapeHtml(slugCatMeta.canonicalKey)}" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;">
    <a href="/">Home</a> &rsaquo; <a href="/country">All Countries</a> &rsaquo; <a href="${escapeHtml(canonicalBasePath)}">${escapeHtml(countryName)} Visa Hub</a> &rsaquo; <span>${escapeHtml(slugCatMeta.label)}</span>
  </nav>
  <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#047857;margin:0 0 8px 0;">
    Verified Sovereign Category Guide • ${escapeHtml(code.toUpperCase())} (${escapeHtml(slugCatMeta.canonicalKey.toUpperCase())})
  </p>
  <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;">${escapeHtml(countryName)} ${escapeHtml(slugCatMeta.label)} — Official Visa Portal &amp; Requirements (2026)</h1>
  <p style="font-size:16px;color:#334155;margin:0 0 14px 0;">${escapeHtml(description)}</p>
  ${catSnapshotHtml}
  ${programListHtml ? `<h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Verified ${escapeHtml(countryName)} ${escapeHtml(slugCatMeta.label)}</h2>\n  <ul style="padding-left:20px;margin:0 0 24px 0;">${programListHtml}</ul>` : ''}
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Other ${escapeHtml(countryName)} Visa Categories</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">${siblingCategoryLinksHtml}</ul>
  ${relatedGuidesHtml}
  ${catFaqHtml}
  <p style="font-size:12px;color:#475569;margin:0 0 16px 0;">Independent Information Portal: VisaApply.org is not affiliated with any government, embassy, or VFS Global.</p>
  <p><a href="${escapeHtml(canonicalBasePath)}">All ${escapeHtml(countryName)} Immigration Categories</a> • <a href="/country">All 249 Countries Directory</a> • <a href="/immigration">Global Immigration Hub</a> • <a href="/sitemap">Full HTML Sitemap</a></p>
</main>`;

      return {
        statusCode: 200,
        canonicalUrl: canonicalCatUrl,
        cleanPath: canonicalCatPath,
        title,
        description,
        ogImage,
        ogType: 'website',
        robots: indexableRobots,
        htmlLang: langCtx.htmlLang,
        htmlDir: langCtx.htmlDir,
        ogLocale: langCtx.ogLocale,
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: langCtx.isEnglishFallback,
        jsonLdGraph,
        ssrBodyHtml: prependLanguageContextBanner(categoryBodyHtml, langCtx, canonicalCatPath),
      };
    }

    const isUsCountrySlugHub = canonicalBasePath === US_COUNTRY_HUB_PATH;
    const title = isUsCountrySlugHub
      ? US_COUNTRY_SEO_TITLE
      : `${countryName} Visa Portal & Guide (2026) | VisaApply.org`;
    const description = isUsCountrySlugHub
      ? US_COUNTRY_SEO_DESCRIPTION
      : `Explore official 2026 ${countryName} visa categories, work permits, student visas, permanent residency pathways, and verified government links on VisaApply.org.`;
    const verifiedCountryPrograms = Object.values(CANONICAL_VERIFIED_SSR_PROGRAMS).filter(
      (p) => p.code === code && p.sourceType === 'STATIC_CATALOG'
    );

    const jsonLdGraph = buildCountryHubJsonLd({
      canonicalUrl: canonicalCountryUrl,
      title,
      description,
      code,
      countryName,
      portal: activePortal,
      programs: verifiedCountryPrograms,
      inLanguage: langCtx.htmlLang,
      canonicalBasePath,
    });

    const ssrBodyHtml = prependLanguageContextBanner(
      buildCountryHubSsrHtml({
        cleanPath: canonicalBasePath,
        canonicalUrl: canonicalCountryUrl,
        code,
        countryName,
        portal: activePortal,
        canonicalBasePath,
      }),
      langCtx,
      canonicalBasePath
    );

    return {
      statusCode: 200,
      canonicalUrl: canonicalCountryUrl,
      cleanPath: canonicalBasePath,
      title,
      description,
      ogImage,
      ogType: 'website',
      robots: indexableRobots,
      htmlLang: langCtx.htmlLang,
      htmlDir: langCtx.htmlDir,
      ogLocale: langCtx.ogLocale,
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: langCtx.isEnglishFallback,
      jsonLdGraph,
      ssrBodyHtml,
    };
  }

  // 4a. Check Consular Interview Prep (/interview-prep/:code)
  const interviewMatch = cleanPath.match(/^\/interview-prep\/([a-z]{2})$/);
  if (interviewMatch && ISO2_COUNTRY_NAMES[interviewMatch[1]]) {
    const code = interviewMatch[1];
    const countryName = ISO2_COUNTRY_NAMES[code];
    const isVerifiedCountry = CANONICAL_ACTIVE_COUNTRY_SET.has(code);
    const title = `${countryName} Consular Visa Interview Prep & Questions (2026) – VisaApply.org`;
    const description = `Prepare for your ${countryName} embassy or consular visa interview with common questions, documentation reminders, and official links on VisaApply.org.`;
    const ogImage = resolveValidOgImageUrl(code);

    const jsonLdGraph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: title,
          description,
          inLanguage: langCtx.htmlLang,
          dateModified: '2026-12-09',
          isPartOf: { '@id': 'https://www.visaapply.org/#website' },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
            { '@type': 'ListItem', position: 2, name: 'Global Immigration Hub', item: 'https://www.visaapply.org/immigration' },
            { '@type': 'ListItem', position: 3, name: `${countryName} Immigration Hub`, item: `https://www.visaapply.org/immigration/${code}` },
            { '@type': 'ListItem', position: 4, name: `${countryName} Interview Prep`, item: canonicalUrl },
          ],
        },
      ],
    };

    const ssrBodyHtml = prependLanguageContextBanner(
      buildCountryHubSsrHtml({
        cleanPath,
        canonicalUrl,
        code,
        countryName: `${countryName} Consular Interview Preparation`,
        portal: CANONICAL_ACTIVE_COUNTRY_PORTALS[code],
      }),
      langCtx,
      cleanPath
    );

    return {
      statusCode: 200,
      canonicalUrl,
      cleanPath,
      title,
      description,
      ogImage,
      ogType: 'website',
      robots: isVerifiedCountry ? indexableRobots : 'noindex, follow',
      htmlLang: langCtx.htmlLang,
      htmlDir: langCtx.htmlDir,
      ogLocale: langCtx.ogLocale,
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: langCtx.isEnglishFallback,
      jsonLdGraph,
      ssrBodyHtml,
    };
  }

  // 4b. Check Static Catalog or Canonical Sovereign Program Route (/visa/:country/:programId)
  //     Strictly validates against CANONICAL_VERIFIED_SSR_PROGRAMS (AVAILABLE_VERIFIED programs & pathways).
  //     Unknown, expired (e.g. pt-golden-visa-expired-realestate), quarantined, or nonexistent program IDs return HTTP 404 + noindex, nofollow.
  const staticProgMatch = cleanPath.match(/^\/visa\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
  if (staticProgMatch) {
    const rawCountryToken = staticProgMatch[1];
    const progSlug = staticProgMatch[2];
    const resolvedProgIso = COUNTRY_SLUG_TO_ISO2[rawCountryToken];

    if (CANONICAL_EXPIRED_OR_QUARANTINED_PROGRAM_IDS.has(progSlug)) {
      return {
        statusCode: 404,
        canonicalUrl: '',
        cleanPath,
        title: '404 – Expired or Quarantined Immigration Program | VisaApply.org',
        description:
          'This immigration program is expired or quarantined in the VisaApply.org canonical catalog and is not available as an active pathway.',
        ogImage: 'https://www.visaapply.org/og-image.jpg',
        ogType: 'website',
        robots: 'noindex, nofollow',
        htmlLang: 'en',
        htmlDir: 'ltr',
        ogLocale: 'en_US',
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: false,
        jsonLdGraph: {},
        ssrBodyHtml: buildNotFoundSsrHtml(rawRequestPath),
      };
    }

    const verifiedProgram = CANONICAL_VERIFIED_SSR_PROGRAMS[cleanPath];

    if (
      !verifiedProgram ||
      verifiedProgram.sourceType !== 'STATIC_CATALOG' ||
      !CANONICAL_ACTIVE_COUNTRY_SET.has(verifiedProgram.code) ||
      !resolvedProgIso ||
      !ISO2_COUNTRY_NAMES[resolvedProgIso]
    ) {
      return {
        statusCode: 404,
        canonicalUrl: '',
        cleanPath,
        title: '404 – Immigration Program Not Found | VisaApply.org',
        description:
          'The requested immigration program or visa pathway could not be found in the verified VisaApply.org catalog.',
        ogImage: 'https://www.visaapply.org/og-image.jpg',
        ogType: 'website',
        robots: 'noindex, nofollow',
        htmlLang: 'en',
        htmlDir: 'ltr',
        ogLocale: 'en_US',
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: false,
        jsonLdGraph: {},
        ssrBodyHtml: buildNotFoundSsrHtml(rawRequestPath),
      };
    }

    const code = verifiedProgram.code || resolvedProgIso;
    const countryName = ISO2_COUNTRY_NAMES[code] || code.toUpperCase();
    const readableProgram = verifiedProgram.name || humanizeSlug(progSlug, code);
    const title = `${countryName} ${readableProgram} Guide (2026) | VisaApply.org`;
    const description = `Verified official ${countryName} immigration pathway (${readableProgram}) backed by sovereign HTTPS government sources on VisaApply.org.`;
    const ogImage = resolveValidOgImageUrl(code);
    const activePortal = CANONICAL_ACTIVE_COUNTRY_PORTALS[code];

    const jsonLdGraph = buildVerifiedProgramJsonLd({
      canonicalUrl,
      title,
      description,
      code,
      countryName,
      program: verifiedProgram,
      portal: activePortal,
      inLanguage: langCtx.htmlLang,
    });

    const ssrBodyHtml = prependLanguageContextBanner(
      buildVerifiedProgramSsrHtml({
        cleanPath,
        canonicalUrl,
        code,
        countryName,
        program: verifiedProgram,
      }),
      langCtx,
      cleanPath
    );

    return {
      statusCode: 200,
      canonicalUrl,
      cleanPath,
      title,
      description,
      ogImage,
      ogType: 'article',
      robots: indexableRobots,
      htmlLang: langCtx.htmlLang,
      htmlDir: langCtx.htmlDir,
      ogLocale: langCtx.ogLocale,
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: langCtx.isEnglishFallback,
      jsonLdGraph,
      ssrBodyHtml,
    };
  }

  // 4c. Check Top 20 Most Searched Visa Corridors (/routes/:slug)
  const corridorRouteMatch = cleanPath.match(/^\/routes\/([a-z0-9-]+)$/);
  if (corridorRouteMatch) {
    const corridor = getTopCorridorBySlug(corridorRouteMatch[1]);
    if (!corridor) {
      return {
        statusCode: 404,
        canonicalUrl: '',
        cleanPath,
        title: '404 – Visa Corridor Guide Not Found | VisaApply.org',
        description:
          'The requested visa corridor guide could not be found on VisaApply.org. Browse all 61,752 bilateral routes and Top 20 high-demand corridors.',
        ogImage: 'https://www.visaapply.org/og-image.jpg',
        ogType: 'website',
        robots: 'noindex, nofollow',
        htmlLang: 'en',
        htmlDir: 'ltr',
        ogLocale: 'en_US',
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: false,
        jsonLdGraph: {},
        ssrBodyHtml: buildNotFoundSsrHtml(rawRequestPath),
      };
    }

    const canonicalCorridorPath = `/routes/${corridor.slug}`;
    const canonicalCorridorUrl = `https://www.visaapply.org${canonicalCorridorPath}`;
    const title = `${corridor.title} | VisaApply.org`;
    const description = corridor.summary;
    const ogImage = resolveValidOgImageUrl(corridor.toCode);

    const jsonLdGraph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${canonicalCorridorUrl}#webpage`,
          url: canonicalCorridorUrl,
          name: title,
          description,
          inLanguage: langCtx.htmlLang,
          dateModified: '2026-12-17',
          isPartOf: { '@id': 'https://www.visaapply.org/#website' },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonicalCorridorUrl}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
            { '@type': 'ListItem', position: 2, name: '61,752 Visa Routes', item: 'https://www.visaapply.org/routes' },
            { '@type': 'ListItem', position: 3, name: corridor.shortLabel, item: canonicalCorridorUrl },
          ],
        },
        {
          '@type': 'Article',
          '@id': `${canonicalCorridorUrl}#article`,
          headline: corridor.title,
          description,
          inLanguage: langCtx.htmlLang,
          dateModified: '2026-12-17',
          mainEntityOfPage: canonicalCorridorUrl,
          publisher: { '@id': 'https://www.visaapply.org/#organization' },
          author: { '@id': 'https://www.visaapply.org/#organization' },
          citation: [corridor.officialPortalUrl],
        },
        buildFaqPageSchemaNode(canonicalCorridorUrl, corridor.faqs),
      ],
    };

    const reqItemsHtml = corridor.keyRequirements.map((req) => `<li>${escapeHtml(req)}</li>`).join('\n');
    const guidanceHtml = corridor.guidanceParagraphs.map((p) => `<p style="font-size:15px;color:#334155;margin:0 0 12px 0;">${escapeHtml(p)}</p>`).join('\n');
    const stepsHtml = corridor.applicationSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('\n');
    const relatedCorridorLinksHtml = getRelatedCorridors(corridor, 6)
      .map((c) => `<li><a href="/routes/${escapeHtml(c.slug)}">${escapeHtml(c.shortLabel)} Visa Guide (${escapeHtml(c.officialDomain)})</a></li>`)
      .join('\n');
    const studyCompanionHtml = corridor.studyAbroadSlug
      ? `<aside aria-label="StudyAbroadFinder.com Companion Resource" style="border:1px solid #c7d2fe;background:#eef2ff;border-radius:12px;padding:16px;margin:0 0 24px 0;">
    <p style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#4338ca;margin:0 0 6px 0;">Companion Student Resource</p>
    <h2 style="font-size:18px;font-weight:700;margin:0 0 6px 0;">Planning Higher Education on ${escapeHtml(corridor.shortLabel)}?</h2>
    <p style="font-size:14px;color:#334155;margin:0 0 8px 0;">Compare accredited universities, annual tuition ranges, language waivers, and international scholarships for ${escapeHtml(corridor.toName)} on StudyAbroadFinder.com.</p>
    <a href="https://www.studyabroadfinder.com/routes/${escapeHtml(corridor.studyAbroadSlug)}" target="_blank" rel="noopener">Explore ${escapeHtml(corridor.toName)} Universities &amp; Scholarships on StudyAbroadFinder.com &rarr;</a>
  </aside>`
      : '';
    const faqHtml = buildFaqSectionSsrHtml(`Frequently Asked Questions — ${corridor.shortLabel} Visa Guide`, corridor.faqs);

    const corridorBodyHtml = `<main class="ssr-corridor-guide" data-top-corridor="true" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;color:#475569;">
    <a href="/">Home</a> &rsaquo; <a href="/routes">61,752 Visa Routes</a> &rsaquo; <span>${escapeHtml(corridor.shortLabel)}</span>
  </nav>
  <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#047857;margin:0 0 8px 0;">
    Verified Official Sovereign Portal &bull; ${escapeHtml(corridor.officialDomain)} &bull; ${escapeHtml(corridor.fromCode)} &rarr; ${escapeHtml(corridor.toCode)}
  </p>
  <h1 style="font-size:28px;font-weight:800;margin:0 0 10px 0;">${escapeHtml(corridor.title)}</h1>
  <p data-live-freshness="true" style="display:inline-block;font-size:12px;font-weight:700;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;padding:6px 12px;border-radius:8px;margin:0 0 14px 0;">
    Last Verified: ${escapeHtml(corridor.lastVerifiedDate)} &bull; Typical Window: ${escapeHtml(corridor.processingTime)}
  </p>
  <p style="font-size:16px;color:#334155;margin:0 0 14px 0;">${escapeHtml(corridor.summary)}</p>
  <p style="font-size:12px;color:#475569;margin:0 0 18px 0;">Independent Information Portal: VisaApply.org is not affiliated with ${escapeHtml(corridor.officialAuthority)} or any government agency.</p>
  <section aria-label="2026 Quick Visa Snapshot" style="border:1px solid #bfdbfe;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 24px 0;">
    <h2 style="font-size:18px;font-weight:800;margin:0 0 12px 0;">2026 Quick Visa Snapshot (${escapeHtml(corridor.shortLabel)})</h2>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:14px;background:#fff;">
      <tbody>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:10px 12px;background:#f8fafc;width:30%;">Visa Status</th><td style="padding:10px 12px;font-weight:700;">${escapeHtml(corridor.visaStatus)}</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:10px 12px;background:#f8fafc;">Official Portal Link</th><td style="padding:10px 12px;"><a href="${escapeHtml(corridor.officialPortalUrl)}" rel="noopener noreferrer">${escapeHtml(corridor.officialPortalUrl)}</a> (${escapeHtml(corridor.officialAuthority)})</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:10px 12px;background:#f8fafc;">Visa Fee</th><td style="padding:10px 12px;">${escapeHtml(corridor.visaFee)}</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:10px 12px;background:#f8fafc;">Processing Time</th><td style="padding:10px 12px;">${escapeHtml(corridor.processingTime)}</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:10px 12px;background:#f8fafc;">Proof of Funds</th><td style="padding:10px 12px;">${escapeHtml(corridor.proofOfFunds)}</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:10px 12px;background:#f8fafc;">Validity</th><td style="padding:10px 12px;">${escapeHtml(corridor.validity)}</td></tr>
        <tr><th style="text-align:left;padding:10px 12px;background:#f8fafc;">Stay Duration</th><td style="padding:10px 12px;">${escapeHtml(corridor.stayDuration)}</td></tr>
      </tbody>
    </table>
  </section>
  <section aria-label="2026 Bilateral Guidance and Application Steps" style="margin:0 0 24px 0;">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">${escapeHtml(corridor.shortLabel)} Application Overview &amp; Consular Guidance (2026)</h2>
    ${guidanceHtml}
    <h3 style="font-size:17px;font-weight:700;margin:14px 0 8px 0;">Step-by-Step Official Filing Sequence</h3>
    <ol style="padding-left:20px;margin:0;">${stepsHtml}</ol>
  </section>
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Core Document &amp; Entry Requirements</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">${reqItemsHtml}</ul>
  ${studyCompanionHtml}
  <section aria-label="Pre-Departure Essentials" data-pre-departure-essentials="true" style="border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:16px;margin:0 0 24px 0;">
    <h2 style="font-size:18px;font-weight:700;margin:0 0 8px 0;">Pre-Departure Essentials for ${escapeHtml(corridor.toName)}</h2>
    <p style="font-size:14px;color:#334155;margin:0 0 8px 0;">Verify mandatory travel medical coverage, zero-markup forex cards, and international connectivity before departure.</p>
    <ul style="padding-left:20px;margin:0;">
      <li><a href="/travel-insurance-compare">Compare Visa-Compliant Travel Medical Insurance</a></li>
      <li><a href="/forex-card-compare">Compare Multi-Currency Forex Cards</a></li>
      <li><a href="/esim-249">Compare Travel eSIM Plans for ${escapeHtml(corridor.toName)}</a></li>
    </ul>
  </section>
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Free Visa Tools &amp; Document Builders</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">
    <li><a href="/tools/visa-form-autofill">Smart Visa Form Auto-Fill Assistant (Private Local Drafts &amp; Summary PDF)</a></li>
    <li><a href="/tools/visa-cover-letter-generator">Free Visa Cover Letter Generator (PDF)</a></li>
    <li><a href="/tools/visa-photo-resizer-300-dpi">300 DPI Biometric Visa Photo Resizer</a></li>
    <li><a href="/tools/schengen-bank-statement-calculator">Schengen Bank Statement &amp; Funds Calculator</a></li>
    <li><a href="/tools/cost-calculator">Visa Cost &amp; Fee Calculator</a></li>
    <li><a href="/tools/funds-calculator">Proof of Funds Calculator</a></li>
    <li><a href="/tools/document-checklist">Document Checklist Builder</a></li>
    <li><a href="/tools/stay-calculator">Stay Duration Calculator</a></li>
    <li><a href="/country/${escapeHtml(corridor.destinationCountrySlug)}">${escapeHtml(corridor.toName)} All 6 Visa Categories</a></li>
    <li><a href="/${escapeHtml(corridor.fromCode.toLowerCase())}-to-${escapeHtml(corridor.toCode.toLowerCase())}">${escapeHtml(corridor.shortLabel)} Bilateral Matrix</a></li>
  </ul>
  ${faqHtml}
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Related Visa Corridors (2026)</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">${relatedCorridorLinksHtml}</ul>
  <p><a href="/routes">All 61,752 Visa Routes</a> • <a href="/country">All 249 Countries Directory</a> • <a href="/sitemap">Full HTML Sitemap</a></p>
</main>`;

    return {
      statusCode: 200,
      canonicalUrl: canonicalCorridorUrl,
      cleanPath: canonicalCorridorPath,
      title,
      description,
      ogImage,
      ogType: 'article',
      robots: indexableRobots,
      htmlLang: langCtx.htmlLang,
      htmlDir: langCtx.htmlDir,
      ogLocale: langCtx.ogLocale,
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: langCtx.isEnglishFallback,
      jsonLdGraph,
      ssrBodyHtml: prependLanguageContextBanner(corridorBodyHtml, langCtx, canonicalCorridorPath),
    };
  }

  // 4d. Check 23 Programmatic Passport Power & Filter Hubs (/passport/* + 3 high-intent hubs)
  const matchedProgrammaticHub = getProgrammaticHubByPath(cleanPath);
  if (cleanPath.startsWith('/passport/') && !matchedProgrammaticHub) {
    return {
      statusCode: 404,
      canonicalUrl: '',
      cleanPath,
      title: '404 – Passport Visa Hub Not Found | VisaApply.org',
      description: 'The requested passport hub could not be found on VisaApply.org.',
      ogImage: 'https://www.visaapply.org/og-image.jpg',
      ogType: 'website',
      robots: 'noindex, nofollow',
      htmlLang: 'en',
      htmlDir: 'ltr',
      ogLocale: 'en_US',
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: false,
      jsonLdGraph: {},
      ssrBodyHtml: buildNotFoundSsrHtml(rawRequestPath),
    };
  }

  if (matchedProgrammaticHub) {
    const hubCanonicalUrl = `https://www.visaapply.org${matchedProgrammaticHub.routePath}`;
    const hubTitle = `${matchedProgrammaticHub.title} | VisaApply.org`;
    const hubDescription = matchedProgrammaticHub.description;
    const hubOgImage = resolveValidOgImageUrl(matchedProgrammaticHub.passportCode);
    const hubJsonLd = buildProgrammaticHubJsonLd({
      canonicalUrl: hubCanonicalUrl,
      title: hubTitle,
      description: hubDescription,
      hub: matchedProgrammaticHub,
      inLanguage: langCtx.htmlLang,
    });
    const hubHtml = buildProgrammaticHubSsrHtml(matchedProgrammaticHub);

    return {
      statusCode: 200,
      canonicalUrl: hubCanonicalUrl,
      cleanPath: matchedProgrammaticHub.routePath,
      title: hubTitle,
      description: hubDescription,
      ogImage: hubOgImage,
      ogType: 'website',
      robots: indexableRobots,
      htmlLang: langCtx.htmlLang,
      htmlDir: langCtx.htmlDir,
      ogLocale: langCtx.ogLocale,
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: langCtx.isEnglishFallback,
      jsonLdGraph: hubJsonLd,
      ssrBodyHtml: prependLanguageContextBanner(hubHtml, langCtx, matchedProgrammaticHub.routePath),
    };
  }

  // 5. Check Static Route Registry (including localized homepage metadata for /:lang)
  const staticEntry = resolveStaticRouteSeoMetadata(cleanPath);
  if (staticEntry) {
    let title = cleanPath === '/' ? HOMEPAGE_SEO_TITLE : staticEntry.title;
    let description = cleanPath === '/' ? HOMEPAGE_SEO_DESCRIPTION : staticEntry.description;

    // P2-2: Localized Homepage SEO Metadata using verified UI_TRANSLATIONS_15 strings
    if (cleanPath === '/' && langCtx.requestedLang !== 'en' && !langCtx.isEnglishFallback) {
      const ui = UI_TRANSLATIONS_15[langCtx.requestedLang as SupportedLangCode];
      if (ui) {
        title = `${ui.heroTitle} – ${ui.allDestinations} (2026) | VisaApply.org`;
        description = `${ui.heroTitle} — ${ui.heroSubtitle}. ${ui.allDestinationsSub} (${ui.nonGovDisclaimer})`;
      }
    }

    const ogImage = resolveValidOgImageUrl(staticEntry.ogImage);
    const ogType = staticEntry.ogType || 'website';

    const jsonLdGraph = buildStaticRouteJsonLd({
      cleanPath,
      canonicalUrl,
      title,
      description,
      breadcrumbName: staticEntry.breadcrumbName || title,
      inLanguage: langCtx.htmlLang,
      noindex: Boolean(staticEntry.noindex),
    });

    const rawStaticHtml =
      cleanPath === '/country'
        ? buildCountrySlugDirectorySsrHtml({
            canonicalUrl,
            title,
            description,
          })
        : buildStaticDirectorySsrHtml({
            cleanPath,
            canonicalUrl,
            title,
            description,
          });

    const ssrBodyHtml = prependLanguageContextBanner(rawStaticHtml, langCtx, cleanPath);

    return {
      statusCode: 200,
      canonicalUrl,
      cleanPath,
      title,
      description,
      ogImage,
      ogType,
      robots: staticEntry.noindex ? 'noindex, nofollow' : robots,
      htmlLang: langCtx.htmlLang,
      htmlDir: langCtx.htmlDir,
      ogLocale: langCtx.ogLocale,
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: langCtx.isEnglishFallback,
      jsonLdGraph,
      ssrBodyHtml,
    };
  }

  // 5b. Explicit Blog Article Routes (/blog/:slug or /blogs/:slug)
  //     Only published editorial guides in CANONICAL_PUBLISHED_EDITORIAL_GUIDES resolve HTTP 200;
  //     draft or nonexistent blog slugs return HTTP 404 with noindex, nofollow.
  const explicitBlogMatch = cleanPath.match(/^\/(?:blog|blogs)\/([a-z0-9-]+)$/);
  if (explicitBlogMatch) {
    const blogSlug = explicitBlogMatch[1];
    const publishedGuide = CANONICAL_PUBLISHED_EDITORIAL_GUIDES[blogSlug];
    if (publishedGuide && !CANONICAL_DRAFT_EDITORIAL_SLUGS.has(blogSlug)) {
      const fromCode = publishedGuide.originIso;
      const toCode = publishedGuide.destinationIso;
      const isGlobalGuide = fromCode === 'global' || toCode === 'global';
      const fromName = isGlobalGuide ? 'Global' : ISO2_COUNTRY_NAMES[fromCode] || fromCode.toUpperCase();
      const toName = isGlobalGuide ? 'Global' : ISO2_COUNTRY_NAMES[toCode] || toCode.toUpperCase();
      const title = `${publishedGuide.title} (2026) | VisaApply.org`;
      const description = publishedGuide.description;
      const ogImage = isGlobalGuide ? 'https://www.visaapply.org/og-image.jpg' : resolveValidOgImageUrl(toCode);
      const metrics = isGlobalGuide ? null : getDeterministicCorridorMetrics(fromCode, toCode);

      const jsonLdGraph = buildPublishedEditorialJsonLd({
        canonicalUrl,
        title,
        description,
        editorial: publishedGuide,
        inLanguage: langCtx.htmlLang,
      });

      return {
        statusCode: 200,
        canonicalUrl,
        cleanPath,
        title,
        description,
        ogImage,
        ogType: 'article',
        robots: indexableRobots,
        htmlLang: langCtx.htmlLang,
        htmlDir: langCtx.htmlDir,
        ogLocale: langCtx.ogLocale,
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: langCtx.isEnglishFallback,
        jsonLdGraph,
        ssrBodyHtml: prependLanguageContextBanner(
          buildPublishedEditorialSsrHtml({
            cleanPath,
            canonicalUrl,
            editorial: publishedGuide,
            fromCode,
            fromName,
            toCode,
            toName,
            metrics,
          }),
          langCtx,
          cleanPath
        ),
      };
    }

    return {
      statusCode: 404,
      canonicalUrl: '',
      cleanPath,
      title: '404 – Editorial Article Not Found | VisaApply.org',
      description:
        'The requested editorial article or visa guide is not published in the verified VisaApply.org catalog.',
      ogImage: 'https://www.visaapply.org/og-image.jpg',
      ogType: 'website',
      robots: 'noindex, nofollow',
      htmlLang: 'en',
      htmlDir: 'ltr',
      ogLocale: 'en_US',
      requestedLang: langCtx.requestedLang,
      isEnglishFallback: false,
      jsonLdGraph: {},
      ssrBodyHtml: buildNotFoundSsrHtml(rawRequestPath),
    };
  }

  // 5c. Root-Level Published Evergreen Editorial Guides (/:slug)
  //     Supports non-corridor verified guides such as /schengen-90-180-ees-etias-guide,
  //     /proof-of-funds-bank-statement-standards, and /221g-administrative-processing-refusal-appeal-playbook.
  const rootEditorialMatch = cleanPath.match(/^\/([a-z0-9-]+)$/);
  if (rootEditorialMatch) {
    const rootSlug = rootEditorialMatch[1];
    const publishedRootGuide = CANONICAL_PUBLISHED_EDITORIAL_GUIDES[rootSlug];
    if (publishedRootGuide && !CANONICAL_DRAFT_EDITORIAL_SLUGS.has(rootSlug)) {
      const fromCode = publishedRootGuide.originIso;
      const toCode = publishedRootGuide.destinationIso;
      const isGlobalGuide = fromCode === 'global' || toCode === 'global';
      const fromName = isGlobalGuide ? 'Global' : ISO2_COUNTRY_NAMES[fromCode] || fromCode.toUpperCase();
      const toName = isGlobalGuide ? 'Global' : ISO2_COUNTRY_NAMES[toCode] || toCode.toUpperCase();
      const title = `${publishedRootGuide.title} (2026) | VisaApply.org`;
      const description = publishedRootGuide.description;
      const ogImage = isGlobalGuide ? 'https://www.visaapply.org/og-image.jpg' : resolveValidOgImageUrl(toCode);
      const metrics = isGlobalGuide ? null : getDeterministicCorridorMetrics(fromCode, toCode);

      const jsonLdGraph = buildPublishedEditorialJsonLd({
        canonicalUrl,
        title,
        description,
        editorial: publishedRootGuide,
        inLanguage: langCtx.htmlLang,
      });

      return {
        statusCode: 200,
        canonicalUrl,
        cleanPath,
        title,
        description,
        ogImage,
        ogType: 'article',
        robots: indexableRobots,
        htmlLang: langCtx.htmlLang,
        htmlDir: langCtx.htmlDir,
        ogLocale: langCtx.ogLocale,
        requestedLang: langCtx.requestedLang,
        isEnglishFallback: langCtx.isEnglishFallback,
        jsonLdGraph,
        ssrBodyHtml: prependLanguageContextBanner(
          buildPublishedEditorialSsrHtml({
            cleanPath,
            canonicalUrl,
            editorial: publishedRootGuide,
            fromCode,
            fromName,
            toCode,
            toName,
            metrics,
          }),
          langCtx,
          cleanPath
        ),
      };
    }
  }

  // 6. Genuine HTTP 404 Not Found (no Soft-404, noindex/nofollow, no self-canonical)
  return {
    statusCode: 404,
    canonicalUrl: '',
    cleanPath,
    title: '404 – Page Not Found | VisaApply.org',
    description:
      'The requested page could not be found on VisaApply.org. Browse verified official visa guides, immigration hubs, and free planning tools.',
    ogImage: 'https://www.visaapply.org/og-image.jpg',
    ogType: 'website',
    robots: 'noindex, nofollow',
    htmlLang: 'en',
    htmlDir: 'ltr',
    ogLocale: 'en_US',
    requestedLang: langCtx.requestedLang,
    isEnglishFallback: false,
    jsonLdGraph: {},
    ssrBodyHtml: buildNotFoundSsrHtml(rawRequestPath),
  };
}

function buildBilateralJsonLd(params: {
  canonicalUrl: string;
  title: string;
  description: string;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  categorySlug?: string;
  categoryLabel?: string;
  visaSubtypeName?: string;
  metrics: ReturnType<typeof getDeterministicCorridorMetrics>;
  inLanguage?: string;
  includeFaqSchema?: boolean;
}): Record<string, unknown> {
  const {
    canonicalUrl,
    title,
    description,
    fromCode,
    fromName,
    toCode,
    toName,
    categorySlug,
    categoryLabel,
    visaSubtypeName,
    metrics,
    inLanguage = 'en',
    includeFaqSchema = false,
  } = params;

  const breadcrumbs: Array<Record<string, unknown>> = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
    { '@type': 'ListItem', position: 2, name: 'All Bilateral Visa Routes', item: 'https://www.visaapply.org/routes' },
    {
      '@type': 'ListItem',
      position: 3,
      name: `${fromName} to ${toName} Visa`,
      item: `https://www.visaapply.org/${fromCode}-to-${toCode}`,
    },
  ];

  if (categorySlug) {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 4,
      name: `${toName} ${categorySlug.toUpperCase()} Visa`,
      item: `https://www.visaapply.org/${fromCode}-to-${toCode}-${categorySlug}`,
    });
  }
  if (visaSubtypeName) {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: breadcrumbs.length + 1,
      name: `${toName} ${visaSubtypeName}`,
      item: canonicalUrl,
    });
  }

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      inLanguage,
      dateModified: '2026-12-09',
      isPartOf: { '@id': 'https://www.visaapply.org/#website' },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbs,
    },
    {
      '@type': 'Article',
      headline: visaSubtypeName
        ? `${toName} ${visaSubtypeName} Guide for ${fromName} Citizens`
        : categoryLabel
          ? `${toName} ${categoryLabel} Guide for ${fromName} Citizens`
          : `${toName} Visa Information Guide for ${fromName} Citizens`,
      description,
      inLanguage,
      mainEntityOfPage: canonicalUrl,
      publisher: { '@id': 'https://www.visaapply.org/#organization' },
      author: { '@id': 'https://www.visaapply.org/#organization' },
      dateModified: '2026-12-09',
    },
  ];

  if (includeFaqSchema) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: `Do ${fromName} citizens need a visa for ${toName} in 2026?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `For ${fromName} (${fromCode.toUpperCase()}) passport holders traveling to ${toName} (${toCode.toUpperCase()}), the current entry regime is: ${metrics.entryRegime}. Standard processing takes ${metrics.processingWindow}.`,
          },
        },
        {
          '@type': 'Question',
          name: `How long does ${toName} visa processing take from ${fromName}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Standard processing time is ${metrics.processingWindow} from biometric completion or online submission. Official fee guidance: ${metrics.standardFeeUsd}.`,
          },
        },
        {
          '@type': 'Question',
          name: `Can ${fromName} citizens apply for work or permanent residency in ${toName}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Work permits, skilled migration, student visas, family sponsorship, and permanent residency pathways are subject to ${toName} statutory eligibility criteria and official consular approval.`,
          },
        },
      ],
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function buildFaqPageSchemaNode(canonicalUrl: string, faqs: CountrySeoFaqItem[]): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': `${canonicalUrl}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

function buildCountryHubJsonLd(params: {
  canonicalUrl: string;
  title: string;
  description: string;
  code: string;
  countryName: string;
  portal?: (typeof CANONICAL_ACTIVE_COUNTRY_PORTALS)[string];
  programs: Array<(typeof CANONICAL_VERIFIED_SSR_PROGRAMS)[string]>;
  inLanguage?: string;
  canonicalBasePath?: string;
}): Record<string, unknown> {
  const { canonicalUrl, title, description, code, countryName, portal, programs, inLanguage = 'en', canonicalBasePath } = params;
  const isCountrySlugHub = Boolean(canonicalBasePath?.startsWith('/country/'));
  const isUsCountrySlugHub = canonicalBasePath === US_COUNTRY_HUB_PATH;
  const citations = portal
    ? Array.from(new Set([portal.primaryPortalUrl, portal.consularPortalUrl].filter(Boolean)))
    : [];
  const top30Faqs = !isCountrySlugHub
    ? buildTop30CountryFaqs({
        code,
        authorityName: portal?.authorityName,
        officialDomain: portal?.officialDomain,
        primaryPortalUrl: portal?.primaryPortalUrl,
        processingWindow: getCountryProcessingSummary(code),
      })
    : null;
  const faqs = isUsCountrySlugHub
    ? [...US_COUNTRY_FAQS]
    : top30Faqs ||
      getCountryAndCategoryFaqs({
        code,
        countryName,
        authorityName: portal?.authorityName,
        officialDomain: portal?.officialDomain,
        primaryPortalUrl: portal?.primaryPortalUrl,
        processingWindow: getCountryProcessingSummary(code),
      });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        inLanguage,
        dateModified: '2026-12-09',
        isPartOf: { '@id': 'https://www.visaapply.org/#website' },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: isCountrySlugHub
          ? [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
              { '@type': 'ListItem', position: 2, name: 'All Countries', item: 'https://www.visaapply.org/country' },
              { '@type': 'ListItem', position: 3, name: `${countryName} Visa Hub`, item: canonicalUrl },
            ]
          : [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
              { '@type': 'ListItem', position: 2, name: 'Global Immigration Hub', item: 'https://www.visaapply.org/immigration' },
              { '@type': 'ListItem', position: 3, name: `${countryName} Immigration Hub`, item: canonicalUrl },
            ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#collection`,
        name: `${countryName} Immigration & Visa Pathways (${code.toUpperCase()})`,
        description,
        url: canonicalUrl,
        inLanguage,
        dateModified: '2026-12-09',
        publisher: { '@id': 'https://www.visaapply.org/#organization' },
        ...(citations.length > 0 ? { citation: citations } : {}),
        ...(programs.length > 0
          ? {
              hasPart: programs.slice(0, 12).map((p) => ({
                '@type': 'WebPage',
                name: p.name,
                url: `https://www.visaapply.org${p.url}`,
              })),
            }
          : {}),
      },
      buildFaqPageSchemaNode(canonicalUrl, faqs),
    ],
  };
}

function buildVerifiedProgramJsonLd(params: {
  canonicalUrl: string;
  title: string;
  description: string;
  code: string;
  countryName: string;
  program: (typeof CANONICAL_VERIFIED_SSR_PROGRAMS)[string];
  portal?: (typeof CANONICAL_ACTIVE_COUNTRY_PORTALS)[string];
  inLanguage?: string;
}): Record<string, unknown> {
  const { canonicalUrl, title, description, code, countryName, program, portal, inLanguage = 'en' } = params;
  const catSlug = String(program.category || 'work').toLowerCase();
  const catLabel = CATEGORY_LABELS[catSlug] || `${catSlug.toUpperCase()} Visa`;
  const citations = Array.from(
    new Set([program.officialUrl, portal?.primaryPortalUrl, portal?.consularPortalUrl].filter(Boolean))
  );
  const faqs = getCountryAndCategoryFaqs({
    code,
    countryName,
    authorityName: portal?.authorityName,
    officialDomain: portal?.officialDomain,
    primaryPortalUrl: program.officialUrl || portal?.primaryPortalUrl,
    categoryKey: catSlug,
    categoryLabel: catLabel,
    programName: program.name,
    processingWindow: getCountryProcessingSummary(code),
  });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        inLanguage,
        dateModified: '2026-12-09',
        isPartOf: { '@id': 'https://www.visaapply.org/#website' },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
          { '@type': 'ListItem', position: 2, name: 'Global Immigration Hub', item: 'https://www.visaapply.org/immigration' },
          { '@type': 'ListItem', position: 3, name: `${countryName} Immigration Hub`, item: `https://www.visaapply.org/immigration/${code}` },
          { '@type': 'ListItem', position: 4, name: catLabel, item: `https://www.visaapply.org/immigration/${code}/${catSlug}` },
          { '@type': 'ListItem', position: 5, name: program.name, item: canonicalUrl },
        ],
      },
      {
        '@type': 'Article',
        '@id': `${canonicalUrl}#article`,
        headline: `${countryName} ${program.name} — Verified Official Pathway Guide`,
        description,
        inLanguage,
        mainEntityOfPage: canonicalUrl,
        dateModified: '2026-12-09',
        publisher: { '@id': 'https://www.visaapply.org/#organization' },
        author: { '@id': 'https://www.visaapply.org/#organization' },
        ...(citations.length > 0 ? { citation: citations } : {}),
      },
      buildFaqPageSchemaNode(canonicalUrl, faqs),
    ],
  };
}

const TOOL_SCHEMA_PATHS = new Set<string>([
  '/tools/visa-comparison',
  '/tools/cost-calculator',
  '/tools/funds-calculator',
  '/tools/timeline-planner',
  '/tools/document-checklist',
  '/tools/stay-calculator',
  '/tools/readiness-checker',
  '/tools/eligibility-checker',
  '/tools/family-planner',
  '/tools/source-verifier',
  '/tools/intelligence-hub',
  '/tools/visa-cover-letter-generator',
  '/tools/visa-photo-resizer-300-dpi',
  '/tools/schengen-bank-statement-calculator',
  '/tools/visa-form-autofill',
  '/tools/schengen-calculator',
  '/pet-travel',
  '/immigration-hub',
  '/photo-resizer',
  '/cover-letter-generator',
  '/bank-statement-guide',
  '/sop-generator',
  '/visa-map',
  '/multi-country-planner',
  '/embassy-slot-alert',
  '/visa-tracking',
  '/sponsorship-finder',
  '/scholarship-finder',
]);

const COLLECTION_SCHEMA_PATHS = new Set<string>([
  '/country',
  '/immigration',
  '/routes',
  '/blogs',
  '/verification',
  '/sitemap',
  '/golden-visa',
  '/work-permit-guide',
  '/student-visa-university',
]);

function buildStaticRouteJsonLd(params: {
  cleanPath: string;
  canonicalUrl: string;
  title: string;
  description: string;
  breadcrumbName: string;
  inLanguage?: string;
  noindex?: boolean;
}): Record<string, unknown> {
  const { cleanPath, canonicalUrl, title, description, breadcrumbName, inLanguage = 'en', noindex = false } = params;
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      inLanguage,
      dateModified: '2026-12-28',
      isPartOf: { '@id': 'https://www.visaapply.org/#website' },
    },
  ];

  if (!noindex && cleanPath === '/') {
    graph.push(buildFaqPageSchemaNode(canonicalUrl, [...HOMEPAGE_FAQS]));
  } else if (!noindex && cleanPath !== '/') {
    const breadcrumbItems: Array<Record<string, unknown>> = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
    ];
    if (cleanPath.startsWith('/tools/')) {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: 'Free Visa Planning Tools',
        item: 'https://www.visaapply.org/tools/intelligence-hub',
      });
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 3,
        name: breadcrumbName,
        item: canonicalUrl,
      });
    } else {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: breadcrumbName,
        item: canonicalUrl,
      });
    }
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbItems,
    });
  }

  if (!noindex && TOOL_SCHEMA_PATHS.has(cleanPath)) {
    const isAutofillRoute = cleanPath === VISA_AUTOFILL_ROUTE_PATH;
    graph.push({
      '@type': isAutofillRoute ? 'SoftwareApplication' : 'WebApplication',
      '@id': `${canonicalUrl}#webapp`,
      name: isAutofillRoute ? VISA_AUTOFILL_TITLE : breadcrumbName,
      description,
      url: canonicalUrl,
      inLanguage,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Web Browser',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      publisher: { '@id': 'https://www.visaapply.org/#organization' },
    });
    if (isAutofillRoute) {
      graph.push(buildFaqPageSchemaNode(canonicalUrl, [...VISA_AUTOFILL_FAQS]));
    } else if (cleanPath === PET_TRAVEL_ROUTE_PATH) {
      graph.push(buildFaqPageSchemaNode(canonicalUrl, [...PET_TRAVEL_FAQS]));
    } else if (cleanPath === SCHENGEN_CALC_ROUTE_PATH) {
      graph.push(buildFaqPageSchemaNode(canonicalUrl, [...SCHENGEN_CALC_FAQS]));
    }
  } else if (!noindex && COLLECTION_SCHEMA_PATHS.has(cleanPath)) {
    graph.push({
      '@type': 'CollectionPage',
      '@id': `${canonicalUrl}#collection`,
      name: breadcrumbName,
      description,
      url: canonicalUrl,
      inLanguage,
      dateModified: '2026-12-28',
      publisher: { '@id': 'https://www.visaapply.org/#organization' },
    });
  } else if (!noindex && cleanPath === INTAKES_2027_ROUTE_PATH) {
    graph.push(buildFaqPageSchemaNode(canonicalUrl, [...INTAKES_2027_FAQS]));
  } else if (!noindex && cleanPath === CUSTOMS_DUTY_ROUTE_PATH) {
    graph.push(buildFaqPageSchemaNode(canonicalUrl, [...CUSTOMS_DUTY_FAQS]));
  } else if (!noindex && cleanPath === IDP_ROUTE_PATH) {
    graph.push(buildFaqPageSchemaNode(canonicalUrl, [...IDP_FAQS]));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

const FLAGSHIP_HUB_CODES = [
  'us', 'gb', 'ca', 'au', 'de', 'fr', 'nl', 'ie', 'ch', 'es',
  'pt', 'it', 'ae', 'sg', 'jp', 'kr', 'nz', 'in', 'th', 'br',
] as const;

function buildActiveCountryHubDirectoryLinksHtml(
  excludeCode?: string,
  options: { fullDirectory?: boolean } = {}
): string {
  const sourceCodes = options.fullDirectory
    ? CANONICAL_ACTIVE_COUNTRY_CODES_14
    : FLAGSHIP_HUB_CODES.filter((c) => CANONICAL_ACTIVE_COUNTRY_SET.has(c));

  return sourceCodes
    .filter((c) => c !== excludeCode)
    .map((code) => {
      const name = ISO2_COUNTRY_NAMES[code] || code.toUpperCase();
      return `<li><a href="/immigration/${code}">${escapeHtml(name)} (${escapeHtml(code.toUpperCase())}) Official Immigration Hub</a></li>`;
    })
    .join('\n');
}

function buildVerifiedBilateralDirectoryLinksHtml(
  options: { countryCode?: string; includeAll?: boolean } = {}
): string {
  if (options.includeAll) {
    return Object.values(CANONICAL_BILATERAL_ROUTE_OVERRIDES)
      .map((item) => {
        const fromName = ISO2_COUNTRY_NAMES[item.originIso] || item.originIso.toUpperCase();
        const toName = ISO2_COUNTRY_NAMES[item.destinationIso] || item.destinationIso.toUpperCase();
        const label = `${toName} Visa for ${fromName} Citizens (${item.originIso.toUpperCase()} to ${item.destinationIso.toUpperCase()})`;
        return `<li><a href="/${escapeHtml(item.corridorKey)}">${escapeHtml(label)}</a></li>`;
      })
      .join('\n');
  }

  if (options.countryCode) {
    const code = options.countryCode.toLowerCase();
    const matching = Object.values(CANONICAL_BILATERAL_ROUTE_OVERRIDES).filter(
      (item) => item.originIso === code || item.destinationIso === code
    );
    if (matching.length > 0) {
      return matching
        .map((item) => {
          const fromName = ISO2_COUNTRY_NAMES[item.originIso] || item.originIso.toUpperCase();
          const toName = ISO2_COUNTRY_NAMES[item.destinationIso] || item.destinationIso.toUpperCase();
          const label = `${toName} Visa for ${fromName} Citizens (${item.originIso.toUpperCase()} to ${item.destinationIso.toUpperCase()})`;
          return `<li><a href="/${escapeHtml(item.corridorKey)}">${escapeHtml(label)}</a></li>`;
        })
        .join('\n');
    }
  }

  return VERIFIED_BILATERAL_ROUTE_LINKS.map(
    (item) => `<li><a href="${item.href}">${escapeHtml(item.label)}</a></li>`
  ).join('\n');
}

function buildPublishedEditorialJsonLd(params: {
  canonicalUrl: string;
  title: string;
  description: string;
  editorial: CanonicalPublishedEditorialMeta;
  inLanguage?: string;
}): Record<string, unknown> {
  const { canonicalUrl, title, description, editorial, inLanguage = 'en' } = params;
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      inLanguage,
      datePublished: editorial.publicationDate,
      dateModified: editorial.updatedDate,
      isPartOf: { '@id': 'https://www.visaapply.org/#website' },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Verified Editorial Visa Guides',
          item: 'https://www.visaapply.org/blogs',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: editorial.title,
          item: canonicalUrl,
        },
      ],
    },
    {
      '@type': 'Article',
      '@id': `${canonicalUrl}#article`,
      headline: editorial.title,
      description,
      inLanguage,
      datePublished: editorial.publicationDate,
      dateModified: editorial.updatedDate,
      mainEntityOfPage: canonicalUrl,
      publisher: { '@id': 'https://www.visaapply.org/#organization' },
      author: { '@id': 'https://www.visaapply.org/#organization' },
      citation: editorial.officialReferences,
    },
  ];

  if (Array.isArray(editorial.faqs) && editorial.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: editorial.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function buildPublishedEditorialSsrHtml(params: {
  cleanPath: string;
  canonicalUrl: string;
  editorial: CanonicalPublishedEditorialMeta;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  metrics: ReturnType<typeof getDeterministicCorridorMetrics> | null;
}): string {
  const { editorial, fromCode, fromName, toCode, toName, metrics } = params;
  const isGlobalGuide = fromCode === 'global' || toCode === 'global';
  const refsHtml = editorial.officialReferences
    .map(
      (url) =>
        `<li><a href="${escapeHtml(url)}" rel="noopener noreferrer">${escapeHtml(url)}</a></li>`
    )
    .join('\n');
  const pointsHtml = editorial.summaryPoints
    .map((pt) => `<li>${escapeHtml(pt)}</li>`)
    .join('\n');
  const faqsHtml =
    Array.isArray(editorial.faqs) && editorial.faqs.length > 0
      ? editorial.faqs
          .map(
            (faq) => `<div style="margin-bottom:12px;">
      <h3 style="font-size:16px;font-weight:700;margin:0 0 4px 0;">${escapeHtml(faq.question)}</h3>
      <p style="margin:0;color:#334155;">${escapeHtml(faq.answer)}</p>
    </div>`
          )
          .join('\n')
      : metrics
        ? `<div style="margin-bottom:12px;">
      <h3 style="font-size:16px;font-weight:700;margin:0 0 4px 0;">Do ${escapeHtml(fromName)} citizens need a visa for ${escapeHtml(toName)} in 2026?</h3>
      <p style="margin:0;color:#334155;">For ${escapeHtml(fromName)} passport holders traveling to ${escapeHtml(toName)}, the current regime is: ${escapeHtml(metrics.entryRegime)}.</p>
    </div>
    <div>
      <h3 style="font-size:16px;font-weight:700;margin:0 0 4px 0;">How long does ${escapeHtml(toName)} visa processing take from ${escapeHtml(fromName)}?</h3>
      <p style="margin:0;color:#334155;">Standard processing time is ${escapeHtml(metrics.processingWindow)}. Official fee guidance: ${escapeHtml(metrics.standardFeeUsd)}.</p>
    </div>`
        : '';

  const scopeLabel = isGlobalGuide
    ? 'Evergreen Global Policy Guide'
    : `Corridor ${fromCode.toUpperCase()} &rarr; ${toCode.toUpperCase()}`;

  return `<main class="ssr-editorial-guide" data-published-editorial="true" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;color:#475569;">
    <a href="/">Home</a> &rsaquo;
    <a href="/blogs">Verified Editorial Visa Guides</a> &rsaquo;
    <span>${escapeHtml(editorial.title)}</span>
  </nav>

  <header style="border-bottom:1px solid #e2e8f0;padding-bottom:20px;margin-bottom:24px;">
    <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#047857;margin:0 0 8px 0;">
      Published Editorial Guide • Verified Sovereign References • ${scopeLabel}
    </p>
    <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;color:#0f172a;">${escapeHtml(editorial.title)}</h1>
    <p style="font-size:16px;color:#334155;margin:0 0 8px 0;">${escapeHtml(editorial.description)}</p>
    <p style="font-size:12px;color:#475569;margin:0;">Last Verified: ${escapeHtml(editorial.updatedDate)} • Independent Information Portal: VisaApply.org is not affiliated with any government, embassy, or VFS Global.</p>
  </header>

  <section aria-label="Verified Editorial Highlights" style="margin-bottom:28px;">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 12px 0;">1. Key Statutory Requirements &amp; Fee Summary</h2>
    <ul style="padding-left:20px;margin:0;color:#334155;">
      ${pointsHtml}
    </ul>
  </section>

  <section aria-label="Official Sovereign Government References" style="margin-bottom:28px;">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 12px 0;">2. Primary Official Government Portals</h2>
    <ul style="padding-left:20px;margin:0;color:#1e40af;">
      ${refsHtml}
    </ul>
  </section>
  ${editorial.slug === 'schengen-90-180-ees-etias-guide' ? `<aside aria-label="Interactive Schengen 90/180-Day Calculator" data-schengen-calc-promo="true" style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:16px 18px;margin:0 0 24px 0;">
    <h2 style="font-size:17px;font-weight:800;margin:0 0 6px 0;color:#0f172a;">Calculate Your Schengen 90/180-Day Balance</h2>
    <p style="font-size:14px;color:#334155;margin:0 0 8px 0;">Enter past entry and exit dates to check days used, days remaining, overstay warnings, and your next legal entry date using DST-safe UTC math.</p>
    <a href="/tools/schengen-calculator" style="color:#0B3D91;font-weight:700;">Open Schengen 90/180-Day Rolling Calculator &rarr;</a>
  </aside>` : ''}

  <section aria-label="Frequently Asked Questions" style="margin-bottom:28px;">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 12px 0;">3. Frequently Asked Questions (${isGlobalGuide ? 'Official Rules' : `${escapeHtml(fromName)} &rarr; ${escapeHtml(toName)}`})</h2>
    ${faqsHtml}
  </section>

  <nav aria-label="Verified Immigration Hubs and Routes" style="border-top:1px solid #e2e8f0;padding-top:20px;margin-top:24px;">
    <h2 style="font-size:18px;font-weight:700;margin:0 0 12px 0;">Explore Verified Immigration Hubs &amp; Bilateral Guides</h2>
    <ul style="margin:0 0 20px 0;padding-left:20px;">
      ${!isGlobalGuide && CANONICAL_ACTIVE_COUNTRY_SET.has(toCode) ? `<li><a href="/immigration/${toCode}">${escapeHtml(toName)} Official Immigration Hub</a></li>` : ''}
      ${!isGlobalGuide && CANONICAL_ACTIVE_COUNTRY_SET.has(fromCode) ? `<li><a href="/immigration/${fromCode}">${escapeHtml(fromName)} Official Immigration Hub</a></li>` : ''}
      <li><a href="/immigration">Global Immigration Hub (${CANONICAL_ACTIVE_COUNTRY_CODES_14.length} Verified Countries)</a></li>
      ${buildVerifiedBilateralDirectoryLinksHtml()}
    </ul>
  </nav>
</main>`;
}

function buildBilateralSsrHtml(params: {
  cleanPath: string;
  canonicalUrl: string;
  heading: string;
  subheading: string;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  categorySlug?: string;
  categoryLabel?: string;
  visaSubtypeName?: string;
  metrics: ReturnType<typeof getDeterministicCorridorMetrics>;
  isVerifiedRoute?: boolean;
  scopeNote?: string;
}): string {
  const {
    heading,
    subheading,
    fromCode,
    fromName,
    toCode,
    toName,
    categorySlug,
    categoryLabel,
    visaSubtypeName,
    metrics,
    isVerifiedRoute = false,
  } = params;

  const verifiedDestinationHubLinks = buildActiveCountryHubDirectoryLinksHtml();
  const verifiedBilateralLinks = buildVerifiedBilateralDirectoryLinksHtml();

  const faqSectionHtml = isVerifiedRoute
    ? `  <section aria-label="Frequently Asked Questions" style="margin-bottom:28px;">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 12px 0;">3. Frequently Asked Questions (${escapeHtml(fromName)} &rarr; ${escapeHtml(toName)})</h2>
    <div style="margin-bottom:12px;">
      <h3 style="font-size:16px;font-weight:700;margin:0 0 4px 0;">Do ${escapeHtml(fromName)} citizens need a visa for ${escapeHtml(toName)} in 2026?</h3>
      <p style="margin:0;color:#334155;">For ${escapeHtml(fromName)} passport holders traveling to ${escapeHtml(toName)}, the current regime is: ${escapeHtml(metrics.entryRegime)}. Always verify your specific travel purpose before departure.</p>
    </div>
    <div style="margin-bottom:12px;">
      <h3 style="font-size:16px;font-weight:700;margin:0 0 4px 0;">How long does ${escapeHtml(toName)} visa processing take from ${escapeHtml(fromName)}?</h3>
      <p style="margin:0;color:#334155;">Standard processing time is ${escapeHtml(metrics.processingWindow)} from biometric completion or online submission.</p>
    </div>
    <div>
      <h3 style="font-size:16px;font-weight:700;margin:0 0 4px 0;">Can ${escapeHtml(fromName)} citizens apply for work or permanent residency in ${escapeHtml(toName)}?</h3>
      <p style="margin:0;color:#334155;">Work permits, skilled migration, student visas, family sponsorship, and permanent residency pathways are subject to ${escapeHtml(toName)} statutory eligibility criteria and official consular approval.</p>
    </div>
  </section>`
    : `  <section aria-label="Verification Status Disclosure" style="margin-bottom:28px;padding:16px;background:#fffbeb;border:1px solid #f59e0b;border-radius:12px;">
    <h2 style="font-size:18px;font-weight:700;margin:0 0 8px 0;color:#92400e;">2. Bilateral Verification Status: Awaiting Primary Official Source Verification</h2>
    <p style="margin:0;color:#78350f;font-size:14px;">This bilateral corridor (${escapeHtml(fromName)} to ${escapeHtml(toName)}) does not yet have a published route override in the VisaApply.org canonical static catalog. No unverified consular fees, processing durations, or visa-free claims are fabricated. Please verify current entry rules directly with the official diplomatic mission of ${escapeHtml(toName)}.</p>
  </section>`;

  return `<main class="ssr-bilateral-guide" data-verified-route="${isVerifiedRoute ? 'true' : 'false'}" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;color:#475569;">
    <a href="/">Home</a> &rsaquo;
    <a href="/routes">All Bilateral Visa Routes</a> &rsaquo;
    <span>${escapeHtml(fromName)} to ${escapeHtml(toName)} Visa</span>
    ${categorySlug ? `&rsaquo; <span>${escapeHtml(toName)} ${escapeHtml(categorySlug.toUpperCase())} Visa</span>` : ''}
    ${visaSubtypeName ? `&rsaquo; <span>${escapeHtml(visaSubtypeName)}</span>` : ''}
  </nav>

  <header style="border-bottom:1px solid #e2e8f0;padding-bottom:20px;margin-bottom:24px;">
    <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${isVerifiedRoute ? '#047857' : '#b45309'};margin:0 0 8px 0;">
      ${isVerifiedRoute ? 'Verified Bilateral Route Override' : 'Corridor Overview • Awaiting Bilateral Verification'} • ${escapeHtml(fromCode.toUpperCase())} &rarr; ${escapeHtml(toCode.toUpperCase())}
    </p>
    <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;color:#0f172a;">${escapeHtml(heading)}</h1>
    <p style="font-size:16px;color:#334155;margin:0 0 8px 0;">${escapeHtml(subheading)}</p>
    <p style="font-size:12px;color:#475569;margin:0;">Disclaimer: VisaApply.org is an independent informational portal and is not affiliated with any government, embassy, or VFS Global.</p>
  </header>

  <section aria-label="Key Visa Specifications" style="margin-bottom:28px;">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 12px 0;">1. ${escapeHtml(toName)} Entry &amp; Visa Summary for ${escapeHtml(fromName)} Citizens</h2>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:14px;">
      <tbody>
        <tr style="border-bottom:1px solid #e2e8f0;">
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;width:35%;">Origin Nationality</th>
          <td style="padding:10px 12px;">${escapeHtml(fromName)} (${escapeHtml(fromCode.toUpperCase())}) Passport Holders</td>
        </tr>
        <tr style="border-bottom:1px solid #e2e8f0;">
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;">Destination Jurisdiction</th>
          <td style="padding:10px 12px;">${escapeHtml(toName)} (${escapeHtml(toCode.toUpperCase())})</td>
        </tr>
        ${categoryLabel ? `<tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:10px 12px;background:#f8fafc;">Pathway / Category</th><td style="padding:10px 12px;">${escapeHtml(categoryLabel)}</td></tr>` : ''}
        <tr style="border-bottom:1px solid #e2e8f0;">
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;">2026 Entry &amp; Visa Regime</th>
          <td style="padding:10px 12px;font-weight:600;">${escapeHtml(metrics.entryRegime)}</td>
        </tr>
        <tr style="border-bottom:1px solid #e2e8f0;">
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;">Standard Processing Time</th>
          <td style="padding:10px 12px;">${escapeHtml(metrics.processingWindow)}</td>
        </tr>
        <tr style="border-bottom:1px solid #e2e8f0;">
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;">Visa Fee</th>
          <td style="padding:10px 12px;">${escapeHtml(metrics.standardFeeUsd)}</td>
        </tr>
        <tr style="border-bottom:1px solid #e2e8f0;">
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;">Official Portal Link</th>
          <td style="padding:10px 12px;">${metrics.officialSourceUrl ? `<a href="${escapeHtml(metrics.officialSourceUrl)}" rel="noopener noreferrer">${escapeHtml(metrics.officialSourceUrl)}</a>` : `Verify on Official ${escapeHtml(toName)} Portal`}</td>
        </tr>
        <tr style="border-bottom:1px solid #e2e8f0;">
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;">Proof of Funds</th>
          <td style="padding:10px 12px;">Verify financial sufficiency requirements on the official ${escapeHtml(toName)} consular portal</td>
        </tr>
        <tr style="border-bottom:1px solid #e2e8f0;">
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;">Validity</th>
          <td style="padding:10px 12px;">Varies by visa subclass and consular authorization</td>
        </tr>
        <tr style="border-bottom:1px solid #e2e8f0;">
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;">Stay Duration</th>
          <td style="padding:10px 12px;">${escapeHtml(metrics.stayDuration)}</td>
        </tr>
        <tr>
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;">Passport Validity Rule</th>
          <td style="padding:10px 12px;">${escapeHtml(metrics.passportValidity)}</td>
        </tr>
      </tbody>
    </table>
  </section>

${faqSectionHtml}

  <nav aria-label="Verified Immigration Hubs and Corridors" style="border-top:1px solid #e2e8f0;padding-top:20px;margin-top:24px;">
    <h2 style="font-size:18px;font-weight:700;margin:0 0 12px 0;">Explore Verified Bilateral Visa Routes</h2>
    <ul style="margin:0 0 20px 0;padding-left:20px;">
      ${verifiedBilateralLinks}
    </ul>

    <h3 style="font-size:16px;font-weight:700;margin:0 0 8px 0;">Verified Active Country Immigration Hubs (${CANONICAL_ACTIVE_COUNTRY_CODES_14.length} Countries)</h3>
    <ul style="margin:0 0 20px 0;padding-left:20px;">
      ${verifiedDestinationHubLinks}
    </ul>

    <p style="font-size:13px;color:#475569;">
      <a href="/routes">Browse All Bilateral Visa Routes</a> •
      <a href="/sitemap">Complete HTML Sitemap</a> •
      <a href="/tools/document-checklist">Visa Document Checklist Builder</a> •
      <a href="/tools/visa-comparison">Visa Comparison Tool</a> •
      <a href="/immigration">Global Immigration Hub (${CANONICAL_ACTIVE_COUNTRY_CODES_14.length} Countries)</a>
    </p>
  </nav>
</main>`;
}

const COUNTRY_CATEGORY_SUBPATHS: ReadonlyArray<{ slug: string; label: string }> = [
  { slug: 'work', label: 'Work Visas & Employment Permits' },
  { slug: 'student', label: 'Student & Study Visas' },
  { slug: 'tourist', label: 'Tourist & Short-Stay Visitor Visas' },
  { slug: 'business', label: 'Business, Startup & Investor Visas' },
  { slug: 'family', label: 'Family Reunification & Dependent Visas' },
  { slug: 'pr', label: 'Permanent Residency & Long-Term Settlement' },
];

function buildEditorialGuideLinksHtml(): string {
  return Object.values(CANONICAL_PUBLISHED_EDITORIAL_GUIDES)
    .map((g) => `<li><a href="/${escapeHtml(g.slug)}">${escapeHtml(g.title)}</a></li>`)
    .join('\n');
}

function buildPortalSnapshotSsrHtml(params: {
  code: string;
  countryName: string;
  portal?: (typeof CANONICAL_ACTIVE_COUNTRY_PORTALS)[string];
  categoryKey?: string;
  categoryLabel?: string;
  overrideOfficialUrl?: string;
}): string {
  const { code, countryName, portal, categoryKey, categoryLabel, overrideOfficialUrl } = params;
  const primaryUrl = overrideOfficialUrl || portal?.primaryPortalUrl || '';
  const consularUrl = portal?.consularPortalUrl || '';
  const processingWindow = getCountryProcessingSummary(code);
  const corridorSpec = TOP_CORRIDORS_20.find((c) => c.toCode.toLowerCase() === code.toLowerCase()) || null;
  const visaFeeText =
    corridorSpec?.visaFee ||
    `Verify statutory government fees on ${portal?.officialDomain || 'the official government portal'} ($0 VisaApply service fee)`;
  const proofOfFundsText =
    corridorSpec?.proofOfFunds ||
    `Demonstrate sufficient funds and home ties per ${portal?.officialDomain || `${countryName} official portal`} category guidelines`;
  const validityText =
    corridorSpec?.validity ||
    `Varies by visa category and passport expiry`;
  const stayDurationText =
    corridorSpec?.stayDuration ||
    `Set by ${countryName} immigration/border authorization per visa subclass`;
  const checklistItems = getCoreDocumentChecklist(categoryKey)
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('\n');

  return `<section aria-label="Official Government Portal and Processing Snapshot" style="border:1px solid #bfdbfe;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <p data-live-freshness="true" style="display:inline-block;font-size:12px;font-weight:700;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;padding:4px 10px;border-radius:6px;margin:0 0 10px 0;">
      Last Verified: 2026-12-16 &bull; Typical Window: ${escapeHtml(corridorSpec?.processingTime || processingWindow)}
    </p>
    <h2 style="font-size:18px;font-weight:800;margin:0 0 10px 0;color:#0f172a;">2026 Quick Visa Snapshot (${escapeHtml(countryName)}${categoryLabel ? ` — ${escapeHtml(categoryLabel)}` : ''})</h2>
    <p style="font-size:14px;margin:0 0 8px 0;"><strong>Issuing Authority:</strong> ${escapeHtml(portal?.authorityName || `${countryName} Official Immigration Authority`)}${portal?.officialDomain ? ` (${escapeHtml(portal.officialDomain)})` : ''}</p>
    <table aria-label="2026 Quick Visa Snapshot Table" style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:14px;background:#fff;margin:0 0 14px 0;">
      <tbody>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:8px 12px;background:#f8fafc;width:30%;">Official Portal Link</th><td style="padding:8px 12px;">${primaryUrl ? `<a href="${escapeHtml(primaryUrl)}" rel="noopener noreferrer">${escapeHtml(primaryUrl)}</a>${consularUrl && consularUrl !== primaryUrl ? ` • <a href="${escapeHtml(consularUrl)}" rel="noopener noreferrer">Consular Portal</a>` : ''}` : 'Verify on Official Sovereign Portal'}</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:8px 12px;background:#f8fafc;">Visa Fee</th><td style="padding:8px 12px;">${escapeHtml(visaFeeText)}</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:8px 12px;background:#f8fafc;">Processing Time</th><td style="padding:8px 12px;">${escapeHtml(corridorSpec?.processingTime || processingWindow)} <em>(typical range; confirm live wait times on the official portal)</em></td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:8px 12px;background:#f8fafc;">Proof of Funds</th><td style="padding:8px 12px;">${escapeHtml(proofOfFundsText)}</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><th style="text-align:left;padding:8px 12px;background:#f8fafc;">Validity</th><td style="padding:8px 12px;">${escapeHtml(validityText)}</td></tr>
        <tr><th style="text-align:left;padding:8px 12px;background:#f8fafc;">Stay Duration</th><td style="padding:8px 12px;">${escapeHtml(stayDurationText)}</td></tr>
      </tbody>
    </table>
    <h3 style="font-size:15px;font-weight:700;margin:0 0 6px 0;color:#1e293b;">Core Required Documents Checklist</h3>
    <ul style="padding-left:20px;margin:0 0 12px 0;font-size:14px;color:#334155;">${checklistItems}</ul>
    <div data-pre-departure-essentials="true" style="border-top:1px solid #cbd5e1;padding-top:10px;font-size:13px;color:#334155;">
      <strong>Pre-Departure Essentials:</strong>
      <a href="/travel-insurance-compare">Travel Medical Insurance</a> &bull;
      <a href="/forex-card-compare">Zero-Markup Forex Cards</a> &bull;
      <a href="/esim-249">Travel eSIM (249 Countries)</a>
    </div>
  </section>`;
}

function buildNeighboringCountriesSsrHtml(code: string, countryName: string): string {
  const neighbors = getNeighboringActiveCountries(code, 8);
  if (neighbors.length === 0) return '';
  const items = neighbors
    .map((n) => `<li><a href="/immigration/${escapeHtml(n.code)}">${escapeHtml(n.name)} Official Visa Portal (${escapeHtml(n.code.toUpperCase())})</a></li>`)
    .join('\n');
  return `<section aria-label="Neighboring Verified Countries">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Neighboring Verified Countries Near ${escapeHtml(countryName)}</h2>
    <ul style="padding-left:20px;margin:0 0 24px 0;">${items}</ul>
  </section>`;
}

function buildRelatedCountryVisaGuidesSsrHtml(code: string, countryName: string): string {
  const related = getRelatedCountryGuides(code, 6);
  if (related.length === 0) return '';
  const items = related
    .map(
      (r) =>
        `<li><a href="/country/${escapeHtml(r.slug)}">${escapeHtml(r.name)} Official Visa Portal (${escapeHtml(r.code.toUpperCase())})</a></li>`
    )
    .join('\n');
  return `<section aria-label="Related Country Visa Guides">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Related Country Visa Guides</h2>
    <p style="font-size:13px;color:#475569;margin:0 0 8px 0;">Explore verified official visa portals for 6 neighboring and popular destinations near ${escapeHtml(countryName)}:</p>
    <ul style="padding-left:20px;margin:0 0 24px 0;">${items}</ul>
  </section>`;
}

function buildFaqSectionSsrHtml(heading: string, faqs: CountrySeoFaqItem[]): string {
  const faqItemsHtml = faqs
    .map(
      (faq) => `<div style="margin-bottom:14px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
      <h3 style="font-size:15px;font-weight:700;margin:0 0 6px 0;color:#0f172a;">${escapeHtml(faq.question)}</h3>
      <p style="font-size:14px;margin:0;color:#334155;">${escapeHtml(faq.answer)}</p>
    </div>`
    )
    .join('\n');

  return `<section aria-label="Frequently Asked Questions" style="margin:24px 0;">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 12px 0;">${escapeHtml(heading)}</h2>
    ${faqItemsHtml}
  </section>`;
}

function buildCountryHubSsrHtml(params: {
  cleanPath: string;
  canonicalUrl: string;
  code: string;
  countryName: string;
  portal?: (typeof CANONICAL_ACTIVE_COUNTRY_PORTALS)[string];
  canonicalBasePath?: string;
}): string {
  const { code, countryName, portal, canonicalBasePath } = params;
  const hubBasePath = canonicalBasePath || `/immigration/${code}`;
  const verifiedProgramsForCountry = Object.values(CANONICAL_VERIFIED_SSR_PROGRAMS)
    .filter((p) => p.code === code && p.sourceType === 'STATIC_CATALOG')
    .map(
      (p) =>
        `<li><a href="${escapeHtml(p.url)}">${escapeHtml(p.name)} (${escapeHtml(p.id)})</a> — <a href="${escapeHtml(p.officialUrl)}" rel="noopener noreferrer">Official Government Source</a></li>`
    )
    .join('\n');

  const categorySubLinksHtml = COUNTRY_CATEGORY_SUBPATHS.map(
    (cat) =>
      `<li><a href="${escapeHtml(hubBasePath)}/${escapeHtml(cat.slug)}">${escapeHtml(countryName)} ${escapeHtml(cat.label)}</a></li>`
  ).join('\n');

  const otherActiveHubs = buildActiveCountryHubDirectoryLinksHtml(code);
  const verifiedBilateralLinks = buildVerifiedBilateralDirectoryLinksHtml({ countryCode: code });
  const isCountryStudyRoute = /\/immigration\/[a-z]{2,3}\/(?:study|student)\/?$/i.test(params.cleanPath);
  const studyCountrySlug = countryName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const studyCompanionHtml = isCountryStudyRoute
    ? `<aside aria-label="StudyAbroadFinder.com Companion Resource" style="border:1px solid #c7d2fe;background:#eef2ff;border-radius:12px;padding:16px;margin:0 0 24px 0;">
    <h2 style="font-size:18px;font-weight:700;margin:0 0 6px 0;">Compare Universities, Tuition &amp; Scholarships in ${escapeHtml(countryName)}</h2>
    <p style="font-size:14px;color:#334155;margin:0 0 8px 0;">Planning to study in ${escapeHtml(countryName)}? Compare accredited universities, annual tuition ranges, and international scholarships on our companion education directory.</p>
    <a href="https://www.studyabroadfinder.com/study-in-${escapeHtml(studyCountrySlug)}" target="_blank" rel="noopener">Compare ${escapeHtml(countryName)} Universities &amp; Scholarships on StudyAbroadFinder.com &rarr;</a>
  </aside>`
    : '';

  const isCountrySlugHub = Boolean(canonicalBasePath?.startsWith('/country/'));
  const isUsCountrySlugHub = canonicalBasePath === US_COUNTRY_HUB_PATH;
  const snapshotHtml = buildPortalSnapshotSsrHtml({ code, countryName, portal });
  const neighborLinksHtml = isCountrySlugHub
    ? buildRelatedCountryVisaGuidesSsrHtml(code, countryName)
    : buildNeighboringCountriesSsrHtml(code, countryName);
  const top30Entry = !isCountrySlugHub ? getTop30CountryFaqEntry(code) : null;
  const top30Faqs = top30Entry
    ? buildTop30CountryFaqs({
        code,
        authorityName: portal?.authorityName,
        officialDomain: portal?.officialDomain,
        primaryPortalUrl: portal?.primaryPortalUrl,
        processingWindow: getCountryProcessingSummary(code),
      })
    : null;
  const faqs = isUsCountrySlugHub
    ? [...US_COUNTRY_FAQS]
    : top30Faqs ||
      getCountryAndCategoryFaqs({
        code,
        countryName,
        authorityName: portal?.authorityName,
        officialDomain: portal?.officialDomain,
        primaryPortalUrl: portal?.primaryPortalUrl,
        processingWindow: getCountryProcessingSummary(code),
      });
  const top30FaqMetaHtml = top30Entry
    ? `<p data-top30-hinglish-intent="true" style="font-size:13px;color:#475569;margin:0 0 12px 0;"><strong>Popular searches:</strong> ${escapeHtml(top30Entry.hinglishKeywords.join(' · '))}${portal?.primaryPortalUrl ? ` — <a href="${escapeHtml(portal.primaryPortalUrl)}" target="_blank" rel="noopener noreferrer">Official ${escapeHtml(top30Entry.countryName)} Portal</a>` : ''}</p>`
    : '';
  const faqHeading = isUsCountrySlugHub
    ? US_COUNTRY_FAQ_HEADING
    : `Frequently Asked Questions — ${top30Entry ? top30Entry.countryName : countryName} Official Visa Portals`;
  const faqItemsHtml = faqs
    .map(
      (faq) => `<div style="margin-bottom:14px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
      <h3 style="font-size:15px;font-weight:700;margin:0 0 6px 0;color:#0f172a;">${escapeHtml(faq.question)}</h3>
      <p style="font-size:14px;margin:0;color:#334155;">${escapeHtml(faq.answer)}</p>
    </div>`
    )
    .join('\n');
  const faqHtml = `<section aria-label="Frequently Asked Questions" style="margin:24px 0;">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 8px 0;">${escapeHtml(faqHeading)}</h2>
    ${top30FaqMetaHtml}
    ${faqItemsHtml}
  </section>`;
  const quickAnswerText = isUsCountrySlugHub
    ? US_COUNTRY_QUICK_ANSWER_TEXT
    : getCountryQuickAnswerText({
        code,
        countryName,
        authorityName: portal?.authorityName,
        officialDomain: portal?.officialDomain,
        primaryPortalUrl: portal?.primaryPortalUrl,
        processingWindow: getCountryProcessingSummary(code),
      });
  const usQuickAnswerHtml = `<aside aria-label="Quick Answer" data-country-quick-answer="true" style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:14px 18px;margin:0 0 18px 0;font-size:15px;color:#0f172a;line-height:1.6;">
    <p style="margin:0;">${escapeHtml(quickAnswerText)}</p>
  </aside>`;

  const petRule = getPetImportRuleByIso2(code);
  const petTravelCardHtml = petRule
    ? `<aside aria-label="Relocating with a Pet to ${escapeHtml(countryName)}" data-pet-travel-country-card="true" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:14px 18px;margin:0 0 20px 0;">
    <h2 style="font-size:16px;font-weight:700;margin:0 0 4px 0;">Relocating with a Pet?</h2>
    <p style="font-size:14px;color:#334155;margin:0 0 8px 0;"><strong>${escapeHtml(petRule.riskProfile)}</strong> &bull; Quarantine: ${escapeHtml(petRule.quarantineSummary)}. Official source: <a href="${escapeHtml(petRule.officialPortalUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(petRule.officialAuthorityName)}</a>.</p>
    <a href="/pet-travel">Open Pet Travel &amp; RNATT Timeline Calculator &rarr;</a>
  </aside>`
    : '';

  return `<main class="ssr-active-country" data-active-country="true" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;">
    ${
      isCountrySlugHub
        ? `<a href="/">Home</a> &rsaquo; <a href="/country">All Countries</a> &rsaquo; <span>${escapeHtml(countryName)} Visa Hub</span>`
        : `<a href="/">Home</a> &rsaquo; <a href="/immigration">Global Immigration Hub</a> &rsaquo; <span>${escapeHtml(countryName)} Immigration Hub</span>`
    }
  </nav>
  <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#047857;margin:0 0 8px 0;">
    Verified Active Country Record • Tier-1 Sovereign Government Sources (${escapeHtml(code.toUpperCase())})
  </p>
  <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;">${escapeHtml(countryName)} Official Visa Portal &amp; Immigration Guide (2026)</h1>
  ${usQuickAnswerHtml}
  <p style="font-size:16px;color:#334155;margin:0 0 12px 0;">
    Verified 2026 immigration pathway directory for ${escapeHtml(countryName)} (${escapeHtml(code.toUpperCase())}).${portal ? ` Official Immigration Authority: ${escapeHtml(portal.authorityName)} (${escapeHtml(portal.officialDomain)}).` : ''}
  </p>
  <p style="font-size:12px;color:#475569;margin:0 0 18px 0;">Independent Information Portal: VisaApply.org is not affiliated with any government, embassy, or VFS Global.</p>
  ${snapshotHtml}
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">${escapeHtml(countryName)} Immigration Categories</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">${categorySubLinksHtml}</ul>
  ${verifiedProgramsForCountry ? `<h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Verified Statutory Immigration Programs in ${escapeHtml(countryName)}</h2>\n  <ul style="padding-left:20px;margin:0 0 24px 0;">${verifiedProgramsForCountry}</ul>` : ''}
  ${studyCompanionHtml}
  ${petTravelCardHtml}
  ${neighborLinksHtml}
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Free Visa Tools &amp; Planning Guides</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">
    <li><a href="/tools/cost-calculator">Visa &amp; Relocation Cost Calculator</a></li>
    <li><a href="/tools/funds-calculator">Proof of Funds Calculator</a></li>
    <li><a href="/tools/document-checklist">Visa Document Checklist Builder</a></li>
    <li><a href="/tools/visa-comparison">Compare ${escapeHtml(countryName)} Pathways Side by Side</a></li>
    <li><a href="/tools/eligibility-checker">Visa Eligibility Screening Tool</a></li>
    <li><a href="/proof-of-funds-bank-statement-standards">Proof of Funds &amp; Bank Statement Standards (2026)</a></li>
    <li><a href="/221g-administrative-processing-refusal-appeal-playbook">221(g) &amp; Visa Refusal Appeal Playbook</a></li>
  </ul>
  ${faqHtml}
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Flagship Verified Active Country Immigration Hubs</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">${otherActiveHubs}</ul>
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Verified Bilateral Travel &amp; Visa Guides</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">${verifiedBilateralLinks}</ul>
  <p><a href="/country">All 249 Countries Directory</a> • <a href="/immigration">Browse All ${CANONICAL_ACTIVE_COUNTRY_CODES_14.length} Verified Country Hubs</a> • <a href="/routes">Browse All Bilateral Routes</a> • <a href="/sitemap">Full HTML Sitemap</a></p>
</main>`;
}

function buildQuarantinedCountryHubSsrHtml(params: { code: string; countryName: string }): string {
  const { code, countryName } = params;
  const activeHubs = buildActiveCountryHubDirectoryLinksHtml();
  return `<main class="ssr-quarantined-country" data-quarantined-country="true" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;">
    <a href="/">Home</a> &rsaquo; <a href="/immigration">Global Immigration Hub</a> &rsaquo; <span>${escapeHtml(countryName)} (${escapeHtml(code.toUpperCase())})</span>
  </nav>
  <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#b45309;margin:0 0 8px 0;">
    Record Status: QUARANTINED • Awaiting Primary Official Source Verification
  </p>
  <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;">${escapeHtml(countryName)} (${escapeHtml(code.toUpperCase())}) — Immigration Verification Pending</h1>
  <div style="padding:16px;background:#fffbeb;border:1px solid #f59e0b;border-radius:12px;margin-bottom:20px;">
    <p style="margin:0 0 8px 0;font-weight:700;color:#92400e;">Awaiting Primary Sovereign Government HTTPS Portal Verification</p>
    <p style="margin:0;color:#78350f;font-size:14px;">
      Immigration pathways for ${escapeHtml(countryName)} (${escapeHtml(code.toUpperCase())}) are currently quarantined in the VisaApply.org canonical static catalog pending primary official government source verification. In accordance with our zero-fabrication governance policy, no unverified visa fees, processing windows, or program claims are displayed.
    </p>
  </div>
  <p style="font-size:12px;color:#475569;margin:0 0 20px 0;">Independent Information Portal: VisaApply.org is not affiliated with any government, embassy, or VFS Global.</p>
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Explore Verified Active Country Immigration Hubs (${CANONICAL_ACTIVE_COUNTRY_SET.size} Countries)</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">${activeHubs}</ul>
  <p><a href="/immigration">Return to Global Immigration Hub</a> • <a href="/sitemap">Full HTML Sitemap</a></p>
</main>`;
}

function buildUninhabitedCountryHubSsrHtml(params: { code: string; countryName: string }): string {
  const { code, countryName } = params;
  const activeHubs = buildActiveCountryHubDirectoryLinksHtml();
  return `<main class="ssr-uninhabited-territory" data-uninhabited-territory="true" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;">
    <a href="/">Home</a> &rsaquo; <a href="/immigration">Global Immigration Hub</a> &rsaquo; <span>${escapeHtml(countryName)} (${escapeHtml(code.toUpperCase())})</span>
  </nav>
  <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#475569;margin:0 0 8px 0;">
    Record Status: UNINHABITED_TERRITORY • Confirmed Not Available
  </p>
  <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;">${escapeHtml(countryName)} (${escapeHtml(code.toUpperCase())}) — Uninhabited Territory Status</h1>
  <div style="padding:16px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;margin-bottom:20px;">
    <p style="margin:0 0 8px 0;font-weight:700;color:#0f172a;">Standard Civilian Immigration Programs Do Not Apply</p>
    <p style="margin:0;color:#334155;font-size:14px;">
      ${escapeHtml(countryName)} (${escapeHtml(code.toUpperCase())}) is an uninhabited or special scientific/military territory with no permanent civilian population or sovereign public immigration portal. Standard tourist, work, student, family, or permanent residency visa programs are confirmed not available.
    </p>
  </div>
  <p style="font-size:12px;color:#475569;margin:0 0 20px 0;">Independent Information Portal: VisaApply.org is not affiliated with any government, embassy, or VFS Global.</p>
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Explore Verified Active Country Immigration Hubs (${CANONICAL_ACTIVE_COUNTRY_CODES_14.length} Countries)</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">${activeHubs}</ul>
  <p><a href="/immigration">Return to Global Immigration Hub</a> • <a href="/sitemap">Full HTML Sitemap</a></p>
</main>`;
}

function buildVerifiedProgramSsrHtml(params: {
  cleanPath: string;
  canonicalUrl: string;
  code: string;
  countryName: string;
  program: (typeof CANONICAL_VERIFIED_SSR_PROGRAMS)[string];
}): string {
  const { code, countryName, program } = params;
  const catSlug = String(program.category || 'work').toLowerCase();
  const catLabel = CATEGORY_LABELS[catSlug] || `${catSlug.toUpperCase()} Visa`;
  const activePortal = CANONICAL_ACTIVE_COUNTRY_PORTALS[code];
  const activeHubs = buildActiveCountryHubDirectoryLinksHtml(code);
  const snapshotHtml = buildPortalSnapshotSsrHtml({
    code,
    countryName,
    portal: activePortal,
    categoryKey: catSlug,
    categoryLabel: program.name,
    overrideOfficialUrl: program.officialUrl,
  });
  const siblingCategoriesHtml = COUNTRY_CATEGORY_SUBPATHS.map(
    (c) =>
      `<li><a href="/immigration/${escapeHtml(code)}/${escapeHtml(c.slug)}">${escapeHtml(countryName)} ${escapeHtml(c.label)}</a></li>`
  ).join('\n');
  const neighborLinksHtml = buildNeighboringCountriesSsrHtml(code, countryName);
  const progFaqs = getCountryAndCategoryFaqs({
    code,
    countryName,
    authorityName: activePortal?.authorityName,
    officialDomain: activePortal?.officialDomain,
    primaryPortalUrl: program.officialUrl || activePortal?.primaryPortalUrl,
    categoryKey: catSlug,
    categoryLabel: catLabel,
    programName: program.name,
    processingWindow: getCountryProcessingSummary(code),
  });
  const faqHtml = buildFaqSectionSsrHtml(
    `Frequently Asked Questions — ${countryName} ${program.name}`,
    progFaqs
  );

  return `<main class="ssr-verified-program" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;">
    <a href="/">Home</a> &rsaquo; <a href="/immigration">Global Immigration Hub</a> &rsaquo; <a href="/immigration/${escapeHtml(code)}">${escapeHtml(countryName)}</a> &rsaquo; <a href="/immigration/${escapeHtml(code)}/${escapeHtml(catSlug)}">${escapeHtml(catLabel)}</a> &rsaquo; <span>${escapeHtml(program.name)}</span>
  </nav>
  <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#047857;margin:0 0 8px 0;">
    Verification Status: AVAILABLE_VERIFIED • Program ID: ${escapeHtml(program.id)}
  </p>
  <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;">${escapeHtml(countryName)} — ${escapeHtml(program.name)} (2026 Official Visa Portal &amp; Requirements)</h1>
  <p style="font-size:16px;color:#334155;margin:0 0 12px 0;">
    Verified statutory immigration pathway for ${escapeHtml(countryName)} (${escapeHtml(code.toUpperCase())}) in category <strong>${escapeHtml(program.category)}</strong>.
  </p>
  <p style="font-size:12px;color:#475569;margin:0 0 18px 0;">Independent Information Portal: VisaApply.org is not affiliated with any government, embassy, or VFS Global.</p>
  ${snapshotHtml}
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">All ${escapeHtml(countryName)} Visa Categories &amp; Planning Tools</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">
    ${CANONICAL_ACTIVE_COUNTRY_SET.has(code) ? `<li><a href="/immigration/${escapeHtml(code)}">${escapeHtml(countryName)} Official Immigration Hub</a></li>` : ''}
    ${siblingCategoriesHtml}
    <li><a href="/tools/cost-calculator">Visa &amp; Relocation Cost Calculator</a></li>
    <li><a href="/tools/document-checklist">Visa Document Checklist Builder</a></li>
    <li><a href="/tools/eligibility-checker">Visa Eligibility Checker</a></li>
    <li><a href="/proof-of-funds-bank-statement-standards">Proof of Funds &amp; Bank Statement Standards</a></li>
    <li><a href="/221g-administrative-processing-refusal-appeal-playbook">221(g) &amp; Visa Refusal Appeal Playbook</a></li>
  </ul>
  ${neighborLinksHtml}
  ${faqHtml}
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Flagship Verified Active Country Immigration Hubs</h2>
  <ul style="padding-left:20px;margin:0 0 24px 0;">
    ${activeHubs}
  </ul>
  <p><a href="/immigration">Global Immigration Hub (${CANONICAL_ACTIVE_COUNTRY_CODES_14.length} Countries)</a> • <a href="/sitemap">Full HTML Sitemap</a></p>
</main>`;
}

function buildTrendingAndRegionalDirectorySsrHtml(): string {
  const trendingHtml = TRENDING_TIER1_HUB_CODES.map((code) => {
    const name = ISO2_COUNTRY_NAMES[code] || code.toUpperCase();
    const note = TRENDING_HUB_DISPLAY_NOTES[code] || CANONICAL_ACTIVE_COUNTRY_PORTALS[code]?.authorityName || 'Official Portal';
    return `<li><a href="/immigration/${escapeHtml(code)}">${escapeHtml(name)} Official Visa Portal</a> (${escapeHtml(note)}) — <a href="/immigration/${escapeHtml(code)}/work">Work</a>, <a href="/immigration/${escapeHtml(code)}/student">Student</a>, <a href="/immigration/${escapeHtml(code)}/tourist">Tourist</a>, <a href="/immigration/${escapeHtml(code)}/business">Business</a>, <a href="/immigration/${escapeHtml(code)}/family">Family</a>, <a href="/immigration/${escapeHtml(code)}/pr">PR</a></li>`;
  }).join('\n');

  const regionsHtml = getGroupedActiveCountriesByRegion()
    .map((group) => {
      const links = group.countries
        .map(
          (item) =>
            `<li><a href="/immigration/${escapeHtml(item.code)}">${escapeHtml(item.name)} Official Visa Portal (${escapeHtml(item.code.toUpperCase())})</a></li>`
        )
        .join('\n');
      return `<section aria-label="${escapeHtml(group.label)} Visa Directory">
        <h3 style="font-size:17px;font-weight:700;margin:14px 0 6px 0;">${escapeHtml(group.label)} (${group.countries.length} Countries)</h3>
        <ul style="padding-left:20px;margin:0 0 12px 0;">${links}</ul>
      </section>`;
    })
    .join('\n');

  const top20CorridorsHtml = TOP_CORRIDORS_20.map(
    (c) =>
      `<li><a href="/routes/${escapeHtml(c.slug)}">${escapeHtml(c.shortLabel)} Visa Guide (2026)</a> — ${escapeHtml(c.officialDomain)}</li>`
  ).join('\n');

  return `<section aria-label="Top 20 Most Searched Visa Corridors (2026)">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Top 20 Most Searched Visa Corridors (2026)</h2>
    <ul style="padding-left:20px;margin:0 0 22px 0;">${top20CorridorsHtml}</ul>
  </section>
  <section aria-label="Trending Tier-1 Official Visa Hubs">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Trending Tier-1 Official Visa Hubs (2026)</h2>
    <ul style="padding-left:20px;margin:0 0 22px 0;">${trendingHtml}</ul>
  </section>
  <section aria-label="Complete 249 Countries &amp; Territories Region-Grouped Visa Directory">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Complete 249 Countries &amp; Territories Official Visa Directory by Region (2026)</h2>
    ${regionsHtml}
  </section>`;
}

function buildCountrySlugDirectorySsrHtml(params: {
  canonicalUrl: string;
  title: string;
  description: string;
}): string {
  const { title, description } = params;
  const groups = getGroupedActiveCountriesByRegion();
  const totalCount = groups.reduce((sum, g) => sum + g.countries.length, 0);
  const regionsHtml = groups
    .map((group) => {
      const itemsHtml = group.countries
        .map((item) => {
          const slug = getCanonicalCountrySlug(item.code);
          const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[item.code];
          const domainNote = portal?.officialDomain ? ` (${escapeHtml(portal.officialDomain)})` : '';
          return `<li><a href="/country/${escapeHtml(slug)}">${escapeHtml(item.name)} Official Visa Portal (${escapeHtml(item.code.toUpperCase())})</a>${domainNote}</li>`;
        })
        .join('\n');
      return `<section aria-label="${escapeHtml(group.label)} Countries Directory">
        <h2 style="font-size:20px;font-weight:700;margin:18px 0 8px 0;">${escapeHtml(group.label)} (${group.countries.length} Countries)</h2>
        <p style="font-size:13px;color:#475569;margin:0 0 8px 0;">${escapeHtml(group.subtitle)}</p>
        <ul style="padding-left:20px;margin:0 0 16px 0;">${itemsHtml}</ul>
      </section>`;
    })
    .join('\n');

  return `<main class="ssr-country-directory" data-country-directory="true" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;">
    <a href="/">Home</a> &rsaquo; <span>All 249 Countries &amp; Territories (${totalCount} Active Hubs)</span>
  </nav>
  <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;">${escapeHtml(title)}</h1>
  <p style="font-size:16px;color:#334155;margin:0 0 20px 0;">${escapeHtml(description)}</p>
  <p style="font-size:12px;color:#475569;margin:0 0 20px 0;">Independent Information Portal: VisaApply.org is not affiliated with any government, embassy, or VFS Global.</p>
  ${regionsHtml}
  <p><a href="/immigration">Global Immigration &amp; Category Filter Hub</a> • <a href="/routes">All Bilateral Visa Routes</a> • <a href="/sitemap">Full HTML Sitemap</a></p>
</main>`;
}

function buildProgrammaticHubJsonLd(params: {
  canonicalUrl: string;
  title: string;
  description: string;
  hub: PassportHubSpec;
  inLanguage?: string;
}): Record<string, unknown> {
  const { canonicalUrl, title, description, hub, inLanguage = 'en' } = params;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        inLanguage,
        dateModified: '2026-12-16',
        isPartOf: { '@id': 'https://www.visaapply.org/#website' },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.visaapply.org/' },
          { '@type': 'ListItem', position: 2, name: 'All 249 Countries Directory', item: 'https://www.visaapply.org/country' },
          { '@type': 'ListItem', position: 3, name: hub.shortLabel, item: canonicalUrl },
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#collection`,
        name: hub.h1,
        description,
        url: canonicalUrl,
        inLanguage,
        dateModified: '2026-12-16',
        publisher: { '@id': 'https://www.visaapply.org/#organization' },
      },
      buildFaqPageSchemaNode(canonicalUrl, hub.faqs),
    ],
  };
}

function buildProgrammaticHubSsrHtml(hub: PassportHubSpec): string {
  const counts = getHubCounts(hub);
  const rows = getHubDestinationRows(hub);
  const rowsHtml = rows
    .slice(0, 120)
    .map(
      (r) =>
        `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;"><a href="/country/${escapeHtml(r.toCountrySlug)}">${escapeHtml(r.toName)} (${escapeHtml(r.toCode.toUpperCase())})</a></td><td style="padding:8px 10px;font-weight:700;">${escapeHtml(r.entryStatus)}</td><td style="padding:8px 10px;">${escapeHtml(r.typicalWindow)}</td><td style="padding:8px 10px;">${escapeHtml(r.maxStayNote)}</td><td style="padding:8px 10px;"><a href="${escapeHtml(r.officialPortalUrl)}" rel="noopener noreferrer">${escapeHtml(r.officialDomain)}</a> • <a href="/routes/${escapeHtml(r.corridorSlug)}">Route Guide</a></td></tr>`
    )
    .join('\n');

  const schengenChecklistHtml =
    hub.kind === 'schengen'
      ? `<section aria-label="29-State Schengen Checklist 2026" style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:16px;margin:0 0 22px 0;">
    <h2 style="font-size:19px;font-weight:800;margin:0 0 8px 0;">Complete 29-State Schengen Type C Visa Checklist (2026)</h2>
    <p style="font-size:14px;color:#334155;margin:0 0 8px 0;">Covers all ${SCHENGEN_29_MEMBER_CODES.length} Schengen member states (including Romania and Bulgaria air/sea/land integration). File through the consulate or VFS/TLS/BLS center of your main destination.</p>
    <ul style="padding-left:20px;margin:0;font-size:14px;color:#1e293b;">
      <li>Passport valid 3+ months beyond departure with 2 blank pages (issued within last 10 years)</li>
      <li>Two 35x45mm biometric photos at 300 DPI (<a href="/tools/visa-photo-resizer-300-dpi">Resize free</a>)</li>
      <li>€30,000 minimum Schengen travel medical insurance covering all 29 states (<a href="/travel-insurance-compare">Compare criteria</a>)</li>
      <li>Signed cover letter (<a href="/tools/visa-cover-letter-generator">Generate free PDF</a>) &amp; 6-month bank statement meeting member daily EUR benchmarks (<a href="/tools/schengen-bank-statement-calculator">Calculate EUR/CHF funds</a>)</li>
    </ul>
  </section>`
      : '';

  const siblingHubsHtml = ALL_PROGRAMMATIC_HUBS.filter((h) => h.routePath !== hub.routePath)
    .map((h) => `<li><a href="${escapeHtml(h.routePath)}">${escapeHtml(h.shortLabel)} (${escapeHtml(h.passportName)})</a></li>`)
    .join('\n');

  const faqHtml = buildFaqSectionSsrHtml(`Frequently Asked Questions — ${hub.shortLabel}`, hub.faqs);

  return `<main class="ssr-programmatic-hub" data-programmatic-hub="true" style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;color:#475569;">
    <a href="/">Home</a> &rsaquo; <a href="/country">All 249 Countries Directory</a> &rsaquo; <span>${escapeHtml(hub.shortLabel)}</span>
  </nav>
  <p data-live-freshness="true" style="display:inline-block;font-size:12px;font-weight:700;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;padding:5px 12px;border-radius:8px;margin:0 0 12px 0;">
    Last Verified: 2026-12-16 &bull; ${escapeHtml(hub.passportName)} (${escapeHtml(hub.passportCode.toUpperCase())}) &bull; ${rows.length} Official Destinations
  </p>
  <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;">${escapeHtml(hub.h1)}</h1>
  <p style="font-size:16px;color:#334155;margin:0 0 18px 0;">${escapeHtml(hub.introSummary)}</p>
  <section aria-label="Passport Access Summary" style="display:flex;flex-wrap:wrap;gap:12px;margin:0 0 22px 0;">
    <div style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:10px 14px;"><strong>Visa-Free:</strong> ${counts.visaFree}</div>
    <div style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:10px 14px;"><strong>Visa on Arrival:</strong> ${counts.voa}</div>
    <div style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:10px 14px;"><strong>eVisa:</strong> ${counts.eVisa}</div>
    <div style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:10px 14px;"><strong>Embassy / Pre-Visa:</strong> ${counts.preVisa}</div>
  </section>
  ${schengenChecklistHtml}
  <section aria-label="Destination Entry Matrix" style="margin:0 0 24px 0;">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Official Destination Matrix (${rows.length} Countries &amp; Territories)</h2>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:13px;background:#fff;">
      <thead>
        <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1;">
          <th style="text-align:left;padding:8px 10px;">Destination</th>
          <th style="text-align:left;padding:8px 10px;">Entry Status</th>
          <th style="text-align:left;padding:8px 10px;">Typical Window</th>
          <th style="text-align:left;padding:8px 10px;">Stay / Allowance</th>
          <th style="text-align:left;padding:8px 10px;">Official Portal &amp; Route</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </section>
  <section aria-label="Free Tools and Pre-Departure Essentials" data-pre-departure-essentials="true" style="border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:16px;margin:0 0 24px 0;">
    <h2 style="font-size:18px;font-weight:700;margin:0 0 8px 0;">Free Visa Preparation Tools &amp; Pre-Departure Essentials</h2>
    <ul style="padding-left:20px;margin:0;">
      <li><a href="/tools/visa-form-autofill">Smart Visa Form Auto-Fill Assistant (100% Private Local Drafts)</a></li>
      <li><a href="/tools/visa-cover-letter-generator">Free Visa Cover Letter Generator PDF</a></li>
      <li><a href="/tools/visa-photo-resizer-300-dpi">300 DPI Biometric Visa Photo Resizer (35x45mm, 2x2&quot;, Canada 50x70mm)</a></li>
      <li><a href="/tools/schengen-bank-statement-calculator">Schengen Bank Statement &amp; Daily Subsistence Calculator</a></li>
      <li><a href="/travel-insurance-compare">Compare Visa-Compliant Travel Medical Insurance</a></li>
      <li><a href="/forex-card-compare">Compare Zero-Markup Travel Forex Cards</a></li>
      <li><a href="/esim-249">Compare Instant Travel eSIM Plans</a></li>
    </ul>
  </section>
  ${faqHtml}
  <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Related Passport Power &amp; Visa Filter Hubs (2026)</h2>
  <ul style="padding-left:20px;margin:0 0 20px 0;">${siblingHubsHtml}</ul>
  <p><a href="/country">All 249 Countries Directory</a> &bull; <a href="/routes">All 61,752 Visa Routes</a> &bull; <a href="/sitemap">Full HTML Sitemap</a></p>
</main>`;
}

function buildStandaloneToolSsrSection(cleanPath: string): string {
  if (cleanPath === '/tools/visa-cover-letter-generator' || cleanPath === '/cover-letter-generator') {
    return `<section aria-label="Visa Cover Letter Generator Benchmarks" data-standalone-tool="cover-letter" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <h2 style="font-size:20px;font-weight:800;margin:0 0 10px 0;">2026 Consular Visa Cover Letter Standards &amp; 1-Click Presets</h2>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Use our free interactive Visa Cover Letter Generator to create structured embassy cover letters with one-click presets tailored for Schengen Type C tourist filings, UK Standard Visitor applications, USA B-1/B-2 interview folders, and Canada Temporary Resident Visa (TRV) submissions. Every template includes your travel dates, day-by-day itinerary summary, sponsorship or self-funding breakdown, and documented home-country employment or property ties.</p>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Consular officers at VFS Global, TLScontact, BLS International, and IRCC use the cover letter as an executive index to verify why your stated trip purpose matches your financial capacity and booked flights. Keep your tone concise and factual, cite exact passport numbers, attach NOC leave approvals for salaried travelers, and verify any mission-specific formatting rules directly on the destination government portal before uploading.</p>
    <ul style="padding-left:20px;margin:0;font-size:14px;color:#1e293b;">
      <li><strong>Schengen Tourist Preset:</strong> References main-destination consulate, confirmed round-trip flights, €30,000 travel medical insurance, and 6-month stamped bank statements.</li>
      <li><strong>UK Standard Visitor Preset:</strong> Explains personal funding capacity, ties to employer/family, and compliance with Immigration Rules Appendix V.</li>
      <li><strong>USA B-1/B-2 &amp; Canada TRV Presets:</strong> Summarizes DS-160 / IMM 5257 travel purpose, clear return timeline, and zero-overstay intent.</li>
    </ul>
  </section>`;
  }

  if (cleanPath === '/tools/visa-photo-resizer-300-dpi' || cleanPath === '/photo-resizer') {
    return `<section aria-label="300 DPI Biometric Photo Specifications" data-standalone-tool="photo-resizer" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <h2 style="font-size:20px;font-weight:800;margin:0 0 10px 0;">2026 Biometric Visa Photo Dimensions at 300 DPI</h2>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Embassy portals and visa centers reject blurred, shadowed, or improperly cropped portraits before substantive review even begins. Our 100% browser-based 300 DPI visa photo resizer processes every crop locally inside your device without uploading identity photographs to external servers, producing print-ready JPEG downloads matching Schengen, US DS-160, UK, Canada IRCC, UAE, and Indian OCI/Passport standards.</p>
    <p style="font-size:15px;color:#334155;margin:0 0 12px 0;">Ensure even studio-style front lighting with a plain white or light neutral background, neutral facial expression, closed mouth, eyes open directly toward the lens, and no eyeglasses glare. Head coverings are strictly limited to documented religious attire that leaves the full face from chin bottom to hairline completely visible.</p>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:13px;background:#fff;">
      <thead><tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1;"><th style="text-align:left;padding:8px 10px;">Preset</th><th style="text-align:left;padding:8px 10px;">Physical Size</th><th style="text-align:left;padding:8px 10px;">Exact Pixels @ 300 DPI</th><th style="text-align:left;padding:8px 10px;">Consular Standard</th></tr></thead>
      <tbody>
        <tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;">Schengen / UK / Australia</td><td style="padding:8px 10px;">35 x 45 mm</td><td style="padding:8px 10px;">413 x 531 px</td><td style="padding:8px 10px;">70–80% face height coverage</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;">USA DS-160 / OCI / Indian Passport</td><td style="padding:8px 10px;">2 x 2 inch (51 x 51 mm)</td><td style="padding:8px 10px;">600 x 600 px</td><td style="padding:8px 10px;">Square white background, 1–1.375 inch head height</td></tr>
        <tr><td style="padding:8px 10px;">Canada IRCC Visa / PR</td><td style="padding:8px 10px;">50 x 70 mm</td><td style="padding:8px 10px;">591 x 827 px</td><td style="padding:8px 10px;">Crown to chin 31–36 mm on neutral white background</td></tr>
      </tbody>
    </table>
  </section>`;
  }

  if (cleanPath === '/tools/schengen-bank-statement-calculator' || cleanPath === '/bank-statement-guide') {
    return `<section aria-label="Schengen Daily Subsistence Benchmarks" data-standalone-tool="schengen-bank-calculator" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <h2 style="font-size:20px;font-weight:800;margin:0 0 10px 0;">2026 Schengen Daily Means of Subsistence &amp; Bank Audit Guide</h2>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Under Article 21 of the Schengen Visa Code, each member state sets statutory daily subsistence thresholds that applicants must prove through six months of personal bank statements alongside paid or confirmed accommodation. Our calculator multiplies official daily EUR or CHF requirements by traveler count and trip duration, then applies a practical 20% safety buffer so minor exchange-rate swings never leave your liquid balance borderline.</p>
    <p style="font-size:15px;color:#334155;margin:0 0 12px 0;">Consular reviewers examine transaction consistency rather than end-day balances alone: regular salary credits matching ITR filings and payslips demonstrate genuine financial stability, whereas sudden unexplained lump-sum cash deposits immediately trigger Article 32 refusals. Download color bank statements carrying bank branch stamps or verifiable digital verification seals shortly before your VFS/TLS/BLS appointment.</p>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:13px;background:#fff;">
      <thead><tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1;"><th style="text-align:left;padding:8px 10px;">Schengen Member State</th><th style="text-align:left;padding:8px 10px;">Indicative Daily Benchmark</th><th style="text-align:left;padding:8px 10px;">Key Consular Condition</th></tr></thead>
      <tbody>
        <tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;">France</td><td style="padding:8px 10px;">€65/day (with hotel) / €120/day (no hotel)</td><td style="padding:8px 10px;">Verified via confirmed hotel booking or attestation d&apos;accueil</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;">Germany</td><td style="padding:8px 10px;">€45/day</td><td style="padding:8px 10px;">Baseline daily subsistence (higher if hotel unpaid)</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;">Spain</td><td style="padding:8px 10px;">€113.40/day</td><td style="padding:8px 10px;">10% of SMI statutory benchmark (€1,020.60 minimum floor)</td></tr>
        <tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;">Netherlands &amp; Italy</td><td style="padding:8px 10px;">€55/day (NL) / ~€50/day (IT)</td><td style="padding:8px 10px;">Liquid accessible funds in savings/checking account</td></tr>
        <tr><td style="padding:8px 10px;">Switzerland</td><td style="padding:8px 10px;">CHF 100/day</td><td style="padding:8px 10px;">Tourists (CHF 30/day for enrolled students)</td></tr>
      </tbody>
    </table>
  </section>`;
  }

  if (cleanPath === VISA_AUTOFILL_ROUTE_PATH) {
    const faqSsr = buildFaqSectionSsrHtml(
      'Frequently Asked Questions — Smart Visa Form Auto-Fill',
      [...VISA_AUTOFILL_FAQS]
    );
    return `<section aria-label="Privacy Notice &amp; Practical Guide" data-standalone-tool="visa-form-autofill" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <p data-privacy-trust-badge="true" style="background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;padding:10px 14px;border-radius:8px;font-weight:700;font-size:14px;margin:0 0 14px 0;">${escapeHtml(VISA_AUTOFILL_PRIVACY_BADGE)}</p>
    <h2 style="font-size:20px;font-weight:800;margin:0 0 10px 0;">How to Prevent Rejection Errors Using Local Visa Form Pre-Filling (2026 Guide)</h2>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Most avoidable administrative visa delays on US DS-160 (CEAC), Canadian IRCC, UK GOV.UK, and Schengen VFS/TLScontact portals stem from inconsistent spelling, swapped date formats, or mismatched hotel and salary details across forms. When applicants re-type their passport number, employer address, and intended arrival dates separately across portal forms, cover letters, and flight bookings, even a single-character discrepancy can trigger manual verification or delays.</p>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Entering your profile once in our privacy-first Smart Visa Form Auto-Fill Assistant solves cross-document consistency without exposing sensitive passport identifiers to third-party servers. Because every computation runs strictly inside browser memory and optional draft storage uses only your local browser storage, your passport number, date of birth, phone number, and income figures never cross the network. Whenever you finish preparing your application on a shared or personal device, click the Clear All Saved Data button to purge localStorage immediately.</p>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Before pasting fields into sovereign government websites, verify three critical rules. First, match your Full Name and Passport Number to the exact Machine Readable Zone (MRZ) at the bottom of your passport bio page, omitting titles such as Mr. or Dr. Second, watch portal date ordering carefully: European Schengen and UKVI forms use day-first DD/MM/YYYY formatting, whereas US DS-160 and Canadian IRCC fields specify month-day or ISO YYYY-MM-DD formats. Our cheat sheet displays both formats side by side so you never invert day and month values.</p>
    <p style="font-size:15px;color:#334155;margin:0 0 14px 0;">Finally, ensure the hotel address, trip dates, and annual income in your cover letter align word-for-word with your refundable accommodation confirmation, approved employer leave letter, and six-month bank statements. Pair this assistant with our <a href="/tools/visa-photo-resizer-300-dpi">300 DPI Biometric Visa Photo Resizer</a> and <a href="/tools/schengen-bank-statement-calculator">Schengen Bank Statement Calculator</a> before submitting directly on official government portals.</p>
    ${faqSsr}
  </section>`;
  }

  if (cleanPath === PET_TRAVEL_ROUTE_PATH) {
    const countrySummaryRows = PET_IMPORT_COUNTRY_RULES.map(
      (c) =>
        `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;"><strong>${escapeHtml(c.countryName)}</strong> (${escapeHtml(c.iso2.toUpperCase())})</td><td style="padding:8px 10px;">${escapeHtml(c.riskProfile)}</td><td style="padding:8px 10px;">${escapeHtml(c.rabiesTiterSummary)}</td><td style="padding:8px 10px;">${escapeHtml(c.quarantineSummary)}</td><td style="padding:8px 10px;"><a href="${escapeHtml(c.officialPortalUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.officialAuthorityName)}</a> · <a href="/immigration/${escapeHtml(c.iso2)}">Visa Hub</a></td></tr>`
    ).join('\n        ');
    const airlinePolicyRows = AIRLINE_PET_POLICIES.map(
      (a) =>
        `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;"><strong>${escapeHtml(a.airline)}</strong> (${escapeHtml(a.code)})</td><td style="padding:8px 10px;">${escapeHtml(a.inCabinAllowed)}</td><td style="padding:8px 10px;">${escapeHtml(a.cabinWeightLimit)}</td><td style="padding:8px 10px;">${escapeHtml(a.cargoOption)}</td><td style="padding:8px 10px;"><a href="${escapeHtml(a.officialPolicyUrl)}" target="_blank" rel="noopener noreferrer">Official Policy</a></td></tr>`
    ).join('\n        ');
    const faqSsr = buildFaqSectionSsrHtml(
      PET_TRAVEL_FAQ_HEADING,
      [...PET_TRAVEL_FAQS]
    );
    return `<section aria-label="Pet Travel Guide &amp; Official Import Portals" data-standalone-tool="pet-travel" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <h2 style="font-size:20px;font-weight:800;margin:0 0 10px 0;">Rabies Titer (RNATT) &amp; Travel Countdown Calculator (2026)</h2>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Use the interactive client-side calculator on this page to work backward from your planned departure date based on origin risk category (High-Risk / Unlisted, Rabies-Free / Listed Low-Risk, or EU/UK/US Domestic-Style Standard), species (dog or cat), and microchip status. Standard frameworks include ISO 11784/11785 15-digit microchipping before vaccination, rabies vaccination, RNATT titer blood draw (typically 30 days after vaccination for unlisted origins), mandatory waiting period (90 days for EU/UK listed rules or 180 days for strict rabies-free destinations like Japan and Australia), and official veterinary health certificate endorsement 5–10 days before departure.</p>
    <p style="font-size:13px;color:#475569;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;margin:0 0 16px 0;"><strong>Planning Disclaimer:</strong> Timelines are planning estimates based on standard official frameworks. Always verify exact dates, approved laboratories, and permit requirements with an accredited veterinarian and the destination&apos;s official agriculture or veterinary authority.</p>
    <h2 style="font-size:18px;font-weight:700;margin:0 0 8px 0;">Country Pet Import Rules (${PET_IMPORT_COUNTRY_RULES.length} Top Destinations)</h2>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:13px;background:#fff;margin:0 0 16px 0;">
      <thead>
        <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1;">
          <th style="text-align:left;padding:8px 10px;">Country</th>
          <th style="text-align:left;padding:8px 10px;">Risk Profile</th>
          <th style="text-align:left;padding:8px 10px;">Rabies Titer / Wait</th>
          <th style="text-align:left;padding:8px 10px;">Quarantine</th>
          <th style="text-align:left;padding:8px 10px;">Official Authority</th>
        </tr>
      </thead>
      <tbody>
        ${countrySummaryRows}
      </tbody>
    </table>
    <h2 style="font-size:18px;font-weight:700;margin:0 0 8px 0;">Airline Pet Policy Comparison (${AIRLINE_PET_POLICIES.length} Major Carriers)</h2>
    <p style="font-size:13px;color:#475569;margin:0 0 8px 0;">Policies vary by route, aircraft, season, and breed. Confirm directly with the airline before booking.</p>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:13px;background:#fff;margin:0 0 16px 0;">
      <thead>
        <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1;">
          <th style="text-align:left;padding:8px 10px;">Airline</th>
          <th style="text-align:left;padding:8px 10px;">In-Cabin</th>
          <th style="text-align:left;padding:8px 10px;">Cabin Weight Limit</th>
          <th style="text-align:left;padding:8px 10px;">Cargo / Hold</th>
          <th style="text-align:left;padding:8px 10px;">Policy</th>
        </tr>
      </thead>
      <tbody>
        ${airlinePolicyRows}
      </tbody>
    </table>
    ${faqSsr}
  </section>`;
  }

  if (cleanPath === INTAKES_2027_ROUTE_PATH) {
    const pathwayRows = INTAKES_2027_PATHWAYS.map(
      (p) =>
        `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;"><strong>${escapeHtml(p.countryName)}</strong> (${escapeHtml(p.iso2.toUpperCase())})</td><td style="padding:8px 10px;">${escapeHtml(p.programName)}</td><td style="padding:8px 10px;">${escapeHtml(p.category)}</td><td style="padding:8px 10px;">${escapeHtml(p.status)}</td><td style="padding:8px 10px;"><a href="${escapeHtml(p.officialPortalUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.officialAuthorityName)}</a> · <a href="${escapeHtml(p.internalProgramPath)}">Visa Hub</a></td></tr>`
    ).join('\n        ');
    const faqSsr = buildFaqSectionSsrHtml(
      INTAKES_2027_FAQ_HEADING,
      [...INTAKES_2027_FAQS]
    );
    return `<section aria-label="2027 PR &amp; Work Permit Intakes Tracker" data-standalone-tool="intakes-2027" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <h2 style="font-size:20px;font-weight:800;margin:0 0 10px 0;">Tracked 2027 PR, Work Permit &amp; Post-Study Pathways (${INTAKES_2027_PATHWAYS.length})</h2>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Compare open, rolling, draw-based, and upcoming January 2027 pathways across Canada, Australia, the United Kingdom, Germany, New Zealand, Ireland, the Netherlands, Portugal, and Japan. Use the interactive search and filter buttons to narrow by intake status or pathway category.</p>
    <p style="font-size:13px;color:#475569;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;margin:0 0 16px 0;"><strong>Official-Source Notice:</strong> VisaApply.org does not publish unverified draw dates, annual quotas, or future statutory salary figures. Always confirm live eligibility rules, caps, and filing fees directly on the linked official government immigration portals.</p>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:13px;background:#fff;margin:0 0 16px 0;">
      <thead>
        <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1;">
          <th style="text-align:left;padding:8px 10px;">Country</th>
          <th style="text-align:left;padding:8px 10px;">Program</th>
          <th style="text-align:left;padding:8px 10px;">Category</th>
          <th style="text-align:left;padding:8px 10px;">Status</th>
          <th style="text-align:left;padding:8px 10px;">Official Portal &amp; Hub</th>
        </tr>
      </thead>
      <tbody>
        ${pathwayRows}
      </tbody>
    </table>
    ${faqSsr}
  </section>`;
  }

  if (cleanPath === SCHENGEN_CALC_ROUTE_PATH) {
    const memberLinks = SCHENGEN_AREA_COUNTRIES.map(
      (c) => `<li><a href="/immigration/${escapeHtml(c.code)}">${escapeHtml(c.name)} (${escapeHtml(c.code.toUpperCase())}) Official Visa Hub</a></li>`
    ).join('\n        ');
    const faqSsr = buildFaqSectionSsrHtml(
      SCHENGEN_CALC_FAQ_HEADING,
      [...SCHENGEN_CALC_FAQS]
    );
    return `<section aria-label="Schengen 90/180-Day Rolling Calculator Overview" data-standalone-tool="schengen-calculator" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <h2 style="font-size:20px;font-weight:800;margin:0 0 10px 0;">How Our Zero-API-Key Schengen 90/180-Day Calculator Works</h2>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Enter past and planned Schengen entry and exit dates to compute exact days used inside the preceding 180-day rolling window, days remaining out of 90, overstay warnings, maximum continuous stay from your reference date, and your next earliest legal entry date. All date calculations run 100% locally in your browser using integer UTC day math so daylight-saving transitions never skew totals by &plusmn;1 day.</p>
    <p style="font-size:14px;color:#334155;margin:0 0 14px 0;"><strong>Official EU Verification:</strong> Always double-check final admission limits on the <a href="${escapeHtml(SCHENGEN_OFFICIAL_CALCULATOR_URL)}" target="_blank" rel="noopener noreferrer">European Commission Short-Stay Calculator</a> and <a href="${escapeHtml(SCHENGEN_BORDERS_CODE_URL)}" target="_blank" rel="noopener noreferrer">Schengen Borders Code (Regulation (EU) 2016/399)</a>. Pair this tool with our <a href="/schengen-90-180-ees-etias-guide">Schengen 90/180 &amp; EES/ETIAS 2026 Guide</a> and <a href="/tools/schengen-bank-statement-calculator">Schengen Bank Statement Calculator</a>.</p>
    <h2 style="font-size:18px;font-weight:700;margin:0 0 8px 0;">Schengen Area Member States (${SCHENGEN_AREA_COUNTRIES.length} Countries — Combined 90-Day Pool)</h2>
    <ul style="padding-left:20px;margin:0 0 16px 0;columns:2;font-size:14px;">
      ${memberLinks}
    </ul>
    ${faqSsr}
  </section>`;
  }

  if (cleanPath === CUSTOMS_DUTY_ROUTE_PATH) {
    const customsRows = CUSTOMS_DUTY_RULES.map(
      (r) =>
        `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;"><strong>${escapeHtml(r.countryName)}</strong> (${escapeHtml(r.iso2.toUpperCase())})</td><td style="padding:8px 10px;">${escapeHtml(r.alcoholAllowance)}</td><td style="padding:8px 10px;">${escapeHtml(r.tobaccoAllowance)}</td><td style="padding:8px 10px;">${escapeHtml(r.cashDeclarationThreshold)}</td><td style="padding:8px 10px;"><a href="${escapeHtml(r.officialCustomsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.officialCustomsAuthority)}</a> · <a href="/immigration/${escapeHtml(r.iso2)}">Visa Hub</a></td></tr>`
    ).join('\n        ');
    const faqSsr = buildFaqSectionSsrHtml(
      CUSTOMS_DUTY_FAQ_HEADING,
      [...CUSTOMS_DUTY_FAQS]
    );
    return `<section aria-label="Customs &amp; Duty-Free Baggage Allowances" data-standalone-tool="customs-duty-guide" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <h2 style="font-size:20px;font-weight:800;margin:0 0 10px 0;">Country-by-Country Duty-Free Baggage &amp; Cash Limits (${CUSTOMS_DUTY_RULES.length} Destinations)</h2>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Compare typical adult duty-free alcohol, tobacco, gift/electronics, and currency declaration thresholds across 30 major travel destinations. Use the interactive search and filter pills to check strict biosecurity, vape/tobacco rules, and major shopping hubs.</p>
    <p style="font-size:13px;color:#475569;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;margin:0 0 16px 0;"><strong>Official-Source Notice:</strong> Allowances vary by traveler age, origin (such as EU vs. non-EU arrivals), and residency status. Confirm current statutory rules, gold limits, and medication rules directly on the linked official HTTPS customs portal before travel.</p>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:13px;background:#fff;margin:0 0 16px 0;">
      <thead>
        <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1;">
          <th style="text-align:left;padding:8px 10px;">Country</th>
          <th style="text-align:left;padding:8px 10px;">Alcohol</th>
          <th style="text-align:left;padding:8px 10px;">Tobacco</th>
          <th style="text-align:left;padding:8px 10px;">Cash Limit</th>
          <th style="text-align:left;padding:8px 10px;">Official Portal &amp; Hub</th>
        </tr>
      </thead>
      <tbody>
        ${customsRows}
      </tbody>
    </table>
    ${faqSsr}
  </section>`;
  }

  if (cleanPath === IDP_ROUTE_PATH) {
    const idpRows = DRIVING_PERMIT_RULES.map(
      (r) =>
        `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px 10px;"><strong>${escapeHtml(r.countryName)}</strong> (${escapeHtml(r.iso2.toUpperCase())})</td><td style="padding:8px 10px;">${escapeHtml(r.drivingSide)}</td><td style="padding:8px 10px;">${escapeHtml(r.convention)}</td><td style="padding:8px 10px;">${escapeHtml(r.idpRequired)}</td><td style="padding:8px 10px;"><a href="${escapeHtml(r.officialAuthorityUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.officialAuthorityName)}</a> · <a href="/immigration/${escapeHtml(r.iso2)}">Visa Hub</a></td></tr>`
    ).join('\n        ');
    const faqSsr = buildFaqSectionSsrHtml(IDP_FAQ_HEADING, [...IDP_FAQS]);
    return `<section aria-label="International Driving Permit (IDP) Rules" data-standalone-tool="international-driving-permit" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <h2 style="font-size:20px;font-weight:800;margin:0 0 10px 0;">Country-by-Country IDP &amp; Foreign License Rules (${DRIVING_PERMIT_RULES.length} Destinations)</h2>
    <p style="font-size:15px;color:#334155;margin:0 0 10px 0;">Compare driving side (left vs. right), 1949 Geneva vs. 1968 Vienna convention acceptance, and short-stay foreign license validity across 30 major travel and relocation destinations. Use the interactive search and filter pills to check left-hand traffic, right-hand traffic, or strict mandatory IDP destinations.</p>
    <p style="font-size:13px;color:#475569;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;margin:0 0 16px 0;"><strong>Official-Source Notice:</strong> VisaApply.org does not issue International Driving Permits. Only authorized national automobile associations or transport ministries issue valid IDPs. Confirm current rules, tolls, and rental insurance terms directly on the linked official HTTPS transport authority portal.</p>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;font-size:13px;background:#fff;margin:0 0 16px 0;">
      <thead>
        <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1;">
          <th style="text-align:left;padding:8px 10px;">Country</th>
          <th style="text-align:left;padding:8px 10px;">Driving Side</th>
          <th style="text-align:left;padding:8px 10px;">Convention</th>
          <th style="text-align:left;padding:8px 10px;">IDP Status</th>
          <th style="text-align:left;padding:8px 10px;">Official Portal &amp; Hub</th>
        </tr>
      </thead>
      <tbody>
        ${idpRows}
      </tbody>
    </table>
    ${faqSsr}
  </section>`;
  }

  return '';
}

function buildStaticDirectorySsrHtml(params: {
  cleanPath: string;
  canonicalUrl: string;
  title: string;
  description: string;
}): string {
  const { title, description, cleanPath } = params;
  const isFullDirectoryPage = cleanPath === '/' || cleanPath === '/immigration' || cleanPath === '/sitemap';
  const hubLinks = isFullDirectoryPage
    ? ''
    : buildActiveCountryHubDirectoryLinksHtml(undefined, { fullDirectory: false });
  const regionDirectoryHtml = isFullDirectoryPage ? buildTrendingAndRegionalDirectorySsrHtml() : '';
  const includeAllVerifiedRoutes =
    cleanPath === '/routes' || cleanPath === '/sitemap' || cleanPath === '/immigration';
  const verifiedRouteLinks = buildVerifiedBilateralDirectoryLinksHtml({
    includeAll: includeAllVerifiedRoutes,
  });
  const verifiedRouteCount = includeAllVerifiedRoutes
    ? Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).length
    : VERIFIED_BILATERAL_ROUTE_LINKS.length;
  const editorialGuideLinks = buildEditorialGuideLinksHtml();
  const standaloneToolSectionHtml = buildStandaloneToolSsrSection(cleanPath);
  const passportHubLinksHtml = ALL_PROGRAMMATIC_HUBS.filter((h) => h.kind === 'passport')
    .map((h) => `<li><a href="${escapeHtml(h.routePath)}">${escapeHtml(h.shortLabel)} (${escapeHtml(h.passportName)})</a></li>`)
    .join('\n');
  const isStudentToolRoute =
    cleanPath === '/student-visa-university' || cleanPath === '/scholarship-finder';
  const studentToolCompanionHtml = isStudentToolRoute
    ? `<aside aria-label="StudyAbroadFinder.com Companion Resource" style="border:1px solid #c7d2fe;background:#eef2ff;border-radius:12px;padding:16px;margin:0 0 20px 0;">
    <h2 style="font-size:18px;font-weight:700;margin:0 0 6px 0;">Compare Universities, Tuition &amp; Scholarships</h2>
    <p style="font-size:14px;color:#334155;margin:0 0 8px 0;">Explore accredited universities, annual tuition ranges, intake calendars, and international scholarships on our companion education portal StudyAbroadFinder.com.</p>
    <a href="${cleanPath === '/scholarship-finder' ? 'https://www.studyabroadfinder.com/scholarships' : 'https://www.studyabroadfinder.com'}" target="_blank" rel="noopener">Visit StudyAbroadFinder.com &rarr;</a>
  </aside>`
    : '';

  const isRootHomepage = cleanPath === '/';
  const homepageQuickAnswerHtml = isRootHomepage
    ? `<aside aria-label="Quick Answer" data-homepage-quick-answer="true" style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:14px 18px;margin:0 0 18px 0;font-size:15px;color:#0f172a;line-height:1.6;">
    <p style="margin:0;">${escapeHtml(HOMEPAGE_QUICK_ANSWER_TEXT)}</p>
  </aside>`
    : '';
  const homepageTrendingHtml = isRootHomepage
    ? `<section aria-label="${escapeHtml(HOMEPAGE_TRENDING_HEADING)}" data-homepage-trending="true" style="border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">${escapeHtml(HOMEPAGE_TRENDING_HEADING)}</h2>
    <ul style="padding-left:20px;margin:0;">
      ${HOMEPAGE_TRENDING_LINKS.map((item) => `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`).join('\n      ')}
    </ul>
  </section>`
    : '';
  const homepageFaqHtml = isRootHomepage
    ? buildFaqSectionSsrHtml(HOMEPAGE_FAQ_HEADING, [...HOMEPAGE_FAQS])
    : '';

  const isPetTravelRoute = cleanPath === PET_TRAVEL_ROUTE_PATH;
  const petTravelQuickAnswerHtml = isPetTravelRoute
    ? `<aside aria-label="Quick Answer" data-pet-travel-quick-answer="true" style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:14px 18px;margin:0 0 18px 0;font-size:15px;color:#0f172a;line-height:1.6;">
    <p style="margin:0;">${escapeHtml(PET_TRAVEL_QUICK_ANSWER)}</p>
  </aside>`
    : '';
  const isIntakes2027Route = cleanPath === INTAKES_2027_ROUTE_PATH;
  const intakes2027QuickAnswerHtml = isIntakes2027Route
    ? `<aside aria-label="Quick Answer" data-intakes-2027-quick-answer="true" style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:14px 18px;margin:0 0 18px 0;font-size:15px;color:#0f172a;line-height:1.6;">
    <p style="margin:0;">${escapeHtml(INTAKES_2027_QUICK_ANSWER)}</p>
  </aside>`
    : '';
  const isSchengenCalcRoute = cleanPath === SCHENGEN_CALC_ROUTE_PATH;
  const schengenCalcQuickAnswerHtml = isSchengenCalcRoute
    ? `<aside aria-label="Quick Answer" data-schengen-calc-quick-answer="true" style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:14px 18px;margin:0 0 18px 0;font-size:15px;color:#0f172a;line-height:1.6;">
    <p style="margin:0;">${escapeHtml(SCHENGEN_CALC_QUICK_ANSWER)}</p>
  </aside>`
    : '';
  const isCustomsDutyRoute = cleanPath === CUSTOMS_DUTY_ROUTE_PATH;
  const customsDutyQuickAnswerHtml = isCustomsDutyRoute
    ? `<aside aria-label="Quick Answer" data-customs-duty-quick-answer="true" style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:14px 18px;margin:0 0 18px 0;font-size:15px;color:#0f172a;line-height:1.6;">
    <p style="margin:0;">${escapeHtml(CUSTOMS_DUTY_QUICK_ANSWER)}</p>
  </aside>`
    : '';
  const isIdpRoute = cleanPath === IDP_ROUTE_PATH;
  const idpQuickAnswerHtml = isIdpRoute
    ? `<aside aria-label="Quick Answer" data-idp-quick-answer="true" style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:14px 18px;margin:0 0 18px 0;font-size:15px;color:#0f172a;line-height:1.6;">
    <p style="margin:0;">${escapeHtml(IDP_QUICK_ANSWER)}</p>
  </aside>`
    : '';

  const isRoutesPage = cleanPath === '/routes';
  const routesIndiaQuickAnswersHtml = isRoutesPage
    ? `<section aria-label="India Passport Quick Visa Answers (2026)" data-routes-india-intent="true" style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:18px;margin:0 0 22px 0;">
    <h2 style="font-size:19px;font-weight:800;margin:0 0 10px 0;color:#0f172a;">India Passport Quick Visa Answers (2026) — Indian Citizens Guide (भारत से वीज़ा गाइड)</h2>
    <ul style="padding-left:20px;margin:0;font-size:14px;color:#1e293b;line-height:1.65;">
      <li><strong>Do Indians need a visa? (Kya Indians ko visa chahiye?)</strong> Most international destinations require either a visa-free stamp, online e-Visa, Visa on Arrival (VOA), or advance sticker visa for ordinary Indian passport holders. Select <em>India (IN)</em> as your origin above to check each country&apos;s bilateral status.</li>
      <li><strong>Visa-free / e-Visa / Sticker visa status:</strong> Compare verified destination lists directly at <a href="/evisa-countries-for-indians">eVisa Countries for Indians (2026)</a>, <a href="/visa-on-arrival-countries-for-indians">Visa on Arrival Countries for Indians (2026)</a>, and <a href="/schengen-visa-checklist-2026">Schengen 29-State Checklist</a>.</li>
      <li><strong>Official fees &amp; application steps (Fees aur apply karne ka tarika):</strong> Always pay statutory government fees directly on official HTTPS embassy or e-Visa portals linked in each corridor guide ($0 VisaApply.org service fee). Estimate budgets with our <a href="/tools/cost-calculator">Visa Cost Calculator</a> and prepare drafts locally with <a href="/tools/visa-form-autofill">Smart Visa Form Auto-Fill</a>.</li>
    </ul>
  </section>`
    : '';

  return `<header style="max-width:1120px;margin:0 auto;padding:16px 16px 0;font-family:system-ui,sans-serif;">
  <nav aria-label="Primary navigation" style="display:flex;flex-wrap:wrap;gap:14px;font-size:13px;font-weight:700;padding-bottom:12px;border-bottom:1px solid #e2e8f0;">
    <a href="/">Home</a>
    <a href="/country">All 249 Countries Directory</a>
    <a href="/immigration">Global Immigration Hub</a>
    <a href="/routes">61,752 Visa Routes</a>
    <a href="/tools/visa-cover-letter-generator">Free Visa Tools</a>
    <a href="/golden-visa">Golden Visa</a>
    <a href="/blogs">Visa Blogs</a>
    <a href="/sitemap">HTML Sitemap</a>
  </nav>
</header>
<main style="max-width:1120px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;color:#0f172a;line-height:1.6;">
  ${cleanPath !== '/' ? `<nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:14px;color:#475569;"><a href="/">Home</a> &rsaquo; <span>${escapeHtml(isPetTravelRoute ? 'Pet Travel Hub' : isIntakes2027Route ? INTAKES_2027_BREADCRUMB_NAME : isSchengenCalcRoute ? SCHENGEN_CALC_BREADCRUMB_NAME : isCustomsDutyRoute ? CUSTOMS_DUTY_BREADCRUMB_NAME : isIdpRoute ? IDP_BREADCRUMB_NAME : title.replace(/\s*[–—|]\s*VisaApply\.org.*$/i, ''))}</span></nav>` : ''}
  <h1 style="font-size:28px;font-weight:800;margin:0 0 12px 0;">${escapeHtml(isPetTravelRoute ? PET_TRAVEL_H1 : isIntakes2027Route ? INTAKES_2027_H1 : isSchengenCalcRoute ? SCHENGEN_CALC_H1 : isCustomsDutyRoute ? CUSTOMS_DUTY_H1 : isIdpRoute ? IDP_H1 : title)}</h1>
  ${homepageQuickAnswerHtml}${petTravelQuickAnswerHtml}${intakes2027QuickAnswerHtml}${schengenCalcQuickAnswerHtml}${customsDutyQuickAnswerHtml}${idpQuickAnswerHtml}
  <p style="font-size:16px;color:#334155;margin:0 0 20px 0;">${escapeHtml(description)}</p>
  ${homepageTrendingHtml}
  ${routesIndiaQuickAnswersHtml}
  ${standaloneToolSectionHtml}
  ${studentToolCompanionHtml}
  <nav aria-label="Core Visa Directories">
    ${regionDirectoryHtml}
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Passport Power &amp; Visa-Free Hubs (2026)</h2>
    <ul style="padding-left:20px;margin:0 0 20px 0;">
      ${passportHubLinksHtml}
      <li><a href="/evisa-countries-for-indians">eVisa Countries for Indians (2026)</a></li>
      <li><a href="/visa-on-arrival-countries-for-indians">Visa on Arrival Countries for Indians (2026)</a></li>
      <li><a href="/schengen-visa-checklist-2026">Schengen 29-State Visa Checklist (2026)</a></li>
    </ul>
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Primary Global Visa &amp; Immigration Directories</h2>
    <ul style="padding-left:20px;margin:0 0 20px 0;">
      <li><a href="/country">All 249 Countries Directory</a></li>
      <li><a href="/immigration">Global Immigration Hub (${CANONICAL_ACTIVE_COUNTRY_CODES_14.length} Verified Countries)</a></li>
      <li><a href="/routes">All Bilateral Visa Routes Directory</a></li>
      <li><a href="/blogs">Verified Editorial Visa Guides</a></li>
      <li><a href="/verification">Official Government Sources &amp; Verification Registry</a></li>
      <li><a href="/golden-visa">Golden Visa &amp; Residency by Investment Guide</a></li>
      <li><a href="/work-permit-guide">Global Work Permits &amp; Skilled Migration Guide</a></li>
      <li><a href="/student-visa-university">International Student Visas &amp; Universities</a></li>
      <li><a href="/sponsorship-finder">Visa Sponsorship Employer Directory</a></li>
      <li><a href="/scholarship-finder">Global International Scholarship Finder</a></li>
      <li><a href="/atlys-vs-visaapply">Atlys vs VisaApply.org Comparison</a></li>
      <li><a href="/sitemap">Complete HTML Sitemap</a></li>
    </ul>
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Free Visa Calculators, Document Builders &amp; Planning Tools</h2>
    <ul style="padding-left:20px;margin:0 0 20px 0;">
      <li><a href="/tools/visa-form-autofill">Smart Visa Form Auto-Fill Assistant (100% Private Local Drafts)</a></li>
      <li><a href="/tools/visa-cover-letter-generator">Free Visa Cover Letter Generator (2026 Presets)</a></li>
      <li><a href="/tools/visa-photo-resizer-300-dpi">Visa Photo Resizer 300 DPI (35x45mm, 2x2&quot;, Canada 50x70mm)</a></li>
      <li><a href="/tools/schengen-bank-statement-calculator">Schengen Bank Statement &amp; Daily Subsistence Calculator</a></li>
      <li><a href="/tools/visa-comparison">Visa Comparison Tool</a></li>
      <li><a href="/tools/cost-calculator">Visa &amp; Relocation Cost Calculator</a></li>
      <li><a href="/tools/funds-calculator">Proof of Funds Calculator</a></li>
      <li><a href="/tools/stay-calculator">Schengen 90/180 Stay Duration Calculator</a></li>
      <li><a href="/tools/timeline-planner">Visa Application Timeline Planner</a></li>
      <li><a href="/tools/document-checklist">Free Visa Document Checklist Builder</a></li>
      <li><a href="/tools/readiness-checker">Visa Application Readiness Checker</a></li>
      <li><a href="/tools/eligibility-checker">Visa &amp; Immigration Eligibility Checker</a></li>
      <li><a href="/tools/family-planner">Family &amp; Dependent Visa Planner</a></li>
      <li><a href="/tools/source-verifier">Official Immigration Source Verifier</a></li>
      <li><a href="/tools/intelligence-hub">Global Visa Intelligence &amp; Planning Hub</a></li>
      <li><a href="/cover-letter-generator">Free Visa Cover Letter Generator</a></li>
      <li><a href="/sop-generator">Free Student SOP Generator</a></li>
      <li><a href="/photo-resizer">Biometric Visa Photo Resizer</a></li>
      <li><a href="/visa-map">Interactive Global Visa Map</a></li>
      <li><a href="/multi-country-planner">Multi-Country Trip Visa Planner</a></li>
      <li><a href="/embassy-slot-alert">Embassy Slot Alert</a></li>
      <li><a href="/visa-tracking">Official Visa Tracking Portals</a></li>
      <li><a href="/visa-rejection-appeal">Visa Rejection Appeal Guide</a></li>
      <li><a href="/bank-statement-guide">Bank Statement Guide for Visa</a></li>
      <li><a href="/travel-insurance-compare">Travel Insurance Criteria Compare</a></li>
      <li><a href="/esim-249">eSIM for 249 Countries</a></li>
      <li><a href="/forex-card-compare">Forex Card Compare</a></li>
      <li><a href="/dummy-ticket">Flight &amp; Hotel Reservation Guide</a></li>
      <li><a href="/passport-seva-guide">Passport Seva Guide</a></li>
      <li><a href="/oci-pio-guide">OCI / PIO Card Guide</a></li>
      <li><a href="/pet-travel">Pet Travel &amp; Rabies Titer Hub (2026)</a></li>
      <li><a href="/2027-pr-work-permit-intakes">2027 PR &amp; Work Permit Intakes Tracker</a></li>
      <li><a href="/tools/schengen-calculator">Schengen 90/180-Day Rolling Counter</a></li>
      <li><a href="/customs-duty-guide">Customs &amp; Duty-Free Baggage Allowance Guide</a></li>
      <li><a href="/international-driving-permit">International Driving Permit (IDP) &amp; Road Rules Guide</a></li>
      <li><a href="/flights">International Flight &amp; Hotel Search</a></li>
    </ul>
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Verified Published Editorial Guides</h2>
    <ul style="padding-left:20px;margin:0 0 20px 0;">${editorialGuideLinks}</ul>
    ${hubLinks ? `<h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Verified Active Country Immigration Hubs (${CANONICAL_ACTIVE_COUNTRY_CODES_14.length} Countries)</h2>\n    <ul style="padding-left:20px;margin:0 0 20px 0;">${hubLinks}</ul>` : ''}
    <h2 style="font-size:20px;font-weight:700;margin:0 0 10px 0;">Verified Bilateral Routes (${verifiedRouteCount} Overrides)</h2>
    <ul style="padding-left:20px;margin:0 0 20px 0;">${verifiedRouteLinks}</ul>
  </nav>
  ${homepageFaqHtml}
</main>
<footer style="max-width:1120px;margin:0 auto;padding:16px;border-top:1px solid #e2e8f0;font-family:system-ui,sans-serif;font-size:13px;color:#475569;">
  <p style="margin:0 0 6px 0;"><a href="/country">All 249 Countries Directory</a> • <a href="/immigration">Global Immigration Hub</a> • <a href="/tools/visa-cover-letter-generator">Free Visa Tools</a> • <a href="/sitemap">Complete HTML Sitemap</a> • <a href="/about">About &amp; Editorial Policy</a> • <a href="/contact">Contact</a> • <a href="/privacy">Privacy Policy</a> • <a href="/terms">Terms of Service</a></p>
</footer>`;
}

/**
 * Injects the SSR metadata, canonical URL, language/RTL attributes, JSON-LD, and pre-rendered semantic HTML into the base index.html template.
 */
export function injectSsrPayloadIntoHtml(rawHtmlTemplate: string, payload: SsrRouteRenderResult): string {
  const safeTitle = escapeHtml(payload.title);
  const safeDesc = escapeHtml(payload.description);
  const safeCanonical = escapeHtml(payload.canonicalUrl);
  const safeOgImage = escapeHtml(resolveValidOgImageUrl(payload.ogImage));
  const safeRobots = escapeHtml(payload.robots);
  const safeLang = escapeHtml(payload.htmlLang || 'en');
  const safeDir = payload.htmlDir === 'rtl' ? 'rtl' : 'ltr';
  const safeOgLocale = escapeHtml(payload.ogLocale || 'en_US');
  const isNotFound = payload.statusCode === 404;

  const alternates =
    isNotFound || payload.robots.includes('noindex')
      ? []
      : getHreflangAlternatesForRoute(payload.cleanPath, 'https://www.visaapply.org');
  const hreflangBlock = alternates
    .map((alt) => `    <link rel="alternate" hreflang="${escapeHtml(alt.hreflang)}" href="${escapeHtml(alt.href)}" />`)
    .join('\n');

  let html = rawHtmlTemplate
    .replace(/<html\b[^>]*>/i, `<html lang="${safeLang}" dir="${safeDir}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="title"\s+content="[^"]*"\s*\/?>/i, `<meta name="title" content="${safeTitle}" />`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${safeRobots}" />`)
    .replace(/<meta\s+name="googlebot"\s+content="[^"]*"\s*\/?>/i, `<meta name="googlebot" content="${safeRobots}" />`)
    .replace(/<meta\s+name="bingbot"\s+content="[^"]*"\s*\/?>/i, `<meta name="bingbot" content="${safeRobots}" />`)
    .replace(/\s*<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*\/?>/gi, '')
    .replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:type" content="${escapeHtml(payload.ogType)}" />`)
    .replace(/<meta\s+property="og:locale"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:locale" content="${safeOgLocale}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${safeDesc}" />`)
    .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${safeOgImage}" />`)
    .replace(
      /<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:secure_url" content="${safeOgImage}" />`
    )
    .replace(/<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:image:alt" content="${safeTitle}" />`)
    .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${safeTitle}" />`)
    .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${safeDesc}" />`)
    .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${safeOgImage}" />`)
    .replace(/<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:image:alt" content="${safeTitle}" />`);

  if (isNotFound || !safeCanonical) {
    html = html
      .replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, '')
      .replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi, '')
      .replace(/\s*<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/gi, '');
  } else {
    html = html
      .replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        `<link rel="canonical" href="${safeCanonical}" />${hreflangBlock ? `\n${hreflangBlock}` : ''}`
      )
      .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${safeCanonical}" />`)
      .replace(/<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:url" content="${safeCanonical}" />`);
  }

  // Inject route-specific JSON-LD script before </head> when non-empty
  if (payload.jsonLdGraph && Object.keys(payload.jsonLdGraph).length > 0) {
    const jsonLdScript = `<script id="ssr-route-jsonld" type="application/ld+json">${JSON.stringify(payload.jsonLdGraph)}</script>`;
    html = html.replace('</head>', `${jsonLdScript}\n</head>`);
  }

  // Inject pre-rendered semantic HTML inside <div id="root"></div> so crawlers index complete content before JS hydration
  html = html.replace(/<div\s+id="root"\s*><\/div>/i, `<div id="root">${payload.ssrBodyHtml}</div>`);

  return html;
}
