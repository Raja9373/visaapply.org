import React, { useState } from 'react';
import {
  ChevronRight,
  Mail,
  Check,
  Copy,
  CheckCircle2,
  Send
} from 'lucide-react';
import { NAME_MAP_249, FLAG_MAP_249, getLiveVisaCount } from '../data/countryLightRegistry';
import { getCountryMeta } from '../data/countryMetaData';
import {
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_ACTIVE_COUNTRY_SET,
  CANONICAL_UNINHABITED_TERRITORIES,
} from '../data/canonicalSsrCatalog';

function getDisplayName(code: string): string {
  if (!code) return '';
  const c = code.trim().toLowerCase();
  return NAME_MAP_249[c] || (c === 'uk' ? 'United Kingdom' : c === 'eu' ? 'Schengen Area' : code.toUpperCase());
}

function getFlag(code: string): string {
  if (!code) return '🌍';
  const c = code.trim().toLowerCase();
  return FLAG_MAP_249[c] || (c === 'uk' ? '🇬🇧' : c === 'eu' ? '🇪🇺' : '🌍');
}

// ----------------------------------------------------
// Contact Page View Component
// ----------------------------------------------------
export function ContactView({ navigate }: { navigate: (path: string) => void }) {
  const [copied, setCopied] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('contact@visaapply.org');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mailtoUrl = `mailto:contact@visaapply.org?subject=Inquiry from ${encodeURIComponent(name)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;
    window.location.href = mailtoUrl;
    setFormSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-600 mb-6 font-medium">
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              navigate('/');
            }
          }}
          className="text-[#0B3D91] font-semibold hover:underline"
        >
          Home
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        <span className="text-slate-900 font-bold">Contact Us</span>
      </nav>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 sm:p-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="w-14 h-14 bg-blue-100 text-[#0B3D91] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Mail className="w-7 h-7" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Contact VisaApply.org</h1>
          <p className="text-sm text-slate-600 mt-2">
            We reply within 24 hours. For visa queries, editorial corrections, partnerships, or advertising.
          </p>
        </div>

        {/* Email Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-10 text-center max-w-lg mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">Official Email Address</span>
            <a href="mailto:contact@visaapply.org" className="block text-xl sm:text-2xl font-bold text-[#0B3D91] hover:underline mt-0.5">
              contact@visaapply.org
            </a>
          </div>
          <button
            onClick={handleCopyEmail}
            className="px-4 py-2.5 bg-white border border-blue-300 text-[#0B3D91] font-semibold rounded-xl text-xs hover:bg-blue-100 transition-colors flex items-center gap-2 shadow-sm shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy Email'}</span>
          </button>
        </div>

        {/* Contact Form */}
        <div className="max-w-xl mx-auto">
          {formSubmitted ? (
            <div role="status" className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" aria-hidden="true" />
              <h2 className="font-bold text-slate-900 text-lg">Thank you for reaching out!</h2>
              <p className="text-xs text-slate-600">Your email client has been opened to send your message to contact@visaapply.org. We reply within 24 hours.</p>
              <button
                type="button"
                onClick={() => setFormSubmitted(false)}
                className="mt-4 px-4 py-2 bg-emerald-600 text-white font-semibold rounded-xl text-xs hover:bg-emerald-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91]"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91]"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91]"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your visa question or inquiry here..."
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#0B3D91] text-white font-semibold rounded-xl text-sm hover:bg-[#09327a] transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91]"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Send Message to contact@visaapply.org</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// About Us, Editorial Policy & Free Backlink Widget Generator (/about)
// ----------------------------------------------------
export function AboutView({ navigate }: { navigate: (path: string) => void }) {
  const [selectedCode, setSelectedCode] = useState('us');
  const [copiedWidget, setCopiedWidget] = useState(false);

  const activeVerifiedCountrySet = CANONICAL_ACTIVE_COUNTRY_SET;
  const cleanCode = selectedCode.toLowerCase();
  const cName = getDisplayName(selectedCode);
  const cFlag = getFlag(selectedCode);
  const cMeta = getCountryMeta(selectedCode);
  const activePortal = CANONICAL_ACTIVE_COUNTRY_PORTALS[cleanCode];
  const isVerifiedCountry = activeVerifiedCountrySet.has(cleanCode);
  const isUninhabited = CANONICAL_UNINHABITED_TERRITORIES.has(cleanCode);
  const verificationBadgeLabel = isVerifiedCountry && activePortal
    ? `${activePortal.verifiedProgramCount} Verified ${activePortal.verifiedProgramCount === 1 ? 'Program' : 'Programs'} • ${activePortal.officialSourceCount} Official Sources`
    : isUninhabited
      ? 'Uninhabited Territory (Non-Applicable)'
      : 'Awaiting Primary Source Verification';

  const embedCode = `<!-- VisaApply.org Official Visa Reference Badge -->
<div style="font-family:system-ui,-apple-system,sans-serif;max-width:380px;border:1px solid #cbd5e1;border-radius:16px;padding:16px;background:#ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.05);">
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
    <span style="font-size:18px;font-weight:800;color:#0f172a;">${cFlag} ${cName} Immigration Reference</span>
    <span style="background:#dbeafe;color:#1e40af;font-size:11px;font-weight:700;padding:4px 8px;border-radius:999px;">${isVerifiedCountry ? 'Verified Active' : isUninhabited ? 'Uninhabited' : 'Pending Audit'}</span>
  </div>
  <div style="font-size:12px;color:#475569;line-height:1.6;margin-bottom:12px;">
    • <strong>Verification Status:</strong> ${verificationBadgeLabel}<br/>
    • <strong>Capital &amp; Currency:</strong> ${cMeta.capital} (${cMeta.currency})<br/>
    • <strong>Affiliation:</strong> Independent Portal (Not a Government Agency)
  </div>
  <a href="https://www.visaapply.org/immigration/${selectedCode}" target="_blank" rel="noopener" style="display:block;text-align:center;background:#0B3D91;color:#ffffff;text-decoration:none;font-size:12px;font-weight:700;padding:10px 14px;border-radius:10px;">
    Review ${cName} Official Government Portal Links on VisaApply.org →
  </a>
</div>`;

  const handleCopyWidget = () => {
    navigator.clipboard.writeText(embedCode);
    setCopiedWidget(true);
    setTimeout(() => setCopiedWidget(false), 2500);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-600 font-medium">
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              navigate('/');
            }
          }}
          className="text-[#0B3D91] font-semibold hover:underline"
        >
          Home
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        <span className="text-slate-900 font-bold">About Us, Editorial Policy &amp; Verification Transparency</span>
      </nav>

      {/* E-E-A-T Editorial & Mission Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 sm:p-12 space-y-6">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-[#0B3D91] border border-blue-200 px-3 py-1 rounded-full text-xs font-extrabold">
          <span>🏛️ Evidence-Based Global Immigration Verification</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          About VisaApply.org &amp; Our Editorial Verification Standards
        </h1>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          <strong>VisaApply.org</strong> is an independent global visa and immigration reference portal tracking all <strong>249 ISO-recognized countries and territories</strong> across 6 statutory immigration categories. We enforce a strict distinction between <strong>registry coverage</strong> and <strong>primary-source verification</strong>: only records verified directly against official sovereign HTTPS government portals are published as active guidance.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-5 bg-slate-50 rounded-xl border border-slate-200">
            <div className="text-2xl font-extrabold text-[#0B3D91]">242 Active / 249 ISO</div>
            <div className="text-xs font-bold text-slate-700 mt-1">Coverage vs. Verification Transparency</div>
            <p className="text-xs text-slate-600 mt-1">
              249 ISO countries &amp; territories tracked in registry: <strong>242 active verified countries</strong>, <strong>0 countries quarantined</strong>, and <strong>7 uninhabited territories</strong>.
            </p>
          </div>
          <div className="p-5 bg-slate-50 rounded-xl border border-slate-200">
            <div className="text-2xl font-extrabold text-emerald-700">1,396 Verified Programs</div>
            <div className="text-xs font-bold text-slate-700 mt-1">549 Official HTTPS Government Sources</div>
            <p className="text-xs text-slate-600 mt-1">
              <strong>1,396 verified statutory immigration programs across 242 active countries</strong> (expired historical schemes excluded from active recommendations) backed by 549 official government HTTPS URLs.
            </p>
          </div>
          <div className="p-5 bg-slate-50 rounded-xl border border-slate-200">
            <div className="text-2xl font-extrabold text-amber-700">8 Published Guides</div>
            <div className="text-xs font-bold text-slate-700 mt-1">55 Verified Bilateral Route Overrides</div>
            <p className="text-xs text-slate-600 mt-1">
              <strong>8 published editorial guides</strong> and <strong>55 verified bilateral route overrides</strong> (including <code>us-to-ae</code>, <code>us-to-in</code>, <code>ae-to-us</code>, <code>in-to-nl</code>) backed by official consular sources.
            </p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-700 leading-relaxed pt-4 border-t border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Our Editorial &amp; Primary-Source Verification Policy</h2>
          <p>
            Every active immigration program, bilateral route override, and published editorial guide in our canonical catalog is verified against primary sovereign government portals—such as USCIS and the US Department of State (<code>uscis.gov</code>, <code>travel.state.gov</code>), UK Visas and Immigration (<code>gov.uk</code>), Immigration, Refugees and Citizenship Canada (<code>canada.ca</code>), Australia Department of Home Affairs (<code>immi.homeaffairs.gov.au</code>), and official ministries of foreign affairs.
          </p>
          <p>
            Bilateral corridors and routes without a published override are explicitly labeled <code>AWAITING_VERIFICATION</code> so unverified or synthetic claims are never presented as confirmed legal guidance. We never publish fabricated visa approval percentages or guaranteed outcome claims.
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-extrabold text-slate-900 mb-2">Editorial Review Cadence &amp; Source Hierarchy</h3>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-700">
                  <th scope="col" className="py-2 pr-3 font-bold">Content Tier</th>
                  <th scope="col" className="py-2 pr-3 font-bold">Primary Evidence Standard</th>
                  <th scope="col" className="py-2 font-bold">Audit Cadence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600">
                <tr>
                  <td className="py-2 pr-3 font-semibold text-slate-800">242 Active Country Hubs &amp; 1,396 Programs</td>
                  <td className="py-2 pr-3">Sovereign HTTPS government domains &amp; statutory schedules (549 portals)</td>
                  <td className="py-2">Timestamped per-record review + automated source monitoring</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-semibold text-slate-800">55 Bilateral Route Overrides &amp; Top 20 Corridors</td>
                  <td className="py-2 pr-3">Destination embassy/MFA rules &amp; official consular fee tables</td>
                  <td className="py-2">Reviewed against official portal revisions &amp; fee updates</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-semibold text-slate-800">8 Editorial Visa Guides &amp; Tools</td>
                  <td className="py-2 pr-3">Cited statutory references + 100% browser-side calculations (no PII)</td>
                  <td className="py-2">Fact-checked with explicit source citations and last-verified dates</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            <strong>Non-Affiliation Notice:</strong> VisaApply.org is an independent informational publication and is <strong>not affiliated with any government agency, embassy, consulate, USCIS, IRCC, UKVI, or VFS Global</strong>. We do not issue visas, provide legal representation, or guarantee eligibility or visa approval. All official visa applications and fee payments must be submitted directly through official government portals. Corrections can be reported anytime via <a href="/contact" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) { e.preventDefault(); navigate('/contact'); } }} className="text-[#0B3D91] font-semibold hover:underline">contact@visaapply.org</a>.
          </p>
        </div>
      </div>

      {/* Free Embeddable Visa Widget / Backlink Generator */}
      <div id="backlink-widget" className="bg-gradient-to-br from-slate-900 to-[#0B3D91] text-white rounded-2xl shadow-xl p-8 sm:p-12 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full text-xs font-extrabold uppercase">
              🔗 Free Reference Badge &amp; Partner Widget Tool
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
              Embed Our Country Immigration Verification Badge on Your Website
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl">
              Select any destination country below to copy an HTML reference badge displaying its current canonical verification status and direct link to official government portal references.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start pt-2">
          {/* Left: Selector & Code */}
          <div className="space-y-4">
            <div>
              <label htmlFor="about-country-select" className="block text-xs font-bold uppercase tracking-wider text-blue-200 mb-2">
                1. Choose Destination Country (242 Active Verified / 249 Tracked ISO)
              </label>
              <select
                id="about-country-select"
                value={selectedCode}
                onChange={(e) => setSelectedCode(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 cursor-pointer"
              >
                {Object.keys(NAME_MAP_249).map((code) => (
                  <option key={code} value={code}>
                    {getFlag(code)} {getDisplayName(code)} ({activeVerifiedCountrySet.has(code.toLowerCase()) ? 'Verified Active' : 'Awaiting Verification'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="about-embed-code" className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  2. Copy HTML Embed Code
                </label>
                <button
                  type="button"
                  onClick={handleCopyWidget}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-lg text-xs cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {copiedWidget ? '✓ Copied HTML Code!' : '📋 Copy Embed Code'}
                </button>
              </div>
              <textarea
                id="about-embed-code"
                readOnly
                rows={7}
                value={embedCode}
                className="w-full p-3 rounded-xl bg-slate-950/90 border border-slate-700 text-emerald-300 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              />
            </div>
          </div>

          {/* Right: Live Preview */}
          <div className="bg-white/10 border border-white/15 rounded-2xl p-6 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-blue-200">
              Live Widget Preview
            </div>
            <div className="bg-white text-slate-900 rounded-2xl p-5 shadow-lg border border-slate-200 max-w-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-base font-extrabold text-slate-900">
                  {cFlag} {cName} Immigration Reference
                </span>
                <span className="bg-blue-100 text-[#0B3D91] text-xs font-extrabold px-2.5 py-0.5 rounded-full">
                  {isVerifiedCountry ? 'Verified Active' : 'Pending Audit'}
                </span>
              </div>
              <div className="text-xs text-slate-600 space-y-1 mb-4">
                <div>• <strong>Verification Status:</strong> {verificationBadgeLabel}</div>
                <div>• <strong>Capital &amp; Currency:</strong> {cMeta.capital} ({cMeta.currency})</div>
                <div>• <strong>Affiliation:</strong> Independent Portal (Not a Government Agency)</div>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/immigration/${selectedCode}`)}
                className="w-full py-2.5 px-4 bg-[#0B3D91] hover:bg-[#09327a] text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Review {cName} Official Portal Links →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Privacy Policy View Component (AdSense & GDPR Compliant)
// ----------------------------------------------------
export function PrivacyView({ navigate }: { navigate: (path: string) => void }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-600 mb-6 font-medium">
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              navigate('/');
            }
          }}
          className="text-[#0B3D91] font-semibold hover:underline"
        >
          Home
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        <span className="text-slate-900 font-bold">Privacy Policy</span>
      </nav>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 sm:p-12 space-y-6">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Privacy Policy & Google AdSense Disclosure</h1>
        <p className="text-xs text-slate-500 font-medium">Last updated: October 2026 • Effective Immediately</p>

        <p className="text-sm text-slate-700 leading-relaxed">
          At <strong>VisaApply.org</strong> (accessible from <code>https://www.visaapply.org</code>), protecting the privacy of our visitors is one of our highest priorities. This Privacy Policy document details the types of information collected and recorded by VisaApply.org and how we use it in compliance with Google AdSense Publisher Policies, GDPR, CCPA, and India's Digital Personal Data Protection (DPDP) Act.
        </p>

        <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">1. Information We Collect</h2>
          <p>We collect minimal data required to deliver accurate visa eligibility checks, document checklists, and consular guides:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Voluntary User Inputs:</strong> Nationality, destination preferences, and contact form messages submitted voluntarily by users.</li>
            <li><strong>Log Files & Analytics:</strong> Standard non-personally identifiable information including IP address, browser type, ISP, date/time stamp, referring/exit pages, and click counts to analyze trends and administer the site.</li>
          </ul>

          <h2 className="text-lg font-bold text-slate-900">2. Google AdSense & DoubleClick DART Cookie Disclosure</h2>
          <p>
            VisaApply.org is an official participant in the <strong>Google AdSense Content Program</strong> (Publisher ID: <code>pub-9048615701580913</code> / Customer ID: <code>9127677806</code>).
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Third-party vendors, including Google, use cookies (such as the Google DoubleClick DART cookie) to serve ads based on a user's prior visits to VisaApply.org or other websites on the internet.</li>
            <li>Google's use of advertising cookies enables it and its partners to serve personalized or non-personalized advertisements to our users based on their visit to our site.</li>
            <li>Users may opt out of personalized advertising at any time by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-[#0B3D91] font-semibold underline">Google Ads Settings</a> or <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="text-[#0B3D91] font-semibold underline">www.aboutads.info</a>.</li>
          </ul>

          <h2 className="text-lg font-bold text-slate-900">3. Affiliate & Travel Partner Disclosure</h2>
          <p>
            To keep our global visa guides and downloadable PDF checklists 100% free for travelers, VisaApply.org participates in verified travel affiliate programs including <strong>Booking.com (AID 8119919)</strong> and <strong>Travelpayouts / Aviasales (Marker 801550)</strong>. When you book refundable visa-compliant hotels or flights through our partner links, we may earn a small commission at zero extra cost to you.
          </p>

          <h2 className="text-lg font-bold text-slate-900">4. Third-Party Links & Non-Governmental Disclaimer</h2>
          <p>
            VisaApply.org is an independent informational portal and is not affiliated with VFS Global, USCIS, IRCC, UKVI, or any government embassy. We provide external links to official government portals for user convenience and are not responsible for the privacy practices of external sites.
          </p>
        </div>

        <div className="mt-8 p-5 bg-blue-50 border border-blue-200 rounded-xl text-sm text-slate-800 font-medium flex items-center justify-between gap-4">
          <span>For any privacy queries, GDPR/DPDP data requests, or concerns, contact our Data Protection Officer:</span>
          <a href="mailto:contact@visaapply.org" className="text-[#0B3D91] font-bold hover:underline shrink-0">contact@visaapply.org</a>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Terms of Service View Component
// ----------------------------------------------------
export function TermsView({ navigate }: { navigate: (path: string) => void }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-600 mb-6 font-medium">
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              navigate('/');
            }
          }}
          className="text-[#0B3D91] font-semibold hover:underline"
        >
          Home
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        <span className="text-slate-900 font-bold">Terms of Service</span>
      </nav>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 sm:p-12 space-y-6">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Terms of Service</h1>
        <p className="text-xs text-slate-500 font-medium">Last updated: October 2026</p>

        <p className="text-sm text-slate-700 leading-relaxed">
          Welcome to <strong>VisaApply.org</strong>. By accessing or using our website, you agree to comply with and be bound by the following terms and conditions.
        </p>

        <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">1. Information & Non-Governmental Status</h2>
          <p>VisaApply.org is an independent travel intelligence and informational portal. <strong>We are NOT affiliated with VFS Global, IRCC, USCIS, or any government embassy or diplomatic mission.</strong> Official visa applications, biometrics, and fee payments must be processed directly through official government channels.</p>

          <h2 className="text-lg font-bold text-slate-900">2. Content Accuracy & Disclaimers</h2>
          <p>While we make every effort to maintain updated requirements, visa fees, document checklists, and processing timelines, immigration policies change frequently without prior notice. Users are advised to double-check information on official embassy channels before making non-refundable travel bookings.</p>

          <h2 className="text-lg font-bold text-slate-900">3. Intellectual Property</h2>
          <p>All guides, tools, and content published on VisaApply.org are protected by copyright laws. Reproduction without written consent is prohibited, except when using our official Embeddable Visa Badge Widget with attribution link intact.</p>
        </div>

        <div className="mt-8 p-5 bg-blue-50 border border-blue-200 rounded-xl text-sm text-slate-800 font-medium flex items-center justify-between gap-4">
          <span>For any legal or editorial queries, contact us:</span>
          <a href="mailto:contact@visaapply.org" className="text-[#0B3D91] font-bold hover:underline shrink-0">contact@visaapply.org</a>
        </div>
      </div>
    </div>
  );
}
