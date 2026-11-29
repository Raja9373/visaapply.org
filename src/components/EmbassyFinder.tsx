import React, { useState, useEffect } from 'react';
import {
  getEmbassyInfo,
  getMissionTypeLabel,
  isVerifiedHttpsMapUrl,
  isRealPhoneContact,
  isRealEmailContact,
} from '../data/embassyAddresses';
import { getCountryMeta } from '../data/countryMetaData';
import { NAME_MAP_249 } from '../data/countryLightRegistry';

interface EmbassyFinderProps {
  countryCode: string;
  countryName: string;
  fromCode?: string;
  onNavigate?: (path: string) => void;
}

export const EmbassyFinder: React.FC<EmbassyFinderProps> = ({
  countryCode,
  countryName,
  fromCode = 'IN',
  onNavigate,
}) => {
  const [selectedCityIdx, setSelectedCityIdx] = useState<number>(0);
  const [showFullQA, setShowFullQA] = useState<boolean>(false);

  const codeUpper = (countryCode || 'US').toUpperCase();
  const fromUpper = (fromCode || 'IN').toUpperCase();
  const fromName = NAME_MAP_249[fromUpper.toLowerCase()] || fromUpper;
  const fromMeta = getCountryMeta(fromUpper.toLowerCase());
  const embassy = getEmbassyInfo(codeUpper, fromUpper);
  const meta = getCountryMeta(countryCode);

  useEffect(() => {
    setSelectedCityIdx(0);
  }, [codeUpper, fromUpper]);

  const missions =
    embassy.inIndia && embassy.inIndia.length > 0
      ? embassy.inIndia
      : [
          {
            city: `${countryName} Diplomatic Mission (${fromName})`,
            officeType: 'EMBASSY' as const,
            address: 'Please verify on the official embassy website.',
            phone: 'Please verify on the official embassy website.',
            timings: 'Please verify on the official embassy website.',
            verificationStatus: 'UNVERIFIED' as const,
            lastVerifiedDate: null,
          },
        ];

  const activeMission = missions[selectedCityIdx] || missions[0];
  const isMissionVerified = activeMission.verificationStatus !== 'UNVERIFIED';
  const verifiedMapUrl =
    isMissionVerified && isVerifiedHttpsMapUrl(activeMission.map) ? activeMission.map : undefined;
  const officialUrl =
    embassy.officialSourceUrl && /^https?:\/\//i.test(embassy.officialSourceUrl)
      ? embassy.officialSourceUrl
      : embassy.officialWebsite && /^https?:\/\//i.test(embassy.officialWebsite)
        ? embassy.officialWebsite
        : undefined;
  const isUsDest = codeUpper === 'US';

  const fullQuestions = [
    {
      q: `1. Why do you want to visit ${countryName} at this time?`,
      a: `State your exact travel purpose clearly (e.g., visiting ${meta.capital} during ${meta.bestTime}, attending business meetings, or visiting family) consistent with your application form.`,
    },
    {
      q: `2. How long will you stay in ${countryName} and when will you return?`,
      a: isUsDest
        ? `Explain your planned arrival and departure dates clearly. Note: The U.S. Department of State advises applicants NOT to purchase non-refundable flights or hotel bookings before a visa is issued.`
        : `Specify your planned arrival and departure dates consistent with your leave approval and itinerary (use refundable bookings only if requested by the destination embassy).`,
    },
    {
      q: `3. Who is funding your trip and how will you cover expenses?`,
      a: isUsDest
        ? `Be prepared to explain your occupation, annual income, and trip funding clearly. Bring supporting financial/employment records in case the officer requests verification under INA § 214(b).`
        : `Show how your trip costs in ${meta.currency} will be covered (personal savings, salary income, or sponsor support) and bring any financial statements requested on the destination checklist.`,
    },
    {
      q: `4. What strong ties to ${fromName} show you will return after your trip?`,
      a: `Highlight ongoing employment or business activity in ${fromName}, approved leave (if applicable), immediate family obligations, and residential/economic ties.`,
    },
    {
      q: `5. Have you traveled internationally before?`,
      a: `Describe any previous international travel honestly and note that you complied with authorized stay limits on prior trips.`,
    },
    {
      q: `6. Where will you stay in ${countryName}?`,
      a: isUsDest
        ? `Provide the city and intended hotel name or U.S. host contact address you listed on your DS-160 (a prepaid non-refundable hotel voucher is not required for B1/B2 interviews).`
        : `Provide your planned accommodation details (hotel reservation or host invitation/address) matching your travel dates where required by the official checklist.`,
    },
  ];

  return (
    <div className="bg-white border border-[#e2e8f0] rounded-2xl p-4 sm:p-5 mb-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-extrabold text-base text-slate-900">
            🏛 Diplomatic Missions &amp; Application Centers ({fromName} → {countryName})
          </h3>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase border ${
              embassy.verificationStatus === 'VERIFIED'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : embassy.verificationStatus === 'PARTIAL_UNVERIFIED_BRANCHES'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {embassy.verificationStatus === 'VERIFIED'
              ? `Verified Mission Data (${embassy.lastVerifiedDate})`
              : embassy.verificationStatus === 'PARTIAL_UNVERIFIED_BRANCHES'
                ? `Primary Missions Verified (${embassy.lastVerifiedDate})`
                : 'Unverified — Confirm Officially'}
          </span>
        </div>

        {missions.length > 1 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {missions.map((m, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedCityIdx(idx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  selectedCityIdx === idx
                    ? 'bg-[#0f172a] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {m.city.split(' ')[0]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Left Box: Mission Location, Office Type & VAC Authorization */}
        <div className="bg-[#f8fafc] p-3.5 rounded-xl border border-[#e2e8f0] flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="font-bold text-[13px] text-slate-900">
                📍 {activeMission.city}
              </div>
              <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0B3D91] border border-blue-200 text-[10px] font-bold uppercase">
                {getMissionTypeLabel(activeMission.officeType)}
              </span>
            </div>

            <div className="text-xs text-[#475569] mt-2 leading-relaxed space-y-1">
              <div>
                <b>Address:</b> {activeMission.address}
              </div>
              <div>
                <b>Phone:</b>{' '}
                {isRealPhoneContact(activeMission.phone)
                  ? activeMission.phone
                  : 'Please verify on the official embassy website.'}
              </div>
              {isRealEmailContact(activeMission.email) && (
                <div>
                  <b>Email:</b> {activeMission.email}
                </div>
              )}
              <div>
                <b>Hours:</b> {activeMission.timings || 'Please verify on the official embassy website.'}
              </div>
              {activeMission.jurisdiction && (
                <div>
                  <b>Jurisdiction / Scope:</b> {activeMission.jurisdiction}
                </div>
              )}
              <div>
                <b>VAC / Third-Party Intake:</b>{' '}
                {embassy.vfs || 'Please verify on the official embassy website.'}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {verifiedMapUrl && (
              <a
                href={verifiedMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-[#0f172a] hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg text-[11px] font-bold no-underline transition-colors"
              >
                View Verified Location on Map →
              </a>
            )}
            {officialUrl && (
              <a
                href={officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-white hover:bg-slate-100 text-[#0B3D91] border border-blue-200 px-3 py-1.5 rounded-lg text-[11px] font-bold no-underline transition-colors"
              >
                Official Government Source ↗
              </a>
            )}
          </div>
        </div>

        {/* Right Box: Interview Prep */}
        <div className="bg-[#fffbeb] p-3.5 rounded-xl border border-[#fde68a] flex flex-col justify-between">
          <div>
            <div className="font-bold text-[13px] text-amber-950">
              🎤 Interview Prep - {countryName}
            </div>
            <div className="text-xs text-[#78350f] mt-1.5 leading-relaxed">
              • Why do you want to visit {countryName}?
              <br />
              • How long will you stay in {meta.capital}?
              <br />
              • Who will fund your trip?
              <br />
              • Ties to {fromName} (job, family, property)?
              <br />
              • Prior international travel history?
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowFullQA((prev) => !prev)}
              className="bg-[#b45309] hover:bg-amber-800 text-white px-3 py-1.5 rounded-lg text-[11px] font-bold border-none cursor-pointer transition-colors"
            >
              {showFullQA ? 'Hide Quick Q&A ▲' : 'Get Full Q&A →'}
            </button>
            <button
              type="button"
              onClick={() => {
                const target = `/interview-prep/${countryCode.toLowerCase()}`;
                if (onNavigate) onNavigate(target);
                else window.location.href = target;
              }}
              className="bg-[#0f172a] hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg text-[11px] font-bold border-none cursor-pointer transition-colors"
            >
              🎤 20 Questions + Mock Bot →
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Full Consular Interview Q&A */}
      {showFullQA && (
        <div className="mt-3 pt-3 border-t border-amber-200 bg-amber-50/60 rounded-xl p-3.5 space-y-2.5 text-xs">
          <div className="font-extrabold text-amber-950 text-sm">
            🎯 Sample Consular Interview Questions &amp; Preparation Guide for {countryName}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {fullQuestions.map((item, i) => (
              <div key={i} className="bg-white p-3 rounded-lg border border-amber-200">
                <div className="font-bold text-slate-900">{item.q}</div>
                <div className="text-slate-600 mt-1 leading-relaxed">{item.a}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
