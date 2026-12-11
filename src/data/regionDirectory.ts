import { CANONICAL_ACTIVE_COUNTRY_CODES_14 } from './canonicalSsrCatalog.js';
import { NAME_MAP_249, FLAG_MAP_249 } from './countryLightRegistry.js';
import { CONTINENT_MAP_249 } from './continentMap.js';

export const TRENDING_TIER1_HUB_CODES = [
  'us',
  'gb',
  'de',
  'fr',
  'ca',
  'au',
  'jp',
  'ae',
  'sa',
  'sg',
  'in',
  'th',
  'id',
] as const;

export const TRENDING_HUB_DISPLAY_NOTES: Record<string, string> = {
  us: 'USCIS & State Dept.',
  gb: 'UKVI / GOV.UK',
  de: 'Schengen & Skilled Work',
  fr: 'Schengen & France-Visas',
  ca: 'IRCC Express Entry',
  au: 'ImmiAccount / Home Affairs',
  jp: 'MOFA / ISA Japan',
  ae: 'ICP & GDRFA e-Visa',
  sa: 'MOFA / KSA Visa',
  sg: 'ICA Singapore',
  in: 'Indian Visa Online / e-Visa',
  th: 'Thai e-Visa (MOFA)',
  id: 'e-Visa Imigrasi',
};

export type DirectoryRegionKey =
  | 'asia'
  | 'europe'
  | 'north_america'
  | 'south_america'
  | 'oceania'
  | 'africa';

export const DIRECTORY_REGIONS: ReadonlyArray<{
  key: DirectoryRegionKey;
  label: string;
  icon: string;
  subtitle: string;
}> = [
  {
    key: 'asia',
    label: 'Asia & Middle East',
    icon: '🌏',
    subtitle: 'East, South, Southeast, Central Asia & GCC Sovereign Portals',
  },
  {
    key: 'europe',
    label: 'Europe & Schengen',
    icon: '🇪🇺',
    subtitle: 'Schengen Area, United Kingdom, Nordics & European Portals',
  },
  {
    key: 'north_america',
    label: 'North America & Caribbean',
    icon: '🌎',
    subtitle: 'USA, Canada, Mexico, Central America & Caribbean Jurisdictions',
  },
  {
    key: 'south_america',
    label: 'South America',
    icon: '🌎',
    subtitle: 'Mercosur, Andean & South American Consular Authorities',
  },
  {
    key: 'oceania',
    label: 'Oceania & Pacific',
    icon: '🌊',
    subtitle: 'Australia, New Zealand & Pacific Island Sovereign Portals',
  },
  {
    key: 'africa',
    label: 'Africa',
    icon: '🌍',
    subtitle: 'North, West, East, Central & Southern African Immigration Portals',
  },
];

const REGION_PRECEDENCE: readonly DirectoryRegionKey[] = [
  'europe',
  'asia',
  'north_america',
  'south_america',
  'oceania',
  'africa',
];

const COUNTRY_TO_REGION_MAP: Record<string, DirectoryRegionKey> = (() => {
  const map: Record<string, DirectoryRegionKey> = {};
  for (const iso of CANONICAL_ACTIVE_COUNTRY_CODES_14) {
    let resolved: DirectoryRegionKey = 'asia';
    for (const region of REGION_PRECEDENCE) {
      if (CONTINENT_MAP_249[region]?.countries?.includes(iso)) {
        resolved = region;
        break;
      }
    }
    map[iso] = resolved;
  }
  return map;
})();

export interface RegionCountryLink {
  code: string;
  name: string;
  flag: string;
}

export interface RegionDirectoryGroup {
  key: DirectoryRegionKey;
  label: string;
  icon: string;
  subtitle: string;
  countries: RegionCountryLink[];
}

export function getRegionKeyForCountry(code: string): DirectoryRegionKey {
  const lower = (code || '').trim().toLowerCase();
  return COUNTRY_TO_REGION_MAP[lower] || 'asia';
}

export function getGroupedActiveCountriesByRegion(): RegionDirectoryGroup[] {
  const buckets: Record<DirectoryRegionKey, RegionCountryLink[]> = {
    asia: [],
    europe: [],
    north_america: [],
    south_america: [],
    oceania: [],
    africa: [],
  };

  for (const code of CANONICAL_ACTIVE_COUNTRY_CODES_14) {
    const regionKey = getRegionKeyForCountry(code);
    buckets[regionKey].push({
      code,
      name: NAME_MAP_249[code] || code.toUpperCase(),
      flag: FLAG_MAP_249[code] || '🌍',
    });
  }

  return DIRECTORY_REGIONS.map((meta) => ({
    ...meta,
    countries: [...buckets[meta.key]].sort((a, b) => a.name.localeCompare(b.name)),
  }));
}

const REGION_FEATURED_PRIORITY: readonly string[] = [
  'us', 'gb', 'de', 'fr', 'ca', 'au', 'jp', 'ae', 'sa', 'sg', 'in', 'th', 'id',
  'nl', 'ch', 'es', 'it', 'pt', 'ie', 'nz', 'kr', 'br', 'mx', 'za', 'eg', 'ke',
  'ma', 'ng', 'ar', 'cl', 'co', 'my', 'vn', 'ph', 'tr', 'qa', 'pl', 'se', 'no', 'dk',
];

export function getNeighboringActiveCountries(code: string, limit = 8): RegionCountryLink[] {
  const lower = (code || '').trim().toLowerCase();
  const regionKey = getRegionKeyForCountry(lower);
  const group = getGroupedActiveCountriesByRegion().find((g) => g.key === regionKey);
  if (!group) return [];

  const priorityRank = new Map<string, number>();
  REGION_FEATURED_PRIORITY.forEach((c, idx) => priorityRank.set(c, idx));

  return group.countries
    .filter((item) => item.code !== lower)
    .sort((a, b) => {
      const rankA = priorityRank.has(a.code) ? (priorityRank.get(a.code) as number) : 9999;
      const rankB = priorityRank.has(b.code) ? (priorityRank.get(b.code) as number) : 9999;
      if (rankA !== rankB) return rankA - rankB;
      return a.name.localeCompare(b.name);
    })
    .slice(0, limit);
}
