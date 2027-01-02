import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_ACTIVE_COUNTRY_SET,
} from '../src/data/canonicalSsrCatalog.js';
import { HOMEPAGE_SEO_DESCRIPTION, HOMEPAGE_SEO_TITLE } from '../src/data/homepageSeoConfig.js';
import {
  TOP_30_COUNTRY_CODES,
  TOP_30_COUNTRY_FAQS,
} from '../src/data/top30CountryFaqs.js';
import { US_COUNTRY_FAQS, US_COUNTRY_SEO_TITLE } from '../src/data/usCountrySeoConfig.js';
import { renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.js';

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

const EXPECTED_ISO2_CODES = [
  'ca', 'us', 'gb', 'au', 'ae', 'th', 'sg', 'de', 'fr', 'it',
  'es', 'nl', 'ch', 'nz', 'jp', 'kr', 'my', 'id', 'vn', 'sa',
  'qa', 'ie', 'pt', 'se', 'tr', 'om', 'mv', 'lk', 'np', 'za',
];

test('Phase 9.57 (1): Top 30 dataset contains exact 30 ISO-2 entries, active catalog mapping, Hinglish keywords, and 5 targeted questions each', () => {
  assert.equal(TOP_30_COUNTRY_CODES.length, 30);
  assert.deepEqual([...TOP_30_COUNTRY_CODES].sort(), [...EXPECTED_ISO2_CODES].sort());

  for (const code of EXPECTED_ISO2_CODES) {
    assert.ok(CANONICAL_ACTIVE_COUNTRY_SET.has(code), `Country ${code} must be active in catalog`);
    const entry = TOP_30_COUNTRY_FAQS[code];
    assert.ok(entry, `Missing entry for ${code}`);
    assert.equal(entry.iso2, code);
    assert.ok(entry.countryName.length >= 2);
    assert.equal(entry.hinglishKeywords.length, 2, `Expected 2 Hinglish keywords for ${code}`);
    assert.equal(entry.questions.length, 5, `Expected 5 FAQ questions for ${code}`);
    assert.equal(entry.questions[0], `How to apply for ${entry.countryName} visa online in 2026?`);
    assert.equal(entry.questions[1], `Do Indians need a visa for ${entry.countryName}?`);
    assert.equal(entry.questions[2], `What are the ${entry.countryName} visa fees and processing time?`);
    assert.equal(entry.questions[3], `What documents are required for a ${entry.countryName} visa application?`);
    assert.equal(entry.questions[4], `How can I check ${entry.countryName} visa application status officially?`);
  }
});

test('Phase 9.57 (2): All 30 /immigration/:iso2 SSR hubs emit exact 5 visible FAQs, 1:1 single FAQPage JSON-LD, Hinglish keywords, official HTTPS portal link, and self-referencing canonical', () => {
  for (const code of EXPECTED_ISO2_CODES) {
    const entry = TOP_30_COUNTRY_FAQS[code];
    const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[code];
    const ssr = renderRouteSsrPayload(`/immigration/${code}`);

    assert.equal(ssr.statusCode, 200);
    assert.equal(ssr.canonicalUrl, `https://www.visaapply.org/immigration/${code}`);
    assert.ok(ssr.ssrBodyHtml.includes('data-top30-hinglish-intent="true"'), `Missing Hinglish intent line on /immigration/${code}`);

    for (const kw of entry.hinglishKeywords) {
      assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(kw)), `Missing Hinglish keyword "${kw}" on /immigration/${code}`);
    }

    if (portal?.primaryPortalUrl) {
      assert.ok(
        ssr.ssrBodyHtml.includes(`href="${portal.primaryPortalUrl}" target="_blank" rel="noopener noreferrer"`),
        `Missing official HTTPS portal anchor with rel="noopener noreferrer" on /immigration/${code}`
      );
    }

    const faqNodes = getGraphNodes(ssr).filter((n) => n['@type'] === 'FAQPage');
    assert.equal(faqNodes.length, 1, `Must emit exactly 1 FAQPage node (no duplicates) on /immigration/${code}`);
    const mainEntity = faqNodes[0].mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
    assert.equal(mainEntity.length, 5, `Expected 5 FAQPage items on /immigration/${code}`);

    for (let i = 0; i < 5; i++) {
      assert.equal(mainEntity[i].name, entry.questions[i]);
      assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(entry.questions[i])));
      assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(mainEntity[i].acceptedAnswer.text)));
      if (portal?.primaryPortalUrl) {
        assert.ok(
          mainEntity[0].acceptedAnswer.text.includes(portal.primaryPortalUrl),
          `Q1 answer on /immigration/${code} must cite real official portal URL`
        );
      }
    }
  }
});

test('Phase 9.57 (3): React CountryImmigrationDetailPage & App client JSON-LD wire Top 30 FAQs while homepage, /country/united-states, and sitemaps remain untouched', () => {
  const detailSrc = fs.readFileSync('src/pages/CountryImmigrationDetailPage.tsx', 'utf8');
  assert.ok(detailSrc.includes('buildTop30CountryFaqs'));
  assert.ok(detailSrc.includes('data-top30-hinglish-intent="true"'));
  assert.ok(detailSrc.includes('rel="noopener noreferrer"'));

  const appSrc = fs.readFileSync('src/App.tsx', 'utf8');
  assert.ok(appSrc.includes('buildTop30CountryFaqs'));

  const homeSsr = renderRouteSsrPayload('/');
  assert.equal(homeSsr.title, HOMEPAGE_SEO_TITLE);
  assert.equal(homeSsr.description, HOMEPAGE_SEO_DESCRIPTION);

  const usSlugSsr = renderRouteSsrPayload('/country/united-states');
  assert.equal(usSlugSsr.title, US_COUNTRY_SEO_TITLE);
  const usFaqNode = getGraphNodes(usSlugSsr).find((n) => n['@type'] === 'FAQPage');
  assert.equal(usFaqNode?.mainEntity?.length, US_COUNTRY_FAQS.length);

  const rootXml = fs.readFileSync('public/sitemap.xml', 'utf8');
  const locs = [...rootXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 2039);
  assert.equal(new Set(locs).size, 2039);
});
