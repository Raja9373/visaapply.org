import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

export interface AiEligibilityInput {
  fromCountry: string;
  toCountry: string;
  toCode?: string;
  visaType: string;
  duration: string;
  passportValidity: string;
  monthlyIncome: string;
  bankBalance: string;
  travelHistory: string;
  jobType: string;
}

export interface AlternativeCountrySuggestion {
  name: string;
  code: string;
  flag: string;
  chance: string;
  reason: string;
}

export type EligibilityReadinessVerdict =
  | 'Meets Baseline Reference Criteria'
  | 'Additional Documentation Advised'
  | 'Prerequisite Action Required';

export interface AiEligibilityCheckItem {
  label: string;
  status: 'Verified Ready' | 'Attention Needed' | 'Action Required';
  detail: string;
}

export interface AiEligibilityResult {
  verdict: EligibilityReadinessVerdict;
  source: 'gemini-ai' | 'rule-based';
  why: string;
  readinessChecks: AiEligibilityCheckItem[];
  whatToFix: string[];
  alternativeCountries: AlternativeCountrySuggestion[];
  documentsNeeded: string[];
}

const VALID_READINESS_VERDICTS: ReadonlySet<string> = new Set<EligibilityReadinessVerdict>([
  'Meets Baseline Reference Criteria',
  'Additional Documentation Advised',
  'Prerequisite Action Required'
]);

const STRICT_DESTINATIONS = new Set([
  'us', 'usa', 'united states',
  'gb', 'uk', 'united kingdom',
  'ca', 'canada',
  'au', 'australia',
  'de', 'germany',
  'fr', 'france',
  'it', 'italy',
  'es', 'spain',
  'ch', 'switzerland',
  'nl', 'netherlands',
  'nz', 'new zealand',
  'ie', 'ireland',
  'se', 'sweden',
  'no', 'norway',
  'dk', 'denmark',
  'at', 'austria',
  'be', 'belgium'
]);

const EASY_DESTINATIONS = new Set([
  'th', 'thailand',
  'ae', 'uae', 'united arab emirates', 'dubai',
  'my', 'malaysia',
  'id', 'indonesia',
  'vn', 'vietnam',
  'lk', 'sri lanka',
  'mv', 'maldives',
  'mu', 'mauritius',
  'np', 'nepal',
  'bt', 'bhutan',
  'kz', 'kazakhstan',
  'uz', 'uzbekistan',
  'qa', 'qatar',
  'om', 'oman'
]);

const SCHENGEN_ISO_CODES = new Set([
  'fr', 'de', 'it', 'es', 'ch', 'nl', 'be', 'at', 'se', 'no', 'dk', 'fi', 'pt',
  'gr', 'pl', 'cz', 'hu', 'is', 'lu', 'mt', 'sk', 'si', 'ee', 'lv', 'lt', 'hr',
  'bg', 'ro', 'li'
]);

export function computeRuleBasedEligibility(input: AiEligibilityInput): AiEligibilityResult {
  const fromName = input.fromCountry || 'India';
  const toName = input.toCountry || 'United States';
  const toKey = (input.toCode || toName).toLowerCase().trim();
  const isUsDest = toKey === 'us' || toKey === 'usa' || toName.toLowerCase() === 'united states';
  const isSchengenDest = SCHENGEN_ISO_CODES.has(toKey);
  const isStrict = STRICT_DESTINATIONS.has(toKey) || STRICT_DESTINATIONS.has(toName.toLowerCase());
  const isEasy = EASY_DESTINATIONS.has(toKey) || EASY_DESTINATIONS.has(toName.toLowerCase());
  const isPassportInvalid = (input.passportValidity || '').toLowerCase().includes('less than 6');
  const cleanVisaType = (input.visaType || 'Tourist').replace(/^[^\w]+/, '').trim();

  if (isPassportInvalid) {
    return {
      verdict: 'Prerequisite Action Required',
      source: 'rule-based',
      why: `Your passport currently has less than 6 months validity. Many destinations and airlines serving ${toName} require valid travel document validity (often 6+ months beyond planned travel, subject to destination-specific treaty exemptions) before issuing a visa or allowing boarding.`,
      readinessChecks: [
        {
          label: 'Passport Validity',
          status: 'Action Required',
          detail: 'Less than 6 months remaining — renew passport before filing.'
        },
        {
          label: 'Financial & Bank Records',
          status: input.bankBalance === '< Rs 1L' ? 'Attention Needed' : 'Verified Ready',
          detail: `Declared balance bracket (${input.bankBalance}) should be supported by transparent multi-month statements.`
        },
        {
          label: 'Employment / Home-Country Ties',
          status: input.jobType === 'Unemployed' ? 'Attention Needed' : 'Verified Ready',
          detail: `Profile type (${input.jobType}) requires documented ties or sponsorship records.`
        }
      ],
      whatToFix: [
        'Renew your passport via Passport Seva (check current Normal and Tatkal processing timelines on passportindia.gov.in).',
        input.bankBalance === '< Rs 1L'
          ? 'Maintain transparent, documented savings and income records with regular account activity before applying.'
          : 'Maintain your current bank balance steadily without sudden lump-sum cash deposits.',
        'Check the official destination mission website for financial and employment document rules while waiting for your new passport.'
      ],
      alternativeCountries: [
        {
          name: 'Thailand',
          code: 'th',
          flag: '🇹🇭',
          chance: 'Visa-Free / Streamlined Entry (After Passport Renewal)',
          reason: 'Verify current visa-exemption stay limits and entry conditions on the official Thai MFA portal once your passport has 6+ months validity.'
        },
        {
          name: 'United Arab Emirates (Dubai)',
          code: 'ae',
          flag: '🇦🇪',
          chance: 'Online e-Visa Channel (After Passport Renewal)',
          reason: 'Online tourist e-Visa channel available via official UAE ICP/GDRFA or authorized airline sponsors once your passport is renewed.'
        }
      ],
      documentsNeeded: [
        'Renewed Passport with required validity and blank visa pages [Officially Required]',
        'Prior passports showing any previous visas or travel history [Conditional / Supporting]',
        'Financial & employment ties proof per destination embassy guidelines [Conditional]',
        'Passport renewal receipt and consular-compliant photographs [Officially Required]'
      ]
    };
  }

  const lowBalance =
    input.bankBalance === '< Rs 1L' || (isStrict && input.bankBalance === 'Rs 1L-3L');
  const lowIncome =
    input.monthlyIncome === '< Rs 30k' || (isStrict && input.monthlyIncome === 'Rs 30k-60k');
  const weakTies = input.jobType === 'Unemployed' || (input.jobType === 'Student' && isStrict);
  const freshTravelerStrict = input.travelHistory === 'No Travel' && isStrict;

  const readinessChecks: AiEligibilityCheckItem[] = [
    {
      label: 'Passport Validity',
      status: 'Verified Ready',
      detail: '6+ months validity meets general international boarding & consular baseline rules.'
    },
    {
      label: 'Financial Means & Bank Statements',
      status:
        input.bankBalance === '< Rs 1L' && isStrict
          ? 'Action Required'
          : lowBalance || lowIncome
            ? 'Attention Needed'
            : 'Verified Ready',
      detail: `Declared balance (${input.bankBalance}) and income (${input.monthlyIncome}) should align with intended stay costs.`
    },
    {
      label: 'Employment & Home-Country Ties',
      status: weakTies ? 'Attention Needed' : 'Verified Ready',
      detail: `Category (${input.jobType}) evaluated for employer leave letters, tax records, or sponsor affidavits.`
    },
    {
      label: 'Travel History Context',
      status: freshTravelerStrict ? 'Attention Needed' : 'Verified Ready',
      detail: `Prior history (${input.travelHistory}) reviewed alongside destination documentation standards.`
    }
  ];

  const hasActionRequired = readinessChecks.some((c) => c.status === 'Action Required');
  const attentionCount = readinessChecks.filter((c) => c.status === 'Attention Needed').length;

  const verdict: EligibilityReadinessVerdict = hasActionRequired
    ? 'Prerequisite Action Required'
    : attentionCount > 0 || (!isEasy && (lowBalance || lowIncome))
      ? 'Additional Documentation Advised'
      : 'Meets Baseline Reference Criteria';

  const whyParts: string[] = [];
  if (verdict === 'Meets Baseline Reference Criteria') {
    whyParts.push(
      `Your profile meets general baseline preparation benchmarks for a ${toName} ${cleanVisaType} Visa, including 6+ months passport validity, ${input.bankBalance} savings, ${input.monthlyIncome} monthly income, and ${input.jobType.toLowerCase()} status.`
    );
    whyParts.push(
      `Consular officers still review each application individually on official criteria; ensure every supporting record on the ${toName} mission checklist is current and consistent.`
    );
  } else if (verdict === 'Additional Documentation Advised') {
    whyParts.push(
      `Your profile (${input.bankBalance} bank balance, ${input.monthlyIncome} income, ${input.travelHistory.toLowerCase()}, ${input.jobType}) includes standard baseline elements, and additional supporting documentation is advised for a ${toName} ${cleanVisaType} Visa.`
    );
    whyParts.push(
      `Officers reviewing ${toName} applications closely examine steady multi-month savings and verifiable ties to ${fromName}; preparing complete financial, tax, and employment records helps address common consular inquiries.`
    );
  } else {
    whyParts.push(
      `Your current profile (${input.bankBalance} balance, ${input.monthlyIncome} income, ${input.travelHistory}, ${input.jobType}) indicates prerequisite financial or documentation gaps relative to typical ${toName} ${cleanVisaType} Visa expectations.`
    );
    whyParts.push(
      `Before submitting a formal application, review official ${toName} government criteria and ensure liquid funds, sponsor records, or travel documentation are thoroughly established.`
    );
  }

  const whatToFix: string[] = [];
  if (lowBalance) {
    whatToFix.push(
      isStrict
        ? 'Build and document transparent liquid savings with steady multi-month transactions (avoid unexplained sudden cash deposits before filing).'
        : 'Maintain steady multi-month bank statements showing sufficient funds to cover flights, lodging, and daily trip expenses.'
    );
  }
  if (freshTravelerStrict) {
    whatToFix.push(
      `Prepare thorough itinerary clarity and verifiable home-country ties, as first-time travelers to ${toName} are typically asked for clear proof of return intent.`
    );
  }
  if (input.jobType === 'Unemployed') {
    whatToFix.push(
      'Include a formal Financial Sponsorship Affidavit from an immediate family member (parent/spouse) along with their 6-month bank statement and tax returns.'
    );
  } else if (input.jobType === 'Student') {
    whatToFix.push(
      'Attach your Bona Fide Student Certificate, parent/guardian sponsorship letter, and sponsor 6-month bank statements + ITR.'
    );
  } else if (input.jobType === 'Business') {
    whatToFix.push(
      'Attach business registration / MSME or incorporation proof, company + personal tax returns (ITR), and business account statements.'
    );
  } else {
    whatToFix.push(
      'Attach an official Employer Leave Approval (NOC) letter on company letterhead, recent salary slips, and tax returns (Form-16 / ITR).'
    );
  }
  if (whatToFix.length < 3) {
    whatToFix.push(
      isUsDest
        ? `Be prepared to explain your trip purpose, funding source, and home-country ties clearly under INA § 214(b) (U.S. State Dept advises against non-refundable bookings before visa issuance).`
        : `Prepare a clear travel plan and verifiable supporting evidence of ties to ${fromName} matching the official ${toName} embassy checklist.`
    );
  }

  // Build Best Alternative Countries (2 streamlined entry channels — no fabricated approval percentages)
  const alternativeCountries: AlternativeCountrySuggestion[] = [
    {
      name: 'Thailand',
      code: 'th',
      flag: '🇹🇭',
      chance: 'Visa-Free / Streamlined Entry (Verify Conditions)',
      reason: 'Streamlined short-stay tourist entry for eligible travelers; confirm current stay duration and rules on the official Thai MFA portal.'
    },
    {
      name: 'United Arab Emirates (Dubai)',
      code: 'ae',
      flag: '🇦🇪',
      chance: 'Online e-Visa (Verify Official Rules)',
      reason: 'Online tourist visa process via official ICP/GDRFA portals or approved airlines; verify current processing times and fees before applying.'
    }
  ];

  if (toKey === 'th') {
    alternativeCountries[0] = {
      name: 'Malaysia',
      code: 'my',
      flag: '🇲🇾',
      chance: 'Visa-Free / Streamlined Entry (Verify Conditions)',
      reason: 'Short-stay entry with online Malaysia Digital Arrival Card (MDAC); confirm current policy on the official Immigration Department of Malaysia portal.'
    };
  } else if (toKey === 'ae') {
    alternativeCountries[1] = {
      name: 'Singapore',
      code: 'sg',
      flag: '🇸🇬',
      chance: 'Online e-Visa via Authorized Agent',
      reason: 'Structured e-Visa application through ICA-authorized agents; check current processing windows and fees on ica.gov.sg.'
    };
  }

  // Build tailored Documents Needed classified into Officially Required vs Conditional vs Recommended
  const stayLabel = input.duration.replace('📅 ', '').trim();
  const documentsNeeded: string[] = [];

  if (isUsDest) {
    documentsNeeded.push(
      'Valid Passport & DS-160 Confirmation Page with barcode [Officially Required]',
      'Visa Fee Payment Receipt (MRV) & Official Appointment Confirmation (usvisascheduling.com / consular portal) [Officially Required]'
    );
  } else if (isSchengenDest) {
    documentsNeeded.push(
      'Valid Passport & Completed Schengen Visa Application Form + Biometric Photo [Officially Required]',
      'Travel Medical Insurance (minimum €30,000 emergency coverage — EU Visa Code Art. 15) [Officially Required]',
      `Accommodation Proof & Flight Reservation / Itinerary for ${stayLabel} [Officially Required / Confirm Consulate]`
    );
  } else {
    documentsNeeded.push(
      'Valid Passport & Completed Official Visa Application Form [Officially Required]',
      `Recent Bank Statements (${input.bankBalance} bracket) & Financial Means Proof [Conditional — Check embassy window]`
    );
  }

  const jobPrefix = isUsDest
    ? '[Conditional — Supporting ties if requested under INA § 214(b)]'
    : '[Conditional / Supporting — Confirm exact months on official portal]';

  if (input.jobType === 'Salaried') {
    documentsNeeded.push(`Recent Salary Slips, Employer Leave/Employment Letter & Tax Returns (ITR) ${jobPrefix}`);
  } else if (input.jobType === 'Business') {
    documentsNeeded.push(`Business Registration, Business Bank Statement & Tax Returns (ITR) ${jobPrefix}`);
  } else if (input.jobType === 'Student') {
    documentsNeeded.push(`Institution Bona Fide Letter, Sponsor Support Proof & Sponsor Financial Records ${jobPrefix}`);
  } else {
    documentsNeeded.push(`Sponsor Financial Proof, Tax Returns & Home-Country Ties Evidence ${jobPrefix}`);
  }

  if (isUsDest) {
    documentsNeeded.push(
      `Pre-booked Flight/Hotel Reservations & Travel Medical Insurance [Recommended / Not Mandatory — U.S. State Dept advises waiting for visa grant before non-refundable purchases]`
    );
  } else if (!isSchengenDest) {
    documentsNeeded.push(
      `Flight Itinerary, Accommodation & Travel Medical Insurance for ${stayLabel} [Category / Destination-Dependent — Verify official checklist before paying]`
    );
  } else {
    documentsNeeded.push(
      `Recent Bank Statements (${input.bankBalance} bracket) & Signed Travel Cover Note [Officially Required / Confirm Consulate]`
    );
  }

  return {
    verdict,
    source: 'rule-based',
    why: whyParts.join(' '),
    readinessChecks,
    whatToFix: whatToFix.slice(0, 3),
    alternativeCountries,
    documentsNeeded
  };
}

export function createAiEligibilityHandler(options?: {
  rateLimitStore?: import('../utils/securityHardening.js').RateLimitStore;
}) {
  return async function handleAiEligibilityRequestWithLimit(req: any, res: any) {
    const {
      RATE_LIMIT_POLICIES,
      applySecurityHeaders,
      defaultRateLimitStore,
      enforceRateLimit
    } = await import('../utils/securityHardening.js');

    applySecurityHeaders(res, { isApi: true });

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
    }

    const allowed = await enforceRateLimit(
      req,
      res,
      RATE_LIMIT_POLICIES.aiEligibility,
      options?.rateLimitStore ?? defaultRateLimitStore
    );
    if (!allowed) return;

    return executeAiEligibility(req, res);
  };
}

export default async function handleAiEligibilityRequest(req: any, res: any) {
  return createAiEligibilityHandler()(req, res);
}

async function executeAiEligibility(req: any, res: any) {

  const body: AiEligibilityInput = {
    fromCountry: String(req.body?.fromCountry || 'India'),
    toCountry: String(req.body?.toCountry || 'United States'),
    toCode: String(req.body?.toCode || 'us'),
    visaType: String(req.body?.visaType || 'Tourist'),
    duration: String(req.body?.duration || '15 Days'),
    passportValidity: String(req.body?.passportValidity || 'Passport Validity 6+ Months'),
    monthlyIncome: String(req.body?.monthlyIncome || 'Rs 60k-1L'),
    bankBalance: String(req.body?.bankBalance || 'Rs 3L-5L'),
    travelHistory: String(req.body?.travelHistory || '1-2 Countries'),
    jobType: String(req.body?.jobType || 'Salaried')
  };

  const fallbackResult = computeRuleBasedEligibility(body);

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'dummy_key' || apiKey.trim() === '') {
      return res.status(200).json(fallbackResult);
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const prompt = `Provide a non-probabilistic documentation and eligibility readiness review for this applicant profile in clear Pure English:
- Citizen / Passport: ${body.fromCountry}
- Destination Country: ${body.toCountry} (${body.toCode?.toUpperCase()})
- Visa Type: ${body.visaType}
- Intended Stay: ${body.duration}
- Passport Validity: ${body.passportValidity}
- Monthly Income: ${body.monthlyIncome}
- Bank Balance: ${body.bankBalance}
- Travel History: ${body.travelHistory}
- Job Type: ${body.jobType}

Instructions:
1. Set "verdict" strictly to one of: "Meets Baseline Reference Criteria", "Additional Documentation Advised", or "Prerequisite Action Required". (If passport validity is less than 6 months, verdict MUST be "Prerequisite Action Required").
2. NEVER output any numeric approval score, percentage, probability rating, or tiered chance verdict.
3. Write "why" in 2-3 clear sentences in simple Pure English explaining the qualitative readiness assessment based on their passport, financial records, employment ties, and destination rules.
4. Provide 3 specific documentation & preparation tips in "whatToFix" (e.g., bank statement consistency, employer NOC, home-country ties).
5. Provide 2 streamlined-entry alternative countries in "alternativeCountries" (such as Thailand or UAE) with 2-letter lowercase ISO code, flag emoji, a qualitative entry-channel label (e.g. "Visa-Free / Streamlined Entry" or "Online e-Visa" — NEVER output percentages like "99%"), and 1-sentence reason.
6. Provide 5 tailored "documentsNeeded" specific to ${body.toCountry} rules, ${body.jobType} status, and ${body.visaType} visa. Tag each item as [Officially Required], [Conditional], or [Recommended / Not Mandatory]. NEVER tell U.S. B1/B2 applicants that prepaid flights, hotel bookings, or travel insurance are mandatory.`;

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a senior consular documentation analyst providing non-probabilistic preparation guidance. Respond strictly in Pure English JSON matching the schema without numeric approval scores or percentages.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: {
              type: Type.STRING,
              description:
                'Must be one of: Meets Baseline Reference Criteria, Additional Documentation Advised, Prerequisite Action Required'
            },
            why: {
              type: Type.STRING,
              description: '2-3 lines in simple Pure English summarizing qualitative readiness'
            },
            whatToFix: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 actionable documentation preparation steps'
            },
            alternativeCountries: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  code: { type: Type.STRING },
                  flag: { type: Type.STRING },
                  chance: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ['name', 'code', 'flag', 'chance', 'reason']
              }
            },
            documentsNeeded: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Tailored destination- and category-specific document checklist with status tags'
            }
          },
          required: ['verdict', 'why', 'whatToFix', 'alternativeCountries', 'documentsNeeded']
        }
      }
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return res.status(200).json(fallbackResult);
    }

    const parsed = JSON.parse(rawText);
    const rawVerdict = String(parsed.verdict || '').trim();
    const safeVerdict: EligibilityReadinessVerdict = VALID_READINESS_VERDICTS.has(rawVerdict)
      ? (rawVerdict as EligibilityReadinessVerdict)
      : fallbackResult.verdict;

    const result: AiEligibilityResult = {
      verdict: safeVerdict,
      source: 'gemini-ai',
      why: String(parsed.why || fallbackResult.why),
      readinessChecks: fallbackResult.readinessChecks,
      whatToFix:
        Array.isArray(parsed.whatToFix) && parsed.whatToFix.length > 0
          ? parsed.whatToFix.slice(0, 3).map(String)
          : fallbackResult.whatToFix,
      alternativeCountries:
        Array.isArray(parsed.alternativeCountries) && parsed.alternativeCountries.length > 0
          ? parsed.alternativeCountries.slice(0, 2).map((c: any) => {
              const rawChance = String(c.chance || '').trim();
              const safeChance =
                !rawChance || /\d+\s*%/.test(rawChance)
                  ? 'Streamlined Entry Channel (Verify Official Rules)'
                  : rawChance;
              return {
                name: String(c.name || 'Thailand'),
                code: String(c.code || 'th').toLowerCase(),
                flag: String(c.flag || '🇹🇭'),
                chance: safeChance,
                reason: String(c.reason || 'Verify current entry requirements and processing timelines on the official portal.')
              };
            })
          : fallbackResult.alternativeCountries,
      documentsNeeded:
        Array.isArray(parsed.documentsNeeded) && parsed.documentsNeeded.length > 0
          ? parsed.documentsNeeded.slice(0, 6).map(String)
          : fallbackResult.documentsNeeded
    };

    return res.status(200).json(result);
  } catch (err) {
    return res.status(200).json(fallbackResult);
  }
}
