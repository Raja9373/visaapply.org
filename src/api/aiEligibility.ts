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

export interface AiEligibilityResult {
  score: number;
  verdict: 'High Chance' | 'Medium Chance' | 'Low Chance';
  source: 'gemini-ai' | 'rule-based';
  why: string;
  whatToFix: string[];
  alternativeCountries: AlternativeCountrySuggestion[];
  documentsNeeded: string[];
}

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

  if (isPassportInvalid) {
    return {
      score: 15,
      verdict: 'Low Chance',
      source: 'rule-based',
      why: `Your passport currently has less than 6 months validity. Many destinations and airlines serving ${toName} require valid travel document validity (often 6+ months beyond planned travel, subject to destination-specific treaty exemptions) before issuing a visa or allowing boarding.`,
      whatToFix: [
        'Renew your passport via Passport Seva (check current Normal and Tatkal processing timelines on passportindia.gov.in).',
        input.bankBalance === '< Rs 1L'
          ? 'Increase your savings bank balance to at least Rs 3L+ with steady monthly credits before applying.'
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

  let score = isEasy ? 72 : isStrict ? 44 : 58;

  // 1. Bank Balance scoring
  if (input.bankBalance === 'Rs 5L+') {
    score += 20;
  } else if (input.bankBalance === 'Rs 3L-5L') {
    score += 14;
  } else if (input.bankBalance === 'Rs 1L-3L') {
    score += isEasy ? 10 : 3;
  } else {
    // < Rs 1L
    score -= isStrict ? 18 : isEasy ? 4 : 10;
  }

  // 2. Monthly Income scoring
  if (input.monthlyIncome === 'Rs 1L+') {
    score += 14;
  } else if (input.monthlyIncome === 'Rs 60k-1L') {
    score += 10;
  } else if (input.monthlyIncome === 'Rs 30k-60k') {
    score += isEasy ? 8 : 3;
  } else {
    // < Rs 30k
    score -= isStrict ? 10 : 3;
  }

  // 3. Travel History scoring
  if (input.travelHistory === '3+ Countries') {
    score += 14;
  } else if (input.travelHistory === '1-2 Countries') {
    score += 7;
  } else {
    // No Travel
    score -= isStrict ? 8 : 0;
  }

  // 4. Job Type scoring
  if (input.jobType === 'Salaried') {
    score += 8;
  } else if (input.jobType === 'Business') {
    score += 7;
  } else if (input.jobType === 'Student') {
    score += 4;
  } else if (input.jobType === 'Unemployed') {
    score -= isStrict ? 14 : 6;
  }

  score = Math.max(12, Math.min(98, Math.round(score)));

  const verdict: 'High Chance' | 'Medium Chance' | 'Low Chance' =
    score >= 80 ? 'High Chance' : score >= 50 ? 'Medium Chance' : 'Low Chance';

  const cleanVisaType = (input.visaType || 'Tourist').replace(/^[^\w]+/, '').trim();

  // Build "Why?" explanation in 2-3 simple English lines
  const whyParts: string[] = [];
  if (verdict === 'High Chance') {
    whyParts.push(
      `Your profile shows strong eligibility for a ${toName} ${cleanVisaType} Visa with a ${input.bankBalance} bank balance, ${input.monthlyIncome} monthly income, and ${input.jobType.toLowerCase()} status.`
    );
    whyParts.push(
      input.travelHistory === 'No Travel'
        ? `Even as a first-time international traveler from ${fromName}, your financial stability meets official consular benchmarks for ${toName}.`
        : `Your prior travel history (${input.travelHistory}) combined with a valid passport gives visa officers high confidence in your genuine travel intent.`
    );
  } else if (verdict === 'Medium Chance') {
    whyParts.push(
      `You have a moderate chance for a ${toName} ${cleanVisaType} Visa based on your ${input.bankBalance} bank balance, ${input.monthlyIncome} monthly income, and ${input.travelHistory.toLowerCase()} background.`
    );
    whyParts.push(
      `Consular officers for ${toName} look closely at steady 6-month savings and strong home-country ties (${input.jobType}), so strengthening your financial and employment proofs will significantly boost approval.`
    );
  } else {
    whyParts.push(
      `Your current profile (${input.bankBalance} balance, ${input.monthlyIncome} income, ${input.travelHistory}, ${input.jobType}) faces a higher risk of refusal under ${toName}'s strict financial and home-ties assessment.`
    );
    whyParts.push(
      `Embassy officers for ${toName} typically require higher liquid savings, verifiable regular income, or prior international travel history before granting a ${cleanVisaType} visa.`
    );
  }

  // Build "What to Fix?" (2-3 actionable tips)
  const whatToFix: string[] = [];
  if (input.bankBalance === '< Rs 1L' || (isStrict && input.bankBalance === 'Rs 1L-3L')) {
    whatToFix.push(
      isStrict
        ? `Increase your closing bank balance to at least Rs 3,00,000 – Rs 5,00,000 gradually over 3–6 months (never deposit a sudden lump sum before applying).`
        : `Increase your bank balance to at least Rs 1,50,000 – Rs 3,00,000 with steady monthly transactions.`
    );
  }
  if (input.travelHistory === 'No Travel' && isStrict) {
    whatToFix.push(
      `Build international travel history first by visiting 1–2 easy visa/e-Visa countries such as Thailand, Dubai (UAE), Singapore, or Vietnam before applying to ${toName}.`
    );
  }
  if (input.jobType === 'Unemployed') {
    whatToFix.push(
      `Include a strong Financial Sponsorship Affidavit from an immediate family member (parent/spouse) along with their 6-month bank statement and 3-year ITR.`
    );
  } else if (input.jobType === 'Student') {
    whatToFix.push(
      `Attach your Bona Fide Student Certificate, parent/guardian sponsorship letter, and parent's 6-month bank statements + ITR.`
    );
  } else if (input.jobType === 'Business') {
    whatToFix.push(
      `Attach GST registration / MSME certificate, last 3 years company + personal ITR, and a current account bank statement.`
    );
  } else {
    whatToFix.push(
      `Attach an official Employer Leave Approval (NOC) letter on company letterhead, last 3 months salary slips, and Form-16 / ITR.`
    );
  }
  if (whatToFix.length < 3) {
    whatToFix.push(
      isUsDest
        ? `Be ready to clearly explain your trip purpose, funding source, and home-country ties under INA § 214(b) (U.S. State Dept advises against non-refundable bookings before visa issuance).`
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
    score,
    verdict,
    source: 'rule-based',
    why: whyParts.join(' '),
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

    const prompt = `Evaluate visa eligibility for this applicant profile in simple Pure English:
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
1. Calculate a realistic visa approval score from 0 to 100. (If passport validity is less than 6 months, score must be under 25).
2. Set verdict to "High Chance" (80-100), "Medium Chance" (50-79), or "Low Chance" (0-49).
3. Write "why" in 2-3 clear sentences in simple Pure English explaining why they got this score based on their exact financial, job, and travel history profile.
4. Provide 3 specific actionable tips in "whatToFix" (e.g., "Increase bank balance to Rs 3L+", "Build travel history with Thailand or Dubai first").
5. Provide 2 streamlined-entry alternative countries in "alternativeCountries" (such as Thailand or UAE) with 2-letter lowercase ISO code, flag emoji, a qualitative entry-channel label (e.g. "Visa-Free / Streamlined Entry" or "Online e-Visa" — NEVER invent or output approval percentages like "99%" or "95%"), and 1-sentence reason.
6. Provide 5 tailored "documentsNeeded" specific to ${body.toCountry} rules, ${body.jobType} status, and ${body.visaType} visa. Tag each item as [Officially Required], [Conditional], or [Recommended / Not Mandatory]. NEVER tell U.S. B1/B2 applicants that prepaid flights, hotel bookings, or travel insurance are mandatory.`;

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a senior consular visa eligibility analyst. Respond strictly in Pure English JSON matching the schema.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: 'Eligibility score between 0 and 100' },
            verdict: {
              type: Type.STRING,
              description: 'Must be High Chance, Medium Chance, or Low Chance'
            },
            why: {
              type: Type.STRING,
              description: '2-3 lines in simple Pure English explaining the score'
            },
            whatToFix: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 actionable tips to improve visa approval chances'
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
          required: ['score', 'verdict', 'why', 'whatToFix', 'alternativeCountries', 'documentsNeeded']
        }
      }
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return res.status(200).json(fallbackResult);
    }

    const parsed = JSON.parse(rawText);
    const numScore = Math.max(0, Math.min(100, Number(parsed.score) || fallbackResult.score));
    const computedVerdict: 'High Chance' | 'Medium Chance' | 'Low Chance' =
      numScore >= 80 ? 'High Chance' : numScore >= 50 ? 'Medium Chance' : 'Low Chance';

    const result: AiEligibilityResult = {
      score: numScore,
      verdict: computedVerdict,
      source: 'gemini-ai',
      why: String(parsed.why || fallbackResult.why),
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
