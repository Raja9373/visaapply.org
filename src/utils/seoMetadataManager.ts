import { CANONICAL_15_LANG_CODES } from '../i18n/config.js';
import { getCanonicalBaseOrigin, getLangFromUrlPath } from './autoLanguage.js';
import {
  CANONICAL_ACTIVE_COUNTRY_SET,
  CANONICAL_PUBLISHED_EDITORIAL_GUIDES,
  isCanonicalVerifiedBilateralRoute,
} from '../data/canonicalSsrCatalog.js';
import { getCountryBySlug } from '../data/countrySlugRegistry.js';
import { getTopCorridorBySlug } from '../data/topCorridors20.js';
import { ALL_PROGRAMMATIC_HUBS, getProgrammaticHubByPath } from '../data/passportHubs20.js';
import {
  VISA_AUTOFILL_DESCRIPTION,
  VISA_AUTOFILL_ROUTE_PATH,
  VISA_AUTOFILL_TITLE,
} from '../data/visaAutofillConfig.js';
import {
  HOMEPAGE_SEO_DESCRIPTION,
  HOMEPAGE_SEO_TITLE,
} from '../data/homepageSeoConfig.js';
import {
  PET_TRAVEL_BREADCRUMB_NAME,
  PET_TRAVEL_DESCRIPTION,
  PET_TRAVEL_ROUTE_PATH,
  PET_TRAVEL_TITLE,
} from '../data/petTravelConfig.js';
import {
  INTAKES_2027_BREADCRUMB_NAME,
  INTAKES_2027_DESCRIPTION,
  INTAKES_2027_ROUTE_PATH,
  INTAKES_2027_TITLE,
} from '../data/intakes2027.js';
import {
  SCHENGEN_CALC_BREADCRUMB_NAME,
  SCHENGEN_CALC_DESCRIPTION,
  SCHENGEN_CALC_ROUTE_PATH,
  SCHENGEN_CALC_TITLE,
} from '../data/schengenCalculator.js';
import {
  CUSTOMS_DUTY_BREADCRUMB_NAME,
  CUSTOMS_DUTY_DESCRIPTION,
  CUSTOMS_DUTY_ROUTE_PATH,
  CUSTOMS_DUTY_TITLE,
} from '../data/customsDutyRules.js';
import {
  IDP_BREADCRUMB_NAME,
  IDP_DESCRIPTION,
  IDP_ROUTE_PATH,
  IDP_TITLE,
} from '../data/drivingPermitRules.js';

export interface SeoMetadataPayload {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  googlebot: string;
  bingbot: string;
  ogType: 'website' | 'article';
  ogSiteName: string;
  ogLocale: string;
  ogTitle: string;
  ogDescription: string;
  ogUrl: string;
  ogImage: string;
  ogImageSecureUrl: string;
  ogImageType: string;
  ogImageWidth: string;
  ogImageHeight: string;
  ogImageAlt: string;
  twitterCard: 'summary_large_image' | 'summary';
  twitterSite: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterImageAlt: string;
}

export interface MandatorySeoTagSpec {
  id: string;
  field: keyof SeoMetadataPayload;
  selector: string;
  attribute: 'textContent' | 'content' | 'href';
  minLength?: number;
  mustMatchPrefix?: string;
  description: string;
}

/**
 * Authoritative list of mandatory SEO tags checked before rendering every route.
 */
export const MANDATORY_SEO_TAG_LIST: ReadonlyArray<MandatorySeoTagSpec> = [
  {
    id: 'title',
    field: 'title',
    selector: 'title',
    attribute: 'textContent',
    minLength: 15,
    description: 'Document <title> tag (branded, non-empty)',
  },
  {
    id: 'meta:description',
    field: 'description',
    selector: 'meta[name="description"]',
    attribute: 'content',
    minLength: 50,
    description: 'Primary <meta name="description"> tag (50+ chars)',
  },
  {
    id: 'link:canonical',
    field: 'canonical',
    selector: 'link[rel="canonical"]',
    attribute: 'href',
    mustMatchPrefix: 'https://www.visaapply.org',
    description: 'Canonical URL <link rel="canonical">',
  },
  {
    id: 'meta:robots',
    field: 'robots',
    selector: 'meta[name="robots"]',
    attribute: 'content',
    minLength: 5,
    description: 'Crawler directive <meta name="robots">',
  },
  {
    id: 'meta:googlebot',
    field: 'googlebot',
    selector: 'meta[name="googlebot"]',
    attribute: 'content',
    minLength: 5,
    description: 'Googlebot directive <meta name="googlebot">',
  },
  {
    id: 'meta:bingbot',
    field: 'bingbot',
    selector: 'meta[name="bingbot"]',
    attribute: 'content',
    minLength: 5,
    description: 'Bingbot directive <meta name="bingbot">',
  },
  {
    id: 'og:type',
    field: 'ogType',
    selector: 'meta[property="og:type"]',
    attribute: 'content',
    minLength: 4,
    description: 'OpenGraph type <meta property="og:type">',
  },
  {
    id: 'og:site_name',
    field: 'ogSiteName',
    selector: 'meta[property="og:site_name"]',
    attribute: 'content',
    minLength: 5,
    description: 'OpenGraph site name <meta property="og:site_name">',
  },
  {
    id: 'og:locale',
    field: 'ogLocale',
    selector: 'meta[property="og:locale"]',
    attribute: 'content',
    minLength: 2,
    description: 'OpenGraph locale <meta property="og:locale">',
  },
  {
    id: 'og:title',
    field: 'ogTitle',
    selector: 'meta[property="og:title"]',
    attribute: 'content',
    minLength: 15,
    description: 'OpenGraph title <meta property="og:title">',
  },
  {
    id: 'og:description',
    field: 'ogDescription',
    selector: 'meta[property="og:description"]',
    attribute: 'content',
    minLength: 50,
    description: 'OpenGraph description <meta property="og:description">',
  },
  {
    id: 'og:url',
    field: 'ogUrl',
    selector: 'meta[property="og:url"]',
    attribute: 'content',
    mustMatchPrefix: 'https://www.visaapply.org',
    description: 'OpenGraph canonical URL <meta property="og:url">',
  },
  {
    id: 'og:image',
    field: 'ogImage',
    selector: 'meta[property="og:image"]',
    attribute: 'content',
    mustMatchPrefix: 'https://www.visaapply.org/',
    description: 'OpenGraph image URL <meta property="og:image">',
  },
  {
    id: 'og:image:secure_url',
    field: 'ogImageSecureUrl',
    selector: 'meta[property="og:image:secure_url"]',
    attribute: 'content',
    mustMatchPrefix: 'https://www.visaapply.org/',
    description: 'OpenGraph secure image URL <meta property="og:image:secure_url">',
  },
  {
    id: 'og:image:type',
    field: 'ogImageType',
    selector: 'meta[property="og:image:type"]',
    attribute: 'content',
    minLength: 5,
    description: 'OpenGraph image MIME type <meta property="og:image:type">',
  },
  {
    id: 'og:image:width',
    field: 'ogImageWidth',
    selector: 'meta[property="og:image:width"]',
    attribute: 'content',
    minLength: 3,
    description: 'OpenGraph image width <meta property="og:image:width">',
  },
  {
    id: 'og:image:height',
    field: 'ogImageHeight',
    selector: 'meta[property="og:image:height"]',
    attribute: 'content',
    minLength: 3,
    description: 'OpenGraph image height <meta property="og:image:height">',
  },
  {
    id: 'og:image:alt',
    field: 'ogImageAlt',
    selector: 'meta[property="og:image:alt"]',
    attribute: 'content',
    minLength: 10,
    description: 'OpenGraph image alt text <meta property="og:image:alt">',
  },
  {
    id: 'twitter:card',
    field: 'twitterCard',
    selector: 'meta[name="twitter:card"]',
    attribute: 'content',
    minLength: 7,
    description: 'Twitter card type <meta name="twitter:card">',
  },
  {
    id: 'twitter:site',
    field: 'twitterSite',
    selector: 'meta[name="twitter:site"]',
    attribute: 'content',
    minLength: 3,
    description: 'Twitter site handle <meta name="twitter:site">',
  },
  {
    id: 'twitter:title',
    field: 'twitterTitle',
    selector: 'meta[name="twitter:title"]',
    attribute: 'content',
    minLength: 15,
    description: 'Twitter title <meta name="twitter:title">',
  },
  {
    id: 'twitter:description',
    field: 'twitterDescription',
    selector: 'meta[name="twitter:description"]',
    attribute: 'content',
    minLength: 50,
    description: 'Twitter description <meta name="twitter:description">',
  },
  {
    id: 'twitter:image',
    field: 'twitterImage',
    selector: 'meta[name="twitter:image"]',
    attribute: 'content',
    mustMatchPrefix: 'https://www.visaapply.org/',
    description: 'Twitter card image <meta name="twitter:image">',
  },
  {
    id: 'twitter:image:alt',
    field: 'twitterImageAlt',
    selector: 'meta[name="twitter:image:alt"]',
    attribute: 'content',
    minLength: 10,
    description: 'Twitter card image alt text <meta name="twitter:image:alt">',
  },
];

export interface SeoValidationReport {
  isValid: boolean;
  route: string;
  canonical: string;
  missingPreRenderTags: string[];
  fixedFields: string[];
  warnings: string[];
  errors: string[];
  checkedAt: string;
}

export const VALID_OG_ASSET_PATHS: ReadonlySet<string> = new Set([
  '/og-image.jpg',
  '/og/us.jpg',
  '/og/flights.jpg',
]);

export function resolveValidOgImageUrl(keyOrUrl?: string): string {
  const base = 'https://www.visaapply.org';
  if (!keyOrUrl || typeof keyOrUrl !== 'string') {
    return `${base}/og-image.jpg`;
  }
  const trimmed = keyOrUrl.trim();
  const normalizedKey = trimmed
    .replace(/^https?:\/\/(?:www\.)?visaapply\.org/i, '')
    .toLowerCase();

  if (VALID_OG_ASSET_PATHS.has(normalizedKey)) {
    return `${base}${normalizedKey}`;
  }
  if (normalizedKey === 'us' || normalizedKey === 'usa' || normalizedKey.includes('/og/us.jpg')) {
    return `${base}/og/us.jpg`;
  }
  if (normalizedKey === 'flights' || normalizedKey.includes('/og/flights.jpg')) {
    return `${base}/og/flights.jpg`;
  }
  return `${base}/og-image.jpg`;
}

const DEFAULT_TITLE = HOMEPAGE_SEO_TITLE;
const DEFAULT_DESCRIPTION = HOMEPAGE_SEO_DESCRIPTION;
const DEFAULT_OG_IMAGE = 'https://www.visaapply.org/og-image.jpg';
const DEFAULT_OG_IMAGE_ALT = 'VisaApply.org - 249 Countries, 61,752 Bilateral Routes';

export interface StaticRouteSeoEntry {
  title: string;
  description: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  breadcrumbName?: string;
}

/**
 * Centralized registry of all static, service, legal, and admin routes.
 */
export const STATIC_ROUTE_SEO_REGISTRY: Record<string, StaticRouteSeoEntry> = {
  '/': {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    breadcrumbName: 'Home',
  },
  '/routes': {
    title: '61,752 Global Visa Routes (2026 Passport Matrix) – VisaApply.org',
    description:
      'Search 61,752 bilateral visa corridors across 249 territories. Check Visa-Free, e-Visa, VOA, and Embassy rules for any passport.',
    breadcrumbName: '61,752 Visa Routes',
  },
  '/flights': {
    title: 'International Flight & Hotel Search (249 Countries) – VisaApply.org',
    description:
      'Search international flights and hotels across 249 territories via Aviasales and Booking.com to check fares directly on partner portals.',
    ogImage: 'https://www.visaapply.org/og/flights.jpg',
    ogImageAlt: 'International Flight & Hotel Search - 249 Countries - VisaApply.org',
    breadcrumbName: 'Flight & Hotel Search (249 Countries)',
  },
  '/blogs': {
    title: '2026 Global Visa Blogs & Travel Guides (249 Countries) – VisaApply.org',
    description:
      'Explore visa guides across 249 countries: official portal links, e-Visa vs VOA comparisons, work permits, student scholarships, and consular interview guides.',
    breadcrumbName: 'Visa Blogs',
  },
  '/golden-visa': {
    title: 'Golden Visa & Residency by Investment (2026) – VisaApply.org',
    description:
      '2026 guide to sovereign Golden Visas in UAE, Portugal, Greece, Italy, Malta, US EB-5, and Caribbean CBI with statutory thresholds.',
    ogImage: 'https://www.visaapply.org/og-image.jpg',
    ogImageAlt: 'Golden Visa & Residency by Investment 2026 - VisaApply.org',
    breadcrumbName: 'Golden Visa',
  },
  '/atlys-vs-visaapply': {
    title: 'Atlys vs VisaApply.org (2026): Fees & Privacy Compared',
    description:
      'Compare Atlys vs VisaApply.org: 249-territory coverage, $0 service fees vs agency markups, zero document storage, and official links.',
    breadcrumbName: 'Atlys vs VisaApply',
  },
  '/dummy-ticket': {
    title: 'Flight & Hotel Reservation Guide for Visa – VisaApply.org',
    description:
      'Independent guide to refundable flight itineraries and hotel reservations for visa applications. Verify current embassy requirements before booking travel.',
    breadcrumbName: 'Flight & Hotel Reservation Guide',
  },
  '/cover-letter-generator': {
    title: 'Free Cover Letter Generator for Visa – VisaApply.org',
    description:
      'Auto-generate a proper formal visa cover letter in English for Schengen, USA, UK, Canada, and 249 nations. Free instant PDF download with ties to home country.',
    breadcrumbName: 'Cover Letter Generator',
  },
  '/embassy-slot-alert': {
    title: 'Embassy Slot Alert - USA / Schengen – VisaApply.org',
    description:
      'Automated 24/7 consular slot tracking on Email for US, Schengen, UK, Canada, and global embassies across 249 countries.',
    breadcrumbName: 'Embassy Slot Alert',
  },
  '/photo-resizer': {
    title: 'Visa Photo Resizer - Free Online – VisaApply.org',
    description:
      'Free online visa photo resizer and cropper. 35x45mm (Schengen/UK), 2x2 inch (USA DS-160), or 51x51mm at 300 DPI. 100% private client-side browser processing.',
    breadcrumbName: 'Visa Photo Resizer',
  },
  '/visa-rejection-appeal': {
    title: 'Visa Rejection Appeal Guide - Why Was Your Visa Rejected? – VisaApply.org',
    description:
      'Diagnose USA, Schengen, UK, or Canada visa refusals. Review fix checklists, re-application timing, and generate a free Visa Appeal Letter PDF.',
    breadcrumbName: 'Visa Rejection Appeal Guide',
  },
  '/sop-generator': {
    title: 'Free SOP Generator for Student Visa – VisaApply.org',
    description:
      'Generate a complete Statement of Purpose (SOP) for Canada, UK, USA, Australia, and Germany student visas. Free instant copy and PDF download.',
    breadcrumbName: 'Free SOP Generator',
  },
  '/visa-tracking': {
    title: 'Track Your Visa Application Status – VisaApply.org',
    description:
      'Track visa application status directly on VFS Global, CEAC (USA), TLScontact (UK), IRCC (Canada), and ImmiAccount portals.',
    breadcrumbName: 'Visa Application Status Tracker',
  },
  '/visa-map': {
    title: 'Global Visa Map - Interactive World Map (249 Passports) – VisaApply.org',
    description:
      'Interactive World Map showing Visa-Free, Visa on Arrival, e-Visa, and Embassy Visa requirements across 249 passports. 100% Free to explore, filter, and share.',
    breadcrumbName: 'Global Visa Map',
  },
  '/multi-country-planner': {
    title: 'Multi-Country Trip Visa Planner (Check All Visas in 1 Min) – VisaApply.org',
    description:
      'Free Multi-Country Trip Planner: select your passport and 2–5 stops to check all visa rules, Schengen overlap, costs, and export a PDF plan.',
    breadcrumbName: 'Multi-Country Trip Planner',
  },
  '/bank-statement-guide': {
    title: 'Bank Statement Guide for Visa - Financial Preparation Guide – VisaApply.org',
    description:
      'Learn how consulates evaluate 6-month bank statements for tourist and student visas, formatting checks, and official funds rules.',
    breadcrumbName: 'Bank Statement Guide for Visa',
  },
  '/travel-insurance-compare': {
    title: 'Travel Insurance Compare - Insurance Criteria for Visas – VisaApply.org',
    description:
      'Compare travel medical insurance criteria including €30,000 Schengen emergency coverage. Verify live quotes directly on insurer portals.',
    breadcrumbName: 'Travel Insurance Compare',
  },
  '/esim-249': {
    title: 'eSIM for 249 Countries - Compare Travel eSIM Providers – VisaApply.org',
    description:
      'Compare Airalo, Holafly, and Nomad travel eSIM providers across 249 countries. Verify current plan pricing and network coverage directly with providers.',
    breadcrumbName: 'eSIM for 249 Countries',
  },
  '/forex-card-compare': {
    title: 'Forex Card Compare - Compare Travel Cards Abroad – VisaApply.org',
    description:
      'Compare Niyo Global, Wise, HDFC ForexPlus, and BookMyForex travel cards and verify current forex markup schedules directly with issuers.',
    breadcrumbName: 'Forex Card Compare',
  },
  '/sponsorship-finder': {
    title: 'Visa Sponsorship Finder (USA, UK, Canada, Australia, Germany) – VisaApply.org',
    description:
      'Free directory of employers sponsoring H1B, UK Skilled Worker, Canada LMIA, Australia TSS 482, and Germany EU Blue Card pathways.',
    breadcrumbName: 'Visa Sponsorship Finder',
  },
  '/work-permit-guide': {
    title: 'Work Permit Guide - Jobs Abroad with Visa Sponsorship – VisaApply.org',
    description:
      'Free Work Permit Guide comparing official sponsorship rules across UAE, Qatar, Saudi Arabia, Germany, Poland, Canada, and Australia.',
    breadcrumbName: 'Work Permit Guide',
  },
  '/student-visa-university': {
    title: 'Student Visa + University Finder (With & Without IELTS) – VisaApply.org',
    description:
      'Free Student Visa and University Finder for USA, UK, Canada, Australia, and Germany with admissions and post-study work rules.',
    breadcrumbName: 'Student Visa + University Finder',
  },
  '/passport-seva-guide': {
    title: 'Passport Seva Guide - New Passport, Renewal, Tatkal – VisaApply.org',
    description:
      '5-step Indian Passport Seva guide for New Passport, Renewal, Tatkal, and Lost Passport steps. Verify fees on passportindia.gov.in.',
    breadcrumbName: 'Passport Seva Guide',
  },
  '/oci-pio-guide': {
    title: 'OCI / PIO Card Guide for NRI - Eligibility & Checklist – VisaApply.org',
    description:
      'OCI / PIO Card guide for applicants in USA, UK, Canada, and Australia covering eligibility, documents, and official VFS/portal checks.',
    breadcrumbName: 'OCI / PIO Card Guide for NRI',
  },
  '/scholarship-finder': {
    title: 'Scholarship Finder (USA, UK, Canada, Australia, Germany) – VisaApply.org',
    description:
      'Free Scholarship Finder comparing Fulbright, Chevening, DAAD, Vanier, and Gates Cambridge awards with official portal deadlines.',
    breadcrumbName: 'Scholarship Finder',
  },
  '/country': {
    title: 'All 249 Countries & Territories Official Visa Portals | VisaApply.org',
    description:
      'Browse all 249 countries and territories grouped by region with verified sovereign government visa portal links, processing windows, and /country/[slug] guides.',
    breadcrumbName: 'All Countries',
  },
  '/immigration': {
    title: 'Global Immigration & Residency Hub (249 Countries) – VisaApply.org',
    description:
      'Explore official Permanent Residency, Citizenship, Work Permits, Family Sponsorship, Business Investor visas, and Digital Nomad residency for all 249 countries.',
    breadcrumbName: 'Global Immigration Hub',
  },
  '/about': {
    title: 'About Us, Editorial Policy & Free Visa Backlink Widget – VisaApply.org',
    description:
      'Learn about VisaApply.org verification standards, E-E-A-T source hierarchy, and embed our free 242-country reference badge.',
    breadcrumbName: 'About Us & Editorial Policy',
  },
  '/backlink-widget': {
    title: 'Free Country Immigration Reference Badge Widget – VisaApply.org',
    description:
      'Embed our free country immigration reference badge on your website displaying canonical verification status and official government portal links.',
    breadcrumbName: 'Free Visa Backlink Widget',
  },
  '/contact': {
    title: 'Contact Us & Consular Support Desk – VisaApply.org',
    description:
      'Get in touch with VisaApply.org editorial and consular research team. Email contact@visaapply.org for visa inquiries, partnerships, or advertising.',
    breadcrumbName: 'Contact Us',
  },
  '/privacy': {
    title: 'Privacy Policy, Cookie & Google AdSense Disclosure – VisaApply.org',
    description:
      'Official Privacy Policy, Google AdSense DART cookie disclosure, and GDPR/DPDP data protection terms for VisaApply.org.',
    breadcrumbName: 'Privacy Policy',
  },
  '/terms': {
    title: 'Terms of Service & Editorial Disclaimer – VisaApply.org',
    description:
      'Official Terms of Service, user responsibilities, and non-governmental consular disclaimer for VisaApply.org.',
    breadcrumbName: 'Terms of Service',
  },
  '/sitemap': {
    title: 'Global Visa Guides & 61,752 Routes Directory [2026] | VisaApply.org',
    description:
      'Browse verified visa requirements, official government portals, and checklists across 242 active country hubs and 6 visa categories.',
    breadcrumbName: 'Visa Guides & Routes Directory',
  },
  '/audit': {
    title: 'Live Database Audit & 249-Country Verification Report – VisaApply.org',
    description:
      'Internal database integrity audit verifying 249 ISO countries, verified statutory visa subclasses, and 61,752 bilateral routes on VisaApply.org.',
    noindex: true,
    breadcrumbName: 'Live Database Audit',
  },
  '/verification': {
    title: 'Consular Data Verification & Official Sources Directory – VisaApply.org',
    description:
      'Verify official government immigration portals, verification statuses, and canonical static catalog integrity across 249 tracked ISO countries on VisaApply.org.',
    breadcrumbName: 'Consular Data Verification',
  },
  '/admin': {
    title: 'Admin Editorial Portal – VisaApply.org',
    description: 'Manage editorial visa guide drafts and review primary-source verification records.',
    noindex: true,
    breadcrumbName: 'Admin Portal',
  },
  '/admin/login': {
    title: 'Admin Login – VisaApply.org',
    description: 'Restricted administrator authentication portal for VisaApply.org editors.',
    noindex: true,
    breadcrumbName: 'Admin Login',
  },
  '/admin/updates': {
    title: 'Immigration Policy & Source Change Log – Admin Portal – VisaApply.org',
    description:
      'Restricted administrator changelog tracking verified immigration policy updates across official government portals.',
    noindex: true,
    breadcrumbName: 'Admin Immigration Updates',
  },
  '/admin/slot-alert': {
    title: 'Embassy Slot Auto Monitor – Admin Portal – VisaApply.org',
    description:
      'Restricted administrator console for monitoring embassy appointment slot checks and subscriber alerts across 249 countries.',
    noindex: true,
    breadcrumbName: 'Admin Slot Monitor',
  },
  '/admin/editorial-review': {
    title: 'Editorial Review & PR Approval Queue – Admin Portal – VisaApply.org',
    description:
      'Restricted editorial review workbench for role-gated immigration data approvals, GitHub pull requests, and audit log verification.',
    noindex: true,
    breadcrumbName: 'Editorial Review Queue',
  },
  '/admin/global-data-coverage': {
    title: 'Global Data Coverage Audit – Admin Portal – VisaApply.org',
    description: 'Restricted administrator report for global immigration catalog coverage across 249 ISO jurisdictions.',
    noindex: true,
    breadcrumbName: 'Global Data Coverage',
  },
  '/admin/global-data-verification-pilot': {
    title: 'Global Data Verification Pilot – Admin Portal – VisaApply.org',
    description: 'Restricted administrator workbench for sovereign source verification pilots on VisaApply.org.',
    noindex: true,
    breadcrumbName: 'Verification Pilot',
  },
  '/admin/evidence-traceability': {
    title: 'Evidence Traceability Audit – Admin Portal – VisaApply.org',
    description: 'Restricted administrator workbench auditing statutory claims and official source evidence on VisaApply.org.',
    noindex: true,
    breadcrumbName: 'Evidence Traceability',
  },
  '/admin/official-source-monitoring': {
    title: 'Official Source Monitoring – Admin Portal – VisaApply.org',
    description: 'Restricted administrator monitor tracking official sovereign government immigration portal updates.',
    noindex: true,
    breadcrumbName: 'Source Monitoring',
  },
  '/admin/global-visa-coverage-audit': {
    title: 'Global Visa Coverage Audit – Admin Portal – VisaApply.org',
    description: 'Restricted administrator audit of visa category and sovereign pathway coverage on VisaApply.org.',
    noindex: true,
    breadcrumbName: 'Visa Coverage Audit',
  },
  '/admin/visa-management': {
    title: 'Visa Catalog Management – Admin Portal – VisaApply.org',
    description: 'Restricted administrator console for reviewing and managing immigration catalog entries.',
    noindex: true,
    breadcrumbName: 'Visa Management',
  },
  '/tools/visa-comparison': {
    title: 'Visa Comparison Tool – Compare Official Pathways Side by Side | VisaApply.org',
    description:
      'Compare official immigration pathways side by side across countries, categories, fees, processing steps, and verified government sources on VisaApply.org.',
    breadcrumbName: 'Visa Comparison Tool',
  },
  '/tools/cost-calculator': {
    title: 'Visa & Relocation Cost Calculator – Estimate Official Fees | VisaApply.org',
    description:
      'Estimate official visa application fees, biometrics, medical exams, and relocation costs across verified global destinations on VisaApply.org.',
    breadcrumbName: 'Cost Calculator',
  },
  '/tools/funds-calculator': {
    title: 'Proof of Funds Calculator for Visa Applications | VisaApply.org',
    description:
      'Calculate estimated proof-of-funds benchmarks for tourist, student, and skilled immigration applications using verified official guidance on VisaApply.org.',
    breadcrumbName: 'Funds Calculator',
  },
  '/tools/timeline-planner': {
    title: 'Visa Application Timeline Planner – Milestones & Deadlines | VisaApply.org',
    description:
      'Plan your visa application schedule with document prep, biometrics, and submission milestones tailored to official consular workflows on VisaApply.org.',
    breadcrumbName: 'Timeline Planner',
  },
  '/tools/document-checklist': {
    title: 'Visa Document Checklist Builder – Free Official Prep Guide | VisaApply.org',
    description:
      'Build a tailored document checklist for tourist, work, student, family, or residency visa filings with official verification reminders on VisaApply.org.',
    breadcrumbName: 'Document Checklist Builder',
  },
  '/tools/stay-calculator': {
    title: 'Schengen 90/180 & Visa Stay Duration Calculator | VisaApply.org',
    description:
      'Calculate remaining authorized stay days under Schengen 90/180 rolling windows and short-stay visitor visa limits on VisaApply.org.',
    breadcrumbName: 'Stay Duration Calculator',
  },
  '/tools/readiness-checker': {
    title: 'Visa Application Readiness Checker – Self-Assessment | VisaApply.org',
    description:
      'Review passport validity, financial documentation, travel history, and filing completeness before submitting an official visa application on VisaApply.org.',
    breadcrumbName: 'Readiness Checker',
  },
  '/tools/eligibility-checker': {
    title: 'Visa & Immigration Eligibility Checker – Pathway Screening | VisaApply.org',
    description:
      'Screen potential work, study, business, family, and permanent residency pathways against publicly documented criteria and official links on VisaApply.org.',
    breadcrumbName: 'Eligibility Checker',
  },
  '/tools/family-planner': {
    title: 'Family & Dependent Visa Planner – Multi-Applicant Guide | VisaApply.org',
    description:
      'Organize spouse, partner, and dependent visa filings alongside primary work, study, or residency applications with official portal links on VisaApply.org.',
    breadcrumbName: 'Family Visa Planner',
  },
  '/tools/source-verifier': {
    title: 'Official Immigration Source Verifier – Government Portal Directory | VisaApply.org',
    description:
      'Verify official sovereign immigration domains, consular agencies, and government portal URLs before submitting personal visa applications on VisaApply.org.',
    breadcrumbName: 'Source Verifier',
  },
  '/tools/intelligence-hub': {
    title: 'Global Visa Intelligence & Planning Hub – Free Tools | VisaApply.org',
    description:
      'Access VisaApply.org free immigration planning tools including visa comparison, cost estimators, stay calculators, and official source verification.',
    breadcrumbName: 'Intelligence Hub',
  },
  '/immigration-hub': {
    title: 'Global Immigration & Planning Intelligence Hub | VisaApply.org',
    description:
      'Explore official immigration pathways, country directories, and free planning calculators backed by verified sovereign government sources on VisaApply.org.',
    breadcrumbName: 'Immigration Intelligence Hub',
  },
  '/tools/visa-cover-letter-generator': {
    title: 'Free Visa Cover Letter Generator PDF (2026) – VisaApply.org',
    description:
      'Generate a formal visa cover letter with 1-click Schengen, UK, USA B-1/B-2, and Canada TRV presets. Free instant copy and PDF download.',
    breadcrumbName: 'Visa Cover Letter Generator',
  },
  '/tools/visa-photo-resizer-300-dpi': {
    title: 'Visa Photo Resizer 300 DPI Free Online (2026) – VisaApply.org',
    description:
      'Free 300 DPI visa photo cropper for Schengen 35x45mm, US 2x2 inch, and Canada 50x70mm. 100% private client-side browser processing.',
    breadcrumbName: 'Visa Photo Resizer (300 DPI)',
  },
  '/tools/schengen-bank-statement-calculator': {
    title: 'Schengen Bank Statement Calculator 2026 (EUR/CHF) – VisaApply.org',
    description:
      'Calculate 2026 Schengen bank balance benchmarks for France, Germany, Spain, Netherlands, Italy, and Switzerland with 20% safety buffer.',
    breadcrumbName: 'Schengen Bank Statement Calculator',
  },
  [VISA_AUTOFILL_ROUTE_PATH]: {
    title: VISA_AUTOFILL_TITLE,
    description: VISA_AUTOFILL_DESCRIPTION,
    breadcrumbName: 'Smart Visa Form Auto-Fill',
  },
  [PET_TRAVEL_ROUTE_PATH]: {
    title: PET_TRAVEL_TITLE,
    description: PET_TRAVEL_DESCRIPTION,
    breadcrumbName: PET_TRAVEL_BREADCRUMB_NAME,
  },
  [INTAKES_2027_ROUTE_PATH]: {
    title: INTAKES_2027_TITLE,
    description: INTAKES_2027_DESCRIPTION,
    breadcrumbName: INTAKES_2027_BREADCRUMB_NAME,
  },
  [SCHENGEN_CALC_ROUTE_PATH]: {
    title: SCHENGEN_CALC_TITLE,
    description: SCHENGEN_CALC_DESCRIPTION,
    breadcrumbName: SCHENGEN_CALC_BREADCRUMB_NAME,
  },
  [CUSTOMS_DUTY_ROUTE_PATH]: {
    title: CUSTOMS_DUTY_TITLE,
    description: CUSTOMS_DUTY_DESCRIPTION,
    breadcrumbName: CUSTOMS_DUTY_BREADCRUMB_NAME,
  },
  [IDP_ROUTE_PATH]: {
    title: IDP_TITLE,
    description: IDP_DESCRIPTION,
    breadcrumbName: IDP_BREADCRUMB_NAME,
  },
  ...Object.fromEntries(
    ALL_PROGRAMMATIC_HUBS.map((hub) => [
      hub.routePath,
      {
        title: `${hub.title} | VisaApply.org`,
        description: hub.description,
        breadcrumbName: hub.shortLabel,
      },
    ])
  ),
};

export const OG_LOCALE_BY_LANG: Record<string, string> = {
  en: 'en_US',
  hi: 'hi_IN',
  de: 'de_DE',
  es: 'es_ES',
  pl: 'pl_PL',
  fr: 'fr_FR',
  ar: 'ar_AE',
  ru: 'ru_RU',
  zh: 'zh_CN',
  ja: 'ja_JP',
  pt: 'pt_BR',
  it: 'it_IT',
  nl: 'nl_NL',
  tr: 'tr_TR',
  ko: 'ko_KR',
};

export function resolveOgLocaleForPath(rawPath: string): string {
  const { lang } = getLangFromUrlPath(rawPath || '/');
  return OG_LOCALE_BY_LANG[lang] || 'en_US';
}

const KNOWN_DYNAMIC_ROUTE_PATTERNS: ReadonlyArray<{ name: string; regex: RegExp }> = [
  { name: 'Consular Interview Prep (/interview-prep/:code)', regex: /^\/interview-prep\/([a-z]{2,3})$/i },
  { name: 'Level 1 Country Visa (/in-to-:to or /:to-visa)', regex: /^\/([a-z]{2,3})-to-([a-z]{2,3})$/i },
  { name: 'Short Country Visa (/:to-visa)', regex: /^\/([a-z]{2,3})-visa$/i },
  {
    name: 'Level 2 Visa Category (/:from-to-:to-:category)',
    regex: /^\/([a-z]{2,3})-to-([a-z]{2,3})-(tourist|work|student|family|business|pr)$/i,
  },
  {
    name: 'Level 3 Visa Detail (/:from-to-:to-:category-:sub)',
    regex: /^\/([a-z]{2,3})-to-([a-z]{2,3})-(tourist|work|student|family|business|pr)-([a-z0-9-]+)$/i,
  },
  {
    name: 'Direct Visa Subtype (/:from-to-:to-:sub)',
    regex: /^\/([a-z]{2,3})-to-([a-z]{2,3})-([a-z0-9-]+)$/i,
  },
  {
    name: 'Global Immigration Country Hub (/immigration/:code)',
    regex: /^\/immigration\/([a-z]{2,3})$/i,
  },
  {
    name: 'Global Immigration Country Category (/immigration/:code/:category)',
    regex: /^\/immigration\/([a-z]{2,3})\/(work|student|study|tourist|visitor|business|investor|family|pr|permanent-residency|citizenship|digital_nomad|digital-nomad)$/i,
  },
  {
    name: 'Top Searched Visa Corridor (/routes/:slug)',
    regex: /^\/routes\/([a-z0-9-]+)$/i,
  },
  {
    name: 'Canonical Country Hub (/country/:slug)',
    regex: /^\/country\/([^/]+)$/i,
  },
  {
    name: 'Canonical Country Category (/country/:slug/:category)',
    regex: /^\/country\/([^/]+)\/(work|student|study|tourist|visitor|business|investor|family|pr|permanent-residency|citizenship|digital_nomad|digital-nomad)$/i,
  },
  {
    name: 'Canonical Sovereign Pathway (/visa/:country/:slug)',
    regex: /^\/visa\/([a-z0-9-]+)\/([a-z0-9-]+)$/i,
  },
  {
    name: 'Blog / Guide Article Slug',
    regex: /^\/(?:blog\/|blogs\/)?([a-z0-9-]+(?:guide|blog|visa)[a-z0-9-]*)$/i,
  },
];

/**
 * Routes whose interface & structured labels actually translate across all 15 supported UI languages.
 * English-only routes (tools, blogs, legal notices, immigration detail records) do not emit fake 15-language alternates.
 */
export function isMultiLanguageLocalizedRoute(rawPath: string): boolean {
  const { strippedPath } = getLangFromUrlPath(rawPath || '/');
  const clean = (strippedPath.split('?')[0].split('#')[0].replace(/\/+$/, '').toLowerCase()) || '/';
  if (clean === '/' || clean === '/routes') return true;
  if (/^\/([a-z]{2})-to-([a-z]{2})$/.test(clean) && !/^\/([a-z]{2})-to-\1$/.test(clean)) return true;
  if (/^\/([a-z]{2})-visa$/.test(clean)) return true;
  if (/^\/([a-z]{2})-to-([a-z]{2})-(tourist|work|student|family|business|pr)$/.test(clean) && !/^\/([a-z]{2})-to-\1-/.test(clean)) {
    return true;
  }
  return false;
}

export interface HreflangAlternate {
  hreflang: string;
  href: string;
}

/**
 * Determines whether a route is eligible to emit <link rel="alternate" hreflang="..."> tags.
 * Unverified bilateral corridors (which emit noindex, follow) and administrative/self routes
 * must never emit hreflang alternate links.
 */
export function isHreflangEligibleRoute(rawPath: string): boolean {
  const directive = inspectRouteIndexingDirective(rawPath || '/');
  const cleanStripped = directive.normalizedLowerPath || '/';

  if (
    directive.isSelfRoute ||
    cleanStripped === '/admin' ||
    cleanStripped.startsWith('/admin/') ||
    cleanStripped === '/audit'
  ) {
    return false;
  }

  const staticEntry = STATIC_ROUTE_SEO_REGISTRY[cleanStripped];
  if (staticEntry?.noindex) {
    return false;
  }

  const rootSlug = cleanStripped.replace(/^\//, '');
  if (Object.prototype.hasOwnProperty.call(CANONICAL_PUBLISHED_EDITORIAL_GUIDES, rootSlug)) {
    return true;
  }

  const blogRouteMatch = cleanStripped.match(/^\/(?:blog|blogs)\/([a-z0-9-]+)$/i);
  if (blogRouteMatch) {
    const blogSlug = blogRouteMatch[1].toLowerCase();
    return Object.prototype.hasOwnProperty.call(CANONICAL_PUBLISHED_EDITORIAL_GUIDES, blogSlug);
  }

  const shortVisaMatch = cleanStripped.match(/^\/([a-z]{2,3})-visa$/i);
  if (shortVisaMatch) {
    return isCanonicalVerifiedBilateralRoute('in', shortVisaMatch[1]);
  }

  const bilateralMatch = cleanStripped.match(/^\/([a-z]{2,3})-to-([a-z]{2,3})(?:-([a-z0-9-]+))?$/i);
  if (bilateralMatch) {
    const editorialSlug = cleanStripped.replace(/^\//, '');
    if (Object.prototype.hasOwnProperty.call(CANONICAL_PUBLISHED_EDITORIAL_GUIDES, editorialSlug)) {
      return true;
    }
    return isCanonicalVerifiedBilateralRoute(bilateralMatch[1], bilateralMatch[2]);
  }

  const immigrationRouteMatch = cleanStripped.match(/^\/immigration\/([a-z]{2,3})(?:\/([a-z0-9_-]+))?$/i);
  if (immigrationRouteMatch) {
    const immCode = immigrationRouteMatch[1].toLowerCase();
    return CANONICAL_ACTIVE_COUNTRY_SET.has(immCode);
  }

  const countryRouteMatch = cleanStripped.match(/^\/country\/([^/]+)(?:\/([a-z0-9_-]+))?$/i);
  if (countryRouteMatch) {
    const resolved = getCountryBySlug(countryRouteMatch[1]);
    return Boolean(resolved && resolved.isActive);
  }

  const corridorRouteMatch = cleanStripped.match(/^\/routes\/([a-z0-9-]+)$/i);
  if (corridorRouteMatch) {
    return Boolean(getTopCorridorBySlug(corridorRouteMatch[1]));
  }

  if (cleanStripped.startsWith('/passport/')) {
    return Boolean(getProgrammaticHubByPath(cleanStripped));
  }

  return true;
}

/**
 * Generates accurate <link rel="alternate" hreflang="..."> targets:
 * - Empty array for noindex routes (/admin*, /audit, self-routes, and unverified bilateral corridors).
 * - Only real translated alternates for 15-language UI routes.
 * - Strictly `en` + `x-default` for English-only pages (tools, articles, legal, immigration records).
 */
export function getHreflangAlternatesForRoute(rawPath: string, baseOrigin?: string): HreflangAlternate[] {
  const base = (baseOrigin || 'https://www.visaapply.org').replace(/\/+$/, '');
  const directive = inspectRouteIndexingDirective(rawPath || '/');
  const cleanStripped = directive.normalizedLowerPath || '/';

  if (!isHreflangEligibleRoute(rawPath)) {
    return [];
  }

  const englishPath = cleanStripped === '/' ? '/' : cleanStripped;
  const englishHref = `${base}${englishPath}`;

  if (!isMultiLanguageLocalizedRoute(cleanStripped)) {
    return [
      { hreflang: 'en', href: englishHref },
      { hreflang: 'x-default', href: englishHref },
    ];
  }

  const suffix = englishPath === '/' ? '' : englishPath;
  const list: HreflangAlternate[] = CANONICAL_15_LANG_CODES.map((code) => ({
    hreflang: code,
    href: code === 'en' ? `${base}${englishPath}` : `${base}/${code}${suffix}`,
  }));
  list.push({ hreflang: 'x-default', href: englishHref });
  return list;
}

/**
 * Normalizes any pathname into a clean canonical URL on https://www.visaapply.org
 */
export function normalizeCanonicalUrl(rawPath: string, baseOrigin?: string): string {
  const base = (baseOrigin || getCanonicalBaseOrigin() || 'https://www.visaapply.org').replace(/\/+$/, '');
  const withoutQueryOrHash = String(rawPath || '/').split('?')[0].split('#')[0].trim();

  let cleanedPath = withoutQueryOrHash
    .replace(/\/oci-%20pio-guide/gi, '/oci-pio-guide')
    .replace(/\/oci-\s+pio-guide/gi, '/oci-pio-guide')
    .toLowerCase();

  if (!cleanedPath.startsWith('/')) {
    cleanedPath = `/${cleanedPath}`;
  }

  if (cleanedPath.length > 1) {
    cleanedPath = cleanedPath.replace(/\/+$/, '');
  }

  if (cleanedPath === '/en') {
    cleanedPath = '/';
  } else if (cleanedPath.startsWith('/en/')) {
    cleanedPath = cleanedPath.replace(/^\/en\//, '/');
  } else {
    const langInfo = getLangFromUrlPath(cleanedPath);
    if (langInfo.lang && !isMultiLanguageLocalizedRoute(langInfo.strippedPath)) {
      cleanedPath = langInfo.strippedPath || '/';
    }
  }

  // Self-origin to same-destination routes (e.g., /in-to-in, /in-to-in-student)
  // are invalid bilateral travel corridors and canonicalize to the country's official immigration hub.
  const selfRouteMatch = cleanedPath.match(/^\/([a-z]{2})-to-\1(?:-|$)/);
  if (selfRouteMatch) {
    cleanedPath = `/immigration/${selfRouteMatch[1]}`;
  }

  const CANONICAL_CATEGORY_ALIAS_MAP: Record<string, string> = {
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

  // Canonicalize /country/:slug(/cat), legacy /countries/:slug(/cat), and single-segment /visa/:slug
  const countryOrLegacyMatch = cleanedPath.match(/^\/(?:country|countries)\/([^/]+)(?:\/([a-z0-9_-]+))?$/i);
  if (countryOrLegacyMatch) {
    const resolvedCountry = getCountryBySlug(countryOrLegacyMatch[1]);
    if (resolvedCountry) {
      const rawCat = (countryOrLegacyMatch[2] || '').toLowerCase();
      const canonicalCat = rawCat ? CANONICAL_CATEGORY_ALIAS_MAP[rawCat] || rawCat : '';
      cleanedPath = canonicalCat
        ? `/country/${resolvedCountry.canonicalSlug}/${canonicalCat}`
        : `/country/${resolvedCountry.canonicalSlug}`;
    }
  } else {
    const singleVisaCountryMatch = cleanedPath.match(/^\/visa\/([^/]+)$/i);
    if (singleVisaCountryMatch) {
      const resolvedCountry = getCountryBySlug(singleVisaCountryMatch[1]);
      if (resolvedCountry) {
        cleanedPath = `/country/${resolvedCountry.canonicalSlug}`;
      }
    }
  }

  return `${base}${cleanedPath === '/' ? '/' : cleanedPath}`;
}

/**
 * Checks whether a path is a self-origin-to-same-destination bilateral route (e.g. /in-to-in-student)
 * or contains uppercase characters that require canonical lowercase normalization.
 */
export function inspectRouteIndexingDirective(rawPath: string): {
  rawCleanPath: string;
  normalizedLowerPath: string;
  isSelfRoute: boolean;
  hasUppercaseSlug: boolean;
  canonicalRedirectPath: string | null;
} {
  const { strippedPath } = getLangFromUrlPath(rawPath || '/');
  const rawCleanPath = (strippedPath.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/').trim();
  const normalizedLowerPath = rawCleanPath.toLowerCase();
  const selfMatch = normalizedLowerPath.match(/^\/([a-z]{2})-to-\1(?:-|$)/);
  const isSelfRoute = Boolean(selfMatch);
  const hasUppercaseSlug = rawCleanPath !== normalizedLowerPath;

  let canonicalRedirectPath: string | null = null;
  if (isSelfRoute && selfMatch) {
    canonicalRedirectPath = `/immigration/${selfMatch[1]}`;
  } else if (hasUppercaseSlug) {
    canonicalRedirectPath = normalizedLowerPath;
  }

  return {
    rawCleanPath,
    normalizedLowerPath,
    isSelfRoute,
    hasUppercaseSlug,
    canonicalRedirectPath,
  };
}

/**
 * Resolves static route metadata if the path matches a known static/service route.
 */
export function resolveStaticRouteSeoMetadata(rawPath: string): StaticRouteSeoEntry | null {
  const { strippedPath } = getLangFromUrlPath(rawPath || '/');
  const clean =
    strippedPath
      .split('?')[0]
      .split('#')[0]
      .replace(/\/oci-%20pio-guide/gi, '/oci-pio-guide')
      .replace(/\/oci-\s+pio-guide/gi, '/oci-pio-guide')
      .replace(/\/+$/, '')
      .toLowerCase() || '/';

  if (STATIC_ROUTE_SEO_REGISTRY[clean]) {
    return STATIC_ROUTE_SEO_REGISTRY[clean];
  }
  if (clean.startsWith('/admin/')) {
    return {
      title: 'Admin Portal – VisaApply.org',
      description: 'Restricted administrator portal for VisaApply.org.',
      noindex: true,
      breadcrumbName: 'Admin Portal',
    };
  }
  return null;
}

/**
 * Checks whether a route is registered in STATIC_ROUTE_SEO_REGISTRY or matches a known dynamic route pattern.
 */
export function isRouteRegisteredInSeoManager(rawPath: string): {
  registered: boolean;
  matchedSource: string;
} {
  const staticEntry = resolveStaticRouteSeoMetadata(rawPath);
  if (staticEntry) {
    return { registered: true, matchedSource: 'STATIC_ROUTE_SEO_REGISTRY' };
  }

  const { strippedPath } = getLangFromUrlPath(rawPath || '/');
  const clean = strippedPath.split('?')[0].split('#')[0].replace(/\/+$/, '').toLowerCase() || '/';

  const editorialSlug = clean.replace(/^\/(?:blog\/|blogs\/)?/, '');
  if (editorialSlug && Object.prototype.hasOwnProperty.call(CANONICAL_PUBLISHED_EDITORIAL_GUIDES, editorialSlug)) {
    return { registered: true, matchedSource: 'CANONICAL_PUBLISHED_EDITORIAL_GUIDES' };
  }

  for (const pattern of KNOWN_DYNAMIC_ROUTE_PATTERNS) {
    if (pattern.regex.test(clean)) {
      return { registered: true, matchedSource: pattern.name };
    }
  }

  return { registered: false, matchedSource: 'UNREGISTERED_ROUTE' };
}

/**
 * Cleans strings of accidental undefined/null/NaN tokens or repeated whitespace.
 */
function sanitizeMetaText(input: string | undefined | null, fallback: string): string {
  if (!input || typeof input !== 'string') return fallback;
  const cleaned = input
    .replace(/\b(?:undefined|null|NaN)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned.length >= 10 ? cleaned : fallback;
}

/**
 * Pre-render validation function:
 * Checks a route and its incoming metadata payload against MANDATORY_SEO_TAG_LIST
 * BEFORE rendering to the DOM, flagging any missing, empty, or malformed entries
 * in the console for immediate developer action.
 */
export function validateRouteSeoBeforeRender(
  rawPath: string,
  incomingPayload: Partial<SeoMetadataPayload> & { noindex?: boolean }
): {
  isValid: boolean;
  route: string;
  routeRegistration: { registered: boolean; matchedSource: string };
  missingMandatoryTags: Array<{ id: string; selector: string; reason: string }>;
} {
  const route = rawPath || '/';
  const routeRegistration = isRouteRegisteredInSeoManager(route);
  const missingMandatoryTags: Array<{ id: string; selector: string; reason: string }> = [];

  if (!routeRegistration.registered) {
    missingMandatoryTags.push({
      id: 'route:registry',
      selector: route,
      reason: `Route "${route}" is not registered in STATIC_ROUTE_SEO_REGISTRY or known dynamic patterns; falling back to default SEO metadata.`,
    });
  }

  // Primary route-specific fields that callers MUST supply before derived tags are computed
  const primaryRouteFields: Array<{
    id: string;
    field: keyof SeoMetadataPayload;
    selector: string;
    minLength?: number;
    mustMatchPrefix?: string;
  }> = [
    { id: 'title', field: 'title', selector: 'title', minLength: 15 },
    { id: 'meta:description', field: 'description', selector: 'meta[name="description"]', minLength: 50 },
    {
      id: 'link:canonical',
      field: 'canonical',
      selector: 'link[rel="canonical"]',
      mustMatchPrefix: 'https://www.visaapply.org',
    },
    {
      id: 'og:image',
      field: 'ogImage',
      selector: 'meta[property="og:image"]',
      mustMatchPrefix: 'https://www.visaapply.org/',
    },
    { id: 'og:image:alt', field: 'ogImageAlt', selector: 'meta[property="og:image:alt"]', minLength: 10 },
  ];

  for (const spec of primaryRouteFields) {
    const rawVal = incomingPayload[spec.field];
    const strVal = typeof rawVal === 'string' ? rawVal.trim() : '';

    if (!strVal) {
      missingMandatoryTags.push({
        id: spec.id,
        selector: spec.selector,
        reason: `Missing mandatory SEO field "${spec.field}" (${spec.selector}) for route "${route}".`,
      });
      continue;
    }

    if (/\b(?:undefined|null|NaN)\b/i.test(strVal)) {
      missingMandatoryTags.push({
        id: spec.id,
        selector: spec.selector,
        reason: `Field "${spec.field}" (${spec.selector}) contains invalid token (undefined/null/NaN): "${strVal}".`,
      });
    }

    if (spec.minLength && strVal.length < spec.minLength) {
      missingMandatoryTags.push({
        id: spec.id,
        selector: spec.selector,
        reason: `Field "${spec.field}" (${spec.selector}) is too short (${strVal.length} chars, minimum ${spec.minLength} required): "${strVal}".`,
      });
    }

    if (spec.mustMatchPrefix && !strVal.startsWith(spec.mustMatchPrefix)) {
      missingMandatoryTags.push({
        id: spec.id,
        selector: spec.selector,
        reason: `Field "${spec.field}" (${spec.selector}) must start with "${spec.mustMatchPrefix}", got "${strVal}".`,
      });
    }
  }

  if (missingMandatoryTags.length > 0 && typeof console !== 'undefined') {
    console.warn(
      `[SEO Metadata Manager] ⚠️ Pre-render validation flagged ${missingMandatoryTags.length} issue(s) on route "${route}" (auto-healing with fallback defaults):`,
      missingMandatoryTags
    );
  }

  return {
    isValid: missingMandatoryTags.length === 0,
    route,
    routeRegistration,
    missingMandatoryTags,
  };
}

/**
 * Validates and sanitizes a partial SEO metadata payload against MANDATORY_SEO_TAG_LIST,
 * ensuring all 23 mandatory Title, Description, Canonical, Robots, OpenGraph, and Twitter Card
 * fields are present and valid.
 */
export function validateAndSanitizeSeoMetadata(
  partial: Partial<SeoMetadataPayload> & { noindex?: boolean; robotsDirective?: string },
  rawPath: string
): { metadata: SeoMetadataPayload; validation: SeoValidationReport } {
  const fixedFields: string[] = [];
  const warnings: string[] = [];
  const errors: string[] = [];

  const { strippedPath } = getLangFromUrlPath(rawPath || '/');
  const routeDirective = inspectRouteIndexingDirective(rawPath);
  const isStrictAdminAuditOrSelf =
    routeDirective.isSelfRoute ||
    strippedPath === '/admin' ||
    strippedPath.startsWith('/admin/') ||
    strippedPath === '/audit';
  const isAdminOrAudit = Boolean(partial.noindex) || isStrictAdminAuditOrSelf;

  const canonical = normalizeCanonicalUrl(
    routeDirective.isSelfRoute
      ? rawPath
      : partial.canonical
        ? new URL(partial.canonical, 'https://www.visaapply.org').pathname
        : rawPath
  );
  if (!partial.canonical || partial.canonical !== canonical) {
    fixedFields.push('canonical');
  }

  let title = sanitizeMetaText(partial.title, DEFAULT_TITLE);
  if (title === DEFAULT_TITLE && partial.title !== DEFAULT_TITLE) {
    fixedFields.push('title');
  }
  if (!/VisaApply/i.test(title) && !/\(2026 Guide\)$/i.test(title)) {
    title = `${title} – VisaApply.org`;
    fixedFields.push('title:brand_suffix');
  }

  let description = sanitizeMetaText(partial.description, DEFAULT_DESCRIPTION);
  if (description === DEFAULT_DESCRIPTION && partial.description !== DEFAULT_DESCRIPTION) {
    fixedFields.push('description');
  }
  if (description.length < 50) {
    description = `${description} Explore official 2026 visa requirements, fees, processing times, and free PDF checklists on VisaApply.org.`;
    fixedFields.push('description:min_length');
  }

  const rawOgImage = sanitizeMetaText(partial.ogImage, DEFAULT_OG_IMAGE);
  const ogImage = resolveValidOgImageUrl(rawOgImage);
  if (ogImage !== rawOgImage) {
    fixedFields.push('ogImage:valid_disk_asset');
  }

  const ogImageAlt = sanitizeMetaText(partial.ogImageAlt, title || DEFAULT_OG_IMAGE_ALT);

  // Run pre-render check against mandatory fields and log any missing entries for immediate developer action
  const preRenderReport = validateRouteSeoBeforeRender(rawPath, {
    ...partial,
    canonical: partial.canonical || canonical,
    ogImage: partial.ogImage || ogImage,
    ogImageAlt: partial.ogImageAlt || ogImageAlt,
  });

  const ogTitle = sanitizeMetaText(partial.ogTitle, title);
  const ogDescription = sanitizeMetaText(partial.ogDescription, description);
  const twitterTitle = sanitizeMetaText(partial.twitterTitle, title);
  const twitterDescription = sanitizeMetaText(partial.twitterDescription, description);

  const explicitNoindexDirective =
    !isStrictAdminAuditOrSelf &&
    partial.noindex &&
    typeof partial.robotsDirective === 'string' &&
    /^noindex,\s*(?:follow|nofollow)(?:,\s*[a-z0-9:_-]+)*$/i.test(partial.robotsDirective.trim())
      ? partial.robotsDirective.trim().toLowerCase()
      : null;

  const robotsValue = explicitNoindexDirective
    ? explicitNoindexDirective
    : isAdminOrAudit
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const botValue = explicitNoindexDirective
    ? explicitNoindexDirective
    : isAdminOrAudit
      ? 'noindex, nofollow'
      : 'index, follow, max-snippet:-1, max-image-preview:large';

  const metadata: SeoMetadataPayload = {
    title,
    description,
    canonical,
    robots: partial.robots || robotsValue,
    googlebot: partial.googlebot || botValue,
    bingbot: partial.bingbot || botValue,
    ogType: partial.ogType || 'website',
    ogSiteName: partial.ogSiteName || 'VisaApply.org',
    ogLocale: partial.ogLocale || resolveOgLocaleForPath(rawPath),
    ogTitle,
    ogDescription,
    ogUrl: canonical,
    ogImage,
    ogImageSecureUrl: ogImage,
    ogImageType: partial.ogImageType || 'image/jpeg',
    ogImageWidth: partial.ogImageWidth || '1200',
    ogImageHeight: partial.ogImageHeight || '630',
    ogImageAlt,
    twitterCard: partial.twitterCard || 'summary_large_image',
    twitterSite: partial.twitterSite || '@VisaApplyOrg',
    twitterTitle,
    twitterDescription,
    twitterImage: ogImage,
    twitterImageAlt: ogImageAlt,
  };

  // Final verification against every item in MANDATORY_SEO_TAG_LIST
  for (const spec of MANDATORY_SEO_TAG_LIST) {
    const val = String(metadata[spec.field] || '').trim();
    if (!val) {
      errors.push(`Missing mandatory tag ${spec.id} (${spec.selector})`);
    } else if (spec.minLength && val.length < spec.minLength) {
      warnings.push(`Tag ${spec.id} (${spec.selector}) length ${val.length} < ${spec.minLength}`);
    } else if (spec.mustMatchPrefix && !val.startsWith(spec.mustMatchPrefix)) {
      errors.push(`Tag ${spec.id} (${spec.selector}) does not match prefix ${spec.mustMatchPrefix}`);
    }
  }

  if (errors.length > 0 && typeof console !== 'undefined') {
    console.warn(`[SEO Metadata Manager] ❌ Validation errors on route "${rawPath}":`, errors);
  }

  return {
    metadata,
    validation: {
      isValid: errors.length === 0,
      route: rawPath || '/',
      canonical: metadata.canonical,
      missingPreRenderTags: preRenderReport.missingMandatoryTags.map((m) => `${m.id}: ${m.reason}`),
      fixedFields,
      warnings,
      errors,
      checkedAt: new Date().toISOString(),
    },
  };
}

let lastAppliedMetadata: SeoMetadataPayload | null = null;
let lastValidationReport: SeoValidationReport | null = null;

function setOrCreateMetaTag(attrName: 'name' | 'property', attrVal: string, contentVal: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attrName}="${attrVal}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  if (el.getAttribute('content') !== contentVal) {
    el.setAttribute('content', contentVal);
  }
}

function setOrCreateLinkTag(relVal: string, hrefVal: string) {
  if (typeof document === 'undefined') return;
  let link = document.querySelector(`link[rel="${relVal}"]`) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', relVal);
    document.head.appendChild(link);
  }
  if (link.getAttribute('href') !== hrefVal) {
    link.setAttribute('href', hrefVal);
  }
}

export const STAGING_PREVIEW_ROBOTS_DIRECTIVE = 'noindex, nofollow, noarchive';

/**
 * Returns true ONLY for staging/preview hostnames (e.g., *.vercel.app, staging.visaapply.org).
 * Production hosts (www.visaapply.org, visaapply.org) and localhost always return false.
 */
export function isPreviewHostname(hostname?: string): boolean {
  const host = (
    hostname ??
    (typeof window !== 'undefined' ? window.location.hostname : '')
  )
    .trim()
    .toLowerCase();
  if (!host || host === 'www.visaapply.org' || host === 'visaapply.org') {
    return false;
  }
  if (host.endsWith('.vercel.app')) {
    return true;
  }
  return /^(?:staging|preview|visaapply-staging)\.visaapply\.org$/i.test(host);
}

/**
 * Validates the route against MANDATORY_SEO_TAG_LIST before rendering, then synchronizes
 * all required SEO, Canonical, OpenGraph, and Twitter tags to the live DOM.
 */
export function applySeoMetadataToDom(
  partial: Partial<SeoMetadataPayload> & { noindex?: boolean; robotsDirective?: string },
  rawPath: string
): { metadata: SeoMetadataPayload; validation: SeoValidationReport } {
  const { metadata: rawMetadata, validation } = validateAndSanitizeSeoMetadata(partial, rawPath);
  const metadata: SeoMetadataPayload = isPreviewHostname()
    ? {
        ...rawMetadata,
        robots: STAGING_PREVIEW_ROBOTS_DIRECTIVE,
        googlebot: STAGING_PREVIEW_ROBOTS_DIRECTIVE,
        bingbot: STAGING_PREVIEW_ROBOTS_DIRECTIVE,
      }
    : rawMetadata;

  if (typeof document !== 'undefined') {
    if (document.title !== metadata.title) {
      document.title = metadata.title;
    }

    // Core SEO & Crawler directives
    setOrCreateMetaTag('name', 'description', metadata.description);
    setOrCreateMetaTag('name', 'robots', metadata.robots);
    setOrCreateMetaTag('name', 'googlebot', metadata.googlebot);
    setOrCreateMetaTag('name', 'bingbot', metadata.bingbot);

    // Canonical Link — omit/remove on strict noindex, nofollow routes (404, /admin, /audit, self-routes);
    // preserve canonical on HTTP 200 noindex, follow corridor overviews to match SSR output and DOM validator.
    const isNoFollowRoute = rawMetadata.robots.toLowerCase().includes('nofollow');
    if (isNoFollowRoute) {
      const existingCanonical = document.querySelector('link[rel="canonical"]');
      if (existingCanonical) {
        existingCanonical.remove();
      }
    } else {
      setOrCreateLinkTag('canonical', metadata.canonical);
    }

    // Remove any hreflang tags if the route is noindex or ineligible for hreflang
    if (partial.noindex || rawMetadata.robots.toLowerCase().includes('noindex') || !isHreflangEligibleRoute(rawPath)) {
      document
        .querySelectorAll('link[data-seo-hreflang="true"], link[data-dynamic-hreflang="true"], link[rel="alternate"][hreflang]')
        .forEach((el) => el.remove());
    }

    // OpenGraph Tags
    setOrCreateMetaTag('property', 'og:type', metadata.ogType);
    setOrCreateMetaTag('property', 'og:site_name', metadata.ogSiteName);
    setOrCreateMetaTag('property', 'og:locale', metadata.ogLocale);
    setOrCreateMetaTag('property', 'og:title', metadata.ogTitle);
    setOrCreateMetaTag('property', 'og:description', metadata.ogDescription);
    setOrCreateMetaTag('property', 'og:url', metadata.ogUrl);
    setOrCreateMetaTag('property', 'og:image', metadata.ogImage);
    setOrCreateMetaTag('property', 'og:image:secure_url', metadata.ogImageSecureUrl);
    setOrCreateMetaTag('property', 'og:image:type', metadata.ogImageType);
    setOrCreateMetaTag('property', 'og:image:width', metadata.ogImageWidth);
    setOrCreateMetaTag('property', 'og:image:height', metadata.ogImageHeight);
    setOrCreateMetaTag('property', 'og:image:alt', metadata.ogImageAlt);

    // Twitter Card Tags
    setOrCreateMetaTag('name', 'twitter:card', metadata.twitterCard);
    setOrCreateMetaTag('name', 'twitter:site', metadata.twitterSite);
    setOrCreateMetaTag('name', 'twitter:title', metadata.twitterTitle);
    setOrCreateMetaTag('name', 'twitter:description', metadata.twitterDescription);
    setOrCreateMetaTag('name', 'twitter:image', metadata.twitterImage);
    setOrCreateMetaTag('name', 'twitter:image:alt', metadata.twitterImageAlt);
  }

  lastAppliedMetadata = metadata;
  lastValidationReport = validation;
  return { metadata, validation };
}

/**
 * Inspects the current browser DOM against every tag in MANDATORY_SEO_TAG_LIST
 * and flags any missing or mismatched entries in the console.
 */
export function validateCurrentDomMetadata(autoFix = true): {
  isValid: boolean;
  discrepancies: string[];
  currentDom: Record<string, string | null>;
} {
  if (typeof document === 'undefined') {
    return { isValid: true, discrepancies: [], currentDom: {} };
  }

  const currentDom: Record<string, string | null> = {};
  const discrepancies: string[] = [];

  for (const spec of MANDATORY_SEO_TAG_LIST) {
    let val: string | null = null;
    if (spec.attribute === 'textContent') {
      val = document.title || null;
    } else {
      const el = document.querySelector(spec.selector);
      val = el ? el.getAttribute(spec.attribute) : null;
    }
    currentDom[spec.id] = val;

    if (!val || val.trim().length === 0) {
      discrepancies.push(`Missing mandatory DOM tag: ${spec.id} (${spec.selector})`);
    } else if (spec.minLength && val.trim().length < spec.minLength) {
      discrepancies.push(
        `DOM tag ${spec.id} (${spec.selector}) is shorter than ${spec.minLength} chars: "${val}"`
      );
    } else if (spec.mustMatchPrefix && !val.startsWith(spec.mustMatchPrefix)) {
      discrepancies.push(
        `DOM tag ${spec.id} (${spec.selector}) must start with "${spec.mustMatchPrefix}", found "${val}"`
      );
    }
  }

  if (currentDom['title'] && currentDom['og:title'] && currentDom['title'] !== currentDom['og:title']) {
    discrepancies.push(
      `Title mismatch: document.title ("${currentDom['title']}") !== og:title ("${currentDom['og:title']}")`
    );
  }

  if (currentDom['link:canonical'] && currentDom['og:url'] && currentDom['link:canonical'] !== currentDom['og:url']) {
    discrepancies.push(
      `Canonical mismatch: link[rel=canonical] ("${currentDom['link:canonical']}") !== og:url ("${currentDom['og:url']}")`
    );
  }

  if (discrepancies.length > 0) {
    console.warn(
      `[SEO Metadata Manager] ⚠️ DOM validation detected ${discrepancies.length} issue(s) on "${window.location.pathname}":`,
      discrepancies
    );
    if (autoFix && lastAppliedMetadata) {
      applySeoMetadataToDom(lastAppliedMetadata, window.location.pathname);
    }
  }

  return {
    isValid: discrepancies.length === 0,
    discrepancies,
    currentDom,
  };
}

/**
 * Audits all registered static routes + representative dynamic routes against MANDATORY_SEO_TAG_LIST,
 * flagging any missing entries in the console for immediate developer action.
 */
export function auditAllStaticRoutesSeo(): {
  totalRoutesChecked: number;
  validRoutesCount: number;
  invalidRoutesCount: number;
  results: Array<{
    route: string;
    isValid: boolean;
    title: string;
    canonical: string;
    missingPreRenderTags: string[];
    fixedFields: string[];
  }>;
} {
  const routes = Object.keys(STATIC_ROUTE_SEO_REGISTRY);
  const results = routes.map((route) => {
    const entry = STATIC_ROUTE_SEO_REGISTRY[route];
    const { metadata, validation } = validateAndSanitizeSeoMetadata(
      {
        title: entry.title,
        description: entry.description,
        canonical: normalizeCanonicalUrl(route, 'https://www.visaapply.org'),
        ogImage: entry.ogImage || DEFAULT_OG_IMAGE,
        ogImageAlt: entry.ogImageAlt || entry.title,
        ogType: entry.ogType || 'website',
        noindex: entry.noindex,
      },
      route
    );
    return {
      route,
      isValid: validation.isValid && validation.missingPreRenderTags.length === 0,
      title: metadata.title,
      canonical: metadata.canonical,
      missingPreRenderTags: validation.missingPreRenderTags,
      fixedFields: validation.fixedFields,
    };
  });

  const invalidRoutes = results.filter((r) => !r.isValid);
  if (invalidRoutes.length > 0 && typeof console !== 'undefined') {
    console.warn(
      `[SEO Metadata Manager] ⚠️ Route Registry Audit found ${invalidRoutes.length} route(s) with missing mandatory SEO tags:`,
      invalidRoutes
    );
  }

  const validRoutesCount = results.filter((r) => r.isValid).length;
  return {
    totalRoutesChecked: results.length,
    validRoutesCount,
    invalidRoutesCount: results.length - validRoutesCount,
    results,
  };
}

// Run startup route registry validation in browser dev/runtime and expose inspection API
if (typeof window !== 'undefined') {
  (window as any).__SEO_METADATA_MANAGER__ = {
    MANDATORY_SEO_TAG_LIST,
    validateRouteBeforeRender: validateRouteSeoBeforeRender,
    validateDom: () => validateCurrentDomMetadata(true),
    auditAllStaticRoutes: () => auditAllStaticRoutesSeo(),
    getCurrentMetadata: () => lastAppliedMetadata,
    getLastValidationReport: () => lastValidationReport,
    applySeoMetadataToDom,
  };
}
