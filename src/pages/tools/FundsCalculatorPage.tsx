import React, { useState, useEffect } from 'react';
import { Wallet, Globe, ShieldCheck, AlertTriangle, ArrowLeft, RefreshCw, CheckCircle2, ExternalLink, Info } from 'lucide-react';
import { getCurrencyRateDetails, CurrencyRateDetails } from '../../utils/countryLiveUtils';
import { SUPPORTED_LANGUAGES_10, SupportedLangCode } from '../../i18n/config';
import { getUIString } from '../../utils/autoLanguage';

interface FundsCalculatorPageProps {
  onNavigate: (path: string) => void;
}

export const FundsCalculatorPage: React.FC<FundsCalculatorPageProps> = ({ onNavigate }) => {
  const [destination, setDestination] = useState('US');
  const [durationDays, setDurationDays] = useState<number>(14);
  const [accommodationType, setAccommodationType] = useState<'hotel' | 'host' | 'unaccommodated'>('hotel');
  const [adults, setAdults] = useState<number>(1);
  const [minors, setMinors] = useState<number>(0);
  const [userDailyEstimateUSD, setUserDailyEstimateUSD] = useState<number>(150);
  const [userAvailableFundsUSD, setUserAvailableFundsUSD] = useState<number>(3500);
  const [targetCurrency, setTargetCurrency] = useState('USD');
  const [currencyDetails, setCurrencyDetails] = useState<CurrencyRateDetails | null>(null);
  const [loadingCurrency, setLoadingCurrency] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    setLoadingCurrency(true);
    getCurrencyRateDetails(targetCurrency, 'USD').then((details) => {
      if (isMounted) {
        setCurrencyDetails(details);
        setLoadingCurrency(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [targetCurrency]);

  // Official Financial Assessment Framework (Honest Statutory Policy — No Fabricated Daily Minimums)
  const getOfficialFundsFramework = (dest: string) => {
    if (dest === 'US') {
      return {
        hasStatutoryFixedMinimum: false,
        isDocumentedFramework: true,
        policySummary:
          'The U.S. Department of State does NOT publish a fixed statutory daily dollar minimum for B1/B2 visitor visas. Consular officers evaluate whether an applicant has sufficient funds to cover their specific trip without unauthorized employment.',
        statementGuidance: 'Bring recent bank statements, income proof, and tax records consistent with your stated trip plan.',
        acceptableInstruments: ['Personal Checking / Savings Accounts', 'Verifiable Salary / Tax Records', 'Documented Sponsor Financial Support (if applicable)'],
        sourceTitle: 'U.S. Department of State - Visitor Visa Overview',
        sourceUrl: 'https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html',
        authority: 'U.S. Department of State (Bureau of Consular Affairs)',
        statute: 'INA § 214(b) & 9 FAM 402.2'
      };
    } else if (dest === 'GB') {
      return {
        hasStatutoryFixedMinimum: false,
        isDocumentedFramework: true,
        policySummary:
          'UK Visas and Immigration (UKVI) does NOT publish a fixed statutory daily amount for Standard Visitor visas. Caseworkers assess whether your genuine available funds reasonably cover your stated trip costs, accommodation, and return travel.',
        statementGuidance: 'Provide verifiable personal bank statements and regular income records matching your declared budget.',
        acceptableInstruments: ['Personal Bank / Building Society Statements', 'Payslips & Employment Verification', 'Sponsor Financial Evidence (if sponsored)'],
        sourceTitle: 'GOV.UK - Visitor Supporting Documents Guide',
        sourceUrl: 'https://www.gov.uk/government/publications/visitor-visa-guide-to-supporting-documents/guide-to-supporting-documents-visiting-the-uk',
        authority: 'UK Visas and Immigration (UKVI)',
        statute: 'Immigration Rules Appendix V (V 4.2 – V 4.3)'
      };
    }
    return {
      hasStatutoryFixedMinimum: false,
      isDocumentedFramework: false,
      policySummary:
        'Official financial proof guidelines for this destination are awaiting independent source verification. Do not rely on assumed daily rates—verify directly on the official government portal.',
      statementGuidance: 'Check the destination embassy or immigration authority portal for required statement windows and proof of funds.',
      acceptableInstruments: [],
      sourceTitle: 'Official Consular Portal',
      sourceUrl: '#',
      authority: 'Sovereign Consular Authority',
      statute: 'Pending Official Verification'
    };
  };

  const fundsFramework = getOfficialFundsFramework(destination);

  const rate = currencyDetails && currencyDetails.status !== 'UNAVAILABLE' ? currencyDetails.rate : null;
  const formatConvertedUSD = (amountUSD: number): string => {
    if (loadingCurrency) return 'Converting...';
    if (rate === null) return 'Rate unavailable (USD only)';
    return `${targetCurrency} ${(amountUSD * rate).toFixed(2)}`;
  };

  // Strictly user-entered self-planning estimate (never presented as a statutory requirement)
  const personalTripBudgetUSD = Math.round(userDailyEstimateUSD * durationDays * (adults + minors * 0.5));
  const personalBufferUSD = Math.round(personalTripBudgetUSD * 1.25);
  const meetsPersonalBudget = userAvailableFundsUSD >= personalTripBudgetUSD;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Header */}
      <div className="bg-[#0B3D91] text-white py-8 px-4 sm:px-6 lg:px-8 shadow-md">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <button
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white text-xs sm:text-sm font-medium mb-3 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to VisaApply.org Home</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
                <Wallet className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight">Proof of Funds &amp; Personal Trip Budget Planner</h1>
                <p className="text-xs sm:text-sm text-blue-200">
                  Honest statutory policy guidance paired with a user-defined personal travel budget estimator.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-blue-900/60 border border-blue-400/30 rounded-lg p-3 text-xs text-blue-100 max-w-xs">
            <span className="font-bold text-amber-300 block mb-0.5">Strict Evidence Standard</span>
            We never invent fixed statutory daily dollar minimums where governments evaluate funds case-by-case.
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Globe className="w-5 h-5 text-[#0B3D91]" />
                <span>Personal Trip Budget Parameters</span>
              </h2>

              {/* Destination */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Destination Country
                </label>
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                >
                  <option value="US">🇺🇸 United States (B1/B2 — Case-by-Case Assessment)</option>
                  <option value="GB">🇬🇧 United Kingdom (Standard Visitor — Case-by-Case)</option>
                  <option value="CA">🇨🇦 Canada (Awaiting Verification)</option>
                  <option value="FR">🇫🇷 France / Schengen (Awaiting Verification)</option>
                </select>
              </div>

              {/* Duration of Stay */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Duration of Stay (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={durationDays}
                  onChange={(e) => setDurationDays(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>

              {/* Accommodation Type */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Accommodation Arrangement
                </label>
                <select
                  value={accommodationType}
                  onChange={(e) => setAccommodationType(e.target.value as 'hotel' | 'host' | 'unaccommodated')}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                >
                  <option value="hotel">Commercial Lodging / Hotel</option>
                  <option value="host">Private Host / Sponsored Visitor</option>
                  <option value="unaccommodated">Flexible / Unbooked</option>
                </select>
              </div>

              {/* Travelers */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Adult Travelers
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={adults}
                    onChange={(e) => setAdults(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Minor Dependents
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minors}
                    onChange={(e) => setMinors(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800"
                  />
                </div>
              </div>

              {/* User-defined Daily Spend */}
              <div className="pt-3 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Your Estimated Daily Spend per Adult (USD — User Input)
                </label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  value={userDailyEstimateUSD}
                  onChange={(e) => setUserDailyEstimateUSD(Math.max(10, parseFloat(e.target.value) || 10))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Non-official self-planning input (adjust to match your own lodging, meals, and local transit costs).
                </p>
              </div>

              {/* User Available Funds */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Your Available Liquid Funds (USD Equivalent)
                </label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={userAvailableFundsUSD}
                  onChange={(e) => setUserAvailableFundsUSD(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>

              {/* Currency */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Display Converted Currency (Indicative)
                </label>
                <select
                  value={targetCurrency}
                  onChange={(e) => setTargetCurrency(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-800"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="CAD">CAD ($)</option>
                  <option value="INR">INR (₹)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7 space-y-6">
            {!fundsFramework.isDocumentedFramework ? (
              <div className="bg-amber-50 border-l-4 border-amber-500 rounded-xl p-5 shadow-sm space-y-2">
                <div className="flex items-center gap-2 text-amber-800 font-bold">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                  <span>FINANCIAL POLICY AWAITING OFFICIAL VERIFICATION</span>
                </div>
                <p className="text-xs text-amber-700 leading-relaxed">
                  {fundsFramework.policySummary}
                </p>
                <div className="pt-3">
                  <span className="text-xs font-bold text-slate-800 block mb-1">Your Entered Available Funds (User Input):</span>
                  <div className="text-lg font-bold text-slate-900 bg-white p-3 rounded-lg border border-amber-200">
                    USD {userAvailableFundsUSD.toFixed(2)} ({formatConvertedUSD(userAvailableFundsUSD)})
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-blue-900 to-[#0B3D91] text-white p-6 sm:p-8">
                  <span className="text-[11px] font-black uppercase tracking-widest text-amber-300 bg-white/10 px-2.5 py-1 rounded-md border border-white/20 inline-block mb-3">
                    No Fixed Statutory Daily Minimum • User Budget Estimate Only
                  </span>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
                    <div>
                      <span className="text-xs text-blue-200 block">Your Self-Estimated Trip Budget ({durationDays} Days)</span>
                      <div className="text-3xl sm:text-4xl font-black text-white mt-1">
                        USD {personalTripBudgetUSD.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-left sm:text-right bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/15">
                      <span className="text-[11px] text-blue-200 block">Indicative Conversion ({targetCurrency})</span>
                      <div className="text-xl sm:text-2xl font-bold text-amber-300 mt-0.5">
                        {formatConvertedUSD(personalTripBudgetUSD)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Results breakdown */}
                <div className="p-6 space-y-6 text-xs">
                  {/* Statutory Honesty Notice */}
                  <div className="p-4 rounded-xl border bg-amber-50 border-amber-200 text-amber-950 flex items-start gap-3">
                    <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-sm">Official Policy: Case-by-Case Sufficiency (No Fixed Daily Rate)</span>
                      <p className="text-[11px] leading-relaxed mt-1">{fundsFramework.policySummary}</p>
                    </div>
                  </div>

                  {/* Personal Budget Comparison Banner */}
                  <div className={`p-4 rounded-xl border flex items-center gap-3 ${meetsPersonalBudget ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                    {meetsPersonalBudget ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />
                    )}
                    <div>
                      <span className="font-bold block text-sm">
                        {meetsPersonalBudget ? 'Available Funds Cover Your Personal Estimate' : 'Available Funds Below Your Personal Estimate'}
                      </span>
                      <p className="text-[11px] opacity-90 mt-0.5">
                        Your entered liquid funds (USD {userAvailableFundsUSD.toFixed(2)}) compared against your personal non-official budget estimate (USD {personalTripBudgetUSD.toFixed(2)}). This is a self-planning comparison only and does not guarantee visa approval.
                      </p>
                    </div>
                  </div>

                  {/* Tiers Breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                      <span className="font-bold text-slate-700 uppercase tracking-wider block text-[11px]">A. User-Defined Trip Budget (Non-Official)</span>
                      <div className="text-lg font-black text-slate-900">USD {personalTripBudgetUSD.toFixed(2)}</div>
                      <p className="text-[11px] text-slate-600">Based on your entered USD {userDailyEstimateUSD}/day × {durationDays} days (minors weighted at 50%).</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                      <span className="font-bold text-slate-700 uppercase tracking-wider block text-[11px]">B. Optional +25% Contingency Buffer</span>
                      <div className="text-lg font-black text-blue-900">USD {personalBufferUSD.toFixed(2)}</div>
                      <p className="text-[11px] text-slate-600">Optional personal safety margin for flights, currency swings, or unexpected travel costs.</p>
                    </div>
                  </div>

                  {/* Evidence Guidance */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <span className="font-bold text-slate-800 block">Typical Financial Evidence &amp; Documentation Guidance</span>
                    <p className="text-slate-700 leading-relaxed">{fundsFramework.statementGuidance}</p>
                    <div>
                      <strong className="text-slate-900 block mb-1">Commonly Accepted Supporting Documents:</strong>
                      <ul className="list-disc list-inside text-slate-700 space-y-0.5">
                        {fundsFramework.acceptableInstruments.map((inst, idx) => (
                          <li key={idx}>{inst}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Official Evidence & Disclaimers */}
                  <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 space-y-3 text-blue-900">
                    <div className="flex items-center gap-2 font-bold text-blue-950">
                      <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
                      <span>Official Policy Reference &amp; FX Status</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-blue-900/80">
                      <div><strong className="text-blue-950">Issuing Authority:</strong> {fundsFramework.authority}</div>
                      <div><strong className="text-blue-950">Reference Basis:</strong> {fundsFramework.statute}</div>
                      <div><strong className="text-blue-950">Exchange Rate Status:</strong> {currencyDetails?.status || 'UNAVAILABLE'}</div>
                    </div>
                    {fundsFramework.sourceUrl !== '#' && (
                      <div className="pt-2 border-t border-blue-200/60 flex items-center justify-between">
                        <span className="text-[11px] italic text-blue-800">{fundsFramework.sourceTitle}</span>
                        <a
                          href={fundsFramework.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-blue-700 hover:text-blue-900 underline"
                        >
                          <span>Official Portal</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                    <p className="text-[10px] text-slate-500 italic mt-2">
                      {currencyDetails?.disclaimer || 'Indicative conversion only when live or reference FX data is available.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
