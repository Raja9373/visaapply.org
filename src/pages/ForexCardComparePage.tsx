import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Wallet,
  Banknote,
  TrendingDown
} from 'lucide-react';
import { EmailSubscribeBox } from '../components/EmailSubscribeBox';
import { PageBackBar, PageBottomBack } from '../components/PageBackBar';
import { AffiliateDisclosureBanner } from '../components/AffiliateDisclosureBanner';

interface ForexCardComparePageProps {
  onNavigate?: (path: string) => void;
}

export const ForexCardComparePage: React.FC<ForexCardComparePageProps> = ({
  onNavigate = (p) => {
    window.history.pushState({}, '', p);
    window.scrollTo(0, 0);
  }
}) => {
  const [selectedDestination, setSelectedDestination] = useState<string>('Europe (EUR / CHF / GBP)');
  const [selectedBudget, setSelectedBudget] = useState<string>('200000');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const budgetNum = parseInt(selectedBudget, 10) || 200000;
  const budgetLabel =
    budgetNum === 100000 ? 'Rs 1 Lakh (₹1,00,000)' : budgetNum === 200000 ? 'Rs 2 Lakhs (₹2,00,000)' : 'Rs 5 Lakhs (₹5,00,000)';

  const cards = useMemo(() => {
    // Illustrative comparison assuming a hypothetical 3.5% + 18% GST (= 4.13%) retail card markup
    const illustrativeDiffInr = Math.round(budgetNum * 0.0413);

    return [
      {
        name: 'Niyo Global',
        subtitle: 'International Travel Debit / Secured Credit Card Series',
        badge: 'Zero-Markup Category (Verify T&Cs)',
        issuanceFee: 'Verify current fee on provider site',
        markup: 'Verify current markup & card-network rate',
        atmCharge: 'Verify current ATM fee schedule on provider site',
        estimatedSavingsInr: illustrativeDiffInr,
        highlights: [
          'INR-loaded card converted at card-network exchange rates (verify applicable fees)',
          'Verify current savings account interest rates & lounge terms with issuing bank',
          'App-based card freeze/unfreeze and international spend controls'
        ],
        applyUrl: 'https://goniyo.com'
      },
      {
        name: 'Wise',
        subtitle: 'Multi-Currency Account & International Card (Check Regional Availability)',
        badge: 'Mid-Market Transfer Category',
        issuanceFee: 'Verify current fee on wise.com',
        markup: 'Mid-market rate + transparent conversion fee (varies by currency)',
        atmCharge: 'Verify current regional ATM allowance & fees',
        estimatedSavingsInr: null as number | null,
        highlights: [
          'Hold and convert multiple currencies with upfront conversion fee breakdown',
          'Check current Wise card eligibility and availability for your country of residence',
          'Instant mobile card controls and virtual card options where supported'
        ],
        applyUrl: 'https://wise.com'
      },
      {
        name: 'HDFC ForexPlus',
        subtitle: 'Multicurrency Prepaid Forex Card Series',
        badge: 'Traditional Bank Prepaid Card',
        issuanceFee: 'Verify current issuance & reload fee on hdfcbank.com',
        markup: 'Rate locked at load time; verify cross-currency fee schedule',
        atmCharge: 'Verify current per-withdrawal ATM fee on hdfcbank.com',
        estimatedSavingsInr: null as number | null,
        highlights: [
          'Pre-load major foreign currencies prior to departure to lock exchange rate',
          'Verify current fraud protection & emergency assistance terms in bank schedule',
          'Check cross-currency conversion fees when spending outside loaded currencies'
        ],
        applyUrl: 'https://www.hdfcbank.com/personal/pay/cards/forex-cards'
      },
      {
        name: 'BookMyForex',
        subtitle: 'Multi-Currency Prepaid Forex Card Series',
        badge: 'Prepaid Forex Card Marketplace',
        issuanceFee: 'Verify current fee schedule on bookmyforex.com',
        markup: 'Verify current load & cross-currency rate schedule',
        atmCharge: 'Verify current ATM withdrawal charges on provider site',
        estimatedSavingsInr: null as number | null,
        highlights: [
          'Verify current issuance, reload, and unload charges directly on provider site',
          'Check city-wise delivery timelines before your travel date',
          'Confirm unused balance encashment rules before loading funds'
        ],
        applyUrl: 'https://www.bookmyforex.com'
      }
    ];
  }, [budgetNum]);

  const faqs = [
    {
      q: 'Why compare forex cards against regular bank debit or credit cards abroad?',
      a: 'Many standard Indian bank debit and credit cards charge foreign currency markup fees (often 2% to 3.5% plus applicable GST, depending on the bank and card tier). Comparing your existing card’s official fee schedule against a low-markup or prepaid forex card helps you avoid unexpected FX charges.'
    },
    {
      q: 'Does loading a Forex Card or international spending attract TCS (Tax Collected at Source)?',
      a: 'Tax Collected at Source (TCS) rules under India’s Liberalised Remittance Scheme (LRS) are updated periodically by the Government of India / RBI. Always verify the current annual threshold, applicable TCS percentage, and ITR credit rules with your bank or tax advisor before remitting funds.'
    },
    {
      q: 'Should I carry only a Forex Card or also keep foreign currency cash?',
      a: 'Avoid relying on a single payment method abroad. A common practical split is keeping your primary travel funds on a low-markup forex card, carrying a backup credit card for hotel deposits/car rentals, and keeping a small amount of local cash for taxis, transit, or cash-only vendors.'
    },
    {
      q: 'How early should I apply for a forex card before my flight?',
      a: 'Delivery and KYC timelines vary by bank and city. Apply well in advance of your travel dates and verify current physical card dispatch and activation timelines directly with the card issuer.'
    }
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a
      }
    }))
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
      {/* FAQ JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Top Back to Home */}
      <PageBackBar onNavigate={onNavigate} pageName="Forex Card Compare" />

      {/* Blue Hero Header */}
      <div className="bg-gradient-to-r from-[#0B2A5B] via-[#0B3D91] to-[#082247] text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-6xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 px-4 py-1.5 rounded-full text-xs font-black text-emerald-300 border border-emerald-400/40">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>INDEPENDENT TRAVEL MONEY GUIDE • VERIFY CURRENT PROVIDER FEES</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Forex Card Compare - Guide to Travel Money Cards
          </h1>
          <p className="text-sm sm:text-lg text-blue-100 max-w-3xl mx-auto leading-relaxed">
            Compare international card categories including Niyo Global, Wise, HDFC ForexPlus, and BookMyForex. Always verify current issuance fees, FX markups, and ATM charges directly on each provider&apos;s official fee schedule.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-8">
        <AffiliateDisclosureBanner
          partnerContext="forex card and international money transfer providers"
          className="shadow-sm"
        />
        {/* Selector Tool Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-md border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                Illustrative Markup Calculator
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                Select Your Destination &amp; Trip Budget
              </h2>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl text-xs font-bold text-emerald-900">
              Illustrative math: a hypothetical 3.5% + GST markup on {budgetLabel} equals{' '}
              <strong className="text-sm font-black text-emerald-700 tabular-nums">
                Rs {Math.round(budgetNum * 0.0413).toLocaleString('en-IN')}
              </strong>{' '}
              (actual bank fees vary)
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Destination */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                1. Select Destination
              </label>
              <select
                aria-label="Select Destination"
                value={selectedDestination}
                onChange={(e) => setSelectedDestination(e.target.value)}
                className="w-full px-3.5 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91] cursor-pointer"
              >
                <option value="USA (USD)">🇺🇸 USA (US Dollar - USD)</option>
                <option value="Europe (EUR / CHF / GBP)">🇪🇺 Europe (Euro / Swiss Franc / GBP)</option>
                <option value="Dubai (AED)">🇦🇪 Dubai / UAE (UAE Dirham - AED)</option>
                <option value="Thailand (THB)">🇹🇭 Thailand &amp; Southeast Asia (THB / SGD)</option>
              </select>
            </div>

            {/* Trip Budget */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                2. Select Trip Spending Budget
              </label>
              <select
                aria-label="Select Trip Budget"
                value={selectedBudget}
                onChange={(e) => setSelectedBudget(e.target.value)}
                className="w-full px-3.5 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91] cursor-pointer"
              >
                <option value="100000">Rs 1L (₹1,00,000 Budget)</option>
                <option value="200000">Rs 2L (₹2,00,000 Budget)</option>
                <option value="500000">Rs 5L (₹5,00,000 Budget)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Top 4 International Forex Cards Compared ({selectedDestination} • {budgetLabel})
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Compare issuance fees, forex markup percentages, ATM withdrawal charges, and total markup saved.
              </p>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full self-start sm:self-center">
              FREE Compare
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-4 font-extrabold">Forex Card</th>
                  <th className="py-3.5 px-4 font-extrabold">Issuance Fee</th>
                  <th className="py-3.5 px-4 font-extrabold">Forex Markup</th>
                  <th className="py-3.5 px-4 font-extrabold">ATM Charge</th>
                  <th className="py-3.5 px-4 font-extrabold">Savings on {budgetLabel.split(' ')[0]} {budgetLabel.split(' ')[1]}</th>
                  <th className="py-3.5 px-4 font-extrabold text-right">Apply Online</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                {cards.map((c, idx) => (
                  <tr key={idx} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-5 px-4 max-w-xs">
                      <span className="inline-block text-[10px] font-black uppercase bg-blue-100 text-[#0B3D91] px-2 py-0.5 rounded-full mb-1">
                        {c.badge}
                      </span>
                      <div className="text-base font-black text-slate-900">{c.name}</div>
                      <div className="text-xs text-slate-500 font-semibold">{c.subtitle}</div>
                      <ul className="space-y-1 text-[11px] text-slate-600 mt-2">
                        {c.highlights.map((h, hIdx) => (
                          <li key={hIdx} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-5 px-4 font-black text-slate-900 tabular-nums">
                      {c.issuanceFee}
                    </td>
                    <td className="py-5 px-4">
                      <span className="inline-block bg-emerald-100 text-emerald-900 font-black text-xs px-2.5 py-1 rounded-full">
                        {c.markup}
                      </span>
                    </td>
                    <td className="py-5 px-4 font-semibold text-slate-700 tabular-nums">
                      {c.atmCharge}
                    </td>
                    <td className="py-5 px-4">
                      {c.estimatedSavingsInr !== null ? (
                        <>
                          <div className="text-xs font-black text-emerald-700">
                            Up to Rs {c.estimatedSavingsInr.toLocaleString('en-IN')} (illustrative)
                          </div>
                          <div className="text-[11px] text-slate-500">if 0% vs hypothetical 3.5%+GST card</div>
                        </>
                      ) : (
                        <div className="text-xs font-semibold text-slate-600">
                          Verify live rate &amp; fees on provider site
                        </div>
                      )}
                    </td>
                    <td className="py-5 px-4 text-right">
                      <a
                        href={c.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#0B3D91] hover:bg-[#0B2A5B] text-white font-black text-xs rounded-xl shadow-xs transition-all whitespace-nowrap"
                      >
                        <span>Provider Site →</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cash vs Card vs Forex Card — Which is Best? */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#0B3D91] bg-blue-50 px-3 py-1 rounded-full">
              Smart Travel Money Strategy
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
              Cash vs Card vs Forex Card — Which is Best?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Compare how foreign currency cash, standard bank cards, and travel forex cards typically differ in fee structure (always verify your own bank&apos;s fee schedule):
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* 1. Foreign Currency Cash */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
                  Small Cash Buffer
                </span>
                <Banknote className="w-5 h-5 text-amber-600" />
              </div>
              <h3 className="text-lg font-black text-slate-900">1. Foreign Cash (Notes)</h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li>• <strong>Exchange Spread:</strong> Money changers and airport counters typically add a spread above interbank rates.</li>
                <li>• <strong>Safety Risk:</strong> Higher risk of loss or theft compared to lockable cards.</li>
                <li>• <strong>Best Used For:</strong> Small local vendors, transit, tips, and cash-only shops.</li>
              </ul>
            </div>

            {/* 2. Regular Bank Credit / Debit Card */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase bg-blue-100 text-[#0B3D91] px-2.5 py-1 rounded-full">
                  Backup Card
                </span>
                <CreditCard className="w-5 h-5 text-[#0B3D91]" />
              </div>
              <h3 className="text-lg font-black text-slate-900">2. Regular Credit / Debit Card</h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li>• <strong>Markup Cost:</strong> Many retail cards charge foreign transaction markups plus taxes (check your bank&apos;s schedule; some premium cards charge less).</li>
                <li>• <strong>Safety Risk:</strong> Widely accepted for hotel check-in security deposits and car rentals.</li>
                <li>• <strong>Best Used For:</strong> Pre-authorizing hotel deposits or emergency backup if your primary card is locked.</li>
              </ul>
            </div>

            {/* 3. Low-Markup / Prepaid Forex Card */}
            <div className="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-500 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase bg-emerald-600 text-white px-2.5 py-1 rounded-full">
                  Primary Travel Card
                </span>
                <Wallet className="w-5 h-5 text-emerald-700" />
              </div>
              <h3 className="text-lg font-black text-emerald-950">3. Low-Markup / Forex Card</h3>
              <ul className="space-y-1.5 text-xs text-emerald-950">
                <li>• <strong>Markup Cost:</strong> Designed to reduce foreign transaction markups — verify exact network rates, load fees, and ATM charges with your issuer.</li>
                <li>• <strong>Safety Risk:</strong> App-based card lock/unlock and separation from your main bank account.</li>
                <li>• <strong>Best Used For:</strong> Day-to-day dining, shopping, transit, and attraction payments abroad.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <HelpCircle className="w-6 h-6 text-[#0B2A5B]" />
            <h2 className="text-xl font-black text-slate-900">
              Frequently Asked Questions (Forex Card Compare)
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 text-left font-bold text-sm sm:text-base text-slate-900 bg-slate-50/60 hover:bg-slate-100/80 flex justify-between items-center gap-3 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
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

        {/* Bottom Email Only Subscribe Box */}
        <EmailSubscribeBox pageContext="Forex Card Compare" />
      </div>

      {/* Bottom Back to Home */}
      <PageBottomBack onNavigate={onNavigate} />
    </div>
  );
};
