/**
 * Phase 9.31.3 — Centralized U.S. Visa Synthetic Record Quarantine &
 * Nationality-Specific Eligibility Safeguards.
 *
 * Design principles:
 * 1. Zero-dependency on heavy legacy databases (safe to import from light/entry bundles).
 * 2. Strict provenance separation between:
 *    - A. CANONICAL_VERIFIED_PROGRAM (strictly the 7 verified programs in data/programs/us.json)
 *    - B. OFFICIAL_SUBCLASS_INFORMATION (real INA statutory classifications in legacy files, unverified as canonical)
 *    - C. UNVERIFIED_RECORD (legacy records lacking canonical verification)
 *    - D. SYNTHETIC_OR_TEMPLATE_RECORD (187 generated US-GEN-15..201 template fillers — quarantined)
 *    - E. UNKNOWN (unmapped records or incomplete provenance)
 * 3. Strict 3-layer eligibility distinction:
 *    - Program existence under U.S. law
 *    - Nationality-specific statutory eligibility (ONLY filtered where explicit U.S. statutory evidence exists)
 *    - Individual applicant eligibility (always requires individual assessment; never guaranteed)
 */

import { CANONICAL_VERIFIED_SSR_PROGRAMS } from '../data/canonicalSsrCatalog.js';

export type UsRecordClassification =
  | 'CANONICAL_VERIFIED_PROGRAM'
  | 'OFFICIAL_SUBCLASS_INFORMATION'
  | 'UNVERIFIED_RECORD'
  | 'SYNTHETIC_OR_TEMPLATE_RECORD'
  | 'UNKNOWN';

export type UsProgramExistenceStatus =
  | 'CANONICAL_VERIFIED'
  | 'OFFICIAL_SUBCLASS_UNVERIFIED'
  | 'SYNTHETIC_QUARANTINED'
  | 'UNKNOWN';

export type UsNationalityEligibilityStatus =
  | 'ELIGIBLE_BY_STATUTE'
  | 'INELIGIBLE_BY_STATUTE'
  | 'RESTRICTED_TREATY_OR_DESIGNATED_LIST'
  | 'UNKNOWN';

export type UsIndividualEligibilityStatus = 'REQUIRES_INDIVIDUAL_ASSESSMENT';

export type UsRecordProvenance =
  | 'CANONICAL_STATIC_CATALOG'
  | 'LEGACY_UNVERIFIED_SUBCLASS'
  | 'LEGACY_SPECIAL_AUDIT'
  | 'LEGACY_SYNTHETIC_TEMPLATE'
  | 'CURATED_BILATERAL_OVERRIDE'
  | 'UNKNOWN';

export interface UsVisaLikeRecord {
  id?: string;
  programId?: string;
  officialCode?: string;
  code?: string;
  name?: string;
  programName?: string;
  category?: string;
  categoryCode?: string;
  toCountry?: string;
  fromCountry?: string;
  record_type?: string;
  isSynthetic?: boolean;
  quarantined?: boolean;
  recordClassification?: UsRecordClassification;
  provenance?: UsRecordProvenance;
  isCanonicalVerifiedProgram?: boolean;
  verificationStatus?: string;
  officialLink?: string;
  officialUrl?: string;
}

export interface UsVisaRecordAuditInfo {
  classification: UsRecordClassification;
  programExistence: UsProgramExistenceStatus;
  isSynthetic: boolean;
  quarantined: boolean;
  isCanonicalVerifiedProgram: boolean;
  provenance: UsRecordProvenance;
  reason: string;
}

export interface UsNationalityEligibilityEvaluation {
  programExistence: UsProgramExistenceStatus;
  classification: UsRecordClassification;
  nationalityIso: string | null;
  nationalityEligibility: UsNationalityEligibilityStatus;
  individualApplicantEligibility: UsIndividualEligibilityStatus;
  includeInPublicCorridorDisplay: boolean;
  statutoryRuleId: string | null;
  basisNote: string;
}

export interface FilterUsVisasOptions {
  nationalityIso?: string | null;
  includeUnverifiedSubclasses?: boolean;
}

const CANONICAL_US_ENTRIES = Object.values(CANONICAL_VERIFIED_SSR_PROGRAMS).filter(
  (entry) => entry.code.toLowerCase() === 'us'
);

/**
 * Exact set of the 7 canonical verified U.S. program IDs from data/programs/us.json
 * (normalized lowercase for safe comparison).
 */
export const CANONICAL_US_VERIFIED_PROGRAM_IDS: ReadonlySet<string> = new Set(
  CANONICAL_US_ENTRIES.map((entry) => entry.id.toLowerCase())
);

export const CANONICAL_US_VERIFIED_PROGRAM_LIST: ReadonlyArray<{
  id: string;
  name: string;
  category: string;
  url: string;
  officialUrl: string;
}> = CANONICAL_US_ENTRIES.map((entry) => ({
  id: entry.id,
  name: entry.name,
  category: entry.category,
  url: entry.url,
  officialUrl: entry.officialUrl,
}));

export const CANONICAL_US_VERIFIED_PROGRAM_COUNT: number = CANONICAL_US_ENTRIES.length;

/**
 * Returns the exact canonical verified U.S. program count (7) from static catalog metadata.
 */
export function getPublicUsVerifiedProgramCount(): number {
  return CANONICAL_US_VERIFIED_PROGRAM_COUNT;
}

/**
 * Known non-synthetic legacy U.S. record IDs from src/data/usa201Visas.ts (14),
 * US_ADDITIONAL_77_VISAS (77), and src/data/specialVisasAudit.ts (3).
 */
const LEGACY_SPECIAL_AUDIT_US_IDS: ReadonlySet<string> = new Set([
  'us-j1-swt',
  'us-h2a',
  'us-h2b',
]);

const CURATED_AE_TO_US_IDS: ReadonlySet<string> = new Set([
  'ae-to-us-tourist-b1b2-uae',
  'ae-to-us-student-f1-uae',
  'ae-to-us-work-h1b-uae',
]);

const SYNTHETIC_ID_REGEX = /^us-gen-\d+$/i;
const SYNTHETIC_NAME_REGEX = /\bUS Visa Type \d+\b|\bVisa Type \d+\s+10Y\b/i;

function normalizeIso(raw: string | null | undefined): string | null {
  const clean = String(raw || '').trim().toLowerCase();
  if (!clean || clean === 'all' || clean === 'global' || clean === 'unknown') return null;
  if (clean === 'uk') return 'gb';
  if (!/^[a-z]{2}$/.test(clean)) return null;
  return clean;
}

/**
 * Deterministic detector for synthetic/generated U.S. template filler records
 * (specifically the 187 generated US-GEN-15..201 entries in usa201Visas.ts).
 */
export function isSyntheticUsVisaRecord(record: UsVisaLikeRecord | null | undefined): boolean {
  if (!record || typeof record !== 'object') return false;
  if (record.isSynthetic === true || record.quarantined === true) return true;
  if (record.recordClassification === 'SYNTHETIC_OR_TEMPLATE_RECORD') return true;
  if (String(record.record_type || '').toUpperCase() === 'SYNTHETIC_QUARANTINED') return true;

  const id = String(record.id || record.programId || '').trim();
  const officialCode = String(record.officialCode || record.code || '').trim();
  const name = String(record.name || record.programName || '').trim();

  if (SYNTHETIC_ID_REGEX.test(id) || SYNTHETIC_ID_REGEX.test(officialCode)) {
    return true;
  }
  if (SYNTHETIC_NAME_REGEX.test(name)) {
    return true;
  }
  return false;
}

/**
 * Classifies any U.S. visa/immigration record into one of the 5 strict governance categories.
 */
export function classifyUsVisaRecord(
  record: UsVisaLikeRecord | null | undefined,
  options?: { fromCanonicalCatalog?: boolean }
): UsVisaRecordAuditInfo {
  if (!record || typeof record !== 'object') {
    return {
      classification: 'UNKNOWN',
      programExistence: 'UNKNOWN',
      isSynthetic: false,
      quarantined: false,
      isCanonicalVerifiedProgram: false,
      provenance: 'UNKNOWN',
      reason: 'Missing or invalid record object.',
    };
  }

  if (isSyntheticUsVisaRecord(record)) {
    return {
      classification: 'SYNTHETIC_OR_TEMPLATE_RECORD',
      programExistence: 'SYNTHETIC_QUARANTINED',
      isSynthetic: true,
      quarantined: true,
      isCanonicalVerifiedProgram: false,
      provenance: 'LEGACY_SYNTHETIC_TEMPLATE',
      reason: 'Synthetic/template filler record (US-GEN-*) quarantined from public verified displays.',
    };
  }

  const idLower = String(record.id || record.programId || '').trim().toLowerCase();
  const isCanonicalExplicit =
    options?.fromCanonicalCatalog === true ||
    record.provenance === 'CANONICAL_STATIC_CATALOG' ||
    record.isCanonicalVerifiedProgram === true;

  if (isCanonicalExplicit && CANONICAL_US_VERIFIED_PROGRAM_IDS.has(idLower)) {
    return {
      classification: 'CANONICAL_VERIFIED_PROGRAM',
      programExistence: 'CANONICAL_VERIFIED',
      isSynthetic: false,
      quarantined: false,
      isCanonicalVerifiedProgram: true,
      provenance: 'CANONICAL_STATIC_CATALOG',
      reason: 'Verified against canonical static catalog data/programs/us.json with official HTTPS .gov sources.',
    };
  }

  if (CURATED_AE_TO_US_IDS.has(idLower)) {
    return {
      classification: 'OFFICIAL_SUBCLASS_INFORMATION',
      programExistence: 'OFFICIAL_SUBCLASS_UNVERIFIED',
      isSynthetic: false,
      quarantined: false,
      isCanonicalVerifiedProgram: false,
      provenance: 'CURATED_BILATERAL_OVERRIDE',
      reason: 'Curated bilateral ae-to-us consular subclass summary.',
    };
  }

  if (LEGACY_SPECIAL_AUDIT_US_IDS.has(idLower)) {
    return {
      classification: 'OFFICIAL_SUBCLASS_INFORMATION',
      programExistence: 'OFFICIAL_SUBCLASS_UNVERIFIED',
      isSynthetic: false,
      quarantined: false,
      isCanonicalVerifiedProgram: false,
      provenance: 'LEGACY_SPECIAL_AUDIT',
      reason: 'Recognized INA classification from legacy specialVisasAudit; not part of canonical 7 verified U.S. programs.',
    };
  }

  // Legacy hand-authored entries in usa201Visas.ts or US_ADDITIONAL_77_VISAS
  const officialCode = String(record.officialCode || record.code || '').trim();
  const name = String(record.name || record.programName || '').trim();

  if (
    record.recordClassification === 'OFFICIAL_SUBCLASS_INFORMATION' ||
    officialCode.length > 0
  ) {
    // Note: Legacy us-TOU-001 in usa201Visas.ts contains unverified legacy copy/fields and
    // must NOT be treated as the canonical verified data/programs/us.json record unless loaded from canonical catalog.
    return {
      classification: 'OFFICIAL_SUBCLASS_INFORMATION',
      programExistence: 'OFFICIAL_SUBCLASS_UNVERIFIED',
      isSynthetic: false,
      quarantined: false,
      isCanonicalVerifiedProgram: false,
      provenance: 'LEGACY_UNVERIFIED_SUBCLASS',
      reason:
        'Legacy INA subclass information; not canonically verified in data/programs/us.json and subject to statutory nationality and individual eligibility checks.',
    };
  }

  if (idLower.length > 0 || name.length > 0) {
    return {
      classification: 'UNVERIFIED_RECORD',
      programExistence: 'UNKNOWN',
      isSynthetic: false,
      quarantined: false,
      isCanonicalVerifiedProgram: false,
      provenance: 'LEGACY_UNVERIFIED_SUBCLASS',
      reason:
        'Unverified U.S. record lacking canonical verification and statutory INA subclass code.',
    };
  }

  return {
    classification: 'UNKNOWN',
    programExistence: 'UNKNOWN',
    isSynthetic: false,
    quarantined: false,
    isCanonicalVerifiedProgram: false,
    provenance: 'UNKNOWN',
    reason: 'Record provenance could not be verified.',
  };
}

interface StatutoryNationalityRule {
  ruleId: string;
  match: (idLower: string, codeUpper: string, nameLower: string) => boolean;
  /** Exact exhaustive set of eligible citizenship ISO codes (for single/bilateral statutory classes like TN-1, E-3, H-1B1, F-3). */
  exactEligibleNationalities?: ReadonlySet<string>;
  /** Explicitly confirmed statutorily ineligible citizenship ISO codes for treaty/designated-list programs (never guessed). */
  explicitlyExcludedNationalities?: ReadonlySet<string>;
  /** True when eligibility depends on a DHS/DOS designated list or treaty (e.g. VWP, E-1/E-2, H-2A/H-2B). */
  isDesignatedListOrTreaty?: boolean;
  eligibleNote?: string;
  excludedNote: string;
  unknownNote: string;
}

/**
 * Strictly statutory U.S. INA / federal regulation nationality restriction rules.
 * Only indisputable statutory restrictions are encoded here; all other cases default to UNKNOWN.
 */
const US_STATUTORY_NATIONALITY_RULES: ReadonlyArray<StatutoryNationalityRule> = [
  {
    ruleId: 'INA_USMCA_TN1_CANADA_ONLY',
    match: (id, code, name) =>
      id === 'in-to-us-work-tn1-canada' || code === 'TN-1' || /\btn-1\b/i.test(name),
    exactEligibleNationalities: new Set(['ca']),
    eligibleNote: 'TN-1 USMCA classification is statutorily designated for Canadian citizens (subject to individual profession and admissibility rules).',
    excludedNote: 'TN-1 (USMCA) is statutorily limited to Canadian citizens; applicants of other nationalities are ineligible for TN-1.',
    unknownNote: 'TN-1 (USMCA) is statutorily restricted to Canadian citizens; applicant nationality is required to evaluate eligibility.',
  },
  {
    ruleId: 'INA_USMCA_TN2_MEXICO_ONLY',
    match: (id, code, name) =>
      id === 'in-to-us-work-tn2-mexico' || code === 'TN-2' || /\btn-2\b/i.test(name),
    exactEligibleNationalities: new Set(['mx']),
    eligibleNote: 'TN-2 USMCA classification is statutorily designated for Mexican citizens (subject to individual profession and admissibility rules).',
    excludedNote: 'TN-2 (USMCA) is statutorily limited to Mexican citizens; applicants of other nationalities are ineligible for TN-2.',
    unknownNote: 'TN-2 (USMCA) is statutorily restricted to Mexican citizens; applicant nationality is required to evaluate eligibility.',
  },
  {
    ruleId: 'INA_E3_AUSTRALIA_ONLY',
    match: (id, code, name) =>
      id === 'in-to-us-work-e3r-return' ||
      code === 'E-3' ||
      code === 'E-3R' ||
      (/\be-3r?\b/i.test(name) && !/\be-3d\b/i.test(name)),
    exactEligibleNationalities: new Set(['au']),
    eligibleNote: 'E-3 / E-3R specialty occupation classification under INA § 101(a)(15)(E)(iii) is statutorily designated for Australian nationals (subject to individual qualification).',
    excludedNote: 'E-3 / E-3R principal status under INA § 101(a)(15)(E)(iii) is statutorily restricted to Australian nationals; other nationalities are ineligible as principals.',
    unknownNote: 'E-3 / E-3R principal status is statutorily restricted to Australian nationals; applicant nationality is required.',
  },
  {
    ruleId: 'INA_H1B1_CHILE_ONLY',
    match: (id, code, name) =>
      id === 'in-to-us-work-h1b1-chile' ||
      code === 'H-1B1 CHILE' ||
      (/\bh-1b1\b/i.test(name) && /chile/i.test(name)),
    exactEligibleNationalities: new Set(['cl']),
    eligibleNote: 'H-1B1 Chile under the U.S.-Chile Free Trade Agreement is statutorily designated for Chilean citizens (subject to individual qualification).',
    excludedNote: 'H-1B1 Chile (U.S.-Chile FTA) is statutorily limited to Chilean nationals; applicants of other nationalities are ineligible.',
    unknownNote: 'H-1B1 Chile is statutorily restricted to Chilean nationals; applicant nationality is required.',
  },
  {
    ruleId: 'INA_H1B1_SINGAPORE_ONLY',
    match: (id, code, name) =>
      id === 'in-to-us-work-h1b1-sg' ||
      code === 'H-1B1 SINGAPORE' ||
      (/\bh-1b1\b/i.test(name) && /singapore/i.test(name)),
    exactEligibleNationalities: new Set(['sg']),
    eligibleNote: 'H-1B1 Singapore under the U.S.-Singapore Free Trade Agreement is statutorily designated for Singaporean citizens (subject to individual qualification).',
    excludedNote: 'H-1B1 Singapore (U.S.-Singapore FTA) is statutorily limited to Singaporean nationals; applicants of other nationalities are ineligible.',
    unknownNote: 'H-1B1 Singapore is statutorily restricted to Singaporean nationals; applicant nationality is required.',
  },
  {
    ruleId: 'INA_F3_M3_BORDER_COMMUTER_CA_MX_ONLY',
    match: (id, code, name) =>
      id === 'in-to-us-student-f3-commuter' ||
      id === 'in-to-us-student-m3-commuter' ||
      code === 'F-3' ||
      code === 'M-3' ||
      /\b(?:f-3|m-3)\b/i.test(name),
    exactEligibleNationalities: new Set(['ca', 'mx']),
    eligibleNote: 'F-3/M-3 border commuter student status under INA § 101(a)(15)(F)(iii)/(M)(iii) applies to Canadian and Mexican nationals residing in Canada or Mexico.',
    excludedNote: 'F-3 and M-3 border commuter student classifications are statutorily limited to Canadian and Mexican nationals residing in Canada or Mexico.',
    unknownNote: 'F-3/M-3 border commuter classifications are statutorily limited to Canadian and Mexican nationals; applicant nationality is required.',
  },
  {
    ruleId: 'INA_217_VISA_WAIVER_PROGRAM_ESTA',
    match: (id, code, name) =>
      id === 'us-tou-002' ||
      id === 'in-to-us-tourist-wb-vwp' ||
      id === 'in-to-us-tourist-wt-vwp' ||
      code === 'US-TOU-002' ||
      code === 'WB' ||
      code === 'WT' ||
      /\besta\b|\bvisa waiver\b/i.test(name),
    isDesignatedListOrTreaty: true,
    explicitlyExcludedNationalities: new Set(['in']),
    excludedNote:
      'ESTA / Visa Waiver Program (WB/WT) under INA § 217 is restricted to DHS-designated VWP partner countries. India is not a VWP partner country; Indian ordinary passport holders are ineligible for ESTA/VWP and must verify consular visa requirements (e.g., B1/B2).',
    unknownNote:
      'ESTA / Visa Waiver Program (WB/WT) is restricted to DHS-designated VWP countries; confirm passport nationality against the official DHS VWP country list (esta.cbp.dhs.gov).',
  },
  {
    ruleId: 'CFR_GUAM_CNMI_VWP',
    match: (id, code, name) =>
      id === 'in-to-us-tourist-gb-guam' || code === 'GB-CNMI' || /guam-cnmi/i.test(name),
    isDesignatedListOrTreaty: true,
    explicitlyExcludedNationalities: new Set(['in']),
    excludedNote:
      'Guam-CNMI Visa Waiver Program (8 CFR § 212.1(q)) is limited to DHS-designated countries/territories. India is not a designated Guam-CNMI VWP country.',
    unknownNote:
      'Guam-CNMI Visa Waiver Program is limited to DHS-designated nationalities; confirm current list on DHS/CBP.',
  },
  {
    ruleId: 'INA_E1_E2_TREATY_COUNTRIES',
    match: (id, code, name) =>
      id === 'us-biz-002' ||
      id === 'in-to-us-business-e1-exec' ||
      id === 'in-to-us-business-e2-essential' ||
      code === 'US-BIZ-002' ||
      code === 'E-1 EXECUTIVE' ||
      code === 'E-2 ESSENTIAL' ||
      /\be-?1\b.*treaty|\be-?2\b.*(?:treaty|investor)/i.test(name),
    isDesignatedListOrTreaty: true,
    explicitlyExcludedNationalities: new Set(['in']),
    excludedNote:
      'E-1 Treaty Trader and E-2 Treaty Investor classifications (INA § 101(a)(15)(E)(i)-(ii)) require nationality of a country maintaining a qualifying Treaty of Commerce and Navigation with the United States. India does not have an E-1/E-2 treaty with the United States.',
    unknownNote:
      'E-1/E-2 status requires citizenship of a U.S. treaty country listed on travel.state.gov; verify current U.S. Department of State Treaty Countries list.',
  },
  {
    ruleId: 'NATO_SOFA_MEMBER_STATES',
    match: (id, code, name) =>
      /^in-to-us-work-nato\d+$/i.test(id) || /^NATO-\d+$/i.test(code) || /\bnato-\d+\b/i.test(name),
    isDesignatedListOrTreaty: true,
    explicitlyExcludedNationalities: new Set(['in']),
    excludedNote:
      'NATO-1 through NATO-6 classifications apply to NATO member state representatives, forces, and mission staff. India is not a NATO member state.',
    unknownNote:
      'NATO classifications apply to NATO member state representatives and official mission personnel; confirm official status via DOS.',
  },
  {
    ruleId: 'DHS_H2A_H2B_DESIGNATED_COUNTRIES',
    match: (id, code, name) =>
      id === 'us-h2a' ||
      id === 'us-h2b' ||
      code === 'H-2A' ||
      code === 'H-2B' ||
      /\bh-2[ab]\b/i.test(name),
    isDesignatedListOrTreaty: true,
    excludedNote: 'H-2A/H-2B eligibility depends on the annual DHS Federal Register designated country list.',
    unknownNote:
      'H-2A/H-2B eligibility depends on the current annual DHS Federal Register list of eligible countries (and national-interest exceptions); confirm directly on USCIS.gov.',
  },
];

/**
 * Evaluates a U.S. visa/immigration record cleanly across all 3 required dimensions:
 * 1. Program existence under U.S. law / catalog
 * 2. Nationality-specific statutory eligibility (strictly evidence-based, defaults to UNKNOWN)
 * 3. Individual applicant eligibility (always REQUIRES_INDIVIDUAL_ASSESSMENT)
 */
export function evaluateUsProgramEligibilityForNationality(
  record: UsVisaLikeRecord | null | undefined,
  nationalityIsoRaw?: string | null,
  options?: { fromCanonicalCatalog?: boolean }
): UsNationalityEligibilityEvaluation {
  const audit = classifyUsVisaRecord(record, options);
  const nationalityIso = normalizeIso(nationalityIsoRaw);

  if (audit.isSynthetic || audit.quarantined || audit.classification === 'SYNTHETIC_OR_TEMPLATE_RECORD') {
    return {
      programExistence: 'SYNTHETIC_QUARANTINED',
      classification: 'SYNTHETIC_OR_TEMPLATE_RECORD',
      nationalityIso,
      nationalityEligibility: 'UNKNOWN',
      individualApplicantEligibility: 'REQUIRES_INDIVIDUAL_ASSESSMENT',
      includeInPublicCorridorDisplay: false,
      statutoryRuleId: 'SYNTHETIC_QUARANTINE',
      basisNote: audit.reason,
    };
  }

  const idLower = String(record?.id || record?.programId || '').trim().toLowerCase();
  const codeUpper = String(record?.officialCode || record?.code || '').trim().toUpperCase();
  const nameLower = String(record?.name || record?.programName || '').trim().toLowerCase();

  // Derivative classifications (E-3D, TD): dependent nationality is NOT restricted to the principal's treaty country (9 FAM 402.9-8 / 402.17-6).
  if (
    idLower === 'in-to-us-family-e3d-dep' ||
    idLower === 'in-to-us-family-td-dep' ||
    codeUpper === 'E-3D' ||
    codeUpper === 'TD'
  ) {
    return {
      programExistence: audit.programExistence,
      classification: audit.classification,
      nationalityIso,
      nationalityEligibility: 'UNKNOWN',
      individualApplicantEligibility: 'REQUIRES_INDIVIDUAL_ASSESSMENT',
      includeInPublicCorridorDisplay: true,
      statutoryRuleId: 'DERIVATIVE_PRINCIPAL_RELATIONSHIP_REQUIRED',
      basisNote:
        'Derivative dependent status (E-3D/TD) depends on a qualifying family relationship to an eligible E-3 (Australian) or TN (Canadian/Mexican) principal, not solely the dependent’s own citizenship; confirm on travel.state.gov.',
    };
  }

  for (const rule of US_STATUTORY_NATIONALITY_RULES) {
    if (!rule.match(idLower, codeUpper, nameLower)) continue;

    if (rule.exactEligibleNationalities) {
      if (!nationalityIso) {
        return {
          programExistence: audit.programExistence,
          classification: audit.classification,
          nationalityIso: null,
          nationalityEligibility: 'RESTRICTED_TREATY_OR_DESIGNATED_LIST',
          individualApplicantEligibility: 'REQUIRES_INDIVIDUAL_ASSESSMENT',
          includeInPublicCorridorDisplay: true,
          statutoryRuleId: rule.ruleId,
          basisNote: rule.unknownNote,
        };
      }
      if (rule.exactEligibleNationalities.has(nationalityIso)) {
        return {
          programExistence: audit.programExistence,
          classification: audit.classification,
          nationalityIso,
          nationalityEligibility: 'ELIGIBLE_BY_STATUTE',
          individualApplicantEligibility: 'REQUIRES_INDIVIDUAL_ASSESSMENT',
          includeInPublicCorridorDisplay: true,
          statutoryRuleId: rule.ruleId,
          basisNote: rule.eligibleNote || rule.unknownNote,
        };
      }
      return {
        programExistence: audit.programExistence,
        classification: audit.classification,
        nationalityIso,
        nationalityEligibility: 'INELIGIBLE_BY_STATUTE',
        individualApplicantEligibility: 'REQUIRES_INDIVIDUAL_ASSESSMENT',
        includeInPublicCorridorDisplay: false,
        statutoryRuleId: rule.ruleId,
        basisNote: rule.excludedNote,
      };
    }

    if (rule.isDesignatedListOrTreaty) {
      if (nationalityIso && rule.explicitlyExcludedNationalities?.has(nationalityIso)) {
        return {
          programExistence: audit.programExistence,
          classification: audit.classification,
          nationalityIso,
          nationalityEligibility: 'INELIGIBLE_BY_STATUTE',
          individualApplicantEligibility: 'REQUIRES_INDIVIDUAL_ASSESSMENT',
          includeInPublicCorridorDisplay: false,
          statutoryRuleId: rule.ruleId,
          basisNote: rule.excludedNote,
        };
      }
      return {
        programExistence: audit.programExistence,
        classification: audit.classification,
        nationalityIso,
        nationalityEligibility: 'RESTRICTED_TREATY_OR_DESIGNATED_LIST',
        individualApplicantEligibility: 'REQUIRES_INDIVIDUAL_ASSESSMENT',
        includeInPublicCorridorDisplay: true,
        statutoryRuleId: rule.ruleId,
        basisNote: rule.unknownNote,
      };
    }
  }

  // General U.S. program without a nationality-exclusive statutory bar in static evidence:
  // Program existence is known, but bilateral/nationality-specific & individual eligibility remain UNKNOWN / REQUIRES_INDIVIDUAL_ASSESSMENT.
  return {
    programExistence: audit.programExistence,
    classification: audit.classification,
    nationalityIso,
    nationalityEligibility: 'UNKNOWN',
    individualApplicantEligibility: 'REQUIRES_INDIVIDUAL_ASSESSMENT',
    includeInPublicCorridorDisplay: true,
    statutoryRuleId: null,
    basisNote:
      'General U.S. immigration classification; nationality-specific reciprocity, travel restrictions, Visa Bulletin cutoffs, and individual admissibility must be verified on official USCIS/DOS portals.',
  };
}

/**
 * Centralized public-display filter for U.S. visa records.
 * - ALWAYS excludes all synthetic/quarantined US-GEN-* records.
 * - Excludes statutorily ineligible programs for the specified nationality when backed by explicit statutory rules.
 * - Optionally restricts strictly to canonical verified U.S. programs when `includeUnverifiedSubclasses === false`.
 */
export function filterUsVisasForPublicDisplay<T extends UsVisaLikeRecord>(
  records: ReadonlyArray<T>,
  options: FilterUsVisasOptions = {}
): Array<
  T & {
    isSynthetic: false;
    quarantined: false;
    recordClassification: UsRecordClassification;
    provenance: UsRecordProvenance;
    isCanonicalVerifiedProgram: boolean;
    nationalityEligibility: UsNationalityEligibilityStatus;
    individualApplicantEligibility: UsIndividualEligibilityStatus;
    eligibilityBasisNote: string;
  }
> {
  const { nationalityIso = null, includeUnverifiedSubclasses = true } = options;
  const output: Array<
    T & {
      isSynthetic: false;
      quarantined: false;
      recordClassification: UsRecordClassification;
      provenance: UsRecordProvenance;
      isCanonicalVerifiedProgram: boolean;
      nationalityEligibility: UsNationalityEligibilityStatus;
      individualApplicantEligibility: UsIndividualEligibilityStatus;
      eligibilityBasisNote: string;
    }
  > = [];

  for (const item of records) {
    if (!item || typeof item !== 'object') continue;
    const audit = classifyUsVisaRecord(item);
    if (audit.isSynthetic || audit.quarantined) continue;
    if (!includeUnverifiedSubclasses && !audit.isCanonicalVerifiedProgram) continue;

    const evalResult = evaluateUsProgramEligibilityForNationality(item, nationalityIso);
    if (!evalResult.includeInPublicCorridorDisplay) continue;

    output.push({
      ...item,
      isSynthetic: false,
      quarantined: false,
      recordClassification: audit.classification,
      provenance: audit.provenance,
      isCanonicalVerifiedProgram: audit.isCanonicalVerifiedProgram,
      nationalityEligibility: evalResult.nationalityEligibility,
      individualApplicantEligibility: evalResult.individualApplicantEligibility,
      eligibilityBasisNote: evalResult.basisNote,
    });
  }

  return output;
}
