/**
 * Phase 9.31.5 — Embassy & Consulate Hardcoded Placeholder & Official Source Audit Utility
 *
 * Audits any embassy/consulate object or dataset to verify:
 * 1. Zero hardcoded placeholders (fabricated phone numbers, synthetic emails,
 *    Google Search redirect links, plain-text maps, generic VFS/hub fillers, TBD/N/A).
 * 2. Every embassy/consulate object EITHER points to a valid official HTTPS site
 *    OR explicitly displays "Verify on official embassy website" /
 *    "Please verify on the official embassy website."
 * 3. Unverified missions omit map links and unconfirmed contact data.
 */

import {
  EMBASSY_ADDRESSES,
  getEmbassyInfo,
  isRealEmailContact,
  isRealPhoneContact,
  isVerifiedHttpsMapUrl,
  type ConsulateInfo,
  type EmbassyData,
} from '../data/embassyAddresses';
import {
  UNIVERSAL_EMBASSY_DB,
  getEmbassyContacts,
  type EmbassyOffice,
} from '../data/universalEmbassyDatabase';

export type EmbassyAuditSeverity = 'ERROR' | 'WARNING';

export type EmbassyAuditCode =
  | 'PLACEHOLDER_PHONE'
  | 'PLACEHOLDER_EMAIL'
  | 'PLACEHOLDER_ADDRESS'
  | 'PLACEHOLDER_WEBSITE'
  | 'INVALID_OR_UNSAFE_URL'
  | 'MISSING_OFFICIAL_SITE_OR_VERIFY_NOTICE'
  | 'INVALID_MAP_URL'
  | 'UNVERIFIED_HAS_MAP_OR_CONTACT'
  | 'INCORRECT_VAC_CLAIM'
  | 'MISSING_OFFICE_TYPE';

export interface EmbassyAuditIssue {
  path: string;
  field: string;
  severity: EmbassyAuditSeverity;
  code: EmbassyAuditCode;
  message: string;
  value?: string;
}

export interface EmbassyAuditResult {
  passed: boolean;
  totalObjectsChecked: number;
  totalMissionsChecked: number;
  errorCount: number;
  warningCount: number;
  issues: EmbassyAuditIssue[];
}

export const VERIFY_OFFICIAL_EMBASSY_PHRASE = 'Verify on official embassy website';

const SYNTHETIC_OR_FORBIDDEN_URL_PATTERNS: ReadonlyArray<{ pattern: RegExp; reason: string }> = [
  { pattern: /google\.[a-z.]+\/search/i, reason: 'Google Search redirect fallback instead of official portal' },
  { pattern: /bing\.com\/search/i, reason: 'Search engine URL instead of official portal' },
  { pattern: /duckduckgo\.com/i, reason: 'Search engine URL instead of official portal' },
  { pattern: /search\.yahoo\.com/i, reason: 'Search engine URL instead of official portal' },
  { pattern: /official-government-portal\.gov/i, reason: 'Synthetic placeholder domain (official-government-portal.gov)' },
  { pattern: /official-visa-portal\.org/i, reason: 'Synthetic placeholder domain (official-visa-portal.org)' },
  { pattern: /vfs-global-partner\.com/i, reason: 'Synthetic placeholder domain (vfs-global-partner.com)' },
  { pattern: /ustraveldocs\.com/i, reason: 'Deprecated/stale portal domain (ustraveldocs.com)' },
  { pattern: /uaeembassy-newdelhi\.com/i, reason: 'Unverified/synthetic domain (uaeembassy-newdelhi.com)' },
  { pattern: /example\.(com|org|net)\b/i, reason: 'Example placeholder domain' },
  { pattern: /\b(localhost|127\.0\.0\.1)\b/i, reason: 'Localhost URL' },
];

const PLACEHOLDER_PHONE_PATTERNS: ReadonlyArray<{ pattern: RegExp; reason: string }> = [
  { pattern: /\+1-800-EMBASSY-INFO/i, reason: 'Synthetic helpline placeholder (+1-800-EMBASSY-INFO)' },
  { pattern: /\+91-11-2688-0000/i, reason: 'Synthetic generic phone placeholder (+91-11-2688-0000)' },
  { pattern: /022-6786-60\d{2}/i, reason: 'Sequential/outdated placeholder phone (022-6786-60xx)' },
  { pattern: /\+91-11-2419-0000/i, reason: 'Zeroed phone placeholder (+91-11-2419-0000)' },
  { pattern: /\+91-22-6650-0000/i, reason: 'Zeroed phone placeholder (+91-22-6650-0000)' },
  { pattern: /\b123[-.\s]?456[-.\s]?7890\b/, reason: 'Dummy phone sequence (123-456-7890)' },
  { pattern: /\b000[-.\s]?000[-.\s]?0000\b/, reason: 'Zeroed dummy phone (000-000-0000)' },
];

const PLACEHOLDER_EMAIL_PATTERNS: ReadonlyArray<{ pattern: RegExp; reason: string }> = [
  { pattern: /consular\.[a-z]{2}@mfa\.[a-z]{2}\.gov/i, reason: 'Templated MFA email pattern' },
  { pattern: /visa\.delhi@mfa\.[a-z]{2}\.gov/i, reason: 'Templated visa.delhi MFA email pattern' },
  { pattern: /@(?:official-visa-portal\.org|vfs-global-partner\.com|ustraveldocs\.com|uaeembassy-newdelhi\.com|example\.(?:com|org|net))/i, reason: 'Placeholder or deprecated email domain' },
  { pattern: /\b(placeholder|dummy|noreply-test)@/i, reason: 'Placeholder email local-part' },
];

const PLACEHOLDER_TEXT_PATTERNS: ReadonlyArray<{ pattern: RegExp; code: EmbassyAuditCode; reason: string }> = [
  { pattern: /Main Embassy\s*\/\s*VFS Hub/i, code: 'PLACEHOLDER_ADDRESS', reason: 'Generic "Main Embassy / VFS Hub" placeholder' },
  { pattern: /CGI Federal\s*\/\s*VFS Passport Desk/i, code: 'PLACEHOLDER_ADDRESS', reason: 'Inaccurate "CGI Federal / VFS Passport Desk" label' },
  { pattern: /Check official diplomatic mission directory/i, code: 'PLACEHOLDER_ADDRESS', reason: 'Legacy vague fallback without explicit official website verify notice' },
  { pattern: /See official mission directory/i, code: 'PLACEHOLDER_ADDRESS', reason: 'Legacy vague contact fallback without explicit official website verify notice' },
  { pattern: /\b123\s+Main\s+St(?:reet)?\b/i, code: 'PLACEHOLDER_ADDRESS', reason: 'Dummy street address (123 Main Street)' },
  { pattern: /^\s*(?:TBD|TBA|N\/A|NONE|UNKNOWN|COMING\s+SOON|PLACEHOLDER|\.\.\.|-+)\s*$/i, code: 'PLACEHOLDER_ADDRESS', reason: 'Generic empty/TBD placeholder value' },
  { pattern: /\bShivaji Stadium\b/i, code: 'PLACEHOLDER_ADDRESS', reason: 'Blanket Shivaji Stadium VFS placeholder' },
];

/**
 * Returns true if the text explicitly instructs the user to verify on the official embassy/mission website.
 */
export function hasVerifyOnOfficialEmbassyNotice(value?: string | null): boolean {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return (
    /\b(?:please\s+)?verify\b.*\bon\s+(?:the\s+)?official\s+(?:embassy|mission|government)\s+(?:website|portal)\b/i.test(trimmed) ||
    /\bverify\s+on\s+official\s+embassy\s+website\b/i.test(trimmed)
  );
}

/**
 * Validates that a URL points to a real, non-placeholder HTTPS official website (never Google Search,
 * never synthetic domains, never http://, and never a Google Maps directions/search link).
 */
export function isValidOfficialMissionUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!/^https:\/\//i.test(trimmed)) return false;

  for (const { pattern } of SYNTHETIC_OR_FORBIDDEN_URL_PATTERNS) {
    if (pattern.test(trimmed)) return false;
  }

  // A Google Maps link is a location link, not an official embassy website.
  if (isVerifiedHttpsMapUrl(trimmed)) return false;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (!host || !host.includes('.')) return false;
    if (host.includes('placeholder') || host.includes('dummy')) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Scans an arbitrary text value from an embassy/consulate field for known hardcoded placeholders.
 */
export function detectHardcodedEmbassyPlaceholders(
  value: string,
  fieldName = 'value'
): Array<{ code: EmbassyAuditCode; reason: string }> {
  const findings: Array<{ code: EmbassyAuditCode; reason: string }> = [];
  if (!value || typeof value !== 'string') return findings;

  for (const { pattern, reason } of SYNTHETIC_OR_FORBIDDEN_URL_PATTERNS) {
    if (pattern.test(value)) {
      findings.push({
        code: fieldName.toLowerCase().includes('email') ? 'PLACEHOLDER_EMAIL' : 'PLACEHOLDER_WEBSITE',
        reason,
      });
    }
  }

  for (const { pattern, reason } of PLACEHOLDER_PHONE_PATTERNS) {
    if (pattern.test(value)) {
      findings.push({ code: 'PLACEHOLDER_PHONE', reason });
    }
  }

  for (const { pattern, reason } of PLACEHOLDER_EMAIL_PATTERNS) {
    if (pattern.test(value)) {
      findings.push({ code: 'PLACEHOLDER_EMAIL', reason });
    }
  }

  for (const { pattern, code, reason } of PLACEHOLDER_TEXT_PATTERNS) {
    if (pattern.test(value)) {
      const adjustedCode: EmbassyAuditCode =
        fieldName.toLowerCase().includes('phone')
          ? 'PLACEHOLDER_PHONE'
          : fieldName.toLowerCase().includes('email')
          ? 'PLACEHOLDER_EMAIL'
          : code;
      findings.push({ code: adjustedCode, reason });
    }
  }

  return findings;
}

function scanFieldsForPlaceholders(
  obj: Record<string, any>,
  objectPath: string,
  fields: string[]
): EmbassyAuditIssue[] {
  const issues: EmbassyAuditIssue[] = [];
  for (const field of fields) {
    const val = obj[field];
    if (typeof val !== 'string' || !val.trim()) continue;
    const hits = detectHardcodedEmbassyPlaceholders(val, field);
    for (const hit of hits) {
      issues.push({
        path: objectPath,
        field,
        severity: 'ERROR',
        code: hit.code,
        message: `${hit.reason} found in "${field}"`,
        value: val,
      });
    }
  }
  return issues;
}

/**
 * Audits an individual mission/consulate object (`ConsulateInfo` or `EmbassyOffice` or custom shape).
 */
export function auditConsulateOrMissionObject(
  mission: Partial<ConsulateInfo | EmbassyOffice> & Record<string, any>,
  objectPath = 'mission',
  parentOfficialUrls: Array<string | undefined | null> = []
): EmbassyAuditIssue[] {
  const issues: EmbassyAuditIssue[] = [];

  issues.push(
    ...scanFieldsForPlaceholders(mission, objectPath, [
      'city',
      'address',
      'phone',
      'email',
      'timings',
      'website',
      'officialWebsite',
      'officialSourceUrl',
      'jurisdiction',
      'visaServicesScope',
      'note',
    ])
  );

  // Check URL validity for any URL fields on the mission object
  for (const urlField of ['website', 'officialWebsite', 'officialSourceUrl'] as const) {
    const rawUrl = mission[urlField];
    if (typeof rawUrl === 'string' && rawUrl.trim()) {
      if (!isValidOfficialMissionUrl(rawUrl) && !hasVerifyOnOfficialEmbassyNotice(rawUrl)) {
        issues.push({
          path: objectPath,
          field: urlField,
          severity: 'ERROR',
          code: 'INVALID_OR_UNSAFE_URL',
          message: `Mission "${urlField}" must be a valid official https:// site (non-placeholder, non-search URL)`,
          value: rawUrl,
        });
      }
    }
  }

  // Validate Google Maps link if present
  if (typeof mission.map === 'string' && mission.map.trim()) {
    if (!isVerifiedHttpsMapUrl(mission.map)) {
      issues.push({
        path: objectPath,
        field: 'map',
        severity: 'ERROR',
        code: 'INVALID_MAP_URL',
        message: 'Mission "map" must be a valid https:// Google Maps URL (never plain text or http://)',
        value: mission.map,
      });
    }
  }

  // Unverified mission safety checks
  if (mission.verificationStatus === 'UNVERIFIED') {
    if (mission.map !== undefined && mission.map !== null && String(mission.map).trim() !== '') {
      issues.push({
        path: objectPath,
        field: 'map',
        severity: 'ERROR',
        code: 'UNVERIFIED_HAS_MAP_OR_CONTACT',
        message: 'Unverified missions must omit map links rather than guessing coordinates',
        value: String(mission.map),
      });
    }
    if (typeof mission.phone === 'string' && isRealPhoneContact(mission.phone)) {
      issues.push({
        path: objectPath,
        field: 'phone',
        severity: 'ERROR',
        code: 'UNVERIFIED_HAS_MAP_OR_CONTACT',
        message: 'Unverified mission should not display an unconfirmed phone number',
        value: mission.phone,
      });
    }
    if (typeof mission.email === 'string' && isRealEmailContact(mission.email)) {
      issues.push({
        path: objectPath,
        field: 'email',
        severity: 'ERROR',
        code: 'UNVERIFIED_HAS_MAP_OR_CONTACT',
        message: 'Unverified mission should not display an unconfirmed email address',
        value: mission.email,
      });
    }
  }

  // Core Phase 9.31.5 rule: MUST either point to a valid official site OR explicitly display "Verify on official embassy website"
  const candidateUrls = [
    mission.officialSourceUrl,
    mission.officialWebsite,
    mission.website,
    ...parentOfficialUrls,
  ];
  const hasValidOfficialSite = candidateUrls.some((u) => isValidOfficialMissionUrl(u));
  const hasVerifyNotice = [
    mission.address,
    mission.phone,
    mission.timings,
    mission.website,
    mission.officialWebsite,
    mission.note,
  ].some((val) => typeof val === 'string' && hasVerifyOnOfficialEmbassyNotice(val));

  if (!hasValidOfficialSite && !hasVerifyNotice) {
    issues.push({
      path: objectPath,
      field: 'officialSourceUrl',
      severity: 'ERROR',
      code: 'MISSING_OFFICIAL_SITE_OR_VERIFY_NOTICE',
      message: `Mission must either point to a valid official https:// website or explicitly display "${VERIFY_OFFICIAL_EMBASSY_PHRASE}"`,
    });
  }

  if (!mission.officeType) {
    issues.push({
      path: objectPath,
      field: 'officeType',
      severity: 'WARNING',
      code: 'MISSING_OFFICE_TYPE',
      message: 'Mission should specify an explicit officeType (EMBASSY, HIGH_COMMISSION, CONSULATE_GENERAL, VAC, etc.)',
    });
  }

  return issues;
}

/**
 * Audits a top-level embassy record (`EmbassyData` or generic embassy object with missions/inIndia/offices).
 */
export function auditEmbassyDataObject(
  embassy: Partial<EmbassyData> & Record<string, any>,
  objectPath = 'embassy'
): EmbassyAuditIssue[] {
  const issues: EmbassyAuditIssue[] = [];

  issues.push(
    ...scanFieldsForPlaceholders(embassy, objectPath, [
      'country',
      'officialWebsite',
      'officialSourceName',
      'officialSourceUrl',
      'vfs',
    ])
  );

  if (embassy.vacInfo && typeof embassy.vacInfo === 'object') {
    issues.push(
      ...scanFieldsForPlaceholders(embassy.vacInfo, `${objectPath}.vacInfo`, [
        'providerName',
        'officialUrl',
        'categoriesCovered',
        'note',
      ])
    );
    if (
      typeof embassy.vacInfo.officialUrl === 'string' &&
      embassy.vacInfo.officialUrl.trim() &&
      !isValidOfficialMissionUrl(embassy.vacInfo.officialUrl)
    ) {
      issues.push({
        path: `${objectPath}.vacInfo`,
        field: 'officialUrl',
        severity: 'ERROR',
        code: 'INVALID_OR_UNSAFE_URL',
        message: 'vacInfo.officialUrl must be a valid official https:// URL',
        value: embassy.vacInfo.officialUrl,
      });
    }
  }

  for (const urlField of ['officialWebsite', 'officialSourceUrl'] as const) {
    const rawUrl = embassy[urlField];
    if (typeof rawUrl === 'string' && rawUrl.trim()) {
      if (!isValidOfficialMissionUrl(rawUrl) && !hasVerifyOnOfficialEmbassyNotice(rawUrl)) {
        issues.push({
          path: objectPath,
          field: urlField,
          severity: 'ERROR',
          code: 'INVALID_OR_UNSAFE_URL',
          message: `Embassy "${urlField}" must be a valid official https:// URL`,
          value: rawUrl,
        });
      }
    }
  }

  // Guard against false VFS Global attribution for United States records
  const countryLower = String(embassy.country || '').toLowerCase();
  if (countryLower === 'united states' || countryLower === 'usa' || countryLower === 'us') {
    const vfsText = `${embassy.vfs || ''} ${embassy.vacInfo?.providerName || ''} ${embassy.vacInfo?.note || ''}`;
    if (
      /vfs\s*global/i.test(vfsText) &&
      !/\b(?:does\s+not\s+use|not\s+processed\s+through|not\s+use)\s+vfs\s*global\b/i.test(vfsText)
    ) {
      issues.push({
        path: objectPath,
        field: 'vfs',
        severity: 'ERROR',
        code: 'INCORRECT_VAC_CLAIM',
        message: 'U.S. embassy entries must never claim VFS Global handles U.S. visas',
        value: vfsText.trim(),
      });
    }
  }

  const missions: Array<Record<string, any>> = Array.isArray(embassy.inIndia)
    ? embassy.inIndia
    : Array.isArray(embassy.missions)
    ? embassy.missions
    : Array.isArray(embassy.offices)
    ? embassy.offices
    : [];

  const parentUrls = [embassy.officialSourceUrl, embassy.officialWebsite];
  const hasTopOfficialSite = parentUrls.some((u) => isValidOfficialMissionUrl(u));
  const hasTopVerifyNotice =
    hasVerifyOnOfficialEmbassyNotice(embassy.vfs) ||
    hasVerifyOnOfficialEmbassyNotice(embassy.vacInfo?.note) ||
    missions.some(
      (m) =>
        hasVerifyOnOfficialEmbassyNotice(m?.address) ||
        hasVerifyOnOfficialEmbassyNotice(m?.phone) ||
        hasVerifyOnOfficialEmbassyNotice(m?.timings)
    );

  if (!hasTopOfficialSite && !hasTopVerifyNotice) {
    issues.push({
      path: objectPath,
      field: 'officialWebsite',
      severity: 'ERROR',
      code: 'MISSING_OFFICIAL_SITE_OR_VERIFY_NOTICE',
      message: `Embassy object must either point to a valid official site or explicitly display "${VERIFY_OFFICIAL_EMBASSY_PHRASE}"`,
    });
  }

  missions.forEach((m, idx) => {
    issues.push(
      ...auditConsulateOrMissionObject(
        m,
        `${objectPath}.missions[${idx}](${m?.city || 'unknown'})`,
        parentUrls
      )
    );
  });

  return issues;
}

/**
 * Runs a full repository embassy & consulate audit across:
 * - Static `EMBASSY_ADDRESSES`
 * - `UNIVERSAL_EMBASSY_DB`
 * - Dynamic `getEmbassyInfo(to, from)` and `getEmbassyContacts(from, to)` samples
 *   spanning verified, partially verified, and unverified corridors.
 */
export function auditAllEmbassyDatasets(): EmbassyAuditResult {
  const issues: EmbassyAuditIssue[] = [];
  let totalObjectsChecked = 0;
  let totalMissionsChecked = 0;

  // 1. Static India -> Destination directory (EMBASSY_ADDRESSES)
  for (const [countryCode, embassy] of Object.entries(EMBASSY_ADDRESSES)) {
    totalObjectsChecked += 1;
    totalMissionsChecked += embassy.inIndia.length;
    issues.push(...auditEmbassyDataObject(embassy, `EMBASSY_ADDRESSES.${countryCode}`));
  }

  // 2. Universal From -> To mission registry (UNIVERSAL_EMBASSY_DB)
  for (const [fromCode, destMap] of Object.entries(UNIVERSAL_EMBASSY_DB)) {
    for (const [toCode, missions] of Object.entries(destMap)) {
      totalObjectsChecked += 1;
      totalMissionsChecked += missions.length;
      missions.forEach((m, idx) => {
        issues.push(
          ...auditConsulateOrMissionObject(
            m,
            `UNIVERSAL_EMBASSY_DB.${fromCode}.${toCode}[${idx}](${m.city})`
          )
        );
      });
    }
  }

  // 3. Runtime lookup pairs (verified bilateral + unverified + missing sovereign portal e.g. UG)
  const runtimeInfoPairs: Array<[string, string]> = [
    ['US', 'IN'],
    ['US', 'AE'],
    ['IN', 'US'],
    ['US', 'JP'],
    ['FR', 'BR'],
    ['UG', 'IN'],
    ['ZZ', 'IN'],
    ['GB', 'IN'],
    ['CA', 'IN'],
    ['AU', 'IN'],
    ['DE', 'IN'],
    ['SG', 'IN'],
    ['JP', 'IN'],
    ['AE', 'IN'],
  ];

  for (const [toCode, fromCode] of runtimeInfoPairs) {
    const info = getEmbassyInfo(toCode, fromCode);
    totalObjectsChecked += 1;
    totalMissionsChecked += info.inIndia.length;
    issues.push(...auditEmbassyDataObject(info, `getEmbassyInfo(${toCode},${fromCode})`));
  }

  const universalLookupPairs: Array<[string, string]> = [
    ['IN', 'US'],
    ['IN', 'JP'],
    ['JP', 'US'],
    ['DE', 'JP'],
    ['BR', 'UG'],
  ];
  for (const [fromCode, toCode] of universalLookupPairs) {
    const offices = getEmbassyContacts(fromCode, toCode);
    totalObjectsChecked += 1;
    totalMissionsChecked += offices.length;
    offices.forEach((off, idx) => {
      issues.push(
        ...auditConsulateOrMissionObject(
          off,
          `getEmbassyContacts(${fromCode},${toCode})[${idx}]`
        )
      );
    });
  }

  const errorCount = issues.filter((i) => i.severity === 'ERROR').length;
  const warningCount = issues.filter((i) => i.severity === 'WARNING').length;

  return {
    passed: errorCount === 0,
    totalObjectsChecked,
    totalMissionsChecked,
    errorCount,
    warningCount,
    issues,
  };
}
