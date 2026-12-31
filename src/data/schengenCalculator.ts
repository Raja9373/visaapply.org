import { SCHENGEN_29_MEMBER_CODES } from './passportHubs20.js';

export const SCHENGEN_CALC_ROUTE_PATH = '/tools/schengen-calculator';

export const SCHENGEN_CALC_TITLE =
  'Schengen 90/180-Day Calculator 2026 — Rolling Stay Counter | VisaApply';

export const SCHENGEN_CALC_DESCRIPTION =
  'Free Schengen 90/180-day rolling calculator. Enter past entry and exit dates to check days used, days remaining, overstay warnings, and your next legal entry date.';

export const SCHENGEN_CALC_CANONICAL_URL = `https://www.visaapply.org${SCHENGEN_CALC_ROUTE_PATH}`;

export const SCHENGEN_CALC_BREADCRUMB_NAME = 'Schengen 90/180-Day Calculator';

export const SCHENGEN_CALC_H1 =
  'Schengen 90/180-Day Calculator — Rolling Stay Counter (2026)';

export const SCHENGEN_CALC_QUICK_ANSWER =
  'The Schengen 90/180-day rule allows non-EU/EEA travelers to stay up to 90 days within any rolling 180-day period across the Schengen Area. Both your entry date and exit date count as full days, and overlapping trips never count twice. Always confirm final admission limits and passport stamps with official Schengen border authorities.';

export const SCHENGEN_CALC_FAQ_HEADING =
  'Frequently Asked Questions — Schengen 90/180-Day Rule';

export const SCHENGEN_CALC_FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: 'Are entry and exit days both counted toward the 90 days?',
    answer:
      'Yes. Under the Schengen Borders Code (Regulation (EU) 2016/399), both your calendar day of entry into the Schengen Area and your calendar day of exit count as full days toward your 90-day allowance—even if you arrive late at night or depart early in the morning.',
  },
  {
    question: 'How is the 180-day rolling window calculated (why it is not a calendar half-year)?',
    answer:
      'The 180-day period is backward-looking and shifts forward one day at a time. On any day you plan to be inside the Schengen Area, border officers count backward exactly 180 calendar days (inclusive of that day). Your total presence during those 180 days cannot exceed 90 days—it never resets on January 1 or July 1.',
  },
  {
    question: 'Does the Schengen 90/180 rule apply to ETIAS and visa-exempt travelers as well?',
    answer:
      'Yes. The 90/180-day short-stay limit applies equally to visa-exempt nationals (including travelers holding an ETIAS travel authorization once launched) and holders of short-stay Type C Schengen visas. Time spent across all 29 Schengen member states shares a single combined 90-day pool.',
  },
];

export const SCHENGEN_OFFICIAL_CALCULATOR_URL =
  'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/border-crossing/short-stay-calculator_en';

export const SCHENGEN_BORDERS_CODE_URL =
  'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0399';

export const SCHENGEN_AREA_COUNTRIES: ReadonlyArray<{ code: string; name: string }> = [
  { code: 'at', name: 'Austria' },
  { code: 'be', name: 'Belgium' },
  { code: 'bg', name: 'Bulgaria' },
  { code: 'hr', name: 'Croatia' },
  { code: 'cz', name: 'Czechia' },
  { code: 'dk', name: 'Denmark' },
  { code: 'ee', name: 'Estonia' },
  { code: 'fi', name: 'Finland' },
  { code: 'fr', name: 'France' },
  { code: 'de', name: 'Germany' },
  { code: 'gr', name: 'Greece' },
  { code: 'hu', name: 'Hungary' },
  { code: 'is', name: 'Iceland' },
  { code: 'it', name: 'Italy' },
  { code: 'lv', name: 'Latvia' },
  { code: 'li', name: 'Liechtenstein' },
  { code: 'lt', name: 'Lithuania' },
  { code: 'lu', name: 'Luxembourg' },
  { code: 'mt', name: 'Malta' },
  { code: 'nl', name: 'Netherlands' },
  { code: 'no', name: 'Norway' },
  { code: 'pl', name: 'Poland' },
  { code: 'pt', name: 'Portugal' },
  { code: 'ro', name: 'Romania' },
  { code: 'sk', name: 'Slovakia' },
  { code: 'si', name: 'Slovenia' },
  { code: 'es', name: 'Spain' },
  { code: 'se', name: 'Sweden' },
  { code: 'ch', name: 'Switzerland' },
].filter((c) => (SCHENGEN_29_MEMBER_CODES as readonly string[]).includes(c.code));

export interface SchengenTrip {
  id: string;
  entryDate: string; // YYYY-MM-DD
  exitDate: string; // YYYY-MM-DD
  label?: string;
}

export const SAMPLE_SCHENGEN_TRIPS: ReadonlyArray<SchengenTrip> = [
  { id: 'sample-1', entryDate: '2026-08-01', exitDate: '2026-08-30', label: 'France & Italy Summer' },
  { id: 'sample-2', entryDate: '2026-10-10', exitDate: '2026-11-08', label: 'Germany & Netherlands Autumn' },
  { id: 'sample-3', entryDate: '2026-12-01', exitDate: '2026-12-18', label: 'Switzerland Winter Trip' },
];

export interface SchengenTripBreakdown {
  id: string;
  label: string;
  entryDate: string;
  exitDate: string;
  totalDays: number;
  daysInWindow: number;
  isValid: boolean;
}

export type SchengenComplianceStatus = 'safe' | 'near_limit' | 'overstay';

export interface SchengenCalculationResult {
  referenceDate: string;
  windowStartDate: string;
  windowEndDate: string;
  daysUsed: number;
  daysRemaining: number;
  overstayDays: number;
  status: SchengenComplianceStatus;
  canEnterOnReferenceDate: boolean;
  maxContinuousStayDays: number;
  nextEarliestLegalEntryDate: string;
  tripBreakdowns: SchengenTripBreakdown[];
}

const MS_PER_UTC_DAY = 86_400_000;

/**
 * Parses YYYY-MM-DD strictly into an integer UTC day index so DST shifts never skew counts by ±1 day.
 */
export function parseIsoToUtcDay(isoDate: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((isoDate || '').trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return Math.floor(ms / MS_PER_UTC_DAY);
}

export function utcDayToIso(dayIndex: number): string {
  return new Date(dayIndex * MS_PER_UTC_DAY).toISOString().slice(0, 10);
}

export function getTodayUtcIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function countOccupiedInRollingWindow(occupiedDays: Set<number>, endDay: number): number {
  const startDay = endDay - 179; // 180 calendar days inclusive
  let count = 0;
  for (let d = startDay; d <= endDay; d++) {
    if (occupiedDays.has(d)) count++;
  }
  return count;
}

/**
 * Pure UTC Schengen 90/180-day rolling calculation engine.
 * Counts entry and exit dates inclusively and deduplicates overlapping/adjacent stays.
 */
export function calculateSchengen90_180(
  trips: ReadonlyArray<SchengenTrip>,
  referenceDateIso: string
): SchengenCalculationResult {
  const refDay = parseIsoToUtcDay(referenceDateIso) ?? Math.floor(Date.now() / MS_PER_UTC_DAY);
  const normalizedRefIso = utcDayToIso(refDay);
  const windowStartDay = refDay - 179;
  const windowStartDate = utcDayToIso(windowStartDay);

  const occupiedDays = new Set<number>();
  const tripBreakdowns: SchengenTripBreakdown[] = [];

  for (const trip of trips) {
    const start = parseIsoToUtcDay(trip.entryDate);
    const end = parseIsoToUtcDay(trip.exitDate);
    if (start === null || end === null || start > end) {
      tripBreakdowns.push({
        id: trip.id,
        label: trip.label?.trim() || 'Trip',
        entryDate: trip.entryDate,
        exitDate: trip.exitDate,
        totalDays: 0,
        daysInWindow: 0,
        isValid: false,
      });
      continue;
    }

    const totalDays = end - start + 1;
    let daysInWindow = 0;
    for (let d = start; d <= end; d++) {
      occupiedDays.add(d);
      if (d >= windowStartDay && d <= refDay) {
        daysInWindow++;
      }
    }

    tripBreakdowns.push({
      id: trip.id,
      label: trip.label?.trim() || 'Trip',
      entryDate: trip.entryDate,
      exitDate: trip.exitDate,
      totalDays,
      daysInWindow,
      isValid: true,
    });
  }

  const daysUsed = countOccupiedInRollingWindow(occupiedDays, refDay);
  const daysRemaining = Math.max(0, 90 - daysUsed);
  const overstayDays = Math.max(0, daysUsed - 90);

  // Check how many consecutive days are legally allowed starting on refDay (inclusive)
  function computeMaxStayFromDay(startDay: number): number {
    const sim = new Set(occupiedDays);
    let stay = 0;
    for (let offset = 0; offset < 90; offset++) {
      const candidateDay = startDay + offset;
      sim.add(candidateDay);
      if (countOccupiedInRollingWindow(sim, candidateDay) > 90) {
        return stay;
      }
      stay++;
    }
    return stay;
  }

  const maxContinuousStayDays = computeMaxStayFromDay(refDay);
  const canEnterOnReferenceDate = maxContinuousStayDays > 0;

  let nextLegalDay = refDay;
  if (!canEnterOnReferenceDate) {
    for (let offset = 1; offset <= 366; offset++) {
      if (computeMaxStayFromDay(refDay + offset) > 0) {
        nextLegalDay = refDay + offset;
        break;
      }
    }
  }

  let status: SchengenComplianceStatus = 'safe';
  if (daysUsed > 90 || !canEnterOnReferenceDate) {
    status = 'overstay';
  } else if (daysRemaining <= 15) {
    status = 'near_limit';
  }

  return {
    referenceDate: normalizedRefIso,
    windowStartDate,
    windowEndDate: normalizedRefIso,
    daysUsed,
    daysRemaining,
    overstayDays,
    status,
    canEnterOnReferenceDate,
    maxContinuousStayDays,
    nextEarliestLegalEntryDate: utcDayToIso(nextLegalDay),
    tripBreakdowns,
  };
}
