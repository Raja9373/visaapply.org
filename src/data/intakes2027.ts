export const INTAKES_2027_ROUTE_PATH = '/2027-pr-work-permit-intakes';

export const INTAKES_2027_TITLE =
  '2027 PR & Work Permit Intakes — Open & Upcoming Pathways | VisaApply';

export const INTAKES_2027_DESCRIPTION =
  'Track open and upcoming January 2027 PR and work permit pathways across Canada, Australia, UK, Germany, and New Zealand with official government portal links.';

export const INTAKES_2027_CANONICAL_URL = `https://www.visaapply.org${INTAKES_2027_ROUTE_PATH}`;

export const INTAKES_2027_BREADCRUMB_NAME = '2027 PR & Work Permit Intakes';

export const INTAKES_2027_H1 =
  '2027 PR & Work Permit Intakes — Open & Upcoming Pathways';

export const INTAKES_2027_QUICK_ANSWER =
  'The 2027 PR and work permit tracker maps open, rolling, and draw-based pathways across Canada, Australia, the UK, Germany, New Zealand, Ireland, the Netherlands, Portugal, and Japan. Use the filters to compare eligibility and official government portals, and always verify final quotas, draw dates, and salary thresholds directly on sovereign immigration websites.';

export const INTAKES_2027_FAQ_HEADING =
  'Frequently Asked Questions — 2027 PR & Work Permit Intakes';

export interface IntakesFaqItem {
  question: string;
  answer: string;
}

export const INTAKES_2027_FAQS: ReadonlyArray<IntakesFaqItem> = [
  {
    question: 'Do major PR and work permit programs open new quotas in January 2027?',
    answer:
      'Many governments run continuous application systems rather than a single January launch, while certain annual allocations—such as Canadian Provincial Nominee Program (PNP) stream quotas and select employer-sponsored caps—refresh at the start of a calendar or program year. Always check the official immigration portal for exact opening announcements before preparing paid filings.',
  },
  {
    question: 'What is the difference between rolling, draw-based, and quota-based intakes?',
    answer:
      'Open or rolling pathways accept eligible applications year-round whenever you meet statutory criteria (such as UK Skilled Worker or Germany EU Blue Card). Draw-based systems (such as Canada Express Entry and Australia SkillSelect Subclass 189/190/491) require submitting an Expression of Interest and waiting for an Invitation to Apply. Quota-based streams pause once an annual allocation fills until the next official release.',
  },
  {
    question: 'How should I verify official 2027 salary thresholds, fees, and draw dates?',
    answer:
      'Thresholds such as minimum sponsored salaries, settlement funds, language test scores, and government filing fees are updated periodically by statute and ministerial notices. Confirm every number directly on the sovereign government authority linked in each pathway card (such as canada.ca, immi.homeaffairs.gov.au, gov.uk, make-it-in-germany.com, or immigration.govt.nz) before submitting an application or paying fees.',
  },
];

export type IntakeCategory = 'PR' | 'Work Permit' | 'Post-Study';

export type IntakeStatus =
  | 'Open Now'
  | 'Opening Jan 2027'
  | 'Rolling / Draw-Based'
  | 'Check Official Notice';

export interface IntakePathwayEntry {
  id: string;
  iso2: string;
  countryName: string;
  programName: string;
  category: IntakeCategory;
  status: IntakeStatus;
  intakeWindow: string;
  keyCriteriaSummary: string;
  officialAuthorityName: string;
  officialPortalUrl: string;
  internalProgramPath: string;
}

/**
 * Factual, zero-fabrication dataset covering major PR, Work Permit, and Post-Study pathways across 9 destinations.
 * Exact draw dates, annual caps, and updated statutory thresholds are intentionally deferred to the linked official HTTPS portals.
 */
export const INTAKES_2027_PATHWAYS: ReadonlyArray<IntakePathwayEntry> = [
  // Canada
  {
    id: 'ca-express-entry',
    iso2: 'ca',
    countryName: 'Canada',
    programName: 'Express Entry (FSW / CEC / FST)',
    category: 'PR',
    status: 'Rolling / Draw-Based',
    intakeWindow: 'Year-round profile intake; invitations issued in periodic IRCC general and category-based draws (check official rounds page).',
    keyCriteriaSummary: 'Points-based CRS ranking covering age, education, skilled work experience, official language scores, and Canadian ties.',
    officialAuthorityName: 'IRCC (Canada.ca)',
    officialPortalUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry.html',
    internalProgramPath: '/immigration/ca',
  },
  {
    id: 'ca-pnp-streams',
    iso2: 'ca',
    countryName: 'Canada',
    programName: 'Provincial Nominee Program (PNP) Streams',
    category: 'PR',
    status: 'Opening Jan 2027',
    intakeWindow: 'Annual provincial/territorial allocations typically reset at the start of the calendar year; individual streams open and pause based on quota.',
    keyCriteriaSummary: 'Requires provincial nomination aligned with local labor shortages, regional job offers, or Express Entry alignment.',
    officialAuthorityName: 'IRCC Provincial Nominees',
    officialPortalUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/provincial-nominees.html',
    internalProgramPath: '/immigration/ca',
  },
  {
    id: 'ca-pgwp',
    iso2: 'ca',
    countryName: 'Canada',
    programName: 'Post-Graduation Work Permit (PGWP)',
    category: 'Post-Study',
    status: 'Check Official Notice',
    intakeWindow: 'Continuous intake within statutory post-completion deadline; verify 2026–2027 field-of-study and language rule updates on IRCC.',
    keyCriteriaSummary: 'Open work permit for eligible graduates of Designated Learning Institutions (DLIs) meeting current program-level and language rules.',
    officialAuthorityName: 'IRCC PGWP Portal',
    officialPortalUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation.html',
    internalProgramPath: '/immigration/ca',
  },

  // Australia
  {
    id: 'au-subclass-189',
    iso2: 'au',
    countryName: 'Australia',
    programName: 'Skilled Independent Visa (Subclass 189)',
    category: 'PR',
    status: 'Rolling / Draw-Based',
    intakeWindow: 'Expression of Interest (EOI) accepted year-round in SkillSelect; invitation rounds occur periodically based on occupational demand.',
    keyCriteriaSummary: 'Points-tested permanent visa without employer or state sponsorship; requires skills assessment and eligible occupation listing.',
    officialAuthorityName: 'Australian Dept. of Home Affairs',
    officialPortalUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189',
    internalProgramPath: '/immigration/au',
  },
  {
    id: 'au-subclass-190',
    iso2: 'au',
    countryName: 'Australia',
    programName: 'Skilled Nominated Visa (Subclass 190)',
    category: 'PR',
    status: 'Rolling / Draw-Based',
    intakeWindow: 'State and territory nomination intakes follow program-year allocations; verify live open/closed status with each state migration office.',
    keyCriteriaSummary: 'Points-tested permanent visa requiring nomination by an Australian state or territory government and a positive skills assessment.',
    officialAuthorityName: 'Australian Dept. of Home Affairs',
    officialPortalUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-nominated-190',
    internalProgramPath: '/immigration/au',
  },
  {
    id: 'au-subclass-491',
    iso2: 'au',
    countryName: 'Australia',
    programName: 'Skilled Work Regional Visa (Subclass 491)',
    category: 'PR',
    status: 'Rolling / Draw-Based',
    intakeWindow: 'EOI intake runs continuously; state/territory regional nomination windows depend on active annual allocations.',
    keyCriteriaSummary: 'Provisional 5-year regional pathway (state/territory nominated or family sponsored) leading to permanent Subclass 191 after meeting criteria.',
    officialAuthorityName: 'Australian Dept. of Home Affairs',
    officialPortalUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-work-regional-491',
    internalProgramPath: '/immigration/au',
  },
  {
    id: 'au-skills-in-demand-482',
    iso2: 'au',
    countryName: 'Australia',
    programName: 'Skills in Demand Visa (Subclass 482)',
    category: 'Work Permit',
    status: 'Open Now',
    intakeWindow: 'Open year-round for employer-sponsored nominations meeting active income thresholds and occupation streams.',
    keyCriteriaSummary: 'Employer-sponsored temporary skilled work visa with pathways to permanent residency; verify current TSMIT/core income threshold on Home Affairs.',
    officialAuthorityName: 'Australian Dept. of Home Affairs',
    officialPortalUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skills-in-demand-482',
    internalProgramPath: '/immigration/au',
  },

  // United Kingdom
  {
    id: 'gb-skilled-worker',
    iso2: 'gb',
    countryName: 'United Kingdom',
    programName: 'Skilled Worker Visa',
    category: 'Work Permit',
    status: 'Open Now',
    intakeWindow: 'Open year-round; no overall annual application cap on Certificate of Sponsorship (CoS) grants meeting statutory thresholds.',
    keyCriteriaSummary: 'Requires a licensed UK sponsor, eligible SOC occupation code, English language proof, and active statutory salary threshold.',
    officialAuthorityName: 'GOV.UK (UKVI)',
    officialPortalUrl: 'https://www.gov.uk/skilled-worker-visa',
    internalProgramPath: '/immigration/gb',
  },
  {
    id: 'gb-graduate-route',
    iso2: 'gb',
    countryName: 'United Kingdom',
    programName: 'Graduate Visa Route',
    category: 'Post-Study',
    status: 'Check Official Notice',
    intakeWindow: 'Open continuously for eligible UK graduates; confirm current duration rules and fee schedules on GOV.UK prior to applying.',
    keyCriteriaSummary: 'Unsponsored post-study work permission for graduates who completed an eligible degree at a compliant UK higher education sponsor.',
    officialAuthorityName: 'GOV.UK (UKVI)',
    officialPortalUrl: 'https://www.gov.uk/graduate-visa',
    internalProgramPath: '/immigration/gb',
  },

  // Germany
  {
    id: 'de-chancenkarte',
    iso2: 'de',
    countryName: 'Germany',
    programName: 'Opportunity Card (Chancenkarte)',
    category: 'Work Permit',
    status: 'Open Now',
    intakeWindow: 'Open year-round through German diplomatic missions abroad and local immigration offices; check appointment availability.',
    keyCriteriaSummary: 'Job-seeker residence pathway via either recognized qualification equivalence or points-based criteria (language, experience, age, ties) plus proof of funds.',
    officialAuthorityName: 'Make it in Germany (Federal Portal)',
    officialPortalUrl: 'https://www.make-it-in-germany.com/en/visa-residence/types/job-search-opportunity-card',
    internalProgramPath: '/immigration/de',
  },
  {
    id: 'de-eu-blue-card',
    iso2: 'de',
    countryName: 'Germany',
    programName: 'EU Blue Card (Germany)',
    category: 'PR',
    status: 'Open Now',
    intakeWindow: 'Open year-round; no national intake quota. Annual salary thresholds are updated each January—confirm active 2027 figures officially.',
    keyCriteriaSummary: 'Fast-track residence and work permit for qualified professionals with a qualifying job offer meeting standard or bottleneck salary floors.',
    officialAuthorityName: 'Make it in Germany (Federal Portal)',
    officialPortalUrl: 'https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card',
    internalProgramPath: '/immigration/de',
  },

  // New Zealand
  {
    id: 'nz-green-list',
    iso2: 'nz',
    countryName: 'New Zealand',
    programName: 'Green List Residence (Straight to Residence / Work to Residence)',
    category: 'PR',
    status: 'Open Now',
    intakeWindow: 'Continuous intake for eligible Green List Tier 1 and Tier 2 roles; occupational lists and median-wage thresholds are reviewed periodically.',
    keyCriteriaSummary: 'Requires a job or job offer from an accredited New Zealand employer in a qualifying Green List role meeting specified registration/experience criteria.',
    officialAuthorityName: 'Immigration New Zealand (INZ)',
    officialPortalUrl: 'https://www.immigration.govt.nz/new-zealand-visas/preparing-a-visa-application/working-in-nz/qualifications-for-work/green-list-occupations',
    internalProgramPath: '/immigration/nz',
  },
  {
    id: 'nz-aewv',
    iso2: 'nz',
    countryName: 'New Zealand',
    programName: 'Accredited Employer Work Visa (AEWV)',
    category: 'Work Permit',
    status: 'Check Official Notice',
    intakeWindow: 'Open continuously subject to active Job Check rules and policy settings; verify latest INZ skill/experience updates before applying.',
    keyCriteriaSummary: 'Employer-led work visa requiring an accredited NZ employer, approved Job Check, and applicant qualifications matching the role.',
    officialAuthorityName: 'Immigration New Zealand (INZ)',
    officialPortalUrl: 'https://www.immigration.govt.nz/new-zealand-visas/visas/visa/accredited-employer-work-visa',
    internalProgramPath: '/immigration/nz',
  },

  // Ireland
  {
    id: 'ie-critical-skills',
    iso2: 'ie',
    countryName: 'Ireland',
    programName: 'Critical Skills Employment Permit (CSEP)',
    category: 'Work Permit',
    status: 'Open Now',
    intakeWindow: 'Accepts applications year-round via DETE online portal; check current processing queue and salary threshold schedule.',
    keyCriteriaSummary: 'Targets high-demand roles on the Critical Skills Occupations List with a minimum 2-year job offer and statutory remuneration threshold; leads to Stamp 4.',
    officialAuthorityName: 'Dept. of Enterprise, Trade and Employment (DETE)',
    officialPortalUrl: 'https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/permit-types/critical-skills-employment-permit/',
    internalProgramPath: '/immigration/ie',
  },

  // Netherlands
  {
    id: 'nl-hsm',
    iso2: 'nl',
    countryName: 'Netherlands',
    programName: 'Highly Skilled Migrant (Kennismigrant)',
    category: 'Work Permit',
    status: 'Opening Jan 2027',
    intakeWindow: 'Open year-round for IND-recognized sponsors; statutory gross monthly salary thresholds adjust annually each January 1.',
    keyCriteriaSummary: 'Requires employment with an IND-recognized sponsor and gross monthly salary meeting age- and status-specific thresholds published by IND.',
    officialAuthorityName: 'IND Netherlands',
    officialPortalUrl: 'https://ind.nl/en/residence-permits/work/highly-skilled-migrant',
    internalProgramPath: '/immigration/nl',
  },

  // Portugal
  {
    id: 'pt-d7-digital-nomad-job-seeker',
    iso2: 'pt',
    countryName: 'Portugal',
    programName: 'D7 Passive Income, Digital Nomad (D8) & Job Seeker Visas',
    category: 'PR',
    status: 'Check Official Notice',
    intakeWindow: 'Rolling consular intake subject to appointment availability; verify current statutory minimum-wage multipliers and AIMA residency rules.',
    keyCriteriaSummary: 'National long-stay pathways for remote workers (D8), passive income holders (D7), or job seekers requiring proof of income/funds, accommodation, and insurance.',
    officialAuthorityName: 'Portuguese Ministry of Foreign Affairs (Vistos)',
    officialPortalUrl: 'https://vistos.mne.gov.pt/en/national-visas/general-information/type-of-visa',
    internalProgramPath: '/immigration/pt',
  },

  // Japan
  {
    id: 'jp-ssw-hsp',
    iso2: 'jp',
    countryName: 'Japan',
    programName: 'Specified Skilled Worker (SSW) & Highly Skilled Professional (HSP)',
    category: 'Work Permit',
    status: 'Open Now',
    intakeWindow: 'Open year-round via Immigration Services Agency of Japan (ISA); SSW sector exams and industry caps follow official ISA schedules.',
    keyCriteriaSummary: 'SSW covers designated industry sectors requiring skill/Japanese exams; HSP uses a points system offering accelerated permanent residency eligibility.',
    officialAuthorityName: 'Immigration Services Agency of Japan (ISA)',
    officialPortalUrl: 'https://www.moj.go.jp/isa/applications/ssw/index.html',
    internalProgramPath: '/immigration/jp',
  },
];

export type IntakeFilterKey =
  | 'all'
  | 'Open Now'
  | 'Opening Jan 2027'
  | 'PR'
  | 'Work Permit';

export function filterIntakes2027(
  items: ReadonlyArray<IntakePathwayEntry>,
  searchQuery: string,
  filterKey: IntakeFilterKey
): IntakePathwayEntry[] {
  const q = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    if (filterKey === 'Open Now' && item.status !== 'Open Now') return false;
    if (filterKey === 'Opening Jan 2027' && item.status !== 'Opening Jan 2027') return false;
    if (filterKey === 'PR' && item.category !== 'PR') return false;
    if (filterKey === 'Work Permit' && item.category !== 'Work Permit') return false;

    if (!q) return true;
    return (
      item.countryName.toLowerCase().includes(q) ||
      item.iso2.toLowerCase().includes(q) ||
      item.programName.toLowerCase().includes(q) ||
      item.keyCriteriaSummary.toLowerCase().includes(q) ||
      item.officialAuthorityName.toLowerCase().includes(q)
    );
  });
}
