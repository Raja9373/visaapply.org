/**
 * Phase 9.31.5 Regression Suite:
 * Embassy & Consulate Placeholder & Official-Link Audit Utility
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  auditAllEmbassyDatasets,
  auditConsulateOrMissionObject,
  auditEmbassyDataObject,
  detectHardcodedEmbassyPlaceholders,
  hasVerifyOnOfficialEmbassyNotice,
  isValidOfficialMissionUrl,
} from '../src/utils/embassyAudit';
import { getEmbassyInfo } from '../src/data/embassyAddresses';
import { NAME_MAP_249 } from '../src/data/countryLightRegistry';

test('Embassy Audit [1/5]: Full codebase audit (EMBASSY_ADDRESSES, UNIVERSAL_EMBASSY_DB, runtime routes) passes with 0 errors and 0 warnings', () => {
  const result = auditAllEmbassyDatasets();
  assert.equal(result.passed, true, `Expected 0 errors, got: ${JSON.stringify(result.issues)}`);
  assert.equal(result.errorCount, 0);
  assert.equal(result.warningCount, 0);
  assert.ok(result.totalObjectsChecked >= 35);
  assert.ok(result.totalMissionsChecked >= 90);
});

test('Embassy Audit [2/5]: All 249 ISO destinations pass getEmbassyInfo(code, "IN") audit with 0 errors', () => {
  const codes = Object.keys(NAME_MAP_249);
  assert.equal(codes.length, 249);

  for (const code of codes) {
    const info = getEmbassyInfo(code, 'IN');
    const issues = auditEmbassyDataObject(info, `249[${code}]`);
    const errors = issues.filter((i) => i.severity === 'ERROR');
    assert.equal(errors.length, 0, `Audit failed for ${code}: ${JSON.stringify(errors)}`);
  }
});

test('Embassy Audit [3/5]: Detects hardcoded placeholder phones, emails, addresses, search links, and invalid maps', () => {
  assert.ok(detectHardcodedEmbassyPlaceholders('+1-800-EMBASSY-INFO', 'phone').some((f) => f.code === 'PLACEHOLDER_PHONE'));
  assert.ok(detectHardcodedEmbassyPlaceholders('+91-11-2688-0000', 'phone').some((f) => f.code === 'PLACEHOLDER_PHONE'));
  assert.ok(detectHardcodedEmbassyPlaceholders('022-6786-6000', 'phone').some((f) => f.code === 'PLACEHOLDER_PHONE'));
  assert.ok(detectHardcodedEmbassyPlaceholders('support-india@ustraveldocs.com', 'email').some((f) => f.code === 'PLACEHOLDER_EMAIL'));
  assert.ok(detectHardcodedEmbassyPlaceholders('consular.fr@mfa.fr.gov', 'email').some((f) => f.code === 'PLACEHOLDER_EMAIL'));
  assert.ok(detectHardcodedEmbassyPlaceholders('Main Embassy / VFS Hub', 'address').some((f) => f.code === 'PLACEHOLDER_ADDRESS'));
  assert.ok(detectHardcodedEmbassyPlaceholders('https://www.google.com/search?q=embassy', 'website').some((f) => f.code === 'PLACEHOLDER_WEBSITE'));

  const badMissionIssues = auditConsulateOrMissionObject(
    {
      city: 'Fake City',
      officeType: 'EMBASSY',
      address: '123 Main Street',
      phone: '+1-800-EMBASSY-INFO',
      email: 'info@vfs-global-partner.com',
      website: 'https://www.google.com/search?q=Fake+Embassy',
      map: 'Chanakyapuri Map',
      verificationStatus: 'UNVERIFIED',
    },
    'test.badMission'
  );
  const codes = new Set(badMissionIssues.map((i) => i.code));
  assert.ok(codes.has('PLACEHOLDER_ADDRESS'));
  assert.ok(codes.has('PLACEHOLDER_PHONE'));
  assert.ok(codes.has('PLACEHOLDER_EMAIL'));
  assert.ok(codes.has('PLACEHOLDER_WEBSITE'));
  assert.ok(codes.has('INVALID_OR_UNSAFE_URL'));
  assert.ok(codes.has('INVALID_MAP_URL'));
  assert.ok(codes.has('UNVERIFIED_HAS_MAP_OR_CONTACT'));
});

test('Embassy Audit [4/5]: Enforces valid official https:// URL OR explicit "Verify on official embassy website" notice', () => {
  // Missing both official URL and verify notice -> must FAIL
  const missingBoth = auditConsulateOrMissionObject(
    {
      city: 'Example City',
      officeType: 'EMBASSY',
      address: 'Diplomatic Area, Example City',
    },
    'test.missingBoth'
  );
  assert.ok(missingBoth.some((i) => i.code === 'MISSING_OFFICIAL_SITE_OR_VERIFY_NOTICE'));

  // Explicit "Verify on official embassy website" without URL -> must PASS
  const explicitVerify = auditConsulateOrMissionObject(
    {
      city: 'Example City',
      officeType: 'EMBASSY',
      address: 'Verify on official embassy website',
      phone: 'Verify on official embassy website',
      verificationStatus: 'UNVERIFIED',
    },
    'test.explicitVerify'
  );
  assert.equal(explicitVerify.length, 0, `Unexpected issues: ${JSON.stringify(explicitVerify)}`);

  // Valid official HTTPS URL -> must PASS
  const validOfficial = auditConsulateOrMissionObject(
    {
      city: 'New Delhi (U.S. Embassy)',
      officeType: 'EMBASSY',
      address: 'Shantipath, Chanakyapuri, New Delhi - 110021',
      officialSourceUrl: 'https://in.usembassy.gov/visas/',
      verificationStatus: 'VERIFIED',
    },
    'test.validOfficial'
  );
  assert.equal(validOfficial.length, 0);

  // Helper sanity checks
  assert.equal(hasVerifyOnOfficialEmbassyNotice('Verify on official embassy website'), true);
  assert.equal(hasVerifyOnOfficialEmbassyNotice('Please verify on the official embassy website.'), true);
  assert.equal(hasVerifyOnOfficialEmbassyNotice('Diplomatic Enclave'), false);
  assert.equal(isValidOfficialMissionUrl('https://in.usembassy.gov/visas/'), true);
  assert.equal(isValidOfficialMissionUrl('http://in.usembassy.gov/visas/'), false);
  assert.equal(isValidOfficialMissionUrl('https://www.google.com/search?q=embassy'), false);
  assert.equal(isValidOfficialMissionUrl('https://www.google.com/maps/search/?api=1&query=Embassy'), false);
});

test('Embassy Audit [5/5]: Catches false VFS Global claims on U.S. embassy objects while allowing explicit VFS non-use notices', () => {
  const badUs = auditEmbassyDataObject({
    country: 'United States',
    officialWebsite: 'https://in.usembassy.gov/visas/',
    vfs: 'Submit US tourist visas through VFS Global India.',
    inIndia: [
      {
        city: 'New Delhi',
        officeType: 'EMBASSY',
        address: 'Shantipath, Chanakyapuri, New Delhi - 110021',
        officialSourceUrl: 'https://in.usembassy.gov/visas/',
      },
    ],
  });
  assert.ok(badUs.some((i) => i.code === 'INCORRECT_VAC_CLAIM'));

  const goodUs = auditEmbassyDataObject({
    country: 'United States',
    officialWebsite: 'https://in.usembassy.gov/visas/',
    vfs: 'USA does NOT use VFS Global for visa interviews.',
    inIndia: [
      {
        city: 'New Delhi',
        officeType: 'EMBASSY',
        address: 'Shantipath, Chanakyapuri, New Delhi - 110021',
        officialSourceUrl: 'https://in.usembassy.gov/visas/',
      },
    ],
  });
  assert.equal(goodUs.length, 0);
});
