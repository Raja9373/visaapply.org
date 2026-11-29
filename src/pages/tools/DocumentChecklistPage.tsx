import React, { useState, useEffect } from 'react';
import {
  FileText,
  ArrowLeft,
  Download,
  Plus,
  Trash2,
  ShieldCheck,
  Info,
  Printer,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES_10, SupportedLangCode } from '../../i18n/config';
import { getUIString } from '../../utils/autoLanguage';

export type RequirementClassification =
  | 'REQUIRED_VERIFIED'
  | 'CONDITIONAL_VERIFIED'
  | 'RECOMMENDED_NON_MANDATORY'
  | 'AWAITING_VERIFICATION'
  | 'NOT_APPLICABLE';

export type ApplicantProgressStatus =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'ACQUIRED'
  | 'REVIEWED';

export interface DocumentItem {
  id: string;
  category: string;
  title: string;
  requirementStatus: RequirementClassification;
  progressStatus: ApplicantProgressStatus;
  description: string;
  statutoryBasis: string;
  notes: string;
  isCustom?: boolean;
}

export interface DestinationChecklistSpec {
  officialSourceName: string;
  officialSourceUrl: string;
  lastVerifiedDate: string;
  disclaimer: string;
  items: DocumentItem[];
}

interface DocumentChecklistPageProps {
  onNavigate: (path: string) => void;
}

const DESTINATION_SOURCE_META: Record<
  string,
  { officialSourceName: string; officialSourceUrl: string; lastVerifiedDate: string }
> = {
  US: {
    officialSourceName: 'U.S. Department of State — Visas & Travel.State.Gov',
    officialSourceUrl: 'https://travel.state.gov/content/travel/en/us-visas.html',
    lastVerifiedDate: '2026-11-29',
  },
  GB: {
    officialSourceName: 'GOV.UK — Visas and Immigration',
    officialSourceUrl: 'https://www.gov.uk/browse/visas-immigration',
    lastVerifiedDate: '2026-11-29',
  },
  CA: {
    officialSourceName: 'Immigration, Refugees and Citizenship Canada (IRCC)',
    officialSourceUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship.html',
    lastVerifiedDate: '2026-11-29',
  },
  EU: {
    officialSourceName: 'European Commission — Schengen Visa Policy (Reg. EC 810/2009)',
    officialSourceUrl: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en',
    lastVerifiedDate: '2026-11-29',
  },
  AU: {
    officialSourceName: 'Australian Department of Home Affairs',
    officialSourceUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing',
    lastVerifiedDate: '2026-11-29',
  },
};

export function getDestinationChecklistSpec(
  destination: string,
  visaCategory: string
): DestinationChecklistSpec {
  const dest = (destination || 'US').toUpperCase();
  const catLower = (visaCategory || '').toLowerCase();
  const isStudent = catLower.includes('student');
  const isWork = catLower.includes('work');
  const sourceMeta = DESTINATION_SOURCE_META[dest] || DESTINATION_SOURCE_META.US;

  const disclaimer =
    'Document rules vary by destination post, nationality, and individual circumstances and can change without notice. Always confirm final document instructions on the linked official portal.';

  // UNITED STATES (US)
  if (dest === 'US') {
    if (isStudent) {
      return {
        ...sourceMeta,
        disclaimer,
        items: [
          {
            id: 'us-f1-passport',
            category: 'Passport',
            title: 'Valid Passport (Valid at least 6 months beyond stay unless exempt)',
            requirementStatus: 'REQUIRED_VERIFIED',
            progressStatus: 'NOT_STARTED',
            description: 'Must be valid for travel to the United States (check country-specific 6-month exemption list on travel.state.gov).',
            statutoryBasis: 'U.S. Department of State — Student Visa (F-1) Guidance',
            notes: '',
          },
          {
            id: 'us-f1-i20',
            category: 'Academic Authorization',
            title: 'Signed Form I-20 (Certificate of Eligibility for Nonimmigrant Student Status)',
            requirementStatus: 'REQUIRED_VERIFIED',
            progressStatus: 'NOT_STARTED',
            description: 'Issued by a SEVP-certified U.S. school and signed by both the DSO and applicant.',
            statutoryBasis: '8 CFR § 214.2(f) & U.S. Department of State',
            notes: '',
          },
          {
            id: 'us-f1-ds160',
            category: 'Official Form & Fee',
            title: 'DS-160 Confirmation Page, MRV Fee & SEVIS I-901 Payment Receipt',
            requirementStatus: 'REQUIRED_VERIFIED',
            progressStatus: 'NOT_STARTED',
            description: 'Online DS-160 barcode confirmation, appointment confirmation, MRV fee receipt, and paid SEVIS I-901 receipt.',
            statutoryBasis: 'U.S. Department of State & ICE SEVP',
            notes: '',
          },
          {
            id: 'us-f1-photo',
            category: 'Photograph',
            title: 'Compliant 2x2 inch (51x51mm) Visa Photograph (Where Required)',
            requirementStatus: 'REQUIRED_VERIFIED',
            progressStatus: 'NOT_STARTED',
            description: 'Color photo meeting U.S. State Dept specifications (or uploaded digitally during DS-160; check OFC instructions).',
            statutoryBasis: 'U.S. Department of State Photo Standards',
            notes: '',
          },
          {
            id: 'us-f1-academic-fin',
            category: 'Financial & Academic Proof',
            title: 'Transcripts, Test Scores & First-Year Financial Support Proof',
            requirementStatus: 'CONDITIONAL_VERIFIED',
            progressStatus: 'NOT_STARTED',
            description: 'Consular officers may request transcripts, standardized test scores, scholarship letters, or sponsor financial evidence to confirm I-20 funding and nonimmigrant intent under INA § 214(b).',
            statutoryBasis: 'U.S. State Dept F-1 Visa Interview Guidance (INA § 214(b))',
            notes: '',
          },
          {
            id: 'us-f1-travel',
            category: 'Flight & Travel Bookings',
            title: 'Non-Refundable Flight Ticket / Pre-Booked Housing',
            requirementStatus: 'RECOMMENDED_NON_MANDATORY',
            progressStatus: 'NOT_STARTED',
            description: 'Do NOT purchase non-refundable flights prior to visa issuance; travel arrangements are not required before your interview.',
            statutoryBasis: 'U.S. Department of State Pre-Travel Advisory',
            notes: '',
          },
        ],
      };
    }

    if (isWork) {
      return {
        ...sourceMeta,
        disclaimer,
        items: [
          {
            id: 'us-work-passport',
            category: 'Passport',
            title: 'Valid International Passport',
            requirementStatus: 'REQUIRED_VERIFIED',
            progressStatus: 'NOT_STARTED',
            description: 'Valid passport meeting U.S. entry validity rules.',
            statutoryBasis: 'U.S. Department of State Temporary Worker Guidance',
            notes: '',
          },
          {
            id: 'us-work-ds160',
            category: 'Official Form',
            title: 'DS-160 Confirmation Page & Appointment / MRV Receipt',
            requirementStatus: 'REQUIRED_VERIFIED',
            progressStatus: 'NOT_STARTED',
            description: 'Completed DS-160 online confirmation and visa fee receipt.',
            statutoryBasis: 'U.S. Department of State',
            notes: '',
          },
          {
            id: 'us-work-petition',
            category: 'USCIS Petition',
            title: 'Approved Petition Notice / Number (e.g., Form I-797 / I-129S)',
            requirementStatus: 'REQUIRED_VERIFIED',
            progressStatus: 'NOT_STARTED',
            description: 'Receipt number from your approved USCIS Form I-129 petition (plus Form I-129S copies for Blanket L-1).',
            statutoryBasis: 'INA § 101(a)(15)(H)/(L) & U.S. Department of State',
            notes: '',
          },
          {
            id: 'us-work-supporting',
            category: 'Employment Verification',
            title: 'Employment Offer Letter, Degrees & Experience Letters',
            requirementStatus: 'CONDITIONAL_VERIFIED',
            progressStatus: 'NOT_STARTED',
            description: 'Officers may ask for LCA, offer letter, degree evaluations, or pay stubs if needed to confirm specialty qualification.',
            statutoryBasis: 'Consular Interview Verification (Conditional)',
            notes: '',
          },
          {
            id: 'us-work-post',
            category: 'Post-Specific Verification',
            title: 'Local Consular Dropbox / Administrative Processing Instructions',
            requirementStatus: 'AWAITING_VERIFICATION',
            progressStatus: 'NOT_STARTED',
            description: 'Interview waiver (Dropbox) eligibility and document lists vary by post and change periodically—verify on in.usembassy.gov / usvisascheduling.com.',
            statutoryBasis: 'Local U.S. Consular Post Notice (Verify Before Appointment)',
            notes: '',
          },
        ],
      };
    }

    // US B1/B2 Visitor
    return {
      ...sourceMeta,
      disclaimer,
      items: [
        {
          id: 'us-b-passport',
          category: 'Passport',
          title: 'Valid Passport (Valid at least 6 months beyond intended stay unless exempt)',
          requirementStatus: 'REQUIRED_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'Must be valid for travel to the United States for at least 6 months beyond planned stay (check country-specific exemption agreements).',
          statutoryBasis: 'U.S. Department of State — Visitor Visa (B-1/B-2)',
          notes: '',
        },
        {
          id: 'us-b-ds160',
          category: 'Official Form & Fee',
          title: 'DS-160 Confirmation Page, MRV Fee Receipt & Appointment Confirmation',
          requirementStatus: 'REQUIRED_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'Online Nonimmigrant Visa Application (DS-160) barcode page, $185 MRV fee receipt, and confirmed OFC + Embassy appointment.',
          statutoryBasis: 'U.S. Department of State (22 CFR § 41.103)',
          notes: '',
        },
        {
          id: 'us-b-photo',
          category: 'Photograph',
          title: 'Compliant 2x2 inch (51x51mm) Visa Photograph (Where Required)',
          requirementStatus: 'REQUIRED_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'Required for DS-160 upload and/or OFC biometrics / Dropbox submission per U.S. Department of State photo specifications.',
          statutoryBasis: 'U.S. Department of State Photo Requirements',
          notes: '',
        },
        {
          id: 'us-b-ties',
          category: 'Financial & Home Ties',
          title: 'Employment, Business, Tax or Bank Financial Evidence',
          requirementStatus: 'CONDITIONAL_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'No universal document bundle is mandated by statute; consular officers evaluate INA § 214(b) ties primarily during the interview and may request supporting income/employment proof in individual cases.',
          statutoryBasis: 'INA § 214(b) — Supporting Evidence Only if Requested',
          notes: '',
        },
        {
          id: 'us-b-itinerary',
          category: 'Travel & Hotel Bookings',
          title: 'Pre-Booked Round-Trip Flight Tickets or Hotel Reservations',
          requirementStatus: 'RECOMMENDED_NON_MANDATORY',
          progressStatus: 'NOT_STARTED',
          description: 'NOT mandatory. U.S. Department of State explicitly advises applicants NOT to make final travel plans or purchase non-refundable tickets/hotels until a visa is issued.',
          statutoryBasis: 'U.S. Department of State Official Travel Advisory',
          notes: '',
        },
        {
          id: 'us-b-insurance',
          category: 'Travel Insurance',
          title: 'Travel Medical Insurance Policy',
          requirementStatus: 'RECOMMENDED_NON_MANDATORY',
          progressStatus: 'NOT_STARTED',
          description: 'NOT legally required for a U.S. B1/B2 visa, though strongly recommended prior to travel due to U.S. healthcare costs.',
          statutoryBasis: 'Optional Traveler Protection (Not Statutory for B1/B2)',
          notes: '',
        },
        {
          id: 'us-b-cover',
          category: 'Cover Letter',
          title: 'Written Travel Summary / Invitation Letter',
          requirementStatus: 'RECOMMENDED_NON_MANDATORY',
          progressStatus: 'NOT_STARTED',
          description: 'Optional personal preparation reference (or business conference/medical appointment letter where applicable to travel purpose).',
          statutoryBasis: 'Optional / Context-Dependent Reference',
          notes: '',
        },
      ],
    };
  }

  // SCHENGEN AREA (EU)
  if (dest === 'EU') {
    return {
      ...sourceMeta,
      disclaimer,
      items: [
        {
          id: 'eu-passport',
          category: 'Passport',
          title: 'Valid Passport (Issued within last 10 years, valid 3+ months beyond departure)',
          requirementStatus: 'REQUIRED_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'Must contain at least 2 blank pages, be issued within the previous 10 years, and remain valid at least 3 months after intended departure from the Schengen area.',
          statutoryBasis: 'EU Visa Code Reg. (EC) No 810/2009, Art. 12',
          notes: '',
        },
        {
          id: 'eu-form',
          category: 'Official Form',
          title: 'Completed & Signed Harmonized Schengen Visa Application Form + Biometric Photos',
          requirementStatus: 'REQUIRED_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'Submitted with applicable visa fee and recent ICAO-compliant photographs.',
          statutoryBasis: 'EU Visa Code Reg. (EC) No 810/2009, Art. 11 & 13',
          notes: '',
        },
        {
          id: 'eu-insurance',
          category: 'Travel Insurance',
          title: 'Travel Medical Insurance (Minimum €30,000 Coverage Across Schengen)',
          requirementStatus: 'REQUIRED_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'Mandatory for short-stay Schengen Type C applications: must cover emergency medical care, hospital treatment, and medical repatriation across all Schengen member states.',
          statutoryBasis: 'EU Visa Code Reg. (EC) No 810/2009, Art. 15',
          notes: '',
        },
        {
          id: 'eu-itinerary',
          category: 'Itinerary & Accommodation',
          title: 'Travel Itinerary & Proof of Accommodation (Refundable Reservations Advised)',
          requirementStatus: 'REQUIRED_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'Supporting documents showing intended means of transport and accommodation (or official host sponsorship/invitation form depending on member state).',
          statutoryBasis: 'EU Visa Code Reg. (EC) No 810/2009, Art. 14 & Annex II',
          notes: '',
        },
        {
          id: 'eu-funds',
          category: 'Financial & Employment Proof',
          title: 'Means of Subsistence (Bank Statements / Employment / Sponsorship Proof)',
          requirementStatus: 'CONDITIONAL_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'Format and required months (often 3–6 months bank statements, salary slips, ITR, or formal guarantee) vary by Member State consulate and whether expenses are sponsored.',
          statutoryBasis: 'EU Visa Code Art. 14 (Member-State Harmonized Lists)',
          notes: '',
        },
        {
          id: 'eu-post-extra',
          category: 'Consulate-Specific Documents',
          title: 'Member State Local Mission Variations (e.g., VFS vs BLS)',
          requirementStatus: 'AWAITING_VERIFICATION',
          progressStatus: 'NOT_STARTED',
          description: 'Each Schengen country sets exact local checklist translations, apostilles, and outsourced VAC providers (e.g., France/Germany use VFS in India; Spain uses BLS).',
          statutoryBasis: 'Verify Local Consulate & Authorized VAC Checklist',
          notes: '',
        },
      ],
    };
  }

  // UNITED KINGDOM (GB)
  if (dest === 'GB') {
    return {
      ...sourceMeta,
      disclaimer,
      items: [
        {
          id: 'gb-passport',
          category: 'Passport',
          title: 'Valid Passport (Must remain valid for the duration of stay)',
          requirementStatus: 'REQUIRED_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'Valid passport or travel document with at least one blank page for a vignette (where applicable).',
          statutoryBasis: 'UK Immigration Rules & GOV.UK Standard Visitor',
          notes: '',
        },
        {
          id: 'gb-form',
          category: 'Official Form & Reference',
          title: 'GOV.UK Online Application, Fee Receipt & Biometrics Appointment (CAS/CoS if applicable)',
          requirementStatus: 'REQUIRED_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: isStudent
            ? 'Online application, Confirmation of Acceptance for Studies (CAS), IHS payment, and TB certificate (where required).'
            : isWork
              ? 'Online application, Certificate of Sponsorship (CoS) reference number, IHS payment, and English/salary proofs.'
              : 'Online Standard Visitor application submitted on GOV.UK with VAC biometrics booking.',
          statutoryBasis: 'GOV.UK Immigration Rules',
          notes: '',
        },
        {
          id: 'gb-funds',
          category: 'Financial & Ties Evidence',
          title: 'Financial Records, Employment Confirmation & Sponsorship Evidence',
          requirementStatus: 'CONDITIONAL_VERIFIED',
          progressStatus: 'NOT_STARTED',
          description: 'UKVI guides Standard Visitor applicants to demonstrate genuine visitor intent and sufficient funds; specific document types depend on whether self-funded, employed, self-employed, or sponsored.',
          statutoryBasis: 'GOV.UK Visitor Supporting Documents Guide',
          notes: '',
        },
        {
          id: 'gb-travel',
          category: 'Travel & Hotel Bookings',
          title: 'Pre-Paid Flight Tickets, Hotels & Travel Insurance',
          requirementStatus: 'RECOMMENDED_NON_MANDATORY',
          progressStatus: 'NOT_STARTED',
          description: 'GOV.UK explicitly lists paid travel bookings and travel insurance as NOT required for a Standard Visitor application (wait until visa decision before buying non-refundable travel).',
          statutoryBasis: 'GOV.UK Guidance — Documents You Should Not Send Unless Requested',
          notes: '',
        },
      ],
    };
  }

  // CANADA (CA) / AUSTRALIA (AU) & OTHER VERIFIED PORTALS
  return {
    ...sourceMeta,
    disclaimer,
    items: [
      {
        id: 'gen-passport',
        category: 'Passport',
        title: 'Valid International Passport',
        requirementStatus: 'REQUIRED_VERIFIED',
        progressStatus: 'NOT_STARTED',
        description: `Valid passport meeting ${dest} statutory validity rules.`,
        statutoryBasis: `${sourceMeta.officialSourceName}`,
        notes: '',
      },
      {
        id: 'gen-form',
        category: 'Official Application',
        title: `Official ${dest === 'CA' ? 'IRCC Portal / GCKey' : 'ImmiAccount'} Online Submission & Biometrics (if instructed)`,
        requirementStatus: 'REQUIRED_VERIFIED',
        progressStatus: 'NOT_STARTED',
        description: isStudent
          ? `Includes official institution acceptance (${dest === 'CA' ? 'LOA + PAL/TAL where applicable' : 'CoE'}) and medical/character checks if requested.`
          : isWork
            ? 'Includes verified employer sponsorship/LMIA or nomination reference and qualifications evidence.'
            : 'Completed online application and fee receipt on the sovereign government portal.',
        statutoryBasis: `${sourceMeta.officialSourceName}`,
        notes: '',
      },
      {
        id: 'gen-funds',
        category: 'Financial & Employment Proof',
        title: 'Bank Statements, Income / Tax Proof & Purpose Evidence',
        requirementStatus: 'CONDITIONAL_VERIFIED',
        progressStatus: 'NOT_STARTED',
        description: 'Exact financial thresholds and required documents depend on visa stream (tourist vs study vs skilled work) and applicant country of residence.',
        statutoryBasis: 'Category-Specific Statutory Assessment',
        notes: '',
      },
      {
        id: 'gen-travel',
        category: 'Travel Bookings & Insurance',
        title: 'Pre-Paid Flights, Hotels & Optional Travel Insurance',
        requirementStatus: 'RECOMMENDED_NON_MANDATORY',
        progressStatus: 'NOT_STARTED',
        description: 'Avoid non-refundable bookings prior to visa grant; check official portal for whether health insurance applies (e.g., OSHC is required for Australian Student Subclass 500).',
        statutoryBasis: 'Verify Category-Specific Rules on Official Portal',
        notes: '',
      },
      {
        id: 'gen-extra',
        category: 'Country-Specific Forms',
        title: 'Additional Police Clearance, Medical Exam or Biometric Instructions',
        requirementStatus: 'AWAITING_VERIFICATION',
        progressStatus: 'NOT_STARTED',
        description: 'Required only if triggered by your age, stay duration, or country-specific rules in your official portal checklist.',
        statutoryBasis: 'Confirm in Official Online Account Checklist',
        notes: '',
      },
    ],
  };
}

export const DocumentChecklistPage: React.FC<DocumentChecklistPageProps> = ({ onNavigate }) => {
  const [destination, setDestination] = useState('US');
  const [visaCategory, setVisaCategory] = useState('B1/B2 Tourist / Visitor Visa');
  const [uiLang, setUiLang] = useState<SupportedLangCode>('en');
  const ui = getUIString(uiLang);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);

  const initialSpec = getDestinationChecklistSpec('US', 'B1/B2 Tourist / Visitor Visa');
  const [documents, setDocuments] = useState<DocumentItem[]>(initialSpec.items);
  const [activeSpec, setActiveSpec] = useState<DestinationChecklistSpec>(initialSpec);

  useEffect(() => {
    const nextSpec = getDestinationChecklistSpec(destination, visaCategory);
    setActiveSpec(nextSpec);
    setDocuments((prev) => {
      const customItems = prev.filter((item) => item.isCustom);
      return [...nextSpec.items, ...customItems];
    });
  }, [destination, visaCategory]);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Additional Supporting Evidence');

  const updateRequirementStatus = (id: string, requirementStatus: RequirementClassification) => {
    setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, requirementStatus } : d)));
  };

  const updateProgressStatus = (id: string, progressStatus: ApplicantProgressStatus) => {
    setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, progressStatus } : d)));
  };

  const updateNotes = (id: string, notes: string) => {
    setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, notes } : d)));
  };

  const removeDocument = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const addCustomDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const newItem: DocumentItem = {
      id: `custom-${Date.now()}`,
      category: newCategory,
      title: newTitle.trim(),
      requirementStatus: 'RECOMMENDED_NON_MANDATORY',
      progressStatus: 'NOT_STARTED',
      description: 'Custom applicant-added supporting item (not classified as officially mandatory).',
      statutoryBasis: 'Applicant Custom Evidence (Recommended / Non-Mandatory)',
      notes: '',
      isCustom: true,
    };
    setDocuments((prev) => [...prev, newItem]);
    setNewTitle('');
  };

  const acquiredCount = documents.filter(
    (d) => d.progressStatus === 'ACQUIRED' || d.progressStatus === 'REVIEWED'
  ).length;
  const progressPercent = documents.length > 0 ? Math.round((acquiredCount / documents.length) * 100) : 0;

  const formatClassificationLabel = (status: RequirementClassification): string => {
    switch (status) {
      case 'REQUIRED_VERIFIED':
        return 'Officially required';
      case 'CONDITIONAL_VERIFIED':
        return 'Required only in specified circumstances';
      case 'RECOMMENDED_NON_MANDATORY':
        return 'Recommended, not mandatory';
      case 'AWAITING_VERIFICATION':
        return 'Not officially verified';
      case 'NOT_APPLICABLE':
        return 'Not applicable';
    }
  };

  const exportPDF = async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(11, 61, 145);
    doc.text('VisaApply.org - Destination Document Checklist', 14, 20);

    doc.setFontSize(9.5);
    doc.setTextColor(80, 80, 80);
    doc.text(
      `Destination: ${destination} | Category: ${visaCategory} | Verified: ${activeSpec.lastVerifiedDate}`,
      14,
      28
    );
    doc.text(`Official Source: ${activeSpec.officialSourceUrl}`, 14, 34);

    let y = 44;
    doc.setFontSize(10.5);
    doc.setTextColor(0, 0, 0);

    documents.forEach((item, idx) => {
      if (y > 265) {
        doc.addPage();
        y = 20;
      }
      doc.setFont('helvetica', 'bold');
      doc.text(
        `${idx + 1}. [${formatClassificationLabel(item.requirementStatus)}] ${item.title}`,
        14,
        y
      );
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      const descLines = doc.splitTextToSize(`Basis: ${item.statutoryBasis} — ${item.description}`, 180);
      doc.text(descLines, 16, y);
      y += descLines.length * 4.5 + 3;
      if (item.notes) {
        doc.text(`Notes: ${item.notes}`, 16, y);
        y += 5;
      }
      doc.setFontSize(10.5);
    });

    if (y > 265) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(8);
    doc.setTextColor(120, 40, 40);
    const discLines = doc.splitTextToSize(`Disclaimer: ${activeSpec.disclaimer}`, 180);
    doc.text(discLines, 14, y + 6);

    doc.save(`VisaApply_Document_Checklist_${destination}_${uiLang}.pdf`);
  };

  const renderRequirementBadge = (status: RequirementClassification) => {
    switch (status) {
      case 'REQUIRED_VERIFIED':
        return (
          <span className="px-2.5 py-1 bg-rose-100 text-rose-800 rounded-md text-[11px] font-extrabold uppercase">
            Officially Required
          </span>
        );
      case 'CONDITIONAL_VERIFIED':
        return (
          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-md text-[11px] font-extrabold uppercase">
            Required Only in Specified Circumstances
          </span>
        );
      case 'RECOMMENDED_NON_MANDATORY':
        return (
          <span className="px-2.5 py-1 bg-blue-100 text-[#0B3D91] rounded-md text-[11px] font-extrabold uppercase">
            Recommended, Not Mandatory
          </span>
        );
      case 'AWAITING_VERIFICATION':
        return (
          <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-md text-[11px] font-extrabold uppercase">
            Not Officially Verified
          </span>
        );
      case 'NOT_APPLICABLE':
        return (
          <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-[11px] font-extrabold uppercase">
            Not Applicable
          </span>
        );
    }
  };

  const renderProgressBadge = (status: ApplicantProgressStatus) => {
    switch (status) {
      case 'NOT_STARTED':
        return (
          <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md text-[11px] font-extrabold uppercase">
            Not Started
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-[11px] font-extrabold uppercase">
            In Progress
          </span>
        );
      case 'ACQUIRED':
        return (
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-md text-[11px] font-extrabold uppercase">
            Acquired
          </span>
        );
      case 'REVIEWED':
        return (
          <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-md text-[11px] font-extrabold uppercase">
            Reviewed
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <div className="bg-[#0B3D91] text-white py-10 px-4 sm:px-6 lg:px-8 shadow-lg">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <button
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white text-xs sm:text-sm font-medium mb-3 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back to VisaApply.org Home
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center border border-white/20 shrink-0">
                <FileText className="w-6 h-6 text-blue-200" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  Smart Visa Document Checklist &amp; Evidence Governance
                </h1>
                <p className="text-xs sm:text-sm text-blue-100 mt-1">
                  Destination- and category-specific checklists distinguishing Officially Required, Conditional, Recommended, and Unverified items.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white/10 border border-white/20 px-4 py-3 rounded-2xl backdrop-blur-sm text-right shrink-0">
            <span className="text-xs text-blue-200 font-semibold block uppercase tracking-wider">Vault Progress</span>
            <span className="text-2xl font-black text-white">{progressPercent}%</span>
            <span className="text-[11px] text-blue-200 block">
              {acquiredCount} of {documents.length} Acquired/Reviewed
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Official Source & Requirements-Can-Change Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 text-xs text-blue-950 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-black uppercase tracking-wider flex items-center gap-2 text-[#0B3D91]">
              <ShieldCheck className="w-4 h-4" /> Official Source: {activeSpec.officialSourceName}
            </div>
            <div className="flex items-center gap-3">
              <span className="font-bold text-slate-600">Last Verified: {activeSpec.lastVerifiedDate}</span>
              <a
                href={activeSpec.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-extrabold text-[#0B3D91] hover:underline"
              >
                <span>Open Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
          <p className="leading-relaxed flex items-start gap-2 text-slate-700 font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{activeSpec.disclaimer}</span>
          </p>
        </div>

        {/* Controls & Export */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full sm:w-auto">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                Target Destination
              </label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
              >
                <option value="US">🇺🇸 United States</option>
                <option value="GB">🇬🇧 United Kingdom</option>
                <option value="CA">🇨🇦 Canada</option>
                <option value="EU">🇪🇺 Schengen Area</option>
                <option value="AU">🇦🇺 Australia</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                Visa Category
              </label>
              <select
                value={visaCategory}
                onChange={(e) => setVisaCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
              >
                <option value="B1/B2 Tourist / Visitor Visa">Tourist / Visitor Visa</option>
                <option value="Student Visa (F-1/Tier 4)">Student Visa</option>
                <option value="Skilled Work Permit">Skilled Work Permit</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                Interface Language ({SUPPORTED_LANGUAGES_10.length ? '15 Supported' : 'EN'})
              </label>
              <select
                value={uiLang}
                onChange={(e) => setUiLang(e.target.value as SupportedLangCode)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
              >
                <option value="en">English (en)</option>
                <option value="hi">Hindi - हिन्दी (hi)</option>
                <option value="de">German - Deutsch (de)</option>
                <option value="es">Spanish - Español (es)</option>
                <option value="pl">Polish - Polski (pl)</option>
                <option value="fr">French - Français (fr)</option>
                <option value="ar">Arabic - العربية (ar)</option>
                <option value="ru">Russian - Русский (ru)</option>
                <option value="zh">Chinese - 中文 (zh)</option>
                <option value="ja">Japanese - 日本語 (ja)</option>
                <option value="pt">Portuguese - Português (pt)</option>
                <option value="it">Italian - Italiano (it)</option>
                <option value="nl">Dutch - Nederlands (nl)</option>
                <option value="tr">Turkish - Türkçe (tr)</option>
                <option value="ko">Korean - 한국어 (ko)</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => setShowPrintModal(true)}
              className="flex-1 sm:flex-none px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print / HTML View
            </button>
            <button
              onClick={exportPDF}
              className="flex-1 sm:flex-none px-6 py-3 bg-[#0B3D91] hover:bg-[#082e6d] text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Export PDF
            </button>
          </div>
        </div>

        {/* Multilingual Unicode / Script Notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-xs text-amber-900 space-y-2">
          <div className="flex items-center gap-2 font-black uppercase tracking-wider">
            <Info className="w-4 h-4 text-amber-700" /> {ui?.navHome ? 'Multilingual Script & Evidence Governance Notice' : 'Evidence Governance Notice'}
          </div>
          <p className="leading-relaxed">
            Items are grouped into four transparent levels: <strong>Officially Required</strong>, <strong>Required Only in Specified Circumstances</strong>, <strong>Recommended, Not Mandatory</strong>, and <strong>Not Officially Verified</strong>. For non-Latin scripts, use Print / HTML View for full Unicode fidelity.
          </p>
        </div>

        {/* Add Custom Document */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-4">
            Add Custom Supporting Document (Defaults to Recommended, Not Mandatory)
          </h3>
          <form onSubmit={addCustomDocument} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Document title (e.g., Sponsor Affidavit)..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
            >
              <option value="Additional Supporting Evidence">Additional Supporting Evidence</option>
              <option value="Proof of Funds">Proof of Funds</option>
              <option value="Employment Proof">Employment Proof</option>
              <option value="Civil Status Documents">Civil Status Documents</option>
            </select>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" /> Add Item
            </button>
          </form>
        </div>

        {/* Document List */}
        <div className="space-y-4">
          {documents.map((item, idx) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:border-slate-300 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black text-slate-400 uppercase">#{idx + 1}</span>
                  <span className="px-2.5 py-1 bg-blue-50 text-[#0B3D91] rounded-md text-[11px] font-extrabold uppercase">
                    {item.category}
                  </span>
                  {renderRequirementBadge(item.requirementStatus)}
                  {renderProgressBadge(item.progressStatus)}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => removeDocument(item.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    title="Remove Document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-base sm:text-lg font-black text-slate-900">{item.title}</h4>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{item.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-500 uppercase mb-1.5">
                    Requirement Classification
                  </label>
                  <select
                    value={item.requirementStatus}
                    onChange={(e) =>
                      updateRequirementStatus(item.id, e.target.value as RequirementClassification)
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                  >
                    <option value="REQUIRED_VERIFIED">Officially required</option>
                    <option value="CONDITIONAL_VERIFIED">Required only in specified circumstances</option>
                    <option value="RECOMMENDED_NON_MANDATORY">Recommended, not mandatory</option>
                    <option value="AWAITING_VERIFICATION">Not officially verified</option>
                    <option value="NOT_APPLICABLE">Not applicable</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-500 uppercase mb-1.5">
                    Applicant Progress Status
                  </label>
                  <select
                    value={item.progressStatus}
                    onChange={(e) =>
                      updateProgressStatus(item.id, e.target.value as ApplicantProgressStatus)
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                  >
                    <option value="NOT_STARTED">NOT_STARTED</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="ACQUIRED">ACQUIRED</option>
                    <option value="REVIEWED">REVIEWED</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#0B3D91]" /> Basis:{' '}
                  <span className="font-bold text-slate-700">{item.statutoryBasis}</span>
                </div>
                <div className="w-full sm:w-auto">
                  <input
                    type="text"
                    placeholder="Add personal notes / file reference..."
                    value={item.notes}
                    onChange={(e) => updateNotes(item.id, e.target.value)}
                    className="w-full sm:w-64 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Print / HTML View Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  VisaApply.org - Destination Document Checklist Report
                </h2>
                <p className="text-xs text-slate-500">
                  Destination: {destination} | Visa: {visaCategory} | Source: {activeSpec.officialSourceName}
                </p>
              </div>
              <button
                onClick={() => setShowPrintModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 space-y-1">
                <div>
                  <span className="font-bold">Summary:</span> {acquiredCount} of {documents.length} items acquired/reviewed ({progressPercent}%).
                </div>
                <div>{activeSpec.disclaimer}</div>
              </div>

              {documents.map((item, i) => (
                <div key={item.id} className="p-4 border border-slate-200 rounded-xl space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-black text-[#0B3D91]">
                      #{i + 1} [{item.category}]
                    </span>
                    <span className="font-bold text-slate-700">
                      {formatClassificationLabel(item.requirementStatus)} | Progress: {item.progressStatus}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900">{item.title}</h4>
                  <p className="text-xs text-slate-600">{item.description}</p>
                  <p className="text-[11px] text-slate-500 font-medium">Basis: {item.statutoryBasis}</p>
                  {item.notes && <p className="text-[11px] text-emerald-700 font-bold">Notes: {item.notes}</p>}
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                onClick={() => window.print()}
                className="px-6 py-2.5 bg-[#0B3D91] text-white font-bold text-xs rounded-xl hover:bg-[#082e6d] cursor-pointer"
              >
                Print Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default DocumentChecklistPage;
