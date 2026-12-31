export const CUSTOMS_DUTY_ROUTE_PATH = '/customs-duty-guide';

export const CUSTOMS_DUTY_TITLE =
  'Customs & Duty-Free Baggage Allowance Guide 2026 | VisaApply';

export const CUSTOMS_DUTY_DESCRIPTION =
  'Compare duty-free allowances for alcohol, tobacco, cash declaration limits, and tourist baggage rules across 25+ countries with official customs authority links.';

export const CUSTOMS_DUTY_CANONICAL_URL = `https://www.visaapply.org${CUSTOMS_DUTY_ROUTE_PATH}`;

export const CUSTOMS_DUTY_BREADCRUMB_NAME = 'Customs & Duty-Free Guide';

export const CUSTOMS_DUTY_H1 =
  'Customs & Tourist Baggage Duty-Free Allowance Guide (2026)';

export const CUSTOMS_DUTY_QUICK_ANSWER =
  "Customs and duty-free baggage rules set limits on alcohol, tobacco, gifts, electronics, and cash you may bring across a border without paying duties or filing declarations. Allowances depend on traveler age, length of stay, origin country, and current customs notices. Always verify updated statutory limits and restricted items on the destination's official customs authority portal before departure.";

export const CUSTOMS_DUTY_FAQ_HEADING =
  'Frequently Asked Questions — Customs & Tourist Baggage Rules';

export interface CustomsDutyFaqItem {
  question: string;
  answer: string;
}

export const CUSTOMS_DUTY_FAQS: ReadonlyArray<CustomsDutyFaqItem> = [
  {
    question: 'When must travelers declare cash or monetary instruments at customs?',
    answer:
      'Most major destinations require a mandatory customs declaration when carrying cash, traveler’s checks, or bearer-negotiable instruments equivalent to or exceeding $10,000 USD, €10,000, AUD 10,000, NZD 10,000, or SGD 20,000 (or local equivalents such as AED 60,000 in the UAE). Declaring cash above the threshold is generally free and lawful, whereas failing to declare can trigger seizure or penalties.',
  },
  {
    question: 'Which items are most frequently restricted or banned in tourist baggage?',
    answer:
      'E-cigarettes and vaping products are strictly banned or tightly regulated in destinations such as Singapore, Thailand, India, Qatar, and Australia. Fresh food, meat, dairy, seeds, and wood products face strict biosecurity fines in Australia, New Zealand, Japan, and the United States. Prescription medicines—especially controlled painkillers, sedatives, or stimulants—often require an original prescription, doctor’s letter, or prior import permit.',
  },
  {
    question: 'How do I verify the latest duty-free allowance before my flight?',
    answer:
      'Duty-free concessions change by traveler age, citizenship/residency status, departure point (such as EU intra-bloc versus non-EU arrivals), and length of trip. Always check the official sovereign customs authority linked on each country card below—such as CBIC (India), CBP (USA), GOV.UK (UK), CBSA (Canada), ABF (Australia), Singapore Customs, or Japan Customs—before purchasing duty-free goods or packing valuables.',
  },
];

export type CustomsFilterTag =
  | 'strict-biosecurity'
  | 'strict-vape-tobacco'
  | 'shopping-hub';

export type CustomsFilterKey = 'all' | CustomsFilterTag;

export interface CustomsDutyRule {
  iso2: string;
  countryName: string;
  alcoholAllowance: string;
  tobaccoAllowance: string;
  cashDeclarationThreshold: string;
  generalDutyFreeLimit: string;
  restrictedNotes: string;
  officialCustomsAuthority: string;
  officialCustomsUrl: string;
  tags: ReadonlyArray<CustomsFilterTag>;
}

/**
 * Factual, zero-fabrication dataset covering 30 top international travel destinations.
 * Typical adult visitor allowances shown; travelers must verify age, origin, and residency rules
 * directly on the linked official HTTPS customs portal before travel.
 */
export const CUSTOMS_DUTY_RULES: ReadonlyArray<CustomsDutyRule> = [
  {
    iso2: 'in',
    countryName: 'India',
    alcoholAllowance: 'Up to 2 L of alcohol or wine (adult travelers)',
    tobaccoAllowance: '100 cigarettes, 25 cigars, or 125 g tobacco',
    cashDeclarationThreshold: '$5,000 USD in currency notes ($10,000 USD total incl. TC/monetary instruments); INR 25,000 cash limit',
    generalDutyFreeLimit: '₹50,000 INR general goods for eligible returning residents/tourists (lower rules for certain origins; 1 personal laptop duty-free for 18+)',
    restrictedNotes: 'E-cigarettes/vapes banned; gold jewelry allowances apply only to eligible Indian residents returning after 1+ year abroad; satellite phones & drones strictly restricted.',
    officialCustomsAuthority: 'CBIC (Indian Customs)',
    officialCustomsUrl: 'https://www.cbic.gov.in/',
    tags: ['strict-vape-tobacco', 'shopping-hub'],
  },
  {
    iso2: 'us',
    countryName: 'United States',
    alcoholAllowance: '1 L of alcoholic beverages (21+ years; state laws may apply)',
    tobaccoAllowance: '200 cigarettes or 100 cigars (non-Cuban; 21+ years)',
    cashDeclarationThreshold: '$10,000 USD (or foreign equivalent) per individual/family traveling together',
    generalDutyFreeLimit: 'Non-residents: $100 USD in gifts; returning residents: typically $800 USD (48+ hrs abroad)',
    restrictedNotes: 'Strict USDA rules on fresh fruit, meat, pork, soil, and plants. Prescription meds must be in original labeled containers for personal use.',
    officialCustomsAuthority: 'U.S. Customs & Border Protection (CBP)',
    officialCustomsUrl: 'https://www.cbp.gov/travel/international-visitors/know-before-you-go',
    tags: ['strict-biosecurity', 'shopping-hub'],
  },
  {
    iso2: 'gb',
    countryName: 'United Kingdom',
    alcoholAllowance: '42 L beer + 18 L still wine + 4 L spirits (or 9 L fortified/sparkling wine)',
    tobaccoAllowance: '200 cigarettes, 100 cigarillos, 50 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '£10,000 GBP (or foreign equivalent) for Great Britain',
    generalDutyFreeLimit: '£390 GBP for other goods (£270 GBP if arriving by private plane or boat)',
    restrictedNotes: 'No meat or dairy from non-exempt countries; weapons, pepper spray, and certain controlled drugs are prohibited without Home Office licence.',
    officialCustomsAuthority: 'HM Revenue & Customs / GOV.UK',
    officialCustomsUrl: 'https://www.gov.uk/bringing-goods-into-uk-personal-use',
    tags: ['strict-biosecurity', 'shopping-hub'],
  },
  {
    iso2: 'ca',
    countryName: 'Canada',
    alcoholAllowance: '1.5 L wine, 1.14 L liquor, or 24 × 355 mL cans/bottles of beer',
    tobaccoAllowance: '200 cigarettes, 50 cigars, and 200 g manufactured tobacco',
    cashDeclarationThreshold: 'CAD $10,000 (or equivalent in foreign currency)',
    generalDutyFreeLimit: 'Visitors: personal effects + CAD $60 per gift; returning residents: CAD $200–$800 depending on trip length',
    restrictedNotes: 'Strict CFIA food, meat, wood, and plant inspection. Crossing with cannabis (including CBD) is illegal without Health Canada authorisation.',
    officialCustomsAuthority: 'Canada Border Services Agency (CBSA)',
    officialCustomsUrl: 'https://www.cbsa-asfc.gc.ca/travel-voyage/ivc-rnc-eng.html',
    tags: ['strict-biosecurity'],
  },
  {
    iso2: 'au',
    countryName: 'Australia',
    alcoholAllowance: '2.25 L of alcoholic beverages (18+ years)',
    tobaccoAllowance: '25 cigarettes (or 25 g tobacco products) plus one open packet',
    cashDeclarationThreshold: 'AUD $10,000 (or foreign currency equivalent)',
    generalDutyFreeLimit: 'AUD $900 per adult (AUD $450 for under 18) for new goods/gifts',
    restrictedNotes: 'World-leading strict biosecurity: declare all food, seeds, wooden items, and outdoor gear. Disposable vapes banned for personal import without permit; strict tobacco limit.',
    officialCustomsAuthority: 'Australian Border Force (ABF)',
    officialCustomsUrl: 'https://www.abf.gov.au/entering-and-leaving-australia/can-you-bring-it-in',
    tags: ['strict-biosecurity', 'strict-vape-tobacco'],
  },
  {
    iso2: 'nz',
    countryName: 'New Zealand',
    alcoholAllowance: '4.5 L wine or beer + 3 bottles (max 1.125 L each) spirits/liqueur',
    tobaccoAllowance: '50 cigarettes or 50 g cigars/tobacco products',
    cashDeclarationThreshold: 'NZD $10,000 (or foreign equivalent)',
    generalDutyFreeLimit: 'NZD $700 for gifts/other goods purchased overseas',
    restrictedNotes: 'Extremely strict MPI biosecurity on food, honey, plant matter, shells, and muddy hiking boots—hefty on-the-spot fines for undeclared items.',
    officialCustomsAuthority: 'New Zealand Customs Service',
    officialCustomsUrl: 'https://www.customs.govt.nz/personal/duty-and-gst/whats-my-duty-free-allowance/',
    tags: ['strict-biosecurity', 'strict-vape-tobacco'],
  },
  {
    iso2: 'ae',
    countryName: 'United Arab Emirates',
    alcoholAllowance: 'Up to 4 L alcohol or 2 cartons (24 cans, ≤355 mL) beer (non-Muslim adults 18+/21+ depending on emirate)',
    tobaccoAllowance: '200 cigarettes (varies by emirate; Dubai often 400 cigarettes), 50 cigars, or 500 g tobacco',
    cashDeclarationThreshold: 'AED 60,000 (or foreign equivalent)',
    generalDutyFreeLimit: 'Gifts up to AED 3,000 (personal luggage exempted per Federal Customs rules)',
    restrictedNotes: 'Zero-tolerance narcotics laws including poppy seeds & trace THC; certain codeine/tramadol meds require prior MoHAP approval. Drones require GCAA registration.',
    officialCustomsAuthority: 'UAE Federal Authority (ICP / Customs)',
    officialCustomsUrl: 'https://icp.gov.ae/en/',
    tags: ['shopping-hub'],
  },
  {
    iso2: 'sg',
    countryName: 'Singapore',
    alcoholAllowance: '1 L spirits + 1 L wine (or 1 L beer) if arriving outside Malaysia and 48+ hrs abroad (18+)',
    tobaccoAllowance: 'NO duty-free tobacco concession — all cigarettes/tobacco must be declared & taxed',
    cashDeclarationThreshold: 'SGD $20,000 (or foreign equivalent)',
    generalDutyFreeLimit: 'GST relief: SGD $500 (48+ hrs abroad) or SGD $100 (<48 hrs abroad)',
    restrictedNotes: 'Vapes/e-cigarettes, chewing gum, firecrackers, and controlled drugs strictly banned with severe penalties. Check HSA before bringing prescription meds.',
    officialCustomsAuthority: 'Singapore Customs',
    officialCustomsUrl: 'https://www.customs.gov.sg/individuals/going-through-customs/arrival/duty-free-concession-and-gst-relief/',
    tags: ['strict-biosecurity', 'strict-vape-tobacco', 'shopping-hub'],
  },
  {
    iso2: 'th',
    countryName: 'Thailand',
    alcoholAllowance: '1 L of wine or spirits (20+ years)',
    tobaccoAllowance: '200 cigarettes or 250 g cigars/tobacco (strictly per person; no pooling bags)',
    cashDeclarationThreshold: '$20,000 USD (or foreign equivalent; THB 50,000 cash limit outbound)',
    generalDutyFreeLimit: 'THB 20,000 in personal effects/gifts (excluding restricted items)',
    restrictedNotes: 'E-cigarettes/vapes are strictly illegal (possession risks heavy fines or confiscation). Drones require NBTC/CAAT registration before flying.',
    officialCustomsAuthority: 'Thai Customs Department',
    officialCustomsUrl: 'https://www.customs.go.th/',
    tags: ['strict-vape-tobacco', 'shopping-hub'],
  },
  {
    iso2: 'jp',
    countryName: 'Japan',
    alcoholAllowance: '3 bottles (~760 mL each) of alcohol (20+ years)',
    tobaccoAllowance: '200 cigarettes, 50 cigars, or 250 g tobacco (mixed limits apply)',
    cashDeclarationThreshold: '¥1,000,000 JPY (or foreign equivalent)',
    generalDutyFreeLimit: '¥200,000 JPY total market value for other items (¥10,000 per-item threshold rule)',
    restrictedNotes: 'Strict animal/plant quarantine against meat, sausages, fruit, and soil. Certain OTC cold/allergy meds (pseudoephedrine, codeine) and Adderall are prohibited or require Yunyu Kakunin-sho.',
    officialCustomsAuthority: 'Japan Customs',
    officialCustomsUrl: 'https://www.customs.go.jp/english/summary/passenger.htm',
    tags: ['strict-biosecurity', 'shopping-hub'],
  },
  {
    iso2: 'kr',
    countryName: 'South Korea',
    alcoholAllowance: '2 bottles (total ≤ 2 L, combined value ≤ $400 USD)',
    tobaccoAllowance: '200 cigarettes, 50 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '$10,000 USD (or foreign equivalent)',
    generalDutyFreeLimit: '$800 USD general goods allowance (plus 100 mL perfume)',
    restrictedNotes: 'Strict quarantine bans on fresh meat, jerky, and fruit. Certain narcotics/ADHD/sleep medications require advance MFDS approval.',
    officialCustomsAuthority: 'Korea Customs Service',
    officialCustomsUrl: 'https://www.customs.go.kr/english/main.do',
    tags: ['strict-biosecurity', 'shopping-hub'],
  },
  {
    iso2: 'my',
    countryName: 'Malaysia',
    alcoholAllowance: '1 L of wine, spirits, or malt liquor (72+ hrs abroad; Langkawi/Labuan exceptions apply)',
    tobaccoAllowance: 'NO duty-free tobacco concession — cigarettes & tobacco are taxable on arrival',
    cashDeclarationThreshold: '$10,000 USD (or foreign equivalent)',
    generalDutyFreeLimit: 'RM 1,000 for souvenirs/gifts (excludes prohibited & dutiable items)',
    restrictedNotes: 'Severe penalties for narcotics trafficking. Check Ministry of Health import guidelines for psychotropic medications and drones (CAAM rules).',
    officialCustomsAuthority: 'Royal Malaysian Customs Department',
    officialCustomsUrl: 'https://www.customs.gov.my/',
    tags: ['strict-vape-tobacco'],
  },
  {
    iso2: 'id',
    countryName: 'Indonesia',
    alcoholAllowance: '1 L of alcoholic beverages (21+ years; excess destroyed)',
    tobaccoAllowance: '200 cigarettes, 25 cigars, or 100 g sliced tobacco',
    cashDeclarationThreshold: 'IDR 100,000,000 (or foreign currency equivalent)',
    generalDutyFreeLimit: '$500 USD per person for new overseas goods (electronics/personal items)',
    restrictedNotes: 'Complete Electronic Customs Declaration (e-CD) before arrival. Foreign phones/tablets using local SIMs require IMEI registration (duty-free cap applies). Strict narcotics penalties.',
    officialCustomsAuthority: 'Directorate General of Customs (Bea Cukai)',
    officialCustomsUrl: 'https://www.beacukai.go.id/',
    tags: ['strict-biosecurity'],
  },
  {
    iso2: 'vn',
    countryName: 'Vietnam',
    alcoholAllowance: '1.5 L (>20% ABV), 2 L (≤20% ABV), or 3 L alcoholic beverages/beer',
    tobaccoAllowance: '200 cigarettes, 20 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '$5,000 USD in foreign cash or VND 15,000,000',
    generalDutyFreeLimit: 'VND 10,000,000 for other goods/gifts (excluding alcohol/tobacco)',
    restrictedNotes: 'E-cigarettes/heated tobacco subject to tightened prohibitions—verify latest circular before carrying vapes. Drones require Ministry of National Defence flight permits.',
    officialCustomsAuthority: 'General Department of Vietnam Customs',
    officialCustomsUrl: 'https://www.customs.gov.vn/',
    tags: ['strict-vape-tobacco'],
  },
  {
    iso2: 'de',
    countryName: 'Germany',
    alcoholAllowance: 'Non-EU arrivals: 1 L spirits (>22%) or 2 L (≤22%) + 4 L still wine + 16 L beer',
    tobaccoAllowance: 'Non-EU arrivals: 200 cigarettes, 100 cigarillos, 50 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '€10,000 EUR (or foreign equivalent) when entering/leaving the EU',
    generalDutyFreeLimit: 'Non-EU air/sea arrivals: €430 EUR (€300 land; €175 under age 15)',
    restrictedNotes: 'EU bans non-EU meat/dairy products in luggage. Counterfeit luxury goods and unapproved wildlife souvenirs can be seized and fined.',
    officialCustomsAuthority: 'German Customs (Zoll)',
    officialCustomsUrl: 'https://www.zoll.de/EN/Private-individuals/Travel/travel_node.html',
    tags: ['strict-biosecurity', 'shopping-hub'],
  },
  {
    iso2: 'fr',
    countryName: 'France',
    alcoholAllowance: 'Non-EU arrivals: 1 L spirits (>22%) or 2 L (≤22%) + 4 L still wine + 16 L beer',
    tobaccoAllowance: 'Non-EU arrivals: 200 cigarettes, 100 cigarillos, 50 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '€10,000 EUR (or foreign equivalent) entering/leaving the EU',
    generalDutyFreeLimit: 'Non-EU air/sea arrivals: €430 EUR (€300 land; €150 under age 15)',
    restrictedNotes: 'Strict enforcement against counterfeit designer items and non-EU meat/dairy. Carry original prescriptions and Schengen certificate for controlled medications.',
    officialCustomsAuthority: 'French Customs (Douane)',
    officialCustomsUrl: 'https://www.douane.gouv.fr/',
    tags: ['shopping-hub'],
  },
  {
    iso2: 'it',
    countryName: 'Italy',
    alcoholAllowance: 'Non-EU arrivals: 1 L spirits (>22%) or 2 L (≤22%) + 4 L still wine + 16 L beer',
    tobaccoAllowance: 'Non-EU arrivals: 200 cigarettes, 100 cigarillos, 50 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '€10,000 EUR (or foreign equivalent) entering/leaving the EU',
    generalDutyFreeLimit: 'Non-EU air/sea arrivals: €430 EUR (€300 land; €150 under age 15)',
    restrictedNotes: 'Non-EU meat, dairy, and plant products restricted; counterfeit goods carry steep fines. Export of antiques/cultural artifacts requires official clearance.',
    officialCustomsAuthority: 'Italian Customs & Monopolies Agency (ADM)',
    officialCustomsUrl: 'https://www.adm.gov.it/portale/en/',
    tags: ['shopping-hub'],
  },
  {
    iso2: 'es',
    countryName: 'Spain',
    alcoholAllowance: 'Non-EU arrivals: 1 L spirits (>22%) or 2 L (≤22%) + 4 L still wine + 16 L beer',
    tobaccoAllowance: 'Non-EU arrivals: 200 cigarettes, 100 cigarillos, 50 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '€10,000 EUR (or foreign equivalent) entering/leaving the EU',
    generalDutyFreeLimit: 'Non-EU air/sea arrivals: €430 EUR (€300 land; €150 under age 15)',
    restrictedNotes: 'Canary Islands follow distinct fiscal allowances compared to mainland Spain. Non-EU animal products (meat/dairy) are prohibited.',
    officialCustomsAuthority: 'Spanish Tax & Customs Agency (AEAT)',
    officialCustomsUrl: 'https://sede.agenciatributaria.gob.es/',
    tags: ['shopping-hub'],
  },
  {
    iso2: 'nl',
    countryName: 'Netherlands',
    alcoholAllowance: 'Non-EU arrivals: 1 L spirits (>22%) or 2 L (≤22%) + 4 L still wine + 16 L beer',
    tobaccoAllowance: 'Non-EU arrivals: 200 cigarettes, 100 cigarillos, 50 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '€10,000 EUR (or foreign equivalent) entering/leaving the EU',
    generalDutyFreeLimit: 'Non-EU air/sea arrivals: €430 EUR (€150 under age 15)',
    restrictedNotes: 'Strict seizure rules for counterfeit goods, weapons, protected wildlife items, and non-EU meat/dairy. Do not export cannabis across borders.',
    officialCustomsAuthority: 'Dutch Customs (Douane)',
    officialCustomsUrl: 'https://www.belastingdienst.nl/wps/wcm/connect/en/individuals/content/luggage-and-tax-free-shopping',
    tags: ['shopping-hub'],
  },
  {
    iso2: 'ch',
    countryName: 'Switzerland',
    alcoholAllowance: '5 L alcoholic beverages (≤18% ABV) + 1 L spirits (>18% ABV)',
    tobaccoAllowance: '250 cigarettes/cigars or 250 g pipe tobacco (17+ years)',
    cashDeclarationThreshold: 'No strict prohibition cap, but CHF 10,000+ must be disclosed if questioned',
    generalDutyFreeLimit: 'CHF 150 per person per day for personal goods (meat, butter, oils have weight caps)',
    restrictedNotes: 'Not in the EU Customs Union—separate limits apply for meat (1 kg), butter/cream, and oils. Keep purchase receipts handy when crossing by train or road.',
    officialCustomsAuthority: 'Swiss Federal Office for Customs (FOCBS)',
    officialCustomsUrl: 'https://www.bazg.admin.ch/bazg/en/home/information-individuals/travel-and-purchases--allowances-and-duty-free-limit.html',
    tags: ['strict-biosecurity', 'shopping-hub'],
  },
  {
    iso2: 'sa',
    countryName: 'Saudi Arabia',
    alcoholAllowance: 'Strictly prohibited (0 L — alcohol is illegal to import)',
    tobaccoAllowance: '200 cigarettes (or 250 g tobacco/molasses); excess taxed/confiscated',
    cashDeclarationThreshold: 'SAR 60,000 (or foreign currency/jewelry equivalent)',
    generalDutyFreeLimit: 'SAR 3,000 for gifts and personal goods',
    restrictedNotes: 'Strict ban on alcohol, pork products, narcotics, and restricted religious/media items. Controlled meds require prior SFDA clearance/prescription.',
    officialCustomsAuthority: 'ZATCA (Saudi Customs)',
    officialCustomsUrl: 'https://zatca.gov.sa/en/',
    tags: ['strict-vape-tobacco'],
  },
  {
    iso2: 'qa',
    countryName: 'Qatar',
    alcoholAllowance: 'Strictly prohibited (0 L — confiscated at customs)',
    tobaccoAllowance: '400 cigarettes (check current duty-free guidance; e-cigarettes restricted/banned for import)',
    cashDeclarationThreshold: 'QAR 50,000 (or foreign currency/precious metals equivalent)',
    generalDutyFreeLimit: 'QAR 3,000 for gifts and personal belongings',
    restrictedNotes: 'Zero tolerance for alcohol, pork, e-cigarettes/vapes, and narcotics. Controlled medications require original prescription and prior MoPH guidance.',
    officialCustomsAuthority: 'General Authority of Customs (Qatar)',
    officialCustomsUrl: 'https://www.customs.gov.qa/English/',
    tags: ['strict-vape-tobacco', 'shopping-hub'],
  },
  {
    iso2: 'om',
    countryName: 'Oman',
    alcoholAllowance: 'Up to 4 L of alcohol or 2 cartons beer (non-Muslim adults 21+ arriving by air)',
    tobaccoAllowance: '400 cigarettes (personal use; verify current ROP notice)',
    cashDeclarationThreshold: 'OMR 6,000 (or foreign currency equivalent)',
    generalDutyFreeLimit: 'Personal effects + gifts within ROP non-commercial limit',
    restrictedNotes: 'Strict restrictions on narcotics, unapproved drones, wireless transmitters, and certain prescription medicines. Confirm rules via Royal Oman Police Customs.',
    officialCustomsAuthority: 'Oman Customs (Royal Oman Police)',
    officialCustomsUrl: 'https://www.customs.gov.om/',
    tags: [],
  },
  {
    iso2: 'lk',
    countryName: 'Sri Lanka',
    alcoholAllowance: '1.5 L spirits + 2 bottles of wine (18+ years)',
    tobaccoAllowance: 'No general free allowance for cigarettes — taxed/restricted on arrival',
    cashDeclarationThreshold: '$15,000 USD total foreign currency ($10,000 USD in notes); LKR 20,000 cash limit',
    generalDutyFreeLimit: 'Visitor personal effects; returning residents tiered by time abroad',
    restrictedNotes: 'Drones require prior Civil Aviation Authority approval. Antiques, ivory, and protected flora/fauna cannot be exported.',
    officialCustomsAuthority: 'Sri Lanka Customs',
    officialCustomsUrl: 'https://www.customs.gov.lk/',
    tags: ['strict-vape-tobacco'],
  },
  {
    iso2: 'mv',
    countryName: 'Maldives',
    alcoholAllowance: 'Strictly prohibited (0 L — held/confiscated at airport arrival)',
    tobaccoAllowance: '200 cigarettes or 25 cigars or 250 g tobacco (strict vape ban enforced)',
    cashDeclarationThreshold: '$10,000 USD (or foreign equivalent)',
    generalDutyFreeLimit: 'MVR 10,000 personal/gift goods (non-commercial)',
    restrictedNotes: 'Maldives strictly bans alcohol, pork products, religious idols, and vaping/e-cigarette devices for personal entry. Coral, turtle shells, and seashells cannot be exported.',
    officialCustomsAuthority: 'Maldives Customs Service',
    officialCustomsUrl: 'https://www.customs.gov.mv/',
    tags: ['strict-vape-tobacco', 'strict-biosecurity'],
  },
  {
    iso2: 'np',
    countryName: 'Nepal',
    alcoholAllowance: '1 bottle (up to 1 L) of liquor (18+ years)',
    tobaccoAllowance: '200 cigarettes or 50 cigars (non-commercial personal use)',
    cashDeclarationThreshold: '$5,000 USD (or foreign equivalent); restricted INR high-denomination rules',
    generalDutyFreeLimit: 'Personal clothing/used items; limits apply to new gold jewelry & electronics',
    restrictedNotes: 'High-value gold/silver jewelry and drones (require CAAN permit) are strictly monitored. Exporting antiques (>100 years) is prohibited without Department of Archaeology clearance.',
    officialCustomsAuthority: 'Department of Customs, Nepal',
    officialCustomsUrl: 'https://www.customs.gov.np/',
    tags: [],
  },
  {
    iso2: 'za',
    countryName: 'South Africa',
    alcoholAllowance: '2 L wine + 1 L other alcoholic beverages (18+ years)',
    tobaccoAllowance: '200 cigarettes, 20 cigars, and 250 g cigarette/pipe tobacco',
    cashDeclarationThreshold: 'ZAR 25,000 cash (foreign currency disclosure rules apply)',
    generalDutyFreeLimit: 'ZAR 5,000 for other new/used goods (additional flat-rate duty bands above limit)',
    restrictedNotes: 'Strict wildlife/CITES enforcement (no ivory, rhino horn, or raw coral exports). Certain plants, seeds, and meat products require DAFF permits.',
    officialCustomsAuthority: 'South African Revenue Service (SARS)',
    officialCustomsUrl: 'https://www.sars.gov.za/customs-and-excise/travellers/',
    tags: ['strict-biosecurity'],
  },
  {
    iso2: 'tr',
    countryName: 'Türkiye',
    alcoholAllowance: '1 L (>22% ABV) or 2 L (≤22% ABV) alcohol (18+ years)',
    tobaccoAllowance: '600 cigarettes, 100 cigarillos, 50 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '€10,000 EUR equivalent check on exit/declaration rules for large sums',
    generalDutyFreeLimit: '€430 EUR gifts/personal goods (€150 for under age 15)',
    restrictedNotes: 'Exporting archaeological artifacts or fossils carries severe criminal penalties. Foreign phones used long-term with Turkish SIMs require IMEI registration and fee.',
    officialCustomsAuthority: 'Türkiye Ministry of Trade — Customs',
    officialCustomsUrl: 'https://ticaret.gov.tr/gumruk-islemleri',
    tags: ['shopping-hub'],
  },
  {
    iso2: 'ie',
    countryName: 'Ireland',
    alcoholAllowance: 'Non-EU arrivals: 1 L spirits (>22%) or 2 L (≤22%) + 4 L still wine + 16 L beer',
    tobaccoAllowance: 'Non-EU arrivals: 200 cigarettes, 100 cigarillos, 50 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '€10,000 EUR (or foreign equivalent) entering/leaving the EU',
    generalDutyFreeLimit: 'Non-EU air/sea arrivals: €430 EUR (€215 under age 15)',
    restrictedNotes: 'Strict prohibition on meat and dairy products arriving from outside the EU (including Great Britain rules subject to official updates).',
    officialCustomsAuthority: 'Irish Revenue (Customs)',
    officialCustomsUrl: 'https://www.revenue.ie/en/customs/individuals/info-travelling-duty-free/index.aspx',
    tags: ['strict-biosecurity'],
  },
  {
    iso2: 'pt',
    countryName: 'Portugal',
    alcoholAllowance: 'Non-EU arrivals: 1 L spirits (>22%) or 2 L (≤22%) + 4 L still wine + 16 L beer',
    tobaccoAllowance: 'Non-EU arrivals: 200 cigarettes, 100 cigarillos, 50 cigars, or 250 g tobacco',
    cashDeclarationThreshold: '€10,000 EUR (or foreign equivalent) entering/leaving the EU',
    generalDutyFreeLimit: 'Non-EU air/sea arrivals: €430 EUR (€300 land; €150 under age 15)',
    restrictedNotes: 'Strict EU bans on non-EU meat, dairy, and plant materials. Keep VAT refund invoices accessible before passing departure customs.',
    officialCustomsAuthority: 'Portuguese Tax & Customs Authority (AT)',
    officialCustomsUrl: 'https://www.portaldasfinancas.gov.pt/',
    tags: ['shopping-hub'],
  },
];

export function filterCustomsDutyRules(
  rules: ReadonlyArray<CustomsDutyRule>,
  query: string,
  filterKey: CustomsFilterKey
): CustomsDutyRule[] {
  const q = query.trim().toLowerCase();
  return rules.filter((item) => {
    if (filterKey !== 'all' && !item.tags.includes(filterKey)) {
      return false;
    }
    if (!q) return true;
    return (
      item.countryName.toLowerCase().includes(q) ||
      item.iso2.toLowerCase().includes(q) ||
      item.officialCustomsAuthority.toLowerCase().includes(q) ||
      item.restrictedNotes.toLowerCase().includes(q) ||
      item.cashDeclarationThreshold.toLowerCase().includes(q)
    );
  });
}
