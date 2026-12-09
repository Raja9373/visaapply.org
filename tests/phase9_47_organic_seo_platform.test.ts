import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  injectSsrPayloadIntoHtml,
  renderRouteSsrPayload,
} from '../src/utils/ssrRouteRenderer.ts';
import { getAnalyticsAndGscReadiness } from '../src/utils/analytics.ts';

const ROOT_DIR = process.cwd();

function getGraphNodes(payload: ReturnType<typeof renderRouteSsrPayload>): any[] {
  const graph = (payload.jsonLdGraph as any)?.['@graph'];
  return Array.isArray(graph) ? graph : [];
}

test('Phase 9.47 (1): Homepage index.html emits SearchAction on WebSite and strictly 1 Organization node in injected SSR HTML', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('"@type": "SearchAction"'), 'index.html must include SearchAction on WebSite');
  assert.ok(
    indexHtml.includes('https://www.visaapply.org/routes?q={search_term_string}'),
    'SearchAction urlTemplate must target /routes?q={search_term_string}'
  );

  for (const sampleRoute of ['/', '/immigration/us', '/visa/us/us-eb2-niw', '/tools/cost-calculator']) {
    const ssr = renderRouteSsrPayload(sampleRoute);
    const fullHtml = injectSsrPayloadIntoHtml(indexHtml, ssr);
    const ldBlocks = Array.from(
      fullHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
    ).map((m) => JSON.parse(m[1]));
    const allNodes = ldBlocks.flatMap((block: any) =>
      Array.isArray(block) ? block : Array.isArray(block['@graph']) ? block['@graph'] : [block]
    );
    const orgNodes = allNodes.filter((n: any) => n && n['@type'] === 'Organization');
    assert.equal(orgNodes.length, 1, `Expected strictly 1 Organization node on ${sampleRoute}`);
  }
});

test('Phase 9.47 (2): Country hubs emit valid /immigration BreadcrumbList, CollectionPage schema, 6 category links, and free tool links', () => {
  const usSsr = renderRouteSsrPayload('/immigration/us');
  assert.equal(usSsr.statusCode, 200);
  assert.ok(usSsr.robots.startsWith('index, follow'));

  const nodes = getGraphNodes(usSsr);
  const breadcrumb = nodes.find((n) => n['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumb, 'Missing BreadcrumbList on /immigration/us');
  const itemUrls = breadcrumb.itemListElement.map((i: any) => i.item);
  assert.deepEqual(itemUrls, [
    'https://www.visaapply.org/',
    'https://www.visaapply.org/immigration',
    'https://www.visaapply.org/immigration/us',
  ]);
  assert.equal(itemUrls.some((u: string) => u.includes('/in-to-us') || u.includes('/routes')), false);

  const collection = nodes.find((n) => n['@type'] === 'CollectionPage');
  assert.ok(collection, 'Missing CollectionPage schema on /immigration/us');
  assert.ok(Array.isArray(collection.citation) && collection.citation.length >= 1);
  assert.ok(Array.isArray(collection.hasPart) && collection.hasPart.length >= 1);

  for (const cat of ['work', 'student', 'tourist', 'business', 'family', 'pr']) {
    assert.ok(
      usSsr.ssrBodyHtml.includes(`href="/immigration/us/${cat}"`),
      `Country hub SSR HTML missing category link /immigration/us/${cat}`
    );
  }
  assert.ok(usSsr.ssrBodyHtml.includes('href="/tools/cost-calculator"'));
  assert.ok(usSsr.ssrBodyHtml.includes('href="/proof-of-funds-bank-statement-standards"'));
  assert.equal(usSsr.ssrBodyHtml.includes('14 Countries'), false, 'Stale 14 Countries label must be removed');
});

test('Phase 9.47 (3): Verified program pages emit 5-level category BreadcrumbList, Article schema with sovereign citation, and no bilateral /in-to-* drift', () => {
  const progSsr = renderRouteSsrPayload('/visa/us/us-eb2-niw');
  assert.equal(progSsr.statusCode, 200);
  assert.ok(progSsr.robots.startsWith('index, follow'));

  const nodes = getGraphNodes(progSsr);
  const breadcrumb = nodes.find((n) => n['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumb, 'Missing BreadcrumbList on /visa/us/us-eb2-niw');
  assert.equal(breadcrumb.itemListElement.length, 5);
  assert.equal(breadcrumb.itemListElement[1].item, 'https://www.visaapply.org/immigration');
  assert.equal(breadcrumb.itemListElement[2].item, 'https://www.visaapply.org/immigration/us');
  assert.ok(breadcrumb.itemListElement[3].item.startsWith('https://www.visaapply.org/immigration/us/'));

  const article = nodes.find((n) => n['@type'] === 'Article');
  assert.ok(article, 'Missing Article schema on /visa/us/us-eb2-niw');
  assert.ok(Array.isArray(article.citation) && article.citation.length >= 1);
  assert.equal(JSON.stringify(nodes).includes('for International Citizens'), false);

  assert.ok(progSsr.ssrBodyHtml.includes('href="/tools/document-checklist"'));
  assert.ok(progSsr.ssrBodyHtml.includes('href="/221g-administrative-processing-refusal-appeal-playbook"'));
});

test('Phase 9.47 (4): Static tools & pillar hubs emit WebApplication/CollectionPage JSON-LD without fake ratings and are included in sitemap-static-core.xml', () => {
  const coreXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-core.xml'),
    'utf8'
  );
  const coreLocs = [...coreXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(coreLocs.length, 43, `Expected 43 core/pillar/tool URLs in sitemap-static-core.xml, got ${coreLocs.length}`);

  for (const toolPath of ['/tools/cost-calculator', '/photo-resizer', '/cover-letter-generator', '/visa-map']) {
    assert.ok(coreLocs.includes(`https://www.visaapply.org${toolPath}`), `Missing ${toolPath} in core sitemap`);
    const ssr = renderRouteSsrPayload(toolPath);
    assert.equal(ssr.statusCode, 200);
    assert.ok(!ssr.robots.includes('noindex'));
    const nodes = getGraphNodes(ssr);
    assert.ok(nodes.some((n) => n['@type'] === 'BreadcrumbList'), `Missing BreadcrumbList on ${toolPath}`);
    const webApp = nodes.find((n) => n['@type'] === 'WebApplication');
    assert.ok(webApp, `Missing WebApplication schema on ${toolPath}`);
    assert.equal(webApp.isAccessibleForFree, true);
    assert.equal(webApp.offers?.price, '0');
    assert.equal('aggregateRating' in webApp, false, 'Must not fabricate aggregateRating');
  }

  for (const hubPath of ['/immigration', '/routes', '/blogs', '/golden-visa', '/sitemap']) {
    assert.ok(coreLocs.includes(`https://www.visaapply.org${hubPath}`), `Missing ${hubPath} in core sitemap`);
    const ssr = renderRouteSsrPayload(hubPath);
    assert.equal(ssr.statusCode, 200);
    const nodes = getGraphNodes(ssr);
    assert.ok(nodes.some((n) => n['@type'] === 'CollectionPage'), `Missing CollectionPage on ${hubPath}`);
  }
});

import { getCountryCardProcessingWindow } from '../src/data/anyToAnyLight.ts';
import { NAME_MAP_249 } from '../src/data/countryLightRegistry.ts';

test('Phase 9.47 (5): Analytics/GSC helper reports honest unconfigured state when env vars are unset', () => {
  const readiness = getAnalyticsAndGscReadiness();
  assert.equal(readiness.ga4Configured, false);
  assert.equal(readiness.gscVerificationConfigured, false);
});

test('Phase 9.47 (6): Country card PROCESSING badge uses verified typical windows or Check Official Portal with zero truncated Awaiting official bilateral strings', () => {
  assert.equal(getCountryCardProcessingWindow('us', 'ae'), 'Issued on Arrival (VOA)');
  assert.equal(getCountryCardProcessingWindow('us', 'in'), '24–72 Hours (Typical e-Visa)');
  assert.equal(getCountryCardProcessingWindow('ae', 'us'), '5–12 Working Days (Typical)');
  assert.equal(getCountryCardProcessingWindow('in', 'de'), '15 Calendar Days (Typical)');
  assert.equal(getCountryCardProcessingWindow('in', 'gb'), '~3 Weeks (Typical Standard)');
  assert.equal(getCountryCardProcessingWindow('in', 'us'), 'Check Official Portal');
  assert.equal(getCountryCardProcessingWindow('in', 'ca'), 'Check Official Portal');
  assert.equal(getCountryCardProcessingWindow('in', 'in'), 'Citizen Entry (No Visa)');

  for (const destIso of Object.keys(NAME_MAP_249)) {
    const label = getCountryCardProcessingWindow('in', destIso);
    assert.ok(label.length > 0 && label.length <= 32, `Badge label "${label}" for in->${destIso} must be concise`);
    assert.equal(
      label.toLowerCase().includes('awaiting official bilateral'),
      false,
      `Country card badge for in->${destIso} must never emit truncating "Awaiting official bilateral..." string`
    );
  }
});

