import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  HelpCircle,
  Lock,
  Printer,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { PageBackBar, PageBottomBack } from '../components/PageBackBar';
import {
  VISA_AUTOFILL_FAQS,
  VISA_AUTOFILL_PRIVACY_BADGE,
  VISA_AUTOFILL_TITLE,
} from '../data/visaAutofillConfig';
import { trackSeoEvent } from '../utils/analytics';

interface VisaFormAutofillPageProps {
  onNavigate?: (path: string) => void;
}

export interface AutofillProfile {
  fullName: string;
  dob: string;
  nationality: string;
  passportNumber: string;
  issueDate: string;
  expiryDate: string;
  placeOfIssue: string;
  email: string;
  phone: string;
  homeAddress: string;
  occupation: string;
  companyName: string;
  annualIncome: string;
  destinationCountry: string;
  entryDate: string;
  exitDate: string;
  purposeOfTravel: 'Tourism' | 'Business' | 'Study';
  accommodation: string;
}

type OutputTab = 'pdf' | 'cheatsheet' | 'cover-letter';
type PortalFilter = 'all' | 'ds160' | 'ircc' | 'ukvi' | 'schengen';

const STORAGE_KEY = 'visaapply_autofill_profile_v1';

const EMPTY_PROFILE: AutofillProfile = {
  fullName: '',
  dob: '',
  nationality: 'Indian',
  passportNumber: '',
  issueDate: '',
  expiryDate: '',
  placeOfIssue: '',
  email: '',
  phone: '',
  homeAddress: '',
  occupation: '',
  companyName: '',
  annualIncome: '',
  destinationCountry: 'France (Schengen)',
  entryDate: '',
  exitDate: '',
  purposeOfTravel: 'Tourism',
  accommodation: '',
};

const SAMPLE_PROFILE: AutofillProfile = {
  fullName: 'AARAV SHARMA',
  dob: '1993-05-14',
  nationality: 'Indian',
  passportNumber: 'Z4918204',
  issueDate: '2021-08-10',
  expiryDate: '2031-08-09',
  placeOfIssue: 'New Delhi',
  email: 'aarav.sharma@example.com',
  phone: '+91 98110 44210',
  homeAddress: 'B-42, Vasant Vihar, New Delhi 110057, India',
  occupation: 'Senior Software Engineer',
  companyName: 'Apex Cloud Systems Pvt. Ltd.',
  annualIncome: 'INR 2,400,000 / EUR 26,500',
  destinationCountry: 'France (Schengen)',
  entryDate: '2026-06-10',
  exitDate: '2026-06-22',
  purposeOfTravel: 'Tourism',
  accommodation: 'Hotel Pullman Paris Tour Eiffel, 18 Avenue de Suffren, 75015 Paris, France',
};

const DESTINATION_OPTIONS = [
  'France (Schengen)',
  'Germany (Schengen)',
  'Italy (Schengen)',
  'Spain (Schengen)',
  'Netherlands (Schengen)',
  'Switzerland (Schengen)',
  'United States (USA)',
  'United Kingdom (UK)',
  'Canada',
  'Australia',
  'Japan',
  'Singapore',
  'United Arab Emirates (UAE)',
  'New Zealand',
  'South Korea',
  'Ireland',
];

function splitFullName(fullName: string): { givenNames: string; surname: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { givenNames: '', surname: '' };
  if (parts.length === 1) return { givenNames: parts[0], surname: parts[0] };
  return {
    givenNames: parts.slice(0, -1).join(' '),
    surname: parts[parts.length - 1],
  };
}

function formatDateDdMmYyyy(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

function computeTripDays(entryDate: string, exitDate: string): number | null {
  if (!entryDate || !exitDate) return null;
  const start = new Date(entryDate);
  const end = new Date(exitDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : null;
}

function loadSavedProfile(): AutofillProfile {
  if (typeof window === 'undefined') return EMPTY_PROFILE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROFILE;
    const parsed = JSON.parse(raw) as Partial<AutofillProfile>;
    return {
      ...EMPTY_PROFILE,
      ...parsed,
      purposeOfTravel:
        parsed.purposeOfTravel === 'Business' || parsed.purposeOfTravel === 'Study'
          ? parsed.purposeOfTravel
          : 'Tourism',
    };
  } catch {
    return EMPTY_PROFILE;
  }
}

export const VisaFormAutofillPage: React.FC<VisaFormAutofillPageProps> = ({
  onNavigate = (p) => {
    window.history.pushState({}, '', p);
    window.scrollTo(0, 0);
  },
}) => {
  const [profile, setProfile] = useState<AutofillProfile>(() => loadSavedProfile());
  const [activeTab, setActiveTab] = useState<OutputTab>('pdf');
  const [portalFilter, setPortalFilter] = useState<PortalFilter>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string>('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const hasAnyValue = Object.entries(profile).some(([k, v]) => {
        if (k === 'nationality' && v === 'Indian') return false;
        if (k === 'destinationCountry' && v === 'France (Schengen)') return false;
        if (k === 'purposeOfTravel' && v === 'Tourism') return false;
        return Boolean(String(v || '').trim());
      });
      if (hasAnyValue) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      }
    } catch {
      // Ignore storage quota or private-mode restrictions safely
    }
  }, [profile]);

  const updateField = <K extends keyof AutofillProfile>(key: K, value: AutofillProfile[K]) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
    if (statusNote) setStatusNote('');
  };

  const handleClearAllSavedData = () => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Safe fallback
    }
    setProfile(EMPTY_PROFILE);
    setStatusNote('All saved browser data wiped from localStorage.');
  };

  const handleLoadSample = () => {
    setProfile(SAMPLE_PROFILE);
    setStatusNote('Loaded sample traveler profile locally in your browser.');
  };

  const tripDays = useMemo(
    () => computeTripDays(profile.entryDate, profile.exitDate),
    [profile.entryDate, profile.exitDate]
  );

  const filledCount = useMemo(() => {
    const keys: Array<keyof AutofillProfile> = [
      'fullName',
      'dob',
      'nationality',
      'passportNumber',
      'issueDate',
      'expiryDate',
      'placeOfIssue',
      'email',
      'phone',
      'homeAddress',
      'occupation',
      'companyName',
      'annualIncome',
      'destinationCountry',
      'entryDate',
      'exitDate',
      'purposeOfTravel',
      'accommodation',
    ];
    return keys.filter((k) => Boolean(String(profile[k] || '').trim())).length;
  }, [profile]);

  const cheatSheetRows = useMemo(() => {
    const { givenNames, surname } = splitFullName(profile.fullName);
    const val = (v: string, fallback = 'Not entered yet') => (v && v.trim() ? v.trim() : fallback);

    return [
      {
        id: 'surname',
        portal: 'ds160' as PortalFilter,
        section: 'Personal & Passport',
        portalLabel: 'DS-160 / Schengen Field 1 / IRCC Surname',
        value: val(surname || profile.fullName),
      },
      {
        id: 'given-names',
        portal: 'ds160' as PortalFilter,
        section: 'Personal & Passport',
        portalLabel: 'DS-160 Given Names / Schengen Field 3 / GOV.UK Given Name(s)',
        value: val(givenNames || profile.fullName),
      },
      {
        id: 'full-name',
        portal: 'ukvi' as PortalFilter,
        section: 'Personal & Passport',
        portalLabel: 'Full Name (Exact Passport MRZ Order)',
        value: val(profile.fullName),
      },
      {
        id: 'dob-iso',
        portal: 'ds160' as PortalFilter,
        section: 'Personal & Passport',
        portalLabel: 'Date of Birth (DD/MM/YYYY for Schengen/UK & YYYY-MM-DD for IRCC)',
        value: profile.dob
          ? `${formatDateDdMmYyyy(profile.dob)} (ISO: ${profile.dob})`
          : 'Not entered yet',
      },
      {
        id: 'nationality',
        portal: 'schengen' as PortalFilter,
        section: 'Personal & Passport',
        portalLabel: 'Current Nationality / Citizenship (Schengen Field 7)',
        value: val(profile.nationality),
      },
      {
        id: 'passport-number',
        portal: 'ds160' as PortalFilter,
        section: 'Personal & Passport',
        portalLabel: 'Passport / Travel Document Number (DS-160 / IRCC / VFS)',
        value: val(profile.passportNumber.toUpperCase()),
      },
      {
        id: 'passport-issue',
        portal: 'schengen' as PortalFilter,
        section: 'Personal & Passport',
        portalLabel: 'Passport Date of Issue (Schengen Field 14)',
        value: profile.issueDate
          ? `${formatDateDdMmYyyy(profile.issueDate)} (ISO: ${profile.issueDate})`
          : 'Not entered yet',
      },
      {
        id: 'passport-expiry',
        portal: 'schengen' as PortalFilter,
        section: 'Personal & Passport',
        portalLabel: 'Passport Valid Until / Expiry Date (Schengen Field 15)',
        value: profile.expiryDate
          ? `${formatDateDdMmYyyy(profile.expiryDate)} (ISO: ${profile.expiryDate})`
          : 'Not entered yet',
      },
      {
        id: 'place-of-issue',
        portal: 'ircc' as PortalFilter,
        section: 'Personal & Passport',
        portalLabel: 'Issuing Authority / City & Country of Issue (DS-160 / Schengen Field 16)',
        value: val(profile.placeOfIssue),
      },
      {
        id: 'email',
        portal: 'ukvi' as PortalFilter,
        section: 'Contact & Employment',
        portalLabel: 'Applicant Email Address (Portal Login & Decision Notice)',
        value: val(profile.email),
      },
      {
        id: 'phone',
        portal: 'ukvi' as PortalFilter,
        section: 'Contact & Employment',
        portalLabel: 'Primary Phone / Mobile Number (with Country Code)',
        value: val(profile.phone),
      },
      {
        id: 'home-address',
        portal: 'ds160' as PortalFilter,
        section: 'Contact & Employment',
        portalLabel: 'Home / Permanent Residential Address (Schengen Field 19)',
        value: val(profile.homeAddress),
      },
      {
        id: 'occupation',
        portal: 'schengen' as PortalFilter,
        section: 'Contact & Employment',
        portalLabel: 'Current Occupation / Job Title (Schengen Field 21 / IRCC IMM 5257)',
        value: val(profile.occupation),
      },
      {
        id: 'employer',
        portal: 'ds160' as PortalFilter,
        section: 'Contact & Employment',
        portalLabel: 'Present Employer / Educational Institution (DS-160 / Schengen Field 22)',
        value: val(profile.companyName),
      },
      {
        id: 'annual-income',
        portal: 'ukvi' as PortalFilter,
        section: 'Contact & Employment',
        portalLabel: 'Annual Income / Available Travel Funds (GOV.UK / IRCC Funds)',
        value: val(profile.annualIncome),
      },
      {
        id: 'destination',
        portal: 'schengen' as PortalFilter,
        section: 'Trip Details',
        portalLabel: 'Main Destination Country (Schengen Field 24 / Port of Entry)',
        value: val(profile.destinationCountry),
      },
      {
        id: 'entry-date',
        portal: 'ds160' as PortalFilter,
        section: 'Trip Details',
        portalLabel: 'Intended Date of Arrival / Entry (Schengen Field 27 / DS-160)',
        value: profile.entryDate
          ? `${formatDateDdMmYyyy(profile.entryDate)} (ISO: ${profile.entryDate})`
          : 'Not entered yet',
      },
      {
        id: 'exit-date',
        portal: 'schengen' as PortalFilter,
        section: 'Trip Details',
        portalLabel: 'Intended Date of Departure / Exit (Schengen Field 28)',
        value: profile.exitDate
          ? `${formatDateDdMmYyyy(profile.exitDate)} (ISO: ${profile.exitDate})`
          : 'Not entered yet',
      },
      {
        id: 'trip-duration',
        portal: 'schengen' as PortalFilter,
        section: 'Trip Details',
        portalLabel: 'Intended Duration of Stay (Days)',
        value: tripDays ? `${tripDays} days` : 'Enter entry & exit dates',
      },
      {
        id: 'purpose',
        portal: 'ircc' as PortalFilter,
        section: 'Trip Details',
        portalLabel: 'Main Purpose of Journey (Schengen Field 23 / IRCC Purpose)',
        value: profile.purposeOfTravel,
      },
      {
        id: 'accommodation',
        portal: 'schengen' as PortalFilter,
        section: 'Trip Details',
        portalLabel: 'Hotel / Host Accommodation Name & Street Address (Schengen Field 31 / DS-160)',
        value: val(profile.accommodation),
      },
    ];
  }, [profile, tripDays]);

  const filteredCheatRows = useMemo(() => {
    if (portalFilter === 'all') return cheatSheetRows;
    return cheatSheetRows.filter((r) => r.portal === portalFilter || r.section === 'Trip Details' || r.id === 'passport-number' || r.id === 'full-name');
  }, [cheatSheetRows, portalFilter]);

  const generatedCoverLetter = useMemo(() => {
    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const destClean = (profile.destinationCountry || 'Destination Country').replace(/\(.*\)/, '').trim();
    const isSchengen = profile.destinationCountry.toLowerCase().includes('schengen');
    const isUsa = profile.destinationCountry.toLowerCase().includes('united states') || profile.destinationCountry.toLowerCase().includes('usa');
    const applicantName = profile.fullName.trim() || '[FULL NAME AS ON PASSPORT]';
    const passportNo = profile.passportNumber.trim().toUpperCase() || '[PASSPORT NUMBER]';
    const nationality = profile.nationality.trim() || '[NATIONALITY]';
    const occupation = profile.occupation.trim() || '[OCCUPATION / TITLE]';
    const employer = profile.companyName.trim() || '[EMPLOYER / INSTITUTION]';
    const income = profile.annualIncome.trim() || '[ANNUAL INCOME / FUNDS]';
    const entry = profile.entryDate ? formatDateDdMmYyyy(profile.entryDate) : '[ENTRY DATE]';
    const exit = profile.exitDate ? formatDateDdMmYyyy(profile.exitDate) : '[EXIT DATE]';
    const hotel = profile.accommodation.trim() || '[HOTEL / ACCOMMODATION ADDRESS]';
    const homeAddr = profile.homeAddress.trim() || '[PERMANENT HOME ADDRESS]';
    const contactLine = [profile.email.trim(), profile.phone.trim()].filter(Boolean).join(' | ') || '[EMAIL / PHONE]';

    const purposeBody =
      profile.purposeOfTravel === 'Business'
        ? `attending scheduled corporate meetings, partner discussions, and commercial conferences in ${destClean}`
        : profile.purposeOfTravel === 'Study'
          ? `pursuing full-time academic coursework and educational enrollment in ${destClean}`
          : `leisure sightseeing, cultural tourism, and exploring major landmarks in ${destClean}`;

    const insuranceOrAuditNote = isSchengen
      ? `3. Travel Medical Insurance: Minimum €30,000 Schengen Visa Code compliant policy covering the entire stay from ${entry} to ${exit}.`
      : isUsa
        ? `3. Non-Immigrant Intent & Interview Support: Supporting financial, employment, and home-ties records are prepared for consular review without prior non-refundable ticket commitments.`
        : `3. Financial & Return Undertakings: Supporting bank statements, income records, and approved leave/employer verification confirm full self-funding and timely return.`;

    return `Date: ${todayStr}

To,
The Consular Visa Officer,
Embassy / Consulate General of ${destClean},
Visa & Immigration Section

Subject: ${destClean} ${profile.purposeOfTravel} Visa Application — ${applicantName} (Passport No: ${passportNo})

Respected Visa Officer,

I, ${applicantName} (${nationality} national, DOB: ${profile.dob ? formatDateDdMmYyyy(profile.dob) : '[DOB]'}), holder of Passport No. ${passportNo} issued on ${profile.issueDate ? formatDateDdMmYyyy(profile.issueDate) : '[ISSUE DATE]'} at ${profile.placeOfIssue.trim() || '[PLACE OF ISSUE]'} and valid until ${profile.expiryDate ? formatDateDdMmYyyy(profile.expiryDate) : '[EXPIRY DATE]'}, am respectfully submitting my application for a ${profile.purposeOfTravel} Visa to ${destClean} from ${entry} to ${exit}${tripDays ? ` (${tripDays} days)` : ''}.

1. PURPOSE OF TRAVEL & ACCOMMODATION:
The primary objective of this trip is ${purposeBody}${isSchengen ? ' within the Schengen Area' : ''}. During my visit, I will reside at:
${hotel}

2. EMPLOYMENT, INCOME & FINANCIAL CAPACITY:
I am presently working as ${occupation} at ${employer}, with reported annual income / accessible travel funds of ${income}. I will personally fund all travel, accommodation, and living expenses for this journey.

${insuranceOrAuditNote}

4. HOME COUNTRY TIES & TIMELY RETURN:
My permanent residence is at ${homeAddr}. My ongoing career responsibilities at ${employer} and family/residential commitments ensure my strict departure from ${destClean} on or before ${exit} in full compliance with visa conditions.

Thank you for your time and consideration of my application dossier.

Yours faithfully,

${applicantName}
Passport No: ${passportNo}
Address: ${homeAddr}
Contact: ${contactLine}
`;
  }, [profile, tripDays]);

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2000);
    } catch {
      setStatusNote('Clipboard access blocked by browser permissions. Please select and copy manually.');
    }
  };

  const handleCopyAllCheatSheet = () => {
    const formatted = cheatSheetRows
      .map((row) => `${row.portalLabel}: ${row.value}`)
      .join('\n');
    trackSeoEvent('tool_calculation', { tool: 'visa_form_autofill', action: 'copy_cheat_sheet' });
    void handleCopyText('__all__', formatted);
  };

  const handleDownloadSummaryPdf = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const margin = 16;
      const contentWidth = 210 - margin * 2;
      let y = 18;

      doc.setFillColor(11, 61, 145);
      doc.rect(0, 0, 210, 26, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('VISA APPLICATION PROFILE SUMMARY SHEET (DRAFT REFERENCE)', margin, 12);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(
        `Generated 100% locally via VisaApply.org | Destination: ${profile.destinationCountry || 'Universal'} | ${new Date().toISOString().slice(0, 10)}`,
        margin,
        19
      );

      y = 35;
      doc.setTextColor(15, 23, 42);

      const sections: Array<{ title: string; rows: Array<[string, string]> }> = [
        {
          title: '1. PERSONAL & PASSPORT DETAILS',
          rows: [
            ['Full Name (as on Passport)', profile.fullName || 'Not provided'],
            ['Date of Birth', profile.dob ? `${formatDateDdMmYyyy(profile.dob)} (${profile.dob})` : 'Not provided'],
            ['Nationality', profile.nationality || 'Not provided'],
            ['Passport Number', (profile.passportNumber || 'Not provided').toUpperCase()],
            ['Date of Issue', profile.issueDate ? formatDateDdMmYyyy(profile.issueDate) : 'Not provided'],
            ['Date of Expiry', profile.expiryDate ? formatDateDdMmYyyy(profile.expiryDate) : 'Not provided'],
            ['Place of Issue', profile.placeOfIssue || 'Not provided'],
          ],
        },
        {
          title: '2. CONTACT & EMPLOYMENT DETAILS',
          rows: [
            ['Email Address', profile.email || 'Not provided'],
            ['Phone Number', profile.phone || 'Not provided'],
            ['Home Address', profile.homeAddress || 'Not provided'],
            ['Occupation / Job Title', profile.occupation || 'Not provided'],
            ['Employer / Company', profile.companyName || 'Not provided'],
            ['Annual Income / Funds', profile.annualIncome || 'Not provided'],
          ],
        },
        {
          title: '3. TRIP & ACCOMMODATION DETAILS',
          rows: [
            ['Destination Country', profile.destinationCountry || 'Not provided'],
            ['Purpose of Travel', profile.purposeOfTravel],
            ['Intended Entry Date', profile.entryDate ? formatDateDdMmYyyy(profile.entryDate) : 'Not provided'],
            ['Intended Exit Date', profile.exitDate ? formatDateDdMmYyyy(profile.exitDate) : 'Not provided'],
            ['Planned Stay Length', tripDays ? `${tripDays} days` : 'Not specified'],
            ['Hotel / Accommodation', profile.accommodation || 'Not provided'],
          ],
        },
      ];

      for (const sec of sections) {
        if (y > 258) {
          doc.addPage();
          y = 20;
        }
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, y, contentWidth, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(11, 61, 145);
        doc.text(sec.title, margin + 2, y + 5);
        y += 10;

        doc.setTextColor(30, 41, 59);
        for (const [label, value] of sec.rows) {
          const wrapped = doc.splitTextToSize(value, contentWidth - 62);
          const rowHeight = Math.max(6, wrapped.length * 4.5 + 2);
          if (y + rowHeight > 278) {
            doc.addPage();
            y = 20;
          }
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9);
          doc.text(`${label}:`, margin + 2, y);
          doc.setFont('helvetica', 'normal');
          doc.text(wrapped, margin + 62, y);
          y += rowHeight;
          doc.setDrawColor(226, 232, 240);
          doc.line(margin, y - 1.5, margin + contentWidth, y - 1.5);
        }
        y += 4;
      }

      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      const disclaimer = doc.splitTextToSize(
        'PRIVACY & FILING NOTICE: Generated entirely inside your web browser with zero server transmission. This summary draft assists error-free data entry on official government portals (DS-160, IRCC, GOV.UK, VFS/TLS/France-Visas) and does not replace official embassy forms.',
        contentWidth
      );
      doc.text(disclaimer, margin, Math.min(282, y + 4));

      const slug = (profile.fullName || 'Traveler').trim().replace(/[^a-zA-Z0-9]+/g, '_');
      doc.save(`Visa_Summary_Sheet_${slug}.pdf`);
      trackSeoEvent('tool_calculation', { tool: 'visa_form_autofill', action: 'download_summary_pdf' });
      setStatusNote('Downloaded pre-filled A4 Visa Summary PDF directly from your browser.');
    } catch {
      setStatusNote('PDF export failed in this browser environment. Try Tab 2 Copy-Paste or Print.');
    }
  };

  const handleDownloadCoverLetterPdf = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      doc.setFont('times', 'normal');
      doc.setFontSize(10.5);
      const margin = 20;
      const lines = doc.splitTextToSize(generatedCoverLetter, 210 - margin * 2);
      let cursorY = 24;
      for (const line of lines) {
        if (cursorY > 277) {
          doc.addPage();
          cursorY = 24;
        }
        doc.text(line, margin, cursorY);
        cursorY += 5.2;
      }
      const slug = (profile.fullName || 'Applicant').trim().replace(/[^a-zA-Z0-9]+/g, '_');
      doc.save(`AutoFilled_Visa_Cover_Letter_${slug}.pdf`);
      trackSeoEvent('tool_calculation', { tool: 'visa_form_autofill', action: 'download_cover_letter_pdf' });
      setStatusNote('Downloaded auto-filled Visa Cover Letter PDF.');
    } catch {
      setStatusNote('PDF export failed in this browser environment. Please use Copy Cover Letter.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-3">
        <PageBackBar onNavigate={onNavigate} pageName="Smart Visa Form Auto-Fill" />
      </div>

      {/* Hero Header & Privacy Trust Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-2 pb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-2 font-medium">
              <span>Zero Server Storage</span>
              <span aria-hidden="true">·</span>
              <span>Client-Side PDF Engine</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{filledCount}/18 Fields Ready</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Load Sample Profile
              </button>
              <button
                type="button"
                onClick={handleClearAllSavedData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Clear All Saved Data</span>
              </button>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight max-w-4xl leading-tight">
            {VISA_AUTOFILL_TITLE}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Enter your passport, employment, and trip itinerary once in your browser to generate a clean A4 Schengen &amp; Universal Summary PDF, a field-by-field copy-paste portal sheet, and a customized embassy cover letter.
          </p>

          {/* Prominent Privacy Trust Badge */}
          <div
            role="status"
            data-privacy-trust-badge="true"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-lg px-4 py-3 text-xs sm:text-sm font-semibold"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{VISA_AUTOFILL_PRIVACY_BADGE}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-800 whitespace-nowrap shrink-0">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Local Browser Only</span>
            </span>
          </div>

          {statusNote && (
            <p className="text-xs font-semibold text-[#0B3D91]" role="status">
              {statusNote}
            </p>
          )}
        </div>
      </section>

      {/* Main Split Workspace: Left Profile Form + Right 3-Tab Multi-Output Engine */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* One-Time Traveler Profile Form (7 columns on desktop or 5 columns) */}
        <section
          aria-labelledby="profile-form-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 id="profile-form-heading" className="text-lg font-bold text-slate-900">
              One-Time Traveler Profile
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">Saved locally</span>
          </div>

          {/* Group 1: Personal & Passport */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#0B3D91] border-b border-slate-100 pb-1.5">
              01. Personal &amp; Passport Details
            </h3>

            <div>
              <label htmlFor="af-fullname" className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name (as on passport)
              </label>
              <input
                id="af-fullname"
                type="text"
                value={profile.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="e.g., AARAV SHARMA"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="af-dob" className="block text-xs font-semibold text-slate-700 mb-1">
                  Date of Birth
                </label>
                <input
                  id="af-dob"
                  type="date"
                  value={profile.dob}
                  onChange={(e) => updateField('dob', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
              <div>
                <label htmlFor="af-nationality" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nationality
                </label>
                <input
                  id="af-nationality"
                  type="text"
                  value={profile.nationality}
                  onChange={(e) => updateField('nationality', e.target.value)}
                  placeholder="e.g., Indian"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="af-passport" className="block text-xs font-semibold text-slate-700 mb-1">
                  Passport Number
                </label>
                <input
                  id="af-passport"
                  type="text"
                  value={profile.passportNumber}
                  onChange={(e) => updateField('passportNumber', e.target.value)}
                  placeholder="e.g., Z4918204"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums uppercase focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
              <div>
                <label htmlFor="af-place-issue" className="block text-xs font-semibold text-slate-700 mb-1">
                  Place of Issue
                </label>
                <input
                  id="af-place-issue"
                  type="text"
                  value={profile.placeOfIssue}
                  onChange={(e) => updateField('placeOfIssue', e.target.value)}
                  placeholder="e.g., New Delhi"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="af-issue-date" className="block text-xs font-semibold text-slate-700 mb-1">
                  Issue Date
                </label>
                <input
                  id="af-issue-date"
                  type="date"
                  value={profile.issueDate}
                  onChange={(e) => updateField('issueDate', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
              <div>
                <label htmlFor="af-expiry-date" className="block text-xs font-semibold text-slate-700 mb-1">
                  Expiry Date
                </label>
                <input
                  id="af-expiry-date"
                  type="date"
                  value={profile.expiryDate}
                  onChange={(e) => updateField('expiryDate', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
            </div>
          </div>

          {/* Group 2: Contact & Employment */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <h3 className="text-sm font-bold text-[#0B3D91] border-b border-slate-100 pb-1.5">
              02. Contact &amp; Employment
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="af-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email
                </label>
                <input
                  id="af-email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
              <div>
                <label htmlFor="af-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone
                </label>
                <input
                  id="af-phone"
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+91 98110 44210"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="af-address" className="block text-xs font-semibold text-slate-700 mb-1">
                Home Address
              </label>
              <input
                id="af-address"
                type="text"
                value={profile.homeAddress}
                onChange={(e) => updateField('homeAddress', e.target.value)}
                placeholder="House/Street, City, Postal Code, Country"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="af-occupation" className="block text-xs font-semibold text-slate-700 mb-1">
                  Occupation
                </label>
                <input
                  id="af-occupation"
                  type="text"
                  value={profile.occupation}
                  onChange={(e) => updateField('occupation', e.target.value)}
                  placeholder="e.g., Software Engineer"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
              <div>
                <label htmlFor="af-company" className="block text-xs font-semibold text-slate-700 mb-1">
                  Employer / Company Name
                </label>
                <input
                  id="af-company"
                  type="text"
                  value={profile.companyName}
                  onChange={(e) => updateField('companyName', e.target.value)}
                  placeholder="e.g., Acme Corp Pvt. Ltd."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="af-income" className="block text-xs font-semibold text-slate-700 mb-1">
                Annual Income / Funds
              </label>
              <input
                id="af-income"
                type="text"
                value={profile.annualIncome}
                onChange={(e) => updateField('annualIncome', e.target.value)}
                placeholder="e.g., INR 2,400,000 / USD 28,500"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
              />
            </div>
          </div>

          {/* Group 3: Trip Details */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <h3 className="text-sm font-bold text-[#0B3D91] border-b border-slate-100 pb-1.5">
              03. Trip Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="af-destination" className="block text-xs font-semibold text-slate-700 mb-1">
                  Destination Country
                </label>
                <select
                  id="af-destination"
                  value={profile.destinationCountry}
                  onChange={(e) => updateField('destinationCountry', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                >
                  {DESTINATION_OPTIONS.map((dest) => (
                    <option key={dest} value={dest}>
                      {dest}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="af-purpose" className="block text-xs font-semibold text-slate-700 mb-1">
                  Purpose of Travel
                </label>
                <select
                  id="af-purpose"
                  value={profile.purposeOfTravel}
                  onChange={(e) => updateField('purposeOfTravel', e.target.value as AutofillProfile['purposeOfTravel'])}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                >
                  <option value="Tourism">Tourism</option>
                  <option value="Business">Business</option>
                  <option value="Study">Study</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="af-entry" className="block text-xs font-semibold text-slate-700 mb-1">
                  Intended Entry Date
                </label>
                <input
                  id="af-entry"
                  type="date"
                  value={profile.entryDate}
                  onChange={(e) => updateField('entryDate', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
              <div>
                <label htmlFor="af-exit" className="block text-xs font-semibold text-slate-700 mb-1">
                  Intended Exit Date
                </label>
                <input
                  id="af-exit"
                  type="date"
                  value={profile.exitDate}
                  onChange={(e) => updateField('exitDate', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="af-hotel" className="block text-xs font-semibold text-slate-700 mb-1">
                Accommodation / Hotel Name &amp; Address
              </label>
              <textarea
                id="af-hotel"
                rows={2}
                value={profile.accommodation}
                onChange={(e) => updateField('accommodation', e.target.value)}
                placeholder="Hotel or host name, street address, city, postal code"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
              />
            </div>
          </div>
        </section>

        {/* Instant Multi-Output Auto-Fill Engine (7 columns on desktop) */}
        <section
          aria-labelledby="output-engine-heading"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 id="output-engine-heading" className="text-lg font-bold text-slate-900">
                Instant Multi-Output Auto-Fill Drafts
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                All three documents update live in memory as you type — zero server requests.
              </p>
            </div>
            {tripDays && (
              <div className="text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                Trip window: {tripDays} days
              </div>
            )}
          </div>

          {/* Segmented Output Tabs */}
          <div
            role="tablist"
            aria-label="Auto-fill output formats"
            className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pdf'}
              onClick={() => setActiveTab('pdf')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'pdf'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1. Summary PDF
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cheatsheet'}
              onClick={() => setActiveTab('cheatsheet')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'cheatsheet'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2. Portal Cheat Sheet
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cover-letter'}
              onClick={() => setActiveTab('cover-letter')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'cover-letter'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3. Auto-Filled Cover Letter
            </button>
          </div>

          {/* Tab 1: Pre-Filled Schengen / Universal Visa Summary PDF */}
          {activeTab === 'pdf' && (
            <div role="tabpanel" aria-label="Pre-Filled Schengen / Universal Visa Summary PDF" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-600">
                  Clean A4 embassy reference sheet formatting your passport, employment, and itinerary fields side-by-side.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadSummaryPdf}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#0B3D91] hover:bg-[#082e6d] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Download Summary PDF (A4)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      trackSeoEvent('tool_calculation', {
                        tool: 'visa_form_autofill',
                        action: 'print_summary_sheet',
                      });
                      window.print();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Print Sheet</span>
                  </button>
                </div>
              </div>

              {/* A4 Preview Sheet */}
              <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                <div className="bg-[#0B3D91] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold tracking-wide">
                      UNIVERSAL / SCHENGEN VISA PROFILE SUMMARY SHEET
                    </div>
                    <div className="text-[11px] text-blue-200 mt-0.5">
                      Destination: {profile.destinationCountry || 'Universal'} · Purpose: {profile.purposeOfTravel}
                    </div>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-blue-100">
                    {new Date().toISOString().slice(0, 10)}
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                      <tbody>
                        {cheatSheetRows.map((row) => (
                          <tr key={row.id} className="border-b border-slate-100">
                            <th className="py-2 pr-3 font-semibold text-slate-600 w-5/12 align-top">
                              {row.portalLabel}
                            </th>
                            <td className="py-2 font-mono tabular-nums text-slate-900 break-words">
                              {row.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Copy-Paste Official Portal Cheat Sheet */}
          {activeTab === 'cheatsheet' && (
            <div role="tabpanel" aria-label="Copy-Paste Official Portal Cheat Sheet" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(
                    [
                      { id: 'all', label: 'All Portals' },
                      { id: 'ds160', label: 'US DS-160' },
                      { id: 'ircc', label: 'Canada IRCC' },
                      { id: 'ukvi', label: 'UK GOV.UK' },
                      { id: 'schengen', label: 'Schengen / VFS' },
                    ] as const
                  ).map((pf) => (
                    <button
                      key={pf.id}
                      type="button"
                      onClick={() => setPortalFilter(pf.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        portalFilter === pf.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {pf.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopyAllCheatSheet}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#0B3D91] hover:bg-[#082e6d] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === '__all__' ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Copied All Fields</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Copy Full Sheet</span>
                    </>
                  )}
                </button>
              </div>

              <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
                {filteredCheatRows.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs font-semibold text-slate-600">{row.portalLabel}</div>
                      <div className="text-sm font-mono tabular-nums text-slate-900 break-words">
                        {row.value}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyText(row.id, row.value)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                    >
                      {copiedKey === row.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                          <span className="text-emerald-800">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Auto-Filled Visa Cover Letter */}
          {activeTab === 'cover-letter' && (
            <div role="tabpanel" aria-label="Auto-Filled Visa Cover Letter" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-600">
                  Dynamically customized embassy cover letter matching your passport, hotel, and employer fields.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      trackSeoEvent('tool_calculation', {
                        tool: 'visa_form_autofill',
                        action: 'copy_cover_letter',
                      });
                      void handleCopyText('cover-letter-text', generatedCoverLetter);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedKey === 'cover-letter-text' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                        <span>Copied Letter</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Copy Letter</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCoverLetterPdf}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#0B3D91] hover:bg-[#082e6d] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Download Cover Letter PDF</span>
                  </button>
                </div>
              </div>

              <pre className="whitespace-pre-wrap font-serif text-xs sm:text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-5 leading-relaxed overflow-x-auto">
                {generatedCoverLetter}
              </pre>
            </div>
          )}
        </section>
      </main>

      {/* 300+ Words Practical Guidance Section */}
      <section
        aria-labelledby="autofill-guidance-heading"
        className="max-w-6xl mx-auto px-4 sm:px-6 mt-10"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
          <h2 id="autofill-guidance-heading" className="text-xl font-bold text-slate-900">
            How to Prevent Rejection Errors Using Local Visa Form Pre-Filling (2026 Guide)
          </h2>
          <div className="space-y-3 text-sm text-slate-700 leading-relaxed max-w-4xl">
            <p>
              Most avoidable administrative visa delays on US DS-160 (CEAC), Canadian IRCC, UK GOV.UK, and Schengen VFS/TLScontact portals stem from inconsistent spelling, swapped date formats, or mismatched hotel and salary details across forms. When applicants re-type their passport number, employer address, and intended arrival dates separately across portal forms, cover letters, and flight bookings, even a single-character discrepancy can trigger manual verification or delays.
            </p>
            <p>
              Entering your profile once in our privacy-first Smart Visa Form Auto-Fill Assistant solves cross-document consistency without exposing sensitive passport identifiers to third-party servers. Because every computation runs strictly inside browser memory and optional draft storage uses only your local browser storage, your passport number, date of birth, phone number, and income figures never cross the network. Whenever you finish preparing your application on a shared or personal device, click the Clear All Saved Data button to purge localStorage immediately.
            </p>
            <p>
              Before pasting fields into sovereign government websites, verify three critical rules. First, match your Full Name and Passport Number to the exact Machine Readable Zone (MRZ) at the bottom of your passport bio page, omitting titles such as Mr. or Dr. Second, watch portal date ordering carefully: European Schengen and UKVI forms use day-first DD/MM/YYYY formatting, whereas US DS-160 and Canadian IRCC fields specify month-day or ISO YYYY-MM-DD formats. Our cheat sheet displays both formats side by side so you never invert day and month values.
            </p>
            <p>
              Finally, ensure the hotel address, trip dates, and annual income in your cover letter align word-for-word with your refundable accommodation confirmation, approved employer leave letter, and six-month bank statements. Pair this assistant with our{' '}
              <a
                href="/tools/visa-photo-resizer-300-dpi"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('/tools/visa-photo-resizer-300-dpi');
                  }
                }}
                className="text-[#0B3D91] font-semibold hover:underline"
              >
                300 DPI Biometric Visa Photo Resizer
              </a>{' '}
              and{' '}
              <a
                href="/tools/schengen-bank-statement-calculator"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('/tools/schengen-bank-statement-calculator');
                  }
                }}
                className="text-[#0B3D91] font-semibold hover:underline"
              >
                Schengen Bank Statement Calculator
              </a>{' '}
              before submitting your final dossier directly on the official government portal.
            </p>
          </div>
        </div>
      </section>

      {/* 4 Visible FAQs (Synced 1:1 with FAQPage JSON-LD) */}
      <section
        aria-labelledby="autofill-faq-heading"
        className="max-w-6xl mx-auto px-4 sm:px-6 mt-8"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#0B3D91] shrink-0" aria-hidden="true" />
            <h2 id="autofill-faq-heading" className="text-xl font-bold text-slate-900">
              Frequently Asked Questions — Smart Visa Form Auto-Fill
            </h2>
          </div>
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {VISA_AUTOFILL_FAQS.map((faq) => (
              <div key={faq.question} className="p-4 sm:p-5 space-y-1.5">
                <h3 className="font-bold text-sm sm:text-base text-slate-900">{faq.question}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-6">
        <PageBottomBack onNavigate={onNavigate} />
      </div>
    </div>
  );
};
