import React, { useState, useRef, useEffect } from 'react';
import { NAME_MAP_249, FLAG_MAP_249, getLiveVisaCount } from '../data/countryLightRegistry';
import { getCountryMeta } from '../data/countryMetaData';
import { getEmbassyInfo } from '../data/embassyAddresses';
import { getContinentForCountry, CONTINENT_MAP_249 } from '../data/continentMap';
import { getFlightLinkForCountry } from '../data/travelpayoutsConfig';
import { sanitizeUrl } from '../utils/htmlSanitizer';
import { CANONICAL_US_VERIFIED_PROGRAM_COUNT } from '../utils/usVisaQuarantine';

export interface ChatbotLink {
  label: string;
  href: string;
  tone: 'blue' | 'primary' | 'emerald' | 'dark';
  external?: boolean;
}

export interface ChatbotStructuredReply {
  title: string;
  lines: Array<{ label?: string; text: string; highlight?: 'blue' | 'emerald' }>;
  verdict?: string;
  links?: ChatbotLink[];
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  userText?: string;
  reply?: ChatbotStructuredReply;
  time: string;
}

const ALL_CODES = Object.keys(NAME_MAP_249);

function findMentionedCountries(query: string): string[] {
  const q = query.toLowerCase();
  const matches: string[] = [];

  const aliases: Record<string, string> = {
    usa: 'us',
    'u.s.': 'us',
    'u.s.a': 'us',
    america: 'us',
    'united states': 'us',
    uk: 'gb',
    'u.k.': 'gb',
    britain: 'gb',
    england: 'gb',
    london: 'gb',
    dubai: 'ae',
    uae: 'ae',
    emirates: 'ae',
    schengen: 'de',
    europe: 'fr',
    bangkok: 'th',
    tokyo: 'jp',
    paris: 'fr',
    rome: 'it',
    sydney: 'au',
    toronto: 'ca',
    berlin: 'de',
    singapore: 'sg',
    bali: 'id',
  };

  for (const [alias, code] of Object.entries(aliases)) {
    const regex = new RegExp(`\\b${alias.replace(/\./g, '\\.')}\\b`, 'i');
    if (regex.test(q) && !matches.includes(code)) {
      matches.push(code);
    }
  }

  for (const code of ALL_CODES) {
    const name = (NAME_MAP_249[code] || '').toLowerCase();
    const meta = getCountryMeta(code);
    const cap = meta.capital.toLowerCase();
    if ((name && q.includes(name)) || (cap.length > 3 && q.includes(cap))) {
      if (!matches.includes(code)) {
        matches.push(code);
      }
    }
  }

  return matches;
}

export async function generateChatbotReplyAsync(rawQuery: string): Promise<ChatbotStructuredReply> {
  return generateChatbotReply(rawQuery, await loadFullVisaDbOptional());
}

let cachedFullVisaDb: any = null;
async function loadFullVisaDbOptional() {
  if (cachedFullVisaDb) return cachedFullVisaDb;
  try {
    const mod = await import('../data/fullVisaDatabase');
    cachedFullVisaDb = mod.FULL_VISA_DB;
  } catch {
    cachedFullVisaDb = null;
  }
  return cachedFullVisaDb;
}

export function generateChatbotReply(rawQuery: string, fullVisaDb: any = cachedFullVisaDb): ChatbotStructuredReply {
  const q = rawQuery.trim().toLowerCase();
  const mentioned = findMentionedCountries(q);

  // 1. Compare 2 countries
  if ((q.includes('compare') || q.includes('vs') || q.includes('versus') || q.includes('better')) && mentioned.length >= 2) {
    const c1 = mentioned[0];
    const c2 = mentioned[1];
    const n1 = NAME_MAP_249[c1] || c1.toUpperCase();
    const n2 = NAME_MAP_249[c2] || c2.toUpperCase();
    const m1 = getCountryMeta(c1);
    const m2 = getCountryMeta(c2);
    const v1 = c1 === 'us' ? `${CANONICAL_US_VERIFIED_PROGRAM_COUNT} Verified Programs` : `${getLiveVisaCount(c1)} listed categories`;
    const v2 = c2 === 'us' ? `${CANONICAL_US_VERIFIED_PROGRAM_COUNT} Verified Programs` : `${getLiveVisaCount(c2)} listed categories`;

    return {
      title: `⚖️ ${FLAG_MAP_249[c1] || ''} ${n1} vs ${FLAG_MAP_249[c2] || ''} ${n2} (Overview)`,
      lines: [
        { label: 'Catalog Scope', text: `${n1} (${v1}) vs ${n2} (${v2})` },
        { label: 'Capital & Currency', text: `${n1}: ${m1.capital} (${m1.currency}) vs ${n2}: ${m2.capital} (${m2.currency})` },
        { label: 'Processing & Fees', text: 'Processing times and consular fees vary by visa class and post — verify directly on official government portals.' },
        { label: 'Approval Rates', text: 'Not officially published per applicant profile; decisions are made case-by-case.' },
        { label: 'Typical Travel Season', text: `${n1} (${m1.bestTime}) vs ${n2} (${m2.bestTime})` },
      ],
      verdict: `Note: Always compare current official appointment wait times and statutory fees directly on the ${n1} and ${n2} government portals before applying.`,
      links: [
        { label: `Explore ${n1} →`, href: c1 === 'us' ? '/immigration/us' : `/in-to-${c1}`, tone: 'blue' },
        { label: `Explore ${n2} →`, href: c2 === 'us' ? '/immigration/us' : `/in-to-${c2}`, tone: 'blue' },
      ],
    };
  }

  // 2. Fastest e-Visa / Visa on Arrival query
  if (q.includes('fastest') || q.includes('e-visa') || q.includes('evisa') || q.includes('visa on arrival') || q.includes('voa')) {
    if (mentioned.length === 0) {
      return {
        title: '⚡ Streamlined e-Visa & Visa-Free Destinations (Verify Official Rules)',
        lines: [
          { label: '1. 🇹🇭 Thailand', text: 'Short-stay Visa Exemption / e-Visa — verify current MFA stay limits and conditions.' },
          { label: '2. 🇦🇪 UAE (Dubai)', text: 'Online e-Visa channel via official ICP/GDRFA or authorized airlines — verify current fees & timelines.' },
          { label: '3. 🇸🇬 Singapore', text: 'Online e-Visa via ICA-authorized agents — verify current fees & processing times on ica.gov.sg.' },
          { label: '4. 🇻🇳 Vietnam', text: 'Official Government e-Visa portal (evisa.gov.vn) — verify current statutory fee & processing days.' },
          { label: '5. 🇲🇾 Malaysia', text: 'Short-stay entry with Malaysia Digital Arrival Card (MDAC) — confirm current rules on imi.gov.my.' },
          { label: '6. 🇮🇩 Indonesia (Bali)', text: 'Official e-VOA portal (evisa.imigrasi.go.id) — verify current IDR fee and stay conditions.' },
        ],
        links: [
          {
            label: '🏨 Search Hotels on Booking.com (Partner) →',
            href: 'https://www.booking.com/index.html?aid=8119919&label=chatbot-evisa',
            tone: 'dark',
            external: true,
          },
        ],
      };
    }
  }

  // 3. Schengen query
  if (q.includes('schengen')) {
    return {
      title: '🇪🇺 Schengen Short-Stay Visa Overview (EU Visa Code)',
      lines: [
        { label: 'Statutory Visa Fee', text: '€90 adults, €45 children (6–12 yrs) under EU Visa Code (verify local VAC/VFS service fee & exact exchange rate at post).' },
        { label: 'Statutory Baseline', text: '15 calendar days statutory baseline under EU Visa Code; may extend up to 45 days depending on embassy workload.' },
        { label: 'Cascade Multi-Entry Rule', text: 'Under the EU Schengen Visa Cascade Regime for India, eligible nationals with prior lawful Schengen visa history may be considered for longer multi-entry validity.' },
        { label: 'Mandatory Insurance', text: 'Minimum €30,000 emergency medical coverage valid across the Schengen Area.' },
      ],
      links: [
        { label: '🇩🇪 Germany Overview', href: '/in-to-de', tone: 'blue' },
        { label: '🇫🇷 France Overview', href: '/in-to-fr', tone: 'blue' },
        {
          label: '🏨 Search Europe Hotels (Partner)',
          href: 'https://www.booking.com/searchresults.html?ss=Europe&aid=8119919&label=chatbot-schengen',
          tone: 'dark',
          external: true,
        },
      ],
    };
  }

  // 4. Specific Country Query
  if (mentioned.length > 0) {
    const code = mentioned[0];
    const name = NAME_MAP_249[code] || code.toUpperCase();
    const flag = FLAG_MAP_249[code] || '🌍';
    const meta = getCountryMeta(code);
    const visaCount = getLiveVisaCount(code);
    const embassy = getEmbassyInfo(code.toUpperCase());
    const firstConsulate = embassy.inIndia?.[0];
    const contKey = getContinentForCountry(code);
    const continent = CONTINENT_MAP_249[contKey]?.label || 'Global';
    const dbItem = fullVisaDb?.['IN']?.[code.toUpperCase()]?.tourist?.[0] || fullVisaDb?.[code.toUpperCase()]?.tourist?.[0];
    const verifiedFeeText = dbItem?.fee || 'Not officially verified — verify fee on official embassy portal';

    if (q.includes('embassy') || q.includes('vfs') || q.includes('address') || q.includes('delhi') || q.includes('mumbai')) {
      const isVerifiedMission = Boolean(firstConsulate && firstConsulate.verificationStatus !== 'UNVERIFIED');
      return {
        title: `🏛️ ${flag} ${name} Diplomatic Missions & Visa Centers`,
        lines: [
          {
            label: 'Verification Status',
            text: isVerifiedMission
              ? `Verified official mission data (last verified ${firstConsulate?.lastVerifiedDate || embassy.lastVerifiedDate || 'check portal'})`
              : 'Mission contact details are unverified — please verify on the official embassy website.'
          },
          {
            label: 'Primary Mission',
            text: isVerifiedMission
              ? `${firstConsulate?.city} — ${firstConsulate?.address}`
              : 'Please verify on the official embassy website.'
          },
          {
            label: 'Phone / Email',
            text: isVerifiedMission && (firstConsulate?.phone || firstConsulate?.email)
              ? [firstConsulate?.phone, firstConsulate?.email].filter(Boolean).join(' • ')
              : 'Please verify on the official embassy website.'
          },
          {
            label: 'VAC / Biometrics',
            text: embassy.vfs || 'Verify authorized visa application center on the official embassy website.'
          },
          {
            label: 'Official Website',
            text: embassy.officialWebsite || 'Verify on destination foreign ministry portal'
          }
        ],
        links: [
          {
            label: code === 'us' ? '📋 Verified U.S. Portal' : '📍 View Embassy & Route Details',
            href: code === 'us' ? '/immigration/us' : `/in-to-${code}`,
            tone: 'blue',
          },
          { label: `🎤 ${name} Interview Prep`, href: `/interview-prep/${code}`, tone: 'emerald' },
        ],
      };
    }

    if (q.includes('interview') || q.includes('question') || q.includes('reject')) {
      return {
        title: `🎤 ${flag} ${name} Visa Interview Preparation`,
        lines: [
          { label: 'Decision Standard', text: 'Case-by-case consular adjudication (official per-profile approval rates are not published).', highlight: 'emerald' },
          { label: 'Question 1', text: `What is the primary purpose of your visit to ${name}?` },
          { label: 'Question 2', text: 'Who is sponsoring your trip and what is your annual income?' },
          { label: 'Question 3', text: 'What ties bind you back to your home country after your trip?' },
          {
            label: 'Preparation Tip',
            text:
              code === 'us'
                ? 'Carry passport, DS-160 confirmation, and appointment letter (required), plus employer/tax ties in case requested. Do NOT buy non-refundable flights or hotels beforehand.'
                : `Verify exact required documents (passport, form, and whether bank statements, accommodation, or €30k Schengen medical insurance apply) on the official ${name} embassy portal.`
          },
        ],
        links: [
          { label: `🎤 Open ${name} Practice Interview →`, href: `/interview-prep/${code}`, tone: 'primary' },
        ],
      };
    }

    if (code === 'us') {
      return {
        title: `${flag} ${name} Verified Immigration Portal (2026)`,
        lines: [
          { label: 'Continent & Capital', text: `${continent} • ${meta.capital}` },
          { label: 'Verified Programs', text: `${CANONICAL_US_VERIFIED_PROGRAM_COUNT} Canonical Verified U.S. Programs`, highlight: 'blue' },
          { label: 'Bilateral Route Status', text: 'India → United States is an unverified bilateral corridor overview; individual eligibility depends on nationality and statutory criteria.' },
          { label: 'Official Sources', text: 'Verify current fees, visa bulletin dates, and interview wait times on travel.state.gov and uscis.gov.' },
        ],
        links: [
          { label: `📋 Verified U.S. Programs (${CANONICAL_US_VERIFIED_PROGRAM_COUNT})`, href: '/immigration/us', tone: 'primary' },
          { label: `🎤 ${name} Interview Prep`, href: `/interview-prep/${code}`, tone: 'emerald' },
        ],
      };
    }

    const flightInfo = getFlightLinkForCountry(code);
    return {
      title: `${flag} ${name} Visa Overview (Verify Official Portal)`,
      lines: [
        { label: 'Continent & Capital', text: `${continent} • ${meta.capital}` },
        { label: 'Catalog Entries', text: `${visaCount} listed categories (unverified overview — confirm on official portal)` },
        { label: 'Processing Time', text: 'Not officially verified — check current wait times on official portal', highlight: 'blue' },
        { label: 'Visa Fee Reference', text: verifiedFeeText },
        { label: 'Currency & Season', text: `${meta.currency} (${meta.currencySymbol}) • ${meta.bestTime}` },
        { label: `Flights (${flightInfo.route})`, text: 'Check current fares on partner site' },
        { label: `Hotels in ${meta.capital}`, text: 'Check current rates on partner site' },
      ],
      links: [
        { label: `📋 View ${name} Overview`, href: `/in-to-${code}`, tone: 'primary' },
        { label: '✈ Search Flights (Partner)', href: flightInfo.aviasalesLink, tone: 'emerald', external: true },
        {
          label: '🏨 Search Hotels (Partner)',
          href: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(name)}&aid=8119919&label=chatbot-${code}`,
          tone: 'dark',
          external: true,
        },
      ],
    };
  }

  // 5. Embassy in Delhi fallback
  if (q.includes('embassy') || q.includes('delhi') || q.includes('vfs')) {
    return {
      title: '🏛️ Embassies, Consulates & Authorized Visa Centers',
      lines: [
        { text: 'Authorized visa submission channels vary by destination: some use direct embassy/OFC scheduling (for example, U.S. visas use usvisascheduling.com, NOT VFS Global), while others contract VFS Global, BLS International (e.g. Spain in India), or TLScontact.' },
        { text: 'Type any country name + "embassy" (e.g. "USA embassy", "Germany embassy", "Japan embassy") to view official verification details.' },
      ],
    };
  }

  // 6. Default helpful response
  return {
    title: '🌍 VisaApply 249-Country Assistant',
    lines: [
      { text: 'Ask about verified visa categories, processing windows, embassies, or bilateral comparisons:' },
      { label: 'Visa Fees & Rules', text: 'e.g. "USA visa fees", "Japan tourist visa"' },
      { label: 'Side-by-Side', text: 'e.g. "Compare USA vs Canada"' },
      { label: 'Embassies & VFS', text: 'e.g. "France embassy in Delhi"' },
      { label: 'Interview Prep', text: 'e.g. "Germany interview questions"' },
    ],
  };
}

interface VisaChatbotProps {
  onNavigate?: (path: string) => void;
}

export const VisaChatbot: React.FC<VisaChatbotProps> = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      reply: {
        title: '👋 Namaste! 249-Country Visa Assistant',
        lines: [
          {
            text: 'Ask me about official visa categories, processing timelines, documents, eligibility, or embassy addresses!',
          },
        ],
      },
      time: 'Just now',
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      if (!wasOpenRef.current) {
        setTimeout(() => inputRef.current?.focus(), 20);
      }
    } else if (wasOpenRef.current) {
      triggerBtnRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const sendQuery = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      userText: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const reply = await generateChatbotReplyAsync(trimmed);
    const botMsg: ChatMessage = {
      id: `bot-${Date.now() + 1}`,
      sender: 'bot',
      reply,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const quickQuestions = [
    { label: '🇺🇸 USA visa fees', query: 'USA visa fees' },
    { label: '🇪🇺 Schengen visa', query: 'Schengen visa' },
    { label: '⚡ Fastest e-Visa', query: 'Fastest e-Visa' },
    { label: '⚖️ USA vs Canada', query: 'Compare USA vs Canada' },
    { label: '🏛️ Embassy in Delhi', query: 'USA Embassy in Delhi' },
  ];

  const getLinkClasses = (tone: ChatbotLink['tone']): string => {
    switch (tone) {
      case 'primary':
        return 'bg-blue-600 text-white hover:bg-blue-700';
      case 'emerald':
        return 'bg-emerald-600 text-white hover:bg-emerald-700';
      case 'dark':
        return 'bg-[#003580] text-white hover:bg-[#00224f]';
      default:
        return 'bg-blue-50 text-blue-700 hover:bg-blue-100';
    }
  };

  return (
    <>
      <button
        ref={triggerBtnRef}
        type="button"
        id="visa-chatbot-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-6 right-6 w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 text-white flex items-center justify-center text-3xl cursor-pointer shadow-lg z-[9999] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
        title="Ask 249-Country Visa Assistant"
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'visa-chatbot-window' : undefined}
      >
        <span className="sr-only">Toggle 249-Country Visa Assistant</span>
        <span aria-hidden="true">{isOpen ? '✕' : '💬'}</span>
      </button>

      {isOpen && (
        <div
          id="visa-chatbot-window"
          role="dialog"
          aria-label="249-Country Visa Assistant"
          className="fixed bottom-24 right-6 w-[380px] max-w-[calc(100vw-32px)] h-[520px] max-h-[calc(100vh-140px)] bg-white rounded-2xl shadow-2xl flex flex-col z-[9999] overflow-hidden border border-slate-200"
        >
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 flex justify-between items-center">
            <div>
              <div className="font-extrabold text-base">🤖 VisaApply Assistant</div>
              <div className="text-[11px] text-slate-400">Instant answers for 249 countries</div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="cursor-pointer text-xl px-2 py-1 text-slate-300 hover:text-white rounded focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Close assistant"
            >
              ✕
            </button>
          </div>

          <div
            id="chatbot-messages"
            aria-live="polite"
            className="flex-1 p-4 overflow-y-auto flex flex-col gap-3 bg-white"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.sender === 'user'
                    ? 'self-end bg-blue-600 text-white p-3 rounded-xl rounded-br-none text-[13px] max-w-[88%] shadow-xs break-words'
                    : 'self-start bg-slate-100 text-slate-900 p-3 rounded-xl rounded-bl-none text-[13px] max-w-[88%] shadow-xs space-y-2'
                }
              >
                {msg.sender === 'user' ? (
                  <div>{msg.userText}</div>
                ) : msg.reply ? (
                  <div className="space-y-1.5">
                    <div className="font-extrabold text-slate-900">{msg.reply.title}</div>
                    <div className="bg-white/80 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-700 space-y-1 leading-relaxed">
                      {msg.reply.lines.map((line, idx) => (
                        <div key={idx}>
                          {line.label && <strong className="text-slate-900">{line.label}: </strong>}
                          <span
                            className={
                              line.highlight === 'blue'
                                ? 'text-blue-600 font-bold'
                                : line.highlight === 'emerald'
                                ? 'text-emerald-600 font-bold'
                                : ''
                            }
                          >
                            {line.text}
                          </span>
                        </div>
                      ))}
                    </div>
                    {msg.reply.verdict && (
                      <div className="text-xs text-emerald-700 font-bold">{msg.reply.verdict}</div>
                    )}
                    {msg.reply.links && msg.reply.links.length > 0 && (
                      <div className="flex gap-1.5 flex-wrap pt-1">
                        {msg.reply.links.map((lnk, idx) => {
                          const safeHref = sanitizeUrl(lnk.href, { allowRelative: true });
                          if (!safeHref) return null;
                          const isInternal = safeHref.startsWith('/');
                          return (
                            <a
                              key={idx}
                              href={safeHref}
                              target={!isInternal && lnk.external ? '_blank' : undefined}
                              rel={!isInternal && lnk.external ? 'noopener noreferrer' : undefined}
                              onClick={(e) => {
                                if (isInternal && onNavigate) {
                                  e.preventDefault();
                                  onNavigate(safeHref);
                                }
                              }}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-bold no-underline transition-colors ${getLinkClasses(lnk.tone)}`}
                            >
                              {lnk.label}
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="px-4 py-2 flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50">
            {quickQuestions.map((qq) => (
              <button
                key={qq.label}
                type="button"
                onClick={() => sendQuery(qq.query)}
                className="px-2.5 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer hover:bg-blue-100"
              >
                {qq.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className="p-3 border-t border-slate-200 flex gap-2 bg-white"
          >
            <label htmlFor="chatbot-input" className="sr-only">
              Ask a visa or embassy question
            </label>
            <input
              ref={inputRef}
              id="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. USA visa fees, Germany processing..."
              className="flex-1 px-3.5 py-2.5 border border-slate-200 rounded-xl text-[13px] focus:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-blue-600 text-white rounded-xl font-bold cursor-pointer hover:bg-blue-700 text-xs"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
};
