import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Info,
  HeartPulse,
  Award
} from 'lucide-react';
import { EmailSubscribeBox } from '../components/EmailSubscribeBox';
import { PageBackBar, PageBottomBack } from '../components/PageBackBar';
import { AffiliateDisclosureBanner } from '../components/AffiliateDisclosureBanner';

interface TravelInsuranceComparePageProps {
  onNavigate?: (path: string) => void;
}

export const TravelInsuranceComparePage: React.FC<TravelInsuranceComparePageProps> = ({
  onNavigate = (p) => {
    window.history.pushState({}, '', p);
    window.scrollTo(0, 0);
  }
}) => {
  const [selectedCountry, setSelectedCountry] = useState<string>('Schengen (All 29 Countries)');
  const [tripDays, setTripDays] = useState<string>('15');
  const [travelerAge, setTravelerAge] = useState<string>('18-35');
  const [coverageAmount, setCoverageAmount] = useState<string>('€30,000 / $50,000 (Schengen Mandatory)');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const plans = useMemo(() => {
    return [
      {
        provider: 'Tata AIG',
        planName: 'Travel Guard Series (Verify Schengen Compliance)',
        tag: 'IRDAI-Registered Insurer',
        priceLabel: 'Check live quote on insurer site',
        priceNote: `Depends on age (${travelerAge}), ${tripDays} days & policy wording`,
        coverage: coverageAmount,
        claimRatio: 'Verify latest IRDAI annual report',
        deductible: 'Check plan schedule for deductible terms',
        features: [
          'Verify current Schengen / embassy acceptance list before purchase',
          'Check medical evacuation, repatriation & hospitalization sub-limits',
          'Review cancellation & visa-refusal refund terms in policy wording'
        ],
        partnerUrl: 'https://www.tataaig.com/travel-insurance'
      },
      {
        provider: 'HDFC Ergo',
        planName: 'International Travel Insurance Series',
        tag: 'IRDAI-Registered Insurer',
        priceLabel: 'Check live quote on insurer site',
        priceNote: `Depends on age (${travelerAge}), ${tripDays} days & policy wording`,
        coverage: coverageAmount,
        claimRatio: 'Verify latest IRDAI annual report',
        deductible: 'Check plan schedule for deductible terms',
        features: [
          'Verify Regulation (EC) No 810/2009 (€30,000) compliance on certificate',
          'Check global cashless hospital network & emergency helpline coverage',
          'Confirm repatriation & trip delay terms directly on insurer portal'
        ],
        partnerUrl: 'https://www.hdfcergo.com/travel-insurance'
      },
      {
        provider: 'Niva Bupa',
        planName: 'TravelAssure Series',
        tag: 'IRDAI-Registered Insurer',
        priceLabel: 'Check live quote on insurer site',
        priceNote: `Depends on age (${travelerAge}), ${tripDays} days & policy wording`,
        coverage: coverageAmount,
        claimRatio: 'Verify latest IRDAI annual report',
        deductible: 'Check plan schedule for deductible terms',
        features: [
          'Review pre-existing emergency coverage conditions carefully',
          'Confirm worldwide emergency medical & repatriation coverage limits',
          'Check refund eligibility prior to policy start date if visa is refused'
        ],
        partnerUrl: 'https://www.nivabupa.com/travel-insurance'
      }
    ];
  }, [tripDays, travelerAge, coverageAmount]);

  const faqs = [
    {
      q: 'Is travel medical insurance mandatory for a Schengen Visa application?',
      a: 'Yes! Under Article 15 of the EU Schengen Visa Code (Regulation EC No 810/2009), travel medical insurance with a minimum coverage of €30,000 (approximately $35,000–$50,000 USD) is 100% mandatory. Your policy must be valid across all 29 Schengen member states and cover emergency medical care, hospital treatment, and medical repatriation.'
    },
    {
      q: 'Are Tata AIG, HDFC Ergo, and Niva Bupa accepted by VFS Global and Schengen Embassies?',
      a: 'Tata AIG, HDFC Ergo, and Niva Bupa are IRDAI-registered Indian insurers offering Schengen-compliant plans (minimum €30,000 emergency medical & repatriation coverage). Because consulate-accepted insurer lists can change, verify your chosen insurer directly on the destination embassy or VAC portal before purchasing.'
    },
    {
      q: 'Is travel medical insurance mandatory for USA, UK, and Canada visitor visas?',
      a: 'No. Travel medical insurance is NOT statutorily mandatory for U.S. B1/B2, UK Standard Visitor, or Canadian TRV applications, though holding emergency health coverage during travel is strongly recommended. It is statutorily mandatory for Schengen Type C visas and select other visa categories (such as certain student or long-stay permits).'
    },
    {
      q: 'What is the 15-day grace period rule for Schengen travel insurance?',
      a: 'Under Schengen practice, consulates commonly add a 15-day period of grace when issuing short-stay single-entry visa validity; your insurance policy must cover at least your exact intended dates of stay across all Schengen states (verify specific consulate instructions).'
    },
    {
      q: 'Can I cancel or get a refund on my travel insurance if my visa is rejected?',
      a: 'Many insurers allow policy cancellation before the policy start date subject to an administrative deduction and insurer-specific terms. Always read the exact cancellation clause on the insurer portal before purchasing.'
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
      <PageBackBar onNavigate={onNavigate} pageName="Travel Insurance Compare" />

      {/* Blue Hero Header */}
      <div className="bg-gradient-to-r from-[#0B2A5B] via-[#0B3D91] to-[#082247] text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-6xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 px-4 py-1.5 rounded-full text-xs font-black text-emerald-300 border border-emerald-400/40">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>100% FREE COMPARE • SCHENGEN €30,000 &amp; TRAVEL MEDICAL GUIDE</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Travel Insurance Compare - Best Insurance for Your Visa
          </h1>
          <p className="text-sm sm:text-lg text-blue-100 max-w-3xl mx-auto leading-relaxed">
            Compare visa travel insurance providers such as Tata AIG, HDFC Ergo, and Niva Bupa against the statutory €30,000 Schengen medical requirement. Live premiums are not fetched here — verify current quotes directly on each insurer&apos;s website.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-8">
        <AffiliateDisclosureBanner
          partnerContext="travel medical insurance providers"
          className="shadow-sm"
        />
        {/* Filter Tool Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-md border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                100% FREE Compare
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                Customize Your Trip Details to Compare Plans
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Country */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                1. Destination Country
              </label>
              <select
                aria-label="Destination Country"
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91] cursor-pointer"
              >
                <option value="Schengen (All 29 Countries)">🇪🇺 Schengen (All 29 Countries)</option>
                <option value="USA & Canada">🇺🇸 USA &amp; Canada</option>
                <option value="United Kingdom (UK)">🇬🇧 United Kingdom (UK)</option>
                <option value="UAE (Dubai) & Middle East">🇦🇪 UAE (Dubai) &amp; Middle East</option>
                <option value="Thailand, Singapore & Asia">🇹🇭 Thailand, Singapore &amp; Asia</option>
                <option value="Worldwide (Multi-Country)">🌍 Worldwide (Multi-Country)</option>
              </select>
            </div>

            {/* Trip Days */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                2. Trip Days
              </label>
              <select
                aria-label="Trip Days"
                value={tripDays}
                onChange={(e) => setTripDays(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91] cursor-pointer"
              >
                <option value="7">7 Days</option>
                <option value="15">15 Days (Standard)</option>
                <option value="30">30 Days</option>
                <option value="60">60 Days</option>
              </select>
            </div>

            {/* Traveler Age */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                3. Traveler Age
              </label>
              <select
                aria-label="Traveler Age"
                value={travelerAge}
                onChange={(e) => setTravelerAge(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91] cursor-pointer"
              >
                <option value="18-35">18 – 35 Years</option>
                <option value="36-50">36 – 50 Years</option>
                <option value="51-65">51 – 65 Years</option>
                <option value="66+">66+ Years (Senior Citizen)</option>
              </select>
            </div>

            {/* Coverage */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                4. Coverage Amount
              </label>
              <select
                aria-label="Coverage Amount"
                value={coverageAmount}
                onChange={(e) => setCoverageAmount(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91] cursor-pointer"
              >
                <option value="€30,000 / $50,000 (Schengen Mandatory)">€30,000 / $50,000 (Schengen Mandatory)</option>
                <option value="$100,000 (Recommended for UK / Europe)">$100,000 (Recommended UK / Europe)</option>
                <option value="$250,000 (Recommended for USA / Canada)">$250,000 (Recommended USA / Canada)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Comparison Table Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Top 3 Visa Travel Insurance Companies ({selectedCountry} • {tripDays} Days)
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Mandatory for Schengen Type C (€30,000 EU Visa Code Art. 15); optional/recommended for USA &amp; UK. Verify current embassy/VAC insurer acceptance and policy terms directly on the insurer website.
              </p>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full self-start sm:self-center">
              100% FREE Compare
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-4 font-extrabold">Insurance Company</th>
                  <th className="py-3.5 px-4 font-extrabold">Current Quote ({tripDays} Days)</th>
                  <th className="py-3.5 px-4 font-extrabold">Target Coverage</th>
                  <th className="py-3.5 px-4 font-extrabold">Claim Data</th>
                  <th className="py-3.5 px-4 font-extrabold">Checklist Verification Points</th>
                  <th className="py-3.5 px-4 font-extrabold text-right">Insurer Website</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                {plans.map((p, idx) => (
                  <tr key={idx} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-5 px-4">
                      <div className="space-y-1">
                        <span className="inline-block text-[10px] font-black uppercase bg-blue-100 text-[#0B3D91] px-2 py-0.5 rounded-full">
                          {p.tag}
                        </span>
                        <div className="text-base font-black text-slate-900">{p.provider}</div>
                        <div className="text-xs text-slate-500 font-semibold">{p.planName}</div>
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="text-sm font-black text-emerald-700">
                        {p.priceLabel}
                      </div>
                      <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                        {p.priceNote}
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="font-black text-slate-900">{p.coverage}</div>
                      <div className="text-[11px] text-slate-600 font-semibold">{p.deductible}</div>
                    </td>
                    <td className="py-5 px-4">
                      <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-800 font-bold text-xs px-2.5 py-1 rounded-full">
                        <Award className="w-3.5 h-3.5 text-slate-600" />
                        <span>{p.claimRatio}</span>
                      </span>
                    </td>
                    <td className="py-5 px-4 max-w-xs">
                      <ul className="space-y-1 text-xs text-slate-700">
                        {p.features.map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-5 px-4 text-right">
                      <a
                        href={p.partnerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#0B3D91] hover:bg-[#0B2A5B] text-white font-black text-xs rounded-xl shadow-xs transition-all whitespace-nowrap"
                      >
                        <span>Check Quote on Insurer Site →</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Why Insurance is Mandatory for Schengen Box */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border-2 border-blue-200 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-[#0B3D91] flex items-center justify-center shrink-0">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#0B3D91]">
                Official EU Visa Code Article 15
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Why Insurance is Mandatory for Schengen?
              </h2>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            Under <strong>Regulation (EC) No 810/2009 (Article 15 of the Schengen Visa Code)</strong>, every applicant applying for a Short-Stay Schengen Visa (Type C) must enclose a valid Travel Medical Insurance certificate with their VFS Global application file. Without compliant insurance, your visa application is automatically inadmissible.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {[
              {
                title: 'Minimum €30,000 Cover',
                desc: 'Must cover at least €30,000 (approx. $35,000–$50,000 USD) in emergency medical & hospital bills.'
              },
              {
                title: 'Valid in All 29 States',
                desc: 'Policy certificate must state validity across "Schengen Area" or "Worldwide", not just a single country.'
              },
              {
                title: 'Medical Repatriation',
                desc: 'Must explicitly include emergency medical evacuation and repatriation of mortal remains.'
              },
              {
                title: '$0 Deductible Preferred',
                desc: 'Consulates strongly prefer Zero-Deductible ($0 co-pay) policies so travelers face zero out-of-pocket burden.'
              }
            ].map((item, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-1">
                <div className="font-black text-xs sm:text-sm text-[#0B3D91]">{item.title}</div>
                <p className="text-xs text-slate-700 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <HelpCircle className="w-6 h-6 text-[#0B2A5B]" />
            <h2 className="text-xl font-black text-slate-900">
              Frequently Asked Questions (Travel Insurance Compare)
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
        <EmailSubscribeBox pageContext="Travel Insurance Compare for Visa" />
      </div>

      {/* Bottom Back to Home */}
      <PageBottomBack onNavigate={onNavigate} />
    </div>
  );
};
