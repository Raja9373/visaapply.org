export type PetCountryRiskProfile =
  | 'Rabies-Free / Strict'
  | 'Listed / Low-Risk'
  | 'High-Risk / Unlisted Standard';

export type PetTiterRequirement = 'yes' | 'no' | 'conditional';

export interface PetImportCountryRule {
  iso2: string;
  countryName: string;
  region: string;
  riskProfile: PetCountryRiskProfile;
  microchipRequired: string;
  rabiesTiterRequired: PetTiterRequirement;
  rabiesTiterSummary: string;
  quarantineSummary: string;
  noRoutineQuarantine: boolean;
  officialAuthorityName: string;
  officialPortalUrl: string;
  notes: string;
}

export type AirlineCabinPolicy = 'Yes' | 'No' | 'Route-Dependent';

export interface AirlinePetPolicyEntry {
  airline: string;
  code: string;
  inCabinAllowed: AirlineCabinPolicy;
  cabinWeightLimit: string;
  cargoOption: string;
  officialPolicyUrl: string;
  notes: string;
}

/**
 * Static official pet import reference dataset for 27 major relocation destinations.
 * Every officialPortalUrl points to a primary government veterinary or agriculture authority.
 * Confirm final requirements directly with the authority before booking flights.
 */
export const PET_IMPORT_COUNTRY_RULES: ReadonlyArray<PetImportCountryRule> = [
  {
    iso2: 'gb',
    countryName: 'United Kingdom',
    region: 'Europe',
    riskProfile: 'Rabies-Free / Strict',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes from unlisted countries (3-month wait after blood draw); No from EU/listed countries',
    quarantineSummary: 'None if compliant (up to 4 months if non-compliant)',
    noRoutineQuarantine: true,
    officialAuthorityName: 'GOV.UK / DEFRA & APHA',
    officialPortalUrl: 'https://www.gov.uk/bring-pet-to-great-britain',
    notes: 'Dogs require tapeworm treatment 1–5 days before entry (except from select exempt countries). Commercial air arrivals must use approved cargo routes.',
  },
  {
    iso2: 'us',
    countryName: 'United States',
    region: 'North America',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit (required for dogs)',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Conditional: dogs from high-risk rabies countries must meet CDC vaccination/titer or Animal Care Facility rules',
    quarantineSummary: 'None if compliant (possible detention/return if incomplete)',
    noRoutineQuarantine: true,
    officialAuthorityName: 'CDC & USDA APHIS',
    officialPortalUrl: 'https://www.cdc.gov/importation/dogs/index.html',
    notes: 'All dogs require the CDC Dog Import Form and minimum age of 6 months. State-level rules and airline policies may add requirements.',
  },
  {
    iso2: 'ca',
    countryName: 'Canada',
    region: 'North America',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit (recommended / required by category)',
    rabiesTiterRequired: 'no',
    rabiesTiterSummary: 'Generally not required for personal pets; valid rabies vaccination certificate required for dogs/cats from non-exempt countries',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'Canadian Food Inspection Agency (CFIA)',
    officialPortalUrl: 'https://inspection.canada.ca/en/importing-food-plants-animals/pets',
    notes: 'Distinct rules apply for personal vs. commercial imports and puppies under 8 months. Check CFIA Automated Import Reference System (AIRS).',
  },
  {
    iso2: 'au',
    countryName: 'Australia',
    region: 'Oceania',
    riskProfile: 'Rabies-Free / Strict',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'yes',
    rabiesTiterSummary: 'Yes for Group 2/3 approved countries (RNATT ≥ 0.5 IU/mL with strict 180-day wait rules)',
    quarantineSummary: 'Minimum 10 days PEQ in Melbourne (longer if identity/ID checks vary)',
    noRoutineQuarantine: false,
    officialAuthorityName: 'Dept. of Agriculture, Fisheries and Forestry (DAFF)',
    officialPortalUrl: 'https://www.agriculture.gov.au/biosecurity-trade/cats-dogs',
    notes: 'Advance import permit mandatory. Direct import from non-approved countries is not permitted; prohibited breeds and hybrids banned.',
  },
  {
    iso2: 'nz',
    countryName: 'New Zealand',
    region: 'Oceania',
    riskProfile: 'Rabies-Free / Strict',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'yes',
    rabiesTiterSummary: 'Yes for Category 3 approved countries (RNATT required; timing tied to official Import Health Standard)',
    quarantineSummary: 'Minimum 10 days post-arrival quarantine at approved facility',
    noRoutineQuarantine: false,
    officialAuthorityName: 'Ministry for Primary Industries (MPI)',
    officialPortalUrl: 'https://www.mpi.govt.nz/bring-pet-to-nz/',
    notes: 'Import permit required prior to travel. Certain dog breeds (e.g., Pit Bull Terrier types, Dogo Argentino, Fila Brasileiro) are banned.',
  },
  {
    iso2: 'de',
    countryName: 'Germany',
    region: 'Europe',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes from unlisted third countries (3-month wait after draw); No from EU/listed countries',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'BMEL & European Commission',
    officialPortalUrl: 'https://food.ec.europa.eu/animals/movement-pets_en',
    notes: 'Follows EU Regulation 576/2013. Certain dog breeds classified as dangerous (e.g., Pit Bull, American Staffordshire) face import bans.',
  },
  {
    iso2: 'fr',
    countryName: 'France',
    region: 'Europe',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes from unlisted third countries (3-month wait after draw); No from EU/listed countries',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'European Commission (DG SANTE)',
    officialPortalUrl: 'https://food.ec.europa.eu/animals/movement-pets_en',
    notes: 'Category 1 attack dogs are prohibited from import; Category 2 guard dogs require muzzle, leash, and registration rules.',
  },
  {
    iso2: 'nl',
    countryName: 'Netherlands',
    region: 'Europe',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes from unlisted third countries (3-month wait after draw); No from EU/listed countries',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'NVWA & European Commission',
    officialPortalUrl: 'https://food.ec.europa.eu/animals/movement-pets_en',
    notes: 'Requires EU Animal Health Certificate for non-EU entries via designated Travelers Points of Entry (e.g., Amsterdam Schiphol).',
  },
  {
    iso2: 'es',
    countryName: 'Spain',
    region: 'Europe',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes from unlisted third countries (3-month wait after draw); No from EU/listed countries',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'MAPA Spain & European Commission',
    officialPortalUrl: 'https://food.ec.europa.eu/animals/movement-pets_en',
    notes: 'Owners of designated potentially dangerous dog breeds must obtain local municipal licensing and liability insurance after arrival.',
  },
  {
    iso2: 'it',
    countryName: 'Italy',
    region: 'Europe',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes from unlisted third countries (3-month wait after draw); No from EU/listed countries',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'Italian Ministry of Health / EU',
    officialPortalUrl: 'https://food.ec.europa.eu/animals/movement-pets_en',
    notes: 'Standard EU 5-pet limit applies for non-commercial movement unless attending registered competitions or exhibitions.',
  },
  {
    iso2: 'ie',
    countryName: 'Ireland',
    region: 'Europe',
    riskProfile: 'Rabies-Free / Strict',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes from unlisted third countries (3-month wait after draw); No from EU/listed countries',
    quarantineSummary: 'None if compliant (quarantine/refusal if non-compliant)',
    noRoutineQuarantine: true,
    officialAuthorityName: 'Dept. of Agriculture, Food and the Marine (DAFM)',
    officialPortalUrl: 'https://www.gov.ie/en/service/pet-travel/',
    notes: 'Dogs require Echinococcus tapeworm treatment 24–120 hours before arrival (exempt from select countries). Advance compliance notice applies.',
  },
  {
    iso2: 'pt',
    countryName: 'Portugal',
    region: 'Europe',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes from unlisted third countries (3-month wait after draw); No from EU/listed countries',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'DGAV Portugal & European Commission',
    officialPortalUrl: 'https://food.ec.europa.eu/animals/movement-pets_en',
    notes: 'Restricted dog breeds require registration, proof of insurance, and owner compliance under Portuguese law; advance arrival notice to DGAV applies.',
  },
  {
    iso2: 'se',
    countryName: 'Sweden',
    region: 'Europe',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes from unlisted third countries (3-month wait after draw); No from EU/listed countries',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'Swedish Board of Agriculture (Jordbruksverket)',
    officialPortalUrl: 'https://jordbruksverket.se/languages/english/swedish-board-of-agriculture/animals/pets---trade-and-travel',
    notes: 'Must enter through an approved Customs point of entry when arriving from outside the EU. Advance notification required at border.',
  },
  {
    iso2: 'ch',
    countryName: 'Switzerland',
    region: 'Europe',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes from unlisted high-risk countries (3-month wait after draw); No from EU/listed countries',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'Federal Food Safety and Veterinary Office (FSVO)',
    officialPortalUrl: 'https://www.blv.admin.ch/blv/en/home/tiere/reisen-mit-heimtieren.html',
    notes: 'Aligns closely with EU pet travel rules. Import of dogs with cropped ears or docked tails is generally prohibited.',
  },
  {
    iso2: 'ae',
    countryName: 'United Arab Emirates',
    region: 'Middle East',
    riskProfile: 'High-Risk / Unlisted Standard',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'yes',
    rabiesTiterSummary: 'Yes — RNATT required from high-risk countries (typically valid ≥ 21 days to 12 months before import per MOCCAE rules)',
    quarantineSummary: 'None if compliant (import permit mandatory)',
    noRoutineQuarantine: true,
    officialAuthorityName: 'UAE MOCCAE',
    officialPortalUrl: 'https://www.moccae.gov.ae/en/services/export-import-services/import-permit-pets.aspx',
    notes: 'Advance MOCCAE import permit required (valid 30 days). Several dog breeds are prohibited. Pets generally arrive as manifest cargo.',
  },
  {
    iso2: 'sg',
    countryName: 'Singapore',
    region: 'Asia',
    riskProfile: 'Rabies-Free / Strict',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes for Schedule B/C countries (RNATT + waiting period); No for Schedule A rabies-free countries',
    quarantineSummary: '0 days (Schedule A) up to 10–30 days depending on country schedule & serology timing',
    noRoutineQuarantine: false,
    officialAuthorityName: 'NParks Animal & Veterinary Service (AVS)',
    officialPortalUrl: 'https://www.nparks.gov.sg/avs/pets/bringing-animals-into-singapore-and-exporting',
    notes: 'Import licence and Changi Animal & Plant Quarantine inspection booking mandatory. Certain breeds restricted or barred in HDB flats.',
  },
  {
    iso2: 'jp',
    countryName: 'Japan',
    region: 'Asia',
    riskProfile: 'Rabies-Free / Strict',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'yes',
    rabiesTiterSummary: 'Yes from non-designated regions — 2 rabies vaccines, RNATT ≥ 0.5 IU/mL, and 180-day wait after blood draw',
    quarantineSummary: 'Under 12 hours if fully compliant; up to 180 days if incomplete',
    noRoutineQuarantine: true,
    officialAuthorityName: 'MAFF Animal Quarantine Service (AQS)',
    officialPortalUrl: 'https://www.maff.go.jp/aqs/english/animal/dog/import-other.html',
    notes: 'Advance notification to AQS at least 40 days before arrival is strictly enforced. Titer validity expires 2 years after blood draw.',
  },
  {
    iso2: 'kr',
    countryName: 'South Korea',
    region: 'Asia',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Yes for non-rabies-free countries (RNATT ≥ 0.5 IU/mL; sample typically 30 days to 24 months before arrival)',
    quarantineSummary: 'Same-day release if compliant; quarantine if titer/docs missing',
    noRoutineQuarantine: true,
    officialAuthorityName: 'Animal and Plant Quarantine Agency (APQA)',
    officialPortalUrl: 'https://www.qia.go.kr/english/html/Animal_livestock/02AnimalLivestock_007-1.jsp',
    notes: 'Official veterinary health certificate issued within 10 days of departure required. Check APQA rabies-free country list.',
  },
  {
    iso2: 'my',
    countryName: 'Malaysia',
    region: 'Asia',
    riskProfile: 'High-Risk / Unlisted Standard',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Required for designated non-exempt countries; verify current DVS Malaysia protocol by origin',
    quarantineSummary: 'None for select exempt origins; minimum 7 days quarantine for most countries',
    noRoutineQuarantine: false,
    officialAuthorityName: 'Dept. of Veterinary Services (DVS) Malaysia',
    officialPortalUrl: 'https://www.dvs.gov.my/',
    notes: 'Advance DVS import permit mandatory. Several dog breeds (e.g., Pit Bull, Akita, Rottweiler restrictions) are banned or strictly controlled.',
  },
  {
    iso2: 'th',
    countryName: 'Thailand',
    region: 'Asia',
    riskProfile: 'High-Risk / Unlisted Standard',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'no',
    rabiesTiterSummary: 'Typically no RNATT required for standard entry; valid rabies vaccination ≥ 21 days prior required',
    quarantineSummary: 'None if compliant (import permit & inspection at airport)',
    noRoutineQuarantine: true,
    officialAuthorityName: 'Dept. of Livestock Development (DLD)',
    officialPortalUrl: 'https://en.dld.go.th/',
    notes: 'Email DLD Animal Quarantine Station for import permit prior to travel (typically 7–60 days before arrival). Pit Bull and American Staffordshire banned.',
  },
  {
    iso2: 'hk',
    countryName: 'Hong Kong',
    region: 'Asia',
    riskProfile: 'Rabies-Free / Strict',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Group III origins require strict rabies vaccination, quarantine booking, and permit rules; verify AFCD group status',
    quarantineSummary: '0 days (Group I/II) or minimum 4 months quarantine (Group III origins)',
    noRoutineQuarantine: false,
    officialAuthorityName: 'Agriculture, Fisheries and Conservation Dept. (AFCD)',
    officialPortalUrl: 'https://www.afcd.gov.hk/english/quarantine/qua_ie/qua_ie_ipab/qua_ie_ipab_idc/qua_ie_ipab_idc.html',
    notes: 'Special Permit must be obtained in advance. Fighting dogs (Pit Bull, Japanese Tosa, Dogo Argentino, Fila Brasileiro) are prohibited.',
  },
  {
    iso2: 'tw',
    countryName: 'Taiwan',
    region: 'Asia',
    riskProfile: 'Rabies-Free / Strict',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'yes',
    rabiesTiterSummary: 'Yes from rabies-endemic countries (RNATT ≥ 0.5 IU/mL drawn 90 days to 1 year before arrival)',
    quarantineSummary: 'None from rabies-free origins; minimum 7 days post-entry quarantine from rabies-endemic origins',
    noRoutineQuarantine: false,
    officialAuthorityName: 'APHIA Taiwan',
    officialPortalUrl: 'https://www.aphia.gov.tw/en/',
    notes: 'Advance import permit required at least 20 days prior to arrival. Strict flight routing and transit rules apply.',
  },
  {
    iso2: 'sa',
    countryName: 'Saudi Arabia',
    region: 'Middle East',
    riskProfile: 'High-Risk / Unlisted Standard',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Verify current MEWA/Naama import permit conditions for origin country (titer increasingly requested for unlisted origins)',
    quarantineSummary: 'None if compliant (subject to port veterinary inspection)',
    noRoutineQuarantine: true,
    officialAuthorityName: 'MEWA Saudi Arabia',
    officialPortalUrl: 'https://www.mewa.gov.sa/en/Pages/default.aspx',
    notes: 'Advance import permit through MEWA portal required. Restrictions apply to aggressive/guard dog breeds.',
  },
  {
    iso2: 'qa',
    countryName: 'Qatar',
    region: 'Middle East',
    riskProfile: 'High-Risk / Unlisted Standard',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'yes',
    rabiesTiterSummary: 'Yes — RNATT ≥ 0.5 IU/mL commonly required (drawn after rabies vaccination per Ministry rules)',
    quarantineSummary: 'None if compliant (permit inspection on arrival)',
    noRoutineQuarantine: true,
    officialAuthorityName: 'Ministry of Municipality (Animal Resources Dept.)',
    officialPortalUrl: 'https://www.mme.gov.qa/webcenter/portal/MM',
    notes: 'Advance import permit mandatory before shipping. Multiple banned dog breeds apply; airlines often require manifest cargo entry.',
  },
  {
    iso2: 'za',
    countryName: 'South Africa',
    region: 'Africa',
    riskProfile: 'High-Risk / Unlisted Standard',
    microchipRequired: 'ISO 11784/11785 15-digit',
    rabiesTiterRequired: 'conditional',
    rabiesTiterSummary: 'Generally required for specified high-risk tests/disease screenings (dogs also require blood tests for Brucella, Leishmania, etc.)',
    quarantineSummary: '0–14 days depending on origin country and whether dogs meet pre-export test criteria',
    noRoutineQuarantine: false,
    officialAuthorityName: 'Dept. of Agriculture (DALRRD)',
    officialPortalUrl: 'https://www.dalrrd.gov.za/',
    notes: 'Advance veterinary import permit mandatory (allow 6–8 weeks). Pets must arrive as manifest cargo on approved ports.',
  },
  {
    iso2: 'br',
    countryName: 'Brazil',
    region: 'South America',
    riskProfile: 'High-Risk / Unlisted Standard',
    microchipRequired: 'ISO 11784/11785 15-digit (recommended / required for certain routes)',
    rabiesTiterRequired: 'no',
    rabiesTiterSummary: 'No RNATT generally required; valid rabies vaccination ≥ 30 days prior (for primary) plus CVI certificate',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'Ministry of Agriculture and Livestock (MAPA / VIGIAGRO)',
    officialPortalUrl: 'https://www.gov.br/agricultura/pt-br',
    notes: 'International Veterinary Certificate (CVI) endorsed by exporting country authority required. Check transit country rules carefully.',
  },
  {
    iso2: 'mx',
    countryName: 'Mexico',
    region: 'North America',
    riskProfile: 'Listed / Low-Risk',
    microchipRequired: 'Not strictly mandated by SENASICA (strongly recommended)',
    rabiesTiterRequired: 'no',
    rabiesTiterSummary: 'No RNATT required; valid health certificate (check current US/Canada exemptions) and internal/external parasite treatment',
    quarantineSummary: 'None if compliant',
    noRoutineQuarantine: true,
    officialAuthorityName: 'SENASICA Mexico',
    officialPortalUrl: 'https://www.gob.mx/senasica',
    notes: 'OISA inspection upon arrival required. Confirm current health certificate exemptions if arriving directly from the US or Canada.',
  },
];

/**
 * 15 major international carriers with official pet policy URLs.
 * Policies vary sharply by aircraft type, route, season, and breed — verify directly with the airline before booking.
 */
export const AIRLINE_PET_POLICIES: ReadonlyArray<AirlinePetPolicyEntry> = [
  {
    airline: 'Lufthansa',
    code: 'LH',
    inCabinAllowed: 'Yes',
    cabinWeightLimit: '8 kg (17.6 lb) incl. carrier',
    cargoOption: 'Excess baggage (AVIH) & Lufthansa Cargo',
    officialPolicyUrl: 'https://www.lufthansa.com/de/en/travelling-with-animals',
    notes: 'Small dogs/cats in soft carrier (max 55×40×23 cm). Snub-nosed breed limits in hold; advance booking required.',
  },
  {
    airline: 'KLM',
    code: 'KL',
    inCabinAllowed: 'Route-Dependent',
    cabinWeightLimit: '8 kg (17.6 lb) incl. carrier',
    cargoOption: 'Hold (AVIH) & KLM Cargo',
    officialPolicyUrl: 'https://www.klm.com/information/pets',
    notes: 'Cabin pets allowed on most Economy/Europe Business routes (not intercontinental Business). Brachycephalic breeds restricted from hold.',
  },
  {
    airline: 'Air France',
    code: 'AF',
    inCabinAllowed: 'Route-Dependent',
    cabinWeightLimit: '8 kg (17.6 lb) incl. carrier',
    cargoOption: 'Hold (AVIH) & Air France Cargo',
    officialPolicyUrl: 'https://wwws.airfrance.us/information/passagers/voyager-avec-son-animal',
    notes: 'Cabin travel permitted on eligible cabins/routes; snub-nosed dogs and cats barred from hold transport.',
  },
  {
    airline: 'British Airways',
    code: 'BA',
    inCabinAllowed: 'No',
    cabinWeightLimit: 'Not permitted (service dogs only)',
    cargoOption: 'Manifest cargo via IAG Cargo (PetAir UK)',
    officialPolicyUrl: 'https://www.britishairways.com/content/information/travel-assistance/travelling-with-pets',
    notes: 'No pet-in-cabin service for non-assistance animals; all UK arrivals enter strictly as manifest cargo through approved brokers.',
  },
  {
    airline: 'Emirates',
    code: 'EK',
    inCabinAllowed: 'No',
    cabinWeightLimit: 'Not permitted (falcons/service dogs exceptions)',
    cargoOption: 'Manifest cargo via Emirates SkyCargo',
    officialPolicyUrl: 'https://www.emirates.com/english/before-you-fly/travel/special-requests/pets/',
    notes: 'Dogs and cats are not allowed in the cabin or checked baggage; must travel as manifest cargo subject to UAE MOCCAE permits.',
  },
  {
    airline: 'Qatar Airways',
    code: 'QR',
    inCabinAllowed: 'No',
    cabinWeightLimit: 'Not permitted (service dogs/falcons exceptions)',
    cargoOption: 'Checked hold (select routes) & Qatar Airways Cargo',
    officialPolicyUrl: 'https://www.qatarairways.com/en/baggage/animals.html',
    notes: 'Advance notice mandatory; brachycephalic breeds and extreme seasonal temperatures face embargo restrictions.',
  },
  {
    airline: 'Singapore Airlines',
    code: 'SQ',
    inCabinAllowed: 'No',
    cabinWeightLimit: 'Not permitted (assistance dogs only)',
    cargoOption: 'Checked hold (select routes) & SIA Cargo',
    officialPolicyUrl: 'https://www.singaporeair.com/en_UK/sg/travel-info/special-assistance/travelling-with-pets/',
    notes: 'Pets prohibited in cabin. Brachycephalic breeds and certain dog breeds restricted; confirm Singapore AVS import licence first.',
  },
  {
    airline: 'Air India',
    code: 'AI',
    inCabinAllowed: 'Route-Dependent',
    cabinWeightLimit: '5 kg (domestic/select) or verify current intl.',
    cargoOption: 'Checked hold / Air India Cargo (route-dependent)',
    officialPolicyUrl: 'https://www.airindia.com/in/en/travel-information/baggage-guidelines/pets.html',
    notes: 'Subject to captain approval, aircraft type, and origin/destination import clearance. Brachycephalic breeds restricted.',
  },
  {
    airline: 'Delta Air Lines',
    code: 'DL',
    inCabinAllowed: 'Route-Dependent',
    cabinWeightLimit: 'No fixed weight (must fit comfortably in carrier)',
    cargoOption: 'Delta Cargo (separate booking)',
    officialPolicyUrl: 'https://www.delta.com/us/en/pet-travel/overview',
    notes: 'Small pets allowed in cabin on eligible routes (not UK, Australia, Hawaii, etc.). Snub-nosed restrictions apply in cargo.',
  },
  {
    airline: 'United Airlines',
    code: 'UA',
    inCabinAllowed: 'Route-Dependent',
    cabinWeightLimit: 'No fixed weight (must fit under seat)',
    cargoOption: 'Restricted / Military exceptions only (verify PetSafe)',
    officialPolicyUrl: 'https://www.united.com/en/us/fly/travel/traveling-with-pets.html',
    notes: 'In-cabin allowed on most US and select international routes; barred to UK, Australia, Ireland, and other strict destinations.',
  },
  {
    airline: 'American Airlines',
    code: 'AA',
    inCabinAllowed: 'Route-Dependent',
    cabinWeightLimit: 'Approx. 9 kg / 20 lb combined guideline',
    cargoOption: 'American Airlines Cargo (select routes/military)',
    officialPolicyUrl: 'https://www.aa.com/i18n/travel-info/special-assistance/pets.jsp',
    notes: 'Cabin pets allowed on eligible short/mid-haul routes; excluded on transatlantic/transpacific Flagship cabins & UK/AU routes.',
  },
  {
    airline: 'Air Canada',
    code: 'AC',
    inCabinAllowed: 'Route-Dependent',
    cabinWeightLimit: 'Must fit comfortably in approved carrier under seat',
    cargoOption: 'Checked hold & AC Animals Cargo',
    officialPolicyUrl: 'https://www.aircanada.com/ca/en/aco/home/plan/special-assistance/pets.html',
    notes: 'Seasonal hold embargoes apply in extreme winter/summer temps. Cabin pets restricted on select international aircraft/cabins.',
  },
  {
    airline: 'Qantas',
    code: 'QF',
    inCabinAllowed: 'No',
    cabinWeightLimit: 'Not permitted (service dogs only)',
    cargoOption: 'Manifest cargo via Qantas Freight (approved shipper)',
    officialPolicyUrl: 'https://www.qantas.com/au/en/travel-info/specific-needs/travelling-with-pets.html',
    notes: 'International arrivals to Australia require DAFF import permit, approved pet transport agent, and Melbourne PEQ booking.',
  },
  {
    airline: 'Turkish Airlines',
    code: 'TK',
    inCabinAllowed: 'Yes',
    cabinWeightLimit: '8 kg (17.6 lb) incl. carrier',
    cargoOption: 'Hold (AVIH) & Turkish Cargo',
    officialPolicyUrl: 'https://www.turkishairlines.com/en-int/any-questions/traveling-with-pets/',
    notes: 'Cabin carrier max 23×30×40 cm. Certain fighting breeds barred; brachycephalic breeds restricted in hold.',
  },
  {
    airline: 'Etihad Airways',
    code: 'EY',
    inCabinAllowed: 'Route-Dependent',
    cabinWeightLimit: '8 kg (17.6 lb) incl. carrier',
    cargoOption: 'Etihad Cargo (SkyStables / live animal service)',
    officialPolicyUrl: 'https://www.etihad.com/en/fly-etihad/baggage/pets',
    notes: 'Cabin pets allowed on select eligible routes with advance booking (not to UK, Australia, etc.). Confirm UAE MOCCAE rules.',
  },
];

export type PetCountryFilterKey =
  | 'all'
  | 'no_quarantine'
  | 'titer_required'
  | 'strict_rabies_free';

export function filterPetCountryRules(
  rules: ReadonlyArray<PetImportCountryRule>,
  searchQuery: string,
  filterKey: PetCountryFilterKey
): PetImportCountryRule[] {
  const q = searchQuery.trim().toLowerCase();
  return rules.filter((rule) => {
    if (filterKey === 'no_quarantine' && !rule.noRoutineQuarantine) return false;
    if (filterKey === 'titer_required' && rule.rabiesTiterRequired === 'no') return false;
    if (filterKey === 'strict_rabies_free' && rule.riskProfile !== 'Rabies-Free / Strict') return false;

    if (!q) return true;
    return (
      rule.countryName.toLowerCase().includes(q) ||
      rule.iso2.toLowerCase().includes(q) ||
      rule.region.toLowerCase().includes(q) ||
      rule.officialAuthorityName.toLowerCase().includes(q)
    );
  });
}

export type AirlineCabinFilterKey = 'all' | 'Yes' | 'Route-Dependent' | 'No';

export function filterAirlinePetPolicies(
  policies: ReadonlyArray<AirlinePetPolicyEntry>,
  searchQuery: string,
  cabinFilter: AirlineCabinFilterKey
): AirlinePetPolicyEntry[] {
  const q = searchQuery.trim().toLowerCase();
  return policies.filter((entry) => {
    if (cabinFilter !== 'all' && entry.inCabinAllowed !== cabinFilter) return false;
    if (!q) return true;
    return (
      entry.airline.toLowerCase().includes(q) ||
      entry.code.toLowerCase().includes(q) ||
      entry.notes.toLowerCase().includes(q)
    );
  });
}

const PET_IMPORT_RULES_BY_ISO2 = new Map<string, PetImportCountryRule>(
  PET_IMPORT_COUNTRY_RULES.map((rule) => [rule.iso2.toLowerCase(), rule])
);

export function getPetImportRuleByIso2(iso2?: string): PetImportCountryRule | undefined {
  if (!iso2) return undefined;
  return PET_IMPORT_RULES_BY_ISO2.get(iso2.trim().toLowerCase());
}
