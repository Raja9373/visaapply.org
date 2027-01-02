export const IDP_ROUTE_PATH = '/international-driving-permit';

export const IDP_TITLE =
  'International Driving Permit (IDP) & Road Rules 2026 | VisaApply';

export const IDP_DESCRIPTION =
  'Check 1949/1968 International Driving Permit (IDP) rules, driving side (left vs right), and license validity across 30 countries with official road authority links.';

export const IDP_CANONICAL_URL = `https://www.visaapply.org${IDP_ROUTE_PATH}`;

export const IDP_BREADCRUMB_NAME = 'International Driving Permit (IDP)';

export const IDP_H1 =
  'International Driving Permit (IDP) & Road Rules Guide (2026)';

export const IDP_QUICK_ANSWER =
  "An International Driving Permit (IDP) translates your domestic driver's license into standardized languages under either the 1949 Geneva Convention (widely accepted globally, valid 1 year) or the 1968 Vienna Convention (valid up to 3 years). You must always carry your original home license alongside the IDP, and local authorities or rental agencies set final acceptance rules.";

export const IDP_FAQ_HEADING =
  'Frequently Asked Questions — International Driving Permits (IDP)';

export interface DrivingPermitFaqItem {
  question: string;
  answer: string;
}

export const IDP_FAQS: ReadonlyArray<DrivingPermitFaqItem> = [
  {
    question: 'Do I need to carry my original home license along with an IDP?',
    answer:
      'Yes. An International Driving Permit is strictly a standardized translation—not a standalone driver’s license. Traffic police and car rental counters require both your valid original domestic driving license and your physical paper IDP booklet (matching vehicle categories), plus your passport.',
  },
  {
    question: 'What is the difference between a 1949 Geneva IDP and a 1968 Vienna IDP?',
    answer:
      'The 1949 Geneva IDP is valid for 1 year and is required by major destinations including Japan, South Korea (verify bilateral rules), the United States, Canada, Australia, and Singapore. The 1968 Vienna IDP can be valid for up to 3 years (or until the home license expires) and is recognized across most of continental Europe and parts of Asia/Latin America. Always obtain the specific convention format accepted by your destination before departure.',
  },
  {
    question: 'Can Indian citizens drive abroad with an Indian driving license?',
    answer:
      'Indian citizens holding a valid smart-card Indian driving license in English may drive short-term in select countries (such as the UK for up to 12 months, and select states/provinces in the USA, Canada, and Australia subject to local rules). However, carrying a 1949 Geneva IDP issued by an authorized Indian RTO (via Parivahan) is strongly recommended for insurance and rental acceptance, and is mandatory in strict destinations such as Japan, Singapore, Italy, Spain, and Thailand.',
  },
];

export type DrivingSide = 'Left-Hand Traffic' | 'Right-Hand Traffic';

export type IdpConvention =
  | '1949 Geneva'
  | '1968 Vienna'
  | 'Both / Check State'
  | 'Special Bilateral';

export type IdpRequirement =
  | 'Yes (Mandatory)'
  | 'Recommended / Translation'
  | 'Visitor DL Accepted (Short Stay)';

export type IdpFilterKey =
  | 'all'
  | 'left-hand'
  | 'right-hand'
  | 'strict-idp';

export interface DrivingPermitRule {
  iso2: string;
  countryName: string;
  drivingSide: DrivingSide;
  convention: IdpConvention;
  idpRequired: IdpRequirement;
  touristValiditySummary: string;
  keyRoadNotes: string;
  officialAuthorityName: string;
  officialAuthorityUrl: string;
}

/**
 * Factual, zero-fabrication dataset covering 30 top travel & relocation destinations.
 * Driving-side, convention, and short-stay rules reflect general statutory guidance;
 * travelers must verify state/provincial updates, tolls, and rental insurance terms directly
 * on the linked official HTTPS transport authority portal.
 */
export const DRIVING_PERMIT_RULES: ReadonlyArray<DrivingPermitRule> = [
  {
    iso2: 'in',
    countryName: 'India',
    drivingSide: 'Left-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Up to 1 year (or IDP expiry, whichever is earlier) for foreign visitors',
    keyRoadNotes: 'Foreign visitors must carry both home DL and a valid 1949 IDP. Strict helmet laws for two-wheelers; FASTag electronic tolling on national highways.',
    officialAuthorityName: 'Parivahan / MoRTH India',
    officialAuthorityUrl: 'https://parivahan.gov.in/',
  },
  {
    iso2: 'us',
    countryName: 'United States',
    drivingSide: 'Right-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Typically 30 days to 1 year depending on state DMV rules (visitor status)',
    keyRoadNotes: 'Rules vary by state: carry an English home DL plus a 1949 IDP if your license is non-English or required by your rental desk. Strict right-on-red, school-bus stop, and speed-limit enforcement.',
    officialAuthorityName: 'USA.gov (Foreign Driving Guide)',
    officialAuthorityUrl: 'https://www.usa.gov/non-citizen-driving',
  },
  {
    iso2: 'gb',
    countryName: 'United Kingdom',
    drivingSide: 'Left-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Visitor DL Accepted (Short Stay)',
    touristValiditySummary: 'Up to 12 months from entry on most valid full foreign licenses',
    keyRoadNotes: 'Valid English home licenses generally accepted for 12 months; IDP recommended for non-Latin scripts. Watch London ULEZ/Congestion Charge zones and widespread average-speed cameras.',
    officialAuthorityName: 'GOV.UK (DVLA)',
    officialAuthorityUrl: 'https://www.gov.uk/driving-nongb-licence',
  },
  {
    iso2: 'ca',
    countryName: 'Canada',
    drivingSide: 'Right-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Typically 60–90 days to 6 months depending on province/territory',
    keyRoadNotes: 'Provincial rules differ (e.g., Ontario, BC, Quebec). Non-English/French licenses require an IDP or certified translation. Winter tires are mandatory on designated highways in BC and Quebec.',
    officialAuthorityName: 'Government of Canada (Driving Abroad)',
    officialAuthorityUrl: 'https://travel.gc.ca/travelling/documents/driving',
  },
  {
    iso2: 'au',
    countryName: 'Australia',
    drivingSide: 'Left-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Visitors may generally drive on valid overseas DL for 3–6 months (varies by state)',
    keyRoadNotes: 'Non-English licenses require an accredited NAATI translation or valid 1949 IDP. Strict zero-tolerance phone-use cameras, seatbelt cameras, and wildlife hazards outside cities.',
    officialAuthorityName: 'Austroads (Overseas Drivers)',
    officialAuthorityUrl: 'https://austroads.gov.au/drivers-and-vehicles/overseas-drivers',
  },
  {
    iso2: 'nz',
    countryName: 'New Zealand',
    drivingSide: 'Left-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Up to 12–18 months on an overseas DL (verify latest NZTA rule)',
    keyRoadNotes: 'If license is not in English, carry an official translation or IDP. Winding rural roads, single-lane bridges with yield signs, and keep-left enforcement.',
    officialAuthorityName: 'NZ Transport Agency (Waka Kotahi)',
    officialAuthorityUrl: 'https://www.nzta.govt.nz/driver-licences/new-residents-and-visitors/driving-on-nz-roads/',
  },
  {
    iso2: 'ae',
    countryName: 'United Arab Emirates',
    drivingSide: 'Right-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Short-term visit visa holders; residents must convert/obtain UAE DL',
    keyRoadNotes: 'Eligible passport holders from approved countries may drive on home DL; others (including India) must carry an accepted IDP to rent/drive. Salik/Darb automatic tolls and strict radar speed enforcement.',
    officialAuthorityName: 'RTA Dubai / UAE Transport',
    officialAuthorityUrl: 'https://www.rta.ae/',
  },
  {
    iso2: 'sg',
    countryName: 'Singapore',
    drivingSide: 'Left-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Up to 12 months for short-term visitors (must convert thereafter for residents)',
    keyRoadNotes: 'Foreigners with non-English licenses (or when required by rental insurer) must carry an IDP or official translation alongside home DL. Electronic Road Pricing (ERP) gantries and strict traffic fines.',
    officialAuthorityName: 'Singapore Traffic Police',
    officialAuthorityUrl: 'https://www.police.gov.sg/',
  },
  {
    iso2: 'th',
    countryName: 'Thailand',
    drivingSide: 'Left-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Short tourist stay while IDP (1949/1968 matching motorcycle class) remains valid',
    keyRoadNotes: 'Police checkpoints strictly verify matching motorbike/scooter endorsements on your IDP—car-only licenses do NOT cover scooters and void travel insurance.',
    officialAuthorityName: 'Department of Land Transport (Thailand)',
    officialAuthorityUrl: 'https://www.dlt.go.th/',
  },
  {
    iso2: 'jp',
    countryName: 'Japan',
    drivingSide: 'Left-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Up to 1 year from landing date (or IDP expiry, whichever is shorter)',
    keyRoadNotes: 'Japan strictly accepts ONLY the 1949 Geneva IDP (plus original home DL and passport)—1968 Vienna IDPs are NOT accepted. Select countries (e.g., Germany, Switzerland, France) use official JAF translations instead.',
    officialAuthorityName: 'Japan Automobile Federation (JAF)',
    officialAuthorityUrl: 'https://english.jaf.or.jp/driving-in-japan',
  },
  {
    iso2: 'kr',
    countryName: 'South Korea',
    drivingSide: 'Right-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Up to 1 year from arrival date on a valid IDP + home DL + passport',
    keyRoadNotes: 'Must carry a physical booklet IDP from a contracting party (1949 Geneva or recognized 1968 Vienna update)—digital IDPs are rejected at rental counters. Extensive urban speed cameras.',
    officialAuthorityName: 'Korea Road Traffic Authority (KoROAD)',
    officialAuthorityUrl: 'https://www.safedriving.or.kr/',
  },
  {
    iso2: 'my',
    countryName: 'Malaysia',
    drivingSide: 'Left-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Up to 90 days for foreign visitors holding recognized valid licenses',
    keyRoadNotes: 'Carry an IDP or English/Malay translation with home DL for smooth rental and insurance checks. Touch ’n Go cards/RFID are used for expressway tolls.',
    officialAuthorityName: 'Road Transport Department (JPJ Malaysia)',
    officialAuthorityUrl: 'https://www.jpj.gov.my/',
  },
  {
    iso2: 'id',
    countryName: 'Indonesia',
    drivingSide: 'Left-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Short-term visitors must carry an IDP matching vehicle class (esp. Bali scooters)',
    keyRoadNotes: 'Local police strictly enforce helmet laws and proper motorcycle endorsements on IDPs; riding a scooter with only a car license voids medical/rental insurance.',
    officialAuthorityName: 'Korlantas Polri (Indonesia Traffic)',
    officialAuthorityUrl: 'https://korlantas.polri.go.id/',
  },
  {
    iso2: 'vn',
    countryName: 'Vietnam',
    drivingSide: 'Right-Hand Traffic',
    convention: '1968 Vienna',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Valid 1968 Vienna IDP + home DL for short stays (1949 IDPs generally NOT valid)',
    keyRoadNotes: 'Vietnam recognizes ONLY the 1968 Vienna Convention IDP—not the 1949 Geneva booklet. Motorbikes over 50cc require an equivalent Class A motorcycle endorsement.',
    officialAuthorityName: 'Vietnam National Public Service Portal',
    officialAuthorityUrl: 'https://dichvucong.gov.vn/',
  },
  {
    iso2: 'de',
    countryName: 'Germany',
    drivingSide: 'Right-Hand Traffic',
    convention: '1968 Vienna',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Non-EU/EEA visitors: up to 6 months on home DL (+ translation/IDP)',
    keyRoadNotes: 'Autobahn segments may be unrestricted but recommended limit is 130 km/h unless posted. Low-emission Umweltplakette stickers required in many city centers; strict right-of-way (rechts vor links).',
    officialAuthorityName: 'Federal Ministry for Digital & Transport (BMDV)',
    officialAuthorityUrl: 'https://bmdv.bund.de/EN/Home/home.html',
  },
  {
    iso2: 'fr',
    countryName: 'France',
    drivingSide: 'Right-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Non-EU visitors: up to 1 year on valid license accompanied by official translation or IDP',
    keyRoadNotes: 'Crit’Air emissions stickers required in Paris/Lyon and other ZFE zones. Autoroutes use paid peage tolls; carry reflective vest and warning triangle.',
    officialAuthorityName: 'Service-Public.fr (France)',
    officialAuthorityUrl: 'https://www.service-public.fr/particuliers/vosdroits/F1459',
  },
  {
    iso2: 'it',
    countryName: 'Italy',
    drivingSide: 'Right-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Up to 1 year for non-EU visitors carrying original DL + IDP/sworn translation',
    keyRoadNotes: 'Non-EU drivers legally need an IDP or sworn Italian translation alongside home DL. Beware historic-center ZTL (Zona a Traffico Limitato) camera zones that issue automatic fines.',
    officialAuthorityName: 'Ministry of Infrastructure & Transport (Italy)',
    officialAuthorityUrl: 'https://www.mit.gov.it/',
  },
  {
    iso2: 'es',
    countryName: 'Spain',
    drivingSide: 'Right-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Up to 6 months from entry/residency registration on valid home DL + IDP',
    keyRoadNotes: 'Non-EU/EEA licenses not in Spanish normally require a valid IDP. Strict low-emission zones (ZBE) in Madrid/Barcelona, roundabouts, and speed cameras.',
    officialAuthorityName: 'Dirección General de Tráfico (DGT Spain)',
    officialAuthorityUrl: 'https://www.dgt.es/',
  },
  {
    iso2: 'nl',
    countryName: 'Netherlands',
    drivingSide: 'Right-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Non-EU visitors: up to 185 days from arrival/residency date',
    keyRoadNotes: 'Strong cycling priority rules at urban intersections and roundabouts. Environmental zones restrict older diesel vehicles in major cities like Amsterdam and Utrecht.',
    officialAuthorityName: 'RDW (Netherlands Vehicle Authority)',
    officialAuthorityUrl: 'https://www.rdw.nl/en',
  },
  {
    iso2: 'ch',
    countryName: 'Switzerland',
    drivingSide: 'Right-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Up to 12 months on valid foreign license (Latin script or IDP/translation)',
    keyRoadNotes: 'Mandatory annual motorway vignette (e-vignette or windshield sticker) required on Swiss Autobahnen. Very strict automated speed-camera penalties.',
    officialAuthorityName: 'Federal Roads Office (FEDRO Switzerland)',
    officialAuthorityUrl: 'https://www.astra.admin.ch/astra/en/home.html',
  },
  {
    iso2: 'sa',
    countryName: 'Saudi Arabia',
    drivingSide: 'Right-Hand Traffic',
    convention: '1968 Vienna',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Up to 1 year (or visa expiry) for valid tourist visa holders with IDP/accepted DL',
    keyRoadNotes: 'Carry original DL, passport, and IDP when renting. Automated Saher traffic cameras enforce speed, seatbelt, and mobile-phone laws nationwide.',
    officialAuthorityName: 'Saudi Ministry of Interior',
    officialAuthorityUrl: 'https://www.moi.gov.sa/',
  },
  {
    iso2: 'qa',
    countryName: 'Qatar',
    drivingSide: 'Right-Hand Traffic',
    convention: '1968 Vienna',
    idpRequired: 'Visitor DL Accepted (Short Stay)',
    touristValiditySummary: 'Approved home licenses typically valid briefly on visit visas; IDP extends coverage up to 6 months',
    keyRoadNotes: 'Carry valid passport, visa, home DL, and IDP for insurance compliance. Strict automated speed and red-light cameras across Doha.',
    officialAuthorityName: 'Ministry of Interior Qatar',
    officialAuthorityUrl: 'https://portal.moi.gov.qa/',
  },
  {
    iso2: 'om',
    countryName: 'Oman',
    drivingSide: 'Right-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Short-term visit visa holders with accepted home DL + valid IDP',
    keyRoadNotes: '4WD vehicles strongly advised for mountain routes such as Jebel Akhdar (police checkpoint enforces 4WD requirement). Strict radar speed checks on intercity highways.',
    officialAuthorityName: 'Royal Oman Police (Traffic)',
    officialAuthorityUrl: 'https://www.rop.gov.om/',
  },
  {
    iso2: 'lk',
    countryName: 'Sri Lanka',
    drivingSide: 'Left-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Requires local endorsement/recognition permit from DMT or AAC alongside IDP',
    keyRoadNotes: 'Visitors often need their IDP endorsed by the Automobile Association of Ceylon (AAC) or temporary permit from DMT before driving cars or tuk-tuks legally.',
    officialAuthorityName: 'Department of Motor Traffic (Sri Lanka)',
    officialAuthorityUrl: 'https://dmt.gov.lk/',
  },
  {
    iso2: 'mv',
    countryName: 'Maldives',
    drivingSide: 'Left-Hand Traffic',
    convention: 'Special Bilateral',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Temporary local driving permit required via Transport Ministry if driving outside resorts',
    keyRoadNotes: 'Most resort stays do not involve self-driving. Driving on Malé/Hulhumalé requires valid authorization; verify motorcycle/car rules before renting.',
    officialAuthorityName: 'Government of Maldives (Transport)',
    officialAuthorityUrl: 'https://www.gov.mv/',
  },
  {
    iso2: 'np',
    countryName: 'Nepal',
    drivingSide: 'Left-Hand Traffic',
    convention: 'Special Bilateral',
    idpRequired: 'Yes (Mandatory)',
    touristValiditySummary: 'Short-term driving requires valid IDP + home DL (verify current DoTM recognition)',
    keyRoadNotes: 'Narrow mountain highways and monsoon landslides require defensive driving. Carry helmet and proper motorcycle license endorsement if renting a two-wheeler.',
    officialAuthorityName: 'Department of Transport Management (Nepal)',
    officialAuthorityUrl: 'https://www.dotm.gov.np/',
  },
  {
    iso2: 'za',
    countryName: 'South Africa',
    drivingSide: 'Left-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Valid English photo license accepted for temporary tourist stays (IDP recommended)',
    keyRoadNotes: 'If home DL is not in English or lacks a photo/signature, carry a valid IDP. E-toll rules and long rural distances—avoid unlit rural driving after dark.',
    officialAuthorityName: 'South Africa Government (Driving Abroad)',
    officialAuthorityUrl: 'https://www.gov.za/services/driving-licence/foreign-driving-licence',
  },
  {
    iso2: 'tr',
    countryName: 'Türkiye',
    drivingSide: 'Right-Hand Traffic',
    convention: '1968 Vienna',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Up to 6 months on valid foreign license (with notarized Turkish translation or IDP)',
    keyRoadNotes: 'HGS automated toll tag required for motorways and Bosphorus bridges (usually fitted by rental companies). Watch strict urban radar zones.',
    officialAuthorityName: 'Türkiye e-Devlet (Government Services)',
    officialAuthorityUrl: 'https://www.turkiye.gov.tr/',
  },
  {
    iso2: 'ie',
    countryName: 'Ireland',
    drivingSide: 'Left-Hand Traffic',
    convention: '1949 Geneva',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Up to 12 months for visitors holding valid overseas driving licenses',
    keyRoadNotes: 'M50 Dublin barrier-free toll must be paid online by 8 PM the following day to avoid late fees. Narrow country hedgerow lanes require caution.',
    officialAuthorityName: 'National Driver Licence Service (NDLS Ireland)',
    officialAuthorityUrl: 'https://www.ndls.ie/',
  },
  {
    iso2: 'pt',
    countryName: 'Portugal',
    drivingSide: 'Right-Hand Traffic',
    convention: 'Both / Check State',
    idpRequired: 'Recommended / Translation',
    touristValiditySummary: 'Non-EU visitors: up to 185 days on valid foreign license (+ IDP if non-EU/non-Latin)',
    keyRoadNotes: 'Many motorways use electronic-only tolls (Via Verde transponder recommended through rental desk). Strict drink-driving limits and urban parking zones.',
    officialAuthorityName: 'IMT Portugal (Mobility & Transport)',
    officialAuthorityUrl: 'https://www.imt-ip.pt/',
  },
];

export function filterDrivingPermitRules(
  rules: ReadonlyArray<DrivingPermitRule>,
  query: string,
  filterKey: IdpFilterKey
): DrivingPermitRule[] {
  const q = query.trim().toLowerCase();
  return rules.filter((item) => {
    if (filterKey === 'left-hand' && item.drivingSide !== 'Left-Hand Traffic') {
      return false;
    }
    if (filterKey === 'right-hand' && item.drivingSide !== 'Right-Hand Traffic') {
      return false;
    }
    if (filterKey === 'strict-idp' && item.idpRequired !== 'Yes (Mandatory)') {
      return false;
    }
    if (!q) return true;
    return (
      item.countryName.toLowerCase().includes(q) ||
      item.iso2.toLowerCase().includes(q) ||
      item.convention.toLowerCase().includes(q) ||
      item.idpRequired.toLowerCase().includes(q) ||
      item.officialAuthorityName.toLowerCase().includes(q) ||
      item.keyRoadNotes.toLowerCase().includes(q)
    );
  });
}
