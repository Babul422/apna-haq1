import { LanguageCode, UserRole, VoiceIntentPayload } from '../types';

export interface VoiceMetricsContext {
  role: UserRole;
  language: LanguageCode;
  hasVerifiedAgreement: boolean;
  dailyWage: number | null;
  stillOwed: number;
  confirmedEarnedToDate: number;
  pendingDaysCount: number;
  recordedDaysCount: number;
  employerName: string | null;
  agreedDays: number | null;
}

const DIGIT_MAPS: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
  '೦': '0', '೧': '1', '೨': '2', '೩': '3', '೪': '4',
  '೫': '5', '೬': '6', '೭': '7', '೮': '8', '೯': '9',
};

export function normalizeDigits(text: string): string {
  return text.replace(/[०-९০-৯೦-೯]/g, (ch) => DIGIT_MAPS[ch] ?? ch);
}

function extractNumbers(normalized: string): number[] {
  const cleaned = normalized.replace(/(\d),(\d)/g, '$1$2');
  const matches = cleaned.match(/\d+/g);
  if (!matches) return [];
  return matches.map((m) => Number(m)).filter((n) => Number.isFinite(n) && n > 0);
}

function extractExplicitHours(normalized: string): number | undefined {
  const m = normalized.match(/(\d{1,2})\s*(hours?|hrs?|घंटे|घंटा|ಗಂಟೆ|ঘণ্টা|घण्टा)/i);
  if (!m) return undefined;
  const val = Number(m[1]);
  return val >= 1 && val <= 16 ? val : undefined;
}

function hasAny(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => text.includes(kw));
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Deterministic rule-based parser for clear, unambiguous commands only.
 * Unclear, noisy, or ambiguous utterances (e.g. "आज मैंने आईएफएस 100 का काम किया")
 * intentionally return null so they go to Gemini NLU or clarification.
 */
export function parseVoiceCommand(
  rawTranscript: string,
  ctx: VoiceMetricsContext
): VoiceIntentPayload | null {
  const trimmed = rawTranscript.trim();
  if (!trimmed) return null;

  const normalized = normalizeDigits(trimmed).toLowerCase();
  const numbers = extractNumbers(normalized);

  // 1. Advance (explicit amount required or default only for clean short phrase)
  if (
    hasAny(normalized, ['advance', 'अग्रिम', 'एडवांस', 'पेशगी', 'ಮುಂಗಡ', 'অগ্রিম', 'पेश्की'])
  ) {
    const amount = numbers.find((n) => n >= 50 && n <= 100_000);
    if (!amount) return null;
    return {
      type: 'advance',
      transcript: trimmed,
      amount,
      requiresConfirmation: true,
      summaryHeadline: `Record advance of ${formatInr(amount)}.`,
      summaryDetail: 'Confirm to add this advance to the ledger. It will be deducted from owed wages.',
      spokenResponse: `I understood an advance of ${amount} rupees. Please confirm to save.`,
    };
  }

  // 2. Payment recording (explicit amount required)
  if (
    hasAny(normalized, [
      'record a payment',
      'record payment',
      'paid me',
      'received payment',
      'payment of',
      'भुगतान',
      'पेमेंट',
      'ಪಾವತಿ',
      'পেমেন্ট',
      'भुक्तानी',
    ]) &&
    !hasAny(normalized, ['pending payment', 'show pending payment', 'बकाया भुगतान'])
  ) {
    const amount = numbers.find((n) => n >= 50 && n <= 1_000_000);
    if (!amount) return null;
    return {
      type: 'payment',
      transcript: trimmed,
      amount,
      requiresConfirmation: true,
      summaryHeadline: `Record payment of ${formatInr(amount)}.`,
      summaryDetail: 'Confirm to record this append-only payment in the ledger.',
      spokenResponse: `I understood a payment of ${amount} rupees. Please confirm to save.`,
    };
  }

  // 3. Employer confirm attendance
  if (
    hasAny(normalized, [
      'confirm this worker',
      'confirm attendance',
      'confirm pending',
      'approve attendance',
      'हाजिरी पक्की',
      'मजदूरी दर्ज',
      'ಹಾಜರಾತಿ ದೃಢೀಕರಿಸಿ',
      'হাজিরা নিশ্চিত',
      'उपस्थिति पुष्टि',
    ])
  ) {
    return {
      type: 'confirm_attendance',
      transcript: trimmed,
      requiresConfirmation: true,
      summaryHeadline: `Confirm ${ctx.pendingDaysCount} pending work record(s).`,
      summaryDetail:
        ctx.role === 'employer'
          ? 'Only verified employers can confirm attendance. Confirm to update verified wages.'
          : 'This action requires a verified employer account.',
      spokenResponse: `Confirm ${ctx.pendingDaysCount} pending work records. Please confirm to proceed.`,
    };
  }

  // 4. Worker worked today (STRICT: reject arbitrary unrelated numbers like "100")
  const explicitHours = extractExplicitHours(normalized);
  const hasUnrelatedNumber = numbers.some((n) => n !== explicitHours);
  const clearWorkedToday =
    !hasUnrelatedNumber &&
    (/^(i\s+)?worked\s+today(\s+for\s+\d{1,2}\s*(hours?|hrs?))?[.!?]?$/i.test(normalized) ||
      /^log\s+(today'?s?\s+)?work[.!?]?$/i.test(normalized) ||
      /^आज\s+मैंने\s+(\d{1,2}\s*(घंटे|घंटा)\s+)?काम\s+किया[।.!?]?$/.test(normalized) ||
      hasAny(normalized, ['नानु केलसा', 'ಕೆಲಸ ಮಾಡಿದೆ', 'কাজ করেছি', 'काम गरें']));

  if (clearWorkedToday) {
    const wageText =
      ctx.hasVerifiedAgreement && ctx.dailyWage
        ? `at ${formatInr(ctx.dailyWage)} (from your verified agreement)`
        : 'using your active agreement rate';
    const hoursText = explicitHours ? ` (${explicitHours} hours)` : '';
    const recipientText =
      ctx.hasVerifiedAgreement && ctx.employerName
        ? `This will be sent to ${ctx.employerName} for confirmation.`
        : 'Requires an active mutual agreement before saving to cloud.';

    return {
      type: 'work_today',
      transcript: trimmed,
      ...(ctx.hasVerifiedAgreement && ctx.dailyWage ? { amount: ctx.dailyWage } : {}),
      days: 1,
      ...(explicitHours ? { hours: explicitHours } : {}),
      requiresConfirmation: true,
      summaryHeadline: `Log today's work${hoursText} ${wageText}.`,
      summaryDetail: recipientText,
      spokenResponse: ctx.hasVerifiedAgreement && ctx.dailyWage
        ? `Log today's work at ${ctx.dailyWage} rupees. Please confirm.`
        : `Log today's work. Please confirm.`,
    };
  }

  // 5. Show pending payments
  if (hasAny(normalized, ['pending payment', 'unpaid', 'बकाया भुगतान', 'बाकी भुगतान'])) {
    return {
      type: 'show_pending_payments',
      transcript: trimmed,
      requiresConfirmation: false,
      summaryHeadline: `Still owed: ${formatInr(ctx.stillOwed)}.`,
      summaryDetail: `Verified earned to date: ${formatInr(ctx.confirmedEarnedToDate)}.`,
      spokenResponse: `The remaining amount owed is ${ctx.stillOwed} rupees.`,
    };
  }

  // 6. Show pending work records
  if (
    hasAny(normalized, [
      'pending work',
      'pending record',
      'लंबित काम',
      'ಬಾಕಿ ಕೆಲಸ',
      'বাকি কাজ',
      'बाँकी काम',
    ])
  ) {
    return {
      type: 'show_pending_work',
      transcript: trimmed,
      requiresConfirmation: false,
      summaryHeadline: `${ctx.pendingDaysCount} work record(s) pending confirmation.`,
      summaryDetail: `Total recorded days: ${ctx.recordedDaysCount}.`,
      spokenResponse: `There are ${ctx.pendingDaysCount} work records pending confirmation.`,
    };
  }

  // 7. Show wages / balance
  if (
    hasAny(normalized, [
      'my wages',
      'how much',
      'owed',
      'balance',
      'बकाया',
      'मजदूरी कितनी',
      'मेरी मजदूरी',
      'मजदूरी दिखाओ',
      'मजदूरी बताओ',
      'ವೇತನ',
      'মজুরি',
      'ज्याला',
    ])
  ) {
    return {
      type: 'show_wages',
      transcript: trimmed,
      requiresConfirmation: false,
      summaryHeadline: `Still owed: ${formatInr(ctx.stillOwed)}.`,
      summaryDetail: `Confirmed earned: ${formatInr(ctx.confirmedEarnedToDate)} across ${ctx.recordedDaysCount} recorded days.`,
      spokenResponse: `Your confirmed earned wages are ${ctx.confirmedEarnedToDate} rupees, and ${ctx.stillOwed} rupees are still owed.`,
    };
  }

  // 8. Show work history
  if (
    hasAny(normalized, [
      'work history',
      'work record',
      'attendance',
      'काम का रिकॉर्ड',
      'हाजिरी',
      'ಕೆಲಸದ ದಾಖಲೆ',
      'কাজের রেকর্ড',
      'कामको रेकर्ड',
    ])
  ) {
    return {
      type: 'show_work_history',
      transcript: trimmed,
      requiresConfirmation: false,
      summaryHeadline: `${ctx.recordedDaysCount} total recorded days (${ctx.pendingDaysCount} pending).`,
      summaryDetail: 'Tap below to open Daily Work Records.',
      spokenResponse: `You have ${ctx.recordedDaysCount} recorded work days, with ${ctx.pendingDaysCount} pending.`,
    };
  }

  // 9. Show agreement
  if (
    hasAny(normalized, [
      'show my agreement',
      'show agreement',
      'view agreement',
      'समझौता दिखाओ',
      'ಒಪ್ಪಂದ ತೋರಿಸಿ',
      'চুক্তি দেখাও',
      'सम्झौता देखाऊ',
    ])
  ) {
    return {
      type: 'show_agreement',
      transcript: trimmed,
      requiresConfirmation: false,
      summaryHeadline:
        ctx.hasVerifiedAgreement && ctx.dailyWage && ctx.agreedDays
          ? `Agreement: ${formatInr(ctx.dailyWage)}/day for ${ctx.agreedDays} days.`
          : 'No active agreement found yet.',
      summaryDetail:
        ctx.hasVerifiedAgreement && ctx.employerName
          ? `Employer: ${ctx.employerName}. Tap below to open Mutual Agreement.`
          : 'Open Agreements to create or confirm a work agreement.',
      spokenResponse:
        ctx.hasVerifiedAgreement && ctx.dailyWage && ctx.agreedDays
          ? `Your agreement is ${ctx.dailyWage} rupees per day for ${ctx.agreedDays} days.`
          : 'No active agreement is set yet.',
    };
  }

  // 10. Create / update work agreement (only explicit agreement phrases, never random numbers)
  if (
    hasAny(normalized, [
      'create a work agreement',
      'create agreement',
      'new agreement',
      'work for',
      'per day',
      'समझौता',
      'ಒಪ್ಪಂದ',
      'চুক্তি',
      'सम्झौता',
    ])
  ) {
    const days = numbers.find((n) => n >= 1 && n <= 90) ?? ctx.agreedDays ?? undefined;
    const wage = numbers.find((n) => n >= 100 && n <= 100_000) ?? ctx.dailyWage ?? undefined;
    if (!days || !wage) return null;
    const total = days * wage;
    return {
      type: 'agreement',
      transcript: trimmed,
      amount: wage,
      days,
      requiresConfirmation: true,
      summaryHeadline: `Agreement: ${days} working days at ${formatInr(wage)} per day.`,
      summaryDetail: `Expected total: ${formatInr(total)}. Confirm to update or create agreement.`,
      spokenResponse: `I understood ${days} days at ${wage} rupees per day. Please confirm.`,
    };
  }

  return null;
}
