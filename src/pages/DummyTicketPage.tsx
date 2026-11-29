import React, { useState } from 'react';
import {
  AlertTriangle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Download,
} from 'lucide-react';
import { PageBackBar, PageBottomBack } from '../components/PageBackBar';
import { TopFreeToolsStrip } from '../components/TopFreeToolsStrip';
import { BottomFreeToolsSection } from '../components/BottomFreeToolsSection';
import { EmailSubscribeBox } from '../components/EmailSubscribeBox';
import { HotelBookingWidget } from '../components/HotelBookingWidget';
import { FlightSearchWidget } from '../components/FlightSearchWidget';

interface DummyTicketPageProps {
  onNavigate?: (path: string) => void;
}

export const DummyTicketPage: React.FC<DummyTicketPageProps> = ({
  onNavigate = (p) => {
    window.history.pushState({}, '', p);
    window.scrollTo(0, 0);
  },
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const handleDownloadSamplePdf = async () => {
    setPdfError(null);
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Header Banner
      doc.setFillColor(11, 42, 91);
      doc.rect(0, 0, 210, 32, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text('SAMPLE TRAVEL ITINERARY FORMAT (ILLUSTRATIVE EXAMPLE)', 105, 14, { align: 'center' });

      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.text('NOT AN OFFICIAL BOOKING • NOT A LIVE AIRLINE PNR • FOR LAYOUT REFERENCE ONLY', 105, 22, { align: 'center' });

      // Body Section
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('ILLUSTRATIVE PASSENGER & ITINERARY LAYOUT', 15, 42);

      // Box 1: Sample Details
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(15, 46, 180, 26, 3, 3, 'FD');

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('SAMPLE TRAVELER:', 20, 54);
      doc.text('REFERENCE CODE:', 110, 54);
      doc.text('BOOKING STATUS:', 20, 64);
      doc.text('GENERATED DATE:', 110, 64);

      doc.setFont('helvetica', 'normal');
      doc.text('EXAMPLE / APPLICANT', 60, 54);
      doc.text('SAMPLE-FORMAT-ONLY', 145, 54);
      doc.text('ILLUSTRATION ONLY (UNBOOKED)', 60, 64);
      doc.text(new Date().toLocaleDateString('en-GB'), 145, 64);

      // Flight Details Table
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('PROPOSED FLIGHT SCHEDULE EXAMPLE', 15, 82);

      doc.setFillColor(238, 242, 255);
      doc.roundedRect(15, 86, 180, 28, 2, 2, 'FD');
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.text('OUTBOUND EXAMPLE: City A  -->  City B', 20, 93);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text('Use an actual proposed route or carrier fare hold ONLY if your destination embassy requests one.', 20, 100);
      doc.text('Always verify live schedules directly with the airline before purchasing any ticket.', 20, 107);

      doc.setFillColor(248, 250, 252);
      doc.roundedRect(15, 118, 180, 28, 2, 2, 'FD');
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.text('RETURN EXAMPLE: City B  -->  City A', 20, 125);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text('Do NOT submit this placeholder sheet to any embassy or consulate as a live booking.', 20, 132);
      doc.text('Submitting fabricated or altered PNRs can result in visa refusal for misrepresentation.', 20, 139);

      // Hotel Voucher Section
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('ACCOMMODATION PLANNING EXAMPLE', 15, 158);

      doc.setFillColor(254, 243, 199);
      doc.roundedRect(15, 162, 180, 30, 2, 2, 'FD');
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.text('HOTEL PLAN PLACEHOLDER: [Hotel Name & City]', 20, 170);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text('Only make a refundable hotel booking if required by your destination embassy checklist.', 20, 177);
      doc.text('U.S. Department of State advises B1/B2 applicants NOT to buy non-refundable travel prior to approval.', 20, 184);

      // Mandatory Legal Notice
      doc.setDrawColor(239, 68, 68);
      doc.setFillColor(254, 242, 242);
      doc.roundedRect(15, 202, 180, 34, 2, 2, 'FD');
      doc.setTextColor(153, 27, 27);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('IMPORTANT EMBASSY COMPLIANCE WARNING:', 20, 209);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text('1. This PDF is a static layout illustration only — it is NOT an airline PNR or hotel confirmation.', 20, 215);
      doc.text('2. Never submit fake, expired, or edited tickets/vouchers to any diplomatic mission.', 20, 221);
      doc.text('3. Check official embassy instructions first: USA does not require pre-booked flights/hotels; Schengen often requests itinerary proof.', 20, 227);

      // Footer
      doc.setTextColor(148, 163, 184);
      doc.setFontSize(8);
      doc.text('Generated by VisaApply.org • Independent Travel & Visa Planning Reference', 105, 250, { align: 'center' });

      doc.save('VisaApply_Illustrative_Itinerary_Format.pdf');
    } catch {
      setPdfError('Unable to generate the sample layout PDF in this browser. Please refresh and try again.');
    }
  };

  const faqs = [
    {
      q: 'What is a "dummy ticket" / temporary flight reservation?',
      a: 'The term usually refers to an un-ticketed or short-term flight reservation hold used to outline a proposed itinerary. Whether any flight itinerary is even needed—and what format is allowed—depends strictly on the destination embassy rules.',
    },
    {
      q: 'Do USA, UK, Schengen, and Canada embassies all require flight reservations?',
      a: 'No. Rules vary by country: the U.S. Department of State explicitly advises B1/B2 applicants NOT to purchase tickets or lock in travel before a visa is issued, and the UK Home Office does not require prepaid tickets for Standard Visitor applications. By contrast, Schengen consulates commonly request a proposed round-trip travel itinerary (refundable reservations are safer than third-party holds that may expire).',
    },
    {
      q: 'Does the sample PDF carry a live or verifiable airline PNR?',
      a: 'No. The downloadable PDF on this page is strictly a visual layout illustration with no live airline PNR or hotel booking. Any genuine refundable booking validity depends solely on the airline fare or hotel cancellation policy you choose.',
    },
    {
      q: 'What happens if an applicant submits a fake or expired ticket reservation?',
      a: 'Consular posts verify bookings at their discretion. Submitting forged, edited, or unverified third-party reservations can lead to refusal or serious misrepresentation findings. Always use either an unpurchased written itinerary (where allowed) or a genuine refundable reservation.',
    },
    {
      q: 'Are the embedded flight and hotel search tools free to browse?',
      a: 'Yes. Browsing flights and refundable accommodation options via our partner search widgets is free; pricing, fare rules, and cancellation windows are set live on the partner booking website.',
    },
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
      {/* FAQ Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Top Back Bar & Breadcrumb */}
      <PageBackBar onNavigate={onNavigate} pageName="Flight & Hotel Itinerary Guide" />

      {/* TOP Free Tools Strip */}
      <div className="bg-[#0B3D91] py-2 border-b border-blue-800">
        <TopFreeToolsStrip onNavigate={onNavigate} theme="dark" />
      </div>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0B2A5B] via-[#0B3D91] to-[#082247] text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-5xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3.5 py-1.5 rounded-full text-xs font-black">
            <span>ℹ️ Destination-Specific Itinerary Rules &amp; Refundable Search Tools</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Flight Itinerary &amp; Refundable Booking Guide
          </h1>
          <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto">
            Understand when embassies actually ask for itineraries versus when they advise against pre-booking, and search live refundable options below.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-6">
        {/* Accuracy & Compliance Box */}
        <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-black text-amber-900 text-sm sm:text-base">
                ⚠️ Important Compliance Rules (Verify Your Destination Embassy Checklist First)
              </h3>
              <ul className="text-xs sm:text-sm text-amber-950 space-y-1 list-disc list-inside font-medium">
                <li><strong>United States / UK Visitor Visas:</strong> Official guidance advises <em>against</em> purchasing flights or hotels prior to visa issuance—reservations are NOT mandatory.</li>
                <li><strong>Schengen / Missions Requesting Itinerary Proof:</strong> Use genuine refundable carrier/hotel bookings whose exact cancellation deadline you control directly.</li>
                <li><strong>Zero Misrepresentation:</strong> Never submit fabricated PDFs, altered tickets, or expired third-party PNRs as confirmed travel.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* EMBEDDED WIDGET 1: Hotel Booking Widget (Booking.com) */}
        <HotelBookingWidget defaultCity="Dubai" />

        {/* EMBEDDED WIDGET 2: Flight Search Widget (Aviasales / Travelpayouts) */}
        <FlightSearchWidget defaultFrom="DEL" defaultTo="DXB" />

        {/* Sample Layout PDF */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Need an Illustrative Itinerary Layout Example?</h3>
              <p className="text-xs text-slate-500">
                Download a clearly watermarked layout illustration (contains NO live PNR — never submit sample placeholders to an embassy).
              </p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleDownloadSamplePdf}
                className="flex-1 sm:flex-none px-5 py-3 bg-[#0B3D91] hover:bg-[#082e6d] text-white font-black text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-300" />
                <span>Download Layout Example PDF</span>
              </button>
            </div>
          </div>
          {pdfError && (
            <div role="alert" className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {pdfError}
            </div>
          )}
        </div>

        {/* Shared Email Only Subscribe Box */}
        <EmailSubscribeBox pageContext="Flight & Itinerary Guide" className="mb-8" />

        {/* Frequently Asked Questions */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <HelpCircle className="w-6 h-6 text-[#0B3D91]" />
            <h2 className="text-xl font-black text-slate-900">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 text-left font-bold text-sm sm:text-base text-slate-900 bg-slate-50/50 hover:bg-slate-100/70 flex justify-between items-center gap-3 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="p-4 bg-white text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM Free Tools Section */}
      <div className="mt-16 bg-slate-100 border-t border-slate-200 py-12">
        <BottomFreeToolsSection onNavigate={onNavigate || (() => {})} />
      </div>

      {/* Bottom Back Button */}
      <PageBottomBack onNavigate={onNavigate || (() => {})} />
    </div>
  );
};
