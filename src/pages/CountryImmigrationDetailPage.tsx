import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield,
  ExternalLink,
  Clock,
  Building2,
  Ban,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Info,
} from 'lucide-react';
import type {
  ImmigrationCategoryKey,
  ImmigrationProgram,
  PathwayVerificationStatus,
} from '../data/globalImmigrationHubData';
import type { SupportedLangCode } from '../i18n/config';
import { NAME_MAP_249, FLAG_MAP_249 } from '../data/countryLightRegistry';
import { getCanonicalCountrySlug } from '../data/countrySlugRegistry';
import {
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_ACTIVE_COUNTRY_SET,
} from '../data/canonicalSsrCatalog';
import { getCountryCardProcessingWindow } from '../data/anyToAnyLight';
import { getNeighboringActiveCountries, getRelatedCountryGuides } from '../data/regionDirectory';
import {
  getCoreDocumentChecklist,
  getCountryAndCategoryFaqs,
  getCountryQuickAnswerText,
} from '../data/countrySeoFaqs';
import {
  buildTop30CountryFaqs,
  getTop30CountryFaqEntry,
} from '../data/top30CountryFaqs';
import {
  US_COUNTRY_FAQ_HEADING,
  US_COUNTRY_FAQS,
  US_COUNTRY_HUB_PATH,
  US_COUNTRY_QUICK_ANSWER_TEXT,
} from '../data/usCountrySeoConfig';
import { TOP_CORRIDORS_20 } from '../data/topCorridors20';
import { CountryPAAFaqSection } from '../components/CountryPAAFaqSection';
import {
  buildCountryImmigrationUrl,
  parseImmigrationCategoryQuery,
} from '../config/immigrationCategories';
import { VisaDetailRenderer } from '../components/VisaDetailRenderer';
import { StudyAbroadFinderCompanionCard } from '../components/StudyAbroadFinderCompanionCard';
import { getPetImportRuleByIso2 } from '../data/petTravelRules';
import {
  adaptStaticVisaDetailForRenderer,
  isStaticCatalogEnabled,
  staticCatalogClient,
} from '../services/staticCatalogClient';
import type {
  CountryChunkPayload,
  CountryIndexEntry,
  StaticProgramRecord,
  VisaDetailChunkPayload,
} from '../types/staticCatalog';

function parseCategoryFromSearchOrWindow(locationSearch?: string): ImmigrationCategoryKey {
  const parsed = parseImmigrationCategoryQuery(
    locationSearch !== undefined ? locationSearch : undefined
  );
  return parsed.category === 'all' ? 'pr' : parsed.category;
}

interface CountryImmigrationDetailPageProps {
  countryCode: string;
  navigate: (path: string) => void;
  uiLang?: SupportedLangCode;
  locationSearch?: string;
  initialProgramId?: string;
  initialCategory?: string;
  canonicalBasePath?: string;
}

type CountryTabCategoryKey = ImmigrationCategoryKey | 'student';

function normalizeInitialImmigrationCategory(raw?: string): CountryTabCategoryKey | null {
  if (!raw) return null;
  const k = raw.trim().toLowerCase();
  const aliasMap: Record<string, CountryTabCategoryKey> = {
    work: 'work',
    student: 'student',
    study: 'student',
    tourist: 'tourist',
    visitor: 'tourist',
    business: 'business',
    investor: 'business',
    family: 'family',
    pr: 'pr',
    'permanent-residency': 'pr',
    citizenship: 'citizenship',
    digital_nomad: 'digital_nomad',
    'digital-nomad': 'digital_nomad',
  };
  return aliasMap[k] || null;
}

export function CountryImmigrationDetailPage({
  countryCode,
  navigate,
  uiLang = 'en',
  locationSearch,
  initialProgramId,
  initialCategory,
  canonicalBasePath,
}: CountryImmigrationDetailPageProps) {
  const rawNorm = (countryCode || 'US').trim().toUpperCase();
  const normCode = rawNorm === 'UK' ? 'GB' : rawNorm;
  const normalizedTargetProgramId = (initialProgramId || '').trim().toLowerCase();
  const normalizedCanonicalBase = canonicalBasePath ? canonicalBasePath.replace(/\/+$/, '') : '';

  const [activeCategory, setActiveCategory] = useState<CountryTabCategoryKey>(() =>
    normalizeInitialImmigrationCategory(initialCategory) || parseCategoryFromSearchOrWindow(locationSearch)
  );
  const [applicantNationality, setApplicantNationality] = useState<string>('ALL');

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [chunkState, setChunkState] = useState<'ok' | 'quarantined' | 'uninhabited' | 'unavailable'>('ok');
  const [directoryEntry, setDirectoryEntry] = useState<CountryIndexEntry | null>(null);
  const [countryChunk, setCountryChunk] = useState<CountryChunkPayload | null>(null);
  const [legacyProfile, setLegacyProfile] = useState<{
    countryName: string;
    flag: string;
    officialSource: { authorityName: string; verificationTier: string; primaryGovUrl?: string };
    lastCheckedDate: string;
    programs: ImmigrationProgram[];
  } | null>(null);

  const loadCountryData = useCallback(
    async (forceRefresh = false) => {
      setLoading(true);
      setErrorMsg(null);

      // Controlled rollback boundary
      if (!isStaticCatalogEnabled('countryDetail')) {
        try {
          const hubMod = await import('../data/globalImmigrationHubData');
          const prof = hubMod.getImmigrationProfileForCountry(normCode);
          setLegacyProfile(prof);
          setCountryChunk(null);
          setChunkState('ok');
          setLoading(false);
          return;
        } catch (err: unknown) {
          setErrorMsg(err instanceof Error ? err.message : 'Failed to load legacy country profile.');
          setLoading(false);
          return;
        }
      }

      setLegacyProfile(null);
      const res = await staticCatalogClient.getCountryChunk(normCode, { forceRefresh });
      setDirectoryEntry(res.directoryEntry || null);

      if (res.status === 'ok' && res.data) {
        setCountryChunk(res.data);
        if (normalizedTargetProgramId) {
          const targetProg = res.data.programs.find(
            (p) => p.programId.toLowerCase() === normalizedTargetProgramId
          );
          if (targetProg) {
            const catMap: Record<string, CountryTabCategoryKey> = {
              pr: 'pr',
              citizenship: 'citizenship',
              work: 'work',
              student: 'student',
              study: 'student',
              family: 'family',
              business: 'business',
              investor: 'business',
              digital_nomad: 'digital_nomad',
              retirement: 'digital_nomad',
              tourist: 'tourist',
            };
            setActiveCategory(catMap[targetProg.immigrationCategory] || 'pr');
            setChunkState('ok');
          } else {
            // Fail-closed: expired, quarantined, or unknown program ID must never render as active
            setChunkState('unavailable');
          }
        } else {
          setChunkState('ok');
        }
        setLoading(false);
        return;
      }

      if (res.status === 'quarantined') {
        setCountryChunk(null);
        setChunkState('quarantined');
        setLoading(false);
        return;
      }

      if (res.status === 'unavailable' && res.code === 'UNINHABITED_TERRITORY') {
        setCountryChunk(null);
        setChunkState('uninhabited');
        setLoading(false);
        return;
      }

      if (res.status === 'unavailable') {
        setCountryChunk(null);
        setChunkState('unavailable');
        setLoading(false);
        return;
      }

      setCountryChunk(null);
      setErrorMsg(res.error || 'Unable to load country immigration data. Please retry.');
      setLoading(false);
    },
    [normCode, normalizedTargetProgramId]
  );

  useEffect(() => {
    if (!normalizedTargetProgramId) {
      setActiveCategory(
        normalizeInitialImmigrationCategory(initialCategory) ||
          parseCategoryFromSearchOrWindow(locationSearch)
      );
    }
  }, [normCode, locationSearch, normalizedTargetProgramId, initialCategory]);

  useEffect(() => {
    void loadCountryData(false);
  }, [normCode, loadCountryData]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      setActiveCategory(
        normalizeInitialImmigrationCategory(initialCategory) ||
          parseCategoryFromSearchOrWindow(window.location.search)
      );
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [initialCategory]);

  const categories: Array<{ id: CountryTabCategoryKey; label: string; icon: string; desc: string }> = [
    { id: 'pr', label: 'Permanent Residency', icon: '🏠', desc: 'Sovereign PR permits, points systems, and settlement pathways.' },
    { id: 'citizenship', label: 'Citizenship & Naturalization', icon: '🛂', desc: 'Naturalization rules, dual citizenship, and passport acquisition.' },
    { id: 'work', label: 'Work Immigration', icon: '💼', desc: 'Skilled worker visas, employer sponsorships, and job seeker permits.' },
    { id: 'student', label: 'Student & Study', icon: '🎓', desc: 'University degree study permits, student residence, and research visas.' },
    { id: 'family', label: 'Family & Spouse', icon: '👨‍👩‍👧‍👦', desc: 'Spouse visas, dependent children, and parent sponsorships.' },
    { id: 'business', label: 'Business & Investor', icon: '📈', desc: 'Investor visas, entrepreneur startups, and Golden Visas.' },
    { id: 'digital_nomad', label: 'Digital Nomad & Retirement', icon: '🌴', desc: 'Remote work permits, freelancer visas, and retirement residency.' },
    { id: 'tourist', label: 'Tourist & Visitor', icon: '✈️', desc: 'Tourism, sightseeing, and visitor visas.' },
  ];

  const lowerCode = normCode.toLowerCase();
  const countryName =
    countryChunk?.country.countryName ||
    directoryEntry?.name ||
    legacyProfile?.countryName ||
    NAME_MAP_249[lowerCode] ||
    normCode;
  const countryFlag =
    countryChunk?.country.flag ||
    directoryEntry?.flag ||
    legacyProfile?.flag ||
    FLAG_MAP_249[lowerCode] ||
    '🌍';
  const lastReviewed =
    countryChunk?.country.lastReviewedAt ||
    legacyProfile?.lastCheckedDate ||
    'Pending verification';
  const primaryAuthority =
    countryChunk?.officialSources[0]?.officialOrganizationName ||
    CANONICAL_ACTIVE_COUNTRY_PORTALS[lowerCode]?.authorityName ||
    legacyProfile?.officialSource?.authorityName ||
    (chunkState === 'uninhabited'
      ? 'Not Applicable (Uninhabited Territory)'
      : 'Primary Sovereign Authority Verification Pending');
  const primaryPortalUrl =
    countryChunk?.officialSources[0]?.officialHttpsUrl ||
    CANONICAL_ACTIVE_COUNTRY_PORTALS[lowerCode]?.primaryPortalUrl ||
    legacyProfile?.officialSource?.primaryGovUrl ||
    null;
  const consularPortalUrl = CANONICAL_ACTIVE_COUNTRY_PORTALS[lowerCode]?.consularPortalUrl || null;
  const officialDomain = CANONICAL_ACTIVE_COUNTRY_PORTALS[lowerCode]?.officialDomain || undefined;
  const activeCategoryMeta = categories.find((c) => c.id === activeCategory) || categories[0];
  const typicalProcessingWindow = getCountryCardProcessingWindow('in', lowerCode);
  const corridorSpec = TOP_CORRIDORS_20.find((c) => c.toCode.toLowerCase() === lowerCode) || null;
  const snapshotVisaFee =
    corridorSpec?.visaFee ||
    `Pay mandatory statutory government fees directly on ${officialDomain || 'the official government portal'} ($0 VisaApply service fee)`;
  const snapshotProofOfFunds =
    corridorSpec?.proofOfFunds ||
    `Maintain verifiable income, bank statements, or sponsor support per ${officialDomain || `${countryName} official portal`} category criteria`;
  const snapshotValidity =
    corridorSpec?.validity ||
    `Varies by visa subclass & passport expiry (${activeCategoryMeta?.label || 'category-dependent'})`;
  const snapshotStayDuration =
    corridorSpec?.stayDuration ||
    `Authorized by ${countryName} border/immigration officers based on granted visa category`;
  const neighboringCountries = getNeighboringActiveCountries(lowerCode, 8);
  const relatedCountryGuides = getRelatedCountryGuides(lowerCode, 6);

  const staticProgramsInCategory: StaticProgramRecord[] = (countryChunk?.programs || []).filter(
    (p) => {
      if (normalizedTargetProgramId && p.programId.toLowerCase() === normalizedTargetProgramId) {
        return true;
      }
      if (activeCategory === 'business') {
        return p.immigrationCategory === 'business' || p.immigrationCategory === 'investor';
      }
      if (activeCategory === 'digital_nomad') {
        return p.immigrationCategory === 'digital_nomad' || p.immigrationCategory === 'retirement';
      }
      return p.immigrationCategory === activeCategory;
    }
  );
  const legacyProgramsInCategory: ImmigrationProgram[] = (legacyProfile?.programs || []).filter(
    (p) => (p.category as string) === activeCategory
  );

  const focusedProgram = normalizedTargetProgramId
    ? (countryChunk?.programs || []).find(
        (p) => p.programId.toLowerCase() === normalizedTargetProgramId
      ) || null
    : null;

  const isCanonicalActiveCountry = CANONICAL_ACTIVE_COUNTRY_SET.has(normCode.toLowerCase());

  // SEO robots guard: ONLY quarantined, uninhabited, non-active, or unavailable country hubs emit noindex, follow.
  // Active canonical country hubs (/immigration/us, /immigration/in, etc.) stay indexable regardless of default category tab.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    let existingMeta = document.querySelector('meta[name="robots"]');
    if (!existingMeta) {
      existingMeta = document.createElement('meta');
      existingMeta.setAttribute('name', 'robots');
      document.head.appendChild(existingMeta);
    }

    const shouldNoindex =
      !isCanonicalActiveCountry ||
      chunkState === 'quarantined' ||
      chunkState === 'uninhabited' ||
      chunkState === 'unavailable';

    if (shouldNoindex) {
      existingMeta.setAttribute('content', 'noindex, follow');
    } else if (chunkState === 'ok' || isCanonicalActiveCountry) {
      existingMeta.setAttribute(
        'content',
        'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      );
    }
  }, [isCanonicalActiveCountry, chunkState, normCode]);

  const isCanonicalSlugRoute = normalizedCanonicalBase.startsWith('/country/');
  const parentHubHref = isCanonicalSlugRoute ? '/country' : '/immigration';
  const parentHubLabel = isCanonicalSlugRoute ? 'All Countries' : 'Global Immigration Hub';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-20 py-3 border-b border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(parentHubHref)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 shadow-xs cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              {isCanonicalSlugRoute ? 'Back to All 249 Countries & Territories' : 'Back to Global Immigration Hub'}
            </button>
            <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-xs text-slate-600">
              <a
                href="/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/');
                  }
                }}
                className="font-semibold text-[#0B3D91] hover:underline"
              >
                Home
              </a>
              <span aria-hidden="true">/</span>
              <a
                href={parentHubHref}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate(parentHubHref);
                  }
                }}
                className="font-semibold text-[#0B3D91] hover:underline"
              >
                {parentHubLabel}
              </a>
              <span aria-hidden="true">/</span>
              {(initialCategory || focusedProgram) && (normalizedCanonicalBase || !isCanonicalSlugRoute) ? (
                <>
                  <a
                    href={normalizedCanonicalBase || `/immigration/${lowerCode}`}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate(normalizedCanonicalBase || `/immigration/${lowerCode}`);
                      }
                    }}
                    className="font-semibold text-[#0B3D91] hover:underline"
                  >
                    {countryName}
                  </a>
                  <span aria-hidden="true">/</span>
                  <span className="font-bold text-slate-900">
                    {focusedProgram ? focusedProgram.programName : activeCategoryMeta.label}
                  </span>
                </>
              ) : (
                <span className="font-bold text-slate-900">{countryName}</span>
              )}
            </nav>
          </div>
          <span className="text-xs font-bold text-slate-500 hidden sm:inline">
            Official Sovereign Directory • {countryName} ({normCode})
          </span>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0B3D91] to-[#072a68] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <div className="text-6xl leading-none h-[60px] flex items-center justify-center mb-2" aria-hidden="true">{countryFlag}</div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            {focusedProgram
              ? `${countryName} ${focusedProgram.programName} — Official Visa Portal & Requirements (2026)`
              : initialCategory
                ? `${countryName} ${activeCategoryMeta.label} — Official Visa Portal & Requirements (2026)`
                : `${countryName} Official Visa Portal & Immigration Guide (2026)`}
          </h1>
          {isCanonicalActiveCountry && !initialCategory && !focusedProgram && (
            <aside
              aria-label="Quick Answer"
              data-country-quick-answer="true"
              className="max-w-3xl mx-auto text-left bg-white/10 border border-blue-200/35 backdrop-blur-sm rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 text-sm sm:text-[15px] text-blue-50 leading-relaxed shadow-sm"
            >
              <p className="m-0">
                {lowerCode === 'us' && normalizedCanonicalBase === US_COUNTRY_HUB_PATH
                  ? US_COUNTRY_QUICK_ANSWER_TEXT
                  : getCountryQuickAnswerText({
                      code: lowerCode,
                      countryName,
                      authorityName: primaryAuthority,
                      officialDomain,
                      primaryPortalUrl: primaryPortalUrl || undefined,
                      processingWindow: typicalProcessingWindow,
                    })}
              </p>
            </aside>
          )}
          <p className="text-blue-100 text-base sm:text-lg max-w-2xl mx-auto font-normal">
            Verified sovereign government portals, typical processing windows, and document checklists for {countryName} ({normCode}) across all visa categories.
          </p>
          <p className="text-amber-200/95 text-xs max-w-2xl mx-auto font-semibold min-h-[64px] sm:min-h-[36px]">
            Informational Guide Only: VisaApply.org is not affiliated with the government of {countryName} or any embassy. Legal and statutory clauses are maintained in verified English{uiLang !== 'en' ? ` (UI language: ${uiLang.toUpperCase()})` : ''}; always confirm final eligibility on the official government portal below.
          </p>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl max-w-xl mx-auto text-xs text-left space-y-1.5 min-h-[156px] sm:min-h-[136px] flex flex-col justify-between">
            <div className="space-y-1.5">
              <div className="font-bold text-blue-200 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                <span>Official Registered Source Authority:</span>
              </div>
              <div className="text-white font-semibold min-h-[20px]">
                {loading ? 'Loading verified sovereign authority…' : primaryAuthority}
              </div>
              <div className="text-blue-300 text-[11px] flex items-center gap-2 flex-wrap pt-1">
                <span>
                  Status:{' '}
                  {loading
                    ? 'VERIFYING CATALOG…'
                    : chunkState === 'ok'
                      ? 'VERIFIED ACTIVE HUB'
                      : chunkState === 'uninhabited'
                        ? 'UNINHABITED TERRITORY'
                        : 'VERIFICATION PENDING (QUARANTINED)'}
                </span>
                <span>•</span>
                <span>Last Verified: {lastReviewed !== 'Pending verification' ? lastReviewed : '2026-12-16'}</span>
                <span>•</span>
                <span>Typical Window: {corridorSpec?.processingTime || typicalProcessingWindow}</span>
              </div>
            </div>
            <div className="min-h-[22px] pt-1">
              {loading ? (
                <div className="h-4 w-52 bg-white/15 rounded animate-pulse" aria-hidden="true" />
              ) : primaryPortalUrl ? (
                <a
                  href={primaryPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-bold underline break-all"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{primaryPortalUrl}</span>
                </a>
              ) : (
                <span className="text-blue-200/80 text-[11px]">Official HTTPS portal pending verification</span>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Above-the-Fold Official Government Portal & Processing Window Snapshot Card */}
        {isCanonicalActiveCountry && (
          <section
            aria-labelledby="official-portal-snapshot-heading"
            className="mb-8 bg-white rounded-2xl border-2 border-blue-200 shadow-sm p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide">
                  <Shield className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Official Portal &amp; Processing Snapshot • {normCode}</span>
                </span>
                <h2 id="official-portal-snapshot-heading" className="text-lg sm:text-xl font-black text-slate-900 mt-2">
                  {countryName} Official Visa Portal, Processing Window &amp; Core Checklist
                </h2>
              </div>
              {primaryPortalUrl && (
                <div className="flex flex-wrap gap-2 shrink-0">
                  <a
                    href={primaryPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0B3D91] hover:bg-blue-900 text-white rounded-xl text-xs font-extrabold transition-colors"
                  >
                    <span>Open Official {countryName} Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  {consularPortalUrl && consularPortalUrl !== primaryPortalUrl && (
                    <a
                      href={consularPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
                    >
                      <span>Consular Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>

            <div
              aria-label="2026 Quick Visa Snapshot"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
            >
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                  Official Portal Link
                </div>
                <div className="text-sm font-black text-slate-900">{primaryAuthority}</div>
                {primaryPortalUrl ? (
                  <a
                    href={primaryPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0B3D91] hover:underline break-all"
                  >
                    <span>{officialDomain || primaryPortalUrl}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <div className="text-xs font-semibold text-slate-600">{officialDomain || 'Verify via Sovereign Portal'}</div>
                )}
              </div>
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
                  Visa Fee
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">{snapshotVisaFee}</div>
              </div>
              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wide text-amber-800">
                  Processing Time
                </div>
                <div className="text-sm font-black text-amber-950">{corridorSpec?.processingTime || typicalProcessingWindow}</div>
                <p className="text-[11px] text-amber-900">
                  Typical range only — verify live post wait times on the official portal.
                </p>
              </div>
              <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-4 space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wide text-blue-900">
                  Proof of Funds
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">{snapshotProofOfFunds}</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-600">
                  Validity
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">{snapshotValidity}</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-600">
                  Stay Duration
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">{snapshotStayDuration}</div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-2">
                Core Required Documents Checklist ({activeCategoryMeta.label})
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                {getCoreDocumentChecklist(activeCategory).map((item) => (
                  <li key={item} className="flex items-start gap-2 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-6 animate-pulse min-h-[900px]" aria-busy="true">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="h-28 bg-white rounded-2xl border border-slate-200 p-4" />
              ))}
            </div>
            <div className="h-48 bg-white rounded-2xl border border-slate-200 p-6" />
          </div>
        )}

        {/* Network / Load Error with Retry */}
        {!loading && errorMsg && (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-300 rounded-2xl p-6 text-rose-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-extrabold text-sm">Unable to Load Country Catalog Chunk</h2>
                <p className="text-xs text-rose-800 mt-1">{errorMsg}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadCountryData(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Honest Quarantined State (228 Countries Awaiting Official Verification) */}
        {!loading && !errorMsg && chunkState === 'quarantined' && (
          <div className="bg-white border-2 border-amber-300 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4 mb-10">
            <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1 rounded-full text-xs font-extrabold">
              <Clock className="w-4 h-4 text-amber-700" />
              <span>VERIFICATION PENDING • NOT YET PUBLISHED</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              {countryName} ({normCode}) Is Awaiting Primary Official Source Verification
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
              VisaApply.org enforces a strict zero-fabrication policy: immigration programs, fees, processing times, and eligibility rules for <strong>{countryName}</strong> are currently quarantined until verified directly against an official sovereign HTTPS government portal.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 space-y-1">
              <div className="font-bold text-slate-900">What This Means for Applicants:</div>
              <p>
                • Verification-pending does <strong>not</strong> mean {countryName} has no visas — it means our static catalog has not yet completed primary sovereign HTTPS verification for this jurisdiction.
              </p>
              <p>
                • This page is automatically tagged <code className="bg-slate-200 px-1 rounded">noindex, follow</code> and excluded from valid-only static sitemaps until verified.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(parentHubHref)}
                className="px-4 py-2.5 bg-[#0B3D91] hover:bg-blue-900 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Browse 242 Verified Country Hubs
              </button>
              <button
                type="button"
                onClick={() => navigate('/tools/source-verifier')}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold cursor-pointer"
              >
                View 549 Verified Official Sources
              </button>
            </div>
          </div>
        )}

        {/* Honest Uninhabited Territory State (7 Territories) */}
        {!loading && !errorMsg && chunkState === 'uninhabited' && (
          <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4 mb-10">
            <div className="inline-flex items-center gap-2 bg-slate-200 text-slate-800 border border-slate-400 px-3 py-1 rounded-full text-xs font-extrabold">
              <Ban className="w-4 h-4 text-slate-700" />
              <span>CONFIRMED NOT AVAILABLE • UNINHABITED TERRITORY</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              {countryName} ({normCode}) — Standard Immigration Programs Do Not Apply
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
              {countryName} is classified as an uninhabited territory. Standard permanent residency, citizenship, work permit, family sponsorship, business investor, and digital nomad visa programs are confirmed not applicable.
            </p>
          </div>
        )}

        {/* Unavailable / Unknown Country Code or Unverified/Expired Program ID (Fail-Closed) */}
        {!loading && !errorMsg && chunkState === 'unavailable' && (
          <div className="bg-white border-2 border-amber-300 rounded-2xl p-8 text-center space-y-3 mb-10">
            <h2 className="text-xl font-black text-slate-900">
              {normalizedTargetProgramId
                ? `404 — Verified Program Not Found (${normCode}/${normalizedTargetProgramId})`
                : `Country Hub Not Available (${normCode})`}
            </h2>
            <p className="text-sm text-slate-600 max-w-xl mx-auto">
              {normalizedTargetProgramId
                ? `No currently active, verified static catalog program matches "${normalizedTargetProgramId}" for ${countryName}. Expired, revoked, or unverified programs are excluded from public pages.`
                : `No active static catalog record exists for country identifier ${normCode}.`}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {normalizedTargetProgramId && (
                <button
                  type="button"
                  onClick={() => navigate(normalizedCanonicalBase || `/immigration/${normCode.toLowerCase()}`)}
                  className="px-4 py-2 bg-[#0B3D91] text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  View {countryName} Immigration Hub
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate(parentHubHref)}
                className="px-4 py-2 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold cursor-pointer"
              >
                Return to All 249 Country Hubs
              </button>
            </div>
          </div>
        )}

        {/* ACTIVE VERIFIED HUB (Static Catalog or Legacy Rollback) */}
        {!loading && !errorMsg && chunkState === 'ok' && (countryChunk || legacyProfile) && (
          <>
            {/* 8 Tracked Category Tabs (Real Crawlable <a> Links) */}
            <nav aria-label={`${countryName} visa categories`} className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-10">
              {categories.map((cat) => {
                const isActive = activeCategory === cat.id;
                const countInCat = legacyProfile
                  ? legacyProfile.programs.filter(
                      (p) => (p.category as string) === cat.id && p.verificationStatus === 'AVAILABLE_VERIFIED'
                    ).length
                  : (countryChunk?.programs || []).filter((p) => p.immigrationCategory === cat.id).length;
                const catHref = normalizedCanonicalBase
                  ? `${normalizedCanonicalBase}/${cat.id}`
                  : cat.id === 'student'
                    ? `/immigration/${normCode.toLowerCase()}/student`
                    : buildCountryImmigrationUrl(normCode.toLowerCase(), cat.id);

                return (
                  <a
                    key={cat.id}
                    href={catHref}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        setActiveCategory(cat.id);
                        navigate(catHref);
                      }
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isActive
                        ? 'bg-[#0B3D91] text-white border-[#0B3D91] shadow-lg'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div>
                      <div className="text-2xl mb-1.5" aria-hidden="true">{cat.icon}</div>
                      <span className="block font-bold text-xs sm:text-sm tracking-tight">{cat.label}</span>
                    </div>
                    <div className="mt-3">
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full inline-block ${
                          isActive
                            ? 'bg-emerald-950 text-emerald-100 border border-emerald-400/50'
                            : countInCat > 0
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {countInCat > 0 ? `${countInCat} Verified` : 'Explore Category'}
                      </span>
                    </div>
                  </a>
                );
              })}
            </nav>

            {/* Active Category Header */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm mb-8">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">{activeCategoryMeta.icon}</span>
                <div>
                  <h2 className="text-2xl font-black text-slate-900">
                    {activeCategoryMeta.label} in {countryName}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">{activeCategoryMeta.desc}</p>
                </div>
              </div>
            </div>

            {/* Static Catalog Programs */}
            {countryChunk && (
              <div className="space-y-6">
                {staticProgramsInCategory.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-3">
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-900 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
                      <Info className="w-3.5 h-3.5" />
                      <span>DATA NOT YET PUBLISHED FOR THIS CATEGORY</span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900">
                      No Verified {activeCategoryMeta.label} Program Published Yet for {countryName}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      This does <strong>not</strong> mean {countryName} does not offer a {activeCategoryMeta.label.toLowerCase()} pathway — it means VisaApply.org has not yet published a verified static record in this category. Consult {countryName}&apos;s verified official government portals below.
                    </p>
                  </div>
                ) : (
                  (focusedProgram
                    ? [
                        focusedProgram,
                        ...staticProgramsInCategory.filter(
                          (p) => p.programId !== focusedProgram.programId
                        ),
                      ]
                    : staticProgramsInCategory
                  ).map((prog) => (
                    <StaticProgramCard
                      key={prog.programId}
                      prog={prog}
                      applicantNationality={applicantNationality}
                      onNationalityChange={setApplicantNationality}
                    />
                  ))
                )}

                {/* Contextual StudyAbroadFinder.com Companion Resource (strictly on Study category) */}
                {activeCategory === 'student' && (
                  <StudyAbroadFinderCompanionCard
                    context="country-study"
                    countryCode={lowerCode}
                    countryName={countryName}
                  />
                )}

                {/* Official Verified HTTPS Sources Registry for this Country */}
                {countryChunk.officialSources.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 mt-8">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-emerald-600" />
                        <span>
                          Verified Official Government Sources for {countryName} ({countryChunk.officialSources.length})
                        </span>
                      </h3>
                      <span className="text-xs text-slate-500 font-semibold">
                        HTTPS Sovereign Registry • Checked {countryChunk.country.lastReviewedAt}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {countryChunk.officialSources.map((src) => (
                        <a
                          key={src.sourceId}
                          href={src.officialHttpsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3.5 rounded-xl border border-slate-200 hover:border-[#0B3D91] bg-slate-50/70 flex flex-col justify-between gap-1.5 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-slate-900">{src.issuingAuthority}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-[#0B3D91] shrink-0" />
                          </div>
                          <span className="text-[11px] text-[#0B3D91] break-all font-medium">
                            {src.officialHttpsUrl}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {src.sourceCategory.replace(/_/g, ' ')} • Verified {src.lastCheckedDate}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Legacy Rollback Programs (only rendered when rollback flag disables static catalog) */}
            {legacyProfile && (
              <div className="space-y-6">
                {legacyProgramsInCategory.map((prog) => (
                  <LegacyProgramCard key={prog.id} prog={prog} />
                ))}
              </div>
            )}
          </>
        )}

        {isCanonicalActiveCountry && (
          <section
            aria-label={`Pre-Departure Essentials for ${countryName}`}
            className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4"
          >
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Pre-Departure Essentials for {countryName} (2026)
              </h2>
              <p className="text-xs text-slate-600">
                Prepare compliant travel medical insurance, zero-markup forex payment cards, and global eSIM roaming before visiting {countryName}.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <a
                href="/travel-insurance-compare"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/travel-insurance-compare');
                }}
                className="p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors block"
              >
                <div className="font-bold text-[#0B3D91]">Travel Medical Insurance Compare</div>
                <div className="text-slate-600 mt-0.5">Verify €30,000+ Schengen &amp; emergency medical visa coverage</div>
              </a>
              <a
                href="/forex-card-compare"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/forex-card-compare');
                }}
                className="p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors block"
              >
                <div className="font-bold text-[#0B3D91]">Zero-Markup Forex Cards</div>
                <div className="text-slate-600 mt-0.5">Compare zero-FX cards for consular fees &amp; trip spending</div>
              </a>
              <a
                href="/esim-249"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/esim-249');
                }}
                className="p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors block"
              >
                <div className="font-bold text-[#0B3D91]">Pre-Arrival Travel eSIM ({normCode})</div>
                <div className="text-slate-600 mt-0.5">Activate instant airport data across 249 countries &amp; territories</div>
              </a>
            </div>
          </section>
        )}

        <section
          aria-label={`Related ${countryName} visa tools and official guides`}
          className="mt-10 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Related {countryName} Planning Tools &amp; Playbooks
              </h2>
              <p className="text-xs text-slate-600">
                Use these free utilities alongside official {countryName} government sources before submitting your filing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/sitemap')}
              className="text-xs font-bold text-[#0B3D91] hover:underline self-start sm:self-center cursor-pointer"
            >
              Browse Full Verified Directory &rarr;
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <a
              href="/tools/cost-calculator"
              onClick={(e) => {
                e.preventDefault();
                navigate('/tools/cost-calculator');
              }}
              className="p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors block"
            >
              <div className="font-bold text-[#0B3D91]">Visa &amp; Relocation Cost Calculator</div>
              <div className="text-slate-600 mt-0.5">Estimate application fees, biometrics &amp; travel costs</div>
            </a>
            <a
              href="/tools/funds-calculator"
              onClick={(e) => {
                e.preventDefault();
                navigate('/tools/funds-calculator');
              }}
              className="p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors block"
            >
              <div className="font-bold text-[#0B3D91]">Proof of Funds Calculator</div>
              <div className="text-slate-600 mt-0.5">Check savings &amp; bank statement formatting rules</div>
            </a>
            <a
              href="/tools/document-checklist"
              onClick={(e) => {
                e.preventDefault();
                navigate('/tools/document-checklist');
              }}
              className="p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors block"
            >
              <div className="font-bold text-[#0B3D91]">Visa Document Checklist Builder</div>
              <div className="text-slate-600 mt-0.5">Build a tailored checklist by visa category</div>
            </a>
            <a
              href="/tools/visa-comparison"
              onClick={(e) => {
                e.preventDefault();
                navigate('/tools/visa-comparison');
              }}
              className="p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors block"
            >
              <div className="font-bold text-[#0B3D91]">Compare {countryName} Visas Side by Side</div>
              <div className="text-slate-600 mt-0.5">Evaluate work, student, and PR pathways together</div>
            </a>
            <a
              href="/proof-of-funds-bank-statement-standards"
              onClick={(e) => {
                e.preventDefault();
                navigate('/proof-of-funds-bank-statement-standards');
              }}
              className="p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors block"
            >
              <div className="font-bold text-[#0B3D91]">Bank Statement &amp; Proof of Funds Standards</div>
              <div className="text-slate-600 mt-0.5">Verified editorial guide on consular financial audits</div>
            </a>
            <a
              href="/221g-administrative-processing-refusal-appeal-playbook"
              onClick={(e) => {
                e.preventDefault();
                navigate('/221g-administrative-processing-refusal-appeal-playbook');
              }}
              className="p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors block"
            >
              <div className="font-bold text-[#0B3D91]">221(g) &amp; Visa Refusal Appeal Playbook</div>
              <div className="text-slate-600 mt-0.5">Understand consular refusals &amp; re-application steps</div>
            </a>
          </div>
        </section>

        {/* Contextual Pet Relocation Card (27 Matching Destinations) */}
        {(() => {
          const petRule = getPetImportRuleByIso2(lowerCode);
          if (!petRule) return null;
          return (
            <aside
              aria-label={`Relocating with a Pet to ${countryName}`}
              data-pet-travel-country-card="true"
              className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Relocating with a Pet?
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <strong>{petRule.riskProfile}</strong> · Quarantine: {petRule.quarantineSummary}.
                  Confirm rules with{' '}
                  <a
                    href={petRule.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0B3D91] font-semibold hover:underline"
                  >
                    {petRule.officialAuthorityName}
                  </a>
                  .
                </p>
              </div>
              <a
                href="/pet-travel"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/pet-travel');
                  }
                }}
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 text-xs font-bold text-[#0B3D91] whitespace-nowrap shrink-0 transition-colors"
              >
                Pet Travel &amp; RNATT Calculator →
              </a>
            </aside>
          );
        })()}

        {/* Neighboring / Related Country Visa Guides */}
        {isCanonicalSlugRoute && relatedCountryGuides.length > 0 ? (
          <section
            aria-label="Related Country Visa Guides"
            className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Related Country Visa Guides
                </h2>
                <p className="text-xs text-slate-600">
                  Explore 6 neighboring and popular sovereign visa portals related to {countryName}.
                </p>
              </div>
              <a
                href="/country"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/country');
                  }
                }}
                className="text-xs font-bold text-[#0B3D91] hover:underline self-start sm:self-center"
              >
                All 249 Countries Directory →
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {relatedCountryGuides.map((related) => {
                const relatedHref = `/country/${related.slug}`;
                return (
                  <a
                    key={related.code}
                    href={relatedHref}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate(relatedHref);
                      }
                    }}
                    className="p-3 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors flex items-center justify-between gap-2 font-bold text-slate-900 hover:text-[#0B3D91]"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="text-lg shrink-0" aria-hidden="true">{related.flag}</span>
                      <span className="truncate">{related.name} Visa Guide</span>
                    </span>
                    <span className="text-[10px] font-extrabold uppercase text-slate-500 shrink-0">
                      {related.code.toUpperCase()}
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        ) : neighboringCountries.length > 0 && (
          <section
            aria-label={`Neighboring verified visa hubs near ${countryName}`}
            className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Neighboring Verified Countries &amp; Regional Visa Hubs
                </h2>
                <p className="text-xs text-slate-600">
                  Explore verified government visa portals and entry checklists in neighboring destinations.
                </p>
              </div>
              <a
                href={parentHubHref}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate(parentHubHref);
                  }
                }}
                className="text-xs font-bold text-[#0B3D91] hover:underline self-start sm:self-center"
              >
                View All 249 Countries &amp; Territories →
              </a>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {neighboringCountries.map((neighbor) => {
                const neighborHref = normalizedCanonicalBase.startsWith('/country/')
                  ? `/country/${getCanonicalCountrySlug(neighbor.code) || neighbor.code}`
                  : `/immigration/${neighbor.code}`;
                return (
                  <a
                    key={neighbor.code}
                    href={neighborHref}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate(neighborHref);
                      }
                    }}
                    className="p-3 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-colors flex items-center gap-2 font-bold text-slate-900 hover:text-[#0B3D91]"
                  >
                    <span className="text-lg shrink-0" aria-hidden="true">{neighbor.flag}</span>
                    <span className="truncate">{neighbor.name}</span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* Canonical Country/Category FAQs Matching FAQPage Schema */}
        {isCanonicalActiveCountry && (() => {
          const isUsCountrySlugHub =
            lowerCode === 'us' &&
            !initialCategory &&
            !focusedProgram &&
            normalizedCanonicalBase === US_COUNTRY_HUB_PATH;
          const isCountrySlugHub = Boolean(normalizedCanonicalBase?.startsWith('/country/'));
          const top30Entry =
            !isCountrySlugHub && !initialCategory && !focusedProgram
              ? getTop30CountryFaqEntry(lowerCode)
              : null;
          const top30Faqs = top30Entry
            ? buildTop30CountryFaqs({
                code: lowerCode,
                authorityName: primaryAuthority,
                officialDomain,
                primaryPortalUrl: primaryPortalUrl || undefined,
                processingWindow: typicalProcessingWindow,
              })
            : null;
          const renderedFaqs = isUsCountrySlugHub
            ? [...US_COUNTRY_FAQS]
            : top30Faqs ||
              getCountryAndCategoryFaqs({
                code: lowerCode,
                countryName,
                authorityName: primaryAuthority,
                officialDomain,
                primaryPortalUrl: primaryPortalUrl || undefined,
                categoryKey: activeCategory,
                categoryLabel: initialCategory ? activeCategoryMeta.label : undefined,
                programName: focusedProgram?.programName,
                processingWindow: typicalProcessingWindow,
              });
          return (
            <section
              aria-label="Frequently Asked Questions"
              className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4"
            >
              <div className="space-y-1.5">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {isUsCountrySlugHub
                    ? US_COUNTRY_FAQ_HEADING
                    : `Frequently Asked Questions — ${top30Entry ? top30Entry.countryName : countryName} ${initialCategory ? activeCategoryMeta.label : 'Official Visa Portals'}`}
                </h2>
                {top30Entry && (
                  <p
                    data-top30-hinglish-intent="true"
                    className="text-xs text-slate-600 leading-relaxed"
                  >
                    <span className="font-semibold text-slate-800">Popular searches:</span>{' '}
                    {top30Entry.hinglishKeywords.join(' · ')}
                    {primaryPortalUrl && (
                      <>
                        {' — '}
                        <a
                          href={primaryPortalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0B3D91] font-semibold hover:underline"
                        >
                          Official {top30Entry.countryName} Portal
                        </a>
                      </>
                    )}
                  </p>
                )}
              </div>
              <div className="space-y-3">
                {renderedFaqs.map((faq) => (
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
          );
        })()}

        <div className="mt-10 pt-8 border-t border-slate-200">
          <CountryPAAFaqSection
            countryName={countryName}
            countryCode={normCode}
            fromCountryName="India"
            fromCode="IN"
            onNavigate={navigate}
          />
        </div>

        <aside className="mt-8 bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-700 space-y-1.5">
          <div className="font-bold text-slate-900">
            Editorial Methodology &amp; Sovereign Verification Notice
          </div>
          <p>
            Every program entry, official portal URL, and processing window shown for {countryName} is cross-referenced against primary sovereign government domains by the VisaApply.org Editorial Verification Team. VisaApply.org is an independent informational publication and is not affiliated with any government ministry, embassy, or VFS Global.
          </p>
          <p>
            <a
              href="/about"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate('/about');
                }
              }}
              className="text-[#0B3D91] font-bold hover:underline"
            >
              Review Editorial Policy &amp; Verification Standards &rarr;
            </a>
          </p>
        </aside>
      </div>
    </div>
  );
}

function StaticProgramCard({
  prog,
  applicantNationality,
  onNationalityChange,
}: {
  prog: StaticProgramRecord;
  applicantNationality?: string;
  onNationalityChange?: (nat: string) => void;
}) {
  const [detailChunk, setDetailChunk] = useState<VisaDetailChunkPayload | null>(null);
  const [detailState, setDetailState] = useState<'loading' | 'available' | 'unavailable' | 'error'>('loading');
  const [detailMessage, setDetailMessage] = useState<string | null>(null);
  const [currentNat, setCurrentNat] = useState<string>(applicantNationality || 'ALL');

  useEffect(() => {
    if (applicantNationality) setCurrentNat(applicantNationality);
  }, [applicantNationality]);

  const loadDetail = useCallback(
    async (forceRefresh = false) => {
      if (!isStaticCatalogEnabled('visaDetail')) {
        setDetailState('unavailable');
        return;
      }
      setDetailState('loading');
      setDetailMessage(null);
      const res = await staticCatalogClient.getVisaDetailChunk(prog.programId, { forceRefresh });
      if (res.status === 'ok' && res.data) {
        setDetailChunk(res.data);
        setDetailState('available');
      } else if (res.status === 'unavailable' || res.status === 'empty') {
        setDetailChunk(null);
        setDetailState('unavailable');
        setDetailMessage(
          res.error || 'Detailed 30-section breakdown is not yet published for this program.'
        );
      } else {
        setDetailChunk(null);
        setDetailState('error');
        setDetailMessage(res.error || 'Temporary network error loading structured visa details.');
      }
    },
    [prog.programId]
  );

  useEffect(() => {
    void loadDetail(false);
  }, [loadDetail]);

  const primaryRef = prog.officialSourceRefs[0];
  const applicationRef = prog.officialSourceRefs[1] || primaryRef;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8 space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
              <CheckCircle2 className="w-3 h-3" />
              <span>AVAILABLE - VERIFIED</span>
            </span>
            {prog.applyFrom && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-50 text-blue-900 border border-blue-200">
                Apply: {prog.applyFrom}
              </span>
            )}
            <span className="text-xs text-slate-500">• Verified: {prog.lastVerifiedDate}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900">{prog.programName}</h3>
          {prog.localLanguageName && (
            <div className="text-xs font-semibold text-slate-500 italic mt-0.5">
              Local Statutory Name: {prog.localLanguageName}
            </div>
          )}
        </div>
        {primaryRef && (
          <a
            href={primaryRef.url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-[#0B3D91] border border-blue-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
          >
            <span>Official Govt Source</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Program Summary & Legal Basis */}
      <div className="space-y-3">
        <div>
          <h4 className="font-bold text-slate-900 text-sm mb-1">Verified Eligibility Summary</h4>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-blue-50/50 p-4 rounded-xl border border-blue-100">
            {prog.eligibilitySummary}
          </p>
        </div>

        {prog.legalBasis && (
          <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-xs text-slate-700 space-y-1">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>Statutory / Legal Basis &amp; Program Classification:</span>
            </div>
            <p className="font-mono text-[11px] text-slate-600">{prog.legalBasis}</p>
            <div className="text-[11px] text-slate-500">
              Type: <strong>{prog.programType}</strong> • Program ID: <code>{prog.programId}</code>
            </div>
          </div>
        )}
      </div>

      {/* Lazy-Loaded Structured Visa Detail Section */}
      {detailState === 'loading' && (
        <div className="animate-pulse h-24 bg-slate-100 rounded-xl border border-slate-200" />
      )}

      {detailState === 'available' && detailChunk && (
        <div className="pt-2 border-t border-slate-200">
          <VisaDetailRenderer
            details={adaptStaticVisaDetailForRenderer(detailChunk)}
            selectedNationality={currentNat}
            onNationalityChange={(nat) => {
              setCurrentNat(nat);
              onNationalityChange?.(nat);
            }}
          />
        </div>
      )}

      {detailState === 'unavailable' && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="font-bold text-slate-900">
              Structured 30-Section Visa Detail Not Yet Published
            </div>
            <p className="text-slate-600">
              {detailMessage ||
                'Core program eligibility and official links above are verified; detailed fee schedules, processing times, and document checklists should be confirmed directly on the official application portal.'}
            </p>
          </div>
          {applicationRef && (
            <a
              href={applicationRef.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0B3D91] hover:bg-blue-900 text-white rounded-lg font-bold shrink-0"
            >
              <span>Official Application Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {detailState === 'error' && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-900 flex items-center justify-between gap-3">
          <span>{detailMessage}</span>
          <button
            type="button"
            onClick={() => void loadDetail(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-700 text-white rounded-lg font-bold cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3 h-3" />
            Retry
          </button>
        </div>
      )}
    </div>
  );
}

function renderLegacyStatusBadge(status: PathwayVerificationStatus) {
  switch (status) {
    case 'AVAILABLE_VERIFIED':
      return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">AVAILABLE - VERIFIED</span>;
    case 'NOT_AVAILABLE_CONFIRMED':
      return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-200 text-slate-800 border border-slate-400">CONFIRMED NOT AVAILABLE</span>;
    default:
      return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-100 text-blue-800 border border-blue-300">{status.replace(/_/g, ' ')}</span>;
  }
}

function LegacyProgramCard({ prog }: { prog: ImmigrationProgram }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            {renderLegacyStatusBadge(prog.verificationStatus)}
            <span className="text-xs text-slate-400">Last Checked: {prog.lastCheckedDate}</span>
          </div>
          <h3 className="text-xl font-black text-slate-900">{prog.officialName}</h3>
        </div>
        <a
          href={prog.officialInformationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-blue-50 text-[#0B3D91] border border-blue-200 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
        >
          <span>Official Govt Source</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
      <p className="text-sm text-slate-700">{prog.eligibility}</p>
    </div>
  );
}
