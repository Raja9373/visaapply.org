import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  CUSTOMS_DUTY_FAQ_HEADING,
  CUSTOMS_DUTY_FAQS,
  CUSTOMS_DUTY_H1,
  CUSTOMS_DUTY_QUICK_ANSWER,
  CUSTOMS_DUTY_RULES,
  filterCustomsDutyRules,
  type CustomsFilterKey,
  type CustomsFilterTag,
} from '../data/customsDutyRules';

interface CustomsDutyGuidePageProps {
  onNavigate: (path: string) => void;
}

const FILTER_OPTIONS: ReadonlyArray<{ key: CustomsFilterKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'strict-biosecurity', label: 'Strict Biosecurity / Food' },
  { key: 'strict-vape-tobacco', label: 'Strict Vape / Tobacco Rules' },
  { key: 'shopping-hub', label: 'High-Profile Shopping Hubs' },
];

const TAG_LABELS: Record<CustomsFilterTag, string> = {
  'strict-biosecurity': 'Strict Biosecurity',
  'strict-vape-tobacco': 'Vape / Tobacco Rule',
  'shopping-hub': 'Shopping Hub',
};

export const CustomsDutyGuidePage: React.FC<CustomsDutyGuidePageProps> = ({
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<CustomsFilterKey>('all');

  const filtered = useMemo(
    () => filterCustomsDutyRules(CUSTOMS_DUTY_RULES, searchQuery, activeFilter),
    [searchQuery, activeFilter]
  );

  const handleInternalLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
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
          <span className="text-slate-900 font-semibold">Customs &amp; Duty-Free Guide</span>
        </nav>

        {/* Back link & unboxed metadata */}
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
            <span>{CUSTOMS_DUTY_RULES.length} Destinations</span>
            <span aria-hidden="true">·</span>
            <span>Official HTTPS Customs Portals</span>
            <span aria-hidden="true">·</span>
            <span>2026 Guide</span>
          </div>
        </div>

        {/* Hero / H1 */}
        <header className="max-w-4xl space-y-5 mb-10">
          <h1
            className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {CUSTOMS_DUTY_H1}
          </h1>

          {/* 40–60 Word Quick Answer Box directly below H1 */}
          <aside
            aria-label="Quick Answer"
            data-customs-duty-quick-answer="true"
            className="bg-blue-50/80 border border-blue-200 rounded-xl p-4 sm:p-5 text-slate-900"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B3D91] mb-1.5">
              Quick Answer
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-800">
              {CUSTOMS_DUTY_QUICK_ANSWER}
            </p>
          </aside>
        </header>

        {/* Search & Filters */}
        <section
          aria-labelledby="customs-directory-heading"
          className="mb-12 space-y-5"
          data-customs-duty-directory="true"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <h2
                id="customs-directory-heading"
                className="text-2xl font-extrabold text-slate-900 tracking-tight"
              >
                Country-by-Country Duty-Free Baggage &amp; Cash Limits
              </h2>
              <p className="text-sm text-slate-600">
                Typical adult tourist allowances are summarized below. Limits vary by age, origin
                (such as EU vs. non-EU arrivals), and residency status—always verify directly on the
                linked official customs authority portal.
              </p>
            </div>
            <div className="text-xs text-slate-600 tabular-nums shrink-0">
              Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
              {CUSTOMS_DUTY_RULES.length} countries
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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country, ISO code, or rule (e.g., Japan, SG, vape, gold)"
                aria-label="Search customs duty-free allowance rules"
                className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91]"
              />
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter customs rules by category"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = activeFilter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFilter(opt.key)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      active
                        ? 'bg-[#0B3D91] text-white border-[#0B3D91]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600 space-y-2">
              <p>No customs entries match your current search and filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
                className="text-xs font-semibold text-[#0B3D91] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item) => (
                <article
                  key={item.iso2}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-bold uppercase text-slate-600">
                          {item.iso2.toUpperCase()}
                        </span>
                        {item.tags.map((tag) => (
                          <React.Fragment key={tag}>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`font-semibold ${
                                tag === 'strict-vape-tobacco'
                                  ? 'text-rose-800'
                                  : tag === 'strict-biosecurity'
                                  ? 'text-amber-800'
                                  : 'text-[#0B3D91]'
                              }`}
                            >
                              {TAG_LABELS[tag]}
                            </span>
                          </React.Fragment>
                        ))}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1">
                        {item.countryName}
                      </h3>
                    </div>

                    <dl className="space-y-2 text-xs sm:text-[13px] border-t border-slate-100 pt-3">
                      <div>
                        <dt className="font-semibold text-slate-900">Alcohol Allowance</dt>
                        <dd className="text-slate-600 leading-relaxed">{item.alcoholAllowance}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900">Tobacco Allowance</dt>
                        <dd className="text-slate-600 leading-relaxed">{item.tobaccoAllowance}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900">Cash Declaration Threshold</dt>
                        <dd className="text-slate-700 leading-relaxed tabular-nums">
                          {item.cashDeclarationThreshold}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900">General Duty-Free Limit</dt>
                        <dd className="text-slate-600 leading-relaxed">
                          {item.generalDutyFreeLimit}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900">Key Restrictions</dt>
                        <dd className="text-slate-600 leading-relaxed">{item.restrictedNotes}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <a
                      href={item.officialCustomsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#0B3D91] hover:underline"
                    >
                      <span>{item.officialCustomsAuthority}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    <a
                      href={`/immigration/${item.iso2}`}
                      onClick={(e) => handleInternalLink(e, `/immigration/${item.iso2}`)}
                      className="text-slate-600 hover:text-slate-900 hover:underline font-medium shrink-0"
                    >
                      Visa hub →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>Official Governance Notice:</strong> VisaApply.org is an independent directory
            and is not affiliated with any government customs agency. Duty-free allowances,
            currency reporting thresholds, gold limits, and medication rules are subject to
            statutory revision—confirm final requirements on the destination&apos;s official customs
            portal before travel.
          </p>
        </section>

        {/* Visible FAQs (paired 1:1 with FAQPage JSON-LD) */}
        <section
          aria-labelledby="customs-duty-faq-heading"
          className="mb-12 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <h2
            id="customs-duty-faq-heading"
            className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
          >
            {CUSTOMS_DUTY_FAQ_HEADING}
          </h2>
          <div className="divide-y divide-slate-200">
            {CUSTOMS_DUTY_FAQS.map((faq) => (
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

        {/* Related Visa & Travel Tools */}
        <section
          aria-labelledby="customs-related-tools-heading"
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"
        >
          <div className="flex items-start gap-3 mb-4">
            <ShieldCheck className="w-5 h-5 text-[#0B3D91] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2
                id="customs-related-tools-heading"
                className="text-lg font-extrabold text-slate-900"
              >
                Related International Travel &amp; Entry Tools
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Plan your stay duration, pet import compliance, and visa application alongside
                customs rules.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
            <a
              href="/tools/schengen-calculator"
              onClick={(e) => handleInternalLink(e, '/tools/schengen-calculator')}
              className="border border-slate-200 rounded-xl p-3.5 hover:border-[#0B3D91] transition-colors font-semibold text-[#0B3D91] hover:underline"
            >
              Schengen 90/180-Day Calculator →
            </a>
            <a
              href="/pet-travel"
              onClick={(e) => handleInternalLink(e, '/pet-travel')}
              className="border border-slate-200 rounded-xl p-3.5 hover:border-[#0B3D91] transition-colors font-semibold text-[#0B3D91] hover:underline"
            >
              Pet Travel &amp; Rabies Titer Hub →
            </a>
            <a
              href="/immigration"
              onClick={(e) => handleInternalLink(e, '/immigration')}
              className="border border-slate-200 rounded-xl p-3.5 hover:border-[#0B3D91] transition-colors font-semibold text-[#0B3D91] hover:underline"
            >
              Global Immigration Hub (242 Countries) →
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CustomsDutyGuidePage;
