import { marked } from 'marked';
import type { Article } from '../components/BlogArticleView';

/**
 * Canonical published editorial guide slugs verified in `data/editorial/published/*.md`
 * and emitted in `public/catalog/index-editorial.*.json`.
 */
export const CANONICAL_PUBLISHED_GUIDE_SLUGS = [
  'in-to-ca-tourist',
  'us-to-uk-tourist',
  'ga-to-fj-student',
  'ga-to-fj-work',
  'jp-to-ae-business',
  'schengen-90-180-ees-etias-guide',
  'proof-of-funds-bank-statement-standards',
  '221g-administrative-processing-refusal-appeal-playbook',
] as const;

/**
 * Retired legacy synthetic guide slugs that must never be returned by `/api/guides`
 * or hydrated publicly. (All 3 prior draft editorial guides graduated to verified
 * published status in Phase 9.41.)
 */
export const EXCLUDED_EDITORIAL_SLUGS = new Set<string>([
  // Retired legacy synthetic/unverified guides
  'india-to-canada-work-visa-atlxt',
  'usa-to-schengen-tourist-visa-2026-complete-guide-7d0ed',
  'india-to-uk-visitor-visa-2026-complete-guide-157ax',
  'india-to-usa-student-visa-2026-complete-guide-8432s',
  'india-to-uae-dubai-tourist-visa-2026-complete-guide-7o1ju',
  'in-to-au-work',
  'in-to-de-student',
  'in-to-sg-tourist',
]);

export const DEFAULT_PUBLISHED_GUIDES: Article[] = [
  {
    slug: 'in-to-ca-tourist',
    title: 'India to Canada Tourist Visa (Visitor Visa) Complete Guide',
    description:
      'Planning a trip from India to Canada? This guide covers official IRCC requirements for a Canadian Visitor Visa (Temporary Resident Visa - TRV).',
    from: 'IN',
    to: 'CA',
    type: 'tourist',
    originCountryIso: 'IN',
    destinationCountryIso: 'CA',
    category: 'tourist',
    editorialStatus: 'published' as const,
    schemaVersion: '2.0.0',
    date: '2026-11-23',
    publishedDate: '2026-11-23',
    publicationDate: '2026-11-23',
    updatedDate: '2026-11-23',
    createdAt: '2026-11-23T00:00:00.000Z',
    updatedAt: '2026-11-23T00:00:00.000Z',
    fees: 'Verify current fee on official IRCC portal (canada.ca)',
    docs: 'Valid Passport, Proof of Financial Support, Travel Itinerary & Purpose of Visit, Ties to Home Country',
    excerpt:
      'Planning a trip from India to Canada? This guide covers official IRCC requirements for a Canadian Visitor Visa (Temporary Resident Visa - TRV).',
    officialReferences: [
      {
        label: 'IRCC Visit Canada Official Portal',
        url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html',
        authorityName: 'Immigration, Refugees and Citizenship Canada (IRCC)',
      },
    ],
    content: `# India to Canada Tourist Visa (Visitor Visa) Complete Guide

Planning a trip from India to Canada? This guide outlines the general framework for applying for a Canadian Visitor Visa (Temporary Resident Visa - TRV) through Immigration, Refugees and Citizenship Canada (IRCC).

## 1. Overview & Eligibility
Citizens of India holding an ordinary passport generally require a Temporary Resident Visa (TRV) to enter Canada for tourism, visiting family, or short business visits. Applicants must demonstrate that they meet IRCC entry requirements and intend to leave Canada at the end of their authorized stay.

## 2. Official Visa Fees & Biometrics
Visa application fees and biometric collection requirements are set by the Government of Canada and are subject to regulatory updates. Always verify current fee amounts directly on the official IRCC fee schedule before submitting payment.

## 3. Core Supporting Documentation
1. **Valid Passport:** Must meet IRCC validity and blank-page requirements.
2. **Proof of Financial Support:** Recent bank statements or financial documentation demonstrating sufficient funds for the duration of the stay.
3. **Travel Itinerary & Purpose of Visit:** Details of planned travel, accommodation arrangements, or an invitation letter if visiting family or friends.
4. **Ties to Home Country:** Employment verification, leave approval, business registration, or family ties demonstrating intent to return after the visit.

## 4. Official Application Process
1. **Review Official Eligibility:** Check current requirements on the Government of Canada Visit Canada portal.
2. **Submit Online Application:** Create an account and complete the required visitor visa forms via the official IRCC online portal.
3. **Upload Supporting Documents:** Provide clear digital copies of required identification and supporting documents.
4. **Biometrics Appointment:** If instructed by IRCC via a Biometric Instruction Letter (BIL), schedule and attend a biometrics appointment at an authorized Visa Application Centre.
5. **Passport Submission:** Wait for official IRCC decision notifications and follow instructions for passport submission if approved.`,
  },
  {
    slug: 'us-to-uk-tourist',
    title: 'United States to United Kingdom Standard Visitor Visa Guide',
    description:
      'Traveling from the United States to the United Kingdom? Review official UK Electronic Travel Authorisation (ETA) and Standard Visitor Visa guidance on GOV.UK.',
    from: 'US',
    to: 'GB',
    type: 'tourist',
    originCountryIso: 'US',
    destinationCountryIso: 'GB',
    category: 'tourist',
    editorialStatus: 'published' as const,
    schemaVersion: '2.0.0',
    date: '2026-11-23',
    publishedDate: '2026-11-23',
    publicationDate: '2026-11-23',
    updatedDate: '2026-11-23',
    createdAt: '2026-11-23T00:00:00.000Z',
    updatedAt: '2026-11-23T00:00:00.000Z',
    fees: 'Verify current fee on official GOV.UK portal (gov.uk)',
    docs: 'Valid US Passport, Proof of Visitor Purpose, Financial Means, Accommodation and Return Travel Details',
    excerpt:
      'Traveling from the United States to the United Kingdom? Review official UK Electronic Travel Authorisation (ETA) and Standard Visitor Visa guidance on GOV.UK.',
    officialReferences: [
      {
        label: 'GOV.UK Standard Visitor Overview',
        url: 'https://www.gov.uk/standard-visitor',
        authorityName: 'UK Visas and Immigration (UKVI)',
      },
      {
        label: 'GOV.UK Electronic Travel Authorisation (ETA)',
        url: 'https://www.gov.uk/guidance/apply-for-an-electronic-travel-authorisation-eta',
        authorityName: 'UK Visas and Immigration (UKVI)',
      },
    ],
    content: `# US to UK Standard Visitor & ETA Guide

Traveling from the United States to the United Kingdom? Depending on citizenship, US residents and citizens may require either an Electronic Travel Authorisation (ETA) or a Standard Visitor Visa administered by UK Visas and Immigration (UKVI).

## 1. Entry Pathways & Official Fees
Entry rules and fee schedules depend on your passport nationality, duration of stay, and purpose of visit. Always verify current ETA eligibility and Standard Visitor Visa fees directly on GOV.UK prior to travel.

## 2. General Supporting Documentation
* Valid passport (and proof of legal US residence status if applying as a non-US citizen residing in the United States)
* Documentation of sufficient financial means to support yourself during the trip
* Accommodation and return or onward travel details
* Evidence of employment, study, or ties to your country of residence when required for a Standard Visitor Visa application

## 3. Official Application Steps
1. Check whether you need a UK visa or an Electronic Travel Authorisation (ETA) using the official GOV.UK check tool.
2. Complete the online application on GOV.UK and pay the applicable government fee.
3. If applying for a Standard Visitor Visa requiring biometrics, schedule an appointment at an approved application support center.
4. Follow official UKVI instructions for passport submission or digital status confirmation.`,
  },
  {
    slug: 'ga-to-fj-student',
    title: 'Gabon to Fiji Student Permit Complete Guide (Official Fiji Immigration Rules)',
    description:
      'Fact-checked guide for Gabonese passport holders applying for a Fiji Student Permit, covering official Fiji Department of Immigration eligibility rules, required clearances, fee verification, and permit conditions.',
    from: 'GA',
    to: 'FJ',
    type: 'student',
    originCountryIso: 'GA',
    destinationCountryIso: 'FJ',
    category: 'student',
    editorialStatus: 'published' as const,
    schemaVersion: '2.0.0',
    date: '2026-12-09',
    publishedDate: '2026-12-09',
    publicationDate: '2026-12-09',
    updatedDate: '2026-12-09',
    createdAt: '2026-12-09T00:00:00.000Z',
    updatedAt: '2026-12-09T00:00:00.000Z',
    fees: 'Verify current FJD fee & bond schedule on immigration.gov.fj/student-permit/',
    docs: 'Valid Passport, Accredited Institution Offer Letter, Medical & Police Clearances, Certified English Translations, Financial Proof',
    excerpt:
      'Fact-checked guide for Gabonese passport holders applying for a Fiji Student Permit, covering official Fiji Department of Immigration rules and clearances.',
    officialReferences: [
      {
        label: 'Fiji Department of Immigration Official Portal',
        url: 'https://www.immigration.gov.fj/',
        authorityName: 'Fiji Department of Immigration',
      },
      {
        label: 'Fiji Student Permit Requirements',
        url: 'https://www.immigration.gov.fj/student-permit/',
        authorityName: 'Fiji Department of Immigration',
      },
      {
        label: 'Ministry of Foreign Affairs Fiji',
        url: 'https://www.foreignaffairs.gov.fj/',
        authorityName: 'Ministry of Foreign Affairs (Fiji)',
      },
    ],
    content: `# Gabon to Fiji Student Permit Complete Guide

Gabonese citizens planning to study at an accredited higher education or vocational institution in Fiji must obtain an approved **Fiji Student Permit** from the **Fiji Department of Immigration** before beginning classes.

## 1. Entry Prerequisite & Eligibility
Gabon is not visa-exempt for Fiji. Applicants must secure an unconditional offer from a Fiji Higher Education Commission (FHEC)-registered institution, hold a passport valid at least 6 months beyond study completion, provide medical and police clearances, and show sufficient financial support or scholarship funding.

## 2. Official Fees & Processing Window
Statutory application fees and any applicable security bond are set in Fijian Dollars (FJD) by the Fiji Department of Immigration. Confirm live FJD tariffs directly on \`immigration.gov.fj/student-permit/\` and lodge applications at least 6 to 8 weeks before orientation.

## 3. Core Supporting Documents
1. Completed Fiji Student Permit application form endorsed by the host institution where required.
2. Certified passport bio-data page and passport photographs.
3. Official acceptance letter, proof of funds or scholarship award, medical report, and police clearance certificate (with certified English translations for French-language Gabonese records).`,
  },
  {
    slug: 'ga-to-fj-work',
    title: 'Gabon to Fiji Work Permit Complete Guide (Official Fiji Immigration Rules)',
    description:
      'Fact-checked guide for Gabonese professionals applying for a Fiji Short-Term or Long-Term Work Permit, detailing employer sponsorship, local labor market rules, clearances, and official Fiji Department of Immigration portals.',
    from: 'GA',
    to: 'FJ',
    type: 'work',
    originCountryIso: 'GA',
    destinationCountryIso: 'FJ',
    category: 'work',
    editorialStatus: 'published' as const,
    schemaVersion: '2.0.0',
    date: '2026-12-09',
    publishedDate: '2026-12-09',
    publicationDate: '2026-12-09',
    updatedDate: '2026-12-09',
    createdAt: '2026-12-09T00:00:00.000Z',
    updatedAt: '2026-12-09T00:00:00.000Z',
    fees: 'Verify current FJD work permit fee & bond schedule on immigration.gov.fj/work-permit/',
    docs: 'Fiji Employer Sponsorship Letter, Signed Contract, Certified Qualifications, Police & Medical Clearances, Certified English Translations',
    excerpt:
      'Fact-checked guide for Gabonese professionals applying for a Fiji Short-Term or Long-Term Work Permit, covering employer sponsorship and local labor market rules.',
    officialReferences: [
      {
        label: 'Fiji Department of Immigration Official Portal',
        url: 'https://www.immigration.gov.fj/',
        authorityName: 'Fiji Department of Immigration',
      },
      {
        label: 'Fiji Work Permit Requirements',
        url: 'https://www.immigration.gov.fj/work-permit/',
        authorityName: 'Fiji Department of Immigration',
      },
      {
        label: 'Ministry of Foreign Affairs Fiji',
        url: 'https://www.foreignaffairs.gov.fj/',
        authorityName: 'Ministry of Foreign Affairs (Fiji)',
      },
    ],
    content: `# Gabon to Fiji Work Permit Complete Guide

Gabonese nationals taking up salaried employment or specialist contracts in Fiji require an approved **Fiji Short-Term (up to 12 months)** or **Long-Term (up to 3 years)** Work Permit issued by the **Fiji Department of Immigration**.

## 1. Employer Sponsorship & Local Labor Market Test
Work permits are strictly employer-sponsored. For Long-Term Work Permits, the Fijian host company typically submits evidence of local vacancy advertising, a skills-transfer/understudy plan, company registration/TIN compliance, and repatriation bond arrangements.

## 2. Official Fees & Processing Window
Statutory fees are assessed in Fijian Dollars (FJD) and differ between Short-Term and Long-Term permits. Confirm current FJD fees on \`immigration.gov.fj/work-permit/\` and plan 4 to 8 weeks ahead of target mobilization.

## 3. Documentation & Translations
Submit the official work permit form, signed Employment Relations Act-compliant contract, certified passport bio-data page, police and medical clearances, and certified English translations of all French-language Gabonese credentials.`,
  },
  {
    slug: 'jp-to-ae-business',
    title: 'Japan to UAE Business Visa & Short-Term Entry Guide (Official ICP & GDRFA Rules)',
    description:
      'Fact-checked guide for Japanese citizens traveling to the United Arab Emirates for business meetings, trade delegations, or business setup, citing official UAE ICP, u.ae, GDRFA Dubai, and MOFA Japan sovereign portals.',
    from: 'JP',
    to: 'AE',
    type: 'business',
    originCountryIso: 'JP',
    destinationCountryIso: 'AE',
    category: 'business',
    editorialStatus: 'published' as const,
    schemaVersion: '2.0.0',
    date: '2026-12-09',
    publishedDate: '2026-12-09',
    publicationDate: '2026-12-09',
    updatedDate: '2026-12-09',
    createdAt: '2026-12-09T00:00:00.000Z',
    updatedAt: '2026-12-09T00:00:00.000Z',
    fees: 'Visa on Arrival (no pre-arrival embassy fee); verify AED Business Exploration Permit fees on icp.gov.ae / gdrfad.gov.ae',
    docs: 'Japanese Passport (6+ Months Validity), Return Flight, UAE Business/Conference Proof, Financial Solvency Proof (for Business Exploration Permit)',
    excerpt:
      'Fact-checked guide for Japanese citizens traveling to the UAE for business meetings or business setup, citing official ICP, u.ae, GDRFA Dubai, and MOFA Japan portals.',
    officialReferences: [
      {
        label: 'UAE ICP Smart Services Official Portal',
        url: 'https://icp.gov.ae/en/',
        authorityName: 'UAE Federal Authority for Identity, Citizenship, Customs & Port Security (ICP)',
      },
      {
        label: 'UAE Official Portal — Business Exploration Visa',
        url: 'https://u.ae/en/information-and-services/visa-and-emirates-id/visit-visas/business-exploration-visa',
        authorityName: 'Official Portal of the UAE Government (u.ae)',
      },
      {
        label: 'GDRFA Dubai Official Portal',
        url: 'https://www.gdrfad.gov.ae/en',
        authorityName: 'General Directorate of Residency and Foreigners Affairs — Dubai',
      },
      {
        label: 'MOFA Japan Visa Information',
        url: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
        authorityName: 'Ministry of Foreign Affairs of Japan (MOFA)',
      },
    ],
    content: `# Japan to UAE Business Visa & Short-Term Entry Guide

Japanese ordinary passport holders traveling to the UAE for business meetings, conferences, or company setup can utilize **UAE Visa on Arrival** (short-term visits up to 30 days) or apply online via ICP/GDRFA Dubai for the **Entry Permit to Explore Business Opportunities** (60, 90, or 120 days, no local sponsor required).

## 1. Entry Pathways & Permitted Activities
Short non-remunerated business visits do not require an advance embassy sticker when holding a Japanese passport valid for at least 6 months. Founders exploring UAE company formation longer than 30 days can apply digitally for the Business Exploration Entry Permit by proving financial solvency and prior business/professional track record.

## 2. Fees, Processing & Compliance
Confirm live AED issuance and extension fees directly on \`icp.gov.ae\` or \`gdrfad.gov.ae\`. Electronic permits commonly process in 2 to 5 working days. Neither Visa on Arrival nor a Business Exploration Entry Permit authorizes salaried local employment without a valid MOHRE or Free Zone residence visa.`,
  },
  {
    slug: 'schengen-90-180-ees-etias-guide',
    title: 'Schengen 90/180-Day Rule & EES/ETIAS Border Compliance Guide (Official EU Rules)',
    description:
      'Comprehensive guide to the Schengen Borders Code 90/180-day rolling stay rule, the EU Entry/Exit System (EES) biometric border controls, and ETIAS travel authorisation, citing official European Union sovereign portals.',
    from: 'GLOBAL',
    to: 'EU',
    type: 'tourist',
    originCountryIso: undefined,
    destinationCountryIso: undefined,
    category: 'tourist',
    editorialStatus: 'published' as const,
    schemaVersion: '2.0.0',
    date: '2026-12-09',
    publishedDate: '2026-12-09',
    publicationDate: '2026-12-09',
    updatedDate: '2026-12-09',
    createdAt: '2026-12-09T00:00:00.000Z',
    updatedAt: '2026-12-09T00:00:00.000Z',
    fees: 'ETIAS: EUR €7 (ages 18–70, visa-exempt travelers only); Schengen Type C Visa: EUR €90 standard adult fee',
    docs: 'Passport (issued <10 yrs, valid 3+ months past exit), ETIAS or Type C Visa, EUR €30,000 Schengen Medical Insurance (Type C), Return/Sufficient Funds Proof',
    excerpt:
      'Official EU compliance guide covering the rolling 90/180-day Schengen rule, EES biometric border registration, and ETIAS travel authorisation.',
    officialReferences: [
      {
        label: 'European Union Official EES Portal',
        url: 'https://travel-europe.europa.eu/ees_en',
        authorityName: 'European Union (travel-europe.europa.eu)',
      },
      {
        label: 'European Union Official ETIAS Portal',
        url: 'https://travel-europe.europa.eu/etias_en',
        authorityName: 'European Union (travel-europe.europa.eu)',
      },
      {
        label: 'European Commission Schengen Visa Policy',
        url: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en',
        authorityName: 'European Commission — DG Migration and Home Affairs',
      },
      {
        label: 'Schengen Borders Code — Regulation (EU) 2016/399',
        url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0399',
        authorityName: 'EUR-Lex Official Journal of the European Union',
      },
      {
        label: 'France-Visas Official Portal',
        url: 'https://france-visas.gouv.fr/en/',
        authorityName: 'Government of France',
      },
      {
        label: 'Netherlands IND Official Portal',
        url: 'https://ind.nl/en',
        authorityName: 'Immigration and Naturalisation Service (IND)',
      },
    ],
    content: `# Schengen 90/180-Day Rule & EES/ETIAS Border Compliance Guide (Official EU Rules)

Non-EU/EEA nationals visiting the Schengen Area for short stays are strictly bound by the **90 days in any rolling 180-day period** rule under Regulation (EU) 2016/399, enforced electronically via the EU **Entry/Exit System (EES)** and paired with **ETIAS** pre-travel screening for visa-exempt nationals.

## 1. Rolling 90/180-Day Calculation
On every day you are inside the Schengen Area, border officers look backward exactly 180 days; your cumulative presence across all 29 Schengen states must never exceed 90 days. Both entry and exit calendar days count in full.

## 2. Entry/Exit System (EES) & ETIAS
EES digitally logs fingerprints, facial biometrics, and exact crossing timestamps, replacing manual passport stamps and flagging overstays automatically. **ETIAS** costs **EUR €7** (exempt under 18 / over 70), remains valid for 3 years or passport expiry, and applies strictly to visa-exempt nationals — not Schengen Type C visa holders.`,
  },
  {
    slug: 'proof-of-funds-bank-statement-standards',
    title:
      'Proof of Funds & Bank Statement Standards Across Top Study & Work Destinations (UK, Canada, Germany, Australia, Netherlands)',
    description:
      'Fact-checked comparison of official sovereign financial proof standards, 28-day holding rules, blocked accounts (Sperrkonto), GIC thresholds, and acceptable bank documentation across the UK, Canada, Germany, Australia, and the Netherlands.',
    from: 'GLOBAL',
    to: 'GLOBAL',
    type: 'student',
    originCountryIso: undefined,
    destinationCountryIso: undefined,
    category: 'student',
    editorialStatus: 'published' as const,
    schemaVersion: '2.0.0',
    date: '2026-12-09',
    publishedDate: '2026-12-09',
    publicationDate: '2026-12-09',
    updatedDate: '2026-12-09',
    createdAt: '2026-12-09T00:00:00.000Z',
    updatedAt: '2026-12-09T00:00:00.000Z',
    fees: 'Statutory maintenance norms vary by jurisdiction (UK £1,483/£1,136 mo; Germany €11,904/yr Sperrkonto; Canada CAD $20,635+; Australia AUD $29,710; NL IND semi-annual norm)',
    docs: 'Regulated Bank Statements, 28-Day Holding Proof (UK), Canadian GIC / 4–6 Month Statements, German Sperrkonto, Official Bank Letterhead & Translations',
    excerpt:
      'Official comparison of financial proof, 28-day holding rules, blocked accounts (Sperrkonto), GICs, and bank statement standards across the UK, Canada, Germany, Australia, and the Netherlands.',
    officialReferences: [
      {
        label: 'GOV.UK Student Visa Money Requirements',
        url: 'https://www.gov.uk/student-visa/money',
        authorityName: 'UK Visas and Immigration (UKVI)',
      },
      {
        label: 'GOV.UK Skilled Worker Visa Costs & Maintenance',
        url: 'https://www.gov.uk/skilled-worker-visa/how-much-it-costs',
        authorityName: 'UK Visas and Immigration (UKVI)',
      },
      {
        label: 'IRCC Study Permit Financial Support',
        url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/financial-support.html',
        authorityName: 'Immigration, Refugees and Citizenship Canada (IRCC)',
      },
      {
        label: 'IRCC Express Entry Proof of Funds',
        url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/proof-funds.html',
        authorityName: 'Immigration, Refugees and Citizenship Canada (IRCC)',
      },
      {
        label: 'Make it in Germany — Studying & Sperrkonto',
        url: 'https://www.make-it-in-germany.com/en/visa-residence/types/studying',
        authorityName: 'Federal Government of Germany',
      },
      {
        label: 'German Federal Foreign Office Visa Service',
        url: 'https://www.auswaertiges-amt.de/en/visa-service',
        authorityName: 'Federal Foreign Office (Germany)',
      },
      {
        label: 'Australia Home Affairs — Student Visa (Subclass 500)',
        url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500',
        authorityName: 'Department of Home Affairs (Australia)',
      },
      {
        label: 'Netherlands IND — Income Requirements',
        url: 'https://ind.nl/en/requirements-income-amounts',
        authorityName: 'Immigration and Naturalisation Service (IND)',
      },
    ],
    content: `# Proof of Funds & Bank Statement Standards Across Top Study & Work Destinations

Immigration authorities evaluate liquidity, consecutive holding windows, and verifiable source of funds rather than closing balances alone.

## 1. Sovereign Benchmarks at a Glance
* **United Kingdom (UKVI):** Strict **28 consecutive days** without dipping £1 below the required threshold (£1,483/mo London or £1,136/mo outside London up to 9 months; £1,270 Skilled Worker unless sponsor certifies maintenance), dated within 31 days of application.
* **Canada (IRCC):** Tuition + indexed living benchmark (CAD $20,635+ outside Quebec) via Canadian GIC, 4–6 months of bank statements, or approved loan; Express Entry requires unencumbered settlement funds with 6-month average balance letters.
* **Germany:** **Sperrkonto (Blocked Account)** funded at the statutory BAföG rate (€11,904/year = €992/month) or formal *Verpflichtungserklärung*.
* **Australia (Home Affairs) & Netherlands (IND):** Verify live indexed living-cost norms (AUD $29,710 benchmark for Subclass 500; IND Jan 1 / Jul 1 semi-annual updates on \`ind.nl\`).`,
  },
  {
    slug: '221g-administrative-processing-refusal-appeal-playbook',
    title: '221(g) Administrative Processing & Visa Refusal Appeal Playbook (Official Consular Procedures)',
    description:
      'Evidence-based procedural playbook explaining U.S. INA Section 221(g) administrative processing, INA 214(b) refusals, UKVI Administrative Review, Schengen Visa Code Article 32 appeals, and IRCC GCMS notes via official government portals.',
    from: 'GLOBAL',
    to: 'GLOBAL',
    type: 'tourist',
    originCountryIso: undefined,
    destinationCountryIso: undefined,
    category: 'tourist',
    editorialStatus: 'published' as const,
    schemaVersion: '2.0.0',
    date: '2026-12-09',
    publishedDate: '2026-12-09',
    publicationDate: '2026-12-09',
    updatedDate: '2026-12-09',
    createdAt: '2026-12-09T00:00:00.000Z',
    updatedAt: '2026-12-09T00:00:00.000Z',
    fees: 'U.S. 221(g) follow-up submission within 1 year: $0 additional MRV fee; UKVI Administrative Review: £80; Canada ATIP GCMS notes: CAD $5',
    docs: 'Original Refusal Notice / 221(g) Slip, Case Number / UCI, Requested Supplemental Evidence, Full Prior Refusal Disclosure',
    excerpt:
      'Official consular procedural playbook covering U.S. 221(g) administrative processing, 214(b) refusals, UKVI Administrative Review, Schengen Art. 32 appeals, and IRCC GCMS notes.',
    officialReferences: [
      {
        label: 'U.S. Department of State — Administrative Processing Information',
        url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/administrative-processing-information.html',
        authorityName: 'U.S. Department of State — Bureau of Consular Affairs',
      },
      {
        label: 'U.S. Department of State — Visa Denials (INA 214(b) / 221(g))',
        url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/visa-denials.html',
        authorityName: 'U.S. Department of State — Bureau of Consular Affairs',
      },
      {
        label: 'CEAC Official Visa Status Tracker',
        url: 'https://ceac.state.gov/CEACStatTracker/Status.aspx',
        authorityName: 'U.S. Department of State (CEAC)',
      },
      {
        label: 'GOV.UK Ask for a Visa Administrative Review',
        url: 'https://www.gov.uk/ask-for-a-visa-administrative-review',
        authorityName: 'UK Visas and Immigration (UKVI)',
      },
      {
        label: 'European Commission Schengen Visa Policy & Appeals',
        url: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en',
        authorityName: 'European Commission — DG Migration and Home Affairs',
      },
      {
        label: 'IRCC Access to Information & Privacy (GCMS Notes)',
        url: 'https://www.canada.ca/en/immigration-refugees-citizenship/corporate/transparency/access-information-privacy/requests-information-act.html',
        authorityName: 'Immigration, Refugees and Citizenship Canada (IRCC)',
      },
    ],
    content: `# 221(g) Administrative Processing & Visa Refusal Appeal Playbook

Diagnosing the exact statutory basis of a refusal prevents costly repeat denials.

## 1. U.S. INA § 221(g) & § 214(b)
Section 221(g) indicates missing documentation (1-year submission window without repaying MRV) or interagency administrative processing; CEAC displays "Refused" during pending processing. Section 214(b) carries no administrative appeal — reapply only when able to show material changes or stronger home-country ties.

## 2. UKVI, Schengen & Canada IRCC Remedies
* **UKVI Administrative Review:** Available for eligible points-based routes (28 days outside UK / 14 days inside UK, £80 fee refunded if overturned); Visitor visa refusals normally require a well-documented fresh application.
* **Schengen Visa Code Art. 32(3):** Written Annex VI refusal notice includes mandatory national appeal instructions and deadline.
* **Canada IRCC:** Order official officer notes (GCMS via ATIP, CAD $5 statutory fee) before reapplying so every concern is directly answered.`,
  },
].map((item) => ({
  ...item,
  rawContent: item.content,
  contentHtml: String(marked.parse(item.content || '')),
}));

export function isRichContent(text?: string | null): boolean {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.trim();
  if (trimmed.length < 120) return false;
  if (/^sample guide for/i.test(trimmed)) return false;
  return true;
}

export function isRichExcerpt(text?: string | null): boolean {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.trim();
  if (trimmed.length < 30) return false;
  if (/^sample guide for/i.test(trimmed)) return false;
  return true;
}

export function normalizeBlogSlug(slug?: string | null): string {
  if (!slug || typeof slug !== 'string') return '';
  return slug.replace(/^\/+|\/+$/g, '').trim().toLowerCase();
}

export function isCanonicalPublishedGuideSlug(slug?: string | null): boolean {
  const clean = normalizeBlogSlug(slug);
  if (!clean || EXCLUDED_EDITORIAL_SLUGS.has(clean)) return false;
  return (CANONICAL_PUBLISHED_GUIDE_SLUGS as readonly string[]).includes(clean);
}

export function findDefaultGuideMatch(
  slugOrTitle?: string | null,
  fromCode?: string | null,
  toCode?: string | null,
  visaType?: string | null
): Article | undefined {
  const cleanSlug = normalizeBlogSlug(slugOrTitle);
  if (cleanSlug) {
    if (EXCLUDED_EDITORIAL_SLUGS.has(cleanSlug)) {
      return undefined;
    }
    const exact = DEFAULT_PUBLISHED_GUIDES.find(
      (g) => normalizeBlogSlug(g.slug) === cleanSlug
    );
    if (exact) return exact;
  }

  if (!cleanSlug && fromCode && toCode && visaType) {
    const f = fromCode.toUpperCase();
    const t = toCode.toUpperCase() === 'UK' ? 'GB' : toCode.toUpperCase();
    const v = visaType.toLowerCase();
    return DEFAULT_PUBLISHED_GUIDES.find(
      (g) =>
        g.from.toUpperCase() === f &&
        g.to.toUpperCase() === t &&
        g.type.toLowerCase() === v
    );
  }

  return undefined;
}

/**
 * Deprecated legacy fallback builder retained only as a safe no-op export for callers;
 * public APIs and hydration no longer fabricate unverified markdown guides.
 */
export function buildFallbackMarkdownForArticle(art: Partial<Article>): string {
  const cleanSlug = normalizeBlogSlug(art.slug);
  const match = DEFAULT_PUBLISHED_GUIDES.find((g) => normalizeBlogSlug(g.slug) === cleanSlug);
  return match?.content || '';
}

export function hydrateArticleWithCacheAndFallback(
  incoming: any,
  cachedOrExisting?: Partial<Article> | null
): Article | null {
  if (!incoming && !cachedOrExisting) return null;

  const rawSlug = normalizeBlogSlug(
    incoming?.slug ||
      incoming?.route ||
      incoming?.id ||
      cachedOrExisting?.slug ||
      (cachedOrExisting as any)?.route
  );
  if (!rawSlug) return null;

  // Never hydrate drafts, quarantined guides, or retired legacy synthetic slugs
  if (
    EXCLUDED_EDITORIAL_SLUGS.has(rawSlug) ||
    incoming?.editorialStatus === 'draft' ||
    cachedOrExisting?.editorialStatus === 'draft' ||
    incoming?.verificationStatus === 'QUARANTINED' ||
    incoming?.isQuarantined === true
  ) {
    return null;
  }

  const defaultMatch = DEFAULT_PUBLISHED_GUIDES.find(
    (g) => normalizeBlogSlug(g.slug) === rawSlug
  );

  // Strict canonical enforcement: if not a canonical published guide, do not fabricate fallback markdown
  if (!defaultMatch) {
    return null;
  }

  // Always prefer the canonical verified markdown and metadata from DEFAULT_PUBLISHED_GUIDES
  const bestRawContent = defaultMatch.rawContent || defaultMatch.content || '';
  const bestContentHtml = defaultMatch.contentHtml || String(marked.parse(bestRawContent));
  const bestExcerpt = defaultMatch.excerpt || defaultMatch.description || '';
  const resolvedDate = defaultMatch.publicationDate || defaultMatch.date || '2026-11-23';

  return {
    ...defaultMatch,
    slug: defaultMatch.slug,
    title: defaultMatch.title,
    description: defaultMatch.description,
    from: defaultMatch.from,
    to: defaultMatch.to,
    type: defaultMatch.type,
    originCountryIso: defaultMatch.originCountryIso,
    destinationCountryIso: defaultMatch.destinationCountryIso,
    category: defaultMatch.category,
    editorialStatus: 'published',
    schemaVersion: defaultMatch.schemaVersion,
    date: resolvedDate,
    publishedDate: resolvedDate,
    publicationDate: resolvedDate,
    updatedDate: defaultMatch.updatedDate || resolvedDate,
    createdAt: defaultMatch.createdAt || '2026-11-23T00:00:00.000Z',
    updatedAt: defaultMatch.updatedAt || '2026-11-23T00:00:00.000Z',
    fees: defaultMatch.fees,
    docs: defaultMatch.docs,
    excerpt: bestExcerpt,
    officialReferences: defaultMatch.officialReferences,
    content: bestRawContent,
    rawContent: bestRawContent,
    contentHtml: bestContentHtml,
  };
}

export function mergeArticleCollections(
  ...collections: Array<any[] | undefined | null>
): Article[] {
  const bySlug = new Map<string, Article>();

  for (const def of DEFAULT_PUBLISHED_GUIDES) {
    const hydrated = hydrateArticleWithCacheAndFallback(def, null);
    if (hydrated) {
      bySlug.set(normalizeBlogSlug(hydrated.slug), hydrated);
    }
  }

  for (const list of collections) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item) continue;
      const slug = normalizeBlogSlug(item.slug || item.route || item.id);
      if (!slug || !isCanonicalPublishedGuideSlug(slug)) continue;
      const existing = bySlug.get(slug);
      const hydrated = hydrateArticleWithCacheAndFallback(item, existing);
      if (hydrated) {
        bySlug.set(slug, hydrated);
      }
    }
  }

  return Array.from(bySlug.values());
}

export function getArticleRichnessScore(article?: Partial<Article> | any | null): number {
  if (!article) return 0;

  let score = 0;
  const rawBody = String(article.rawContent || article.content || '').trim();
  const htmlBody = String(article.contentHtml || '').trim();
  const excerpt = String(article.excerpt || '').trim();
  const fees = String(article.fees || '').trim();
  const docs = String(article.docs || '').trim();

  if (isRichContent(rawBody)) {
    score += 1000 + rawBody.length;
  }
  if (isRichContent(htmlBody)) {
    score += 500 + Math.min(htmlBody.length, 2000);
  }
  if (isRichExcerpt(excerpt)) {
    score += 150 + Math.min(excerpt.length, 300);
  }
  if (fees && fees !== 'Standard Govt Fees') {
    score += 75;
  }
  if (docs && docs !== 'Passport, Financial Proofs') {
    score += 75;
  }

  return score;
}

export function hasRicherRemoteArticles(
  cachedArticles: Article[],
  remoteList: any[] | undefined | null
): boolean {
  if (!Array.isArray(remoteList) || remoteList.length === 0) {
    return false;
  }

  const cachedBySlug = new Map<string, Article>();
  for (const cached of cachedArticles) {
    if (!cached) continue;
    const slug = normalizeBlogSlug(cached.slug || (cached as any).route || (cached as any).id);
    if (slug && isCanonicalPublishedGuideSlug(slug)) {
      cachedBySlug.set(slug, cached);
    }
  }

  for (const remoteItem of remoteList) {
    if (!remoteItem) continue;
    const slug = normalizeBlogSlug(remoteItem.slug || remoteItem.route || remoteItem.id);
    if (!slug || !isCanonicalPublishedGuideSlug(slug)) continue;

    const existing = cachedBySlug.get(slug);
    if (!existing) {
      return true;
    }

    const remoteRaw = String(remoteItem.rawContent || remoteItem.content || '').trim();
    const existingRaw = String(existing.rawContent || existing.content || '').trim();

    if (
      isRichContent(remoteRaw) &&
      (!isRichContent(existingRaw) || remoteRaw.length > existingRaw.length)
    ) {
      return true;
    }

    if (getArticleRichnessScore(remoteItem) > getArticleRichnessScore(existing)) {
      return true;
    }
  }

  return false;
}
