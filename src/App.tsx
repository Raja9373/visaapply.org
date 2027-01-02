import React, { useState, useEffect, useMemo } from 'react';
import type { CountryVisas, VisaItem } from './data/fullVisaDatabase';
import { NAME_MAP_249, FLAG_MAP_249, getLiveVisaCount } from './data/countryLightRegistry';
import { getCachedHeavyVisaBundle, useHeavyVisaBundle } from './utils/heavyVisaLoader';
import { CONTINENT_MAP_249, getContinentForCountry, isCountryInContinent } from './data/continentMap';
import { COUNTRY_META_249, getCountryMeta, getCapitalSlug } from './data/countryMetaData';
import { getLiveLocalTime, getLiveWeather, getCurrencyRate, generateChecklistPDF } from './utils/countryLiveUtils';
import { REGIONAL_MIGRATION_INFO } from './data/regionalMigration';
import {
  getEmbassyInfo,
  getMissionTypeLabel,
  isVerifiedHttpsMapUrl,
  isRealPhoneContact,
  isRealEmailContact
} from './data/embassyAddresses';
import { TRANSLATIONS, LANGUAGE_MAP, getTranslation } from './data/translations';
import { getLanguageForCountry, LANGUAGE_NAMES } from './data/languageMap';
import { AdSenseBanner, isAdFreeTrustRoute } from './components/AdSenseBanner';
import { findGeneratedBlogBySlug, getPreservedPublishedDate } from './data/blogGenerator';
import { TRAVELPAYOUTS_CONFIG, FLIGHT_LINKS_249, AIRPORT_IATA_MAP, getFlightLinkForCountry, getFlightWidgetWithTP } from './data/travelpayoutsConfig';
import { sanitizeHtml } from './utils/htmlSanitizer';
import { initAnalyticsOnInteraction, syncGscVerificationMetaTag, trackPageView } from './utils/analytics';
import {
  clearAdminAuthState,
  getAdminRequestHeaders,
  purgeLegacyAdminStorage,
  setAdminCsrfToken
} from './utils/adminAuth';
import { isStaticCatalogEnabled, staticCatalogClient } from './services/staticCatalogClient';
import {
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_ACTIVE_COUNTRY_SET,
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_DRAFT_EDITORIAL_SLUGS,
  CANONICAL_PUBLISHED_EDITORIAL_GUIDES,
  getCanonicalBilateralRouteOverride,
  getCanonicalStaticCatalogProgramsForDestinationCategory,
  isCanonicalVerifiedBilateralRoute
} from './data/canonicalSsrCatalog';
import {
  CANONICAL_US_VERIFIED_PROGRAM_COUNT,
  filterUsVisasForPublicDisplay,
  isSyntheticUsVisaRecord
} from './utils/usVisaQuarantine';
import {
  TRENDING_TIER1_HUB_CODES,
  TRENDING_HUB_DISPLAY_NOTES,
  getGroupedActiveCountriesByRegion
} from './data/regionDirectory';
import { getCountryBySlug } from './data/countrySlugRegistry';
import { TOP_CORRIDORS_20, getTopCorridorBySlug } from './data/topCorridors20';
import { ALL_PROGRAMMATIC_HUBS, getProgrammaticHubByPath } from './data/passportHubs20';
import {
  VISA_AUTOFILL_DESCRIPTION,
  VISA_AUTOFILL_FAQS,
  VISA_AUTOFILL_TITLE,
} from './data/visaAutofillConfig';
import {
  PET_TRAVEL_BREADCRUMB_NAME,
  PET_TRAVEL_DESCRIPTION,
  PET_TRAVEL_FAQS,
  PET_TRAVEL_ROUTE_PATH,
  PET_TRAVEL_TITLE,
} from './data/petTravelConfig';
import {
  INTAKES_2027_BREADCRUMB_NAME,
  INTAKES_2027_DESCRIPTION,
  INTAKES_2027_FAQS,
  INTAKES_2027_ROUTE_PATH,
  INTAKES_2027_TITLE,
} from './data/intakes2027';
import {
  SCHENGEN_CALC_BREADCRUMB_NAME,
  SCHENGEN_CALC_DESCRIPTION,
  SCHENGEN_CALC_FAQS,
  SCHENGEN_CALC_ROUTE_PATH,
  SCHENGEN_CALC_TITLE,
} from './data/schengenCalculator';
import {
  CUSTOMS_DUTY_BREADCRUMB_NAME,
  CUSTOMS_DUTY_DESCRIPTION,
  CUSTOMS_DUTY_FAQS,
  CUSTOMS_DUTY_ROUTE_PATH,
  CUSTOMS_DUTY_TITLE,
} from './data/customsDutyRules';
import {
  IDP_BREADCRUMB_NAME,
  IDP_DESCRIPTION,
  IDP_FAQS,
  IDP_ROUTE_PATH,
  IDP_TITLE,
} from './data/drivingPermitRules';
import {
  HOMEPAGE_FAQ_HEADING,
  HOMEPAGE_FAQS,
  HOMEPAGE_QUICK_ANSWER_TEXT,
  HOMEPAGE_TRENDING_HEADING,
  HOMEPAGE_TRENDING_LINKS,
} from './data/homepageSeoConfig';
import {
  US_COUNTRY_FAQS,
  US_COUNTRY_SEO_DESCRIPTION,
  US_COUNTRY_SEO_TITLE,
} from './data/usCountrySeoConfig';
import {
  getCountryAndCategoryFaqs,
  getCountryHubTitle,
  getCountryProcessingSummary,
} from './data/countrySeoFaqs';
import { buildTop30CountryFaqs } from './data/top30CountryFaqs';
const VerificationView = React.lazy(() => import('./components/VerificationView').then(m => ({ default: m.VerificationView })));
const BlogArticleView = React.lazy(() => import('./components/BlogArticleView').then(m => ({ default: m.BlogArticleView })));
const EligibilityChecker = React.lazy(() => import('./components/EligibilityChecker').then(m => ({ default: m.EligibilityChecker })));
const VisaComparison = React.lazy(() => import('./components/VisaComparison').then(m => ({ default: m.VisaComparison })));
const EmbassyFinder = React.lazy(() => import('./components/EmbassyFinder').then(m => ({ default: m.EmbassyFinder })));
const BlogsPage = React.lazy(() => import('./components/AutoBlogger').then(m => ({ default: m.BlogsPage })));
const FeaturedBlogsCarousel = React.lazy(() => import('./components/AutoBlogger').then(m => ({ default: m.FeaturedBlogsCarousel })));
const VisaChatbot = React.lazy(() => import('./components/VisaChatbot').then(m => ({ default: m.VisaChatbot })));
const InterviewPrepFull = React.lazy(() => import('./components/InterviewPrepFull').then(m => ({ default: m.InterviewPrepFull })));
const VisaManagementAdminPage = React.lazy(() => import('./pages/VisaManagementAdminPage').then(m => ({ default: m.VisaManagementAdminPage })));
const VisaDetailEditorPage = React.lazy(() => import('./pages/VisaDetailEditorPage').then(m => ({ default: m.VisaDetailEditorPage })));
const AuditPage = React.lazy(() => import('./pages/AuditPage').then(m => ({ default: m.AuditPage })));
const SitemapPage = React.lazy(() => import('./pages/SitemapPage').then(m => ({ default: m.SitemapPage })));
const FlightsPage = React.lazy(() => import('./pages/FlightsPage').then(m => ({ default: m.FlightsPage })));
const RoutesPage = React.lazy(() => import('./pages/RoutesPage').then(m => ({ default: m.RoutesPage })));
const CorridorRoutePage = React.lazy(() => import('./pages/CorridorRoutePage').then(m => ({ default: m.CorridorRoutePage })));
const PassportPowerHubPage = React.lazy(() => import('./pages/PassportPowerHubPage').then(m => ({ default: m.PassportPowerHubPage })));
const ImmigrationUpdatesPage = React.lazy(() => import('./pages/ImmigrationUpdatesPage').then(m => ({ default: m.ImmigrationUpdatesPage })));
const AtlysVsVisaApplyPage = React.lazy(() => import('./pages/AtlysVsVisaApplyPage').then(m => ({ default: m.AtlysVsVisaApplyPage })));
const GoldenVisaPage = React.lazy(() => import('./pages/GoldenVisaPage').then(m => ({ default: m.GoldenVisaPage })));
const DummyTicketPage = React.lazy(() => import('./pages/DummyTicketPage').then(m => ({ default: m.DummyTicketPage })));
const CoverLetterGeneratorPage = React.lazy(() => import('./pages/CoverLetterGeneratorPage').then(m => ({ default: m.CoverLetterGeneratorPage })));
const VisaFormAutofillPage = React.lazy(() => import('./pages/VisaFormAutofillPage').then(m => ({ default: m.VisaFormAutofillPage })));
const PetTravelHubPage = React.lazy(() => import('./pages/PetTravelHubPage').then(m => ({ default: m.PetTravelHubPage })));
const Intakes2027Page = React.lazy(() => import('./pages/Intakes2027Page').then(m => ({ default: m.Intakes2027Page })));
const SchengenCalculatorPage = React.lazy(() => import('./pages/SchengenCalculatorPage').then(m => ({ default: m.SchengenCalculatorPage })));
const CustomsDutyGuidePage = React.lazy(() => import('./pages/CustomsDutyGuidePage').then(m => ({ default: m.CustomsDutyGuidePage })));
const InternationalDrivingPermitPage = React.lazy(() => import('./pages/InternationalDrivingPermitPage').then(m => ({ default: m.InternationalDrivingPermitPage })));
const EmbassySlotAlertPage = React.lazy(() => import('./pages/EmbassySlotAlertPage').then(m => ({ default: m.EmbassySlotAlertPage })));
const PhotoResizerPage = React.lazy(() => import('./pages/PhotoResizerPage').then(m => ({ default: m.PhotoResizerPage })));
const VisaRejectionAppealPage = React.lazy(() => import('./pages/VisaRejectionAppealPage').then(m => ({ default: m.VisaRejectionAppealPage })));
const SopGeneratorPage = React.lazy(() => import('./pages/SopGeneratorPage').then(m => ({ default: m.SopGeneratorPage })));
const VisaTrackingPage = React.lazy(() => import('./pages/VisaTrackingPage').then(m => ({ default: m.VisaTrackingPage })));
const VisaMapPage = React.lazy(() => import('./pages/VisaMapPage').then(m => ({ default: m.VisaMapPage })));
const MultiCountryPlannerPage = React.lazy(() => import('./pages/MultiCountryPlannerPage').then(m => ({ default: m.MultiCountryPlannerPage })));
const BankStatementGuidePage = React.lazy(() => import('./pages/BankStatementGuidePage').then(m => ({ default: m.BankStatementGuidePage })));
const TravelInsuranceComparePage = React.lazy(() => import('./pages/TravelInsuranceComparePage').then(m => ({ default: m.TravelInsuranceComparePage })));
const Esim249Page = React.lazy(() => import('./pages/Esim249Page').then(m => ({ default: m.Esim249Page })));
const ForexCardComparePage = React.lazy(() => import('./pages/ForexCardComparePage').then(m => ({ default: m.ForexCardComparePage })));
const SponsorshipFinderPage = React.lazy(() => import('./pages/SponsorshipFinderPage').then(m => ({ default: m.SponsorshipFinderPage })));
const WorkPermitGuidePage = React.lazy(() => import('./pages/WorkPermitGuidePage').then(m => ({ default: m.WorkPermitGuidePage })));
const StudentVisaUniversityPage = React.lazy(() => import('./pages/StudentVisaUniversityPage').then(m => ({ default: m.StudentVisaUniversityPage })));
const PassportSevaGuidePage = React.lazy(() => import('./pages/PassportSevaGuidePage').then(m => ({ default: m.PassportSevaGuidePage })));
const OciPioGuidePage = React.lazy(() => import('./pages/OciPioGuidePage').then(m => ({ default: m.OciPioGuidePage })));
const ScholarshipFinderPage = React.lazy(() => import('./pages/ScholarshipFinderPage').then(m => ({ default: m.ScholarshipFinderPage })));
const GlobalImmigrationHubPage = React.lazy(() => import('./pages/GlobalImmigrationHubPage').then(m => ({ default: m.GlobalImmigrationHubPage })));
const CountryDirectoryPage = React.lazy(() => import('./pages/CountryDirectoryPage').then(m => ({ default: m.CountryDirectoryPage })));
const CountryImmigrationDetailPage = React.lazy(() => import('./pages/CountryImmigrationDetailPage').then(m => ({ default: m.CountryImmigrationDetailPage })));
const CostCalculatorPage = React.lazy(() => import('./pages/tools/CostCalculatorPage').then(m => ({ default: m.CostCalculatorPage })));
const FundsCalculatorPage = React.lazy(() => import('./pages/tools/FundsCalculatorPage').then(m => ({ default: m.FundsCalculatorPage })));
const TimelinePlannerPage = React.lazy(() => import('./pages/tools/TimelinePlannerPage').then(m => ({ default: m.TimelinePlannerPage })));
const DocumentChecklistPage = React.lazy(() => import('./pages/tools/DocumentChecklistPage').then(m => ({ default: m.DocumentChecklistPage })));
const StayCalculatorPage = React.lazy(() => import('./pages/tools/StayCalculatorPage').then(m => ({ default: m.StayCalculatorPage })));
const ReadinessCheckerPage = React.lazy(() => import('./pages/tools/ReadinessCheckerPage').then(m => ({ default: m.ReadinessCheckerPage })));
const EligibilityCheckerPage = React.lazy(() => import('./pages/tools/EligibilityCheckerPage').then(m => ({ default: m.EligibilityCheckerPage })));
const FamilyPlannerPage = React.lazy(() => import('./pages/tools/FamilyPlannerPage').then(m => ({ default: m.FamilyPlannerPage })));
const VisaComparisonPage = React.lazy(() => import('./pages/tools/VisaComparisonPage').then(m => ({ default: m.VisaComparisonPage })));
const SourceVerifierPage = React.lazy(() => import('./pages/tools/SourceVerifierPage').then(m => ({ default: m.SourceVerifierPage })));
const IntelligenceHubPage = React.lazy(() => import('./pages/tools/IntelligenceHubPage').then(m => ({ default: m.IntelligenceHubPage })));
const GlobalDataCoveragePage = React.lazy(() => import('./pages/GlobalDataCoveragePage').then(m => ({ default: m.GlobalDataCoveragePage })));
const GlobalVerificationPilotPage = React.lazy(() => import('./pages/GlobalVerificationPilotPage').then(m => ({ default: m.GlobalVerificationPilotPage })));
const EvidenceTraceabilityAuditPage = React.lazy(() => import('./pages/EvidenceTraceabilityAuditPage').then(m => ({ default: m.EvidenceTraceabilityAuditPage })));
const OfficialSourceMonitoringPage = React.lazy(() => import('./pages/OfficialSourceMonitoringPage').then(m => ({ default: m.OfficialSourceMonitoringPage })));
const GlobalVisaCoverageAuditPage = React.lazy(() => import('./pages/GlobalVisaCoverageAuditPage').then(m => ({ default: m.GlobalVisaCoverageAuditPage })));
const EditorialReviewQueuePage = React.lazy(() => import('./pages/EditorialReviewQueuePage').then(m => ({ default: m.EditorialReviewQueuePage })));
const CanonicalPathwayPage = React.lazy(() => import('./pages/CanonicalPathwayPage').then(m => ({ default: m.CanonicalPathwayPage })));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const ContactView = React.lazy(() => import('./pages/StaticLegalViews').then(m => ({ default: m.ContactView })));
const AboutView = React.lazy(() => import('./pages/StaticLegalViews').then(m => ({ default: m.AboutView })));
const PrivacyView = React.lazy(() => import('./pages/StaticLegalViews').then(m => ({ default: m.PrivacyView })));
const TermsView = React.lazy(() => import('./pages/StaticLegalViews').then(m => ({ default: m.TermsView })));
const AdminLoginView = React.lazy(() => import('./pages/AdminInlineViews').then(m => ({ default: m.AdminLoginView })));
const AdminPortal = React.lazy(() => import('./pages/AdminInlineViews').then(m => ({ default: m.AdminPortal })));
const AdminSlotAlertPage = React.lazy(() => import('./pages/AdminInlineViews').then(m => ({ default: m.AdminSlotAlertPage })));

function PageLoadingFallback() {
  return (
    <div className="min-h-[110vh] flex flex-col items-center justify-start pt-28 pb-20 px-4 text-center">
      <div className="w-10 h-10 border-4 border-blue-200 border-t-[#0B3D91] rounded-full animate-spin mb-4" />
      <p className="text-sm font-semibold text-slate-600">Loading VisaApply.org Knowledge Engine...</p>
    </div>
  );
}
import { GlobalImmigrationPromoSection } from './components/GlobalImmigrationPromoSection';
import { CountryPAAFaqSection } from './components/CountryPAAFaqSection';
import { TopFreeToolsStrip } from './components/TopFreeToolsStrip';
import { BottomFreeToolsSection } from './components/BottomFreeToolsSection';
import { getVisaCount, calculateVisaCount, getBilateralProcessingTime, getCountryCardProcessingWindow, isVisaFree } from './data/anyToAnyLight';
import { SUPPORTED_LANGUAGES_15, SupportedLangCode, COUNTRY_TO_LANG_15, UI_TRANSLATIONS_15 } from './i18n/config';
import { detectUserCountryAndLanguage, getLangFromUrlPath, buildLocalizedUrl, getSavedLanguage, setSavedLanguage, getUIString, getLocalizedCountryName, getLanguageOption, injectLocaleHreflangTags, applyDocumentLangAttributes, getCanonicalBaseOrigin } from './utils/autoLanguage';
import {
  DEFAULT_PUBLISHED_GUIDES,
  mergeArticleCollections,
  hydrateArticleWithCacheAndFallback,
  findDefaultGuideMatch,
  normalizeBlogSlug,
  hasRicherRemoteArticles
} from './data/defaultArticles';
import { fetchWithRetry } from './utils/fetchWithRetry';
import {
  applySeoMetadataToDom,
  resolveStaticRouteSeoMetadata,
  normalizeCanonicalUrl,
  resolveValidOgImageUrl,
  auditAllStaticRoutesSeo,
  validateCurrentDomMetadata,
  isRouteRegisteredInSeoManager,
  isHreflangEligibleRoute
} from './utils/seoMetadataManager';
import { splitRoutePathAndSearch } from './config/immigrationCategories';
import { 
  Globe, Plane, Briefcase, GraduationCap, Users, Building2, Award, 
  CheckCircle2, Trash2, RefreshCw, FileText, Shield, Search, 
  ArrowRight, ExternalLink, Clock, DollarSign, Menu, X, ChevronRight, Check,
  Mail, Copy, Send, MapPin, Phone, ChevronDown, ArrowUp, Navigation,
  Camera, Zap, Bell, Compass, Landmark, HeartPulse, Wifi, CreditCard
} from 'lucide-react';

import { ALL_249_ISO_FORCED } from './data/all249Countries';

interface Country {
  code: string;
  name: string;
  flag: string;
}

interface VisaType {
  id: string;
  name: string;
  icon: string;
  desc: string;
}

interface Article {
  slug: string;
  title: string;
  from: string;
  to: string;
  type: string;
  date: string;
  fees: string;
  docs: string;
  excerpt?: string;
  contentHtml?: string;
  rawContent?: string;
  content?: string;
}

const FALLBACK_COUNTRIES = ALL_249_ISO_FORCED;

// COUNTRY NAME MAP - FIX KH -> CAMBODIA etc
export const COUNTRY_NAMES: Record<string, string> = {
  "us":"United States", "ca":"Canada", "gb":"United Kingdom", "uk":"United Kingdom", "au":"Australia", "ae":"United Arab Emirates", "de":"Germany", "sg":"Singapore", "th":"Thailand", "eu":"Schengen Area", "sc":"Schengen Area", "sch":"Schengen Area", "schengen":"Schengen Area", "jp":"Japan", "in":"India", "fr":"France", "it":"Italy", "es":"Spain", "nl":"Netherlands", "ch":"Switzerland", "nz":"New Zealand", "br":"Brazil", "mx":"Mexico", "kr":"South Korea", "cn":"China", "vn":"Vietnam", "my":"Malaysia", "id":"Indonesia", "ph":"Philippines", "za":"South Africa", "tr":"Turkey", "sa":"Saudi Arabia", "qa":"Qatar", "ie":"Ireland", "se":"Sweden", "no":"Norway", "pt":"Portugal", "dk":"Denmark", "fi":"Finland", "be":"Belgium", "at":"Austria", "pl":"Poland",
  "hk":"Hong Kong", "tw":"Taiwan", "kh":"Cambodia", "la":"Laos", "mm":"Myanmar", "bn":"Brunei", "pk":"Pakistan", "bd":"Bangladesh", "lk":"Sri Lanka", "np":"Nepal", "mn":"Mongolia", "kz":"Kazakhstan",
  "om":"Oman", "kw":"Kuwait", "bh":"Bahrain", "jo":"Jordan", "lb":"Lebanon", "eg":"Egypt", "ma":"Morocco", "ke":"Kenya", "ng":"Nigeria", "gh":"Ghana", "et":"Ethiopia", "tz":"Tanzania", "ug":"Uganda", "rw":"Rwanda", "mu":"Mauritius",
  "ar":"Argentina", "cl":"Chile", "co":"Colombia", "pe":"Peru", "uy":"Uruguay", "pa":"Panama", "cr":"Costa Rica", "do":"Dominican Republic", "jm":"Jamaica", "is":"Iceland", "lu":"Luxembourg", "cz":"Czech Republic", "hu":"Hungary", "gr":"Greece", "hr":"Croatia", "ro":"Romania", "ua":"Ukraine", "cy":"Cyprus", "mt":"Malta", "uz":"Uzbekistan", "az":"Azerbaijan",
  "bt":"Bhutan", "mv":"Maldives", "fj":"Fiji", "bw":"Botswana", "zm":"Zambia", "zw":"Zimbabwe", "na":"Namibia", "mz":"Mozambique", "ad":"Andorra", "mc":"Monaco", "li":"Liechtenstein", "sm":"San Marino", "tn":"Tunisia"
};

export const COUNTRY_NAME_MAP: Record<string, string> = { ...COUNTRY_NAMES, ...NAME_MAP_249 };

export const FLAG_MAP: Record<string, string> = {
  "us":"🇺🇸","ca":"🇨🇦","gb":"🇬🇧","uk":"🇬🇧","au":"🇦🇺","ae":"🇦🇪","de":"🇩🇪","sg":"🇸🇬","th":"🇹🇭","eu":"🇪🇺","sc":"🇪🇺","sch":"🇪🇺","schengen":"🇪🇺","jp":"🇯🇵","in":"🇮🇳","fr":"🇫🇷","it":"🇮🇹","es":"🇪🇸","nl":"🇳🇱","ch":"🇨🇭","nz":"🇳🇿","br":"🇧🇷","mx":"🇲🇽","kr":"🇰🇷","cn":"🇨🇳","vn":"🇻🇳","my":"🇲🇾","id":"🇮🇩","ph":"🇵🇭","za":"🇿🇦","tr":"🇹🇷","sa":"🇸🇦","qa":"🇶🇦","ie":"🇮🇪","se":"🇸🇪","no":"🇳🇴","pt":"🇵🇹","dk":"🇩🇰","fi":"🇫🇮","be":"🇧🇪","at":"🇦🇹","pl":"🇵🇱","hk":"🇭🇰","tw":"🇹🇼","kh":"🇰🇭","la":"🇱🇦","mm":"🇲🇲","bn":"🇧🇳","pk":"🇵🇰","bd":"🇧🇩","lk":"🇱🇰","np":"🇳🇵","mn":"🇲🇳","kz":"🇰🇿","om":"🇴🇲","kw":"🇰🇼","bh":"🇧🇭","jo":"🇯🇴","lb":"🇱🇧","eg":"🇪🇬","ma":"🇲🇦","ke":"🇰🇪","ng":"🇳🇬","gh":"🇬🇭","et":"🇪🇹","tz":"🇹🇿","ug":"🇺🇬","rw":"🇷🇼","mu":"🇲🇺","ar":"🇦🇷","cl":"🇨🇱","co":"🇨🇴","pe":"🇵🇪","uy":"🇺🇾","pa":"🇵🇦","cr":"🇨🇷","do":"🇩🇴","jm":"🇯🇲","is":"🇮🇸","lu":"🇱🇺","cz":"🇨🇿","hu":"🇭🇺","gr":"🇬🇷","hr":"🇭🇷","ro":"🇷🇴","ua":"🇺🇦","cy":"🇨🇾","mt":"🇲🇹","uz":"🇺🇿","az":"🇦🇿",
  "bt":"🇧🇹","mv":"🇲🇻","fj":"🇫🇯","bw":"🇧🇼","zm":"🇿🇲","zw":"🇿🇼","na":"🇳🇦","mz":"MZ","ad":"🇦🇩","mc":"🇲🇨","li":"🇱🇮","sm":"🇸🇲","tn":"🇹🇳"
};

export const COUNTRY_FLAGS: Record<string, string> = { ...FLAG_MAP, ...FLAG_MAP_249 };

// FIX RENDER FUNCTION - IN TO US / IN TO KH BUG
export function getCountryDisplayName(code: string): string {
  if (!code) return "";
  const c = code.trim().toLowerCase();
  return NAME_MAP_249[c] || COUNTRY_NAME_MAP[c] || COUNTRY_NAMES[c] || (c === 'uk' ? 'United Kingdom' : c === 'sc' || c === 'sch' || c === 'schengen' || c === 'eu' ? 'Schengen Area' : code.toUpperCase());
}

export function getCountryFlag(code: string): string {
  if (!code) return "🌍";
  const c = code.trim().toLowerCase();
  return FLAG_MAP_249[c] || FLAG_MAP[c] || COUNTRY_FLAGS[c] || (c === 'uk' ? '🇬🇧' : c === 'sc' || c === 'sch' || c === 'schengen' || c === 'eu' ? '🇪🇺' : "🌍");
}

export function getCountryFullName(code: string): string {
  return getCountryDisplayName(code);
}

export function getCountryFlagUrl(code: string): string {
  if (!code) return "https://flagcdn.com/w160/un.png";
  const lower = code.trim().toLowerCase();
  const iso = (lower === "sc" || lower === "sch" || lower === "schengen" || lower === "eu")
    ? "eu"
    : (lower === "uk" ? "gb" : lower);
  return `https://flagcdn.com/w160/${iso}.png`;
}

// OVERRIDE Travel from India to KH -> Cambodia
export function renderCountryHeaderFixed(fromCode: string, toCode: string) {
  const fromName = getCountryDisplayName(fromCode);
  const toName = getCountryDisplayName(toCode);
  const fromFlag = getCountryFlag(fromCode);
  const toFlag = getCountryFlag(toCode);
  return {
    title: `Travel from ${fromName} to ${toName}`,
    breadcrumb: `${fromName} to ${toName}`,
    flags: `${fromFlag} → ${toFlag}`,
    fromName, toName, fromFlag, toFlag
  };
}

// PATCH EXISTING RENDER (Safe DOM construction + strict ISO allowlist — zero raw innerHTML/inline onclick)
export function renderCountryPageFixed(countryCode: string) {
  const rawCode = String(countryCode || '').trim().toLowerCase();
  if (!/^[a-z]{2,3}$/.test(rawCode)) {
    return;
  }
  const code = rawCode;
  const toName = getCountryDisplayName(code);
  const toFlag = getCountryFlag(code);
  const fromName = getCountryDisplayName("in");
  const fromFlag = getCountryFlag("in");
  const isVerifiedBilateral = isCanonicalVerifiedBilateralRoute('in', code);
  const liveCount = code === 'us'
    ? CANONICAL_US_VERIFIED_PROGRAM_COUNT
    : ((typeof (window as any).getLiveVisaCount === "function")
      ? (window as any).getLiveVisaCount(code)
      : getLiveVisaCount(code));
  const safeCount = Number.isFinite(Number(liveCount)) ? Number(liveCount) : 0;

  // Synchronize title & OG/Twitter tags via centralized SEO metadata manager
  const pageTitle = isVerifiedBilateral
    ? `VisaApply.org - ${fromName} to ${toName} - ${safeCount} Visas`
    : `${fromName} to ${toName} Visa & Immigration Overview | VisaApply.org`;
  applySeoMetadataToDom(
    {
      title: pageTitle,
      description: isVerifiedBilateral
        ? `${toName} visa requirements for ${fromName} citizens: ${safeCount} official visa subclasses, 2026 fees, processing times, and document checklists.`
        : `Unverified bilateral corridor overview for ${fromName} to ${toName}. Verify current requirements via official government portals and verified country portals.`,
      ogImage: resolveValidOgImageUrl(code),
      ogImageAlt: pageTitle,
      noindex: !isVerifiedBilateral,
      robotsDirective: !isVerifiedBilateral ? 'noindex, follow' : undefined
    },
    `/in-to-${code}`
  );

  if (typeof document === 'undefined') return;
  const container =
    document.getElementById('main-content') ||
    document.getElementById('country-detail') ||
    document.querySelector('[data-country-detail]');
  if (!container) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'p-6';

  const headerRow = document.createElement('div');
  headerRow.className = 'flex items-center gap-3 mb-2 justify-center';
  const fromBadge = document.createElement('div');
  fromBadge.className = 'w-12 h-8 bg-blue-800 text-white flex items-center justify-center rounded font-extrabold';
  fromBadge.textContent = 'IN';
  const arrowDiv = document.createElement('div');
  arrowDiv.className = 'text-xl text-slate-400';
  arrowDiv.setAttribute('aria-hidden', 'true');
  arrowDiv.textContent = '→';
  const toBadge = document.createElement('div');
  toBadge.className = 'w-12 h-8 bg-slate-100 border border-slate-200 flex items-center justify-center rounded text-2xl';
  toBadge.setAttribute('aria-hidden', 'true');
  toBadge.textContent = toFlag;
  headerRow.append(fromBadge, arrowDiv, toBadge);

  const heading = document.createElement('h1');
  heading.className = 'text-2xl font-extrabold text-center';
  heading.textContent = `Travel from ${fromName} to ${toName}`;

  const intro = document.createElement('p');
  intro.className = 'text-slate-500 text-center mt-2';
  intro.textContent = 'Step 1 of 2: Select your primary purpose of travel below to see all official visa options.';

  const summaryLine = document.createElement('div');
  summaryLine.className = 'mt-2 text-center text-xs text-blue-600';
  summaryLine.textContent = `${fromFlag} ${fromName} → ${toFlag} ${toName} • ${safeCount} Visa Types`;

  const backWrap = document.createElement('div');
  backWrap.className = 'flex gap-2 justify-center my-4';
  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'bg-slate-100 px-4 py-2 rounded-lg border border-slate-200 cursor-pointer';
  backBtn.textContent = '← Back to Countries';
  backBtn.addEventListener('click', () => {
    if (typeof (window as any).renderCountryCardsOption2Left === 'function') {
      (window as any).renderCountryCardsOption2Left();
    } else {
      window.location.href = '/';
    }
  });
  backWrap.appendChild(backBtn);

  const categories = [
    { key: 'tourist', label: 'Tourist Visa', labelHi: 'टूरिस्ट वीजा', icon: '🏖️', desc: 'Vacations, sightseeing, visiting friends & short term stay' },
    { key: 'business', label: 'Business Visa', labelHi: 'बिजनेस वीजा', icon: '💼', desc: 'Business meetings, conferences, trade & investment' },
    { key: 'work', label: 'Work & Employment Visa', labelHi: 'वर्क एवं एम्प्लॉयमेंट वीजा', icon: '🔧', desc: 'Employment, job permit, executive transfers & skilled work' },
    { key: 'student', label: 'Student & Study Visa', labelHi: 'स्टूडेंट एवं स्टडी वीजा', icon: '🎓', desc: 'Higher education, university degree & vocational study' },
    { key: 'family', label: 'Family Visa', labelHi: 'फैमिली वीजा', icon: '👨‍👩‍👧‍👦', desc: 'Family reunion, spouse, child & dependent visas' },
    { key: 'pr', label: 'PR & Golden Visa', labelHi: 'पीआर एवं गोल्डन वीजा', icon: '🏠', desc: 'Permanent residence, citizenship & investment visas' }
  ];

  const grid = document.createElement('div');
  grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6';
  const winBase = typeof window !== 'undefined' ? ((window as any).BASE_COUNTRY_VISAS || {}) : {};
  categories.forEach((cat) => {
    const visas = (typeof (window as any).getVisasByCategoryFixed === 'function')
      ? (window as any).getVisasByCategoryFixed(code, cat.key)
      : (winBase[code] || []).filter((v: any) => v.category === cat.key);
    const count = Array.isArray(visas) ? visas.length : 0;
    if (count === 0) return;

    const card = document.createElement('a');
    card.href = `/in-to-${code}-${cat.key}`;
    card.className = 'block bg-white border border-slate-200 rounded-2xl p-5 cursor-pointer transition-all hover:border-blue-400';
    card.addEventListener('click', (ev) => {
      if (typeof (window as any).renderVisaList === 'function') {
        ev.preventDefault();
        (window as any).renderVisaList(code, cat.key);
      }
    });

    const topRow = document.createElement('div');
    topRow.className = 'flex justify-between items-center';
    const iconSpan = document.createElement('span');
    iconSpan.className = 'text-3xl';
    iconSpan.setAttribute('aria-hidden', 'true');
    iconSpan.textContent = cat.icon;
    const countBadge = document.createElement('span');
    countBadge.className = 'bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-semibold';
    countBadge.textContent = `${count} Visa Types`;
    topRow.append(iconSpan, countBadge);

    const h3 = document.createElement('h3');
    h3.className = 'font-bold text-base mt-3 text-slate-900';
    h3.textContent = `${cat.labelHi} (${cat.label})`;

    const descP = document.createElement('p');
    descP.className = 'text-xs text-slate-500 mt-1.5';
    descP.textContent = cat.desc;

    const cta = document.createElement('div');
    cta.className = 'mt-3 text-blue-600 text-xs font-semibold';
    cta.textContent = 'Explore Category →';

    card.append(topRow, h3, descP, cta);
    grid.appendChild(card);
  });

  wrapper.append(headerRow, heading, intro, summaryLine, backWrap, grid);
  container.replaceChildren(wrapper);
}

// OVERRIDE GLOBAL
if (typeof window !== 'undefined') {
  (window as any).COUNTRY_NAMES = COUNTRY_NAMES;
  (window as any).COUNTRY_FLAGS = COUNTRY_FLAGS;
  (window as any).COUNTRY_NAME_MAP = COUNTRY_NAME_MAP;
  (window as any).FLAG_MAP = FLAG_MAP;
  (window as any).getCountryDisplayName = getCountryDisplayName;
  (window as any).getCountryFlag = getCountryFlag;
  (window as any).getCountryFullName = getCountryFullName;
  (window as any).renderCountryHeaderFixed = renderCountryHeaderFixed;
  (window as any).renderCountryPageFixed = renderCountryPageFixed;
  (window as any).renderCountryPage = renderCountryPageFixed;

  // FORCE RE-RENDER CURRENT PAGE IF KH
  try {
    const currentUrl = window.location.href;
    if (currentUrl.includes("KH") || currentUrl.includes("kh") || document.body.innerHTML.includes("India to KH")) {
      renderCountryPageFixed("kh");
    }
  } catch(e) {}
}

console.log("✅ COUNTRY NAME + FLAG BUG FIX DONE - KH -> Cambodia, 86 countries now show full names + flags - IN -> US, IN -> Cambodia, etc - No more KH, BH, OM code display");

function escapeRegexChars(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getCountryAliasesForDedupe(toCountryName: string, toCode?: string): string[] {
  const code = (toCode || '').toUpperCase();
  const baseName = (toCountryName || '').trim();
  const display = code ? getCountryDisplayName(code) : '';
  const mapName = code ? (NAME_MAP_249[code.toLowerCase()] || '') : '';
  const aliases = new Set<string>();
  [baseName, display, mapName].forEach((n) => {
    if (n && n.length >= 2) aliases.add(n.trim());
  });
  if (code === 'US') {
    aliases.add('United States of America');
    aliases.add('United States');
    aliases.add('USA');
    aliases.add('U.S.');
  } else if (code === 'GB' || code === 'UK') {
    aliases.add('United Kingdom');
    aliases.add('UK');
    aliases.add('Great Britain');
  } else if (code === 'AE') {
    aliases.add('United Arab Emirates');
    aliases.add('UAE');
  } else if (code === 'KR') {
    aliases.add('South Korea');
  } else if (code === 'CZ') {
    aliases.add('Czech Republic');
    aliases.add('Czechia');
  }
  return Array.from(aliases).sort((a, b) => b.length - a.length);
}

/**
 * Strips all occurrences of destination country name and trailing '- {Country}' from a visa name
 * so that when combined as `{From} to {To} {subtype} (2026 Guide)`, the destination country name
 * appears ONLY ONCE across visa detail pages.
 */
function getVisaSubtypeWithoutCountry(rawVisaName: string, toCountryName: string, toCode?: string): string {
  if (!rawVisaName) return 'Visa';
  let result = String(rawVisaName).trim();
  const aliases = getCountryAliasesForDedupe(toCountryName, toCode);

  for (const alias of aliases) {
    const esc = escapeRegexChars(alias);
    // Remove trailing "- {Country}" or "- Most common ... {Country} ..."
    result = result.replace(new RegExp(`\\s*[-–—]\\s*${esc}\\s*$`, 'gi'), '');
    result = result.replace(new RegExp(`\\s*[-–—]\\s*Most common[^-]*${esc}.*$`, 'gi'), '');
  }

  for (const alias of aliases) {
    const esc = escapeRegexChars(alias);
    result = result.replace(new RegExp(`\\b${esc}\\b`, 'gi'), ' ');
    result = result.replace(new RegExp(esc, 'gi'), ' ');
  }

  result = result
    .replace(/\s*[-–—]+\s*[-–—]+\s*/g, ' - ')
    .replace(/^[\s\-–—:]+|[\s\-–—:]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return result || 'Visa';
}

/**
 * Ensures standalone visa name uses destination country name at most ONCE and never appends `- {Country}` again.
 */
function dedupeVisaNameSingleCountry(rawVisaName: string, toCountryName: string, toCode?: string): string {
  if (!rawVisaName) return toCountryName ? `${toCountryName} Visa` : 'Visa';
  const subtype = getVisaSubtypeWithoutCountry(rawVisaName, toCountryName, toCode);
  return toCountryName ? `${toCountryName} ${subtype}`.replace(/\s{2,}/g, ' ').trim() : subtype;
}

const COUNTRY_CATEGORY_LABEL_MAP: Record<string, { canonicalKey: string; label: string }> = {
  work: { canonicalKey: 'work', label: 'Work Visas & Employment Permits' },
  student: { canonicalKey: 'student', label: 'Student & Study Visas' },
  study: { canonicalKey: 'student', label: 'Student & Study Visas' },
  tourist: { canonicalKey: 'tourist', label: 'Tourist & Short-Stay Visitor Visas' },
  visitor: { canonicalKey: 'tourist', label: 'Tourist & Short-Stay Visitor Visas' },
  business: { canonicalKey: 'business', label: 'Business, Startup & Investor Visas' },
  investor: { canonicalKey: 'business', label: 'Business, Startup & Investor Visas' },
  family: { canonicalKey: 'family', label: 'Family Reunification & Dependent Visas' },
  pr: { canonicalKey: 'pr', label: 'Permanent Residency & Long-Term Settlement' },
  'permanent-residency': { canonicalKey: 'pr', label: 'Permanent Residency & Long-Term Settlement' },
  citizenship: { canonicalKey: 'citizenship', label: 'Citizenship & Naturalization' },
  digital_nomad: { canonicalKey: 'digital_nomad', label: 'Digital Nomad & Remote Work Visas' },
  'digital-nomad': { canonicalKey: 'digital_nomad', label: 'Digital Nomad & Remote Work Visas' },
};

function generateMetadata(rawPath: string, countries: Country[], article?: Article | null) {
  const { lang: routeLang, strippedPath: path } = getLangFromUrlPath(rawPath);
  injectLocaleHreflangTags(rawPath);
  const cleanNoQueryPath = path.split('?')[0].split('#')[0].replace(/\/+$/, '').toLowerCase() || '/';
  const cleanPathKey = cleanNoQueryPath.replace(/^\/+/, '');
  const editorialSlugCandidate = cleanPathKey.replace(/^(?:blog|blogs)\//, '');
  const publishedEditorialEntry =
    editorialSlugCandidate &&
    !CANONICAL_DRAFT_EDITORIAL_SLUGS.has(editorialSlugCandidate) &&
    CANONICAL_PUBLISHED_EDITORIAL_GUIDES[editorialSlugCandidate]
      ? CANONICAL_PUBLISHED_EDITORIAL_GUIDES[editorialSlugCandidate]
      : undefined;

  const isAdmin = path === '/admin';
  const isAdminLogin = path === '/admin/login' || path === '/admin/login/';
  const isAdminUpdates = path === '/admin/updates' || path === '/admin/updates/';
  const isAdminRoute = path === '/admin' || path.startsWith('/admin/');
  const isVisaManagementAdmin = path === '/admin/visa-management' || path === '/admin/visa-management/';
  const visaDetailEditorMatch = path.match(/^\/admin\/visa-management\/([a-zA-Z0-9-]+)$/);
  const isAtlysVsVisaApply = path === '/atlys-vs-visaapply' || path === '/atlys-vs-visaapply/';
  const isGoldenVisa = path === '/golden-visa' || path === '/golden-visa/';
  const isDummyTicket = path === '/dummy-ticket' || path === '/dummy-ticket/';
  const isCoverLetter =
    cleanNoQueryPath === '/cover-letter-generator' || cleanNoQueryPath === '/tools/visa-cover-letter-generator';
  const isVisaFormAutofill = cleanNoQueryPath === '/tools/visa-form-autofill';
  const isPetTravel = cleanNoQueryPath === PET_TRAVEL_ROUTE_PATH;
  const isIntakes2027 = cleanNoQueryPath === INTAKES_2027_ROUTE_PATH;
  const isSchengenCalculator = cleanNoQueryPath === SCHENGEN_CALC_ROUTE_PATH;
  const isCustomsDutyGuide = cleanNoQueryPath === CUSTOMS_DUTY_ROUTE_PATH;
  const isDrivingPermit = cleanNoQueryPath === IDP_ROUTE_PATH;
  const isSlotAlert = path === '/embassy-slot-alert' || path === '/embassy-slot-alert/';
  const isPhotoResizer =
    cleanNoQueryPath === '/photo-resizer' || cleanNoQueryPath === '/tools/visa-photo-resizer-300-dpi';
  const isRejectionAppeal = path === '/visa-rejection-appeal' || path === '/visa-rejection-appeal/';
  const isSopGenerator = path === '/sop-generator' || path === '/sop-generator/';
  const isVisaTracking = path === '/visa-tracking' || path === '/visa-tracking/';
  const isVisaMap = path === '/visa-map' || path === '/visa-map/' || path.startsWith('/visa-map?');
  const isMultiCountryPlanner = path === '/multi-country-planner' || path === '/multi-country-planner/' || path.startsWith('/multi-country-planner?');
  const isBankStatementGuide =
    cleanNoQueryPath === '/bank-statement-guide' || cleanNoQueryPath === '/tools/schengen-bank-statement-calculator';
  const isTravelInsuranceCompare = path === '/travel-insurance-compare' || path === '/travel-insurance-compare/';
  const isEsim249 = path === '/esim-249' || path === '/esim-249/';
  const isForexCardCompare = path === '/forex-card-compare' || path === '/forex-card-compare/';
  const isSponsorshipFinder = path === '/sponsorship-finder' || path === '/sponsorship-finder/' || path.startsWith('/sponsorship-finder?');
  const isWorkPermitGuide = path === '/work-permit-guide' || path === '/work-permit-guide/' || path.startsWith('/work-permit-guide?');
  const isStudentVisaUniversity = path === '/student-visa-university' || path === '/student-visa-university/' || path.startsWith('/student-visa-university?');
  const isPassportSevaGuide = path === '/passport-seva-guide' || path === '/passport-seva-guide/' || path.startsWith('/passport-seva-guide?');
  const isOciPioGuide =
    path === '/oci-pio-guide' ||
    path === '/oci-pio-guide/' ||
    path === '/oci-%20pio-guide' ||
    path === '/oci-%20pio-guide/' ||
    path === '/oci- pio-guide' ||
    path === '/oci- pio-guide/';
  const isScholarshipFinder = path === '/scholarship-finder' || path === '/scholarship-finder/' || path.startsWith('/scholarship-finder?');
  const isImmigrationHub = path === '/immigration' || path === '/immigration/';
  const isCountryDirectory = cleanNoQueryPath === '/country';
  const immigrationDetailMatch = path.match(/^\/immigration\/([a-z]{2,3})(?:\/(work|student|study|tourist|visitor|business|investor|family|pr|permanent-residency|citizenship|digital_nomad|digital-nomad))?$/i);
  const rawCountrySlugMetaMatch = cleanNoQueryPath.match(/^\/country\/([^/]+)(?:\/([a-z0-9_-]+))?$/i);
  const rawLegacyCountriesMetaMatch = cleanNoQueryPath.match(/^\/countries\/([^/]+)(?:\/([a-z0-9_-]+))?$/i);
  const rawSingleVisaCountryMetaMatch = !/^\/visa\/[a-z0-9-]+\/[a-z0-9-]+$/i.test(cleanNoQueryPath)
    ? cleanNoQueryPath.match(/^\/visa\/([^/]+)$/i)
    : null;
  const countryMetaCandidate = rawCountrySlugMetaMatch || rawLegacyCountriesMetaMatch || rawSingleVisaCountryMetaMatch;
  const resolvedCountryMeta = countryMetaCandidate ? getCountryBySlug(countryMetaCandidate[1]) : null;
  const rawCountryMetaCat = countryMetaCandidate?.[2]?.toLowerCase() || '';
  const countryMetaCatInfo = rawCountryMetaCat ? COUNTRY_CATEGORY_LABEL_MAP[rawCountryMetaCat] : undefined;
  const validCountrySlugMeta =
    resolvedCountryMeta && (!rawCountryMetaCat || countryMetaCatInfo)
      ? { country: resolvedCountryMeta, catMeta: countryMetaCatInfo }
      : null;
  const isRoutes = path === '/routes' || path === '/routes/';
  const corridorRouteMatch = cleanNoQueryPath.match(/^\/routes\/([a-z0-9-]+)$/i);
  const matchedTopCorridor = corridorRouteMatch ? getTopCorridorBySlug(corridorRouteMatch[1]) : null;
  const matchedProgrammaticHub = getProgrammaticHubByPath(cleanNoQueryPath);
  const isUnknownPassportHub = cleanNoQueryPath.startsWith('/passport/') && !matchedProgrammaticHub;
  const isSitemap = path === '/sitemap';
  const isAbout = path === '/about' || path === '/backlink-widget';
  const isContact = path === '/contact';
  const isPrivacy = path === '/privacy';
  const isTerms = path === '/terms';
  const isBlogs = path === '/blogs' || path === '/blogs/';
  const isAudit = path === '/audit' || path === '/audit/';
  const isVerification = path === '/verification' || path === '/verification/';
  const isAdminSlotAlert = path === '/admin/slot-alert' || path === '/admin/slot-alert/';
  const staticRouteEntry = resolveStaticRouteSeoMetadata(rawPath);
  const interviewMatch = path.match(/^\/interview-prep\/([a-z]{2,3})$/i);
  const articleMatch = !publishedEditorialEntry
    ? path.match(/^\/([a-z]{2,3})-to-([a-z]{2,3})-(tourist|work|student|family|business|pr)$/i)
    : null;
  const level3DetailMatch = !publishedEditorialEntry
    ? path.match(/^\/([a-z]{2,3})-to-([a-z]{2,3})-(tourist|work|student|family|business|pr)-([a-z0-9-]+)$/i) ||
      (!articleMatch && path.match(/^\/([a-z]{2,3})-to-([a-z]{2,3})-([a-z0-9-]+)$/i))
    : null;
  const rawShortVisaMatch = !publishedEditorialEntry ? path.match(/^\/()([a-z]{2,3})-visa$/i) : null;
  const quizMatch = !publishedEditorialEntry
    ? path.match(/^\/([a-z]{2,3})-to-([a-z]{2,3})$/) || rawShortVisaMatch
    : null;

  const bilateralFromCode = quizMatch
    ? (quizMatch[1] || 'IN').toLowerCase()
    : articleMatch
      ? articleMatch[1].toLowerCase()
      : level3DetailMatch
        ? level3DetailMatch[1].toLowerCase()
        : '';
  const bilateralToCode = quizMatch
    ? quizMatch[2].toLowerCase()
    : articleMatch
      ? articleMatch[2].toLowerCase()
      : level3DetailMatch
        ? level3DetailMatch[2].toLowerCase()
        : '';
  const isBilateralRoute = Boolean(quizMatch || articleMatch || level3DetailMatch);
  const isVerifiedBilateralRoute = Boolean(
    isBilateralRoute &&
      (articleMatch
        ? isCanonicalVerifiedBilateralRoute(bilateralFromCode, bilateralToCode) &&
          CANONICAL_ACTIVE_COUNTRY_SET.has(bilateralFromCode) &&
          CANONICAL_ACTIVE_COUNTRY_SET.has(bilateralToCode) &&
          getCanonicalStaticCatalogProgramsForDestinationCategory(
            bilateralToCode,
            articleMatch[3].toLowerCase()
          ).length > 0
        : level3DetailMatch
          ? false
          : quizMatch
            ? isCanonicalVerifiedBilateralRoute(bilateralFromCode, bilateralToCode) && !rawShortVisaMatch
            : false)
  );
  const isUnverifiedBilateralCorridor = isBilateralRoute && !isVerifiedBilateralRoute;

  const totalCountryCount = Math.max(countries?.length || 0, 249);
  let title = "VisaApply.org — Global Visa & Immigration Portal • 249 Countries, 61,752 Routes, 15 Languages";
  let description = "Independent global visa intelligence portal covering official pathways, document checklists, fees, and bilateral visa routes across 249 countries and territories in 15 UI languages.";
  let ogImageUrl = resolveValidOgImageUrl('default');
  let ogImageAlt = 'VisaApply.org - 249 Countries, 61,752 Routes';

  const isFlights = path === '/flights' || path === '/flights/' || path.startsWith('/flights?');

  const UNINHABITED_TERRITORY_CODES_LOCAL = new Set(['aq', 'bv', 'gs', 'hm', 'io', 'tf', 'um']);
  let isNoindexFollowImmigration = false;

  if (matchedProgrammaticHub) {
    title = `${matchedProgrammaticHub.title} | VisaApply.org`;
    description = matchedProgrammaticHub.description;
    ogImageUrl = resolveValidOgImageUrl(matchedProgrammaticHub.passportCode);
    ogImageAlt = matchedProgrammaticHub.title;
  } else if (staticRouteEntry) {
    title = staticRouteEntry.title;
    description = staticRouteEntry.description;
    if (cleanNoQueryPath === '/' && routeLang && routeLang !== 'en') {
      const localizedUi = UI_TRANSLATIONS_15[routeLang];
      if (localizedUi) {
        title = `${localizedUi.heroTitle} – ${localizedUi.allDestinations} (2026) | VisaApply.org`;
        description = `${localizedUi.heroTitle} — ${localizedUi.heroSubtitle}. ${localizedUi.allDestinationsSub} (${localizedUi.nonGovDisclaimer})`;
      }
    }
    if (staticRouteEntry.ogImage) ogImageUrl = staticRouteEntry.ogImage;
    if (staticRouteEntry.ogImageAlt) ogImageAlt = staticRouteEntry.ogImageAlt;
  } else if (immigrationDetailMatch) {
    const immCode = immigrationDetailMatch[1].toLowerCase();
    const rawImmCat = immigrationDetailMatch[2]?.toLowerCase() || '';
    const IMM_CAT_LABEL_MAP: Record<string, string> = {
      work: 'Work Visas & Employment Permits',
      student: 'Student & Study Visas',
      study: 'Student & Study Visas',
      tourist: 'Tourist & Short-Stay Visitor Visas',
      visitor: 'Tourist & Short-Stay Visitor Visas',
      business: 'Business, Startup & Investor Visas',
      investor: 'Business, Startup & Investor Visas',
      family: 'Family Reunification & Dependent Visas',
      pr: 'Permanent Residency & Long-Term Settlement',
      'permanent-residency': 'Permanent Residency & Long-Term Settlement',
      citizenship: 'Citizenship & Naturalization',
      digital_nomad: 'Digital Nomad & Remote Work Visas',
      'digital-nomad': 'Digital Nomad & Remote Work Visas',
    };
    const catLabel = rawImmCat ? IMM_CAT_LABEL_MAP[rawImmCat] || '' : '';
    const isKnownIso = Boolean(NAME_MAP_249[immCode] || NAME_MAP_249[immCode.toUpperCase()]);
    if (isKnownIso) {
      const cName = getCountryDisplayName(immCode);
      ogImageUrl = resolveValidOgImageUrl(immCode);
      ogImageAlt = catLabel
        ? `${cName} ${catLabel} - VisaApply.org`
        : `${cName} Immigration & Visa Pathways - VisaApply.org`;
      if (UNINHABITED_TERRITORY_CODES_LOCAL.has(immCode)) {
        title = catLabel
          ? `${cName} (${immCode.toUpperCase()}) ${catLabel} – Uninhabited Territory Status | VisaApply.org`
          : `${cName} (${immCode.toUpperCase()}) – Uninhabited Territory Status | VisaApply.org`;
        description = catLabel
          ? `${cName} (${immCode.toUpperCase()}) is an uninhabited territory. Standard civilian ${catLabel.toLowerCase()} do not apply.`
          : `${cName} (${immCode.toUpperCase()}) is an uninhabited territory. Standard civilian immigration, residency, and work visa programs do not apply.`;
        isNoindexFollowImmigration = true;
      } else if (!CANONICAL_ACTIVE_COUNTRY_SET.has(immCode)) {
        title = catLabel
          ? `${cName} (${immCode.toUpperCase()}) ${catLabel} – Verification Pending | VisaApply.org`
          : `${cName} (${immCode.toUpperCase()}) Immigration – Verification Pending | VisaApply.org`;
        description = catLabel
          ? `${cName} (${immCode.toUpperCase()}) ${catLabel.toLowerCase()} are currently quarantined pending primary sovereign government HTTPS portal verification on VisaApply.org.`
          : `${cName} (${immCode.toUpperCase()}) immigration records are currently quarantined pending primary sovereign government HTTPS portal verification on VisaApply.org.`;
        isNoindexFollowImmigration = true;
      } else if (catLabel) {
        title = `${cName} ${catLabel} (2026 Official Guide) – VisaApply.org`;
        description = `Verified 2026 ${cName} ${catLabel.toLowerCase()} backed by official ${cName} government HTTPS portals on VisaApply.org.`;
      } else {
        title = getCountryHubTitle(cName);
        description = `Explore official 2026 ${cName} visa categories, work permits, permanent residency pathways, citizenship rules, and government links on VisaApply.org.`;
      }
    }
  } else if (validCountrySlugMeta) {
    const immCode = validCountrySlugMeta.country.code;
    const cName = validCountrySlugMeta.country.name;
    const catMeta = validCountrySlugMeta.catMeta;
    const catLabel = catMeta?.label || '';
    ogImageUrl = resolveValidOgImageUrl(immCode);
    ogImageAlt = catLabel
      ? `${cName} ${catLabel} - VisaApply.org`
      : `${cName} Official Visa Portal & Immigration Guide - VisaApply.org`;
    if (UNINHABITED_TERRITORY_CODES_LOCAL.has(immCode)) {
      title = catLabel
        ? `${cName} (${immCode.toUpperCase()}) ${catLabel} – Uninhabited Territory Status | VisaApply.org`
        : `${cName} (${immCode.toUpperCase()}) – Uninhabited Territory Status | VisaApply.org`;
      description = `${cName} (${immCode.toUpperCase()}) is an uninhabited territory. Standard civilian immigration, residency, and work visa programs do not apply.`;
      isNoindexFollowImmigration = true;
    } else if (!CANONICAL_ACTIVE_COUNTRY_SET.has(immCode)) {
      title = `${cName} (${immCode.toUpperCase()}) Immigration – Verification Pending | VisaApply.org`;
      description = `${cName} (${immCode.toUpperCase()}) immigration records are currently quarantined pending primary sovereign government HTTPS portal verification on VisaApply.org.`;
      isNoindexFollowImmigration = true;
    } else if (catLabel) {
      title = `${cName} ${catLabel} (2026) | VisaApply.org`;
      description = `Verified 2026 ${cName} ${catLabel.toLowerCase()} backed by official ${cName} government HTTPS portals on VisaApply.org.`;
    } else if (immCode === 'us') {
      title = US_COUNTRY_SEO_TITLE;
      description = US_COUNTRY_SEO_DESCRIPTION;
    } else {
      title = `${cName} Visa Portal & Guide (2026) | VisaApply.org`;
      description = `Explore official 2026 ${cName} visa categories, work permits, student visas, permanent residency pathways, and verified government links on VisaApply.org.`;
    }
  } else if (publishedEditorialEntry) {
    title = `${publishedEditorialEntry.title} (2026) | VisaApply.org`;
    description = publishedEditorialEntry.description;
    ogImageUrl = resolveValidOgImageUrl(publishedEditorialEntry.destinationIso);
    ogImageAlt = publishedEditorialEntry.title;
  } else if (isAdminLogin) {
    title = 'Admin Login – VisaApply.org';
    description = 'Restricted administrator login for VisaApply.org.';
  } else if (isAdminSlotAlert) {
    title = 'Embassy Slot Auto Monitor – Admin Portal – VisaApply.org';
    description = 'Restricted administrator console for monitoring embassy appointment slot checks and subscriber alerts.';
  } else if (isAdmin) {
    title = 'Admin Editorial Portal – VisaApply.org';
    description = 'Manage AI-generated visa guide drafts and publish official immigration content.';
  } else if (isAdminUpdates) {
    title = 'Last 30 Days Immigration Changes (Auto-Synced Daily) – VisaApply.org';
    description = 'Real-time immigration policy changes, visa fee updates, processing time shifts, and new visa announcements across 249 official government portals.';
  } else if (isAdminRoute) {
    title = 'Admin Portal – VisaApply.org';
    description = 'Restricted administrator portal for VisaApply.org.';
  } else if (isAtlysVsVisaApply) {
    title = 'Atlys vs VisaApply.org (2026): Fees & Privacy Compared';
    description = 'Independent comparison between Atlys and VisaApply.org. Compare 249 countries vs ~80, $0 service fees vs agency markup, zero-document storage privacy, and all 6 official visa categories.';
  } else if (isGoldenVisa) {
    title = 'Golden Visa & Residency by Investment (2026) – VisaApply.org';
    description = 'Independent 2026 guide to sovereign Golden Visas & Residency by Investment: UAE, Portugal, Greece, Italy, Malta, Cyprus, US EB-5, Caribbean CBI. Requirements, minimum capital, and statutory rules.';
    ogImageUrl = resolveValidOgImageUrl('golden-visa');
    ogImageAlt = 'Golden Visa & Residency by Investment 2026 - VisaApply.org';
  } else if (isDummyTicket) {
    title = 'Flight & Hotel Reservation Guide for Visa – VisaApply.org';
    description = 'Independent guide to refundable flight itineraries and hotel reservations for visa applications. Verify current embassy requirements before booking travel.';
  } else if (isVisaFormAutofill) {
    title = VISA_AUTOFILL_TITLE;
    description = VISA_AUTOFILL_DESCRIPTION;
  } else if (isPetTravel) {
    title = PET_TRAVEL_TITLE;
    description = PET_TRAVEL_DESCRIPTION;
  } else if (isIntakes2027) {
    title = INTAKES_2027_TITLE;
    description = INTAKES_2027_DESCRIPTION;
  } else if (isSchengenCalculator) {
    title = SCHENGEN_CALC_TITLE;
    description = SCHENGEN_CALC_DESCRIPTION;
  } else if (isCustomsDutyGuide) {
    title = CUSTOMS_DUTY_TITLE;
    description = CUSTOMS_DUTY_DESCRIPTION;
  } else if (isDrivingPermit) {
    title = IDP_TITLE;
    description = IDP_DESCRIPTION;
  } else if (isCoverLetter) {
    title = 'Free Cover Letter Generator for Visa – VisaApply.org';
    description = 'Auto-generate a proper formal visa cover letter in English for Schengen, USA, UK, Canada, and 249 nations. Free instant PDF download with ties to home country.';
  } else if (isSlotAlert) {
    title = 'Embassy Slot Alert - USA / Schengen – VisaApply.org';
    description = 'Automated 24/7 consular slot tracking on Email for US, Schengen, UK, Canada, and global embassies across 249 countries.';
  } else if (isPhotoResizer) {
    title = 'Visa Photo Resizer - Free Online – VisaApply.org';
    description = 'Free online visa photo resizer and cropper. 35x45mm (Schengen/UK), 2x2 inch (USA DS-160), or 51x51mm at 300 DPI. 100% private client-side browser processing.';
  } else if (isRejectionAppeal) {
    title = 'Visa Rejection Appeal Guide - Why Was Your Visa Rejected? – VisaApply.org';
    description = 'Check why your USA, Schengen, UK, or Canada visa was rejected. Get a clear step-by-step fix checklist, when to re-apply, and generate a 100% Free Visa Appeal Letter PDF.';
  } else if (isSopGenerator) {
    title = 'Free SOP Generator for Student Visa – VisaApply.org';
    description = 'Auto-generate a complete 800-word Statement of Purpose (SOP) for Student Visa (Canada, UK, USA, Australia, Germany). 100% free instant Copy and PDF download with no login.';
  } else if (isVisaTracking) {
    title = 'Track Your Visa Application Status – VisaApply.org';
    description = 'Track your visa application status on official portals: VFS Global, CGI Federal / CEAC (USA), TLScontact (UK), IRCC (Canada), and ImmiAccount. Free status guide & email reminder.';
  } else if (isVisaMap) {
    title = 'Global Visa Map - Interactive World Map (249 Passports) – VisaApply.org';
    description = 'Interactive World Map showing Visa-Free, Visa on Arrival, e-Visa, and Embassy Visa requirements across 249 passports. 100% Free to explore, filter, and share.';
  } else if (isMultiCountryPlanner) {
    title = 'Multi-Country Trip Visa Planner (Check All Visas in 1 Min) – VisaApply.org';
    description = 'Free Multi-Country Trip Planner: Select your passport and add 2-5 destination countries. Check visa categories, Schengen rules, transit requirements, and download a planning checklist PDF.';
  } else if (isBankStatementGuide) {
    title = 'Bank Statement Guide for Visa - Financial Preparation Guide – VisaApply.org';
    description = 'Learn how consulates evaluate bank statements for tourist and student visas. View 6-month statement formatting examples, key tips, and verify official financial thresholds.';
  } else if (isTravelInsuranceCompare) {
    title = 'Travel Insurance Compare - Insurance Criteria for Visas – VisaApply.org';
    description = 'Free comparison guide for travel medical insurance providers including €30,000 Schengen medical coverage criteria. Verify live premiums directly on insurer portals.';
  } else if (isEsim249) {
    title = 'eSIM for 249 Countries - Compare Travel eSIM Providers – VisaApply.org';
    description = 'Compare Airalo, Holafly, and Nomad travel eSIM providers across 249 countries. Verify current plan pricing and network coverage directly with providers.';
  } else if (isForexCardCompare) {
    title = 'Forex Card Compare - Compare Travel Cards Abroad – VisaApply.org';
    description = 'Compare Niyo Global, Wise, HDFC ForexPlus, and BookMyForex travel cards for international trips. Verify current forex markup schedules and terms directly with issuers.';
  } else if (isSponsorshipFinder) {
    title = 'Visa Sponsorship Finder (USA, UK, Canada, Australia, Germany) – VisaApply.org';
    description = '100% Free Directory of verified companies sponsoring H1B, UK Skilled Worker, Canada LMIA/GTS, Australia TSS 482, and Germany EU Blue Card across IT, Healthcare, Engineering, and Nursing.';
  } else if (isWorkPermitGuide) {
    title = 'Work Permit Guide - Jobs Abroad with Visa Sponsorship – VisaApply.org';
    description = '100% Free Work Permit Guide: Compare visa pathways and official sponsorship rules across Gulf (UAE, Qatar, Saudi), Europe (Germany, Poland, Portugal), Canada, and Australia.';
  } else if (isStudentVisaUniversity) {
    title = 'Student Visa + University Finder (With & Without IELTS) – VisaApply.org';
    description = 'Free Student Visa + University Finder for USA, UK, Canada, Australia, and Germany. Compare universities, admission requirements, and official post-study work rules.';
  } else if (isPassportSevaGuide) {
    title = 'Passport Seva Guide - New Passport, Renewal, Tatkal – VisaApply.org';
    description = 'Independent 5-step Indian Passport Seva guide for New Passport, Re-issue/Renewal, Tatkal, and Lost Passport procedures. Verify current fees and timelines on passportindia.gov.in.';
  } else if (isOciPioGuide) {
    title = 'OCI / PIO Card Guide for NRI - Eligibility & Checklist – VisaApply.org';
    description = 'Independent OCI / PIO Card guide for overseas applicants in USA, UK, Canada, and Australia. Review eligibility criteria, documents, and verify current official fees on government/VFS portals.';
  } else if (isScholarshipFinder) {
    title = 'Scholarship Finder (USA, UK, Canada, Australia, Germany) – VisaApply.org';
    description = '100% Free Scholarship Finder: Compare Fully Funded, Partial, and Merit scholarships (Fulbright, Chevening, DAAD, Vanier, Gates Cambridge) and verify current deadlines on official portals.';
  } else if (isCountryDirectory) {
    title = '249 Countries & Territories Visa Portals (2026) | VisaApply.org';
    description = 'Browse all 249 countries and territories grouped by region with official government visa portals, typical processing windows, and document checklists.';
  } else if (isRoutes) {
    title = '61,752 Global Visa Routes (2026 Passport Matrix) – VisaApply.org';
    description = 'Search all 61,752 bilateral visa routes between 249 countries and territories. Check Visa-Free, e-Visa, Visa on Arrival (VOA), and Embassy Visa requirements for any passport.';
  } else if (matchedTopCorridor) {
    title = `${matchedTopCorridor.title} | VisaApply.org`;
    description = matchedTopCorridor.summary;
    ogImageUrl = resolveValidOgImageUrl(matchedTopCorridor.toCode);
    ogImageAlt = matchedTopCorridor.title;
  } else if (isAbout) {
    title = 'About Us, Editorial Policy & Free Visa Backlink Widget – VisaApply.org';
    description = 'Learn about VisaApply.org editorial verification standards, E-E-A-T immigration research methodology, and embed our free 249-country immigration reference badge on your website.';
  } else if (isFlights) {
    title = 'International Flight & Hotel Search (249 Countries) – VisaApply.org';
    description = 'Search international flights and hotels across 249 countries via external partner search widgets (Aviasales and Booking.com). Check current fares and availability directly on partner sites.';
    ogImageUrl = 'https://www.visaapply.org/og/flights.jpg';
    ogImageAlt = 'International Flight & Hotel Search - 249 Countries - VisaApply.org';
  } else if (isBlogs) {
    title = '2026 Global Visa Blogs & Travel Guides (249 Countries) – VisaApply.org';
    description = 'Explore SEO visa blogs across 249 countries: fees, e-Visa vs VOA comparisons, work permits, student scholarships, and consular interview guides.';
  } else if (interviewMatch) {
    const code = interviewMatch[1].toLowerCase();
    const cName = getCountryDisplayName(code);
    title = `${cName} Visa Interview Questions & Winning Answers [2026 Updated] – VisaApply.org`;
    description = `Master the top 20 ${cName} consular interview questions and ideal answers, plus our interactive Mock Interview simulator, dress code, and document folder order.`;
    ogImageUrl = resolveValidOgImageUrl(code);
    ogImageAlt = `${cName} Visa Interview Prep - VisaApply.org`;
  } else if (isContact) {
    title = 'Contact Us & Consular Support Desk – VisaApply.org';
    description = 'Get in touch with VisaApply.org editorial and consular research team. Email contact@visaapply.org for visa inquiries, partnerships, or advertising.';
  } else if (isPrivacy) {
    title = 'Privacy Policy, Cookie & Google AdSense Disclosure – VisaApply.org';
    description = 'Official Privacy Policy, Google AdSense DART cookie disclosure, and GDPR/DPDP data protection terms for VisaApply.org.';
  } else if (isTerms) {
    title = 'Terms of Service & Editorial Disclaimer – VisaApply.org';
    description = 'Terms of Service and non-governmental consular disclaimer for VisaApply.org.';
  } else if (isSitemap) {
    title = 'Global Visa Pathways & 61,752 Bilateral Routes Directory [2026] | VisaApply.org';
    description = `Explore complete visa requirements, official portal references, and document checklists across all ${totalCountryCount} global destination countries and 6 visa categories.`;
  } else if (level3DetailMatch) {
    const fromCode = level3DetailMatch[1].toUpperCase();
    const toCode = level3DetailMatch[2].toUpperCase();
    const catCode = level3DetailMatch[4] ? level3DetailMatch[3].toLowerCase() : (article?.type || 'tourist').toLowerCase();
    const subCode = (level3DetailMatch[4] || level3DetailMatch[3] || '').toLowerCase();
    const fromDisplay = getCountryDisplayName(fromCode);
    const toDisplay = getCountryDisplayName(toCode);
    const catVisas = getCachedHeavyVisaBundle()?.matrix.getVisasForAnyRoute(fromCode, toCode, catCode) || [];
    const matchedVisa =
      catVisas.find((v: any) => {
        const vid = String(v.id || '').toLowerCase();
        const vcode = String(v.officialCode || '').toLowerCase();
        return vid === subCode || vcode === subCode || vid.endsWith(`-${subCode}`);
      }) || catVisas[0];
    const rawName = article?.title || matchedVisa?.name || subCode.toUpperCase();
    if (article?.title && article.title.endsWith('(2026 Guide)')) {
      title = article.title;
    } else {
      const subClean = getVisaSubtypeWithoutCountry(rawName, toDisplay, toCode);
      title = `${fromDisplay} to ${toDisplay} ${subClean} (2026 Guide)`;
    }
    description = `Official 2026 application guide, fee breakdown, document checklist, and step-by-step instructions for ${title}.`;
    ogImageUrl = resolveValidOgImageUrl(toCode);
    ogImageAlt = title;
  } else if (article && article.title) {
    title = article.title.endsWith('(2026 Guide)')
      ? article.title
      : `${article.title} [2026 Fees & Checklist] | VisaApply.org`;
    description = article.excerpt || `Complete 2026 visa guide for ${article.title}. Find official fees, mandatory documents, processing time, and FAQs.`;
  } else if (articleMatch) {
    const from = articleMatch[1].toLowerCase();
    const to = articleMatch[2].toLowerCase();
    const type = articleMatch[3].toLowerCase();
    const fromName = getCountryDisplayName(from);
    const toName = getCountryDisplayName(to);
    const catShort = type === 'pr' ? 'Permanent Residency (PR)' : `${type.charAt(0).toUpperCase() + type.slice(1)} Visa`;
    const verifiedCatPrograms = getCanonicalStaticCatalogProgramsForDestinationCategory(to, type);
    ogImageUrl = resolveValidOgImageUrl(to);
    ogImageAlt = `${toName} ${catShort} for ${fromName} Citizens - VisaApply.org`;
    if (article && article.title) {
      title = `${article.title} | VisaApply.org`;
      description = article.excerpt || `Official immigration and visa pathway reference for ${fromName} applying for a ${type} visa to ${toName}. Direct official government portal references.`;
    } else {
      title = `${toName} ${catShort} for ${fromName} Citizens (2026) – Requirements & Guide | VisaApply.org`;
      description =
        verifiedCatPrograms.length > 0
          ? `2026 ${toName} ${catShort} guide for ${fromName} citizens: verified ${verifiedCatPrograms[0].name} requirements, document checklist, and official portal links.`
          : `2026 ${toName} ${catShort} guide for ${fromName} citizens: official government portal links and document checklist.`;
    }
  } else if (quizMatch) {
    const from = (quizMatch[1] || 'in').toLowerCase();
    const to = quizMatch[2].toLowerCase();
    const fromLabel = getCountryDisplayName(from);
    const toName = getCountryDisplayName(to);
    ogImageUrl = resolveValidOgImageUrl(to);
    ogImageAlt = `${toName} Visa for ${fromLabel} Citizens - VisaApply.org`;
    title = `${toName} Visa for ${fromLabel} Citizens – 2026 Requirements & Official Guide | VisaApply.org`;
    description = `Check 2026 ${toName} visa requirements for ${fromLabel} citizens. Review tourist, work, student, family, and residency pathways with official portal links.`;
  } else if (path !== '/' && path.includes('-to-')) {
    const clean = path.replace(/^\//, '').replace(/-/g, ' ');
    const formatted = clean.charAt(0).toUpperCase() + clean.slice(1);
    title = `${formatted} [2026 Official Guide & PDF Checklist] | VisaApply.org`;
    description = `Official 2026 comprehensive visa requirements, fee schedule, embassy appointment process, and downloadable PDF checklist for ${formatted}.`;
  }

  if (isUnverifiedBilateralCorridor && bilateralFromCode && bilateralToCode) {
    const fromFullName = getCountryDisplayName(bilateralFromCode);
    const toFullName = getCountryDisplayName(bilateralToCode);
    title = `${fromFullName} to ${toFullName} Visa & Immigration Route Overview (Unverified Corridor) | VisaApply.org`;
    description = `Bilateral route status for ${fromFullName} to ${toFullName}. This corridor is not yet verified in the canonical bilateral dataset; consult official ${toFullName} government immigration portals.`;
    ogImageUrl = resolveValidOgImageUrl(bilateralToCode);
    ogImageAlt = title;
  }

  const isStaticProgramPath = /^\/visa\/[a-z]{2}\/[a-z0-9-]+$/i.test(path);
  const isCanonicalPathwayPath =
    !isStaticProgramPath && /^\/visa\/[a-z0-9-]+\/[a-z0-9-]+$/i.test(path);
  const isUnregisteredUnknownRoute =
    Boolean(rawCountrySlugMetaMatch && !validCountrySlugMeta) ||
    Boolean(corridorRouteMatch && !matchedTopCorridor) ||
    isUnknownPassportHub ||
    (path !== '/' &&
      !article &&
      !publishedEditorialEntry &&
      !validCountrySlugMeta &&
      !matchedTopCorridor &&
      !matchedProgrammaticHub &&
      !isStaticProgramPath &&
      !isCanonicalPathwayPath &&
      !isRouteRegisteredInSeoManager(rawPath).registered);

  if (isUnregisteredUnknownRoute) {
    title = '404 – Page or Immigration Pathway Not Found | VisaApply.org';
    description =
      'The requested immigration pathway or page is either not found or quarantined pending statutory source verification on VisaApply.org.';
  }

  const canonicalHref = normalizeCanonicalUrl(rawPath);
  const isArticleView =
    !isUnverifiedBilateralCorridor &&
    Boolean(
      publishedEditorialEntry ||
        isCanonicalPathwayPath ||
        isStaticProgramPath ||
        level3DetailMatch ||
        articleMatch ||
        (article && article.title)
    );

  // For /visa/:country/:slug canonical pathways, CanonicalPathwayPage lazily resolves exact verified
  // statutory metadata (or 404 noindex) without pulling 450KB+ of audit data into the initial entry chunk.
  if (!isCanonicalPathwayPath) {
    applySeoMetadataToDom(
      {
        title,
        description,
        canonical: canonicalHref,
        ogType: isArticleView ? 'article' : 'website',
        ogImage: ogImageUrl,
        ogImageAlt,
        noindex: isAdminRoute || isAudit || isUnregisteredUnknownRoute || isUnverifiedBilateralCorridor || isNoindexFollowImmigration,
        ...(isNoindexFollowImmigration
          ? { robotsDirective: 'noindex, follow' as const }
          : { robotsDirective: isUnverifiedBilateralCorridor ? 'noindex, follow' : undefined })
      },
      rawPath
    );
  }

  if (isUnverifiedBilateralCorridor || isNoindexFollowImmigration || !isHreflangEligibleRoute(rawPath)) {
    document
      .querySelectorAll('link[data-seo-hreflang="true"], link[data-dynamic-hreflang="true"], link[rel="alternate"][hreflang]')
      .forEach((el) => el.remove());
  }

  // Inject Schema.org JSON-LD and deduplicate any SSR/static Organization JSON-LD script blocks
  document.querySelectorAll('script[type="application/ld+json"]:not(#seo-ld-json)').forEach((el) => {
    if (el.id !== 'canonical-pathway-jsonld') {
      el.remove();
    }
  });
  if (isUnverifiedBilateralCorridor) {
    const existingLdScript = document.getElementById('seo-ld-json');
    if (existingLdScript) {
      existingLdScript.remove();
    }
    return;
  }
  let ldScript = document.getElementById('seo-ld-json');
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.id = 'seo-ld-json';
    ldScript.setAttribute('type', 'application/ld+json');
    document.head.appendChild(ldScript);
  }

  const baseUrl = getCanonicalBaseOrigin();
  const getCategoryDisplayName = (catCode: string): string => {
    const c = String(catCode || '').toLowerCase();
    switch (c) {
      case 'tourist':
        return 'Tourist Visa';
      case 'work':
        return 'Work Visa';
      case 'student':
        return 'Student Visa';
      case 'business':
        return 'Business Visa';
      case 'family':
        return 'Family Visa';
      case 'pr':
        return 'Permanent Residency';
      default:
        return `${c.charAt(0).toUpperCase() + c.slice(1)} Visa`;
    }
  };

  let breadcrumbItems: any[] = [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": `${baseUrl}/` }
  ];

  let targetCodeForSchema = 'us';

  if (isAdminRoute) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Admin Portal", "item": `${baseUrl}/admin` });
  } else if (isAtlysVsVisaApply) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Atlys vs VisaApply", "item": `${baseUrl}/atlys-vs-visaapply` });
  } else if (isGoldenVisa) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Golden Visa", "item": `${baseUrl}/golden-visa` });
  } else if (isDummyTicket) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Dummy Ticket", "item": `${baseUrl}/dummy-ticket` });
  } else if (isCoverLetter) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Cover Letter Generator", "item": `${baseUrl}/cover-letter-generator` });
  } else if (isSlotAlert) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Embassy Slot Alert", "item": `${baseUrl}/embassy-slot-alert` });
  } else if (isVisaFormAutofill) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Smart Visa Form Auto-Fill", "item": `${baseUrl}/tools/visa-form-autofill` });
  } else if (isPetTravel) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": PET_TRAVEL_BREADCRUMB_NAME, "item": `${baseUrl}${PET_TRAVEL_ROUTE_PATH}` });
  } else if (isIntakes2027) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": INTAKES_2027_BREADCRUMB_NAME, "item": `${baseUrl}${INTAKES_2027_ROUTE_PATH}` });
  } else if (isSchengenCalculator) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Free Visa Planning Tools", "item": `${baseUrl}/tools/intelligence-hub` });
    breadcrumbItems.push({ "@type": "ListItem", "position": 3, "name": SCHENGEN_CALC_BREADCRUMB_NAME, "item": `${baseUrl}${SCHENGEN_CALC_ROUTE_PATH}` });
  } else if (isCustomsDutyGuide) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": CUSTOMS_DUTY_BREADCRUMB_NAME, "item": `${baseUrl}${CUSTOMS_DUTY_ROUTE_PATH}` });
  } else if (isDrivingPermit) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": IDP_BREADCRUMB_NAME, "item": `${baseUrl}${IDP_ROUTE_PATH}` });
  } else if (isPhotoResizer) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Visa Photo Resizer", "item": `${baseUrl}/photo-resizer` });
  } else if (isRejectionAppeal) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Visa Rejection Appeal Guide", "item": `${baseUrl}/visa-rejection-appeal` });
  } else if (isSopGenerator) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Free SOP Generator", "item": `${baseUrl}/sop-generator` });
  } else if (isVisaTracking) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Visa Application Status Tracker", "item": `${baseUrl}/visa-tracking` });
  } else if (isVisaMap) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Global Visa Map", "item": `${baseUrl}/visa-map` });
  } else if (isMultiCountryPlanner) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Multi-Country Trip Planner", "item": `${baseUrl}/multi-country-planner` });
  } else if (isBankStatementGuide) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Bank Statement Guide for Visa", "item": `${baseUrl}/bank-statement-guide` });
  } else if (isTravelInsuranceCompare) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Travel Insurance Compare", "item": `${baseUrl}/travel-insurance-compare` });
  } else if (isEsim249) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "eSIM for 249 Countries", "item": `${baseUrl}/esim-249` });
  } else if (isForexCardCompare) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Forex Card Compare", "item": `${baseUrl}/forex-card-compare` });
  } else if (isSponsorshipFinder) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Visa Sponsorship Finder", "item": `${baseUrl}/sponsorship-finder` });
  } else if (isWorkPermitGuide) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Work Permit Guide", "item": `${baseUrl}/work-permit-guide` });
  } else if (isStudentVisaUniversity) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Student Visa + University Finder", "item": `${baseUrl}/student-visa-university` });
  } else if (isPassportSevaGuide) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Passport Seva Guide", "item": `${baseUrl}/passport-seva-guide` });
  } else if (isOciPioGuide) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "OCI / PIO Card Guide for NRI", "item": `${baseUrl}/oci-pio-guide` });
  } else if (isScholarshipFinder) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Scholarship Finder", "item": `${baseUrl}/scholarship-finder` });
  } else if (isRoutes) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "61,752 Visa Routes", "item": `${baseUrl}/routes` });
  } else if (matchedTopCorridor) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "61,752 Visa Routes", "item": `${baseUrl}/routes` });
    breadcrumbItems.push({ "@type": "ListItem", "position": 3, "name": matchedTopCorridor.shortLabel, "item": canonicalHref });
  } else if (matchedProgrammaticHub) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "All 249 Countries Directory", "item": `${baseUrl}/country` });
    breadcrumbItems.push({ "@type": "ListItem", "position": 3, "name": matchedProgrammaticHub.shortLabel, "item": canonicalHref });
  } else if (isAbout) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "About Us & Editorial Policy", "item": `${baseUrl}/about` });
  } else if (isFlights) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Cheap Flights (249 Countries)", "item": `${baseUrl}/flights` });
  } else if (isBlogs) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Visa Blogs", "item": `${baseUrl}/blogs` });
  } else if (interviewMatch) {
    targetCodeForSchema = interviewMatch[1].toLowerCase();
    const cName = getCountryDisplayName(targetCodeForSchema);
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": `India to ${cName}`, "item": `${baseUrl}/in-to-${targetCodeForSchema}` });
    breadcrumbItems.push({ "@type": "ListItem", "position": 3, "name": `${cName} Interview Prep`, "item": canonicalHref });
  } else if (isContact) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Contact Us", "item": `${baseUrl}/contact` });
  } else if (isPrivacy) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Privacy Policy", "item": `${baseUrl}/privacy` });
  } else if (isTerms) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Terms of Service", "item": `${baseUrl}/terms` });
  } else if (isSitemap) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Global Visa Pathways Directory", "item": `${baseUrl}/sitemap` });
  } else if (isAudit) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Live Database Audit", "item": `${baseUrl}/audit` });
  } else if (isVerification) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Consular Data Verification", "item": `${baseUrl}/verification` });
  } else if (immigrationDetailMatch && (NAME_MAP_249[immigrationDetailMatch[1].toLowerCase()] || NAME_MAP_249[immigrationDetailMatch[1].toUpperCase()])) {
    const immCode = immigrationDetailMatch[1].toLowerCase();
    const cName = getCountryDisplayName(immCode);
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Global Immigration Hub", "item": `${baseUrl}/immigration` });
    breadcrumbItems.push({ "@type": "ListItem", "position": 3, "name": `${cName} Immigration Hub`, "item": `${baseUrl}/immigration/${immCode}` });
  } else if (isCountryDirectory) {
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "All Countries", "item": `${baseUrl}/country` });
  } else if (validCountrySlugMeta) {
    const cName = validCountrySlugMeta.country.name;
    const countryHubUrl = `${baseUrl}/country/${validCountrySlugMeta.country.canonicalSlug}`;
    breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "All Countries", "item": `${baseUrl}/country` });
    breadcrumbItems.push({ "@type": "ListItem", "position": 3, "name": `${cName} Visa Hub`, "item": countryHubUrl });
    if (validCountrySlugMeta.catMeta) {
      breadcrumbItems.push({
        "@type": "ListItem",
        "position": 4,
        "name": validCountrySlugMeta.catMeta.label,
        "item": `${countryHubUrl}/${validCountrySlugMeta.catMeta.canonicalKey}`
      });
    }
  } else if (level3DetailMatch) {
    // -------------------------------------------------------------------------------------------------
    // Visa Detail Page: Dynamic 4-Level Hierarchy -> Home > From-To > Category > Visa Detail
    // -------------------------------------------------------------------------------------------------
    const fromCode = level3DetailMatch[1].toUpperCase();
    const toCode = level3DetailMatch[2].toUpperCase();
    const catCode = level3DetailMatch[4] ? level3DetailMatch[3].toLowerCase() : (article?.type || 'tourist').toLowerCase();
    const subCode = (level3DetailMatch[4] || level3DetailMatch[3] || '').toLowerCase();
    const fromDisplay = getCountryDisplayName(fromCode);
    const toDisplay = getCountryDisplayName(toCode);
    targetCodeForSchema = toCode.toLowerCase();

    const catVisas = getCachedHeavyVisaBundle()?.matrix.getVisasForAnyRoute(fromCode, toCode, catCode) || [];
    const matchedVisa =
      catVisas.find((v: any) => {
        const vid = String(v.id || '').toLowerCase();
        const vcode = String(v.officialCode || '').toLowerCase();
        return vid === subCode || vcode === subCode || vid.endsWith(`-${subCode}`);
      }) || catVisas[0];
    const rawName = article?.title || matchedVisa?.name || subCode.toUpperCase();
    const cleanSubName = getVisaSubtypeWithoutCountry(rawName, toDisplay, toCode);

    // Position 2: From-To Route
    breadcrumbItems.push({
      "@type": "ListItem",
      "position": 2,
      "name": `${fromDisplay} to ${toDisplay}`,
      "item": `${baseUrl}/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}`
    });
    // Position 3: Category
    breadcrumbItems.push({
      "@type": "ListItem",
      "position": 3,
      "name": getCategoryDisplayName(catCode),
      "item": `${baseUrl}/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}-${catCode}`
    });
    // Position 4: Visa Detail (specific subclass)
    breadcrumbItems.push({
      "@type": "ListItem",
      "position": 4,
      "name": cleanSubName || rawName,
      "item": canonicalHref
    });
  } else if (articleMatch) {
    // -------------------------------------------------------------------------------------------------
    // Category Page (1,494 pages): Dynamic 3-Level Hierarchy -> Home > From-To > Category
    // -------------------------------------------------------------------------------------------------
    const from = articleMatch[1].toUpperCase();
    const to = articleMatch[2].toUpperCase();
    const catCode = articleMatch[3].toLowerCase();
    const fromDisplay = getCountryDisplayName(from);
    const toDisplay = getCountryDisplayName(to);
    targetCodeForSchema = to.toLowerCase();

    // Position 2: From-To Route
    breadcrumbItems.push({
      "@type": "ListItem",
      "position": 2,
      "name": `${fromDisplay} to ${toDisplay}`,
      "item": `${baseUrl}/${from.toLowerCase()}-to-${to.toLowerCase()}`
    });
    // Position 3: Category
    breadcrumbItems.push({
      "@type": "ListItem",
      "position": 3,
      "name": getCategoryDisplayName(catCode),
      "item": canonicalHref
    });
  } else if (quizMatch) {
    // -------------------------------------------------------------------------------------------------
    // Route Page (61,752 pages): Dynamic 2-Level Hierarchy -> Home > From-To
    // -------------------------------------------------------------------------------------------------
    const from = (quizMatch[1] || 'IN').toUpperCase();
    const to = quizMatch[2].toUpperCase();
    const fromDisplay = getCountryDisplayName(from);
    const toDisplay = getCountryDisplayName(to);
    targetCodeForSchema = to.toLowerCase();

    // Position 2: From-To Route
    breadcrumbItems.push({
      "@type": "ListItem",
      "position": 2,
      "name": `${fromDisplay} to ${toDisplay}`,
      "item": canonicalHref
    });
  } else if (article && article.title) {
    targetCodeForSchema = (article.to || 'us').toLowerCase();
    breadcrumbItems.push({
      "@type": "ListItem",
      "position": 2,
      "name": "Visa Blogs",
      "item": `${baseUrl}/blogs`
    });
    breadcrumbItems.push({
      "@type": "ListItem",
      "position": 3,
      "name": article.title,
      "item": canonicalHref
    });
  } else if (path !== '/' && path.includes('-to-')) {
    const clean = path.replace(/^\//, '').replace(/-/g, ' ');
    const formatted = clean.charAt(0).toUpperCase() + clean.slice(1);
    breadcrumbItems.push({
      "@type": "ListItem",
      "position": 2,
      "name": formatted,
      "item": canonicalHref
    });
  }

  const isNoindexRoute = isAdminRoute || isAudit || isUnregisteredUnknownRoute;
  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "VisaApply.org",
      "url": "https://www.visaapply.org",
      "email": "contact@visaapply.org",
      "description": "Independent global visa intelligence and immigration pathway reference portal tracking 249 ISO countries and territories (242 active verified countries, 1,396 verified statutory immigration programs, 549 official HTTPS government sources). Not affiliated with any government agency, embassy, or VFS Global.",
      "sameAs": [
        "https://www.visaapply.org/about",
        "https://www.visaapply.org/sitemap"
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "VisaApply.org",
      "url": "https://www.visaapply.org",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://www.visaapply.org/?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    }
  ];
  if (!isNoindexRoute) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": breadcrumbItems
    });

    // Preserve SSR/hydrated FAQPage schema parity strictly for verified published editorial guides
    // and verified bilateral corridors (never emitted on unverified/quarantined routes).
    if (publishedEditorialEntry) {
      const edFromCode = publishedEditorialEntry.originIso.toLowerCase();
      const edToCode = publishedEditorialEntry.destinationIso.toLowerCase();
      const edFromName = getCountryDisplayName(edFromCode);
      const edToName = getCountryDisplayName(edToCode);
      const edOverride = getCanonicalBilateralRouteOverride(edFromCode, edToCode);
      const entryRegime =
        edOverride?.eligibilitySummary ||
        'Awaiting Bilateral Verification — Verify on Official Destination Government / Embassy Portal';
      const processingWindow =
        edOverride?.processingTimeSummary ||
        'Subject to Official Embassy / Consular Schedule';
      const standardFeeUsd =
        edOverride?.feeSummary ||
        'Verify on Official Destination Government / Embassy Portal';
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${canonicalHref}#faq`,
        "mainEntity": [
          {
            "@type": "Question",
            "name": `Do ${edFromName} citizens need a visa for ${edToName} in 2026?`,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": `For ${edFromName} (${edFromCode.toUpperCase()}) passport holders traveling to ${edToName} (${edToCode.toUpperCase()}), the current entry regime is: ${entryRegime}. Standard processing takes ${processingWindow}.`
            }
          },
          {
            "@type": "Question",
            "name": `How long does ${edToName} visa processing take from ${edFromName}?`,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": `Standard processing time is ${processingWindow} from biometric completion or online submission. Official fee guidance: ${standardFeeUsd}.`
            }
          },
          {
            "@type": "Question",
            "name": `Can ${edFromName} citizens apply for work or permanent residency in ${edToName}?`,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": `Work permits, skilled migration, student visas, family sponsorship, and permanent residency pathways are subject to ${edToName} statutory eligibility criteria and official consular approval.`
            }
          }
        ]
      });
    } else if (isVerifiedBilateralRoute && bilateralFromCode && bilateralToCode) {
      const bOverride = getCanonicalBilateralRouteOverride(bilateralFromCode, bilateralToCode);
      if (bOverride) {
        const bFromName = getCountryDisplayName(bilateralFromCode);
        const bToName = getCountryDisplayName(bilateralToCode);
        schemas.push({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${canonicalHref}#faq`,
          "mainEntity": [
            {
              "@type": "Question",
              "name": `Do ${bFromName} citizens need a visa for ${bToName} in 2026?`,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": `For ${bFromName} (${bilateralFromCode.toUpperCase()}) passport holders traveling to ${bToName} (${bilateralToCode.toUpperCase()}), the current entry regime is: ${bOverride.eligibilitySummary}. Standard processing takes ${bOverride.processingTimeSummary}.`
              }
            },
            {
              "@type": "Question",
              "name": `How long does ${bToName} visa processing take from ${bFromName}?`,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": `Standard processing time is ${bOverride.processingTimeSummary} from biometric completion or online submission. Official fee guidance: ${bOverride.feeSummary}.`
              }
            },
            {
              "@type": "Question",
              "name": `Can ${bFromName} citizens apply for work or permanent residency in ${bToName}?`,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": `Work permits, skilled migration, student visas, family sponsorship, and permanent residency pathways are subject to ${bToName} statutory eligibility criteria and official consular approval.`
              }
            }
          ]
        });
      }
    } else if (matchedTopCorridor) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${canonicalHref}#faq`,
        "mainEntity": matchedTopCorridor.faqs.map((f) => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.answer
          }
        }))
      });
    } else if (matchedProgrammaticHub) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${canonicalHref}#faq`,
        "mainEntity": matchedProgrammaticHub.faqs.map((f) => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.answer
          }
        }))
      });
    } else if (
      !isNoindexFollowImmigration &&
      (validCountrySlugMeta ||
        (immigrationDetailMatch &&
          CANONICAL_ACTIVE_COUNTRY_SET.has(immigrationDetailMatch[1].toLowerCase())))
    ) {
      const faqCode = validCountrySlugMeta
        ? validCountrySlugMeta.country.code
        : immigrationDetailMatch![1].toLowerCase();
      const faqCountryName = validCountrySlugMeta
        ? validCountrySlugMeta.country.name
        : getCountryDisplayName(faqCode);
      const faqPortal = CANONICAL_ACTIVE_COUNTRY_PORTALS[faqCode];
      const faqCatKey = validCountrySlugMeta?.catMeta?.canonicalKey || immigrationDetailMatch?.[2]?.toLowerCase() || undefined;
      const faqCatLabel = validCountrySlugMeta?.catMeta?.label || undefined;
      const isUsCountrySlugHub = Boolean(
        validCountrySlugMeta &&
        validCountrySlugMeta.country.code === 'us' &&
        !validCountrySlugMeta.catMeta
      );
      const top30Faqs =
        !validCountrySlugMeta && !faqCatKey
          ? buildTop30CountryFaqs({
              code: faqCode,
              authorityName: faqPortal?.authorityName,
              officialDomain: faqPortal?.officialDomain,
              primaryPortalUrl: faqPortal?.primaryPortalUrl,
              processingWindow: getCountryProcessingSummary(faqCode),
            })
          : null;
      const countryFaqs = isUsCountrySlugHub
        ? [...US_COUNTRY_FAQS]
        : top30Faqs ||
          getCountryAndCategoryFaqs({
            code: faqCode,
            countryName: faqCountryName,
            authorityName: faqPortal?.authorityName,
            officialDomain: faqPortal?.officialDomain,
            primaryPortalUrl: faqPortal?.primaryPortalUrl,
            categoryKey: faqCatKey,
            categoryLabel: faqCatLabel,
            processingWindow: getCountryProcessingSummary(faqCode),
          });
      if (countryFaqs.length > 0) {
        schemas.push({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${canonicalHref}#faq`,
          "mainEntity": countryFaqs.map((f) => ({
            "@type": "Question",
            "name": f.question,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": f.answer
            }
          }))
        });
      }
    } else if (isVisaFormAutofill) {
      schemas.push(
        {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "@id": `${canonicalHref}#webapp`,
          "name": VISA_AUTOFILL_TITLE,
          "description": VISA_AUTOFILL_DESCRIPTION,
          "url": canonicalHref,
          "applicationCategory": "UtilitiesApplication",
          "operatingSystem": "Web Browser",
          "isAccessibleForFree": true,
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          }
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${canonicalHref}#faq`,
          "mainEntity": VISA_AUTOFILL_FAQS.map((f) => ({
            "@type": "Question",
            "name": f.question,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": f.answer
            }
          }))
        }
      );
    } else if (isPetTravel) {
      schemas.push(
        {
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "@id": `${canonicalHref}#webapp`,
          "name": PET_TRAVEL_TITLE,
          "description": PET_TRAVEL_DESCRIPTION,
          "url": canonicalHref,
          "applicationCategory": "UtilitiesApplication",
          "operatingSystem": "Web Browser",
          "isAccessibleForFree": true,
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          }
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${canonicalHref}#faq`,
          "mainEntity": PET_TRAVEL_FAQS.map((f) => ({
            "@type": "Question",
            "name": f.question,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": f.answer
            }
          }))
        }
      );
    } else if (isIntakes2027) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${canonicalHref}#faq`,
        "mainEntity": INTAKES_2027_FAQS.map((f) => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.answer
          }
        }))
      });
    } else if (isSchengenCalculator) {
      schemas.push(
        {
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "@id": `${canonicalHref}#webapp`,
          "name": SCHENGEN_CALC_BREADCRUMB_NAME,
          "description": SCHENGEN_CALC_DESCRIPTION,
          "url": canonicalHref,
          "applicationCategory": "UtilitiesApplication",
          "operatingSystem": "Web Browser",
          "isAccessibleForFree": true,
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          }
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${canonicalHref}#faq`,
          "mainEntity": SCHENGEN_CALC_FAQS.map((f) => ({
            "@type": "Question",
            "name": f.question,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": f.answer
            }
          }))
        }
      );
    } else if (isCustomsDutyGuide) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${canonicalHref}#faq`,
        "mainEntity": CUSTOMS_DUTY_FAQS.map((f) => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.answer
          }
        }))
      });
    } else if (isDrivingPermit) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${canonicalHref}#faq`,
        "mainEntity": IDP_FAQS.map((f) => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.answer
          }
        }))
      });
    } else if (cleanNoQueryPath === '/') {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${canonicalHref}#faq`,
        "mainEntity": HOMEPAGE_FAQS.map((f) => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.answer
          }
        }))
      });
    }
  }
  ldScript.textContent = JSON.stringify(schemas);
}

// ----------------------------------------------------
// Country Live Hero Component (Full 15 Features + Booking.com Hotel AID 8119919 + Cost Calculator)
// ----------------------------------------------------
function CountryLiveHero({ fromCode, toCode, toName, toFlag, count, navigate }: { fromCode: string; toCode: string; toName: string; toFlag: string; count: number; navigate?: (path: string) => void }) {
  const codeLower = (toCode || 'us').toLowerCase();
  const fromLower = (fromCode || 'in').toLowerCase();
  const meta = getCountryMeta(codeLower);
  const capitalSlug = getCapitalSlug(meta.capital);
  const [liveTime, setLiveTime] = useState(() => getLiveLocalTime(meta.timeZone));
  const [weatherStr, setWeatherStr] = useState<string>('Checking weather...');
  const [currencyStr, setCurrencyStr] = useState<string>('Checking rate...');

  useEffect(() => {
    setLiveTime(getLiveLocalTime(meta.timeZone));
    setWeatherStr('Checking weather...');
    setCurrencyStr('Checking rate...');

    let active = true;
    getLiveWeather(meta.lat, meta.lon).then((w) => {
      if (active) {
        setWeatherStr(w.isLive ? `${w.emoji} ${w.temp} ${w.desc}` : 'Weather feed unavailable');
      }
    });
    getCurrencyRate(meta.currency).then((r) => {
      if (active) {
        setCurrencyStr(r);
      }
    });

    const timer = setInterval(() => {
      if (active) setLiveTime(getLiveLocalTime(meta.timeZone));
    }, 60000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [codeLower, meta.timeZone, meta.lat, meta.lon, meta.currency]);

  const isVerifiedCorridor = isCanonicalVerifiedBilateralRoute(fromLower, codeLower);
  const isVerifiedDestinationHub = CANONICAL_ACTIVE_COUNTRY_SET.has(codeLower);
  const verificationBadgeLabel = isVerifiedCorridor
    ? 'Verified Bilateral Route'
    : isVerifiedDestinationHub
      ? 'Official Portal Verified'
      : 'Territory Status';

  return (
    <>
    <div className="bg-gradient-to-br from-[#eff6ff] via-[#dbeafe] to-[#fef3c7] rounded-[20px] p-5 sm:p-6 border border-[#bfdbfe] mb-6 shadow-xs">
      {/* Row 1: Flag + Name + 8 Feature Boxes */}
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div className="text-[56px] sm:text-[64px] leading-none shrink-0">{toFlag}</div>
        <div className="flex-1 w-full min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-[32px] font-black text-slate-900 tracking-[-0.5px] leading-tight">
                {toName} {count > 0 ? `- ${count} ${codeLower === 'us' ? 'Verified Programs' : 'Indexed Pathways'}` : '- Route Overview'}
              </h2>
              <div className="text-xs font-bold text-[#0B3D91] mt-1 flex items-center gap-2 flex-wrap">
                <span>
                  {getCountryFlag(fromCode)} From {getCountryDisplayName(fromCode)} → {toFlag} To {toName}
                </span>
                {fromCode.toLowerCase() !== toCode.toLowerCase() && (
                  <button
                    type="button"
                    onClick={() => {
                      const swapTarget = `/${codeLower}-to-${fromLower}`;
                      if (navigate) navigate(swapTarget);
                      else window.location.href = swapTarget;
                    }}
                    className="bg-white hover:bg-blue-50 text-[#0B3D91] border border-blue-200 px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors"
                  >
                    ⇄ Swap ({toCode.toUpperCase()} → {fromCode.toUpperCase()})
                  </button>
                )}
              </div>
            </div>
            <button
              onClick={() =>
                generateChecklistPDF({
                  visaName: `${toName} Document Preparation Checklist (From ${getCountryDisplayName(fromCode)})`,
                  countryName: toName,
                  countryCode: toCode,
                  fromCountryName: getCountryDisplayName(fromCode),
                  processing: getCountryCardProcessingWindow(fromCode, toCode)
                })
              }
              className="bg-[#0f172a] hover:bg-slate-800 text-white px-4 py-2.5 rounded-[10px] font-bold text-[13px] cursor-pointer transition-colors shrink-0 shadow-xs"
            >
              📄 Download Checklist PDF
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            <div className="bg-white px-3.5 py-2.5 rounded-xl border border-[#e2e8f0]">
              <span className="text-[11px] text-[#64748b] font-bold block">📍 CAPITAL</span>
              <span className="font-bold text-sm text-slate-900 mt-0.5 block truncate">{meta.capital}</span>
            </div>
            <div className="bg-white px-3.5 py-2.5 rounded-xl border border-[#e2e8f0]">
              <span className="text-[11px] text-[#64748b] font-bold block">🗣 LANGUAGE</span>
              <span className="font-bold text-sm text-slate-900 mt-0.5 block truncate">{meta.language}</span>
            </div>
            <div className="bg-white px-3.5 py-2.5 rounded-xl border border-[#e2e8f0]">
              <span className="text-[11px] text-[#64748b] font-bold block">💱 CURRENCY (INDICATIVE)</span>
              <span className="font-bold text-sm text-slate-900 mt-0.5 block">
                {meta.currency} ({meta.currencySymbol})
              </span>
              <span id={`live-currency-${codeLower}`} className="text-[11px] text-[#047857] font-semibold block truncate" title={currencyStr}>
                {currencyStr}
              </span>
            </div>
            <div className="bg-white px-3.5 py-2.5 rounded-xl border border-[#dcfce7]">
              <span className="text-[11px] text-[#15803d] font-bold block">🕐 LOCAL TIME</span>
              <span className="font-bold text-sm text-slate-900 mt-0.5 block">{liveTime.time}</span>
              <span className="text-[11px] text-[#15803d] font-semibold block">{liveTime.diffFromIST}</span>
            </div>
            <div className="bg-white px-3.5 py-2.5 rounded-xl border border-[#fef3c7]">
              <span className="text-[11px] text-[#92400e] font-bold block">🌤 WEATHER</span>
              <span id={`weather-${codeLower}`} className="font-bold text-sm text-slate-900 mt-0.5 block truncate">
                {weatherStr}
              </span>
            </div>
            <div className="bg-white px-3.5 py-2.5 rounded-xl border border-[#e0e7ff]">
              <span className="text-[11px] text-[#4338ca] font-bold block">📅 BEST SEASON</span>
              <span className="font-bold text-sm text-slate-900 mt-0.5 block truncate">{meta.bestTime}</span>
            </div>
            <div className="bg-white px-3.5 py-2.5 rounded-xl border border-[#fde68a]">
              <span className="text-[11px] text-[#92400e] font-bold block">⏱ PROCESSING</span>
              <span className="font-bold text-xs sm:text-sm text-slate-900 mt-0.5 block leading-snug">{getCountryCardProcessingWindow(fromCode, toCode)}</span>
            </div>
            <div className={`bg-white px-3.5 py-2.5 rounded-xl border ${isVerifiedCorridor ? 'border-[#bbf7d0]' : 'border-[#fde68a]'}`}>
              <span className={`text-[11px] font-bold block ${isVerifiedCorridor ? 'text-[#15803d]' : 'text-[#92400e]'}`}>🏛️ ROUTE STATUS</span>
              <span className={`font-extrabold text-xs mt-0.5 block ${isVerifiedCorridor ? 'text-[#15803d]' : 'text-[#92400e]'}`}>
                {verificationBadgeLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: 4 Columns — Booking.com Partner Search + Aviasales Partner Search + Destination Info + Fee & Budget Planning */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
        {/* Column 1: Booking.com Hotel Search (Partner Link — No Static Prices) */}
        <div className="bg-white rounded-2xl p-4 border-2 border-[#003580] flex flex-col justify-between">
          <div>
            <div className="text-xs font-extrabold text-[#003580]">🏨 HOTELS IN {meta.capital.toUpperCase()} (PARTNER)</div>
            <div className="text-sm font-extrabold text-slate-900 mt-1.5">
              Check current rates in {meta.capital} on Booking.com
            </div>
            <a
              href={`https://www.booking.com/city/${codeLower}/${capitalSlug}.html?aid=${TRAVELPAYOUTS_CONFIG.bookingComAid}&label=${fromLower}-to-${codeLower}-hotel`}
              target="_blank"
              rel="noopener noreferrer"
              className="block mt-3 bg-[#003580] hover:bg-[#002860] text-white text-center py-2.5 px-3 rounded-[10px] font-bold text-xs no-underline transition-colors"
            >
              Check Rates on Booking.com →
            </a>
          </div>
          <div className="text-[10px] text-[#64748b] mt-2 text-center font-medium">
            External partner link • Rates &amp; cancellation terms vary by property
          </div>
        </div>

        {/* Column 2: Flight Search - Travelpayouts / Aviasales (Partner Link — No Static LIVE Prices) */}
        {(() => {
          const flight = getFlightLinkForCountry(codeLower, fromLower);
          return (
            <div
              style={{
                background: 'linear-gradient(135deg,#f0f9ff,#e0f7ff)',
                border: '1px solid #7dd3fc',
                borderRadius: '16px',
                padding: '14px',
              }}
              className="flex flex-col justify-between"
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#0369a1' }}>
                  ✈ FLIGHT SEARCH ({flight.route})
                </div>
                <div style={{ fontSize: '14px', fontWeight: 800, marginTop: '4px', color: '#0f172a' }}>
                  {flight.price}
                </div>
                <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                  External partner search via Travelpayouts/Aviasales (fares vary)
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
                <a
                  href={flight.aviasalesLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: '#047857',
                    color: 'white',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    fontSize: '11px',
                    fontWeight: 800,
                    textDecoration: 'none',
                    textAlign: 'center',
                    display: 'block',
                    width: '100%',
                  }}
                >
                  Search Fares on Aviasales →
                </a>
              </div>
            </div>
          );
        })()}

        {/* Column 3: Destination Overview */}
        <div className="bg-white rounded-2xl p-4 border border-[#e2e8f0] flex flex-col justify-between">
          <div>
            <div className="text-xs font-extrabold text-[#475569]">🌍 DESTINATION SNAPSHOT</div>
            <div className="text-[13px] text-slate-800 mt-2 leading-[1.8]">
              🏛️ Capital: <b>{meta.capital}</b>
              <br />
              🎉 Highlights: {meta.festivals}
              <br />
              💼 Key Sectors: {meta.topJobs}
              <br />
              🎓 Universities: {meta.topUnis}
            </div>
          </div>
          <div className="text-[10px] text-[#64748b] mt-2 font-medium">
            General cultural reference — check official government travel advisories before departure.
          </div>
        </div>

        {/* Column 4: Official Fee & Budget Planning (No Fabricated Estimates) */}
        <div className="bg-gradient-to-br from-[#f0fdf4] to-[#dcfce7] rounded-2xl p-4 border border-[#bbf7d0] flex flex-col justify-between">
          <div>
            <div className="text-xs font-extrabold text-[#15803d]">🧮 FEE &amp; BUDGET PLANNING</div>
            <div className="mt-2 space-y-1.5 text-xs text-slate-800">
              <div className="flex justify-between gap-2">
                <span>Official Visa Fees:</span>
                <b className="text-right">Varies by category</b>
              </div>
              <div className="flex justify-between gap-2">
                <span>Flights &amp; Hotels:</span>
                <b className="text-right">Check live partner rates</b>
              </div>
              <p className="text-[10px] text-slate-600 pt-1.5 border-t border-dashed border-[#86efac] leading-relaxed">
                We do not display fabricated lump-sum trip totals. Verify official government fees directly before applying.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (navigate) navigate('/tools/cost-calculator');
              else window.location.href = '/tools/cost-calculator';
            }}
            className="w-full mt-2.5 bg-[#15803d] hover:bg-[#166534] text-white py-2 px-3 rounded-lg font-bold text-xs cursor-pointer transition-colors"
          >
            Open Verified Fee Calculator →
          </button>
        </div>
      </div>
    </div>

    {/* Phase 3 Tool 3: Embassy Finder + Consular Interview Prep (Any-to-Any Origin Aware) */}
    <React.Suspense fallback={null}>
      <EmbassyFinder countryCode={toCode} countryName={toName} fromCode={fromCode} onNavigate={navigate} />
    </React.Suspense>
    </>
  );
}

// ----------------------------------------------------
// Unverified Bilateral Corridor View (SSR Parity Component)
// ----------------------------------------------------
function UnverifiedBilateralCorridorView({
  fromCode,
  toCode,
  categorySlug,
  navigate,
  uiLang,
  onChangeLang
}: {
  fromCode: string;
  toCode: string;
  categorySlug?: string;
  navigate: (path: string) => void;
  uiLang?: SupportedLangCode;
  onChangeLang?: (lang: SupportedLangCode) => void;
}) {
  const fromIso = String(fromCode || '').trim().toLowerCase();
  const toIso = String(toCode || '').trim().toLowerCase();
  const fromUpper = fromIso.toUpperCase();
  const toUpper = toIso.toUpperCase();
  const fromName = getCountryDisplayName(fromUpper);
  const toName = getCountryDisplayName(toUpper);
  const fromFlag = getCountryFlag(fromUpper);
  const toFlag = getCountryFlag(toUpper);
  const destinationPortal = CANONICAL_ACTIVE_COUNTRY_PORTALS[toIso] || null;
  const activeLang: SupportedLangCode = uiLang || 'en';

  const verifiedBilateralCorridors = [
    {
      path: '/us-to-ae',
      label: 'United States → United Arab Emirates (US → AE)',
      meta: getCanonicalBilateralRouteOverride('us', 'ae')
    },
    {
      path: '/us-to-in',
      label: 'United States → India (US → IN)',
      meta: getCanonicalBilateralRouteOverride('us', 'in')
    },
    {
      path: '/ae-to-us',
      label: 'United Arab Emirates → United States (AE → US)',
      meta: getCanonicalBilateralRouteOverride('ae', 'us')
    }
  ];

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      data-verified-route="false"
      aria-label="Unverified Bilateral Route Overview"
    >
      {/* Top Navigation Bar */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-20 py-2.5 border-b md:border-0 mb-4 flex items-center justify-between gap-2">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 shadow-xs cursor-pointer no-underline"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Countries
        </a>
        <a
          href="/data-coverage"
          onClick={(e) => {
            e.preventDefault();
            navigate('/data-coverage');
          }}
          className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-[#0B3D91] border border-blue-200 rounded-lg text-xs font-extrabold cursor-pointer no-underline"
        >
          🏛️ View Canonical Data Coverage →
        </a>
      </div>

      {/* 15-Language UI Selector Bar */}
      <div className="bg-slate-100 p-3 rounded-2xl mb-6 border border-slate-200 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2 font-bold text-slate-800">
          <Globe className="w-4 h-4 text-[#0B3D91]" />
          <span>Language (15 Supported):</span>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {SUPPORTED_LANGUAGES_15.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => {
                applyDocumentLangAttributes(l.code);
                if (onChangeLang) onChangeLang(l.code);
                else setSavedLanguage(l.code);
              }}
              className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                activeLang === l.code
                  ? 'bg-[#0B3D91] text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {l.flag} {l.nativeName}
            </button>
          ))}
        </div>
      </div>

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-slate-500 mb-6 font-medium flex items-center gap-1.5 flex-wrap">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="cursor-pointer hover:text-blue-600 focus-visible:underline no-underline text-slate-600"
        >
          Home
        </a>
        <span aria-hidden="true">&gt;</span>
        <a
          href="/routes"
          onClick={(e) => {
            e.preventDefault();
            navigate('/routes');
          }}
          className="cursor-pointer hover:text-blue-600 focus-visible:underline no-underline text-slate-600"
        >
          Bilateral Routes
        </a>
        <span aria-hidden="true">&gt;</span>
        <span className="text-slate-900 font-bold" aria-current="page">
          {fromName} to {toName}{categorySlug ? ` (${categorySlug.toUpperCase()})` : ''}
        </span>
      </nav>

      {/* Main Unverified Corridor Disclosure Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-amber-300 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider">
              Unverified Bilateral Route Overview
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5 flex-wrap">
              <span>{fromFlag} {fromName}</span>
              <ArrowRight className="w-6 h-6 text-slate-400 shrink-0" />
              <span>{toFlag} {toName}</span>
              <span className="text-lg sm:text-xl font-bold text-slate-600">
                Visa &amp; Immigration Route Overview (Unverified Corridor)
              </span>
            </h1>
          </div>
          <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 border border-slate-300 px-3 py-1.5 rounded-lg">
            Corridor Status: Awaiting Official Bilateral Verification ({fromUpper} → {toUpper})
          </span>
        </div>

        {/* Required Verbatim Explanation */}
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-5 text-sm text-amber-950 leading-relaxed space-y-2">
          <h2 className="font-extrabold text-base text-amber-950">
            Bilateral Verification Status: Awaiting Primary Official Source Verification
          </h2>
          <p className="font-medium">
            This bilateral route ({fromName} → {toName}) does not currently have a verified route-specific override dataset in our canonical catalog. To prevent cross-nationality misinformation, VisaApply.org does not display unverified bilateral visa counts, fee estimates, processing timelines, or eligibility claims for this corridor.
          </p>
        </div>

        {/* Canonical Corridor Specification Summary Table (2026 Quick Visa Snapshot) */}
        <section aria-label="2026 Quick Visa Snapshot" className="overflow-x-auto">
          {(() => {
            const matchedCorridor = TOP_CORRIDORS_20.find(
              (c) => c.fromCode.toLowerCase() === fromIso && c.toCode.toLowerCase() === toIso
            ) || TOP_CORRIDORS_20.find((c) => c.toCode.toLowerCase() === toIso);
            const officialPortalHref = matchedCorridor?.officialPortalUrl || destinationPortal?.primaryPortalUrl || '';
            const officialDomainLabel = matchedCorridor?.officialDomain || destinationPortal?.officialDomain || `Official ${toName} Portal`;
            const procWindow = matchedCorridor?.processingTime || getCountryCardProcessingWindow(fromIso, toIso);
            const visaFeeText = matchedCorridor?.visaFee || `Pay statutory government fees directly on ${officialDomainLabel} ($0 VisaApply service fee)`;
            const proofOfFundsText = matchedCorridor?.proofOfFunds || `Demonstrate sufficient trip funds and home ties per ${officialDomainLabel}`;
            const validityText = matchedCorridor?.validity || 'Varies by granted visa category and passport expiry';
            const stayDurationText = matchedCorridor?.stayDuration || 'Set at port of entry / per granted visa subclass';
            return (
              <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="font-extrabold uppercase text-[10px] text-slate-500 block">Official Portal Link</span>
                  {officialPortalHref ? (
                    <a href={officialPortalHref} target="_blank" rel="noopener noreferrer" className="font-bold text-[#0B3D91] hover:underline break-all mt-1 inline-block">
                      {officialDomainLabel}
                    </a>
                  ) : (
                    <span className="font-bold text-slate-900 mt-1 block">{officialDomainLabel}</span>
                  )}
                </div>
                <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3">
                  <span className="font-extrabold uppercase text-[10px] text-emerald-800 block">Visa Fee</span>
                  <span className="font-bold text-slate-900 mt-1 block">{visaFeeText}</span>
                </div>
                <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3">
                  <span className="font-extrabold uppercase text-[10px] text-amber-800 block">Processing Time</span>
                  <span className="font-bold text-slate-900 mt-1 block">{procWindow}</span>
                </div>
                <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3">
                  <span className="font-extrabold uppercase text-[10px] text-blue-900 block">Proof of Funds</span>
                  <span className="font-bold text-slate-900 mt-1 block">{proofOfFundsText}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="font-extrabold uppercase text-[10px] text-slate-600 block">Validity</span>
                  <span className="font-bold text-slate-900 mt-1 block">{validityText}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="font-extrabold uppercase text-[10px] text-slate-600 block">Stay Duration</span>
                  <span className="font-bold text-slate-900 mt-1 block">{stayDurationText}</span>
                </div>
              </div>
            );
          })()}
          <table className="w-full text-left border-collapse border border-slate-200 text-xs sm:text-sm rounded-xl overflow-hidden">
            <tbody>
              <tr className="border-b border-slate-200">
                <th scope="row" className="p-3.5 bg-slate-50 font-bold text-slate-700 w-1/3">
                  Origin Nationality
                </th>
                <td className="p-3.5 text-slate-900 font-medium">
                  {fromName} ({fromUpper}) Passport Holders
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <th scope="row" className="p-3.5 bg-slate-50 font-bold text-slate-700">
                  Destination Jurisdiction
                </th>
                <td className="p-3.5 text-slate-900 font-medium">
                  {toName} ({toUpper})
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <th scope="row" className="p-3.5 bg-slate-50 font-bold text-slate-700">
                  Bilateral Route Dataset Status
                </th>
                <td className="p-3.5 text-amber-900 font-bold">
                  Unverified Bilateral Route Overview (No route-specific override in canonical catalog)
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <th scope="row" className="p-3.5 bg-slate-50 font-bold text-slate-700">
                  Bilateral Processing Timeline
                </th>
                <td className="p-3.5 text-slate-700">
                  Awaiting official bilateral verification
                </td>
              </tr>
              <tr>
                <th scope="row" className="p-3.5 bg-slate-50 font-bold text-slate-700">
                  Consular Fee &amp; Eligibility Guidance
                </th>
                <td className="p-3.5 text-slate-700">
                  Consult official {toName} government immigration and consular portals directly
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Active Destination Country Portal Card (if destination is one of the 14 active countries) */}
        {destinationPortal && (
          <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-0.5 rounded-md text-xs font-extrabold">
                  Active Destination Country Immigration Portal (Not a Bilateral Route Override)
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1.5">
                  {toFlag} {destinationPortal.countryName} Official Immigration Hub
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 mt-1">
                  While the bilateral corridor ({fromName} → {toName}) is unverified, VisaApply.org maintains{' '}
                  <strong>
                    {destinationPortal.verifiedProgramCount} verified destination-country statutory immigration{' '}
                    {destinationPortal.verifiedProgramCount === 1 ? 'program' : 'programs'}
                  </strong>{' '}
                  backed by <strong>{destinationPortal.officialSourceCount} official HTTPS government sources</strong> for{' '}
                  {destinationPortal.countryName}.
                </p>
              </div>
              <a
                href={`/immigration/${toIso}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/immigration/${toIso}`);
                }}
                className="px-4 py-2.5 bg-[#0B3D91] hover:bg-[#09327a] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors shrink-0 no-underline text-center"
              >
                Explore {destinationPortal.countryName} Immigration Hub ({destinationPortal.verifiedProgramCount} Programs) →
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-blue-200/80 text-xs">
              <div className="bg-white p-3.5 rounded-xl border border-blue-200">
                <span className="font-bold text-slate-600 block">Primary Immigration Authority ({destinationPortal.authorityName}):</span>
                <a
                  href={destinationPortal.primaryPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0B3D91] font-extrabold hover:underline inline-flex items-center gap-1 mt-1 break-all"
                >
                  <span>{destinationPortal.primaryPortalUrl}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-blue-200">
                <span className="font-bold text-slate-600 block">Official Consular &amp; Visa Portal:</span>
                <a
                  href={destinationPortal.consularPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0B3D91] font-extrabold hover:underline inline-flex items-center gap-1 mt-1 break-all"
                >
                  <span>{destinationPortal.consularPortalUrl}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Links to Verified Bilateral Route Overrides & Data Coverage Registry */}
        <div className="pt-4 border-t border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Explore Canonical Verified Bilateral Route Overrides (3 Verified Corridors)
              </h2>
              <p className="text-xs text-slate-600">
                Only bilateral corridors backed by verified route override records in the canonical static catalog are marked verified:
              </p>
            </div>
            <a
              href="/data-coverage"
              onClick={(e) => {
                e.preventDefault();
                navigate('/data-coverage');
              }}
              className="text-xs font-extrabold text-[#0B3D91] hover:underline no-underline"
            >
              View Full Data Coverage Registry (/data-coverage) →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {verifiedBilateralCorridors.map((corridor) => (
              <a
                key={corridor.path}
                href={corridor.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(corridor.path);
                }}
                className="p-4 rounded-xl border border-slate-200 hover:border-[#0B3D91] hover:bg-blue-50/40 transition-colors bg-slate-50/70 flex flex-col justify-between gap-2 no-underline group"
              >
                <div>
                  <span className="inline-block bg-emerald-100 text-emerald-800 text-[11px] font-extrabold px-2 py-0.5 rounded mb-1.5">
                    Verified Bilateral Override
                  </span>
                  <div className="font-bold text-sm text-slate-900 group-hover:text-[#0B3D91]">
                    {corridor.label}
                  </div>
                  {corridor.meta && (
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {corridor.meta.eligibilitySummary}
                    </p>
                  )}
                </div>
                <span className="text-xs font-extrabold text-[#0B3D91] inline-flex items-center gap-1 mt-1">
                  <span>View Verified Route</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ----------------------------------------------------
// Level 1: Visa Category Selection View (/:from-to-:to)
// ----------------------------------------------------
function VisaCategorySelectionView({ match, countries, navigate, uiLang, onChangeLang }: any) {
  const fromCode = match[1].toUpperCase();
  const toCode = match[2].toUpperCase();
  const isVerifiedBilateral = isCanonicalVerifiedBilateralRoute(fromCode, toCode);

  const initialLang = uiLang || LANGUAGE_MAP[fromCode] || 'en';
  const [currentLang, setCurrentLang] = useState<SupportedLangCode>(initialLang);

  useEffect(() => {
    setCurrentLang(uiLang || (LANGUAGE_MAP[fromCode] as SupportedLangCode) || 'en');
  }, [fromCode, uiLang]);

  const t = getTranslation(currentLang);
  const isJa = currentLang === 'ja';

  const headerInfo = renderCountryHeaderFixed(fromCode, toCode);
  const localizedFromName = getLocalizedCountryName(fromCode, currentLang, headerInfo.fromName);
  const localizedToName = getLocalizedCountryName(toCode, currentLang, headerInfo.toName);
  const fromCountry = { name: localizedFromName, flag: headerInfo.fromFlag, code: fromCode };
  const toCountry = { name: localizedToName, flag: headerInfo.toFlag, code: toCode };
  const liveCount = isVerifiedBilateral ? calculateVisaCount(fromCode, toCode) : 0;

  useEffect(() => {
    generateMetadata(window.location.pathname, countries);
  }, [fromCode, toCode, localizedFromName, localizedToName, headerInfo.fromName, headerInfo.toName, headerInfo.toFlag, liveCount, countries]);

  const heavy = useHeavyVisaBundle(isVerifiedBilateral);

  if (!isVerifiedBilateral) {
    return (
      <UnverifiedBilateralCorridorView
        fromCode={fromCode}
        toCode={toCode}
        navigate={navigate}
        uiLang={currentLang}
        onChangeLang={onChangeLang}
      />
    );
  }

  const isJpToIn = fromCode === 'JP' && toCode === 'IN';
  const getCatVisasCount = (catId: string) => {
    if (!heavy) return 0;
    if (isJpToIn) return (heavy.jpToIn.JP_TO_IN_VISA["IN"] as any)?.[catId]?.length || 2;
    const list = heavy.matrix.getVisasForAnyRoute(fromCode, toCode, catId);
    return list.length;
  };

  if (!heavy) {
    return <PageLoadingFallback />;
  }

  const CATEGORIES = [
    { id: 'tourist', name: t.touristVisa, icon: '🏖️', desc: isJa ? '観光、親族訪問、短期滞在、ヨガ・瞑想' : 'Vacations, sightseeing, visiting friends & short term stay', count: getCatVisasCount('tourist') },
    { id: 'work', name: t.workVisa, icon: '💼', desc: isJa ? '就労、駐在員、技術指導、専門業務' : 'Employment, job permit, executive transfers & skilled work', count: getCatVisasCount('work') },
    { id: 'student', name: t.studentVisa, icon: '🎓', desc: isJa ? '大学・大学院留学、研究機関、語学研修' : 'Higher education, university degree & vocational study', count: getCatVisasCount('student') },
    { id: 'family', name: t.familyVisa, icon: '👨‍👩‍👧', desc: isJa ? '配偶者・家族帯同、同伴ビザ' : 'Spouse, children, parents & dependent residence permits', count: getCatVisasCount('family') },
    { id: 'business', name: t.businessVisa, icon: '🤝', desc: isJa ? '商談、会議出張、市場調査、契約締結' : 'Corporate meetings, conferences & commercial investor options', count: getCatVisasCount('business') },
    { id: 'pr', name: t.prVisa, icon: '🏠', desc: isJa ? 'インド海外市民権（OCI）、終身ビザ免除' : 'Permanent residency, long term immigration & golden investments', count: getCatVisasCount('pr') }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Sticky Back Button Bar */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-20 py-2.5 border-b md:border-0 mb-4 flex items-center justify-between gap-2">
        <button 
          onClick={() => navigate('/')} 
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 shadow-xs cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to Countries
        </button>
        <button
          onClick={() => navigate('/routes')}
          className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-[#0B3D91] border border-blue-200 rounded-lg text-xs font-extrabold cursor-pointer"
        >
          🌍 Browse All 61,752 Routes →
        </button>
      </div>

      {/* 15-Language Bar */}
      <div className="bg-slate-100 p-3 rounded-2xl mb-6 border border-slate-200 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2 font-bold text-slate-800">
          <Globe className="w-4 h-4 text-[#0B3D91]" />
          <span>Language (15 Supported):</span>
          {isJpToIn && (
            <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[11px] font-semibold ml-1">
              🇯🇵 日本人向け特別ガイド
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {SUPPORTED_LANGUAGES_15.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setCurrentLang(l.code);
                applyDocumentLangAttributes(l.code);
                if (onChangeLang) onChangeLang(l.code);
                else setSavedLanguage(l.code);
              }}
              className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                currentLang === l.code
                  ? 'bg-[#0B3D91] text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {l.flag} {l.nativeName}
            </button>
          ))}
        </div>
      </div>

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-slate-500 mb-6 font-medium flex items-center gap-1.5 flex-wrap">
        <button type="button" onClick={() => navigate('/')} className="cursor-pointer hover:text-blue-600 focus-visible:underline">Home</button>
        <span aria-hidden="true">&gt;</span>
        <span className="text-slate-900 font-bold" aria-current="page">{headerInfo.breadcrumb}</span>
      </nav>

      {/* Phase 1.5 & 2 & 3: Full Country Hero + Eligibility + Embassy */}
      <CountryLiveHero
        fromCode={fromCode}
        toCode={toCode}
        toName={headerInfo.toName}
        toFlag={headerInfo.toFlag}
        count={liveCount}
        navigate={navigate}
      />

      {(() => {
        const destLower = toCode.toLowerCase();
        const originLower = fromCode.toLowerCase();
        const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[destLower];
        const bOverride = getCanonicalBilateralRouteOverride(originLower, destLower);
        const corridorSpec =
          TOP_CORRIDORS_20.find(
            (c) => c.fromCode.toLowerCase() === originLower && c.toCode.toLowerCase() === destLower
          ) || TOP_CORRIDORS_20.find((c) => c.toCode.toLowerCase() === destLower);
        const officialPortalHref = corridorSpec?.officialPortalUrl || portal?.primaryPortalUrl || '';
        const officialDomainLabel = corridorSpec?.officialDomain || portal?.officialDomain || `Official ${headerInfo.toName} Portal`;
        return (
          <section
            aria-label="2026 Quick Visa Snapshot"
            className="mb-6 bg-white rounded-2xl border border-blue-200 p-4 sm:p-5 shadow-xs"
          >
            <h2 className="text-sm font-black uppercase tracking-wide text-[#0B3D91] mb-3">
              2026 Quick Visa Snapshot ({headerInfo.fromName} → {headerInfo.toName})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <span className="font-extrabold uppercase text-[10px] text-slate-500 block">Official Portal Link</span>
                {officialPortalHref ? (
                  <a href={officialPortalHref} target="_blank" rel="noopener noreferrer" className="font-bold text-[#0B3D91] hover:underline break-all mt-1 inline-block">
                    {officialDomainLabel}
                  </a>
                ) : (
                  <span className="font-bold text-slate-900 mt-1 block">{officialDomainLabel}</span>
                )}
              </div>
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3">
                <span className="font-extrabold uppercase text-[10px] text-emerald-800 block">Visa Fee</span>
                <span className="font-bold text-slate-900 mt-1 block">
                  {corridorSpec?.visaFee || bOverride?.feeSummary || `Pay government fees on ${officialDomainLabel}`}
                </span>
              </div>
              <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3">
                <span className="font-extrabold uppercase text-[10px] text-amber-800 block">Processing Time</span>
                <span className="font-bold text-slate-900 mt-1 block">
                  {corridorSpec?.processingTime || bOverride?.processingTimeSummary || getCountryCardProcessingWindow(originLower, destLower)}
                </span>
              </div>
              <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3">
                <span className="font-extrabold uppercase text-[10px] text-blue-900 block">Proof of Funds</span>
                <span className="font-bold text-slate-900 mt-1 block">
                  {corridorSpec?.proofOfFunds || `Maintain verifiable financial support per ${officialDomainLabel}`}
                </span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <span className="font-extrabold uppercase text-[10px] text-slate-600 block">Validity</span>
                <span className="font-bold text-slate-900 mt-1 block">
                  {corridorSpec?.validity || 'Varies by granted visa category and passport expiry'}
                </span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <span className="font-extrabold uppercase text-[10px] text-slate-600 block">Stay Duration</span>
                <span className="font-bold text-slate-900 mt-1 block">
                  {corridorSpec?.stayDuration || 'Authorized at port of entry per granted visa subclass'}
                </span>
              </div>
            </div>
          </section>
        );
      })()}

      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 sm:p-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-4 mb-4">
            <span className="text-4xl">{headerInfo.fromFlag}</span>
            <ArrowRight className="w-6 h-6 text-slate-400" />
            <span className="text-4xl">{headerInfo.toFlag}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {isJa ? `${headerInfo.fromName}から${headerInfo.toName}への渡航ビザ` : headerInfo.title}
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            {isJa ? 'ステップ 1/2: 渡航目的を選択して公式ビザ一覧を確認' : 'Step 1 of 2: Select your primary purpose of travel below to see all official visa options.'}
          </p>
          <div className="mt-2 text-center text-xs text-blue-600 font-semibold">
            {headerInfo.fromFlag} {headerInfo.fromName} → {headerInfo.toFlag} {headerInfo.toName} • {liveCount} Visa Types
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => navigate(`/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}-${cat.id}`)}
              className="p-6 border-2 border-slate-200 rounded-2xl hover:border-[#0B3D91] hover:bg-blue-50/50 transition-all duration-200 text-left cursor-pointer bg-white shadow-sm flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-4xl">{cat.icon}</span>
                  <span className="bg-blue-100 text-[#0B3D91] text-xs font-bold px-2.5 py-1 rounded-full">
                    {cat.count} {isJa ? '種類' : 'Visa Types'}
                  </span>
                </div>
                <h2 className="font-bold text-lg text-slate-900 group-hover:text-[#0B3D91] transition-colors">{cat.name}</h2>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{cat.desc}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0B3D91]">
                <span>{isJa ? 'ビザ一覧を見る' : 'Explore Category'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>

        {/* Top 20 People Also Ask (PAA) FAQ Section for Google Ranking */}
        <div className="mt-12 pt-8 border-t border-slate-200">
          <CountryPAAFaqSection
            countryName={headerInfo.toName}
            countryCode={toCode}
            fromCountryName={headerInfo.fromName}
            fromCode={fromCode}
            onNavigate={navigate}
          />
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Level 2: Visa Category List View (/:from-to-:to-:category)
// ----------------------------------------------------
function VisaCategoryListView({ match, countries, navigate, uiLang, onChangeLang }: any) {
  const fromCode = match[1].toUpperCase();
  const toCode = match[2].toUpperCase();
  const category = match[3].toLowerCase() as keyof CountryVisas;
  const isVerifiedBilateral =
    isCanonicalVerifiedBilateralRoute(fromCode, toCode) &&
    CANONICAL_ACTIVE_COUNTRY_SET.has(fromCode.toLowerCase()) &&
    CANONICAL_ACTIVE_COUNTRY_SET.has(toCode.toLowerCase()) &&
    getCanonicalStaticCatalogProgramsForDestinationCategory(toCode, String(category)).length > 0;

  const initialLang = uiLang || LANGUAGE_MAP[fromCode] || 'en';
  const [currentLang, setCurrentLang] = useState<SupportedLangCode>(initialLang);

  useEffect(() => {
    setCurrentLang(uiLang || (LANGUAGE_MAP[fromCode] as SupportedLangCode) || 'en');
  }, [fromCode, uiLang]);

  const t = getTranslation(currentLang);
  const isJa = currentLang === 'ja';

  const fromName = getLocalizedCountryName(fromCode, currentLang, getCountryDisplayName(fromCode));
  const toName = getLocalizedCountryName(toCode, currentLang, getCountryDisplayName(toCode));
  const fromFlag = getCountryFlag(fromCode);
  const toFlag = getCountryFlag(toCode);
  const fromCountry = { name: fromName, flag: fromFlag, code: fromCode };
  const toCountry = { name: toName, flag: toFlag, code: toCode };

  const heavy = useHeavyVisaBundle(isVerifiedBilateral);
  const isJpToIn = fromCode === 'JP' && toCode === 'IN';
  const categoryVisas = !heavy || !isVerifiedBilateral
    ? []
    : isJpToIn
      ? ((heavy.jpToIn.JP_TO_IN_VISA["IN"] as any)?.[category] || [])
      : heavy.matrix.getVisasForAnyRoute(fromCode, toCode, category);

  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'legacy'>('all');
  const [regionalFilter, setRegionalFilter] = useState<'all' | 'regional' | 'dama' | '491-sn-fs' | '494-es-la' | '191-pathways' | '417-462-ext'>('all');
  const [usTypeFilter, setUsTypeFilter] = useState<'all' | 'official-visas' | 'programmes' | 'eb5-tea' | 'humanitarian' | 'travel-auth'>('all');
  const [caTypeFilter, setCaTypeFilter] = useState<'all' | 'official-visas' | 'programmes' | 'communities' | 'forms'>('all');
  const [specialFilter, setSpecialFilter] = useState<'all' | 'working_holiday' | 'seasonal_work' | 'offshore' | 'onshore' | 'digital_nomad' | 'retirement'>('all');
  const [showRegionalOverview, setShowRegionalOverview] = useState<boolean>(false);

  useEffect(() => {
    setRegionalFilter('all');
    setUsTypeFilter('all');
    setCaTypeFilter('all');
    setSpecialFilter('all');
  }, [toCode, category]);

  useEffect(() => {
    generateMetadata(window.location.pathname, countries);
  }, [fromCode, toCode, category, countries]);

  if (!isVerifiedBilateral) {
    return (
      <UnverifiedBilateralCorridorView
        fromCode={fromCode}
        toCode={toCode}
        categorySlug={String(category)}
        navigate={navigate}
        uiLang={currentLang}
        onChangeLang={onChangeLang}
      />
    );
  }

  const sortedVisas = [...categoryVisas].sort((a: any, b: any) => {
    if (a.popular && !b.popular) return -1;
    if (!a.popular && b.popular) return 1;
    if (a.highlight && !b.highlight) return -1;
    if (!a.highlight && b.highlight) return 1;
    return 0;
  });

  const displayedVisas = sortedVisas.filter((v: any) => {
    if (statusFilter === 'active' && v.isActive === false) return false;
    if (statusFilter === 'legacy' && v.isLegacy !== true) return false;

    if (specialFilter !== 'all') {
      const nameCode = ((v.name || '') + ' ' + (v.code || '') + ' ' + (v.officialCode || '') + ' ' + (v.purpose || '')).toLowerCase();
      const applyFrom = (v.applyFrom || 'Offshore').toLowerCase();
      const specCat = (v.specialCategory || '').toLowerCase();

      if (specialFilter === 'working_holiday') {
        if (specCat !== 'working_holiday' && !nameCode.includes('working holiday') && !nameCode.includes('work & holiday') && !nameCode.includes('417') && !nameCode.includes('462') && !nameCode.includes('whv') && !nameCode.includes('pvt') && !nameCode.includes('h-1') && !nameCode.includes('iec')) return false;
      }
      if (specialFilter === 'seasonal_work') {
        if (specCat !== 'seasonal_work' && !nameCode.includes('seasonal') && !nameCode.includes('farm') && !nameCode.includes('agriculture') && !nameCode.includes('sawp') && !nameCode.includes('rse') && !nameCode.includes('h-2a') && !nameCode.includes('h-2b') && !nameCode.includes('e-8') && !nameCode.includes('palm') && !nameCode.includes('tokutei')) return false;
      }
      if (specialFilter === 'digital_nomad') {
        if (specCat !== 'digital_nomad' && !nameCode.includes('digital nomad') && !nameCode.includes('remote work') && !nameCode.includes('workcation') && !nameCode.includes('dtv') && !nameCode.includes('d8') && !nameCode.includes('freelance') && !nameCode.includes('freiberufler')) return false;
      }
      if (specialFilter === 'retirement') {
        if (specCat !== 'retirement' && !nameCode.includes('retirement') && !nameCode.includes('pensionado') && !nameCode.includes('non-lucrative') && !nameCode.includes('d7') && !nameCode.includes('o-a') && !nameCode.includes('residenza elettiva')) return false;
      }
      if (specialFilter === 'offshore') {
        if (applyFrom !== 'offshore' && applyFrom !== 'both') return false;
      }
      if (specialFilter === 'onshore') {
        if (applyFrom !== 'onshore' && applyFrom !== 'both') return false;
      }
    }

    if (toCode === 'US' && usTypeFilter !== 'all') {
      if (usTypeFilter === 'official-visas') {
        return v.isVisa !== false;
      }
      if (usTypeFilter === 'programmes') {
        return v.isVisa === false;
      }
      if (usTypeFilter === 'eb5-tea') {
        return v.programmeCategory === 'EB-5 Set-Aside' || v.programmeCategory === 'EB-5 USCIS Form' || v.programmeCategory === 'Regional Equivalent Programme';
      }
      if (usTypeFilter === 'humanitarian') {
        return v.programmeCategory === 'Humanitarian & Relief Programme';
      }
      if (usTypeFilter === 'travel-auth') {
        return v.programmeCategory === 'Travel Authorization';
      }
    }

    if (toCode === 'CA' && caTypeFilter !== 'all') {
      if (caTypeFilter === 'official-visas') return v.isVisa !== false;
      if (caTypeFilter === 'programmes') return v.directoryGroup === 'Directory 2: Immigration Programmes & Pathways';
      if (caTypeFilter === 'communities') return v.record_type === 'REGIONAL_LOCATION';
      if (caTypeFilter === 'forms') return v.record_type === 'FORM';
    }

    if (toCode === 'AU' && regionalFilter !== 'all') {
      const code = String(v.officialCode || v.code || '');
      if (regionalFilter === 'regional') {
        return Boolean(v.regionalCategory || v.regionalPathways || v.damaPathways);
      }
      if (regionalFilter === 'dama') {
        return Boolean(v.damaPathways && v.damaPathways.length > 0);
      }
      if (regionalFilter === '491-sn-fs') {
        return code === '491';
      }
      if (regionalFilter === '494-es-la') {
        return code === '494';
      }
      if (regionalFilter === '191-pathways') {
        return code === '191' || code === '887' || code === '489' || code === '187';
      }
      if (regionalFilter === '417-462-ext') {
        return ['417', '462', '485'].includes(code);
      }
    }
    return true;
  });

  if (!heavy) {
    return <PageLoadingFallback />;
  }

  const categoryTitle = category.charAt(0).toUpperCase() + category.slice(1);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Sticky Back Button Bar */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-20 py-2.5 border-b md:border-0 mb-4">
        <button 
          onClick={() => navigate(`/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}`)} 
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 shadow-xs cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to {fromCountry.name} to {toCountry.name} Categories
        </button>
      </div>

      {/* 15-Language Bar */}
      <div className="bg-slate-100 p-3 rounded-2xl mb-6 border border-slate-200 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2 font-bold text-slate-800">
          <Globe className="w-4 h-4 text-[#0B3D91]" />
          <span>Language (15 Supported):</span>
          {isJpToIn && (
            <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[11px] font-semibold ml-1">
              🇯🇵 日本人向け特別ガイド
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {SUPPORTED_LANGUAGES_15.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setCurrentLang(l.code);
                applyDocumentLangAttributes(l.code);
                if (onChangeLang) onChangeLang(l.code);
                else setSavedLanguage(l.code);
              }}
              className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                currentLang === l.code
                  ? 'bg-[#0B3D91] text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {l.flag} {l.nativeName}
            </button>
          ))}
        </div>
      </div>

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-slate-500 mb-6 font-medium flex items-center gap-1.5 flex-wrap">
        <button type="button" onClick={() => navigate('/')} className="cursor-pointer hover:text-blue-600 focus-visible:underline">Home</button>
        <span aria-hidden="true">&gt;</span>
        <button type="button" onClick={() => navigate(`/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}`)} className="cursor-pointer hover:text-blue-600 focus-visible:underline">{fromCountry.name} to {toCountry.name}</button>
        <span aria-hidden="true">&gt;</span>
        <span className="text-slate-900 font-bold capitalize" aria-current="page">{categoryTitle} Visas ({categoryVisas.length} types)</span>
      </nav>

      {/* Phase 1.5: 8 Live Features + Booking.com Hotel Hero */}
      <CountryLiveHero
        fromCode={fromCode}
        toCode={toCode}
        toName={toCountry.name}
        toFlag={toCountry.flag}
        count={calculateVisaCount(fromCode, toCode)}
        navigate={navigate}
      />

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{fromCountry.flag}</span>
          <ArrowRight className="w-5 h-5 text-slate-400" />
          <span className="text-3xl">{toCountry.flag}</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {isJa 
            ? `${fromCountry.name}から${toCountry.name}への${t[(`${category}Visa` as keyof typeof t) || 'touristVisa']} (${categoryVisas.length}種類)`
            : `${fromCountry.name} to ${toCountry.name} ${categoryTitle} Visas (${categoryVisas.length} Types)`
          }
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          {isJa 
            ? `${toCountry.name}の全${categoryVisas.length}種類の${t[(`${category}Visa` as keyof typeof t) || 'touristVisa']}一覧です。詳細、必要書類、手続きを確認したいビザを選択してください。`
            : `Official list of all ${categoryVisas.length} ${categoryTitle.toLowerCase()} visa categories for ${toCountry.name}. Select a specific visa type below to view full requirements, document checklists, and application guidelines.`
          }
        </p>

        {/* Global Special Visas & Apply Location Filter Pills (249/249 Countries) */}
        <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-4 border-t border-slate-200">
          <span className="text-xs font-bold text-slate-500 mr-1">Special Filters:</span>
          {[
            { id: 'all', label: 'All Visas', icon: '🌐' },
            { id: 'working_holiday', label: 'Working Holiday', icon: '🎒' },
            { id: 'seasonal_work', label: 'Seasonal Work', icon: '🌾' },
            { id: 'digital_nomad', label: 'Digital Nomad', icon: '💻' },
            { id: 'retirement', label: 'Retirement', icon: '🏖️' },
            { id: 'offshore', label: 'Apply From: Offshore', icon: '🌐' },
            { id: 'onshore', label: 'Apply From: Onshore', icon: '🏠' }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setSpecialFilter(f.id as any)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                specialFilter === f.id
                  ? 'bg-[#0B3D91] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <span>{f.icon}</span>
              <span>{f.label}</span>
            </button>
          ))}
        </div>

        {/* Filter Toolbar for Active vs Legacy subclasses */}
        {(toCode === 'AU' || toCode === 'US' || toCode === 'CA' || toCode === 'GB' || toCode === 'AE') && (
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-200">
            <span className="text-xs font-semibold text-slate-500">Filter by Status:</span>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === 'all' ? 'bg-[#0B3D91] text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Types ({categoryVisas.length})
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === 'active' ? 'bg-emerald-700 text-white shadow-xs' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              Active Only ({categoryVisas.filter((v: any) => v.isActive !== false).length})
            </button>
            <button
              onClick={() => setStatusFilter('legacy')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === 'legacy' ? 'bg-amber-700 text-white shadow-xs' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              Legacy / Repealed ({categoryVisas.filter((v: any) => v.isLegacy === true).length})
            </button>
          </div>
        )}

        {/* UAE Dual-Authority & Exhaustive 135 Architecture Banner */}
        {toCode === 'AE' && (
          <div className="mt-4 p-5 bg-gradient-to-r from-cyan-50 via-blue-50/70 to-indigo-50 border border-cyan-200 rounded-2xl space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-cyan-950 flex items-center gap-2">
                <span>🇦🇪</span>
                <span>UAE 135 Exhaustive Architecture: GDRFA Dubai vs ICP Federal + Mainland vs Free Zone</span>
              </span>
              <span className="bg-cyan-800 text-white font-bold px-2.5 py-0.5 rounded text-[11px]">
                135 Unique UAE Entries (Tourist 28, Work 32, Business 18, Student 5, Family 14, PR/Golden/Green/Medical/Retirement/Procedural 38)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
              <div className="bg-white p-3 rounded-xl border border-cyan-200">
                <strong className="block text-cyan-900 font-bold mb-1">🏛️ Dual-Authority System:</strong>
                GDRFA Dubai (Dubai) vs ICP Smart Services (Federal Authority for Abu Dhabi, Sharjah, Ajman, UAQ, RAK, Fujairah).
              </div>
              <div className="bg-white p-3 rounded-xl border border-cyan-200">
                <strong className="block text-blue-900 font-bold mb-1">💼 Mainland vs Free Zone:</strong>
                3,000+ Free Zones (DMCC, JAFZA, DAFZA, DIFC, ADGM, RAKEZ, etc.) share uniform visa structures (Free Zone Employment / Investor). Do not duplicate per zone.
              </div>
              <div className="bg-white p-3 rounded-xl border border-cyan-200">
                <strong className="block text-indigo-900 font-bold mb-1">⭐ Golden & Green Visas:</strong>
                10-Year Golden (Property AED 2M+, Public 2M, Entrepreneur 500k, Executive 30k, Talent, Scientist, Doctor, Humanitarian, Students) & 5-Year Green (Skilled 15k, Freelance 250k).
              </div>
            </div>
          </div>
        )}

        {/* Australia Regional Migration Filter Chips & 7-Category Guide */}
        {toCode === 'AU' && (
          <div className="mt-4 p-4 bg-gradient-to-r from-teal-50 via-emerald-50/70 to-blue-50 border border-teal-200 rounded-2xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">🌄</span>
                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-teal-950">
                    {REGIONAL_MIGRATION_INFO.title} — Sub-Pathway Filter (AUS-REG-01 to AUS-REG-07)
                  </h3>
                  <p className="text-[11px] text-teal-800">
                    Main regional visas: <strong>491, 494, 191</strong> · Related pathways: <strong>DAMA (482/494/186), 485 Regional, 417/462 Extensions</strong> · Legacy: <strong>489, 887, 187</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowRegionalOverview(!showRegionalOverview)}
                className="px-3 py-1.5 bg-white hover:bg-teal-100 text-teal-900 border border-teal-300 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
              >
                {showRegionalOverview ? 'Hide 7 Regional Categories ▲' : 'View 7 Regional Categories & Postcodes ▼'}
              </button>
            </div>

            {/* Regional Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                onClick={() => setRegionalFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  regionalFilter === 'all' ? 'bg-teal-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-teal-100 border border-teal-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setRegionalFilter('regional')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  regionalFilter === 'regional' ? 'bg-teal-800 text-white shadow-xs' : 'bg-white text-teal-900 hover:bg-teal-100 border border-teal-200'
                }`}
              >
                🌄 Regional Migration ({categoryVisas.filter((v: any) => Boolean(v.regionalCategory || v.regionalPathways || v.damaPathways)).length})
              </button>
              <button
                onClick={() => setRegionalFilter('dama')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  regionalFilter === 'dama' ? 'bg-teal-800 text-white shadow-xs' : 'bg-white text-teal-900 hover:bg-teal-100 border border-teal-200'
                }`}
              >
                🤝 DAMA (482 / 494 / 186)
              </button>
              <button
                onClick={() => setRegionalFilter('491-sn-fs')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  regionalFilter === '491-sn-fs' ? 'bg-teal-800 text-white shadow-xs' : 'bg-white text-teal-900 hover:bg-teal-100 border border-teal-200'
                }`}
              >
                🏛️ 491 State vs Family
              </button>
              <button
                onClick={() => setRegionalFilter('494-es-la')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  regionalFilter === '494-es-la' ? 'bg-teal-800 text-white shadow-xs' : 'bg-white text-teal-900 hover:bg-teal-100 border border-teal-200'
                }`}
              >
                🚜 494 Employer vs Labour Agreement
              </button>
              <button
                onClick={() => setRegionalFilter('191-pathways')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  regionalFilter === '191-pathways' ? 'bg-teal-800 text-white shadow-xs' : 'bg-white text-teal-900 hover:bg-teal-100 border border-teal-200'
                }`}
              >
                🏠 191 Pathways & Legacy (489/887/187)
              </button>
              <button
                onClick={() => setRegionalFilter('417-462-ext')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  regionalFilter === '417-462-ext' ? 'bg-teal-800 text-white shadow-xs' : 'bg-white text-teal-900 hover:bg-teal-100 border border-teal-200'
                }`}
              >
                🎒 417/462 & 485 Extensions
              </button>
            </div>

            {/* Expandable 7-Category Regional Overview */}
            {showRegionalOverview && (
              <div className="pt-3 border-t border-teal-200/80 space-y-3 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {REGIONAL_MIGRATION_INFO.mainCategories.map((catItem) => (
                    <div key={catItem.code} className="bg-white p-3 rounded-xl border border-teal-200 shadow-2xs space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono font-black text-[11px] bg-teal-900 text-white px-2 py-0.5 rounded">
                          {catItem.code}
                        </span>
                        <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                          Subclass {catItem.subclass}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900">{catItem.name}</div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{catItem.summary}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-white p-3 rounded-xl border border-teal-200">
                  <div>
                    <span className="font-bold text-teal-950 block">📍 Category 2 – Cities & Major Regional Centres:</span>
                    <p className="text-[11px] text-slate-700 mt-0.5">{REGIONAL_MIGRATION_INFO.regionalAreas.category2}</p>
                  </div>
                  <div>
                    <span className="font-bold text-teal-950 block">🗺️ Category 3 – Regional Centres & Other Regional Areas:</span>
                    <p className="text-[11px] text-slate-700 mt-0.5">{REGIONAL_MIGRATION_INFO.regionalAreas.category3}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* USA Regional Clarification & Official Visa vs Programme Filter Bar */}
        {toCode === 'US' && (
          <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 via-indigo-50/70 to-slate-50 border border-blue-200 rounded-2xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🇺🇸</span>
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#0B3D91]">
                    USA Visa Classifications (164 Official Visas) vs Immigration Programmes, Set-Asides & Travel Authorizations (37 Entries)
                  </h3>
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Clarification:</strong> Unlike Australia&apos;s Regional Migration, Designated Regional Areas/Postcodes, or DAMA subclasses, the United States does not have a regional visa subclass system. The closest U.S. equivalents are <strong>EB-5 Targeted Employment Areas (TEA: Rural / High-Unemployment / Infrastructure)</strong>, <strong>H-2A/H-2B labor certification areas</strong>, and the <strong>EB-5 Regional Center Program</strong> — these are investment set-asides, geographical designations, or statutory programs rather than separate visa subclasses.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                onClick={() => setUsTypeFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  usTypeFilter === 'all' ? 'bg-[#0B3D91] text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-blue-100 border border-blue-200'
                }`}
              >
                All Entries ({categoryVisas.length})
              </button>
              <button
                onClick={() => setUsTypeFilter('official-visas')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  usTypeFilter === 'official-visas' ? 'bg-[#0B3D91] text-white shadow-xs' : 'bg-white text-[#0B3D91] hover:bg-blue-100 border border-blue-200'
                }`}
              >
                🛂 Official Visa Classifications ({categoryVisas.filter((v: any) => v.isVisa !== false).length})
              </button>
              {categoryVisas.some((v: any) => v.isVisa === false) && (
                <button
                  onClick={() => setUsTypeFilter('programmes')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    usTypeFilter === 'programmes' ? 'bg-purple-800 text-white shadow-xs' : 'bg-white text-purple-900 hover:bg-purple-100 border border-purple-200'
                  }`}
                >
                  📋 Non-Visa Programmes / Set-Asides / Forms ({categoryVisas.filter((v: any) => v.isVisa === false).length})
                </button>
              )}
              {categoryVisas.some((v: any) => v.programmeCategory === 'EB-5 Set-Aside' || v.programmeCategory === 'EB-5 USCIS Form' || v.programmeCategory === 'Regional Equivalent Programme') && (
                <button
                  onClick={() => setUsTypeFilter('eb5-tea')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    usTypeFilter === 'eb5-tea' ? 'bg-indigo-800 text-white shadow-xs' : 'bg-white text-indigo-900 hover:bg-indigo-100 border border-indigo-200'
                  }`}
                >
                  🏛️ EB-5 TEA Set-Asides, Forms & Regional Equiv ({categoryVisas.filter((v: any) => v.programmeCategory === 'EB-5 Set-Aside' || v.programmeCategory === 'EB-5 USCIS Form' || v.programmeCategory === 'Regional Equivalent Programme').length})
                </button>
              )}
              {categoryVisas.some((v: any) => v.programmeCategory === 'Humanitarian & Relief Programme') && (
                <button
                  onClick={() => setUsTypeFilter('humanitarian')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    usTypeFilter === 'humanitarian' ? 'bg-teal-800 text-white shadow-xs' : 'bg-white text-teal-900 hover:bg-teal-100 border border-teal-200'
                  }`}
                >
                  🕊️ Humanitarian / Asylum / Refugee / Parole ({categoryVisas.filter((v: any) => v.programmeCategory === 'Humanitarian & Relief Programme').length})
                </button>
              )}
              {categoryVisas.some((v: any) => v.programmeCategory === 'Travel Authorization') && (
                <button
                  onClick={() => setUsTypeFilter('travel-auth')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    usTypeFilter === 'travel-auth' ? 'bg-emerald-800 text-white shadow-xs' : 'bg-white text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                  }`}
                >
                  ✈️ ESTA / VWP Travel Authorizations ({categoryVisas.filter((v: any) => v.programmeCategory === 'Travel Authorization').length})
                </button>
              )}
            </div>
          </div>
        )}

        {/* Canada 2-Directory & Regional Communities Filter Bar */}
        {toCode === 'CA' && (
          <div className="mt-4 p-4 bg-red-50/80 border border-red-200 rounded-2xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">🇨🇦</span>
                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-red-950">
                    Canada 199 Complete Architecture — 2 Directories, Regional Communities & IRCC Forms
                  </h3>
                  <p className="text-[11px] text-red-900 leading-relaxed">
                    {heavy.canada.CA_REGIONAL_WARNING_TEXT}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                onClick={() => setCaTypeFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  caTypeFilter === 'all' ? 'bg-red-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-red-100 border border-red-200'
                }`}
              >
                All Entries ({categoryVisas.length})
              </button>
              <button
                onClick={() => setCaTypeFilter('official-visas')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  caTypeFilter === 'official-visas' ? 'bg-red-800 text-white shadow-xs' : 'bg-white text-red-900 hover:bg-red-100 border border-red-200'
                }`}
              >
                🛂 Directory 1: Official Visas ({categoryVisas.filter((v: any) => v.isVisa !== false).length})
              </button>
              <button
                onClick={() => setCaTypeFilter('programmes')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  caTypeFilter === 'programmes' ? 'bg-purple-800 text-white shadow-xs' : 'bg-white text-purple-900 hover:bg-purple-100 border border-purple-200'
                }`}
              >
                📋 Directory 2: Programmes ({categoryVisas.filter((v: any) => v.directoryGroup === 'Directory 2: Immigration Programmes & Pathways').length})
              </button>
              <button
                onClick={() => setCaTypeFilter('communities')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  caTypeFilter === 'communities' ? 'bg-teal-800 text-white shadow-xs' : 'bg-white text-teal-900 hover:bg-teal-100 border border-teal-200'
                }`}
              >
                🌄 Regional Communities ({categoryVisas.filter((v: any) => v.record_type === 'REGIONAL_LOCATION').length})
              </button>
              <button
                onClick={() => setCaTypeFilter('forms')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  caTypeFilter === 'forms' ? 'bg-blue-800 text-white shadow-xs' : 'bg-white text-blue-900 hover:bg-blue-100 border border-blue-200'
                }`}
              >
                📄 IRCC Forms ({categoryVisas.filter((v: any) => v.record_type === 'FORM').length})
              </button>
            </div>
          </div>
        )}

        {/* UK 222 Complete 2-Directory & Regional Sponsor Intelligence Banner */}
        {toCode === 'GB' && (
          <div className="mt-4 p-4 bg-indigo-50/80 border border-indigo-200 rounded-2xl space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">🇬🇧</span>
              <h3 className="text-xs sm:text-sm font-extrabold text-indigo-950">
                UK 222 Complete Architecture — 111 Official UKVI Visas + 111 Additional Routes & Statutory Classifications
              </h3>
            </div>
            <p className="text-[11px] text-indigo-900 leading-relaxed">
              {heavy.ukRegional.UK_REGIONAL_WARNING_TEXT}
            </p>
          </div>
        )}
      </div>

      {/* Grid of Visa Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {displayedVisas.map((v: any) => {
          const prefixRegex = new RegExp(`^[a-z]{2,3}-to-${toCode.toLowerCase()}-${category}-`, 'i');
          const shortId = String(v.id || '').replace(prefixRegex, '');
          const targetRoute = /^in-to-/i.test(String(v.id || ''))
            ? `/${String(v.id).replace(/^in-to-/i, `${fromCode.toLowerCase()}-to-`)}`
            : `/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}-${category}-${shortId}`;
          return (
          <article
            key={v.id}
            className={`p-6 rounded-2xl border transition-all duration-200 bg-white flex flex-col justify-between group shadow-sm hover:shadow-md ${
              v.highlight ? 'border-[#0B3D91] ring-1 ring-[#0B3D91]' : 'border-slate-200 hover:border-[#0B3D91]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-3xl" aria-hidden="true">{v.icon || '📄'}</span>
                  {v.officialCode && (
                    <span className="bg-blue-100 text-[#0B3D91] font-mono text-xs font-black px-2 py-0.5 rounded shadow-xs">
                      {toCode === 'AU' ? `Subclass ${v.officialCode}` : v.officialCode}
                    </span>
                  )}
                  {v.regionalCategory && (
                    <span className="bg-teal-100 text-teal-900 font-mono text-[10px] font-black px-2 py-0.5 rounded border border-teal-300">
                      {v.regionalCategory}
                    </span>
                  )}
                  {toCode === 'US' && (
                    v.isVisa === false ? (
                      <span className="bg-purple-100 text-purple-900 text-[10px] font-extrabold px-2 py-0.5 rounded border border-purple-300">
                        {v.programmeCategory || 'US Programme / Non-Visa'}
                      </span>
                    ) : (
                      <span className="bg-blue-50 text-[#0B3D91] text-[10px] font-bold px-2 py-0.5 rounded border border-blue-200">
                        Official Visa
                      </span>
                    )
                  )}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  {v.isLegacy ? (
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      Legacy
                    </span>
                  ) : (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      Active
                    </span>
                  )}
                  {v.popular && (
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider">
                      ⭐ {isJa ? '人気' : 'Popular'}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(targetRoute)}
                className="text-left w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] rounded-lg"
              >
                <h3 className="font-bold text-lg text-slate-900 group-hover:text-[#0B3D91] transition-colors line-clamp-1">
                  {(isJa && v.name_ja) ? v.name_ja : dedupeVisaNameSingleCountry(v.name, toCountry.name, toCode)}
                </h3>
              </button>

              {/* Apply From Badge (Offshore / Onshore / Both) & Special Category Tag */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md border ${
                  (v.applyFrom || 'Offshore') === 'Onshore'
                    ? 'bg-purple-50 text-purple-900 border-purple-200'
                    : (v.applyFrom || 'Offshore') === 'Both'
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-blue-50 text-blue-900 border-blue-200'
                }`}>
                  {(v.applyFrom || 'Offshore') === 'Onshore' ? '🏠 Apply From: Onshore' : (v.applyFrom || 'Offshore') === 'Both' ? '🌐🏠 Apply From: Offshore & Onshore' : '🌐 Apply From: Offshore'}
                </span>

                {v.specialCategory && (
                  <span className="text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md capitalize">
                    {v.specialCategory.replace('_', ' ')}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                {(isJa && v.purpose_ja) ? v.purpose_ja : v.purpose}
              </p>

              {/* Sub-pathway pills on Level 2 card for Australia Regional Migration */}
              {(v.regionalPathways || v.damaPathways) && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {v.regionalPathways?.map((rp: any) => (
                    <span
                      key={rp.code}
                      className="text-[10px] font-bold bg-teal-50 text-teal-900 border border-teal-200 px-2 py-0.5 rounded-md"
                      title={rp.name}
                    >
                      {rp.code}
                    </span>
                  ))}
                  {v.damaPathways && v.damaPathways.length > 0 && (
                    <span className="text-[10px] font-bold bg-indigo-50 text-indigo-900 border border-indigo-200 px-2 py-0.5 rounded-md">
                      DAMA (482/494/186)
                    </span>
                  )}
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block font-medium">{t.fee}</span>
                  <span className="font-bold text-slate-800">{v.fee}</span>
                </div>
                {v.validity && (
                  <div>
                    <span className="text-slate-500 block font-medium">{t.validity}</span>
                    <span className="font-bold text-slate-800">{v.validity}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-bold text-[#0B3D91]">
              <button
                type="button"
                onClick={() => navigate(targetRoute)}
                className="inline-flex items-center gap-1 cursor-pointer hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] rounded px-1 py-0.5"
              >
                <span>{isJa ? '必要書類と詳細を見る' : 'View Requirements & Docs'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const rawDocs = Array.isArray(v.docs)
                    ? v.docs
                    : typeof v.docs === 'string'
                    ? v.docs.split(/\+|\n|,/).map((s: string) => s.trim()).filter(Boolean)
                    : [];
                  generateChecklistPDF({
                    visaName: v.name,
                    countryName: toCountry.name,
                    countryCode: toCode,
                    fromCountryName: fromCountry.name,
                    fee: v.fee,
                    validity: v.validity,
                    processing: v.processing,
                    docs: rawDocs
                  });
                }}
                aria-label={`Download ${dedupeVisaNameSingleCountry(v.name, toCountry.name, toCode)} Checklist PDF`}
                className="bg-[#0f172a] hover:bg-slate-800 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91]"
                title="Download Checklist PDF"
              >
                📄 PDF
              </button>
            </div>
          </article>
          );
        })}
      </div>

      {/* Suggest Missing Visa CTA */}
      <div className="bg-slate-100 border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-slate-900 text-sm">
            {isJa ? 'ご希望のビザタイプが見つかりませんか？' : 'Looking for a specific visa type not listed here?'}
          </h4>
          <p className="text-xs text-slate-600 mt-0.5">
            {isJa ? '編集チームが最新ビザ情報を毎日更新しています。追加リクエストはお気軽にお問い合わせください。' : 'Our editorial team updates official visa rules daily. Let us know and we will add it within 24 hours.'}
          </p>
        </div>
        <a 
          href={`mailto:contact@visaapply.org?subject=Missing Visa Request for ${toCountry.name} ${categoryTitle}`}
          className="px-5 py-2.5 bg-[#0B3D91] text-white font-bold text-xs rounded-xl hover:bg-[#09327a] transition-colors shrink-0 cursor-pointer shadow-sm"
        >
          {isJa ? 'リクエストを送信' : 'Suggest Missing Visa'}
        </a>
      </div>

      {/* Top 20 People Also Ask (PAA) FAQ Section for Google Ranking */}
      <div className="mt-12 pt-8 border-t border-slate-200">
        <CountryPAAFaqSection
          countryName={toCountry.name}
          countryCode={toCode}
          fromCountryName={fromCountry.name}
          fromCode={fromCode}
          onNavigate={navigate}
        />
      </div>
    </div>
  );
}

const countryIndexCache = new Map<string, any[]>();

const getAllCountriesFromDB = () => {
  try {
    const cacheKey = 'all_countries_light_249';
    if (countryIndexCache.has(cacheKey)) {
      return countryIndexCache.get(cacheKey)!;
    }

    const flagMap = FLAG_MAP_249;
    const nameMap = NAME_MAP_249;
    const all = ALL_249_ISO_FORCED.map(item => {
      const c = item.code.toLowerCase();
      return {
        code: item.code.toUpperCase(),
        name: nameMap[c] || item.name || COUNTRY_NAME_MAP[c] || COUNTRY_NAMES[c] || c.toUpperCase(),
        flag: flagMap[c] || item.flag || FLAG_MAP[c] || COUNTRY_FLAGS[c] || "🏳️",
        count: getLiveVisaCount(c)
      };
    }).sort((a, b) => b.count - a.count);

    countryIndexCache.set(cacheKey, all);
    return all;
  } catch (e) { 
    console.error(e); 
    return []; 
  }
};

export default function App() {
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search || ''}`
      : '/'
  );
  const [countries, setCountries] = useState<Country[]>(FALLBACK_COUNTRIES);
  const [forceUpdate, setForceUpdate] = useState(0);

  const [visaTypes] = useState<VisaType[]>([]);
  const getInitialOriginCountry = (): Country => {
    let initCode = 'IN';
    try {
      const savedOrigin = localStorage.getItem('visaapply_selected_origin');
      if (savedOrigin && savedOrigin.trim().length >= 2) {
        initCode = savedOrigin.trim().toUpperCase();
      }
    } catch {
      // ignore storage errors
    }
    return {
      code: initCode,
      name: getCountryFullName(initCode),
      flag: getCountryFlag(initCode)
    };
  };

  const [detectedCountry, setDetectedCountry] = useState<Country | null>(getInitialOriginCountry);
  const [selectedOrigin, setSelectedOriginState] = useState<Country | null>(getInitialOriginCountry);

  const setSelectedOrigin = (countryOrCode: Country | string | null) => {
    if (!countryOrCode) return;
    const rawCode = typeof countryOrCode === 'string' ? countryOrCode : countryOrCode.code || 'IN';
    const normCode = rawCode.trim().toUpperCase();
    const cObj: Country = {
      code: normCode,
      name: getCountryFullName(normCode),
      flag: getCountryFlag(normCode)
    };
    setSelectedOriginState(cObj);
    setDetectedCountry(cObj);
    try {
      localStorage.setItem('visaapply_selected_origin', normCode);
    } catch {
      // ignore storage errors
    }
  };

  const [uiLang, setUiLang] = useState<SupportedLangCode>(() => {
    const fromUrl = getLangFromUrlPath(window.location.pathname).lang;
    return fromUrl || 'en';
  });

  // Part B: Auto-detect user IP country for origin context without mutating bare English URLs
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).getVisaCount = getVisaCount;
      (window as any).setOrigin = (code: string) => setSelectedOrigin(code);
    }
    let active = true;
    const runGeoDetection = () => {
      detectUserCountryAndLanguage().then(({ countryCode }) => {
        if (!active) return;
        let savedOrigin: string | null = null;
        let simulatedVpn: string | null = null;
        try {
          savedOrigin = localStorage.getItem('visaapply_selected_origin');
          simulatedVpn = localStorage.getItem('visaapply_last_detected_country');
        } catch {
          // ignore
        }

        const effectiveOriginCode = (
          savedOrigin ||
          simulatedVpn ||
          'IN'
        ).trim().toUpperCase();

        const originObj: Country = {
          code: effectiveOriginCode,
          name: getCountryFullName(effectiveOriginCode),
          flag: getCountryFlag(effectiveOriginCode)
        };
        setSelectedOriginState(originObj);

        const detectedNorm = (simulatedVpn || savedOrigin || countryCode || 'IN').trim().toUpperCase();
        setDetectedCountry({
          code: detectedNorm,
          name: getCountryFullName(detectedNorm),
          flag: getCountryFlag(detectedNorm)
        });

        const urlLang = getLangFromUrlPath(window.location.pathname).lang;
        // Preserve URL-determined language: explicit /xx routes use xx; bare English URLs stay 'en'
        // so IP geolocation never mutates bare English pages into mixed-language UI or wrong <html lang>.
        setUiLang(urlLang || 'en');
      });
    };

    const initTimer = window.setTimeout(runGeoDetection, 150);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        runGeoDetection();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      active = false;
      window.clearTimeout(initTimer);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  const handleSimulateVpnCountry = (isoCode: string) => {
    const normCode = isoCode.toUpperCase();
    const mappedLang: SupportedLangCode = COUNTRY_TO_LANG_15[normCode] || 'en';
    const cObj: Country = {
      code: normCode,
      name: getCountryFullName(normCode),
      flag: getCountryFlag(normCode)
    };
    setDetectedCountry(cObj);
    setSelectedOriginState(cObj);
    setUiLang(mappedLang);
    setSavedLanguage(mappedLang);
    try {
      localStorage.setItem('visaapply_last_detected_country', normCode);
      localStorage.setItem('visaapply_selected_origin', normCode);
    } catch {
      // ignore storage errors
    }
    const newPath = buildLocalizedUrl(currentPath, mappedLang);
    window.history.pushState({}, '', newPath);
    setCurrentPath(newPath);
  };

  const [articles, setArticles] = useState<Article[]>(() => {
    try {
      const localPub = localStorage.getItem('publishedGuides');
      if (localPub) {
        const parsed = JSON.parse(localPub);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return mergeArticleCollections(DEFAULT_PUBLISHED_GUIDES, parsed);
        }
      }
    } catch {
      // ignore localStorage read errors
    }
    return mergeArticleCollections(DEFAULT_PUBLISHED_GUIDES);
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [guidesDropdownOpen, setGuidesDropdownOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [isHydrated] = useState(true);
  const mobileMenuBtnRef = React.useRef<HTMLButtonElement>(null);
  const servicesMenuRef = React.useRef<HTMLDivElement>(null);
  const guidesMenuRef = React.useRef<HTMLDivElement>(null);
  const langMenuRef = React.useRef<HTMLDivElement>(null);
  const prevMobileMenuOpenRef = React.useRef(false);

  useEffect(() => {
    if (!mobileMenuOpen && prevMobileMenuOpenRef.current) {
      mobileMenuBtnRef.current?.focus();
    }
    prevMobileMenuOpenRef.current = mobileMenuOpen;
    if (!mobileMenuOpen && !servicesDropdownOpen && !guidesDropdownOpen && !langMenuOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (servicesDropdownOpen) setServicesDropdownOpen(false);
        if (guidesDropdownOpen) setGuidesDropdownOpen(false);
        if (langMenuOpen) setLangMenuOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langMenuOpen && langMenuRef.current && !langMenuRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (servicesDropdownOpen && servicesMenuRef.current && !servicesMenuRef.current.contains(target)) {
        setServicesDropdownOpen(false);
      }
      if (guidesDropdownOpen && guidesMenuRef.current && !guidesMenuRef.current.contains(target)) {
        setGuidesDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [mobileMenuOpen, servicesDropdownOpen, guidesDropdownOpen, langMenuOpen]);

  // Quiz state for /[from]-to-[to]
  const [quizStep, setQuizStep] = useState<1 | 2>(1);
  const [selectedVisaType, setSelectedVisaType] = useState<string>('tourist');
  const [followUpAnswer, setFollowUpAnswer] = useState<string>('yes');

  // Admin state & session verification
  const [drafts, setDrafts] = useState<Article[]>([]);
  const [cronLoading, setCronLoading] = useState(false);
  const [cronResult, setCronResult] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string>('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminSessionChecked, setAdminSessionChecked] = useState<boolean>(false);

  useEffect(() => {
    purgeLegacyAdminStorage();
  }, []);

  useEffect(() => {
    applyDocumentLangAttributes(uiLang);
  }, [uiLang]);

  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname;
      const fullPath = `${p}${window.location.search || ''}`;
      setCurrentPath(fullPath);
      const urlLang = getLangFromUrlPath(p).lang;
      const nextLang = urlLang || 'en';
      setUiLang(nextLang);
      applyDocumentLangAttributes(nextLang);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    auditAllStaticRoutesSeo();
    syncGscVerificationMetaTag();
    initAnalyticsOnInteraction();
  }, []);

  useEffect(() => {
    const { strippedPath } = getLangFromUrlPath(currentPath);
    const cleanSlugPath = strippedPath.split('?')[0].split('#')[0];
    const slug = normalizeBlogSlug(cleanSlugPath);
    const blogMatch = slug
      ? (findGeneratedBlogBySlug(slug) as unknown as Article | undefined) ||
        articles.find((a: Article) => normalizeBlogSlug(a.slug) === slug || normalizeBlogSlug((a as any).route) === slug) ||
        findDefaultGuideMatch(slug)
      : undefined;
    generateMetadata(currentPath, countries, blogMatch || null);
    validateCurrentDomMetadata(true);
    trackPageView(currentPath, typeof document !== 'undefined' ? document.title : '');
  }, [currentPath, countries, articles, uiLang]);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    const urlLang = getLangFromUrlPath(path).lang;
    if (urlLang) {
      setUiLang(urlLang);
      applyDocumentLangAttributes(urlLang);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const { strippedPath } = getLangFromUrlPath(currentPath);
  const isAdminRouteNow = strippedPath === '/admin' || strippedPath.startsWith('/admin/');
  const isAdminLoginNow = strippedPath === '/admin/login' || strippedPath === '/admin/login/';
  const isVisaManagementAdmin = strippedPath === '/admin/visa-management' || strippedPath === '/admin/visa-management/';
  const visaDetailEditorMatch = strippedPath.match(/^\/admin\/visa-management\/([a-zA-Z0-9-]+)$/);

  const isAuditRouteNow = strippedPath === '/audit' || strippedPath === '/audit/';

  // Verify admin login on admin and audit routes (avoids spurious 401 console errors on public pages)
  useEffect(() => {
    let cancelled = false;

    if (!isAdminRouteNow && !isAuditRouteNow) {
      purgeLegacyAdminStorage();
      clearAdminAuthState();
      setAdminToken('');
      setIsAdminAuthenticated(false);
      setAdminSessionChecked(true);
      return;
    }

    const verifyAdminSession = async () => {
      purgeLegacyAdminStorage();

      try {
        const res = await fetch('/api/admin/session', {
          method: 'GET',
          credentials: 'include'
        });
        if (cancelled) return;
        if (res.ok) {
          const data = await res.json().catch(() => ({ authenticated: false }));
          if (data && data.authenticated) {
            if (typeof data.csrfToken === 'string' && data.csrfToken) {
              setAdminCsrfToken(data.csrfToken);
            }
            setIsAdminAuthenticated(true);
            setAdminSessionChecked(true);
            return;
          }
        }
      } catch {
        // Session check failed -> treat as unauthenticated
      }

      if (cancelled) return;
      clearAdminAuthState();
      setAdminToken('');
      setIsAdminAuthenticated(false);
      setAdminSessionChecked(true);

      if (isAdminRouteNow && !isAdminLoginNow) {
        window.history.replaceState({}, '', '/admin/login');
        setCurrentPath('/admin/login');
      }
    };

    void verifyAdminSession();
    return () => {
      cancelled = true;
    };
  }, [currentPath, isAdminRouteNow, isAdminLoginNow, isAuditRouteNow]);

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'include',
        headers: getAdminRequestHeaders()
      });
    } catch {
      // ignore network error on logout
    }
    clearAdminAuthState();
    setAdminToken('');
    setIsAdminAuthenticated(false);
    window.history.replaceState({}, '', '/admin/login');
    setCurrentPath('/admin/login');
  };

  const handleLanguageChange = (nextLang: SupportedLangCode) => {
    setUiLang(nextLang);
    setSavedLanguage(nextLang, true);
    applyDocumentLangAttributes(nextLang);
    setLangMenuOpen(false);
  };

  const safeFetchJson = async (url: string, options?: RequestInit, fallback: any = null) => {
    return fetchWithRetry(url, options || {}, {
      retries: 4,
      initialDelay: 1000,
      maxDelay: 15000,
      backoffMultiplier: 2,
      backoffIncrement500: 1500,
      backoffIncrement503: 3000,
      timeoutMs: 30000,
      fallback
    });
  };

  useEffect(() => {
    const abortController = new AbortController();

    // 1. Cache-First Immediate Hydration: read localStorage + DEFAULT_PUBLISHED_GUIDES and update state synchronously
    let parsedPub: Article[] = [];
    try {
      const localDrafts = localStorage.getItem('pendingDrafts');
      if (localDrafts) {
        const parsed = JSON.parse(localDrafts);
        if (Array.isArray(parsed) && parsed.length > 0) setDrafts(parsed);
      }
      const localPub = localStorage.getItem('publishedGuides');
      if (localPub) {
        const parsed = JSON.parse(localPub);
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsedPub = parsed;
        }
      }
    } catch {
      // ignore localStorage read errors
    }

    const cachedHydrated = mergeArticleCollections(DEFAULT_PUBLISHED_GUIDES, parsedPub);
    setArticles(cachedHydrated);
    try {
      localStorage.setItem('publishedGuides', JSON.stringify(cachedHydrated));
    } catch {
      // ignore quota errors
    }

    // 2. Deferred Idle Network Sync for Blogs: runs after initial page load so critical path latency is 0ms
    const syncTimer = window.setTimeout(() => {
      if (isStaticCatalogEnabled('editorial')) {
        // Static-catalog-first mode: warm verified static editorial index instead of hitting DB-backed /api/articles
        void staticCatalogClient.getEditorialIndex({ signal: abortController.signal }).catch(() => {});
        return;
      }

      void fetchWithRetry<Article[] | { published?: Article[] } | null>(
        '/api/articles',
        { signal: abortController.signal },
        {
          retries: 2,
          initialDelay: 1500,
          maxDelay: 8000,
          backoffMultiplier: 2,
          backoffIncrement500: 1500,
          backoffIncrement503: 3000,
          timeoutMs: 15000,
          fallback: null
        }
      )
        .then(remoteArticles => {
          if (abortController.signal.aborted || !remoteArticles) return;

          const serverList: Article[] = Array.isArray(remoteArticles)
            ? remoteArticles
            : Array.isArray((remoteArticles as any)?.published)
              ? (remoteArticles as any).published
              : [];

          if (serverList.length > 0 && hasRicherRemoteArticles(cachedHydrated, serverList)) {
            const finalArticles = mergeArticleCollections(DEFAULT_PUBLISHED_GUIDES, parsedPub, serverList);
            setArticles(finalArticles);
            try {
              localStorage.setItem('publishedGuides', JSON.stringify(finalArticles));
            } catch {
              // ignore quota errors
            }
          }
        })
        .catch(() => {});
    }, 4000);

    return () => {
      window.clearTimeout(syncTimer);
      abortController.abort();
    };
  }, []);

  const handleTriggerCron = async () => {
    setCronLoading(true);
    setCronResult(null);
    try {
      const data = await fetchWithRetry<any>('/api/cron', {
        method: 'POST',
        credentials: 'include',
        headers: getAdminRequestHeaders()
      }, {
        retries: 4,
        initialDelay: 1000,
        maxDelay: 12000,
        backoffMultiplier: 2,
        timeoutMs: 30000,
        fallback: { success: false, drafts: [], message: 'Cron request failed after 4 retries' }
      });
      if (data?.success && Array.isArray(data.drafts) && data.drafts.length > 0) {
        setDrafts(data.drafts);
        localStorage.setItem('pendingDrafts', JSON.stringify(data.drafts));
        setCronResult(`Generated ${data.drafts.length} AI drafts successfully using Gemini!`);
      } else {
        setCronResult(data.message || 'Cron triggered, but no drafts returned.');
      }
    } catch (err: any) {
      setCronResult(`Error: ${err.message}`);
    } finally {
      setCronLoading(false);
    }
  };

  const handleApproveDraft = async (draftId: string) => {
    try {
      const currentDrafts = [...drafts];
      const draftIndex = currentDrafts.findIndex((d: any) => d.id === draftId || d.slug === draftId);
      if (draftIndex !== -1) {
        const approved: any = currentDrafts[draftIndex];
        
        // Check if already published
        const exists = articles.some((g: any) => g.title === approved.title || g.slug === approved.route || g.slug === approved.slug);
        if (exists) {
          alert('Already published');
          currentDrafts.splice(draftIndex, 1);
          setDrafts(currentDrafts);
          localStorage.setItem('pendingDrafts', JSON.stringify(currentDrafts));
          return;
        }

        currentDrafts.splice(draftIndex, 1);
        setDrafts(currentDrafts);
        localStorage.setItem('pendingDrafts', JSON.stringify(currentDrafts));

        const { marked } = await import('marked');
        const newArticle: Article = {
          slug: approved.route || approved.slug || `guide-${Date.now()}`,
          title: approved.title,
          from: 'IN',
          to: 'US',
          type: approved.visaType?.toLowerCase() || 'tourist',
          date: new Date().toISOString().split('T')[0],
          fees: approved.fees || 'Standard Govt Fees',
          docs: approved.docs || 'Passport, Financial Proofs',
          excerpt: (approved.content || '').substring(0, 160).replace(/[#*`]/g, '') + '...',
          contentHtml: sanitizeHtml(String(marked.parse(approved.content || ''))),
          rawContent: approved.content
        };

        const updatedArticles = [newArticle, ...articles];
        setArticles(updatedArticles);
        localStorage.setItem('publishedGuides', JSON.stringify(updatedArticles));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDraft = async (draftId: string) => {
    try {
      const currentDrafts = drafts.filter((d: any) => d.id !== draftId && d.slug !== draftId);
      setDrafts(currentDrafts);
      localStorage.setItem('pendingDrafts', JSON.stringify(currentDrafts));
    } catch (err) {
      console.error(err);
    }
  };

  // Router parsing (supports 15-language prefixes like /hi/in-to-us, /de/immigration?category=work, etc.)
  // Strip ?query and #hash into routeSearch so query parameters NEVER trigger false 404 fallbacks.
  const { strippedPath: rawStrippedRoute } = getLangFromUrlPath(currentPath);
  const { pathname: routePath, search: routeSearch } = splitRoutePathAndSearch(rawStrippedRoute);
  const isHome = routePath === '/';
  const isAdminLogin = routePath === '/admin/login' || routePath === '/admin/login/';
  const isAdmin = routePath === '/admin' || routePath === '/admin/';
  const isAdminUpdates = routePath === '/admin/updates' || routePath === '/admin/updates/';
  const isAdminSlotAlert = routePath === '/admin/slot-alert' || routePath === '/admin/slot-alert/';
  const isAnyAdminRoute = routePath === '/admin' || routePath.startsWith('/admin/');
  const isAtlysVsVisaApply = routePath === '/atlys-vs-visaapply' || routePath === '/atlys-vs-visaapply/';
  const isGoldenVisa = routePath === '/golden-visa' || routePath === '/golden-visa/';
  const isDummyTicket = routePath === '/dummy-ticket' || routePath === '/dummy-ticket/';
  const cleanRoutePathname = routePath.replace(/\/+$/, '') || '/';
  const isCoverLetter =
    cleanRoutePathname === '/cover-letter-generator' || cleanRoutePathname === '/tools/visa-cover-letter-generator';
  const isVisaFormAutofill = cleanRoutePathname === '/tools/visa-form-autofill';
  const isPetTravel = cleanRoutePathname === PET_TRAVEL_ROUTE_PATH;
  const isIntakes2027 = cleanRoutePathname === INTAKES_2027_ROUTE_PATH;
  const isSchengenCalculator = cleanRoutePathname === SCHENGEN_CALC_ROUTE_PATH;
  const isCustomsDutyGuide = cleanRoutePathname === CUSTOMS_DUTY_ROUTE_PATH;
  const isDrivingPermit = cleanRoutePathname === IDP_ROUTE_PATH;
  const isSlotAlert = routePath === '/embassy-slot-alert' || routePath === '/embassy-slot-alert/';
  const isPhotoResizer =
    cleanRoutePathname === '/photo-resizer' || cleanRoutePathname === '/tools/visa-photo-resizer-300-dpi';
  const isRejectionAppeal = routePath === '/visa-rejection-appeal' || routePath === '/visa-rejection-appeal/';
  const isSopGenerator = routePath === '/sop-generator' || routePath === '/sop-generator/';
  const isVisaTracking = routePath === '/visa-tracking' || routePath === '/visa-tracking/';
  const isVisaMap = routePath === '/visa-map' || routePath === '/visa-map/' || routePath.startsWith('/visa-map?');
  const isMultiCountryPlanner = routePath === '/multi-country-planner' || routePath === '/multi-country-planner/' || routePath.startsWith('/multi-country-planner?');
  const isSchengenBankCalculator = cleanRoutePathname === '/tools/schengen-bank-statement-calculator';
  const isBankStatementGuide = cleanRoutePathname === '/bank-statement-guide' || isSchengenBankCalculator;
  const isTravelInsuranceCompare = routePath === '/travel-insurance-compare' || routePath === '/travel-insurance-compare/';
  const isEsim249 = routePath === '/esim-249' || routePath === '/esim-249/';
  const isForexCardCompare = routePath === '/forex-card-compare' || routePath === '/forex-card-compare/';
  const isSponsorshipFinder = routePath === '/sponsorship-finder' || routePath === '/sponsorship-finder/' || routePath.startsWith('/sponsorship-finder?');
  const isWorkPermitGuide = routePath === '/work-permit-guide' || routePath === '/work-permit-guide/' || routePath.startsWith('/work-permit-guide?');
  const isStudentVisaUniversity = routePath === '/student-visa-university' || routePath === '/student-visa-university/' || routePath.startsWith('/student-visa-university?');
  const isPassportSevaGuide = routePath === '/passport-seva-guide' || routePath === '/passport-seva-guide/' || routePath.startsWith('/passport-seva-guide?');
  const isOciPioGuide =
    routePath === '/oci-pio-guide' ||
    routePath === '/oci-pio-guide/' ||
    routePath === '/oci-%20pio-guide' ||
    routePath === '/oci-%20pio-guide/' ||
    routePath === '/oci- pio-guide' ||
    routePath === '/oci- pio-guide/';
  const isScholarshipFinder = routePath === '/scholarship-finder' || routePath === '/scholarship-finder/' || routePath.startsWith('/scholarship-finder?');
  const isValidIso2Code = (code?: string | null) => Boolean(code && NAME_MAP_249[code.toLowerCase()]);
  const isImmigrationHub = routePath === '/immigration' || routePath === '/immigration/';
  const rawImmigrationDetailMatch = routePath.match(/^\/immigration\/([a-z]{2,3})(?:\/(work|student|study|tourist|visitor|business|investor|family|pr|permanent-residency|citizenship|digital_nomad|digital-nomad))?\/?$/i);
  const immigrationDetailMatch =
    rawImmigrationDetailMatch && isValidIso2Code(rawImmigrationDetailMatch[1])
      ? rawImmigrationDetailMatch
      : null;
  const isCountryDirectory = cleanRoutePathname === '/country';
  const rawCountrySlugMatch = cleanRoutePathname.match(/^\/country\/([^/]+)(?:\/([a-z0-9_-]+))?$/i);
  const rawLegacyCountriesMatch = cleanRoutePathname.match(/^\/countries\/([^/]+)(?:\/([a-z0-9_-]+))?$/i);
  const rawSingleVisaCountryMatch = !/^\/visa\/[a-z0-9-]+\/[a-z0-9-]+$/i.test(cleanRoutePathname)
    ? cleanRoutePathname.match(/^\/visa\/([^/]+)$/i)
    : null;
  const countryRouteCandidate = rawCountrySlugMatch || rawLegacyCountriesMatch || rawSingleVisaCountryMatch;
  const resolvedCountryBySlug = countryRouteCandidate ? getCountryBySlug(countryRouteCandidate[1]) : null;
  const rawCountrySlugCat = countryRouteCandidate?.[2]?.toLowerCase() || '';
  const resolvedCountrySlugCatMeta = rawCountrySlugCat ? COUNTRY_CATEGORY_LABEL_MAP[rawCountrySlugCat] : undefined;
  const countrySlugMatch =
    resolvedCountryBySlug && (!rawCountrySlugCat || resolvedCountrySlugCatMeta)
      ? {
          country: resolvedCountryBySlug,
          categoryKey: resolvedCountrySlugCatMeta?.canonicalKey,
          isLegacyRedirect: Boolean(rawLegacyCountriesMatch || rawSingleVisaCountryMatch),
        }
      : null;
  useEffect(() => {
    if (!countrySlugMatch || typeof window === 'undefined') return;
    const canonicalCountryPath = countrySlugMatch.categoryKey
      ? `/country/${countrySlugMatch.country.canonicalSlug}/${countrySlugMatch.categoryKey}`
      : `/country/${countrySlugMatch.country.canonicalSlug}`;
    const langPrefix = getLangFromUrlPath(currentPath).lang;
    const expectedPath = langPrefix && langPrefix !== 'en' ? `/${langPrefix}${canonicalCountryPath}` : canonicalCountryPath;
    if (countrySlugMatch.isLegacyRedirect || cleanRoutePathname !== canonicalCountryPath) {
      const nextUrl = `${expectedPath}${routeSearch || ''}`;
      window.history.replaceState({}, '', nextUrl);
      setCurrentPath(nextUrl);
    }
  }, [countrySlugMatch, cleanRoutePathname, currentPath, routeSearch]);
  const isRoutes = routePath === '/routes' || routePath === '/routes/';
  const corridorRouteMatch = cleanRoutePathname.match(/^\/routes\/([a-z0-9-]+)$/i);
  const matchedProgrammaticHub = getProgrammaticHubByPath(cleanRoutePathname);
  const isAbout = routePath === '/about' || routePath === '/backlink-widget';
  const isFlights = routePath === '/flights' || routePath === '/flights/' || routePath.startsWith('/flights?');
  const isBlogs = routePath === '/blogs' || routePath === '/blogs/';
  const rawInterviewMatch = routePath.match(/^\/interview-prep\/([a-z]{2,3})$/i);
  const interviewMatch = rawInterviewMatch && isValidIso2Code(rawInterviewMatch[1]) ? rawInterviewMatch : null;
  const isContact = routePath === '/contact';
  const isPrivacy = routePath === '/privacy';
  const isTerms = routePath === '/terms';
  const isSitemap = routePath === '/sitemap';
  const isAudit = routePath === '/audit';
  const isVerification = routePath === '/verification';
  const isCostCalculator = routePath === '/tools/cost-calculator' || routePath === '/tools/cost-calculator/';
  const isFundsCalculator = routePath === '/tools/funds-calculator' || routePath === '/tools/funds-calculator/';
  const isTimelinePlanner = routePath === '/tools/timeline-planner' || routePath === '/tools/timeline-planner/';
  const isDocumentChecklist = routePath === '/tools/document-checklist' || routePath === '/tools/document-checklist/';
  const isStayCalculator = routePath === '/tools/stay-calculator' || routePath === '/tools/stay-calculator/';
  const isReadinessChecker = routePath === '/tools/readiness-checker' || routePath === '/tools/readiness-checker/';
  const isEligibilityChecker = routePath === '/tools/eligibility-checker' || routePath === '/tools/eligibility-checker/';
  const isFamilyPlanner = routePath === '/tools/family-planner' || routePath === '/tools/family-planner/';
  const isVisaComparison = routePath === '/tools/visa-comparison' || routePath === '/tools/visa-comparison/';
  const isSourceVerifier = routePath === '/tools/source-verifier' || routePath === '/tools/source-verifier/';
  const intelligenceHubPaths = ['/tools/intelligence-hub', '/tools/intelligence-hub/', '/immigration-hub', '/immigration-hub/'];
  const isIntelligenceHub = intelligenceHubPaths.includes(routePath);
  const isGlobalDataCoverage = routePath === '/admin/global-data-coverage' || routePath === '/admin/global-data-coverage/';
  const isGlobalVerificationPilot = routePath === '/admin/global-data-verification-pilot' || routePath === '/admin/global-data-verification-pilot/';
  const isEvidenceTraceability = routePath === '/admin/evidence-traceability' || routePath === '/admin/evidence-traceability/';
  const isOfficialSourceMonitoring = routePath === '/admin/official-source-monitoring' || routePath === '/admin/official-source-monitoring/';
  const isGlobalVisaCoverageAudit = routePath === '/admin/global-visa-coverage-audit' || routePath === '/admin/global-visa-coverage-audit/';
  const isEditorialReviewQueue = routePath === '/admin/editorial-review' || routePath === '/admin/editorial-review/';

  // 1. Level 1: /in-to-us or /ae-to-us or /us-visa (strictly valid ISO2 country codes)
  const rawShortCountryMatch = routePath.match(/^\/([a-z]{2,3})-visa$/i);
  const shortCountryMatch =
    rawShortCountryMatch && isValidIso2Code(rawShortCountryMatch[1]) ? rawShortCountryMatch : null;
  const rawLevel1Pair = routePath.match(/^\/([a-z]{2,3})-to-([a-z]{2,3})$/i);
  const isLevel1Match =
    (rawLevel1Pair && isValidIso2Code(rawLevel1Pair[1]) && isValidIso2Code(rawLevel1Pair[2]) ? rawLevel1Pair : null) ||
    (shortCountryMatch ? [shortCountryMatch[0], 'in', shortCountryMatch[1]] : null);

  const cleanRouteSlug = routePath.replace(/^\/+|\/+$/g, '').toLowerCase();
  const isPublishedEditorialSlug = Boolean(
    cleanRouteSlug &&
      !CANONICAL_DRAFT_EDITORIAL_SLUGS.has(cleanRouteSlug) &&
      CANONICAL_PUBLISHED_EDITORIAL_GUIDES[cleanRouteSlug]
  );

  // 2. Level 2: /in-to-us-tourist, /ae-to-us-work, etc. (defer to published editorial guides when applicable)
  const rawLevel2Match = !isPublishedEditorialSlug
    ? routePath.match(/^\/([a-z]{2,3})-to-([a-z]{2,3})-(tourist|work|student|family|business|pr)$/i)
    : null;
  const isLevel2Match =
    rawLevel2Match && isValidIso2Code(rawLevel2Match[1]) && isValidIso2Code(rawLevel2Match[2])
      ? rawLevel2Match
      : null;

  // 3. Level 3: /in-to-us-tourist-b1b2 or /in-to-us-student
  const rawLevel3Match = !isPublishedEditorialSlug
    ? routePath.match(/^\/([a-z]{2,3})-to-([a-z]{2,3})-(tourist|work|student|family|business|pr)-([a-z0-9-]+)$/i) ||
      (!isLevel2Match && routePath.match(/^\/([a-z]{2,3})-to-([a-z]{2,3})-([a-z0-9-]+)$/i))
    : null;
  const isLevel3Match =
    rawLevel3Match && isValidIso2Code(rawLevel3Match[1]) && isValidIso2Code(rawLevel3Match[2])
      ? rawLevel3Match
      : null;

  const cleanPathSlug = normalizeBlogSlug(routePath);

  // 4. Published Blog Articles & Auto-Generated 249-Country Blogs
  const matchedBlogArticle = (() => {
    if (!cleanPathSlug) return undefined;
    const generated = findGeneratedBlogBySlug(cleanPathSlug);
    if (generated) return generated as unknown as Article;

    const fromState = articles.find((a: Article) => {
      const s = normalizeBlogSlug(a.slug);
      const r = normalizeBlogSlug((a as any).route);
      return s === cleanPathSlug || r === cleanPathSlug;
    });
    const fromDefault = findDefaultGuideMatch(cleanPathSlug);
    if (fromState || fromDefault) {
      return hydrateArticleWithCacheAndFallback(fromState || { slug: cleanPathSlug }, fromDefault) || fromState || fromDefault;
    }
    return undefined;
  })();

  const staticProgramRouteMatch = routePath.match(/^\/visa\/([a-z]{2})\/([a-z0-9-]+)\/?$/i);
  const isCanonicalPathway =
    !staticProgramRouteMatch && /^\/visa\/[a-z0-9-]+\/[a-z0-9-]+$/i.test(routePath);
  const blogSlugMatch = routePath.match(/^\/(?:blog|blogs)\/([a-z0-9-]+)\/?$/i);

  const isCanonicalPublishedEditorialSlug = Object.prototype.hasOwnProperty.call(
    CANONICAL_PUBLISHED_EDITORIAL_GUIDES,
    cleanPathSlug
  );

  const isBlogMatch = !isHome && !isAnyAdminRoute && !isCanonicalPathway && !staticProgramRouteMatch && !isAtlysVsVisaApply && !isGoldenVisa && !isDummyTicket && !isCoverLetter && !isVisaFormAutofill && !isPetTravel && !isIntakes2027 && !isSchengenCalculator && !isCustomsDutyGuide && !isDrivingPermit && !isSlotAlert && !isPhotoResizer && !isRejectionAppeal && !isSopGenerator && !isVisaTracking && !isVisaMap && !isMultiCountryPlanner && !isBankStatementGuide && !isTravelInsuranceCompare && !isEsim249 && !isForexCardCompare && !isSponsorshipFinder && !isWorkPermitGuide && !isStudentVisaUniversity && !isPassportSevaGuide && !isOciPioGuide && !isScholarshipFinder && !isImmigrationHub && !isCountryDirectory && !immigrationDetailMatch && !countrySlugMatch && !rawCountrySlugMatch && !isRoutes && !corridorRouteMatch && !matchedProgrammaticHub && !cleanRoutePathname.startsWith('/passport/') && !isAbout && !isFlights && !isBlogs && !interviewMatch && !isAudit && !isContact && !isPrivacy && !isTerms && !isSitemap && !isVerification && !isCostCalculator && !isFundsCalculator && !isTimelinePlanner && !isDocumentChecklist && !isStayCalculator && !isReadinessChecker && !isEligibilityChecker && !isFamilyPlanner && !isVisaComparison && !isSourceVerifier && !isIntelligenceHub && !isGlobalDataCoverage && !isGlobalVerificationPilot && !isEvidenceTraceability && !isOfficialSourceMonitoring && !isGlobalVisaCoverageAudit &&
    !isLevel1Match && !isLevel2Match && !isLevel3Match && (
      isCanonicalPublishedEditorialSlug || Boolean(blogSlugMatch) || Boolean(matchedBlogArticle) || (
        !cleanPathSlug.includes('/') && (cleanPathSlug.includes('guide') || cleanPathSlug.includes('blog') || cleanPathSlug.includes('visa'))
      )
    );

  return (
    <div dir={uiLang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen flex flex-col text-slate-900 font-sans">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[100] focus:bg-white focus:text-[#0B3D91] focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold focus:shadow-lg"
      >
        {getUIString(uiLang).skipToContent}
      </a>
      {/* Official VFS-Style Top Header */}
      <header className="sticky top-0 z-50 bg-[#0B3D91] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-4 xl:px-6 h-20 flex items-center justify-between gap-2 xl:gap-3">
          {/* Brand Zone */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="flex items-center gap-2 xl:gap-2.5 cursor-pointer whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <div className="w-8 h-8 xl:w-9 xl:h-9 rounded-lg bg-white/10 flex items-center justify-center border border-white/20 shrink-0">
              <Globe className="w-4 h-4 xl:w-5 xl:h-5 text-blue-200" aria-hidden="true" />
            </div>
            <div className="shrink-0">
              <span className="text-base xl:text-lg font-bold tracking-tight text-white block whitespace-nowrap">VisaApply.org</span>
              <span className="text-[10px] text-blue-200 tracking-wide font-medium block whitespace-nowrap lg:hidden xl:block">61,752 Routes • 249 Countries</span>
            </div>
          </a>

          {/* Primary Nav Links — single-row flexbox with compact labels to prevent 1024px–1440px crowding */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 text-xs font-medium text-blue-100 whitespace-nowrap shrink-0">
            <button type="button" aria-label="VisaApply.org Home" onClick={() => navigate('/')} className={`min-h-[32px] px-1.5 xl:px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${isHome ? 'text-white font-bold' : 'hover:text-white'}`}>{getUIString(uiLang).navHome}</button>
            <a
              href="/country"
              aria-label="All 249 Countries Directory"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate('/country');
                }
              }}
              className={`min-h-[32px] inline-flex items-center px-1.5 xl:px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${isCountryDirectory || countrySlugMatch ? 'text-amber-300 font-bold' : 'text-amber-200 hover:text-white font-semibold'}`}
            >
              <span className="xl:hidden">Countries</span>
              <span className="hidden xl:inline">249 Countries</span>
            </a>
            <button type="button" aria-label="61,752 Global Visa Routes Directory" onClick={() => navigate('/routes')} className={`min-h-[32px] px-1.5 xl:px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${isRoutes || corridorRouteMatch ? 'text-amber-300 font-bold' : 'text-amber-200 hover:text-white'}`}>{getUIString(uiLang).navRoutes}</button>
            <button type="button" aria-label="International Flight Search" onClick={() => navigate('/flights')} className={`min-h-[32px] px-1.5 xl:px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${isFlights ? 'text-emerald-300 font-bold' : 'text-emerald-200 hover:text-white'}`}>{getUIString(uiLang).navFlights}</button>
            <button
              type="button"
              aria-label="Global Immigration Hub — 249 Countries"
              title="Global Immigration Hub (249 Countries)"
              onClick={() => navigate('/immigration')}
              className={`min-h-[32px] flex items-center gap-1 xl:gap-1.5 transition-colors cursor-pointer px-2 xl:px-2.5 py-1.5 rounded-full whitespace-nowrap shrink-0 ${
                isImmigrationHub || immigrationDetailMatch
                  ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40'
                  : 'bg-emerald-600/15 text-emerald-200 hover:text-white font-semibold hover:bg-emerald-600/30 border border-emerald-500/20'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Immigration</span>
              <span className="hidden 2xl:inline-block ml-0.5 bg-emerald-800 text-white text-[10px] font-black uppercase px-1.5 py-0.5 rounded tracking-wide shadow-sm">
                NEW
              </span>
            </button>
            <button
              type="button"
              aria-label="Golden Visa & Sovereign Residency by Investment Directory"
              onClick={() => navigate('/golden-visa')}
              className="golden-visa-premium-btn min-h-[32px] px-2 xl:px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0"
              title="Sovereign Residency by Investment Directory"
            >
              <span aria-hidden="true">✨</span>
              <span>Golden Visa</span>
            </button>

            {/* Tools Dropdown (consolidates Free Visa Tools & Services to prevent crowding) */}
            <div 
              ref={servicesMenuRef}
              className="relative shrink-0"
              onMouseEnter={() => { setServicesDropdownOpen(true); setGuidesDropdownOpen(false); }}
              onMouseLeave={() => setServicesDropdownOpen(false)}
            >
              <button 
                type="button"
                aria-label="Free Visa Tools & Calculators"
                aria-expanded={servicesDropdownOpen}
                aria-haspopup="true"
                aria-controls={servicesDropdownOpen ? 'desktop-services-menu' : undefined}
                onClick={() => { setServicesDropdownOpen(!servicesDropdownOpen); setGuidesDropdownOpen(false); setLangMenuOpen(false); }}
                className={`min-h-[32px] flex items-center gap-1 transition-colors cursor-pointer px-1.5 xl:px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 ${
                  isDummyTicket || isCoverLetter || isVisaFormAutofill || isPetTravel || isIntakes2027 || isSchengenCalculator || isCustomsDutyGuide || isDrivingPermit || isSlotAlert || isPhotoResizer || isRejectionAppeal || isSopGenerator || isVisaTracking || isVisaMap || isMultiCountryPlanner || isBankStatementGuide || isTravelInsuranceCompare || isEsim249 || isForexCardCompare || isSponsorshipFinder || isWorkPermitGuide || isStudentVisaUniversity || isPassportSevaGuide || isOciPioGuide || isScholarshipFinder
                    ? 'text-emerald-300 font-bold' 
                    : 'text-emerald-200 hover:text-white font-semibold'
                }`}
              >
                <span>Tools</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>

              {servicesDropdownOpen && (
                <div id="desktop-services-menu" className="absolute top-full start-0 w-72 max-w-[calc(100vw-2rem)] max-h-[80vh] overflow-y-auto bg-[#0B2A5B] border border-blue-800 rounded-xl shadow-2xl py-2 z-50">
                  <div className="px-4 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                    Free Visa Tools &amp; Services
                  </div>
                  <button
                    type="button"
                    onClick={() => { navigate('/immigration'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Globe className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-amber-300 font-black">Global Immigration Hub (249 Countries)</div>
                      <div className="text-[10px] text-emerald-300 font-medium">PR, Citizenship, Work, Investor, Nomad</div>
                    </div>
                  </button>
                  <a
                    href="/country"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate('/country');
                        setServicesDropdownOpen(false);
                      }
                    }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold"
                  >
                    <Globe className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-emerald-300 font-black">All 249 Countries Directory</div>
                      <div className="text-[10px] text-blue-200 font-medium">Direct links to every /country/[slug] hub</div>
                    </div>
                  </a>
                  <div className="my-1 border-t border-blue-800/70" />
                  <button
                    type="button"
                    onClick={() => { navigate('/scholarship-finder'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Scholarship Finder (100% Free)</div>
                      <div className="text-[10px] text-emerald-300 font-medium">Fulbright, Chevening, DAAD &amp; Deadlines</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/work-permit-guide'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Briefcase className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-white">Work Permit Guide</div>
                      <div className="text-[10px] text-emerald-300 font-medium">100% FREE • Gulf, Europe, CA, AU</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/student-visa-university'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <GraduationCap className="w-4 h-4 text-cyan-300 shrink-0" />
                    <div>
                      <div className="text-white">Student Visa + University Finder</div>
                      <div className="text-[10px] text-emerald-300 font-medium">FREE • IELTS &amp; Without IELTS</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/passport-seva-guide'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Passport Seva Guide (India)</div>
                      <div className="text-[10px] text-emerald-300 font-medium">FREE Guide • New, Renewal, Tatkal</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/oci-pio-guide'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Globe className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-white">OCI / PIO Card Guide for NRI</div>
                      <div className="text-[10px] text-emerald-300 font-medium">FREE Guide • Lifetime Visa ($275)</div>
                    </div>
                  </button>
                  <div className="my-1 border-t border-blue-800/70" />
                  <button
                    type="button"
                    onClick={() => { navigate('/sponsorship-finder'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Briefcase className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-white">Visa Sponsorship Finder</div>
                      <div className="text-[10px] text-emerald-300 font-medium">100% FREE • H1B, UK, Canada, AU, DE</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/multi-country-planner'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Multi-Country Trip Planner</div>
                      <div className="text-[10px] text-emerald-300 font-medium">Check 2–5 Countries in 1 Min (PDF)</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/visa-map'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Globe className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-white">Global Visa Map (249 Passports)</div>
                      <div className="text-[10px] text-emerald-300 font-medium">100% Free Interactive World Map</div>
                    </div>
                  </button>
                  <div className="my-1 border-t border-blue-800/70" />
                  <button
                    type="button"
                    onClick={() => { navigate('/bank-statement-guide'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Landmark className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-white">Bank Statement Guide for Visa</div>
                      <div className="text-[10px] text-emerald-300 font-medium">Required Balance &amp; Checklist PDF</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/travel-insurance-compare'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <HeartPulse className="w-4 h-4 text-rose-300 shrink-0" />
                    <div>
                      <div className="text-white">Travel Insurance Compare</div>
                      <div className="text-[10px] text-emerald-300 font-medium">100% FREE Provider Guide</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/esim-249'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Wifi className="w-4 h-4 text-cyan-300 shrink-0" />
                    <div>
                      <div className="text-white">eSIM for 249 Countries</div>
                      <div className="text-[10px] text-emerald-300 font-medium">FREE Compare Airalo, Holafly, Nomad</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/forex-card-compare'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Forex Card Compare (0% Markup)</div>
                      <div className="text-[10px] text-emerald-300 font-medium">FREE Compare Niyo, Wise, HDFC</div>
                    </div>
                  </button>
                  <div className="my-1 border-t border-blue-800/70" />
                  <button
                    type="button"
                    onClick={() => { navigate('/dummy-ticket'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Plane className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Dummy Ticket</div>
                      <div className="text-[10px] text-emerald-300 font-medium">Free Guide &amp; Sample PDF</div>
                    </div>
                  </button>
                  <a
                    href="/tools/schengen-bank-statement-calculator"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate('/tools/schengen-bank-statement-calculator');
                        setServicesDropdownOpen(false);
                      }
                    }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold"
                  >
                    <Landmark className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-white">Schengen Bank Calculator</div>
                      <div className="text-[10px] text-emerald-300 font-medium">EUR/CHF Daily Rate + 20% Buffer</div>
                    </div>
                  </a>
                  <a
                    href="/tools/visa-form-autofill"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate('/tools/visa-form-autofill');
                        setServicesDropdownOpen(false);
                      }
                    }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold"
                  >
                    <FileText className="w-4 h-4 text-cyan-300 shrink-0" />
                    <div>
                      <div className="text-white">Smart Visa Form Auto-Fill</div>
                      <div className="text-[10px] text-emerald-300 font-medium">100% Browser-Side Drafts &amp; PDF</div>
                    </div>
                  </a>
                  <a
                    href="/pet-travel"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate('/pet-travel');
                        setServicesDropdownOpen(false);
                      }
                    }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold"
                  >
                    <Globe className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Pet Travel &amp; RNATT Hub</div>
                      <div className="text-[10px] text-blue-200 font-normal">Rabies Titer Timeline Calculator</div>
                    </div>
                  </a>
                  <a
                    href="/2027-pr-work-permit-intakes"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate('/2027-pr-work-permit-intakes');
                        setServicesDropdownOpen(false);
                      }
                    }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold"
                  >
                    <Globe className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">2027 PR &amp; Work Permit Intakes</div>
                      <div className="text-[10px] text-blue-200 font-normal">Open &amp; Upcoming 2027 Pathways</div>
                    </div>
                  </a>
                  <a
                    href="/tools/schengen-calculator"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate('/tools/schengen-calculator');
                        setServicesDropdownOpen(false);
                      }
                    }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold"
                  >
                    <Globe className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Schengen 90/180 Calculator</div>
                      <div className="text-[10px] text-blue-200 font-normal">UTC Rolling Stay Counter</div>
                    </div>
                  </a>
                  <a
                    href="/customs-duty-guide"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate('/customs-duty-guide');
                        setServicesDropdownOpen(false);
                      }
                    }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold"
                  >
                    <Shield className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Customs &amp; Duty-Free Guide</div>
                      <div className="text-[10px] text-blue-200 font-normal">30 Countries Baggage &amp; Cash Limits</div>
                    </div>
                  </a>
                  <a
                    href="/international-driving-permit"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate('/international-driving-permit');
                        setServicesDropdownOpen(false);
                      }
                    }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold"
                  >
                    <Compass className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-white">International Driving Permit</div>
                      <div className="text-[10px] text-blue-200 font-normal">1949/1968 IDP &amp; 30-Country Road Rules</div>
                    </div>
                  </a>
                  <a
                    href="/tools/visa-cover-letter-generator"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate('/tools/visa-cover-letter-generator');
                        setServicesDropdownOpen(false);
                      }
                    }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-white">Cover Letter Generator</div>
                      <div className="text-[10px] text-blue-200 font-normal">100% Free PDF Download</div>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => { navigate('/embassy-slot-alert'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Zap className="w-4 h-4 text-yellow-300 shrink-0" />
                    <div>
                      <div className="text-white">Embassy Slot Alert</div>
                      <div className="text-[10px] text-emerald-300 font-medium">100% Free Email Alert</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/tools/visa-photo-resizer-300-dpi'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-purple-300 shrink-0" />
                    <div>
                      <div className="text-white">Visa Photo Resizer (300 DPI)</div>
                      <div className="text-[10px] text-blue-200 font-normal">35x45mm / 2x2&quot; / Canada 50x70mm</div>
                    </div>
                  </button>
                  <div className="my-1 border-t border-blue-800/70" />
                  <button
                    type="button"
                    onClick={() => { navigate('/visa-rejection-appeal'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Shield className="w-4 h-4 text-rose-300 shrink-0" />
                    <div>
                      <div className="text-white">Visa Rejection Appeal Guide</div>
                      <div className="text-[10px] text-emerald-300 font-medium">100% Free Check &amp; Appeal PDF</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/sop-generator'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <GraduationCap className="w-4 h-4 text-cyan-300 shrink-0" />
                    <div>
                      <div className="text-white">Free SOP Generator (Student)</div>
                      <div className="text-[10px] text-emerald-300 font-medium">100% Free 800-Word SOP PDF</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/visa-tracking'); setServicesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Track Visa Status</div>
                      <div className="text-[10px] text-blue-200 font-normal">FREE VFS / CEAC / UKVI Links</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Guides Dropdown (groups secondary navigation items to keep desktop bar uncluttered) */}
            <div
              ref={guidesMenuRef}
              className="relative shrink-0"
              onMouseEnter={() => { setGuidesDropdownOpen(true); setServicesDropdownOpen(false); }}
              onMouseLeave={() => setGuidesDropdownOpen(false)}
            >
              <button
                type="button"
                aria-label="Guides, Interview Prep & About"
                aria-expanded={guidesDropdownOpen}
                aria-haspopup="true"
                aria-controls={guidesDropdownOpen ? 'desktop-guides-menu' : undefined}
                onClick={() => { setGuidesDropdownOpen(!guidesDropdownOpen); setServicesDropdownOpen(false); setLangMenuOpen(false); }}
                className={`min-h-[32px] flex items-center gap-1 transition-colors cursor-pointer px-1.5 xl:px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 ${
                  isBlogs || interviewMatch || isAbout || isPetTravel || isIntakes2027 || isCustomsDutyGuide || isDrivingPermit
                    ? 'text-white font-bold'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                <span>{getUIString(uiLang).navBlogs}</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>

              {guidesDropdownOpen && (
                <div id="desktop-guides-menu" className="absolute top-full end-0 w-64 max-w-[calc(100vw-2rem)] max-h-[80vh] overflow-y-auto bg-[#0B2A5B] border border-blue-800 rounded-xl shadow-2xl py-2 z-50">
                  <button
                    type="button"
                    aria-label="Verified Visa Guides & Blogs"
                    onClick={() => { navigate('/blogs'); setGuidesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Verified Visa Guides &amp; News</div>
                      <div className="text-[10px] text-blue-200 font-normal">Latest 2026 policy updates</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/2027-pr-work-permit-intakes'); setGuidesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-white">2027 PR &amp; Work Permit Intakes</div>
                      <div className="text-[10px] text-blue-200 font-normal">Open &amp; upcoming pathways</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/pet-travel'); setGuidesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Globe className="w-4 h-4 text-cyan-300 shrink-0" />
                    <div>
                      <div className="text-white">Pet Travel &amp; RNATT Hub</div>
                      <div className="text-[10px] text-blue-200 font-normal">Import rules &amp; titer timeline</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/customs-duty-guide'); setGuidesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Shield className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-white">Customs &amp; Duty-Free Guide</div>
                      <div className="text-[10px] text-blue-200 font-normal">Alcohol, tobacco &amp; cash limits</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/international-driving-permit'); setGuidesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="text-white">International Driving Permit</div>
                      <div className="text-[10px] text-blue-200 font-normal">1949/1968 IDP &amp; road rules</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    aria-label="Consular Visa Interview Preparation"
                    onClick={() => { navigate('/interview-prep/us'); setGuidesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <GraduationCap className="w-4 h-4 text-purple-300 shrink-0" />
                    <div>
                      <div className="text-white">{getUIString(uiLang).navInterview} Prep</div>
                      <div className="text-[10px] text-blue-200 font-normal">Consular Q&amp;A practice</div>
                    </div>
                  </button>
                  <div className="my-1 border-t border-blue-800/70" />
                  <button
                    type="button"
                    aria-label="About VisaApply.org & Free Embed Widget"
                    onClick={() => { navigate('/about'); setGuidesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Shield className="w-4 h-4 text-blue-200 shrink-0" />
                    <div>
                      <div className="text-white">{getUIString(uiLang).navAbout} VisaApply.org</div>
                      <div className="text-[10px] text-blue-200 font-normal">Methodology &amp; official sources</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { navigate('/contact'); setGuidesDropdownOpen(false); }}
                    className="w-full text-start px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2.5 text-xs text-white font-bold cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-blue-200 shrink-0" />
                    <div>
                      <div className="text-white">Contact &amp; Editorial Corrections</div>
                      <div className="text-[10px] text-blue-200 font-normal">Report outdated portal links</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Primary Action / 15-Language Switcher + Geo Indicator */}
          <div className="flex items-center gap-1.5 xl:gap-2 shrink-0 whitespace-nowrap">
            {/* Accessible 15-Language Popover Menu (persists via localStorage without pushing ?lang= URLs) */}
            <div ref={langMenuRef} className="relative shrink-0">
              {(() => {
                const currentLangOpt = getLanguageOption(uiLang);
                return (
                  <>
                    <button
                      type="button"
                      aria-label={getUIString(uiLang).selectLanguageLabel}
                      aria-haspopup="menu"
                      aria-expanded={langMenuOpen}
                      aria-controls={langMenuOpen ? 'desktop-language-menu' : undefined}
                      onClick={() => { setLangMenuOpen((prev) => !prev); setServicesDropdownOpen(false); setGuidesDropdownOpen(false); }}
                      className="flex items-center gap-1 xl:gap-1.5 bg-[#072963] hover:bg-[#093278] px-2 xl:px-2.5 py-1.5 rounded-xl border border-white/25 text-xs font-bold text-white min-h-[32px] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span aria-hidden="true">{currentLangOpt.flag}</span>
                      <span className="hidden sm:inline xl:hidden uppercase">{currentLangOpt.code}</span>
                      <span className="hidden xl:inline max-w-[84px] truncate">{currentLangOpt.nativeName}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-blue-200 shrink-0" aria-hidden="true" />
                    </button>
                    {langMenuOpen && (
                      <div
                        id="desktop-language-menu"
                        role="menu"
                        aria-label={getUIString(uiLang).selectLanguageLabel}
                        className="absolute top-full end-0 mt-1.5 w-60 max-h-80 overflow-y-auto bg-[#0B2A5B] border border-blue-700 rounded-xl shadow-2xl py-1.5 z-50"
                      >
                        {SUPPORTED_LANGUAGES_15.map((l) => (
                          <button
                            key={l.code}
                            type="button"
                            role="menuitemradio"
                            aria-checked={uiLang === l.code}
                            onClick={() => handleLanguageChange(l.code)}
                            className={`w-full text-start px-3.5 py-2 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              uiLang === l.code
                                ? 'bg-blue-700 text-white font-extrabold'
                                : 'text-blue-100 hover:bg-white/10 font-semibold'
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <span aria-hidden="true">{l.flag}</span>
                              <span>{l.nativeName} ({l.name})</span>
                            </span>
                            {uiLang === l.code && <span aria-hidden="true">✓</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            {(selectedOrigin || detectedCountry) && (
              <div className="hidden sm:flex lg:hidden xl:flex items-center gap-1 xl:gap-1.5 bg-[#072963] px-2.5 py-1.5 rounded-full text-xs text-white border border-white/20 min-h-[32px] whitespace-nowrap shrink-0">
                <span>{(selectedOrigin || detectedCountry)!.flag}</span>
                <span className="font-bold">{(selectedOrigin || detectedCountry)!.code}</span>
                <span className="hidden 2xl:inline truncate max-w-[100px]">{getLocalizedCountryName((selectedOrigin || detectedCountry)!.code, uiLang, (selectedOrigin || detectedCountry)!.name)}</span>
              </div>
            )}
            {/* Animated Hamburger Button */}
            <button 
              ref={mobileMenuBtnRef}
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              title={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-white hover:bg-white/10 active:bg-white/20 rounded-xl transition-all relative flex items-center justify-center w-10 h-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
            >
              <div className="w-5 h-4 flex flex-col justify-between items-center relative" aria-hidden="true">
                <span 
                  className={`h-0.5 w-5 bg-white rounded-full transition-all duration-300 ease-in-out transform origin-center ${
                    mobileMenuOpen ? 'rotate-45 translate-y-[7px]' : ''
                  }`} 
                />
                <span 
                  className={`h-0.5 w-5 bg-white rounded-full transition-all duration-200 ease-in-out ${
                    mobileMenuOpen ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'
                  }`} 
                />
                <span 
                  className={`h-0.5 w-5 bg-white rounded-full transition-all duration-300 ease-in-out transform origin-center ${
                    mobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''
                  }`} 
                />
              </div>
            </button>
          </div>
        </div>

        {/* Animated Mobile Menu Drawer */}
        <div
          id="mobile-nav-drawer"
          aria-hidden={!mobileMenuOpen}
          inert={!mobileMenuOpen}
          className={`lg:hidden mobile-nav-drawer bg-[#09327a] border-t border-blue-900/50 shadow-2xl ${
            mobileMenuOpen ? 'open' : ''
          }`}
        >
          <div>
            <div className="px-6 py-4 space-y-3">
              <button onClick={() => { navigate('/'); setMobileMenuOpen(false); }} className="block w-full text-start py-2 text-blue-100 hover:text-white font-medium transition-colors">{getUIString(uiLang).navHome}</button>
              <a
                href="/country"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/country');
                    setMobileMenuOpen(false);
                  }
                }}
                className="block w-full text-start py-2 text-amber-300 hover:text-white font-bold transition-colors"
              >
                All 249 Countries Directory
              </a>
              <button onClick={() => { navigate('/routes'); setMobileMenuOpen(false); }} className="block w-full text-start py-2 text-amber-300 hover:text-white font-bold transition-colors">{getUIString(uiLang).navRoutes}</button>
              <button onClick={() => { navigate('/flights'); setMobileMenuOpen(false); }} className="block w-full text-start py-2 text-emerald-300 hover:text-white font-bold transition-colors">{getUIString(uiLang).navFlights}</button>
              <button
                onClick={() => { navigate('/immigration'); setMobileMenuOpen(false); }}
                className="flex items-center justify-between w-full text-start py-2 text-emerald-300 hover:text-white font-bold transition-colors bg-emerald-500/10 px-3 py-2 rounded-xl border border-emerald-500/30"
              >
                <span className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Global Immigration Hub (249 Countries)</span>
                </span>
                <span className="bg-emerald-800 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded tracking-wide shrink-0">
                  NEW
                </span>
              </button>
              <div className="py-1">
                <button
                  type="button"
                  onClick={() => { navigate('/golden-visa'); setMobileMenuOpen(false); }}
                  className="golden-visa-premium-btn px-4 py-2 text-xs font-black inline-flex"
                >
                  <span>✨</span>
                  <span>Golden Visa</span>
                </button>
              </div>

              {/* Mobile Services Links */}
              <div className="pt-2 pb-2 border-y border-blue-800/50 my-2 space-y-1">
                <span className="text-[11px] font-extrabold text-amber-300 uppercase tracking-wider block px-1">
                  Free Services &amp; Tools
                </span>
                <button onClick={() => { navigate('/scholarship-finder'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-amber-300 hover:text-white font-bold transition-colors">
                  🏆 Scholarship Finder (100% Free)
                </button>
                <button onClick={() => { navigate('/work-permit-guide'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-emerald-300 hover:text-white font-bold transition-colors">
                  🛠️ Work Permit Guide (Jobs Abroad)
                </button>
                <button onClick={() => { navigate('/student-visa-university'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-cyan-300 hover:text-white font-bold transition-colors">
                  🎓 Student Visa + University Finder
                </button>
                <button onClick={() => { navigate('/passport-seva-guide'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-amber-300 hover:text-white font-bold transition-colors">
                  📘 Passport Seva Guide (New / Tatkal)
                </button>
                <button onClick={() => { navigate('/oci-pio-guide'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-emerald-300 hover:text-white font-bold transition-colors">
                  🇮🇳 OCI / PIO Card Guide for NRI
                </button>
                <button onClick={() => { navigate('/sponsorship-finder'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-emerald-300 hover:text-white font-bold transition-colors">
                  💼 Visa Sponsorship Finder (100% Free)
                </button>
                <button onClick={() => { navigate('/multi-country-planner'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-amber-300 hover:text-white font-bold transition-colors">
                  🧭 Multi-Country Trip Planner (2–5 Stops)
                </button>
                <button onClick={() => { navigate('/visa-map'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-emerald-300 hover:text-white font-bold transition-colors">
                  🗺️ Global Visa Map (249 Passports)
                </button>
                <button onClick={() => { navigate('/tools/schengen-bank-statement-calculator'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-emerald-300 hover:text-white font-semibold transition-colors">
                  🏦 Schengen Bank Statement Calculator
                </button>
                <button onClick={() => { navigate('/travel-insurance-compare'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  🛡️ Travel Insurance Compare
                </button>
                <button onClick={() => { navigate('/esim-249'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  📶 eSIM for 249 Countries (FREE Compare)
                </button>
                <button onClick={() => { navigate('/forex-card-compare'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  💳 Forex Card Compare (0% Markup)
                </button>
                <button onClick={() => { navigate('/dummy-ticket'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  ✈️ Dummy Ticket (Flight &amp; Hotel)
                </button>
                <button onClick={() => { navigate('/tools/visa-form-autofill'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-emerald-200 hover:text-white font-semibold transition-colors">
                  📝 Smart Visa Form Auto-Fill Assistant
                </button>
                <button onClick={() => { navigate('/pet-travel'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  🐾 Pet Travel &amp; Rabies Titer Hub
                </button>
                <button onClick={() => { navigate('/2027-pr-work-permit-intakes'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  📅 2027 PR &amp; Work Permit Intakes
                </button>
                <button onClick={() => { navigate('/tools/schengen-calculator'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  🧮 Schengen 90/180-Day Calculator
                </button>
                <button onClick={() => { navigate('/customs-duty-guide'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  🛃 Customs &amp; Duty-Free Guide
                </button>
                <button onClick={() => { navigate('/international-driving-permit'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  🚗 International Driving Permit (IDP)
                </button>
                <button onClick={() => { navigate('/tools/visa-cover-letter-generator'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  📄 Free Visa Cover Letter Generator (PDF)
                </button>
                <button onClick={() => { navigate('/embassy-slot-alert'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  🔔 Embassy Slot Alert (USA / Schengen)
                </button>
                <button onClick={() => { navigate('/tools/visa-photo-resizer-300-dpi'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  📷 Visa Photo Resizer (300 DPI)
                </button>
                <button onClick={() => { navigate('/visa-rejection-appeal'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  ⚖️ Visa Rejection Appeal Guide (100% Free)
                </button>
                <button onClick={() => { navigate('/sop-generator'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  🎓 Free SOP Generator for Student Visa
                </button>
                <button onClick={() => { navigate('/visa-tracking'); setMobileMenuOpen(false); }} className="block w-full text-start py-1.5 px-2 text-xs text-blue-100 hover:text-white font-semibold transition-colors">
                  🔍 Track Your Visa Application Status
                </button>
              </div>

              <button onClick={() => { navigate('/blogs'); setMobileMenuOpen(false); }} className="block w-full text-start py-2 text-blue-100 hover:text-white font-medium transition-colors">{getUIString(uiLang).navBlogs}</button>
              <button onClick={() => { navigate('/interview-prep/us'); setMobileMenuOpen(false); }} className="block w-full text-start py-2 text-blue-100 hover:text-white font-medium transition-colors">{getUIString(uiLang).navInterview}</button>
              <button onClick={() => { navigate('/about'); setMobileMenuOpen(false); }} className="block w-full text-start py-2 text-blue-100 hover:text-white font-medium transition-colors">{getUIString(uiLang).navAbout}</button>
              <button onClick={() => { navigate('/contact'); setMobileMenuOpen(false); }} className="block w-full text-start py-2 text-blue-100 hover:text-white font-medium transition-colors">Contact Us</button>
            </div>
          </div>
        </div>
      </header>

      {/* Independent Non-Government Notice & Bilingual Fallback Disclosure */}
      {!isAnyAdminRoute && (
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-1.5 min-h-[64px] sm:min-h-[32px] flex items-start sm:items-center text-[11px] sm:text-xs text-slate-700 no-print">
          <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <span className="font-medium leading-tight">{getUIString(uiLang).nonGovDisclaimer}</span>
            {uiLang !== 'en' && (
              <span className="text-amber-900 font-semibold leading-tight">
                {getUIString(uiLang).englishFallbackNotice.replace('{lang}', getLanguageOption(uiLang).nativeName)}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main Content Router */}
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <React.Suspense fallback={<PageLoadingFallback />}>
          {isAnyAdminRoute ? (
          isAdminLogin || !isAdminAuthenticated ? (
            <AdminLoginView
              isAuthenticated={isAdminAuthenticated}
              adminSessionChecked={adminSessionChecked}
              intendedPath={isAdminLogin ? '/admin/updates' : routePath}
              onLoginSuccess={(token, targetPath) => {
                setAdminToken(token);
                setIsAdminAuthenticated(true);
                setAdminSessionChecked(true);
                navigate(targetPath || '/admin/updates');
              }}
              navigate={navigate}
            />
          ) : isVisaManagementAdmin ? (
            <VisaManagementAdminPage navigate={navigate} />
          ) : visaDetailEditorMatch ? (
            <VisaDetailEditorPage />
          ) : isAdminUpdates ? (
            <ImmigrationUpdatesPage
              onNavigate={navigate}
              isAdminAuthenticated={isAdminAuthenticated}
              adminToken={adminToken}
              onLogout={handleAdminLogout}
            />
          ) : isAdminSlotAlert ? (
            <AdminSlotAlertPage
              navigate={navigate}
              adminToken={adminToken}
              onLogout={handleAdminLogout}
            />
          ) : isGlobalDataCoverage ? (
            <GlobalDataCoveragePage onNavigate={navigate} adminToken={adminToken} />
          ) : isGlobalVerificationPilot ? (
            <GlobalVerificationPilotPage onNavigate={navigate} adminToken={adminToken} />
          ) : isEvidenceTraceability ? (
            <EvidenceTraceabilityAuditPage onNavigate={navigate} adminToken={adminToken} />
          ) : isOfficialSourceMonitoring ? (
            <OfficialSourceMonitoringPage onNavigate={navigate} adminToken={adminToken} />
          ) : isGlobalVisaCoverageAudit ? (
            <GlobalVisaCoverageAuditPage onNavigate={navigate} adminToken={adminToken} />
          ) : isEditorialReviewQueue ? (
            <EditorialReviewQueuePage onNavigate={navigate} />
          ) : (
            <AdminPortal 
              drafts={drafts} 
              articles={articles}
              setArticles={setArticles}
              setDrafts={setDrafts}
              cronLoading={cronLoading}
              cronResult={cronResult}
              onTriggerCron={handleTriggerCron}
              onApprove={handleApproveDraft}
              onDelete={handleDeleteDraft}
              navigate={navigate}
              isAdminAuthenticated={isAdminAuthenticated}
              adminToken={adminToken}
              onLogout={handleAdminLogout}
              detectedCountry={detectedCountry}
              uiLang={uiLang}
              onSimulateVpnCountry={handleSimulateVpnCountry}
            />
          )
        ) : isDummyTicket ? (
          <DummyTicketPage onNavigate={navigate} />
        ) : isVisaFormAutofill ? (
          <VisaFormAutofillPage onNavigate={navigate} />
        ) : isPetTravel ? (
          <PetTravelHubPage onNavigate={navigate} />
        ) : isIntakes2027 ? (
          <Intakes2027Page onNavigate={navigate} />
        ) : isSchengenCalculator ? (
          <SchengenCalculatorPage onNavigate={navigate} />
        ) : isCustomsDutyGuide ? (
          <CustomsDutyGuidePage onNavigate={navigate} />
        ) : isDrivingPermit ? (
          <InternationalDrivingPermitPage onNavigate={navigate} />
        ) : isCoverLetter ? (
          <CoverLetterGeneratorPage onNavigate={navigate} />
        ) : isSlotAlert ? (
          <EmbassySlotAlertPage onNavigate={navigate} />
        ) : isPhotoResizer ? (
          <PhotoResizerPage onNavigate={navigate} />
        ) : isRejectionAppeal ? (
          <VisaRejectionAppealPage onNavigate={navigate} />
        ) : isSopGenerator ? (
          <SopGeneratorPage onNavigate={navigate} />
        ) : isVisaTracking ? (
          <VisaTrackingPage onNavigate={navigate} />
        ) : isVisaMap ? (
          <VisaMapPage onNavigate={navigate} />
        ) : isMultiCountryPlanner ? (
          <MultiCountryPlannerPage onNavigate={navigate} />
        ) : isBankStatementGuide ? (
          <BankStatementGuidePage
            onNavigate={navigate}
            initialToolMode={isSchengenBankCalculator ? 'schengen' : 'default'}
          />
        ) : isTravelInsuranceCompare ? (
          <TravelInsuranceComparePage onNavigate={navigate} />
        ) : isEsim249 ? (
          <Esim249Page onNavigate={navigate} />
        ) : isForexCardCompare ? (
          <ForexCardComparePage onNavigate={navigate} />
        ) : isSponsorshipFinder ? (
          <SponsorshipFinderPage onNavigate={navigate} />
        ) : isWorkPermitGuide ? (
          <WorkPermitGuidePage onNavigate={navigate} />
        ) : isStudentVisaUniversity ? (
          <StudentVisaUniversityPage onNavigate={navigate} />
        ) : isPassportSevaGuide ? (
          <PassportSevaGuidePage onNavigate={navigate} />
        ) : isOciPioGuide ? (
          <OciPioGuidePage onNavigate={navigate} />
        ) : isScholarshipFinder ? (
          <ScholarshipFinderPage onNavigate={navigate} />
        ) : isImmigrationHub ? (
          <GlobalImmigrationHubPage navigate={navigate} uiLang={uiLang} locationSearch={routeSearch} />
        ) : immigrationDetailMatch ? (
          <CountryImmigrationDetailPage
            countryCode={immigrationDetailMatch[1]}
            navigate={navigate}
            uiLang={uiLang}
            locationSearch={routeSearch}
            initialCategory={immigrationDetailMatch[2]}
          />
        ) : isCountryDirectory ? (
          <CountryDirectoryPage navigate={navigate} />
        ) : countrySlugMatch ? (
          <CountryImmigrationDetailPage
            countryCode={countrySlugMatch.country.code}
            navigate={navigate}
            uiLang={uiLang}
            locationSearch={routeSearch}
            initialCategory={countrySlugMatch.categoryKey}
            canonicalBasePath={`/country/${countrySlugMatch.country.canonicalSlug}`}
          />
        ) : isAtlysVsVisaApply ? (
          <AtlysVsVisaApplyPage onNavigate={navigate} />
        ) : isGoldenVisa ? (
          <GoldenVisaPage onNavigate={navigate} />
        ) : corridorRouteMatch ? (
          <CorridorRoutePage slug={corridorRouteMatch[1]} navigate={navigate} />
        ) : matchedProgrammaticHub ? (
          <PassportPowerHubPage hub={matchedProgrammaticHub} navigate={navigate} />
        ) : isRoutes ? (
          <RoutesPage onNavigate={navigate} />
        ) : isAbout ? (
          <AboutView navigate={navigate} />
        ) : isFlights ? (
          <FlightsPage onNavigate={navigate} />
        ) : isBlogs ? (
          <BlogsPage navigate={navigate} />
        ) : interviewMatch ? (
          <InterviewPrepFull countryCode={interviewMatch[1]} onNavigate={navigate} />
        ) : isAudit ? (
          isAdminAuthenticated ? (
            <AuditPage navigate={navigate} />
          ) : (
            <AdminLoginView
              isAuthenticated={isAdminAuthenticated}
              adminSessionChecked={adminSessionChecked}
              intendedPath="/audit"
              onLoginSuccess={(token, targetPath) => {
                setAdminToken(token);
                setIsAdminAuthenticated(true);
                setAdminSessionChecked(true);
                navigate(targetPath || '/audit');
              }}
              navigate={navigate}
            />
          )
        ) : isVerification ? (
          <VerificationView navigate={navigate} />
        ) : isCostCalculator ? (
          <CostCalculatorPage onNavigate={navigate} />
        ) : isFundsCalculator ? (
          <FundsCalculatorPage onNavigate={navigate} />
        ) : isTimelinePlanner ? (
          <TimelinePlannerPage onNavigate={navigate} />
        ) : isDocumentChecklist ? (
          <DocumentChecklistPage onNavigate={navigate} />
        ) : isStayCalculator ? (
          <StayCalculatorPage onNavigate={navigate} />
        ) : isReadinessChecker ? (
          <ReadinessCheckerPage onNavigate={navigate} />
        ) : isEligibilityChecker ? (
          <EligibilityCheckerPage onNavigate={navigate} />
        ) : isFamilyPlanner ? (
          <FamilyPlannerPage onNavigate={navigate} />
        ) : isVisaComparison ? (
          <VisaComparisonPage onNavigate={navigate} uiLang={uiLang} />
        ) : isSourceVerifier ? (
          <SourceVerifierPage onNavigate={navigate} uiLang={uiLang} />
        ) : isIntelligenceHub ? (
          <IntelligenceHubPage onNavigate={navigate} />
        ) : isContact ? (
          <ContactView navigate={navigate} />
        ) : isPrivacy ? (
          <PrivacyView navigate={navigate} />
        ) : isTerms ? (
          <TermsView navigate={navigate} />
        ) : isSitemap ? (
          <SitemapPage navigate={navigate} />
        ) : isLevel1Match ? (
          <VisaCategorySelectionView 
            match={isLevel1Match} 
            countries={countries} 
            navigate={navigate}
            uiLang={uiLang}
            onChangeLang={handleLanguageChange}
          />
        ) : isLevel2Match ? (
          <VisaCategoryListView 
            match={isLevel2Match} 
            countries={countries} 
            navigate={navigate}
            uiLang={uiLang}
            onChangeLang={handleLanguageChange}
          />
        ) : isLevel3Match ? (
          <ArticleView match={isLevel3Match} articles={articles} navigate={navigate} />
        ) : staticProgramRouteMatch ? (
          <CountryImmigrationDetailPage
            countryCode={staticProgramRouteMatch[1]}
            initialProgramId={staticProgramRouteMatch[2]}
            navigate={navigate}
            uiLang={uiLang}
            locationSearch={routeSearch}
          />
        ) : isCanonicalPathway ? (
          <CanonicalPathwayPage pathwayUrl={routePath} navigate={navigate} />
        ) : isBlogMatch ? (
          <BlogArticleView
            article={matchedBlogArticle}
            pathSlug={blogSlugMatch ? blogSlugMatch[1] : cleanPathSlug}
            articles={articles}
            countries={countries}
            navigate={navigate}
          />
        ) : isHome ? (
          <HomeView 
            countries={deduplicateCountries(countries)} 
            detectedCountry={detectedCountry}
            selectedOrigin={selectedOrigin}
            setSelectedOrigin={setSelectedOrigin}
            articles={articles}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            navigate={navigate}
            forceUpdate={forceUpdate}
            uiLang={uiLang}
          />
        ) : (
          <NotFoundPage requestedPath={routePath} navigate={navigate} />
        )}
        </React.Suspense>
      </main>

      {/* Phase 4 Tool 2: Floating 249-Country Visa Assistant Chatbot */}
      <React.Suspense fallback={null}>
        <VisaChatbot onNavigate={navigate} />
      </React.Suspense>

      {/* Google AdSense Banner (strictly suppressed on trust/legal/verification/admin routes) */}
      {!isAdFreeTrustRoute(routePath) && (
        <AdSenseBanner placement="footer" currentPath={routePath} />
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white">
              <Globe className="w-5 h-5 text-blue-400" />
              <span className="font-bold text-lg">VisaApply.org</span>
            </div>
            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              VisaApply.org is an independent global visa information portal providing verified requirements, documentation checklists, and step-by-step application guidance across 249 countries and territories worldwide.
            </p>
            <p className="text-xs text-slate-300">
              Disclaimer: We are not affiliated with VFS Global, IRCC, USCIS, UKVI, or any government embassy. Official applications must be submitted through official government portals.
            </p>
            <p className="text-xs text-slate-400" data-footer-affiliate-disclosure="true">
              Affiliate Disclosure: Some travel comparison links (flights, hotels, travel insurance, eSIM, and forex cards via partners such as Travelpayouts, Aviasales, and Booking.com) are affiliate links. VisaApply.org may earn a commission at no extra cost to you.
            </p>
            <div className="pt-2 text-xs text-slate-200 font-medium flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-300" />
              <span>Contact Us: </span>
              <a dir="ltr" href="mailto:contact@visaapply.org" className="text-blue-300 font-bold underline underline-offset-2 hover:text-white">contact@visaapply.org</a>
            </div>
          </div>
          <div>
            <h2 className="text-white font-semibold mb-3 text-sm tracking-wide">Quick Links &amp; Tools</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="/country"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/country');
                    }
                  }}
                  className="text-emerald-300 hover:text-emerald-200 font-bold transition-colors inline-flex items-center gap-1.5"
                >
                  <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>All 249 Countries Directory</span>
                </a>
              </li>
              <li><button onClick={() => navigate('/immigration')} className="text-amber-300 hover:text-amber-200 font-bold transition-colors cursor-pointer">🌐 Global Immigration Hub (249 Countries)</button></li>
              <li><button onClick={() => navigate('/about')} className="hover:text-white transition-colors cursor-pointer">About Us & Editorial Policy</button></li>
              <li><button onClick={() => navigate('/about')} className="text-emerald-300 hover:text-emerald-200 font-semibold transition-colors cursor-pointer">🔗 Free Visa Widget (Backlink)</button></li>
              <li><button onClick={() => navigate('/golden-visa')} className="text-yellow-300 hover:text-yellow-200 font-semibold transition-colors cursor-pointer">👑 Golden Visa (2026 Guide)</button></li>
              <li><button onClick={() => navigate('/flights')} className="hover:text-white transition-colors cursor-pointer">✈ Cheap Flights (249 Countries)</button></li>
              <li><button onClick={() => navigate('/blogs')} className="hover:text-white transition-colors cursor-pointer">Visa Blogs & Consular Guides</button></li>
              <li><button onClick={() => navigate('/interview-prep/us')} className="hover:text-white transition-colors cursor-pointer">Consular Interview Prep</button></li>
              <li><button onClick={() => navigate('/contact')} className="hover:text-white transition-colors cursor-pointer">Contact Us</button></li>
              <li><button onClick={() => navigate('/privacy')} className="hover:text-white transition-colors cursor-pointer">Privacy Policy & AdSense</button></li>
              <li><button onClick={() => navigate('/terms')} className="hover:text-white transition-colors cursor-pointer">Terms & Conditions</button></li>
              <li><button onClick={() => navigate('/sitemap')} className="hover:text-blue-200 font-semibold text-blue-300 transition-colors cursor-pointer">HTML Sitemap Directory</button></li>
            </ul>
          </div>
          <div>
            <h2 className="text-white font-semibold mb-3 text-sm tracking-wide">Free Services &amp; Tools</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => navigate('/scholarship-finder')} className="text-amber-300 hover:text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>🏆</span>
                  <span>Scholarship Finder (100% Free)</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/work-permit-guide')} className="text-emerald-300 hover:text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>🛠️</span>
                  <span>Work Permit Guide</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/student-visa-university')} className="text-cyan-300 hover:text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>🎓</span>
                  <span>Student Visa + University Finder</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/passport-seva-guide')} className="text-amber-300 hover:text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>📘</span>
                  <span>Passport Seva Guide (India)</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/oci-pio-guide')} className="text-emerald-300 hover:text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>🇮🇳</span>
                  <span>OCI / PIO Card Guide for NRI</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/sponsorship-finder')} className="text-emerald-300 hover:text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>💼</span>
                  <span>Visa Sponsorship Finder</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/multi-country-planner')} className="text-amber-300 hover:text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>🧭</span>
                  <span>Multi-Country Trip Planner</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/visa-map')} className="text-emerald-300 hover:text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>🗺️</span>
                  <span>Global Visa Map (249 Passports)</span>
                </button>
              </li>
              <li>
                <a
                  href="/schengen-visa-checklist-2026"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/schengen-visa-checklist-2026');
                    }
                  }}
                  className="text-blue-200 hover:text-white font-semibold transition-colors inline-flex items-center gap-1.5"
                >
                  <span>🇪🇺</span>
                  <span>Schengen Visa Checklist (2026)</span>
                </a>
              </li>
              <li>
                <a
                  href="/passport/indian-passport-visa-free-countries-2026"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/passport/indian-passport-visa-free-countries-2026');
                    }
                  }}
                  className="text-amber-200 hover:text-white font-semibold transition-colors inline-flex items-center gap-1.5"
                >
                  <span>🛂</span>
                  <span>Indian Passport Visa-Free Hubs</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/schengen-bank-statement-calculator"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/tools/schengen-bank-statement-calculator');
                    }
                  }}
                  className="text-emerald-300 hover:text-white font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>🏦</span>
                  <span>Schengen Bank Statement Calculator</span>
                </a>
              </li>
              <li>
                <button onClick={() => navigate('/travel-insurance-compare')} className="text-rose-300 hover:text-white font-semibold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>🛡️</span>
                  <span>Travel Insurance Compare</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/esim-249')} className="text-cyan-300 hover:text-white font-semibold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>📶</span>
                  <span>eSIM for 249 Countries</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/forex-card-compare')} className="text-amber-300 hover:text-white font-semibold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>💳</span>
                  <span>Forex Card Compare</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/dummy-ticket')} className="text-amber-300 hover:text-white font-semibold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>✈️</span>
                  <span>Dummy Ticket (Reservation)</span>
                </button>
              </li>
              <li>
                <a
                  href="/tools/visa-form-autofill"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/tools/visa-form-autofill');
                    }
                  }}
                  className="text-emerald-300 hover:text-white font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>📝</span>
                  <span>Smart Visa Form Auto-Fill</span>
                </a>
              </li>
              <li>
                <a
                  href="/pet-travel"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/pet-travel');
                    }
                  }}
                  className="text-blue-200 hover:text-white font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>🐾</span>
                  <span>Pet Travel &amp; RNATT Hub</span>
                </a>
              </li>
              <li>
                <a
                  href="/2027-pr-work-permit-intakes"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/2027-pr-work-permit-intakes');
                    }
                  }}
                  className="text-blue-200 hover:text-white font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>📅</span>
                  <span>2027 PR &amp; Work Permit Intakes</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/schengen-calculator"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/tools/schengen-calculator');
                    }
                  }}
                  className="text-blue-200 hover:text-white font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>🧮</span>
                  <span>Schengen 90/180 Calculator</span>
                </a>
              </li>
              <li>
                <a
                  href="/customs-duty-guide"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/customs-duty-guide');
                    }
                  }}
                  className="text-blue-200 hover:text-white font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>🛃</span>
                  <span>Customs &amp; Duty-Free Guide</span>
                </a>
              </li>
              <li>
                <a
                  href="/international-driving-permit"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/international-driving-permit');
                    }
                  }}
                  className="text-blue-200 hover:text-white font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>🚗</span>
                  <span>International Driving Permit</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/visa-cover-letter-generator"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/tools/visa-cover-letter-generator');
                    }
                  }}
                  className="text-emerald-300 hover:text-white font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>📄</span>
                  <span>Visa Cover Letter Generator</span>
                </a>
              </li>
              <li>
                <button onClick={() => navigate('/embassy-slot-alert')} className="text-yellow-300 hover:text-white font-semibold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>🔔</span>
                  <span>Embassy Slot Alert</span>
                </button>
              </li>
              <li>
                <a
                  href="/tools/visa-photo-resizer-300-dpi"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      navigate('/tools/visa-photo-resizer-300-dpi');
                    }
                  }}
                  className="text-blue-300 hover:text-white font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>📷</span>
                  <span>Visa Photo Resizer (300 DPI)</span>
                </a>
              </li>
              <li>
                <button onClick={() => navigate('/visa-rejection-appeal')} className="text-rose-300 hover:text-white font-semibold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>⚖️</span>
                  <span>Visa Rejection Appeal Guide</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/sop-generator')} className="text-cyan-300 hover:text-white font-semibold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>🎓</span>
                  <span>Free SOP Generator (Student)</span>
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/visa-tracking')} className="text-emerald-200 hover:text-white font-semibold transition-colors cursor-pointer flex items-center gap-1.5">
                  <span>🔍</span>
                  <span>Track Visa Status</span>
                </button>
              </li>
              <li className="pt-2 border-t border-slate-800">
                <button 
                  onClick={() => navigate('/atlys-vs-visaapply')} 
                  className="text-amber-200 hover:text-white font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <span>⚖️</span>
                  <span>Atlys vs VisaApply</span>
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="text-white font-semibold mb-3 text-sm tracking-wide">Official Contact &amp; Info</h2>
            <ul className="space-y-2 text-sm">
              <li><a dir="ltr" href="mailto:contact@visaapply.org" className="text-blue-300 font-semibold underline underline-offset-2 hover:text-white">contact@visaapply.org</a></li>
              <li className="text-xs text-slate-300">Official Pathway &amp; Visa Reference Guides across 249 Destination Countries</li>
              <li className="text-xs text-slate-300">AdSense Publisher: pub-9048615701580913</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-slate-800 text-xs text-slate-300 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-slate-400">© {new Date().getFullYear()} VisaApply.org. All rights reserved. Official Pathway &amp; Visa Reference Guides across 249 Destination Countries.</p>
          <div className="flex items-center gap-2 flex-wrap" style={{ fontSize: '11px', color: '#9ca3af' }}>
            <span>© {new Date().getFullYear()} VisaApply.org</span>
            <span>•</span>
            <button
              onClick={() => navigate('/privacy')}
              style={{ fontSize: '11px', color: '#9ca3af' }}
              className="hover:text-slate-200 transition-colors cursor-pointer bg-transparent border-0 p-0 font-normal"
            >
              Privacy
            </button>
            <span>•</span>
            <button
              onClick={() => navigate('/terms')}
              style={{ fontSize: '11px', color: '#9ca3af' }}
              className="hover:text-slate-200 transition-colors cursor-pointer bg-transparent border-0 p-0 font-normal"
            >
              Terms
            </button>
            <span>•</span>
            <button
              onClick={() => navigate('/admin/login')}
              style={{ fontSize: '11px', color: '#9ca3af' }}
              className="hover:text-slate-200 transition-colors cursor-pointer bg-transparent border-0 p-0 font-normal"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ----------------------------------------------------
// Helper Function: Deduplicate Countries by Code (Map/Set)
// Ensures top 12 popular destinations appear first in screenshot order
// ----------------------------------------------------
const PRIORITY_COUNTRY_ORDER = [
  "US", "CA", "GB", "AU", "AE", "DE", "SG", "TH", "SC", "JP", "IN", "FR"
];

export function deduplicateCountries(countryList: Country[]): Country[] {
  const countryMap = new Map<string, Country>();
  const combined = [...FALLBACK_COUNTRIES, ...(countryList || [])];
  for (const country of combined) {
    if (!country || !country.code) continue;
    const rawCode = country.code.trim().toUpperCase();
    const normalizedCode = (rawCode === "EU" || rawCode === "SCH" || rawCode === "SCHENGEN") ? "SC" : (rawCode === "UK" ? "GB" : rawCode);
    if (!countryMap.has(normalizedCode)) {
      countryMap.set(normalizedCode, {
        ...country,
        code: normalizedCode,
        name: getCountryFullName(normalizedCode),
        flag: getCountryFlag(normalizedCode)
      });
    }
  }
  const allUnique = Array.from(countryMap.values());
  return allUnique.sort((a, b) => {
    const idxA = PRIORITY_COUNTRY_ORDER.indexOf(a.code);
    const idxB = PRIORITY_COUNTRY_ORDER.indexOf(b.code);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.name.localeCompare(b.name);
  });
}



// ----------------------------------------------------
// Home View Component
// ----------------------------------------------------
function HomeView({ countries, detectedCountry, selectedOrigin, setSelectedOrigin, articles, searchQuery, setSearchQuery, navigate, forceUpdate, uiLang = 'en' }: any) {
  const [targetSearch, setTargetSearch] = useState('');
  const [heroDestCode, setHeroDestCode] = useState<string>('US');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeContinent, setActiveContinent] = useState<string>('all');
  const [visaTypeFilter, setVisaTypeFilter] = useState<string>('All Visa Types');
  const [sortBy, setSortBy] = useState<string>('Sort by Visa Count (High to Low)');
  const [compareCodes, setCompareCodes] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState<boolean>(false);
  const [showAllCards, setShowAllCards] = useState<boolean>(false);

  useEffect(() => {
    if (showAllCards) return;
    const onScroll = () => {
      if (window.scrollY > 450) {
        setShowAllCards(true);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [showAllCards]);

  const toggleCompareCountry = (code: string) => {
    const norm = code.toLowerCase();
    setCompareCodes((prev) => {
      if (prev.includes(norm)) {
        const next = prev.filter((c) => c !== norm);
        if (next.length === 0) setShowComparison(false);
        return next;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), norm];
      }
      return [...prev, norm];
    });
  };

  const dynamicCountries = useMemo(() => {
    const dbList = getAllCountriesFromDB();
    if (dbList.length > 0) return dbList;
    return countries;
  }, [forceUpdate, countries]);

  const uniqueCountries = deduplicateCountries(dynamicCountries);

  const activeOriginCode = (selectedOrigin?.code || 'IN').toLowerCase();

  // Advanced match helper across 9 metadata fields + reason badge
  const getCountrySearchMatch = (c: Country, rawQuery: string): { matched: boolean; reason: string } => {
    const q = (rawQuery || '').trim().toLowerCase();
    if (!q) return { matched: true, reason: '' };

    const fullName = getCountryFullName(c.code);
    const meta = getCountryMeta(c.code);
    const contKey = getContinentForCountry(c.code);
    const contLabel = CONTINENT_MAP_249[contKey]?.label || contKey;
    const isSchengen = CONTINENT_MAP_249.europe?.subregions?.schengen?.includes(c.code.toLowerCase());

    if (fullName.toLowerCase().includes(q) || c.code.toLowerCase() === q) {
      const cnt = getVisaCount(activeOriginCode, c.code);
      const cIso = c.code.toLowerCase();
      const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[cIso];
      const badgeInfo = cnt > 0
        ? `${cnt} Visas`
        : portal?.officialDomain
          ? portal.officialDomain
          : CANONICAL_ACTIVE_COUNTRY_SET.has(cIso)
            ? 'Official Portal Verified'
            : 'Territory Guide';
      return { matched: true, reason: `${meta.capital} • ${badgeInfo}` };
    }
    if (meta.capital.toLowerCase().includes(q)) {
      return { matched: true, reason: `Capital: ${meta.capital}` };
    }
    if (q.includes('schengen') && isSchengen) {
      return { matched: true, reason: 'Schengen Area Member' };
    }
    if (meta.language.toLowerCase().includes(q)) {
      return { matched: true, reason: `Language: ${meta.language}` };
    }
    if (meta.currency.toLowerCase().includes(q) || meta.currencySymbol.toLowerCase().includes(q)) {
      return { matched: true, reason: `Currency: ${meta.currency} (${meta.currencySymbol})` };
    }
    if (contLabel.toLowerCase().includes(q) || contKey.toLowerCase().includes(q)) {
      return { matched: true, reason: `Continent: ${contLabel}` };
    }
    if (meta.bestTime.toLowerCase().includes(q)) {
      return { matched: true, reason: `Best Time: ${meta.bestTime}` };
    }
    if (meta.topJobs.toLowerCase().includes(q)) {
      return { matched: true, reason: `Top Jobs: ${meta.topJobs}` };
    }
    if (meta.topUnis.toLowerCase().includes(q)) {
      return { matched: true, reason: `Universities: ${meta.topUnis}` };
    }
    return { matched: false, reason: '' };
  };

  const searchSuggestions = useMemo(() => {
    const q = targetSearch.trim();
    if (!q) return [];
    const matches: { country: Country; reason: string }[] = [];
    for (const c of uniqueCountries) {
      const m = getCountrySearchMatch(c, q);
      if (m.matched) {
        matches.push({ country: c, reason: m.reason });
        if (matches.length >= 12) break;
      }
    }
    return matches;
  }, [uniqueCountries, targetSearch, activeOriginCode]);

  const filteredCountries = useMemo(() => {
    const list = uniqueCountries.filter((c: Country) => {
      const searchMatch = getCountrySearchMatch(c, targetSearch).matched;
      if (!searchMatch) return false;

      const matchesContinent = isCountryInContinent(c.code, activeContinent);
      if (!matchesContinent) return false;

      const isSchengen = CONTINENT_MAP_249.europe?.subregions?.schengen?.includes(c.code.toLowerCase());
      const verifiedOverride = getCanonicalBilateralRouteOverride(activeOriginCode, c.code);
      const entryTypeLower = (verifiedOverride?.entryType || '').toLowerCase();

      // Visa Type Smart Filter (uses only verified Schengen membership & verified bilateral overrides)
      if (
        visaTypeFilter === 'e-Visa Only' &&
        !entryTypeLower.includes('evisa') &&
        !entryTypeLower.includes('e-visa') &&
        !entryTypeLower.includes('e-voa')
      ) {
        return false;
      }
      if (visaTypeFilter === 'Visa Free' && !entryTypeLower.includes('free')) {
        return false;
      }
      if (visaTypeFilter === 'VOA' && !entryTypeLower.includes('voa') && !entryTypeLower.includes('arrival')) {
        return false;
      }
      if (visaTypeFilter === 'Schengen' && !isSchengen) {
        return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'Sort by Visa Count (High to Low)') {
      sorted.sort((a, b) => getVisaCount(activeOriginCode, b.code) - getVisaCount(activeOriginCode, a.code));
    } else if (sortBy === 'Sort by Name A-Z') {
      sorted.sort((a, b) => getCountryFullName(a.code).localeCompare(getCountryFullName(b.code)));
    }
    return sorted;
  }, [uniqueCountries, targetSearch, activeContinent, visaTypeFilter, sortBy, activeOriginCode]);

  const ui = getUIString(uiLang);

  const continentTabs = useMemo(() => [
    { key: 'all', label: ui.continentAll, icon: '🌍', count: uniqueCountries.length },
    { key: 'europe', label: ui.continentEurope, icon: '🇪🇺', count: uniqueCountries.filter((c: Country) => isCountryInContinent(c.code, 'europe')).length },
    { key: 'asia', label: ui.continentAsia, icon: '🌏', count: uniqueCountries.filter((c: Country) => isCountryInContinent(c.code, 'asia')).length },
    { key: 'middle_east', label: ui.continentMiddleEast, icon: '🕌', count: uniqueCountries.filter((c: Country) => isCountryInContinent(c.code, 'middle_east')).length },
    { key: 'africa', label: ui.continentAfrica, icon: '🌍', count: uniqueCountries.filter((c: Country) => isCountryInContinent(c.code, 'africa')).length },
    { key: 'north_america', label: ui.continentNorthAmerica, icon: '🌎', count: uniqueCountries.filter((c: Country) => isCountryInContinent(c.code, 'north_america')).length },
    { key: 'south_america', label: ui.continentSouthAmerica, icon: '🌎', count: uniqueCountries.filter((c: Country) => isCountryInContinent(c.code, 'south_america')).length },
    { key: 'oceania', label: ui.continentOceania, icon: '🌊', count: uniqueCountries.filter((c: Country) => isCountryInContinent(c.code, 'oceania')).length }
  ], [uniqueCountries, ui]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).getContinent = getContinentForCountry;
      (window as any).CONTINENT_MAP = CONTINENT_MAP_249;
      (window as any).filterCountries = (val: string) => setTargetSearch(val);
    }
  }, [uniqueCountries]);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#0B3D91] to-[#072a68] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 px-3 py-1.5 rounded-full text-xs text-blue-200">
            <Globe className="w-3.5 h-3.5" />
            <span>Global Visa Intelligence • 61,752 Any-to-Any Routes • 15 UI Languages</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white balance">
            {getUIString(uiLang).heroTitle}
          </h1>
          <aside
            aria-label="Quick Answer"
            data-homepage-quick-answer="true"
            className="max-w-3xl mx-auto text-left bg-white/10 border border-blue-200/35 backdrop-blur-sm rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 text-sm sm:text-[15px] text-blue-50 leading-relaxed shadow-sm"
          >
            <p className="m-0">{HOMEPAGE_QUICK_ANSWER_TEXT}</p>
          </aside>
          <div className="max-w-2xl mx-auto flex flex-col items-center gap-1.5">
            <p className="text-blue-100 text-base sm:text-lg font-normal leading-relaxed">
              Select your origin passport/country and destination across all 249 countries.
            </p>
            <span className="inline-block text-xs sm:text-sm font-medium text-emerald-200 bg-blue-500/20 border border-blue-400/30 px-3 py-0.5 rounded-full whitespace-nowrap">
              (61,752 Any-to-Any bilateral visa routes)
            </span>
          </div>

          {/* 1. FROM / TO Search Bar */}
          <div className="max-w-4xl mx-auto bg-white p-3.5 rounded-2xl shadow-xl flex flex-col md:flex-row gap-3 items-center text-slate-900">
            {/* FROM Dropdown (249 Countries) */}
            <div className="w-full md:flex-1 flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 rounded-xl text-slate-800 text-sm font-medium border border-slate-200">
              <span className="text-[11px] font-extrabold text-slate-700 uppercase shrink-0">
                {getUIString(uiLang).fromPassport}:
              </span>
              <select
                aria-label="Origin Country"
                value={selectedOrigin?.code || 'IN'}
                onChange={(e) => {
                  const found = uniqueCountries.find((c: Country) => c.code === e.target.value);
                  if (found) setSelectedOrigin(found);
                }}
                className="w-full bg-transparent font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] rounded cursor-pointer truncate"
              >
                {uniqueCountries.map((c: Country) => (
                  <option key={c.code} value={c.code}>
                    {getCountryFlag(c.code)} {getLocalizedCountryName(c.code, uiLang, getCountryFullName(c.code))} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Swap ⇄ Button */}
            <button
              type="button"
              onClick={() => {
                const currentOriginCode = selectedOrigin?.code || 'IN';
                const currentDestCode = heroDestCode || 'US';
                const newOrigin = uniqueCountries.find((c: Country) => c.code === currentDestCode) || {
                  code: currentDestCode,
                  name: getCountryFullName(currentDestCode),
                  flag: getCountryFlag(currentDestCode)
                };
                setSelectedOrigin(newOrigin);
                setHeroDestCode(currentOriginCode);
              }}
              title={ui.swapRoute}
              className="px-3.5 py-2.5 bg-blue-50 hover:bg-blue-100 text-[#0B3D91] border border-blue-200 rounded-xl font-extrabold text-sm cursor-pointer transition-colors shrink-0"
            >
              {ui.swapRoute}
            </button>

            {/* TO Dropdown (249 Countries) */}
            <div className="w-full md:flex-1 flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 rounded-xl text-slate-800 text-sm font-medium border border-slate-200">
              <span className="text-[11px] font-extrabold text-slate-700 uppercase shrink-0">
                {ui.toDestination}:
              </span>
              <select
                aria-label="Destination Country"
                value={heroDestCode}
                onChange={(e) => setHeroDestCode(e.target.value)}
                className="w-full bg-transparent font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] rounded cursor-pointer truncate"
              >
                {uniqueCountries.map((c: Country) => {
                  const cnt = getVisaCount(selectedOrigin?.code || 'IN', c.code);
                  const cIso = c.code.toLowerCase();
                  const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[cIso];
                  const statusLabel = cnt > 0
                    ? `${cnt} ${ui.visas}`
                    : portal?.officialDomain
                      ? `${portal.officialDomain} Verified`
                      : CANONICAL_ACTIVE_COUNTRY_SET.has(cIso)
                        ? 'Official Portal Verified'
                        : 'Territory Status';
                  return (
                    <option key={c.code} value={c.code}>
                      {getCountryFlag(c.code)} {getLocalizedCountryName(c.code, uiLang, getCountryFullName(c.code))} ({statusLabel})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Explore Route CTA */}
            <button
              type="button"
              onClick={() => {
                const f = (selectedOrigin?.code || 'IN').toLowerCase();
                const t = (heroDestCode || 'US').toLowerCase();
                navigate(`/${f}-to-${t}`);
              }}
              className="w-full md:w-auto px-6 py-3 bg-[#047857] hover:bg-[#065f46] text-white font-black text-sm rounded-xl shadow-md cursor-pointer transition-colors shrink-0"
            >
              {ui.viewRequirements} ({(() => { const cnt = getVisaCount(selectedOrigin?.code || 'IN', heroDestCode); return cnt > 0 ? cnt : 'Guide'; })()})
            </button>
          </div>

          {/* 2. FREE Tools Section (Just below search bar, above Eligibility) */}
          <TopFreeToolsStrip onNavigate={navigate} theme="dark" className="pt-2" />
        </div>
      </section>

      {/* Main Homepage Sections */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Trending Visa Guides & Tools (2026) — High-Intent Canonical Internal Links */}
        <section
          aria-labelledby="homepage-trending-guides-heading"
          data-homepage-trending="true"
          className="mb-8 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <h2 id="homepage-trending-guides-heading" className="text-lg sm:text-xl font-extrabold text-slate-900">
              {HOMEPAGE_TRENDING_HEADING}
            </h2>
            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
              Direct Canonical Guides &amp; Free Tools
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {HOMEPAGE_TRENDING_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate(item.href);
                  }
                }}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-[#0B3D91] hover:shadow-sm transition-all flex items-center justify-between gap-2 group"
              >
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-wide text-[#0B3D91]">
                    {item.tag}
                  </span>
                  <span className="block text-xs sm:text-[13px] font-bold text-slate-900 group-hover:text-[#0B3D91] truncate">
                    {item.label}
                  </span>
                </span>
                <span aria-hidden="true" className="text-xs font-bold text-[#0B3D91] shrink-0">→</span>
              </a>
            ))}
          </div>
        </section>

        {/* Top 20 Most Searched Visa Corridors (2026) — Static <a href="/routes/[slug]"> Hub */}
        <section
          aria-labelledby="top-20-corridors-heading"
          className="mb-10 bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide">
                High-Intent Bilateral Routes • Official Portal Guides
              </span>
              <h2 id="top-20-corridors-heading" className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
                Top 20 Most Searched Visa Corridors (2026)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Direct 2026 visa snapshots covering official government portals, fees, processing windows, proof of funds, validity, and stay limits.
              </p>
            </div>
            <a
              href="/routes"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate('/routes');
                }
              }}
              className="text-xs font-extrabold text-[#0B3D91] hover:underline shrink-0"
            >
              Browse All 61,752 Routes →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {TOP_CORRIDORS_20.map((corridor) => (
              <a
                key={corridor.slug}
                href={`/routes/${corridor.slug}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate(`/routes/${corridor.slug}`);
                  }
                }}
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-[#0B3D91] hover:shadow-md transition-all flex flex-col justify-between gap-2 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-sm text-slate-900 group-hover:text-[#0B3D91] flex items-center gap-1.5 min-w-0 truncate">
                    <span aria-hidden="true">{corridor.fromFlag}</span>
                    <span>&rarr;</span>
                    <span aria-hidden="true">{corridor.toFlag}</span>
                    <span className="truncate">{corridor.shortLabel}</span>
                  </span>
                  <span className="text-xs font-bold text-[#0B3D91] shrink-0">→</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-600 truncate">
                  {corridor.officialDomain} &bull; {corridor.rpmTag}
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Trending Tier-1 Official Visa Portals (Direct Crawlable HTML Hubs) */}
        <section aria-labelledby="trending-tier1-visa-hubs-heading" className="mb-10 bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-blue-50 text-[#0B3D91] border border-blue-200 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide">
                Verified Sovereign Portals • Direct Access
              </span>
              <h2 id="trending-tier1-visa-hubs-heading" className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
                Trending Tier-1 Official Visa Hubs (2026)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Jump directly to verified official immigration portals, typical processing windows, and all 6 visa categories for the world&apos;s highest-demand destinations.
              </p>
            </div>
            <a
              href="/immigration"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navigate('/immigration');
                }
              }}
              className="text-xs font-extrabold text-[#0B3D91] hover:underline shrink-0"
            >
              Browse All 249 Countries &amp; Territories →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {TRENDING_TIER1_HUB_CODES.map((code) => {
              const displayName = getCountryDisplayName(code);
              const flag = getCountryFlag(code);
              const authorityNote = TRENDING_HUB_DISPLAY_NOTES[code] || CANONICAL_ACTIVE_COUNTRY_PORTALS[code]?.authorityName || 'Official Portal';
              const typicalWindow = getCountryCardProcessingWindow((selectedOrigin?.code || 'IN').toLowerCase(), code);
              return (
                <div
                  key={code}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-[#0B3D91] hover:shadow-md transition-all p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <a
                    href={`/immigration/${code}`}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                        e.preventDefault();
                        navigate(`/immigration/${code}`);
                      }
                    }}
                    className="flex items-start justify-between gap-2 group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl shrink-0" aria-hidden="true">{flag}</span>
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm text-slate-900 group-hover:text-[#0B3D91] truncate">
                          {displayName}
                        </div>
                        <div className="text-[11px] text-slate-600 truncate">{authorityNote}</div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0B3D91] shrink-0">→</span>
                  </a>
                  <div className="text-[10px] font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 truncate">
                    ⏱ {typicalWindow}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-200/80 text-[11px]">
                    {[
                      { slug: 'work', label: 'Work' },
                      { slug: 'student', label: 'Student' },
                      { slug: 'tourist', label: 'Tourist' },
                      { slug: 'pr', label: 'PR' },
                    ].map((cat) => (
                      <a
                        key={cat.slug}
                        href={`/immigration/${code}/${cat.slug}`}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                            e.preventDefault();
                            navigate(`/immigration/${code}/${cat.slug}`);
                          }
                        }}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 hover:border-[#0B3D91] hover:text-[#0B3D91] font-semibold"
                      >
                        {cat.label}
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2026 Passport Power Hubs & Free Biometric / Document Tools */}
        <section
          aria-labelledby="passport-power-hubs-heading"
          className="mb-10 bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-800 border border-indigo-200 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide">
                23 Programmatic Passport Hubs &bull; Zero Login Required
              </span>
              <h2 id="passport-power-hubs-heading" className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
                2026 Passport Power, eVisa &amp; Schengen Hubs
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Filter all 242 active countries by passport visa-free access, Indian eVisa &amp; Visa on Arrival eligibility, or launch free consular tools.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-extrabold">
              <a
                href="/tools/visa-form-autofill"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/tools/visa-form-autofill');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-900 border border-indigo-200 hover:bg-indigo-100"
              >
                Smart Form Auto-Fill
              </a>
              <a
                href="/tools/visa-cover-letter-generator"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/tools/visa-cover-letter-generator');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
              >
                Cover Letter Generator
              </a>
              <a
                href="/tools/visa-photo-resizer-300-dpi"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/tools/visa-photo-resizer-300-dpi');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#0B3D91] border border-blue-200 hover:bg-blue-100"
              >
                300 DPI Photo Resizer
              </a>
              <a
                href="/tools/schengen-bank-statement-calculator"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/tools/schengen-bank-statement-calculator');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100"
              >
                Schengen Bank Calculator
              </a>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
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
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-[#0B3D91] transition-all flex items-center justify-between gap-2 text-xs font-bold text-slate-800 hover:text-[#0B3D91]"
              >
                <span className="flex items-center gap-2 min-w-0 truncate">
                  <span aria-hidden="true">{hub.passportFlag}</span>
                  <span className="truncate">{hub.shortLabel}</span>
                </span>
                <span className="shrink-0">→</span>
              </a>
            ))}
          </div>
        </section>

        {/* Prominent Global Immigration & Residency Hub Section */}
        <GlobalImmigrationPromoSection onNavigate={navigate} className="mb-10" />

        {/* 3. Check Your Visa Eligibility - 30 Sec (Move BELOW FREE Tools) */}
        <React.Suspense fallback={<div className="h-44 rounded-2xl bg-slate-100 animate-pulse my-4" />}>
          <EligibilityChecker
            showDestinationPicker={true}
            defaultFromCode={selectedOrigin?.code || 'IN'}
            onNavigate={navigate}
            uiLang={uiLang}
          />
        </React.Suspense>



        {/* 5. Golden Visa Banner (MOVE HERE - Below Popular Routes, NOT at top) */}
        <div className="my-6 bg-gradient-to-r from-slate-900 via-[#0B2A5B] to-slate-900 border border-amber-400/40 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-left shadow-xl">
          <div className="flex items-center gap-3.5">
            <span className="text-3xl sm:text-4xl p-2.5 bg-yellow-400/20 rounded-2xl border border-yellow-300/30 shrink-0" aria-hidden="true">👑</span>
            <div>
              <div className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-2">
                <span>2026 Sovereign Residency by Investment</span>
                <span className="bg-amber-400 text-slate-950 text-[10px] px-2 py-0.5 rounded-full font-black">NEW</span>
              </div>
              <div className="text-base sm:text-lg font-black text-white mt-1">
                UAE, Portugal, Greece, Italy, EB-5 &amp; 18+ Global Golden Visas
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/golden-visa')}
            className="golden-visa-premium-btn px-5 py-2.5 text-xs sm:text-sm shrink-0 cursor-pointer"
            title="Explore 18+ Sovereign Golden Visa Programs"
          >
            <span aria-hidden="true">✨</span>
            <span>Golden Visa</span>
          </button>
        </div>

        {/* Phase 3 Tool 2: Side-by-Side Visa Comparison View */}
        {showComparison && compareCodes.length > 0 && (
          <div id="visa-comparison-section" className="scroll-mt-24">
            <React.Suspense fallback={<div className="h-40 rounded-2xl bg-slate-100 animate-pulse my-4" />}>
              <VisaComparison
                selectedCodes={compareCodes}
                onRemoveCountry={(code) => toggleCompareCountry(code)}
                onAddCountry={(code) => toggleCompareCountry(code)}
                onClose={() => setShowComparison(false)}
                onNavigate={navigate}
                fromCode={selectedOrigin?.code || 'IN'}
              />
            </React.Suspense>
          </div>
        )}

        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {ui.allDestinations}
          </h2>
          <p className="text-base sm:text-lg text-slate-600 mt-2 font-normal">
            {ui.allDestinationsSub}
          </p>
        </div>

        {/* Phase 2 Step 1: Advanced Search Bar + Live Suggestions Dropdown */}
        <div
          className={`w-full md:max-w-[800px] md:mx-auto mb-6 relative z-30 md:z-20 scroll-mt-24 max-md:sticky max-md:top-20 max-md:bg-slate-50/95 max-md:backdrop-blur-sm max-md:py-2.5 max-md:px-1 md:p-0 md:bg-transparent transition-all`}
        >
          <div className="w-full flex items-center bg-white border-2 border-[#e2e8f0] focus-within:border-[#3b82f6] rounded-2xl px-3.5 py-2.5 md:px-5 md:py-3 shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-colors">
            <span className="text-lg md:text-xl mr-2.5 md:mr-3 shrink-0 pointer-events-none">🔍</span>
            <div className="relative flex-1 min-w-0 flex items-center">
              <label htmlFor="country-search" className="sr-only">
                Search destination countries, visa types, processing times, or capitals
              </label>
              <input
                id="country-search"
                type="text"
                role="combobox"
                aria-expanded={showSuggestions && targetSearch.trim().length > 0 && searchSuggestions.length > 0}
                aria-controls="search-suggestions"
                aria-autocomplete="list"
                value={targetSearch}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setShowSuggestions(false);
                  }
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  setTargetSearch(val);
                  if (setSearchQuery) setSearchQuery(val);
                  setShowSuggestions(true);
                }}
                placeholder={ui.searchPlaceholder}
                className="w-full min-w-0 pr-9 border-none outline-none text-sm md:text-[15px] font-medium text-slate-900 bg-transparent truncate touch-manipulation"
              />
              {targetSearch.length > 0 && (
                <button
                  type="button"
                  aria-label="Clear search"
                  title="Clear search"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setTargetSearch('');
                    if (setSearchQuery) setSearchQuery('');
                    setShowSuggestions(false);
                    const inputEl = document.getElementById('country-search') as HTMLInputElement | null;
                    inputEl?.focus();
                  }}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors cursor-pointer touch-manipulation"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <span className="hidden md:inline-block ml-2 bg-[#f1f5f9] px-3 py-1.5 rounded-lg text-[11px] font-bold text-[#334155] shrink-0">
              249 COUNTRIES
            </span>
          </div>

          {/* Search Suggestions Dropdown */}
          <div
            id="search-suggestions"
            role="listbox"
            aria-label="Destination suggestions"
            className={`absolute top-full left-1 right-1 md:left-0 md:right-0 bg-white rounded-xl border border-[#e2e8f0] shadow-[0_12px_24px_rgba(0,0,0,0.1)] mt-2 max-h-[55vh] md:max-h-[300px] overflow-y-auto z-30 md:z-20 ${
              showSuggestions && targetSearch.trim().length > 0 && searchSuggestions.length > 0 ? 'block' : 'hidden'
            }`}
          >
            {searchSuggestions.map(({ country, reason }) => {
              const originCode = (selectedOrigin?.code || 'IN').toLowerCase();
              const destCode = country.code.toLowerCase();
              return (
                <button
                  key={country.code}
                  type="button"
                  role="option"
                  aria-selected={false}
                  onMouseDown={() => navigate(`/${originCode}-to-${destCode}`)}
                  className="w-full px-3.5 md:px-4 py-2.5 text-left hover:bg-blue-50/70 flex items-center justify-between gap-2 border-b border-slate-100 last:border-0 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
                    <span className="text-xl md:text-2xl shrink-0" aria-hidden="true">{getCountryFlag(country.code)}</span>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 truncate">
                        {getCountryFullName(country.code)}
                      </div>
                      <div className="text-xs text-slate-600 truncate">{reason}</div>
                    </div>
                  </div>
                  <span className="text-[11px] md:text-xs font-bold text-[#1d4ed8] bg-blue-50 px-2 md:px-2.5 py-1 rounded-lg shrink-0">
                    {(() => {
                      const cnt = getVisaCount(originCode, destCode);
                      if (cnt > 0) return `${cnt} Visas`;
                      const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[destCode];
                      if (portal?.officialDomain) return portal.officialDomain;
                      return CANONICAL_ACTIVE_COUNTRY_SET.has(destCode) ? 'Official Portal' : 'Territory Guide';
                    })()} ({originCode.toUpperCase()} → {destCode.toUpperCase()})
                  </span>
                </button>
              );
            })}
          </div>
          <p className="sr-only" aria-live="polite">
            Showing {filteredCountries.length} of {uniqueCountries.length} destinations
          </p>
        </div>

        {/* Phase 2 Step 2: Smart Filters & Sort Bar */}
        <div className="flex gap-2 flex-wrap mb-5 justify-center">
          <select
            id="filter-visa-type"
            aria-label="Filter by visa type"
            value={visaTypeFilter}
            onChange={(e) => setVisaTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-[10px] border border-[#e2e8f0] bg-white text-xs font-semibold text-slate-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <option>All Visa Types</option>
            <option>e-Visa Only</option>
            <option>Visa Free</option>
            <option>VOA</option>
            <option>Schengen</option>
          </select>

          <select
            id="sort-by"
            aria-label="Sort destinations"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-[10px] border border-[#1d4ed8] text-xs font-bold bg-[#eff6ff] text-[#1d4ed8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <option>Sort by Visa Count (High to Low)</option>
            <option>Sort by Name A-Z</option>
          </select>
        </div>

        {/* Continent Divide Filter Bar - Premium Design */}
        <div className="flex flex-wrap gap-2.5 justify-center p-5 bg-white rounded-2xl border border-[#e2e8f0] mb-6 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          {continentTabs.map((cont) => {
            const isActive = activeContinent === cont.key;
            return (
              <button
                key={cont.key}
                onClick={() => setActiveContinent(cont.key)}
                className={`px-[18px] py-2.5 rounded-[24px] border-2 text-[13px] font-bold cursor-pointer flex items-center gap-2 transition-all duration-200 ${
                  isActive
                    ? 'border-[#3b82f6] bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)]'
                    : 'border-[#f1f5f9] bg-white text-[#475569] hover:border-blue-200 hover:text-slate-900'
                }`}
              >
                <span className="text-base leading-none">{cont.icon}</span>
                <span>{cont.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-[10px] text-[11px] font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[#f1f5f9] text-[#475569]'
                  }`}
                >
                  {cont.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(showAllCards || targetSearch.trim().length > 0 || activeContinent !== 'all' || visaTypeFilter !== 'All Visa Types'
            ? filteredCountries
            : filteredCountries.slice(0, 36)
          ).map((country: Country) => {
            const originCode = (selectedOrigin?.code || 'IN').toLowerCase();
            const originName = getLocalizedCountryName(originCode, uiLang, getCountryFullName(originCode));
            const destCode = country.code.toLowerCase();
            const isSelf = originCode === destCode;
            const liveCount = getVisaCount(originCode, destCode);
            const procTime = getCountryCardProcessingWindow(originCode, destCode);
            const flagEmoji = getCountryFlag(country.code);
            const flagUrl = getCountryFlagUrl(country.code);
            const fullName = getLocalizedCountryName(country.code, uiLang, getCountryFullName(country.code));
            const meta = getCountryMeta(country.code);
            const liveLocal = getLiveLocalTime(meta.timeZone);

            return (
              <article
                key={country.code}
                className={`group bg-white border rounded-[20px] p-4 text-left w-full flex flex-col gap-3 transition-all duration-300 ${
                  isSelf
                    ? 'border-slate-200 opacity-60 bg-slate-50 shadow-none'
                    : 'border-[#e8edf3] shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)] hover:border-[#d0d7e3]'
                }`}
              >
                {/* Top Row - Flag + Name + Arrow (Primary Interactive Navigation) */}
                <button
                  type="button"
                  disabled={isSelf}
                  onClick={() => navigate(`/${originCode}-to-${destCode}`)}
                  className={`flex items-center justify-between gap-2 w-full text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] ${
                    isSelf ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-[52px] h-[52px] min-w-[52px] rounded-[14px] bg-gradient-to-br from-[#f0f7ff] to-[#e0eaff] flex items-center justify-center text-[28px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] shrink-0">
                      <img
                        src={flagUrl}
                        alt={`${fullName} flag`}
                        width={36}
                        height={24}
                        loading="lazy"
                        decoding="async"
                        className="w-9 h-6 object-cover rounded-sm shadow-2xs"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.style.display = 'none';
                          const fallbackEl = target.nextElementSibling as HTMLElement | null;
                          if (fallbackEl) fallbackEl.style.display = 'inline';
                        }}
                      />
                      <span className="text-[26px] hidden leading-none" aria-hidden="true">
                        {flagEmoji}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-extrabold text-[15px] text-[#0f172a] tracking-[-0.2px] truncate group-hover:text-[#0B3D91] transition-colors">
                        {fullName}
                      </div>
                      <div className="text-xs text-[#475569] mt-1 flex items-center gap-1.5 flex-wrap">
                        {isSelf ? (
                          <span className="bg-slate-100 px-2 py-0.5 rounded-[10px] font-semibold text-slate-700">
                            {ui.originBadge}
                          </span>
                        ) : (
                          <>
                            <span className="bg-[#f1f5f9] px-2 py-0.5 rounded-[10px] font-bold text-[#334155]">
                              {(() => {
                                if (liveCount > 0) return `${liveCount} ${ui.visas}`;
                                const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[destCode];
                                if (portal?.officialDomain) return portal.officialDomain;
                                return CANONICAL_ACTIVE_COUNTRY_SET.has(destCode) ? 'Verified Official Hub' : 'Territory Status';
                              })()}
                            </span>
                            <span className="text-[11px] font-bold text-[#1d4ed8] bg-blue-50 px-1.5 py-0.5 rounded-md">
                              {originCode.toUpperCase()} → {destCode.toUpperCase()}
                            </span>
                            <span className="text-[#64748b]" aria-hidden="true">•</span>
                            <span className="truncate">{ui.fromCountryPrefix} {originName}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div aria-hidden="true" className="w-7 h-7 rounded-full bg-[#f8fafc] group-hover:bg-blue-50 flex items-center justify-center text-[#64748b] group-hover:text-[#0B3D91] text-base font-bold shrink-0 transition-colors">
                    ›
                  </div>
                </button>

                {/* Middle Row - 2 Pill Badges (LIVE TIME + PROCESSING) */}
                <div className="flex gap-2 w-full">
                  <div className="flex-1 min-w-0 bg-[#f0fdf4] border border-[#dcfce7] rounded-xl px-2.5 py-2 flex items-center gap-1.5">
                    <span className="text-sm shrink-0" aria-hidden="true">🕐</span>
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#15803d] font-bold leading-none tracking-tight uppercase">
                        {ui.liveTime}
                      </div>
                      <div className="text-xs text-[#166534] font-semibold mt-1 truncate">
                        {liveLocal.time}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 bg-[#fef3c7] border border-[#fde68a] rounded-xl px-2.5 py-2 flex items-center gap-1.5">
                    <span className="text-sm shrink-0" aria-hidden="true">⏱</span>
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#92400e] font-bold leading-none tracking-tight uppercase">
                        {ui.processing}
                      </div>
                      <div className="text-[11px] sm:text-xs text-[#78350f] font-semibold mt-1 leading-tight line-clamp-2">
                        {procTime}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Row - Destination Capital & Currency + Compare & View Buttons (No Static Hotel Prices) */}
                <div className="w-full bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] border border-[#bfdbfe] rounded-xl px-3 py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 shrink-0 bg-[#003580] rounded-lg flex items-center justify-center text-white text-xs font-extrabold" aria-hidden="true">
                      {meta.currency}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#1e40af] font-bold leading-none uppercase">
                        Capital &amp; Currency
                      </div>
                      <div className="text-[12px] text-[#1e3a8a] font-extrabold mt-0.5 truncate">
                        {meta.capital} • {meta.currency}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isSelf && (
                      <button
                        type="button"
                        aria-pressed={compareCodes.includes(destCode)}
                        aria-label={`${compareCodes.includes(destCode) ? ui.added : ui.compare} ${fullName}`}
                        onClick={() => toggleCompareCountry(destCode)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                          compareCodes.includes(destCode)
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-white text-slate-700 border-blue-200 hover:bg-blue-50'
                        }`}
                      >
                        {compareCodes.includes(destCode) ? `✓ ${ui.added}` : `➕ ${ui.compare}`}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => navigate(`/${originCode}-to-${destCode}`)}
                      className="bg-[#003580] hover:bg-[#002860] text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {ui.viewRequirements} →
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {!showAllCards &&
          targetSearch.trim().length === 0 &&
          activeContinent === 'all' &&
          visaTypeFilter === 'All Visa Types' &&
          filteredCountries.length > 36 && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setShowAllCards(true)}
                className="px-6 py-3 rounded-xl bg-[#0B3D91] hover:bg-[#09327a] text-white font-extrabold text-sm shadow-md cursor-pointer transition-colors"
              >
                Show All {filteredCountries.length} Countries & Territories →
              </button>
            </div>
          )}

        {/* Sticky Bottom Compare Bar when 2+ Countries Selected (or 1+ selected) */}
        {compareCodes.length >= 1 && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 backdrop-blur-md text-white px-4 sm:px-6 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 sm:gap-4 max-w-[95vw]">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              <span>⚖️ Selected ({compareCodes.length}/3):</span>
              <div className="flex items-center gap-1.5">
                {compareCodes.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 bg-slate-800 border border-slate-600 px-2.5 py-1 rounded-lg text-xs"
                  >
                    <span>{getCountryFlag(c)}</span>
                    <span className="hidden sm:inline">{getCountryFullName(c)}</span>
                    <button
                      type="button"
                      onClick={() => toggleCompareCountry(c)}
                      className="text-slate-400 hover:text-white ml-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowComparison(true);
                setTimeout(() => {
                  document.getElementById('visa-comparison-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 80);
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer shrink-0 shadow-md transition-colors"
            >
              Compare {compareCodes.length} {compareCodes.length === 1 ? 'Country' : 'Countries'} →
            </button>
          </div>
        )}

        <div className="text-center text-xs sm:text-sm text-slate-500 mt-8 font-medium">
          Showing {filteredCountries.length} of {uniqueCountries.length} destinations • {activeContinent === 'all' ? 'All Continents' : (CONTINENT_MAP_249[activeContinent]?.label || activeContinent)} • Updated Oct 2026 • 249 ISO FULL
        </div>

        {/* Canonical Verification & Official Government Portals Matrix */}
        <div className="mt-12 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide">
                🏛️ Canonical Static Catalog • 242 Active Verified Countries / 249 Tracked ISO
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
                242 Active Verified Destination Countries (1,396 Verified Statutory Programs &amp; 549 Official HTTPS Sources)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                249 ISO countries &amp; territories tracked in registry: <strong>242 active verified countries</strong> with sovereign immigration portals, <strong>0 countries quarantined</strong>, and <strong>7 uninhabited territories</strong>. Independent portal — not affiliated with any government agency.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-[#0B3D91] font-bold text-xs rounded-xl border border-blue-200 transition-colors cursor-pointer shrink-0"
            >
              🏛️ Editorial Verification Policy →
            </button>
          </div>

          <div className="flex sm:hidden items-center justify-between text-[11px] font-semibold text-slate-600 mb-2 px-1" aria-hidden="true">
            <span>Verified Destination Matrix</span>
            <span className="text-[#0B3D91]">Swipe horizontally to view all columns →</span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200/80" tabIndex={0} aria-label="Flagship Verified Destination Countries comparison table">
            <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-900 text-white font-bold">
                  <th scope="col" className="p-3 rounded-tl-xl">Active Verified Country</th>
                  <th scope="col" className="p-3">Verified Programs &amp; Official Sources</th>
                  <th scope="col" className="p-3">Verification Status</th>
                  <th scope="col" className="p-3">Capital &amp; Currency</th>
                  <th scope="col" className="p-3 rounded-tr-xl text-right">Official Hub</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {['us', 'ca', 'gb', 'au', 'de', 'ae', 'sg', 'jp', 'fr', 'es', 'it', 'pt', 'nz', 'in'].map((code) => {
                  const meta = getCountryMeta(code);
                  const name = getCountryDisplayName(code);
                  const flag = getCountryFlag(code);
                  const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[code];
                  const progCount = portal?.verifiedProgramCount ?? 0;
                  const srcCount = portal?.officialSourceCount ?? 0;
                  return (
                    <tr
                      key={code}
                      className="hover:bg-blue-50/60 transition-colors"
                    >
                      <td className="p-3 font-bold text-slate-900 flex items-center gap-2">
                        <span className="text-lg" aria-hidden="true">{flag}</span>
                        <span>{name}</span>
                      </td>
                      <td className="p-3 font-extrabold text-[#0B3D91]">
                        {progCount} Verified {progCount === 1 ? 'Program' : 'Programs'} • {srcCount} Official Sources
                      </td>
                      <td className="p-3">
                        <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-xs">
                          AVAILABLE_VERIFIED
                        </span>
                      </td>
                      <td className="p-3 text-slate-600">{meta.capital} ({meta.currency})</td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/immigration/${code}`)}
                          className="text-[#0B3D91] font-extrabold hover:underline cursor-pointer"
                        >
                          Official Hub →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Complete 249 Countries & Territories Region-Grouped HTML Directory (Crawlable <a> Links) */}
        <section
          id="all-249-countries-directory"
          aria-labelledby="all-249-directory-heading"
          className="mt-10 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide">
                Complete Global Crawl Index • 249 Countries &amp; Territories
              </span>
              <h2 id="all-249-directory-heading" className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
                Complete 249 Countries &amp; Territories Official Visa Directory by Region (2026)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Every habitable country and territory organized by region with direct links to official government portals, 6 visa categories, processing windows, and core checklists.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <a
                href="/country"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/country');
                  }
                }}
                className="text-xs font-extrabold text-[#0B3D91] hover:underline shrink-0"
              >
                All 249 Countries Directory →
              </a>
              <a
                href="/sitemap"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    navigate('/sitemap');
                  }
                }}
                className="text-xs font-extrabold text-[#0B3D91] hover:underline shrink-0"
              >
                Open Full HTML Sitemap →
              </a>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {getGroupedActiveCountriesByRegion().map((region) => (
              <div key={region.key} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-200">
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <span aria-hidden="true">{region.icon}</span>
                    <span>{region.label}</span>
                  </h3>
                  <span className="text-[11px] font-bold bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                    {region.countries.length} Countries
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mb-3">{region.subtitle}</p>
                <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1.5 text-xs">
                  {region.countries.map((item) => (
                    <li key={item.code} className="min-w-0">
                      <a
                        href={`/immigration/${item.code}`}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                            e.preventDefault();
                            navigate(`/immigration/${item.code}`);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-slate-800 hover:text-[#0B3D91] hover:underline font-medium truncate max-w-full"
                      >
                        <span aria-hidden="true">{item.flag}</span>
                        <span className="truncate">{item.name}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Homepage FAQ Section (Matches FAQPage JSON-LD Schema) */}
        <section
          id="homepage-faq"
          aria-labelledby="homepage-faq-heading"
          data-homepage-faq="true"
          className="mt-10 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8"
        >
          <h2 id="homepage-faq-heading" className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-5">
            {HOMEPAGE_FAQ_HEADING}
          </h2>
          <div className="space-y-3">
            {HOMEPAGE_FAQS.map((faq, idx) => (
              <details
                key={faq.question}
                open={idx === 0}
                className="group rounded-2xl border border-slate-200 bg-slate-50/70 open:bg-white transition-colors"
              >
                <summary className="cursor-pointer list-none px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 font-bold text-sm sm:text-base text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] rounded-2xl">
                  <span>{faq.question}</span>
                  <span aria-hidden="true" className="text-[#0B3D91] font-extrabold text-lg leading-none shrink-0 transition-transform group-open:rotate-45">+</span>
                </summary>
                <div className="px-4 sm:px-5 pb-4 text-sm text-slate-700 leading-relaxed border-t border-slate-200/70 pt-3">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </section>
      </section>

      {/* Phase 1 BOTTOM - Full Detail Services Section */}
      <BottomFreeToolsSection onNavigate={navigate} />

      {/* Phase 4 Tool 1: Featured 249-Country SEO Blogs Carousel */}
      <React.Suspense fallback={null}>
        <FeaturedBlogsCarousel navigate={navigate} />
      </React.Suspense>

      {/* Recent Published Visa Guides Section */}
      <section className="bg-slate-100 py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Verified Published Editorial Guides</h2>
              <p className="text-sm text-slate-700 mt-1">Human-verified guides backed by official government HTTPS sources (drafts excluded)</p>
            </div>
            <button
              onClick={() => navigate('/blogs')}
              className="text-sm font-bold text-[#0B3D91] hover:underline cursor-pointer"
            >
              View All Published Guides ({articles.length}) →
            </button>
          </div>

          {articles.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-semibold text-slate-700 text-base">No published guides available</h3>
              <p className="text-sm text-slate-500 mt-1">Only human-verified editorial guides promoted to published status appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((art: Article, idx: number) => {
                const targetSlug = normalizeBlogSlug(art.slug || (art as any).route || art.title);
                const preservedDate = (art as any).publishedDate || getPreservedPublishedDate(targetSlug, idx);
                return (
                <button
                  key={targetSlug || idx}
                  type="button"
                  onClick={() => navigate(`/${targetSlug}`)}
                  className="text-left w-full bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between group"
                >
                  <div className="space-y-3 w-full">
                    <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                      <span className="uppercase bg-blue-50 text-[#0B3D91] px-2.5 py-1 rounded-md font-semibold">{art.type} visa</span>
                      <span>{preservedDate}</span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-lg group-hover:text-[#0B3D91] transition-colors line-clamp-2">
                      {art.title}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-3">
                      {art.excerpt}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 w-full flex items-center justify-between text-xs font-medium text-slate-500">
                    <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> {art.fees}</span>
                    <span className="text-[#0B3D91] flex items-center gap-1 group-hover:underline">Read Guide <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" /></span>
                  </div>
                </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}


function ArticleSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
      <div className="h-4 w-48 bg-slate-200 rounded mb-6"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-12 space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-6 w-24 bg-slate-200 rounded-md"></div>
            <div className="h-4 w-32 bg-slate-200 rounded-md"></div>
          </div>
          <div className="h-10 w-3/4 bg-slate-200 rounded-xl"></div>
          <div className="space-y-3 pt-4">
            <div className="h-4 w-full bg-slate-200 rounded"></div>
            <div className="h-4 w-full bg-slate-200 rounded"></div>
            <div className="h-4 w-5/6 bg-slate-200 rounded"></div>
            <div className="h-32 w-full bg-slate-100 rounded-xl mt-6"></div>
            <div className="h-4 w-full bg-slate-200 rounded"></div>
            <div className="h-4 w-4/5 bg-slate-200 rounded"></div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
            <div className="h-6 w-32 bg-slate-200 rounded"></div>
            <div className="space-y-3">
              <div className="h-12 w-full bg-slate-100 rounded-xl"></div>
              <div className="h-20 w-full bg-slate-100 rounded-xl"></div>
              <div className="h-12 w-full bg-slate-100 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getFallbackGuide(from: string, to: string, type: string) {
  const fromName = getCountryDisplayName(from);
  const toName = getCountryDisplayName(to);
  const fromCountry = { name: fromName, code: from.toUpperCase() };
  const toCountry = { name: toName, code: to.toUpperCase() };
  
  const toUpper = to.toUpperCase();
  const isUs = toUpper === 'US';
  const isSchengen = new Set([
    'FR', 'DE', 'IT', 'ES', 'CH', 'NL', 'BE', 'AT', 'SE', 'NO', 'DK', 'FI', 'PT',
    'GR', 'PL', 'CZ', 'HU', 'IS', 'LU', 'MT', 'SK', 'SI', 'EE', 'LV', 'LT', 'HR',
    'BG', 'RO', 'LI'
  ]).has(toUpper);

  const title = `${fromCountry.name} to ${toCountry.name} ${type.toUpperCase()} Visa 2026 - Complete Guide`;
  const fees = 'Not officially verified — verify official fee on embassy portal';
  const documents = [
    'Valid Passport (check destination validity & blank-page rules) [Officially Required]',
    'Official Visa Application Form & Biometric Photo (per mission spec) [Officially Required]',
    isUs
      ? 'Supporting Financial / Employment Ties (bring if requested under INA § 214(b)) [Conditional]'
      : 'Recent Financial / Bank Means & Employment Proof (confirm exact window on official portal) [Conditional]',
    isSchengen
      ? 'Travel Medical Insurance (minimum €30,000 coverage — EU Visa Code Art. 15) [Officially Required]'
      : isUs
      ? 'Pre-booked Flights / Hotel / Medical Insurance (U.S. State Dept advises waiting for visa grant before non-refundable purchases) [Recommended / Not Mandatory]'
      : 'Accommodation, Travel Itinerary & Medical Insurance (verify destination-specific requirement) [Category-Dependent]',
    type === 'student' ? 'Official University / Institutional Admission Letter (e.g. I-20 / CAS) [Officially Required]' : '',
    type === 'work' ? 'Official Job Offer / Sponsorship Authorization / Work Permit [Officially Required]' : '',
    type === 'family' ? 'Official Civil-Status / Family Relationship Proof [Officially Required]' : '',
  ].filter(Boolean);

  const steps = [
    'Check official eligibility rules and gather required documents on the destination government portal',
    'Complete the official online visa application form',
    'Pay the official visa fee through the authorized portal',
    isUs
      ? 'Schedule VAC/biometrics and consular interview via the official U.S. scheduling portal (usvisascheduling.com / ais.usvisa-info.com — NOT VFS Global)'
      : 'Book an appointment via the official embassy or authorized visa application center (if required)',
    'Attend biometrics and/or consular interview as instructed',
    'Track application status on the official portal',
    'Collect passport and verify visa details upon issuance'
  ];

  const contentHtml = `
    <h2>Overview for ${fromCountry.name} to ${toCountry.name} ${type.toUpperCase()} Visa</h2>
    <p>Planning your journey from <strong>${fromCountry.name}</strong> to <strong>${toCountry.name}</strong> for a <strong>${type}</strong> stay? Use this checklist as a starting guide, and confirm current fees, wait times, and mandatory documents directly on the official ${toCountry.name} embassy or immigration portal (requirements can change without notice).</p>
    
    <h2>Documents Checklist (By Verification Status)</h2>
    <ul>
      ${documents.map(d => `<li>${d}</li>`).join('')}
    </ul>

    <h2>Step-by-Step Application Process</h2>
    <ol>
      ${steps.map(s => `<li>${s}</li>`).join('')}
    </ol>

    <h2>Important Tips &amp; Verification Advisory</h2>
    <p>Confirm current processing times and document requirements on the official ${toCountry.name} embassy or immigration portal before purchasing non-refundable tickets or accommodation.</p>
  `;

  return {
    slug: `${from.toLowerCase()}-to-${to.toLowerCase()}-${type.toLowerCase()}`,
    title,
    from: from.toUpperCase(),
    to: to.toUpperCase(),
    type: type.toLowerCase(),
    date: new Date().toISOString().split('T')[0],
    fees,
    docs: documents.join(', '),
    excerpt: `2026 ${fromCountry.name} to ${toCountry.name} ${type} visa planning overview — verify fees, checklists, and official portals directly.`,
    contentHtml,
    rawContent: contentHtml
  };
}

// ----------------------------------------------------
// Level 3: Article / Visa Detail View Component
// ----------------------------------------------------
function ArticleView({ match, articles = [], navigate }: any) {
  const fromCode = match[1] ? match[1].toUpperCase() : 'IN';
  const toCode = match[2] ? match[2].toUpperCase() : 'US';
  const categoryCode = (match[3] || 'tourist').toLowerCase();
  const subtypeCode = match[4] ? match[4].toLowerCase() : categoryCode;

  const initialLang = LANGUAGE_MAP[fromCode] || 'en';
  const [currentLang, setCurrentLang] = useState(initialLang);

  useEffect(() => {
    setCurrentLang(LANGUAGE_MAP[fromCode] || 'en');
  }, [fromCode]);

  const isVerifiedBilateral = isCanonicalVerifiedBilateralRoute(fromCode, toCode);
  const t = getTranslation(currentLang);
  const isJa = currentLang === 'ja';
  const heavy = useHeavyVisaBundle(isVerifiedBilateral);

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [faqLoading, setFaqLoading] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});
  const [faqSearchQuery, setFaqSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<string>('');
  const [activePathwayTab, setActivePathwayTab] = useState<number>(0);

  useEffect(() => {
    setActivePathwayTab(0);
  }, [fromCode, toCode, categoryCode, subtypeCode]);

  const handleJumpToSection = (sectionId: string) => {
    if (!sectionId) return;
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredFaqs = faqs.filter(faq => {
    if (!faqSearchQuery.trim()) return true;
    const q = (faq.q || faq.question || '').toLowerCase();
    const a = (faq.a || faq.answer || '').toLowerCase();
    const query = faqSearchQuery.toLowerCase().trim();
    return q.includes(query) || a.includes(query);
  });

  // ===== CRITICAL FIX: Use robust retrieval to prevent blog fallback =====
  const getVisasFixed = (from: string, to: string, category: string): VisaItem[] => {
    if (!heavy || !isVerifiedBilateral) return [];
    const FULL_VISA_DB: any = heavy.fullDb.FULL_VISA_DB;
    const BASE_COUNTRY_VISAS: any = heavy.fullDb.BASE_COUNTRY_VISAS;
    const fromU = (from || '').toUpperCase();
    const fromL = (from || '').toLowerCase();
    const toU = (to || '').toUpperCase();
    const toL = (to || '').toLowerCase();
    const cat = (category || '').toLowerCase() as keyof CountryVisas;

    const sanitizeList = (rawList: any[]): VisaItem[] => {
      const liveOnly = rawList.filter(
        (v: any) =>
          v &&
          v.record_type !== "SUPPORTING_CLASSIFICATION" &&
          v.record_type !== "LEGACY_VISA" &&
          v.record_type !== "SYNTHETIC_QUARANTINED" &&
          !isSyntheticUsVisaRecord(v)
      );
      return toL === 'us'
        ? (filterUsVisasForPublicDisplay(liveOnly, { nationalityIso: fromL }) as VisaItem[])
        : liveOnly;
    };

    // 1. Try dual-access: from->to->category
    for (const f of [fromU, fromL]) {
      for (const t of [toU, toL]) {
        if (FULL_VISA_DB[f]?.[t]?.[cat]?.length > 0) {
          return sanitizeList(FULL_VISA_DB[f][t][cat]);
        }
      }
    }

    // 2. Try base: to->category
    for (const t of [toU, toL]) {
      if (FULL_VISA_DB[t]?.[cat]?.length > 0) {
        return sanitizeList(FULL_VISA_DB[t][cat]);
      }
    }

    // 3. Try BASE_COUNTRY_VISAS filtered by category
    for (const t of [toU, toL]) {
      const baseVisas = BASE_COUNTRY_VISAS[t];
      if (baseVisas && baseVisas[cat] && baseVisas[cat].length > 0) {
        return sanitizeList(baseVisas[cat]);
      }
    }

    // 4. Fallback to all live if category is empty
    for (const t of [toU, toL]) {
      const b: any = BASE_COUNTRY_VISAS[t];
      if (b) {
        const tourist = Array.isArray(b.tourist) ? b.tourist : (Array.isArray(b) ? b : []);
        const work = Array.isArray(b.work) ? b.work : [];
        const student = Array.isArray(b.student) ? b.student : [];
        const family = Array.isArray(b.family) ? b.family : [];
        const business = Array.isArray(b.business) ? b.business : [];
        const pr = Array.isArray(b.pr) ? b.pr : [];
        const allLive = sanitizeList([
          ...tourist,
          ...work,
          ...student,
          ...family,
          ...business,
          ...pr
        ]);
        if (allLive.length > 0) return allLive;
      }
    }
    
    return [];
  };


  const categoryVisas = getVisasFixed(fromCode, toCode, categoryCode);
  const isJpToIn = fromCode === 'JP' && toCode === 'IN';
  const countryData = heavy && isVerifiedBilateral
    ? (isJpToIn
        ? heavy.jpToIn.JP_TO_IN_VISA["IN"]
        : (heavy.fullDb.FULL_VISA_DB[fromCode]?.[toCode] ||
           heavy.fullDb.FULL_VISA_DB[toCode] ||
           heavy.fullDb.BASE_COUNTRY_VISAS[toCode] ||
           null))
    : null;
  
  // Find matching subtype visa in database (supports both short IDs like ukv-std and full IDs like in-to-gb-tourist-ukv-std, plus custom prefix routes like in-to-gb-reg-ukw-isl)
  const expectedFullId = `in-to-${toCode.toLowerCase()}-${categoryCode}-${subtypeCode}`;
  const directRouteId = `in-to-${toCode.toLowerCase()}-${subtypeCode}`;
  const cData: any = countryData;
  const rawCountryVisasFlat: any[] = cData
    ? [
        ...(Array.isArray(cData.tourist) ? cData.tourist : (Array.isArray(cData) ? cData : [])),
        ...(Array.isArray(cData.work) ? cData.work : []),
        ...(Array.isArray(cData.student) ? cData.student : []),
        ...(Array.isArray(cData.family) ? cData.family : []),
        ...(Array.isArray(cData.business) ? cData.business : []),
        ...(Array.isArray(cData.pr) ? cData.pr : [])
      ].filter(
        (v: any) =>
          v &&
          v.record_type !== "SUPPORTING_CLASSIFICATION" &&
          v.record_type !== "LEGACY_VISA" &&
          v.record_type !== "SYNTHETIC_QUARANTINED" &&
          !isSyntheticUsVisaRecord(v)
      )
    : [];
  const allCountryVisasFlat: any[] = toCode === 'US'
    ? filterUsVisasForPublicDisplay(rawCountryVisasFlat, { nationalityIso: fromCode })
    : rawCountryVisasFlat;

  const dbVisaItem =
    allCountryVisasFlat.find((v: any) => {
      const vid = String(v.id || '').toLowerCase();
      return vid === directRouteId || vid === expectedFullId || vid === subtypeCode;
    }) ||
    categoryVisas.find((v: any) => {
      const vid = String(v.id || '').toLowerCase();
      const vcode = String(v.officialCode || '').toLowerCase();
      return (
        vid === subtypeCode ||
        vid === expectedFullId ||
        vid === directRouteId ||
        vid.endsWith(`-${categoryCode}-${subtypeCode}`) ||
        vcode === subtypeCode
      );
    }) ||
    allCountryVisasFlat.find((v: any) => {
      const vid = String(v.id || '').toLowerCase();
      const vcode = String(v.officialCode || '').toLowerCase();
      return vcode === subtypeCode || vid.endsWith(`-${subtypeCode}`);
    }) ||
    categoryVisas.find((v: any) => String(v.id || '').toLowerCase().includes(subtypeCode)) ||
    categoryVisas[0];

  const resolvedCategoryCode = ['tourist', 'work', 'student', 'family', 'business', 'pr'].includes(categoryCode)
    ? categoryCode
    : (dbVisaItem?.categoryCode || dbVisaItem?.category || 'work');

  useEffect(() => {
    const sectionIds = [
      'section-overview',
      'section-subclass',
      'section-regional',
      'section-financial',
      'section-info-req',
      'section-docs',
      'section-steps',
      'section-tips',
      'section-faqs',
      'section-embassy'
    ];

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, {
      rootMargin: '-80px 0px -60% 0px',
      threshold: 0
    });

    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [toCode, dbVisaItem]);

  useEffect(() => {
    if (!isVerifiedBilateral) {
      setFaqs([]);
      setFaqLoading(false);
      return;
    }
    const controller = new AbortController();
    let isMounted = true;
    if (dbVisaItem?.faq && Array.isArray(dbVisaItem.faq) && dbVisaItem.faq.length > 0) {
      setFaqs(dbVisaItem.faq);
      setFaqLoading(false);
    } else {
      setFaqLoading(true);
    }

    const queryUrl = `/api/faq?from=${encodeURIComponent(fromCode)}&to=${encodeURIComponent(toCode)}&type=${encodeURIComponent(subtypeCode)}`;

    fetchWithRetry<{ success?: boolean; faqs?: any[] }>(
      queryUrl,
      { signal: controller.signal },
      {
        retries: 4,
        initialDelay: 1000,
        maxDelay: 12000,
        backoffMultiplier: 2,
        timeoutMs: 30000, // Increased from 6s to 30s to accommodate complex FAQ generations
        fallback: { success: true, faqs: dbVisaItem?.faq || [] }
      }
    )
      .then(data => {
        if (!isMounted) return;
        if (data?.faqs && Array.isArray(data.faqs) && data.faqs.length > 0) {
          setFaqs(data.faqs);
        } else if (dbVisaItem?.faq) {
          setFaqs(dbVisaItem.faq);
        }
        setFaqLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        if (dbVisaItem?.faq) setFaqs(dbVisaItem.faq);
        setFaqLoading(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [fromCode, toCode, subtypeCode, dbVisaItem]);

  const fromName = getCountryDisplayName(fromCode);
  const toName = getCountryDisplayName(toCode);
  const fromFlag = getCountryFlag(fromCode);
  const toFlag = getCountryFlag(toCode);
  const fromCountry = { name: fromName, flag: fromFlag, code: fromCode };
  const toCountry = { name: toName, flag: toFlag, code: toCode };

  const rawVisaName = (isJa && dbVisaItem?.name_ja) ? dbVisaItem.name_ja : (dbVisaItem?.name || subtypeCode.toUpperCase());
  const visaSubtypeWithoutCountry = getVisaSubtypeWithoutCountry(rawVisaName, toCountry.name, toCode);
  const visaName = isJa ? rawVisaName : dedupeVisaNameSingleCountry(rawVisaName, toCountry.name, toCode);

  const guideTitle = isJa 
    ? `${fromCountry.name}から${toCountry.name}への${visaSubtypeWithoutCountry} (2026年最新ガイド)`
    : `${fromCountry.name} to ${toCountry.name} ${visaSubtypeWithoutCountry} (2026 Guide)`;

  useEffect(() => {
    setLoading(false);
    if (!isVerifiedBilateral) {
      generateMetadata(window.location.pathname, []);
      return;
    }
    generateMetadata(window.location.pathname, [], {
      slug: window.location.pathname.replace(/^\//, ''),
      title: guideTitle,
      from: fromCode,
      to: toCode,
      type: resolvedCategoryCode,
      date: '2026-11-07',
      fees: dbVisaItem?.fee || '$185',
      docs: ''
    });
  }, [isVerifiedBilateral, fromCode, toCode, fromCountry.name, toCountry.name, categoryCode, subtypeCode, guideTitle, resolvedCategoryCode, dbVisaItem?.fee]);

  if (!isVerifiedBilateral) {
    return (
      <UnverifiedBilateralCorridorView
        fromCode={fromCode}
        toCode={toCode}
        categorySlug={categoryCode}
        navigate={navigate}
      />
    );
  }

  if (loading || !heavy) {
    return <ArticleSkeleton />;
  }

  const isUsDestArticle = toCode === 'US';
  const isSchengenArticle = new Set([
    'FR', 'DE', 'IT', 'ES', 'CH', 'NL', 'BE', 'AT', 'SE', 'NO', 'DK', 'FI', 'PT',
    'GR', 'PL', 'CZ', 'HU', 'IS', 'LU', 'MT', 'SK', 'SI', 'EE', 'LV', 'LT', 'HR',
    'BG', 'RO', 'LI'
  ]).has(toCode);

  const rawDocs = (isJa && dbVisaItem?.docs_ja) ? dbVisaItem.docs_ja : dbVisaItem?.docs;
  const docsList = Array.isArray(rawDocs) 
    ? rawDocs 
    : (typeof rawDocs === 'string' 
        ? rawDocs.split(/\+|\n|,/).map(s => s.trim()).filter(Boolean) 
        : [
            'Valid Passport (verify destination validity & blank-page rules) [Officially Required]',
            'Completed Official Visa Application Form & Consular Photo [Officially Required]',
            isUsDestArticle
              ? 'Supporting Employment / Income / Tax Records (Conditional — bring if requested under INA § 214(b))'
              : 'Recent Bank Statements & Tax / Employment Proof (Conditional — verify required months on official embassy portal)',
            isSchengenArticle
              ? 'Travel Medical Insurance (min €30,000 coverage — EU Visa Code Art. 15) & Accommodation/Flight Plan [Officially Required]'
              : isUsDestArticle
              ? 'Pre-booked Flight/Hotel Reservations & Travel Insurance (Recommended / Not Mandatory — U.S. State Dept advises waiting until visa issuance)'
              : 'Accommodation & Travel Itinerary / Insurance (Category-Dependent — verify official checklist before non-refundable booking)'
          ]);

  const rawInfoReq = (isJa && dbVisaItem?.infoReq_ja) ? dbVisaItem.infoReq_ja : dbVisaItem?.infoReq;
  const infoReqList = Array.isArray(rawInfoReq) 
    ? rawInfoReq 
    : (typeof rawInfoReq === 'string' 
        ? rawInfoReq.split(/\+|\n|,/).map(s => s.trim()).filter(Boolean) 
        : [
            'Full Name, DOB, Passport No, Issue & Expiry Date, Place of Issue',
            'Father, Mother & Spouse Full Names & Dates of Birth',
            'Intended Destination Contact / Address (verify mission form rules)',
            'Employer / Company Name, Business Address, Job Title & Income Details',
            'Prior travel history to destination country, visa refusal dates & reasons',
            'Security, Health & Criminal Background Declarations'
          ]);

  const rawSteps = (isJa && dbVisaItem?.steps_ja) ? dbVisaItem.steps_ja : dbVisaItem?.steps;
  const stepsList = Array.isArray(rawSteps) 
    ? rawSteps 
    : (typeof rawSteps === 'string' 
        ? rawSteps.split(/\+|\n|,/).map(s => s.trim()).filter(Boolean) 
        : [
            'Check official eligibility rules and gather required documents on the government portal',
            'Fill official online visa application form',
            'Pay official visa fee via authorized portal',
            isUsDestArticle
              ? 'Book OFC/biometrics and consular interview via usvisascheduling.com / ais.usvisa-info.com (NOT VFS Global)'
              : 'Schedule appointment via the official embassy or authorized visa application center (if required)',
            'Attend biometrics / photo session (where applicable)',
            'Attend consulate visa interview (if required)',
            'Track visa application status online',
            'Collect passport and inspect visa details'
          ]);

  const toggleDocCheck = (idx: number) => {
    setCheckedDocs(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Refactored Sticky Mobile & Desktop Navigation Bar with Breadcrumbs & Jump-to-Section Dropdown */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-md z-30 py-2.5 px-3 sm:px-4 -mx-4 sm:mx-0 rounded-b-2xl sm:rounded-2xl border-b border-slate-200/90 shadow-sm mb-6 no-print">
        <div className="flex flex-col gap-2">
          {/* Top Row: Back Buttons & Compact Breadcrumb Indicator */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 shrink-0">
              <button 
                onClick={() => navigate(`/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}-${resolvedCategoryCode}`)} 
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-xs font-bold text-slate-800 shadow-xs cursor-pointer transition-colors"
                title={`Back to ${resolvedCategoryCode} Visas`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                <span className="hidden sm:inline">Back to</span> <span className="capitalize">{resolvedCategoryCode}</span>
              </button>
              <button 
                onClick={() => navigate(`/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}`)} 
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 text-xs font-medium text-slate-600 cursor-pointer"
                title="Back to all categories"
              >
                Categories
              </button>
            </div>

            {/* Breadcrumb Indicator */}
            <div className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-slate-600 bg-slate-100/90 px-2.5 py-1 rounded-lg border border-slate-200 truncate min-w-0">
              <span className="shrink-0">{fromCode} → {toCode}</span>
              <span className="text-slate-300 shrink-0">/</span>
              <span className="capitalize text-[#0B3D91] shrink-0 font-bold">{resolvedCategoryCode}</span>
              <span className="text-slate-300 shrink-0">/</span>
              <span className="truncate font-bold text-slate-900" title={visaSubtypeWithoutCountry}>
                {visaSubtypeWithoutCountry}
              </span>
            </div>
          </div>

          {/* Bottom Row: Jump-to-Section Dropdown & Quick Actions */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <label htmlFor="jump-section-select" className="text-[11px] font-bold text-slate-700 shrink-0 flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-[#0B3D91]" />
                <span className="hidden xs:inline">Jump to:</span>
              </label>
              <div className="relative flex-1 min-w-0">
                <select
                  id="jump-section-select"
                  value={activeSection}
                  onChange={(e) => handleJumpToSection(e.target.value)}
                  className="w-full text-xs font-medium bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg py-1.5 pl-2.5 pr-8 text-slate-800 appearance-none focus:outline-none focus:ring-2 focus:ring-[#0B3D91] cursor-pointer truncate"
                >
                  <option value="">⚡ Jump to Section...</option>
                  <option value="section-overview">📌 1. Overview & Fees</option>
                  {toCode === 'AU' && <option value="section-subclass">🇦🇺 2. Official Subclass Registry</option>}
                  {toCode === 'AU' && (dbVisaItem?.regionalCategory || dbVisaItem?.regionalPathways || dbVisaItem?.damaPathways) && (
                    <option value="section-regional">🌄 2B. Regional Migration Pathways & Areas</option>
                  )}
                  {toCode === 'US' && <option value="section-subclass">🇺🇸 2. Official U.S. Visa Registry</option>}
                  {toCode === 'CA' && <option value="section-subclass">🇨🇦 2. Official IRCC Program Registry</option>}
                  {toCode === 'GB' && <option value="section-subclass">🇬🇧 2. Official GOV.UK UKVI Route Registry</option>}
                  <option value="section-financial">💼 3. Funds, ITR & Bank Rules</option>
                  <option value="section-info-req">📋 4. Mandatory Application Data</option>
                  <option value="section-docs">📄 5. Document Checklist ({docsList.length} docs)</option>
                  <option value="section-steps">📝 6. Step-by-Step Process</option>
                  {dbVisaItem?.tips && <option value="section-tips">💡 7. Advisory & Interview Tips</option>}
                  <option value="section-faqs">❓ 8. FAQs & Rules</option>
                  <option value="section-embassy">🏛️ 9. Embassy & VFS Centers</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Quick Scroll To Top Button */}
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-slate-700 text-xs font-medium cursor-pointer shrink-0 transition-colors"
              title="Scroll to Top"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Top</span>
            </button>
          </div>
        </div>
      </div>

      {/* Language Switcher Toolbar */}
      <div className="bg-slate-100 p-3 rounded-2xl mb-6 border border-slate-200 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2 font-bold text-slate-800">
          <Globe className="w-4 h-4 text-[#0B3D91]" />
          <span>Language / 言語:</span>
          {isJpToIn && (
            <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[11px] font-semibold ml-1">
              🇯🇵 日本人向け特別ガイド
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button onClick={() => setCurrentLang('en')} className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${currentLang === 'en' ? 'bg-[#0B3D91] text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'}`}>🇺🇸 English</button>
          <button onClick={() => setCurrentLang('ja')} className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${currentLang === 'ja' ? 'bg-[#0B3D91] text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'}`}>🇯🇵 日本語</button>
          <button onClick={() => setCurrentLang('de')} className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${currentLang === 'de' ? 'bg-[#0B3D91] text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'}`}>🇩🇪 Deutsch</button>
          <button onClick={() => setCurrentLang('fr')} className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${currentLang === 'fr' ? 'bg-[#0B3D91] text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'}`}>🇫🇷 Français</button>
          <button onClick={() => setCurrentLang('es')} className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${currentLang === 'es' ? 'bg-[#0B3D91] text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'}`}>🇪🇸 Español</button>
          <button onClick={() => setCurrentLang('hi')} className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${currentLang === 'hi' ? 'bg-[#0B3D91] text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'}`}>🇮🇳 हिन्दी</button>
        </div>
      </div>

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-slate-600 mb-6 font-medium flex items-center gap-1.5 flex-wrap no-print">
        <button type="button" onClick={() => navigate('/')} className="cursor-pointer hover:text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] rounded px-0.5">Home</button>
        <span aria-hidden="true">&gt;</span>
        <button type="button" onClick={() => navigate(`/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}`)} className="cursor-pointer hover:text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] rounded px-0.5">{fromCountry.name} to {toCountry.name}</button>
        <span aria-hidden="true">&gt;</span>
        <button type="button" onClick={() => navigate(`/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}-${resolvedCategoryCode}`)} className="cursor-pointer hover:text-blue-700 hover:underline capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] rounded px-0.5">{resolvedCategoryCode}</button>
        <span aria-hidden="true">&gt;</span>
        <span aria-current="page" className="text-slate-900 font-bold">{visaSubtypeWithoutCountry}</span>
      </nav>

      {/* Phase 1.5: 8 Live Features + Booking.com Hotel Hero */}
      <CountryLiveHero
        fromCode={fromCode}
        toCode={toCode}
        toName={toCountry.name}
        toFlag={toCountry.flag}
        count={toCode === 'US' ? CANONICAL_US_VERIFIED_PROGRAM_COUNT : getLiveVisaCount(toCode)}
      />

      {/* Main Guide Container */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 sm:p-10 space-y-8">
        {/* Header Title & Badges */}
        <div id="section-overview" className="text-center space-y-3 pb-6 border-b border-slate-200 scroll-mt-28">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#0B3D91] bg-blue-50 px-3 py-1 rounded-full w-max mx-auto">
            <span>{fromCode} → {toCode}</span>
            <span className="text-slate-300">•</span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-extrabold ${
              (dbVisaItem?.applyFrom || 'Offshore') === 'Onshore'
                ? 'bg-purple-100 text-purple-900 border border-purple-300'
                : (dbVisaItem?.applyFrom || 'Offshore') === 'Both'
                ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                : 'bg-blue-100 text-blue-900 border border-blue-300'
            }`}>
              {(dbVisaItem?.applyFrom || 'Offshore') === 'Onshore' ? '🏠 Apply From: Onshore' : (dbVisaItem?.applyFrom || 'Offshore') === 'Both' ? '🌐🏠 Apply From: Offshore & Onshore' : '🌐 Apply From: Offshore'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {guideTitle}
          </h1>

          <p className="text-sm text-slate-600 max-w-2xl mx-auto">
            {(isJa && dbVisaItem?.purpose_ja) ? dbVisaItem.purpose_ja : (dbVisaItem?.purpose || `Independent 2026 application guide, document checklist, and official government portal links for ${fromCountry.name} passport holders.`)}
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-2xl mx-auto text-xs">
            <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-100 text-center">
              <span className="text-slate-500 block font-medium">{t.fee}</span>
              <span className="font-bold text-[#0B3D91] text-sm mt-0.5 block">{dbVisaItem?.fee || 'Verify on official portal'}</span>
            </div>
            <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-100 text-center">
              <span className="text-slate-500 block font-medium">{t.validity}</span>
              <span className="font-bold text-emerald-800 text-sm mt-0.5 block">{dbVisaItem?.validity || 'Varies by grant'}</span>
            </div>
            <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-100 text-center">
              <span className="text-slate-500 block font-medium">{t.maxStay}</span>
              <span className="font-bold text-amber-800 text-sm mt-0.5 block">{dbVisaItem?.stay || 'Verify official limits'}</span>
            </div>
            <div className="bg-purple-50/70 p-3 rounded-xl border border-purple-100 text-center">
              <span className="text-slate-500 block font-medium">{t.processing}</span>
              <span className="font-bold text-purple-800 text-sm mt-0.5 block">{dbVisaItem?.processing || 'Verify on official portal'}</span>
            </div>
          </div>

          {/* Phase 2 Step 4: Download Checklist PDF Button */}
          <div className="pt-3 flex justify-center">
            <button
              type="button"
              onClick={() =>
                generateChecklistPDF({
                  visaName,
                  countryName: toCountry.name,
                  countryCode: toCode,
                  fromCountryName: fromCountry.name,
                  fee: dbVisaItem?.fee || 'Verify on official government portal',
                  validity: dbVisaItem?.validity || 'Varies by visa grant',
                  processing: dbVisaItem?.processing || 'Verify on official government portal',
                  docs: docsList,
                  steps: stepsList
                })
              }
              className="bg-[#0f172a] hover:bg-slate-800 text-white px-4 py-2.5 rounded-[10px] font-bold text-[13px] cursor-pointer transition-colors shadow-xs"
            >
              📄 Download Checklist PDF
            </button>
          </div>
        </div>

        {/* Eligibility & Overview */}
        {(dbVisaItem?.eligibility || dbVisaItem?.eligibility_ja) && (
          <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-5 text-xs sm:text-sm text-slate-800 space-y-1">
            <h2 className="font-bold text-[#0B3D91] flex items-center gap-2 text-sm sm:text-base">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.eligibility}</span>
            </h2>
            <p className="leading-relaxed">
              {(isJa && dbVisaItem?.eligibility_ja) ? dbVisaItem.eligibility_ja : dbVisaItem?.eligibility}
            </p>
          </div>
        )}

        {/* AUSTRALIA OFFICIAL SUBCLASS & HOME AFFAIRS REGISTER STATUS */}
        {toCode === 'AU' && (
          <div id="section-subclass" className={`p-4 rounded-xl border text-xs space-y-2 scroll-mt-28 ${
            dbVisaItem?.isLegacy ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-blue-50 border-blue-200 text-blue-950'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-current/20">
              <div className="flex items-center gap-2 font-bold text-sm">
                <span>🇦🇺</span>
                <span>Australian Immigration Registry: {dbVisaItem?.officialName || dbVisaItem?.name}</span>
                {dbVisaItem?.officialCode && (
                  <span className="bg-[#0B3D91] text-white font-mono text-xs px-2 py-0.5 rounded font-black">
                    Subclass {dbVisaItem.officialCode}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {dbVisaItem?.isLegacy ? (
                  <span className="bg-amber-200 text-amber-900 font-bold px-2 py-0.5 rounded text-[11px]">
                    ⚠️ Legacy / Repealed Subclass
                  </span>
                ) : (
                  <span className="bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded text-[11px]">
                    🟢 Official Active Subclass
                  </span>
                )}
                <a
                  href={dbVisaItem?.officialSource || "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline flex items-center gap-1 text-[11px] hover:opacity-80"
                >
                  <span>Home Affairs Register</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {dbVisaItem?.isLegacy ? (
              <p className="leading-relaxed text-[11px]">
                <strong>Important Notice:</strong> Subclass {dbVisaItem?.officialCode || subtypeCode} is repealed or closed to new primary applicants under current Australian migration legislation. Information provided here is maintained for historical record, existing visa condition compliance, and legal audit reference. Check current replacement streams on the official Department of Home Affairs register.
              </p>
            ) : (
              <p className="leading-relaxed text-[11px]">
                Active official Australian visa subclass verified against the Department of Home Affairs legislation (Migration Regulations 1994).
              </p>
            )}
          </div>
        )}

        {/* USA OFFICIAL VISA CLASSIFICATION & STATE DEPARTMENT / USCIS REGISTER STATUS */}
        {toCode === 'US' && (
          <div id="section-subclass" className={`p-4 rounded-xl border text-xs space-y-2.5 scroll-mt-28 ${
            dbVisaItem?.isVisa === false
              ? 'bg-purple-50 border-purple-300 text-purple-950'
              : dbVisaItem?.isLegacy
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-blue-50 border-blue-200 text-blue-950'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-current/20">
              <div className="flex items-center gap-2 font-bold text-sm flex-wrap">
                <span>🇺🇸</span>
                <span>
                  {dbVisaItem?.isVisa === false
                    ? `U.S. Immigration Programme / Pathway: ${dbVisaItem?.officialName || dbVisaItem?.name}`
                    : `U.S. Official Visa Classification: ${dbVisaItem?.officialName || dbVisaItem?.name}`}
                </span>
                {dbVisaItem?.officialCode && (
                  <span className="bg-[#0B3D91] text-white font-mono text-xs px-2 py-0.5 rounded font-black">
                    {dbVisaItem?.isVisa === false ? `Code ${dbVisaItem.officialCode}` : `Class ${dbVisaItem.officialCode}`}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {dbVisaItem?.isVisa === false ? (
                  <span className="bg-purple-200 text-purple-950 font-bold px-2 py-0.5 rounded text-[11px]">
                    📋 {dbVisaItem?.programmeCategory || 'Non-Visa Programme / Set-Aside / Form'}
                  </span>
                ) : dbVisaItem?.isLegacy ? (
                  <span className="bg-amber-200 text-amber-900 font-bold px-2 py-0.5 rounded text-[11px]">
                    ⚠️ Legacy / Historical Visa Class
                  </span>
                ) : (
                  <span className="bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded text-[11px]">
                    🟢 Official Active INA Visa Classification
                  </span>
                )}
                <a
                  href={dbVisaItem?.officialSource || "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/all-visa-categories.html"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline flex items-center gap-1 text-[11px] hover:opacity-80"
                >
                  <span>{dbVisaItem?.isVisa === false ? 'Official USCIS / DHS Portal' : 'State Department Directory'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {dbVisaItem?.isVisa === false && (
              <div className="p-2.5 bg-white/80 rounded-lg border border-purple-200 text-[11px] leading-relaxed">
                <strong>Important Distinction (Not a Standalone Visa Subclass):</strong> {dbVisaItem?.programmeNote || 'This entry is an official United States immigration programme, EB-5 reserved visa set-aside, USCIS petition form, humanitarian relief status, or visa-exempt travel authorization — it is NOT a standalone consular visa subclass.'}
              </div>
            )}

            {dbVisaItem?.isLegacy ? (
              <p className="leading-relaxed text-[11px]">
                <strong>Important Notice:</strong> {dbVisaItem?.programmeNote || `Classification ${dbVisaItem?.officialCode || subtypeCode} is a historical, legacy, or sunset category under the Immigration and Nationality Act (INA), not active for new general filings.`}
              </p>
            ) : (
              <p className="leading-relaxed text-[11px]">
                Verified against the Immigration and Nationality Act (INA), U.S. Citizenship and Immigration Services (USCIS) policy manual, and U.S. Department of State Foreign Affairs Manual (9 FAM).
              </p>
            )}

            <div className="pt-2 border-t border-current/15 text-[11px] text-slate-700 leading-relaxed">
              <strong>Clarification on Regional Migration:</strong> Unlike Australia&apos;s Regional Migration, Designated Regional Areas/Postcodes, or DAMA subclasses, the United States does not have a regional visa subclass system. The closest U.S. equivalents are <strong>EB-5 Targeted Employment Areas (TEA: Rural / High-Unemployment / Infrastructure)</strong>, <strong>H-2A/H-2B labor certification areas</strong>, and the <strong>EB-5 Regional Center Program</strong> — these are investment set-asides, geographical designations, or statutory programs rather than separate visa subclasses.
            </div>
          </div>
        )}

        {/* CANADA OFFICIAL IRCC STREAM & IMMIGRATION PROGRAM REGISTER STATUS */}
        {toCode === 'CA' && (
          <div id="section-subclass" className={`p-4 rounded-xl border text-xs space-y-3 scroll-mt-28 ${
            dbVisaItem?.isLegacy ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-red-50/70 border-red-200 text-red-950'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-current/20">
              <div className="flex items-center gap-2 font-bold text-sm flex-wrap">
                <span>🇨🇦</span>
                <span>{dbVisaItem?.officialName || dbVisaItem?.name}</span>
                {dbVisaItem?.officialCode && (
                  <span className="bg-red-800 text-white font-mono text-xs px-2 py-0.5 rounded font-black">
                    {dbVisaItem.officialCode}
                  </span>
                )}
                {dbVisaItem?.record_type && (
                  <span className="bg-white/90 text-red-900 border border-red-300 text-[10px] font-bold px-2 py-0.5 rounded">
                    {dbVisaItem.record_type}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {dbVisaItem?.intakeStatus && (
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    dbVisaItem.intakeStatus === 'Active' ? 'bg-emerald-200 text-emerald-900' :
                    dbVisaItem.intakeStatus === 'Paused' ? 'bg-amber-200 text-amber-900' :
                    'bg-red-200 text-red-900'
                  }`}>
                    {dbVisaItem.intakeStatus}
                  </span>
                )}
                <span className="text-[10px] font-mono bg-white/60 px-2 py-0.5 rounded border">
                  Last Verified: {dbVisaItem?.lastVerifiedDate || 'Oct 30, 2026'}
                </span>
                <a
                  href={dbVisaItem?.officialSource || "https://www.canada.ca/en/immigration-refugees-citizenship/services/come-canada.html"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline flex items-center gap-1 text-[11px] hover:opacity-80"
                >
                  <span>IRCC Official Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {dbVisaItem?.programmeNote && (
              <div className="p-2.5 bg-white/90 rounded-lg border border-red-200 text-[11px] text-red-950 leading-relaxed">
                <strong>Programme Note:</strong> {dbVisaItem.programmeNote}
              </div>
            )}

            {dbVisaItem?.communityDetails && (
              <div className="p-3 bg-white rounded-xl border border-teal-300 space-y-2 text-xs">
                <div className="font-extrabold text-teal-950 flex items-center gap-1.5">
                  <span>🌄</span>
                  <span>IRCC Designated Regional Community Boundary & Employer Details ({dbVisaItem.communityDetails.communityCode})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-800">
                  <div><strong>Province:</strong> {dbVisaItem.communityDetails.province}</div>
                  <div><strong>Participating Pilot:</strong> {dbVisaItem.communityDetails.participatingPilot}</div>
                  <div className="sm:col-span-2"><strong>Municipality / Eligible Area:</strong> {dbVisaItem.communityDetails.municipalityEligibleArea}</div>
                  <div className="sm:col-span-2"><strong>Designated Employer List:</strong> {dbVisaItem.communityDetails.designatedEmployerList}</div>
                  <div className="sm:col-span-2"><strong>Eligible Occupations:</strong> {dbVisaItem.communityDetails.eligibleOccupations}</div>
                </div>
                <div className="pt-1 flex items-center justify-between text-[11px]">
                  <a href={dbVisaItem.communityDetails.officialBoundaryMapURL} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-bold underline flex items-center gap-1">
                    <span>Official Boundary Map & Pilot Guidelines ↗</span>
                  </a>
                  <span className="bg-teal-100 text-teal-900 font-semibold px-2 py-0.5 rounded">Status: {dbVisaItem.communityDetails.status}</span>
                </div>
              </div>
            )}

            {/* Canada Regional Clarification Warning Box */}
            <div className="p-3 bg-white/95 rounded-xl border border-red-200 text-[11px] text-slate-800 leading-relaxed space-y-1">
              <strong className="text-red-900 block">Canada Regional Clarification:</strong>
              {heavy.canada.CA_REGIONAL_WARNING_TEXT}
            </div>

            {/* Official IRCC Reference Links */}
            {heavy.canada.CA_IRCC_REFERENCE_LINKS && heavy.canada.CA_IRCC_REFERENCE_LINKS.length > 0 && (
              <div className="pt-2 border-t border-red-200">
                <strong className="text-[11px] text-red-950 block mb-1">Official IRCC & Government Reference Portals (Top 10):</strong>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                  {heavy.canada.CA_IRCC_REFERENCE_LINKS.map(link => (
                    <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline flex items-center gap-1 truncate bg-white/80 p-1.5 rounded border border-red-200">
                      <span>• {link.title}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* UK OFFICIAL GOV.UK UKVI IMMIGRATION ROUTE, 7 STATUTORY WARNINGS & REGIONAL SPONSOR DIRECTORY */}
        {toCode === 'GB' && (
          <div id="section-subclass" className={`p-5 rounded-2xl border text-xs space-y-4 scroll-mt-28 ${
            dbVisaItem?.isLegacy || dbVisaItem?.status === 'Closed' ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-indigo-50/80 border-indigo-200 text-indigo-950'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-current/20">
              <div className="flex items-center gap-2 font-bold text-sm flex-wrap">
                <span>🇬🇧</span>
                <span>Official GOV.UK UKVI Route: {dbVisaItem?.officialName || dbVisaItem?.name}</span>
                {dbVisaItem?.officialCode && (
                  <span className="bg-[#0B3D91] text-white font-mono text-xs px-2 py-0.5 rounded font-black">
                    Code {dbVisaItem.officialCode}
                  </span>
                )}
                {dbVisaItem?.record_type && (
                  <span className="bg-white text-indigo-900 border border-indigo-300 font-mono text-[10px] px-2 py-0.5 rounded font-extrabold">
                    {dbVisaItem.record_type}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {dbVisaItem?.status && (
                  <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                    dbVisaItem.status === 'Active' ? 'bg-emerald-200 text-emerald-900' :
                    dbVisaItem.status === 'Restricted' ? 'bg-purple-200 text-purple-900' :
                    'bg-amber-200 text-amber-900'
                  }`}>
                    {dbVisaItem.status} ({dbVisaItem.application_status || 'OPEN'})
                  </span>
                )}
                {!dbVisaItem?.status && (
                  dbVisaItem?.isLegacy ? (
                    <span className="bg-amber-200 text-amber-900 font-bold px-2 py-0.5 rounded text-[11px]">
                      ⚠️ Legacy / Closed UKVI Route
                    </span>
                  ) : (
                    <span className="bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded text-[11px]">
                      🟢 Official Active GOV.UK Route
                    </span>
                  )
                )}
                <span className="text-[10px] font-mono bg-white/80 px-2 py-0.5 rounded border border-indigo-200">
                  Verified: {dbVisaItem?.last_verified_at || 'Oct 31, 2026'}
                </span>
                <a
                  href={dbVisaItem?.officialSource || "https://www.gov.uk/browse/visas-immigration"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline flex items-center gap-1 text-[11px] hover:opacity-80"
                >
                  <span>GOV.UK Immigration Rules</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {dbVisaItem?.replaced_by && (
              <div className="p-3 bg-amber-100/90 border border-amber-400 rounded-xl text-xs text-amber-950 font-semibold">
                🔄 <strong>Replaced By Modern Route:</strong> {dbVisaItem.replaced_by}
              </div>
            )}

            {dbVisaItem?.warningBox && (
              <div className="p-3 bg-white/95 border-l-4 border-indigo-700 rounded-r-xl text-[11px] text-slate-900 leading-relaxed font-medium shadow-2xs">
                ⚠️ <strong>UKVI Statutory Route Notice:</strong> {dbVisaItem.warningBox}
              </div>
            )}

            {/* 7 Statutory UK Compliance Warning Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
              <div className="p-2.5 bg-white/90 rounded-xl border border-indigo-200 text-[11px] leading-relaxed">
                <strong className="text-indigo-950 block mb-0.5">1. Regional Work & Salary Rules Warning:</strong>
                {heavy.ukRegional.UK_REGIONAL_WARNING_TEXT}
              </div>
              <div className="p-2.5 bg-white/90 rounded-xl border border-indigo-200 text-[11px] leading-relaxed">
                <strong className="text-indigo-950 block mb-0.5">2. EU Settlement Scheme (EUSS) Warning:</strong>
                {heavy.ukRegional.UK_EUSS_WARNING_TEXT}
              </div>
              <div className="p-2.5 bg-white/90 rounded-xl border border-indigo-200 text-[11px] leading-relaxed">
                <strong className="text-indigo-950 block mb-0.5">3. Hong Kong BN(O) Route Structure Warning:</strong>
                {heavy.ukRegional.UK_BNO_WARNING_TEXT}
              </div>
              <div className="p-2.5 bg-white/90 rounded-xl border border-indigo-200 text-[11px] leading-relaxed">
                <strong className="text-indigo-950 block mb-0.5">4. Ukraine Schemes & UPE Warning:</strong>
                {heavy.ukRegional.UK_UKRAINE_WARNING_TEXT}
              </div>
              <div className="p-2.5 bg-white/90 rounded-xl border border-indigo-200 text-[11px] leading-relaxed">
                <strong className="text-indigo-950 block mb-0.5">5. British Nationality & Registration Warning:</strong>
                {heavy.ukRegional.UK_NATIONALITY_WARNING_TEXT}
              </div>
              <div className="p-2.5 bg-white/90 rounded-xl border border-indigo-200 text-[11px] leading-relaxed">
                <strong className="text-indigo-950 block mb-0.5">6. Permission to Enter & ETA Warning:</strong>
                {heavy.ukRegional.UK_ENTRY_WARNING_TEXT}
              </div>
              <div className="p-2.5 bg-amber-50/90 rounded-xl border border-amber-300 text-[11px] leading-relaxed md:col-span-2">
                <strong className="text-amber-950 block mb-0.5">7. Legacy & Closed UK Routes Warning:</strong>
                {heavy.ukRegional.UK_LEGACY_WARNING_TEXT}
              </div>
            </div>

            {/* UK Regional Jobs & Sponsorship Directory (Supporting Intelligence — Not a Standalone Visa Category) */}
            <div className="pt-3 border-t border-indigo-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-extrabold text-indigo-950 text-xs sm:text-sm">
                    🏢 UK Regional Jobs, Salary Rules & Licensed Sponsor Intelligence (10 Supporting Sections)
                  </h3>
                  <p className="text-[11px] text-slate-600">
                    Supporting employer, salary (37.5-hour week basis), and nation-specific data (Scotland, Wales, Northern Ireland, England) — NOT a separate regional visa subclass.
                  </p>
                </div>
                <a
                  href="https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-indigo-900 text-white rounded-lg text-[11px] font-bold hover:bg-indigo-800 inline-flex items-center gap-1"
                >
                  <span>UKVI Sponsor Register</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                {heavy.ukRegional.REGIONAL_DIRECTORY_SECTIONS.map((sec, idx) => (
                  <a
                    key={idx}
                    href={sec.govUkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-white rounded-xl border border-indigo-200 hover:border-indigo-500 transition-colors block space-y-1"
                  >
                    <div className="font-bold text-indigo-950 text-[11px] flex items-center justify-between gap-1">
                      <span>{idx + 1}. {sec.title}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0 text-indigo-600" />
                    </div>
                    <p className="text-[10px] text-slate-600 line-clamp-2">{sec.dataInfo}</p>
                    <span className="inline-block text-[9px] font-bold bg-indigo-50 text-indigo-800 px-1.5 py-0.5 rounded">
                      {sec.nature}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* AUSTRALIA REGIONAL MIGRATION PATHWAYS, DAMA & DESIGNATED REGIONAL AREAS SECTION */}
        {toCode === 'AU' && (dbVisaItem?.regionalCategory || dbVisaItem?.regionalPathways || dbVisaItem?.damaPathways) && (
          <div id="section-regional" className="bg-gradient-to-br from-teal-50/90 via-emerald-50/50 to-white border-2 border-teal-500/80 rounded-2xl p-5 sm:p-6 space-y-5 scroll-mt-28 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-teal-200">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xl">🌄</span>
                  <h2 className="text-base sm:text-lg font-extrabold text-teal-950">
                    Regional Migration Pathways — {dbVisaItem?.categoryName || 'Australian Regional Migration'}
                  </h2>
                  {dbVisaItem?.regionalCategory && (
                    <span className="bg-teal-900 text-white font-mono text-xs font-black px-2.5 py-0.5 rounded">
                      {dbVisaItem.regionalCategory}
                    </span>
                  )}
                </div>
                <p className="text-xs text-teal-800">
                  Official Department of Home Affairs regional sub-pathways, eligibility differences, DAMA agreements, and designated postcode zones.
                </p>
              </div>
              <a
                href={dbVisaItem?.officialSource || REGIONAL_MIGRATION_INFO.officialSource}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-teal-900 bg-white hover:bg-teal-100 border border-teal-300 px-3 py-1.5 rounded-xl shrink-0 self-start sm:self-auto"
              >
                <span>Official Visa Listing</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Regional Pathways Tabs & Cards (e.g. AUS-491-SN vs AUS-491-FS, AUS-494-ES vs AUS-494-LA, AUS-191-RP vs AUS-191-HK, AUS-485-2PSW, AUS-417/462, or Legacy 489/887/187) */}
            {dbVisaItem?.regionalPathways && dbVisaItem.regionalPathways.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-teal-900">
                    Official Sub-Pathways ({dbVisaItem.regionalPathways.length} Streams)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {dbVisaItem.regionalPathways.map((p: any, idx: number) => (
                      <button
                        key={p.code}
                        onClick={() => setActivePathwayTab(idx)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          activePathwayTab === idx
                            ? 'bg-teal-900 text-white shadow-xs'
                            : 'bg-white text-teal-900 border border-teal-300 hover:bg-teal-100'
                        }`}
                      >
                        {p.code}
                      </button>
                    ))}
                  </div>
                </div>

                {/* All Sub-Pathways Comparison Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dbVisaItem.regionalPathways.map((pathway: any, idx: number) => {
                    const isFocused = activePathwayTab === idx;
                    return (
                      <div
                        key={pathway.code}
                        onClick={() => setActivePathwayTab(idx)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                          isFocused
                            ? 'bg-white border-2 border-teal-700 shadow-sm'
                            : 'bg-white/80 border-teal-200 hover:border-teal-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-black bg-teal-100 text-teal-950 px-2.5 py-0.5 rounded border border-teal-300">
                            {pathway.code}
                          </span>
                          {pathway.isCurrent ? (
                            <span className="text-[11px] font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded">
                              🟢 Current Active Pathway
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                              📜 Closed / Legacy Route
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-sm text-slate-900">{pathway.name}</h3>
                        <p className="text-xs text-slate-700 leading-relaxed">{pathway.description}</p>
                        {pathway.eligibilityDiff && (
                          <div className="p-2.5 bg-teal-50/90 border border-teal-200 rounded-lg text-[11px] text-teal-950 leading-relaxed">
                            <strong className="block text-teal-900 mb-0.5">Key Eligibility & Stream Difference:</strong>
                            {pathway.eligibilityDiff}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DAMA (Designated Area Migration Agreement) Pathways Block */}
            {dbVisaItem?.damaPathways && dbVisaItem.damaPathways.length > 0 && (
              <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🤝</span>
                    <h3 className="font-extrabold text-xs sm:text-sm text-indigo-950">
                      Designated Area Migration Agreement (DAMA) Pathways (AUS-REG-05)
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold bg-indigo-100 text-indigo-900 px-2.5 py-0.5 rounded border border-indigo-300">
                    DAMA = Regional Agreement (Not a Separate Visa Subclass)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {dbVisaItem.damaPathways.map((dama: any) => (
                    <div key={dama.code} className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1.5 shadow-2xs">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[11px] font-black bg-indigo-900 text-white px-2 py-0.5 rounded">
                          {dama.code}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          Current
                        </span>
                      </div>
                      <div className="font-bold text-xs text-slate-900">{dama.name}</div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{dama.description}</p>
                    </div>
                  ))}
                </div>
                <div className="text-[11px] text-indigo-950 bg-white/90 p-2.5 rounded-lg border border-indigo-200">
                  <strong>Active Australian DAMA Regions:</strong> {REGIONAL_MIGRATION_INFO.damaRegionsList.join(' · ')}
                </div>
              </div>
            )}

            {/* Designated Regional Areas (Category 2 vs Category 3) */}
            {dbVisaItem?.regionalAreas && dbVisaItem.regionalAreas.length > 0 && (
              <div className="bg-white border border-teal-200 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-extrabold text-xs sm:text-sm text-teal-950 flex items-center gap-1.5">
                    <span>📍</span>
                    <span>Designated Regional Australia Areas (Category 2 & Category 3)</span>
                  </h3>
                  <span className="text-[11px] font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                    Excludes Sydney, Melbourne & Brisbane
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {dbVisaItem.regionalAreas.map((areaText: string, i: number) => (
                    <div key={i} className="p-3 bg-teal-50/60 border border-teal-200 rounded-lg text-slate-800 leading-relaxed">
                      <span className="font-bold text-teal-950 block mb-0.5">
                        {i === 0 ? '🏙️ Category 2 – Cities & Major Regional Centres:' : '🗺️ Category 3 – Regional Centres & Other Regional Areas:'}
                      </span>
                      {areaText}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Regional Note */}
            {dbVisaItem?.regionalNote && (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 leading-relaxed">
                <strong>📌 Official Regional Migration Note:</strong> {dbVisaItem.regionalNote}
              </div>
            )}
          </div>
        )}

        {/* 3 MICRO BOXES: GENERAL FINANCIAL PREPARATION GUIDE */}
        <div id="section-financial" className="space-y-4 pt-2 scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <span>💼 Financial, Tax &amp; Bank Documentation Guide</span>
            </h2>
            <span className="text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
              Verify Official Mission Thresholds
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Box 1: Funds Box */}
            <div className="bg-gradient-to-br from-emerald-50/80 to-white border-2 border-emerald-400/80 rounded-2xl p-4 shadow-xs space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm pb-2 border-b border-emerald-200">
                  <span className="text-base">💰</span>
                  <span>Funds &amp; Liquidity Planning</span>
                </div>
                <div className="space-y-2.5 mt-2.5 text-slate-700">
                  <div>
                    <span className="font-bold text-slate-900 block">Financial Sufficiency:</span>
                    <p className="mt-0.5 leading-relaxed">{dbVisaItem?.fundsBox?.minimum || "Not officially verified as a single fixed figure — thresholds depend on destination country, stay length, sponsorship, and visa class. Verify exact figures on the official embassy portal."}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">Statement Window:</span>
                    <p className="mt-0.5 leading-relaxed">{dbVisaItem?.fundsBox?.bankMonths || "Required bank statement duration (e.g., 3 vs 6 months, or conditional supporting ties for U.S. B1/B2) varies by mission. Confirm directly with the consulate or VAC checklist."}</p>
                  </div>
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-950 text-[11px] leading-relaxed">
                    <span className="font-bold block">Source-of-Funds Consistency:</span>
                    {dbVisaItem?.fundsBox?.suddenDeposit || "Unexplained recent lump-sum cash deposits or borrowed funds without supporting source documentation (salary credits, bonus, asset sale) can trigger closer consular scrutiny."}
                  </div>
                </div>
              </div>
              <div className="p-2.5 bg-emerald-100/70 border border-emerald-300 rounded-lg text-[11px] text-emerald-950 font-medium">
                {dbVisaItem?.fundsBox?.example || "Ensure declared savings align realistically with your income and trip budget."}
              </div>
            </div>

            {/* Box 2: ITR Box */}
            <div className="bg-gradient-to-br from-blue-50/80 to-white border-2 border-blue-400/80 rounded-2xl p-4 shadow-xs space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-blue-950 font-bold text-sm pb-2 border-b border-blue-200">
                  <span className="text-base">📄</span>
                  <span>Tax &amp; Income Proof (Category-Dependent)</span>
                </div>
                <div className="space-y-2.5 mt-2.5 text-slate-700">
                  <div>
                    <span className="font-bold text-slate-900 block">Tax Filings:</span>
                    <p className="mt-0.5 leading-relaxed">{dbVisaItem?.itrBox?.years || "Where income verification applies, missions typically ask for recent tax returns (ITR-V / tax transcripts), salary slips, or business registration documents."}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">Application Reconciliation:</span>
                    <p className="mt-0.5 leading-relaxed">{dbVisaItem?.itrBox?.match || "Declared income on your visa form should match your employment letter, salary credits, and tax filings."}</p>
                  </div>
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px] leading-relaxed">
                    <span className="font-bold block text-amber-950">Alternative Evidence:</span>
                    {dbVisaItem?.itrBox?.noItr || "If you are a student, dependent, or below tax filing threshold, check the official mission rules for sponsor proof or Form 26AS / employer letters."}
                  </div>
                </div>
              </div>
              <div className="p-2.5 bg-blue-100/70 border border-blue-300 rounded-lg text-[11px] text-blue-950 font-medium">
                Confirm exact document rules on the official embassy portal before submission.
              </div>
            </div>

            {/* Box 3: Bank Box */}
            <div className="bg-gradient-to-br from-indigo-50/80 to-white border-2 border-indigo-400/80 rounded-2xl p-4 shadow-xs space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-indigo-950 font-bold text-sm pb-2 border-b border-indigo-200">
                  <span className="text-base">🏦</span>
                  <span>Bank Statements &amp; Certification</span>
                </div>
                <div className="space-y-2.5 mt-2.5 text-slate-700">
                  <div>
                    <span className="font-bold text-slate-900 block">Stamping &amp; Format:</span>
                    <p className="mt-0.5 leading-relaxed">{dbVisaItem?.bankBox?.months || "Some missions/VACs request bank-stamped statements while others accept digital PDFs or do not collect statements upfront. Check the official mission instructions."}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">Regular Cash Flow:</span>
                    <p className="mt-0.5 leading-relaxed">{dbVisaItem?.bankBox?.regularCredit || "Consistent salary or business cash flow demonstrates ongoing home-country economic ties."}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">Fixed Deposits &amp; Assets:</span>
                    <p className="mt-0.5 leading-relaxed">{dbVisaItem?.bankBox?.fd || "Where liquid assets are reviewed, unencumbered savings and clearly documented investments carry stronger evidentiary value."}</p>
                  </div>
                  <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-lg text-[11px] text-slate-800 leading-relaxed">
                    <span className="font-bold block text-slate-900">Source Documentation:</span>
                    {dbVisaItem?.bankBox?.source || "Keep supporting receipts for legitimate windfalls (bonuses, property sales, or family support deeds) if asked."}
                  </div>
                </div>
              </div>
              <div className="p-2.5 bg-indigo-100/70 border border-indigo-300 rounded-lg text-[11px] text-indigo-950 font-medium">
                Adjudication is case-by-case; requirements can change without notice.
              </div>
            </div>
          </div>
        </div>

        {/* MANDATORY SECTION: Information Required in Application Form */}
        <div id="section-info-req" className="space-y-4 pt-2 scroll-mt-28">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#0B3D91]" />
              <span>{t.infoRequired}</span>
            </h2>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">Mandatory Data</span>
          </div>

          <p className="text-xs text-slate-600">
            {isJa ? '公式オンラインビザ申請フォームへの入力前に、以下の基本情報を手元にご用意ください:' : 'Keep the following key biographic, financial, and travel details ready before filling the official online visa form:'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {infoReqList.map((item: string, idx: number) => (
              <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-[#0B3D91] font-bold flex items-center justify-center shrink-0 text-[10px]">
                  {idx + 1}
                </span>
                <span className="mt-0.5 leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Required Documents Checklist with Interactive Checkboxes */}
        <div id="section-docs" className="space-y-4 pt-4 border-t border-slate-200 scroll-mt-28">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <span>📄 {t.requiredDocs}</span>
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              {Object.keys(checkedDocs).filter(k => checkedDocs[Number(k)]).length} {isJa ? '/' : 'of'} {docsList.length} {t.checkedCount}
            </span>
          </div>

          <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            <strong>Official Verification Notice:</strong> Document requirements vary by visa subclass, nationality, and consular post and can change without notice. Always confirm the final checklist directly on the official destination embassy website.
          </p>

          <div className="space-y-2">
            {docsList.map((doc: string, idx: number) => {
              const isChecked = Boolean(checkedDocs[idx]);
              return (
                <div 
                  key={idx} 
                  onClick={() => toggleDocCheck(idx)}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-colors cursor-pointer text-xs sm:text-sm font-medium ${
                    isChecked ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                    isChecked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                  }`}>
                    {isChecked ? <Check className="w-3.5 h-3.5" /> : null}
                  </div>
                  <span>{doc}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step-by-Step Process */}
        <div id="section-steps" className="space-y-4 pt-4 border-t border-slate-200 scroll-mt-28">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
            <span>📝 {t.steps}</span>
          </h2>

          <div className="space-y-3">
            {stepsList.map((step: string, idx: number) => (
              <div key={idx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800">
                <span className="w-6 h-6 rounded-full bg-[#0B3D91] text-white font-bold flex items-center justify-center shrink-0 text-xs">
                  {idx + 1}
                </span>
                <span className="mt-0.5 leading-relaxed">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Interview Tips / Advisory */}
        {dbVisaItem?.tips && (
          <div id="section-tips" className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-xs sm:text-sm text-amber-900 space-y-1 scroll-mt-28">
            <h3 className="font-bold flex items-center gap-2 text-amber-950">
              💡 {t.tips}
            </h3>
            <p className="leading-relaxed">
              {typeof dbVisaItem.tips === 'string' ? dbVisaItem.tips : (dbVisaItem.tips as string[]).join(' ')}
            </p>
          </div>
        )}

        {/* Dynamic Gemini AI / Database FAQs */}
        <div id="section-faqs" className="space-y-4 pt-4 border-t border-slate-200 scroll-mt-28">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex flex-wrap items-center gap-2 min-w-0">
              <span className="break-words">❓ {t.faqs} ({fromCode} → {toCode})</span>
              {faqs.length > 0 && (
                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full shrink-0">
                  {filteredFaqs.length} {filteredFaqs.length === 1 ? 'question' : 'questions'}
                </span>
              )}
            </h2>

            {/* FAQ Search Input */}
            {faqs && faqs.length > 0 && (
              <div className="relative w-full sm:w-72 z-20 scroll-mt-24 sm:scroll-mt-28">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={faqSearchQuery}
                  onFocus={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    if (rect.top < 88 && typeof window !== 'undefined') {
                      window.scrollBy({ top: rect.top - 96, behavior: 'smooth' });
                    }
                  }}
                  onChange={(e) => setFaqSearchQuery(e.target.value)}
                  placeholder={isJa ? "FAQを検索..." : "Search FAQs..."}
                  className="w-full min-h-[44px] pl-10 pr-10 py-2.5 sm:py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91] focus:bg-white text-slate-800 touch-manipulation"
                />
                {faqSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setFaqSearchQuery('')}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 active:bg-slate-200/60 rounded-full cursor-pointer touch-manipulation"
                    title="Clear search"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {faqLoading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-14 bg-slate-100 rounded-xl"></div>
              <div className="h-14 bg-slate-100 rounded-xl"></div>
            </div>
          ) : filteredFaqs && filteredFaqs.length > 0 ? (
            <div className="space-y-3">
              {filteredFaqs.map((faq, index) => {
                const questionText = faq.q || faq.question;
                const answerText = faq.a || faq.answer;
                const isOpen = openFaqIndex === index;

                return (
                  <div key={index} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 hover:border-slate-300 transition-colors">
                    <button 
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full min-h-[52px] text-left px-4 py-3.5 sm:px-5 sm:py-4 font-semibold text-slate-900 flex items-start sm:items-center justify-between gap-3 sm:gap-4 hover:bg-slate-100 active:bg-slate-200/70 transition-colors cursor-pointer touch-manipulation text-xs sm:text-sm"
                    >
                      <span className="flex-1 min-w-0 whitespace-normal break-words leading-snug sm:leading-relaxed pr-1">
                        {questionText}
                      </span>
                      <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 font-bold shrink-0 flex items-center justify-center text-base shadow-2xs mt-0.5 sm:mt-0">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5 text-xs sm:text-sm text-slate-600 bg-white border-t border-slate-100 leading-relaxed whitespace-normal break-words">
                        {answerText}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : faqs && faqs.length > 0 && faqSearchQuery ? (
            <div className="text-center py-6 px-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <p className="text-xs sm:text-sm text-slate-600 font-medium break-words">
                No questions found matching "<span className="font-bold text-slate-900">{faqSearchQuery}</span>"
              </p>
              <button
                type="button"
                onClick={() => setFaqSearchQuery('')}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-xs sm:text-sm font-semibold text-[#0B3D91] inline-flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation transition-colors"
              >
                Clear FAQ Search
              </button>
            </div>
          ) : (
            <div className="text-xs text-slate-500 italic">No custom FAQs generated for this route yet. Refer to official embassy guidelines.</div>
          )}
        </div>

        {/* Official Embassy, Consulate & Authorized VAC Contact Details */}
        {(() => {
          const embassyData = getEmbassyInfo(toCode, fromCode);
          const safeOfficialUrl =
            embassyData.officialWebsite &&
            /^https?:\/\//i.test(embassyData.officialWebsite) &&
            !embassyData.officialWebsite.includes('google.com/search')
              ? embassyData.officialWebsite
              : null;
          return (
            <div id="section-embassy" className="space-y-4 pt-4 border-t border-slate-200 scroll-mt-28">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#0B3D91]" />
                  <span>{t.embassy} ({embassyData.country})</span>
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                    embassyData.verificationStatus === 'VERIFIED'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : embassyData.verificationStatus === 'PARTIAL_UNVERIFIED_BRANCHES'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-300'
                  }`}>
                    {embassyData.verificationStatus === 'VERIFIED'
                      ? `Official Record • ${embassyData.lastVerifiedDate || 'Check portal'}`
                      : embassyData.verificationStatus === 'PARTIAL_UNVERIFIED_BRANCHES'
                      ? `Partially Verified • ${embassyData.lastVerifiedDate || 'Check portal'}`
                      : 'Unverified Mission Details — Confirm Officially'}
                  </span>
                  {embassyData.vfs && (
                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                      {embassyData.vfs}
                    </span>
                  )}
                </div>
              </div>

              {dbVisaItem?.embassy?.tokyo && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs space-y-1">
                  <span className="font-bold text-[#0B3D91] block">🏛️ 日本国内の在日インド大使館・領事館情報 (Tokyo & Osaka):</span>
                  <p className="text-slate-800 font-medium">{dbVisaItem.embassy.tokyo}</p>
                  {dbVisaItem.embassy.osaka && <p className="text-slate-800 font-medium">{dbVisaItem.embassy.osaka}</p>}
                </div>
              )}

              {safeOfficialUrl ? (
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-[#0B3D91]" />
                    {t.officialGovLink}:
                  </span>
                  <a 
                    href={safeOfficialUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="font-bold text-[#0B3D91] hover:underline flex items-center gap-1 break-all"
                  >
                    <span>{safeOfficialUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              ) : (
                <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs text-amber-950 font-medium">
                  Official portal link is not yet verified for this mission — please verify on the official government foreign ministry website.
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {embassyData.inIndia.map((item, idx) => {
                  const hasValidMap = item.verificationStatus !== 'UNVERIFIED' && isVerifiedHttpsMapUrl(item.map);
                  const hasRealPhone = isRealPhoneContact(item.phone);
                  const hasRealEmail = isRealEmailContact(item.email);
                  const safeItemWebsite =
                    item.website &&
                    /^https?:\/\//i.test(item.website) &&
                    !item.website.includes('google.com/search')
                      ? item.website
                      : null;

                  return (
                    <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-shadow shadow-xs space-y-2 text-xs text-slate-700">
                      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                            <Building2 className="w-4 h-4 text-[#0B3D91] shrink-0" />
                            <span>{item.city}</span>
                          </h3>
                          {item.officeType && (
                            <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wide text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                              {getMissionTypeLabel(item.officeType)}
                            </span>
                          )}
                        </div>
                        {hasValidMap && item.map && (
                          <a 
                            href={item.map} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-[#0B3D91] hover:underline flex items-center gap-1 font-semibold text-[11px] shrink-0"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Google Maps</span>
                          </a>
                        )}
                      </div>

                      <div className="space-y-1.5 text-slate-600">
                        <p className="flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">
                            {item.verificationStatus === 'UNVERIFIED' ? 'Please verify on the official embassy website.' : item.address}
                          </span>
                        </p>

                        <p className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {hasRealPhone ? (
                            <a href={`tel:${item.phone}`} className="text-slate-800 font-semibold hover:text-[#0B3D91] transition-colors">
                              {item.phone}
                            </a>
                          ) : (
                            <span className="text-slate-500">Please verify on the official embassy website.</span>
                          )}
                        </p>

                        {hasRealEmail ? (
                          <p className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <a href={`mailto:${item.email}`} className="text-[#0B3D91] font-semibold hover:underline break-all">
                              {item.email}
                            </a>
                          </p>
                        ) : (
                          <p className="flex items-center gap-2 text-slate-500">
                            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>Contact via official embassy portal</span>
                          </p>
                        )}

                        {item.timings && (
                          <p className="flex items-center gap-2 text-slate-500">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{item.timings}</span>
                          </p>
                        )}

                        {item.jurisdiction && (
                          <p className="text-[11px] text-slate-500">
                            <strong className="text-slate-700">Jurisdiction:</strong> {item.jurisdiction}
                          </p>
                        )}

                        {safeItemWebsite && (
                          <p className="flex items-center gap-2">
                            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <a 
                              href={safeItemWebsite} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-[#0B3D91] font-semibold hover:underline flex items-center gap-1 break-all"
                            >
                              <span>{safeItemWebsite}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Action Toolbar: Print / Email Support */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-100 p-4 rounded-2xl no-print">
          <button 
            onClick={() => window.print()}
            className="w-full sm:w-auto px-5 py-2.5 bg-slate-800 text-white font-bold rounded-xl text-xs hover:bg-slate-900 transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            🖨️ {t.downloadChecklist}
          </button>

          <a 
            href={`mailto:contact@visaapply.org?subject=Query regarding ${guideTitle}`}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#0B3D91] text-white font-bold rounded-xl text-xs hover:bg-[#09327a] transition-colors flex items-center justify-center gap-2 shadow-sm text-center"
          >
            <Mail className="w-4 h-4" />
            <span>{t.contact}</span>
          </a>
        </div>

        <div className="mt-4 bg-yellow-50 border border-yellow-200 p-4 rounded-xl text-xs text-slate-700">
          {t.disclaimer}
        </div>

        {/* Bottom Back Navigation Bar */}
        <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => navigate(`/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}-${categoryCode}`)} 
              className="flex items-center gap-2 px-4 py-2.5 bg-[#0B3D91] text-white rounded-xl hover:bg-[#09327a] text-xs sm:text-sm font-bold cursor-pointer shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              Back to {categoryCode.charAt(0).toUpperCase() + categoryCode.slice(1)} Visas
            </button>
            <button 
              onClick={() => navigate(`/${fromCode.toLowerCase()}-to-${toCode.toLowerCase()}`)} 
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-200 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Back to {fromCountry.name} to {toCountry.name} Categories
            </button>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
            className="text-xs text-[#0B3D91] font-bold hover:underline cursor-pointer"
          >
            ↑ Back to Top
          </button>
        </div>
      </div>

      <VisaUpdatesSignup />
    </div>
  );
}

// ----------------------------------------------------
// Visa Updates Email Signup Form
// ----------------------------------------------------
function VisaUpdatesSignup() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    try {
      const existing = localStorage.getItem('visa_update_subscribers');
      const subscribers = existing ? JSON.parse(existing) : [];
      if (!subscribers.includes(email)) {
        subscribers.push(email);
        localStorage.setItem('visa_update_subscribers', JSON.stringify(subscribers));
      }
    } catch (e) {
      console.error(e);
    }

    setSubscribed(true);
  };

  return (
    <div className="mt-10 bg-gradient-to-r from-[#0B3D91] to-[#072a68] rounded-2xl p-8 text-white shadow-lg">
      <div className="max-w-xl mx-auto text-center space-y-4">
        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mx-auto text-blue-200">
          <Mail className="w-6 h-6" />
        </div>
        <h3 className="text-2xl font-bold tracking-tight">Get Visa Policy & Fee Updates</h3>
        <p className="text-blue-100 text-sm">
          Stay informed about sudden changes in visa fees, document checklists, and processing times for your favorite travel destinations.
        </p>

        {subscribed ? (
          <div className="p-4 bg-emerald-500/20 border border-emerald-400/30 rounded-xl text-emerald-200 text-sm font-semibold flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>Subscribed successfully! You will receive visa requirement updates.</span>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address..."
              required
              className="flex-1 px-4 py-3 bg-white text-slate-900 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 placeholder-slate-400"
            />
            <button 
              type="submit"
              className="px-6 py-3 bg-amber-400 text-slate-950 font-bold rounded-xl text-sm hover:bg-amber-300 transition-colors shadow-md shrink-0 cursor-pointer"
            >
              Subscribe
            </button>
          </form>
        )}
        <p className="text-xs text-blue-200/70">No spam. Unsubscribe anytime. Official contact: <a href="mailto:contact@visaapply.org" className="underline hover:text-white">contact@visaapply.org</a></p>
      </div>
    </div>
  );
}

