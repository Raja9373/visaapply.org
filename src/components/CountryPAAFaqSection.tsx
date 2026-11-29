import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ArrowRight } from 'lucide-react';

export interface PAAQuestion {
  q: string;
  a: string;
  linkText?: string;
  linkUrl?: string;
}

interface CountryPAAFaqSectionProps {
  countryName: string;
  countryCode: string;
  fromCountryName?: string;
  fromCode?: string;
  onNavigate?: (path: string) => void;
  className?: string;
}

const SCHENGEN_CODES = new Set([
  'eu', 'sc', 'sch', 'schengen', 'fr', 'de', 'it', 'es', 'nl', 'ch', 'at', 'be',
  'pt', 'se', 'no', 'dk', 'fi', 'pl', 'cz', 'hu', 'gr', 'hr', 'is', 'lu', 'mt',
  'ro', 'bg', 'si', 'sk', 'ee', 'lv', 'lt', 'li',
]);

export function getTop20CountryFAQs(
  countryName: string,
  countryCode: string,
  fromCountryName = 'India',
  fromCode = 'IN'
): PAAQuestion[] {
  const cName = countryName || 'Destination Country';
  const fromName = fromCountryName || 'India';
  const fCode = (fromCode || 'in').toLowerCase();
  const tCode = (countryCode || 'us').toLowerCase();
  const routeUrl = `/${fCode}-to-${tCode}`;
  const isUs = tCode === 'us';
  const isSchengen = SCHENGEN_CODES.has(tCode);

  return [
    {
      q: `How do travelers apply for a ${cName} visa from ${fromName}?`,
      a: isUs
        ? `For the United States, select your visa category (e.g., B1/B2, F-1, or H-1B), complete Form DS-160 on ceac.state.gov, pay the official MRV fee, and schedule OFC biometrics plus a consular interview via the official appointment portal (Note: the USA does NOT use VFS Global).`
        : `Select your visa subclass, verify current statutory requirements on the official ${cName} government portal, complete the official application form, pay the published government fee, and book an appointment directly with the embassy or its authorized VAC (such as VFS Global, BLS, or TLScontact only if designated by ${cName}).`,
      linkText: `View ${fromName} to ${cName} Route Overview`,
      linkUrl: routeUrl,
    },
    {
      q: `What documents are required for a ${cName} visa?`,
      a: isUs
        ? `For U.S. B1/B2 visitor interviews, officially required items are a valid passport, DS-160 confirmation page, appointment confirmation, MRV fee receipt, and compliant photograph where applicable. Employment, financial, or tax records are conditional supporting evidence if requested at interview under INA § 214(b). Pre-booked flights, hotels, and medical insurance are NOT mandatory.`
        : isSchengen
          ? `Schengen short-stay (Type C) applications under Regulation (EC) No 810/2009 typically require a valid passport, application form, biometric photos, travel medical insurance (minimum €30,000), proof of accommodation, travel itinerary, and means of subsistence. Exact document lists vary by member state consulate and visa purpose.`
          : `Core requirements usually include a valid passport, official application form, and compliant photographs. Financial statements, sponsorship letters, accommodation plans, or medical insurance may be mandatory or conditional depending on ${cName}'s visa subclass—always confirm on the official portal.`,
    },
    {
      q: `Is there a fixed bank balance required for a ${cName} visa?`,
      a: isUs
        ? `The U.S. Department of State does not publish a fixed statutory minimum bank balance for B1/B2 visitor visas. Consular officers evaluate overall financial circumstances and ties to ${fromName} on a case-by-case basis under INA § 214(b).`
        : `Whether a specific minimum daily amount or bank balance applies depends on ${cName}'s official rules and visa subclass (for example, some Schengen and student visas specify statutory maintenance amounts, while others assess overall sufficiency). Always check the destination government portal.`,
      linkText: `Read Bank Statement & Funds Guidance`,
      linkUrl: `/bank-statement-guide`,
    },
    {
      q: `What is the ${cName} visa fee for ${fromName} passport holders?`,
      a: `Official ${cName} visa fees vary by visa subclass, reciprocity rules, age category, and optional VAC service charges. Always confirm the current published fee on the official ${cName} government fee schedule before paying.`,
    },
    {
      q: `How long does ${cName} visa processing take?`,
      a: `Processing and interview wait times for ${cName} are not fixed and depend on visa category, post workload, and administrative processing. Check the official ${cName} government wait-time tool before making non-refundable travel plans.`,
    },
    {
      q: `Should I buy a flight ticket before my ${cName} visa is approved?`,
      a: isUs
        ? `No. The U.S. Department of State explicitly advises visa applicants NOT to purchase non-refundable tickets or make final travel arrangements until after a visa is issued and in hand.`
        : `Embassies generally advise against purchasing non-refundable flights before visa approval. Check the official ${cName} checklist to see whether an unpurchased travel plan or a refundable reservation is acceptable—never submit fabricated or altered tickets.`,
      linkText: `Read Travel Itinerary & Reservation Rules`,
      linkUrl: `/dummy-ticket`,
    },
    {
      q: `Can I work on a tourist visa in ${cName}?`,
      a: `No. Engaging in unauthorized employment on a standard tourist or short-stay visitor visa is generally prohibited. Legal work requires an authorized work permit or employment-permitted visa category under ${cName} law.`,
    },
    {
      q: `Do ${fromName} passport holders need a visa for ${cName}?`,
      a: `Entry rules depend on passport nationality, passport type (ordinary vs diplomatic/official), and purpose of stay. Verify directly on ${cName}'s official immigration or foreign ministry portal whether you require a visa, e-Visa, ETA, or qualify for visa-free entry.`,
      linkText: `Open Bilateral Route Explorer`,
      linkUrl: `/visa-map`,
    },
    {
      q: `What are common reasons a ${cName} visa application may be refused?`,
      a: `Common refusal grounds include failing to meet statutory eligibility criteria, incomplete or inconsistent application details, insufficient evidence of home-country ties or financial support where required, or submitting unverifiable/misrepresented documents.`,
    },
    {
      q: `Can I extend a tourist visa inside ${cName}?`,
      a: `Extension eligibility varies strictly by ${cName} immigration law and visa subclass. Some e-Visas and VOA entries cannot be extended except under narrow emergency grounds—verify rules on the official immigration authority website.`,
    },
    {
      q: `What is a "dummy ticket" and how do embassies treat temporary reservations?`,
      a: `A "dummy ticket" usually refers to an unpaid or temporary flight hold. Some missions accept genuine refundable bookings where an itinerary is requested, while countries like the USA do not require flight reservations at all for B1/B2 interviews. Submitting fake, edited, or expired PNRs risks refusal for misrepresentation—always follow the official embassy checklist.`,
      linkText: `Understand Itinerary & Refundable Booking Rules`,
      linkUrl: `/dummy-ticket`,
    },
    {
      q: `How do I check my ${cName} visa application status?`,
      a: isUs
        ? `Check U.S. visa application status on the official U.S. Department of State CEAC portal (ceac.state.gov) using your DS-160 confirmation or case number, and track passport delivery via USVisaScheduling.`
        : `Track your application only on the official ${cName} government portal (e.g., IRCC, ImmiAccount, GOV.UK) or the embassy-authorized VAC portal (VFS Global, BLS, or TLScontact where applicable).`,
      linkText: `Official Visa Status Tracking Links`,
      linkUrl: `/visa-tracking`,
    },
    {
      q: `When do ${cName} visa appointment slots open?`,
      a: `Appointment availability and release patterns are controlled solely by the destination embassy, consulate, or its authorized VAC and vary continuously by post and season without a fixed 60–90 day guarantee. Monitor the official booking portal directly.`,
    },
    {
      q: `What is the difference between applying offshore and onshore for ${cName}?`,
      a: `Offshore visas are applied for from outside ${cName} prior to travel, while onshore visas or extensions are lodged inside ${cName} only where national law permits status changes or extensions.`,
      linkText: `Explore Global Visa Rules`,
      linkUrl: `/visa-map`,
    },
    {
      q: `Does ${cName} offer a Working Holiday Visa for ${fromName} citizens?`,
      a: `Working Holiday eligibility depends strictly on bilateral agreements, annual caps, age limits, and passport nationality. Confirm directly on the official ${cName} immigration website whether ${fromName} participates.`,
    },
    {
      q: `Can ${fromName} citizens get a Visa on Arrival in ${cName}?`,
      a: `Visa-on-Arrival eligibility varies by passport nationality, port of entry, and bilateral policy updates. Always confirm on the official ${cName} government website before traveling.`,
    },
    {
      q: `When should I apply for a ${cName} visa before travel?`,
      a: `Apply well in advance according to current official appointment and processing wait times published by the ${cName} embassy or immigration authority (for example, some Schengen posts accept filings up to 6 months ahead, while wait times for interviews vary widely).`,
    },
    {
      q: `Is travel medical insurance mandatory for a ${cName} visa?`,
      a: isSchengen
        ? `Yes. Under Article 15 of the EU Schengen Visa Code (Regulation EC No 810/2009), Schengen Type C short-stay applicants must present valid travel medical insurance with at least €30,000 coverage across Schengen member states.`
        : isUs
          ? `No. Travel medical insurance is NOT statutorily mandatory for a U.S. B1/B2 tourist or business visa, though having health coverage during travel to the United States is strongly recommended due to high medical costs.`
          : `Mandatory insurance depends on the destination and visa type: it is compulsory for Schengen short-stay (min. €30,000) and certain other visas, while recommended rather than mandatory for many others (such as UK Standard Visitor or US B1/B2). Verify on the official checklist.`,
    },
    {
      q: `Is a 6-month bank statement always mandatory for a ${cName} visa?`,
      a: isUs
        ? `No. U.S. B1/B2 interviews do not enforce a universal 6-month bank statement mandate—applicants bring supporting financial/employment ties only if needed under INA § 214(b). Other visa categories (e.g., F-1 student I-20 funding) have specific financial proof requirements.`
        : `No universal 6-month rule applies to all countries or visa classes. Some embassies request 3–6 months of bank statements for visitor visas, whereas employer-sponsored work permits or e-Visas may rely on other documentation. Check the official ${cName} document checklist.`,
      linkText: `Read Bank Statement & Funds Guidance`,
      linkUrl: `/bank-statement-guide`,
    },
    {
      q: `Do I need a cover letter for a ${cName} visa?`,
      a: `A cover letter is generally an optional or conditional supporting summary rather than a universal statutory form, though some embassies/VAC checklists request one to summarize itinerary and sponsorship details. Only list documents that are actually required and enclosed.`,
      linkText: `Open Optional Cover Letter Builder`,
      linkUrl: `/cover-letter-generator`,
    },
  ];
}

export const CountryPAAFaqSection: React.FC<CountryPAAFaqSectionProps> = ({
  countryName,
  countryCode,
  fromCountryName = 'India',
  fromCode = 'IN',
  onNavigate,
  className = '',
}) => {
  const faqs = getTop20CountryFAQs(countryName, countryCode, fromCountryName, fromCode);
  const [openIndices, setOpenIndices] = useState<Record<number, boolean>>({ 0: true, 1: true });

  const toggleAccordion = (idx: number) => {
    setOpenIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleLinkClick = (url?: string) => {
    if (!url) return;
    if (onNavigate) {
      onNavigate(url);
    } else {
      window.location.href = url;
    }
  };

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${faq.a}${faq.linkText && faq.linkUrl ? ` Reference tool: https://www.visaapply.org${faq.linkUrl}.` : ''}`,
      },
    })),
  };

  return (
    <section className={`w-full space-y-6 ${className}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-blue-50 text-[#0B3D91] px-3 py-1 rounded-full text-xs font-bold mb-2">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Destination Visa Preparation FAQ</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked Questions - {countryName} Visa
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            20 common preparation questions for {countryName}. Always confirm current statutory rules on the official government portal.
          </p>
        </div>
        <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl self-start sm:self-auto shrink-0 border border-slate-200">
          20 Preparation FAQs
        </span>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = Boolean(openIndices[idx]);
          return (
            <div
              key={idx}
              className={`border rounded-2xl transition-all duration-200 overflow-hidden bg-white ${
                isOpen ? 'border-blue-300 shadow-sm' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleAccordion(idx)}
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-bold text-slate-900 text-sm sm:text-base cursor-pointer hover:bg-slate-50/80 transition-colors"
                aria-expanded={isOpen}
              >
                <span className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-blue-50 text-[#0B3D91] text-xs font-black flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>{faq.q}</span>
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#0B3D91]' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 space-y-3 bg-slate-50/50">
                  <p className="text-slate-700 font-medium">{faq.a}</p>
                  {faq.linkText && faq.linkUrl && (
                    <div>
                      <button
                        type="button"
                        onClick={() => handleLinkClick(faq.linkUrl)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B3D91] hover:text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>{faq.linkText}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
