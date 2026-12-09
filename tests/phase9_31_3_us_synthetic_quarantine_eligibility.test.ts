import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  CANONICAL_US_VERIFIED_PROGRAM_COUNT,
  CANONICAL_US_VERIFIED_PROGRAM_IDS,
  CANONICAL_US_VERIFIED_PROGRAM_LIST,
  classifyUsVisaRecord,
  evaluateUsProgramEligibilityForNationality,
  filterUsVisasForPublicDisplay,
  getPublicUsVerifiedProgramCount,
  isSyntheticUsVisaRecord
} from '../src/utils/usVisaQuarantine';
import {
  USA_201_VISAS,
  USA_201_SYNTHETIC_QUARANTINE,
  US_201_FULL,
  US_NON_SYNTHETIC_ITEMS
} from '../src/data/usa201Visas';
import {
  BASE_COUNTRY_VISAS,
  FULL_VISA_DB,
  getVisasFixed,
  getVisasByCategoryFixed
} from '../src/data/fullVisaDatabase';
import { CORRECT_COUNTS, getLiveVisaCount } from '../src/data/countryLightRegistry';
import { getVisaCount as lightGetVisaCount } from '../src/data/anyToAnyLight';
import {
  getVisaCount as matrixGetVisaCount,
  getVisasForAnyRoute
} from '../src/data/anyToAnyMatrix';
import {
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_VERIFIED_SSR_PROGRAMS,
  getCanonicalBilateralRouteOverride,
  isCanonicalVerifiedBilateralRoute
} from '../src/data/canonicalSsrCatalog';
import { generateChatbotReply } from '../src/components/VisaChatbot';
import { isHreflangEligibleRoute } from '../src/utils/seoMetadataManager';

const ROOT = process.cwd();

function flattenCountryVisas(obj: any): any[] {
  if (!obj || typeof obj !== 'object') return [];
  const cats = ['tourist', 'business', 'work', 'student', 'family', 'pr'];
  const out: any[] = [];
  for (const cat of cats) {
    if (Array.isArray(obj[cat])) {
      out.push(...obj[cat]);
    }
  }
  return out;
}

test('Phase 9.31.3 [1/12]: Zero US-GEN-* synthetic records leak into any live U.S. dataset or query helper', () => {
  const usa201Flat = flattenCountryVisas(USA_201_VISAS);
  assert.equal(usa201Flat.length, 14, 'USA_201_VISAS should expose only the 14 non-synthetic legacy items');
  assert.equal(usa201Flat.some((v) => isSyntheticUsVisaRecord(v)), false);

  const baseUsFlat = flattenCountryVisas(BASE_COUNTRY_VISAS['us']);
  assert.ok(baseUsFlat.length > 0 && baseUsFlat.length < 100, `Unexpected BASE_COUNTRY_VISAS['us'] size: ${baseUsFlat.length}`);
  assert.equal(baseUsFlat.some((v) => isSyntheticUsVisaRecord(v)), false);
  assert.equal(baseUsFlat.some((v) => /^us-gen-/i.test(String(v.id || ''))), false);

  const fullUsFlat = flattenCountryVisas(FULL_VISA_DB['us']);
  assert.equal(fullUsFlat.some((v) => isSyntheticUsVisaRecord(v)), false);

  const fixedUs = getVisasFixed('us');
  assert.ok(fixedUs.length > 0 && fixedUs.length < 100);
  assert.equal(fixedUs.some((v) => isSyntheticUsVisaRecord(v)), false);

  for (const cat of ['tourist', 'business', 'work', 'student', 'family', 'pr']) {
    const byCat = getVisasByCategoryFixed('us', cat);
    assert.equal(byCat.some((v) => isSyntheticUsVisaRecord(v)), false, `Synthetic record leaked in category ${cat}`);
  }

  const inToUs = getVisasForAnyRoute('in', 'us');
  assert.equal(inToUs.some((v) => isSyntheticUsVisaRecord(v)), false);

  const aeToUs = getVisasForAnyRoute('ae', 'us');
  assert.equal(aeToUs.some((v) => isSyntheticUsVisaRecord(v)), false);
});

test('Phase 9.31.3 [2/12]: Original 187 synthetic US-GEN-* records are preserved in quarantine with explicit metadata', () => {
  assert.equal(US_201_FULL.length, 201);
  assert.equal(US_NON_SYNTHETIC_ITEMS.length, 14);
  assert.equal(USA_201_SYNTHETIC_QUARANTINE.length, 187);

  for (const rec of USA_201_SYNTHETIC_QUARANTINE) {
    assert.equal(isSyntheticUsVisaRecord(rec), true);
    assert.equal(rec.isSynthetic, true);
    assert.equal(rec.quarantined, true);
    assert.equal(rec.record_type, 'SYNTHETIC_QUARANTINED');
    assert.equal(rec.recordClassification, 'SYNTHETIC_OR_TEMPLATE_RECORD');
    assert.equal(rec.provenance, 'LEGACY_SYNTHETIC_TEMPLATE');
  }

  for (const rec of US_NON_SYNTHETIC_ITEMS) {
    assert.equal(isSyntheticUsVisaRecord(rec), false);
    assert.equal(rec.isSynthetic, false);
    assert.equal(rec.quarantined, false);
    assert.equal(rec.fromCountry, 'global');
    assert.equal(rec.isCanonicalVerifiedProgram, false);
    assert.equal(rec.recordClassification, 'OFFICIAL_SUBCLASS_INFORMATION');
  }
});

test('Phase 9.31.3 [3/12]: All 5 U.S. record classifications are accurately assigned', () => {
  // 1. CANONICAL_VERIFIED_PROGRAM
  const usJsonPath = path.join(ROOT, 'data', 'programs', 'us.json');
  const usJson = JSON.parse(fs.readFileSync(usJsonPath, 'utf8'));
  const canonicalPrograms = Array.isArray(usJson) ? usJson : usJson.programs;
  assert.equal(canonicalPrograms.length, 7);
  for (const prog of canonicalPrograms) {
    const info = classifyUsVisaRecord(prog, { fromCanonicalCatalog: true });
    assert.equal(info.classification, 'CANONICAL_VERIFIED_PROGRAM');
    assert.equal(info.isCanonicalVerifiedProgram, true);
    assert.equal(info.isSynthetic, false);
  }

  // 2. OFFICIAL_SUBCLASS_INFORMATION
  const legacyB1B2 = US_NON_SYNTHETIC_ITEMS.find((v) => v.id === 'us-TOU-001');
  assert.ok(legacyB1B2);
  const legacyInfo = classifyUsVisaRecord(legacyB1B2);
  assert.equal(legacyInfo.classification, 'OFFICIAL_SUBCLASS_INFORMATION');
  assert.equal(legacyInfo.isCanonicalVerifiedProgram, false);

  // 3. SYNTHETIC_OR_TEMPLATE_RECORD
  const synthSample = USA_201_SYNTHETIC_QUARANTINE[0];
  const synthInfo = classifyUsVisaRecord(synthSample);
  assert.equal(synthInfo.classification, 'SYNTHETIC_OR_TEMPLATE_RECORD');
  assert.equal(synthInfo.isSynthetic, true);
  assert.equal(synthInfo.quarantined, true);

  // 4. UNVERIFIED_RECORD
  const unverifiedSample = { id: 'us-custom-draft', name: 'Draft U.S. Pathway', toCountry: 'us' };
  const unverifiedInfo = classifyUsVisaRecord(unverifiedSample);
  assert.equal(unverifiedInfo.classification, 'UNVERIFIED_RECORD');

  // 5. UNKNOWN
  const unknownInfo = classifyUsVisaRecord(null);
  assert.equal(unknownInfo.classification, 'UNKNOWN');
});

test('Phase 9.31.3 [4/12]: CORRECT_COUNTS["us"] is no longer 278, /in-to-us count is 0, and light/matrix parity holds', () => {
  assert.notEqual(CORRECT_COUNTS['us'], 278);
  assert.equal(CORRECT_COUNTS['us'], 91);
  assert.equal(getLiveVisaCount('us'), 91);

  assert.equal(lightGetVisaCount('in', 'us'), 0);
  assert.equal(matrixGetVisaCount('in', 'us'), 0);
  assert.equal(lightGetVisaCount('br', 'us'), 0);
  assert.equal(matrixGetVisaCount('br', 'us'), 0);

  // Verified bilateral pairs remain identical across light and matrix
  for (const [from, to] of [
    ['ae', 'us'],
    ['us', 'in'],
    ['us', 'ae'],
    ['in', 'gb'],
    ['in', 'ca']
  ]) {
    assert.equal(
      lightGetVisaCount(from, to),
      matrixGetVisaCount(from, to),
      `Light/matrix parity mismatch for ${from}->${to}`
    );
  }
});

test('Phase 9.31.3 [5/12]: Statutorily ineligible U.S. subclasses are excluded for Indian nationals (IN)', () => {
  const ineligibleCodes = [
    { id: 'us-TOU-002', code: 'ESTA', name: 'ESTA Visa Waiver Program' },
    { id: 'in-to-us-tourist-wb', code: 'WB', name: 'US WB Visa Waiver Business' },
    { id: 'in-to-us-tourist-wt', code: 'WT', name: 'US WT Visa Waiver Tourist' },
    { id: 'in-to-us-tourist-gb-cnmi', code: 'GB-CNMI', name: 'Guam-CNMI Visa Waiver' },
    { id: 'in-to-us-business-e1-treaty', code: 'E-1', name: 'US E-1 Treaty Trader Visa' },
    { id: 'us-BIZ-002', code: 'E-2', name: 'US E-2 Treaty Investor Visa' },
    { id: 'in-to-us-business-e2-essential', code: 'E-2 Essential', name: 'US E-2 Essential Employee' },
    { id: 'in-to-us-work-tn1-canada', code: 'TN-1', name: 'US TN-1 USMCA Canadian Professional' },
    { id: 'in-to-us-work-tn2-mexico', code: 'TN-2', name: 'US TN-2 USMCA Mexican Professional' },
    { id: 'in-to-us-work-e3r-return', code: 'E-3R', name: 'US E-3R Australian Specialty Occupation' },
    { id: 'in-to-us-work-h1b1-chile', code: 'H-1B1 Chile', name: 'US H-1B1 Chile Free Trade' },
    { id: 'in-to-us-work-h1b1-singapore', code: 'H-1B1 Singapore', name: 'US H-1B1 Singapore Free Trade' },
    { id: 'in-to-us-student-f3-commuter', code: 'F-3', name: 'US F-3 Canadian/Mexican Border Commuter' },
    { id: 'in-to-us-student-m3-commuter', code: 'M-3', name: 'US M-3 Canadian/Mexican Vocational Commuter' },
    { id: 'in-to-us-work-nato1', code: 'NATO-1', name: 'US NATO-1 Principal Permanent Representative' },
    { id: 'in-to-us-work-nato2', code: 'NATO-2', name: 'US NATO-2 Representative of Member State' }
  ];

  for (const rec of ineligibleCodes) {
    const evalRes = evaluateUsProgramEligibilityForNationality(rec, 'in');
    assert.equal(
      evalRes.nationalityEligibility,
      'INELIGIBLE_BY_STATUTE',
      `Expected INELIGIBLE_BY_STATUTE for Indian national on ${rec.code}`
    );
    assert.equal(evalRes.programExistence, 'OFFICIAL_SUBCLASS_UNVERIFIED');
    assert.equal(evalRes.individualApplicantEligibility, 'REQUIRES_INDIVIDUAL_ASSESSMENT');
  }

  const inToUsVisas = getVisasForAnyRoute('in', 'us');
  const leakedIds = new Set(inToUsVisas.map((v) => String(v.id || '').toLowerCase()));
  const leakedCodes = new Set(inToUsVisas.map((v) => String(v.officialCode || v.code || '').toUpperCase()));

  assert.equal(leakedIds.has('us-tou-002'), false, 'ESTA must not appear for Indian nationals');
  assert.equal(leakedIds.has('us-biz-002'), false, 'E-2 must not appear for Indian nationals');
  for (const forbidden of ['ESTA', 'WB', 'WT', 'GB-CNMI', 'E-1', 'E-2', 'TN-1', 'TN-2', 'E-3R', 'H-1B1 CHILE', 'H-1B1 SINGAPORE', 'F-3', 'M-3', 'NATO-1', 'NATO-2', 'NATO-5', 'NATO-6']) {
    assert.equal(leakedCodes.has(forbidden), false, `Forbidden code ${forbidden} leaked into IN->US list`);
  }
});

test('Phase 9.31.3 [6/12]: Positive statutory nationality eligibility applies ONLY for explicit treaty/country classes', () => {
  assert.equal(
    evaluateUsProgramEligibilityForNationality({ id: 'tn1', officialCode: 'TN-1', name: 'TN-1' }, 'ca').nationalityEligibility,
    'ELIGIBLE_BY_STATUTE'
  );
  assert.equal(
    evaluateUsProgramEligibilityForNationality({ id: 'tn2', officialCode: 'TN-2', name: 'TN-2' }, 'mx').nationalityEligibility,
    'ELIGIBLE_BY_STATUTE'
  );
  assert.equal(
    evaluateUsProgramEligibilityForNationality({ id: 'e3r', officialCode: 'E-3R', name: 'E-3R' }, 'au').nationalityEligibility,
    'ELIGIBLE_BY_STATUTE'
  );
  assert.equal(
    evaluateUsProgramEligibilityForNationality({ id: 'h1b1-cl', officialCode: 'H-1B1 Chile', name: 'H-1B1 Chile' }, 'cl').nationalityEligibility,
    'ELIGIBLE_BY_STATUTE'
  );
  assert.equal(
    evaluateUsProgramEligibilityForNationality({ id: 'h1b1-sg', officialCode: 'H-1B1 Singapore', name: 'H-1B1 Singapore' }, 'sg').nationalityEligibility,
    'ELIGIBLE_BY_STATUTE'
  );
  assert.equal(
    evaluateUsProgramEligibilityForNationality({ id: 'f3', officialCode: 'F-3', name: 'F-3' }, 'ca').nationalityEligibility,
    'ELIGIBLE_BY_STATUTE'
  );
  assert.equal(
    evaluateUsProgramEligibilityForNationality({ id: 'm3', officialCode: 'M-3', name: 'M-3' }, 'mx').nationalityEligibility,
    'ELIGIBLE_BY_STATUTE'
  );
});

test('Phase 9.31.3 [7/12]: Derivative dependents (E-3D, TD), annual list visas (H-2A/H-2B), and general programs never guess nationality eligibility', () => {
  // Under 9 FAM, E-3D and TD dependents do NOT require the principal's nationality -> UNKNOWN, not falsely excluded for IN
  const e3d = evaluateUsProgramEligibilityForNationality({ id: 'in-to-us-family-e3d-dep', officialCode: 'E-3D', name: 'US E-3D Dependent' }, 'in');
  assert.equal(e3d.nationalityEligibility, 'UNKNOWN');

  const td = evaluateUsProgramEligibilityForNationality({ id: 'in-to-us-family-td-dep', officialCode: 'TD', name: 'US TD Dependent' }, 'in');
  assert.equal(td.nationalityEligibility, 'UNKNOWN');

  // H-2A / H-2B depend on annual DHS Federal Register list -> RESTRICTED_TREATY_OR_DESIGNATED_LIST
  const h2a = evaluateUsProgramEligibilityForNationality({ id: 'us-h2a', officialCode: 'H-2A', name: 'US H-2A Agricultural' }, 'in');
  assert.equal(h2a.nationalityEligibility, 'RESTRICTED_TREATY_OR_DESIGNATED_LIST');

  const h2b = evaluateUsProgramEligibilityForNationality({ id: 'us-h2b', officialCode: 'H-2B', name: 'US H-2B Seasonal' }, 'in');
  assert.equal(h2b.nationalityEligibility, 'RESTRICTED_TREATY_OR_DESIGNATED_LIST');

  // General U.S. visas default to UNKNOWN nationality eligibility & REQUIRES_INDIVIDUAL_ASSESSMENT
  for (const gen of [
    { id: 'us-TOU-001', officialCode: 'B1/B2', name: 'US B1/B2 Tourist Visa' },
    { id: 'us-h1b-specialty', officialCode: 'H-1B', name: 'H-1B Specialty Occupation' },
    { id: 'us-STU-001', officialCode: 'F-1', name: 'US F-1 Academic Student' },
    { id: 'us-eb1a-extraordinary', officialCode: 'EB-1A', name: 'EB-1A Extraordinary Ability' }
  ]) {
    const res = evaluateUsProgramEligibilityForNationality(gen, 'in');
    assert.equal(res.nationalityEligibility, 'UNKNOWN');
    assert.equal(res.individualApplicantEligibility, 'REQUIRES_INDIVIDUAL_ASSESSMENT');
  }

  // Missing nationality must NEVER fabricate ELIGIBLE_BY_STATUTE:
  // treaty-exclusive TN-1 stays RESTRICTED_TREATY_OR_DESIGNATED_LIST, while general B1/B2 stays UNKNOWN.
  const missingNatTn1 = evaluateUsProgramEligibilityForNationality({ id: 'tn1', officialCode: 'TN-1', name: 'TN-1' }, undefined);
  assert.equal(missingNatTn1.nationalityEligibility, 'RESTRICTED_TREATY_OR_DESIGNATED_LIST');
  assert.equal(missingNatTn1.individualApplicantEligibility, 'REQUIRES_INDIVIDUAL_ASSESSMENT');

  const missingNatGeneral = evaluateUsProgramEligibilityForNationality({ id: 'us-TOU-001', officialCode: 'B1/B2', name: 'B1/B2' }, undefined);
  assert.equal(missingNatGeneral.nationalityEligibility, 'UNKNOWN');
  assert.equal(missingNatGeneral.individualApplicantEligibility, 'REQUIRES_INDIVIDUAL_ASSESSMENT');
});

test('Phase 9.31.3 [8/12]: 3-layer separation holds across synthetic, canonical, and legacy evaluations', () => {
  const syntheticEval = evaluateUsProgramEligibilityForNationality(USA_201_SYNTHETIC_QUARANTINE[0], 'in');
  assert.equal(syntheticEval.programExistence, 'SYNTHETIC_QUARANTINED');
  assert.equal(syntheticEval.nationalityEligibility, 'UNKNOWN');
  assert.equal(syntheticEval.individualApplicantEligibility, 'REQUIRES_INDIVIDUAL_ASSESSMENT');

  const filtered = filterUsVisasForPublicDisplay(
    [
      USA_201_SYNTHETIC_QUARANTINE[0],
      { id: 'us-TOU-002', officialCode: 'ESTA', name: 'ESTA' },
      { id: 'us-TOU-001', officialCode: 'B1/B2', name: 'B1/B2 Visitor' }
    ],
    { nationalityIso: 'in' }
  );
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'us-TOU-001');
});

test('Phase 9.31.3 [9/12]: Canonical 7 verified U.S. programs in data/programs/us.json and SSR catalog remain intact', () => {
  assert.equal(CANONICAL_US_VERIFIED_PROGRAM_COUNT, 7);
  assert.equal(getPublicUsVerifiedProgramCount(), 7);
  assert.equal(CANONICAL_US_VERIFIED_PROGRAM_LIST.length, 7);

  const usJsonPath = path.join(ROOT, 'data', 'programs', 'us.json');
  const usJson = JSON.parse(fs.readFileSync(usJsonPath, 'utf8'));
  const programs = Array.isArray(usJson) ? usJson : usJson.programs;
  assert.equal(programs.length, 7);

  for (const prog of programs) {
    const pid = String(prog.programId || prog.id || '').toLowerCase();
    assert.equal(CANONICAL_US_VERIFIED_PROGRAM_IDS.has(pid), true, `Missing canonical ID: ${pid}`);
  }

  const ssrUsPrograms = Object.values(CANONICAL_VERIFIED_SSR_PROGRAMS).filter((p) => p.code.toLowerCase() === 'us');
  assert.equal(ssrUsPrograms.length, 7);
});

test('Phase 9.31.3 [10/12]: Canonical verified bilateral overrides (us-to-ae, us-to-in, ae-to-us) are preserved intact', () => {
  assert.equal(isCanonicalVerifiedBilateralRoute('us', 'ae'), true);
  assert.equal(isCanonicalVerifiedBilateralRoute('us', 'in'), true);
  assert.equal(isCanonicalVerifiedBilateralRoute('ae', 'us'), true);
  assert.equal(isCanonicalVerifiedBilateralRoute('in', 'us'), false);

  assert.equal(lightGetVisaCount('ae', 'us'), 3);
  assert.equal(matrixGetVisaCount('ae', 'us'), 3);
  assert.equal(getVisasForAnyRoute('ae', 'us').length, 3);

  assert.equal(lightGetVisaCount('us', 'in'), 3);
  assert.equal(matrixGetVisaCount('us', 'in'), 3);
  assert.equal(lightGetVisaCount('us', 'ae'), 2);
  assert.equal(matrixGetVisaCount('us', 'ae'), 2);

  assert.equal(Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).length, 55);
  assert.ok(getCanonicalBilateralRouteOverride('ae', 'us'));
});

test('Phase 9.31.3 [11/12]: Phase 9.31.2 unverified corridor parity & public UI safeguards are enforced', () => {
  // Unverified bilateral corridor remains hreflang-ineligible while canonical editorial guides remain eligible
  assert.equal(isHreflangEligibleRoute('/in-to-us'), false);
  assert.equal(isHreflangEligibleRoute('/in-to-us-tourist'), false);
  assert.equal(isHreflangEligibleRoute('/in-to-ca-tourist'), true);
  assert.equal(isHreflangEligibleRoute('/us-to-uk-tourist'), true);

  // VisaChatbot returns 7 verified programs & /immigration/us link for USA queries
  const usReply = generateChatbotReply('USA visa fees');
  assert.ok(usReply.lines.some((l) => l.text.includes('7 Canonical Verified U.S. Programs')));
  assert.equal(usReply.lines.some((l) => l.text.includes('278')), false);
  assert.ok(usReply.links?.some((lnk) => lnk.href === '/immigration/us'));

  // Source-level checks across UI consumers
  const appSrc = fs.readFileSync(path.join(ROOT, 'src', 'App.tsx'), 'utf8');
  assert.equal(appSrc.includes('heavy.fullDb.FULL_VISA_DB["US"]'), false, 'Unsafe US fallback must be removed from App.tsx');
  assert.ok(appSrc.includes('filterUsVisasForPublicDisplay'), 'App.tsx must enforce filterUsVisasForPublicDisplay');
  assert.ok(appSrc.includes('CANONICAL_US_VERIFIED_PROGRAM_COUNT'), 'App.tsx must reference CANONICAL_US_VERIFIED_PROGRAM_COUNT');

  const auditSrc = fs.readFileSync(path.join(ROOT, 'src', 'pages', 'AuditPage.tsx'), 'utf8');
  assert.equal(auditSrc.includes('164 Official Visas + 37 Programmes = 201'), false);
  assert.ok(auditSrc.includes('USA_201_SYNTHETIC_QUARANTINE'));

  const eligSrc = fs.readFileSync(path.join(ROOT, 'src', 'components', 'EligibilityChecker.tsx'), 'utf8');
  assert.ok(eligSrc.includes('CANONICAL_US_VERIFIED_PROGRAM_COUNT'));

  const interviewSrc = fs.readFileSync(path.join(ROOT, 'src', 'components', 'InterviewPrepFull.tsx'), 'utf8');
  assert.ok(interviewSrc.includes('CANONICAL_US_VERIFIED_PROGRAM_COUNT'));
});

test('Phase 9.31.3 [12/12]: usVisaQuarantine utility remains zero-dependency / decoupled from heavy visa database bundles', () => {
  const quarantineSrc = fs.readFileSync(path.join(ROOT, 'src', 'utils', 'usVisaQuarantine.ts'), 'utf8');
  assert.equal(/^\s*import\b.*fullVisaDatabase/m.test(quarantineSrc), false, 'usVisaQuarantine.ts must not import fullVisaDatabase');
  assert.equal(/^\s*import\b.*usa201Visas/m.test(quarantineSrc), false, 'usVisaQuarantine.ts must not import usa201Visas');
  assert.equal(/^\s*import\b.*usaVisas/m.test(quarantineSrc), false, 'usVisaQuarantine.ts must not import usaVisas');
});
