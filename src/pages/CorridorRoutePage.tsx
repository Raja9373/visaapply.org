import React from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Globe,
  GraduationCap,
  Shield,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { getRelatedCorridors, getTopCorridorBySlug } from '../data/topCorridors20';
import { TopFreeToolsStrip } from '../components/TopFreeToolsStrip';
import { trackSeoEvent } from '../utils/analytics';
import { NotFoundPage } from './NotFoundPage';

interface CorridorRoutePageProps {
  slug: string;
  navigate: (path: string) => void;
}

export function CorridorRoutePage({ slug, navigate }: CorridorRoutePageProps) {
  const corridor = getTopCorridorBySlug(slug);

  if (!corridor) {
    return <NotFoundPage requestedPath={`/routes/${slug}`} navigate={navigate} />;
  }

  const destHubPath = `/country/${corridor.destinationCountrySlug}`;
  const matrixPath = `/${corridor.fromCode.toLowerCase()}-to-${corridor.toCode.toLowerCase()}`;
  const relatedCorridors = getRelatedCorridors(corridor, 6);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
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
              href="/routes"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate('/routes');
                }
              }}
              className="text-[#0B3D91] hover:underline font-semibold"
            >
              61,752 Visa Routes
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 font-bold">{corridor.shortLabel}</span>
          </nav>
          <span className="font-bold text-slate-500">
            {corridor.fromCode} &rarr; {corridor.toCode} &bull; {corridor.rpmTag}
          </span>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-[#0B3D91] to-[#072a68] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-3 py-1 rounded-full uppercase tracking-wide">
              <Shield className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              <span>Verified Official Sovereign Portal &bull; {corridor.officialDomain}</span>
            </span>
            <span className="inline-flex items-center gap-1 bg-white/10 border border-white/20 text-blue-100 px-3 py-1 rounded-full">
              Last Verified: {corridor.lastVerifiedDate} &bull; Typical Window: {corridor.processingTime}
            </span>
          </div>

          <div className="flex items-center gap-3 text-3xl sm:text-4xl font-black tracking-tight">
            <span aria-hidden="true">{corridor.fromFlag}</span>
            <ArrowRight className="w-6 h-6 text-blue-300 shrink-0" aria-hidden="true" />
            <span aria-hidden="true">{corridor.toFlag}</span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {corridor.title}
            </h1>
          </div>

          <p className="text-blue-100 text-sm sm:text-base max-w-3xl leading-relaxed">
            {corridor.summary}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={corridor.officialPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackSeoEvent('official_portal_outbound', {
                  slug: corridor.slug,
                  domain: corridor.officialDomain,
                })
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-colors"
            >
              <span>Apply on Official {corridor.officialDomain} Portal</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={destHubPath}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate(destHubPath);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors"
            >
              <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{corridor.toName} All 6 Visa Categories</span>
            </a>
            <a
              href={matrixPath}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate(matrixPath);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/25 text-blue-100 font-bold text-xs sm:text-sm rounded-xl transition-colors"
            >
              <span>{corridor.fromCode} &rarr; {corridor.toCode} Category Matrix</span>
            </a>
          </div>

          <p className="text-amber-200/95 text-xs font-semibold">
            Independent Guide Only: VisaApply.org charges $0 service fees and is not affiliated with {corridor.officialAuthority} or VFS Global.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Above-the-Fold 2026 Quick Visa Snapshot (7 Fields including Visa Status) */}
        <section
          aria-labelledby="quick-visa-snapshot-heading"
          className="bg-white rounded-2xl border-2 border-blue-200 shadow-sm p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-blue-50 text-[#0B3D91] border border-blue-200 px-3 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide">
                2026 Quick Visa Snapshot &bull; {corridor.shortLabel}
              </span>
              <h2 id="quick-visa-snapshot-heading" className="text-lg sm:text-xl font-black text-slate-900 mt-2">
                {corridor.fromName} to {corridor.toName}: Official Portal, Fees, Funds &amp; Stay Rules
              </h2>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg shrink-0">
              Official Authority: {corridor.officialAuthority}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>Visa Status</span>
              </div>
              <div className="text-sm font-black text-slate-900 leading-snug">{corridor.visaStatus}</div>
              <p className="text-[11px] text-slate-600">
                {corridor.entryType} &bull; Verified {corridor.lastVerifiedDate}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#0B3D91]" aria-hidden="true" />
                <span>Official Portal Link</span>
              </div>
              <div className="text-sm font-black text-slate-900">{corridor.officialAuthority}</div>
              <a
                href={corridor.officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackSeoEvent('official_portal_outbound', {
                    slug: corridor.slug,
                    domain: corridor.officialDomain,
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0B3D91] hover:underline break-all"
              >
                <span>{corridor.officialPortalUrl}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
              {corridor.secondaryPortalUrl && (
                <div>
                  <a
                    href={corridor.secondaryPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#0B3D91] hover:underline break-all"
                  >
                    <span>Secondary Official Portal</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>Visa Fee</span>
              </div>
              <div className="text-sm font-black text-slate-900 leading-snug">{corridor.visaFee}</div>
              <p className="text-[11px] text-emerald-900">
                $0 VisaApply.org markup. Pay mandatory fees only on official government or authorized VAC channels.
              </p>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-amber-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                <span>Processing Time</span>
              </div>
              <div className="text-sm font-black text-amber-950 leading-snug">{corridor.processingTime}</div>
              <p className="text-[11px] text-amber-900">
                Typical government processing range only; verify live wait times on the official portal.
              </p>
            </div>

            <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-4 space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-blue-900 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-[#0B3D91]" aria-hidden="true" />
                <span>Proof of Funds</span>
              </div>
              <div className="text-sm font-bold text-slate-900 leading-snug">{corridor.proofOfFunds}</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5 text-[#0B3D91]" aria-hidden="true" />
                <span>Validity</span>
              </div>
              <div className="text-sm font-black text-slate-900 leading-snug">{corridor.validity}</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5 md:col-span-2 lg:col-span-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#0B3D91]" aria-hidden="true" />
                <span>Stay Duration</span>
              </div>
              <div className="text-sm font-black text-slate-900 leading-snug">{corridor.stayDuration}</div>
            </div>
          </div>
        </section>

        {/* Key Requirements & Document Checklist */}
        <section
          aria-labelledby="corridor-requirements-heading"
          className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 id="corridor-requirements-heading" className="text-lg sm:text-xl font-extrabold text-slate-900">
              Mandatory Requirements &amp; Application Checklist ({corridor.shortLabel})
            </h2>
            <a
              href="/tools/document-checklist"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate('/tools/document-checklist');
                }
              }}
              className="text-xs font-extrabold text-[#0B3D91] hover:underline"
            >
              Open Interactive Document Checklist &rarr;
            </a>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700">
            {corridor.keyRequirements.map((req) => (
              <li
                key={req}
                className="flex items-start gap-2.5 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Detailed Practical Guide & Step-by-Step Filing Process */}
        <section
          aria-labelledby="corridor-step-guide-heading"
          className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-5"
        >
          <div>
            <h2 id="corridor-step-guide-heading" className="text-lg sm:text-xl font-extrabold text-slate-900">
              How to Apply for {corridor.fromName} to {corridor.toName} Visa (2026 Step-by-Step Guide)
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Practical consular submission guidance compiled strictly from official {corridor.officialAuthority} criteria.
            </p>
          </div>
          <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {corridor.guidanceParagraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
          <ol className="space-y-2.5 text-xs sm:text-sm text-slate-800 pt-1">
            {corridor.applicationSteps.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
              >
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0B3D91] text-white text-xs font-black shrink-0">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Contextual Student Companion Card on Student-Heavy Corridors */}
        {corridor.studyAbroadSlug && (
          <section
            aria-label="StudyAbroadFinder companion corridor"
            className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-800 uppercase tracking-wide">
                <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>International Student Companion</span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                Applying for University Admission Alongside Your {corridor.shortLabel} Student Visa?
              </h2>
              <p className="text-xs sm:text-sm text-slate-700">
                Compare verified university deadlines, tuition budgets, and scholarship timelines on StudyAbroadFinder.com for this corridor.
              </p>
            </div>
            <a
              href={`https://www.studyabroadfinder.com/routes/${corridor.studyAbroadSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white font-extrabold text-xs rounded-xl shrink-0 transition-colors"
            >
              <span>StudyAbroadFinder {corridor.shortLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </section>
        )}

        {/* Pre-Departure Essentials & Standalone High-RPM Tools */}
        <section
          aria-labelledby="pre-departure-essentials-heading"
          className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 id="pre-departure-essentials-heading" className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" aria-hidden="true" />
                <span>Pre-Departure Essentials &amp; Free Filing Tools ({corridor.shortLabel})</span>
              </h2>
              <p className="text-xs text-slate-600">
                Prepare compliant supporting documents, travel medical coverage, and international connectivity before appointment day.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {[
              { href: '/tools/visa-form-autofill', title: 'Smart Visa Form Auto-Fill Assistant', desc: '100% private local DS-160 / IRCC / UKVI / Schengen drafts & summary PDF' },
              { href: '/tools/visa-cover-letter-generator', title: 'Visa Cover Letter Generator', desc: 'Generate Schengen, UK, USA B1/B2 & Canada invitation/cover letters' },
              { href: '/tools/visa-photo-resizer-300-dpi', title: '300 DPI Visa Photo Resizer', desc: 'Exact US 2x2", Schengen 35x45mm & Canada 50x70mm crops' },
              { href: '/tools/schengen-bank-statement-calculator', title: 'Schengen Bank Statement Calculator', desc: 'Compute statutory daily funds + 20% recommended buffer' },
              { href: '/travel-insurance-compare', title: 'Travel Medical Insurance Compare', desc: '€30,000 Schengen & US/UK/Canada emergency coverage policies' },
              { href: '/forex-card-compare', title: 'Zero-Markup Forex Card Compare', desc: 'Minimize currency conversion markups on visa fees & flights' },
              { href: '/esim-249', title: 'Global eSIM Plans (249 Territories)', desc: `Instant mobile data upon landing in ${corridor.toName}` },
            ].map((tool) => (
              <a
                key={tool.href}
                href={tool.href}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate(tool.href);
                  }
                }}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50/70 hover:border-[#0B3D91] transition-colors block"
              >
                <div className="font-extrabold text-[#0B3D91]">{tool.title}</div>
                <div className="text-slate-600 mt-0.5">{tool.desc}</div>
              </a>
            ))}
          </div>
        </section>

        {/* Free Calculators & Checklists Strip */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-2 sm:p-4">
          <TopFreeToolsStrip onNavigate={navigate} theme="light" />
        </div>

        {/* Corridor FAQs (4 Visible FAQs matching JSON-LD) */}
        <section
          aria-labelledby="corridor-faq-heading"
          className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-4"
        >
          <h2 id="corridor-faq-heading" className="text-lg sm:text-xl font-extrabold text-slate-900">
            Frequently Asked Questions &mdash; {corridor.shortLabel} (2026)
          </h2>
          <div className="space-y-3">
            {corridor.faqs.map((faq) => (
              <div
                key={faq.question}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5"
              >
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">{faq.question}</h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Visa Corridors */}
        <section
          aria-labelledby="related-top-corridors-heading"
          className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 id="related-top-corridors-heading" className="text-lg font-extrabold text-slate-900">
                Other Top Searched Visa Corridors (2026)
              </h2>
              <p className="text-xs text-slate-600">
                Direct guides for high-demand international travel, study, and skilled work corridors.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-extrabold">
              <a
                href="/country"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/country');
                  }
                }}
                className="text-[#0B3D91] hover:underline"
              >
                All 249 Countries Directory &rarr;
              </a>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {relatedCorridors.map((rel) => {
              const relHref = `/routes/${rel.slug}`;
              return (
                <a
                  key={rel.slug}
                  href={relHref}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate(relHref);
                    }
                  }}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50/70 hover:border-[#0B3D91] transition-colors flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0" aria-hidden="true">
                      {rel.fromFlag} {rel.toFlag}
                    </span>
                    <span className="font-bold text-slate-900 truncate">{rel.shortLabel}</span>
                  </span>
                  <span className="text-[11px] font-bold text-[#0B3D91] shrink-0">Guide &rarr;</span>
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
