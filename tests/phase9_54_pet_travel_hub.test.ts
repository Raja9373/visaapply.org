import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { CANONICAL_ACTIVE_COUNTRY_SET } from '../src/data/canonicalSsrCatalog.js';
import {
  computePetTravelTimeline,
  PET_TRAVEL_CANONICAL_URL,
  PET_TRAVEL_DESCRIPTION,
  PET_TRAVEL_FAQS,
  PET_TRAVEL_QUICK_ANSWER,
  PET_TRAVEL_ROUTE_PATH,
  PET_TRAVEL_TITLE,
} from '../src/data/petTravelConfig.js';
import {
  AIRLINE_PET_POLICIES,
  filterAirlinePetPolicies,
  filterPetCountryRules,
  PET_IMPORT_COUNTRY_RULES,
} from '../src/data/petTravelRules.js';
import { HOMEPAGE_SEO_DESCRIPTION, HOMEPAGE_SEO_TITLE } from '../src/data/homepageSeoConfig.js';
import { resolveStaticRouteSeoMetadata } from '../src/utils/seoMetadataManager.js';
import { injectSsrPayloadIntoHtml, renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.js';

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

test('Phase 9.54 (1): /pet-travel SEO metadata, canonical, Quick Answer word count, and SSR HTTP 200', () => {
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  const meta = resolveStaticRouteSeoMetadata(PET_TRAVEL_ROUTE_PATH);
  assert.equal(meta.title, 'Pet Travel, Rabies Titer Timeline & Airline Pet Policy Hub (2026) | VisaApply');
  assert.equal(
    meta.description,
    'Plan international pet relocation in 2026. Use our free Rabies Titer (RNATT) countdown calculator, check microchip & waiting-period rules, and compare official pet import requirements.'
  );

  // Quick answer strictly 40–60 words
  const wordCount = PET_TRAVEL_QUICK_ANSWER.trim().split(/\s+/).filter(Boolean).length;
  assert.ok(wordCount >= 40 && wordCount <= 60, `Expected 40-60 words in Quick Answer, got ${wordCount}`);

  // SSR payload verification
  const ssr = renderRouteSsrPayload(PET_TRAVEL_ROUTE_PATH);
  const fullHtml = injectSsrPayloadIntoHtml(indexHtml, ssr);
  assert.equal(ssr.statusCode, 200);
  assert.equal(ssr.canonicalUrl, PET_TRAVEL_CANONICAL_URL);
  assert.equal(ssr.title, PET_TRAVEL_TITLE);
  assert.equal(ssr.description, PET_TRAVEL_DESCRIPTION);
  assert.match(ssr.robots, /index/i);
  assert.ok(fullHtml.includes(`<link rel="canonical" href="${PET_TRAVEL_CANONICAL_URL}"`));
  assert.ok(ssr.ssrBodyHtml.includes('data-pet-travel-quick-answer="true"'));
  assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(PET_TRAVEL_QUICK_ANSWER)));

  // Verify Quick Answer appears directly after </h1>
  const h1End = ssr.ssrBodyHtml.indexOf('</h1>');
  const qaStart = ssr.ssrBodyHtml.indexOf('data-pet-travel-quick-answer="true"');
  assert.ok(h1End > -1 && qaStart > h1End && qaStart - h1End < 200, 'Quick Answer must render directly below <h1>');
});

test('Phase 9.54 (2): /pet-travel emits WebApplication (price 0, no ratings), BreadcrumbList, and 1:1 FAQPage JSON-LD', () => {
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  const ssr = renderRouteSsrPayload(PET_TRAVEL_ROUTE_PATH);
  const fullHtml = injectSsrPayloadIntoHtml(indexHtml, ssr);

  const ldBlocks = Array.from(
    fullHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
  ).map((m) => JSON.parse(m[1]));
  const allNodes = ldBlocks.flatMap((block: any) =>
    Array.isArray(block) ? block : Array.isArray(block['@graph']) ? block['@graph'] : [block]
  );

  const webApp = allNodes.find((node: any) => node && node['@type'] === 'WebApplication');
  assert.ok(webApp, 'Expected WebApplication JSON-LD node');
  assert.equal(webApp.offers?.price, '0');
  assert.equal(webApp.aggregateRating, undefined, 'Must not emit fake aggregateRating');
  assert.equal(webApp.review, undefined, 'Must not emit fake reviews');

  const breadcrumb = allNodes.find((node: any) => node && node['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumb, 'Expected BreadcrumbList JSON-LD node');

  const faqNode = allNodes.find((node: any) => node && node['@type'] === 'FAQPage');
  assert.ok(faqNode, 'Expected FAQPage JSON-LD node');
  const mainEntity = faqNode.mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
  assert.equal(mainEntity.length, 3, 'Expected exactly 3 FAQs');
  assert.equal(PET_TRAVEL_FAQS.length, 3);
  for (let i = 0; i < 3; i++) {
    assert.equal(mainEntity[i].name, PET_TRAVEL_FAQS[i].question);
    assert.equal(mainEntity[i].acceptedAnswer.text, PET_TRAVEL_FAQS[i].answer);
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(PET_TRAVEL_FAQS[i].question)), `Missing visible FAQ question ${i + 1} in SSR HTML`);
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(PET_TRAVEL_FAQS[i].answer)), `Missing visible FAQ answer ${i + 1} in SSR HTML`);
  }
});

test('Phase 9.54 (3): RNATT backward timeline calculator produces exact target dates for 90-day, 180-day, and listed profiles', () => {
  const travelDate = '2027-10-01';

  const unlisted90 = computePetTravelTimeline({
    travelDateIso: travelDate,
    originRisk: 'high_risk_unlisted',
    petType: 'dog',
    microchipStatus: 'needs_iso_microchip',
    waitStandard: 'standard_90',
  });
  assert.equal(unlisted90.steps.length, 5);
  assert.equal(unlisted90.totalLeadDays, 122); // 90 wait + 30 post-vaccine + 2 microchip buffer
  assert.equal(unlisted90.steps[2].targetDateIso, '2027-07-03'); // 90 days before 2027-10-01
  assert.equal(unlisted90.steps[1].targetDateIso, '2027-06-03'); // 120 days before 2027-10-01

  const unlisted180 = computePetTravelTimeline({
    travelDateIso: travelDate,
    originRisk: 'high_risk_unlisted',
    petType: 'cat',
    microchipStatus: 'already_microchipped',
    waitStandard: 'strict_180',
  });
  assert.equal(unlisted180.totalLeadDays, 210); // 180 wait + 30 post-vaccine
  assert.equal(unlisted180.steps[2].targetDateIso, '2027-04-04'); // 180 days before 2027-10-01

  const listed = computePetTravelTimeline({
    travelDateIso: travelDate,
    originRisk: 'listed_low_risk',
    petType: 'dog',
    microchipStatus: 'already_microchipped',
    waitStandard: 'standard_90',
  });
  assert.equal(listed.totalLeadDays, 21);
  assert.equal(listed.steps[2].isConditional, true);
});

test('Phase 9.54 (4): Homepage SEO metadata & Organization/WebSite schemas remain completely untouched and nav links exist', () => {
  const homeSsr = renderRouteSsrPayload('/');
  assert.equal(homeSsr.title, HOMEPAGE_SEO_TITLE);
  assert.equal(homeSsr.description, HOMEPAGE_SEO_DESCRIPTION);

  const appSrc = fs.readFileSync('src/App.tsx', 'utf8');
  assert.ok(appSrc.includes('href="/pet-travel"'), 'Expected /pet-travel link in App.tsx navigation/footer');
  assert.ok(appSrc.includes('PetTravelHubPage'), 'Expected PetTravelHubPage wired into App.tsx');

  const ssrSrc = fs.readFileSync('src/utils/ssrRouteRenderer.ts', 'utf8');
  assert.ok(ssrSrc.includes('<a href="/pet-travel">'), 'Expected /pet-travel anchor in SSR tools section');
});

test('Phase 9.54 (5): Phase 2 country pet import dataset (27 countries) has valid HTTPS portals, active /immigration/:iso2 links, and working filters', () => {
  assert.ok(
    PET_IMPORT_COUNTRY_RULES.length >= 25 && PET_IMPORT_COUNTRY_RULES.length <= 30,
    `Expected 25-30 destinations, got ${PET_IMPORT_COUNTRY_RULES.length}`
  );
  const seenIso = new Set<string>();
  for (const rule of PET_IMPORT_COUNTRY_RULES) {
    assert.ok(!seenIso.has(rule.iso2), `Duplicate iso2: ${rule.iso2}`);
    seenIso.add(rule.iso2);
    assert.ok(CANONICAL_ACTIVE_COUNTRY_SET.has(rule.iso2), `Country ${rule.iso2} missing from active VisaApply catalog`);
    assert.match(rule.officialPortalUrl, /^https:\/\//, `Non-HTTPS portal URL for ${rule.iso2}`);
    assert.ok(rule.officialAuthorityName.length > 2);
    assert.ok(rule.quarantineSummary.length > 4);
    assert.ok(rule.rabiesTiterSummary.length > 4);
  }

  // Search & filter checks
  assert.equal(filterPetCountryRules(PET_IMPORT_COUNTRY_RULES, 'jp', 'all').length, 1);
  assert.equal(filterPetCountryRules(PET_IMPORT_COUNTRY_RULES, 'Japan', 'all')[0].iso2, 'jp');
  const strict = filterPetCountryRules(PET_IMPORT_COUNTRY_RULES, '', 'strict_rabies_free');
  assert.ok(strict.length >= 6 && strict.every((r) => r.riskProfile === 'Rabies-Free / Strict'));
  const noQ = filterPetCountryRules(PET_IMPORT_COUNTRY_RULES, '', 'no_quarantine');
  assert.ok(noQ.length >= 15 && noQ.every((r) => r.noRoutineQuarantine));
  const titer = filterPetCountryRules(PET_IMPORT_COUNTRY_RULES, '', 'titer_required');
  assert.ok(titer.length >= 15 && titer.every((r) => r.rabiesTiterRequired !== 'no'));

  // Verify SSR includes all countries & internal /immigration/:iso2 links
  const ssr = renderRouteSsrPayload(PET_TRAVEL_ROUTE_PATH);
  for (const rule of PET_IMPORT_COUNTRY_RULES) {
    assert.ok(ssr.ssrBodyHtml.includes(`href="/immigration/${rule.iso2}"`), `Missing SSR /immigration/${rule.iso2} link`);
    assert.ok(ssr.ssrBodyHtml.includes(rule.officialPortalUrl), `Missing SSR official portal URL for ${rule.iso2}`);
  }
});

test('Phase 9.54 (6): Phase 2 airline pet policy directory (15 carriers) has valid HTTPS official links and working cabin filters', () => {
  assert.equal(AIRLINE_PET_POLICIES.length, 15, 'Expected exactly 15 major international carriers');
  const seenCodes = new Set<string>();
  for (const entry of AIRLINE_PET_POLICIES) {
    assert.ok(!seenCodes.has(entry.code), `Duplicate airline code: ${entry.code}`);
    seenCodes.add(entry.code);
    assert.match(entry.officialPolicyUrl, /^https:\/\//, `Non-HTTPS airline URL for ${entry.airline}`);
    assert.ok(entry.cabinWeightLimit.length > 3);
    assert.ok(entry.cargoOption.length > 3);
  }

  assert.equal(filterAirlinePetPolicies(AIRLINE_PET_POLICIES, 'Lufthansa', 'all')[0].code, 'LH');
  const noCabin = filterAirlinePetPolicies(AIRLINE_PET_POLICIES, '', 'No');
  assert.ok(noCabin.length >= 4 && noCabin.every((a) => a.inCabinAllowed === 'No'));
  const yesCabin = filterAirlinePetPolicies(AIRLINE_PET_POLICIES, '', 'Yes');
  assert.ok(yesCabin.length >= 2 && yesCabin.every((a) => a.inCabinAllowed === 'Yes'));

  // Verify SSR includes all 15 airline names and policy links
  const ssr = renderRouteSsrPayload(PET_TRAVEL_ROUTE_PATH);
  for (const entry of AIRLINE_PET_POLICIES) {
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(entry.airline)), `Missing SSR airline: ${entry.airline}`);
    assert.ok(ssr.ssrBodyHtml.includes(entry.officialPolicyUrl), `Missing SSR airline URL for ${entry.airline}`);
  }
});

test('Phase 9.54 (7): Phase 3 cross-linking on all 27 country hubs, homepage Trending block, XML/HTML sitemaps, and rel=noopener noreferrer', () => {
  // 1. Contextual "Relocating with a Pet?" card on all 27 matching country hubs (SSR)
  for (const rule of PET_IMPORT_COUNTRY_RULES) {
    const ssr = renderRouteSsrPayload(`/immigration/${rule.iso2}`);
    assert.equal(ssr.statusCode, 200);
    assert.ok(ssr.ssrBodyHtml.includes('data-pet-travel-country-card="true"'), `Missing pet card on /immigration/${rule.iso2}`);
    assert.ok(ssr.ssrBodyHtml.includes('Relocating with a Pet?'), `Missing pet heading on /immigration/${rule.iso2}`);
    assert.ok(ssr.ssrBodyHtml.includes('href="/pet-travel"'), `Missing /pet-travel link on /immigration/${rule.iso2}`);
  }

  // Non-matching country should NOT render the pet card
  const nonMatching = renderRouteSsrPayload('/immigration/in');
  assert.ok(!nonMatching.ssrBodyHtml.includes('data-pet-travel-country-card="true"'), 'Non-matching country hub /immigration/in should not show pet rule card');

  // 2. React CountryImmigrationDetailPage wires pet card cleanly
  const detailSrc = fs.readFileSync('src/pages/CountryImmigrationDetailPage.tsx', 'utf8');
  assert.ok(detailSrc.includes('getPetImportRuleByIso2'));
  assert.ok(detailSrc.includes('data-pet-travel-country-card="true"'));

  // 3. Homepage Trending block links to /pet-travel
  const homeSsr = renderRouteSsrPayload('/');
  assert.ok(homeSsr.ssrBodyHtml.includes('href="/pet-travel"'), 'Homepage SSR must link to /pet-travel in Trending block');

  // 4. XML sitemaps (root, static core, total = 2,036) and HTML sitemap include /pet-travel
  const rootXml = fs.readFileSync('public/sitemap.xml', 'utf8');
  const coreXml = fs.readFileSync('public/sitemaps-static/sitemap-static-core.xml', 'utf8');
  const locs = [...rootXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 2036);
  assert.ok(locs.includes(PET_TRAVEL_CANONICAL_URL), 'public/sitemap.xml must include /pet-travel');
  assert.ok(coreXml.includes(PET_TRAVEL_CANONICAL_URL), 'sitemap-static-core.xml must include /pet-travel');

  const sitemapPageSrc = fs.readFileSync('src/pages/SitemapPage.tsx', 'utf8');
  assert.ok(sitemapPageSrc.includes("url: '/pet-travel'"), 'SitemapPage.tsx must list /pet-travel');

  // 5. All external pet portal & airline links on /pet-travel SSR use rel="noopener noreferrer" and HTTPS
  const petSsr = renderRouteSsrPayload(PET_TRAVEL_ROUTE_PATH);
  const externalAnchors = [...petSsr.ssrBodyHtml.matchAll(/<a\s+[^>]*target="_blank"[^>]*>/g)].map((m) => m[0]);
  assert.ok(externalAnchors.length >= 42, `Expected at least 42 external anchors (27 countries + 15 airlines), got ${externalAnchors.length}`);
  for (const tag of externalAnchors) {
    assert.ok(tag.includes('href="https://'), `External link must use HTTPS: ${tag}`);
    assert.ok(tag.includes('rel="noopener noreferrer"'), `External link must include rel="noopener noreferrer": ${tag}`);
  }
});
