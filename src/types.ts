export type ScreenId =
  | 'welcome'
  | 'worker-dashboard'
  | 'employer-dashboard'
  | 'work-records'
  | 'payments'
  | 'agreement'
  | 'voice';

export type LanguageCode = 'en' | 'hi' | 'kn' | 'bn' | 'ne';

export type UserRole = 'worker' | 'employer';

export type RecordStatus = 'Worker Reported' | 'Employer Confirmed';

export interface WorkRecord {
  id: string;
  dayNumber: number;
  dateLabel: string;
  timeLabel: string;
  wage: number;
  status: RecordStatus;
}

export type TransactionType = 'payment' | 'advance' | 'approved_additional' | 'wage';

export interface PaymentTransaction {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  type: TransactionType;
  status: RecordStatus | 'Confirmed';
  dateLabel: string;
  occurredAt?: string;
}

export type AgreementStatus = 'draft' | 'active' | 'completed' | 'disputed';

export interface Agreement {
  id: string;
  uuid?: string;
  referenceCode?: string;
  workerId?: string;
  employerId?: string;
  supersedesAgreementId?: string | null;
  status?: AgreementStatus;
  disputeReason?: string | null;
  title: string;
  workerName: string;
  employerName: string;
  dailyWage: number;
  employerReportedWage: number;
  agreedDays: number;
  paymentSchedule: string;
  conditions: string;
  acknowledgedDate: string;
  workerConfirmed: boolean;
  employerConfirmed: boolean;
}

export interface UserProfile {
  id: string;
  role: UserRole;
  fullName: string;
  businessName: string | null;
  phone: string | null;
  preferredLanguage: LanguageCode;
  avatarUrl: string | null;
}

export interface OtherWorker {
  id: string;
  name: string;
  dailyWage: number;
  confirmedDays: number;
  statusLabel: string;
}

export type VoiceState =
  | 'listening'
  | 'processing'
  | 'understanding'
  | 'clarification'
  | 'failure';

export type VoiceIntentType = 'agreement' | 'work_today' | 'payment' | 'advance';

export interface VoiceIntentPayload {
  type: VoiceIntentType;
  transcript: string;
  summaryHeadline: string;
  summaryDetail: string;
  amount?: number;
  days?: number;
}
