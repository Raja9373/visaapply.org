import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  DRIVING_PERMIT_RULES,
  filterDrivingPermitRules,
  IDP_FAQ_HEADING,
  IDP_FAQS,
  IDP_H1,
  IDP_QUICK_ANSWER,
  type IdpFilterKey,
} from '../data/drivingPermitRules';

interface InternationalDrivingPermitPageProps {
  onNavigate: (path: string) => void;
}

const FILTER_OPTIONS: ReadonlyArray<{ key: IdpFilterKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'left-hand', label: 'Left-Hand Traffic' },
  { key: 'right-hand', label: 'Right-Hand Traffic' },
  { key: 'strict-idp', label: 'Strict IDP Required' },
];

export const InternationalDrivingPermitPage: React.FC<
  InternationalDrivingPermitPageProps
> = ({ onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<IdpFilterKey>('all');

  const filtered = useMemo(
    () => filterDrivingPermitRules(DRIVING_PERMIT_RULES, searchQuery, activeFilter),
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
          <span className="text-slate-900 font-semibold">
            International Driving Permit (IDP)
          </span>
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
            <span>{DRIVING_PERMIT_RULES.length} Destinations</span>
            <span aria-hidden="true">·</span>
            <span>1949 Geneva &amp; 1968 Vienna Conventions</span>
            <span aria-hidden="true">·</span>
            <span>Official HTTPS Authorities</span>
          </div>
        </div>

        {/* Hero / H1 */}
        <header className="max-w-4xl space-y-5 mb-10">
          <h1
            className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {IDP_H1}
          </h1>

          {/* 40–60 Word Quick Answer Box directly below H1 */}
          <aside
            aria-label="Quick Answer"
            data-idp-quick-answer="true"
            className="bg-blue-50/80 border border-blue-200 rounded-xl p-4 sm:p-5 text-slate-900"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B3D91] mb-1.5">
              Quick Answer
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-800">
              {IDP_QUICK_ANSWER}
            </p>
          </aside>
        </header>

        {/* Search & Filters */}
        <section
          aria-labelledby="idp-directory-heading"
          className="mb-12 space-y-5"
          data-idp-directory="true"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <h2
                id="idp-directory-heading"
                className="text-2xl font-extrabold text-slate-900 tracking-tight"
              >
                Country-by-Country IDP &amp; Foreign License Rules
              </h2>
              <p className="text-sm text-slate-600">
                Compare driving side (left vs. right), 1949/1968 treaty status, and short-stay
                foreign license validity across 30 major travel and relocation destinations. Always
                carry your original home license alongside your physical IDP.
              </p>
            </div>
            <div className="text-xs text-slate-600 tabular-nums shrink-0">
              Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
              {DRIVING_PERMIT_RULES.length} countries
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
                placeholder="Search country, ISO code, or convention (e.g., Japan, JP, 1968)"
                aria-label="Search International Driving Permit rules"
                className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91]"
              />
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter countries by traffic side or IDP requirement"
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
              <p>No countries match your current search and filter.</p>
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
              {filtered.map((item) => {
                const isMandatory = item.idpRequired === 'Yes (Mandatory)';
                return (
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
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700">
                            {item.drivingSide}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              isMandatory ? 'text-rose-800' : 'text-[#0B3D91]'
                            }`}
                          >
                            {item.convention}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-1">
                          {item.countryName}
                        </h3>
                      </div>

                      <dl className="space-y-2 text-xs sm:text-[13px] border-t border-slate-100 pt-3">
                        <div>
                          <dt className="font-semibold text-slate-900">IDP Status</dt>
                          <dd
                            className={`leading-relaxed font-semibold ${
                              isMandatory ? 'text-rose-800' : 'text-emerald-800'
                            }`}
                          >
                            {item.idpRequired}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-900">
                            Short-Stay License Validity
                          </dt>
                          <dd className="text-slate-600 leading-relaxed">
                            {item.touristValiditySummary}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-900">Key Road Notes</dt>
                          <dd className="text-slate-600 leading-relaxed">
                            {item.keyRoadNotes}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <a
                        href={item.officialAuthorityUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#0B3D91] hover:underline"
                      >
                        <span>{item.officialAuthorityName}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                      <a
                        href={`/immigration/${item.iso2}`}
                        onClick={(e) =>
                          handleInternalLink(e, `/immigration/${item.iso2}`)
                        }
                        className="text-slate-600 hover:text-slate-900 hover:underline font-medium shrink-0"
                      >
                        Visa hub →
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>Official Governance Notice:</strong> VisaApply.org is an independent directory
            and does not issue International Driving Permits. Only authorized national automobile
            associations or transport ministries (such as RTO/Parivahan in India or AAA/AATA in the
            US) issue valid IDPs. Avoid unofficial online &ldquo;digital IDP&rdquo; sellers—always
            confirm rules on the linked official authority portal before driving abroad.
          </p>
        </section>

        {/* Visible FAQs (paired 1:1 with FAQPage JSON-LD) */}
        <section
          aria-labelledby="idp-faq-heading"
          className="mb-12 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <h2
            id="idp-faq-heading"
            className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
          >
            {IDP_FAQ_HEADING}
          </h2>
          <div className="divide-y divide-slate-200">
            {IDP_FAQS.map((faq) => (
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

        {/* Related Travel Tools */}
        <section
          aria-labelledby="idp-related-tools-heading"
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"
        >
          <div className="flex items-start gap-3 mb-4">
            <ShieldCheck className="w-5 h-5 text-[#0B3D91] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2
                id="idp-related-tools-heading"
                className="text-lg font-extrabold text-slate-900"
              >
                Related International Travel &amp; Entry Guides
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Pair your driving permit prep with customs baggage rules, Schengen stay limits, and
                destination visa requirements.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
            <a
              href="/customs-duty-guide"
              onClick={(e) => handleInternalLink(e, '/customs-duty-guide')}
              className="border border-slate-200 rounded-xl p-3.5 hover:border-[#0B3D91] transition-colors font-semibold text-[#0B3D91] hover:underline"
            >
              Customs &amp; Duty-Free Guide →
            </a>
            <a
              href="/tools/schengen-calculator"
              onClick={(e) => handleInternalLink(e, '/tools/schengen-calculator')}
              className="border border-slate-200 rounded-xl p-3.5 hover:border-[#0B3D91] transition-colors font-semibold text-[#0B3D91] hover:underline"
            >
              Schengen 90/180-Day Calculator →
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

export default InternationalDrivingPermitPage;
