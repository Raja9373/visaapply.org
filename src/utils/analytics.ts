/**
 * Lightweight, privacy-first GA4 & Google Search Console verification helper.
 * Strictly opt-in: remains completely dormant unless VITE_GA4_MEASUREMENT_ID
 * or VITE_GSC_VERIFICATION is configured in the environment.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function getEnvString(key: 'VITE_GA4_MEASUREMENT_ID' | 'VITE_GSC_VERIFICATION'): string {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, unknown> })?.env;
    const raw = metaEnv?.[key];
    return typeof raw === 'string' ? raw.trim() : '';
  } catch {
    return '';
  }
}

function isValidGa4Id(val: string): boolean {
  return /^G-[A-Z0-9]{6,16}$/i.test(val);
}

function isNonProductionPreviewEnvironment(): boolean {
  if (typeof window === 'undefined') return true;
  const host = (window.location?.hostname || '').toLowerCase();
  let inIframe = false;
  try {
    inIframe = window.self !== window.top;
  } catch {
    inIframe = true;
  }
  return (
    inIframe ||
    !host ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '[::1]' ||
    host.endsWith('.run.app') ||
    host.endsWith('.local')
  );
}

function isSensitiveAdminOrAuditPath(pathname: string): boolean {
  const clean = (pathname || '/').toLowerCase();
  return clean === '/audit' || clean === '/admin' || clean.startsWith('/admin/');
}

let gaScriptInjected = false;
let listenerRegistered = false;

export function syncGscVerificationMetaTag(): boolean {
  if (typeof document === 'undefined') return false;
  const token = getEnvString('VITE_GSC_VERIFICATION');
  if (!token || token.includes('YOUR_') || token.includes('MY_')) {
    return false;
  }
  let meta = document.querySelector('meta[name="google-site-verification"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'google-site-verification');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', token);
  return true;
}

function injectGa4Tag(measurementId: string): void {
  if (gaScriptInjected || typeof document === 'undefined' || typeof window === 'undefined') return;
  if (!isValidGa4Id(measurementId) || isNonProductionPreviewEnvironment()) return;
  if (isSensitiveAdminOrAuditPath(window.location?.pathname || '/')) return;

  gaScriptInjected = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    anonymize_ip: true,
    send_page_view: false,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  script.onerror = () => {};
  document.head.appendChild(script);
}

export function initAnalyticsOnInteraction(): void {
  if (typeof window === 'undefined' || listenerRegistered) return;
  const measurementId = getEnvString('VITE_GA4_MEASUREMENT_ID');
  if (!isValidGa4Id(measurementId) || isNonProductionPreviewEnvironment()) return;

  listenerRegistered = true;
  const trigger = () => injectGa4Tag(measurementId);
  const events: Array<keyof WindowEventMap> = ['scroll', 'pointerdown', 'keydown'];
  for (const evt of events) {
    window.addEventListener(evt, trigger, { once: true, passive: true });
  }
}

export function trackPageView(routePath: string, pageTitle?: string): void {
  if (typeof window === 'undefined') return;
  const measurementId = getEnvString('VITE_GA4_MEASUREMENT_ID');
  if (!isValidGa4Id(measurementId) || isSensitiveAdminOrAuditPath(routePath)) return;
  if (typeof window.gtag !== 'function') return;

  window.gtag('event', 'page_view', {
    page_path: routePath,
    page_title: pageTitle || (typeof document !== 'undefined' ? document.title : ''),
  });
}

export function trackSeoEvent(
  eventName:
    | 'corridor_lookup'
    | 'tool_calculation'
    | 'official_portal_outbound'
    | 'country_hub_filter',
  params: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  if (isSensitiveAdminOrAuditPath(window.location?.pathname || '/')) return;
  window.gtag('event', eventName, params);
}

export interface AnalyticsAndGscReadiness {
  ga4Configured: boolean;
  ga4MeasurementIdStatus: string;
  gscVerificationConfigured: boolean;
  adsenseClientConfigured: boolean;
}

export function getAnalyticsAndGscReadiness(): AnalyticsAndGscReadiness {
  const ga4Id = getEnvString('VITE_GA4_MEASUREMENT_ID');
  const gscToken = getEnvString('VITE_GSC_VERIFICATION');
  const ga4Configured = isValidGa4Id(ga4Id);
  const gscVerificationConfigured = Boolean(
    gscToken && !gscToken.includes('YOUR_') && !gscToken.includes('MY_')
  );

  return {
    ga4Configured,
    ga4MeasurementIdStatus: ga4Configured
      ? `${ga4Id.slice(0, 4)}••••${ga4Id.slice(-2)}`
      : 'Not Configured (Set VITE_GA4_MEASUREMENT_ID)',
    gscVerificationConfigured,
    adsenseClientConfigured: true,
  };
}
