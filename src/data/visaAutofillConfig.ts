export const VISA_AUTOFILL_ROUTE_PATH = '/tools/visa-form-autofill';

export const VISA_AUTOFILL_TITLE =
  'Free Visa Form Auto-Fill Assistant (2026): Schengen, US DS-160 & UK Draft Generator';

export const VISA_AUTOFILL_DESCRIPTION =
  'Privacy-first 100% browser-side Smart Visa Form Auto-Fill Assistant. Enter passport, employment, and trip details once to generate a Schengen/Universal Visa Summary PDF, DS-160/IRCC/GOV.UK/VFS copy-paste cheat sheet, and auto-filled cover letter with zero server storage.';

export const VISA_AUTOFILL_PRIVACY_BADGE =
  '100% Browser-Side & Private: Your passport and personal details never leave your device.';

export const VISA_AUTOFILL_FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: 'Does the Smart Visa Form Auto-Fill Assistant upload my passport or personal details to a server?',
    answer:
      'No. All form entries, summary PDFs, copy-paste field sheets, and cover letters are generated 100% locally inside your browser. Drafts are saved only in your device localStorage and can be wiped immediately with the one-click Clear All Saved Data button.',
  },
  {
    question: 'Which official visa portals are supported by the Copy-Paste Cheat Sheet?',
    answer:
      'The cheat sheet formats your exact traveler profile for US DS-160 (CEAC), Canada IRCC (GCKey / IRCC Portal), UK GOV.UK (UKVI), and Schengen / VFS Global / TLScontact short-stay application forms.',
  },
  {
    question: 'Can I submit the generated Schengen / Universal Visa Summary PDF instead of an official embassy form?',
    answer:
      'No. The A4 Summary PDF is an organized reference sheet and cover-file summary designed to prevent transcription mistakes while you complete your official application on the sovereign government portal (such as travel.state.gov, gov.uk, canada.ca, or france-visas.gouv.fr).',
  },
  {
    question: 'How does the auto-filled cover letter stay consistent with my bank statements and hotel bookings?',
    answer:
      'Tab 3 automatically pulls your passport number, issue and expiry dates, occupation, employer, annual income, accommodation address, and travel dates directly from your one-time profile so every figure matches your supporting documents.',
  },
];
