import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { CANONICAL_ACTIVE_COUNTRY_CODES_14 } from '../src/data/canonicalSsrCatalog.js';
import {
  getCountryAndCategoryFaqs,
  getCountryHubTitle,
  getCountryProcessingSummary,
} from '../src/data/countrySeoFaqs.js';
import { getTop30CountryFaqEntry } from '../src/data/top30CountryFaqs.js';
import { HOMEPAGE_SEO_DESCRIPTION, HOMEPAGE_SEO_TITLE } from '../src/data/homepageSeoConfig.js';
import { US_COUNTRY_FAQS, US_COUNTRY_SEO_TITLE } from '../src/data/usCountrySeoConfig.js';
import { ISO2_COUNTRY_NAMES, renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.js';

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getGraphNodes(ssr: ReturnType<typeof renderRouteSsrPayload>): Array<Record<string, any>> {
  const graph = ssr.jsonLdGraph as { '@graph'?: Array<Record<string, any>> };
  return Array.isArray(graph?.['@graph']) ? graph['@graph'] : [];
}

test('Phase 9.56 (1): All 242 verified /immigration/:iso2 hubs emit high-CTR title, Quick Answer below H1, self-referencing canonical, and matching FAQs (5 for Top 30, 6 for other 212)', () => {
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_14.length, 242);

  for (const code of CANONICAL_ACTIVE_COUNTRY_CODES_14) {
    const ssr = renderRouteSsrPayload(`/immigration/${code}`);
    const countryName = ISO2_COUNTRY_NAMES[code] || code.toUpperCase();
    const isTop30 = Boolean(getTop30CountryFaqEntry(code));

    assert.equal(ssr.statusCode, 200, `Expected HTTP 200 for /immigration/${code}`);
    assert.equal(ssr.canonicalUrl, `https://www.visaapply.org/immigration/${code}`);
    assert.equal(ssr.title, getCountryHubTitle(countryName));
    assert.ok(ssr.title.includes(`${countryName} Visa 2026`), `Title must lead with [Country] Visa 2026 for ${code}: ${ssr.title}`);

    // Quick Answer rendered directly below <h1>
    const h1End = ssr.ssrBodyHtml.indexOf('</h1>');
    const qaStart = ssr.ssrBodyHtml.indexOf('data-country-quick-answer="true"');
    assert.ok(h1End > -1 && qaStart > h1End && qaStart - h1End < 200, `Quick Answer must sit directly below <h1> on /immigration/${code}`);

    // Matching FAQPage JSON-LD items + visible DOM
    const nodes = getGraphNodes(ssr);
    const faqNodes = nodes.filter((n) => n['@type'] === 'FAQPage');
    assert.equal(faqNodes.length, 1, `Expected exactly 1 FAQPage JSON-LD node on /immigration/${code}`);
    const faqNode = faqNodes[0];
    assert.ok(Array.isArray(faqNode.mainEntity), `Missing FAQPage mainEntity on /immigration/${code}`);
    assert.equal(faqNode.mainEntity.length, isTop30 ? 5 : 6, `Unexpected FAQPage count on /immigration/${code}`);

    const qTexts = faqNode.mainEntity.map((q: any) => String(q.name));
    if (isTop30) {
      assert.ok(qTexts[0].includes('2026') && qTexts[0].toLowerCase().includes('apply'), `Q1 missing apply 2026 intent on ${code}`);
      assert.ok(qTexts[1].includes('Indians'), `Q2 missing Indians intent on ${code}`);
      assert.ok(qTexts[2].toLowerCase().includes('fees') && qTexts[2].toLowerCase().includes('processing'), `Q3 missing fees/processing intent on ${code}`);
      assert.ok(qTexts[3].toLowerCase().includes('documents'), `Q4 missing documents intent on ${code}`);
      assert.ok(qTexts[4].toLowerCase().includes('status'), `Q5 missing status intent on ${code}`);
    } else {
      assert.ok(qTexts[0].includes('apply') && qTexts[0].includes('2026'), `Q1 missing apply online 2026 intent on ${code}`);
      assert.ok(qTexts[1].toLowerCase().includes('fees') && qTexts[1].toLowerCase().includes('processing'), `Q2 missing fees/processing intent on ${code}`);
      assert.ok(qTexts[2].toLowerCase().includes('documents'), `Q3 missing documents intent on ${code}`);
      assert.ok(qTexts[3].includes('Indian citizens'), `Q4 missing Indian citizens intent on ${code}`);
      assert.ok(qTexts[4].toLowerCase().includes('status'), `Q5 missing visa status intent on ${code}`);
    }

    // Verify visible DOM matches JSON-LD 1:1 on every country
    for (const item of faqNode.mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>) {
      assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(item.name)), `Missing visible FAQ question on /immigration/${code}`);
      assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(item.acceptedAnswer.text)), `Missing visible FAQ answer on /immigration/${code}`);
    }
  }
});

test('Phase 9.56 (2): getCountryHubTitle trims cleanly to <= 62 chars for standard country names and India answer reflects real visa flags', () => {
  assert.ok(getCountryHubTitle('Japan').length <= 62);
  assert.ok(getCountryHubTitle('Canada').length <= 62);
  assert.ok(getCountryHubTitle('Germany').length <= 62);
  assert.ok(getCountryHubTitle('Australia').length <= 62);
  assert.ok(getCountryHubTitle('United Kingdom').length <= 62);
  assert.ok(getCountryHubTitle('United States').length <= 62);

  // Real India passport classification checks (zero fabrication)
  const thFaqs = getCountryAndCategoryFaqs({ code: 'th', countryName: 'Thailand', processingWindow: getCountryProcessingSummary('th') });
  assert.ok(thFaqs[3].answer.toLowerCase().includes('visa-free'), 'Thailand should reflect visa-free flag for ordinary Indian passport');

  const aeFaqs = getCountryAndCategoryFaqs({ code: 'ae', countryName: 'United Arab Emirates', processingWindow: getCountryProcessingSummary('ae') });
  assert.ok(aeFaqs[3].answer.toLowerCase().includes('e-visa'), 'UAE should reflect e-Visa flag for ordinary Indian passport');

  const inFaqs = getCountryAndCategoryFaqs({ code: 'in', countryName: 'India', processingWindow: getCountryProcessingSummary('in') });
  assert.ok(inFaqs[3].answer.includes('do not require a visa'), 'India self-hub should state Indian citizens do not need a visa to enter India');
});

test('Phase 9.56 (3): /routes surfaces India Passport Quick Visa Answers (English + Hindi/Hinglish intent) in SSR and React', () => {
  const routesSsr = renderRouteSsrPayload('/routes');
  assert.equal(routesSsr.statusCode, 200);
  assert.ok(routesSsr.ssrBodyHtml.includes('data-routes-india-intent="true"'));
  assert.ok(routesSsr.ssrBodyHtml.includes('Do Indians need a visa?'));
  assert.ok(routesSsr.ssrBodyHtml.includes('Kya Indians ko visa chahiye?'));
  assert.ok(routesSsr.ssrBodyHtml.includes('href="/evisa-countries-for-indians"'));
  assert.ok(routesSsr.ssrBodyHtml.includes('href="/visa-on-arrival-countries-for-indians"'));

  const routesSrc = fs.readFileSync('src/pages/RoutesPage.tsx', 'utf8');
  assert.ok(routesSrc.includes('data-routes-india-intent="true"'));
  assert.ok(routesSrc.includes('Do Indians need a visa?'));
  assert.ok(routesSrc.includes("fromLower === 'in'"));
});

test('Phase 9.56 (4): Homepage SEO metadata, /country/united-states locked CTR spec, and XML sitemap counts (2,039) remain completely untouched', () => {
  const homeSsr = renderRouteSsrPayload('/');
  assert.equal(homeSsr.title, HOMEPAGE_SEO_TITLE);
  assert.equal(homeSsr.description, HOMEPAGE_SEO_DESCRIPTION);

  const usSlugSsr = renderRouteSsrPayload('/country/united-states');
  assert.equal(usSlugSsr.title, US_COUNTRY_SEO_TITLE);
  const usFaqNode = getGraphNodes(usSlugSsr).find((n) => n['@type'] === 'FAQPage');
  assert.equal(usFaqNode?.mainEntity?.length, US_COUNTRY_FAQS.length);

  const rootXml = fs.readFileSync('public/sitemap.xml', 'utf8');
  const locs = [...rootXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 2039, 'Sitemap count must remain untouched at 2,039');
  assert.equal(new Set(locs).size, 2039);
});
