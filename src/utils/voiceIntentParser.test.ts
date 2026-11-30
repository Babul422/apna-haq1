import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeDigits, parseVoiceCommand, VoiceMetricsContext } from './voiceIntentParser.ts';

const WORKER_CTX: VoiceMetricsContext = {
  role: 'worker',
  language: 'en',
  hasVerifiedAgreement: true,
  dailyWage: 850,
  stillOwed: 900,
  confirmedEarnedToDate: 3400,
  pendingDaysCount: 1,
  recordedDaysCount: 5,
  employerName: 'Suresh Contractors',
  agreedDays: 10,
};

const EMPLOYER_CTX: VoiceMetricsContext = {
  ...WORKER_CTX,
  role: 'employer',
};

test('normalizes Devanagari, Bengali, and Kannada digits', () => {
  assert.equal(normalizeDigits('१००० रुपये'), '1000 रुपये');
  assert.equal(normalizeDigits('৫০০ টাকা'), '500 টাকা');
  assert.equal(normalizeDigits('೮೫೦ ರೂಪಾಯಿ'), '850 ರೂಪಾಯಿ');
});

test('parses worker work_today in English and Hindi with confirmation required', () => {
  const en = parseVoiceCommand('I worked today.', WORKER_CTX);
  assert.equal(en?.type, 'work_today');
  assert.equal(en?.requiresConfirmation, true);

  const hi = parseVoiceCommand('आज मैंने काम किया।', WORKER_CTX);
  assert.equal(hi?.type, 'work_today');
  assert.equal(hi?.requiresConfirmation, true);
});

test('parses worker wage and history queries without mutation confirmation', () => {
  const wagesEn = parseVoiceCommand('Show my wages.', WORKER_CTX);
  assert.equal(wagesEn?.type, 'show_wages');
  assert.equal(wagesEn?.requiresConfirmation, false);

  const wagesHi = parseVoiceCommand('मेरा बकाया कितना है?', WORKER_CTX);
  assert.equal(wagesHi?.type, 'show_wages');

  const wagesHiShow = parseVoiceCommand('मुझे मेरी मजदूरी दिखाओ।', WORKER_CTX);
  assert.equal(wagesHiShow?.type, 'show_wages');
  assert.equal(wagesHiShow?.requiresConfirmation, false);

  const hist = parseVoiceCommand('Show my work history.', WORKER_CTX);
  assert.equal(hist?.type, 'show_work_history');
});

test('parses employer commands', () => {
  const pending = parseVoiceCommand('Show pending work records.', EMPLOYER_CTX);
  assert.equal(pending?.type, 'show_pending_work');

  const confirm = parseVoiceCommand("Confirm this worker's attendance.", EMPLOYER_CTX);
  assert.equal(confirm?.type, 'confirm_attendance');
  assert.equal(confirm?.requiresConfirmation, true);

  const hiEmployer = parseVoiceCommand('आज की मजदूरी दर्ज करो।', EMPLOYER_CTX);
  assert.equal(hiEmployer?.type, 'confirm_attendance');

  const pendingPay = parseVoiceCommand('Show pending payments.', EMPLOYER_CTX);
  assert.equal(pendingPay?.type, 'show_pending_payments');
});

test('parses payment and advance amounts in English and Hindi', () => {
  const payEn = parseVoiceCommand('Record a payment of 1000 rupees.', EMPLOYER_CTX);
  assert.equal(payEn?.type, 'payment');
  assert.equal(payEn?.amount, 1000);
  assert.equal(payEn?.requiresConfirmation, true);

  const payHi = parseVoiceCommand('मैंने 1000 रुपये भुगतान प्राप्त किया।', WORKER_CTX);
  assert.equal(payHi?.type, 'payment');
  assert.equal(payHi?.amount, 1000);

  const adv = parseVoiceCommand('Took 500 advance', WORKER_CTX);
  assert.equal(adv?.type, 'advance');
  assert.equal(adv?.amount, 500);
});

test('parses agreement creation and view commands', () => {
  const create = parseVoiceCommand('Create a work agreement.', WORKER_CTX);
  assert.equal(create?.type, 'agreement');
  assert.equal(create?.requiresConfirmation, true);

  const show = parseVoiceCommand('Show my agreement.', WORKER_CTX);
  assert.equal(show?.type, 'show_agreement');
  assert.equal(show?.requiresConfirmation, false);
});

test('returns null for unrecognized/ambiguous utterances including garbled numbers', () => {
  assert.equal(parseVoiceCommand('hello what is the weather', WORKER_CTX), null);
  assert.equal(parseVoiceCommand('आज मैंने आईएफएस 100 का काम किया', WORKER_CTX), null);
  assert.equal(parseVoiceCommand('आज मैंने 100 रुपये का काम किया।', WORKER_CTX), null);
  assert.equal(parseVoiceCommand('   ', WORKER_CTX), null);
});

test('parses explicit hours without inventing wage when no verified agreement exists', () => {
  const noAgCtx: VoiceMetricsContext = {
    ...WORKER_CTX,
    hasVerifiedAgreement: false,
    dailyWage: null,
    employerName: null,
  };
  const res = parseVoiceCommand('आज मैंने 8 घंटे काम किया।', noAgCtx);
  assert.equal(res?.type, 'work_today');
  assert.equal(res?.hours, 8);
  assert.equal(res?.amount, undefined);
  assert.equal(res?.summaryHeadline.includes('850'), false);
  assert.equal(res?.summaryDetail.includes('Suresh'), false);
});

test('verifies all 8 essential hackathon demo commands in Hindi and English', () => {
  // Hindi
  const hiHours = parseVoiceCommand('आज मैंने 8 घंटे काम किया।', WORKER_CTX);
  assert.equal(hiHours?.type, 'work_today');
  assert.equal(hiHours?.hours, 8);
  assert.equal(hiHours?.requiresConfirmation, true);

  const hiWages = parseVoiceCommand('मुझे मेरी मजदूरी दिखाओ।', WORKER_CTX);
  assert.equal(hiWages?.type, 'show_wages');
  assert.equal(hiWages?.requiresConfirmation, false);

  const hiWorked = parseVoiceCommand('आज मैंने काम किया।', WORKER_CTX);
  assert.equal(hiWorked?.type, 'work_today');
  assert.equal(hiWorked?.requiresConfirmation, true);

  const hiAdvance = parseVoiceCommand('500 रुपये एडवांस चाहिए।', WORKER_CTX);
  assert.equal(hiAdvance?.type, 'advance');
  assert.equal(hiAdvance?.amount, 500);
  assert.equal(hiAdvance?.requiresConfirmation, true);

  // English
  const enWorked = parseVoiceCommand('I worked today.', WORKER_CTX);
  assert.equal(enWorked?.type, 'work_today');
  assert.equal(enWorked?.requiresConfirmation, true);

  const enWages = parseVoiceCommand('Show my wages.', WORKER_CTX);
  assert.equal(enWages?.type, 'show_wages');
  assert.equal(enWages?.requiresConfirmation, false);

  const enPayment = parseVoiceCommand('Record a payment of 1000 rupees.', EMPLOYER_CTX);
  assert.equal(enPayment?.type, 'payment');
  assert.equal(enPayment?.amount, 1000);
  assert.equal(enPayment?.requiresConfirmation, true);

  const enAdvance = parseVoiceCommand('Take 500 advance.', WORKER_CTX);
  assert.equal(enAdvance?.type, 'advance');
  assert.equal(enAdvance?.amount, 500);
  assert.equal(enAdvance?.requiresConfirmation, true);

  // Ambiguous command must be rejected
  assert.equal(parseVoiceCommand('आज मैंने 100 रुपये का काम किया।', WORKER_CTX), null);
});
