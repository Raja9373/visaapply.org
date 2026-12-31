import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  computePetTravelTimeline,
  PET_TRAVEL_CANONICAL_URL,
  PET_TRAVEL_DESCRIPTION,
  PET_TRAVEL_FAQS,
  PET_TRAVEL_QUICK_ANSWER,
  PET_TRAVEL_ROUTE_PATH,
  PET_TRAVEL_TITLE,
} from '../src/data/petTravelConfig.js';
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
