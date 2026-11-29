import React, { useState, useMemo } from 'react';
import {
  Globe,
  Plane,
  Plus,
  Trash2,
  Download,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Clock,
  DollarSign,
  FileText,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ShieldCheck,
  Info,
  ExternalLink
} from 'lucide-react';
import { NAME_MAP_249, FLAG_MAP_249 } from '../data/countryLightRegistry';
import { calculateVisaCount } from '../data/anyToAnyLight';
import { getPassportDestinationCategory, MapVisaCategory } from './VisaMapPage';
import { EmailSubscribeBox } from '../components/EmailSubscribeBox';
import { PageBackBar, PageBottomBack } from '../components/PageBackBar';

interface MultiCountryPlannerPageProps {
  onNavigate?: (path: string) => void;
}

// 29 Schengen Area Member States (2026)
const SCHENGEN_COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE',
  'GR', 'HU', 'IS', 'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'NL',
  'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'CH'
]);

interface CountryTripVisaRow {
  code: string;
  name: string;
  flag: string;
  isSchengen: boolean;
  category: MapVisaCategory;
  visaTypeNeeded: string;
  feeVerified: boolean;
  feeCurrency: string | null;
  feeAmount: number | null;
  feeDisplay: string;
  processingTimeDisplay: string;
  stayAllowed: string;
  documents: string[];
  visaSubclassesCount: number;
}

const COUNTRY_SPECIFIC_RULES: Record<
  string,
  {
    feeVerified: boolean;
    feeCurrency: string | null;
    feeAmount: number | null;
    feeDisplay: string;
    processingTimeDisplay: string;
    stayAllowed: string;
    documents: string[];
  }
> = {
  US: {
    feeVerified: true,
    feeCurrency: 'USD',
    feeAmount: 185,
    feeDisplay: '$185 USD (B1/B2 MRV, verified 2026-01-15)',
    processingTimeDisplay: 'Varies by post — check travel.state.gov',
    stayAllowed: 'Determined at port of entry by CBP',
    documents: [
      'Valid Passport (check 6-month club / validity rules)',
      'DS-160 Confirmation Page & Barcode',
      'MRV Fee Receipt ($185 USD official fee)',
      '2x2 inch White Background Photo',
      'Financial & Home-Country Ties Evidence',
      'Employer Letter / Business Proof (if applicable)'
    ]
  },
  GB: {
    feeVerified: true,
    feeCurrency: 'GBP',
    feeAmount: 135,
    feeDisplay: '£135 GBP (6-mo Visitor, verified 2026-10-08)',
    processingTimeDisplay: 'Check current UKVI times on gov.uk',
    stayAllowed: 'Up to 6 months (Standard Visitor)',
    documents: [
      'Valid Passport & GOV.UK Online Form',
      'Biometrics Appointment Confirmation',
      'Bank Statements & Income Evidence',
      'Travel Plans & Accommodation Details',
      'Employer Leave Letter / Ties Proof'
    ]
  },
  CA: {
    feeVerified: true,
    feeCurrency: 'CAD',
    feeAmount: 185,
    feeDisplay: 'CAD $185 ($100 TRV + $85 Biometrics, verified 2026-01-10)',
    processingTimeDisplay: 'Check live IRCC tool on canada.ca',
    stayAllowed: 'Determined by CBSA officer at entry',
    documents: [
      'Passport & IRCC Visitor Visa Application',
      'Biometrics Confirmation Receipt',
      'Bank Statements & Financial Support Proof',
      'Purpose of Travel Letter & Itinerary',
      'Employment & Home-Country Ties Proof'
    ]
  },
  AU: {
    feeVerified: false,
    feeCurrency: null,
    feeAmount: null,
    feeDisplay: 'Not officially verified — check immi.homeaffairs.gov.au',
    processingTimeDisplay: 'Check global processing tool on homeaffairs.gov.au',
    stayAllowed: 'Verify Subclass 600 grant conditions',
    documents: [
      'ImmiAccount Online Form (Subclass 600)',
      'Passport Bio & Travel History Pages',
      'Bank Statements & Financial Evidence',
      'Employment / Leave Proof',
      'Day-by-Day Travel Plan'
    ]
  },
  AE: {
    feeVerified: false,
    feeCurrency: null,
    feeAmount: null,
    feeDisplay: 'Not officially verified — check UAE ICP / GDRFA',
    processingTimeDisplay: 'Varies by sponsor — verify on ICP / GDRFA',
    stayAllowed: 'Verify 30/60-day entry rules on ICP / GDRFA',
    documents: [
      'Passport Scan (6+ months validity)',
      'Digital Passport Photo (White Background)',
      'Confirmed Return Flight Ticket',
      'Proof of Accommodation'
    ]
  },
  SG: {
    feeVerified: false,
    feeCurrency: null,
    feeAmount: null,
    feeDisplay: 'Not officially verified — check ica.gov.sg',
    processingTimeDisplay: 'Check current ICA timelines on ica.gov.sg',
    stayAllowed: 'Determined by ICA officer at entry',
    documents: [
      'Form 14A Signed Application (via authorized agent)',
      'Recent Passport-Size Photo',
      'Supporting Financial & Travel Documents',
      'SG Arrival Card (within 3 days prior to arrival)'
    ]
  },
  JP: {
    feeVerified: false,
    feeCurrency: null,
    feeAmount: null,
    feeDisplay: 'Not officially verified — check MOFA Japan / local embassy',
    processingTimeDisplay: 'Check current embassy / VFS processing times',
    stayAllowed: 'Verify short-term stay grant with embassy',
    documents: [
      'Valid Passport & Japan Visa Application Form',
      'Recent Visa Photo (per embassy spec)',
      'Schedule of Stay (Taizai Yoteihyo)',
      'Bank Statement & Tax Proof',
      'Flight & Accommodation Details'
    ]
  },
  CH: {
    feeVerified: true,
    feeCurrency: 'EUR',
    feeAmount: 90,
    feeDisplay: '€90 EUR (Schengen Adult Fee, EU Visa Code)',
    processingTimeDisplay: '15 calendar days statutory baseline (up to 45 days)',
    stayAllowed: 'Up to 90 Days in any 180-Day Period',
    documents: [
      'Schengen Visa Form & Passport (2 Blank Pages)',
      'Biometric Photos per ICAO Standards',
      '€30,000 Schengen Travel Medical Insurance',
      'Flight & Accommodation Itinerary',
      'Bank Statements & Proof of Ties'
    ]
  }
};

const TRANSIT_HUBS = [
  {
    code: 'DXB',
    label: 'Via Dubai (DXB / UAE) — Emirates / flydubai / IndiGo',
    countryCode: 'AE'
  },
  {
    code: 'LHR',
    label: 'Via London Heathrow (LHR / UK) — British Airways / Virgin Atlantic',
    countryCode: 'GB'
  },
  {
    code: 'DOH',
    label: 'Via Doha (DOH / Qatar) — Qatar Airways',
    countryCode: 'QA'
  },
  {
    code: 'IST',
    label: 'Via Istanbul (IST / Turkey) — Turkish Airlines / IndiGo',
    countryCode: 'TR'
  },
  {
    code: 'SIN',
    label: 'Via Singapore Changi (SIN) — Singapore Airlines / Scoot',
    countryCode: 'SG'
  },
  {
    code: 'DIRECT',
    label: 'Direct Non-Stop Flight (No Third-Country Transit)',
    countryCode: ''
  }
];

const POPULAR_TRIP_PRESETS = [
  {
    label: '🇪🇺 Classic Europe (France + Germany + Italy)',
    passport: 'IN',
    destinations: ['FR', 'DE', 'IT'],
    transit: 'DXB'
  },
  {
    label: '🏔️ Central Europe (France + Switzerland + Netherlands + Germany)',
    passport: 'IN',
    destinations: ['FR', 'CH', 'NL', 'DE'],
    transit: 'DXB'
  },
  {
    label: '🇬🇧 UK + Schengen (UK + France + Italy)',
    passport: 'IN',
    destinations: ['GB', 'FR', 'IT'],
    transit: 'DXB'
  },
  {
    label: '🌴 Southeast Asia (Thailand + Malaysia + Singapore)',
    passport: 'IN',
    destinations: ['TH', 'MY', 'SG'],
    transit: 'DIRECT'
  }
];

function buildCountryTripVisaRow(fromPassport: string, toCodeRaw: string): CountryTripVisaRow {
  const from = (fromPassport || 'IN').toUpperCase();
  const to = (toCodeRaw || 'FR').toUpperCase();
  const name = NAME_MAP_249[to] || to;
  const flag = FLAG_MAP_249[to] || '🌍';
  const isSchengen = SCHENGEN_COUNTRIES.has(to);
  const category = getPassportDestinationCategory(from, to);
  const visaSubclassesCount = calculateVisaCount(from, to);

  if (category === 'visa-free') {
    return {
      code: to,
      name,
      flag,
      isSchengen,
      category,
      visaTypeNeeded: 'Visa-Free (Verify Conditions)',
      feeVerified: true,
      feeCurrency: 'USD',
      feeAmount: 0,
      feeDisplay: '$0 (Verify Visa-Free Conditions)',
      processingTimeDisplay: 'No pre-arrival visa (verify e-arrival card rules)',
      stayAllowed: 'Verify official short-stay limit before travel',
      documents: [
        'Original Passport (Minimum 6 months validity)',
        'Confirmed Return or Onward Flight Ticket',
        'Proof of Accommodation',
        'Proof of Sufficient Funds (check destination entry rules)'
      ],
      visaSubclassesCount
    };
  }

  if (category === 'voa') {
    return {
      code: to,
      name,
      flag,
      isSchengen,
      category,
      visaTypeNeeded: 'Visa on Arrival (Verify Official Rules)',
      feeVerified: false,
      feeCurrency: null,
      feeAmount: null,
      feeDisplay: 'Not officially verified — verify VOA fee on official portal',
      processingTimeDisplay: 'Processed at port of entry (verify official rules)',
      stayAllowed: 'Verify official VOA stay limit',
      documents: [
        'Valid Passport (6+ months validity & 2 blank pages)',
        'Recent Passport-Size Photographs',
        'Confirmed Return Flight Ticket',
        'Proof of Accommodation',
        'Accepted Payment Method for Official VOA Fee'
      ],
      visaSubclassesCount
    };
  }

  if (category === 'e-visa') {
    const custom = COUNTRY_SPECIFIC_RULES[to];
    if (custom) {
      return {
        code: to,
        name,
        flag,
        isSchengen,
        category,
        visaTypeNeeded: 'e-Visa',
        feeVerified: custom.feeVerified,
        feeCurrency: custom.feeCurrency,
        feeAmount: custom.feeAmount,
        feeDisplay: custom.feeDisplay,
        processingTimeDisplay: custom.processingTimeDisplay,
        stayAllowed: custom.stayAllowed,
        documents: custom.documents,
        visaSubclassesCount
      };
    }

    return {
      code: to,
      name,
      flag,
      isSchengen,
      category,
      visaTypeNeeded: 'e-Visa',
      feeVerified: false,
      feeCurrency: null,
      feeAmount: null,
      feeDisplay: 'Not officially verified — verify e-Visa fee on official portal',
      processingTimeDisplay: 'Not officially verified — check official e-Visa portal',
      stayAllowed: 'Verify stay duration on official e-Visa portal',
      documents: [
        'Passport Bio-Page High-Res Scan (PDF/JPG)',
        'Digital Biometric Photo (White Background)',
        'Confirmed Return Flight Itinerary',
        'Accommodation Proof',
        'Supporting Financial Documents (if requested)'
      ],
      visaSubclassesCount
    };
  }

  // Visa Required (Embassy / VFS)
  if (isSchengen) {
    return {
      code: to,
      name,
      flag,
      isSchengen: true,
      category: 'visa-required',
      visaTypeNeeded: 'Visa Required (Schengen Type C)',
      feeVerified: true,
      feeCurrency: 'EUR',
      feeAmount: 90,
      feeDisplay: '€90 EUR (Statutory Adult Fee, EU Visa Code)',
      processingTimeDisplay: '15 calendar days statutory baseline (up to 45 days)',
      stayAllowed: 'Up to 90 Days in any 180-Day Period',
      documents: [
        'Schengen Visa Form & Passport (6+ months validity)',
        '2 Biometric Photos (ICAO specification)',
        '€30,000 Schengen Travel Medical Insurance',
        'Cross-Border Itinerary & Accommodation Proof',
        'Bank Statements & Proof of Regular Income',
        'Employer NOC / Leave Approval & Cover Letter'
      ],
      visaSubclassesCount
    };
  }

  const custom = COUNTRY_SPECIFIC_RULES[to];
  if (custom) {
    return {
      code: to,
      name,
      flag,
      isSchengen,
      category: 'visa-required',
      visaTypeNeeded: 'Visa Required',
      feeVerified: custom.feeVerified,
      feeCurrency: custom.feeCurrency,
      feeAmount: custom.feeAmount,
      feeDisplay: custom.feeDisplay,
      processingTimeDisplay: custom.processingTimeDisplay,
      stayAllowed: custom.stayAllowed,
      documents: custom.documents,
      visaSubclassesCount
    };
  }

  return {
    code: to,
    name,
    flag,
    isSchengen,
    category: 'visa-required',
    visaTypeNeeded: 'Visa Required',
    feeVerified: false,
    feeCurrency: null,
    feeAmount: null,
    feeDisplay: 'Not officially verified — verify consular fee on official portal',
    processingTimeDisplay: 'Not officially verified — check embassy portal',
    stayAllowed: 'Verify permitted stay on official consular portal',
    documents: [
      'Completed Embassy Visa Application Form & Passport',
      'Recent Biometric Passport Photos',
      'Return Flight Itinerary & Accommodation Proof',
      'Bank Statements & Financial Support Evidence',
      'Cover Letter & Employment / Ties Proof'
    ],
    visaSubclassesCount
  };
}

export const MultiCountryPlannerPage: React.FC<MultiCountryPlannerPageProps> = ({
  onNavigate = (p) => {
    window.history.pushState({}, '', p);
    window.scrollTo(0, 0);
  }
}) => {
  const countries249 = useMemo(() => {
    return Object.entries(NAME_MAP_249)
      .filter(([code]) => code.toUpperCase() !== 'EU')
      .map(([code, name]) => ({
        code: code.toUpperCase(),
        name,
        flag: FLAG_MAP_249[code.toUpperCase()] || '🌍'
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const [selectedPassport, setSelectedPassport] = useState<string>('IN');
  const [destinations, setDestinations] = useState<string[]>(['FR', 'DE', 'IT']);
  const [selectedTransitHub, setSelectedTransitHub] = useState<string>('DXB');
  const [hasChecked, setHasChecked] = useState<boolean>(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const originCountry = useMemo(() => {
    return (
      countries249.find((c) => c.code === selectedPassport) || {
        code: 'IN',
        name: 'India',
        flag: '🇮🇳'
      }
    );
  }, [countries249, selectedPassport]);

  const handleAddCountry = () => {
    if (destinations.length >= 5) return;
    const candidatePool = ['CH', 'NL', 'ES', 'AT', 'BE', 'GB', 'AE', 'SG', 'TH', 'US'];
    const nextCode =
      candidatePool.find((c) => !destinations.includes(c) && c !== selectedPassport) ||
      countries249.find((c) => !destinations.includes(c.code) && c.code !== selectedPassport)?.code ||
      'CH';
    setDestinations([...destinations, nextCode]);
  };

  const handleRemoveCountry = (index: number) => {
    if (destinations.length <= 2) return;
    setDestinations(destinations.filter((_, idx) => idx !== index));
  };

  const handleChangeDestination = (index: number, newCode: string) => {
    const next = [...destinations];
    next[index] = newCode.toUpperCase();
    setDestinations(next);
  };

  const handleCheckAllVisas = (e: React.FormEvent) => {
    e.preventDefault();
    setHasChecked(true);
    setTimeout(() => {
      const el = document.getElementById('trip-planner-results');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const tripRows = useMemo(() => {
    return destinations.map((code) => buildCountryTripVisaRow(selectedPassport, code));
  }, [selectedPassport, destinations]);

  const schengenRows = useMemo(() => {
    return tripRows.filter((r) => r.isSchengen && r.category === 'visa-required');
  }, [tripRows]);

  const allSchengenSelected = useMemo(() => {
    return tripRows.filter((r) => r.isSchengen);
  }, [tripRows]);

  const totals = useMemo(() => {
    // Aggregate ONLY verified sovereign fees in their native currencies (never sum invented placeholders or use static FX)
    const byCurrency: Record<string, number> = {};
    let countedSchengenVisa = false;
    let unverifiedStops = 0;
    let visaFreeStops = 0;

    for (const row of tripRows) {
      if (row.category === 'visa-free') {
        visaFreeStops += 1;
        continue;
      }
      if (row.isSchengen && row.category === 'visa-required') {
        if (!countedSchengenVisa) {
          byCurrency['EUR'] = (byCurrency['EUR'] || 0) + 90;
          countedSchengenVisa = true;
        }
        continue;
      }
      if (row.feeVerified && row.feeCurrency && typeof row.feeAmount === 'number') {
        byCurrency[row.feeCurrency] = (byCurrency[row.feeCurrency] || 0) + row.feeAmount;
      } else {
        unverifiedStops += 1;
      }
    }

    const currencySymbols: Record<string, string> = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      CAD: 'CAD $',
    };
    const verifiedParts = Object.entries(byCurrency)
      .filter(([, amt]) => amt > 0)
      .map(([curr, amt]) => `${currencySymbols[curr] || `${curr} `}${amt} ${curr}`);

    const verifiedFeeSummary =
      verifiedParts.length > 0
        ? verifiedParts.join(' + ')
        : visaFreeStops === tripRows.length
        ? '$0 (All Selected Stops Visa-Free — Verify Conditions)'
        : 'Verify on Official Portals';

    return {
      verifiedFeeSummary,
      unverifiedStops,
      visaFreeStops,
      separateVisasNeeded:
        tripRows.filter((r) => r.category !== 'visa-free' && !(r.isSchengen && r.category === 'visa-required')).length +
        (schengenRows.length > 0 ? 1 : 0)
    };
  }, [tripRows, schengenRows.length]);

  const transitWarning = useMemo(() => {
    const destNames = tripRows.map((r) => r.name).join(' → ');
    if (selectedTransitHub === 'DXB') {
      return {
        title: `Transit Visa Alert (${originCountry.name} → ${destNames} via Dubai): Check UAE Transit Rules`,
        headlineBadge: 'Separate Ticket / Airport Exit Requires UAE Transit Visa',
        detail:
          'When flying via Dubai (DXB) on separate PNR tickets, self-transfer itineraries, or when exiting the airport transit zone to re-check luggage, a UAE 48-Hour or 96-Hour Transit Visa arranged through a UAE-based airline is generally required. Verify current transit visa fees and eligibility directly with your airline or official ICP/GDRFA portal.',
        tip: 'If booked on a single through-ticket (same Airline PNR, e.g., Emirates) with baggage checked through to final destination and staying airside under 24 hours, airside transit is typically visa-free.'
      };
    }
    if (selectedTransitHub === 'LHR') {
      return {
        title: `Transit Visa Alert (${originCountry.name} → ${destNames} via London): UK Transit Visa Check`,
        headlineBadge: 'UK Airside / Visitor in Transit Visa Required (Unless Exempt)',
        detail:
          'Visa nationals transiting via London Heathrow (LHR) or Gatwick (LGW) generally require a UK Direct Airside Transit Visa (DATV) or Visitor in Transit Visa unless exempt (for example, holding certain valid USA, Canada, Australia, New Zealand, or common-format EEA/Swiss visas). Verify current exemptions and fees directly on gov.uk/transit-visa.',
        tip: 'Always verify whether your connection changes airports (e.g., Heathrow to Gatwick requires passing UK border control).'
      };
    }
    if (selectedTransitHub === 'DOH') {
      return {
        title: `Transit Visa Alert (${originCountry.name} → ${destNames} via Doha): Qatar Transit Rules`,
        headlineBadge: 'Airside Transit vs Separate Ticket Layover',
        detail:
          'Same-ticket airside connections at Hamad International Airport (DOH) typically do not require a transit visa. If exiting the airport or flying on separate PNRs, verify current Qatar entry/transit rules on hayya.qa or with Qatar Airways.',
        tip: 'Ensure both flight legs are on a single PNR so luggage is tagged to your final destination.'
      };
    }
    if (selectedTransitHub === 'IST') {
      return {
        title: `Transit Visa Alert (${originCountry.name} → ${destNames} via Istanbul): Turkey Transit Rules`,
        headlineBadge: 'Terminal Change or Self-Transfer Requires Entry Authorization',
        detail:
          'Staying airside at Istanbul Airport (IST) on a single through-ticket typically does not require a transit visa. However, self-transfer passengers collecting baggage must hold a valid Turkey visa or eligible e-Visa — verify current fees and exemptions on evisa.gov.tr.',
        tip: 'Confirm with your airline before booking whether your itinerary requires clearing Turkish passport control.'
      };
    }
    if (selectedTransitHub === 'SIN') {
      return {
        title: `Transit Visa Alert (${originCountry.name} → ${destNames} via Singapore): VFTF & Self-Transfer Rules`,
        headlineBadge: 'Low-Cost Self-Transfer Requires Singapore Entry / VFTF',
        detail:
          'If connecting on budget airlines on separate tickets at Singapore Changi, you must clear immigration to re-check bags, requiring a Singapore visa or eligibility under ICA’s 96-Hour Visa Free Transit Facility (VFTF). Verify current VFTF criteria and fees directly on ica.gov.sg.',
        tip: 'Full-service single-PNR connections at Changi allow airside terminal transfers without clearing immigration.'
      };
    }
    return {
      title: `Transit Visa Reminder for ${originCountry.name} → ${destNames}`,
      headlineBadge: 'Verify Transit Rules If Adding Any Layover Hub',
      detail:
        'Even if you plan a direct flight, schedule changes or multi-airline bookings via hubs like Dubai (DXB), London (LHR), or Singapore (SIN) can trigger transit visa requirements on separate-ticket itineraries.',
      tip: 'Always verify whether your booking is a single Airline PNR with luggage checked through to the final destination.'
    };
  }, [selectedTransitHub, originCountry.name, tripRows]);

  const handleDownloadFullTripPdf = async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    let y = 18;
    const margin = 15;
    const contentWidth = 180;

    // Header bar
    doc.setFillColor(11, 61, 145);
    doc.rect(0, 0, 210, 32, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text('VisaApply.org - Multi-Country Trip Visa Planning Guide', margin, 14);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(219, 234, 254);
    doc.text(
      `Passport: ${originCountry.name} (${originCountry.code})   |   Countries: ${tripRows.map((r) => r.name).join(' + ')}   |   Generated: ${todayStr}`,
      margin,
      23
    );

    y = 42;

    // Summary Box
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y - 5, contentWidth, 26, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('1. TRIP VISA SUMMARY (VERIFY CURRENT PORTAL FEES & WAIT TIMES)', margin + 4, y + 2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(
      `• Verified Benchmark Fees (Native Currencies): ${totals.verifiedFeeSummary}`,
      margin + 4,
      y + 9
    );
    doc.text(
      `• Stops Requiring Official Fee Verification: ${totals.unverifiedStops} of ${tripRows.length} stops (plus local VAC service charges if applicable)`,
      margin + 4,
      y + 14.5
    );
    doc.text(
      `• Processing Timelines: Vary by consulate and visa class — check official government portals before booking travel.`,
      margin + 4,
      y + 20
    );

    y += 30;

    // Schengen Tip & Transit Warning
    if (allSchengenSelected.length >= 2) {
      doc.setFillColor(236, 253, 245);
      doc.rect(margin, y - 4, contentWidth, 16, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(6, 95, 70);
      doc.text(
        'SCHENGEN TIP: One Schengen Visa is enough for all Schengen countries',
        margin + 4,
        y + 2
      );
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text(
        `Selected Schengen countries (${allSchengenSelected.map((r) => r.name).join(', ')}): Apply at the embassy of your longest stay (or first port of entry).`,
        margin + 4,
        y + 8
      );
      y += 18;
    }

    // Transit Warning in PDF
    doc.setFillColor(254, 243, 199);
    doc.rect(margin, y - 4, contentWidth, 18, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(146, 64, 14);
    doc.text(`TRANSIT VISA WARNING: ${transitWarning.headlineBadge}`, margin + 4, y + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const transitLines = doc.splitTextToSize(transitWarning.detail, contentWidth - 8);
    doc.text(transitLines.slice(0, 2), margin + 4, y + 7.5);
    y += 22;

    // Country-by-Country Breakdown
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(11, 61, 145);
    doc.text('2. COUNTRY-BY-COUNTRY VISA REQUIREMENTS & DOCUMENTS', margin, y);
    y += 6;

    tripRows.forEach((row, index) => {
      if (y > 245) {
        doc.addPage();
        y = 20;
      }

      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 38, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(
        `Stop ${index + 1}: ${row.name} (${row.code})${row.isSchengen ? ' [Schengen Zone]' : ''}`,
        margin + 4,
        y + 6.5
      );

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(11, 61, 145);
      doc.text(
        `Visa Needed: ${row.visaTypeNeeded}   |   Fee: ${row.feeDisplay}   |   Processing: ${row.processingTimeDisplay}   |   Stay: ${row.stayAllowed}`,
        margin + 4,
        y + 13
      );

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text('Mandatory Documents Checklist:', margin + 4, y + 19);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      const docsText = row.documents.map((d) => `[ ] ${d}`).join('   •   ');
      const wrappedDocs = doc.splitTextToSize(docsText, contentWidth - 8);
      doc.text(wrappedDocs.slice(0, 3), margin + 4, y + 24);

      y += 42;
    });

    // Footer
    if (y > 275) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Generated 100% Free by VisaApply.org/multi-country-planner — Verify final submission checklists on official embassy portals.',
      margin,
      286
    );

    const cleanFileName = `Multi_Country_Visa_Plan_${originCountry.code}_to_${tripRows.map((r) => r.code).join('_')}.pdf`;
    doc.save(cleanFileName);
  };

  const faqs = [
    {
      q: 'Do I need separate visas for France, Germany, and Italy on one Europe trip?',
      a: 'No! One Schengen Visa is enough for all Schengen countries. Since France, Germany, Italy, Switzerland, Spain, and 24 other European countries belong to the Schengen Area, a single short-stay Schengen Visa (Type C — statutory adult fee €90 EUR under the EU Visa Code, plus any applicable VAC service charge) covers travel across the Schengen Area for up to 90 days in any 180-day period.'
    },
    {
      q: 'Which Schengen country embassy should I apply to when visiting multiple countries?',
      a: 'Under Article 5 of the Schengen Visa Code, you must apply at the Embassy or VFS Global center of the Schengen country where you will spend the highest number of nights (your main destination). If you plan to spend an equal number of nights in each country (for example, 4 nights in France, 4 in Germany, and 4 in Italy), you must apply at the embassy of the country you will enter first.'
    },
    {
      q: 'Do I need a Dubai Transit Visa if flying India → France (via Dubai)?',
      a: 'If your flight from India to France (via Dubai) involves separate tickets (self-transfer), different non-partner airlines, or exiting the Dubai airport transit area for a layover, you need Dubai Transit Visa also (either a 48-hour or 96-hour UAE Transit Visa). If both flights are on a single airline PNR (such as Emirates) and you remain airside under 24 hours with luggage checked through to France, no transit visa is required.'
    },
    {
      q: 'How is the Total Processing Time calculated for a multi-country trip?',
      a: 'Because you can prepare documentation or submit e-Visa applications in parallel after receiving your primary sticker visa, your critical-path timeline is governed by the longest processing time among your chosen destinations (plus any sequential passport submission time if two sticker visas are needed, such as UK + Schengen).'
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

      {/* Top Back to Home Bar */}
      <PageBackBar onNavigate={onNavigate} pageName="Multi-Country Trip Visa Planner" />

      {/* Blue Hero Header */}
      <div className="bg-gradient-to-r from-[#0B2A5B] via-[#0B3D91] to-[#082247] text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-6xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 px-4 py-1.5 rounded-full text-xs font-black text-emerald-300 border border-emerald-400/40">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>100% FREE MULTI-COUNTRY VISA PLANNER • CHECK IN 1 MINUTE</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Multi-Country Trip Visa Planner
          </h1>
          <p className="text-sm sm:text-lg text-blue-100 max-w-3xl mx-auto leading-relaxed">
            Planning a Europe or multi-stop international itinerary? Select your passport and add 2 to 5 destination countries to check all visa requirements, transit visa warnings, Schengen rules, total visa fees, and longest processing time in under 1 minute.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-8">
        {/* Interactive Planner Form Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-md border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-slate-200">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                100% Free Multi-Stop Calculator
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                Select Your Passport &amp; Add 2–5 Destination Countries
              </h2>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_TRIP_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedPassport(preset.passport);
                    setDestinations(preset.destinations);
                    setSelectedTransitHub(preset.transit);
                    setHasChecked(true);
                  }}
                  className="text-[11px] font-bold bg-blue-50 hover:bg-blue-100 text-[#0B3D91] border border-blue-200 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleCheckAllVisas} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Step 1: Select Passport */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  1. Select Your Passport (Default: India)
                </label>
                <select
                  aria-label="Select Your Passport"
                  value={selectedPassport}
                  onChange={(e) => setSelectedPassport(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91] cursor-pointer"
                >
                  {countries249.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Flight Layover / Transit Hub Selector */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  2. Flight Transit / Layover Hub (For Transit Visa Check)
                </label>
                <select
                  aria-label="Select Flight Transit Hub"
                  value={selectedTransitHub}
                  onChange={(e) => setSelectedTransitHub(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91] cursor-pointer"
                >
                  {TRANSIT_HUBS.map((hub) => (
                    <option key={hub.code} value={hub.code}>
                      ✈️ {hub.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Step 3: 2 to 5 Destination Countries */}
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  3. Destination Countries in Your Trip ({destinations.length} of 5 Selected — Min 2, Max 5)
                </label>
                {destinations.length < 5 && (
                  <button
                    type="button"
                    onClick={handleAddCountry}
                    className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B3D91] bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Another Country ({destinations.length}/5)</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {destinations.map((destCode, idx) => {
                  const isSchengen = SCHENGEN_COUNTRIES.has(destCode);
                  return (
                    <div
                      key={idx}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#0B3D91]">
                          Destination #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {isSchengen && (
                            <span className="text-[10px] font-extrabold bg-blue-100 text-blue-900 px-2 py-0.5 rounded-full">
                              🇪🇺 Schengen
                            </span>
                          )}
                          {destinations.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCountry(idx)}
                              title="Remove country"
                              className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <select
                        aria-label={`Select Destination Country ${idx + 1}`}
                        value={destCode}
                        onChange={(e) => handleChangeDestination(idx, e.target.value)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91] cursor-pointer"
                      >
                        {countries249.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.flag} {c.name} ({c.code})
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Submit & PDF Action Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 py-4 px-6 bg-[#0B3D91] hover:bg-[#0B2A5B] text-white font-black text-sm sm:text-base rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Check All Visas →</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadFullTripPdf}
                className="py-4 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm sm:text-base rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Full Trip Plan PDF</span>
              </button>
            </div>
          </form>
        </div>

        {/* Results Section */}
        {hasChecked && (
          <div id="trip-planner-results" className="space-y-6">
            {/* 1. Schengen Tip Banner (Shown when 2+ Schengen countries are selected) */}
            {allSchengenSelected.length >= 2 && (
              <div className="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-5 sm:p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 bg-emerald-600 text-white text-xs font-black px-3 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>🇪🇺 SCHENGEN TIP ({allSchengenSelected.length} Schengen Countries Selected)</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-black text-emerald-950">
                      One Schengen Visa is enough for all Schengen countries
                    </h3>
                    <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
                      You selected <strong>{allSchengenSelected.map((r) => `${r.flag} ${r.name}`).join(' + ')}</strong>. You do <strong>NOT</strong> need to apply or pay separately for each country. A single Uniform Schengen Visa (Type C — €90 EUR statutory adult fee under EU Visa Code, plus any VAC service fee) covers your entire trip across all {allSchengenSelected.length} countries. Apply at the Embassy / VAC of the country where you will stay the most nights (or your first port of entry such as <strong>{allSchengenSelected[0].name}</strong> if nights are equal).
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Transit Visa Warning Box */}
            <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 sm:p-6 shadow-xs">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5 text-amber-800" />
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider bg-amber-200 text-amber-950 px-2.5 py-0.5 rounded-full">
                      Transit Visa Warning
                    </span>
                    <span className="text-xs font-black text-red-700 bg-red-100 px-2.5 py-0.5 rounded-full">
                      {transitWarning.headlineBadge}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    {transitWarning.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {transitWarning.detail}
                  </p>
                  <p className="text-xs font-bold text-amber-900 pt-1">
                    💡 Pro Tip: {transitWarning.tip}
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Verified Fee Breakdown + Visa Count + Processing Guidance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase text-slate-500">
                  <span>Verified Benchmark Fees (Native Currency)</span>
                  <DollarSign className="w-4 h-4 text-[#0B3D91]" />
                </div>
                <div className="text-lg sm:text-xl font-black text-slate-900 mt-2">
                  {totals.verifiedFeeSummary}
                </div>
                <div className="text-xs text-slate-600 mt-1.5">
                  {totals.unverifiedStops > 0
                    ? `${totals.unverifiedStops} stop(s) require fee verification on official portals. Local VAC/VFS service fees may apply separately.`
                    : 'Shown strictly in official sovereign currencies without static FX conversion. Local VAC/VFS fees may apply.'}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-emerald-300 shadow-xs">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase text-emerald-800">
                  <span>Separate Visa Applications</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-emerald-700 mt-2 tabular-nums">
                  {totals.separateVisasNeeded} {totals.separateVisasNeeded === 1 ? 'Application' : 'Applications'}
                </div>
                <div className="text-xs text-slate-600 mt-1.5">
                  {schengenRows.length >= 2
                    ? `Consolidated: 1 Uniform Schengen Visa covers ${schengenRows.length} Schengen countries`
                    : `${totals.visaFreeStops} visa-free stop(s) included (confirm entry rules before travel)`}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase text-slate-500">
                  <span>Processing Timelines</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-lg sm:text-xl font-black text-[#0B3D91] mt-2">
                  Varies by Consulate &amp; Post
                </div>
                <div className="text-xs text-slate-600 mt-1.5">
                  Check live appointment and processing wait times on each official government portal well before departure.
                </div>
              </div>
            </div>

            {/* 4. Multi-Country Visa Comparison Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    Visa Requirements Overview: {originCountry.flag} {originCountry.name} →{' '}
                    {tripRows.map((r) => `${r.flag} ${r.name}`).join(' + ')}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Showing entry channel, verified sovereign benchmark fees (where available), and official portal verification guidance.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadFullTripPdf}
                  className="py-2.5 px-4 bg-[#0B3D91] hover:bg-[#0B2A5B] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Full Trip Plan PDF</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white text-xs uppercase tracking-wider">
                      <th className="py-3.5 px-4 font-extrabold">Stop &amp; Country</th>
                      <th className="py-3.5 px-4 font-extrabold">Visa Type Needed</th>
                      <th className="py-3.5 px-4 font-extrabold">Fee</th>
                      <th className="py-3.5 px-4 font-extrabold">Processing Time</th>
                      <th className="py-3.5 px-4 font-extrabold">Stay Allowed</th>
                      <th className="py-3.5 px-4 font-extrabold text-right">Official Guide</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                    {tripRows.map((row, idx) => {
                      const badgeStyles =
                        row.category === 'visa-free'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : row.category === 'voa'
                          ? 'bg-blue-100 text-blue-800 border-blue-300'
                          : row.category === 'e-visa'
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : 'bg-red-100 text-red-800 border-red-300';

                      const routeUrl = `/${selectedPassport.toLowerCase()}-to-${row.code.toLowerCase()}`;

                      return (
                        <tr key={`${row.code}-${idx}`} className="hover:bg-blue-50/40 transition-colors">
                          <td className="py-4 px-4 font-bold text-slate-900">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 text-[11px] font-black flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <span className="text-lg">{row.flag}</span>
                              <div>
                                <div className="font-black text-slate-900">{row.name}</div>
                                <div className="text-[11px] text-slate-500 font-medium">
                                  {row.isSchengen
                                    ? '🇪🇺 Schengen Zone'
                                    : row.code === 'US'
                                    ? 'Verified U.S. Portal'
                                    : 'Verify categories on official portal'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`inline-block font-black text-xs px-2.5 py-1 rounded-full border ${badgeStyles}`}
                            >
                              {row.visaTypeNeeded}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-black text-slate-900 tabular-nums">
                            {row.feeDisplay}
                          </td>
                          <td className="py-4 px-4 font-bold text-slate-700 tabular-nums">
                            {row.processingTimeDisplay}
                          </td>
                          <td className="py-4 px-4 font-semibold text-slate-700">
                            {row.stayAllowed}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <a
                              href={routeUrl}
                              onClick={(e) => {
                                e.preventDefault();
                                onNavigate(routeUrl);
                              }}
                              className="inline-flex items-center gap-1 text-xs font-black text-[#0B3D91] hover:underline"
                            >
                              <span>{row.code} Guide</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 5. Consolidated Mandatory Documents Checklist Cards per Country */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    Document Checklist for Your {tripRows.length}-Country Trip
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Included automatically inside your downloadable Full Trip Plan PDF.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/cover-letter-generator')}
                    className="text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    📄 Free Cover Letter PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/dummy-ticket')}
                    className="text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    ✈️ Flight &amp; Hotel Itinerary
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tripRows.map((row, idx) => (
                  <div
                    key={`${row.code}-docs-${idx}`}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-black text-sm text-slate-900 flex items-center gap-2">
                        <span>{row.flag}</span>
                        <span>
                          Stop {idx + 1}: {row.name} ({row.visaTypeNeeded})
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#0B3D91]">{row.feeDisplay}</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {row.documents.map((docItem, dIdx) => (
                        <li key={dIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{docItem}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FAQs */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <HelpCircle className="w-6 h-6 text-[#0B2A5B]" />
            <h2 className="text-xl font-black text-slate-900">
              Frequently Asked Questions (Multi-Country Trip Visa Planner)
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
        <EmailSubscribeBox pageContext="Multi-Country Trip Visa Planner" />
      </div>

      {/* Bottom Back to Home */}
      <PageBottomBack onNavigate={onNavigate} />
    </div>
  );
};
