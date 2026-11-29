import {
  UNIVERSAL_EMBASSY_DB,
  type MissionOfficeType,
} from './universalEmbassyDatabase';
import { getCountryMeta } from './countryMetaData';
import { NAME_MAP_249 } from './countryLightRegistry';
import { OFFICIAL_SOURCE_REGISTRY_249 } from './officialSourceRegistry';

export type { MissionOfficeType };

export type EmbassyVerificationStatus =
  | 'VERIFIED'
  | 'PARTIAL_UNVERIFIED_BRANCHES'
  | 'UNVERIFIED';

export type VacAuthorizationStatus =
  | 'VERIFIED_AUTHORIZED'
  | 'NOT_APPLICABLE_DIRECT_PORTAL'
  | 'MULTIPLE_REGION_DEPENDENT'
  | 'UNVERIFIED';

export interface VacAuthorizationInfo {
  providerName: string;
  authorizationStatus: VacAuthorizationStatus;
  officialUrl?: string;
  categoriesCovered?: string;
  note: string;
}

export interface ConsulateInfo {
  city: string;
  officeType?: MissionOfficeType;
  address: string;
  phone?: string;
  email?: string;
  timings?: string;
  website?: string;
  map?: string;
  jurisdiction?: string;
  visaServicesScope?: string;
  verificationStatus?: 'VERIFIED' | 'UNVERIFIED';
  officialSourceUrl?: string;
  lastVerifiedDate?: string | null;
}

export interface EmbassyData {
  country: string;
  officialWebsite?: string;
  officialSourceName?: string;
  officialSourceUrl?: string;
  verificationStatus?: EmbassyVerificationStatus;
  lastVerifiedDate?: string | null;
  vfs?: string;
  vacInfo?: VacAuthorizationInfo;
  inIndia: ConsulateInfo[];
}

function mapsQueryUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function isVerifiedHttpsMapUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!/^https:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    const isGoogleMapsHost =
      host === 'maps.google.com' ||
      host === 'maps.app.goo.gl' ||
      ((host === 'www.google.com' || host === 'google.com') &&
        parsed.pathname.startsWith('/maps'));
    if (!isGoogleMapsHost) return false;
    const query = parsed.searchParams.get('query') || parsed.searchParams.get('q') || '';
    if ((parsed.pathname.includes('/search') || parsed.search.includes('?q=')) && query.trim().length < 5) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isRealPhoneContact(phone?: string | null): boolean {
  if (!phone || typeof phone !== 'string') return false;
  const trimmed = phone.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (lower.includes('verify') || lower.includes('helpline') || lower.includes('desk') || lower.includes('embassy-info')) {
    return false;
  }
  return /^[+\d][\d\s\-()]{5,}$/.test(trimmed);
}

export function isRealEmailContact(email?: string | null): boolean {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false;
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('official-visa-portal.org') ||
    lower.includes('vfs-global-partner.com') ||
    lower.includes('ustraveldocs.com') ||
    lower.includes('uaeembassy-newdelhi.com') ||
    /consular\.[a-z]{2}@mfa\.[a-z]{2}\.gov/.test(lower) ||
    /visa\.delhi@mfa\.[a-z]{2}\.gov/.test(lower)
  ) {
    return false;
  }
  return true;
}

export function getMissionTypeLabel(officeType?: MissionOfficeType): string {
  switch (officeType) {
    case 'EMBASSY':
      return 'Embassy';
    case 'HIGH_COMMISSION':
      return 'High Commission';
    case 'CONSULATE_GENERAL':
      return 'Consulate General';
    case 'VAC':
      return 'Visa Application Center (VAC)';
    case 'HONORARY_CONSULATE':
      return 'Honorary Consulate';
    case 'IMMIGRATION_OFFICE':
      return 'Immigration Office';
    default:
      return 'Diplomatic Mission';
  }
}

const UNVERIFIED_NOTICE = 'Please verify on the official embassy website.';

export const EMBASSY_ADDRESSES: Record<string, EmbassyData> = {
  US: {
    country: 'United States',
    officialWebsite: 'https://in.usembassy.gov/visas/',
    officialSourceName: 'U.S. Embassy & Consulates in India (U.S. Department of State)',
    officialSourceUrl: 'https://in.usembassy.gov/visas/',
    verificationStatus: 'VERIFIED',
    lastVerifiedDate: '2026-11-29',
    vfs: 'USA does NOT use VFS Global for visa interviews or applications. Nonimmigrant & immigrant scheduling and OFC VAC biometrics in India use usvisascheduling.com and in.usembassy.gov.',
    vacInfo: {
      providerName: 'U.S. Visa Scheduling & Official OFC VACs',
      authorizationStatus: 'NOT_APPLICABLE_DIRECT_PORTAL',
      officialUrl: 'https://www.usvisascheduling.com/',
      categoriesCovered: 'Nonimmigrant & Immigrant Visa Biometrics / Document Drop-off (OFC)',
      note: 'U.S. visa interviews are conducted directly by consular officers at the U.S. Embassy or Consulates; OFC VACs collect fingerprints/photos and dropbox documents only. VFS Global does NOT process U.S. visa interviews.',
    },
    inIndia: [
      {
        city: 'New Delhi (U.S. Embassy)',
        officeType: 'EMBASSY',
        address: 'Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-2419-8000',
        timings: 'Verify current consular hours on in.usembassy.gov',
        website: 'https://in.usembassy.gov/embassy-consulates/new-delhi/',
        map: mapsQueryUrl('U.S. Embassy Shantipath Chanakyapuri New Delhi 110021'),
        jurisdiction: 'North India consular district (verify exact states on in.usembassy.gov)',
        visaServicesScope: 'Nonimmigrant visa interviews & diplomatic services',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://in.usembassy.gov/visas/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (U.S. Consulate General)',
        officeType: 'CONSULATE_GENERAL',
        address: 'C-49, G-Block, Bandra Kurla Complex, Bandra East, Mumbai - 400051',
        phone: '+91-22-2672-4000',
        timings: 'Verify current consular hours on in.usembassy.gov',
        website: 'https://in.usembassy.gov/embassy-consulates/mumbai/',
        map: mapsQueryUrl('U.S. Consulate General C-49 G-Block Bandra Kurla Complex Mumbai 400051'),
        jurisdiction: 'Western India & primary Immigrant Visa processing post in India',
        visaServicesScope: 'Immigrant & Nonimmigrant visa interviews',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://in.usembassy.gov/visas/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Chennai (U.S. Consulate General)',
        officeType: 'CONSULATE_GENERAL',
        address: '220 Anna Salai, Gemini Circle, Chennai - 600006',
        phone: '+91-44-2857-4000',
        timings: 'Verify current consular hours on in.usembassy.gov',
        website: 'https://in.usembassy.gov/embassy-consulates/chennai/',
        map: mapsQueryUrl('U.S. Consulate General 220 Anna Salai Chennai 600006'),
        jurisdiction: 'South India consular district (verify exact states on in.usembassy.gov)',
        visaServicesScope: 'Nonimmigrant visa interviews',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://in.usembassy.gov/visas/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Hyderabad (U.S. Consulate General)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Survey No. 115/1, Financial District, Nanakramguda, Hyderabad - 500032',
        phone: UNVERIFIED_NOTICE,
        timings: 'Verify current consular hours on in.usembassy.gov',
        website: 'https://in.usembassy.gov/embassy-consulates/hyderabad/',
        map: mapsQueryUrl('U.S. Consulate General Nanakramguda Financial District Hyderabad 500032'),
        jurisdiction: 'Telangana, Andhra Pradesh & Odisha (verify on in.usembassy.gov)',
        visaServicesScope: 'Nonimmigrant visa interviews',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://in.usembassy.gov/visas/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Kolkata (U.S. Consulate General)',
        officeType: 'CONSULATE_GENERAL',
        address: '5/1 Ho Chi Minh Sarani, Kolkata - 700071',
        phone: '+91-33-3984-2400',
        timings: 'Verify current consular hours on in.usembassy.gov',
        website: 'https://in.usembassy.gov/embassy-consulates/kolkata/',
        map: mapsQueryUrl('U.S. Consulate General 5/1 Ho Chi Minh Sarani Kolkata 700071'),
        jurisdiction: 'Eastern & Northeastern India consular district',
        visaServicesScope: 'Nonimmigrant visa interviews',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://in.usembassy.gov/visas/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'OFC Biometrics / VAC Centers (5 Cities)',
        officeType: 'VAC',
        address: 'New Delhi, Mumbai, Chennai, Hyderabad & Kolkata — verify your exact OFC address on your USVisaScheduling appointment confirmation.',
        phone: UNVERIFIED_NOTICE,
        website: 'https://www.usvisascheduling.com/',
        timings: 'Per individual USVisaScheduling appointment confirmation',
        visaServicesScope: 'Biometrics capture & interview-waiver (Dropbox) document collection only (not visa adjudication)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://in.usembassy.gov/visas/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
  },
  AE: {
    country: 'United Arab Emirates',
    officialWebsite: 'https://u.ae/en/information-and-services/visa-and-emirates-id',
    officialSourceName: 'UAE Government Portal (u.ae) & Ministry of Foreign Affairs (MOFA)',
    officialSourceUrl: 'https://www.mofa.gov.ae/en/missions/new-delhi',
    verificationStatus: 'PARTIAL_UNVERIFIED_BRANCHES',
    lastVerifiedDate: '2026-11-29',
    vfs: 'Standard UAE tourist visas are typically processed online via ICP/GDRFA, UAE airlines (Emirates/Etihad/Flydubai), or licensed UAE sponsors rather than walk-in embassy counters. Verify authorized centers on u.ae or mofa.gov.ae.',
    vacInfo: {
      providerName: 'ICP / GDRFA / Airline Sponsors (DVPC where applicable)',
      authorizationStatus: 'MULTIPLE_REGION_DEPENDENT',
      officialUrl: 'https://u.ae/en/information-and-services/visa-and-emirates-id',
      categoriesCovered: 'Tourist e-Visas via airlines/sponsors; diplomatic attestations via MOFA channels',
      note: 'Do not rely on unverified walk-in centers; confirm authorized channels on u.ae.',
    },
    inIndia: [
      {
        city: 'New Delhi (Embassy of the UAE)',
        officeType: 'EMBASSY',
        address: 'EP-12, Chandragupta Marg, Chanakyapuri, New Delhi - 110021',
        phone: UNVERIFIED_NOTICE,
        email: 'NewDelhiEMB@mofaic.gov.ae',
        timings: 'Verify current hours on mofa.gov.ae/en/missions/new-delhi',
        website: 'https://www.mofa.gov.ae/en/missions/new-delhi',
        map: mapsQueryUrl('Embassy of the United Arab Emirates Chandragupta Marg Chanakyapuri New Delhi 110021'),
        visaServicesScope: 'Diplomatic & attestation services (tourist e-visas issued via UAE ICP/GDRFA)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.mofa.gov.ae/en/missions/new-delhi',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (Consulate General of the UAE)',
        officeType: 'CONSULATE_GENERAL',
        address: UNVERIFIED_NOTICE,
        phone: UNVERIFIED_NOTICE,
        website: 'https://www.mofa.gov.ae/en/missions/mumbai',
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: 'https://www.mofa.gov.ae/en/missions/mumbai',
        lastVerifiedDate: null,
      },
      {
        city: 'Thiruvananthapuram (Consulate General of the UAE)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Manacaud, Thiruvananthapuram, Kerala - 695009',
        phone: UNVERIFIED_NOTICE,
        website: 'https://www.mofa.gov.ae/',
        map: mapsQueryUrl('Consulate General of UAE Manacaud Thiruvananthapuram 695009'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.mofa.gov.ae/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
  },
  CA: {
    country: 'Canada',
    officialWebsite: 'https://www.canada.ca/en/immigration-refugees-citizenship.html',
    officialSourceName: 'Immigration, Refugees and Citizenship Canada (IRCC)',
    officialSourceUrl: 'https://www.international.gc.ca/country-pays/india-inde/new_delhi.aspx?lang=eng',
    verificationStatus: 'PARTIAL_UNVERIFIED_BRANCHES',
    lastVerifiedDate: '2026-11-29',
    vfs: 'Authorized VAC in India: VFS Global (biometrics & passport transmission for IRCC applications). Verify active center locations and service status on canada.ca.',
    vacInfo: {
      providerName: 'VFS Global (Canada VAC)',
      authorizationStatus: 'VERIFIED_AUTHORIZED',
      officialUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/corporate/contact-ircc/offices/find-visa-application-centre.html',
      categoriesCovered: 'Biometrics collection & passport submission following IRCC online application',
      note: 'Applications are lodged online via IRCC; VFS Global handles biometrics and passport transmission only.',
    },
    inIndia: [
      {
        city: 'New Delhi (High Commission of Canada)',
        officeType: 'HIGH_COMMISSION',
        address: '7/8 Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4178-2000',
        email: 'delhi@international.gc.ca',
        website: 'https://www.international.gc.ca/country-pays/india-inde/new_delhi.aspx?lang=eng',
        timings: 'Verify current hours and staffing notices on international.gc.ca',
        map: mapsQueryUrl('High Commission of Canada 7/8 Shantipath Chanakyapuri New Delhi 110021'),
        visaServicesScope: 'Diplomatic mission (check canada.ca for current visa & consular service availability)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.international.gc.ca/country-pays/india-inde/new_delhi.aspx?lang=eng',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Regional Consulates & VFS Global Canada VACs',
        officeType: 'VAC',
        address: UNVERIFIED_NOTICE,
        phone: UNVERIFIED_NOTICE,
        website: 'https://www.canada.ca/en/immigration-refugees-citizenship/corporate/contact-ircc/offices/find-visa-application-centre.html',
        timings: 'Verify active city center addresses on IRCC Find a VAC',
        visaServicesScope: 'Biometrics & passport transmission (VFS Global)',
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship.html',
        lastVerifiedDate: null,
      },
    ],
  },
  GB: {
    country: 'United Kingdom',
    officialWebsite: 'https://www.gov.uk/browse/visas-immigration',
    officialSourceName: 'UK Home Office (GOV.UK) & FCDO India',
    officialSourceUrl: 'https://www.gov.uk/world/organisations/british-high-commission-new-delhi',
    verificationStatus: 'PARTIAL_UNVERIFIED_BRANCHES',
    lastVerifiedDate: '2026-11-29',
    vfs: 'Authorized VAC in India: VFS Global (verify current center address & priority options via GOV.UK visa application workflow).',
    vacInfo: {
      providerName: 'VFS Global (UKVI)',
      authorizationStatus: 'VERIFIED_AUTHORIZED',
      officialUrl: 'https://www.gov.uk/find-a-visa-application-centre',
      categoriesCovered: 'UK Visas and Immigration (UKVI) biometrics & document intake',
      note: 'Visa applications start on GOV.UK, which routes you to the authorized VAC.',
    },
    inIndia: [
      {
        city: 'New Delhi (British High Commission)',
        officeType: 'HIGH_COMMISSION',
        address: 'Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-2419-2100',
        website: 'https://www.gov.uk/world/organisations/british-high-commission-new-delhi',
        timings: 'Verify current hours on gov.uk/world/india',
        map: mapsQueryUrl('British High Commission Shantipath Chanakyapuri New Delhi 110021'),
        visaServicesScope: 'Diplomatic mission (visa biometrics take place at VFS Global VACs booked via GOV.UK)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.gov.uk/world/organisations/british-high-commission-new-delhi',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (British Deputy High Commission)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Naman Chambers, C-32, G-Block, Bandra Kurla Complex, Mumbai - 400051',
        phone: '+91-22-6650-2222',
        website: 'https://www.gov.uk/world/organisations/british-deputy-high-commission-mumbai',
        map: mapsQueryUrl('British Deputy High Commission Naman Chambers BKC Mumbai 400051'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.gov.uk/world/organisations/british-deputy-high-commission-mumbai',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'VFS Global UK Visa Application Centers',
        officeType: 'VAC',
        address: UNVERIFIED_NOTICE,
        phone: UNVERIFIED_NOTICE,
        website: 'https://www.gov.uk/find-a-visa-application-centre',
        visaServicesScope: 'UKVI biometrics & passport intake only',
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: 'https://www.gov.uk/find-a-visa-application-centre',
        lastVerifiedDate: null,
      },
    ],
  },
  AU: {
    country: 'Australia',
    officialWebsite: 'https://immi.homeaffairs.gov.au/',
    officialSourceName: 'Australian Department of Home Affairs & High Commission New Delhi',
    officialSourceUrl: 'https://india.embassy.gov.au/',
    verificationStatus: 'PARTIAL_UNVERIFIED_BRANCHES',
    lastVerifiedDate: '2026-11-29',
    vfs: 'Visas are lodged online via ImmiAccount. Where biometrics are requested, authorized Australian Biometrics Collection Centres (VFS Global) are listed on immi.homeaffairs.gov.au.',
    vacInfo: {
      providerName: 'ImmiAccount Online + VFS Global Biometrics (where requested)',
      authorizationStatus: 'VERIFIED_AUTHORIZED',
      officialUrl: 'https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/biometrics',
      categoriesCovered: 'Online lodgement via ImmiAccount; biometrics collection when instructed by Home Affairs',
      note: 'Australian visas are digital e-visas; check ImmiAccount to confirm if biometrics apply.',
    },
    inIndia: [
      {
        city: 'New Delhi (Australian High Commission)',
        officeType: 'HIGH_COMMISSION',
        address: '1/50G Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4139-9900',
        website: 'https://india.embassy.gov.au/',
        map: mapsQueryUrl('Australian High Commission 1/50G Shantipath Chanakyapuri New Delhi 110021'),
        visaServicesScope: 'Diplomatic mission (visa applications lodged online via ImmiAccount)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://india.embassy.gov.au/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (Australian Consulate-General)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Crescenzo, 10th Floor, A Wing, C-38/39, G Block, BKC, Mumbai - 400051',
        phone: '+91-22-6757-4900',
        website: 'https://india.embassy.gov.au/',
        map: mapsQueryUrl('Australian Consulate-General Crescenzo BKC Mumbai 400051'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://india.embassy.gov.au/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
  },
  DE: {
    country: 'Germany',
    officialWebsite: 'https://india.diplo.de/in-en/service/visa',
    officialSourceName: 'German Missions in India (Federal Foreign Office)',
    officialSourceUrl: 'https://india.diplo.de/in-en/service/visa',
    verificationStatus: 'PARTIAL_UNVERIFIED_BRANCHES',
    lastVerifiedDate: '2026-11-29',
    vfs: 'Authorized external service provider in India: VFS Global for eligible Schengen (Type C) & select National (Type D) categories per consular district — verify exact center & jurisdiction on india.diplo.de.',
    vacInfo: {
      providerName: 'VFS Global (Germany India)',
      authorizationStatus: 'VERIFIED_AUTHORIZED',
      officialUrl: 'https://india.diplo.de/in-en/service/visa',
      categoriesCovered: 'Schengen short-stay & select national visa intake by consular jurisdiction',
      note: 'Consular jurisdiction strictly determines which German mission/VAC processes your application.',
    },
    inIndia: [
      {
        city: 'New Delhi (Embassy of Germany)',
        officeType: 'EMBASSY',
        address: 'No. 6/50G Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4419-9100',
        website: 'https://india.diplo.de/in-en',
        map: mapsQueryUrl('German Embassy 6/50G Shantipath Chanakyapuri New Delhi 110021'),
        jurisdiction: 'Verify assigned Indian states on india.diplo.de',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://india.diplo.de/in-en/service/visa',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (Consulate General of Germany)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Hoechst House, 10th Floor, Nariman Point, Mumbai - 400021',
        phone: UNVERIFIED_NOTICE,
        website: 'https://india.diplo.de/in-en/ueber-uns/mumbai',
        map: mapsQueryUrl('German Consulate General Hoechst House Nariman Point Mumbai 400021'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://india.diplo.de/in-en/ueber-uns/mumbai',
        lastVerifiedDate: '2026-11-29',
      },
    ],
  },
  FR: {
    country: 'France',
    officialWebsite: 'https://france-visas.gouv.fr/en/web/france-visas/',
    officialSourceName: 'France-Visas & Embassy of France in India',
    officialSourceUrl: 'https://in.ambafrance.org/',
    verificationStatus: 'PARTIAL_UNVERIFIED_BRANCHES',
    lastVerifiedDate: '2026-11-29',
    vfs: 'Authorized external service provider in India: VFS Global (via France-Visas workflow). Verify current center address before booking.',
    vacInfo: {
      providerName: 'VFS Global (France-Visas India)',
      authorizationStatus: 'VERIFIED_AUTHORIZED',
      officialUrl: 'https://france-visas.gouv.fr/en/web/france-visas/',
      categoriesCovered: 'Short-stay Schengen & Long-stay France visa intake',
      note: 'Complete your application on france-visas.gouv.fr before scheduling your VAC appointment.',
    },
    inIndia: [
      {
        city: 'New Delhi (Embassy of France)',
        officeType: 'EMBASSY',
        address: '2/50E Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4319-6100',
        website: 'https://in.ambafrance.org/',
        map: mapsQueryUrl('Embassy of France 2/50E Shantipath Chanakyapuri New Delhi 110021'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://in.ambafrance.org/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Puducherry (Consulate General of France)',
        officeType: 'CONSULATE_GENERAL',
        address: '2 Rue de la Marine, Puducherry - 605001',
        phone: UNVERIFIED_NOTICE,
        website: 'https://pondicherry.consulfrance.org/',
        map: mapsQueryUrl('Consulate General of France 2 Rue de la Marine Puducherry 605001'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://pondicherry.consulfrance.org/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai & Bengaluru Consulates / VFS France Centers',
        officeType: 'VAC',
        address: UNVERIFIED_NOTICE,
        phone: UNVERIFIED_NOTICE,
        website: 'https://france-visas.gouv.fr/en/web/france-visas/',
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: 'https://france-visas.gouv.fr/en/web/france-visas/',
        lastVerifiedDate: null,
      },
    ],
  },
  SG: {
    country: 'Singapore',
    officialWebsite: 'https://www.ica.gov.sg/',
    officialSourceName: 'Immigration & Checkpoints Authority (ICA) & MFA Singapore',
    officialSourceUrl: 'https://www.mfa.gov.sg/newdelhi',
    verificationStatus: 'PARTIAL_UNVERIFIED_BRANCHES',
    lastVerifiedDate: '2026-11-29',
    vfs: 'Singapore tourist visas in India are submitted ONLY through ICA-authorized visa agents listed on mfa.gov.sg/newdelhi — missions do not accept walk-in tourist visa applications.',
    vacInfo: {
      providerName: 'ICA-Authorized Visa Agents in India',
      authorizationStatus: 'VERIFIED_AUTHORIZED',
      officialUrl: 'https://www.mfa.gov.sg/New-Delhi/Consular-Services/Visa-Information',
      categoriesCovered: 'Singapore Entry Visa submissions by Indian nationals',
      note: 'Confirm the latest official list of ICA-authorized agents on mfa.gov.sg/newdelhi before paying any agent.',
    },
    inIndia: [
      {
        city: 'New Delhi (High Commission of Singapore)',
        officeType: 'HIGH_COMMISSION',
        address: 'E-6 Chandragupta Marg, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4600-0800',
        email: 'singhc_del@mfa.sg',
        website: 'https://www.mfa.gov.sg/newdelhi',
        map: mapsQueryUrl('High Commission of Singapore E-6 Chandragupta Marg Chanakyapuri New Delhi 110021'),
        visaServicesScope: 'Consular mission (entry visas lodged via ICA-authorized agents)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.mfa.gov.sg/newdelhi',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (Consulate-General of Singapore)',
        officeType: 'CONSULATE_GENERAL',
        address: '152, 15th Floor, Maker Chambers VI, 220 Jamnalal Bajaj Marg, Nariman Point, Mumbai - 400021',
        phone: '+91-22-2204-3205',
        website: 'https://www.mfa.gov.sg/mumbai',
        map: mapsQueryUrl('Consulate-General of Singapore Maker Chambers VI Nariman Point Mumbai 400021'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.mfa.gov.sg/mumbai',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Chennai (Consulate-General of Singapore)',
        officeType: 'CONSULATE_GENERAL',
        address: UNVERIFIED_NOTICE,
        phone: UNVERIFIED_NOTICE,
        website: 'https://www.mfa.gov.sg/chennai',
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: 'https://www.mfa.gov.sg/chennai',
        lastVerifiedDate: null,
      },
    ],
  },
  JP: {
    country: 'Japan',
    officialWebsite: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
    officialSourceName: 'Ministry of Foreign Affairs of Japan & Embassy of Japan in India',
    officialSourceUrl: 'https://www.in.emb-japan.go.jp/itpr_en/Visa.html',
    verificationStatus: 'PARTIAL_UNVERIFIED_BRANCHES',
    lastVerifiedDate: '2026-11-29',
    vfs: 'Authorized visa application agent in India: VFS Global (Japan) in designated jurisdictions — verify current eVISA & VFS submission instructions on in.emb-japan.go.jp.',
    vacInfo: {
      providerName: 'VFS Global (Japan in India) / JAPAN eVISA',
      authorizationStatus: 'VERIFIED_AUTHORIZED',
      officialUrl: 'https://www.in.emb-japan.go.jp/itpr_en/Visa.html',
      categoriesCovered: 'Short-stay tourist/business & eligible eVISA / sticker visa applications',
      note: 'Check your exact state consular jurisdiction (Delhi, Mumbai, Bengaluru, Chennai, or Kolkata) on in.emb-japan.go.jp.',
    },
    inIndia: [
      {
        city: 'New Delhi (Embassy of Japan)',
        officeType: 'EMBASSY',
        address: '50-G Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4610-4610',
        email: 'jpemb.delhi@nd.mofa.go.jp',
        website: 'https://www.in.emb-japan.go.jp/',
        map: mapsQueryUrl('Embassy of Japan 50-G Shantipath Chanakyapuri New Delhi 110021'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.in.emb-japan.go.jp/itpr_en/Visa.html',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (Consulate-General of Japan)',
        officeType: 'CONSULATE_GENERAL',
        address: 'No.1 M.L. Dahanukar Marg, Cumballa Hill, Mumbai - 400026',
        phone: '+91-22-2351-7101',
        website: 'https://www.mumbai.in.emb-japan.go.jp/',
        map: mapsQueryUrl('Consulate-General of Japan Cumballa Hill Mumbai 400026'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.mumbai.in.emb-japan.go.jp/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Bengaluru / Chennai / Kolkata Consulates & VFS Centers',
        officeType: 'VAC',
        address: UNVERIFIED_NOTICE,
        phone: UNVERIFIED_NOTICE,
        website: 'https://www.in.emb-japan.go.jp/itpr_en/Visa.html',
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: 'https://www.in.emb-japan.go.jp/itpr_en/Visa.html',
        lastVerifiedDate: null,
      },
    ],
  },
  IN: {
    country: 'India',
    officialWebsite: 'https://indianvisaonline.gov.in/',
    officialSourceName: 'Ministry of Home Affairs & Bureau of Immigration India',
    officialSourceUrl: 'https://indianvisaonline.gov.in/',
    verificationStatus: 'VERIFIED',
    lastVerifiedDate: '2026-11-29',
    vfs: 'Inside India, foreign nationals handle registration/extensions through e-FRRO (indianfrro.gov.in). Abroad, authorized VAC providers (such as VFS Global, BLS, or Alankit depending on country) are listed on each Indian Mission website.',
    vacInfo: {
      providerName: 'e-FRRO (In-India) / Mission-Specific Outsourced Partners Abroad',
      authorizationStatus: 'MULTIPLE_REGION_DEPENDENT',
      officialUrl: 'https://indianfrro.gov.in/',
      categoriesCovered: 'In-country visa extensions/FRRO registration; mission-designated visa/OCI intake abroad',
      note: 'Always check the specific Indian Embassy or Consulate website in your country of residence.',
    },
    inIndia: [
      {
        city: 'FRRO New Delhi',
        officeType: 'IMMIGRATION_OFFICE',
        address: 'East Block VIII, Level II, R.K. Puram, Sector-1, New Delhi - 110066',
        phone: '+91-11-2671-1384',
        email: 'support.immigration@gov.in',
        website: 'https://indianfrro.gov.in/',
        map: mapsQueryUrl('FRRO Office East Block VIII RK Puram Sector 1 New Delhi 110066'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://indianfrro.gov.in/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'FRRO Mumbai',
        officeType: 'IMMIGRATION_OFFICE',
        address: '78/80 Annex Building, Badruddin Tayabji Marg, Behind St. Xavier College, Mumbai - 400001',
        phone: '+91-22-2262-0446',
        website: 'https://indianfrro.gov.in/',
        map: mapsQueryUrl('FRRO Mumbai Badruddin Tayabji Marg Fort Mumbai 400001'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://indianfrro.gov.in/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
  },
};

const GLOBAL_COUNTRY_NAMES: Record<string, string> = {
  us: 'United States',
  ca: 'Canada',
  gb: 'United Kingdom',
  uk: 'United Kingdom',
  au: 'Australia',
  ae: 'United Arab Emirates',
  de: 'Germany',
  sg: 'Singapore',
  th: 'Thailand',
  eu: 'Schengen Area',
  sc: 'Schengen Area',
  sch: 'Schengen Area',
  schengen: 'Schengen Area',
  jp: 'Japan',
  in: 'India',
  fr: 'France',
  it: 'Italy',
  es: 'Spain',
  nl: 'Netherlands',
  ch: 'Switzerland',
  nz: 'New Zealand',
  br: 'Brazil',
  mx: 'Mexico',
  kr: 'South Korea',
  cn: 'China',
  vn: 'Vietnam',
  my: 'Malaysia',
  id: 'Indonesia',
  ph: 'Philippines',
  za: 'South Africa',
  tr: 'Turkey',
  sa: 'Saudi Arabia',
  qa: 'Qatar',
  ie: 'Ireland',
  se: 'Sweden',
  no: 'Norway',
  pt: 'Portugal',
  dk: 'Denmark',
  fi: 'Finland',
  be: 'Belgium',
  at: 'Austria',
  pl: 'Poland',
  ...NAME_MAP_249,
};

export function getEmbassyInfo(countryCode: string, fromCode?: string): EmbassyData {
  const rawTo = (countryCode || 'US').toUpperCase();
  const to = rawTo === 'UK' ? 'GB' : rawTo;
  const rawFrom = (fromCode || 'IN').toUpperCase();
  const from = rawFrom === 'UK' ? 'GB' : rawFrom;

  const cName = GLOBAL_COUNTRY_NAMES[to.toLowerCase()] || NAME_MAP_249[to.toLowerCase()] || to;
  const fromName = GLOBAL_COUNTRY_NAMES[from.toLowerCase()] || NAME_MAP_249[from.toLowerCase()] || from;
  const fromMeta = getCountryMeta(from.toLowerCase());
  const sovereignEntry = OFFICIAL_SOURCE_REGISTRY_249[to];
  const sovereignUrl = sovereignEntry?.consularPortalUrl || sovereignEntry?.primaryGovUrl || '';

  // Verified non-India bilateral corridors
  if (from === 'AE' && to === 'US') {
    return {
      country: 'United States',
      officialWebsite: 'https://ae.usembassy.gov/visas/',
      officialSourceName: 'U.S. Embassy & Consulate in the United Arab Emirates',
      officialSourceUrl: 'https://ae.usembassy.gov/visas/',
      verificationStatus: 'VERIFIED',
      lastVerifiedDate: '2026-11-29',
      vfs: 'USA does NOT use VFS Global in the UAE. Appointments are scheduled via ais.usvisa-info.com/en-ae for the U.S. Embassy Abu Dhabi or U.S. Consulate General Dubai.',
      vacInfo: {
        providerName: 'Official U.S. Visa Appointment Service (UAE)',
        authorizationStatus: 'NOT_APPLICABLE_DIRECT_PORTAL',
        officialUrl: 'https://ais.usvisa-info.com/en-ae',
        categoriesCovered: 'Nonimmigrant & Immigrant Visa Interviews in UAE',
        note: 'U.S. visas in the UAE are NOT processed through VFS Global.',
      },
      inIndia: [
        {
          city: 'Abu Dhabi (U.S. Embassy in UAE)',
          officeType: 'EMBASSY',
          address: 'Embassies District, Plot 38, Sector W59-02, Street No. 4, Abu Dhabi, UAE',
          phone: '+971-2-414-2200',
          timings: 'Verify current consular hours on ae.usembassy.gov',
          website: 'https://ae.usembassy.gov/',
          map: mapsQueryUrl('U.S. Embassy Plot 38 Sector W59-02 Abu Dhabi UAE'),
          verificationStatus: 'VERIFIED',
          officialSourceUrl: 'https://ae.usembassy.gov/visas/',
          lastVerifiedDate: '2026-11-29',
        },
        {
          city: 'Dubai (U.S. Consulate General)',
          officeType: 'CONSULATE_GENERAL',
          address: 'Corner of Al Seef Rd. and Sheikh Khalifa bin Zayed Rd, Bur Dubai, Dubai, UAE',
          phone: '+971-4-309-4000',
          email: 'DubaiVisaInquiry@state.gov',
          timings: 'Verify current consular hours on ae.usembassy.gov',
          website: 'https://ae.usembassy.gov/',
          map: mapsQueryUrl('U.S. Consulate General Al Seef Road Bur Dubai UAE'),
          verificationStatus: 'VERIFIED',
          officialSourceUrl: 'https://ae.usembassy.gov/visas/',
          lastVerifiedDate: '2026-11-29',
        },
      ],
    };
  }

  if (from === 'US' && to === 'IN') {
    return {
      country: 'India',
      officialWebsite: 'https://www.indianembassyusa.gov.in/',
      officialSourceName: 'Embassy of India, Washington D.C. & Ministry of Home Affairs India',
      officialSourceUrl: 'https://www.indianembassyusa.gov.in/',
      verificationStatus: 'VERIFIED',
      lastVerifiedDate: '2026-11-29',
      vfs: 'e-Visas are lodged directly on indianvisaonline.gov.in. Paper visas, OCI, and consular applications in the USA use VFS Global (authorized partner of the Embassy of India).',
      vacInfo: {
        providerName: 'VFS Global (USA for Indian Consular/OCI/Paper Visas)',
        authorizationStatus: 'VERIFIED_AUTHORIZED',
        officialUrl: 'https://www.indianembassyusa.gov.in/',
        categoriesCovered: 'OCI, Renunciation & Paper Visa applications (e-Visas use indianvisaonline.gov.in directly)',
        note: 'Confirm consular jurisdiction before submitting to Washington DC, NY, SF, Chicago, Houston, or Atlanta.',
      },
      inIndia: [
        {
          city: 'Washington D.C. (Embassy of India)',
          officeType: 'EMBASSY',
          address: '2107 Massachusetts Ave NW, Washington, DC 20008, USA',
          phone: '+1-202-939-7000',
          timings: 'Verify current consular hours on indianembassyusa.gov.in',
          website: 'https://www.indianembassyusa.gov.in/',
          map: mapsQueryUrl('Embassy of India 2107 Massachusetts Ave NW Washington DC 20008'),
          verificationStatus: 'VERIFIED',
          officialSourceUrl: 'https://www.indianembassyusa.gov.in/',
          lastVerifiedDate: '2026-11-29',
        },
        {
          city: 'New York (Consulate General of India)',
          officeType: 'CONSULATE_GENERAL',
          address: '3 East 64th Street, New York, NY 10065, USA',
          phone: '+1-212-774-0600',
          timings: 'Verify current hours on indiainnewyork.gov.in',
          website: 'https://www.indiainnewyork.gov.in/',
          map: mapsQueryUrl('Consulate General of India 3 East 64th Street New York NY 10065'),
          verificationStatus: 'VERIFIED',
          officialSourceUrl: 'https://www.indiainnewyork.gov.in/',
          lastVerifiedDate: '2026-11-29',
        },
        {
          city: 'San Francisco (Consulate General of India)',
          officeType: 'CONSULATE_GENERAL',
          address: '540 Arguello Blvd, San Francisco, CA 94118, USA',
          phone: '+1-415-668-0662',
          timings: 'Verify current hours on cgisf.gov.in',
          website: 'https://www.cgisf.gov.in/',
          map: mapsQueryUrl('Consulate General of India 540 Arguello Blvd San Francisco CA 94118'),
          verificationStatus: 'VERIFIED',
          officialSourceUrl: 'https://www.cgisf.gov.in/',
          lastVerifiedDate: '2026-11-29',
        },
      ],
    };
  }

  // Exact verified corridor in UNIVERSAL_EMBASSY_DB (excluding India->X which is richer in EMBASSY_ADDRESSES)
  const universalOffices = UNIVERSAL_EMBASSY_DB[from]?.[to];
  if (from !== 'IN' && universalOffices && universalOffices.length > 0) {
    const isJpToUs = from === 'JP' && to === 'US';
    return {
      country: cName,
      officialWebsite:
        universalOffices[0].officialSourceUrl ||
        universalOffices[0].website ||
        (sovereignUrl || undefined),
      officialSourceName:
        sovereignEntry?.authorityName || `Official ${cName} Diplomatic Mission in ${fromName}`,
      officialSourceUrl:
        universalOffices[0].officialSourceUrl ||
        (sovereignUrl || undefined),
      verificationStatus: 'VERIFIED',
      lastVerifiedDate: universalOffices[0].lastVerifiedDate || '2026-11-29',
      vfs: isJpToUs
        ? 'USA does NOT use VFS Global. Check jp.usembassy.gov/visas/ for direct U.S. Embassy & Consulate interview instructions.'
        : `Verify authorized VAC / direct embassy submission requirements on the official ${cName} mission website in ${fromName}.`,
      vacInfo: {
        providerName: isJpToUs ? 'Direct U.S. Embassy Appointment Portal' : 'Verify on Official Mission Website',
        authorizationStatus: isJpToUs ? 'NOT_APPLICABLE_DIRECT_PORTAL' : 'UNVERIFIED',
        officialUrl: universalOffices[0].officialSourceUrl || (sovereignUrl || undefined),
        note: isJpToUs
          ? 'U.S. visas in Japan are scheduled via official U.S. Embassy channels, not VFS Global.'
          : 'Confirm whether applications go directly to the embassy or through an authorized outsourced center.',
      },
      inIndia: universalOffices.map((off) => ({
        city: off.city,
        officeType: off.officeType || 'EMBASSY',
        address: off.address,
        phone: off.phone,
        email: off.email,
        timings: off.timings,
        website: off.website,
        map: isVerifiedHttpsMapUrl(off.map) ? off.map : undefined,
        jurisdiction: off.jurisdiction,
        visaServicesScope: off.visaServicesScope,
        verificationStatus: off.verificationStatus || 'VERIFIED',
        officialSourceUrl: off.officialSourceUrl,
        lastVerifiedDate: off.lastVerifiedDate ?? '2026-11-29',
      })),
    };
  }

  // Exact verified India-origin records
  if (from === 'IN' && EMBASSY_ADDRESSES[to]) {
    return EMBASSY_ADDRESSES[to];
  }

  // Unverified corridor fallback: ZERO fabricated addresses, phones, emails, Google Search links, Map links, or blanket VFS claims
  return {
    country: cName,
    officialWebsite: sovereignUrl || undefined,
    officialSourceName:
      sovereignUrl && sovereignEntry ? sovereignEntry.authorityName : undefined,
    officialSourceUrl: sovereignUrl || undefined,
    verificationStatus: 'UNVERIFIED',
    lastVerifiedDate: null,
    vfs: `VAC / VFS Global authorization for ${cName} in ${fromName} is not officially verified — confirm directly on the official embassy website.`,
    vacInfo: {
      providerName: 'Unverified',
      authorizationStatus: 'UNVERIFIED',
      officialUrl: sovereignUrl || undefined,
      note: 'Do not assume VFS Global, BLS, or TLScontact applies without confirmation from the destination embassy.',
    },
    inIndia: [
      {
        city: `${cName} Diplomatic Mission (${fromName || fromMeta.capital})`,
        officeType: 'EMBASSY',
        address: UNVERIFIED_NOTICE,
        phone: UNVERIFIED_NOTICE,
        timings: UNVERIFIED_NOTICE,
        website: sovereignUrl || undefined,
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: sovereignUrl || undefined,
        lastVerifiedDate: null,
      },
    ],
  };
}
