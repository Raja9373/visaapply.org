import { COUNTRY_META_249, getCountryMeta } from './countryMetaData';
import { NAME_MAP_249 } from './countryLightRegistry';

export const TRAVELPAYOUTS_CONFIG = {
  id: '801550',
  marker: '801550', // Your Travelpayouts marker
  bookingComAid: '8119919', // Booking.com Impact ID
  travelpayoutsEnabled: true, // Now approved - true
};

// Primary international airport / city IATA codes for accurate Aviasales route searches
export const AIRPORT_IATA_MAP: Record<string, string> = {
  us: 'NYC',
  ca: 'YYZ',
  gb: 'LON',
  au: 'SYD',
  ae: 'DXB',
  de: 'FRA',
  sg: 'SIN',
  th: 'BKK',
  jp: 'TYO',
  in: 'DEL',
  fr: 'PAR',
  it: 'ROM',
  es: 'MAD',
  nl: 'AMS',
  ch: 'ZRH',
  nz: 'AKL',
  br: 'GRU',
  mx: 'MEX',
  kr: 'SEL',
  cn: 'BJS',
  vn: 'HAN',
  my: 'KUL',
  id: 'DPS',
  ph: 'MNL',
  za: 'JNB',
  tr: 'IST',
  sa: 'RUH',
  qa: 'DOH',
  ie: 'DUB',
  se: 'STO',
  no: 'OSL',
  pt: 'LIS',
  dk: 'CPH',
  fi: 'HEL',
  be: 'BRU',
  at: 'VIE',
  pl: 'WAW',
  hk: 'HKG',
  tw: 'TPE',
  kh: 'PNH',
  la: 'VTE',
  mm: 'RGN',
  bn: 'BWN',
  pk: 'KHI',
  bd: 'DAC',
  lk: 'CMB',
  np: 'KTM',
  mn: 'ULN',
  kz: 'ALA',
  om: 'MCT',
  kw: 'KWI',
  bh: 'BAH',
  jo: 'AMM',
  lb: 'BEY',
  eg: 'CAI',
  ma: 'CMN',
  ke: 'NBO',
  ng: 'LOS',
  gh: 'ACC',
  et: 'ADD',
  tz: 'DAR',
  ug: 'EBB',
  rw: 'KGL',
  mu: 'MRU',
  ar: 'BUE',
  cl: 'SCL',
  co: 'BOG',
  pe: 'LIM',
  uy: 'MVD',
  pa: 'PTY',
  cr: 'SJO',
  do: 'SDQ',
  jm: 'KIN',
  is: 'REK',
  lu: 'LUX',
  cz: 'PRG',
  hu: 'BUD',
  gr: 'ATH',
  hr: 'ZAG',
  ro: 'BUH',
  ua: 'IEV',
  cy: 'LCA',
  mt: 'MLA',
  uz: 'TAS',
  az: 'BAK',
  bt: 'PBH',
  mv: 'MLE',
  sc: 'SEZ',
  fj: 'NAN',
  bw: 'GBE',
  zm: 'LUN',
  zw: 'HRE',
  na: 'WDH',
  mz: 'MPM',
  tn: 'TUN',
  il: 'TLV',
  ge: 'TBS',
  am: 'EVN',
  al: 'TIA',
  bg: 'SOF',
  rs: 'BEG',
  sk: 'BTS',
  si: 'LJU',
  ee: 'TLL',
  lv: 'RIX',
  lt: 'VNO',
};

export interface FlightLinkInfo {
  price: string;
  priceINR: string;
  isLivePrice: boolean;
  priceDisclaimer: string;
  route: string;
  iata: string;
  tpLink: string;
  aviasalesLink: string;
}

const PARTNER_FARE_LABEL = 'Check current fares on partner site';
const PARTNER_FARE_DISCLAIMER = 'External partner flight search via Travelpayouts/Aviasales. Live airline fares vary by date, cabin, and availability.';

export const FLIGHT_LINKS_249: Record<string, FlightLinkInfo> = (() => {
  const map: Record<string, FlightLinkInfo> = {};
  const allCodes = Array.from(
    new Set([...Object.keys(NAME_MAP_249), ...Object.keys(COUNTRY_META_249)])
  );

  for (const rawCode of allCodes) {
    const code = rawCode.toLowerCase();
    const iata = AIRPORT_IATA_MAP[code] || code.toUpperCase();
    const route = `DEL→${iata}`;
    const aviasalesLink = `https://www.aviasales.com/search/DEL${iata}?marker=${TRAVELPAYOUTS_CONFIG.marker}&with_request=true&locale=en&currency=inr`;
    const tpLink = `https://www.aviasales.com/search/DEL${iata}?marker=${TRAVELPAYOUTS_CONFIG.marker}&with_request=true&locale=en&currency=inr`;

    map[code] = {
      price: PARTNER_FARE_LABEL,
      priceINR: PARTNER_FARE_LABEL,
      isLivePrice: false,
      priceDisclaimer: PARTNER_FARE_DISCLAIMER,
      route,
      iata,
      tpLink,
      aviasalesLink,
    };
  }
  return map;
})();

export function getFlightLinkForCountry(code: string, fromCode: string = 'in'): FlightLinkInfo {
  const c = (code || 'us').toLowerCase();
  const f = (fromCode || 'in').toLowerCase();
  if (f === 'in' && FLIGHT_LINKS_249[c]) return FLIGHT_LINKS_249[c];

  const fromIata = AIRPORT_IATA_MAP[f] || f.toUpperCase();
  const toIata = AIRPORT_IATA_MAP[c] || c.toUpperCase();
  const currency = f === 'in' ? 'inr' : 'usd';
  const searchUrl = `https://www.aviasales.com/search/${fromIata}${toIata}?marker=${TRAVELPAYOUTS_CONFIG.marker}&with_request=true&locale=en&currency=${currency}`;

  return {
    price: PARTNER_FARE_LABEL,
    priceINR: PARTNER_FARE_LABEL,
    isLivePrice: false,
    priceDisclaimer: PARTNER_FARE_DISCLAIMER,
    route: `${fromIata}→${toIata}`,
    iata: toIata,
    tpLink: searchUrl,
    aviasalesLink: searchUrl,
  };
}

export function getFlightWidgetWithTP(code: string, _metaArg?: { flightPrice?: string }, fromCode: string = 'in'): string {
  const c = (code || 'us').toLowerCase();
  const flight = getFlightLinkForCountry(c, fromCode);

  return `
  <div style="background:linear-gradient(135deg,#f0f9ff,#e0f7ff); border:1px solid #7dd3fc; border-radius:16px; padding:14px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
      <div>
        <div style="font-size:11px; font-weight:800; color:#0369a1;">✈ FLIGHT SEARCH (PARTNER LINK)</div>
        <div style="font-size:14px; font-weight:800; margin-top:4px; color:#0f172a;">${flight.route} — ${flight.price}</div>
        <div style="font-size:10px; color:#64748b; margin-top:2px;">External partner search via Travelpayouts/Aviasales (fares vary)</div>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        <a href="${flight.tpLink}" target="_blank" rel="noopener noreferrer" style="background:#047857; color:white; padding:8px 14px; border-radius:10px; font-size:12px; font-weight:700; text-decoration:none; text-align:center;">Check Fares on Aviasales →</a>
      </div>
    </div>
  </div>`;
}
