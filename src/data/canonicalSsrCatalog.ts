/**
 * Canonical SSR Publication & Verification Registry
 * Auto-derived from canonical static catalog data/ & public/catalog/ plus verified Priority 1 & Priority 2 pathways.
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
    availableCategories: ['business', 'citizenship', 'family', 'pr', 'tourist', 'work'],
    lastReviewedAt: '2026-11-10',
  },
  it: {
    isoCode: 'IT',
    countryName: 'Italy',
    officialDomain: 'vistoperitalia.esteri.it',
    primaryPortalUrl: 'https://vistoperitalia.esteri.it/home/en',
    consularPortalUrl: 'https://www.interno.gov.it/it/temi/immigrazione-e-asilo',
    authorityName: 'Ministry of Foreign Affairs (Visto per Italia) & Ministry of Interior',
    availableCategories: ['business', 'citizenship', 'family', 'pr', 'work'],
    lastReviewedAt: '2026-11-10',
  },
  jp: {
    isoCode: 'JP',
    countryName: 'Japan',
    officialDomain: 'moj.go.jp',
    primaryPortalUrl: 'https://www.moj.go.jp/isa/index.html',
    consularPortalUrl: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
    authorityName: 'Immigration Services Agency of Japan (ISA) & MOFA Japan',
    availableCategories: ['business', 'citizenship', 'digital_nomad', 'family', 'pr', 'work'],
    lastReviewedAt: '2026-11-10',
  },
  nz: {
    isoCode: 'NZ',
    countryName: 'New Zealand',
    officialDomain: 'immigration.govt.nz',
    primaryPortalUrl: 'https://www.immigration.govt.nz/',
    consularPortalUrl: 'https://www.immigration.govt.nz/new-zealand-visas',
    authorityName: 'Immigration New Zealand (INZ)',
    availableCategories: ['business', 'citizenship', 'digital_nomad', 'family', 'pr', 'work'],
    lastReviewedAt: '2026-11-10',
  },
  pt: {
    isoCode: 'PT',
    countryName: 'Portugal',
    officialDomain: 'vistos.mne.gov.pt',
    primaryPortalUrl: 'https://aima.gov.pt/en',
    consularPortalUrl: 'https://vistos.mne.gov.pt/en/',
    authorityName: 'Agency for Integration, Migration and Asylum (AIMA) & MFA Portugal',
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
    availableCategories: ['business', 'citizenship', 'digital_nomad', 'family', 'pr', 'work'],
    lastReviewedAt: '2026-11-10',
  },
  us: {
    isoCode: 'US',
    countryName: 'United States',
    officialDomain: 'travel.state.gov',
    primaryPortalUrl: 'https://www.uscis.gov/',
    consularPortalUrl: 'https://travel.state.gov/content/travel/en/us-visas.html',
    authorityName: 'U.S. Citizenship and Immigration Services (USCIS) & U.S. Department of State (DOS)',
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
  'in-to-ca': {
    corridorKey: 'in-to-ca',
    originIso: 'in',
    destinationIso: 'ca',
    entryType: 'embassy_visa',
    maxStayDays: 180,
    feeSummary: 'Verify current Visitor Visa (TRV) and biometrics fee schedule on official IRCC portal (canada.ca)',
    processingTimeSummary: 'Check official IRCC processing times tool on canada.ca',
    eligibilitySummary:
      'Indian ordinary passport holders require a Temporary Resident Visa (TRV), Study Permit, Work Permit, or Express Entry PR pathway administered by IRCC.',
    officialSourceUrl: 'https://www.ircc.canada.ca/',
    officialSourceTitle: 'Immigration, Refugees and Citizenship Canada (IRCC)',
    lastVerifiedDate: '2026-11-23',
  },
  'in-to-us': {
    corridorKey: 'in-to-us',
    originIso: 'in',
    destinationIso: 'us',
    entryType: 'embassy_visa',
    maxStayDays: 180,
    feeSummary: 'Verify current U.S. Department of State MRV and USCIS petition fees on travel.state.gov and uscis.gov',
    processingTimeSummary: 'Check official appointment wait times for U.S. Embassy New Delhi & Consulates on travel.state.gov',
    eligibilitySummary:
      'Indian citizens require a U.S. consular visa (B1/B2 Visitor, F-1 Student, H-1B Specialty Occupation, or EB-1/EB-2/EB-5 Immigrant Visa) via U.S. Department of State & USCIS.',
    officialSourceUrl: 'https://travel.state.gov/content/travel/en/us-visas.html',
    officialSourceTitle: 'U.S. Department of State & USCIS Official Portals',
    lastVerifiedDate: '2026-11-10',
  },
  'us-to-gb': {
    corridorKey: 'us-to-gb',
    originIso: 'us',
    destinationIso: 'gb',
    entryType: 'evisa',
    maxStayDays: 180,
    feeSummary: 'Verify current UK Electronic Travel Authorisation (ETA) and Standard Visitor Visa fees on gov.uk',
    processingTimeSummary: 'Check official UKVI processing times on gov.uk',
    eligibilitySummary:
      'United States citizens visiting the UK for up to 6 months use the UK Electronic Travel Authorisation (ETA), while work, family, study, and long-term stays require UKVI visa clearance.',
    officialSourceUrl: 'https://www.gov.uk/check-uk-visa',
    officialSourceTitle: 'UK Home Office (GOV.UK Visas and Immigration)',
    lastVerifiedDate: '2026-11-23',
  },
};

export interface CanonicalVerifiedSsrProgramEntry {
  url: string;
  code: string;
  id: string;
  name: string;
  category: string;
  officialUrl: string;
  sourceType: 'STATIC_CATALOG' | 'PRIORITY_1' | 'PRIORITY_2';
}

export const CANONICAL_VERIFIED_SSR_PROGRAMS: Record<string, CanonicalVerifiedSsrProgramEntry> = {
  "/visa/norway/self-employed-visa": {
    "url": "/visa/norway/self-employed-visa",
    "code": "no",
    "id": "p2-no-selfemp",
    "name": "Oppholdstillatelse for Selvstendig Næringsdrivende (§ 6-18 UTLF)",
    "category": "Self-Employed / Independent Contractor Visa",
    "officialUrl": "https://www.udi.no/en/want-to-apply/work-immigration/self-employed-persons/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/netherlands/highly-skilled-migrant-visa": {
    "url": "/visa/netherlands/highly-skilled-migrant-visa",
    "code": "nl",
    "id": "p2-nl-hsm",
    "name": "Verblijfsvergunning Kennismigrant (Vreemdelingenwet 2000)",
    "category": "Highly Skilled Migrant Visa (Kennismigrant)",
    "officialUrl": "https://ind.nl/en/residence-permits/work/highly-skilled-migrant",
    "sourceType": "PRIORITY_2"
  },
  "/visa/new-zealand/accredited-employer-work-visa": {
    "url": "/visa/new-zealand/accredited-employer-work-visa",
    "code": "nz",
    "id": "p2-nz-aewv",
    "name": "Accredited Employer Work Visa (AEWV)",
    "category": "Accredited Employer Work Visa (AEWV)",
    "officialUrl": "https://www.immigration.govt.nz/visas/accredited-employer-work-visa/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/switzerland/b-permit-work-residence": {
    "url": "/visa/switzerland/b-permit-work-residence",
    "code": "ch",
    "id": "p2-ch-bpermit",
    "name": "Aufenthaltsbewilligung B (AuG / AIG Art. 23)",
    "category": "B Permit (Residence & Employment)",
    "officialUrl": "https://www.sem.admin.ch/sem/en/home/themen/arbeit.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/austria/red-white-red-card": {
    "url": "/visa/austria/red-white-red-card",
    "code": "at",
    "id": "p2-at-rwr",
    "name": "Rot-Weiß-Rot – Karte (§ 12 AuslBG)",
    "category": "Red-White-Red Card (Rot-Weiß-Rot – Karte)",
    "officialUrl": "https://www.migration.gv.at/en/types-of-immigration/permanent-immigration/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/finland/specialist-visa": {
    "url": "/visa/finland/specialist-visa",
    "code": "fi",
    "id": "p2-fi-specialist",
    "name": "Erityisasiantuntijan Oleskelulupa (Ulkomaalaislaki 301/2004 § 77)",
    "category": "Specialist Work Residence Permit",
    "officialUrl": "https://migri.fi/en/specialist/en",
    "sourceType": "PRIORITY_2"
  },
  "/visa/sweden/residence-permit-look-for-work-start-business": {
    "url": "/visa/sweden/residence-permit-look-for-work-start-business",
    "code": "se",
    "id": "p2-se-highlyskilled",
    "name": "Uppehållstillstånd för Högskoleutbildade att Söka Arbete eller Starta Næringsverksamhet",
    "category": "Permit to Look for Work or Start a Business",
    "officialUrl": "https://www.migrationsverket.se/en/you-want-to-apply/work/look-for-work/look-for-work-or-start-a-business.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/estonia/digital-nomad-visa": {
    "url": "/visa/estonia/digital-nomad-visa",
    "code": "ee",
    "id": "p2-ee-nomad",
    "name": "Digitaalse Nomadi Viisa (Välismaalaste Seadus § 60)",
    "category": "Digital Nomad Visa",
    "officialUrl": "https://www.politsei.ee/en/instructions/digital-nomad-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/czech-republic/digital-nomad-program": {
    "url": "/visa/czech-republic/digital-nomad-program",
    "code": "cz",
    "id": "p2-cz-nomad",
    "name": "Program Digitální Nomad (Zákon č. 326/1999 Sb.)",
    "category": "Digital Nomad Program",
    "officialUrl": "https://www.mvcr.cz/clanek/program-digitalni-nomad.aspx",
    "sourceType": "PRIORITY_2"
  },
  "/visa/malaysia/de-rantau-digital-nomad-pass": {
    "url": "/visa/malaysia/de-rantau-digital-nomad-pass",
    "code": "my",
    "id": "p2-my-derantau",
    "name": "DE Rantau Nomad Pass (MDEC Framework)",
    "category": "DE Rantau Digital Nomad Pass",
    "officialUrl": "https://mdec.my/expats-announcements/enhanced-de-rantau-nomad-pass-framework-and-temporary-closure-of-new-application-submissions",
    "sourceType": "PRIORITY_2"
  },
  "/visa/denmark/fast-track-scheme": {
    "url": "/visa/denmark/fast-track-scheme",
    "code": "dk",
    "id": "p2-dk-fasttrack",
    "name": "Fast-track ordningen (§ 9 a, stk. 2, nr. 1)",
    "category": "Fast-track Scheme (Fast-track ordningen)",
    "officialUrl": "https://www.nyidanmark.dk/en-GB/Applying/Work/Fast-track",
    "sourceType": "PRIORITY_2"
  },
  "/visa/belgium/single-permit-work-residence": {
    "url": "/visa/belgium/single-permit-work-residence",
    "code": "be",
    "id": "p2-be-singlepermit",
    "name": "Gecombineerde Vergunning / Permis Unique",
    "category": "Single Permit for Work and Residence",
    "officialUrl": "https://dofi.ibz.be/en/themes/third-country-nationals/work/single-permit",
    "sourceType": "PRIORITY_2"
  },
  "/visa/luxembourg/eu-blue-card": {
    "url": "/visa/luxembourg/eu-blue-card",
    "code": "lu",
    "id": "p2-lu-bluecard",
    "name": "Carte Bleue Européenne (Loi du 29 août 2008)",
    "category": "EU Blue Card (Carte Bleue Européenne)",
    "officialUrl": "https://guichet.public.lu/en/citoyens/immigration/plus-3-mois/ressortissant-tiers/salarie/carte-bleue-europeenne.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/hungary/guest-investor-visa": {
    "url": "/visa/hungary/guest-investor-visa",
    "code": "hu",
    "id": "p2-hu-guestinvestor",
    "name": "Vendégbefektetői Tartózkodási Engedély (2023. évi XC. törvény)",
    "category": "Guest Investor Residence Permit (Vendégbefektetői)",
    "officialUrl": "https://oif.gov.hu/factsheets/residence-permit-for-guest-investor",
    "sourceType": "PRIORITY_2"
  },
  "/visa/malta/nomad-residence-permit": {
    "url": "/visa/malta/nomad-residence-permit",
    "code": "mt",
    "id": "p2-mt-nomad",
    "name": "Nomad Residence Permit Scheme",
    "category": "Nomad Residence Permit",
    "officialUrl": "https://nomad.residencymalta.gov.mt/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/cyprus/digital-nomad-visa": {
    "url": "/visa/cyprus/digital-nomad-visa",
    "code": "cy",
    "id": "p2-cy-nomad",
    "name": "Cyprus Digital Nomad Visa Scheme",
    "category": "Digital Nomad Visa Scheme",
    "officialUrl": "https://www.moi.gov.cy/moi/crmd/crmd.nsf/All/6C87C175A7B7E67BC22587E1003444B8",
    "sourceType": "PRIORITY_2"
  },
  "/visa/iceland/short-term-residence-permit": {
    "url": "/visa/iceland/short-term-residence-permit",
    "code": "is",
    "id": "p2-is-remoteworker",
    "name": "Dvalarleyfi fyrir Skammvinnri Viðveru (Lög nr. 37/2026)",
    "category": "Short-Term Residence Permit (Post-Act 37/2026 Transition)",
    "officialUrl": "https://island.is/en/o/directorate-of-immigration/news/visa-services-transferred-to-the-ministry-for-foreign-affairs",
    "sourceType": "PRIORITY_2"
  },
  "/visa/latvia/long-stay-visa-remote-work": {
    "url": "/visa/latvia/long-stay-visa-remote-work",
    "code": "lv",
    "id": "p2-lv-remoteworker",
    "name": "Ilgtermiņa Vīza Attālinātā Darba Veikšanai",
    "category": "Long-Stay Visa for Remote Work",
    "officialUrl": "https://www.pmlp.gov.lv/en/working-latvia",
    "sourceType": "PRIORITY_2"
  },
  "/visa/lithuania/digital-nomad-visa": {
    "url": "/visa/lithuania/digital-nomad-visa",
    "code": "lt",
    "id": "p2-lt-nomad",
    "name": "Nacionalinė Viza Skaitmeniniams Nomadams",
    "category": "Digital Nomad Visa",
    "officialUrl": "https://www.migracija.lt/en/noriu-gauti-viz%C4%85",
    "sourceType": "PRIORITY_2"
  },
  "/visa/poland/intra-corporate-transferee-work-permit": {
    "url": "/visa/poland/intra-corporate-transferee-work-permit",
    "code": "pl",
    "id": "p2-pl-ict",
    "name": "Zezwolenie na Pracę w Ramach Przeniesienia Wewnątrzkorporacyjnego",
    "category": "Intra-Corporate Transferee (ICT) Work Permit",
    "officialUrl": "https://www.gov.pl/web/udsc-en/work-permit",
    "sourceType": "PRIORITY_2"
  },
  "/visa/croatia/digital-nomad-residence-permit": {
    "url": "/visa/croatia/digital-nomad-residence-permit",
    "code": "hr",
    "id": "p2-hr-nomad",
    "name": "Privremeni Boravak za Digitalne Nomade",
    "category": "Digital Nomad Residence Permit",
    "officialUrl": "https://mup.gov.hr/aliens-281696/stay-and-work/digital-nomads-286833/286833",
    "sourceType": "PRIORITY_2"
  },
  "/visa/slovenia/single-permit-work-residence": {
    "url": "/visa/slovenia/single-permit-work-residence",
    "code": "si",
    "id": "p2-si-singlepermit",
    "name": "Enotno Dovoljenje za Prebivanje in Delo",
    "category": "Single Permit for Work and Residence",
    "officialUrl": "https://www.infotujci.si/vst/single-permit-for-work-and-residence/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/slovakia/national-visa-highly-qualified-workers": {
    "url": "/visa/slovakia/national-visa-highly-qualified-workers",
    "code": "sk",
    "id": "p2-sk-nationalvisa",
    "name": "Národné Vízum v Záujme Slovenskej Republiky",
    "category": "National Visa for Highly Qualified Workers",
    "officialUrl": "https://www.mic.iom.sk/en/work/temporary-residence-for-employment.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/romania/digital-nomad-visa": {
    "url": "/visa/romania/digital-nomad-visa",
    "code": "ro",
    "id": "p2-ro-nomad",
    "name": "Viză de Lungă Şedere pentru Nomazi Digitali",
    "category": "Digital Nomad Visa",
    "officialUrl": "https://igi.mai.gov.ro/en/digital-nomad/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/bulgaria/digital-nomad-residence-permit": {
    "url": "/visa/bulgaria/digital-nomad-residence-permit",
    "code": "bg",
    "id": "p2-bg-nomad",
    "name": "Разрешение за Пребиваване за Дигитални Номади",
    "category": "Digital Nomad Residence Permit",
    "officialUrl": "https://www.mvr.bg/migration/en/activity/services/foreigners/residence",
    "sourceType": "PRIORITY_2"
  },
  "/visa/greece/digital-nomad-visa": {
    "url": "/visa/greece/digital-nomad-visa",
    "code": "gr",
    "id": "p2-gr-nomad",
    "name": "Ψηφιακοί Νομάδες (Νόμος 4825/2021 Åp. 68)",
    "category": "Digital Nomad Visa (Law 4825/2021)",
    "officialUrl": "https://migration.gov.gr/en/digital-nomad-visa/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/italy/digital-nomad-remote-worker-visa": {
    "url": "/visa/italy/digital-nomad-remote-worker-visa",
    "code": "it",
    "id": "p2-it-nomad",
    "name": "Visto per Nomadi Digitali e Lavoratori da Remoto (Art. 27-ter TUI)",
    "category": "Digital Nomad & Remote Worker Visa",
    "officialUrl": "https://vistoperitalia.esteri.it/home/en",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/talent-passport-startup-innovation": {
    "url": "/visa/france/talent-passport-startup-innovation",
    "code": "fr",
    "id": "p2-fr-talentstarup",
    "name": "Passeport Talent - Créateur d'Entreprise / Projet Innovant",
    "category": "Talent Passport Startup / Innovation",
    "officialUrl": "https://france-visas.gouv.fr/web/france-visas/passeport-talent",
    "sourceType": "PRIORITY_2"
  },
  "/visa/spain/highly-qualified-professional-visa": {
    "url": "/visa/spain/highly-qualified-professional-visa",
    "code": "es",
    "id": "p2-es-pac",
    "name": "Visado para Profesional Altamente Cualificado (Ley 14/2013)",
    "category": "Highly Qualified Professional Visa (TAC)",
    "officialUrl": "https://www.exteriores.gob.es/Consulados/londres/en/ServiciosConsulares/Paginas/Consular/Visado-para-profesional-altamente-cualificado.aspx",
    "sourceType": "PRIORITY_2"
  },
  "/visa/portugal/tech-visa": {
    "url": "/visa/portugal/tech-visa",
    "code": "pt",
    "id": "p2-pt-techvisa",
    "name": "Programa Tech Visa para Empresas Tecnológicas e Inovadoras",
    "category": "Tech Visa (Empresas Tecnológicas)",
    "officialUrl": "https://www.iapmei.pt/PRODUTOS-E-SERVICOS/Incentivos-Financiamento-Fiscalidade/Tech-Visa.aspx",
    "sourceType": "PRIORITY_2"
  },
  "/visa/japan/highly-skilled-professional-visa": {
    "url": "/visa/japan/highly-skilled-professional-visa",
    "code": "jp",
    "id": "p2-jp-hsp1",
    "name": "高度専門職1号 (出入国管理及び難民認定法第7条第1項第2号)",
    "category": "Highly Skilled Professional Visa (HSP-1 / 高度専門職1号)",
    "officialUrl": "https://www.mofa.go.jp/j_info/visit/visa/long/visa16.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/south-korea/e-7-special-ability-visa": {
    "url": "/visa/south-korea/e-7-special-ability-visa",
    "code": "kr",
    "id": "p2-kr-e7",
    "name": "특정활동 E-7 비자 (출입국관리법 시행령 별표 1)",
    "category": "E-7 Foreign National of Special Ability Visa (특정활동)",
    "officialUrl": "https://www.moj.go.kr/bbs/immigration/211/601892/artclView.do",
    "sourceType": "PRIORITY_2"
  },
  "/visa/singapore/compass-employment-pass": {
    "url": "/visa/singapore/compass-employment-pass",
    "code": "sg",
    "id": "p2-sg-compass",
    "name": "Employment Pass (Employment of Foreign Manpower Act Cap. 91A)",
    "category": "COMPASS Employment Pass (EP)",
    "officialUrl": "https://www.mom.gov.sg/passes-and-permits/employment-pass/eligibility",
    "sourceType": "PRIORITY_2"
  },
  "/visa/hong-kong/top-talent-pass-scheme": {
    "url": "/visa/hong-kong/top-talent-pass-scheme",
    "code": "hk",
    "id": "p2-hk-ttps",
    "name": "高端人才通行證計劃 (香港入境條例第115章)",
    "category": "Top Talent Pass Scheme (TTPS / 高才通計劃)",
    "officialUrl": "https://www.immd.gov.hk/eng/services/visas/TTPS.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/taiwan/employment-gold-card": {
    "url": "/visa/taiwan/employment-gold-card",
    "code": "tw",
    "id": "p2-tw-goldcard",
    "name": "外國特定專業人才就業金卡 (外國專業人才延攬及僱用法第4條)",
    "category": "Employment Gold Card (就業金卡)",
    "officialUrl": "https://goldcard.nat.gov.tw/en/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-arab-emirates/green-visa-skilled-workers": {
    "url": "/visa/united-arab-emirates/green-visa-skilled-workers",
    "code": "ae",
    "id": "p2-ae-greenvisa",
    "name": "تأشيرة الإقامة الخضراء للعمالة الماهرة (قرار مجلس الوزراء رقم 65 لسنة 2022)",
    "category": "Green Visa for Skilled Employees",
    "officialUrl": "https://icp.gov.ae/en/service/issue-green-visa-skilled-employee/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/colombia/m-11-digital-nomad-visa": {
    "url": "/visa/colombia/m-11-digital-nomad-visa",
    "code": "co",
    "id": "p2-co-nomad",
    "name": "Visa de Visitante Tipo V - Nómadas Digitales (Resolución 5477 de 2022 Art. 46)",
    "category": "M-11 Digital Nomad Visa (Visa V Nómadas Digitales)",
    "officialUrl": "https://www.cancilleria.gov.co/normograma/compilacion/docs/resolucion_minrelaciones_5477_2022.htm",
    "sourceType": "PRIORITY_2"
  },
  "/visa/south-africa/critical-skills-work-visa": {
    "url": "/visa/south-africa/critical-skills-work-visa",
    "code": "za",
    "id": "p2-za-criticalskills",
    "name": "Critical Skills Work Visa (Immigration Act 13 of 2002 Sec 19(4))",
    "category": "Critical Skills Work Visa",
    "officialUrl": "http://www.dha.gov.za/index.php/immigration-services/types-of-visas",
    "sourceType": "PRIORITY_2"
  },
  "/visa/chile/temporary-residence-work-permit": {
    "url": "/visa/chile/temporary-residence-work-permit",
    "code": "cl",
    "id": "p2-cl-workresidence",
    "name": "Residencia Temporal por Motivos Laborales (Ley N° 21.325 Art. 70)",
    "category": "Temporary Residence for Work Purposes (Motivos Laborales)",
    "officialUrl": "https://servicios.serviciomigraciones.cl/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/indonesia/e33g-digital-nomad-visa": {
    "url": "/visa/indonesia/e33g-digital-nomad-visa",
    "code": "id",
    "id": "p2-id-e33g",
    "name": "Visa E33G Pekerja Remote (Permenhukum-HAM No. 22 Tahun 2023)",
    "category": "E33G Remote Worker / Digital Nomad Visa",
    "officialUrl": "https://ngurahrai.imigrasi.go.id/edukasi-visa-e33g-rumah-kedua-bagi-pekerja-jarak-jauh/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/ireland/critical-skills-employment-permit": {
    "url": "/visa/ireland/critical-skills-employment-permit",
    "code": "ie",
    "id": "p2-ie-criticalskills",
    "name": "Critical Skills Employment Permit (Employment Permits Act 2024)",
    "category": "Critical Skills Employment Permit (CSEP)",
    "officialUrl": "https://www.enterprise.gov.ie/en/what-we-do/workplace-and-skills/economic-migration-policy/minimum-annual-remuneration/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/ireland/general-employment-permit": {
    "url": "/visa/ireland/general-employment-permit",
    "code": "ie",
    "id": "p2-ie-generalpermit",
    "name": "General Employment Permit (Employment Permits Act 2024)",
    "category": "General Employment Permit (GEP)",
    "officialUrl": "https://www.enterprise.gov.ie/en/what-we-do/workplace-and-skills/economic-migration-policy/minimum-annual-remuneration/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/skilled-worker-visa": {
    "url": "/visa/united-kingdom/skilled-worker-visa",
    "code": "gb",
    "id": "p2-uk-skilledworker",
    "name": "Skilled Worker Visa (Immigration Rules Appendix Skilled Worker)",
    "category": "Skilled Worker Visa",
    "officialUrl": "https://www.gov.uk/skilled-worker-visa/your-job",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/global-talent-visa": {
    "url": "/visa/united-kingdom/global-talent-visa",
    "code": "gb",
    "id": "p2-uk-globaltalent",
    "name": "Global Talent Visa (Immigration Rules Appendix Global Talent)",
    "category": "Global Talent Visa",
    "officialUrl": "https://www.gov.uk/global-talent",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/l-1-intracompany-transferee-visa": {
    "url": "/visa/united-states/l-1-intracompany-transferee-visa",
    "code": "us",
    "id": "p2-us-l1",
    "name": "L-1 Intracompany Transferee Nonimmigrant Visa (INA § 101(a)(15)(L))",
    "category": "L-1 Intracompany Transferee (L-1A Executive/Manager & L-1B Specialized Knowledge)",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/temporary-workers/l-1a-intracompany-transferee-executive-or-manager",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/o-1-extraordinary-ability-visa": {
    "url": "/visa/united-states/o-1-extraordinary-ability-visa",
    "code": "us",
    "id": "p2-us-o1",
    "name": "O-1 Nonimmigrant Visa for Extraordinary Ability (INA § 101(a)(15)(O))",
    "category": "O-1 Extraordinary Ability Visa (O-1A Science/Business & O-1B Arts/Motion Picture)",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/temporary-workers/o-1-visa-individuals-with-extraordinary-ability-or-achievement",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/intra-company-transferee-work-permit": {
    "url": "/visa/canada/intra-company-transferee-work-permit",
    "code": "ca",
    "id": "p2-ca-ict",
    "name": "Intra-Company Transferee Work Permit (IRPR s. 205(a) Code C12)",
    "category": "Intra-Company Transferee (ICT) Work Permit (IMP Code C12)",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/corporate/publications-manuals/operational-bulletins-manuals/temporary-residents/foreign-workers/exemption-codes/intra-company-transferees.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/global-talent-stream-work-permit": {
    "url": "/visa/canada/global-talent-stream-work-permit",
    "code": "ca",
    "id": "p2-ca-gts",
    "name": "Global Talent Stream Work Permit (IRPR s. 203 / TFWP)",
    "category": "Global Talent Stream (GTS) Work Permit",
    "officialUrl": "https://www.canada.ca/en/employment-social-development/services/foreign-workers/global-talent/applicant-guide.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/australia/subclass-482-skills-in-demand-visa": {
    "url": "/visa/australia/subclass-482-skills-in-demand-visa",
    "code": "au",
    "id": "p2-au-sid482",
    "name": "Subclass 482 Skills in Demand Visa (Migration Regulations 1994)",
    "category": "Skills in Demand (SID) / Temporary Skill Shortage Visa (Subclass 482)",
    "officialUrl": "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/temporary-skill-shortage-482/salary-requirements",
    "sourceType": "PRIORITY_2"
  },
  "/visa/new-zealand/skilled-migrant-category-resident-visa": {
    "url": "/visa/new-zealand/skilled-migrant-category-resident-visa",
    "code": "nz",
    "id": "p2-nz-smc",
    "name": "Skilled Migrant Category Resident Visa (Immigration Act 2009 / INZ Operational Manual SR)",
    "category": "Skilled Migrant Category (SMC) Resident Visa",
    "officialUrl": "https://www.immigration.govt.nz/live/resident-visas-to-live-in-new-zealand/skilled-residence-pathways-in-new-zealand/skilled-migrant-category-pathway-to-residence/pay-rates-for-the-skilled-migrant-category-resident-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/eu-blue-card": {
    "url": "/visa/germany/eu-blue-card",
    "code": "de",
    "id": "p2-de-eubluecard",
    "name": "Blaue Karte EU (§ 18g AufenthG)",
    "category": "EU Blue Card (Blaue Karte EU)",
    "officialUrl": "https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/skilled-worker-residence-permit": {
    "url": "/visa/germany/skilled-worker-residence-permit",
    "code": "de",
    "id": "p2-de-skilledworker",
    "name": "Aufenthaltserlaubnis für Fachkräfte (§ 18a / § 18b AufenthG)",
    "category": "Skilled Worker Residence Permit (§ 18a / § 18b AufenthG)",
    "officialUrl": "https://www.make-it-in-germany.com/en/visa-residence/types/work-qualified-professionals",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/talent-passport-qualified-employee": {
    "url": "/visa/france/talent-passport-qualified-employee",
    "code": "fr",
    "id": "p2-fr-talentpassport",
    "name": "Passeport Talent - Salarié qualifié / Entreprise innovante (CESEDA Art. L421-9)",
    "category": "Talent Passport - Qualified Employee (Passeport Talent - Salarié qualifié)",
    "officialUrl": "https://france-visas.gouv.fr/en/web/france-visas/passeport-talent",
    "sourceType": "PRIORITY_2"
  },
  "/visa/spain/highly-skilled-professional-permit": {
    "url": "/visa/spain/highly-skilled-professional-permit",
    "code": "es",
    "id": "p2-es-highlyskilled",
    "name": "Autorización de Residencia para Profesionales Altamente Cualificados (Ley 14/2013 Art. 71)",
    "category": "Highly Skilled Professional Permit (Profesionales Altamente Cualificados - PAC)",
    "officialUrl": "https://pnie.servicios.mineco.gob.es/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/portugal/d3-highly-qualified-visa": {
    "url": "/visa/portugal/d3-highly-qualified-visa",
    "code": "pt",
    "id": "p2-pt-d3",
    "name": "Visto de Residência para Atividade Altamente Qualificada (Lei n.º 23/2007 Art. 61.º / 61.º-A)",
    "category": "Highly Qualified Activity Visa (Visto D3 - Atividade Altamente Qualificada)",
    "officialUrl": "https://vistos.mne.gov.pt/en/national-visas/general-information/type-of-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/italy/eu-blue-card": {
    "url": "/visa/italy/eu-blue-card",
    "code": "it",
    "id": "p2-it-eubluecard",
    "name": "Carta Blu UE (Decreto Legislativo 286/1998 Art. 27-quater)",
    "category": "EU Blue Card (Carta Blu UE)",
    "officialUrl": "https://www.interno.gov.it/it/temi/immigrazione-e-asilo",
    "sourceType": "PRIORITY_2"
  },
  "/visa/netherlands/startup-residence-permit": {
    "url": "/visa/netherlands/startup-residence-permit",
    "code": "nl",
    "id": "p2-nl-startup",
    "name": "Verblijfsvergunning Startup (Vreemdelingenwet 2000 Art. 3.4 / Vc 2000 B1/4.2)",
    "category": "Startup Residence Permit (Verblijfsvergunning Startup)",
    "officialUrl": "https://ind.nl/en/residence-permits/work/residence-permit-for-startup",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/h-1b-specialty-occupation-visa": {
    "url": "/visa/united-states/h-1b-specialty-occupation-visa",
    "code": "us",
    "id": "p2-us-h1b",
    "name": "H-1B Specialty Occupation (INA § 101(a)(15)(H)(i)(b))",
    "category": "H-1B Specialty Occupation Worker Nonimmigrant Visa",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/federal-skilled-worker-program": {
    "url": "/visa/canada/federal-skilled-worker-program",
    "code": "ca",
    "id": "p2-ca-fswp",
    "name": "Federal Skilled Worker Class (IRPR ss. 75–87)",
    "category": "Federal Skilled Worker Program (FSWP) - Express Entry",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/federal-skilled-workers.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/australia/subclass-186-employer-nomination-scheme": {
    "url": "/visa/australia/subclass-186-employer-nomination-scheme",
    "code": "au",
    "id": "p2-au-ens186",
    "name": "Subclass 186 Employer Nomination Scheme (Migration Regulations 1994)",
    "category": "Employer Nomination Scheme (ENS) Subclass 186 Permanent Visa",
    "officialUrl": "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/employer-nomination-scheme-186",
    "sourceType": "PRIORITY_2"
  },
  "/visa/japan/specified-skilled-worker-visa": {
    "url": "/visa/japan/specified-skilled-worker-visa",
    "code": "jp",
    "id": "p2-jp-ssw",
    "name": "特定技能1号・2号 (出入国管理及び難民認定法別表第一の二)",
    "category": "Specified Skilled Worker (SSW / 特定技能)",
    "officialUrl": "https://www.moj.go.jp/isa/applications/ssw/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/south-korea/f-2-7-points-based-resident-visa": {
    "url": "/visa/south-korea/f-2-7-points-based-resident-visa",
    "code": "kr",
    "id": "p2-kr-f27",
    "name": "점수제 우수인재 거주비자 (F-2-7 / 출입국관리법 시행령 별표 1의2)",
    "category": "F-2-7 Points-Based Long-Term Resident Visa",
    "officialUrl": "https://www.hikorea.go.kr/info/InfoPointBaseVisa.pt",
    "sourceType": "PRIORITY_2"
  },
  "/visa/singapore/overseas-networks-and-expertise-pass": {
    "url": "/visa/singapore/overseas-networks-and-expertise-pass",
    "code": "sg",
    "id": "p2-sg-onepass",
    "name": "Overseas Networks & Expertise Pass (EFMA Exemption / MOM)",
    "category": "Overseas Networks & Expertise (ONE) Pass",
    "officialUrl": "https://www.mom.gov.sg/passes-and-permits/overseas-networks-and-expertise-pass",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-arab-emirates/10-year-golden-visa": {
    "url": "/visa/united-arab-emirates/10-year-golden-visa",
    "code": "ae",
    "id": "p2-ae-goldenresidence",
    "name": "الإقامة الذهبية (قرار مجلس الوزراء رقم 65 لسنة 2022)",
    "category": "10-Year Golden Residence Visa",
    "officialUrl": "https://smartservices.icp.gov.ae/echannels/web/client/default.html#/goldenServicesRegistration",
    "sourceType": "PRIORITY_2"
  },
  "/visa/saudi-arabia/premium-residency": {
    "url": "/visa/saudi-arabia/premium-residency",
    "code": "sa",
    "id": "p2-sa-premiumresidency",
    "name": "الإقامة المميزة (نظام الإقامة المميزة بالمرسوم الملكي م/106)",
    "category": "Premium Residency (Special Talent & Entrepreneur)",
    "officialUrl": "https://prc.gov.sa/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/brazil/vitem-xiv-digital-nomad-visa": {
    "url": "/visa/brazil/vitem-xiv-digital-nomad-visa",
    "code": "br",
    "id": "p2-br-digitalnomad",
    "name": "Visto Temporário XIV - Nômade Digital (Resolução CNIG/MJSP n.º 45/2021)",
    "category": "Digital Nomad Residence Visa (VITEM XIV)",
    "officialUrl": "https://www.gov.br/mre/pt-br/assuntos/portal-consular/vistos/quadro-geral-de-regime-de-vistos-para-entrada-no-brasil",
    "sourceType": "PRIORITY_2"
  },
  "/visa/switzerland/settlement-permit-c": {
    "url": "/visa/switzerland/settlement-permit-c",
    "code": "ch",
    "id": "p2-ch-cpermit",
    "name": "Niederlassungsbewilligung C / Permis d'établissement C (FNIA / AIG Art. 34)",
    "category": "Settlement Permit C (Niederlassungsbewilligung / Permis C)",
    "officialUrl": "https://www.sem.admin.ch/sem/en/home/themen/aufenthalt/nicht_eu_efta/niederlassungsbewilligung.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/austria/eu-blue-card": {
    "url": "/visa/austria/eu-blue-card",
    "code": "at",
    "id": "p2-at-eubluecard",
    "name": "Blaue Karte EU (AuslBG § 12e / NAG § 42)",
    "category": "EU Blue Card Austria (Blaue Karte EU)",
    "officialUrl": "https://www.migration.gv.at/en/types-of-immigration/permanent-immigration/eu-blue-card/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/denmark/pay-limit-scheme": {
    "url": "/visa/denmark/pay-limit-scheme",
    "code": "dk",
    "id": "p2-dk-paylimit",
    "name": "Beløbsordningen (Udlændingeloven § 9 a, stk. 2, nr. 3)",
    "category": "Pay Limit Scheme (Beløbsordningen)",
    "officialUrl": "https://www.nyidanmark.dk/en-GB/Applying/Work/Pay%20limit%20scheme",
    "sourceType": "PRIORITY_2"
  },
  "/visa/sweden/work-permit-employees": {
    "url": "/visa/sweden/work-permit-employees",
    "code": "se",
    "id": "p2-se-workpermit",
    "name": "Arbetstillstånd för anställda (Utlänningslagen 2005:716 6 kap. 2 §)",
    "category": "Swedish Work Permit for Employees (Arbetstillstånd)",
    "officialUrl": "https://www.migrationsverket.se/English/Private-individuals/Working-in-Sweden/Employed/Work-permit-requirements.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/canadian-experience-class": {
    "url": "/visa/canada/canadian-experience-class",
    "code": "ca",
    "id": "p2-ca-cec",
    "name": "Canadian Experience Class (IRPR s. 87.1)",
    "category": "Canadian Experience Class (CEC) - Express Entry",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/canadian-experience-class.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/scale-up-worker-visa": {
    "url": "/visa/united-kingdom/scale-up-worker-visa",
    "code": "gb",
    "id": "p1-gb-scaleup",
    "name": "Immigration Rules Appendix Scale-up",
    "category": "Scale-up Worker Visa",
    "officialUrl": "https://www.gov.uk/scale-up-worker-visa",
    "sourceType": "PRIORITY_1"
  },
  "/visa/australia/global-talent-subclass-858": {
    "url": "/visa/australia/global-talent-subclass-858",
    "code": "au",
    "id": "p2-au-gti",
    "name": "Global Talent (Subclass 858) (Migration Regulations 1994)",
    "category": "Global Talent Visa (Subclass 858 Permanent)",
    "officialUrl": "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/global-talent-visa-858",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/freelance-residence-permit": {
    "url": "/visa/germany/freelance-residence-permit",
    "code": "de",
    "id": "p2-de-freelance",
    "name": "Aufenthaltserlaubnis zur Ausübung einer freiberuflichen Tätigkeit (§ 21 Abs. 5 AufenthG)",
    "category": "Freelance Residence Permit (Freiberufler - § 21 Abs. 5)",
    "officialUrl": "https://www.make-it-in-germany.com/en/visa-residence/types/freelancers",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/eb2-national-interest-waiver": {
    "url": "/visa/united-states/eb2-national-interest-waiver",
    "code": "us",
    "id": "p2-us-eb2niw",
    "name": "Employment-Based Second Preference with National Interest Waiver (INA § 203(b)(2)(B)(i))",
    "category": "EB-2 Immigrant Visa - National Interest Waiver (NIW)",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-second-preference-eb-2",
    "sourceType": "PRIORITY_2"
  },
  "/visa/netherlands/orientation-year-highly-educated": {
    "url": "/visa/netherlands/orientation-year-highly-educated",
    "code": "nl",
    "id": "p2-nl-zoekjaar",
    "name": "Verblijfsvergunning voor zoekjaar hoogopgeleiden (Vreemdelingenwet 2000 Art. 3.4)",
    "category": "Orientation Year for Highly Educated Persons (Zoekjaar)",
    "officialUrl": "https://ind.nl/en/residence-permits/work/orientation-year-highly-educated-persons",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/talent-passport-researcher": {
    "url": "/visa/france/talent-passport-researcher",
    "code": "fr",
    "id": "p2-fr-chercheur",
    "name": "Passeport Talent: Chercheur - Mobilité internationale (CESEDA Art. L421-14)",
    "category": "Talent Passport - Researcher (Chercheur)",
    "officialUrl": "https://www.service-public.fr/particuliers/vosdroits/F21516",
    "sourceType": "PRIORITY_2"
  },
  "/visa/spain/digital-nomad-residence-permit": {
    "url": "/visa/spain/digital-nomad-residence-permit",
    "code": "es",
    "id": "p2-es-nomad",
    "name": "Autorización de Residencia para Teletrabajadores de Carácter Internacional (Ley 14/2013 Art. 74 bis)",
    "category": "Digital Nomad Residence Permit (Teletrabajo Internacional)",
    "officialUrl": "https://pnie.servicios.mineco.gob.es/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/portugal/d8-digital-nomad-visa": {
    "url": "/visa/portugal/d8-digital-nomad-visa",
    "code": "pt",
    "id": "p2-pt-d8",
    "name": "Visto de Residência para o exercício de atividade profissional prestada de forma remota (Lei n.º 23/2007 Art. 61.º-B)",
    "category": "Digital Nomad Residence Visa (Visto D8 - Nómadas Digitais)",
    "officialUrl": "https://vistos.mne.gov.pt/en/national-visas/general-information/type-of-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/ireland/stamp-4-permission": {
    "url": "/visa/ireland/stamp-4-permission",
    "code": "ie",
    "id": "p2-ie-stamp4",
    "name": "Stamp 4 Permission to Remain (Immigration Act 2004 s. 4 / Employment Permits Act 2024)",
    "category": "Stamp 4 Permission to Remain (Settlement & Transition)",
    "officialUrl": "https://www.irishimmigration.ie/registering-your-immigration-status/information-on-registering/immigration-permission-stamps/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/south-korea/e-9-non-professional-employment": {
    "url": "/visa/south-korea/e-9-non-professional-employment",
    "code": "kr",
    "id": "p2-kr-e9",
    "name": "비전문취업 (E-9 / 외국인근로자의 고용 등에 관한 법률 제8조, 제9조 및 제12조)",
    "category": "E-9 Non-Professional Employment Visa",
    "officialUrl": "https://www.minimumwage.go.kr/english/introduce/minWage.do",
    "sourceType": "PRIORITY_2"
  },
  "/visa/japan/business-manager-visa": {
    "url": "/visa/japan/business-manager-visa",
    "code": "jp",
    "id": "p2-jp-businessmanager",
    "name": "経営・管理 (出入国管理及び難民認定法 別表第一の二 / 基準省令第1条)",
    "category": "Business Manager Visa (Keiei-Kanri)",
    "officialUrl": "https://www.isa.go.jp/en/applications/procedures/zairyu_nintei10_13.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/hong-kong/quality-migrant-admission-scheme": {
    "url": "/visa/hong-kong/quality-migrant-admission-scheme",
    "code": "hk",
    "id": "p2-hk-qmas",
    "name": "優秀人才入境計劃 (Quality Migrant Admission Scheme / ImmD)",
    "category": "Quality Migrant Admission Scheme (QMAS)",
    "officialUrl": "https://www.immd.gov.hk/eng/services/visas/quality_migrant_admission_scheme.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/singapore/employment-pass": {
    "url": "/visa/singapore/employment-pass",
    "code": "sg",
    "id": "p2-sg-ep",
    "name": "Employment Pass (Employment of Foreign Manpower Act Cap. 91A / MOM)",
    "category": "Employment Pass (EP) & COMPASS Framework",
    "officialUrl": "https://www.mom.gov.sg/passes-and-permits/employment-pass",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/innovator-founder-visa": {
    "url": "/visa/united-kingdom/innovator-founder-visa",
    "code": "gb",
    "id": "p2-uk-innovatorfounder",
    "name": "Innovator Founder (Immigration Rules Appendix Innovator Founder)",
    "category": "Innovator Founder Visa",
    "officialUrl": "https://www.gov.uk/innovator-founder-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/start-up-visa": {
    "url": "/visa/canada/start-up-visa",
    "code": "ca",
    "id": "p2-ca-suv",
    "name": "Start-up Business Class (IRPA s. 14.1 / IRPR SOR/2002-227 s. 98.01–98.13) [CLOSED TO NEW INTAKE]",
    "category": "Start-up Visa Program (SUV) [PAUSED FOR NEW INTAKE]",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/australia/temporary-graduate-subclass-485": {
    "url": "/visa/australia/temporary-graduate-subclass-485",
    "code": "au",
    "id": "p2-au-grad485",
    "name": "Temporary Graduate (Subclass 485) (Migration Regulations 1994 Schedule 2 / LIN 24/020)",
    "category": "Temporary Graduate Visa (Subclass 485)",
    "officialUrl": "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/temporary-graduate-485",
    "sourceType": "PRIORITY_2"
  },
  "/visa/finland/residence-permit-employed-person": {
    "url": "/visa/finland/residence-permit-employed-person",
    "code": "fi",
    "id": "p2-fi-worker",
    "name": "Työntekijän oleskelulupa (Ulkomaalaislaki 301/2004 72 §)",
    "category": "Residence Permit for an Employed Person (TTOL)",
    "officialUrl": "https://migri.fi/en/residence-permit-for-an-employed-person",
    "sourceType": "PRIORITY_2"
  },
  "/visa/norway/skilled-worker-residence-permit": {
    "url": "/visa/norway/skilled-worker-residence-permit",
    "code": "no",
    "id": "p2-no-skilledresidence",
    "name": "Oppholdstillatelse for faglærte arbeidstakere (Utlendingsloven § 23)",
    "category": "Residence Permit for Skilled Workers (Faglært)",
    "officialUrl": "https://www.udi.no/en/want-to-apply/work-immigration/skilled-workers/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/e-2-treaty-investor-visa": {
    "url": "/visa/united-states/e-2-treaty-investor-visa",
    "code": "us",
    "id": "p2-us-e2",
    "name": "Treaty Investor Nonimmigrant Classification (INA § 101(a)(15)(E)(ii))",
    "category": "E-2 Treaty Investor Visa",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/temporary-workers/e-2-treaty-investors",
    "sourceType": "PRIORITY_2"
  },
  "/visa/thailand/long-term-resident-ltr-visa": {
    "url": "/visa/thailand/long-term-resident-ltr-visa",
    "code": "th",
    "id": "p2-th-ltr",
    "name": "Long-Term Resident Visa (BOI Announcement No. Por. 3/2568)",
    "category": "Long-Term Resident (LTR) Visa",
    "officialUrl": "https://ltr.boi.go.th/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/turkey/turquoise-card": {
    "url": "/visa/turkey/turquoise-card",
    "code": "tr",
    "id": "p2-tr-turquoisecard",
    "name": "Turkuaz Kart (6735 sayılı Uluslararası İşgücü Kanunu md. 11)",
    "category": "Turquoise Card (Turkuaz Kart)",
    "officialUrl": "https://www.csgb.gov.tr/uigm/en/turkuaz-kart/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/mexico/temporary-resident-work-visa": {
    "url": "/visa/mexico/temporary-resident-work-visa",
    "code": "mx",
    "id": "p2-mx-workresident",
    "name": "Visa de Residencia Temporal por Oferta de Empleo (Ley de Migración Art. 52 fracc. VII)",
    "category": "Temporary Resident Visa with Work Authorization",
    "officialUrl": "https://www.gob.mx/sre/acciones-y-programas/visa-de-residencia-temporal",
    "sourceType": "PRIORITY_2"
  },
  "/visa/qatar/work-residence-permit": {
    "url": "/visa/qatar/work-residence-permit",
    "code": "qa",
    "id": "p2-qa-workresidence",
    "name": "Work Visa & Residence Permit (Law No. 21 of 2015 Regulating Entry, Exit & Residence of Expatriates)",
    "category": "Work Residence Permit (Company Sponsorship QID)",
    "officialUrl": "https://portal.moi.gov.qa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/vietnam/work-permit-temporary-residence-card": {
    "url": "/visa/vietnam/work-permit-temporary-residence-card",
    "code": "vn",
    "id": "p2-vn-workpermit",
    "name": "Giấy phép lao động & Thẻ tạm trú ký hiệu LĐ1/LĐ2 (Nghị định 152/2020/NĐ-CP & 70/2023/NĐ-CP)",
    "category": "Work Permit & Temporary Residence Card (LĐ1/LĐ2)",
    "officialUrl": "https://vietnam.gov.vn/work-permits-68947",
    "sourceType": "PRIORITY_2"
  },
  "/visa/south-africa/general-work-visa": {
    "url": "/visa/south-africa/general-work-visa",
    "code": "za",
    "id": "p2-za-generalwork",
    "name": "General Work Visa (Immigration Act No. 13 of 2002 Sec. 19(2) & Gazette Notice 5448)",
    "category": "General Work Visa (Section 19(2) & 100-Pt PBS)",
    "officialUrl": "https://www.gov.za/sites/default/files/gcis_document/202410/51416gon5448.pdf",
    "sourceType": "PRIORITY_2"
  },
  "/visa/india/employment-visa": {
    "url": "/visa/india/employment-visa",
    "code": "in",
    "id": "p2-in-employment",
    "name": "Employment Visa (E Visa) — Foreigners Act 1946 & MHA Visa Manual Guidelines",
    "category": "Employment Visa (E Visa)",
    "officialUrl": "https://boi.gov.in/boi/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/philippines/9g-pre-arranged-employment-visa": {
    "url": "/visa/philippines/9g-pre-arranged-employment-visa",
    "code": "ph",
    "id": "p2-ph-9g",
    "name": "Non-Immigrant Pre-Arranged Employment Visa — Sec. 9(g) (Commonwealth Act No. 613)",
    "category": "9(g) Pre-Arranged Employment Visa (Commercial)",
    "officialUrl": "https://tokyo.philembassy.net/consular-section/services/visa/non-immigrant-visa-requirements/non-immigrant-visa-requirements-for-pre-arranged-employment-9g/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/mauritius/occupation-permit": {
    "url": "/visa/mauritius/occupation-permit",
    "code": "mu",
    "id": "p2-mu-occupation",
    "name": "Occupation Permit (Economic Development Board Act & Immigration Act 2022)",
    "category": "Occupation Permit (Professional / Investor / Self-Employed)",
    "officialUrl": "https://edbmauritius.org/wp-content/uploads/2022/10/EDB-Act-2023.pdf",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/spousal-common-law-sponsorship": {
    "url": "/visa/canada/spousal-common-law-sponsorship",
    "code": "ca",
    "id": "p2-ca-spousal",
    "name": "Family Class Spousal / Common-Law Partner Sponsorship (IRPA s. 12(1) / IRPR ss. 123–129)",
    "category": "Family Class — Spouse, Common-Law & Conjugal Partner Sponsorship",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/family-sponsorship/spouse-partner-children.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/thailand/smart-visa": {
    "url": "/visa/thailand/smart-visa",
    "code": "th",
    "id": "p2-th-smartvisa",
    "name": "SMART Visa (BOI Announcement No. Por. 12/2561 & Immigration Act B.E. 2522)",
    "category": "SMART Visa (Types T / I / E / S / O)",
    "officialUrl": "https://smart-visa.boi.go.th/smart/pages/smart_t.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/turkey/turkiye-tech-visa": {
    "url": "/visa/turkey/turkiye-tech-visa",
    "code": "tr",
    "id": "p2-tr-techvisa",
    "name": "Türkiye TechVisa Programı (Ministry of Industry and Technology & Law No. 6735 Art. 16)",
    "category": "Türkiye Tech Visa (Startups & Tech Talents Track)",
    "officialUrl": "https://turkiyetechvisa.sanayi.gov.tr/en/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/vietnam/investor-visa-dt1-dt4": {
    "url": "/visa/vietnam/investor-visa-dt1-dt4",
    "code": "vn",
    "id": "p2-vn-investor",
    "name": "Thị thực đầu tư & Thẻ tạm trú ký hiệu ĐT1, ĐT2, ĐT3, ĐT4 (Luật 47/2014/QH13 & Luật 51/2019/QH14)",
    "category": "Investor Visa & Temporary Residence Card (ĐT1–ĐT4)",
    "officialUrl": "https://xuatnhapcanh.gov.vn/en",
    "sourceType": "PRIORITY_2"
  },
  "/visa/mexico/temporary-resident-economic-solvency": {
    "url": "/visa/mexico/temporary-resident-economic-solvency",
    "code": "mx",
    "id": "p2-mx-solvency",
    "name": "Visa de Residente Temporal sin Permiso para Realizar Actividades Remuneradas — Solvencia Económica (Ley de Migración Art. 52 fracc. VII)",
    "category": "Temporary Resident Visa by Economic Solvency (Residente Temporal por Solvencia Económica)",
    "officialUrl": "https://www.gob.mx/inm",
    "sourceType": "PRIORITY_2"
  },
  "/visa/south-africa/intra-company-transfer-work-visa": {
    "url": "/visa/south-africa/intra-company-transfer-work-visa",
    "code": "za",
    "id": "p2-za-ict",
    "name": "Intra-Company Transfer Work Visa (Immigration Act No. 13 of 2002 Sec. 19(5) & Reg. 18(7))",
    "category": "Intra-Company Transfer (ICT) Work Visa (Section 19(5))",
    "officialUrl": "https://www.gov.za/documents/immigration-act",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/family-partner-spouse-visa": {
    "url": "/visa/united-kingdom/family-partner-spouse-visa",
    "code": "gb",
    "id": "p2-uk-familypartner",
    "name": "Family Visa — Apply as a Partner or Spouse (Immigration Rules Appendix FM)",
    "category": "Family Visa: Partner or Spouse (Appendix FM)",
    "officialUrl": "https://www.gov.uk/uk-family-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/new-zealand/post-study-work-visa": {
    "url": "/visa/new-zealand/post-study-work-visa",
    "code": "nz",
    "id": "p2-nz-poststudy",
    "name": "Post Study Work Visa (Immigration Instructions WD — Post-Study Work Instructions)",
    "category": "Post Study Work Visa",
    "officialUrl": "https://www.immigration.govt.nz/visas/post-study-work-visa/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/australia/skilled-independent-subclass-189": {
    "url": "/visa/australia/skilled-independent-subclass-189",
    "code": "au",
    "id": "p2-au-189",
    "name": "Skilled Independent visa (subclass 189) — Points-tested stream (Migration Regulations 1994 Sch. 2 Subclass 189)",
    "category": "Skilled Independent Visa (Subclass 189 — Points-Tested Stream)",
    "officialUrl": "https://www.legislation.gov.au/F1996B03551/latest/text",
    "sourceType": "PRIORITY_2"
  },
  "/visa/portugal/d7-passive-income-residence-visa": {
    "url": "/visa/portugal/d7-passive-income-residence-visa",
    "code": "pt",
    "id": "p2-pt-d7",
    "name": "Visto de Residência para Reformados, Religiosos e Pessoas com Rendimentos Próprios (Lei n.º 23/2007 Art. 58.º)",
    "category": "D7 Passive Income / Retirement Residence Visa (Visto D7)",
    "officialUrl": "https://vistos.mne.gov.pt/en/national-visas/necessary-documentation/residency",
    "sourceType": "PRIORITY_2"
  },
  "/visa/singapore/s-pass": {
    "url": "/visa/singapore/s-pass",
    "code": "sg",
    "id": "p2-sg-spass",
    "name": "S Pass (Employment of Foreign Manpower Act Cap. 91A — Work Passes)",
    "category": "S Pass (Mid-Skilled Associate Professional & Technician Track)",
    "officialUrl": "https://www.mom.gov.sg/passes-and-permits/s-pass",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/permanent-settlement-permit": {
    "url": "/visa/germany/permanent-settlement-permit",
    "code": "de",
    "id": "p2-de-settlement",
    "name": "Niederlassungserlaubnis (Aufenthaltsgesetz §§ 9, 18c & Aufenthaltsverordnung § 44)",
    "category": "Permanent Settlement Permit (Niederlassungserlaubnis — §§ 9 & 18c AufenthG)",
    "officialUrl": "https://www.gesetze-im-internet.de/englisch_aufenthg/englisch_aufenthg.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/salarie-work-authorization": {
    "url": "/visa/france/salarie-work-authorization",
    "code": "fr",
    "id": "p2-fr-salarie",
    "name": "Autorisation de travail & Carte de séjour temporaire « Salarié » (CESEDA Art. L.421-1 & Code du travail Art. R.5221-1)",
    "category": "Employee Work Authorization & Salarié Residence Permit (Autorisation de travail — Salarié)",
    "officialUrl": "https://www.service-public.fr/particuliers/vosdroits/F2728",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/graduate-visa": {
    "url": "/visa/united-kingdom/graduate-visa",
    "code": "gb",
    "id": "p2-uk-graduate",
    "name": "Graduate Route Visa (UK Immigration Rules Appendix Graduate)",
    "category": "Graduate Visa (Post-Study Route — Appendix Graduate)",
    "officialUrl": "https://www.gov.uk/graduate-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/new-zealand/straight-to-residence-visa": {
    "url": "/visa/new-zealand/straight-to-residence-visa",
    "code": "nz",
    "id": "p2-nz-straighttoresidence",
    "name": "Straight to Residence Visa — Green List Tier 1 (Immigration Act 2009 / INZ SR3 Instructions)",
    "category": "Straight to Residence Visa (Green List Tier 1)",
    "officialUrl": "https://www.immigration.govt.nz/visas/straight-to-residence-visa/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/singapore/entrepass": {
    "url": "/visa/singapore/entrepass",
    "code": "sg",
    "id": "p2-sg-entrepass",
    "name": "EntrePass (Employment of Foreign Manpower Act Cap. 91A — Entrepreneur Work Pass)",
    "category": "EntrePass (Entrepreneurship & Venture-Backed Innovation Pass)",
    "officialUrl": "https://www.mom.gov.sg/passes-and-permits/entrepass",
    "sourceType": "PRIORITY_2"
  },
  "/visa/japan/engineer-humanities-international-services-visa": {
    "url": "/visa/japan/engineer-humanities-international-services-visa",
    "code": "jp",
    "id": "p2-jp-gijinkoku",
    "name": "技術・人文知識・国際業務 (Immigration Control and Refugee Recognition Act Annexed Table I-2)",
    "category": "Engineer / Specialist in Humanities / International Services (Gijinkoku)",
    "officialUrl": "https://www.moj.go.jp/isa/applications/status/gijinkoku.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/hong-kong/iang-non-local-graduates": {
    "url": "/visa/hong-kong/iang-non-local-graduates",
    "code": "hk",
    "id": "p2-hk-iang",
    "name": "Immigration Arrangements for Non-local Graduates (非本地畢業生留港／回港就業安排 — ImmD IANG)",
    "category": "Immigration Arrangements for Non-local Graduates (IANG — HK & GBA Campus)",
    "officialUrl": "https://www.immd.gov.hk/eng/services/visas/IANG.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/turkey/standard-work-permit": {
    "url": "/visa/turkey/standard-work-permit",
    "code": "tr",
    "id": "p2-tr-workpermit",
    "name": "Süreli / Süresiz / Bağımsız Çalışma İzni (Uluslararası İşgücü Kanunu No. 6735 Art. 10)",
    "category": "Fixed-Term & Permanent Work Permit for Foreigners (Süreli / Süresiz Çalışma İzni — Law No. 6735 Art. 10)",
    "officialUrl": "https://calismaizni.csgb.gov.tr/en/general-information/documents-issued-to-foreigners/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/brazil/vitem-xi-family-reunion-visa": {
    "url": "/visa/brazil/vitem-xi-family-reunion-visa",
    "code": "br",
    "id": "p2-br-vitemxi",
    "name": "Visto Temporário XI — Reunião Familiar (Lei n.º 13.445/2017 Art. 37 & Decreto n.º 9.199/2017)",
    "category": "Temporary Visa XI — Family Reunion (Visto Temporário XI — Reunião Familiar)",
    "officialUrl": "https://www.gov.br/mre/pt-br/assuntos/portal-consular/vistos/informacoes-sobre-vistos-para-estrangeiros-viajarem-ao-brasil",
    "sourceType": "PRIORITY_2"
  },
  "/visa/chile/jubilado-rentista-temporary-residence": {
    "url": "/visa/chile/jubilado-rentista-temporary-residence",
    "code": "cl",
    "id": "p2-cl-retiree",
    "name": "Permiso de Residencia Temporal — Subcategoría Jubilado y Rentista (Ley N° 21.325 & Decreto N° 177)",
    "category": "Temporary Residence for Retirees & Passive-Income Holders (Residencia Temporal — Jubilado y Rentista)",
    "officialUrl": "https://serviciomigraciones.cl/en/residencia-temporal/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/naturalization-form-n400": {
    "url": "/visa/united-states/naturalization-form-n400",
    "code": "us",
    "id": "p2-cand-us-n400",
    "name": "Application for Naturalization (Form N-400 — INA §§ 312, 316, 319, 334, 337)",
    "category": "Citizenship / Naturalization (Form N-400)",
    "officialUrl": "https://www.uscis.gov/citizenship/apply-for-naturalization",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/seasonal-worker-visa": {
    "url": "/visa/united-kingdom/seasonal-worker-visa",
    "code": "gb",
    "id": "p2-cand-gb-seasonal",
    "name": "Seasonal Worker Visa (Immigration Rules Appendix Temporary Work – Seasonal Worker)",
    "category": "Seasonal Worker Visa (Horticulture & Poultry)",
    "officialUrl": "https://www.gov.uk/seasonal-worker-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/new-zealand/active-investor-plus-visa": {
    "url": "/visa/new-zealand/active-investor-plus-visa",
    "code": "nz",
    "id": "p2-cand-nz-aip",
    "name": "Active Investor Plus Resident Visa (Growth & Balanced Categories)",
    "category": "Investor / Business Residency (Active Investor Plus Visa)",
    "officialUrl": "https://www.immigration.govt.nz/visas/active-investor-plus-visa/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/singapore/dependants-pass": {
    "url": "/visa/singapore/dependants-pass",
    "code": "sg",
    "id": "p2-cand-sg-dp",
    "name": "Dependant’s Pass (EFMA Cap. 91A & Immigration Regulations)",
    "category": "Family / Dependant Permission (Dependant’s Pass)",
    "officialUrl": "https://www.mom.gov.sg/passes-and-permits/dependants-pass",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/research-residence-permit-18d": {
    "url": "/visa/germany/research-residence-permit-18d",
    "code": "de",
    "id": "p2-cand-de-18d-research",
    "name": "Aufenthaltserlaubnis zum Zweck der Forschung (§ 18d AufenthG)",
    "category": "Research / Work Residence (Aufenthaltserlaubnis zum Zweck der Forschung § 18d AufenthG)",
    "officialUrl": "https://www.gesetze-im-internet.de/aufenthg_2004/__18d.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/carte-sejour-vie-privee-et-familiale": {
    "url": "/visa/france/carte-sejour-vie-privee-et-familiale",
    "code": "fr",
    "id": "p2-cand-fr-vpf",
    "name": "Carte de séjour temporaire ou pluriannuelle « vie privée et familiale » (CESEDA L.423-1 s.)",
    "category": "Family / Private Life Residence (Carte de séjour « vie privée et familiale »)",
    "officialUrl": "https://www.service-public.gouv.fr/particuliers/vosdroits/F2209",
    "sourceType": "PRIORITY_2"
  },
  "/visa/ireland/third-level-graduate-stamp-1g": {
    "url": "/visa/ireland/third-level-graduate-stamp-1g",
    "code": "ie",
    "id": "p2-cand-ie-stamp1g",
    "name": "Third Level Graduate Programme Permission (Stamp 1G — NFQ Level 8–10)",
    "category": "Student / Post-Study Residence (Third Level Graduate Programme — Stamp 1G)",
    "officialUrl": "https://www.irishimmigration.ie/my-situation-has-changed-since-i-arrived-in-ireland/third-level-graduate-programme/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/hong-kong/general-employment-policy-gep": {
    "url": "/visa/hong-kong/general-employment-policy-gep",
    "code": "hk",
    "id": "p2-cand-hk-gep",
    "name": "General Employment Policy (GEP — 一般就業政策, Cap. 115 & Cap. 115A Sch. 2)",
    "category": "Skilled Employment (General Employment Policy — GEP Professional & Entrepreneur)",
    "officialUrl": "https://www.immd.gov.hk/eng/services/visas/GEP.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/japan/permanent-residence-permission": {
    "url": "/visa/japan/permanent-residence-permission",
    "code": "jp",
    "id": "p2-cand-jp-pr",
    "name": "Permission for Permanent Residence (永住許可 — ICRRA Article 22)",
    "category": "Permanent Residence / Settlement (Permission for Permanent Residence — 永住許可)",
    "officialUrl": "https://www.moj.go.jp/isa/applications/procedures/16-4.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/chile/residencia-definitiva": {
    "url": "/visa/chile/residencia-definitiva",
    "code": "cl",
    "id": "p2-cand-cl-definitiva",
    "name": "Residencia Definitiva (Ley de Migración y Extranjería N° 21.325 Art. 78 s.)",
    "category": "Permanent Residence / Settlement (Residencia Definitiva)",
    "officialUrl": "https://serviciomigraciones.cl/residencia-definitiva/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/stem-opt-extension": {
    "url": "/visa/united-states/stem-opt-extension",
    "code": "us",
    "id": "p2-cand-us-stemopt",
    "name": "Optional Practical Training Extension for STEM Students (STEM OPT — 8 CFR § 214.2(f)(10)(ii)(C), Form I-765 & Form I-983)",
    "category": "Student / Post-Study Work Authorization (24-Month STEM OPT Extension)",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-extension-for-stem-students-stem-opt",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/high-potential-individual-visa": {
    "url": "/visa/united-kingdom/high-potential-individual-visa",
    "code": "gb",
    "id": "p2-cand-gb-hpi",
    "name": "High Potential Individual (HPI) Visa (UK Immigration Rules Appendix High Potential Individual)",
    "category": "Work / Skilled (High Potential Individual — HPI Visa)",
    "officialUrl": "https://www.gov.uk/high-potential-individual-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/new-zealand/permanent-resident-visa": {
    "url": "/visa/new-zealand/permanent-resident-visa",
    "code": "nz",
    "id": "p2-cand-nz-pr",
    "name": "Permanent Resident Visa (Immigration Act 2009 s. 73 / INZ Operational Manual RV2)",
    "category": "PR / Settlement (Permanent Resident Visa — RV2)",
    "officialUrl": "https://www.immigration.govt.nz/visas/permanent-resident-visa/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/singapore/permanent-residence-spr": {
    "url": "/visa/singapore/permanent-residence-spr",
    "code": "sg",
    "id": "p2-cand-sg-pr",
    "name": "Singapore Permanent Residence (SPR — Immigration Act 1959 s. 10, PTS & Family Schemes)",
    "category": "PR / Settlement (Singapore Permanent Residence — SPR)",
    "officialUrl": "https://www.ica.gov.sg/information-and-e-services/citizenship-and-permanent-residence/permanent-residence/permanent-residence-application",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/naturalisation-entitlement-10-stag": {
    "url": "/visa/germany/naturalisation-entitlement-10-stag",
    "code": "de",
    "id": "p2-cand-de-citizenship",
    "name": "Anspruchseinbürgerung nach § 10 Staatsangehörigkeitsgesetz (StAG i.d.F. des StARModG)",
    "category": "Citizenship / Naturalisation (Entitlement to Naturalisation — § 10 StAG)",
    "officialUrl": "https://www.gesetze-im-internet.de/stag/__10.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/naturalisation-par-decret": {
    "url": "/visa/france/naturalisation-par-decret",
    "code": "fr",
    "id": "p2-cand-fr-citizenship",
    "name": "Naturalisation française par décret (Code civil articles 21-15 à 21-27 & Décret n° 93-1362)",
    "category": "Citizenship / Naturalisation (Naturalisation par décret — Code civil art. 21-15)",
    "officialUrl": "https://www.service-public.gouv.fr/particuliers/vosdroits/F2213",
    "sourceType": "PRIORITY_2"
  },
  "/visa/ireland/citizenship-by-naturalisation": {
    "url": "/visa/ireland/citizenship-by-naturalisation",
    "code": "ie",
    "id": "p2-cand-ie-citizenship",
    "name": "Irish Citizenship by Naturalisation (Irish Nationality and Citizenship Act 1956 s. 15 & s. 15A)",
    "category": "Citizenship / Naturalisation (Certificate of Naturalisation — INCA 1956 s. 15)",
    "officialUrl": "https://www.irishimmigration.ie/how-to-become-an-irish-citizen-guide/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/netherlands/permanent-residence-permit": {
    "url": "/visa/netherlands/permanent-residence-permit",
    "code": "nl",
    "id": "p2-cand-nl-pr",
    "name": "Verblijfsvergunning regulier voor onbepaalde tijd & EU-langdurig ingezetene (Vw 2000 art. 20–21 & Directive 2003/109/EC)",
    "category": "PR / Settlement (Permanent Residence Permit — Onbepaalde Tijd & EU Long-Term Resident)",
    "officialUrl": "https://ind.nl/en/extend-renew-and-change/permanent-residency/permanent-residence-permit",
    "sourceType": "PRIORITY_2"
  },
  "/visa/japan/dependent-status-kazoku-taizai": {
    "url": "/visa/japan/dependent-status-kazoku-taizai",
    "code": "jp",
    "id": "p2-cand-jp-dependent",
    "name": "在留資格「家族滞在」(Immigration Control and Refugee Recognition Act Appended Table I-4)",
    "category": "Family / Dependent Status of Residence (家族滞在 — Kazoku Taizai)",
    "officialUrl": "https://www.moj.go.jp/isa/applications/status/dependent.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/sweden/residence-permit-to-live-with-partner": {
    "url": "/visa/sweden/residence-permit-to-live-with-partner",
    "code": "se",
    "id": "p2-cand-se-partner",
    "name": "Uppehållstillstånd för att flytta till en maka, make, registrerad partner eller sambo i Sverige (Utlänningslagen 2005:716 kap. 5 §§ 3, 3a, 3b)",
    "category": "Family Reunification (Residence Permit to Live with a Partner in Sweden)",
    "officialUrl": "https://www.migrationsverket.se/en/you-want-to-apply/live-with-someone/live-with-a-partner-child-or-other-relative/live-with-a-partner.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/indefinite-leave-to-remain-ilr": {
    "url": "/visa/united-kingdom/indefinite-leave-to-remain-ilr",
    "code": "gb",
    "id": "p2-cand-gb-ilr",
    "name": "Indefinite Leave to Remain (ILR — UK Immigration Rules Appendix Skilled Worker SW 19.1 to SW 24.3 & Appendix Continuous Residence)",
    "category": "PR / Settlement (Indefinite Leave to Remain — Skilled Worker / T2 5-Year Route)",
    "officialUrl": "https://www.gov.uk/indefinite-leave-to-remain-tier-2-t2-skilled-worker-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/british-citizenship-naturalisation": {
    "url": "/visa/united-kingdom/british-citizenship-naturalisation",
    "code": "gb",
    "id": "p2-cand-gb-citizenship",
    "name": "British Citizenship by Naturalisation (Form AN — British Nationality Act 1981 Section 6(1) & Section 6(2))",
    "category": "Citizenship / Naturalisation (British Citizenship by Naturalisation — BNA 1981 s. 6)",
    "officialUrl": "https://www.gov.uk/apply-citizenship-indefinite-leave-to-remain",
    "sourceType": "PRIORITY_2"
  },
  "/visa/singapore/singapore-citizenship-application": {
    "url": "/visa/singapore/singapore-citizenship-application",
    "code": "sg",
    "id": "p2-cand-sg-citizenship",
    "name": "Singapore Citizenship Application (Constitution of the Republic of Singapore Articles 122–123, Third Schedule & National Registration Act)",
    "category": "Citizenship / Naturalisation (Singapore Citizenship by Registration — Constitution Art. 122–123)",
    "officialUrl": "https://www.ica.gov.sg/information-and-e-services/citizenship-and-permanent-residence/citizenship/singapore-citizenship-application",
    "sourceType": "PRIORITY_2"
  },
  "/visa/new-zealand/partner-of-a-new-zealander-resident-visa": {
    "url": "/visa/new-zealand/partner-of-a-new-zealander-resident-visa",
    "code": "nz",
    "id": "p2-cand-nz-partner",
    "name": "Partner of a New Zealander Resident Visa (Immigration Act 2009 & INZ Operational Manual F2 Partnership Category)",
    "category": "Family Reunification (Partner of a New Zealander Resident Visa — INZ F2)",
    "officialUrl": "https://www.immigration.govt.nz/visas/partner-of-a-new-zealander-resident-visa/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/netherlands/residence-permit-for-partner": {
    "url": "/visa/netherlands/residence-permit-for-partner",
    "code": "nl",
    "id": "p2-cand-nl-partner",
    "name": "Verblijfsvergunning regulier voor bepaalde tijd — verblijf bij partner (Vw 2000 art. 14–16 & Vb 2000 art. 3.13–3.22)",
    "category": "Family Reunification (Residence Permit for Partner — Vw 2000 Art. 14–16)",
    "officialUrl": "https://ind.nl/en/residence-permits/family-and-partner/residence-permit-for-partner",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/family-reunification-spouse-german-citizen": {
    "url": "/visa/germany/family-reunification-spouse-german-citizen",
    "code": "de",
    "id": "p2-cand-de-family-spouse",
    "name": "Familiennachzug zu Deutschen — Aufenthaltserlaubnis (§ 28 Aufenthaltsgesetz — AufenthG & § 30 Abs. 1 Satz 1 Nr. 2 AufenthG)",
    "category": "Family Reunification (Spouse / Family Reunification with German Citizens — § 28 AufenthG)",
    "officialUrl": "https://www.gesetze-im-internet.de/aufenthg_2004/__28.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/austria/family-reunification-residence-permit": {
    "url": "/visa/austria/family-reunification-residence-permit",
    "code": "at",
    "id": "p2-cand-at-family",
    "name": "Familienzusammenführung — Aufenthaltstitel „Rot-Weiß-Rot – Karte plus“ & „Familienangehöriger“ (Niederlassungs- und Aufenthaltsgesetz — NAG §§ 46–47)",
    "category": "Family Reunification (Family Residence Permit — Rot-Weiß-Rot – Karte plus, §§ 46–47 NAG)",
    "officialUrl": "https://www.migration.gv.at/en/types-of-immigration/permanent-immigration/family-reunification/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/norway/permanent-residence-permit": {
    "url": "/visa/norway/permanent-residence-permit",
    "code": "no",
    "id": "p2-cand-no-pr",
    "name": "Permanent oppholdstillatelse (Norwegian Immigration Act / Utlendingsloven § 62 & Utlendingsforskriften §§ 11-1 to 11-9)",
    "category": "PR / Settlement (Permanent Residence Permit — Permanent oppholdstillatelse, Utlendingsloven § 62)",
    "officialUrl": "https://www.udi.no/en/want-to-apply/permanent-residence/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/denmark/permanent-residence-permit": {
    "url": "/visa/denmark/permanent-residence-permit",
    "code": "dk",
    "id": "p2-cand-dk-pr",
    "name": "Permanent opholdstilladelse (Danish Aliens Act / Udlændingeloven § 11)",
    "category": "PR / Settlement (Permanent Residence Permit — Permanent opholdstilladelse, Udlændingeloven § 11)",
    "officialUrl": "https://www.nyidanmark.dk/en-GB/You-want-to-apply/Permanent-residence-permit",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/tn-usmca-professional-classification": {
    "url": "/visa/united-states/tn-usmca-professional-classification",
    "code": "us",
    "id": "p2-cand-us-tn",
    "name": "TN USMCA Professionals Nonimmigrant Classification (TN-1 Canadian & TN-2 Mexican Citizens — INA § 214(e) & 8 CFR § 214.6)",
    "category": "Work / Treaty Professional (TN USMCA Nonimmigrant Classification — USMCA Ch. 16 / 8 CFR § 214.6)",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/temporary-workers/tn-usmca-professionals",
    "sourceType": "PRIORITY_2"
  },
  "/visa/norway/family-immigration-permit": {
    "url": "/visa/norway/family-immigration-permit",
    "code": "no",
    "id": "p2-cand-no-family",
    "name": "Oppholdstillatelse for familieinnvandring (Norwegian Immigration Act / Utlendingsloven §§ 40–51 & Utlendingsforskriften Kap. 9)",
    "category": "Family Reunification (Family Immigration Permit — Familieinnvandring, Utlendingsloven §§ 40–51)",
    "officialUrl": "https://www.udi.no/en/want-to-apply/family-immigration/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/denmark/family-reunification-spouse-partner": {
    "url": "/visa/denmark/family-reunification-spouse-partner",
    "code": "dk",
    "id": "p2-cand-dk-family",
    "name": "Opholdstilladelse på baggrund af ægtefællesammenføring (Danish Aliens Act / Udlændingeloven § 9, stk. 1, nr. 1)",
    "category": "Family Reunification (Spouse / Partner Family Reunification — Ægtefællesammenføring, Udlændingeloven § 9)",
    "officialUrl": "https://www.nyidanmark.dk/en-GB/Applying/Family",
    "sourceType": "PRIORITY_2"
  },
  "/visa/switzerland/family-reunification-residence-permit": {
    "url": "/visa/switzerland/family-reunification-residence-permit",
    "code": "ch",
    "id": "p2-cand-ch-fam",
    "name": "Familiennachzug / Regroupement familial — Aufenthaltsbewilligung B / Kurzaufenthaltsbewilligung L (Bundesgesetz über die Ausländerinnen und Ausländer und über die Integration — AIG Art. 42–47)",
    "category": "Family Reunification (Familiennachzug / Regroupement familial — FNIA / AIG Art. 42–47)",
    "officialUrl": "https://www.ch.ch/en/foreign-nationals-in-switzerland/living-in-switzerland/family-reunification/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/new-zealand/recognised-seasonal-employer-limited-visa": {
    "url": "/visa/new-zealand/recognised-seasonal-employer-limited-visa",
    "code": "nz",
    "id": "p2-cand-nz-rse",
    "name": "Recognised Seasonal Employer (RSE) Limited Visa (Immigration Act 2009 Sections 80–85 & INZ Operational Manual WH1)",
    "category": "Work / Seasonal (Recognised Seasonal Employer Limited Visa — INZ WH1)",
    "officialUrl": "https://www.immigration.govt.nz/visas/recognised-seasonal-employer-limited-visa/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/uk-expansion-worker-visa": {
    "url": "/visa/united-kingdom/uk-expansion-worker-visa",
    "code": "gb",
    "id": "p2-cand-gb-expansion",
    "name": "UK Expansion Worker Visa (UK Immigration Rules Appendix Global Business Mobility — UK Expansion Worker, UKX 1.1 to UKX 14.3)",
    "category": "Work / Corporate Mobility (UK Expansion Worker Visa — Global Business Mobility)",
    "officialUrl": "https://www.gov.uk/uk-expansion-worker-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/minister-of-religion-visa-t2": {
    "url": "/visa/united-kingdom/minister-of-religion-visa-t2",
    "code": "gb",
    "id": "p2-cand-gb-minister",
    "name": "T2 Minister of Religion Visa (UK Immigration Rules Appendix T2 Minister of Religion, MOR 1.1 to MOR 27.3)",
    "category": "Work / Faith Community (Minister of Religion Visa — T2 Minister of Religion)",
    "officialUrl": "https://www.gov.uk/minister-of-religion-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/youth-mobility-scheme-visa": {
    "url": "/visa/united-kingdom/youth-mobility-scheme-visa",
    "code": "gb",
    "id": "p2-cand-gb-ymv",
    "name": "Youth Mobility Scheme Visa (UK Immigration Rules Appendix Youth Mobility Scheme, YMS 1.1 to YMS 8.2)",
    "category": "Youth Mobility / Cultural Exchange (Youth Mobility Scheme Visa — Appendix Youth Mobility Scheme)",
    "officialUrl": "https://www.gov.uk/youth-mobility",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/eb-1-first-preference-employment-immigrant": {
    "url": "/visa/united-states/eb-1-first-preference-employment-immigrant",
    "code": "us",
    "id": "p2-cand-us-eb1",
    "name": "Employment-Based Immigration: First Preference EB-1 (Form I-140 — INA § 203(b)(1)(A)–(C) & 8 CFR § 204.5(h)–(j))",
    "category": "PR / Employment-Based First Preference (EB-1 Extraordinary Ability, Outstanding Professor/Researcher, Multinational Manager/Executive)",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-first-preference-eb-1",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/family-of-us-citizens-i-130": {
    "url": "/visa/united-states/family-of-us-citizens-i-130",
    "code": "us",
    "id": "p2-cand-us-i130",
    "name": "Petition for Alien Relative — Family of U.S. Citizens (Form I-130 — INA § 201(b)(2)(A)(i), § 203(a)(1), (3), (4) & § 204)",
    "category": "Family Reunification / PR (Family of U.S. Citizens — Form I-130 Immediate Relative & Family Preference)",
    "officialUrl": "https://www.uscis.gov/family/family-of-us-citizens",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/eb-5-immigrant-investor-program": {
    "url": "/visa/united-states/eb-5-immigrant-investor-program",
    "code": "us",
    "id": "p2-cand-us-eb5",
    "name": "EB-5 Immigrant Investor Program (Form I-526 / Form I-526E & Form I-829 — INA § 203(b)(5) & 8 CFR § 204.6 & § 216.6)",
    "category": "Investment / PR (EB-5 Immigrant Investor Program — INA § 203(b)(5) / EB-5 Reform and Integrity Act of 2022)",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/permanent-workers/eb-5-immigrant-investor-program",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/h-2a-temporary-agricultural-worker-visa": {
    "url": "/visa/united-states/h-2a-temporary-agricultural-worker-visa",
    "code": "us",
    "id": "p2-cand-us-h2a",
    "name": "H-2A Temporary Agricultural Workers Nonimmigrant Classification (Form I-129 / ETA-790A & ETA-9142A — 8 CFR § 214.2(h)(5))",
    "category": "Work / Seasonal Agricultural (H-2A Temporary Agricultural Worker Visa — INA § 101(a)(15)(H)(ii)(a))",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2a-temporary-agricultural-workers",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/j-1-research-scholar-professor-exchange": {
    "url": "/visa/united-states/j-1-research-scholar-professor-exchange",
    "code": "us",
    "id": "p2-cand-us-j1research",
    "name": "J-1 Exchange Visitor Program — Professor and Research Scholar Categories (Form DS-2019 — INA § 101(a)(15)(J) & 22 CFR § 62.20)",
    "category": "Research / Academic Exchange (J-1 Exchange Visitor — Research Scholar & Professor, 22 CFR § 62.20)",
    "officialUrl": "https://j1visa.state.gov/programs/research-scholar/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/refugee-asylum-humanitarian-protection": {
    "url": "/visa/united-kingdom/refugee-asylum-humanitarian-protection",
    "code": "gb",
    "id": "p2-cand-gb-asylum",
    "name": "Asylum Claim, Refugee Permission to Stay & Humanitarian Protection (UK Immigration Rules Part 11, Paragraphs 326A–352Z)",
    "category": "Humanitarian / Protection (Claim Asylum & Refugee Permission to Stay — Immigration Rules Part 11)",
    "officialUrl": "https://www.gov.uk/claim-asylum",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/eb-3-third-preference-skilled-professional-worker": {
    "url": "/visa/united-states/eb-3-third-preference-skilled-professional-worker",
    "code": "us",
    "id": "p2-cand-us-eb3",
    "name": "Employment-Based Immigration: Third Preference EB-3 (Form I-140 & ETA Form 9089 — INA § 203(b)(3) & 8 CFR § 204.5(l))",
    "category": "PR / Employment-Based Third Preference (EB-3 Skilled Workers, Professionals & Unskilled Other Workers — INA § 203(b)(3))",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-third-preference-eb-3",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/h-2b-temporary-non-agricultural-worker-visa": {
    "url": "/visa/united-states/h-2b-temporary-non-agricultural-worker-visa",
    "code": "us",
    "id": "p2-cand-us-h2b",
    "name": "H-2B Temporary Non-Agricultural Workers Nonimmigrant Classification (Form I-129 / ETA-9142B — 8 CFR § 214.2(h)(6))",
    "category": "Work / Temporary Non-Agricultural (H-2B Temporary Non-Agricultural Worker Visa — INA § 101(a)(15)(H)(ii)(b))",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2b-temporary-non-agricultural-workers",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/k-1-fiance-of-us-citizen-visa": {
    "url": "/visa/united-states/k-1-fiance-of-us-citizen-visa",
    "code": "us",
    "id": "p2-cand-us-k1",
    "name": "K-1 Nonimmigrant Visa for Fiancé(e) of U.S. Citizen & K-2 Derivative Children (Form I-129F — INA § 101(a)(15)(K)(i) & § 214(d))",
    "category": "Family / Fiancé(e) (K-1 Fiancé(e) of U.S. Citizen Nonimmigrant Visa — Form I-129F / INA § 101(a)(15)(K)(i))",
    "officialUrl": "https://www.uscis.gov/family/family-of-us-citizens/visas-for-fiancees-of-us-citizens",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-states/r-1-nonimmigrant-religious-worker-visa": {
    "url": "/visa/united-states/r-1-nonimmigrant-religious-worker-visa",
    "code": "us",
    "id": "p2-cand-us-r1",
    "name": "R-1 Nonimmigrant Religious Workers Classification (Form I-129 R-1 Supplement — INA § 101(a)(15)(R) & 8 CFR § 214.2(r))",
    "category": "Work / Faith Community (R-1 Nonimmigrant Religious Worker Visa — INA § 101(a)(15)(R))",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/temporary-workers/r-1-nonimmigrant-religious-workers",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/uk-ancestry-visa": {
    "url": "/visa/united-kingdom/uk-ancestry-visa",
    "code": "gb",
    "id": "p2-cand-gb-ancestry",
    "name": "UK Ancestry Visa (UK Immigration Rules Appendix UK Ancestry, UKA 1.1 to UKA 36.2)",
    "category": "Work & Residence / Commonwealth Heritage (UK Ancestry Visa — Appendix UK Ancestry)",
    "officialUrl": "https://www.gov.uk/ancestry-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/british-national-overseas-bno-visa": {
    "url": "/visa/united-kingdom/british-national-overseas-bno-visa",
    "code": "gb",
    "id": "p2-cand-gb-bno",
    "name": "Hong Kong British National (Overseas) Visa — BN(O) Status Holder & BN(O) Household Member Routes (UK Immigration Rules Appendix Hong Kong British National (Overseas), HK 1.1 to HK 67.2)",
    "category": "Residence & Settlement / Humanitarian & Civic (British National (Overseas) Visa — Appendix Hong Kong BN(O))",
    "officialUrl": "https://www.gov.uk/british-national-overseas-bno-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/international-sportsperson-visa": {
    "url": "/visa/united-kingdom/international-sportsperson-visa",
    "code": "gb",
    "id": "p2-cand-gb-sportsperson",
    "name": "International Sportsperson Visa (UK Immigration Rules Appendix International Sportsperson, ISP 1.1 to ISP 36.2)",
    "category": "Work / Elite Sports (International Sportsperson Visa — Appendix International Sportsperson)",
    "officialUrl": "https://www.gov.uk/sportsperson-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/canadian-citizenship-by-naturalization": {
    "url": "/visa/canada/canadian-citizenship-by-naturalization",
    "code": "ca",
    "id": "p2-cand-ca-citizenship",
    "name": "Grant of Canadian Citizenship / Naturalization (Citizenship Act, R.S.C., 1985, c. C-29, s. 5(1) & Citizenship Regulations)",
    "category": "Citizenship (Canadian Citizenship by Grant / Naturalization — Citizenship Act s. 5(1))",
    "officialUrl": "https://laws-lois.justice.gc.ca/eng/acts/c-29/FullText.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/federal-skilled-trades-program-fstp": {
    "url": "/visa/canada/federal-skilled-trades-program-fstp",
    "code": "ca",
    "id": "p2-cand-ca-fstp",
    "name": "Federal Skilled Trades Class Permanent Residence (Immigration and Refugee Protection Regulations SOR/2002-227, s. 87.2)",
    "category": "PR / Skilled Trades (Federal Skilled Trades Program — Express Entry FSTP, IRPR s. 87.2)",
    "officialUrl": "https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-87.2.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/provincial-nominee-program-pnp-permanent-residence": {
    "url": "/visa/canada/provincial-nominee-program-pnp-permanent-residence",
    "code": "ca",
    "id": "p2-cand-ca-pnp",
    "name": "Provincial Nominee Class Permanent Residence (Immigration and Refugee Protection Regulations SOR/2002-227, s. 87)",
    "category": "PR / Regional Nomination (Provincial Nominee Class Permanent Residence — PNP, IRPR s. 87)",
    "officialUrl": "https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-87.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/international-experience-canada-iec-working-holiday": {
    "url": "/visa/canada/international-experience-canada-iec-working-holiday",
    "code": "ca",
    "id": "p2-cand-ca-iec",
    "name": "International Experience Canada (IEC) Reciprocal Youth Mobility Work Permits (IRPR s. 205(b) — LMIA Exemption Code C21)",
    "category": "Youth Mobility / Working Holiday (International Experience Canada — Working Holiday, Young Professionals & International Co-op)",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/iec.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/canada/parent-grandparent-super-visa": {
    "url": "/visa/canada/parent-grandparent-super-visa",
    "code": "ca",
    "id": "p2-cand-ca-supervisa",
    "name": "Parent and Grandparent Super Visa (IRPA s. 11(1) & s. 15(4) Ministerial Instructions on Super Visa)",
    "category": "Family / Extended Stay (Parent and Grandparent Super Visa — 10-Year Multiple-Entry Temporary Resident Visa)",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/parent-grandparent-super-visa.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/australia/australian-citizenship-by-conferral": {
    "url": "/visa/australia/australian-citizenship-by-conferral",
    "code": "au",
    "id": "p2-cand-au-citizenship",
    "name": "Australian Citizenship by Conferral — General Eligibility (Australian Citizenship Act 2007 (Cth), Part 2 Division 2 Subdivision B, ss. 21–28)",
    "category": "Citizenship (Australian Citizenship by Conferral — Australian Citizenship Act 2007 ss. 21–24)",
    "officialUrl": "https://www.legislation.gov.au/C2007A00020/latest/text",
    "sourceType": "PRIORITY_2"
  },
  "/visa/australia/skilled-nominated-visa-subclass-190": {
    "url": "/visa/australia/skilled-nominated-visa-subclass-190",
    "code": "au",
    "id": "p2-cand-au-190",
    "name": "Skilled Nominated (Permanent) Visa — Subclass 190 (Migration Regulations 1994 Schedule 1 Item 1137 & Schedule 2 Subclass 190)",
    "category": "PR / State-Nominated Skilled (Skilled Nominated Visa — Subclass 190)",
    "officialUrl": "https://www.legislation.gov.au/F1996B03551/latest/text",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/creative-worker-visa": {
    "url": "/visa/united-kingdom/creative-worker-visa",
    "code": "gb",
    "id": "p2-cand-gb-creative",
    "name": "Temporary Work — Creative Worker Visa (UK Immigration Rules Appendix Temporary Work – Creative Worker, CRV 1.1 to CRV 19.3)",
    "category": "Work / Creative Industries (Creative Worker Visa — Appendix Temporary Work – Creative Worker)",
    "officialUrl": "https://www.gov.uk/creative-worker-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/charity-worker-visa": {
    "url": "/visa/united-kingdom/charity-worker-visa",
    "code": "gb",
    "id": "p2-cand-gb-charity",
    "name": "Temporary Work — Charity Worker Visa (UK Immigration Rules Appendix Temporary Work – Charity Worker, CW 1.1 to CW 16.3)",
    "category": "Work / Voluntary Sector (Charity Worker Visa — Appendix Temporary Work – Charity Worker)",
    "officialUrl": "https://www.gov.uk/temporary-worker-charity-worker-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/united-kingdom/student-visa": {
    "url": "/visa/united-kingdom/student-visa",
    "code": "gb",
    "id": "p2-cand-gb-student",
    "name": "Student Visa (UK Immigration Rules Appendix Student, ST 1.1 to ST 39.3)",
    "category": "Study / Higher Education (Student Visa — Appendix Student)",
    "officialUrl": "https://www.gov.uk/student-visa",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/student-residence-permit-16b-aufenthg": {
    "url": "/visa/germany/student-residence-permit-16b-aufenthg",
    "code": "de",
    "id": "p2-cand-de-16b-student",
    "name": "Aufenthaltserlaubnis zum Zweck des Vollzeitstudiums (Aufenthaltsgesetz — AufenthG § 16b)",
    "category": "Study / Higher Education (Study Residence Permit — Aufenthaltserlaubnis zum Zweck des Studiums, § 16b AufenthG)",
    "officialUrl": "https://www.gesetze-im-internet.de/aufenthg_2004/__16b.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/post-study-job-seeker-residence-permit-20-aufenthg": {
    "url": "/visa/germany/post-study-job-seeker-residence-permit-20-aufenthg",
    "code": "de",
    "id": "p2-cand-de-20-jobseeker",
    "name": "Aufenthaltserlaubnis zur Arbeitsplatzsuche für Fachkräfte nach erfolgreichem Studium, Forschung oder Berufsausbildung (AufenthG § 20)",
    "category": "Post-Study / Job Search (Job-Seeking Residence Permit for Graduates & Researchers — § 20 AufenthG)",
    "officialUrl": "https://www.gesetze-im-internet.de/aufenthg_2004/__20.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/experienced-specialist-it-work-permit-19c-aufenthg": {
    "url": "/visa/germany/experienced-specialist-it-work-permit-19c-aufenthg",
    "code": "de",
    "id": "p2-cand-de-19c-specialist",
    "name": "Aufenthaltserlaubnis zur Beschäftigung bei ausgeprägten berufspraktischen Kenntnissen (AufenthG § 19c Abs. 2 i.V.m. § 6 BeschV)",
    "category": "Work / Experienced Specialist (Residence Permit for Employment Based on Practical Professional Experience — § 19c(2) AufenthG & § 6 BeschV)",
    "officialUrl": "https://www.gesetze-im-internet.de/aufenthg_2004/__19c.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/eu-long-term-residence-permit-9a-aufenthg": {
    "url": "/visa/germany/eu-long-term-residence-permit-9a-aufenthg",
    "code": "de",
    "id": "p2-cand-de-9a-eultr",
    "name": "Erlaubnis zum Daueraufenthalt – EU (Aufenthaltsgesetz — AufenthG §§ 9a–9c & Directive 2003/109/EC)",
    "category": "PR / European Mobility (EU Long-Term Residence Permit — Erlaubnis zum Daueraufenthalt – EU, § 9a AufenthG)",
    "officialUrl": "https://www.gesetze-im-internet.de/aufenthg_2004/__9a.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/intra-corporate-transferee-ict-card-19-aufenthg": {
    "url": "/visa/germany/intra-corporate-transferee-ict-card-19-aufenthg",
    "code": "de",
    "id": "p2-cand-de-19-ict",
    "name": "ICT-Karte für unternehmensintern transferierte Arbeitnehmer (Aufenthaltsgesetz — AufenthG §§ 19, 19a, 19b & Directive 2014/66/EU)",
    "category": "Work / Corporate Transfer (ICT Card for Intra-Corporate Transferees — ICT-Karte, § 19 AufenthG)",
    "officialUrl": "https://www.gesetze-im-internet.de/aufenthg_2004/__19.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/germany/family-reunification-to-german-citizens-28-aufenthg": {
    "url": "/visa/germany/family-reunification-to-german-citizens-28-aufenthg",
    "code": "de",
    "id": "p2-cand-de-28-familyde",
    "name": "Aufenthaltserlaubnis zum Familiennachzug zu Deutschen (Aufenthaltsgesetz — AufenthG § 28)",
    "category": "Family Reunification (Family Reunification to German Citizens — Familiennachzug zu Deutschen, § 28 AufenthG)",
    "officialUrl": "https://www.gesetze-im-internet.de/aufenthg_2004/__28.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/10-year-resident-card-carte-de-resident": {
    "url": "/visa/france/10-year-resident-card-carte-de-resident",
    "code": "fr",
    "id": "p2-cand-fr-resident10y",
    "name": "Carte de résident de 10 ans & Carte de résident de longue durée – UE (CESEDA Articles L426-17 to L426-20, L423-6 & L414-10)",
    "category": "PR / Long-Term Settlement (10-Year Resident Card — Carte de résident de 10 ans, CESEDA L426-17)",
    "officialUrl": "https://www.service-public.fr/particuliers/vosdroits/F2208",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/family-reunification-regroupement-familial": {
    "url": "/visa/france/family-reunification-regroupement-familial",
    "code": "fr",
    "id": "p2-cand-fr-regroupement",
    "name": "Regroupement familial des étrangers résidant régulièrement en France (CESEDA Articles L434-1 to L434-12 & R434-1 to R434-36)",
    "category": "Family Reunification (Family Reunification of Foreign Residents — Regroupement familial, CESEDA L434-1)",
    "officialUrl": "https://www.service-public.fr/particuliers/vosdroits/F11166",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/visitor-long-stay-visa-carte-sejour-visiteur": {
    "url": "/visa/france/visitor-long-stay-visa-carte-sejour-visiteur",
    "code": "fr",
    "id": "p2-cand-fr-visiteur",
    "name": "Visa de long séjour valant titre de séjour (VLS-TS) et Carte de séjour temporaire mention « Visiteur » (CESEDA Article L426-20)",
    "category": "Passive Income / Non-Lucrative Residence (Visitor Long-Stay Visa & Residence Card — VLS-TS / Carte de séjour Visiteur, CESEDA L426-20)",
    "officialUrl": "https://www.service-public.fr/particuliers/vosdroits/F302",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/job-search-business-creation-residence-permit-rece": {
    "url": "/visa/france/job-search-business-creation-residence-permit-rece",
    "code": "fr",
    "id": "p2-cand-fr-rece",
    "name": "Carte de séjour temporaire « Recherche d’emploi ou création d’entreprise » (RECE — CESEDA Articles L422-10, L422-14 & R422-12)",
    "category": "Post-Study / Job Search & Entrepreneurship (Job Search or Business Creation Residence Permit — Carte RECE, CESEDA L422-10)",
    "officialUrl": "https://www.service-public.fr/particuliers/vosdroits/F17319",
    "sourceType": "PRIORITY_2"
  },
  "/visa/france/student-long-stay-visa-vls-ts-etudiant": {
    "url": "/visa/france/student-long-stay-visa-vls-ts-etudiant",
    "code": "fr",
    "id": "p2-cand-fr-etudiant",
    "name": "Visa de long séjour valant titre de séjour (VLS-TS) et Carte de séjour temporaire ou pluriannuelle mention « Étudiant » (CESEDA Articles L422-1 to L422-6)",
    "category": "Study / Higher Education (Student Long-Stay Visa & Residence Permit — VLS-TS / Carte de séjour Étudiant, CESEDA L422-1)",
    "officialUrl": "https://www.service-public.fr/particuliers/vosdroits/F2231",
    "sourceType": "PRIORITY_2"
  },
  "/visa/netherlands/dutch-citizenship-by-naturalisation": {
    "url": "/visa/netherlands/dutch-citizenship-by-naturalisation",
    "code": "nl",
    "id": "p2-cand-nl-citizenship",
    "name": "Verkrijging van het Nederlanderschap door naturalisatie (Rijkswet op het Nederlanderschap — RWN Art. 7, 8, 9 & 11)",
    "category": "Citizenship (Dutch Citizenship by Naturalisation — Naturalisatie, Rijkswet op het Nederlanderschap Art. 7–9)",
    "officialUrl": "https://ind.nl/en/dutch-citizenship/becoming-a-dutch-national-through-naturalisation",
    "sourceType": "PRIORITY_2"
  },
  "/visa/ireland/join-family-long-stay-visa-residence-permission": {
    "url": "/visa/ireland/join-family-long-stay-visa-residence-permission",
    "code": "ie",
    "id": "p2-cand-ie-joinfamily",
    "name": "Join Family Long-Stay (D) Visa & Stamp 4 / Stamp 1G / Stamp 3 Residence Permission (Immigration Act 2004 s. 4 & Ministerial Policy Document on Non-EEA Family Reunification)",
    "category": "Family Reunification (Join Family Long-Stay D Visa & Residence Permission — ISD Non-EEA Family Reunification Policy)",
    "officialUrl": "https://www.irishimmigration.ie/coming-to-join-family-in-ireland/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/ireland/student-visa-stamp-2-residence-permission": {
    "url": "/visa/ireland/student-visa-stamp-2-residence-permission",
    "code": "ie",
    "id": "p2-cand-ie-study",
    "name": "Study Long-Stay (D) Visa & Stamp 2 Student Residence Permission (Immigration Act 2004 s. 4 & Interim List of Eligible Programmes — ILEP)",
    "category": "Study / Higher Education (Stamp 2 Student Permission — Full-Time Degree Programme on the ILEP)",
    "officialUrl": "https://www.irishimmigration.ie/coming-to-study-in-ireland/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/ireland/stamp-0-independent-means-retirement-permission": {
    "url": "/visa/ireland/stamp-0-independent-means-retirement-permission",
    "code": "ie",
    "id": "p2-cand-ie-stamp0",
    "name": "Temporary Permission to Remain — Stamp 0 for Persons of Independent Means / Retirees (Immigration Act 2004 s. 4 & ISD Domestic Residence Stamp 0 Policy)",
    "category": "Passive Income / Retirement (Stamp 0 Permission to Remain — Persons of Independent Means / Retirees)",
    "officialUrl": "https://www.irishimmigration.ie/coming-to-live-in-ireland/i-want-to-retire-to-ireland/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/ireland/intra-company-transfer-employment-permit": {
    "url": "/visa/ireland/intra-company-transfer-employment-permit",
    "code": "ie",
    "id": "p2-cand-ie-ict",
    "name": "Intra-Company Transfer Employment Permit (Employment Permits Act 2024 & Employment Permits Regulations)",
    "category": "Work / Corporate Transfer (Intra-Company Transfer Employment Permit — DETE / Employment Permits Act 2024)",
    "officialUrl": "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/permit-types/intra-company-transfer-employment-permit/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/sweden/swedish-citizenship-by-naturalisation": {
    "url": "/visa/sweden/swedish-citizenship-by-naturalisation",
    "code": "se",
    "id": "p2-cand-se-citizenship",
    "name": "Svenskt medborgarskap efter ansökan / naturalisation (Lag 2001:82 om svenskt medborgarskap 11–13 §§)",
    "category": "Citizenship (Swedish Citizenship by Application / Naturalisation — Ansökan om svenskt medborgarskap, Medborgarskapslagen § 11)",
    "officialUrl": "https://www.migrationsverket.se/en/you-want-to-apply/swedish-citizenship.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/sweden/permanent-residence-permit": {
    "url": "/visa/sweden/permanent-residence-permit",
    "code": "se",
    "id": "p2-cand-se-pr",
    "name": "Permanent uppehållstillstånd (Utlänningslag 2005:716 Kap. 5 § 5, § 7 & Kap. 5a)",
    "category": "PR / Settlement (Swedish Permanent Residence Permit — Permanent uppehållstillstånd, Utlänningslag Kap. 5 § 5 & § 7)",
    "officialUrl": "https://www.migrationsverket.se/en/you-want-to-apply/permanent-residence-permit.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/sweden/visiting-researcher-residence-permit": {
    "url": "/visa/sweden/visiting-researcher-residence-permit",
    "code": "se",
    "id": "p2-cand-se-researcher",
    "name": "Uppehållstillstånd för forskning (Utlänningslag 2005:716 Kap. 5b & Lag 2008:290 om godkännande för forskningshuvudmän att ta emot gästforskare)",
    "category": "Research / Academic (Visiting Researcher Residence Permit — Uppehållstillstånd för forskning, Utlänningslag Kap. 5b)",
    "officialUrl": "https://www.migrationsverket.se/en/you-want-to-apply/work/employee-or-self-employed/researchers.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/sweden/higher-education-study-residence-permit": {
    "url": "/visa/sweden/higher-education-study-residence-permit",
    "code": "se",
    "id": "p2-cand-se-study",
    "name": "Uppehållstillstånd för studier inom högre utbildning (Utlänningslag 2005:716 Kap. 5b § 3 & Directive 2016/801)",
    "category": "Study / Higher Education (Higher Education Study Residence Permit — Uppehållstillstånd för högre utbildning, Utlänningslag Kap. 5b § 3)",
    "officialUrl": "https://www.migrationsverket.se/en/you-want-to-apply/study/higher-education.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/norway/norwegian-citizenship-by-application": {
    "url": "/visa/norway/norwegian-citizenship-by-application",
    "code": "no",
    "id": "p2-cand-no-citizenship",
    "name": "Erverv av norsk statsborgerskap etter søknad (Lov om norsk statsborgerskap — Statsborgerloven § 7)",
    "category": "Citizenship (Norwegian Citizenship by Application — Norsk statsborgerskap, Statsborgerloven § 7)",
    "officialUrl": "https://www.udi.no/en/want-to-apply/citizenship/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/switzerland/swiss-ordinary-simplified-naturalisation": {
    "url": "/visa/switzerland/swiss-ordinary-simplified-naturalisation",
    "code": "ch",
    "id": "p2-cand-ch-citizenship",
    "name": "Ordentliche Einbürgerung und erleichterte Einbürgerung (Bundesgesetz über das Schweizer Bürgerrecht — BüG, SR 141.0, Art. 9–12 & 20–21)",
    "category": "Citizenship (Swiss Ordinary & Simplified Naturalisation — Ordentliche / Erleichterte Einbürgerung, BüG Art. 9–12 & 20–21)",
    "officialUrl": "https://www.ch.ch/en/foreign-nationals-in-switzerland/naturalisation/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/austria/long-term-resident-eu-settlement-permit": {
    "url": "/visa/austria/long-term-resident-eu-settlement-permit",
    "code": "at",
    "id": "p2-cand-at-settlement",
    "name": "Aufenthaltstitel „Daueraufenthalt – EU“ (Niederlassungs- und Aufenthaltsgesetz — NAG § 45 & Directive 2003/109/EC)",
    "category": "PR / Permanent Settlement (Long-Term Resident – EU Settlement Permit — Aufenthaltstitel Daueraufenthalt – EU, NAG § 45)",
    "officialUrl": "https://www.migration.gv.at/en/types-of-immigration/permanent-immigration/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/austria/settlement-permit-researcher": {
    "url": "/visa/austria/settlement-permit-researcher",
    "code": "at",
    "id": "p2-cand-at-researcher",
    "name": "Niederlassungsbewilligung – Forscher (Niederlassungs- und Aufenthaltsgesetz — NAG § 43c & Directive 2016/801)",
    "category": "Research / Academic (Settlement Permit – Researcher — Niederlassungsbewilligung – Forscher, NAG § 43c)",
    "officialUrl": "https://www.migration.gv.at/en/types-of-immigration/fixed-term-immigration/researchers/",
    "sourceType": "PRIORITY_2"
  },
  "/visa/hong-kong/residence-as-dependant-visa-entry-permit": {
    "url": "/visa/hong-kong/residence-as-dependant-visa-entry-permit",
    "code": "hk",
    "id": "p2-cand-hk-dep",
    "name": "Visa / Entry Permit for Residence as Dependant (Immigration Ordinance, Cap. 115, s. 11 & HKSAR Dependant Policy)",
    "category": "Family Reunification / Dependant (Residence as Dependant Visa / Entry Permit — Immigration Department HKSAR)",
    "officialUrl": "https://www.immd.gov.hk/eng/services/visas/residence_as_dependant.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/hong-kong/right-of-abode-permanent-identity-card": {
    "url": "/visa/hong-kong/right-of-abode-permanent-identity-card",
    "code": "hk",
    "id": "p2-cand-hk-pr",
    "name": "Right of Abode in the HKSAR & Verification of Eligibility for Permanent Identity Card (Basic Law Article 24(2) & Immigration Ordinance, Cap. 115, Schedule 1)",
    "category": "PR / Right of Abode (Right of Abode & Verification of Eligibility for Permanent Identity Card — 7-Year Ordinary Residence)",
    "officialUrl": "https://www.immd.gov.hk/eng/services/roa/eligible.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/japan/spouse-or-child-of-japanese-national-status": {
    "url": "/visa/japan/spouse-or-child-of-japanese-national-status",
    "code": "jp",
    "id": "p2-cand-jp-spouse",
    "name": "在留資格「日本人の配偶者等」 (Spouse or Child of Japanese National — Immigration Control and Refugee Recognition Act, Appended Table II)",
    "category": "Family Reunification (Spouse or Child of Japanese National Status of Residence — 日本人の配偶者等, ICRRA Appended Table II)",
    "officialUrl": "https://www.moj.go.jp/isa/applications/status/spouseorchildofjapanese01.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/japan/student-status-of-residence-ryugaku": {
    "url": "/visa/japan/student-status-of-residence-ryugaku",
    "code": "jp",
    "id": "p2-cand-jp-student",
    "name": "在留資格「留学」 (Student Status of Residence — Immigration Control and Refugee Recognition Act, Appended Table I(4))",
    "category": "Study / Education (Student Status of Residence — 留学 Ryugaku, ICRRA Appended Table I(4))",
    "officialUrl": "https://www.moj.go.jp/isa/applications/status/student.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/japan/long-term-resident-status-teijusha": {
    "url": "/visa/japan/long-term-resident-status-teijusha",
    "code": "jp",
    "id": "p2-cand-jp-lt",
    "name": "在留資格「定住者」 (Long-Term Resident Status of Residence — ICRRA Appended Table II & Ministry of Justice Public Notice No. 132 of 1990)",
    "category": "Residence / Heritage & Humanitarian Settlement (Long-Term Resident Status of Residence — 定住者 Teijusha, ICRRA Appended Table II)",
    "officialUrl": "https://www.moj.go.jp/isa/applications/status/longtermresident.html",
    "sourceType": "PRIORITY_2"
  },
  "/visa/taiwan/alien-permanent-resident-certificate-aprc": {
    "url": "/visa/taiwan/alien-permanent-resident-certificate-aprc",
    "code": "tw",
    "id": "p2-cand-tw-aprc",
    "name": "Alien Permanent Resident Certificate — APRC / 外僑永久居留證 (Taiwan Immigration Act / 入出國及移民法 Article 25 & Act for the Recruitment and Employment of Foreign Professionals Article 14)",
    "category": "PR / Permanent Residence (Alien Permanent Resident Certificate — APRC / 外僑永久居留證, Immigration Act Art. 25)",
    "officialUrl": "https://law.moj.gov.tw/ENG/LawClass/LawAll.aspx?pcode=D0080132",
    "sourceType": "PRIORITY_2"
  },
  "/visa/japan/digital-nomad-visa": {
    "url": "/visa/japan/digital-nomad-visa",
    "code": "jp",
    "id": "p1-jp-nomad",
    "name": "Specified Visa: Digital Nomad (特定ビザ デジタルノマド)",
    "category": "Digital Nomad Visa",
    "officialUrl": "https://www.mofa.go.jp/ca/fna/pagewe_000001_00046.html",
    "sourceType": "PRIORITY_1"
  },
  "/visa/thailand/destination-thailand-visa": {
    "url": "/visa/thailand/destination-thailand-visa",
    "code": "th",
    "id": "p1-th-dtv",
    "name": "Destination Thailand Visa (DTV Remote Worker & Soft Power)",
    "category": "Destination Thailand Visa (DTV)",
    "officialUrl": "https://www.thaievisa.go.th/",
    "sourceType": "PRIORITY_1"
  },
  "/visa/germany/opportunity-card": {
    "url": "/visa/germany/opportunity-card",
    "code": "de",
    "id": "p1-de-chancenkarte",
    "name": "Chancenkarte zur Arbeitsplatzsuche (§ 20a AufenthG)",
    "category": "Opportunity Card (Chancenkarte)",
    "officialUrl": "https://www.make-it-in-germany.com/en/visa-residence/types/job-seeker-opportunity-card",
    "sourceType": "PRIORITY_1"
  },
  "/visa/united-states/o1-extraordinary-ability": {
    "url": "/visa/united-states/o1-extraordinary-ability",
    "code": "us",
    "id": "p1-us-o1-stem",
    "name": "O-1A Individuals with Extraordinary Ability in Sciences, Education, Business, or Athletics",
    "category": "O-1 Extraordinary Ability",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/temporary-workers/o-1-visa-individuals-with-extraordinary-ability-or-achievement",
    "sourceType": "PRIORITY_1"
  },
  "/visa/singapore/one-pass": {
    "url": "/visa/singapore/one-pass",
    "code": "sg",
    "id": "p1-sg-onepass",
    "name": "Overseas Networks & Expertise Pass (ONE Pass)",
    "category": "Overseas Networks & Expertise (ONE) Pass",
    "officialUrl": "https://www.mom.gov.sg/passes-and-permits/overseas-networks-and-expertise-pass",
    "sourceType": "PRIORITY_1"
  },
  "/visa/portugal/digital-nomad-visa-d8": {
    "url": "/visa/portugal/digital-nomad-visa-d8",
    "code": "pt",
    "id": "p1-pt-d8",
    "name": "Visto D8 para Trabalho Remoto (Artigo 52.º-A da Lei de Estrangeiros)",
    "category": "Digital Nomad Visa (D8)",
    "officialUrl": "https://vistos.mne.gov.pt/pt/vistos-nacionais/documentacao-instrutoria/trabalho-remoto",
    "sourceType": "PRIORITY_1"
  },
  "/visa/united-arab-emirates/golden-visa": {
    "url": "/visa/united-arab-emirates/golden-visa",
    "code": "ae",
    "id": "p1-ae-golden",
    "name": "UAE Golden Residency (الإقامة الذهبية)",
    "category": "Golden Visa",
    "officialUrl": "https://smartservices.icp.gov.ae/echannels/web/client/default.html#/goldenServices",
    "sourceType": "PRIORITY_1"
  },
  "/visa/australia/working-holiday-subclass-417": {
    "url": "/visa/australia/working-holiday-subclass-417",
    "code": "au",
    "id": "p1-au-whv417",
    "name": "Working Holiday Visa (Subclass 417)",
    "category": "Working Holiday Visa (Subclass 417)",
    "officialUrl": "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417",
    "sourceType": "PRIORITY_1"
  },
  "/visa/canada/post-graduation-work-permit": {
    "url": "/visa/canada/post-graduation-work-permit",
    "code": "ca",
    "id": "p1-ca-pgwp",
    "name": "Post-Graduation Work Permit Program (PGWPP)",
    "category": "Post-Graduation Work Permit (PGWP)",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation/about-post-graduation-work-permit.html",
    "sourceType": "PRIORITY_1"
  },
  "/visa/au/au-partner-visa-820-801": {
    "url": "/visa/au/au-partner-visa-820-801",
    "code": "au",
    "id": "au-partner-visa-820-801",
    "name": "Australia Partner Visa (Subclass 820/801 Onshore & 309/100 Offshore)",
    "category": "family",
    "officialUrl": "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/partner-onshore-820-801",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/au/au-skilled-independent-189": {
    "url": "/visa/au/au-skilled-independent-189",
    "code": "au",
    "id": "au-skilled-independent-189",
    "name": "Skilled Independent Visa (Subclass 189)",
    "category": "pr",
    "officialUrl": "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/au/au-tss-482-work": {
    "url": "/visa/au/au-tss-482-work",
    "code": "au",
    "id": "au-tss-482-work",
    "name": "Skills in Demand Visa (Subclass 482)",
    "category": "work",
    "officialUrl": "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skills-in-demand-visa-subclass-482",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/ca/ca-citizenship": {
    "url": "/visa/ca/ca-citizenship",
    "code": "ca",
    "id": "ca-citizenship",
    "name": "Canadian Citizenship by Naturalization",
    "category": "citizenship",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-citizenship/become-canadian-citizen.html",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/ca/ca-express-entry": {
    "url": "/visa/ca/ca-express-entry",
    "code": "ca",
    "id": "ca-express-entry",
    "name": "Express Entry Selection System (IRPA)",
    "category": "pr",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry.html",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/ca/ca-family-sponsorship": {
    "url": "/visa/ca/ca-family-sponsorship",
    "code": "ca",
    "id": "ca-family-sponsorship",
    "name": "Canada Family Class - Spouse, Partner & Dependent Child Sponsorship",
    "category": "family",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/family-sponsorship/spouse-partner-children.html",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/ca/ca-pnp-provincial": {
    "url": "/visa/ca/ca-pnp-provincial",
    "code": "ca",
    "id": "ca-pnp-provincial",
    "name": "Provincial Nominee Program (PNP)",
    "category": "pr",
    "officialUrl": "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/provincial-nominees.html",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/de/de-eu-blue-card": {
    "url": "/visa/de/de-eu-blue-card",
    "code": "de",
    "id": "de-eu-blue-card",
    "name": "Germany EU Blue Card (Blaue Karte EU)",
    "category": "work",
    "officialUrl": "https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/de/de-family-reunification": {
    "url": "/visa/de/de-family-reunification",
    "code": "de",
    "id": "de-family-reunification",
    "name": "Germany Family Reunification Visa (Familienzusammenführung)",
    "category": "family",
    "officialUrl": "https://www.make-it-in-germany.com/en/living-in-germany/family-reunification",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/de/de-opportunity-card": {
    "url": "/visa/de/de-opportunity-card",
    "code": "de",
    "id": "de-opportunity-card",
    "name": "Opportunity Card Germany (Chancenkarte)",
    "category": "work",
    "officialUrl": "https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/es/es-digital-nomad-visa": {
    "url": "/visa/es/es-digital-nomad-visa",
    "code": "es",
    "id": "es-digital-nomad-visa",
    "name": "Spain Digital Nomad Visa (Teletrabajo de Carácter Internacional)",
    "category": "digital_nomad",
    "officialUrl": "https://www.exteriores.gob.es/en/ServiciosAlCiudadano/Paginas/Visados/Visado-de-teletrabajo-de-caracter-internacional.aspx",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/es/es-family-reunification": {
    "url": "/visa/es/es-family-reunification",
    "code": "es",
    "id": "es-family-reunification",
    "name": "Spain Family Reunification Visa (Reagrupación Familiar)",
    "category": "family",
    "officialUrl": "https://www.inclusion.gob.es/web/migraciones/reagrupacion-familiar",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/fr/fr-talent-passport": {
    "url": "/visa/fr/fr-talent-passport",
    "code": "fr",
    "id": "fr-talent-passport",
    "name": "France Talent Passport (Passeport Talent)",
    "category": "work",
    "officialUrl": "https://www.service-public.fr/particuliers/vosdroits/F16922",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/pt/pt-d7-passive-income": {
    "url": "/visa/pt/pt-d7-passive-income",
    "code": "pt",
    "id": "pt-d7-passive-income",
    "name": "Portugal D7 Passive Income & Retirement Residence Visa",
    "category": "digital_nomad",
    "officialUrl": "https://vistos.mne.gov.pt/en/national-visas/residence-permits/retirement-or-religious-purposes",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/pt/pt-d8-digital-nomad": {
    "url": "/visa/pt/pt-d8-digital-nomad",
    "code": "pt",
    "id": "pt-d8-digital-nomad",
    "name": "Portugal D8 Digital Nomad Visa (Remote Work Visa)",
    "category": "digital_nomad",
    "officialUrl": "https://vistos.mne.gov.pt/en/national-visas/residence-permits/remote-work",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/ae/uae-family-residence": {
    "url": "/visa/ae/uae-family-residence",
    "code": "ae",
    "id": "uae-family-residence",
    "name": "UAE Family Residence Visa (Sponsoring Family Members)",
    "category": "family",
    "officialUrl": "https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/sponsoring-family-members-residence-visa",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/ae/uae-golden-visa-investor": {
    "url": "/visa/ae/uae-golden-visa-investor",
    "code": "ae",
    "id": "uae-golden-visa-investor",
    "name": "UAE 10-Year Golden Visa (Real Estate & Business Investors)",
    "category": "business",
    "officialUrl": "https://u.ae/en/information-and-services/visa-and-emirates-id/golden-visa",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/gb/uk-family-visa-spouse": {
    "url": "/visa/gb/uk-family-visa-spouse",
    "code": "gb",
    "id": "uk-family-visa-spouse",
    "name": "UK Family Visa - Spouse & Partner Route (Appendix FM)",
    "category": "family",
    "officialUrl": "https://www.gov.uk/uk-family-visa",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/gb/uk-innovator-founder": {
    "url": "/visa/gb/uk-innovator-founder",
    "code": "gb",
    "id": "uk-innovator-founder",
    "name": "Innovator Founder Visa",
    "category": "business",
    "officialUrl": "https://www.gov.uk/innovator-founder-visa",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/gb/uk-skilled-worker": {
    "url": "/visa/gb/uk-skilled-worker",
    "code": "gb",
    "id": "uk-skilled-worker",
    "name": "UK Skilled Worker Visa",
    "category": "work",
    "officialUrl": "https://www.gov.uk/skilled-worker-visa",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/gb/uk-youth-mobility-scheme": {
    "url": "/visa/gb/uk-youth-mobility-scheme",
    "code": "gb",
    "id": "uk-youth-mobility-scheme",
    "name": "UK Youth Mobility Scheme Visa (T5 / Appendix Youth Mobility)",
    "category": "work",
    "officialUrl": "https://www.gov.uk/youth-mobility",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/us/us-eb1a-extraordinary": {
    "url": "/visa/us/us-eb1a-extraordinary",
    "code": "us",
    "id": "us-eb1a-extraordinary",
    "name": "EB-1A Extraordinary Ability Immigrant Visa",
    "category": "pr",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-first-preference-eb-1",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/us/us-eb2-niw": {
    "url": "/visa/us/us-eb2-niw",
    "code": "us",
    "id": "us-eb2-niw",
    "name": "EB-2 National Interest Waiver (NIW)",
    "category": "pr",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/permanent-workers/eb-2-advanced-degree-and-exceptional-ability",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/us/us-eb5-investor": {
    "url": "/visa/us/us-eb5-investor",
    "code": "us",
    "id": "us-eb5-investor",
    "name": "EB-5 Immigrant Investor Program",
    "category": "business",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/permanent-workers/eb-5-immigrant-investor-program",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/us/us-family-immediate-relative": {
    "url": "/visa/us/us-family-immediate-relative",
    "code": "us",
    "id": "us-family-immediate-relative",
    "name": "U.S. Family Class - Immediate Relative Immigrant Visa",
    "category": "family",
    "officialUrl": "https://travel.state.gov/content/travel/en/us-visas/immigrate/family-immigration/immigrant-visa-for-a-spouse-or-fiance-of-a-us-citizen.html",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/us/us-h1b-specialty": {
    "url": "/visa/us/us-h1b-specialty",
    "code": "us",
    "id": "us-h1b-specialty",
    "name": "H-1B Specialty Occupation Worker Visa",
    "category": "work",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/us/us-naturalization-n400": {
    "url": "/visa/us/us-naturalization-n400",
    "code": "us",
    "id": "us-naturalization-n400",
    "name": "U.S. Citizenship by Naturalization (INA Title III)",
    "category": "citizenship",
    "officialUrl": "https://www.uscis.gov/citizenship/apply-for-citizenship",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/us/us-tou-001": {
    "url": "/visa/us/us-tou-001",
    "code": "us",
    "id": "us-TOU-001",
    "name": "B1/B2 Visitor Visa",
    "category": "tourist",
    "officialUrl": "https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html",
    "sourceType": "STATIC_CATALOG"
  },
  "/visa/us/us-pr-eb2-niw": {
    "url": "/visa/us/us-pr-eb2-niw",
    "code": "us",
    "id": "us-eb2-niw",
    "name": "EB-2 National Interest Waiver (NIW)",
    "category": "pr",
    "officialUrl": "https://www.uscis.gov/working-in-the-united-states/permanent-workers/eb-2-advanced-degree-and-exceptional-ability",
    "sourceType": "STATIC_CATALOG"
  }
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

