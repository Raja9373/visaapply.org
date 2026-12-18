import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Filter,
  Globe,
  Search,
  Shield,
  Sparkles,
} from 'lucide-react';
import {
  ALL_PROGRAMMATIC_HUBS,
  PassportHubSpec,
  getHubCounts,
  getHubDestinationRows,
} from '../data/passportHubs20';
import { TopFreeToolsStrip } from '../components/TopFreeToolsStrip';

interface PassportPowerHubPageProps {
  hub: PassportHubSpec;
  navigate: (path: string) => void;
}

type StatusFilter = 'ALL' | 'Visa-Free' | 'Visa on Arrival' | 'eVisa' | 'Embassy / Pre-Visa';

export function PassportPowerHubPage({ hub, navigate }: PassportPowerHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  const counts = useMemo(() => getHubCounts(hub), [hub]);
  const allRows = useMemo(() => getHubDestinationRows(hub), [hub]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRows.filter((row) => {
      if (statusFilter !== 'ALL' && row.entryStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        row.toName.toLowerCase().includes(q) ||
        row.toCode.toLowerCase().includes(q) ||
        row.officialDomain.toLowerCase().includes(q) ||
        row.entryStatus.toLowerCase().includes(q)
      );
    });
  }, [allRows, searchQuery, statusFilter]);

  const siblingHubs = useMemo(
    () => ALL_PROGRAMMATIC_HUBS.filter((h) => h.routePath !== hub.routePath).slice(0, 8),
    [hub.routePath]
  );

  const badgeTone = (status: string) => {
    if (status === 'Visa-Free') return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    if (status === 'Visa on Arrival') return 'bg-teal-100 text-teal-900 border-teal-300';
    if (status === 'eVisa') return 'bg-blue-100 text-blue-900 border-blue-300';
    return 'bg-slate-100 text-slate-800 border-slate-300';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-medium flex-wrap">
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
            <a
              href="/country"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate('/country');
                }
              }}
              className="text-[#0B3D91] hover:underline font-semibold"
            >
              All 249 Countries Directory
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 font-bold">{hub.shortLabel}</span>
          </nav>
          <span className="font-bold text-emerald-700">
            Last Verified: 2026-12-16 &bull; {counts.total} Active Destinations
          </span>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0B3D91] to-[#072a68] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-3 py-1 rounded-full uppercase tracking-wide">
              <Shield className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              <span>Official Sovereign Portal Index &bull; $0 Service Fees</span>
            </span>
            <span className="inline-flex items-center gap-1 bg-white/10 border border-white/20 text-blue-100 px-3 py-1 rounded-full">
              2026 Verified Bilateral Dataset
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {hub.h1}
          </h1>

          <p className="text-blue-100 text-sm sm:text-base max-w-3xl leading-relaxed">
            {hub.introSummary}
          </p>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="bg-white/10 border border-white/20 rounded-xl p-3.5">
              <div className="text-2xl font-black text-white">{counts.visaFree}</div>
              <div className="text-[11px] font-bold text-emerald-200 uppercase tracking-wide">
                Visa-Free Destinations
              </div>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-xl p-3.5">
              <div className="text-2xl font-black text-white">{counts.voa}</div>
              <div className="text-[11px] font-bold text-teal-200 uppercase tracking-wide">
                Visa on Arrival (VOA)
              </div>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-xl p-3.5">
              <div className="text-2xl font-black text-white">{counts.eVisa}</div>
              <div className="text-[11px] font-bold text-blue-200 uppercase tracking-wide">
                Official Online eVisa
              </div>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-xl p-3.5">
              <div className="text-2xl font-black text-white">{counts.preVisa}</div>
              <div className="text-[11px] font-bold text-amber-200 uppercase tracking-wide">
                Embassy / Pre-Visa
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Schengen 2026 Checklist Block when kind === 'schengen' */}
        {hub.kind === 'schengen' && (
          <section
            aria-labelledby="schengen-checklist-block"
            className="bg-white rounded-2xl border-2 border-blue-200 shadow-xs p-5 sm:p-7 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h2 id="schengen-checklist-block" className="text-lg sm:text-xl font-black text-slate-900">
                  Mandatory 2026 Schengen Type C Document Checklist (€90 Adult Fee)
                </h2>
                <p className="text-xs text-slate-600">
                  Apply to your main-destination country (most nights) across the 29 European Schengen member states.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href="/tools/schengen-bank-statement-calculator"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/tools/schengen-bank-statement-calculator');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B3D91] text-white rounded-lg text-xs font-extrabold hover:bg-blue-900"
                >
                  Schengen Daily Funds Calculator &rarr;
                </a>
              </div>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-700">
              {[
                'Passport issued within last 10 years, valid 3+ months past Schengen departure with 2 blank pages',
                'Signed Schengen application form + compliant 35x45 mm (413x531 px @ 300 DPI) biometric photo',
                'Mandatory Schengen Travel Medical Insurance with minimum €30,000 coverage across all 29 states',
                '3–6 months bank-stamped statements proving member-state daily subsistence (~€45–€120/day)',
                'Round-trip flight reservation itinerary & confirmed hotel bookings or municipal sponsorship letter',
                'Cover letter detailing travel plan + employer NOC / business GST / university enrollment proof',
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Search & Entry Filter Table */}
        <section
          aria-labelledby="hub-directory-heading"
          className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 id="hub-directory-heading" className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#0B3D91]" aria-hidden="true" />
                <span>Verified Destination Entry Table ({filteredRows.length} Shown)</span>
              </h2>
              <p className="text-xs text-slate-600">
                Click any country for its full bilateral route snapshot, official portal URL, and 6 visa categories.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter country or official domain..."
                aria-label="Filter destination countries"
                className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by entry type">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 mr-1">
              <Filter className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Filter:</span>
            </span>
            {(['ALL', 'Visa-Free', 'Visa on Arrival', 'eVisa', 'Embassy / Pre-Visa'] as StatusFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-colors cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[#0B3D91] text-white border-[#0B3D91]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                }`}
              >
                {status === 'ALL' ? `All (${allRows.length})` : status}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="min-w-full divide-y divide-slate-200 text-xs sm:text-sm">
              <thead className="bg-slate-100 text-slate-700 text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 text-left font-extrabold">Destination</th>
                  <th className="px-4 py-3 text-left font-extrabold">Entry Status</th>
                  <th className="px-4 py-3 text-left font-extrabold">Typical Processing</th>
                  <th className="px-4 py-3 text-left font-extrabold">Official Portal</th>
                  <th className="px-4 py-3 text-right font-extrabold">Bilateral Guide</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredRows.map((row) => (
                  <tr key={row.toCode} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-900">
                      <a
                        href={`/country/${row.toCountrySlug}`}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                            e.preventDefault();
                            navigate(`/country/${row.toCountrySlug}`);
                          }
                        }}
                        className="inline-flex items-center gap-2 hover:text-[#0B3D91] hover:underline"
                      >
                        <span aria-hidden="true">{row.toFlag}</span>
                        <span>{row.toName}</span>
                      </a>
                      <div className="text-[11px] font-normal text-slate-500 mt-0.5">{row.maxStayNote}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${badgeTone(row.entryStatus)}`}>
                        {row.entryStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700 whitespace-nowrap">
                      {row.typicalWindow}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <a
                        href={row.officialPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                      >
                        <span>{row.officialDomain}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <a
                        href={`/routes/${row.corridorSlug}`}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                            e.preventDefault();
                            navigate(`/routes/${row.corridorSlug}`);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B3D91]/10 hover:bg-[#0B3D91] text-[#0B3D91] hover:text-white font-extrabold text-xs transition-colors"
                      >
                        Route Guide &rarr;
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* High-RPM Tools & Pre-Departure Essentials */}
        <section
          aria-labelledby="hub-essentials-heading"
          className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-4"
        >
          <h2 id="hub-essentials-heading" className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" aria-hidden="true" />
            <span>Pre-Departure Essentials &amp; Free Visa Utilities (2026)</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {[
              { href: '/tools/visa-cover-letter-generator', title: 'Visa Cover Letter Generator', desc: 'Instant Schengen, UK, US & Canada cover letter builder' },
              { href: '/tools/visa-photo-resizer-300-dpi', title: '300 DPI Visa Photo Resizer', desc: 'US 2x2", Schengen 35x45mm & Canada 50x70mm presets' },
              { href: '/tools/schengen-bank-statement-calculator', title: 'Schengen Bank Statement Calculator', desc: 'Compute statutory daily EUR subsistence & 20% buffer' },
              { href: '/travel-insurance-compare', title: 'Compare Travel Medical Insurance', desc: '€30,000 Schengen & US/UK/Canada compliant policies' },
              { href: '/forex-card-compare', title: 'Compare Zero-Markup Forex Cards', desc: 'Pay visa fees & international expenses without FX spreads' },
              { href: '/esim-249', title: 'Global Travel eSIM Coverage (249 Territories)', desc: 'Activate airport roaming immediately on arrival' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate(item.href);
                  }
                }}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50/70 hover:border-[#0B3D91] transition-colors block"
              >
                <div className="font-extrabold text-[#0B3D91]">{item.title}</div>
                <div className="text-slate-600 mt-0.5">{item.desc}</div>
              </a>
            ))}
          </div>
        </section>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-2 sm:p-4">
          <TopFreeToolsStrip onNavigate={navigate} theme="light" />
        </div>

        {/* 4 Visible FAQs */}
        <section
          aria-labelledby="hub-faq-heading"
          className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-4"
        >
          <h2 id="hub-faq-heading" className="text-lg sm:text-xl font-black text-slate-900">
            Frequently Asked Questions &mdash; {hub.shortLabel}
          </h2>
          <div className="space-y-3">
            {hub.faqs.map((faq) => (
              <details
                key={faq.question}
                open
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5"
              >
                <summary className="text-sm sm:text-base font-extrabold text-slate-900 cursor-pointer">
                  {faq.question}
                </summary>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pt-1">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Other Passport & Visa Hubs */}
        <section
          aria-labelledby="related-passport-hubs-heading"
          className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-4"
        >
          <h2 id="related-passport-hubs-heading" className="text-lg font-black text-slate-900">
            Explore Other 2026 Passport &amp; Filter Hubs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {siblingHubs.map((sib) => (
              <a
                key={sib.routePath}
                href={sib.routePath}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate(sib.routePath);
                  }
                }}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-[#0B3D91] font-bold text-slate-900 flex items-center gap-2 transition-colors"
              >
                <span aria-hidden="true">{sib.passportFlag}</span>
                <span className="truncate">{sib.shortLabel}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
