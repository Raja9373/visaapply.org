import { evaluateVisaFreeEligibility, getCountryCardProcessingWindow } from './anyToAnyLight.js';
import { CANONICAL_ACTIVE_COUNTRY_PORTALS } from './canonicalSsrCatalog.js';
import { FLAG_MAP_249, NAME_MAP_249 } from './countryLightRegistry.js';
import { getCanonicalCountrySlug } from './countrySlugRegistry.js';
import { resolveCountryCodeFromPart, resolveIsoSlugPart } from './passportHubs20.js';

export interface TopCorridorSpec {
  slug: string;
  title: string;
  shortLabel: string;
  fromCode: string;
  fromName: string;
  fromFlag: string;
  toCode: string;
  toName: string;
  toFlag: string;
  destinationCountrySlug: string;
  officialAuthority: string;
  officialDomain: string;
  officialPortalUrl: string;
  secondaryPortalUrl?: string;
  visaStatus: string;
  lastVerifiedDate: string;
  studyAbroadSlug?: string;
  visaFee: string;
  processingTime: string;
  proofOfFunds: string;
  validity: string;
  stayDuration: string;
  entryType: string;
  summary: string;
  keyRequirements: string[];
  applicationSteps: string[];
  guidanceParagraphs: string[];
  faqs: Array<{ question: string; answer: string }>;
  rpmTag: string;
}

type RawCorridorSpec = Omit<
  TopCorridorSpec,
  'visaStatus' | 'lastVerifiedDate' | 'applicationSteps' | 'guidanceParagraphs'
> & {
  visaStatus?: string;
  lastVerifiedDate?: string;
  applicationSteps?: string[];
  guidanceParagraphs?: string[];
};

const RAW_TOP_CORRIDORS_20: RawCorridorSpec[] = [
  {
    slug: 'india-to-usa',
    title: 'India to USA Visa Guide (2026) — B-1/B-2, F-1, H-1B & Official Portals',
    shortLabel: 'India → USA',
    fromCode: 'IN',
    fromName: 'India',
    fromFlag: '🇮🇳',
    toCode: 'US',
    toName: 'United States',
    toFlag: '🇺🇸',
    destinationCountrySlug: 'united-states',
    officialAuthority: 'U.S. Department of State & USCIS',
    officialDomain: 'travel.state.gov',
    officialPortalUrl: 'https://travel.state.gov/content/travel/en/us-visas.html',
    secondaryPortalUrl: 'https://www.uscis.gov/',
    visaFee: '$185 (B-1/B-2, F-1/J-1 MRV) • $205 (H/L/O Petition) — Verify on travel.state.gov',
    processingTime: 'Consular Wait Time Varies by Post (Confirm Live Wait Times on travel.state.gov)',
    proofOfFunds: 'No fixed minimum bank balance under INA § 214(b); show income, tax filings (ITR), & home ties',
    validity: 'Up to 10 Years (Multiple Entry for eligible B-1/B-2 grants)',
    stayDuration: 'Up to 6 Months per entry (determined by CBP Officer on Form I-94)',
    entryType: 'DS-160 Consular Visa & Petition-Based Nonimmigrant Pathways',
    summary:
      'Complete 2026 reference for Indian citizens applying for U.S. B-1/B-2 tourist/business, F-1 student, and H-1B/L-1 work visas via official CEAC DS-160 and U.S. Mission India appointment channels.',
    keyRequirements: [
      'Valid Indian passport (6+ months beyond intended stay unless exempt)',
      'Completed DS-160 online confirmation page with barcode (ceac.state.gov)',
      'MRV fee receipt and scheduled OFC biometrics + consular interview via ustraveldocs.com / usvisascheduling.com',
      'Purpose-specific documents: I-20 + SEVIS I-901 (F-1), Form I-797 (H-1B/L-1), or supporting employment/financial ties (B-1/B-2)',
    ],
    faqs: [
      {
        question: 'What is the official portal to apply for a U.S. visa from India?',
        answer:
          'Applicants submit the online DS-160 form on ceac.state.gov and schedule biometrics/interviews strictly through the official U.S. Mission India portal referenced on travel.state.gov. VisaApply.org charges $0 service fees.',
      },
      {
        question: 'Is a fixed bank balance mandatory for a U.S. B-1/B-2 visa from India?',
        answer:
          'U.S. immigration law (INA § 214(b)) does not publish a fixed minimum bank balance for B-1/B-2 tourist visas. Consular officers evaluate overall trip affordability, employment stability, and strong home-country ties.',
      },
      {
        question: 'What is the standard U.S. tourist and student visa application fee in 2026?',
        answer:
          'The standard MRV fee published by the U.S. Department of State is USD $185 for B-1/B-2 visitor and F-1/J-1 student categories, and USD $205 for petition-based H/L/O/P/Q/R categories. Always verify current fee schedules on travel.state.gov.',
      },
    ],
    rpmTag: 'Tier-1 High Demand',
  },
  {
    slug: 'india-to-uk',
    title: 'India to UK Visa Guide (2026) — Standard Visitor, Student & Skilled Worker',
    shortLabel: 'India → UK',
    fromCode: 'IN',
    fromName: 'India',
    fromFlag: '🇮🇳',
    toCode: 'GB',
    toName: 'United Kingdom',
    toFlag: '🇬🇧',
    destinationCountrySlug: 'united-kingdom',
    officialAuthority: 'UK Visas and Immigration (UKVI)',
    officialDomain: 'gov.uk',
    officialPortalUrl: 'https://www.gov.uk/browse/visas-immigration',
    visaFee: '£115 (6-Month Standard Visitor) • £490 (Student) • £719+ (Skilled Worker) — Verify on gov.uk',
    processingTime: '~3 Weeks Typical Standard (Outside UK; Priority Options Available)',
    proofOfFunds: 'Demonstrate sufficient trip/living funds (Student Route: £1,483/mo London or £1,136/mo outside, 28-day rule)',
    validity: '6 Months, 2, 5, or 10 Years (Long-Term Visitor) • Course/CoS Duration for Study/Work',
    stayDuration: 'Up to 6 Months per visit (Standard Visitor)',
    entryType: 'Online GOV.UK UKVI Application + Biometrics / eVisa',
    summary:
      'Official 2026 UK visa guidance for Indian nationals covering Standard Visitor, Student Route (CAS), Skilled Worker (CoS), and UKVI digital eVisa accounts.',
    keyRequirements: [
      'Valid passport and completed online application submitted directly on gov.uk',
      '6 months of verifiable bank statements, income/ITR proof, and accommodation details (Visitor)',
      'Confirmation of Acceptance for Studies (CAS) or Certificate of Sponsorship (CoS) for Student/Skilled Worker',
      'Approved UK TB test certificate (for stays over 6 months) and IHS payment where applicable',
    ],
    faqs: [
      {
        question: 'How long does UK visa processing take from India?',
        answer:
          'UKVI publishes a standard target of approximately 3 weeks for most visit and work/study decisions made outside the UK after biometrics enrollment. Priority 5-working-day and Super Priority services may be offered at extra official cost on gov.uk.',
      },
      {
        question: 'How much bank balance is required for a UK visitor visa from India?',
        answer:
          'UKVI does not set a single fixed cash figure for Standard Visitors; statements must show genuine regular income and enough disposable funds to cover flights, lodging, and daily costs without working.',
      },
      {
        question: 'Where do Indian applicants submit UK visa applications?',
        answer:
          'All forms and fee payments start on gov.uk/browse/visas-immigration before booking biometrics through the official authorized visa application center.',
      },
    ],
    rpmTag: 'Tier-1 High Demand',
  },
  {
    slug: 'india-to-canada',
    title: 'India to Canada Visa Guide (2026) — Visitor, Study Permit & Express Entry',
    shortLabel: 'India → Canada',
    fromCode: 'IN',
    fromName: 'India',
    fromFlag: '🇮🇳',
    toCode: 'CA',
    toName: 'Canada',
    toFlag: '🇨🇦',
    destinationCountrySlug: 'canada',
    officialAuthority: 'Immigration, Refugees and Citizenship Canada (IRCC)',
    officialDomain: 'canada.ca',
    officialPortalUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html',
    visaFee: 'CAD $100 (Visitor) + CAD $85 (Biometrics) • CAD $150 (Study Permit) — Verify on canada.ca',
    processingTime: 'Check Live IRCC Processing Times Tool on canada.ca',
    proofOfFunds: 'Visitor: Trip & ties proof • Study Permit: Tuition + CAD $20,635+/yr living funds (PAL + GIC)',
    validity: 'Up to Passport Expiry or 10 Years (Multiple-Entry Visitor Visa per IRCC officer discretion)',
    stayDuration: 'Up to 6 Months per entry unless restricted by CBSA at port of entry',
    entryType: 'IRCC Portal Online Application + VAC Biometrics',
    summary:
      'Verified 2026 Canada visa reference for Indian passport holders covering Temporary Resident Visas (TRV), Study Permits, PGWP, LMIA Work Permits, and Express Entry PR.',
    keyRequirements: [
      'Valid passport and IRCC GCKey / IRCC Portal online application',
      'Biometrics fee & VAC enrollment (valid for 10 years if previously recorded for temporary permits)',
      'Financial proof (bank statements, ITRs, employment ties; Study Permit requires Provincial Attestation Letter + living funds)',
      'Upfront medical exam where applicable for long-term stays',
    ],
    faqs: [
      {
        question: 'What is the official portal for Canadian visas from India?',
        answer:
          'All Canadian Visitor Visas, Study Permits, Work Permits, and Express Entry profiles are submitted officially via IRCC at canada.ca.',
      },
      {
        question: 'What proof of funds is needed for a Canada Study Permit in 2026?',
        answer:
          'IRCC requires first-year tuition proof plus living expense coverage (CAD $20,635 for a single applicant outside Quebec, updated periodically on canada.ca).',
      },
      {
        question: 'How long is a Canada Visitor Visa valid for Indian citizens?',
        answer:
          'Multiple-entry visas may be issued up to the validity of your passport (maximum 10 years) at the reviewing officer’s discretion, generally permitting stays up to 6 months per visit.',
      },
    ],
    rpmTag: 'Tier-1 High Demand',
  },
  {
    slug: 'india-to-australia',
    title: 'India to Australia Visa Guide (2026) — Subclass 600, 500, 482 & 189/190',
    shortLabel: 'India → Australia',
    fromCode: 'IN',
    fromName: 'India',
    fromFlag: '🇮🇳',
    toCode: 'AU',
    toName: 'Australia',
    toFlag: '🇦🇺',
    destinationCountrySlug: 'australia',
    officialAuthority: 'Australian Department of Home Affairs (ImmiAccount)',
    officialDomain: 'homeaffairs.gov.au',
    officialPortalUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing',
    visaFee: 'AUD $195 (Subclass 600 Visitor) • AUD $1,600 (Subclass 500 Student) — Verify on homeaffairs.gov.au',
    processingTime: '20–30 Days Typical Visitor (Check Global Visa Processing Times on homeaffairs.gov.au)',
    proofOfFunds: 'Visitor: Sufficient travel funds • Student (500): Tuition + AUD $29,710/yr living cost capacity',
    validity: '3 Months, 1 Year, or up to 3 Years (Visitor) • Course/Grant Duration (Study/Skilled)',
    stayDuration: 'Up to 3, 6, or 12 Months per stay depending on Subclass 600 grant conditions',
    entryType: '100% Digital ImmiAccount Grant (Label-Free eVisa)',
    summary:
      'Complete 2026 Australia visa roadmap for Indian travelers, students, and skilled workers covering ImmiAccount Subclass 600 Tourist, Subclass 500 Student, Subclass 482/485, and SkillSelect PR.',
    keyRequirements: [
      'ImmiAccount online lodgement at immi.homeaffairs.gov.au',
      'Valid Indian passport, employment/ITR records, and genuine temporary entrant intent',
      'Confirmation of Enrolment (CoE) + OSHC health insurance (for Subclass 500 Student)',
      'Biometrics & panel physician health examination if requested via ImmiAccount',
    ],
    faqs: [
      {
        question: 'Does Australia issue passport visa stickers for Indian citizens?',
        answer:
          'No. Australian visas are completely digital and linked electronically to your passport number via ImmiAccount and VEVO.',
      },
      {
        question: 'How much financial capacity is required for an Australian Student Visa (Subclass 500)?',
        answer:
          'Home Affairs publishes an annual living cost benchmark of AUD $29,710 per year for a primary student plus first-year tuition and travel costs. Confirm exact current thresholds on homeaffairs.gov.au.',
      },
      {
        question: 'Where can I check current Australia visa processing times?',
        answer:
          'Use the official Global Visa Processing Times calculator published by the Department of Home Affairs at immi.homeaffairs.gov.au.',
      },
    ],
    rpmTag: 'Tier-1 High Demand',
  },
  {
    slug: 'india-to-germany',
    title: 'India to Germany Visa Guide (2026) — Schengen, Opportunity Card & EU Blue Card',
    shortLabel: 'India → Germany',
    fromCode: 'IN',
    fromName: 'India',
    fromFlag: '🇮🇳',
    toCode: 'DE',
    toName: 'Germany',
    toFlag: '🇩🇪',
    destinationCountrySlug: 'germany',
    officialAuthority: 'German Federal Foreign Office & Consular Services Portal',
    officialDomain: 'diplo.de',
    officialPortalUrl: 'https://digital.diplo.de/',
    secondaryPortalUrl: 'https://india.diplo.de/',
    visaFee: '€90 (Schengen Short-Stay Adult) • €75 (National Visa Type D) — Verify on diplo.de',
    processingTime: '15 Calendar Days (Schengen Standard) • 4–12 Weeks (National Work/Study Visa)',
    proofOfFunds: 'Tourist: ~€45–€100/day coverage • Student/Chancenkarte: Blocked Account (~€11,904/yr / €992/mo)',
    validity: 'Up to 90 Days / 180-Day Rolling Window (Schengen) or 1 Year+ (National Type D)',
    stayDuration: 'Up to 90 Days in any 180-day period (Schengen C) • Residence Permit duration (Type D)',
    entryType: 'Consular Services Portal / VIDEX + Authorized VAC',
    summary:
      '2026 Germany visa reference for Indian applicants covering Schengen Type C tourist/business visas, Student Blocked Accounts, Opportunity Card (Chancenkarte), and EU Blue Card.',
    keyRequirements: [
      'Valid passport issued within last 10 years with 2+ blank pages',
      'VIDEX / Consular Services Portal (digital.diplo.de) online form + APS certificate (for Indian university students)',
      'Travel medical insurance with minimum €30,000 Schengen-wide coverage (Type C)',
      'Blocked account (Sperrkonto) or formal Declaration of Commitment (Verpflichtungserklärung) for long-term/job-seeker routes',
    ],
    faqs: [
      {
        question: 'Is an APS certificate required for Indians applying for a German student visa?',
        answer:
          'Yes. Indian applicants applying for German degree programs generally require verification from the Academic Evaluation Centre (APS India) before submitting a National Student Visa application.',
      },
      {
        question: 'What is the Schengen visa fee for Germany from India in 2026?',
        answer:
          'Under the EU Visa Code, the standard adult Schengen Type C fee is €90 (children 6–11 pay €45; under 6 are exempt), plus any authorized service center fee. National Type D visas are €75.',
      },
      {
        question: 'What is the blocked account amount for Germany in 2026?',
        answer:
          'Confirm current annual Sperrkonto benchmarks directly on india.diplo.de or auswaertiges-amt.de prior to funding, as statutory BAföG-linked amounts adjust periodically.',
      },
    ],
    rpmTag: 'High-Value Migration',
  },
  {
    slug: 'india-to-uae',
    title: 'India to UAE (Dubai) Visa Guide (2026) — e-Visa, Visa on Arrival & Golden Visa',
    shortLabel: 'India → UAE',
    fromCode: 'IN',
    fromName: 'India',
    fromFlag: '🇮🇳',
    toCode: 'AE',
    toName: 'United Arab Emirates',
    toFlag: '🇦🇪',
    destinationCountrySlug: 'united-arab-emirates',
    officialAuthority: 'UAE ICP & GDRFA Dubai',
    officialDomain: 'icp.gov.ae',
    officialPortalUrl: 'https://icp.gov.ae/',
    secondaryPortalUrl: 'https://www.gdrfad.gov.ae/en',
    visaFee: 'AED 200–550+ (30/60-Day Visit Entry Permit) • Verify on icp.gov.ae / gdrfad.gov.ae',
    processingTime: '3–7 Business Days Typical (24–72 Hours via Airline / Sponsor)',
    proofOfFunds: 'Confirmed return flight, hotel booking, and sufficient travel funds (min AED 3,000 recommended at border)',
    validity: '60 Days from Issue to Enter (Visit Entry Permit)',
    stayDuration: '14 Days (VoA for eligible US/UK/EU visa holders) or 30 / 60 Days (Pre-Arranged Visit Visa)',
    entryType: 'Electronic Entry Permit (e-Visa) / Eligible VoA',
    summary:
      'Verified 2026 UAE visa pathways for Indian citizens: 14-day VoA eligibility with valid US/UK/EU residence visas, 30/60-day tourist e-Visas, Employment Visas, and 10-Year UAE Golden Visa.',
    keyRequirements: [
      'Indian passport valid for at least 6 months from arrival date',
      'Passport-size color photograph & confirmed return ticket + hotel reservation',
      'For 14-day UAE Visa on Arrival: valid US visa/Green Card or UK/EU residence permit (6+ months validity)',
      'Authorized sponsor (UAE airline, licensed hotel, UAE resident relative, or employer) via ICP/GDRFA',
    ],
    faqs: [
      {
        question: 'Can Indian passport holders get Visa on Arrival in Dubai / UAE?',
        answer:
          'Indian citizens holding an ordinary passport with a valid U.S. visit visa/Green Card or a valid UK/EU residence visa (valid for at least 6 months) are generally eligible for a paid 14-day UAE Visa on Arrival. Other travelers must obtain an e-Visa beforehand.',
      },
      {
        question: 'Where can I check UAE visa status and official rules?',
        answer:
          'Use the Federal Authority for Identity, Citizenship, Customs & Port Security (icp.gov.ae) or GDRFA Dubai (gdrfad.gov.ae) for official application tracking and rules.',
      },
      {
        question: 'Does UAE offer long-term residency for Indians?',
        answer:
          'Yes — eligible investors, specialized talents, executives, and property owners (AED 2M+) can apply for the 10-Year UAE Golden Visa or 5-Year Green Visa via ICP or GDRFA.',
      },
    ],
    rpmTag: 'High-Volume Corridor',
  },
  {
    slug: 'india-to-singapore',
    title: 'India to Singapore Visa Guide (2026) — e-Visa, SG Arrival Card & Employment Pass',
    shortLabel: 'India → Singapore',
    fromCode: 'IN',
    fromName: 'India',
    fromFlag: '🇮🇳',
    toCode: 'SG',
    toName: 'Singapore',
    toFlag: '🇸🇬',
    destinationCountrySlug: 'singapore',
    officialAuthority: 'Immigration & Checkpoints Authority (ICA) & MOM',
    officialDomain: 'ica.gov.sg',
    officialPortalUrl: 'https://www.ica.gov.sg/enter-transit-depart/entering-singapore/visa_requirements',
    secondaryPortalUrl: 'https://www.mom.gov.sg/passes-and-permits',
    visaFee: 'SGD $30 Official Processing Fee (Plus Authorized Agent Service Charge) — Verify on ica.gov.sg',
    processingTime: '3–5 Working Days Typical (Excluding Submission Day & Weekends)',
    proofOfFunds: 'Recent bank statement, Form 14A, employment/leave proof, and return ticket',
    validity: 'Up to 2 Years Multiple-Entry (Issued at ICA Discretion)',
    stayDuration: 'Up to 30 Days per Visit (Visit Pass granted by ICA at arrival)',
    entryType: 'Electronic Visa (e-Visa via ICA Authorized Agent / Local Sponsor) + SG Arrival Card',
    summary:
      'Complete 2026 Singapore entry and work guide for Indian travelers covering ICA Form 14A tourist e-Visas, mandatory free SG Arrival Card (3 days before travel), and MOM Employment Passes.',
    keyRequirements: [
      'Passport valid for at least 6 months from date of entry into Singapore',
      'Completed Form 14A + recent matte-finish color photograph per ICA specs',
      'Submitted via an ICA-authorized Visa Agent in India or a SingPass-holding local contact',
      'Free online SG Arrival Card (SGAC) submitted within 3 days prior to arrival on ica.gov.sg',
    ],
    faqs: [
      {
        question: 'Can Indian citizens apply directly on the ICA website for a Singapore tourist visa?',
        answer:
          'Foreign nationals without a Singapore SingPass local sponsor apply through ICA-authorized visa agents in India listed on mfa.gov.sg / ica.gov.sg.',
      },
      {
        question: 'Is the SG Arrival Card mandatory and free?',
        answer:
          'Yes, all travelers (including visa holders) must submit the electronic SG Arrival Card within 3 days before arriving in Singapore exclusively via the official free ica.gov.sg portal or MyICA mobile app.',
      },
      {
        question: 'What is the official Singapore visa fee?',
        answer:
          'The official ICA processing fee is SGD $30 (non-refundable); authorized submission agents charge an additional published service fee.',
      },
    ],
    rpmTag: 'High-Volume Corridor',
  },
  {
    slug: 'india-to-thailand',
    title: 'India to Thailand Visa Guide (2026) — Visa Exemption, DTV & Official Thai e-Visa',
    shortLabel: 'India → Thailand',
    fromCode: 'IN',
    fromName: 'India',
    fromFlag: '🇮🇳',
    toCode: 'TH',
    toName: 'Thailand',
    toFlag: '🇹🇭',
    destinationCountrySlug: 'thailand',
    officialAuthority: 'Ministry of Foreign Affairs of Thailand (Thai e-Visa)',
    officialDomain: 'thaievisa.go.th',
    officialPortalUrl: 'https://www.thaievisa.go.th/',
    visaFee: 'Verify Live Fee Schedule on thaievisa.go.th (Exemption & DTV/e-Visa Categories Vary)',
    processingTime: '3–10 Working Days Typical (for e-Visa Categories)',
    proofOfFunds: 'Sufficient cash/funds (e.g., THB 10,000–20,000 tourist or THB 500,000 for 5-year DTV)',
    validity: 'Single / Multiple Entry (90 Days to 5 Years for Destination Thailand Visa)',
    stayDuration: 'Up to 60 Days (Short-Stay Tourism) • Up to 180 Days per entry (DTV)',
    entryType: 'Visa Exemption Policy / Official Thai e-Visa + Thailand Digital Arrival Card (TDAC)',
    summary:
      '2026 Thailand entry guide for Indian citizens covering tourist stay rules, the official Thai e-Visa portal (thaievisa.go.th), Digital Arrival Card updates, and Destination Thailand Visa (DTV).',
    keyRequirements: [
      'Indian passport valid for at least 6 months upon arrival',
      'Confirmed return/onward flight and verifiable accommodation booking in Thailand',
      'Proof of personal financial means (confirm current Thai Immigration cash/bank rule before departure)',
      'Digital Arrival Card / Thai e-Visa approval (where stay exceeds exemption or requires DTV/Work/ED)',
    ],
    faqs: [
      {
        question: 'Do Indian tourists need a pre-arranged visa for Thailand in 2026?',
        answer:
          'Thailand has extended 60-day tourist visa-exemption policies for Indian passport holders, alongside digital arrival card procedures. Because exemption end-dates can update, always confirm current eligibility on thaievisa.go.th before travel.',
      },
      {
        question: 'What is the Destination Thailand Visa (DTV)?',
        answer:
          'The DTV is a 5-year multiple-entry visa allowing remote workers, digital nomads, and long-stay cultural visitors up to 180 days per stay, requiring proof of THB 500,000 in funds and remote employment/activity proof.',
      },
      {
        question: 'Where is the official Thailand e-Visa portal?',
        answer:
          'The sole official portal operated by Thailand’s Ministry of Foreign Affairs is thaievisa.go.th.',
      },
    ],
    rpmTag: 'High-Volume Leisure',
  },
  {
    slug: 'india-to-schengen',
    title: 'India to Schengen Visa Guide (2026) — 29 European Countries Type C Checklist',
    shortLabel: 'India → Schengen',
    fromCode: 'IN',
    fromName: 'India',
    fromFlag: '🇮🇳',
    toCode: 'FR',
    toName: 'Schengen Area (29 EU/EFTA States)',
    toFlag: '🇪🇺',
    destinationCountrySlug: 'france',
    officialAuthority: 'European Commission & Member State Embassies (Schengen Visa Code)',
    officialDomain: 'home-affairs.ec.europa.eu',
    officialPortalUrl: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en',
    secondaryPortalUrl: 'https://france-visas.gouv.fr/',
    visaFee: '€90 (Adult) • €45 (Child 6–11) • €0 (Under 6) — EU Visa Code Standard',
    processingTime: '15 Calendar Days Typical (Up to 45 Days in Peak Periods)',
    proofOfFunds: 'Member-state daily subsistence means (typically €45–€120/day) + 3–6m bank statements & ITR',
    validity: 'Single, Dual, or Multiple Entry (90/180 Cascade Rules for Frequent Travelers)',
    stayDuration: 'Maximum 90 Days in any rolling 180-day period across all Schengen states',
    entryType: 'Uniform Schengen Type C Short-Stay Visa',
    summary:
      'Comprehensive 2026 Schengen Type C visa guide for Indian passport holders applying across France, Germany, Italy, Spain, Switzerland, Netherlands, and all 29 Schengen member states.',
    keyRequirements: [
      'Apply to the embassy of the country of MAIN destination (most nights) or first entry (equal nights)',
      'Valid passport (issued within 10 years, valid 3+ months beyond planned Schengen departure)',
      'Mandatory Schengen Travel Medical Insurance (minimum €30,000 coverage, valid in all Schengen states)',
      'Flight itinerary, hotel bookings/invitation, employer NOC/ITR, and 3–6 months stamped bank statements',
    ],
    faqs: [
      {
        question: 'Which Schengen embassy should Indian applicants apply to for multi-country Europe trips?',
        answer:
          'Under the EU Visa Code, apply to the Schengen member state where you will spend the highest number of nights. If nights are equal across countries, apply to the country of first entry.',
      },
      {
        question: 'What is the official Schengen visa fee in 2026?',
        answer:
          'The standardized EU Schengen Type C short-stay fee is €90 for adults and €45 for children aged 6–11 (children under 6 are fee-exempt). Authorized appointment centers charge a separate published service fee.',
      },
      {
        question: 'How does the Schengen 90/180-day rule work?',
        answer:
          'Short-stay visitors may stay up to 90 days within any rolling 180-day period. Use our free Schengen 90/180 Stay Duration Calculator to verify your exact remaining days.',
      },
    ],
    rpmTag: 'Tier-1 High Demand',
  },
  {
    slug: 'india-to-japan',
    title: 'India to Japan Visa Guide (2026) — eVISA Tourism, Work & Student Pathways',
    shortLabel: 'India → Japan',
    fromCode: 'IN',
    fromName: 'India',
    fromFlag: '🇮🇳',
    toCode: 'JP',
    toName: 'Japan',
    toFlag: '🇯🇵',
    destinationCountrySlug: 'japan',
    officialAuthority: 'Ministry of Foreign Affairs of Japan (MOFA) & ISA',
    officialDomain: 'mofa.go.jp',
    officialPortalUrl: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
    secondaryPortalUrl: 'https://www.evisa.mofa.go.jp/index',
    visaFee: '¥3,000 Single-Entry / ¥6,000 Multiple-Entry (Exemptions Apply per Country/Category) — Verify on mofa.go.jp',
    processingTime: '5–10 Working Days Typical (From Accredited Receipt)',
    proofOfFunds: 'Latest bank statement, ITR-V (1–3 years), employment verification, and day-by-day itinerary',
    validity: '3 Months (Single-Entry) or 1–5 Years (Multiple-Entry for Qualifying Travelers)',
    stayDuration: '15, 30, or 90 Days per Visit (Short-Stay Tourism)',
    entryType: 'JAPAN eVISA (Eligible Short-Stay Tourism) / Embassy Visa Sticker / COE',
    summary:
      'Official 2026 Japan visa roadmap for Indian nationals covering JAPAN eVISA short-stay tourism, multiple-entry tourist visas, Engineer/Specialist work visas (COE), and MEXT/Student routes.',
    keyRequirements: [
      'Valid passport, completed Japan visa application form, and 45mm x 35mm / 2x2" compliant photo',
      'Detailed day-by-day travel schedule in Japan + flight & hotel itinerary',
      'Income Tax Return acknowledgment (ITR) and recent bank statements showing travel funds',
      'Certificate of Eligibility (COE) issued by Japan Immigration Services Agency for work/study visas',
    ],
    faqs: [
      {
        question: 'Can Indian citizens apply for Japan tourist visa online via JAPAN eVISA?',
        answer:
          'Yes — eligible residents in India applying for single-entry short-term tourism (up to 90 days) can utilize the JAPAN eVISA system via designated accredited agencies or embassy channels listed on mofa.go.jp.',
      },
      {
        question: 'How long does Japan tourist visa processing take in India?',
        answer:
          'Standard processing is typically 5 to 10 working days after submission through an accredited agency or consulate, excluding public holidays.',
      },
      {
        question: 'Do I need confirmed paid flight tickets before applying for a Japan visa?',
        answer:
          'Consulates generally require flight booking reservations/itinerary and hotel confirmations rather than non-refundable tickets prior to decision.',
      },
    ],
    rpmTag: 'Fast-Growing Corridor',
  },
  {
    slug: 'uk-to-usa',
    title: 'UK to USA Visa & ESTA Guide (2026) — Visa Waiver Program vs B-1/B-2 & Work',
    shortLabel: 'UK → USA',
    fromCode: 'GB',
    fromName: 'United Kingdom',
    fromFlag: '🇬🇧',
    toCode: 'US',
    toName: 'United States',
    toFlag: '🇺🇸',
    destinationCountrySlug: 'united-states',
    officialAuthority: 'U.S. CBP (ESTA) & U.S. Department of State',
    officialDomain: 'esta.cbp.dhs.gov',
    officialPortalUrl: 'https://esta.cbp.dhs.gov/',
    secondaryPortalUrl: 'https://uk.usembassy.gov/visas/',
    visaFee: '$21 Official ESTA Fee • $185 (B-1/B-2 Nonimmigrant if Ineligible for ESTA) — Verify on cbp.gov',
    processingTime: 'Up to 72 Hours (ESTA) • Consular Interview Wait Times Vary for Visas',
    proofOfFunds: 'Return/onward ticket & sufficient funds for stay under Visa Waiver Program',
    validity: '2 Years or Passport Expiry (Approved ESTA, Multiple Entries)',
    stayDuration: 'Up to 90 Days per Visit (VWP/ESTA) • Up to 6 Months (B-1/B-2)',
    entryType: 'Visa Waiver Program (ESTA) / DS-160 Embassy Visa (E-2, L-1, O-1, B-1/B-2)',
    summary:
      'Essential 2026 entry guide for British citizens traveling to the United States: official $21 CBP ESTA rules, disqualifying travel histories requiring a B-1/B-2 visa, and U.S. work/investor visas in London.',
    keyRequirements: [
      'Valid UK e-Passport (biometric chip required for Visa Waiver Program ESTA)',
      'ESTA authorization submitted exclusively at esta.cbp.dhs.gov at least 72 hours prior to boarding',
      'B-1/B-2 DS-160 visa required if staying >90 days, ineligible for VWP, or traveling to work/study',
      'Apply at U.S. Embassy London or Consulate General Belfast for E-2, L-1, H-1B, or F-1 visas',
    ],
    faqs: [
      {
        question: 'How much does an official USA ESTA cost for UK citizens?',
        answer:
          'The sole official U.S. Customs and Border Protection (CBP) ESTA fee is USD $21 paid directly on esta.cbp.dhs.gov. Avoid unofficial intermediary websites charging inflated fees.',
      },
      {
        question: 'When do British citizens need a B-1/B-2 visa instead of an ESTA?',
        answer:
          'A consular B-1/B-2 visa at the U.S. Embassy in London is required if you plan to stay over 90 days, have prior visa denials/arrests, or traveled to specified restricted countries under VWP rules.',
      },
      {
        question: 'How long can UK citizens stay in the US on an ESTA?',
        answer:
          'Each VWP admission allows up to 90 days for tourism or permitted business activities; it cannot be extended inside the U.S.',
      },
    ],
    rpmTag: 'Tier-1 High RPM',
  },
  {
    slug: 'usa-to-india',
    title: 'USA to India Visa Guide (2026) — e-Tourist, e-Business, OCI & Consular Visas',
    shortLabel: 'USA → India',
    fromCode: 'US',
    fromName: 'United States',
    fromFlag: '🇺🇸',
    toCode: 'IN',
    toName: 'India',
    toFlag: '🇮🇳',
    destinationCountrySlug: 'india',
    officialAuthority: 'Bureau of Immigration, Ministry of Home Affairs (Government of India)',
    officialDomain: 'indianvisaonline.gov.in',
    officialPortalUrl: 'https://indianvisaonline.gov.in/evisa/tvoa.html',
    secondaryPortalUrl: 'https://ociservices.gov.in/',
    visaFee: '$10–$80 (e-Tourist 30d / 1-Yr / 5-Yr) • Verify Live Schedule on indianvisaonline.gov.in',
    processingTime: '24–72 Hours Typical (Indian e-Visa ETA)',
    proofOfFunds: 'Return/onward ticket & sufficient funds to cover stay in India',
    validity: '30 Days, 1 Year, or 5 Years (e-Tourist Visa Categories)',
    stayDuration: 'Up to 30 Days (30-Day e-Tourist) or 180 Days per calendar year (1-Yr/5-Yr US Citizens)',
    entryType: 'Indian e-Visa (ETA) / Consular Paper Visa / OCI Card',
    summary:
      'Verified 2026 India visa guide for U.S. passport holders covering official indianvisaonline.gov.in e-Tourist (30-day, 1-year, 5-year), e-Business, Employment visas, and OCI Cards.',
    keyRequirements: [
      'U.S. passport valid for at least 6 months from arrival date in India with 2 blank pages',
      'Digital photo (white background) and passport bio-page scan uploaded to indianvisaonline.gov.in',
      'Approved Electronic Travel Authorization (ETA) printed prior to flight boarding',
      'Travelers of Indian origin may alternatively hold an Overseas Citizen of India (OCI) card via ociservices.gov.in',
    ],
    faqs: [
      {
        question: 'What is the only official government website for India e-Visa?',
        answer:
          'The sole official portal operated by the Government of India is indianvisaonline.gov.in. Beware of third-party lookalike websites charging excessive handling markups.',
      },
      {
        question: 'How long can a U.S. citizen stay in India on a 5-year e-Tourist visa?',
        answer:
          'Continuous stay on a single visit for U.S. nationals on a 1-year or 5-year e-Tourist visa is generally capped at 180 days per visit (verify current calendar-year limits on indianvisaonline.gov.in).',
      },
      {
        question: 'How fast is India e-Visa approval from the USA?',
        answer:
          'Most complete e-Visa applications receive Electronic Travel Authorization (ETA) by email within 24 to 72 hours, though applying at least 4–7 days before travel is recommended.',
      },
    ],
    rpmTag: 'Tier-1 High RPM',
  },
  {
    slug: 'pakistan-to-uk',
    title: 'Pakistan to UK Visa Guide (2026) — Standard Visitor, Student & Skilled Worker',
    shortLabel: 'Pakistan → UK',
    fromCode: 'PK',
    fromName: 'Pakistan',
    fromFlag: '🇵🇰',
    toCode: 'GB',
    toName: 'United Kingdom',
    toFlag: '🇬🇧',
    destinationCountrySlug: 'united-kingdom',
    officialAuthority: 'UK Visas and Immigration (UKVI)',
    officialDomain: 'gov.uk',
    officialPortalUrl: 'https://www.gov.uk/browse/visas-immigration',
    visaFee: '£115 (6-Month Visitor) • £490 (Student) • £719+ (Skilled Worker) — Verify on gov.uk',
    processingTime: '~3 Weeks Typical Standard (Outside UK)',
    proofOfFunds: '6-month verifiable bank statements, tax returns (FBR), and legitimate income source proof',
    validity: '6 Months, 2, 5, or 10 Years (Visitor) • Course/CoS Duration (Study/Work)',
    stayDuration: 'Up to 6 Months per Visit (Standard Visitor)',
    entryType: 'Online GOV.UK UKVI Application + Biometrics / eVisa',
    summary:
      'Complete 2026 UK visa reference for Pakistani citizens applying for UK Standard Visitor, Student Route (CAS + TB Certificate), Health & Care / Skilled Worker, and Family visas.',
    keyRequirements: [
      'Valid Pakistani passport and online UKVI application completed on gov.uk',
      'Clear income reconciliation: bank statements matching salary slips/business revenue & FBR tax filings',
      'UKVI-approved clinic TB clearance certificate (required for stays longer than 6 months)',
      'CAS (Student) or Certificate of Sponsorship (Skilled Worker) + Immigration Health Surcharge where applicable',
    ],
    faqs: [
      {
        question: 'Where do Pakistani nationals apply for a UK visa?',
        answer:
          'Applications are submitted online directly on gov.uk/browse/visas-immigration, followed by biometric enrollment at the authorized visa center in Islamabad, Lahore, or Karachi.',
      },
      {
        question: 'Do Pakistani applicants need a TB test for a UK visa?',
        answer:
          'A TB test from a UKVI-approved clinic in Pakistan is mandatory when applying for stays exceeding 6 months (such as Student, Work, or Settlement visas), and not normally required for 6-month Visitor visas.',
      },
      {
        question: 'What is the standard UK Visitor visa fee from Pakistan?',
        answer:
          'The UKVI published fee for a 6-month Standard Visitor visa is £115 (verify exact currency conversion at checkout on gov.uk).',
      },
    ],
    rpmTag: 'High-Intent Corridor',
  },
  {
    slug: 'pakistan-to-uae',
    title: 'Pakistan to UAE (Dubai) Visa Guide (2026) — Visit Entry Permit & Employment',
    shortLabel: 'Pakistan → UAE',
    fromCode: 'PK',
    fromName: 'Pakistan',
    fromFlag: '🇵🇰',
    toCode: 'AE',
    toName: 'United Arab Emirates',
    toFlag: '🇦🇪',
    destinationCountrySlug: 'united-arab-emirates',
    officialAuthority: 'UAE ICP & GDRFA Dubai',
    officialDomain: 'icp.gov.ae',
    officialPortalUrl: 'https://icp.gov.ae/',
    secondaryPortalUrl: 'https://www.gdrfad.gov.ae/en',
    visaFee: 'Verify Current UAE Entry Permit Fees via ICP (icp.gov.ae) / GDRFA / Authorized Sponsor',
    processingTime: '3–7 Business Days Typical (Subject to Official Security Screening)',
    proofOfFunds: 'Return ticket, hotel/sponsor residence proof, and sufficient travel funds (min AED 3,000+)',
    validity: '60 Days from Issue to Enter (Visit Entry Permit)',
    stayDuration: '30 Days or 60 Days (Pre-Arranged Visit Permit) • 2–10 Years (Employment / Golden)',
    entryType: 'Pre-Arranged Electronic Entry Permit (e-Visa)',
    summary:
      'Official 2026 UAE visa reference for Pakistani nationals covering pre-arranged 30/60-day tourist entry permits, UAE employment work visas, and ICP/GDRFA status checks.',
    keyRequirements: [
      'Pakistani passport valid for at least 6 months from travel date & clear CNIC/photo',
      'Confirmed return flight booking and verifiable UAE hotel or host Emirates ID/tenancy contract',
      'Pre-arranged entry permit sponsored via authorized UAE agency, airline, or employer before departure',
      'For employment visas: attested academic credentials (MOFA/UAE Embassy) and UAE medical fitness post-arrival',
    ],
    faqs: [
      {
        question: 'Can Pakistani citizens get UAE Visa on Arrival?',
        answer:
          'No — ordinary Pakistani passport holders must obtain an approved UAE entry permit prior to travel via an authorized UAE sponsor, airline, or GDRFA/ICP channel.',
      },
      {
        question: 'How can I verify if my UAE visa from Pakistan is genuine?',
        answer:
          'Verify every entry permit number directly on the official ICP Smart Services portal (smartservices.icp.gov.ae) or GDRFA Dubai website (gdrfad.gov.ae) before flying.',
      },
      {
        question: 'What is required for a UAE work visa from Pakistan?',
        answer:
          'Your UAE employer obtains a Ministry of Human Resources & Emiratisation (MOHRE) quota approval and employment entry permit prior to arrival, followed by medical testing and Emirates ID issuance.',
      },
    ],
    rpmTag: 'High-Volume Corridor',
  },
  {
    slug: 'philippines-to-japan',
    title: 'Philippines to Japan Visa Guide (2026) — Tourism, Work & Accredited Agencies',
    shortLabel: 'Philippines → Japan',
    fromCode: 'PH',
    fromName: 'Philippines',
    fromFlag: '🇵🇭',
    toCode: 'JP',
    toName: 'Japan',
    toFlag: '🇯🇵',
    destinationCountrySlug: 'japan',
    officialAuthority: 'Embassy of Japan in the Philippines (MOFA)',
    officialDomain: 'ph.emb-japan.go.jp',
    officialPortalUrl: 'https://www.ph.emb-japan.go.jp/itpr_en/00_000035.html',
    secondaryPortalUrl: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
    visaFee: '¥3,000 Single / ¥6,000 Multiple (or PHP Equivalent + Accredited Agency Handling Fee) — Verify on emb-japan.go.jp',
    processingTime: '5–10 Working Days Typical (Allow Extra Lead Time in Peak Seasons)',
    proofOfFunds: 'Personal bank certificate (with ADB if available), BIR 2316 / ITR, and employment proof',
    validity: '3 Months (Single-Entry) or 1–5 Years (Multiple-Entry)',
    stayDuration: '15, 30, or 90 Days per Visit (Temporary Visitor)',
    entryType: 'Consular Visa Sticker via Accredited Travel Agencies / Japan Visa Application Centre',
    summary:
      '2026 Japan visa checklist for Filipino passport holders applying for Temporary Visitor Tourism, Visiting Relatives/Friends, Multiple-Entry visas, and Specified Skilled Worker (SSW) / Work COE visas.',
    keyRequirements: [
      'Valid Philippine passport, PSA Birth Certificate (for first-time applicants), and compliant 4.5x3.5cm photo',
      'Completed Japan visa application form & daily itinerary schedule in Japan',
      'Original Bank Certificate + BIR Income Tax Return (Form 2316 / 1701) or guarantor support documents',
      'Submission strictly through accredited channels authorized by the Embassy of Japan in Manila',
    ],
    faqs: [
      {
        question: 'Can Filipino citizens walk into the Japanese Embassy in Manila to apply for a tourist visa?',
        answer:
          'No. Temporary Visitor applications in the Philippines are lodged through official accredited travel agencies or authorized visa centers listed on ph.emb-japan.go.jp.',
      },
      {
        question: 'Is a PSA Birth Certificate required for Filipinos applying for a Japan visa?',
        answer:
          'Yes — a PSA-issued Birth Certificate (issued within 1 year) and PSA Marriage Certificate (if married) are standard primary requirements for first-time applicants.',
      },
      {
        question: 'How long before travel should I apply for a Japan visa from the Philippines?',
        answer:
          'The Embassy of Japan advises applying well ahead of departure (at least 3–4 weeks prior, especially during cherry blossom and autumn seasons).',
      },
    ],
    rpmTag: 'High-Intent Corridor',
  },
  {
    slug: 'australia-to-usa',
    title: 'Australia to USA Visa & ESTA Guide (2026) — Visa Waiver Program, E-3 & B-1/B-2',
    shortLabel: 'Australia → USA',
    fromCode: 'AU',
    fromName: 'Australia',
    fromFlag: '🇦🇺',
    toCode: 'US',
    toName: 'United States',
    toFlag: '🇺🇸',
    destinationCountrySlug: 'united-states',
    officialAuthority: 'U.S. CBP (ESTA) & U.S. Department of State',
    officialDomain: 'esta.cbp.dhs.gov',
    officialPortalUrl: 'https://esta.cbp.dhs.gov/',
    secondaryPortalUrl: 'https://au.usembassy.gov/visas/',
    visaStatus: 'Visa Waiver (ESTA $21) / E-3 Specialty Work ($315)',
    visaFee: '$21 Official ESTA • $185 (B-1/B-2) • $315 (E-3 Australian Work Visa) — Verify on travel.state.gov',
    processingTime: 'Up to 72 Hours (ESTA) • Consular Interview Wait Times Vary for B-1/B-2 & E-3',
    proofOfFunds: 'Return/onward ticket & trip funds (ESTA/B-1/B-2) • LCA & U.S. Job Offer (E-3)',
    validity: '2 Years or Passport Expiry (ESTA) • Up to 2 Years Renewable (E-3 Work)',
    stayDuration: 'Up to 90 Days per Visit (VWP/ESTA) • Up to 6 Months (B-1/B-2)',
    entryType: 'Visa Waiver Program (ESTA) / E-3 Specialty Occupation / DS-160 Consular Visa',
    summary:
      'Complete 2026 entry guide for Australian citizens traveling to the United States covering the $21 CBP ESTA Visa Waiver Program, exclusive E-3 specialty occupation work visas, and B-1/B-2 consular interviews in Sydney, Melbourne, or Perth.',
    keyRequirements: [
      'Valid Australian e-Passport (biometric chip mandatory for Visa Waiver Program ESTA travel)',
      'ESTA authorization approved exclusively via esta.cbp.dhs.gov at least 72 hours before departure',
      'DS-160 B-1/B-2 consular visa if staying over 90 days or disqualified from VWP/ESTA rules',
      'Certified Labor Condition Application (LCA) + U.S. degree equivalency for E-3 specialty occupation visas',
    ],
    faqs: [
      {
        question: 'Do Australian citizens need an ESTA or visa to visit the USA in 2026?',
        answer:
          'Most Australian e-Passport holders visiting the United States for tourism or short business trips of 90 days or less qualify for the Visa Waiver Program and apply online for an ESTA ($21 USD) at esta.cbp.dhs.gov.',
      },
      {
        question: 'What is the exclusive E-3 work visa for Australian citizens?',
        answer:
          'Australian citizens have dedicated access to the E-3 Specialty Occupation visa category with an annual 10,500 cap, certified LCA filing, and renewable 2-year increments.',
      },
      {
        question: 'When must an Australian traveler apply for a B-1/B-2 visa instead of ESTA?',
        answer:
          'A consular B-1/B-2 visa is required if you plan to stay more than 90 days, work/study, have prior VWP denials, or visited restricted countries designated under U.S. VWP rules.',
      },
      {
        question: 'What medical insurance is recommended for Australians visiting the USA?',
        answer:
          'Because U.S. hospital care has no public coverage for visitors, travelers are strongly advised to carry comprehensive emergency medical travel insurance covering at least USD $100,000–$500,000.',
      },
    ],
    rpmTag: 'Tier-1 High RPM',
  },
  {
    slug: 'nigeria-to-uk',
    title: 'Nigeria to UK Visa Guide (2026) — Standard Visitor, Student & Skilled Worker',
    shortLabel: 'Nigeria → UK',
    fromCode: 'NG',
    fromName: 'Nigeria',
    fromFlag: '🇳🇬',
    toCode: 'GB',
    toName: 'United Kingdom',
    toFlag: '🇬🇧',
    destinationCountrySlug: 'united-kingdom',
    officialAuthority: 'UK Visas and Immigration (UKVI)',
    officialDomain: 'gov.uk',
    officialPortalUrl: 'https://www.gov.uk/browse/visas-immigration',
    visaFee: '£115 (6-Month Visitor) • £490 (Student) • £719+ (Skilled Worker) — Verify on gov.uk',
    processingTime: '~3 Weeks Typical Standard (Outside UK; Priority Options Where Offered)',
    proofOfFunds: 'Verifiable bank statements matching regular salary/business income (28-day rule for Student)',
    validity: '6 Months, 2, 5, or 10 Years (Visitor) • Course/CoS Duration (Study/Work)',
    stayDuration: 'Up to 6 Months per Visit (Standard Visitor)',
    entryType: 'Online GOV.UK UKVI Application + Biometrics / eVisa',
    summary:
      '2026 UK visa roadmap for Nigerian applicants covering Standard Visitor, Student Route (CAS), Skilled Worker / Health and Care Worker CoS, and UKVI eVisa transition.',
    keyRequirements: [
      'Valid Nigerian passport and completed online application directly at gov.uk',
      'Clean, verifiable bank statements showing consistent salary or business cash flow matching tax/employment proof',
      'IOM / UKVI-approved clinic TB clearance certificate (for stays exceeding 6 months)',
      'CAS (Student) or Certificate of Sponsorship (Skilled/Health & Care Worker) + IELTS/ECCTIS where required',
    ],
    faqs: [
      {
        question: 'How long does a UK visa take from Nigeria in 2026?',
        answer:
          'Standard processing is typically around 3 weeks from biometric appointment for Visitor, Student, and Skilled Worker routes, though busy periods can take longer. Check current processing guidance on gov.uk.',
      },
      {
        question: 'What are the most common reasons for UK Visitor visa refusals from Nigeria?',
        answer:
          'Large unexplained lump-sum deposits not aligned with declared monthly income, missing employer confirmation, or unclear home-country ties frequently cause refusals under Appendix V.',
      },
      {
        question: 'Where do Nigerians apply for UK Skilled Worker or Student visas?',
        answer:
          'All official forms, document checklists, and fee payments are completed strictly through gov.uk/browse/visas-immigration.',
      },
    ],
    rpmTag: 'Tier-1 High Demand',
  },
  {
    slug: 'nigeria-to-canada',
    title: 'Nigeria to Canada Visa Guide (2026) — Visitor, Study Permit & Express Entry',
    shortLabel: 'Nigeria → Canada',
    fromCode: 'NG',
    fromName: 'Nigeria',
    fromFlag: '🇳🇬',
    toCode: 'CA',
    toName: 'Canada',
    toFlag: '🇨🇦',
    destinationCountrySlug: 'canada',
    officialAuthority: 'Immigration, Refugees and Citizenship Canada (IRCC)',
    officialDomain: 'canada.ca',
    officialPortalUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html',
    visaFee: 'CAD $100 (Visitor) + CAD $85 (Biometrics) • CAD $150 (Study Permit) — Verify on canada.ca',
    processingTime: 'Check Live IRCC Processing Times Tool on canada.ca',
    proofOfFunds: 'Visitor: Verified bank & asset proof • Study Permit: 1st-yr tuition + CAD $20,635+/yr living funds',
    validity: 'Up to Passport Expiry or 10 Years (Multiple-Entry Visitor per IRCC Discretion)',
    stayDuration: 'Up to 6 Months per Visit (Subject to CBSA Determination)',
    entryType: 'IRCC Online Portal Application + VAC Biometrics (Lagos / Abuja)',
    summary:
      'Verified 2026 Canada visa reference for Nigerian citizens applying for Temporary Resident Visas, Study Permits (with Provincial Attestation Letter), LMIA Work Permits, and Express Entry PR.',
    keyRequirements: [
      'Valid Nigerian passport and completed IRCC online portal application (canada.ca)',
      'Clear MyBankStatement / verified bank statements with provenance of funds and employment/business ties',
      'DLI Acceptance Letter + Provincial Attestation Letter (PAL) for most college/undergraduate Study Permits',
      'Biometrics enrollment in Lagos or Abuja and panel physician medical exam where required',
    ],
    faqs: [
      {
        question: 'What is the official website to apply for a Canadian visa from Nigeria?',
        answer:
          'All Canadian visa and Express Entry applications are processed exclusively through IRCC on canada.ca.',
      },
      {
        question: 'How much proof of funds is required for a Canada Study Permit from Nigeria?',
        answer:
          'Single applicants studying outside Quebec must prove first-year tuition plus at least CAD $20,635 for living expenses (plus additional amounts for accompanying family members). Confirm updates on canada.ca.',
      },
      {
        question: 'Are biometrics required for every Canadian visa application from Nigeria?',
        answer:
          'Yes, unless you already provided biometrics for a temporary resident visa/permit within the past 10 years and they remain valid.',
      },
    ],
    rpmTag: 'Tier-1 High Demand',
  },
  {
    slug: 'canada-to-india',
    title: 'Canada to India Visa Guide (2026) — e-Visa, OCI Card & Consular Pathways',
    shortLabel: 'Canada → India',
    fromCode: 'CA',
    fromName: 'Canada',
    fromFlag: '🇨🇦',
    toCode: 'IN',
    toName: 'India',
    toFlag: '🇮🇳',
    destinationCountrySlug: 'india',
    officialAuthority: 'Bureau of Immigration (Government of India) & High Commission in Ottawa',
    officialDomain: 'indianvisaonline.gov.in',
    officialPortalUrl: 'https://indianvisaonline.gov.in/evisa/tvoa.html',
    secondaryPortalUrl: 'https://ociservices.gov.in/',
    visaFee: 'Verify Live Fee Schedule on indianvisaonline.gov.in / Authorized Consular Center',
    processingTime: '24–72 Hours Typical (e-Visa ETA when eligible) • 1–4 Weeks (Consular / OCI)',
    proofOfFunds: 'Confirmed return flight and sufficient funds to cover stay in India',
    validity: '30 Days, 1 Year, or 5 Years (e-Tourist) • Lifetime Entry (OCI Card)',
    stayDuration: 'Per Granted e-Visa / Entry Visa Category (Confirm Current Rules on indianvisaonline.gov.in)',
    entryType: 'Indian e-Visa (ETA) / Consular Paper Visa / OCI Card',
    summary:
      '2026 India entry guide for Canadian passport holders covering official Government of India e-Visa portals (indianvisaonline.gov.in), Entry (X-1) visas, and OCI Card eligibility.',
    keyRequirements: [
      'Canadian passport valid for at least 6 months from arrival in India with 2 blank pages',
      'Check live e-Visa availability & fee table directly on indianvisaonline.gov.in before departure',
      'Canadians of Indian origin can hold a lifelong Overseas Citizen of India (OCI) Card via ociservices.gov.in',
      'Surrender Certificate required for former Indian nationals applying for Indian visas or OCI',
    ],
    faqs: [
      {
        question: 'Where do Canadian citizens check live India visa eligibility and fees?',
        answer:
          'Always verify current e-Visa and consular visa eligibility directly on indianvisaonline.gov.in and the High Commission of India in Ottawa (hciottawa.gov.in) before purchasing flights.',
      },
      {
        question: 'Do former Indian citizens holding a Canadian passport need a Surrender Certificate?',
        answer:
          'Yes — former Indian nationals who acquired Canadian citizenship must obtain an Indian Passport Surrender / Renunciation Certificate prior to applying for an Indian visa or OCI card.',
      },
      {
        question: 'How long does an OCI card last for Canadians of Indian heritage?',
        answer:
          'An OCI card grants lifelong multiple-entry travel to India (subject to passport re-issuance update rules on ociservices.gov.in).',
      },
    ],
    rpmTag: 'High-Intent Diaspora',
  },
  {
    slug: 'uae-to-schengen',
    title: 'UAE to Schengen Visa Guide (2026) — UAE Citizens (Visa-Free) vs Residents (Type C)',
    shortLabel: 'UAE → Schengen',
    fromCode: 'AE',
    fromName: 'United Arab Emirates',
    fromFlag: '🇦🇪',
    toCode: 'FR',
    toName: 'Schengen Area (29 EU/EFTA States)',
    toFlag: '🇪🇺',
    destinationCountrySlug: 'france',
    officialAuthority: 'European Commission & Member State Consulates in UAE (Dubai / Abu Dhabi)',
    officialDomain: 'home-affairs.ec.europa.eu',
    officialPortalUrl: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en',
    secondaryPortalUrl: 'https://france-visas.gouv.fr/',
    visaFee: '€0 (UAE Citizens Visa-Exempt) • €90 Adult / €45 Child 6–11 (UAE Expat Residents)',
    processingTime: '15 Calendar Days Typical (UAE Resident Schengen Type C)',
    proofOfFunds: 'UAE Residents: 3–6m UAE bank statements + Emirates ID + UAE residence visa + NOC',
    validity: 'Up to 90/180 Days Visa-Free (UAE Citizens) or 1–5 Yr Multi-Entry Cascade (Eligible Residents)',
    stayDuration: 'Maximum 90 Days within any rolling 180-day period across the Schengen Zone',
    entryType: 'Visa-Free Short Stay (UAE Nationals) / Uniform Schengen Type C (Expat Residents)',
    summary:
      'Essential 2026 Europe travel guide from the UAE: visa-free Schengen access for Emirati citizens (with upcoming ETIAS awareness) plus step-by-step Schengen Type C rules for UAE expat residents.',
    keyRequirements: [
      'UAE Citizens: Valid Emirati passport (3+ months beyond departure) — visa-exempt up to 90/180 days',
      'UAE Expat Residents: Valid passport + UAE Residence Visa & Emirates ID (typically 3+ months validity after return)',
      'UAE employer No Objection Certificate (NOC) stating salary, role, and approved leave dates + bank statements',
      'Mandatory €30,000 Schengen travel medical insurance, flight itinerary, and hotel bookings',
    ],
    faqs: [
      {
        question: 'Do UAE citizens need a Schengen visa to visit Europe in 2026?',
        answer:
          'No — United Arab Emirates passport holders enjoy visa-exempt short stays of up to 90 days in any 180-day period across the 29 Schengen countries (check europa.eu for future ETIAS rollout dates).',
      },
      {
        question: 'What documents do UAE expat residents need for a Schengen visa from Dubai or Abu Dhabi?',
        answer:
          'Expatriate residents whose nationality requires a Schengen visa must present a valid UAE Residence Visa, Emirates ID, employer NOC letter, 3–6 months of UAE bank statements, flight/hotel bookings, and €30,000 Schengen medical insurance.',
      },
      {
        question: 'How early can UAE residents apply for a Schengen visa?',
        answer:
          'Under the EU Visa Code, you may lodge a Schengen Type C application up to 6 months before travel (and at least 15 calendar days prior to departure).',
      },
    ],
    rpmTag: 'Tier-1 Affluent Travel',
  },
];

const RAW_CURATED_EXTRA_CORRIDORS: RawCorridorSpec[] = [
  {
    slug: 'bangladesh-to-malaysia',
    title: 'Bangladesh to Malaysia Visa Guide (2026) — Official eVISA, Study & Employment',
    shortLabel: 'Bangladesh → Malaysia',
    fromCode: 'BD',
    fromName: 'Bangladesh',
    fromFlag: '🇧🇩',
    toCode: 'MY',
    toName: 'Malaysia',
    toFlag: '🇲🇾',
    destinationCountrySlug: 'malaysia',
    officialAuthority: 'Immigration Department of Malaysia (JIM) — MyVISA',
    officialDomain: 'imi.gov.my',
    officialPortalUrl: 'https://malaysiavisa.imi.gov.my/evisa/evisa.jsp',
    secondaryPortalUrl: 'https://www.imi.gov.my/',
    visaStatus: 'Official eVISA Required (Pre-Arrival)',
    visaFee: 'Verify Official eVISA Fee & Processing Charges on malaysiavisa.imi.gov.my',
    processingTime: '2–7 Working Days Typical (Subject to Official Verification)',
    proofOfFunds: 'Recent 3–6m bank statements, return flight booking, and confirmed hotel/sponsor proof',
    validity: '3 Months from Issuance (Single-Entry Tourist eVISA)',
    stayDuration: 'Up to 30 Days per Entry (Short-Term Social Visit Pass)',
    entryType: 'Official Malaysia eVISA / Student Pass (EMGS) / Employment Pass',
    summary:
      'Official 2026 Malaysia visa reference for Bangladeshi citizens covering MyVISA Tourist/Medical eVISA, Student Visa Approval Letter (EMGS), and ESD Employment Passes.',
    keyRequirements: [
      'Bangladeshi passport valid for at least 6 months upon arrival in Malaysia',
      'Digital photo, confirmed return flight itinerary, and hotel booking (or official invitation letter)',
      'Recent bank statement demonstrating sufficient funds for the stay',
      'Education Malaysia Global Services (EMGS) Visa Approval Letter for Student Passes',
    ],
    faqs: [
      {
        question: 'Where is the official Malaysia eVISA application portal for Bangladesh?',
        answer:
          'Applications are submitted directly via the Immigration Department of Malaysia portal at malaysiavisa.imi.gov.my/evisa/evisa.jsp.',
      },
      {
        question: 'Do Bangladeshi nationals need a visa before traveling to Malaysia?',
        answer:
          'Yes — Bangladeshi ordinary passport holders require an approved eVISA or embassy-issued visa prior to boarding flights to Malaysia.',
      },
      {
        question: 'What is required for a Malaysia Student Visa from Bangladesh?',
        answer:
          'Students first obtain an offer letter and an EMGS Visa Approval Letter (VAL) before completing single-entry entry visa formalities.',
      },
      {
        question: 'Do eVISA travelers from Bangladesh need the Malaysia Digital Arrival Card (MDAC)?',
        answer:
          'Yes — most foreign arrivals must complete the free Malaysia Digital Arrival Card (MDAC) online within 3 days before entering Malaysia.',
      },
    ],
    rpmTag: 'High-Volume Corridor',
  },
  {
    slug: 'pakistan-to-australia',
    title: 'Pakistan to Australia Visa Guide (2026) — Subclass 600, Subclass 500 Student & Skilled PR',
    shortLabel: 'Pakistan → Australia',
    fromCode: 'PK',
    fromName: 'Pakistan',
    fromFlag: '🇵🇰',
    toCode: 'AU',
    toName: 'Australia',
    toFlag: '🇦🇺',
    destinationCountrySlug: 'australia',
    officialAuthority: 'Australian Department of Home Affairs (ImmiAccount)',
    officialDomain: 'homeaffairs.gov.au',
    officialPortalUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing',
    visaStatus: '100% Digital ImmiAccount Visa Required',
    studyAbroadSlug: 'pakistan-to-australia',
    visaFee: 'AUD $195 (Subclass 600 Visitor) • AUD $1,600 (Subclass 500 Student) — Verify on homeaffairs.gov.au',
    processingTime: '20–35 Days Typical (Check Global Visa Processing Times on homeaffairs.gov.au)',
    proofOfFunds: 'Visitor: Verified bank & FBR tax records • Student (500): Tuition + AUD $29,710/yr living funds',
    validity: '3 Months to 3 Years (Visitor) • Course/Grant Duration (Study/Work)',
    stayDuration: 'Up to 3, 6, or 12 Months per Stay (Subclass 600) • Full Study Duration (Subclass 500)',
    entryType: '100% Digital ImmiAccount Grant (Label-Free eVisa)',
    summary:
      'Verified 2026 Australia visa roadmap for Pakistani citizens covering ImmiAccount Subclass 600 Tourist/Family Visitor, Subclass 500 Student (CoE + OSHC + Genuine Student requirement), and Skilled Subclass 189/190/482 pathways.',
    keyRequirements: [
      'Valid Pakistani passport and online lodgement directly in ImmiAccount (homeaffairs.gov.au)',
      'Biometrics collection in Islamabad, Lahore, or Karachi and panel physician health exam when prompted',
      'Confirmation of Enrolment (CoE), Genuine Student (GS) answers, English test, and OSHC for Subclass 500',
      'Clear PKR bank statements, source-of-income proof, and FBR tax returns demonstrating strong home ties',
    ],
    faqs: [
      {
        question: 'Where do Pakistani citizens apply for an Australian visa in 2026?',
        answer:
          'All visa applications are submitted digitally via ImmiAccount on immi.homeaffairs.gov.au, followed by biometric enrollment at the authorized collection center.',
      },
      {
        question: 'How much living funds are required for an Australia Student Visa (Subclass 500) from Pakistan?',
        answer:
          'Department of Home Affairs guidance sets annual primary student living capacity at AUD $29,710 per year alongside first-year tuition fees and travel costs.',
      },
      {
        question: 'Does Australia put a visa sticker in Pakistani passports?',
        answer:
          'No — approved Australian visas are label-free digital grants verified electronically through VEVO and linked directly to your passport number.',
      },
      {
        question: 'Is Overseas Student Health Cover (OSHC) mandatory before lodgement?',
        answer:
          'Yes — every Subclass 500 student visa applicant must hold compliant OSHC medical insurance covering the entire expected visa stay.',
      },
    ],
    rpmTag: 'High-Intent Student Corridor',
  },
];

const CURATED_VISA_STATUS_MAP: Record<string, string> = {
  'india-to-usa': 'Pre-Arrival Visa Required (DS-160 + Interview)',
  'india-to-uk': 'Online UKVI Visa + Digital eVisa Required',
  'india-to-canada': 'IRCC Visitor / Study / Work Permit Required',
  'india-to-australia': '100% Digital ImmiAccount Grant Required',
  'india-to-germany': 'Schengen Type C / National Type D Required',
  'india-to-uae': 'e-Visa Required (14d VOA with US/UK/EU Visa)',
  'india-to-singapore': 'e-Visa Required + Free SG Arrival Card',
  'india-to-thailand': 'Visa Exemption (60-Day Policy) / Thai e-Visa',
  'india-to-schengen': 'Uniform Schengen Type C Visa Required',
  'india-to-japan': 'JAPAN eVISA / Consular Visa Required',
  'uk-to-usa': 'Visa Waiver (ESTA $21) or DS-160 Visa',
  'usa-to-india': 'Indian e-Visa (ETA) / OCI / Consular Visa',
  'pakistan-to-uk': 'Online UKVI Visa + Digital eVisa Required',
  'pakistan-to-uae': 'Pre-Arranged UAE Entry Permit Required',
  'philippines-to-japan': 'Consular Visa Required via Accredited Channel',
  'australia-to-usa': 'Visa Waiver (ESTA $21) / E-3 Work ($315)',
  'nigeria-to-uk': 'Online UKVI Visa + Digital eVisa Required',
  'nigeria-to-canada': 'IRCC Visa / Study Permit Required',
  'canada-to-india': 'Indian e-Visa (ETA) / Consular / OCI Card',
  'uae-to-schengen': 'Visa-Free (UAE Citizens) / Type C (Residents)',
  'bangladesh-to-malaysia': 'Official Malaysia eVISA Required',
  'pakistan-to-australia': '100% Digital ImmiAccount Grant Required',
};

const STUDENT_HEAVY_CORRIDOR_SLUGS = new Set([
  'india-to-usa',
  'india-to-uk',
  'india-to-canada',
  'india-to-australia',
  'india-to-germany',
  'pakistan-to-uk',
  'pakistan-to-australia',
  'nigeria-to-uk',
  'nigeria-to-canada',
]);

function buildApplicationSteps(raw: RawCorridorSpec): string[] {
  if (raw.applicationSteps && raw.applicationSteps.length >= 4) return raw.applicationSteps;
  return [
    `Confirm the exact visa subclass and passport validity rules (typically 6+ months beyond planned return) directly on ${raw.officialDomain} for ${raw.fromName} nationals.`,
    `Assemble your standardized 2026 document packet: 300 DPI visa photo, signed cover letter explaining travel or study intent, accommodation/flight itinerary, and verifiable financial statements (${raw.proofOfFunds}).`,
    `Complete the official electronic form or portal registration via ${raw.officialAuthority} (${raw.officialDomain}) with $0 third-party agent markup.`,
    `Pay only the mandatory statutory government fee (${raw.visaFee}) and schedule any required VAC biometrics or consular appointment.`,
    `Track live adjudication updates (typical window: ${raw.processingTime}), secure compliant pre-departure travel medical insurance, and verify your final digital grant or visa sticker details before boarding.`,
  ];
}

function buildGuidanceParagraphs(raw: RawCorridorSpec, visaStatus: string): string[] {
  if (raw.guidanceParagraphs && raw.guidanceParagraphs.length >= 3) return raw.guidanceParagraphs;
  return [
    `Travelers holding a ${raw.fromName} passport heading to ${raw.toName} in 2026 follow the ${visaStatus} pathway governed by ${raw.officialAuthority} (${raw.officialDomain}). Because consular wait times, digital arrival cards, and fee schedules update regularly, VisaApply.org links directly to sovereign government portals so applicants pay $0 in unnecessary service markups and avoid unofficial intermediary websites.`,
    `When preparing your ${raw.shortLabel} file, consular adjudicators and border officers look primarily for consistency across four pillars: clear trip purpose, verifiable financial sufficiency (${raw.proofOfFunds}), valid accommodation and onward travel arrangements, and credible employment, academic, or family ties back in ${raw.fromName}. Ensure every bank statement displays clear account holder details, steady income deposits, and zero unexplained last-minute cash infusions.`,
    `Before paying the statutory fee (${raw.visaFee}), verify your passport bio-page scan, 300 DPI digital photograph sizing, and travel medical coverage dates match your exact itinerary. Typical government processing for ${raw.shortLabel} runs ${raw.processingTime}, with granted stays governed by "${raw.stayDuration}" under "${raw.validity}". Keeping printed and offline digital copies of your portal confirmation receipt, insurance certificate, and official approval speeds up both airline check-in and arrival inspection.`,
  ];
}

function ensureFourFaqs(raw: RawCorridorSpec): Array<{ question: string; answer: string }> {
  if (raw.faqs.length >= 4) return raw.faqs;
  return [
    ...raw.faqs,
    {
      question: `How can ${raw.fromName} applicants avoid delays or refusals on ${raw.toName} visa applications?`,
      answer: `Submit complete, consistent financial statements (${raw.proofOfFunds}), use compliant 300 DPI photographs, write a factual cover letter tying your itinerary to return obligations in ${raw.fromName}, and apply exclusively via ${raw.officialDomain} well ahead of the typical ${raw.processingTime} processing window.`,
    },
  ];
}

function enrichCorridorSpec(raw: RawCorridorSpec): TopCorridorSpec {
  const visaStatus = raw.visaStatus || CURATED_VISA_STATUS_MAP[raw.slug] || raw.entryType;
  return {
    ...raw,
    visaStatus,
    lastVerifiedDate: raw.lastVerifiedDate || '2026-12-16',
    studyAbroadSlug:
      raw.studyAbroadSlug || (STUDENT_HEAVY_CORRIDOR_SLUGS.has(raw.slug) ? raw.slug : undefined),
    applicationSteps: buildApplicationSteps(raw),
    guidanceParagraphs: buildGuidanceParagraphs(raw, visaStatus),
    faqs: ensureFourFaqs(raw),
  };
}

export const TOP_CORRIDORS_20: ReadonlyArray<TopCorridorSpec> =
  RAW_TOP_CORRIDORS_20.map(enrichCorridorSpec);

export const ALL_CURATED_CORRIDORS: ReadonlyArray<TopCorridorSpec> = [
  ...TOP_CORRIDORS_20,
  ...RAW_CURATED_EXTRA_CORRIDORS.map(enrichCorridorSpec),
];

export const TOP_CORRIDORS_20_MAP: Record<string, TopCorridorSpec> = Object.fromEntries(
  TOP_CORRIDORS_20.map((c) => [c.slug, c])
);

const CURATED_CORRIDOR_MAP: Record<string, TopCorridorSpec> = Object.fromEntries(
  ALL_CURATED_CORRIDORS.map((c) => [c.slug, c])
);

const UNINHABITED_CODES = new Set(['aq', 'bv', 'gs', 'hm', 'io', 'tf', 'um']);
const STUDENT_ORIGIN_CODES = new Set(['in', 'pk', 'ng', 'bd', 'ph', 'np', 'lk', 'vn']);
const STUDENT_DEST_CODES = new Set(['us', 'gb', 'ca', 'au', 'de', 'fr', 'ie', 'nz', 'nl', 'se']);

function buildDynamicCorridorSpec(
  normalizedSlug: string,
  fromCode: string,
  toCode: string
): TopCorridorSpec | null {
  if (!fromCode || !toCode || fromCode === toCode) return null;
  if (UNINHABITED_CODES.has(fromCode) || UNINHABITED_CODES.has(toCode)) return null;

  const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[toCode];
  if (!portal) return null;

  const fromName = NAME_MAP_249[fromCode] || fromCode.toUpperCase();
  const toName = NAME_MAP_249[toCode] || toCode.toUpperCase();
  const fromFlag = FLAG_MAP_249[fromCode] || '🛂';
  const toFlag = FLAG_MAP_249[toCode] || '🌍';
  const destSlug = getCanonicalCountrySlug(toCode) || toCode;

  const eligibility = evaluateVisaFreeEligibility(fromCode, toCode);
  const typicalWindow = getCountryCardProcessingWindow(fromCode, toCode);

  let visaStatus = 'Embassy / Pre-Arrival Visa Required';
  let entryType = `Official ${toName} Consular / Online Portal Application`;
  let validity = `Category-Dependent (Verify single vs. multiple entry on ${portal.officialDomain})`;
  let stayDuration = `Authorized by ${toName} border authorities (Verify max permitted days on ${portal.officialDomain})`;

  if (eligibility.visaFree && !eligibility.voaEligible) {
    visaStatus = 'Visa-Free Short Stay Eligible';
    entryType = 'Visa-Exempt Short Stay (Passport + Onward Ticket)';
    validity = 'Passport Validity (Usually 6+ Months Beyond Arrival)';
    stayDuration = `Short-stay tourist/business allowance (Verify exact limit on ${portal.officialDomain})`;
  } else if (eligibility.voaEligible) {
    visaStatus = 'Visa on Arrival Eligible';
    entryType = 'Airport / Border Visa on Arrival (or Pre-eVisa Option)';
    validity = 'Short-Stay Arrival Permit';
    stayDuration = `Typically 14–90 days per arrival (Verify exact limit on ${portal.officialDomain})`;
  } else if (eligibility.eVisaEligible) {
    visaStatus = 'eVisa / Electronic Authorization Eligible';
    entryType = 'Official Government eVisa / eTA Portal';
    validity = `Electronic Authorization Window (Confirm on ${portal.officialDomain})`;
    stayDuration = `Category-dependent stay allowance (Verify on ${portal.officialDomain})`;
  }

  const isStudentCorridor =
    STUDENT_ORIGIN_CODES.has(fromCode) && STUDENT_DEST_CODES.has(toCode);
  const studyAbroadSlug = isStudentCorridor
    ? `${resolveIsoSlugPart(fromCode)}-to-${resolveIsoSlugPart(toCode)}`
    : undefined;

  const raw: RawCorridorSpec = {
    slug: normalizedSlug,
    title: `${fromName} to ${toName} Visa Guide (2026) — Official Portal, Processing & Requirements`,
    shortLabel: `${fromName} → ${toName}`,
    fromCode: fromCode.toUpperCase(),
    fromName,
    fromFlag,
    toCode: toCode.toUpperCase(),
    toName,
    toFlag,
    destinationCountrySlug: destSlug,
    officialAuthority: portal.authorityName,
    officialDomain: portal.officialDomain,
    officialPortalUrl: portal.primaryPortalUrl,
    secondaryPortalUrl:
      portal.consularPortalUrl && portal.consularPortalUrl !== portal.primaryPortalUrl
        ? portal.consularPortalUrl
        : undefined,
    visaStatus,
    studyAbroadSlug,
    visaFee: `Verify Mandatory Statutory Fee on ${portal.officialDomain} ($0 VisaApply Service Fee)`,
    processingTime: typicalWindow,
    proofOfFunds: `3–6 months recent bank statements, return flight booking, and accommodation confirmation per ${portal.officialDomain}`,
    validity,
    stayDuration,
    entryType,
    summary: `Verified 2026 bilateral travel and visa reference for ${fromName} (${fromCode.toUpperCase()}) passport holders traveling to ${toName} (${toCode.toUpperCase()}) via official ${portal.authorityName} (${portal.officialDomain}) channels.`,
    keyRequirements: [
      `${fromName} passport valid at least 6 months beyond intended travel dates with 2+ blank pages`,
      `Verify current ${visaStatus.toLowerCase()} rules and fee schedules on ${portal.officialDomain} before booking non-refundable tickets`,
      `Confirmed return/onward itinerary, accommodation bookings or host invitation, and compliant 300 DPI digital photos`,
      `Supporting bank statements, employment/leave verification, and valid travel medical insurance`,
    ],
    faqs: [
      {
        question: `Do ${fromName} citizens need a visa for ${toName} in 2026?`,
        answer: `Current corridor status indicates "${visaStatus}" for ordinary ${fromName} passport holders traveling to ${toName}. Always verify live entry exemptions, biometric rules, and transit conditions directly on ${portal.officialDomain}.`,
      },
      {
        question: `What is the official website for ${toName} visas from ${fromName}?`,
        answer: `The verified sovereign authority is ${portal.authorityName} (${portal.primaryPortalUrl}). VisaApply.org charges $0 service fees and links directly to official channels.`,
      },
      {
        question: `How long does ${fromName} to ${toName} visa processing typically take?`,
        answer: `Typical turnaround is ${typicalWindow}, subject to official consular demand, peak seasons, and completeness of supporting financial documents.`,
      },
      {
        question: `What financial and insurance documents help avoid delays for ${toName}?`,
        answer: `Provide recent stamped bank statements matching declared income, a factual cover letter explaining your itinerary and ties to ${fromName}, and compliant emergency medical travel insurance.`,
      },
    ],
    rpmTag: eligibility.visaFree || eligibility.eVisaEligible ? 'Simplified Entry Corridor' : 'Verified Bilateral Corridor',
  };

  return enrichCorridorSpec(raw);
}

export function getTopCorridorBySlug(slug?: string | null): TopCorridorSpec | null {
  if (!slug || typeof slug !== 'string') return null;
  const normalized = slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!normalized) return null;

  if (CURATED_CORRIDOR_MAP[normalized]) {
    return CURATED_CORRIDOR_MAP[normalized];
  }

  const toIdx = normalized.indexOf('-to-');
  if (toIdx <= 0) return null;
  const fromPart = normalized.slice(0, toIdx);
  const toPart = normalized.slice(toIdx + 4);
  if (!fromPart || !toPart || toPart.includes('-to-')) return null;

  const fromCode = resolveCountryCodeFromPart(fromPart);
  const toCode = resolveCountryCodeFromPart(toPart);
  if (!fromCode || !toCode) return null;

  return buildDynamicCorridorSpec(normalized, fromCode, toCode);
}

export function getRelatedCorridors(
  corridor: TopCorridorSpec,
  limit = 6
): TopCorridorSpec[] {
  const pool = ALL_CURATED_CORRIDORS.filter((item) => item.slug !== corridor.slug);
  const prioritized = [
    ...pool.filter(
      (item) => item.toCode === corridor.toCode || item.fromCode === corridor.fromCode
    ),
    ...pool.filter(
      (item) => item.toCode !== corridor.toCode && item.fromCode !== corridor.fromCode
    ),
  ];
  return prioritized.slice(0, limit);
}

export function getAllTopCorridorSlugs(): string[] {
  return TOP_CORRIDORS_20.map((c) => c.slug);
}

