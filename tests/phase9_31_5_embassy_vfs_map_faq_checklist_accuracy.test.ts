/**
 * Phase 9.31.5 Regression Suite:
 * Embassy, Consulate, VFS/VAC, Map Links, FAQ & Visa Checklist Accuracy Remediation
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  EMBASSY_ADDRESSES,
  getEmbassyInfo,
  getMissionTypeLabel,
  isVerifiedHttpsMapUrl,
  isRealPhoneContact,
  isRealEmailContact,
} from '../src/data/embassyAddresses';
import {
  UNIVERSAL_EMBASSY_DB,
  getEmbassyContacts,
} from '../src/data/universalEmbassyDatabase';
import { getTop20CountryFAQs } from '../src/components/CountryPAAFaqSection';
import { getDestinationChecklistSpec } from '../src/pages/tools/DocumentChecklistPage';
import { computeRuleBasedEligibility } from '../src/api/aiEligibility';
import { generateChatbotReply } from '../src/components/VisaChatbot';
import { get20InterviewQuestions } from '../src/components/InterviewPrepFull';
import { CANONICAL_US_VERIFIED_PROGRAM_COUNT } from '../src/utils/usVisaQuarantine';
import { isCanonicalVerifiedBilateralRoute } from '../src/data/canonicalSsrCatalog';
import { OFFICIAL_SOURCE_REGISTRY_249 } from '../src/data/officialSourceRegistry';

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('Phase 9.31.5 [1/8]: Unverified corridors emit honest UNVERIFIED embassy state with zero synthetic phone, email, or map URLs', () => {
  const unverifiedCases: Array<[string, string]> = [
    ['FR', 'BR'],
    ['ZZ', 'IN'],
    ['BR', 'IN'],
    ['UG', 'IN'],
  ];

  for (const [toCode, fromCode] of unverifiedCases) {
    const info = getEmbassyInfo(toCode, fromCode);
    assert.equal(info.verificationStatus, 'UNVERIFIED', `Expected UNVERIFIED for ${fromCode}->${toCode}`);
    assert.equal(info.lastVerifiedDate, null, `Expected null lastVerifiedDate for ${fromCode}->${toCode}`);
    assert.ok(info.inIndia.length > 0);
    for (const m of info.inIndia) {
      assert.equal(m.verificationStatus, 'UNVERIFIED');
      assert.equal(m.address, 'Please verify on the official embassy website.');
      assert.equal(isRealPhoneContact(m.phone), false, `Unexpected phone on unverified route: ${m.phone}`);
      assert.equal(isRealEmailContact(m.email), false, `Unexpected email on unverified route: ${m.email}`);
      assert.equal(m.map, undefined, `Unverified route must omit map link: ${m.map}`);
    }
    if (info.officialWebsite) {
      assert.ok(!info.officialWebsite.includes('google.com/search'), `Google search fallback leaked: ${info.officialWebsite}`);
    }
    assert.notEqual(info.vacInfo?.authorizationStatus, 'VERIFIED_AUTHORIZED');
    assert.ok(!String(info.vfs || '').toLowerCase().includes('shivaji stadium'), 'Must not output blanket Shivaji Stadium VFS placeholder');
  }

  const unverifiedUniversal = getEmbassyContacts('DE', 'JP');
  assert.equal(unverifiedUniversal.length, 1);
  assert.equal(unverifiedUniversal[0].verificationStatus, 'UNVERIFIED');
  assert.equal(unverifiedUniversal[0].lastVerifiedDate, null);
  assert.equal(unverifiedUniversal[0].address, 'Please verify on the official embassy website.');
  assert.equal(unverifiedUniversal[0].map, undefined);
  assert.ok(!JSON.stringify(unverifiedUniversal).includes('+1-800-EMBASSY-INFO'));
  assert.ok(!JSON.stringify(unverifiedUniversal).includes('official-government-portal.gov'));
  assert.ok(!JSON.stringify(unverifiedUniversal).includes('vfs-global-partner.com'));
});

test('Phase 9.31.5 [2/8]: U.S. embassy/consulate records clarify USA does NOT use VFS Global, use official portals, and correct Hyderabad Nanakramguda', () => {
  const usIn = getEmbassyInfo('US', 'IN');
  assert.equal(usIn.verificationStatus, 'VERIFIED');
  assert.ok(String(usIn.officialWebsite).includes('in.usembassy.gov'));
  assert.ok(String(usIn.vfs).includes('does NOT use VFS Global'));
  assert.ok(String(usIn.vfs).includes('usvisascheduling.com'));
  assert.equal(usIn.vacInfo?.authorizationStatus, 'NOT_APPLICABLE_DIRECT_PORTAL');
  assert.ok(!JSON.stringify(usIn).includes('ustraveldocs.com'), 'Stale ustraveldocs.com reference must be removed');
  assert.ok(!JSON.stringify(usIn).includes('022-6786-6000'), 'Outdated helpline must be removed');

  const hydInIndia = usIn.inIndia.find((m) => m.city.includes('Hyderabad'));
  assert.ok(hydInIndia, 'Hyderabad U.S. Consulate General must exist');
  assert.ok(hydInIndia.address.includes('Nanakramguda'), 'Hyderabad address must reflect Nanakramguda Financial District');
  assert.equal(hydInIndia.officeType, 'CONSULATE_GENERAL');

  const hydUniversal = UNIVERSAL_EMBASSY_DB.IN.US.find((m) => m.city.includes('Hyderabad'));
  assert.ok(hydUniversal?.address.includes('Nanakramguda'));
  assert.ok(!JSON.stringify(UNIVERSAL_EMBASSY_DB).includes('ustraveldocs.com'));

  const usAe = getEmbassyInfo('US', 'AE');
  assert.ok(String(usAe.vfs).includes('does NOT use VFS Global'));
  assert.ok(String(usAe.vacInfo?.officialUrl).includes('ais.usvisa-info.com/en-ae'));
});

test('Phase 9.31.5 [3/8]: All map URLs across embassy datasets pass strict isVerifiedHttpsMapUrl() and unverified missions omit maps', () => {
  for (const [key, data] of Object.entries(EMBASSY_ADDRESSES)) {
    for (const mission of data.inIndia) {
      assert.ok(mission.officeType, `Mission ${key} (${mission.city}) must define officeType`);
      assert.ok(getMissionTypeLabel(mission.officeType).length > 0);
      if (mission.map !== undefined) {
        assert.equal(
          isVerifiedHttpsMapUrl(mission.map),
          true,
          `Invalid map link in EMBASSY_ADDRESSES[${key}] (${mission.city}): ${mission.map}`
        );
      }
      if (mission.verificationStatus === 'UNVERIFIED') {
        assert.equal(mission.map, undefined, `Unverified branch ${key} (${mission.city}) must omit map`);
      }
    }
  }

  for (const [fromCode, destinations] of Object.entries(UNIVERSAL_EMBASSY_DB)) {
    for (const [toCode, missions] of Object.entries(destinations)) {
      for (const mission of missions) {
        assert.ok(mission.officeType, `UNIVERSAL_EMBASSY_DB[${fromCode}][${toCode}] (${mission.city}) missing officeType`);
        if (mission.map !== undefined) {
          assert.equal(
            isVerifiedHttpsMapUrl(mission.map),
            true,
            `Invalid map link in UNIVERSAL_EMBASSY_DB[${fromCode}][${toCode}]: ${mission.map}`
          );
        }
        if (mission.verificationStatus === 'UNVERIFIED') {
          assert.equal(mission.map, undefined);
        }
      }
    }
  }

  // Validator rejects non-HTTPS, plain text labels, and non-Google-Maps URLs
  assert.equal(isVerifiedHttpsMapUrl('Chanakyapuri Map'), false);
  assert.equal(isVerifiedHttpsMapUrl('http://maps.google.com/?q=Delhi'), false);
  assert.equal(isVerifiedHttpsMapUrl('https://evil.example.com/maps?q=Delhi'), false);
  assert.equal(
    isVerifiedHttpsMapUrl('https://www.google.com/maps/search/?api=1&query=U.S.%20Embassy%20New%20Delhi'),
    true
  );
});

test('Phase 9.31.5 [4/8]: UI components strictly gate map, phone, email, and VAC claims and avoid window.alert', () => {
  const embassyFinderSrc = readSrc('src/components/EmbassyFinder.tsx');
  assert.ok(embassyFinderSrc.includes('isVerifiedHttpsMapUrl'));
  assert.ok(embassyFinderSrc.includes('isRealPhoneContact'));
  assert.ok(embassyFinderSrc.includes('isRealEmailContact'));
  assert.ok(embassyFinderSrc.includes('getMissionTypeLabel'));

  const appSrc = readSrc('src/App.tsx');
  assert.ok(appSrc.includes('isVerifiedHttpsMapUrl'));
  assert.ok(appSrc.includes('isRealPhoneContact'));
  assert.ok(appSrc.includes('isRealEmailContact'));
  assert.ok(appSrc.includes('getMissionTypeLabel'));
  assert.ok(!appSrc.includes('Zero-Rejection Checklist'));
  assert.ok(!appSrc.includes('60% higher refusal risk'));

  const trackingSrc = readSrc('src/pages/VisaTrackingPage.tsx');
  assert.ok(!trackingSrc.includes('10–15 Calendar Days'));
  assert.ok(!trackingSrc.includes('24–72 Hours'));
  assert.ok(!trackingSrc.includes('CGI Federal / VFS Passport Desk'));
  assert.ok(trackingSrc.includes('U.S. visas do NOT use VFS Global'));

  const slotAlertSrc = readSrc('src/pages/EmbassySlotAlertPage.tsx');
  assert.ok(!slotAlertSrc.includes('Main Embassy / VFS Hub'));

  const noAlertFiles = [
    'src/components/EmailSubscribeBox.tsx',
    'src/pages/DummyTicketPage.tsx',
    'src/pages/VisaRejectionAppealPage.tsx',
    'src/pages/CoverLetterGeneratorPage.tsx',
  ];
  for (const rel of noAlertFiles) {
    const src = readSrc(rel);
    assert.ok(!/\balert\s*\(/.test(src), `window.alert found in ${rel}`);
  }
});

test('Phase 9.31.5 [5/8]: CountryPAAFaqSection, DummyTicketPage, and TravelInsuranceComparePage remove false universal visa myths', () => {
  const usFaqs = getTop20CountryFAQs('United States', 'US', 'India', 'IN');
  const usJoined = JSON.stringify(usFaqs);
  assert.ok(usJoined.includes('does NOT use VFS Global'));
  assert.ok(usJoined.includes('NOT to purchase non-refundable tickets'));
  assert.ok(!usJoined.includes('open 60-90 days in advance'));
  assert.ok(!usJoined.includes('100% legal, accepted by embassies worldwide'));
  assert.ok(!usJoined.includes('certified 6-month bank statement is mandatory for almost all'));

  const schengenFaqs = getTop20CountryFAQs('France', 'FR', 'India', 'IN');
  const frJoined = JSON.stringify(schengenFaqs);
  assert.ok(frJoined.includes('€30,000'));

  const dummySrc = readSrc('src/pages/DummyTicketPage.tsx');
  assert.ok(!dummySrc.includes('OFFICIAL FLIGHT & HOTEL RESERVATION (FREE SAMPLE)'));
  assert.ok(!dummySrc.includes('VA-7X89Q2 (VERIFIED)'));
  assert.ok(!dummySrc.includes('Valid for 7 to 14 days'));
  assert.ok(dummySrc.includes('SAMPLE-FORMAT-ONLY'));

  const insuranceSrc = readSrc('src/pages/TravelInsuranceComparePage.tsx');
  assert.ok(!insuranceSrc.includes('VFS & EMBASSY APPROVED PLANS'));
  assert.ok(insuranceSrc.includes('EU Visa Code Art. 15'));
});

test('Phase 9.31.5 [6/8]: DocumentChecklistPage classifies items accurately across destinations & VisaChatbot/Eligibility/InterviewPrep distinguish US vs Schengen', () => {
  const usTourist = getDestinationChecklistSpec('US', 'Tourist');
  assert.ok(usTourist.officialSourceUrl.includes('travel.state.gov'));
  assert.ok(usTourist.disclaimer.includes('change without notice'));
  const usFlights = usTourist.items.find((i) => i.title.toLowerCase().includes('flight') || i.title.toLowerCase().includes('hotel'));
  assert.ok(usFlights, 'US checklist should explicitly explain flight/hotel status');
  assert.equal(usFlights.requirementStatus, 'RECOMMENDED_NON_MANDATORY');
  const usInsurance = usTourist.items.find((i) => i.title.toLowerCase().includes('insurance'));
  assert.ok(usInsurance);
  assert.equal(usInsurance.requirementStatus, 'RECOMMENDED_NON_MANDATORY');
  const usDs160 = usTourist.items.find((i) => i.title.includes('DS-160'));
  assert.equal(usDs160?.requirementStatus, 'REQUIRED_VERIFIED');

  const euTourist = getDestinationChecklistSpec('EU', 'Tourist');
  assert.ok(euTourist.officialSourceUrl.includes('europa.eu'));
  const euInsurance = euTourist.items.find((i) => i.title.toLowerCase().includes('insurance'));
  assert.ok(euInsurance);
  assert.equal(euInsurance.requirementStatus, 'REQUIRED_VERIFIED');

  const usElig = computeRuleBasedEligibility({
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
  const usEligDocs = usElig.documentsNeeded.join(' | ');
  assert.ok(usEligDocs.includes('[Officially Required]'));
  assert.ok(usEligDocs.includes('[Recommended / Not Mandatory'));
  assert.ok(!usEligDocs.includes('Verifiable Return Flight Reservation & Hotel Booking'));

  const euElig = computeRuleBasedEligibility({
    fromCountry: 'India',
    toCountry: 'France',
    toCode: 'fr',
    visaType: 'Tourist',
    duration: '15 Days',
    passportValidity: 'Passport Validity 6+ Months',
    monthlyIncome: 'Rs 60k-1L',
    bankBalance: 'Rs 3L-5L',
    travelHistory: '1-2 Countries',
    jobType: 'Salaried',
  });
  assert.ok(euElig.documentsNeeded.join(' | ').includes('€30,000'));

  const usQuestions = get20InterviewQuestions('us', 'United States');
  const q5 = usQuestions.find((q) => q.number === 5);
  assert.ok(q5 && !q5.idealAnswer.includes('printed hotel confirmation voucher'));

  const botUsEmbassy = generateChatbotReply('USA embassy in Delhi', null);
  assert.ok(JSON.stringify(botUsEmbassy).includes('does NOT use VFS Global'));
});

test('Phase 9.31.5 [7/8]: Legacy blogGenerator, anyToAnyMatrix, and usa201Visas do not emit false universal balance/booking claims', () => {
  const usBlog = buildBlogCheck('us');
  assert.ok(usBlog.includes('U.S. B1/B2 rules do not require prepaid flight or hotel bookings'));

  const matrixSrc = readSrc('src/data/anyToAnyMatrix.ts');
  const lightSrc = readSrc('src/data/anyToAnyLight.ts');
  assert.ok(!matrixSrc.includes('showing 35,000+ AED balance'));
  assert.ok(!lightSrc.includes('showing 35,000+ AED balance'));

  const usa201Src = readSrc('src/data/usa201Visas.ts');
  assert.ok(!usa201Src.includes('ustraveldocs.com'));
  assert.ok(!usa201Src.includes('USD 200/day = Bank 6M'));
});

function buildBlogCheck(code: string): string {
  const src = readSrc('src/data/blogGenerator.ts');
  assert.ok(src.includes('U.S. B1/B2 rules do not require prepaid flight or hotel bookings'));
  return src;
}

test('Phase 9.31.5 [8/8]: Preserves Phase 9.31.2, 9.31.3 & 9.31.4 invariants (7 U.S. programs, 3 bilateral corridors, 249 source registry)', () => {
  assert.equal(CANONICAL_US_VERIFIED_PROGRAM_COUNT, 7);
  assert.equal(isCanonicalVerifiedBilateralRoute('ae', 'us'), true);
  assert.equal(isCanonicalVerifiedBilateralRoute('us', 'in'), true);
  assert.equal(isCanonicalVerifiedBilateralRoute('us', 'ae'), true);
  assert.equal(isCanonicalVerifiedBilateralRoute('in', 'us'), false);

  const registryKeys = Object.keys(OFFICIAL_SOURCE_REGISTRY_249);
  assert.equal(registryKeys.length, 249);
  assert.equal(OFFICIAL_SOURCE_REGISTRY_249.AQ.sourceAccessStatus, 'AWAITING_OFFICIAL_SOURCE_VERIFICATION');
  assert.equal(OFFICIAL_SOURCE_REGISTRY_249.AQ.primaryGovUrl, '');
});
