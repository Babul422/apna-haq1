import { Agreement, PaymentTransaction, WorkRecord } from '../types';

export interface WageMetricsInput {
  agreement: Pick<Agreement, 'dailyWage' | 'agreedDays'>;
  workRecords: WorkRecord[];
  transactions: PaymentTransaction[];
  employerPaidBase: number;
  approvedAdditionalEarnings?: number;
}

export interface WageMetrics {
  recordedDaysCount: number;
  confirmedDaysCount: number;
  pendingDaysCount: number;
  totalExpectedEarnings: number;
  confirmedEarnedToDate: number;
  pendingEarnings: number;
  totalEarnedToDate: number;
  paymentsReceived: number;
  advancesReceived: number;
  totalPaidToWorker: number;
  stillOwed: number;
  employerTotalPaidOut: number;
}

function safeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

/**
 * Computes all worker and employer wage metrics.
 *
 * Outstanding wages (`stillOwed`) are calculated strictly from completed and
 * employer-verified working days (`confirmedEarnedToDate`) plus any approved
 * additional earnings, minus payments and advances already received.
 * Future agreed working days (`totalExpectedEarnings`) are never counted as
 * earned wages.
 */
export function calculateWageMetrics({
  agreement,
  workRecords,
  transactions,
  employerPaidBase,
  approvedAdditionalEarnings = 0,
}: WageMetricsInput): WageMetrics {
  const recordedDaysCount = workRecords.length;

  let confirmedDaysCount = 0;
  let pendingDaysCount = 0;
  let confirmedWorkWages = 0;
  let pendingEarnings = 0;

  for (const record of workRecords) {
    const wage = safeNonNegative(record.wage);
    if (record.status === 'Employer Confirmed') {
      confirmedDaysCount += 1;
      confirmedWorkWages += wage;
    } else {
      pendingDaysCount += 1;
      pendingEarnings += wage;
    }
  }

  const dailyWage = safeNonNegative(agreement.dailyWage);
  const agreedDays = safeNonNegative(agreement.agreedDays);
  const totalExpectedEarnings = dailyWage * agreedDays;

  const additionalEarnings = safeNonNegative(approvedAdditionalEarnings);
  const confirmedEarnedToDate = confirmedWorkWages + additionalEarnings;
  const totalEarnedToDate = confirmedEarnedToDate + pendingEarnings;

  let paymentsReceived = 0;
  let advancesReceived = 0;

  for (const tx of transactions) {
    const amount = safeNonNegative(tx.amount);
    if (tx.type === 'payment') {
      paymentsReceived += amount;
    } else if (tx.type === 'advance') {
      advancesReceived += amount;
    }
  }

  const totalPaidToWorker = paymentsReceived + advancesReceived;
  const stillOwed = Math.max(0, confirmedEarnedToDate - totalPaidToWorker);
  const employerTotalPaidOut = safeNonNegative(employerPaidBase) + totalPaidToWorker;

  return {
    recordedDaysCount,
    confirmedDaysCount,
    pendingDaysCount,
    totalExpectedEarnings,
    confirmedEarnedToDate,
    pendingEarnings,
    totalEarnedToDate,
    paymentsReceived,
    advancesReceived,
    totalPaidToWorker,
    stillOwed,
    employerTotalPaidOut,
  };
}
