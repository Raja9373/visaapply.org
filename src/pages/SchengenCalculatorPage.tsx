import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  calculateSchengen90_180,
  getTodayUtcIso,
  SAMPLE_SCHENGEN_TRIPS,
  SCHENGEN_AREA_COUNTRIES,
  SCHENGEN_BORDERS_CODE_URL,
  SCHENGEN_CALC_FAQ_HEADING,
  SCHENGEN_CALC_FAQS,
  SCHENGEN_CALC_H1,
  SCHENGEN_CALC_QUICK_ANSWER,
  SCHENGEN_OFFICIAL_CALCULATOR_URL,
  type SchengenTrip,
} from '../data/schengenCalculator';

interface SchengenCalculatorPageProps {
  onNavigate?: (path: string) => void;
}

const STORAGE_KEY = 'visaapply_schengen_90_180_trips_v1';

function loadSavedTrips(): SchengenTrip[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SchengenTrip =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.entryDate === 'string' &&
        typeof item.exitDate === 'string'
    );
  } catch {
    return [];
  }
}

function makeTripId(): string {
  return `trip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const SchengenCalculatorPage: React.FC<SchengenCalculatorPageProps> = ({
  onNavigate,
}) => {
  const [trips, setTrips] = useState<SchengenTrip[]>(() => {
    const saved = loadSavedTrips();
    return saved.length > 0 ? saved : [];
  });
  const [referenceDate, setReferenceDate] = useState<string>(() => getTodayUtcIso());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
    } catch {
      // Ignore storage quota errors in restricted browser contexts
    }
  }, [trips, hydrated]);

  const result = useMemo(
    () => calculateSchengen90_180(trips, referenceDate),
    [trips, referenceDate]
  );

  const handleAddTrip = () => {
    setTrips((prev) => [
      ...prev,
      {
        id: makeTripId(),
        entryDate: referenceDate,
        exitDate: referenceDate,
        label: `Trip ${prev.length + 1}`,
      },
    ]);
  };

  const handleUpdateTrip = (
    id: string,
    field: 'entryDate' | 'exitDate' | 'label',
    value: string
  ) => {
    setTrips((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
  };

  const handleRemoveTrip = (id: string) => {
    setTrips((prev) => prev.filter((t) => t.id !== id));
  };

  const handleReset = () => {
    setTrips([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleLoadSample = () => {
    setTrips(SAMPLE_SCHENGEN_TRIPS.map((t) => ({ ...t })));
    setReferenceDate('2026-12-20');
  };

  const navigateSafe = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  const statusMeta =
    result.status === 'overstay'
      ? {
          label: 'Overstay Risk',
          classes: 'bg-rose-50 text-rose-800 border-rose-300',
          icon: <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />,
        }
      : result.status === 'near_limit'
        ? {
            label: 'Near Limit',
            classes: 'bg-amber-50 text-amber-900 border-amber-300',
            icon: <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />,
          }
        : {
            label: 'Safe',
            classes: 'bg-emerald-50 text-emerald-900 border-emerald-300',
            icon: <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />,
          };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Hero */}
      <section className="bg-gradient-to-b from-[#0B3D91] to-[#072a68] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-blue-200 flex items-center gap-1.5 flex-wrap">
            <a href="/" onClick={navigateSafe('/')} className="hover:text-white underline-offset-2 hover:underline">
              Home
            </a>
            <span aria-hidden="true">&rsaquo;</span>
            <a
              href="/tools/intelligence-hub"
              onClick={navigateSafe('/tools/intelligence-hub')}
              className="hover:text-white underline-offset-2 hover:underline"
            >
              Free Visa Planning Tools
            </a>
            <span aria-hidden="true">&rsaquo;</span>
            <span className="text-white font-semibold">Schengen 90/180-Day Calculator</span>
          </nav>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            {SCHENGEN_CALC_H1}
          </h1>

          <aside
            aria-label="Quick Answer"
            data-schengen-calc-quick-answer="true"
            className="bg-white/10 border border-blue-200/35 rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 text-sm sm:text-[15px] text-blue-50 leading-relaxed"
          >
            <p className="m-0">{SCHENGEN_CALC_QUICK_ANSWER}</p>
          </aside>

          <div className="flex flex-wrap items-center gap-3 text-xs text-blue-100">
            <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              100% Browser-Side UTC Math &bull; Saved Locally Only
            </span>
            <a
              href="/schengen-90-180-ees-etias-guide"
              onClick={navigateSafe('/schengen-90-180-ees-etias-guide')}
              className="underline hover:text-white font-semibold"
            >
              Read Schengen EES &amp; ETIAS 2026 Guide &rarr;
            </a>
          </div>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-8">
        {/* Live Results Summary */}
        <section
          aria-label="Schengen 90/180 Calculation Summary"
          className="bg-white rounded-2xl shadow-lg border border-slate-200 p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="space-y-1">
              <label
                htmlFor="schengen-ref-date"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-600"
              >
                Reference / Planned Entry Date (UTC)
              </label>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0B3D91] shrink-0" aria-hidden="true" />
                <input
                  id="schengen-ref-date"
                  type="date"
                  value={referenceDate}
                  onChange={(e) => setReferenceDate(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#0B3D91]"
                />
              </div>
              <p className="text-xs text-slate-500">
                180-day rolling window checked:{' '}
                <strong className="text-slate-700">{result.windowStartDate}</strong> to{' '}
                <strong className="text-slate-700">{result.windowEndDate}</strong>
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span
                data-schengen-status={result.status}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-extrabold ${statusMeta.classes}`}
              >
                {statusMeta.icon}
                {statusMeta.label}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Days Used (Last 180d)
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1" data-output="days-used">
                {result.daysUsed} <span className="text-sm font-semibold text-slate-500">/ 90</span>
              </div>
              {result.overstayDays > 0 && (
                <p className="text-xs font-bold text-rose-700 mt-1">
                  +{result.overstayDays} overstay day{result.overstayDays === 1 ? '' : 's'}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Days Remaining
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1" data-output="days-remaining">
                {result.daysRemaining}
              </div>
              <p className="text-xs text-slate-500 mt-1">Within rolling 180-day cap</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Max Continuous Stay
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1" data-output="max-stay">
                {result.maxContinuousStayDays}{' '}
                <span className="text-sm font-semibold text-slate-500">days</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">If entering {result.referenceDate}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Next Legal Entry Date
              </div>
              <div
                className="text-xl font-extrabold text-[#0B3D91] mt-1 font-mono"
                data-output="next-entry"
              >
                {result.nextEarliestLegalEntryDate}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {result.canEnterOnReferenceDate
                  ? 'Legal to enter on reference date'
                  : 'At 90-day cap on reference date'}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-600">
              <span>Rolling 90-day allowance usage</span>
              <span>{Math.min(100, Math.round((result.daysUsed / 90) * 100))}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  result.status === 'overstay'
                    ? 'bg-rose-600'
                    : result.status === 'near_limit'
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                }`}
                style={{ width: `${Math.min(100, Math.round((result.daysUsed / 90) * 100))}%` }}
              />
            </div>
          </div>
        </section>

        {/* Trip Editor */}
        <section
          aria-label="Past and Planned Schengen Trips"
          className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Past &amp; Planned Trips ({trips.length})
              </h2>
              <p className="text-xs text-slate-600">
                Entry and exit dates are both counted inclusively. Overlapping days are deduplicated automatically.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleAddTrip}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B3D91] hover:bg-blue-800 text-white text-xs font-bold cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Trip
              </button>
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-bold cursor-pointer transition-colors"
              >
                Load Sample Itinerary
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Trips
              </button>
            </div>
          </div>

          {trips.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-2">
              <p className="text-sm font-bold text-slate-800">No trips added yet.</p>
              <p className="text-xs text-slate-600">
                Click <strong>Add Trip</strong> to enter passport entry/exit stamps, or click{' '}
                <strong>Load Sample Itinerary</strong> to see an example calculation.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {trips.map((trip, idx) => {
                const breakdown = result.tripBreakdowns[idx];
                return (
                  <div
                    key={trip.id}
                    className={`rounded-xl border p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end ${
                      breakdown && !breakdown.isValid
                        ? 'border-rose-300 bg-rose-50/50'
                        : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="md:col-span-4">
                      <label
                        htmlFor={`trip-label-${trip.id}`}
                        className="block text-[11px] font-bold uppercase text-slate-600 mb-1"
                      >
                        Label (Optional)
                      </label>
                      <input
                        id={`trip-label-${trip.id}`}
                        type="text"
                        value={trip.label || ''}
                        onChange={(e) => handleUpdateTrip(trip.id, 'label', e.target.value)}
                        placeholder="e.g., Paris & Rome"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B3D91]"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label
                        htmlFor={`trip-entry-${trip.id}`}
                        className="block text-[11px] font-bold uppercase text-slate-600 mb-1"
                      >
                        Entry Date
                      </label>
                      <input
                        id={`trip-entry-${trip.id}`}
                        type="date"
                        value={trip.entryDate}
                        onChange={(e) => handleUpdateTrip(trip.id, 'entryDate', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B3D91]"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label
                        htmlFor={`trip-exit-${trip.id}`}
                        className="block text-[11px] font-bold uppercase text-slate-600 mb-1"
                      >
                        Exit Date
                      </label>
                      <input
                        id={`trip-exit-${trip.id}`}
                        type="date"
                        value={trip.exitDate}
                        onChange={(e) => handleUpdateTrip(trip.id, 'exitDate', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B3D91]"
                      />
                    </div>
                    <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2">
                      <div className="text-right text-xs">
                        {breakdown && breakdown.isValid ? (
                          <>
                            <div className="font-extrabold text-slate-900">
                              {breakdown.totalDays}d total
                            </div>
                            <div className="text-slate-500">
                              {breakdown.daysInWindow}d in window
                            </div>
                          </>
                        ) : (
                          <div className="font-bold text-rose-700">Exit &lt; Entry</div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveTrip(trip.id)}
                        aria-label={`Remove ${trip.label || `trip ${idx + 1}`}`}
                        className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-rose-700 hover:border-rose-200 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rounded-xl bg-blue-50 border border-blue-200 p-3.5 text-xs text-blue-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <span>
              <strong>Official EU Verification:</strong> Always double-check final admission limits on the European Commission&apos;s official short-stay calculator before travel.
            </span>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={SCHENGEN_OFFICIAL_CALCULATOR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#0B3D91] hover:underline"
              >
                EU Short-Stay Calculator
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={SCHENGEN_BORDERS_CODE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#0B3D91] hover:underline"
              >
                EU Regulation 2016/399
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* Schengen 29 Member States Reference */}
        <section
          aria-label="Schengen Area Countries Reference"
          className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Schengen Area Member States ({SCHENGEN_AREA_COUNTRIES.length} Countries — Combined 90-Day Pool)
              </h2>
              <p className="text-xs text-slate-600">
                Days spent in any of these countries count toward the same single 90/180-day limit.
              </p>
            </div>
            <a
              href="/tools/schengen-bank-statement-calculator"
              onClick={navigateSafe('/tools/schengen-bank-statement-calculator')}
              className="text-xs font-bold text-[#0B3D91] hover:underline shrink-0"
            >
              Schengen Bank Statement Calculator &rarr;
            </a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-xs">
            {SCHENGEN_AREA_COUNTRIES.map((country) => (
              <a
                key={country.code}
                href={`/immigration/${country.code}`}
                onClick={navigateSafe(`/immigration/${country.code}`)}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 font-semibold text-slate-800 hover:text-[#0B3D91] transition-colors flex items-center justify-between gap-1"
              >
                <span className="truncate">{country.name}</span>
                <span className="text-[10px] font-mono text-slate-500 uppercase">
                  {country.code}
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* Visible FAQs */}
        <section
          aria-label="Frequently Asked Questions"
          className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            {SCHENGEN_CALC_FAQ_HEADING}
          </h2>
          <div className="space-y-3">
            {SCHENGEN_CALC_FAQS.map((faq) => (
              <details
                key={faq.question}
                open
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <summary className="font-bold text-sm text-slate-900 cursor-pointer">
                  {faq.question}
                </summary>
                <p className="mt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
