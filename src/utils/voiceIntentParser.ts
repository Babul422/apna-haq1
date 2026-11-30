import { LanguageCode, UserRole, VoiceIntentPayload } from '../types';

export interface VoiceMetricsContext {
  role: UserRole;
  language: LanguageCode;
  dailyWage: number;
  stillOwed: number;
  confirmedEarnedToDate: number;
  pendingDaysCount: number;
  recordedDaysCount: number;
  employerName: string;
  agreedDays: number;
}

const DIGIT_MAPS: Record<string, string> = {
  // Devanagari (Hindi / Nepali)
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  // Bengali
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
  // Kannada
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

function hasAny(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => text.includes(kw));
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function parseVoiceCommand(
  rawTranscript: string,
  ctx: VoiceMetricsContext
): VoiceIntentPayload | null {
  const trimmed = rawTranscript.trim();
  if (!trimmed) return null;

  const normalized = normalizeDigits(trimmed).toLowerCase();
  const numbers = extractNumbers(normalized);

  // 1. Advance (check before payment so "advance" doesn't fall into payment)
  if (
    hasAny(normalized, [
      'advance',
      'अग्रिम',
      'एडवांस',
      'पेशगी',
      'ಮುಂಗಡ',
      'অগ্রিম',
      'अग्रिम',
      'पेश्की',
    ])
  ) {
    const amount = numbers.find((n) => n >= 50) ?? 500;
    return {
      type: 'advance',
      transcript: trimmed,
      amount,
      requiresConfirmation: true,
      summaryHeadline: `Record advance of ${formatInr(amount)}.`,
      summaryDetail: 'Confirm to add this advance to the ledger. It will be deducted from owed wages.',
      spokenResponse: `I understood an advance of ${amount} rupees. Please tap Yes to confirm.`,
    };
  }

  // 2. Payment recording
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
    const amount = numbers.find((n) => n >= 50) ?? 1000;
    return {
      type: 'payment',
      transcript: trimmed,
      amount,
      requiresConfirmation: true,
      summaryHeadline: `Record payment of ${formatInr(amount)}.`,
      summaryDetail: 'Confirm to record this append-only payment in the ledger.',
      spokenResponse: `I understood a payment of ${amount} rupees. Please confirm to save it.`,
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
          : 'This action requires an employer account. Confirm to check authorization.',
      spokenResponse: `Confirm ${ctx.pendingDaysCount} pending work records. Please tap Yes to proceed.`,
    };
  }

  // 4. Worker worked today
  if (
    hasAny(normalized, [
      'worked today',
      'work today',
      'log today',
      'मैंने काम किया',
      'काम किया',
      'नानु केलसा',
      'ಕೆಲಸ ಮಾಡಿದೆ',
      'কাজ করেছি',
      'काम गरें',
    ])
  ) {
    const wage = ctx.dailyWage || 850;
    return {
      type: 'work_today',
      transcript: trimmed,
      amount: wage,
      days: 1,
      requiresConfirmation: true,
      summaryHeadline: `Log today as a completed workday at ${formatInr(wage)}.`,
      summaryDetail: `This will be sent to ${ctx.employerName} for confirmation.`,
      spokenResponse: `Log today's work at ${wage} rupees. Please confirm if that is right.`,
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
      summaryHeadline: `Agreement: ${formatInr(ctx.dailyWage)}/day for ${ctx.agreedDays} days.`,
      summaryDetail: `Employer: ${ctx.employerName}. Tap below to open Mutual Agreement.`,
      spokenResponse: `Your agreement is ${ctx.dailyWage} rupees per day for ${ctx.agreedDays} days.`,
    };
  }

  // 10. Create / update work agreement (numbers or explicit keyword)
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
    ]) ||
    numbers.length >= 2
  ) {
    const days = numbers.find((n) => n >= 1 && n <= 90) ?? ctx.agreedDays ?? 10;
    const wage = numbers.find((n) => n >= 100) ?? ctx.dailyWage ?? 850;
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
