/**
 * Canonical SSR Publication & Verification Registry
 * Strictly derived from canonical static catalog data/ & public/catalog/.
 * Bundled by @vercel/node into api/render.ts via explicit Node.js ESM imports.
 */

export const CANONICAL_ACTIVE_COUNTRY_CODES_14 = [
  'ae',
  'au',
  'ca',
  'de',
  'es',
  'fr',
  'gb',
  'in',
  'it',
  'jp',
  'nz',
  'pt',
  'sg',
  'us',
] as const;

export const CANONICAL_ACTIVE_COUNTRY_SET = new Set<string>(CANONICAL_ACTIVE_COUNTRY_CODES_14);

export interface CanonicalCountryPortalMeta {
  isoCode: string;
  countryName: string;
  officialDomain: string;
  primaryPortalUrl: string;
  consularPortalUrl: string;
  authorityName: string;
  verifiedProgramCount: number;
  officialSourceCount: number;
  availableCategories: string[];
  lastReviewedAt: string;
}

export const CANONICAL_ACTIVE_COUNTRY_PORTALS: Record<string, CanonicalCountryPortalMeta> = {
  ae: {
    isoCode: 'AE',
    countryName: 'United Arab Emirates',
    officialDomain: 'u.ae',
    primaryPortalUrl: 'https://u.ae/en/information-and-services/visa-and-emirates-id',
    consularPortalUrl: 'https://icp.gov.ae/',
    authorityName: 'Federal Authority for Identity, Citizenship, Customs and Port Security (ICP) & GDRFA Dubai',
    verifiedProgramCount: 2,
    officialSourceCount: 5,
    availableCategories: ['business', 'family'],
    lastReviewedAt: '2026-11-10',
  },
  au: {
    isoCode: 'AU',
    countryName: 'Australia',
    officialDomain: 'immi.homeaffairs.gov.au',
    primaryPortalUrl: 'https://immi.homeaffairs.gov.au/',
    consularPortalUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing',
    authorityName: 'Australian Department of Home Affairs',
    verifiedProgramCount: 3,
    officialSourceCount: 3,
    availableCategories: ['family', 'pr', 'work'],
    lastReviewedAt: '2026-11-10',
  },
  ca: {
    isoCode: 'CA',
    countryName: 'Canada',
    officialDomain: 'canada.ca',
    primaryPortalUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship.html',
    consularPortalUrl: 'https://www.ircc.canada.ca/',
    authorityName: 'Immigration, Refugees and Citizenship Canada (IRCC)',
    verifiedProgramCount: 4,
    officialSourceCount: 5,
    availableCategories: ['citizenship', 'family', 'pr'],
    lastReviewedAt: '2026-11-10',
  },
  de: {
    isoCode: 'DE',
    countryName: 'Germany',
    officialDomain: 'make-it-in-germany.com',
    primaryPortalUrl: 'https://www.make-it-in-germany.com/en/',
    consularPortalUrl: 'https://www.auswaertiges-amt.de/en/visa-service',
    authorityName: 'Federal Office for Migration and Refugees (BAMF) & Make it in Germany',
    verifiedProgramCount: 3,
    officialSourceCount: 6,
    availableCategories: ['family', 'work'],
    lastReviewedAt: '2026-11-10',
  },
  es: {
    isoCode: 'ES',
    countryName: 'Spain',
    officialDomain: 'exteriores.gob.es',
    primaryPortalUrl: 'https://www.inclusion.gob.es/web/migraciones',
    consularPortalUrl: 'https://www.exteriores.gob.es/en/ServiciosAlCiudadano/Paginas/Visados.aspx',
    authorityName: 'Ministry of Inclusion, Social Security and Migration (Extranjería Spain)',
    verifiedProgramCount: 2,
    officialSourceCount: 4,
    availableCategories: ['digital_nomad', 'family'],
    lastReviewedAt: '2026-11-10',
  },
  fr: {
    isoCode: 'FR',
    countryName: 'France',
    officialDomain: 'service-public.fr',
    primaryPortalUrl: 'https://france-visas.gouv.fr/en/web/france-visas/',
    consularPortalUrl: 'https://administration-etrangers-en-france.interieur.gouv.fr/',
    authorityName: 'Ministry of the Interior & Overseas France (ANEF / France-Visas)',
    verifiedProgramCount: 1,
    officialSourceCount: 4,
    availableCategories: ['work'],
    lastReviewedAt: '2026-11-10',
  },
  gb: {
    isoCode: 'GB',
    countryName: 'United Kingdom',
    officialDomain: 'gov.uk',
    primaryPortalUrl: 'https://www.gov.uk/browse/visas-immigration',
    consularPortalUrl: 'https://www.gov.uk/check-uk-visa',
    authorityName: 'UK Home Office (Visas and Immigration)',
    verifiedProgramCount: 4,
    officialSourceCount: 6,
    availableCategories: ['business', 'family', 'work'],
    lastReviewedAt: '2026-11-10',
  },
  in: {
    isoCode: 'IN',
    countryName: 'India',
    officialDomain: 'indianvisaonline.gov.in',
    primaryPortalUrl: 'https://indianvisaonline.gov.in/',
    consularPortalUrl: 'https://www.mha.gov.in/en/divisionofmha/foreigner-division',
    authorityName: 'Ministry of Home Affairs (MHA) & Bureau of Immigration India',
    verifiedProgramCount: 0,
    officialSourceCount: 3,
    availableCategories: [],
    lastReviewedAt: '2026-11-10',
  },
  it: {
    isoCode: 'IT',
    countryName: 'Italy',
    officialDomain: 'vistoperitalia.esteri.it',
    primaryPortalUrl: 'https://vistoperitalia.esteri.it/home/en',
    consularPortalUrl: 'https://www.interno.gov.it/it/temi/immigrazione-e-asilo',
    authorityName: 'Ministry of Foreign Affairs (Visto per Italia) & Ministry of Interior',
    verifiedProgramCount: 0,
    officialSourceCount: 3,
    availableCategories: [],
    lastReviewedAt: '2026-11-10',
  },
  jp: {
    isoCode: 'JP',
    countryName: 'Japan',
    officialDomain: 'moj.go.jp',
    primaryPortalUrl: 'https://www.moj.go.jp/isa/index.html',
    consularPortalUrl: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
    authorityName: 'Immigration Services Agency of Japan (ISA) & MOFA Japan',
    verifiedProgramCount: 0,
    officialSourceCount: 3,
    availableCategories: [],
    lastReviewedAt: '2026-11-10',
  },
  nz: {
    isoCode: 'NZ',
    countryName: 'New Zealand',
    officialDomain: 'immigration.govt.nz',
    primaryPortalUrl: 'https://www.immigration.govt.nz/',
    consularPortalUrl: 'https://www.immigration.govt.nz/new-zealand-visas',
    authorityName: 'Immigration New Zealand (INZ)',
    verifiedProgramCount: 0,
    officialSourceCount: 3,
    availableCategories: [],
    lastReviewedAt: '2026-11-10',
  },
  pt: {
    isoCode: 'PT',
    countryName: 'Portugal',
    officialDomain: 'aima.gov.pt',
    primaryPortalUrl: 'https://aima.gov.pt/en',
    consularPortalUrl: 'https://vistos.mne.gov.pt/en/',
    authorityName: 'Agency for Integration, Migration and Asylum (AIMA) & MFA Portugal',
    verifiedProgramCount: 2,
    officialSourceCount: 5,
    availableCategories: ['digital_nomad'],
    lastReviewedAt: '2026-11-10',
  },
  sg: {
    isoCode: 'SG',
    countryName: 'Singapore',
    officialDomain: 'ica.gov.sg',
    primaryPortalUrl: 'https://www.ica.gov.sg/',
    consularPortalUrl: 'https://www.mom.gov.sg/passes-and-permits',
    authorityName: 'Immigration & Checkpoints Authority (ICA) & Ministry of Manpower (MOM)',
    verifiedProgramCount: 0,
    officialSourceCount: 3,
    availableCategories: [],
    lastReviewedAt: '2026-11-10',
  },
  us: {
    isoCode: 'US',
    countryName: 'United States',
    officialDomain: 'uscis.gov',
    primaryPortalUrl: 'https://www.uscis.gov/',
    consularPortalUrl: 'https://travel.state.gov/content/travel/en/us-visas.html',
    authorityName: 'U.S. Citizenship and Immigration Services (USCIS) & U.S. Department of State (DOS)',
    verifiedProgramCount: 7,
    officialSourceCount: 8,
    availableCategories: ['business', 'citizenship', 'family', 'pr', 'tourist', 'work'],
    lastReviewedAt: '2026-11-10',
  },
};

export interface CanonicalPublishedEditorialMeta {
  slug: string;
  title: string;
  description: string;
  originIso: string;
  destinationIso: string;
  category: string;
  publicationDate: string;
  updatedDate: string;
  officialReferences: string[];
  summaryPoints: string[];
}

export const CANONICAL_PUBLISHED_EDITORIAL_GUIDES: Record<string, CanonicalPublishedEditorialMeta> = {
  'in-to-ca-tourist': {
    slug: 'in-to-ca-tourist',
    title: 'India to Canada Tourist Visa (Visitor Visa) Complete Guide',
    description:
      'Planning a trip from India to Canada? This guide covers official IRCC requirements for a Canadian Visitor Visa (Temporary Resident Visa - TRV).',
    originIso: 'in',
    destinationIso: 'ca',
    category: 'tourist',
    publicationDate: '2026-11-23',
    updatedDate: '2026-11-23',
    officialReferences: [
      'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html',
    ],
    summaryPoints: [
      'Official Visa Fees & Biometrics: Set by the Government of Canada and subject to regulatory updates; always verify current fee amounts directly on the official IRCC fee schedule.',
      'Core Supporting Documentation: Valid passport, proof of financial support, travel itinerary and purpose of visit, and evidence of ties to home country.',
      'Official Application Process: Review official eligibility on the Government of Canada Visit Canada portal, submit online via the IRCC portal, upload documents, and attend biometrics if instructed.',
    ],
  },
  'us-to-uk-tourist': {
    slug: 'us-to-uk-tourist',
    title: 'United States to United Kingdom Standard Visitor Visa Guide',
    description:
      'Traveling from the United States to the United Kingdom? Review official UK Electronic Travel Authorisation (ETA) and Standard Visitor Visa guidance on GOV.UK.',
    originIso: 'us',
    destinationIso: 'gb',
    category: 'tourist',
    publicationDate: '2026-11-23',
    updatedDate: '2026-11-23',
    officialReferences: [
      'https://www.gov.uk/standard-visitor',
      'https://www.gov.uk/guidance/apply-for-an-electronic-travel-authorisation-eta',
    ],
    summaryPoints: [
      'Entry Pathways & Official Fees: Depending on citizenship, US residents and citizens may require either an Electronic Travel Authorisation (ETA) or a Standard Visitor Visa administered by UK Visas and Immigration (UKVI). Verify current fees directly on GOV.UK.',
      'General Supporting Documentation: Valid passport (and proof of legal US residence status if applicable), documentation of sufficient financial means, accommodation and return travel details.',
      'Official Application Steps: Check visa or ETA requirement on GOV.UK, complete the online application on GOV.UK, attend biometrics at an approved application support center if required, and follow UKVI instructions.',
    ],
  },
};

export const CANONICAL_DRAFT_EDITORIAL_SLUGS = new Set<string>([
  'ga-to-fj-student',
  'ga-to-fj-work',
  'jp-to-ae-business',
]);

export const CANONICAL_EXPIRED_OR_QUARANTINED_PROGRAM_IDS = new Set<string>([
  'pt-golden-visa-expired-realestate',
]);

export const CANONICAL_UNINHABITED_TERRITORIES = new Set<string>([
  'aq',
  'bv',
  'gs',
  'hm',
  'io',
  'tf',
  'um',
]);

export interface CanonicalBilateralRouteOverrideMeta {
  corridorKey: string;
  originIso: string;
  destinationIso: string;
  entryType: string;
  maxStayDays: number | null;
  feeSummary: string;
  processingTimeSummary: string;
  eligibilitySummary: string;
  officialSourceUrl: string;
  officialSourceTitle: string;
  lastVerifiedDate: string;
}

/**
 * Strictly the 3 canonical verified bilateral route overrides present in data/routes/overrides/*.json
 * and public/catalog/index-routes.e6fd26de57.json.
 */
export const CANONICAL_BILATERAL_ROUTE_OVERRIDES: Record<string, CanonicalBilateralRouteOverrideMeta> = {
  'us-to-ae': {
    corridorKey: 'us-to-ae',
    originIso: 'us',
    destinationIso: 'ae',
    entryType: 'visa_on_arrival',
    maxStayDays: 30,
    feeSummary: 'Verify current Visa on Arrival schedule on UAE ICP portal (icp.gov.ae)',
    processingTimeSummary: 'Issued on Arrival at Dubai / Abu Dhabi Airport Immigration (subject to ICP eligibility)',
    eligibilitySummary:
      'Visa-on-arrival entry at Dubai, Abu Dhabi, and Sharjah airports for eligible United States ordinary passport holders.',
    officialSourceUrl: 'https://icp.gov.ae/',
    officialSourceTitle: 'UAE ICP Consular Portal',
    lastVerifiedDate: '2026-11-10',
  },
  'us-to-in': {
    corridorKey: 'us-to-in',
    originIso: 'us',
    destinationIso: 'in',
    entryType: 'evisa',
    maxStayDays: 180,
    feeSummary: 'Verify current official e-Visa fee schedule on indianvisaonline.gov.in',
    processingTimeSummary: 'Verify current online e-Visa processing window on indianvisaonline.gov.in',
    eligibilitySummary:
      'Electronic Visa (e-Visa) and consular visitor pathways for United States passport holders traveling to India.',
    officialSourceUrl: 'https://www.mha.gov.in/en/divisionofmha/foreigner-division',
    officialSourceTitle: 'India MHA Consular Portal',
    lastVerifiedDate: '2026-11-10',
  },
  'ae-to-us': {
    corridorKey: 'ae-to-us',
    originIso: 'ae',
    destinationIso: 'us',
    entryType: 'embassy_visa',
    maxStayDays: 180,
    feeSummary: 'Verify current nonimmigrant MRV fee schedule on travel.state.gov',
    processingTimeSummary: 'Check current appointment wait times at U.S. Embassy Abu Dhabi / U.S. Consulate Dubai (travel.state.gov)',
    eligibilitySummary:
      'B1/B2 Visitor and nonimmigrant consular visa pathways in the United States for UAE citizens and residents.',
    officialSourceUrl: 'https://travel.state.gov/content/travel/en/us-visas.html',
    officialSourceTitle: 'US Department of State Consular Portal',
    lastVerifiedDate: '2026-11-10',
  },
};

export function getCanonicalBilateralRouteOverride(
  fromCode: string,
  toCode: string
): CanonicalBilateralRouteOverrideMeta | null {
  const cleanFrom = String(fromCode || '').trim().toLowerCase();
  const cleanTo = String(toCode || '').trim().toLowerCase();
  if (!cleanFrom || !cleanTo || cleanFrom === cleanTo) {
    return null;
  }
  const routeKey = `${cleanFrom}-to-${cleanTo}`;
  if (Object.prototype.hasOwnProperty.call(CANONICAL_BILATERAL_ROUTE_OVERRIDES, routeKey)) {
    return CANONICAL_BILATERAL_ROUTE_OVERRIDES[routeKey];
  }
  return null;
}

export function isCanonicalVerifiedBilateralRoute(
  fromCode: string,
  toCode: string
): boolean {
  return Boolean(getCanonicalBilateralRouteOverride(fromCode, toCode));
}

export interface CanonicalVerifiedSsrProgramEntry {
  url: string;
  code: string;
  id: string;
  name: string;
  category: string;
  officialUrl: string;
  sourceType: 'STATIC_CATALOG';
}

/**
 * Strictly the 28 canonical verified statutory immigration programs present in data/programs/*.json
 * and public/catalog/index-programs.52b20ae611.json (AVAILABLE_VERIFIED + PUBLISHED across 9 active countries).
 */
export const CANONICAL_VERIFIED_SSR_PROGRAMS: Record<string, CanonicalVerifiedSsrProgramEntry> = {
  '/visa/au/au-partner-visa-820-801': {
    url: '/visa/au/au-partner-visa-820-801',
    code: 'au',
    id: 'au-partner-visa-820-801',
    name: 'Australia Partner Visa (Subclass 820/801 Onshore & 309/100 Offshore)',
    category: 'family',
    officialUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/partner-onshore-820-801',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/au/au-skilled-independent-189': {
    url: '/visa/au/au-skilled-independent-189',
    code: 'au',
    id: 'au-skilled-independent-189',
    name: 'Skilled Independent Visa (Subclass 189)',
    category: 'pr',
    officialUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/au/au-tss-482-work': {
    url: '/visa/au/au-tss-482-work',
    code: 'au',
    id: 'au-tss-482-work',
    name: 'Skills in Demand Visa (Subclass 482)',
    category: 'work',
    officialUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skills-in-demand-visa-subclass-482',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/ca/ca-citizenship': {
    url: '/visa/ca/ca-citizenship',
    code: 'ca',
    id: 'ca-citizenship',
    name: 'Canadian Citizenship by Naturalization',
    category: 'citizenship',
    officialUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-citizenship/become-canadian-citizen.html',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/ca/ca-express-entry': {
    url: '/visa/ca/ca-express-entry',
    code: 'ca',
    id: 'ca-express-entry',
    name: 'Express Entry Selection System (IRPA)',
    category: 'pr',
    officialUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry.html',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/ca/ca-family-sponsorship': {
    url: '/visa/ca/ca-family-sponsorship',
    code: 'ca',
    id: 'ca-family-sponsorship',
    name: 'Canada Family Class - Spouse, Partner & Dependent Child Sponsorship',
    category: 'family',
    officialUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/family-sponsorship/spouse-partner-children.html',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/ca/ca-pnp-provincial': {
    url: '/visa/ca/ca-pnp-provincial',
    code: 'ca',
    id: 'ca-pnp-provincial',
    name: 'Provincial Nominee Program (PNP)',
    category: 'pr',
    officialUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/provincial-nominees.html',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/de/de-eu-blue-card': {
    url: '/visa/de/de-eu-blue-card',
    code: 'de',
    id: 'de-eu-blue-card',
    name: 'Germany EU Blue Card (Blaue Karte EU)',
    category: 'work',
    officialUrl: 'https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/de/de-family-reunification': {
    url: '/visa/de/de-family-reunification',
    code: 'de',
    id: 'de-family-reunification',
    name: 'Germany Family Reunification Visa (Familienzusammenführung)',
    category: 'family',
    officialUrl: 'https://www.make-it-in-germany.com/en/living-in-germany/family-reunification',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/de/de-opportunity-card': {
    url: '/visa/de/de-opportunity-card',
    code: 'de',
    id: 'de-opportunity-card',
    name: 'Opportunity Card Germany (Chancenkarte)',
    category: 'work',
    officialUrl: 'https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/es/es-digital-nomad-visa': {
    url: '/visa/es/es-digital-nomad-visa',
    code: 'es',
    id: 'es-digital-nomad-visa',
    name: 'Spain Digital Nomad Visa (Teletrabajo de Carácter Internacional)',
    category: 'digital_nomad',
    officialUrl: 'https://www.exteriores.gob.es/en/ServiciosAlCiudadano/Paginas/Visados/Visado-de-teletrabajo-de-caracter-internacional.aspx',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/es/es-family-reunification': {
    url: '/visa/es/es-family-reunification',
    code: 'es',
    id: 'es-family-reunification',
    name: 'Spain Family Reunification Visa (Reagrupación Familiar)',
    category: 'family',
    officialUrl: 'https://www.inclusion.gob.es/web/migraciones/reagrupacion-familiar',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/fr/fr-talent-passport': {
    url: '/visa/fr/fr-talent-passport',
    code: 'fr',
    id: 'fr-talent-passport',
    name: 'France Talent Passport (Passeport Talent)',
    category: 'work',
    officialUrl: 'https://www.service-public.fr/particuliers/vosdroits/F16922',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/pt/pt-d7-passive-income': {
    url: '/visa/pt/pt-d7-passive-income',
    code: 'pt',
    id: 'pt-d7-passive-income',
    name: 'Portugal D7 Passive Income & Retirement Residence Visa',
    category: 'digital_nomad',
    officialUrl: 'https://vistos.mne.gov.pt/en/national-visas/residence-permits/retirement-or-religious-purposes',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/pt/pt-d8-digital-nomad': {
    url: '/visa/pt/pt-d8-digital-nomad',
    code: 'pt',
    id: 'pt-d8-digital-nomad',
    name: 'Portugal D8 Digital Nomad Visa (Remote Work Visa)',
    category: 'digital_nomad',
    officialUrl: 'https://vistos.mne.gov.pt/en/national-visas/residence-permits/remote-work',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/ae/uae-family-residence': {
    url: '/visa/ae/uae-family-residence',
    code: 'ae',
    id: 'uae-family-residence',
    name: 'UAE Family Residence Visa (Sponsoring Family Members)',
    category: 'family',
    officialUrl: 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/sponsoring-family-members-residence-visa',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/ae/uae-golden-visa-investor': {
    url: '/visa/ae/uae-golden-visa-investor',
    code: 'ae',
    id: 'uae-golden-visa-investor',
    name: 'UAE 10-Year Golden Visa (Real Estate & Business Investors)',
    category: 'business',
    officialUrl: 'https://u.ae/en/information-and-services/visa-and-emirates-id/golden-visa',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/gb/uk-family-visa-spouse': {
    url: '/visa/gb/uk-family-visa-spouse',
    code: 'gb',
    id: 'uk-family-visa-spouse',
    name: 'UK Family Visa - Spouse & Partner Route (Appendix FM)',
    category: 'family',
    officialUrl: 'https://www.gov.uk/uk-family-visa',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/gb/uk-innovator-founder': {
    url: '/visa/gb/uk-innovator-founder',
    code: 'gb',
    id: 'uk-innovator-founder',
    name: 'Innovator Founder Visa',
    category: 'business',
    officialUrl: 'https://www.gov.uk/innovator-founder-visa',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/gb/uk-skilled-worker': {
    url: '/visa/gb/uk-skilled-worker',
    code: 'gb',
    id: 'uk-skilled-worker',
    name: 'UK Skilled Worker Visa',
    category: 'work',
    officialUrl: 'https://www.gov.uk/skilled-worker-visa',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/gb/uk-youth-mobility-scheme': {
    url: '/visa/gb/uk-youth-mobility-scheme',
    code: 'gb',
    id: 'uk-youth-mobility-scheme',
    name: 'UK Youth Mobility Scheme Visa (T5 / Appendix Youth Mobility)',
    category: 'work',
    officialUrl: 'https://www.gov.uk/youth-mobility',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/us/us-eb1a-extraordinary': {
    url: '/visa/us/us-eb1a-extraordinary',
    code: 'us',
    id: 'us-eb1a-extraordinary',
    name: 'EB-1A Extraordinary Ability Immigrant Visa',
    category: 'pr',
    officialUrl: 'https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-first-preference-eb-1',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/us/us-eb2-niw': {
    url: '/visa/us/us-eb2-niw',
    code: 'us',
    id: 'us-eb2-niw',
    name: 'EB-2 National Interest Waiver (NIW)',
    category: 'pr',
    officialUrl: 'https://www.uscis.gov/working-in-the-united-states/permanent-workers/eb-2-advanced-degree-and-exceptional-ability',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/us/us-eb5-investor': {
    url: '/visa/us/us-eb5-investor',
    code: 'us',
    id: 'us-eb5-investor',
    name: 'EB-5 Immigrant Investor Program',
    category: 'business',
    officialUrl: 'https://www.uscis.gov/working-in-the-united-states/permanent-workers/eb-5-immigrant-investor-program',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/us/us-family-immediate-relative': {
    url: '/visa/us/us-family-immediate-relative',
    code: 'us',
    id: 'us-family-immediate-relative',
    name: 'U.S. Family Class - Immediate Relative Immigrant Visa',
    category: 'family',
    officialUrl: 'https://travel.state.gov/content/travel/en/us-visas/immigrate/family-immigration/immigrant-visa-for-a-spouse-or-fiance-of-a-us-citizen.html',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/us/us-h1b-specialty': {
    url: '/visa/us/us-h1b-specialty',
    code: 'us',
    id: 'us-h1b-specialty',
    name: 'H-1B Specialty Occupation Worker Visa',
    category: 'work',
    officialUrl: 'https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/us/us-naturalization-n400': {
    url: '/visa/us/us-naturalization-n400',
    code: 'us',
    id: 'us-naturalization-n400',
    name: 'U.S. Citizenship by Naturalization (INA Title III)',
    category: 'citizenship',
    officialUrl: 'https://www.uscis.gov/citizenship/apply-for-citizenship',
    sourceType: 'STATIC_CATALOG',
  },
  '/visa/us/us-tou-001': {
    url: '/visa/us/us-tou-001',
    code: 'us',
    id: 'us-TOU-001',
    name: 'B1/B2 Visitor Visa',
    category: 'tourist',
    officialUrl: 'https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html',
    sourceType: 'STATIC_CATALOG',
  },
};

export function getCanonicalStaticCatalogProgramsForDestinationCategory(
  destinationIso: string,
  category: string
): CanonicalVerifiedSsrProgramEntry[] {
  const cleanCode = String(destinationIso || '').trim().toLowerCase();
  const cleanCat = String(category || '').trim().toLowerCase();
  if (!cleanCode || !cleanCat || !CANONICAL_ACTIVE_COUNTRY_SET.has(cleanCode)) {
    return [];
  }
  const seenIds = new Set<string>();
  const matches: CanonicalVerifiedSsrProgramEntry[] = [];
  for (const entry of Object.values(CANONICAL_VERIFIED_SSR_PROGRAMS)) {
    if (
      entry.sourceType === 'STATIC_CATALOG' &&
      entry.code.toLowerCase() === cleanCode &&
      entry.category.toLowerCase() === cleanCat &&
      !seenIds.has(entry.id)
    ) {
      seenIds.add(entry.id);
      matches.push(entry);
    }
  }
  return matches;
}
