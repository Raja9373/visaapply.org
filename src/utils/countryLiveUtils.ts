import { getCountryMeta } from '../data/countryMetaData';
import { getEmbassyInfo } from '../data/embassyAddresses';

const weatherCache = new Map<string, { temp: string; emoji: string; desc: string; isLive: boolean }>();
const currencyPairCache = new Map<string, { rate: number; timestamp: string }>();
const ratesByBaseCache = new Map<string, { rates: Record<string, number>; timestamp: string }>();
const ratesFetchPromises = new Map<string, Promise<Record<string, number> | null>>();
const liveTimeCache = new Map<string, { minuteBucket: number; result: { time: string; diffFromIST: string } }>();

export const STATIC_FX_REFERENCE_DATE = '2026-01-15';

// Indicative offline reference table relative to 1 USD (never presented as live market rates)
const OFFLINE_USD_REFERENCE_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  CAD: 1.35,
  AUD: 1.52,
  INR: 83.2,
  AED: 3.67,
  SGD: 1.34,
  JPY: 148.0,
  CHF: 0.88,
  NZD: 1.64,
};

export function getLiveLocalTime(timeZone: string): { time: string; diffFromIST: string } {
  const tzKey = timeZone || 'UTC';
  const minuteBucket = Math.floor(Date.now() / 60000);
  const cached = liveTimeCache.get(tzKey);
  if (cached && cached.minuteBucket === minuteBucket) {
    return cached.result;
  }
  try {
    const now = new Date();
    const localTime = now.toLocaleTimeString('en-IN', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    const localDay = now.toLocaleDateString('en-IN', {
      timeZone,
      weekday: 'short'
    });
    // Calculate IST diff
    const istTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const countryTime = new Date(now.toLocaleString('en-US', { timeZone }));
    const diffMs = countryTime.getTime() - istTime.getTime();
    const diffHours = Math.round((diffMs / (1000 * 60 * 60)) * 2) / 2; // round to 0.5
    let diffText = "";
    if (diffHours === 0) diffText = "Same as IST";
    else if (diffHours > 0) diffText = `${Math.abs(diffHours)}h ahead of IST`;
    else diffText = `${Math.abs(diffHours)}h behind IST`;
    const result = { time: `${localTime} ${localDay}`, diffFromIST: diffText };
    liveTimeCache.set(tzKey, { minuteBucket, result });
    return result;
  } catch (e) {
    return { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), diffFromIST: "Local" };
  }
}

function mapWmoWeatherCode(code: number): { emoji: string; desc: string } {
  if (code === 0) return { emoji: '☀️', desc: 'Clear sky' };
  if (code >= 1 && code <= 3) return { emoji: '⛅', desc: 'Partly cloudy' };
  if (code === 45 || code === 48) return { emoji: '🌫️', desc: 'Foggy' };
  if (code >= 51 && code <= 67) return { emoji: '🌧️', desc: 'Rain' };
  if (code >= 71 && code <= 77) return { emoji: '❄️', desc: 'Snow' };
  if (code >= 80 && code <= 82) return { emoji: '🌦️', desc: 'Rain showers' };
  if (code >= 85 && code <= 86) return { emoji: '🌨️', desc: 'Snow showers' };
  if (code >= 95 && code <= 99) return { emoji: '⛈️', desc: 'Thunderstorm' };
  return { emoji: '⛅', desc: 'Cloudy' };
}

export async function getLiveWeather(
  lat: number,
  lon: number
): Promise<{ temp: string; emoji: string; desc: string; isLive: boolean }> {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  if (weatherCache.has(key)) {
    return weatherCache.get(key)!;
  }
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(String(lat))}&longitude=${encodeURIComponent(String(lon))}&current=temperature_2m,weather_code`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) {
      throw new Error(`Weather API HTTP ${res.status}`);
    }
    const data = await res.json();
    const tempVal = Number(data?.current?.temperature_2m);
    const weatherCode = Number(data?.current?.weather_code);
    if (!Number.isFinite(tempVal)) {
      throw new Error('Incomplete weather payload');
    }
    const mapped = mapWmoWeatherCode(Number.isFinite(weatherCode) ? weatherCode : 2);
    const result = { temp: `${Math.round(tempVal)}°C`, emoji: mapped.emoji, desc: mapped.desc, isLive: true };
    weatherCache.set(key, result);
    return result;
  } catch (e) {
    // Never fabricate a synthetic temperature when live weather fetch fails
    return { temp: 'Unavailable', emoji: '🌡️', desc: 'Weather feed unavailable', isLive: false };
  }
}

export type CurrencyRateStatus = 'LIVE_RATE' | 'CACHED_RATE' | 'FALLBACK_STATIC_RATE' | 'UNAVAILABLE';

export interface CurrencyRateDetails {
  sourceCurrency: string;
  targetCurrency: string;
  rate: number | null;
  timestamp: string | null;
  referenceDate: string | null;
  status: CurrencyRateStatus;
  isLive: boolean;
  isEstimate: boolean;
  source: string;
  disclaimer: string;
}

export function clearCurrencyRateCacheForTests(): void {
  currencyPairCache.clear();
  ratesByBaseCache.clear();
  ratesFetchPromises.clear();
}

export async function getCurrencyRateDetails(toCurrency: string, fromCurrency = 'USD'): Promise<CurrencyRateDetails> {
  const targetCurrency = (toCurrency || 'USD').trim().toUpperCase();
  const sourceCurrency = (fromCurrency || 'USD').trim().toUpperCase();
  const pairKey = `${sourceCurrency}->${targetCurrency}`;

  if (targetCurrency === sourceCurrency) {
    const nowIso = new Date().toISOString();
    return {
      sourceCurrency,
      targetCurrency,
      rate: 1.0,
      timestamp: nowIso,
      referenceDate: nowIso.split('T')[0],
      status: 'LIVE_RATE',
      isLive: true,
      isEstimate: false,
      source: 'Identity currency parity (1:1)',
      disclaimer: `Base currency displayed without conversion (${sourceCurrency}). Official consular fees are billed in sovereign currency.`
    };
  }

  const cachedPair = currencyPairCache.get(pairKey);
  if (cachedPair) {
    return {
      sourceCurrency,
      targetCurrency,
      rate: cachedPair.rate,
      timestamp: cachedPair.timestamp,
      referenceDate: cachedPair.timestamp.split('T')[0],
      status: 'CACHED_RATE',
      isLive: false,
      isEstimate: true,
      source: 'ExchangeRate-API (Session Cached Market Rate)',
      disclaimer: `Indicative conversion from session-cached market rate (${cachedPair.timestamp}). Official consular fees are billed in ${sourceCurrency} and final bank/card rates vary.`
    };
  }

  try {
    let baseEntry = ratesByBaseCache.get(sourceCurrency);
    if (!baseEntry) {
      let inflight = ratesFetchPromises.get(sourceCurrency);
      if (!inflight) {
        inflight = (async () => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000);
          try {
            const res = await fetch(`https://api.exchangerate-api.com/v4/latest/${encodeURIComponent(sourceCurrency)}`, {
              signal: controller.signal
            });
            clearTimeout(timeoutId);
            if (!res.ok) return null;
            const data = await res.json();
            const rates = data?.rates && typeof data.rates === 'object' ? (data.rates as Record<string, number>) : null;
            if (rates) {
              ratesByBaseCache.set(sourceCurrency, { rates, timestamp: new Date().toISOString() });
            }
            return rates;
          } catch {
            clearTimeout(timeoutId);
            return null;
          } finally {
            ratesFetchPromises.delete(sourceCurrency);
          }
        })();
        ratesFetchPromises.set(sourceCurrency, inflight);
      }
      await inflight;
      baseEntry = ratesByBaseCache.get(sourceCurrency);
    }

    const rate = baseEntry?.rates?.[targetCurrency];
    if (typeof rate === 'number' && Number.isFinite(rate) && rate > 0) {
      const timestamp = baseEntry!.timestamp;
      currencyPairCache.set(pairKey, { rate, timestamp });
      return {
        sourceCurrency,
        targetCurrency,
        rate,
        timestamp,
        referenceDate: timestamp.split('T')[0],
        status: 'LIVE_RATE',
        isLive: true,
        isEstimate: true,
        source: 'ExchangeRate-API (Indicative Market Rate)',
        disclaimer: `Indicative conversion based on third-party market rate fetched ${timestamp}. Official consular fees are billed in ${sourceCurrency} and exchange spreads may apply.`
      };
    }
  } catch {
    // Fall through to honest offline static reference or UNAVAILABLE
  }

  const fromRef = OFFLINE_USD_REFERENCE_RATES[sourceCurrency];
  const toRef = OFFLINE_USD_REFERENCE_RATES[targetCurrency];
  if (fromRef && toRef) {
    const crossRate = toRef / fromRef;
    return {
      sourceCurrency,
      targetCurrency,
      rate: Number(crossRate.toFixed(6)),
      timestamp: null,
      referenceDate: STATIC_FX_REFERENCE_DATE,
      status: 'FALLBACK_STATIC_RATE',
      isLive: false,
      isEstimate: true,
      source: `Offline Static Reference Table (as of ${STATIC_FX_REFERENCE_DATE}, NOT live)`,
      disclaimer: `Live exchange rate service unavailable. Displaying offline indicative reference rate (ref ${STATIC_FX_REFERENCE_DATE}, NOT a live rate). Verify official payment amounts in ${sourceCurrency}.`
    };
  }

  return {
    sourceCurrency,
    targetCurrency,
    rate: null,
    timestamp: null,
    referenceDate: null,
    status: 'UNAVAILABLE',
    isLive: false,
    isEstimate: true,
    source: 'Unavailable',
    disclaimer: `Exchange rate conversion unavailable for ${sourceCurrency} → ${targetCurrency}. Displaying original source currency only.`
  };
}

export async function getCurrencyRate(toCurrency: string, fromCurrency = 'USD'): Promise<string> {
  const details = await getCurrencyRateDetails(toCurrency, fromCurrency);
  if (details.status === 'UNAVAILABLE' || details.rate === null) {
    return `Exchange rate unavailable (${details.sourceCurrency}→${details.targetCurrency})`;
  }
  const tag =
    details.status === 'LIVE_RATE'
      ? 'Indicative Live'
      : details.status === 'CACHED_RATE'
      ? 'Cached Est.'
      : `Offline Ref ${details.referenceDate || ''} (Not Live)`.trim();
  return `1 ${details.sourceCurrency} ≈ ${details.rate.toFixed(2)} ${details.targetCurrency} • ${tag}`;
}

export function parseHotelPriceUSD(hotelPrice: string): number {
  const match = (hotelPrice || '').match(/(\d+)/);
  if (!match) return 80;
  return parseInt(match[1], 10);
}

export function parseProcessingDays(processing: string): number {
  const lower = (processing || '').toLowerCase();
  if (lower.includes('instant') || lower.includes('free')) return 1;
  const nums = (processing || '').match(/\d+/g);
  if (!nums || nums.length === 0) return 15;
  return parseInt(nums[0], 10);
}

export function parseSuccessRateNum(successRate: string): number {
  const nums = (successRate || '').match(/\d+/g);
  if (!nums || nums.length === 0) return 0;
  return parseInt(nums[nums.length - 1], 10);
}

export interface ChecklistPDFOptions {
  visaName: string;
  countryName: string;
  countryCode?: string;
  fromCountryName?: string;
  fee?: string;
  validity?: string;
  processing?: string;
  docs?: string[];
  steps?: string[];
}

export function generateChecklistPDF(
  visaNameOrOpts: string | ChecklistPDFOptions,
  countryNameArg?: string
): void {
  void (async () => {
    const { jsPDF } = await import('jspdf');
    const opts: ChecklistPDFOptions =
      typeof visaNameOrOpts === 'string'
        ? {
            visaName: visaNameOrOpts,
            countryName: countryNameArg || 'Destination Country'
          }
        : visaNameOrOpts;

    const code = (opts.countryCode || 'us').toLowerCase();
    const meta = getCountryMeta(code);
    const embassy = getEmbassyInfo(code.toUpperCase());

    const fee = opts.fee || 'Verify on official sovereign fee schedule';
    const validity = opts.validity || 'Category dependent (verify on official portal)';
    const processing = opts.processing || 'Verify current wait times on official embassy portal';
    const docs =
      opts.docs && opts.docs.length > 0
        ? opts.docs
        : [
            'Valid Passport (verify destination minimum validity and blank page requirements)',
            'Completed & Signed Visa Application Form from the official government portal',
            'Recent Passport Photographs meeting destination biometric specifications',
            'Financial / Maintenance Documentation as specified by the destination authority',
            'Employment, Business, or Academic Status Evidence (where required by category)',
            'Travel Itinerary / Accommodation Details (avoid non-refundable bookings prior to grant)',
            'Travel Medical Insurance (where required by destination regulations)'
          ];

    const steps =
      opts.steps && opts.steps.length > 0
        ? opts.steps
        : [
            'Verify exact eligibility criteria on the official destination government portal',
            'Complete the official online visa application form directly on the government website',
            'Pay the applicable official government fee in the official currency',
            'Schedule a biometrics or consular interview appointment where required',
            'Submit original supporting documents at the designated mission or authorized VAC',
            'Track your application directly on the official government or VAC tracking portal'
          ];

    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 40;

    // Header Banner
    doc.setFillColor(11, 61, 145);
    doc.rect(0, 0, pageWidth, 82, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text('VisaApply.org - Independent Visa Preparation Checklist', 40, 34);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`${opts.fromCountryName ? `${opts.fromCountryName} to ` : ''}${opts.countryName} • ${opts.visaName}`, 40, 56);
    doc.setFontSize(9);
    doc.text(`Generated on ${new Date().toLocaleDateString()} • Capital: ${meta.capital} • Currency: ${meta.currency} (${meta.currencySymbol})`, 40, 72);

    y = 105;

    // Key Visa Summary Box (No fabricated approval rates, static hotel prices, or unverified defaults)
    doc.setFillColor(240, 247, 255);
    doc.setDrawColor(191, 219, 254);
    doc.roundedRect(40, y, pageWidth - 80, 72, 6, 6, 'FD');

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(`Fee Guidance: ${fee}`, 54, y + 20);
    doc.text(`Processing Time: ${processing}`, 54, y + 36);
    doc.text(`Validity: ${validity}`, 54, y + 52);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text('Notice: Independent preparation checklist. Not affiliated with any government, embassy, or VFS Global.', 54, y + 66);

    y += 92;

    // Section 1: Preparation Documents Checklist
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(11, 61, 145);
    doc.text('1. General Document Preparation Checklist (Confirm on Official Portal)', 40, y);
    y += 18;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);

    for (let i = 0; i < docs.length; i++) {
      const lines = doc.splitTextToSize(`[  ]  ${i + 1}. ${docs[i]}`, pageWidth - 90);
      if (y + lines.length * 14 > 760) {
        doc.addPage();
        y = 45;
      }
      doc.text(lines, 45, y);
      y += lines.length * 14 + 4;
    }

    y += 12;

    // Section 2: Step-by-Step Application Process
    if (y + 100 > 760) {
      doc.addPage();
      y = 45;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(11, 61, 145);
    doc.text('2. General Application Steps (Verify Destination Rules)', 40, y);
    y += 18;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);

    for (let i = 0; i < steps.length; i++) {
      const lines = doc.splitTextToSize(`Step ${i + 1}: ${steps[i]}`, pageWidth - 90);
      if (y + lines.length * 14 > 760) {
        doc.addPage();
        y = 45;
      }
      doc.text(lines, 45, y);
      y += lines.length * 14 + 4;
    }

    y += 14;

    // Section 3: Diplomatic Mission & Official Portal Reference (Zero fabricated fallback phones/emails)
    if (y + 90 > 760) {
      doc.addPage();
      y = 45;
    }
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(40, y, pageWidth - 80, 78, 6, 6, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`3. Diplomatic Mission & Official Portal Reference (${opts.countryName})`, 52, y + 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    const primaryMission = embassy.inIndia?.[0];
    const missionCity = primaryMission?.city || `Verify designated ${opts.countryName} diplomatic mission`;
    const missionAddress = primaryMission?.address || 'Confirm current address on official foreign ministry website';
    const missionPhone = primaryMission?.phone || 'Verify on official mission directory';
    const missionEmail = primaryMission?.email || 'Verify on official mission directory';
    const embAddress = doc.splitTextToSize(`Mission: ${missionCity} - ${missionAddress}`, pageWidth - 104);
    doc.text(embAddress, 52, y + 34);
    doc.text(`Phone: ${missionPhone}   |   Email: ${missionEmail}`, 52, y + 56);
    doc.text(`Official Portal: ${embassy.officialWebsite || 'Verify on official government portal'}`, 52, y + 69);

    const safeCountry = (opts.countryName || 'Country').replace(/[^a-zA-Z0-9]+/g, '_');
    const safeVisa = (opts.visaName || 'Visa').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 40);
    doc.save(`${safeCountry}_${safeVisa}_Checklist.pdf`);
  })();
}

if (typeof window !== 'undefined') {
  (window as any).generateChecklistPDF = generateChecklistPDF;
}
