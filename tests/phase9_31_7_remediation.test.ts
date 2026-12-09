import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.js';
import {
  CANONICAL_ACTIVE_COUNTRY_CODES_14,
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_PUBLISHED_EDITORIAL_GUIDES,
  CANONICAL_VERIFIED_SSR_PROGRAMS,
} from '../src/data/canonicalSsrCatalog.js';
import { UI_TRANSLATIONS_15, CANONICAL_15_LANG_CODES } from '../src/i18n/config.js';
import { computeRuleBasedEligibility } from '../src/api/aiEligibility.js';
import { INDIA_130_VISAS } from '../src/data/indiaVisas.js';

const ROOT = process.cwd();

function readRel(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function renderProd(routePath: string) {
  const prevEnv = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = 'production';
  try {
    return renderRouteSsrPayload(routePath, 'https://www.visaapply.org');
  } finally {
    if (prevEnv === undefined) {
      delete process.env.VERCEL_ENV;
    } else {
      process.env.VERCEL_ENV = prevEnv;
    }
  }
}

function hasFaqPageSchema(jsonLdGraph: Record<string, any> | null | undefined): boolean {
  const graph = Array.isArray(jsonLdGraph?.['@graph']) ? jsonLdGraph['@graph'] : [];
  return graph.some((node: any) => node?.['@type'] === 'FAQPage');
}

test('Group A: P0 SSR Level-2 category safeguard and published editorial guide parity', () => {
  // Unverified Level-2 bilateral category corridors must be noindex, follow and omit FAQPage
  for (const unverifiedL2 of ['/in-to-us-tourist', '/in-to-us-work', '/in-to-us-student', '/us-to-ae-tourist']) {
    const ssr = renderProd(unverifiedL2);
    assert.equal(ssr.statusCode, 200, `${unverifiedL2} should return 200 with noindex`);
    assert.equal(ssr.robots, 'noindex, follow', `${unverifiedL2} must be noindex, follow`);
    assert.ok(ssr.title.includes('(Unverified Corridor)'), `${unverifiedL2} title mismatch: ${ssr.title}`);
    assert.equal(hasFaqPageSchema(ssr.jsonLdGraph), false, `${unverifiedL2} must NOT emit FAQPage JSON-LD`);
  }

  // Verified Level-2 category corridors (exact bilateral override + active countries + verified program)
  for (const verifiedL2 of ['/ae-to-us-tourist', '/ae-to-us-business', '/us-to-ae-business']) {
    const ssr = renderProd(verifiedL2);
    assert.equal(ssr.statusCode, 200);
    assert.ok(ssr.robots.startsWith('index, follow'), `${verifiedL2} should be indexable in prod, got: ${ssr.robots}`);
    assert.ok(!ssr.title.includes('Unverified Corridor'), `${verifiedL2} should have verified title`);
    assert.equal(hasFaqPageSchema(ssr.jsonLdGraph), true, `${verifiedL2} should emit FAQPage JSON-LD`);
  }

  // Published editorial guides (/in-to-ca-tourist, /us-to-uk-tourist) and /blog/:slug aliases
  for (const slug of ['in-to-ca-tourist', 'us-to-uk-tourist'] as const) {
    const guide = CANONICAL_PUBLISHED_EDITORIAL_GUIDES[slug];
    const directSsr = renderProd(`/${slug}`);
    assert.equal(directSsr.statusCode, 200);
    assert.ok(directSsr.robots.startsWith('index, follow'));
    assert.equal(directSsr.title, `${guide.title} (2026) | VisaApply.org`);
    assert.equal(directSsr.description, guide.description);
    assert.equal(hasFaqPageSchema(directSsr.jsonLdGraph), true);

    const blogAliasSsr = renderProd(`/blog/${slug}`);
    assert.equal(blogAliasSsr.statusCode, 200);
    assert.ok(blogAliasSsr.robots.startsWith('index, follow'));
    assert.equal(blogAliasSsr.title, `${guide.title} (2026) | VisaApply.org`);
    assert.equal(blogAliasSsr.description, guide.description);
  }
});

test('Group B: SSR/client metadata parity, server.ts cleanup, and BlogArticleView/App guards', () => {
  const serverSrc = readRel('server.ts');
  assert.equal(serverSrc.includes('TOP_VISA_COUNTS_SSR'), false);
  assert.equal(serverSrc.includes('getServerSideOgMeta'), false);

  const appSrc = readRel('src/App.tsx');
  assert.ok(appSrc.includes('CANONICAL_PUBLISHED_EDITORIAL_GUIDES'));
  assert.ok(appSrc.includes('isPublishedEditorialSlug'));
  assert.ok(appSrc.includes('publishedEditorialEntry'));
  assert.ok(appSrc.includes('UI_TRANSLATIONS_15[routeLang]'));
  assert.ok(appSrc.includes('getCanonicalStaticCatalogProgramsForDestinationCategory'));
  assert.equal(appSrc.includes('meta.processing.toLowerCase().includes(q)'), false);
  assert.equal(appSrc.includes("const procLower = meta.processing.toLowerCase();"), false);

  const blogViewSrc = readRel('src/components/BlogArticleView.tsx');
  assert.ok(blogViewSrc.includes('window.location.pathname'));
  assert.equal(blogViewSrc.includes('canonicalSlugPath = `/blog/${effectiveSlug}`'), false);

  const seoSrc = readRel('src/utils/seoMetadataManager.ts');
  const bankLineIdx = seoSrc.indexOf("'/bank-statement-guide'");
  assert.ok(bankLineIdx !== -1);
  const bankSnippet = seoSrc.slice(bankLineIdx, bankLineIdx + 420);
  assert.equal(bankSnippet.includes('8x'), false);
  assert.equal(bankSnippet.includes('$10,000'), false);
});

test('Group C: Secondary guides contain zero silent FX conversions or unverified claims', () => {
  const bankGuideSrc = readRel('src/pages/BankStatementGuidePage.tsx');
  assert.equal(bankGuideSrc.includes('totalRecommendedUsd'), false);
  assert.equal(bankGuideSrc.includes('/ 84'), false);
  assert.equal(/\(\~\$[^)]+USD\)/.test(bankGuideSrc), false);

  const workGuideSrc = readRel('src/pages/WorkPermitGuidePage.tsx');
  assert.equal(workGuideSrc.includes('(~₹'), false);
  assert.equal(workGuideSrc.includes('Fastest Processing (7–21 Days)'), false);
  assert.equal(workGuideSrc.includes('100% tax-free'), false);

  const studentGuideSrc = readRel('src/pages/StudentVisaUniversityPage.tsx');
  assert.equal(studentGuideSrc.includes('(~₹'), false);
  assert.equal(studentGuideSrc.includes('= ₹60,000/yr'), false);
  assert.equal(studentGuideSrc.includes('Rs 10.5 Lakhs'), false);
});

test('Group D: indiaVisas, App regional copy, and AuditPage remediation', () => {
  const indiaVisasSrc = readRel('src/data/indiaVisas.ts');
  assert.equal(indiaVisasSrc.includes('Sahi:'), false);
  assert.equal(indiaVisasSrc.includes('Galat:'), false);
  assert.equal(indiaVisasSrc.includes('approx ₹'), false);
  assert.equal(indiaVisasSrc.includes('$25 /'), false);
  assert.ok(indiaVisasSrc.includes('INR ₹2,000 (or foreign currency equivalent at airport counter rate)'));
  assert.ok(INDIA_130_VISAS && Array.isArray(INDIA_130_VISAS.tourist) && INDIA_130_VISAS.tourist.length > 0);

  const appSrc = readRel('src/App.tsx');
  assert.equal(appSrc.includes('USA mein Australia jaisa'), false);
  assert.equal(appSrc.includes('alag visa subclasses nahi hain'), false);

  const auditSrc = readRel('src/pages/AuditPage.tsx');
  assert.equal(auditSrc.includes('540+ Visas'), false);
  assert.equal(auditSrc.includes('945+ URLs'), false);
  assert.equal(auditSrc.includes('/in-to-us-tourist-b1b2'), false);
  assert.ok(auditSrc.includes('noindex, follow'));
  assert.ok(auditSrc.includes('USA_201_SYNTHETIC_QUARANTINE'));
});

test('Group E: Non-probabilistic eligibility readiness in aiEligibility and EligibilityChecker', () => {
  const validProfile = computeRuleBasedEligibility({
    fromCountry: 'India',
    toCountry: 'United States',
    toCode: 'us',
    visaType: 'Tourist',
    duration: '15 Days',
    passportValidity: 'Passport Validity 6+ Months',
    monthlyIncome: 'Rs 1L+',
    bankBalance: 'Rs 5L+',
    travelHistory: '3+ Countries',
    jobType: 'Salaried',
  });
  assert.equal((validProfile as any).score, undefined);
  assert.equal(validProfile.verdict, 'Meets Baseline Reference Criteria');
  assert.ok(Array.isArray(validProfile.readinessChecks) && validProfile.readinessChecks.length >= 3);
  for (const alt of validProfile.alternativeCountries) {
    assert.equal(/\d+\s*%/.test(alt.chance), false);
  }
  assert.ok(validProfile.documentsNeeded.some((d) => d.includes('[Recommended / Not Mandatory')));

  const invalidPassportProfile = computeRuleBasedEligibility({
    fromCountry: 'India',
    toCountry: 'United States',
    toCode: 'us',
    visaType: 'Tourist',
    duration: '15 Days',
    passportValidity: 'Less than 6 Months',
    monthlyIncome: 'Rs 1L+',
    bankBalance: 'Rs 5L+',
    travelHistory: '3+ Countries',
    jobType: 'Salaried',
  });
  assert.equal((invalidPassportProfile as any).score, undefined);
  assert.equal(invalidPassportProfile.verdict, 'Prerequisite Action Required');
  assert.ok(invalidPassportProfile.readinessChecks.some((c) => c.status === 'Action Required'));

  const aiEligSrc = readRel('src/api/aiEligibility.ts');
  assert.equal(aiEligSrc.includes('High Chance'), false);
  assert.equal(aiEligSrc.includes('Medium Chance'), false);
  assert.equal(aiEligSrc.includes('Low Chance'), false);

  const checkerSrc = readRel('src/components/EligibilityChecker.tsx');
  for (const forbidden of ['0–100', '/100', 'High Chance', 'Medium Chance', 'Low Chance', 'approval odds', 'Boost Your Score']) {
    assert.equal(checkerSrc.includes(forbidden), false, `EligibilityChecker still contains "${forbidden}"`);
  }
  assert.ok(checkerSrc.includes('CANONICAL_US_VERIFIED_PROGRAM_COUNT'));
});

test('Group F: A11y skipToContent across all 15 languages and canonical baseline intact', () => {
  assert.equal(CANONICAL_15_LANG_CODES.length, 15);
  for (const code of CANONICAL_15_LANG_CODES) {
    const val = UI_TRANSLATIONS_15[code]?.skipToContent;
    assert.equal(typeof val, 'string', `Missing skipToContent for ${code}`);
    assert.ok(val && val.trim().length > 0, `Empty skipToContent for ${code}`);
  }

  const appSrc = readRel('src/App.tsx');
  assert.ok(appSrc.includes('{getUIString(uiLang).skipToContent}'));

  // Preserve Phase 9.46 canonical baseline counts (242 active hubs, 55 bilateral routes, 1396 verified programs)
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_14.length, 242);
  assert.equal(Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).length, 55);
  const allPrograms = Object.values(CANONICAL_VERIFIED_SSR_PROGRAMS);
  assert.equal(allPrograms.length, 1396);
  const usPrograms = allPrograms.filter((p) => p.code === 'us');
  assert.equal(usPrograms.length, 7);
});
