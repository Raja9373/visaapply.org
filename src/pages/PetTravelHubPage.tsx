import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Plane,
  Search,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import {
  AIRLINE_POLICY_COMPARISON,
  computePetTravelTimeline,
  formatHumanDate,
  getDefaultPetTravelDateIso,
  ORIGIN_RISK_OPTIONS,
  PET_TRAVEL_FAQ_HEADING,
  PET_TRAVEL_FAQS,
  PET_TRAVEL_H1,
  PET_TRAVEL_QUICK_ANSWER,
  type DestinationWaitStandard,
  type MicrochipStatus,
  type PetOriginRiskCategory,
  type PetType,
} from '../data/petTravelConfig';
import {
  AIRLINE_PET_POLICIES,
  filterAirlinePetPolicies,
  filterPetCountryRules,
  PET_IMPORT_COUNTRY_RULES,
  type AirlineCabinFilterKey,
  type PetCountryFilterKey,
} from '../data/petTravelRules';

interface PetTravelHubPageProps {
  onNavigate: (path: string) => void;
}

export const PetTravelHubPage: React.FC<PetTravelHubPageProps> = ({ onNavigate }) => {
  const [travelDateIso, setTravelDateIso] = useState<string>(() => getDefaultPetTravelDateIso(210));
  const [originRisk, setOriginRisk] = useState<PetOriginRiskCategory>('high_risk_unlisted');
  const [petType, setPetType] = useState<PetType>('dog');
  const [microchipStatus, setMicrochipStatus] = useState<MicrochipStatus>('needs_iso_microchip');
  const [waitStandard, setWaitStandard] = useState<DestinationWaitStandard>('standard_90');

  const [countrySearch, setCountrySearch] = useState<string>('');
  const [countryFilter, setCountryFilter] = useState<PetCountryFilterKey>('all');

  const [airlineSearch, setAirlineSearch] = useState<string>('');
  const [airlineFilter, setAirlineFilter] = useState<AirlineCabinFilterKey>('all');

  const timeline = useMemo(
    () =>
      computePetTravelTimeline({
        travelDateIso,
        originRisk,
        petType,
        microchipStatus,
        waitStandard,
      }),
    [travelDateIso, originRisk, petType, microchipStatus, waitStandard]
  );

  const filteredCountries = useMemo(
    () => filterPetCountryRules(PET_IMPORT_COUNTRY_RULES, countrySearch, countryFilter),
    [countrySearch, countryFilter]
  );

  const filteredAirlines = useMemo(
    () => filterAirlinePetPolicies(AIRLINE_PET_POLICIES, airlineSearch, airlineFilter),
    [airlineSearch, airlineFilter]
  );

  const handleInternalLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-600 mb-6">
          <a
            href="/"
            onClick={(e) => handleInternalLink(e, '/')}
            className="hover:text-[#0B3D91] hover:underline font-medium"
          >
            Home
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span className="text-slate-900 font-semibold">Pet Travel Hub</span>
        </nav>

        {/* Back affordance & kicker metadata (zero-pill unboxed text) */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <a
            href="/"
            onClick={(e) => handleInternalLink(e, '/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B3D91] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to VisaApply.org</span>
          </a>
          <div className="text-xs text-slate-600 flex items-center gap-2">
            <span>2026 Planning Guide</span>
            <span aria-hidden="true">·</span>
            <span>Client-Side Calculator</span>
            <span aria-hidden="true">·</span>
            <span>No Login Required</span>
          </div>
        </div>

        {/* Hero / H1 */}
        <header className="max-w-4xl space-y-5 mb-10">
          <h1
            className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {PET_TRAVEL_H1}
          </h1>

          {/* 40-60 Word Quick Answer Box directly below H1 */}
          <aside
            aria-label="Quick Answer"
            data-pet-travel-quick-answer="true"
            className="bg-blue-50/80 border border-blue-200 rounded-xl p-4 sm:p-5 text-slate-900"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B3D91] mb-1.5">
              Quick Answer
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-800">
              {PET_TRAVEL_QUICK_ANSWER}
            </p>
          </aside>
        </header>

        {/* Primary Tool: Interactive Rabies Titer (RNATT) Countdown Calculator */}
        <section
          aria-labelledby="rnatt-calculator-heading"
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 mb-12"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="space-y-1.5 max-w-2xl">
              <h2
                id="rnatt-calculator-heading"
                className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
              >
                Rabies Titer (RNATT) &amp; Travel Countdown Calculator
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Select your target departure date, origin risk profile, pet species, and microchip
                status to generate a backward-calculated preparation timeline with exact target dates.
              </p>
            </div>
            <div className="text-xs text-slate-600 tabular-nums shrink-0">
              Typical lead time:{' '}
              <strong className="text-slate-900 font-bold">{timeline.totalLeadDays} days</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
            {/* Calculator Controls */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <label
                  htmlFor="pet-travel-date"
                  className="block text-sm font-semibold text-slate-900 mb-1.5"
                >
                  Planned Travel Date
                </label>
                <div className="relative">
                  <input
                    id="pet-travel-date"
                    type="date"
                    value={travelDateIso}
                    onChange={(e) => setTravelDateIso(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91]"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  {timeline.daysUntilTravel >= 0
                    ? `${timeline.daysUntilTravel} days from today`
                    : 'Selected date is in the past'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="pet-origin-risk"
                  className="block text-sm font-semibold text-slate-900 mb-1.5"
                >
                  Origin Risk Category
                </label>
                <select
                  id="pet-origin-risk"
                  value={originRisk}
                  onChange={(e) => setOriginRisk(e.target.value as PetOriginRiskCategory)}
                  className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91]"
                >
                  {ORIGIN_RISK_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-slate-500">
                  {ORIGIN_RISK_OPTIONS.find((o) => o.value === originRisk)?.shortDesc}
                </p>
              </div>

              <fieldset>
                <legend className="block text-sm font-semibold text-slate-900 mb-2">
                  Pet Type
                </legend>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setPetType('dog')}
                    aria-pressed={petType === 'dog'}
                    className={`min-h-[40px] rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      petType === 'dog'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Dog
                  </button>
                  <button
                    type="button"
                    onClick={() => setPetType('cat')}
                    aria-pressed={petType === 'cat'}
                    className={`min-h-[40px] rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      petType === 'cat'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Cat
                  </button>
                </div>
              </fieldset>

              <fieldset>
                <legend className="block text-sm font-semibold text-slate-900 mb-2">
                  Microchip Status
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setMicrochipStatus('already_microchipped')}
                    aria-pressed={microchipStatus === 'already_microchipped'}
                    className={`min-h-[40px] px-2 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      microchipStatus === 'already_microchipped'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Already microchipped
                  </button>
                  <button
                    type="button"
                    onClick={() => setMicrochipStatus('needs_iso_microchip')}
                    aria-pressed={microchipStatus === 'needs_iso_microchip'}
                    className={`min-h-[40px] px-2 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      microchipStatus === 'needs_iso_microchip'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Needs ISO 15-digit microchip
                  </button>
                </div>
              </fieldset>

              {originRisk === 'high_risk_unlisted' && (
                <fieldset>
                  <legend className="block text-sm font-semibold text-slate-900 mb-2">
                    Destination Waiting-Period Standard
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setWaitStandard('standard_90')}
                      aria-pressed={waitStandard === 'standard_90'}
                      className={`min-h-[40px] px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        waitStandard === 'standard_90'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      EU / UK Standard (90 days)
                    </button>
                    <button
                      type="button"
                      onClick={() => setWaitStandard('strict_180')}
                      aria-pressed={waitStandard === 'strict_180'}
                      className={`min-h-[40px] px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        waitStandard === 'strict_180'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Strict: JP / AU (180 days)
                    </button>
                  </div>
                </fieldset>
              )}

              {/* Quick preset departure buttons */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium">Quick departure:</span>
                {[
                  { label: '+90 days', days: 90 },
                  { label: '+6 months', days: 180 },
                  { label: '+9 months', days: 270 },
                ].map((preset) => (
                  <button
                    key={preset.days}
                    type="button"
                    onClick={() => setTravelDateIso(getDefaultPetTravelDateIso(preset.days))}
                    className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Calculated Backward Timeline Output */}
            <div className="lg:col-span-7 space-y-5">
              {/* Schedule Status Summary */}
              <div
                className={`rounded-xl border p-4 flex items-start gap-3 ${
                  timeline.hasScheduleRisk || timeline.daysUntilTravel < 0
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                }`}
              >
                {timeline.hasScheduleRisk || timeline.daysUntilTravel < 0 ? (
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="space-y-1 text-sm">
                  <div className="font-bold">
                    {timeline.daysUntilTravel < 0
                      ? 'Past Travel Date Selected'
                      : timeline.hasScheduleRisk
                      ? 'Tight Timeline — Action Needed Immediately'
                      : 'On Track — Sufficient Preparation Window'}
                  </div>
                  <p className="leading-relaxed text-xs sm:text-sm opacity-95">
                    {timeline.riskSummary}
                  </p>
                  <p className="text-xs font-semibold tabular-nums pt-0.5">
                    Start preparation by: {formatHumanDate(timeline.earliestRecommendedPrepDateIso)}{' '}
                    · Departure: {formatHumanDate(timeline.travelDateIso)}
                  </p>
                </div>
              </div>

              {/* Vertical Step List (clean hairline separation, zero nested pill clutter) */}
              <ol className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
                {timeline.steps.map((step) => (
                  <li key={step.id} className="p-4 sm:p-5 flex flex-col sm:flex-row gap-3 sm:gap-5">
                    <div className="sm:w-36 shrink-0 space-y-0.5">
                      <div className="text-xs font-semibold text-[#0B3D91] tabular-nums">
                        Step {step.order}
                        {step.daysBeforeTravel > 0 ? ` · T-${step.daysBeforeTravel}d` : ''}
                      </div>
                      <div className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatHumanDate(step.targetDateIso)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {step.isConditional
                          ? 'Conditional step'
                          : step.isPast
                          ? 'Target date has passed'
                          : 'Target deadline'}
                      </div>
                    </div>

                    <div className="space-y-1 min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {step.title}
                      </h3>
                      <p className="text-xs font-medium text-slate-600 tabular-nums">
                        {step.windowLabel} · {step.statusNote}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pt-0.5">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Mandatory Planning Disclaimer */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 leading-relaxed flex items-start gap-2.5">
                <Stethoscope className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <strong className="text-slate-900">Planning Disclaimer:</strong> These dates are
                  planning estimates based on standard official frameworks (such as EU/UK 90-day
                  unlisted waiting periods and 180-day strict rabies-free models). Exact rules,
                  approved laboratories, age minimums, parasite treatments, and advance import
                  permits vary by country and airline. Always verify exact deadlines with an
                  accredited veterinarian and the destination&apos;s official agriculture or
                  veterinary authority before booking travel.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Searchable & Filterable Country Pet Import Rules Directory (27 Destinations) */}
        <section
          aria-labelledby="country-pet-rules-heading"
          className="mb-12 space-y-5"
          data-country-pet-rules-section="true"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <h2
                id="country-pet-rules-heading"
                className="text-2xl font-extrabold text-slate-900 tracking-tight"
              >
                Country Pet Import Rules ({PET_IMPORT_COUNTRY_RULES.length} Top Destinations)
              </h2>
              <p className="text-sm text-slate-600">
                Compare microchip standards, rabies titer (RNATT) requirements, routine quarantine
                policies, and direct links to official agriculture and veterinary authorities.
              </p>
            </div>
            <div className="text-xs text-slate-600 tabular-nums shrink-0">
              Showing <strong className="text-slate-900">{filteredCountries.length}</strong> of{' '}
              {PET_IMPORT_COUNTRY_RULES.length} destinations
            </div>
          </div>

          {/* Search & Quick Filters */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="Search country or ISO code (e.g., Japan, GB, AU)"
                aria-label="Search country pet import rules by name or ISO code"
                className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter countries by pet import rule">
              {(
                [
                  { key: 'all', label: 'All' },
                  { key: 'no_quarantine', label: 'No Routine Quarantine' },
                  { key: 'titer_required', label: 'Titer Required' },
                  { key: 'strict_rabies_free', label: 'Strict Rabies-Free' },
                ] as ReadonlyArray<{ key: PetCountryFilterKey; label: string }>
              ).map((item) => {
                const active = countryFilter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCountryFilter(item.key)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      active
                        ? 'bg-[#0B3D91] text-white border-[#0B3D91]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Empty state */}
          {filteredCountries.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600 space-y-2">
              <p>No destinations match your current search and filter.</p>
              <button
                type="button"
                onClick={() => {
                  setCountrySearch('');
                  setCountryFilter('all');
                }}
                className="text-xs font-semibold text-[#0B3D91] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCountries.map((country) => (
                <article
                  key={country.iso2}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {country.countryName}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {country.iso2.toUpperCase()} · {country.region} · {country.riskProfile}
                        </p>
                      </div>
                    </div>

                    <dl className="space-y-2 text-xs sm:text-[13px] border-t border-slate-100 pt-3">
                      <div>
                        <dt className="font-semibold text-slate-900">Microchip</dt>
                        <dd className="text-slate-600">{country.microchipRequired}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900">Rabies Titer (RNATT) &amp; Wait</dt>
                        <dd className="text-slate-600 leading-relaxed">{country.rabiesTiterSummary}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900">Quarantine</dt>
                        <dd className="text-slate-600">{country.quarantineSummary}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900">Key Notes</dt>
                        <dd className="text-slate-600 leading-relaxed">{country.notes}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <a
                      href={country.officialPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#0B3D91] hover:underline"
                    >
                      <span>{country.officialAuthorityName}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    <a
                      href={`/immigration/${country.iso2}`}
                      onClick={(e) => handleInternalLink(e, `/immigration/${country.iso2}`)}
                      className="text-slate-500 hover:text-slate-900 hover:underline font-medium"
                    >
                      Human visa hub →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>Official Verification Notice:</strong> Always confirm final import permits,
            approved serology labs, parasite windows, and banned-breed lists directly with the
            destination&apos;s official agriculture or veterinary authority before booking flights.
          </p>
        </section>

        {/* Transport Mode Overview (In-Cabin vs. Checked Baggage vs. Cargo) */}
        <section aria-labelledby="airline-modes-heading" className="mb-10 space-y-4">
          <div className="space-y-1 max-w-3xl">
            <h2
              id="airline-modes-heading"
              className="text-2xl font-extrabold text-slate-900 tracking-tight"
            >
              Airline Pet Transport Modes: In-Cabin vs. Checked Baggage vs. Cargo
            </h2>
            <p className="text-sm text-slate-600">
              Airlines enforce independent weight, breed (including snub-nosed/brachycephalic),
              seasonal temperature, and IATA crate restrictions beyond government entry rules.
            </p>
          </div>

          <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700">
                  <th className="py-3 px-4">Transport Mode</th>
                  <th className="py-3 px-4">Typical Weight / Scope</th>
                  <th className="py-3 px-4">Carrier / Crate Standard</th>
                  <th className="py-3 px-4">Key Policy Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {AIRLINE_POLICY_COMPARISON.map((row) => (
                  <tr key={row.mode}>
                    <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                      {row.mode}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums">{row.typicalLimit}</td>
                    <td className="py-3.5 px-4">{row.carrierStandard}</td>
                    <td className="py-3.5 px-4 text-xs sm:text-sm leading-relaxed">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Expanded Filterable 15-Airline Pet Policy Comparison Directory */}
        <section
          aria-labelledby="airline-directory-heading"
          className="mb-12 space-y-4"
          data-airline-pet-policies-section="true"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <h2
                id="airline-directory-heading"
                className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
              >
                Airline Pet Policy Comparison ({AIRLINE_PET_POLICIES.length} Major Carriers)
              </h2>
              <p className="text-sm text-slate-600">
                Rules are indicative only and vary significantly by route, aircraft type, cabin
                class, season, and breed. Acceptance is never guaranteed until confirmed directly
                with the airline.
              </p>
            </div>
            <div className="text-xs text-slate-600 tabular-nums shrink-0">
              Showing <strong className="text-slate-900">{filteredAirlines.length}</strong> of{' '}
              {AIRLINE_PET_POLICIES.length} airlines
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={airlineSearch}
                onChange={(e) => setAirlineSearch(e.target.value)}
                placeholder="Search airline or note (e.g., Lufthansa, BA, cargo)"
                aria-label="Search airline pet policy directory"
                className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter airlines by in-cabin pet policy">
              {(
                [
                  { key: 'all', label: 'All Carriers' },
                  { key: 'Yes', label: 'In-Cabin: Yes' },
                  { key: 'Route-Dependent', label: 'Route-Dependent' },
                  { key: 'No', label: 'Cargo Only / No Cabin' },
                ] as ReadonlyArray<{ key: AirlineCabinFilterKey; label: string }>
              ).map((item) => {
                const active = airlineFilter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAirlineFilter(item.key)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      active
                        ? 'bg-[#0B3D91] text-white border-[#0B3D91]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700">
                  <th className="py-3 px-4">Airline</th>
                  <th className="py-3 px-4">In-Cabin Pet Allowed</th>
                  <th className="py-3 px-4">Typical Cabin Weight Limit</th>
                  <th className="py-3 px-4">Cargo / Manifested Option</th>
                  <th className="py-3 px-4">Official Pet Policy</th>
                  <th className="py-3 px-4">Key Notes (Breeds / Routes)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {filteredAirlines.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-slate-500">
                      No airlines match your search filter.
                    </td>
                  </tr>
                ) : (
                  filteredAirlines.map((entry) => (
                    <tr key={entry.code} className="align-top">
                      <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {entry.airline}{' '}
                        <span className="text-xs font-normal text-slate-500 tabular-nums">
                          ({entry.code})
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-semibold">
                        <span
                          className={
                            entry.inCabinAllowed === 'Yes'
                              ? 'text-emerald-800'
                              : entry.inCabinAllowed === 'No'
                              ? 'text-slate-700'
                              : 'text-amber-800'
                          }
                        >
                          {entry.inCabinAllowed}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs sm:text-sm min-w-[170px]">
                        {entry.cabinWeightLimit}
                      </td>
                      <td className="py-3.5 px-4 text-xs sm:text-sm min-w-[180px]">
                        {entry.cargoOption}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs sm:text-sm">
                        <a
                          href={entry.officialPolicyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#0B3D91] hover:underline"
                        >
                          <span>Official policy</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      </td>
                      <td className="py-3.5 px-4 text-xs sm:text-sm leading-relaxed min-w-[230px]">
                        {entry.notes}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Visible FAQs (paired 1:1 with FAQPage JSON-LD schema) */}
        <section
          aria-labelledby="pet-travel-faq-heading"
          className="mb-12 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <h2
            id="pet-travel-faq-heading"
            className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
          >
            {PET_TRAVEL_FAQ_HEADING}
          </h2>
          <div className="divide-y divide-slate-200">
            {PET_TRAVEL_FAQS.map((faq) => (
              <details key={faq.question} open className="py-4 first:pt-0 last:pb-0">
                <summary className="text-sm sm:text-base font-bold text-slate-900 cursor-pointer list-item">
                  {faq.question}
                </summary>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed max-w-4xl">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Quick Companion Links */}
        <section
          aria-label="Related Relocation Planning Tools"
          className="border-t border-slate-200 pt-8 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm"
        >
          <div className="flex items-center gap-2 text-slate-600">
            <ShieldCheck className="w-4 h-4 text-[#0B3D91] shrink-0" aria-hidden="true" />
            <span>Separate from visa-only country records · Updated for 2026 planning</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold text-[#0B3D91]">
            <a
              href="/tools/timeline-planner"
              onClick={(e) => handleInternalLink(e, '/tools/timeline-planner')}
              className="hover:underline inline-flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Visa Timeline Planner</span>
            </a>
            <a
              href="/tools/document-checklist"
              onClick={(e) => handleInternalLink(e, '/tools/document-checklist')}
              className="hover:underline inline-flex items-center gap-1"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Document Checklist</span>
            </a>
            <a
              href="/multi-country-planner"
              onClick={(e) => handleInternalLink(e, '/multi-country-planner')}
              className="hover:underline inline-flex items-center gap-1"
            >
              <Plane className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Multi-Country Planner</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
