import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.ts';
import {
  VISA_AUTOFILL_FAQS,
  VISA_AUTOFILL_PRIVACY_BADGE,
  VISA_AUTOFILL_ROUTE_PATH,
  VISA_AUTOFILL_TITLE,
} from '../src/data/visaAutofillConfig.ts';

const ROOT_DIR = process.cwd();

function stripHtmlTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

test('Phase 9.51 (1): /tools/visa-form-autofill SSR renders HTTP 200, exact H1/Title, privacy badge, 300+ words, 4 FAQs, and SoftwareApplication + FAQPage + BreadcrumbList JSON-LD', () => {
  const ssr = renderRouteSsrPayload(VISA_AUTOFILL_ROUTE_PATH);
  assert.equal(ssr.statusCode, 200);
  assert.ok(ssr.robots.startsWith('index, follow'));
  assert.equal(ssr.canonicalUrl, 'https://www.visaapply.org/tools/visa-form-autofill');
  assert.equal(ssr.title, VISA_AUTOFILL_TITLE);
  assert.ok(
    ssr.ssrBodyHtml.includes(`<h1`) && ssr.ssrBodyHtml.includes(VISA_AUTOFILL_TITLE.replace(/&/g, '&amp;')),
    'SSR body must include exact requested H1 title'
  );
  assert.ok(
    ssr.ssrBodyHtml.includes(VISA_AUTOFILL_PRIVACY_BADGE.replace(/&/g, '&amp;')),
    'SSR body must include exact privacy trust badge'
  );

  // Check >= 300 words guidance + 4 FAQs in SSR HTML
  const plainWords = stripHtmlTags(ssr.ssrBodyHtml).split(/\s+/).filter(Boolean).length;
  assert.ok(plainWords >= 300, `Expected >= 300 words on /tools/visa-form-autofill SSR, got ${plainWords}`);
  for (const faq of VISA_AUTOFILL_FAQS) {
    assert.ok(ssr.ssrBodyHtml.includes(faq.question), `Missing visible FAQ question in SSR: ${faq.question}`);
    assert.ok(ssr.ssrBodyHtml.includes(faq.answer), `Missing visible FAQ answer in SSR: ${faq.question}`);
  }

  // Verify JSON-LD contains BreadcrumbList, SoftwareApplication, and FAQPage
  const graph: Array<Record<string, any>> = (ssr.jsonLdGraph as any)?.['@graph'] || [];
  assert.ok(graph.some((n) => n['@type'] === 'BreadcrumbList'), 'Missing BreadcrumbList schema');
  assert.ok(graph.some((n) => n['@type'] === 'SoftwareApplication'), 'Missing SoftwareApplication schema');
  const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
  assert.ok(faqNode, 'Missing FAQPage schema');
  assert.equal(faqNode.mainEntity?.length, 4, 'FAQPage schema must contain all 4 visible FAQs');
});

test('Phase 9.51 (2): Nav links and all 5 top corridors link directly to /tools/visa-form-autofill', () => {
  const topCorridors = [
    '/routes/india-to-usa',
    '/routes/india-to-schengen',
    '/routes/india-to-uk',
    '/routes/india-to-canada',
    '/routes/india-to-australia',
  ];

  for (const corridorPath of topCorridors) {
    const ssr = renderRouteSsrPayload(corridorPath);
    assert.equal(ssr.statusCode, 200, `Expected 200 on ${corridorPath}`);
    assert.ok(
      ssr.ssrBodyHtml.includes('href="/tools/visa-form-autofill"'),
      `Missing /tools/visa-form-autofill link on SSR ${corridorPath}`
    );
  }

  const corridorComponentSrc = fs.readFileSync(
    path.join(ROOT_DIR, 'src', 'pages', 'CorridorRoutePage.tsx'),
    'utf8'
  );
  assert.ok(corridorComponentSrc.includes('/tools/visa-form-autofill'));

  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('href="/tools/visa-form-autofill"'));
  assert.ok(appSrc.includes('"@type": "SoftwareApplication"'));
});

test('Phase 9.51 (3): VisaFormAutofillPage implements 100% browser-side localStorage, 1-click wipe, all 3 sections, 3 tabs, jsPDF, and Copy buttons', () => {
  const pageSrc = fs.readFileSync(
    path.join(ROOT_DIR, 'src', 'pages', 'VisaFormAutofillPage.tsx'),
    'utf8'
  );

  // Privacy & Zero Server Storage checks
  assert.ok(pageSrc.includes('VISA_AUTOFILL_PRIVACY_BADGE'));
  assert.ok(pageSrc.includes('Clear All Saved Data'));
  assert.ok(pageSrc.includes('window.localStorage.setItem'));
  assert.ok(pageSrc.includes('window.localStorage.removeItem'));
  assert.equal(/fetch\(|axios|XMLHttpRequest/i.test(pageSrc), false, 'Must have zero server network calls');

  // Form sections & fields
  for (const field of [
    'fullName',
    'dob',
    'nationality',
    'passportNumber',
    'issueDate',
    'expiryDate',
    'placeOfIssue',
    'email',
    'phone',
    'homeAddress',
    'occupation',
    'companyName',
    'annualIncome',
    'destinationCountry',
    'entryDate',
    'exitDate',
    'purposeOfTravel',
    'accommodation',
  ]) {
    assert.ok(pageSrc.includes(field), `Missing profile field ${field} in VisaFormAutofillPage.tsx`);
  }

  // 3 Output Tabs, PDF export, Cheat Sheet portals & Copy buttons, Cover Letter
  assert.ok(pageSrc.includes("import('jspdf')"));
  assert.ok(pageSrc.includes('Download Summary PDF (A4)'));
  assert.ok(pageSrc.includes('US DS-160') && pageSrc.includes('Canada IRCC') && pageSrc.includes('UK GOV.UK') && pageSrc.includes('Schengen / VFS'));
  assert.ok(pageSrc.includes('navigator.clipboard.writeText'));
  assert.ok(pageSrc.includes('Auto-Filled Cover Letter'));
});

test('Phase 9.51 (4): /tools/visa-form-autofill is included in static core sitemap, root sitemap.xml, and sitemap-index.xml', () => {
  const coreXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-core.xml'),
    'utf8'
  );
  const rootXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
  const indexXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap-index.xml'), 'utf8');

  assert.ok(coreXml.includes('<loc>https://www.visaapply.org/tools/visa-form-autofill</loc>'));
  assert.ok(rootXml.includes('<loc>https://www.visaapply.org/tools/visa-form-autofill</loc>'));
  assert.ok(indexXml.includes('sitemap-static-core.xml'));
});
