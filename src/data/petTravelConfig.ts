export const PET_TRAVEL_ROUTE_PATH = '/pet-travel';

export const PET_TRAVEL_TITLE =
  'Pet Travel, Rabies Titer Timeline & Airline Pet Policy Hub (2026) | VisaApply';

export const PET_TRAVEL_DESCRIPTION =
  'Plan international pet relocation in 2026. Use our free Rabies Titer (RNATT) countdown calculator, check microchip & waiting-period rules, and compare official pet import requirements.';

export const PET_TRAVEL_CANONICAL_URL = `https://www.visaapply.org${PET_TRAVEL_ROUTE_PATH}`;

export const PET_TRAVEL_BREADCRUMB_NAME = 'Pet Travel Hub';

export const PET_TRAVEL_H1 = 'Pet Travel, Rabies Titer Timeline & Airline Pet Policy Hub';

export const PET_TRAVEL_QUICK_ANSWER =
  'International pet travel follows five core steps: implant an ISO 15-digit microchip, give a rabies vaccine afterward, take an RNATT rabies titer blood test if required, complete the mandatory waiting period, and obtain an official veterinary health certificate before flying. Exact deadlines, quarantine rules, and cabin limits vary by country and airline.';

export const PET_TRAVEL_FAQ_HEADING =
  'Frequently Asked Questions — International Pet Travel & Rabies Titer Rules';

export interface PetTravelFaqItem {
  question: string;
  answer: string;
}

export const PET_TRAVEL_FAQS: ReadonlyArray<PetTravelFaqItem> = [
  {
    question: 'How long is a Rabies Titer (RNATT) blood test valid for international pet travel?',
    answer:
      'Under EU and UK frameworks, a passing RNATT rabies antibody titer result (at least 0.5 IU/mL from an approved laboratory) generally remains valid for the lifetime of the pet as long as rabies booster vaccinations are kept strictly continuous without any lapse. Some strict rabies-free jurisdictions such as Japan impose a maximum validity window (typically 2 years from the blood draw date) regardless of boosters, so always confirm current rules with the destination veterinary authority.',
  },
  {
    question: 'Why must the ISO 15-digit microchip be implanted before the rabies vaccination?',
    answer:
      'Official import authorities require positive identity verification linking the pet to its medical record. If a rabies vaccination is administered before an ISO 11784/11785 15-digit microchip is implanted and scanned, the vaccine is usually treated as invalid for international import purposes, forcing you to revaccinate and restart the RNATT waiting period from scratch.',
  },
  {
    question: 'What is the difference between in-cabin, manifest cargo, and checked baggage for pets?',
    answer:
      'In-cabin travel allows small dogs and cats in a soft-sided carrier that fits under the seat, usually subject to combined weight limits around 7–8 kg (15–17 lb) depending on the airline. Checked baggage travels in a climate-controlled pressurized hold on the same flight as the passenger. Manifest air cargo ships separately via an approved cargo terminal and is mandatory on specific routes (such as arrivals into the UK, Australia, or New Zealand) or for larger breeds.',
  },
];

export type PetOriginRiskCategory =
  | 'listed_low_risk'
  | 'high_risk_unlisted'
  | 'domestic_standard';

export type PetType = 'dog' | 'cat';

export type MicrochipStatus = 'already_microchipped' | 'needs_iso_microchip';

export type DestinationWaitStandard = 'standard_90' | 'strict_180';

export interface PetTimelineInput {
  travelDateIso: string; // YYYY-MM-DD
  originRisk: PetOriginRiskCategory;
  petType: PetType;
  microchipStatus: MicrochipStatus;
  waitStandard: DestinationWaitStandard;
}

export interface PetTimelineStep {
  id: string;
  order: number;
  title: string;
  targetDateIso: string;
  windowLabel: string;
  daysBeforeTravel: number;
  statusNote: string;
  description: string;
  isConditional?: boolean;
  isPast?: boolean;
}

export interface PetTimelineResult {
  travelDateIso: string;
  daysUntilTravel: number;
  earliestRecommendedPrepDateIso: string;
  hasScheduleRisk: boolean;
  riskSummary: string;
  totalLeadDays: number;
  steps: PetTimelineStep[];
}

export const ORIGIN_RISK_OPTIONS: ReadonlyArray<{
  value: PetOriginRiskCategory;
  label: string;
  shortDesc: string;
}> = [
  {
    value: 'high_risk_unlisted',
    label: 'High-Risk / Unlisted Country',
    shortDesc: 'Typically requires RNATT titer blood draw plus 90-day or 180-day post-test wait.',
  },
  {
    value: 'listed_low_risk',
    label: 'Rabies-Free / Listed Low-Risk',
    shortDesc: 'Generally skips the RNATT wait for listed corridors; still requires microchip, vaccine & certificate.',
  },
  {
    value: 'domestic_standard',
    label: 'EU / UK / US Domestic-Style Standard',
    shortDesc: 'Standard microchip, active rabies vaccination (21-day immunity wait), and endorsement window.',
  },
];

export const OFFICIAL_PET_PORTALS: ReadonlyArray<{
  region: string;
  authority: string;
  url: string;
  domain: string;
  summary: string;
}> = [
  {
    region: 'European Union',
    authority: 'European Commission (DG SANTE)',
    url: 'https://food.ec.europa.eu/animals/movement-pets_en',
    domain: 'food.ec.europa.eu',
    summary: 'ISO microchip, valid rabies vaccine, 21-day wait (listed), or RNATT + 3-month wait (unlisted).',
  },
  {
    region: 'United Kingdom',
    authority: 'GOV.UK / APHA',
    url: 'https://www.gov.uk/bring-pet-to-great-britain',
    domain: 'gov.uk',
    summary: 'Microchip, rabies vaccine, GB health certificate, tapeworm treatment for dogs, and approved routes.',
  },
  {
    region: 'United States',
    authority: 'CDC & USDA APHIS',
    url: 'https://www.cdc.gov/importation/dogs/index.html',
    domain: 'cdc.gov',
    summary: 'Age, microchip, CDC Dog Import Form, and high-risk country rabies vaccination & facility rules.',
  },
  {
    region: 'Japan',
    authority: 'MAFF Animal Quarantine Service',
    url: 'https://www.maff.go.jp/aqs/english/animal/dog/import-other.html',
    domain: 'maff.go.jp',
    summary: 'ISO microchip, two rabies vaccines, RNATT test, 180-day wait, and 40-day advance notification.',
  },
  {
    region: 'Australia',
    authority: 'DAFF Biosecurity',
    url: 'https://www.agriculture.gov.au/biosecurity-trade/cats-dogs',
    domain: 'agriculture.gov.au',
    summary: 'Strict import permit, approved country group rules, RNATT testing, and post-entry quarantine.',
  },
  {
    region: 'Canada',
    authority: 'CFIA',
    url: 'https://inspection.canada.ca/en/importing-food-plants-animals/pets',
    domain: 'inspection.canada.ca',
    summary: 'Species-specific entry documents, rabies vaccination certificate, and commercial vs. personal rules.',
  },
];

export const AIRLINE_POLICY_COMPARISON: ReadonlyArray<{
  mode: string;
  typicalLimit: string;
  carrierStandard: string;
  notes: string;
}> = [
  {
    mode: 'In-Cabin',
    typicalLimit: 'Approx. 7–8 kg (15–17 lb) combined pet + bag',
    carrierStandard: 'Ventilated soft-sided carrier fitting under seat',
    notes: 'Subject to per-cabin quotas, breed limits, and airline route bans (e.g., UK arrivals).',
  },
  {
    mode: 'Checked Baggage (Hold)',
    typicalLimit: 'Often up to 32–45 kg combined (carrier-dependent)',
    carrierStandard: 'IATA LAR CR1/CR82 rigid crate with metal bolts & water bowls',
    notes: 'Travels on the same flight in a pressurized, temperature-controlled compartment.',
  },
  {
    mode: 'Manifest Air Cargo',
    typicalLimit: 'All sizes; required for large breeds or strict countries',
    carrierStandard: 'IATA LAR rigid crate + Air Waybill (AWB)',
    notes: 'Mandatory for destinations such as UK, Australia, and New Zealand; booked via cargo desk.',
  },
];

function parseIsoUtc(dateIso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function formatIsoDateUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysUtc(base: Date, deltaDays: number): Date {
  return new Date(base.getTime() + deltaDays * 86_400_000);
}

export function formatHumanDate(dateIso: string): string {
  const dt = parseIsoUtc(dateIso);
  if (!dt) return dateIso;
  return dt.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getDefaultPetTravelDateIso(offsetDays = 210): string {
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  return formatIsoDateUtc(addDaysUtc(todayUtc, offsetDays));
}

export function computePetTravelTimeline(input: PetTimelineInput): PetTimelineResult {
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const fallbackTravel = addDaysUtc(todayUtc, 210);
  const travelDate = parseIsoUtc(input.travelDateIso) || fallbackTravel;
  const travelDateIso = formatIsoDateUtc(travelDate);
  const daysUntilTravel = Math.round((travelDate.getTime() - todayUtc.getTime()) / 86_400_000);

  const isDog = input.petType === 'dog';
  const speciesLabel = isDog ? 'Dog' : 'Cat';
  const needsMicrochip = input.microchipStatus === 'needs_iso_microchip';
  const healthCertDaysBefore = 7; // Center of standard 5–10 day endorsement window
  const healthCertStartDaysBefore = 10;
  const healthCertEndDaysBefore = 5;

  const waitingDays =
    input.originRisk === 'high_risk_unlisted'
      ? input.waitStandard === 'strict_180'
        ? 180
        : 90
      : 0;

  const postVaccineWaitDays = input.originRisk === 'high_risk_unlisted' ? 30 : 21;

  // Backward anchor from travel date
  const titerDrawDaysBefore = input.originRisk === 'high_risk_unlisted' ? waitingDays : null;
  const vaccineDaysBefore =
    input.originRisk === 'high_risk_unlisted'
      ? waitingDays + postVaccineWaitDays
      : postVaccineWaitDays;
  const microchipDaysBefore = needsMicrochip ? vaccineDaysBefore + 2 : vaccineDaysBefore;

  const microchipDate = addDaysUtc(travelDate, -microchipDaysBefore);
  const vaccineDate = addDaysUtc(travelDate, -vaccineDaysBefore);
  const healthCertDate = addDaysUtc(travelDate, -healthCertDaysBefore);
  const healthCertStart = addDaysUtc(travelDate, -healthCertStartDaysBefore);
  const healthCertEnd = addDaysUtc(travelDate, -healthCertEndDaysBefore);

  const steps: PetTimelineStep[] = [];

  steps.push({
    id: 'microchip',
    order: 1,
    title: 'ISO 11784/11785 15-Digit Microchip Implantation',
    targetDateIso: formatIsoDateUtc(microchipDate),
    windowLabel: needsMicrochip
      ? `Complete on or before ${formatHumanDate(formatIsoDateUtc(microchipDate))}`
      : `Confirm readable ISO chip before ${formatHumanDate(formatIsoDateUtc(vaccineDate))}`,
    daysBeforeTravel: microchipDaysBefore,
    statusNote: needsMicrochip ? 'Action required before vaccination' : 'Already microchipped — verify scan',
    description: needsMicrochip
      ? `Implant an ISO 11784/11785 15-digit microchip before administering the ${speciesLabel.toLowerCase()} rabies vaccine. Confirm the scanner reads the exact number and record it verbatim on all vaccination records.`
      : `Have your accredited veterinarian scan the existing microchip and confirm it is ISO 11784/11785 15-digit compliant before the rabies vaccination date used for travel.`,
    isPast: needsMicrochip && microchipDate.getTime() < todayUtc.getTime(),
  });

  steps.push({
    id: 'rabies-vaccine',
    order: 2,
    title: 'Primary Rabies Vaccination Window',
    targetDateIso: formatIsoDateUtc(vaccineDate),
    windowLabel: `On or before ${formatHumanDate(formatIsoDateUtc(vaccineDate))}`,
    daysBeforeTravel: vaccineDaysBefore,
    statusNote:
      input.originRisk === 'high_risk_unlisted'
        ? `At least ${postVaccineWaitDays} days before RNATT blood draw`
        : 'At least 21 days before departure',
    description:
      input.originRisk === 'high_risk_unlisted'
        ? `Administer an inactivated or approved rabies vaccine after microchipping. Record vaccine brand, batch/lot number, administration date, and expiry date. Wait ${postVaccineWaitDays} days before drawing blood for the RNATT test.`
        : `Ensure your ${speciesLabel.toLowerCase()} has a valid primary rabies vaccination (or uninterrupted booster) administered after microchipping, with at least 21 days elapsed before departure for listed/domestic-style standards.`,
    isPast: vaccineDate.getTime() < todayUtc.getTime(),
  });

  if (titerDrawDaysBefore !== null) {
    const titerDrawDate = addDaysUtc(travelDate, -titerDrawDaysBefore);
    steps.push({
      id: 'rnatt-draw',
      order: 3,
      title: 'RNATT Rabies Titer Blood Draw',
      targetDateIso: formatIsoDateUtc(titerDrawDate),
      windowLabel: `Target draw by ${formatHumanDate(formatIsoDateUtc(titerDrawDate))}`,
      daysBeforeTravel: titerDrawDaysBefore,
      statusNote: 'Approved reference laboratory required (≥ 0.5 IU/mL)',
      description: `Schedule an accredited veterinarian to draw serum at least ${postVaccineWaitDays} days after the rabies vaccination and submit it to an EU/WOAH-approved laboratory for the Rabies Neutralising Antibody Titration Test (RNATT).`,
      isPast: titerDrawDate.getTime() < todayUtc.getTime(),
    });

    const waitCompleteDate = addDaysUtc(titerDrawDate, waitingDays);
    steps.push({
      id: 'waiting-period',
      order: 4,
      title:
        input.waitStandard === 'strict_180'
          ? 'Mandatory 180-Day Post-Test Waiting Period'
          : 'Mandatory 90-Day (3-Month) Post-Test Waiting Period',
      targetDateIso: formatIsoDateUtc(waitCompleteDate),
      windowLabel: `${formatHumanDate(formatIsoDateUtc(titerDrawDate))} → ${formatHumanDate(formatIsoDateUtc(waitCompleteDate))}`,
      daysBeforeTravel: 0,
      statusNote:
        input.waitStandard === 'strict_180'
          ? 'Strict rabies-free profile (e.g., Japan / Australia)'
          : 'EU / UK unlisted origin standard',
      description:
        input.waitStandard === 'strict_180'
          ? `Strict rabies-free authorities such as Japan (MAFF) and Australia (DAFF) commonly enforce a 180-day waiting period after the passing RNATT blood draw date before entry is permitted. Keep boosters uninterrupted during this period.`
          : `Under standard EU and UK rules for unlisted/high-risk origins, pets must wait 3 calendar months (approx. 90 days) after the blood sample date of a passing RNATT test before arriving at the border.`,
      isPast: false,
    });
  } else {
    steps.push({
      id: 'rnatt-draw',
      order: 3,
      title: 'RNATT Rabies Titer Blood Test (Typically Not Required for Listed Routes)',
      targetDateIso: formatIsoDateUtc(addDaysUtc(travelDate, -21)),
      windowLabel: 'Verify destination exemptions before skipping',
      daysBeforeTravel: 21,
      statusNote: 'Conditional — check transit & high-risk rules',
      description: `Listed rabies-free and domestic-style corridors generally exempt pets from the RNATT blood draw and multi-month wait. However, if your pet transits through an unlisted country, stayed in a high-risk region within the past 6 months, or travels to a strict destination, verify RNATT rules immediately.`,
      isConditional: true,
      isPast: false,
    });

    steps.push({
      id: 'waiting-period',
      order: 4,
      title: 'Standard 21-Day Post-Vaccination Waiting Period',
      targetDateIso: formatIsoDateUtc(travelDate),
      windowLabel: `${formatHumanDate(formatIsoDateUtc(vaccineDate))} → ${formatHumanDate(travelDateIso)}`,
      daysBeforeTravel: 0,
      statusNote: 'Standard immunity onset window',
      description: `Primary rabies vaccinations typically require at least 21 days to become valid for travel under EU, UK, and similar standards. Also verify any advance import permit notices (e.g., Japan 40-day notice or Australia import permit) if applicable.`,
      isPast: false,
    });
  }

  steps.push({
    id: 'health-certificate',
    order: 5,
    title: isDog
      ? 'Official Veterinary Health Certificate, Endorsement & Parasite Checks'
      : 'Official Veterinary Health Certificate & Export Endorsement',
    targetDateIso: formatIsoDateUtc(healthCertDate),
    windowLabel: `${formatHumanDate(formatIsoDateUtc(healthCertStart))} – ${formatHumanDate(formatIsoDateUtc(healthCertEnd))}`,
    daysBeforeTravel: healthCertDaysBefore,
    statusNote: 'Typically 5–10 days before departure',
    description: isDog
      ? `Book your accredited vet inspection and official government endorsement (e.g., USDA, APHA, AQCS, or municipal vet office) within 5–10 days prior to departure. Certain destinations (such as UK, Ireland, Malta, and Finland) also require Echinococcus tapeworm treatment 1–5 days (24–120 hours) before arrival for dogs.`
      : `Book your accredited vet inspection and official government export endorsement within 5–10 days before departure. Confirm airline check-in acceptance rules and carrier IATA crate dimensions before issuing the certificate.`,
    isPast: healthCertEnd.getTime() < todayUtc.getTime(),
  });

  const totalLeadDays = microchipDaysBefore;
  const earliestPrepDate = microchipDate;
  const hasScheduleRisk = daysUntilTravel < totalLeadDays;

  let riskSummary: string;
  if (daysUntilTravel < 0) {
    riskSummary =
      'The selected travel date is in the past. Pick a future departure date to calculate target preparation windows.';
  } else if (hasScheduleRisk) {
    const shortfall = totalLeadDays - daysUntilTravel;
    riskSummary = `Selected departure is ${daysUntilTravel} days away, which is approximately ${shortfall} days shorter than the typical ${totalLeadDays}-day lead time for this profile. If your pet already holds a valid prior microchip, active rabies booster, or unexpired RNATT test, confirm directly with your vet and destination authority whether those prior records satisfy the timeline.`;
  } else {
    const bufferDays = daysUntilTravel - totalLeadDays;
    riskSummary = `Your selected departure leaves approximately ${daysUntilTravel} days from today — including about ${bufferDays} buffer days beyond the typical ${totalLeadDays}-day minimum preparation timeline for this profile.`;
  }

  return {
    travelDateIso,
    daysUntilTravel,
    earliestRecommendedPrepDateIso: formatIsoDateUtc(earliestPrepDate),
    hasScheduleRisk,
    riskSummary,
    totalLeadDays,
    steps,
  };
}
