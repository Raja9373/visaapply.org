export interface CountrySeoFaqItem {
  question: string;
  answer: string;
}

const CATEGORY_CORE_DOCUMENTS: Record<string, string[]> = {
  general: [
    'Valid passport (typically 6+ months beyond planned entry/stay with blank pages)',
    'Completed official online or consular visa application form',
    'Biometric passport-size photographs matching official dimensions',
    'Proof of financial means (recent bank statements or sponsorship letter)',
    'Purpose-specific supporting proof (job offer, university enrollment, or travel itinerary)',
    'Travel medical insurance where required by the destination authority',
  ],
  work: [
    'Valid passport and biometric passport photographs',
    'Official employer sponsorship, labor market approval, or binding job contract',
    'Verified academic degrees, professional licenses, or credential evaluations',
    'Completed work visa / residence permit application form on the official portal',
    'Police clearance / background check certificate and medical exam (if required)',
  ],
  student: [
    'Valid passport and compliant biometric photographs',
    'Official university acceptance / enrollment confirmation (e.g., CAS, I-20, LOA)',
    'Proof of tuition coverage and living funds (official bank statements or scholarship letter)',
    'Recognized language proficiency scores (IELTS, TOEFL, or equivalent if applicable)',
    'Student health insurance coverage and academic transcripts',
  ],
  tourist: [
    'Valid passport (generally 6+ months validity) and compliant biometric photo',
    'Completed official short-stay / e-Visa / visitor application form',
    'Proof of sufficient funds (recent bank statements or sponsor affidavit)',
    'Proof of accommodation and tentative return travel itinerary (non-refundable tickets not recommended before approval)',
    'Travel medical insurance (mandatory for Schengen Type C and selected destinations)',
  ],
  business: [
    'Valid passport and compliant biometric photographs',
    'Business invitation letter, conference registration, or incorporation/investment filing',
    'Proof of source of investment capital or employer support letter',
    'Company registration, tax compliance, and financial statements',
    'Travel medical insurance and completed official business/investor visa form',
  ],
  family: [
    'Valid passports for applicant and sponsoring family member',
    'Certified marriage, birth, or partnership certificate (legalized/apostilled if required)',
    'Sponsor legal residency/citizenship proof and minimum income or housing verification',
    'Completed family reunification / dependent visa application form',
    'Police clearance and medical exam certificates where mandated by law',
  ],
  pr: [
    'Valid passport and complete identity / civil status documentation',
    'Qualifying continuous lawful residence, points assessment, or investment proof',
    'Police clearance certificates from countries of residence',
    'Proof of ongoing employment, financial self-sufficiency, and health coverage',
    'Language or civic integration test certificates where required for permanent settlement',
  ],
  citizenship: [
    'Valid permanent residence card / qualifying lawful stay records',
    'Birth certificate and complete civil status history',
    'Civic knowledge and official language proficiency examination proof',
    'Good character / police clearance and tax compliance verification',
    'Naturalization application submitted through the sovereign ministry portal',
  ],
  digital_nomad: [
    'Valid passport and compliant biometric photographs',
    'Active remote employment contract or overseas client contracts / business proof',
    'Monthly/annual remote income proof meeting the statutory threshold',
    'Comprehensive international health insurance valid in the host country',
    'Criminal background check certificate (apostilled/legalized if required)',
  ],
};

const TYPICAL_PROCESSING_BY_CODE: Record<string, string> = {
  gb: '~3 Weeks (Typical Standard)',
  au: '20–30 Days (Typical Visitor)',
  ae: '3–7 Business Days (Typical)',
  sg: '3–5 Working Days (Typical)',
  jp: '5–10 Working Days (Typical)',
  nz: '2–4 Weeks (Typical Visitor)',
  in: '24–72 Hours (Typical e-Visa)',
  th: '3–10 Working Days (Typical)',
  vn: '~3 Working Days (Typical)',
  id: 'Instant – 5 Business Days',
  sa: '1–5 Business Days (Typical e-Visa)',
  qa: '3–7 Working Days (Typical)',
  om: '1–4 Working Days (Typical)',
  az: '3 Working Days (ASAN e-Visa)',
  ke: '~3 Working Days (Typical eTA)',
  et: '~3 Working Days (Typical)',
  lk: '24–72 Hours (Typical ETA)',
  bh: '3–5 Working Days (Typical)',
  kh: '~3 Business Days (Typical)',
  la: '~3 Working Days (Typical)',
  uz: '2–3 Working Days (Typical)',
  ge: '~5 Working Days (Typical)',
  eg: '5–7 Working Days (Typical)',
  tz: '3–10 Working Days (Typical)',
  de: '15 Calendar Days (Schengen Standard)',
  fr: '15 Calendar Days (Schengen Standard)',
  it: '15 Calendar Days (Schengen Standard)',
  es: '15 Calendar Days (Schengen Standard)',
  nl: '15 Calendar Days (Schengen Standard)',
  ch: '15 Calendar Days (Schengen Standard)',
  at: '15 Calendar Days (Schengen Standard)',
  be: '15 Calendar Days (Schengen Standard)',
  pt: '15 Calendar Days (Schengen Standard)',
  se: '15 Calendar Days (Schengen Standard)',
  no: '15 Calendar Days (Schengen Standard)',
  dk: '15 Calendar Days (Schengen Standard)',
  fi: '15 Calendar Days (Schengen Standard)',
  pl: '15 Calendar Days (Schengen Standard)',
  cz: '15 Calendar Days (Schengen Standard)',
  hu: '15 Calendar Days (Schengen Standard)',
  gr: '15 Calendar Days (Schengen Standard)',
  hr: '15 Calendar Days (Schengen Standard)',
  is: '15 Calendar Days (Schengen Standard)',
  ro: '15 Calendar Days (Schengen Standard)',
  bg: '15 Calendar Days (Schengen Standard)',
};

export function getCountryProcessingSummary(code: string): string {
  const lower = (code || '').trim().toLowerCase();
  return TYPICAL_PROCESSING_BY_CODE[lower] || 'Check Official Portal';
}

export function getCoreDocumentChecklist(categoryKey?: string): string[] {
  const norm = (categoryKey || 'general').trim().toLowerCase();
  const alias = norm === 'study' ? 'student' : norm === 'visitor' ? 'tourist' : norm === 'investor' ? 'business' : norm === 'permanent-residency' ? 'pr' : norm === 'digital-nomad' ? 'digital_nomad' : norm;
  return CATEGORY_CORE_DOCUMENTS[alias] || CATEGORY_CORE_DOCUMENTS.general;
}

export function getCountryAndCategoryFaqs(params: {
  code: string;
  countryName: string;
  authorityName?: string;
  officialDomain?: string;
  primaryPortalUrl?: string;
  categoryKey?: string;
  categoryLabel?: string;
  programName?: string;
  processingWindow?: string;
}): CountrySeoFaqItem[] {
  const {
    code,
    countryName,
    authorityName,
    officialDomain,
    primaryPortalUrl,
    categoryKey,
    categoryLabel,
    programName,
    processingWindow,
  } = params;

  const isoUpper = (code || '').toUpperCase();
  const subjectLabel = programName
    ? `${countryName} ${programName}`
    : categoryLabel
      ? `${countryName} ${categoryLabel}`
      : `${countryName} visas`;
  const authorityDisplay = authorityName || `${countryName} official immigration authority`;
  const portalRef = primaryPortalUrl || (officialDomain ? `https://${officialDomain}` : `the official ${countryName} government portal`);
  const windowDisplay =
    processingWindow && processingWindow !== 'Check Official Portal'
      ? `a typical published range of ${processingWindow}`
      : `official processing timelines that vary by visa subclass, post workload, and security checks`;

  const docs = getCoreDocumentChecklist(categoryKey).slice(0, 4).join('; ');

  return [
    {
      question: `Where is the official government visa application portal for ${subjectLabel}?`,
      answer: `Official filings and statutory updates for ${countryName} (${isoUpper}) are published by ${authorityDisplay} at ${portalRef}. VisaApply.org is an independent information directory with $0 service fees and links directly to verified sovereign domains.`,
    },
    {
      question: `How long does ${subjectLabel} processing typically take?`,
      answer: `${countryName} applications generally follow ${windowDisplay}. Embassies do not guarantee fixed turnaround times; always confirm current appointment wait times and official processing notices on ${portalRef} before booking non-refundable travel.`,
    },
    {
      question: `What core documents are required for ${subjectLabel}?`,
      answer: `Core supporting documentation typically includes: ${docs}. Exact mandatory forms, translations, and financial thresholds depend on passport nationality and visa subclass—verify the final checklist on ${portalRef}.`,
    },
    {
      question: `How can applicants avoid unauthorized middlemen when applying for ${countryName} visas?`,
      answer: `Always verify that application forms and fee payments take place only on ${officialDomain ? `verified sovereign domains (${officialDomain})` : `verified official ${countryName} government websites`} or external visa centers explicitly authorized on ${portalRef}. Never submit passport scans or pay inflated third-party markups without checking the primary government source.`,
    },
  ];
}
