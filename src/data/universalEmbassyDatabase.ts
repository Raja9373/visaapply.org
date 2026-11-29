export type MissionOfficeType =
  | 'EMBASSY'
  | 'HIGH_COMMISSION'
  | 'CONSULATE_GENERAL'
  | 'VAC'
  | 'HONORARY_CONSULATE'
  | 'IMMIGRATION_OFFICE';

export interface EmbassyOffice {
  city: string;
  officeType?: MissionOfficeType;
  address: string;
  phone?: string;
  email?: string;
  timings?: string;
  website?: string;
  map?: string;
  lang?: string;
  jurisdiction?: string;
  visaServicesScope?: string;
  verificationStatus?: 'VERIFIED' | 'UNVERIFIED';
  officialSourceUrl?: string;
  lastVerifiedDate?: string | null;
}

function mapsQueryUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const UNIVERSAL_EMBASSY_DB: Record<string, Record<string, EmbassyOffice[]>> = {
  // FROM = INDIA (IN)
  IN: {
    US: [
      {
        city: 'New Delhi (U.S. Embassy)',
        officeType: 'EMBASSY',
        address: 'Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-2419-8000',
        timings: 'Verify current consular hours on in.usembassy.gov',
        website: 'https://in.usembassy.gov/embassy-consulates/new-delhi/',
        map: mapsQueryUrl('U.S. Embassy Shantipath Chanakyapuri New Delhi 110021'),
        jurisdiction: 'North India consular district (check in.usembassy.gov for exact state coverage)',
        visaServicesScope: 'Nonimmigrant & select visa interview services (biometrics/drop-off at OFC VAC)',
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
        jurisdiction: 'Western India consular district & Immigrant Visa processing hub in India',
        visaServicesScope: 'Immigrant Visas & Nonimmigrant Visa interviews (check USVisaScheduling)',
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
        visaServicesScope: 'Nonimmigrant Visa interviews (check USVisaScheduling)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://in.usembassy.gov/visas/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Hyderabad (U.S. Consulate General)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Survey No. 115/1, Financial District, Nanakramguda, Hyderabad - 500032',
        phone: 'Please verify on the official embassy website.',
        timings: 'Verify current consular hours on in.usembassy.gov',
        website: 'https://in.usembassy.gov/embassy-consulates/hyderabad/',
        map: mapsQueryUrl('U.S. Consulate General Nanakramguda Financial District Hyderabad 500032'),
        jurisdiction: 'Telangana, Andhra Pradesh & Odisha (verify on in.usembassy.gov)',
        visaServicesScope: 'Nonimmigrant Visa interviews (check USVisaScheduling)',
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
        jurisdiction: 'Eastern & Northeastern India consular district (verify on in.usembassy.gov)',
        visaServicesScope: 'Nonimmigrant Visa interviews (check USVisaScheduling)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://in.usembassy.gov/visas/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    JP: [
      {
        city: 'New Delhi (Embassy of Japan)',
        officeType: 'EMBASSY',
        address: '50-G, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4610-4610',
        email: 'jpemb.delhi@nd.mofa.go.jp',
        timings: 'Verify current visa counter hours on in.emb-japan.go.jp',
        website: 'https://www.in.emb-japan.go.jp/',
        map: mapsQueryUrl('Embassy of Japan 50-G Chanakyapuri New Delhi 110021'),
        jurisdiction: 'North India consular jurisdiction (verify states on in.emb-japan.go.jp)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.in.emb-japan.go.jp/itpr_en/Visa.html',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (Consulate-General of Japan)',
        officeType: 'CONSULATE_GENERAL',
        address: 'No. 1, M.L. Dahanukar Marg, Cumballa Hill, Mumbai - 400026',
        phone: '+91-22-2351-7101',
        timings: 'Verify current hours on mumbai.in.emb-japan.go.jp',
        website: 'https://www.mumbai.in.emb-japan.go.jp/',
        map: mapsQueryUrl('Consulate-General of Japan Cumballa Hill Mumbai 400026'),
        jurisdiction: 'Western India consular jurisdiction',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.mumbai.in.emb-japan.go.jp/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Bengaluru (Consulate-General of Japan)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Please verify current street address and visa counter hours on bangalore.in.emb-japan.go.jp.',
        phone: 'Please verify on the official embassy website.',
        website: 'https://www.bangalore.in.emb-japan.go.jp/',
        jurisdiction: 'Karnataka consular jurisdiction',
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: 'https://www.bangalore.in.emb-japan.go.jp/',
        lastVerifiedDate: null,
      },
      {
        city: 'Chennai (Consulate-General of Japan)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Please verify current street address and visa counter hours on chennai.in.emb-japan.go.jp.',
        phone: 'Please verify on the official embassy website.',
        website: 'https://www.chennai.in.emb-japan.go.jp/',
        jurisdiction: 'South India consular jurisdiction (excluding Karnataka & Kerala — verify on portal)',
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: 'https://www.chennai.in.emb-japan.go.jp/',
        lastVerifiedDate: null,
      },
      {
        city: 'Kolkata (Consulate-General of Japan)',
        officeType: 'CONSULATE_GENERAL',
        address: '55, M.G. Road, Kolkata - 700009',
        phone: 'Please verify on the official embassy website.',
        website: 'https://www.kolkata.in.emb-japan.go.jp/',
        map: mapsQueryUrl('Consulate General of Japan 55 MG Road Kolkata 700009'),
        jurisdiction: 'Eastern India consular jurisdiction',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.kolkata.in.emb-japan.go.jp/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    AE: [
      {
        city: 'New Delhi (UAE Embassy)',
        officeType: 'EMBASSY',
        address: 'EP-12, Chandragupta Marg, Chanakyapuri, New Delhi - 110021',
        phone: 'Please verify on the official embassy website.',
        email: 'NewDelhiEMB@mofaic.gov.ae',
        timings: 'Verify current hours on mofa.gov.ae/en/missions/new-delhi',
        website: 'https://www.mofa.gov.ae/en/missions/new-delhi',
        map: mapsQueryUrl('Embassy of the United Arab Emirates Chandragupta Marg Chanakyapuri New Delhi 110021'),
        jurisdiction: 'India diplomatic mission (note: standard UAE tourist visas are processed via approved UAE sponsors/airlines/ICP, not walk-in embassy counters)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.mofa.gov.ae/en/missions/new-delhi',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (UAE Consulate General)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Please verify current Mumbai Consulate General address on mofa.gov.ae.',
        phone: 'Please verify on the official embassy website.',
        website: 'https://www.mofa.gov.ae/en/missions/mumbai',
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: 'https://www.mofa.gov.ae/en/missions/mumbai',
        lastVerifiedDate: null,
      },
      {
        city: 'Thiruvananthapuram (UAE Consulate General)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Manacaud, Thiruvananthapuram, Kerala - 695009',
        phone: 'Please verify on the official embassy website.',
        website: 'https://www.mofa.gov.ae/',
        map: mapsQueryUrl('Consulate General of UAE Manacaud Thiruvananthapuram 695009'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.mofa.gov.ae/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    GB: [
      {
        city: 'New Delhi (British High Commission)',
        officeType: 'HIGH_COMMISSION',
        address: 'Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-2419-2100',
        timings: 'Verify consular/visa enquiry channels on gov.uk/world/india',
        website: 'https://www.gov.uk/world/organisations/british-high-commission-new-delhi',
        map: mapsQueryUrl('British High Commission Shantipath Chanakyapuri New Delhi 110021'),
        jurisdiction: 'UK diplomatic mission (note: UK visa applications & biometrics in India are submitted via GOV.UK & VFS Global, not at the High Commission)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.gov.uk/world/organisations/british-high-commission-new-delhi',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (British Deputy High Commission)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Naman Chambers, C-32, G-Block, BKC, Mumbai - 400051',
        phone: '+91-22-6650-2222',
        website: 'https://www.gov.uk/world/organisations/british-deputy-high-commission-mumbai',
        map: mapsQueryUrl('British Deputy High Commission Naman Chambers BKC Mumbai 400051'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.gov.uk/world/organisations/british-deputy-high-commission-mumbai',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    CA: [
      {
        city: 'New Delhi (High Commission of Canada)',
        officeType: 'HIGH_COMMISSION',
        address: '7/8 Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4178-2000',
        email: 'delhi@international.gc.ca',
        website: 'https://www.international.gc.ca/country-pays/india-inde/new_delhi.aspx?lang=eng',
        map: mapsQueryUrl('High Commission of Canada 7/8 Shantipath Chanakyapuri New Delhi 110021'),
        jurisdiction: 'Diplomatic mission in India (verify current staffing & consular visa intake notices on canada.ca)',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.international.gc.ca/country-pays/india-inde/new_delhi.aspx?lang=eng',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Regional Consulates (Chandigarh / Mumbai / Bengaluru)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Please verify current operating status and addresses on canada.ca/en/immigration-refugees-citizenship.',
        phone: 'Please verify on the official embassy website.',
        website: 'https://www.canada.ca/en/immigration-refugees-citizenship.html',
        verificationStatus: 'UNVERIFIED',
        officialSourceUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship.html',
        lastVerifiedDate: null,
      },
    ],
    DE: [
      {
        city: 'New Delhi (Embassy of the Federal Republic of Germany)',
        officeType: 'EMBASSY',
        address: 'No. 6/50G, Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4419-9100',
        website: 'https://india.diplo.de/in-en',
        map: mapsQueryUrl('German Embassy 6/50G Shantipath Chanakyapuri New Delhi 110021'),
        jurisdiction: 'Verify state-by-state consular jurisdiction on india.diplo.de',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://india.diplo.de/in-en/service/visa',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (Consulate General of Germany)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Hoechst House, 10th Floor, Nariman Point, Mumbai - 400021',
        phone: 'Please verify on the official embassy website.',
        website: 'https://india.diplo.de/in-en/ueber-uns/mumbai',
        map: mapsQueryUrl('German Consulate General Hoechst House Nariman Point Mumbai 400021'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://india.diplo.de/in-en/ueber-uns/mumbai',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    FR: [
      {
        city: 'New Delhi (Embassy of France)',
        officeType: 'EMBASSY',
        address: '2/50-E, Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4319-6100',
        website: 'https://in.ambafrance.org/',
        map: mapsQueryUrl('Embassy of France 2/50E Shantipath Chanakyapuri New Delhi 110021'),
        jurisdiction: 'Verify consular districts & France-Visas intake on france-visas.gouv.fr',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://in.ambafrance.org/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Puducherry (Consulate General of France)',
        officeType: 'CONSULATE_GENERAL',
        address: '2, Rue de la Marine, Puducherry - 605001',
        phone: 'Please verify on the official embassy website.',
        website: 'https://pondicherry.consulfrance.org/',
        map: mapsQueryUrl('Consulate General of France 2 Rue de la Marine Puducherry 605001'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://pondicherry.consulfrance.org/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    AU: [
      {
        city: 'New Delhi (Australian High Commission)',
        officeType: 'HIGH_COMMISSION',
        address: '1/50G, Shantipath, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4139-9900',
        website: 'https://india.embassy.gov.au/',
        map: mapsQueryUrl('Australian High Commission 1/50G Shantipath Chanakyapuri New Delhi 110021'),
        jurisdiction: 'Online visa lodgement via ImmiAccount (immi.homeaffairs.gov.au); biometrics via authorized VAC where instructed',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://india.embassy.gov.au/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Mumbai (Australian Consulate-General)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Crescenzo, 10th Floor, C-38/39, G Block, BKC, Mumbai - 400051',
        phone: '+91-22-6757-4900',
        website: 'https://india.embassy.gov.au/',
        map: mapsQueryUrl('Australian Consulate-General Crescenzo BKC Mumbai 400051'),
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://india.embassy.gov.au/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    SG: [
      {
        city: 'New Delhi (High Commission of the Republic of Singapore)',
        officeType: 'HIGH_COMMISSION',
        address: 'E-6 Chandragupta Marg, Chanakyapuri, New Delhi - 110021',
        phone: '+91-11-4600-0800',
        email: 'singhc_del@mfa.sg',
        website: 'https://www.mfa.gov.sg/newdelhi',
        map: mapsQueryUrl('High Commission of Singapore E-6 Chandragupta Marg Chanakyapuri New Delhi 110021'),
        jurisdiction: 'Note: Singapore tourist visas in India are submitted via ICA-authorized visa agents, not directly at the High Commission counter',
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
    ],
  },

  // FROM = JAPAN (JP)
  JP: {
    IN: [
      {
        city: 'Tokyo (Embassy of India)',
        officeType: 'EMBASSY',
        address: '2-2-11 Kudan-minami, Chiyoda-ku, Tokyo 102-0074',
        phone: '+81-3-3262-2391',
        website: 'https://www.indembassy-tokyo.gov.in/',
        map: mapsQueryUrl('Embassy of India 2-2-11 Kudan-minami Chiyoda-ku Tokyo 102-0074'),
        lang: 'ja',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.indembassy-tokyo.gov.in/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Osaka (Consulate General of India, Osaka-Kobe)',
        officeType: 'CONSULATE_GENERAL',
        address: 'Semba I.S. Building 10F, 1-9-26 Kyutaromachi, Chuo-ku, Osaka 541-0056',
        phone: '+81-6-6261-7299',
        website: 'https://www.cgiosaka.gov.in/',
        map: mapsQueryUrl('Consulate General of India Osaka 1-9-26 Kyutaromachi Chuo-ku Osaka'),
        lang: 'ja',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://www.cgiosaka.gov.in/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    US: [
      {
        city: 'Tokyo (Embassy of the United States)',
        officeType: 'EMBASSY',
        address: '1-10-5 Akasaka, Minato-ku, Tokyo 107-8420',
        phone: '+81-3-3224-5000',
        website: 'https://jp.usembassy.gov/visas/',
        map: mapsQueryUrl('Embassy of the United States 1-10-5 Akasaka Minato-ku Tokyo 107-8420'),
        lang: 'ja',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://jp.usembassy.gov/visas/',
        lastVerifiedDate: '2026-11-29',
      },
      {
        city: 'Osaka-Kobe (U.S. Consulate General)',
        officeType: 'CONSULATE_GENERAL',
        address: '2-11-5 Nishitenma, Kita-ku, Osaka 530-8570',
        phone: '+81-6-6315-5900',
        website: 'https://jp.usembassy.gov/visas/',
        map: mapsQueryUrl('U.S. Consulate General 2-11-5 Nishitenma Kita-ku Osaka 530-8570'),
        lang: 'ja',
        verificationStatus: 'VERIFIED',
        officialSourceUrl: 'https://jp.usembassy.gov/visas/',
        lastVerifiedDate: '2026-11-29',
      },
    ],
  },
};

export function getEmbassyContacts(fromCode: string, toCode: string): EmbassyOffice[] {
  const fromUpper = (fromCode || 'IN').toUpperCase();
  const toUpper = (toCode || 'US').toUpperCase();

  if (UNIVERSAL_EMBASSY_DB[fromUpper] && UNIVERSAL_EMBASSY_DB[fromUpper][toUpper]) {
    return UNIVERSAL_EMBASSY_DB[fromUpper][toUpper];
  }

  return [
    {
      city: `${toUpper} Diplomatic Mission in ${fromUpper} (Unverified)`,
      officeType: 'EMBASSY',
      address: 'Please verify on the official embassy website.',
      phone: 'Please verify on the official embassy website.',
      timings: 'Please verify on the official embassy website.',
      verificationStatus: 'UNVERIFIED',
      lastVerifiedDate: null,
    },
  ];
}
