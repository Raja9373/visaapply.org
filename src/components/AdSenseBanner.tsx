import React, { useEffect } from 'react';

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

export type AdSensePlacement = 'footer' | 'inline' | 'article' | 'sidebar';

/**
 * Trust, legal, verification, and administrative routes where Google AdSense
 * banners MUST NEVER render (strict AdSense policy & trust-surface separation).
 */
export const AD_FREE_TRUST_ROUTES = [
  '/privacy',
  '/terms',
  '/about',
  '/verification',
  '/audit',
  '/admin',
] as const;

const LANG_PREFIX_REGEX = /^\/(?:hi|es|fr|de|ar|pt|ru|zh|ja|ko|tr|vi|id|it)(?=\/|$)/i;

/**
 * Returns true if the given pathname (with or without a 2-letter language prefix)
 * is a trust, legal, verification, or administrative route where ads must be suppressed.
 */
export function isAdFreeTrustRoute(pathname?: string | null): boolean {
  if (!pathname || typeof pathname !== 'string') return false;
  const withoutQuery = pathname.split('?')[0].split('#')[0].trim().toLowerCase();
  const stripped = (withoutQuery.replace(LANG_PREFIX_REGEX, '') || '/').replace(/\/+$/, '') || '/';

  if (
    stripped === '/privacy' ||
    stripped === '/terms' ||
    stripped === '/about' ||
    stripped === '/verification' ||
    stripped === '/audit' ||
    stripped === '/admin' ||
    stripped.startsWith('/admin/')
  ) {
    return true;
  }

  return false;
}

const DEFAULT_ADSENSE_CLIENT = 'ca-pub-9048615701580913';

function readViteEnvVar(key: string): string {
  try {
    const envObj = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
    const val = envObj?.[key];
    return typeof val === 'string' ? val.trim() : '';
  } catch {
    return '';
  }
}

export function resolveAdSenseClient(): string {
  return readViteEnvVar('VITE_ADSENSE_CLIENT') || DEFAULT_ADSENSE_CLIENT;
}

export function resolveAdSenseSlot(
  placement: AdSensePlacement = 'footer',
  explicitSlot?: string
): string {
  if (explicitSlot && explicitSlot.trim()) {
    return explicitSlot.trim();
  }
  const envKeyMap: Record<AdSensePlacement, string> = {
    footer: 'VITE_ADSENSE_SLOT_FOOTER',
    inline: 'VITE_ADSENSE_SLOT_INLINE',
    article: 'VITE_ADSENSE_SLOT_ARTICLE',
    sidebar: 'VITE_ADSENSE_SLOT_SIDEBAR',
  };
  return readViteEnvVar(envKeyMap[placement]) || 'auto';
}

export interface AdSenseBannerProps {
  slot?: string;
  placement?: AdSensePlacement;
  currentPath?: string;
  className?: string;
}

export function AdSenseBanner({
  slot,
  placement = 'footer',
  currentPath,
  className = '',
}: AdSenseBannerProps) {
  const effectivePath =
    typeof currentPath === 'string'
      ? currentPath
      : typeof window !== 'undefined'
        ? window.location.pathname
        : '/';

  const suppressed = isAdFreeTrustRoute(effectivePath);
  const resolvedClient = resolveAdSenseClient();
  const resolvedSlot = resolveAdSenseSlot(placement, slot);

  useEffect(() => {
    if (suppressed) return;
    try {
      if (typeof window !== 'undefined') {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch {
      // Ignore adsbygoogle errors when blocked by browser or dev environment
    }
  }, [suppressed, resolvedSlot, effectivePath]);

  if (suppressed) {
    return null;
  }

  return (
    <div
      data-adsense-placement={placement}
      className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 w-full no-print ${className}`.trim()}
    >
      <div className="w-full text-center overflow-hidden flex items-center justify-center">
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%' }}
          data-ad-client={resolvedClient}
          data-ad-slot={resolvedSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}
