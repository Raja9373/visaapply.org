import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  ExternalLink,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  filterIntakes2027,
  INTAKES_2027_FAQ_HEADING,
  INTAKES_2027_FAQS,
  INTAKES_2027_H1,
  INTAKES_2027_PATHWAYS,
  INTAKES_2027_QUICK_ANSWER,
  type IntakeFilterKey,
  type IntakeStatus,
} from '../data/intakes2027';

interface Intakes2027PageProps {
  onNavigate: (path: string) => void;
}

const FILTER_OPTIONS: ReadonlyArray<{ key: IntakeFilterKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'Open Now', label: 'Open Now' },
  { key: 'Opening Jan 2027', label: 'Opening Jan 2027' },
  { key: 'PR', label: 'PR' },
  { key: 'Work Permit', label: 'Work Permit' },
];

function getStatusTextStyle(status: IntakeStatus): string {
  switch (status) {
    case 'Open Now':
      return 'text-emerald-800';
    case 'Opening Jan 2027':
      return 'text-[#0B3D91]';
    case 'Rolling / Draw-Based':
      return 'text-amber-800';
    default:
      return 'text-slate-700';
  }
}

export const Intakes2027Page: React.FC<Intakes2027PageProps> = ({ onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<IntakeFilterKey>('all');

  const filtered = useMemo(
    () => filterIntakes2027(INTAKES_2027_PATHWAYS, searchQuery, activeFilter),
    [searchQuery, activeFilter]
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
          <span className="text-slate-900 font-semibold">2027 PR &amp; Work Permit Intakes</span>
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
            <span>9 Destinations</span>
            <span aria-hidden="true">·</span>
            <span>{INTAKES_2027_PATHWAYS.length} Major Pathways</span>
            <span aria-hidden="true">·</span>
            <span>Official HTTPS Sources</span>
          </div>
        </div>

        {/* Hero / H1 */}
        <header className="max-w-4xl space-y-5 mb-10">
          <h1
            className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {INTAKES_2027_H1}
          </h1>

          {/* 40–60 Word Quick Answer Box directly below H1 */}
          <aside
            aria-label="Quick Answer"
            data-intakes-2027-quick-answer="true"
            className="bg-blue-50/80 border border-blue-200 rounded-xl p-4 sm:p-5 text-slate-900"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B3D91] mb-1.5">
              Quick Answer
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-800">
              {INTAKES_2027_QUICK_ANSWER}
            </p>
          </aside>
        </header>

        {/* Search & Filters */}
        <section
          aria-labelledby="intakes-tracker-heading"
          className="mb-12 space-y-5"
          data-intakes-2027-tracker="true"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <h2
                id="intakes-tracker-heading"
                className="text-2xl font-extrabold text-slate-900 tracking-tight"
              >
                Open, Rolling &amp; Upcoming 2027 Pathways
              </h2>
              <p className="text-sm text-slate-600">
                Filter by category or intake status. No unverified draw dates or caps are estimated;
                confirm live openings and salary floors directly on the linked official portal.
              </p>
            </div>
            <div className="text-xs text-slate-600 tabular-nums shrink-0">
              Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
              {INTAKES_2027_PATHWAYS.length} pathways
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
                placeholder="Search country, visa, or authority (e.g., Express Entry, 482, Blue Card)"
                aria-label="Search 2027 PR and work permit pathways"
                className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91]"
              />
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter pathways by status or category"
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
              <p>No 2027 pathways match your current search and filter.</p>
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
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-slate-500 tabular-nums flex flex-wrap items-center gap-1.5">
                        <span>{item.countryName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-bold ${getStatusTextStyle(item.status)}`}>
                          {item.status}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1">
                        {item.programName}
                      </h3>
                    </div>

                    <dl className="space-y-2 text-xs sm:text-[13px] border-t border-slate-100 pt-3">
                      <div>
                        <dt className="font-semibold text-slate-900">Intake Window</dt>
                        <dd className="text-slate-600 leading-relaxed">{item.intakeWindow}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900">Key Criteria Summary</dt>
                        <dd className="text-slate-600 leading-relaxed">{item.keyCriteriaSummary}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <a
                      href={item.officialPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#0B3D91] hover:underline"
                    >
                      <span>{item.officialAuthorityName}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    <a
                      href={item.internalProgramPath}
                      onClick={(e) => handleInternalLink(e, item.internalProgramPath)}
                      className="text-slate-600 hover:text-slate-900 hover:underline font-medium"
                    >
                      Country hub →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>Official Governance Notice:</strong> VisaApply.org is an independent directory
            and is not affiliated with any government immigration ministry. Always verify current
            statutory quotas, minimum salaries, draw dates, and occupation lists directly on the
            official government website before paying fees or signing contracts.
          </p>
        </section>

        {/* Visible FAQs (paired 1:1 with FAQPage JSON-LD) */}
        <section
          aria-labelledby="intakes-2027-faq-heading"
          className="mb-12 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <h2
            id="intakes-2027-faq-heading"
            className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
          >
            {INTAKES_2027_FAQ_HEADING}
          </h2>
          <div className="divide-y divide-slate-200">
            {INTAKES_2027_FAQS.map((faq) => (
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

        {/* Companion Tools */}
        <section
          aria-label="Related Immigration Planning Tools"
          className="border-t border-slate-200 pt-8 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm"
        >
          <div className="flex items-center gap-2 text-slate-600">
            <ShieldCheck className="w-4 h-4 text-[#0B3D91] shrink-0" aria-hidden="true" />
            <span>Zero fabricated caps or draw dates · Official HTTPS portals only</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold text-[#0B3D91]">
            <a
              href="/work-permit-guide"
              onClick={(e) => handleInternalLink(e, '/work-permit-guide')}
              className="hover:underline"
            >
              Work Permit Guide
            </a>
            <a
              href="/tools/eligibility-checker"
              onClick={(e) => handleInternalLink(e, '/tools/eligibility-checker')}
              className="hover:underline"
            >
              Eligibility Checker
            </a>
            <a
              href="/tools/timeline-planner"
              onClick={(e) => handleInternalLink(e, '/tools/timeline-planner')}
              className="hover:underline inline-flex items-center gap-1"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Timeline Planner</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
