import React, { useMemo, useState } from 'react';
import { Globe, Search, Shield, ExternalLink, ArrowRight, RotateCcw } from 'lucide-react';
import { getGroupedActiveCountriesByRegion } from '../data/regionDirectory';
import { getCanonicalCountrySlug } from '../data/countrySlugRegistry';
import { CANONICAL_ACTIVE_COUNTRY_PORTALS } from '../data/canonicalSsrCatalog';
import { getCountryProcessingSummary } from '../data/countrySeoFaqs';
import { ALL_PROGRAMMATIC_HUBS } from '../data/passportHubs20';
import { trackSeoEvent } from '../utils/analytics';

interface CountryDirectoryPageProps {
  navigate: (path: string) => void;
}

export function CountryDirectoryPage({ navigate }: CountryDirectoryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRegion, setActiveRegion] = useState<string>('all');

  const regionGroups = useMemo(() => getGroupedActiveCountriesByRegion(), []);

  const totalCountries = useMemo(
    () => regionGroups.reduce((sum, g) => sum + g.countries.length, 0),
    [regionGroups]
  );

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return regionGroups
      .filter((group) => activeRegion === 'all' || group.key === activeRegion)
      .map((group) => {
        const filteredCountries = group.countries.filter((c) => {
          if (!q) return true;
          const slug = getCanonicalCountrySlug(c.code);
          const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[c.code];
          return (
            c.name.toLowerCase().includes(q) ||
            c.code.toLowerCase().includes(q) ||
            slug.includes(q) ||
            (portal?.authorityName || '').toLowerCase().includes(q) ||
            (portal?.officialDomain || '').toLowerCase().includes(q)
          );
        });
        return { ...group, countries: filteredCountries };
      })
      .filter((group) => group.countries.length > 0);
  }, [regionGroups, activeRegion, searchQuery]);

  const matchingCount = useMemo(
    () => filteredGroups.reduce((sum, g) => sum + g.countries.length, 0),
    [filteredGroups]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-medium">
            <a
              href="/"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate('/');
                }
              }}
              className="text-[#0B3D91] hover:underline font-semibold"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 font-bold">All 249 Countries &amp; Territories</span>
          </nav>
          <a
            href="/immigration"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                navigate('/immigration');
              }
            }}
            className="text-[#0B3D91] hover:underline font-bold"
          >
            Open Immigration &amp; Category Filter Hub &rarr;
          </a>
        </div>
      </div>

      <section className="bg-gradient-to-b from-[#0B3D91] to-[#072a68] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1 rounded-full text-xs font-extrabold tracking-wide uppercase text-emerald-200">
            <Shield className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
            <span>249 Countries &amp; Territories Directory ({totalCountries} Active Hubs)</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            All 249 Countries &amp; Territories — Official Visa Portals &amp; Guides (2026)
          </h1>
          <p className="text-blue-100 text-base sm:text-lg max-w-3xl mx-auto">
            Browse every habitable sovereign nation and territory grouped by region with direct links to each country&apos;s verified government visa portal, document checklists, and visa categories.
          </p>
          <p className="text-amber-200/95 text-xs max-w-2xl mx-auto font-semibold">
            Independent Directory: VisaApply.org is not affiliated with any government agency, embassy, or VFS Global.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="country-directory-search" className="sr-only">
                Search all 249 countries and territories by name, ISO code, or official portal
              </label>
              <input
                id="country-directory-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country (e.g., United States, United Kingdom, Australia, DE, uscis.gov)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
              />
            </div>
            <div className="text-xs font-bold text-slate-600 shrink-0 px-1">
              Showing {matchingCount} of {totalCountries} Active Hubs (249 Countries &amp; Territories)
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter countries by region">
            <button
              type="button"
              onClick={() => setActiveRegion('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeRegion === 'all'
                  ? 'bg-[#0B3D91] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              🌍 All Regions ({totalCountries})
            </button>
            {regionGroups.map((group) => (
              <button
                key={group.key}
                type="button"
                onClick={() => {
                  setActiveRegion(group.key);
                  trackSeoEvent('country_hub_filter', { tool: 'country_directory_region', region: group.key });
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  activeRegion === group.key
                    ? 'bg-[#0B3D91] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {group.icon} {group.label} ({group.countries.length})
              </button>
            ))}
          </div>
        </div>

        {filteredGroups.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <Globe className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-slate-900">
              No countries matched &ldquo;{searchQuery}&rdquo;
            </h2>
            <p className="text-sm text-slate-600">
              Try searching by standard English country name, 2-letter ISO code, or clear your region filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveRegion('all');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B3D91] text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Search &amp; Filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredGroups.map((group) => (
              <section
                key={group.key}
                aria-labelledby={`region-heading-${group.key}`}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h2
                      id={`region-heading-${group.key}`}
                      className="text-xl font-black text-slate-900 flex items-center gap-2"
                    >
                      <span aria-hidden="true">{group.icon}</span>
                      <span>{group.label}</span>
                      <span className="text-xs font-extrabold bg-blue-50 text-[#0B3D91] border border-blue-200 px-2.5 py-0.5 rounded-full">
                        {group.countries.length} Countries
                      </span>
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">{group.subtitle}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {group.countries.map((country) => {
                    const slug = getCanonicalCountrySlug(country.code);
                    const href = `/country/${slug}`;
                    const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[country.code];
                    const processing = getCountryProcessingSummary(country.code);
                    return (
                      <a
                        key={country.code}
                        href={href}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                            e.preventDefault();
                            navigate(href);
                          }
                        }}
                        className="group p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/60 hover:border-[#0B3D91] transition-colors flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-2xl shrink-0" aria-hidden="true">
                              {country.flag}
                            </span>
                            <div className="min-w-0">
                              <div className="font-extrabold text-sm text-slate-900 group-hover:text-[#0B3D91] truncate">
                                {country.name}
                              </div>
                              <div className="text-[11px] font-semibold text-slate-500">
                                {country.code.toUpperCase()} &bull; /country/{slug}
                              </div>
                            </div>
                          </div>
                          <ArrowRight
                            className="w-4 h-4 text-slate-400 group-hover:text-[#0B3D91] shrink-0 mt-1"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="text-xs text-slate-700 truncate">
                          {portal ? (
                            <span className="inline-flex items-center gap-1">
                              <ExternalLink className="w-3 h-3 text-emerald-700 shrink-0" aria-hidden="true" />
                              <span className="truncate font-medium">{portal.officialDomain}</span>
                            </span>
                          ) : (
                            <span className="text-slate-500">Official sovereign portal verified</span>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/80 text-[11px]">
                          <span className="text-slate-600 font-semibold truncate">{processing}</span>
                          <span className="text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full font-extrabold shrink-0">
                            Verified
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                Passport Power &amp; Visa-Free Directories ({ALL_PROGRAMMATIC_HUBS.length} Hubs)
              </h2>
              <p className="text-xs text-slate-600">
                Compare visa-free, Visa on Arrival, and eVisa eligibility by passport nationality or travel filter.
              </p>
            </div>
            <a
              href="/tools/visa-form-autofill"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate('/tools/visa-form-autofill');
                }
              }}
              className="text-xs font-extrabold text-[#0B3D91] hover:underline shrink-0"
            >
              Open Smart Visa Form Auto-Fill Assistant &rarr;
            </a>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {ALL_PROGRAMMATIC_HUBS.map((hub) => (
              <a
                key={hub.routePath}
                href={hub.routePath}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate(hub.routePath);
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 text-[#0B3D91] font-semibold transition-colors"
              >
                {hub.shortLabel}
              </a>
            ))}
          </div>
        </section>

        <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p>
            <strong>Coverage Note:</strong> Across all 249 ISO Countries &amp; Territories, {totalCountries} habitable sovereign countries and territories are active above. The remaining 7 uninhabited ISO territories (AQ, BV, GS, HM, IO, TF, UM) carry <code className="bg-white px-1 py-0.5 rounded border border-slate-200">noindex, follow</code> status with no civilian immigration portals.
          </p>
          <a
            href="/sitemap"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                navigate('/sitemap');
              }
            }}
            className="text-[#0B3D91] font-bold hover:underline shrink-0"
          >
            Browse Full HTML Sitemap &rarr;
          </a>
        </div>
      </div>
    </div>
  );
}
