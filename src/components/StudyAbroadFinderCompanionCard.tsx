import React from 'react';
import { ExternalLink, GraduationCap, BookOpen } from 'lucide-react';

export interface StudyAbroadFinderLinkMeta {
  href: string;
  ctaLabel: string;
  headline: string;
  description: string;
}

const COUNTRY_SLUG_OVERRIDES: Record<string, string> = {
  us: 'usa',
  usa: 'usa',
  gb: 'uk',
  uk: 'uk',
  ca: 'canada',
  au: 'australia',
  de: 'germany',
  nl: 'netherlands',
  ie: 'ireland',
  fr: 'france',
  es: 'spain',
  it: 'italy',
  se: 'sweden',
  no: 'norway',
  dk: 'denmark',
  fi: 'finland',
  ch: 'switzerland',
  at: 'austria',
  be: 'belgium',
  pl: 'poland',
  nz: 'new-zealand',
  sg: 'singapore',
  jp: 'japan',
  kr: 'south-korea',
  ae: 'uae',
  my: 'malaysia',
  mt: 'malta',
  lu: 'luxembourg',
  ee: 'estonia',
  lv: 'latvia',
  lt: 'lithuania',
  sk: 'slovakia',
  si: 'slovenia',
  cz: 'czech-republic',
  hu: 'hungary',
  gr: 'greece',
  pt: 'portugal',
  cy: 'cyprus',
  ro: 'romania',
  bg: 'bulgaria',
  hr: 'croatia',
};

function slugifyCountryName(name?: string): string {
  if (!name) return '';
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Builds a clean contextual destination URL on StudyAbroadFinder.com
 * strictly for student-visa, scholarship, and country study-category views.
 */
export function buildStudyAbroadFinderUrl(options: {
  context: 'student-visa' | 'scholarship' | 'country-study';
  countryCode?: string;
  countryName?: string;
}): StudyAbroadFinderLinkMeta {
  const baseUrl = 'https://www.studyabroadfinder.com';
  const normalizedCode = (options.countryCode || '').trim().toLowerCase();
  const mappedSlug =
    (normalizedCode && COUNTRY_SLUG_OVERRIDES[normalizedCode]) ||
    slugifyCountryName(options.countryName);

  if (options.context === 'scholarship') {
    const href = mappedSlug ? `${baseUrl}/scholarships/${mappedSlug}` : `${baseUrl}/scholarships`;
    const scopeLabel = options.countryName ? `in ${options.countryName}` : 'Worldwide';
    return {
      href,
      ctaLabel: options.countryName
        ? `Explore ${options.countryName} Scholarships & Tuition →`
        : 'Compare Universities, Tuition & Scholarships →',
      headline: `Compare Universities, Tuition & Scholarships ${scopeLabel}`,
      description:
        'Use our companion education directory on StudyAbroadFinder.com to compare accredited degree programs, tuition structures, intake timelines, and merit scholarships alongside VisaApply.org student visa checklists.',
    };
  }

  if (options.context === 'country-study' && options.countryName) {
    const href = mappedSlug ? `${baseUrl}/study-in-${mappedSlug}` : baseUrl;
    return {
      href,
      ctaLabel: `Compare Universities & Scholarships in ${options.countryName} →`,
      headline: `Compare Universities, Tuition & Scholarships in ${options.countryName}`,
      description: `Researching a student visa for ${options.countryName}? Explore accredited universities, annual tuition ranges, English-taught degrees, and international scholarships on our companion education portal StudyAbroadFinder.com.`,
    };
  }

  const href = mappedSlug ? `${baseUrl}/study-in-${mappedSlug}` : baseUrl;
  return {
    href,
    ctaLabel: options.countryName
      ? `Explore ${options.countryName} Universities on StudyAbroadFinder.com →`
      : 'Compare Universities, Tuition & Scholarships →',
    headline: 'Compare Universities, Tuition & Scholarships on StudyAbroadFinder.com',
    description:
      'Pair VisaApply.org’s official student visa rules with deeper university comparisons, tuition breakdowns, intake calendars, and international scholarship directories on StudyAbroadFinder.com.',
  };
}

interface StudyAbroadFinderCompanionCardProps {
  context: 'student-visa' | 'scholarship' | 'country-study';
  countryCode?: string;
  countryName?: string;
  className?: string;
}

export const StudyAbroadFinderCompanionCard: React.FC<StudyAbroadFinderCompanionCardProps> = ({
  context,
  countryCode,
  countryName,
  className = '',
}) => {
  const linkMeta = buildStudyAbroadFinderUrl({ context, countryCode, countryName });

  return (
    <aside
      aria-label="StudyAbroadFinder.com Companion Resource"
      data-companion-portal="studyabroadfinder"
      className={`bg-white rounded-2xl border border-indigo-200 shadow-sm p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 ${className}`}
    >
      <div className="flex items-start gap-3.5 max-w-2xl">
        <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0 mt-0.5">
          {context === 'scholarship' ? (
            <BookOpen className="w-5 h-5" />
          ) : (
            <GraduationCap className="w-5 h-5" />
          )}
        </div>
        <div className="space-y-1">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
            Companion Study Resource • StudyAbroadFinder.com
          </div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
            {linkMeta.headline}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {linkMeta.description}
          </p>
        </div>
      </div>

      <a
        href={linkMeta.href}
        target="_blank"
        rel="noopener"
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors shrink-0 shadow-xs"
      >
        <span>{linkMeta.ctaLabel}</span>
        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
      </a>
    </aside>
  );
};
