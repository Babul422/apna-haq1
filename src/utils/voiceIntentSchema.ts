import { LanguageCode, UserRole, VoiceIntentPayload, VoiceIntentType } from '../types';
import { VoiceMetricsContext } from './voiceIntentParser';

export const ALLOWED_VOICE_INTENTS: readonly VoiceIntentType[] = [
  'work_today',
  'show_wages',
  'show_work_history',
  'show_agreement',
  'confirm_attendance',
  'show_pending_work',
  'show_pending_payments',
  'payment',
  'advance',
  'agreement',
  'unclear',
] as const;

export const MUTATION_VOICE_INTENTS = new Set<VoiceIntentType>([
  'work_today',
  'confirm_attendance',
  'payment',
  'advance',
  'agreement',
]);

export interface GeminiIntentResponse {
  intent: VoiceIntentType;
  entities?: {
    amount?: number;
    days?: number;
    hours?: number;
  };
  language: LanguageCode;
  spokenResponse: string;
  requiresConfirmation: boolean;
  confidence: number;
}

export function validateGeminiIntentResponse(
  raw: unknown,
  fallbackLang: LanguageCode
): GeminiIntentResponse | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const intent = obj.intent;

  if (typeof intent !== 'string' || !ALLOWED_VOICE_INTENTS.includes(intent as VoiceIntentType)) {
    return null;
  }

  const typedIntent = intent as VoiceIntentType;
  const confidence =
    typeof obj.confidence === 'number' && Number.isFinite(obj.confidence)
      ? Math.max(0, Math.min(1, obj.confidence))
      : 0;

  // Reject low-confidence predictions into 'unclear' so uncertain speech never triggers mutations
  const effectiveIntent: VoiceIntentType = confidence < 0.65 ? 'unclear' : typedIntent;

  const rawEntities =
    obj.entities && typeof obj.entities === 'object'
      ? (obj.entities as Record<string, unknown>)
      : {};

  const amount =
    typeof rawEntities.amount === 'number' &&
    Number.isFinite(rawEntities.amount) &&
    rawEntities.amount > 0 &&
    rawEntities.amount <= 1_000_000
      ? Math.round(rawEntities.amount)
      : undefined;

  const days =
    typeof rawEntities.days === 'number' &&
    Number.isFinite(rawEntities.days) &&
    rawEntities.days >= 1 &&
    rawEntities.days <= 365
      ? Math.round(rawEntities.days)
      : undefined;

  const hours =
    typeof rawEntities.hours === 'number' &&
    Number.isFinite(rawEntities.hours) &&
    rawEntities.hours >= 1 &&
    rawEntities.hours <= 16
      ? Math.round(rawEntities.hours)
      : undefined;

  const spokenResponse =
    typeof obj.spokenResponse === 'string' && obj.spokenResponse.trim().length > 0
      ? obj.spokenResponse.trim().slice(0, 400)
      : effectiveIntent === 'unclear'
        ? 'I could not understand clearly. Please repeat or clarify.'
        : 'Please review the details below.';

  const lang =
    obj.language === 'en' ||
    obj.language === 'hi' ||
    obj.language === 'kn' ||
    obj.language === 'bn' ||
    obj.language === 'ne'
      ? obj.language
      : fallbackLang;

  return {
    intent: effectiveIntent,
    entities: {
      ...(amount !== undefined ? { amount } : {}),
      ...(days !== undefined ? { days } : {}),
      ...(hours !== undefined ? { hours } : {}),
    },
    language: lang,
    spokenResponse,
    requiresConfirmation: MUTATION_VOICE_INTENTS.has(effectiveIntent),
    confidence,
  };
}

export function isIntentAuthorizedForRole(intent: VoiceIntentType, role: UserRole): boolean {
  if (intent === 'work_today') return role === 'worker';
  if (intent === 'confirm_attendance') return role === 'employer';
  return true;
}

export function buildIntentPayloadFromGemini(
  gemini: GeminiIntentResponse,
  transcript: string,
  ctx: VoiceMetricsContext
): VoiceIntentPayload {
  const amount = gemini.entities?.amount;
  const days = gemini.entities?.days;
  const hours = gemini.entities?.hours;
  const formatInr = (val: number) => `₹${val.toLocaleString('en-IN')}`;

  switch (gemini.intent) {
    case 'unclear':
      return {
        type: 'unclear',
        transcript,
        requiresConfirmation: false,
        summaryHeadline: 'Could not understand clearly.',
        summaryDetail: 'Please repeat your command or enter the details manually.',
        spokenResponse: gemini.spokenResponse,
      };
    case 'work_today': {
      // Never invent a wage from Gemini or hardcoded demo values
      const hoursText = hours ? ` (${hours} hours)` : '';
      const wageText =
        ctx.hasVerifiedAgreement && ctx.dailyWage
          ? `at ${formatInr(ctx.dailyWage)} (verified agreement)`
          : 'using your active agreement rate';
      return {
        type: 'work_today',
        transcript,
        ...(ctx.hasVerifiedAgreement && ctx.dailyWage ? { amount: ctx.dailyWage } : {}),
        days: 1,
        ...(hours ? { hours } : {}),
        requiresConfirmation: true,
        summaryHeadline: `Log today's work${hoursText} ${wageText}.`,
        summaryDetail:
          ctx.hasVerifiedAgreement && ctx.employerName
            ? `This will be sent to ${ctx.employerName} for confirmation.`
            : 'Requires an active mutual agreement before saving to cloud.',
        spokenResponse: gemini.spokenResponse,
      };
    }
    case 'confirm_attendance':
      return {
        type: 'confirm_attendance',
        transcript,
        requiresConfirmation: true,
        summaryHeadline: `Confirm ${ctx.pendingDaysCount} pending work record(s).`,
        summaryDetail:
          ctx.role === 'employer'
            ? 'Confirming updates verified earned wages in the ledger.'
            : 'Requires a verified employer account.',
        spokenResponse: gemini.spokenResponse,
      };
    case 'payment': {
      if (!amount) {
        return {
          type: 'unclear',
          transcript,
          requiresConfirmation: false,
          summaryHeadline: 'Payment amount unclear.',
          summaryDetail: 'Please specify the exact rupee amount to record a payment.',
          spokenResponse: gemini.spokenResponse,
        };
      }
      return {
        type: 'payment',
        transcript,
        amount,
        requiresConfirmation: true,
        summaryHeadline: `Record payment of ${formatInr(amount)}.`,
        summaryDetail: 'Confirm to record this append-only payment in the ledger.',
        spokenResponse: gemini.spokenResponse,
      };
    }
    case 'advance': {
      if (!amount) {
        return {
          type: 'unclear',
          transcript,
          requiresConfirmation: false,
          summaryHeadline: 'Advance amount unclear.',
          summaryDetail: 'Please specify the exact rupee amount for the advance.',
          spokenResponse: gemini.spokenResponse,
        };
      }
      return {
        type: 'advance',
        transcript,
        amount,
        requiresConfirmation: true,
        summaryHeadline: `Record advance of ${formatInr(amount)}.`,
        summaryDetail: 'Confirm to add this advance to the ledger.',
        spokenResponse: gemini.spokenResponse,
      };
    }
    case 'agreement': {
      const agDays = days ?? ctx.agreedDays ?? undefined;
      const agWage = amount ?? ctx.dailyWage ?? undefined;
      if (!agDays || !agWage) {
        return {
          type: 'unclear',
          transcript,
          requiresConfirmation: false,
          summaryHeadline: 'Agreement wage or days unclear.',
          summaryDetail: 'Please specify both the daily wage and number of days.',
          spokenResponse: gemini.spokenResponse,
        };
      }
      return {
        type: 'agreement',
        transcript,
        amount: agWage,
        days: agDays,
        requiresConfirmation: true,
        summaryHeadline: `Agreement: ${agDays} working days at ${formatInr(agWage)} per day.`,
        summaryDetail: `Expected total: ${formatInr(agDays * agWage)}. Confirm to update or create agreement.`,
        spokenResponse: gemini.spokenResponse,
      };
    }
    case 'show_wages':
      return {
        type: 'show_wages',
        transcript,
        requiresConfirmation: false,
        summaryHeadline: `Still owed: ${formatInr(ctx.stillOwed)}.`,
        summaryDetail: `Confirmed earned: ${formatInr(ctx.confirmedEarnedToDate)} across ${ctx.recordedDaysCount} recorded days.`,
        spokenResponse: gemini.spokenResponse,
      };
    case 'show_pending_payments':
      return {
        type: 'show_pending_payments',
        transcript,
        requiresConfirmation: false,
        summaryHeadline: `Still owed: ${formatInr(ctx.stillOwed)}.`,
        summaryDetail: `Verified earned to date: ${formatInr(ctx.confirmedEarnedToDate)}.`,
        spokenResponse: gemini.spokenResponse,
      };
    case 'show_pending_work':
      return {
        type: 'show_pending_work',
        transcript,
        requiresConfirmation: false,
        summaryHeadline: `${ctx.pendingDaysCount} work record(s) pending confirmation.`,
        summaryDetail: `Total recorded days: ${ctx.recordedDaysCount}.`,
        spokenResponse: gemini.spokenResponse,
      };
    case 'show_work_history':
      return {
        type: 'show_work_history',
        transcript,
        requiresConfirmation: false,
        summaryHeadline: `${ctx.recordedDaysCount} total recorded days (${ctx.pendingDaysCount} pending).`,
        summaryDetail: 'Tap below to open Daily Work Records.',
        spokenResponse: gemini.spokenResponse,
      };
    case 'show_agreement':
      return {
        type: 'show_agreement',
        transcript,
        requiresConfirmation: false,
        summaryHeadline:
          ctx.hasVerifiedAgreement && ctx.dailyWage && ctx.agreedDays
            ? `Agreement: ${formatInr(ctx.dailyWage)}/day for ${ctx.agreedDays} days.`
            : 'No active agreement found yet.',
        summaryDetail:
          ctx.hasVerifiedAgreement && ctx.employerName
            ? `Employer: ${ctx.employerName}. Tap below to open Mutual Agreement.`
            : 'Open Agreements to create or confirm a work agreement.',
        spokenResponse: gemini.spokenResponse,
      };
  }
}
