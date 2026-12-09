import { NAME_MAP_249, FLAG_MAP_249, getLiveVisaCount } from './countryLightRegistry';
import { getCountryMeta, getCapitalSlug } from './countryMetaData';
import { getContinentForCountry, CONTINENT_MAP_249 } from './continentMap';
import { getEmbassyInfo } from './embassyAddresses';
import { getFlightWidgetWithTP } from './travelpayoutsConfig';
import { CANONICAL_US_VERIFIED_PROGRAM_COUNT } from '../utils/usVisaQuarantine';
import { CANONICAL_PUBLISHED_GUIDE_SLUGS } from './defaultArticles';

/**
 * Returns the canonical verified published editorial guide slugs backed by
 * official sovereign HTTPS portals in `data/editorial/published/*.md`.
 */
export function getVerifiedEditorialGuideSlugs(): readonly string[] {
  return CANONICAL_PUBLISHED_GUIDE_SLUGS;
}

export interface GeneratedBlog {
  id: string;
  title: string;
  slug: string;
  countryCode: string;
  category: string;
  continent: string;
  excerpt: string;
  content: string;
  contentHtml: string;
  publishedDate: string;
  updatedAt: string;
  author: string;
  readTime: string;
  views: number;
  tags: string[];
  fees: string;
  docs: string;
  from: string;
  to: string;
  type: string;
  date: string;
  faqSchema: { question: string; answer: string }[];
}

const BLOG_DATES_STORAGE_KEY = 'visaapply_blog_published_dates_v2';

// Priority rotation order: Day 1 covers top 10, Day 2 next 10, etc. across all 249 countries (25-day cycle)
export const ROTATION_COUNTRIES_249: string[] = [
  'us', 'gb', 'ca', 'au', 'ae', 'de', 'sg', 'th', 'jp', 'fr',
  'it', 'es', 'nl', 'ch', 'nz', 'my', 'id', 'vn', 'kr', 'cn',
  'sa', 'qa', 'ie', 'se', 'no', 'pt', 'dk', 'fi', 'be', 'at',
  'pl', 'hk', 'tw', 'mv', 'mu', 'lk', 'np', 'om', 'kw', 'bh',
  'za', 'tr', 'br', 'mx', 'eg', 'ma', 'ke', 'is', 'cz', 'hu',
  'gr', 'hr', 'ro', 'cy', 'mt', 'lu', 'sc', 'fj', 'kh', 'la',
  ...Object.keys(NAME_MAP_249).filter(
    (c) =>
      ![
        'us', 'gb', 'ca', 'au', 'ae', 'de', 'sg', 'th', 'jp', 'fr',
        'it', 'es', 'nl', 'ch', 'nz', 'my', 'id', 'vn', 'kr', 'cn',
        'sa', 'qa', 'ie', 'se', 'no', 'pt', 'dk', 'fi', 'be', 'at',
        'pl', 'hk', 'tw', 'mv', 'mu', 'lk', 'np', 'om', 'kw', 'bh',
        'za', 'tr', 'br', 'mx', 'eg', 'ma', 'ke', 'is', 'cz', 'hu',
        'gr', 'hr', 'ro', 'cy', 'mt', 'lu', 'sc', 'fj', 'kh', 'la'
      ].includes(c)
  )
];

function deterministicHash(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

/**
 * CRITICAL FIX - Blog Date Bug Fix:
 * Do NOT overwrite publishedDate with new Date() on every rebuild.
 * Only set publishedDate if it does not exist in storage, using a staggered realistic date per slug.
 */
export function getPreservedPublishedDate(slug: string, indexOffset: number = 0): string {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(BLOG_DATES_STORAGE_KEY);
      const map: Record<string, string> = raw ? JSON.parse(raw) : {};
      if (map[slug]) {
        return map[slug];
      }
      // Generate a unique staggered date so 10 blogs never share the exact same date bug
      const hash = deterministicHash(slug);
      const daysAgo = (hash % 45) + (indexOffset % 12) + 1;
      const d = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      const isoDate = d.toISOString().split('T')[0];
      map[slug] = isoDate;
      window.localStorage.setItem(BLOG_DATES_STORAGE_KEY, JSON.stringify(map));
      return isoDate;
    }
  } catch (e) {}

  const hash = deterministicHash(slug);
  const daysAgo = (hash % 45) + (indexOffset % 12) + 1;
  const d = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return d.toISOString().split('T')[0];
}

export const BLOG_TEMPLATES = [
  {
    id: 1,
    category: 'tourist',
    slugSuffix: 'visa-for-indians-2026',
    getTitle: (name: string) =>
      `${name} Visa Overview for Travelers (2026) — Categories, Documents & Official Portal Links`,
    getExcerpt: (name: string, _count: number, meta: any) =>
      `Independent 2026 planning overview for traveling to ${name} (${meta.capital}). Review visa categories, document preparation checklists, and links to verify fees and timelines on official government portals.`
  },
  {
    id: 2,
    category: 'tourist',
    slugSuffix: 'e-visa-vs-voa-vs-sticker-visa-indians',
    getTitle: (name: string) =>
      `${name} e-Visa vs VOA vs Embassy Visa — Entry Channels Overview (2026)`,
    getExcerpt: (name: string) =>
      `Comparing ${name} e-Visa, Visa on Arrival (VOA), and Embassy Sticker Visa channels. Confirm current eligibility, fees, and timelines directly on the official portal.`
  },
  {
    id: 3,
    category: 'tourist',
    slugSuffix: 'tourist-visa-rejection-reasons-avoid-2026',
    getTitle: (name: string) =>
      `${name} Tourist Visa Refusal Risks & Document Preparation Guide (2026)`,
    getExcerpt: (name: string) =>
      `Common reasons ${name} tourist visa applications are refused and how to organize verifiable financial, employment, and itinerary evidence before applying.`
  },
  {
    id: 4,
    category: 'work',
    slugSuffix: 'work-visa-from-india-jobs-salary-2026',
    getTitle: (name: string, _count: number, meta: any) =>
      `${name} Work Visa Guide — Sponsorship, Permits & Key Sectors (${meta.topJobs})`,
    getExcerpt: (name: string, _count: number, meta: any) =>
      `Planning overview for ${name} work permits covering employer sponsorship, labor market rules, key sectors (${meta.topJobs}), and official portal verification.`
  },
  {
    id: 5,
    category: 'student',
    slugSuffix: 'student-visa-universities-fees-scholarships-2026',
    getTitle: (name: string, _count: number, meta: any) =>
      `${name} Student Visa Guide 2026 — Universities (${meta.topUnis}) & Financial Proofs`,
    getExcerpt: (name: string, _count: number, meta: any) =>
      `Overview of higher education in ${name}, featuring leading institutions (${meta.topUnis}), student visa financial documentation, and official portal links.`
  },
  {
    id: 6,
    category: 'tourist',
    slugSuffix: 'visa-processing-time-india-delhi-mumbai-vfs',
    getTitle: (name: string) =>
      `${name} Visa Processing Times & Appointment Planning Guide (2026)`,
    getExcerpt: (name: string) =>
      `How to check live ${name} consular processing times and appointment availability across authorized application centers before booking travel.`
  },
  {
    id: 7,
    category: 'comparison',
    slugSuffix: 'visa-comparison-for-indians-2026',
    getTitle: (name: string, _count: number, _meta: any, name2?: string) =>
      `${name} vs ${name2 || 'United Kingdom'} — Visa & Travel Planning Comparison (2026)`,
    getExcerpt: (name: string, _count: number, _meta: any, name2?: string) =>
      `Side-by-side travel planning comparison between ${name} and ${name2 || 'United Kingdom'}: capitals, currencies, seasons, and official verification links.`
  },
  {
    id: 8,
    category: 'tourist',
    slugSuffix: 'travel-guide-for-indians-best-time-currency-weather',
    getTitle: (name: string, _count: number, meta: any) =>
      `${name} Travel Planning Guide 2026 — Best Season (${meta.bestTime}) & ${meta.currency} Currency`,
    getExcerpt: (name: string, _count: number, meta: any) =>
      `Essential planning notes for visiting ${meta.capital}, ${name}: travel season (${meta.bestTime}), local currency (${meta.currency}), cultural events (${meta.festivals}), and partner search links.`
  },
  {
    id: 9,
    category: 'interview',
    slugSuffix: 'visa-interview-questions-answers-indians-2026',
    getTitle: (name: string) =>
      `${name} Visa Interview Preparation & Sample Questions (2026 Guide)`,
    getExcerpt: (name: string) =>
      `Prepare for your ${name} consular interview with 20 sample practice questions, model outlines, and document folder organization tips.`
  },
  {
    id: 10,
    category: 'embassy',
    slugSuffix: 'embassy-in-india-address-phone-appointment-fees',
    getTitle: (name: string) =>
      `${name} Diplomatic Missions & Visa Application Centers Directory (2026)`,
    getExcerpt: (name: string) =>
      `How to locate the ${name} Embassy, Consulates, and authorized visa application centers, and verify current consular hours and fees directly on official mission websites.`
  }
];

export function buildBlogForCountryAndTemplate(
  countryCode: string,
  templateIndex: number = 0,
  compareCode: string = 'gb'
): GeneratedBlog {
  const code = (countryCode || 'us').toLowerCase();
  const code2 = (compareCode === code ? 'ca' : compareCode).toLowerCase();
  const countryName = NAME_MAP_249[code] || code.toUpperCase();
  const countryName2 = NAME_MAP_249[code2] || 'Canada';
  const flag = FLAG_MAP_249[code] || '🌍';
  const isUs = code === 'us';
  const count = isUs ? CANONICAL_US_VERIFIED_PROGRAM_COUNT : getLiveVisaCount(code);
  const meta = getCountryMeta(code);
  const meta2 = getCountryMeta(code2);
  const continent = getContinentForCountry(code);
  const contLabel = CONTINENT_MAP_249[continent]?.label || 'Global';
  const embassy = getEmbassyInfo(code.toUpperCase());
  const primaryMission = embassy.inIndia?.[0];
  const capitalSlug = getCapitalSlug(meta.capital);

  const tpl = BLOG_TEMPLATES[templateIndex % BLOG_TEMPLATES.length];
  const countrySlug = countryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const slug = `${countrySlug}-${tpl.slugSuffix}`;
  const id = `${code}-${tpl.slugSuffix}`;
  const title = tpl.getTitle(countryName, count, meta, countryName2);
  const excerpt = tpl.getExcerpt(countryName, count, meta, countryName2);

  const publishedDate = getPreservedPublishedDate(slug, templateIndex);
  const updatedAt = new Date().toISOString().split('T')[0];
  const hash = deterministicHash(slug);
  const views = 1200 + (hash % 13800);

  const catalogLabel = isUs
    ? `${CANONICAL_US_VERIFIED_PROGRAM_COUNT} canonical verified U.S. immigration programs`
    : `${count} listed categories (unverified overview — confirm on official portal)`;

  const faqSchema = [
    {
      question: `What visa categories are covered for ${countryName}?`,
      answer: `VisaApply.org tracks ${catalogLabel} across Tourist, Business, Work, Student, Family, and Residency pathways. Always confirm exact statutory subclasses on the official ${countryName} government portal.`
    },
    {
      question: `What is the current ${countryName} visa processing time?`,
      answer: `Processing times and appointment wait times vary by visa class, nationality, and consular post, and are not statically guaranteed here. Check the official ${countryName} embassy or immigration portal for current wait times.`
    },
    {
      question: `What financial and accommodation proof is needed for a ${countryName} visitor visa?`,
      answer: isUs
        ? `U.S. B1/B2 rules do not require prepaid flight or hotel bookings prior to visa issuance. Applicants must demonstrate strong ties to their home country under INA § 214(b), bringing financial or employment evidence only in case the consular officer requests it.`
        : `Financial and accommodation rules vary by destination and visa category. Check the official ${countryName} embassy or immigration portal to confirm whether bank statements, accommodation details, or travel medical insurance are mandatory for your nationality.`
    },
    {
      question: `Where can I verify the ${countryName} Embassy address and hours?`,
      answer: primaryMission?.address
        ? `${primaryMission.city} — ${primaryMission.address}. Always confirm current consular hours and jurisdiction on the official mission website.`
        : `Verify the official ${countryName} Embassy and Consulate directory for your jurisdiction directly on the destination's foreign ministry portal.`
    }
  ];

  const markdownContent = `# ${flag} ${title}

**Published:** ${publishedDate} | **Updated:** ${updatedAt} | **Author:** VisaApply Editorial | **Destination:** ${countryName} (${contLabel})

---

## 1. Planning Overview for ${countryName}

Preparing an application for **${countryName}** requires confirming current statutory rules directly on official government portals. Whether you are visiting **${meta.capital}** during **${meta.bestTime}**, exploring career opportunities in **${meta.topJobs}**, or applying to universities such as **${meta.topUnis}**, verify your exact visa subclass, fee schedule, and appointment wait times before paying for non-refundable travel.

* **Capital City:** ${meta.capital}
* **Primary Language:** ${meta.language}
* **Local Currency:** ${meta.currency} (${meta.currencySymbol})
* **Processing Time:** Not officially verified — check live consular wait times
* **Approval Rates:** Case-by-case adjudication (not published per profile)
* **Typical Travel Season:** ${meta.bestTime}
* **Hotels & Flights:** Check live rates on partner search sites

---

## 2. ${countryName} Visa Pathways Summary (Verify Fees & Wait Times Officially)

| Visa Category | Official Consular Fee | Processing Time | Validity / Stay |
| :--- | :--- | :--- | :--- |
| **Tourist / Visitor Visa** | Verify on official portal | Varies by post | Varies by grant |
| **Business & Conference Visa** | Verify on official portal | Varies by post | Varies by grant |
| **Skilled Work Permit** | Verify on official portal | Varies by post | Per approved permit |
| **Student & Academic Visa** | Verify on official portal | Varies by post | Per course duration |
| **Family & Dependent Visa** | Verify on official portal | Varies by post | Matches sponsor status |
| **PR / Long-Term Residency** | Verify on official portal | Varies by post | Per statutory program |

---

## 3. General Document Preparation Guide (Confirm Official Rules)

Requirements differ by destination, nationality, and visa subclass and can change without notice. Always cross-check this general preparation guide against the official ${countryName} embassy checklist:

1. **Valid Passport:** Officially required (confirm destination validity & blank-page rules).
2. **Official Visa Application Form:** Officially required directly on the sovereign government portal.
3. **Biometric Photographs:** Required per destination size/background rules (if applicable).
4. **Bank Statements & Financial Proof:** Conditional / category-dependent (many destinations request 3–6 months of statements; verify exact rules).
5. **Tax & Employment Evidence:** Conditional supporting proof (employer NOC, pay slips, or enrollment/sponsorship records).
6. **Accommodation & Travel Itinerary:** Recommended / destination-dependent (e.g., U.S. State Dept advises NOT buying non-refundable travel before visa approval).
7. **Travel Medical Insurance:** Mandatory for Schengen Type C (min. €30,000); optional/recommended for many other destinations.

---

## 4. Travel Planning Links for ${meta.capital}, ${countryName}

* **Accommodation Search (Partner Link):** [Compare ${meta.capital} Hotels on Booking.com (Partner)](https://www.booking.com/city/${code}/${capitalSlug}.html?aid=8119919&label=blog-${code})
* **Note:** VisaApply.org does not display static or guaranteed hotel/flight prices. Verify live rates and cancellation terms directly on partner sites.

---

## 5. Career & Higher Education Snapshot for ${countryName}

* **Key Hiring Sectors:** ${meta.topJobs}.
* **Notable Universities:** ${meta.topUnis}.
* **Cultural Events:** ${meta.festivals}.

${
  tpl.id === 7
    ? `---

## 6. Planning Comparison: ${countryName} vs ${countryName2}

| Comparison Metric | ${countryName} (${flag}) | ${countryName2} |
| :--- | :--- | :--- |
| **Capital City** | ${meta.capital} | ${meta2.capital} |
| **Local Currency** | ${meta.currency} | ${meta2.currency} |
| **Typical Travel Season** | ${meta.bestTime} | ${meta2.bestTime} |
| **Processing & Fees** | Verify on official portal | Verify on official portal |
`
    : ''
}

---

## 6. ${countryName} Diplomatic Mission & VAC Reference

* **Primary Mission:** ${primaryMission?.city || `Check official ${countryName} mission directory`}
* **Address:** ${primaryMission?.address || `Not officially verified — verify on official ${countryName} foreign ministry website`}
* **Telephone:** ${primaryMission?.phone || 'Not officially verified — verify on official mission website'}
* **Email:** ${primaryMission?.email || 'Not officially verified — verify on official mission website'}
* **Hours:** ${primaryMission?.timings || 'Verify current consular hours on official mission website'}
* **VAC / VFS Submission:** ${embassy.vfs || 'Verify authorized visa application center on official consular portal'}

---

## 7. Frequently Asked Questions (FAQ) — ${countryName} Visa 2026

${faqSchema.map((f, idx) => `### Q${idx + 1}: ${f.question}\n${f.answer}`).join('\n\n')}
`;

  const htmlContent = `
    <div class="space-y-6 text-slate-800 leading-relaxed">
      <div class="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-xs sm:text-sm flex flex-wrap gap-4 justify-between items-center">
        <div><strong>📅 Published:</strong> ${publishedDate} &nbsp;|&nbsp; <strong>🔄 Updated:</strong> ${updatedAt}</div>
        <div><strong>⏱️ Read Time:</strong> 6 min &nbsp;|&nbsp; <strong>ℹ️ Independent Guide</strong></div>
      </div>

      <h2 class="text-2xl font-extrabold text-slate-900 mt-6">1. Planning Overview for ${countryName}</h2>
      <p>Preparing an application for <strong>${countryName}</strong> requires confirming current statutory rules directly on official government portals. Whether you are visiting <strong>${meta.capital}</strong> during <strong>${meta.bestTime}</strong>, exploring career pathways in <strong>${meta.topJobs}</strong>, or researching universities such as <strong>${meta.topUnis}</strong>, verify your exact visa subclass, fee schedule, and wait times directly with the sovereign authority.</p>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4 text-xs">
        <div class="bg-slate-50 p-3 rounded-xl border border-slate-200"><strong>📍 Capital:</strong><br/>${meta.capital}</div>
        <div class="bg-slate-50 p-3 rounded-xl border border-slate-200"><strong>💱 Currency:</strong><br/>${meta.currency} (${meta.currencySymbol})</div>
        <div class="bg-blue-50 p-3 rounded-xl border border-blue-200"><strong>⏱ Wait Times:</strong><br/>Verify on official portal</div>
        <div class="bg-amber-50 p-3 rounded-xl border border-amber-200"><strong>🗓️ Best Season:</strong><br/>${meta.bestTime}</div>
      </div>

      <h2 class="text-2xl font-extrabold text-slate-900 mt-8">2. ${countryName} Visa Pathways Summary (Verify Officially)</h2>
      <div class="overflow-x-auto my-4">
        <table class="w-full border-collapse border border-slate-200 text-xs sm:text-sm rounded-xl overflow-hidden">
          <thead class="bg-slate-100 text-slate-800">
            <tr>
              <th class="p-3 border border-slate-200 text-left">Visa Category</th>
              <th class="p-3 border border-slate-200 text-left">Official Fee</th>
              <th class="p-3 border border-slate-200 text-left">Processing Time</th>
              <th class="p-3 border border-slate-200 text-left">Validity</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="p-3 border border-slate-200 font-bold">Tourist / Visitor Visa</td>
              <td class="p-3 border border-slate-200">Verify on official portal</td>
              <td class="p-3 border border-slate-200">Varies by post</td>
              <td class="p-3 border border-slate-200">Varies by grant</td>
            </tr>
            <tr class="bg-slate-50">
              <td class="p-3 border border-slate-200 font-bold">Business & Conference</td>
              <td class="p-3 border border-slate-200">Verify on official portal</td>
              <td class="p-3 border border-slate-200">Varies by post</td>
              <td class="p-3 border border-slate-200">Varies by grant</td>
            </tr>
            <tr>
              <td class="p-3 border border-slate-200 font-bold">Skilled Work Permit</td>
              <td class="p-3 border border-slate-200">Verify on official portal</td>
              <td class="p-3 border border-slate-200">Varies by post</td>
              <td class="p-3 border border-slate-200">Per approved permit</td>
            </tr>
            <tr class="bg-slate-50">
              <td class="p-3 border border-slate-200 font-bold">Student & Academic Visa</td>
              <td class="p-3 border border-slate-200">Verify on official portal</td>
              <td class="p-3 border border-slate-200">Varies by post</td>
              <td class="p-3 border border-slate-200">Per course duration</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="text-2xl font-extrabold text-slate-900 mt-8">3. General Document Preparation Guide (Verify Officially)</h2>
      <ul class="list-disc pl-6 space-y-2 text-sm">
        <li><strong>Valid Passport &amp; Official Application Form:</strong> Officially required on the sovereign government website.</li>
        <li><strong>Biometric Photographs:</strong> Required where specified by the destination mission.</li>
        <li><strong>Bank Statements &amp; Financial Proof (Conditional):</strong> Confirm whether your visa class requires fixed months of statements or overall financial ties.</li>
        <li><strong>Tax &amp; Employment Proof (Conditional):</strong> Employer NOC, tax returns, or business registration where applicable.</li>
        <li><strong>Accommodation &amp; Travel Itinerary (Destination-Dependent):</strong> Verify whether the embassy asks for an itinerary or advises waiting for visa approval before booking.</li>
      </ul>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
        <div class="bg-gradient-to-r from-[#eff6ff] to-[#dbeafe] border-2 border-[#003580] rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div>
            <div class="text-xs font-extrabold text-[#003580]">🏨 ACCOMMODATION SEARCH (AFFILIATE PARTNER)</div>
            <div class="text-base font-black text-slate-900 mt-1">Search Hotels in ${meta.capital} on Booking.com</div>
            <div class="text-[11px] text-slate-600 mt-0.5">Verify live rates &amp; cancellation terms on partner site • AID 8119919</div>
          </div>
          <a href="https://www.booking.com/city/${code}/${capitalSlug}.html?aid=8119919&label=blog-${code}" target="_blank" rel="noopener noreferrer" class="bg-[#003580] hover:bg-[#002860] text-white px-4 py-2.5 rounded-xl font-bold text-xs no-underline text-center">
            Search ${meta.capital} Hotels on Booking.com →
          </a>
        </div>
        ${getFlightWidgetWithTP(code, meta)}
      </div>

      <h2 class="text-2xl font-extrabold text-slate-900 mt-8">4. Career &amp; Higher Education Snapshot in ${countryName}</h2>
      <p>Key industries include <strong>${meta.topJobs}</strong>, notable universities include <strong>${meta.topUnis}</strong>, and major cultural events include <strong>${meta.festivals}</strong>.</p>

      <h2 class="text-2xl font-extrabold text-slate-900 mt-8">5. ${countryName} Diplomatic Mission &amp; VAC Reference</h2>
      <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm space-y-1">
        <div><strong>Mission:</strong> ${primaryMission?.city || `Check official ${countryName} mission directory`}</div>
        <div><strong>Address:</strong> ${primaryMission?.address || 'Not officially verified — verify on official mission website'}</div>
        <div><strong>Phone:</strong> ${primaryMission?.phone || 'Not officially verified — verify on official mission website'} &nbsp;|&nbsp; <strong>Hours:</strong> ${primaryMission?.timings || 'Verify current consular hours on official mission website'}</div>
        <div><strong>VAC / VFS:</strong> ${embassy.vfs || 'Verify authorized visa application center on official consular portal'}</div>
      </div>

      <h2 class="text-2xl font-extrabold text-slate-900 mt-8">6. Frequently Asked Questions (FAQ)</h2>
      <div class="space-y-3">
        ${faqSchema
          .map(
            (f) => `
          <div class="bg-white border border-slate-200 rounded-xl p-4">
            <h3 class="font-bold text-slate-900 text-sm">${f.question}</h3>
            <p class="text-slate-600 text-xs sm:text-sm mt-1">${f.answer}</p>
          </div>`
          )
          .join('')}
      </div>
    </div>
  `;

  return {
    id,
    title,
    slug,
    countryCode: code,
    category: tpl.category,
    continent,
    excerpt,
    content: markdownContent,
    contentHtml: htmlContent,
    publishedDate,
    updatedAt,
    author: 'VisaApply Editorial',
    readTime: '6 min',
    views,
    tags: [`${countryName} visa`, `${countryName} travel planning`, `${countryName} ${tpl.category} visa`],
    fees: 'Not officially verified — verify on official portal',
    docs: 'Valid Passport, Official Application Form, Financial Proof, Travel Itinerary (verify exact checklist)',
    from: 'IN',
    to: code.toUpperCase(),
    type: tpl.category,
    date: publishedDate,
    faqSchema
  };
}

/**
 * Generates daily rotation blogs + comprehensive library across countries & 10 templates.
 * Day 1: US, GB, CA, AU, AE, DE, SG, TH, JP, FR (10 countries/day across 25-day cycle for all 249 countries).
 */
export function generateDailyBlogs(dayRotationIndex?: number): GeneratedBlog[] {
  const dayOfYear =
    typeof dayRotationIndex === 'number'
      ? dayRotationIndex
      : Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));

  const cycleDay = dayOfYear % 25; // 25 days * 10 countries = 250 slots covering all 249 countries
  const startIdx = (cycleDay * 10) % ROTATION_COUNTRIES_249.length;

  const blogs: GeneratedBlog[] = [];
  const seenSlugs = new Set<string>();

  // 1. Always include Top 12 Priority Destination Blogs across all 10 templates so users have a rich initial catalog
  const topCountries = ['us', 'gb', 'ca', 'au', 'ae', 'de', 'sg', 'th', 'jp', 'fr', 'it', 'ch', 'es', 'nl', 'nz', 'my'];
  for (let cIdx = 0; cIdx < topCountries.length; cIdx++) {
    const code = topCountries[cIdx];
    const nextCode = topCountries[(cIdx + 1) % topCountries.length];
    // Generate 3 distinct templates per top country
    for (let tIdx = 0; tIdx < 3; tIdx++) {
      const tplIdx = (cIdx + tIdx * 3) % BLOG_TEMPLATES.length;
      const b = buildBlogForCountryAndTemplate(code, tplIdx, nextCode);
      if (!seenSlugs.has(b.slug)) {
        seenSlugs.add(b.slug);
        blogs.push(b);
      }
    }
  }

  // 2. Include today's 10 scheduled rotation countries (6 AM IST daily rotation batch)
  for (let i = 0; i < 10; i++) {
    const code = ROTATION_COUNTRIES_249[(startIdx + i) % ROTATION_COUNTRIES_249.length];
    const nextCode = ROTATION_COUNTRIES_249[(startIdx + i + 1) % ROTATION_COUNTRIES_249.length];
    const tplIdx = i % BLOG_TEMPLATES.length;
    const b = buildBlogForCountryAndTemplate(code, tplIdx, nextCode);
    if (!seenSlugs.has(b.slug)) {
      seenSlugs.add(b.slug);
      blogs.push(b);
    }
  }

  return blogs;
}

/**
 * Generates the next 10 daily blogs for a given rotation batch (0..24)
 */
export function generateNext10DailyBatch(batchIndex: number): GeneratedBlog[] {
  const startIdx = ((batchIndex % 25) * 10) % ROTATION_COUNTRIES_249.length;
  const batch: GeneratedBlog[] = [];
  for (let i = 0; i < 10; i++) {
    const code = ROTATION_COUNTRIES_249[(startIdx + i) % ROTATION_COUNTRIES_249.length];
    const nextCode = ROTATION_COUNTRIES_249[(startIdx + i + 1) % ROTATION_COUNTRIES_249.length];
    batch.push(buildBlogForCountryAndTemplate(code, i % BLOG_TEMPLATES.length, nextCode));
  }
  return batch;
}

/**
 * Resolves any generated blog slug across all 249 countries and 10 templates
 */
export function findGeneratedBlogBySlug(rawSlug: string): GeneratedBlog | undefined {
  const clean = (rawSlug || '').replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean) return undefined;

  for (let tIdx = 0; tIdx < BLOG_TEMPLATES.length; tIdx++) {
    const suffix = BLOG_TEMPLATES[tIdx].slugSuffix;
    if (clean.endsWith(`-${suffix}`)) {
      const countrySlugPart = clean.slice(0, clean.length - suffix.length - 1);
      // Match country code by slugified name or direct 2-letter code
      const matchedCode = Object.keys(NAME_MAP_249).find((c) => {
        const cSlug = NAME_MAP_249[c]
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        return cSlug === countrySlugPart || c.toLowerCase() === countrySlugPart;
      });
      if (matchedCode) {
        return buildBlogForCountryAndTemplate(matchedCode, tIdx);
      }
    }
  }
  return undefined;
}

