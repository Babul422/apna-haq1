import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_AGREEMENT,
  INITIAL_TRANSACTIONS,
  INITIAL_WORK_RECORDS,
} from '../data/initialState';
import { calculateWageMetrics } from './wageCalculations';

test('calculates initial demo metrics using verified earned-to-date, not future agreed days', () => {
  const metrics = calculateWageMetrics({
    agreement: INITIAL_AGREEMENT,
    workRecords: INITIAL_WORK_RECORDS,
    transactions: INITIAL_TRANSACTIONS,
    employerPaidBase: 5000,
  });

  // 4 confirmed days * ₹850 = ₹3,400; 1 pending day * ₹850 = ₹850
  assert.equal(metrics.recordedDaysCount, 5);
  assert.equal(metrics.confirmedDaysCount, 4);
  assert.equal(metrics.pendingDaysCount, 1);
  assert.equal(metrics.confirmedEarnedToDate, 3400);
  assert.equal(metrics.pendingEarnings, 850);
  assert.equal(metrics.totalEarnedToDate, 4250);
  // Contract total for 10 agreed days is ₹8,500, but must NOT be used for stillOwed
  assert.equal(metrics.totalExpectedEarnings, 8500);
  assert.equal(metrics.paymentsReceived, 2000);
  assert.equal(metrics.advancesReceived, 500);
  assert.equal(metrics.totalPaidToWorker, 2500);
  // stillOwed = 3400 (confirmed earned) - 2500 (paid + advance) = 900
  assert.equal(metrics.stillOwed, 900);
  assert.equal(metrics.employerTotalPaidOut, 7500);
});

test('confirming pending work increases confirmedEarnedToDate and stillOwed', () => {
  const confirmedAll = INITIAL_WORK_RECORDS.map((r) => ({
    ...r,
    status: 'Employer Confirmed' as const,
  }));

  const metrics = calculateWageMetrics({
    agreement: INITIAL_AGREEMENT,
    workRecords: confirmedAll,
    transactions: INITIAL_TRANSACTIONS,
    employerPaidBase: 5000,
  });

  assert.equal(metrics.confirmedDaysCount, 5);
  assert.equal(metrics.pendingDaysCount, 0);
  assert.equal(metrics.confirmedEarnedToDate, 4250);
  assert.equal(metrics.pendingEarnings, 0);
  assert.equal(metrics.stillOwed, 1750);
});

test('future agreed days do not inflate stillOwed when fewer days are worked', () => {
  const metrics = calculateWageMetrics({
    agreement: { dailyWage: 1000, agreedDays: 30 },
    workRecords: [
      {
        id: 'rec-1',
        dayNumber: 1,
        dateLabel: 'Nov 30, 2026',
        timeLabel: 'Confirmed 6:00 PM',
        wage: 1000,
        status: 'Employer Confirmed',
      },
    ],
    transactions: [],
    employerPaidBase: 0,
  });

  assert.equal(metrics.totalExpectedEarnings, 30000);
  assert.equal(metrics.confirmedEarnedToDate, 1000);
  assert.equal(metrics.stillOwed, 1000);
});

test('approved additional earnings are included in confirmedEarnedToDate and stillOwed', () => {
  const metrics = calculateWageMetrics({
    agreement: { dailyWage: 800, agreedDays: 5 },
    workRecords: [
      {
        id: 'rec-1',
        dayNumber: 1,
        dateLabel: 'Nov 30, 2026',
        timeLabel: 'Confirmed 6:00 PM',
        wage: 800,
        status: 'Employer Confirmed',
      },
    ],
    transactions: [
      {
        id: 'tx-1',
        title: 'Payment',
        subtitle: 'Cash',
        amount: 500,
        type: 'payment',
        status: 'Confirmed',
        dateLabel: 'Nov 30',
      },
    ],
    employerPaidBase: 0,
    approvedAdditionalEarnings: 250,
  });

  assert.equal(metrics.confirmedEarnedToDate, 1050);
  assert.equal(metrics.stillOwed, 550);
});

test('stillOwed clamps to zero when payments/advances exceed verified earnings', () => {
  const metrics = calculateWageMetrics({
    agreement: { dailyWage: 850, agreedDays: 10 },
    workRecords: [
      {
        id: 'rec-1',
        dayNumber: 1,
        dateLabel: 'Nov 30, 2026',
        timeLabel: 'Logged Now',
        wage: 850,
        status: 'Worker Reported',
      },
    ],
    transactions: [
      {
        id: 'tx-adv',
        title: 'Advance',
        subtitle: 'Cash',
        amount: 1000,
        type: 'advance',
        status: 'Confirmed',
        dateLabel: 'Nov 30',
      },
    ],
    employerPaidBase: 0,
  });

  assert.equal(metrics.confirmedEarnedToDate, 0);
  assert.equal(metrics.pendingEarnings, 850);
  assert.equal(metrics.stillOwed, 0);
});

test('guards against negative or non-finite inputs', () => {
  const metrics = calculateWageMetrics({
    agreement: { dailyWage: -500, agreedDays: Number.NaN },
    workRecords: [
      {
        id: 'rec-1',
        dayNumber: 1,
        dateLabel: 'Nov 30, 2026',
        timeLabel: 'Confirmed',
        wage: Number.NaN,
        status: 'Employer Confirmed',
      },
    ],
    transactions: [
      {
        id: 'tx-1',
        title: 'Payment',
        subtitle: '',
        amount: -200,
        type: 'payment',
        status: 'Confirmed',
        dateLabel: 'Nov 30',
      },
    ],
    employerPaidBase: -100,
  });

  assert.equal(metrics.totalExpectedEarnings, 0);
  assert.equal(metrics.confirmedEarnedToDate, 0);
  assert.equal(metrics.paymentsReceived, 0);
  assert.equal(metrics.stillOwed, 0);
  assert.equal(metrics.employerTotalPaidOut, 0);
});
