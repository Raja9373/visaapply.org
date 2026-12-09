import React from 'react';
import { Info } from 'lucide-react';

interface AffiliateDisclosureBannerProps {
  partnerContext?: string;
  className?: string;
}

/**
 * Compliant FTC / AdSense / Affiliate disclosure banner displayed on travel partner
 * comparison pages (Flights, Travel Insurance, eSIM, Forex Cards).
 */
export const AffiliateDisclosureBanner: React.FC<AffiliateDisclosureBannerProps> = ({
  partnerContext = 'travel, booking, insurance, eSIM, or financial service partners',
  className = '',
}) => {
  return (
    <aside
      role="note"
      aria-label="Affiliate and Independent Portal Disclosure"
      data-affiliate-disclosure="true"
      className={`bg-amber-50/90 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5 leading-relaxed ${className}`.trim()}
    >
      <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
      <p className="m-0">
        <strong className="font-bold">Affiliate Disclosure:</strong> Some outbound links and comparison
        widgets on this page connect to independent {partnerContext} (such as Travelpayouts, Aviasales,
        Booking.com, or listed providers). VisaApply.org may earn a referral commission if you click or
        book through these links at <strong>no extra cost to you</strong>. VisaApply.org is an
        independent informational portal and is not affiliated with any government agency, embassy, or
        VFS Global. Always verify live prices and terms directly on the provider&apos;s website.
      </p>
    </aside>
  );
};
