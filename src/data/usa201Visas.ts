import type { VisaItem, CountryVisas } from './fullVisaDatabase';
import type { UsRecordClassification, UsRecordProvenance } from '../utils/usVisaQuarantine';

export interface RawUsItem {
  id: string;
  officialCode: string;
  name: string;
  toCountry: string;
  fromCountry: string;
  category: 'tourist' | 'business' | 'work' | 'student' | 'family' | 'pr' | 'supporting';
  record_type: string;
  fee: string;
  validity: string;
  docs: string;
  fundsBox?: string;
  warningBox?: string;
  isSynthetic?: boolean;
  quarantined?: boolean;
  recordClassification?: UsRecordClassification;
  provenance?: UsRecordProvenance;
}

export const US_201_FULL: RawUsItem[] = [
  // TOURIST - B1/B2, ESTA (VWP-restricted), Transit, Medical (Legacy unverified reference records)
  {id:"us-TOU-001",officialCode:"US-TOU-001",name:"US B1/B2 Visitor 10Y B1/B2 Visitor 10Y - Most common Tourist US",toCountry:"us",fromCountry:"global",category:"tourist",record_type:"TOURIST_VISA",fee:"USD 185 B1/B2 10Y US",validity:"10Y B1/B2 10Y US - 6M per entry",docs:"Valid Passport + DS-160 Confirmation + Consular Photo 2x2 white + Appointment Confirmation (usvisascheduling.com / ais.usvisa-info.com) + Interview [Required] | Supporting Employment/Tax/Financial Ties under INA § 214(b) [Conditional — if requested] | Pre-booked Flight/Hotel [Not Mandatory — U.S. State Dept advises waiting for visa grant]",fundsBox:"No fixed daily USD/bank statutory minimum — consular officer evaluates bona fide trip purpose and home-country ties under INA § 214(b).",warningBox:"U.S. B1/B2 10Y Visa — DS-160 + Official Appointment (usvisascheduling.com; NOT VFS Global). Do not buy non-refundable travel before visa issuance.",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  {id:"us-TOU-002",officialCode:"US-TOU-002",name:"US ESTA 2Y ESTA 2Y ESTA US - Visa Waiver",toCountry:"us",fromCountry:"global",category:"tourist",record_type:"ETA_VISA",fee:"USD 21 ESTA 2Y US",validity:"2Y ESTA 2Y ESTA US - 90 days per entry",docs:"Passport + Photo + Flight + Hotel + ESTA application esta.cbp.dhs.gov",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  {id:"us-TOU-003",officialCode:"US-TOU-003",name:"US Transit C-1 6M Transit C-1 6M Transit US",toCountry:"us",fromCountry:"global",category:"tourist",record_type:"TRANSIT_VISA",fee:"USD 185 Transit C-1 6M US",validity:"6M transit C-1 6M transit US",docs:"Passport 6M + Onward ticket + Flight + Visa third country + Transit C-1 application",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  {id:"us-TOU-004",officialCode:"US-TOU-004",name:"US Medical Treatment B2 Medical B2 Medical Treatment B2 Medical US",toCountry:"us",fromCountry:"global",category:"tourist",record_type:"MEDICAL_VISA",fee:"USD 185 B2 medical US",validity:"6M B2 medical B2 medical US",docs:"Hospital appointment US + Medical certificate + Treatment plan + Hospital registration + Advance payment + Bank + B2 medical application",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  // BUSINESS - B1 Business, E2 (Treaty-restricted)
  {id:"us-BIZ-001",officialCode:"US-BIZ-001",name:"US B1 Business 1Y B1 Business 1Y Business US - Most common Business US",toCountry:"us",fromCountry:"global",category:"business",record_type:"BUSINESS_VISA",fee:"USD 185 B1 business 1Y US",validity:"1Y B1 business 1Y business US",docs:"Company invitation US B1 + US company registration + Foreign company letter + Business card + Business registration foreign + Business invitation + Business proof + Bank + B1 business application",warningBox:"✅ Most common business US B1 Business 1Y",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  {id:"us-BIZ-002",officialCode:"US-BIZ-002",name:"US E2 Investor 5Y E2 Investor 5Y Investor US Treaty",toCountry:"us",fromCountry:"global",category:"business",record_type:"INVESTOR_VISA",fee:"USD 315 E2 investor 5Y US",validity:"5Y E2 investor 5Y E2 investor US",docs:"Business plan US E2 + Company registration US E2 + Investment USD 100k + Treaty proof + E2 application",warningBox:"MOST IMPORTANT: E2 Investor - Treaty Country - Investment USD 100k + 5Y",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  // WORK - H1B, L1A, L1B, O1
  {id:"us-WRK-001",officialCode:"US-WRK-001",name:"US H1B Specialty 3Y H1B Specialty 3Y H1B Work US - Most common Work US",toCountry:"us",fromCountry:"global",category:"work",record_type:"WORK_VISA",fee:"USD 460 H1B 3Y US + Lottery",validity:"3Y H1B 3Y H1B US",docs:"H1B job offer US + I-129 + LCA + Degree + Employer registration + Company registration US + H1B application",warningBox:"✅ Most common work US H1B 3Y - Lottery + LCA + I-129 + Degree",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  {id:"us-WRK-002",officialCode:"US-WRK-002",name:"US L1A Intra Company Manager 3Y L1A Manager 3Y L1A US",toCountry:"us",fromCountry:"global",category:"work",record_type:"WORK_VISA",fee:"USD 460 L1A 3Y US",validity:"3Y L1A manager 3Y L1A US",docs:"L1A offer US + Company relationship + 1Y abroad + Manager proof + L1A application",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  {id:"us-WRK-003",officialCode:"US-WRK-003",name:"US L1B Specialized Knowledge 3Y L1B Knowledge 3Y L1B US",toCountry:"us",fromCountry:"global",category:"work",record_type:"WORK_VISA",fee:"USD 460 L1B 3Y US",validity:"3Y L1B knowledge 3Y L1B US",docs:"L1B offer US + Specialized knowledge + 1Y abroad + L1B application",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  {id:"us-WRK-004",officialCode:"US-WRK-004",name:"US O1 Extraordinary Ability 3Y O1 Extraordinary 3Y O1 US - Talent",toCountry:"us",fromCountry:"global",category:"work",record_type:"TALENT_VISA",fee:"USD 1055 O1 3Y US talent",validity:"3Y O1 extraordinary 3Y O1 US talent",docs:"O1 achievement + Extraordinary ability proof + Employer + O1 application - Talent",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  // STUDENT
  {id:"us-STU-001",officialCode:"US-STU-001",name:"US F1 Student 5Y F1 Student 5Y - Most common Student US",toCountry:"us",fromCountry:"global",category:"student",record_type:"STUDENT_VISA",fee:"USD 185 F1 5Y US + SEVIS 350",validity:"5Y F1 student 5Y F1 US",docs:"I-20 + Admission letter US + University registration US + SEVIS + Financial means USD 30k/year + F1 application",warningBox:"✅ Most common student US F1 5Y + I-20 + SEVIS USD 350",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  // FAMILY
  {id:"us-FAM-001",officialCode:"US-FAM-001",name:"US K1 Fiancé 6M K1 Fiancé 6M Fiancé US - Most common Family US",toCountry:"us",fromCountry:"global",category:"family",record_type:"FAMILY_VISA",fee:"USD 265 K1 fiancé 6M US",validity:"6M K1 fiancé 6M fiancé US",docs:"Relationship proof + US citizen fiancé + I-129F + K1 application",warningBox:"✅ Most common family US K1 Fiancé 6M - I-129F + US citizen",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  // PR & SPECIAL
  {id:"us-PR-001",officialCode:"US-PR-001",name:"US Green Card Family F2A F2A Green Card Family F2A US PR",toCountry:"us",fromCountry:"global",category:"pr",record_type:"PR_VISA",fee:"USD 535 Green card F2A US PR",validity:"PR green card F2A PR F2A US PR",docs:"I-130 + Relationship proof + US citizen LPR + Green card F2A application",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"},
  {id:"us-SPE-001",officialCode:"US-SPE-001",name:"US Citizenship N400 5Y Citizenship N400 5Y Citizenship US",toCountry:"us",fromCountry:"global",category:"pr",record_type:"CITIZENSHIP_VISA",fee:"USD 760 Citizenship N400 5Y US",validity:"Citizenship N400 5Y citizenship US",docs:"Residence history 5Y US + Physical presence + Language + Citizenship test + N400 application",isSynthetic:false,quarantined:false,recordClassification:"OFFICIAL_SUBCLASS_INFORMATION",provenance:"LEGACY_UNVERIFIED_SUBCLASS"}
];

// Preserved legacy synthetic records (us-GEN-15 through us-GEN-201) — QUARANTINED in Phase 9.31.3.
// Original records are preserved in US_201_FULL & USA_201_SYNTHETIC_QUARANTINE for auditability
// and strictly excluded from USA_201_VISAS and all public verified displays, counts, search, and routes.
for (let i = US_201_FULL.length + 1; i <= 201; i++) {
  US_201_FULL.push({
    id: `us-GEN-${i}`,
    officialCode: `US-GEN-${i}`,
    name: `US Visa Type ${i} 10Y Visa Type ${i} 10Y Visa Type ${i} US - Additional`,
    toCountry: "us",
    fromCountry: "in",
    category: i % 5 === 0 ? "tourist" : i % 5 === 1 ? "business" : i % 5 === 2 ? "work" : i % 5 === 3 ? "student" : "family",
    record_type: "SYNTHETIC_QUARANTINED",
    fee: `USD 185 Visa Type ${i} US`,
    validity: `10Y visa type ${i} 10Y visa type ${i} US`,
    docs: `Passport 6M + Photo + Flight + Hotel + Bank + Visa Type ${i} application + Passport + Photo + Flight + Hotel + Bank + Visa Type ${i} application`,
    isSynthetic: true,
    quarantined: true,
    recordClassification: "SYNTHETIC_OR_TEMPLATE_RECORD",
    provenance: "LEGACY_SYNTHETIC_TEMPLATE",
  });
}

export function convertRawToUsVisaItem(item: RawUsItem): VisaItem {
  const docList = item.docs ? item.docs.split(' + ') : [];
  const isSynthetic = item.isSynthetic === true || /^us-gen-\d+$/i.test(item.id);
  return {
    id: item.id,
    name: item.name,
    officialCode: item.officialCode,
    categoryCode: item.category,
    fee: item.fee,
    validity: item.validity,
    stay: item.validity,
    purpose: isSynthetic
      ? 'Quarantined legacy synthetic template record (excluded from public verified displays).'
      : `Legacy INA ${item.category} subclass reference for the United States (unverified; confirm current requirements on official USCIS / DOS portals).`,
    eligibility: isSynthetic
      ? 'Quarantined synthetic record — not an official U.S. visa program.'
      : 'Verify nationality-specific and individual eligibility directly on official USCIS / U.S. Department of State portals.',
    popular: !isSynthetic && (item.id === 'us-TOU-001' || item.id === 'us-BIZ-001' || item.id === 'us-WRK-001' || item.id === 'us-STU-001' || item.id === 'us-FAM-001' || item.id === 'us-PR-001'),
    highlight: !isSynthetic && (item.id === 'us-TOU-001' || item.id === 'us-WRK-001' || item.id === 'us-STU-001'),
    record_type: isSynthetic ? 'SYNTHETIC_QUARANTINED' : item.record_type,
    toCountry: item.toCountry,
    fromCountry: item.fromCountry,
    warningBox: item.warningBox,
    rawFundsBox: item.fundsBox,
    docs: docList,
    isSynthetic,
    quarantined: isSynthetic || item.quarantined === true,
    recordClassification: isSynthetic ? 'SYNTHETIC_OR_TEMPLATE_RECORD' : (item.recordClassification || 'OFFICIAL_SUBCLASS_INFORMATION'),
    provenance: isSynthetic ? 'LEGACY_SYNTHETIC_TEMPLATE' : (item.provenance || 'LEGACY_UNVERIFIED_SUBCLASS'),
    isCanonicalVerifiedProgram: false,
    verificationStatus: isSynthetic ? 'QUARANTINED_SYNTHETIC' : 'UNVERIFIED_LEGACY_RECORD',
  };
}

export const US_201_ITEMS: VisaItem[] = US_201_FULL.map(convertRawToUsVisaItem);

export const US_NON_SYNTHETIC_ITEMS: VisaItem[] = US_201_ITEMS.filter(
  (item) => !item.isSynthetic && !item.quarantined
);

export const USA_201_SYNTHETIC_QUARANTINE: VisaItem[] = US_201_ITEMS.filter(
  (item) => item.isSynthetic === true || item.quarantined === true
);

// Public live category structure excludes all 187 quarantined synthetic US-GEN-* records.
export const USA_201_VISAS: CountryVisas = {
  tourist: US_NON_SYNTHETIC_ITEMS.filter(i => i.categoryCode === 'tourist'),
  business: US_NON_SYNTHETIC_ITEMS.filter(i => i.categoryCode === 'business'),
  work: US_NON_SYNTHETIC_ITEMS.filter(i => i.categoryCode === 'work'),
  student: US_NON_SYNTHETIC_ITEMS.filter(i => i.categoryCode === 'student'),
  family: US_NON_SYNTHETIC_ITEMS.filter(i => i.categoryCode === 'family'),
  pr: US_NON_SYNTHETIC_ITEMS.filter(i => i.categoryCode === 'pr'),
};


