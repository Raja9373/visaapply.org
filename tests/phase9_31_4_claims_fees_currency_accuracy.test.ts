/**
 * Phase 9.31.4 Regression Suite:
 * Fees, Processing Times, Travel Prices, Currency & Unsupported Claims Accuracy
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  clearCurrencyRateCacheForTests,
  getCurrencyRateDetails,
  getLiveWeather,
  STATIC_FX_REFERENCE_DATE,
} from '../src/utils/countryLiveUtils';
import { getFlightLinkForCountry, getFlightWidgetWithTP } from '../src/data/travelpayoutsConfig';
import { computeRuleBasedEligibility } from '../src/api/aiEligibility';
import { generateChatbotReply } from '../src/components/VisaChatbot';
import { buildBlogForCountryAndTemplate } from '../src/data/blogGenerator';

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

async function runTests() {
  let passed = 0;
  const check = async (name: string, fn: () => void | Promise<void>) => {
    await fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  };

  console.log('Running Phase 9.31.4 Claims, Fees, Travel Prices & Currency Accuracy Tests...\n');

  // 1. Currency conversion base-currency isolation & offline fallback accuracy
  await check('Per-base FX cache isolates USD->INR vs GBP->INR without cross-contamination', async () => {
    clearCurrencyRateCacheForTests();
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = (async (url: any) => {
        const u = String(url);
        if (u.endsWith('/GBP')) {
          return {
            ok: true,
            json: async () => ({ rates: { INR: 110.25, USD: 1.27, GBP: 1 } }),
          } as any;
        }
        return {
          ok: true,
          json: async () => ({ rates: { INR: 85.5, GBP: 0.79, USD: 1 } }),
        } as any;
      }) as any;

      const usdToInr = await getCurrencyRateDetails('INR', 'USD');
      assert.equal(usdToInr.status, 'LIVE_RATE');
      assert.equal(usdToInr.rate, 85.5);
      assert.equal(usdToInr.isLive, true);

      const gbpToInr = await getCurrencyRateDetails('INR', 'GBP');
      assert.equal(gbpToInr.status, 'LIVE_RATE');
      assert.equal(gbpToInr.rate, 110.25);
      assert.notEqual(gbpToInr.rate, usdToInr.rate);
    } finally {
      globalThis.fetch = originalFetch;
      clearCurrencyRateCacheForTests();
    }
  });

  await check('Offline FX computes cross-rate with FALLBACK_STATIC_RATE (NOT live) and returns null for unknown currencies', async () => {
    clearCurrencyRateCacheForTests();
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = (async () => {
        throw new Error('Network offline');
      }) as any;

      const gbpToInrOffline = await getCurrencyRateDetails('INR', 'GBP');
      assert.equal(gbpToInrOffline.status, 'FALLBACK_STATIC_RATE');
      assert.equal(gbpToInrOffline.isLive, false);
      assert.equal(gbpToInrOffline.referenceDate, STATIC_FX_REFERENCE_DATE);
      assert.ok(gbpToInrOffline.source.includes('NOT live'));
      assert.ok(gbpToInrOffline.disclaimer.includes('NOT a live rate'));
      assert.ok(gbpToInrOffline.rate !== null && gbpToInrOffline.rate > 100 && gbpToInrOffline.rate < 120);

      const unknownPair = await getCurrencyRateDetails('ZZZ', 'USD');
      assert.equal(unknownPair.status, 'UNAVAILABLE');
      assert.equal(unknownPair.rate, null);
      assert.equal(unknownPair.isLive, false);
    } finally {
      globalThis.fetch = originalFetch;
      clearCurrencyRateCacheForTests();
    }
  });

  await check('getLiveWeather returns honest Unavailable state (never fabricated 24°C) on network error', async () => {
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = (async () => {
        throw new Error('Weather API unreachable');
      }) as any;

      const weather = await getLiveWeather(28.6139, 77.209);
      assert.equal(weather.isLive, false);
      assert.equal(weather.temp, 'Unavailable');
      assert.ok(!weather.temp.includes('24'));
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  // 2. Travelpayouts flight affiliate config has no static INR prices or LIVE labels
  await check('travelpayoutsConfig never emits static INR prices or FLIGHT PRICE - LIVE labels', () => {
    for (const code of ['us', 'gb', 'ca', 'ae', 'th', 'de', 'jp', 'zz']) {
      const info = getFlightLinkForCountry(code);
      assert.equal(info.isLivePrice, false, `Expected isLivePrice=false for ${code}`);
      assert.ok(!info.priceINR.includes('₹'), `Static ₹ price leaked for ${code}: ${info.priceINR}`);
      assert.ok(!info.price.includes('₹'), `Static ₹ price leaked for ${code}: ${info.price}`);
    }
    const html = getFlightWidgetWithTP('us', { capital: 'Washington, D.C.' });
    assert.ok(!html.includes('FLIGHT PRICE - LIVE'), 'Widget must not claim FLIGHT PRICE - LIVE');
    assert.ok(!html.includes('₹45,200'), 'Widget must not contain static ₹45,200');
  });

  // 3. Eligibility engine emits zero fabricated approval percentages
  await check('computeRuleBasedEligibility never emits fabricated approval percentage labels', () => {
    const validRes = computeRuleBasedEligibility({
      fromCountry: 'India',
      toCountry: 'United States',
      toCode: 'us',
      visaType: 'Tourist',
      duration: '15 Days',
      passportValidity: 'Passport Validity 6+ Months',
      monthlyIncome: 'Rs 60k-1L',
      bankBalance: 'Rs 3L-5L',
      travelHistory: '1-2 Countries',
      jobType: 'Salaried',
    });
    const invalidRes = computeRuleBasedEligibility({
      fromCountry: 'India',
      toCountry: 'United States',
      toCode: 'us',
      visaType: 'Tourist',
      duration: '15 Days',
      passportValidity: 'Less than 6 Months',
      monthlyIncome: 'Rs 60k-1L',
      bankBalance: 'Rs 3L-5L',
      travelHistory: 'No Travel',
      jobType: 'Salaried',
    });

    for (const res of [validRes, invalidRes]) {
      for (const alt of res.alternativeCountries) {
        assert.ok(!/\d+\s*%/.test(alt.chance), `Fabricated approval % found in alternativeCountries: ${alt.chance}`);
      }
    }
  });

  // 4. VisaChatbot emits zero fabricated approval rates, static flight/hotel prices, or static processing claims
  await check('VisaChatbot replies never leak fabricated approval percentages or static flight/hotel prices', () => {
    const queries = [
      'Compare USA vs Canada',
      'France tourist visa',
      'Japan interview questions',
      'Fastest e-Visa',
    ];
    for (const q of queries) {
      const reply = generateChatbotReply(q, null);
      const serialized = JSON.stringify(reply);
      assert.ok(!serialized.includes('Approval Benchmark'), `Found Approval Benchmark in "${q}"`);
      assert.ok(!serialized.includes('/night'), `Found static /night hotel price in "${q}"`);
      assert.ok(!serialized.includes('From Check current fares'), `Broken flight string in "${q}"`);
      assert.ok(!serialized.includes('₹'), `Found static ₹ price in "${q}"`);
      assert.ok(!serialized.includes('higher approval rate'), `Found fabricated approval verdict in "${q}"`);
    }
  });

  // 5. Blog generator emits zero synthetic fees, fake phone numbers, or static prices
  await check('blogGenerator never emits fabricated fees, +91-11-2688-0000, or OFFICIAL HOTEL BOOKING', () => {
    for (const code of ['us', 'fr', 'zz']) {
      const blog = buildBlogForCountryAndTemplate(code, 0);
      const combined = `${blog.title}\n${blog.excerpt}\n${blog.content}\n${blog.contentHtml}\n${blog.fees}`;
      assert.ok(!combined.includes('+91-11-2688-0000'), `Synthetic phone leaked in ${code}`);
      assert.ok(!combined.includes('OFFICIAL HOTEL BOOKING'), `Misleading OFFICIAL HOTEL BOOKING leaked in ${code}`);
      assert.ok(!combined.includes('$35 – $185'), `Fabricated fee table leaked in ${code}`);
      assert.ok(!combined.includes('$150 – $650'), `Fabricated work fee table leaked in ${code}`);
      assert.ok(!combined.includes('FLIGHT PRICE - LIVE'), `FLIGHT PRICE - LIVE leaked in ${code}`);
    }
  });

  // 6. Public pages and components static trust guards
  await check('Core UI files contain zero forbidden false/fabricated claims', () => {
    const filesToAudit = [
      'src/App.tsx',
      'src/utils/seoMetadataManager.ts',
      'src/pages/tools/CostCalculatorPage.tsx',
      'src/pages/tools/FundsCalculatorPage.tsx',
      'src/pages/tools/TimelinePlannerPage.tsx',
      'src/pages/FlightsPage.tsx',
      'src/components/FlightSearchWidget.tsx',
      'src/components/HotelBookingWidget.tsx',
      'src/components/EligibilityChecker.tsx',
      'src/components/InterviewPrepFull.tsx',
      'src/components/EmbassyFinder.tsx',
      'src/pages/AtlysVsVisaApplyPage.tsx',
      'src/pages/BankStatementGuidePage.tsx',
      'src/pages/MultiCountryPlannerPage.tsx',
      'src/pages/TravelInsuranceComparePage.tsx',
      'src/pages/ForexCardComparePage.tsx',
    ];

    const forbiddenPatterns = [
      'FLIGHT PRICE - LIVE',
      'INDIAN APPROVAL RATE',
      '100% Visa Approval',
      'Standard: 15-21 Business Days',
      '15–20 Working Days',
      'OFFICIAL CONSULAR REQUIREMENT • BOOKING.COM',
      'Official Open Portal',
      '+91-11-2688-0000',
      'starting from Rs 499',
      'From ₹12,500',
      '₹45,200',
      '99% Approval',
      '95% Approval',
      '94% Approval',
      '99% (Once Renewed)',
      '95% (Once Renewed)',
    ];

    for (const rel of filesToAudit) {
      const src = readSrc(rel);
      for (const pat of forbiddenPatterns) {
        assert.ok(!src.includes(pat), `Forbidden claim "${pat}" found in ${rel}`);
      }
    }
  });

  await check('CostCalculatorPage converts using sovereign fees.currency base and safe formatConverted()', () => {
    const src = readSrc('src/pages/tools/CostCalculatorPage.tsx');
    assert.ok(src.includes('getCurrencyRateDetails(targetCurrency, fees.currency)'));
    assert.ok(src.includes('formatConverted(totalOfficialMandatoryLocal)'));
    assert.ok(src.includes('fxStatusBadgeLabel'));
  });

  await check('FundsCalculatorPage does not claim fixed statutory per-day USD floors for US/UK', () => {
    const src = readSrc('src/pages/tools/FundsCalculatorPage.tsx');
    assert.ok(!src.includes('minFundsPerDay: 150'), 'Must not claim $150/day statutory US minimum');
    assert.ok(!src.includes('minFundsBase: 1200'), 'Must not claim $1,200 statutory UK minimum');
    assert.ok(src.includes('INA § 214(b)'));
  });

  console.log(`\nPASS: All ${passed} Phase 9.31.4 accuracy & trust tests passed.`);
}

runTests().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
