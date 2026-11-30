import {
  Agreement,
  LanguageCode,
  OtherWorker,
  PaymentTransaction,
  UserProfile,
  UserRole,
  WorkRecord,
} from '../types';

export interface LedgerSnapshot {
  language: LanguageCode;
  role: UserRole;
  agreement: Agreement;
  workRecords: WorkRecord[];
  transactions: PaymentTransaction[];
  otherWorkers: OtherWorker[];
  loggedTodayDate: string | null;
  employerPaidBase: number;
}

export interface CreateDraftAgreementInput {
  workerId: string;
  employerId: string;
  title: string;
  dailyWage: number;
  employerReportedWage: number;
  agreedDays: number;
  paymentSchedule: string;
  conditions: string;
  supersedesAgreementId?: string | null;
}

/**
 * Storage abstraction boundary for Apna Haq.
 * Implemented by LocalLedgerRepository (demo/offline) and SupabaseLedgerRepository (authenticated cloud).
 */
export interface LedgerRepository {
  load(): Promise<LedgerSnapshot | null>;
  save(snapshot: LedgerSnapshot): Promise<void>;
  clear(): Promise<void>;

  loadProfile?(userId: string): Promise<UserProfile | null>;
  redeemEmployerInvitation?(code: string): Promise<UserProfile>;
  createDraftAgreement?(input: CreateDraftAgreementInput): Promise<void>;
  updateAgreementTerms?(agreementUuid: string, updates: Partial<Agreement>): Promise<void>;
  confirmAgreement?(agreementUuid: string, role: UserRole, acceptedWage?: number): Promise<void>;
  raiseDispute?(agreementUuid: string, reason: string): Promise<void>;
  logWorkRecord?(agreementUuid: string, workerId: string, dailyWage: number, nextDayNumber: number): Promise<void>;
  confirmPendingWorkRecords?(agreementUuid: string, recordIds: string[]): Promise<void>;
  recordTransaction?(
    agreementUuid: string,
    workerId: string,
    employerId: string,
    type: 'payment' | 'advance' | 'approved_additional',
    amount: number,
    note?: string
  ): Promise<void>;
}
