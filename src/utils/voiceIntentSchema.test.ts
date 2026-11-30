import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SARVAM_TTS_SUPPORTED_LANGUAGES,
  synthesizeWithSarvam,
} from '../services/voiceService.ts';
import { VoiceMetricsContext } from './voiceIntentParser.ts';
import {
  buildIntentPayloadFromGemini,
  isIntentAuthorizedForRole,
  validateGeminiIntentResponse,
} from './voiceIntentSchema.ts';

const BASE_CTX: VoiceMetricsContext = {
  role: 'worker',
  language: 'hi',
  hasVerifiedAgreement: true,
  dailyWage: 850,
  stillOwed: 1200,
  confirmedEarnedToDate: 3400,
  pendingDaysCount: 2,
  recordedDaysCount: 6,
  employerName: 'Suresh Contractors',
  agreedDays: 10,
};

test('validates structured Gemini intent and forces requiresConfirmation on mutations', () => {
  const validated = validateGeminiIntentResponse(
    {
      intent: 'payment',
      entities: { amount: 1000 },
      language: 'hi',
      spokenResponse: '1000 रुपये का भुगतान दर्ज करें?',
      requiresConfirmation: false, // Even if model says false, must be forced true
      confidence: 0.92,
    },
    'hi'
  );
  assert.ok(validated);
  assert.equal(validated.intent, 'payment');
  assert.equal(validated.entities?.amount, 1000);
  assert.equal(validated.requiresConfirmation, true);

  const payload = buildIntentPayloadFromGemini(validated, 'आज 1000 मिले', BASE_CTX);
  assert.equal(payload.type, 'payment');
  assert.equal(payload.amount, 1000);
  assert.equal(payload.requiresConfirmation, true);
});

test('rejects invalid or unallowlisted Gemini responses', () => {
  assert.equal(validateGeminiIntentResponse(null, 'en'), null);
  assert.equal(
    validateGeminiIntentResponse({ intent: 'delete_database', confidence: 1 }, 'en'),
    null
  );
  assert.equal(validateGeminiIntentResponse('not-an-object', 'en'), null);

  const lowConf = validateGeminiIntentResponse(
    {
      intent: 'work_today',
      language: 'hi',
      spokenResponse: 'Unclear',
      requiresConfirmation: true,
      confidence: 0.4,
    },
    'hi'
  );
  assert.equal(lowConf?.intent, 'unclear');
  assert.equal(lowConf?.requiresConfirmation, false);
});

test('enforces worker vs employer role authorization for voice actions', () => {
  assert.equal(isIntentAuthorizedForRole('work_today', 'worker'), true);
  assert.equal(isIntentAuthorizedForRole('work_today', 'employer'), false);
  assert.equal(isIntentAuthorizedForRole('confirm_attendance', 'employer'), true);
  assert.equal(isIntentAuthorizedForRole('confirm_attendance', 'worker'), false);
});

test('handles unsupported Sarvam TTS language (Nepali) gracefully', async () => {
  assert.equal(SARVAM_TTS_SUPPORTED_LANGUAGES.has('hi'), true);
  assert.equal(SARVAM_TTS_SUPPORTED_LANGUAGES.has('ne'), false);

  const res = await synthesizeWithSarvam('नमस्ते', 'ne');
  assert.equal(res.unsupported, true);
});
