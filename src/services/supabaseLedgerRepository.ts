import { SupabaseClient } from '@supabase/supabase-js';
import {
  Agreement,
  AgreementStatus,
  LanguageCode,
  OtherWorker,
  PaymentTransaction,
  RecordStatus,
  UserProfile,
  UserRole,
  WorkRecord,
} from '../types';
import { formatFullDate, formatShortDate, formatTimeLabel, getTodayIsoDate } from '../utils/date';
import {
  CreateDraftAgreementInput,
  LedgerRepository,
  LedgerSnapshot,
} from './ledgerRepository';

interface DbProfileRow {
  id: string;
  role: UserRole;
  full_name: string;
  business_name: string | null;
  phone: string | null;
  preferred_language: LanguageCode;
  avatar_url: string | null;
}

interface CounterpartyRow {
  id: string;
  role: UserRole;
  full_name: string;
  business_name: string | null;
  avatar_url: string | null;
}

interface DbAgreementRow {
  id: string;
  reference_code: string;
  worker_id: string;
  employer_id: string;
  supersedes_agreement_id: string | null;
  title: string;
  daily_wage: number | string;
  employer_reported_wage: number | string;
  agreed_days: number;
  payment_schedule: string;
  conditions: string | null;
  worker_confirmed: boolean;
  employer_confirmed: boolean;
  acknowledged_at: string | null;
  status: AgreementStatus;
  dispute_reason: string | null;
  created_at: string;
}

interface DbWorkRecordRow {
  id: string;
  agreement_id: string;
  worker_id: string;
  work_date: string;
  day_number: number;
  wage: number | string;
  status: RecordStatus;
  reported_at: string;
  confirmed_at: string | null;
}

interface DbTransactionRow {
  id: string;
  agreement_id: string;
  worker_id: string;
  employer_id: string;
  type: 'payment' | 'advance' | 'approved_additional';
  amount: number | string;
  note: string | null;
  status: 'Worker Reported' | 'Confirmed';
  occurred_at: string;
}

function mapProfile(row: DbProfileRow): UserProfile {
  return {
    id: row.id,
    role: row.role,
    fullName: row.full_name,
    businessName: row.business_name,
    phone: row.phone,
    preferredLanguage: row.preferred_language,
    avatarUrl: row.avatar_url,
  };
}

function mapWorkRecord(row: DbWorkRecordRow): WorkRecord {
  const workDate = new Date(`${row.work_date}T00:00:00`);
  const timestamp = row.status === 'Employer Confirmed' && row.confirmed_at
    ? new Date(row.confirmed_at)
    : new Date(row.reported_at);
  const prefix = row.status === 'Employer Confirmed' ? 'Confirmed' : 'Logged';

  return {
    id: row.id,
    dayNumber: row.day_number,
    dateLabel: formatFullDate(workDate),
    timeLabel: formatTimeLabel(prefix, timestamp),
    wage: Number(row.wage),
    status: row.status,
  };
}

function mapTransaction(row: DbTransactionRow, employerName: string): PaymentTransaction {
  const occurred = new Date(row.occurred_at);
  const shortDate = formatShortDate(occurred);
  const title =
    row.type === 'payment'
      ? 'Payment received'
      : row.type === 'advance'
        ? 'Advance received'
        : 'Approved additional earning';

  return {
    id: row.id,
    title,
    subtitle: row.note?.trim() ? `${shortDate} • ${row.note.trim()}` : `${shortDate} • ${employerName}`,
    amount: Number(row.amount),
    type: row.type,
    status: row.status,
    dateLabel: shortDate,
    occurredAt: row.occurred_at,
  };
}

export class SupabaseLedgerRepository implements LedgerRepository {
  constructor(private readonly client: SupabaseClient) {}

  async loadProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await this.client
      .from('profiles')
      .select('id, role, full_name, business_name, phone, preferred_language, avatar_url')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data ? mapProfile(data as DbProfileRow) : null;
  }

  async redeemEmployerInvitation(code: string): Promise<UserProfile> {
    const { data, error } = await this.client.rpc('redeem_employer_invitation', {
      p_code: code.trim(),
    });
    if (error) throw error;
    return mapProfile(data as DbProfileRow);
  }

  async load(): Promise<LedgerSnapshot | null> {
    const {
      data: { user },
      error: authError,
    } = await this.client.auth.getUser();
    if (authError || !user) return null;

    const profile = await this.loadProfile(user.id);
    if (!profile) return null;

    const { data: agreementRows, error: agError } = await this.client
      .from('agreements')
      .select(
        'id, reference_code, worker_id, employer_id, supersedes_agreement_id, title, daily_wage, employer_reported_wage, agreed_days, payment_schedule, conditions, worker_confirmed, employer_confirmed, acknowledged_at, status, dispute_reason, created_at'
      )
      .order('created_at', { ascending: false });

    if (agError) throw agError;

    const agreements = (agreementRows ?? []) as DbAgreementRow[];
    if (agreements.length === 0) {
      return {
        language: profile.preferredLanguage,
        role: profile.role,
        agreement: {
          id: 'NO-AGREEMENT',
          title: 'No Active Agreement',
          workerName: profile.role === 'worker' ? profile.fullName : 'No Worker Assigned',
          employerName:
            profile.role === 'employer'
              ? profile.businessName || profile.fullName
              : 'No Employer Assigned',
          dailyWage: 0,
          employerReportedWage: 0,
          agreedDays: 0,
          paymentSchedule: 'Not set',
          conditions: 'No agreement found for this account yet.',
          acknowledgedDate: 'Pending',
          workerConfirmed: false,
          employerConfirmed: false,
          status: 'draft',
        },
        workRecords: [],
        transactions: [],
        otherWorkers: [],
        loggedTodayDate: null,
        employerPaidBase: 0,
      };
    }

    const primary =
      agreements.find((a) => a.status === 'active') ??
      agreements.find((a) => a.status === 'draft') ??
      agreements[0];

    const { data: counterpartiesData } = await this.client.rpc('get_agreement_counterparties', {
      p_agreement_id: primary.id,
    });
    const counterparties = (counterpartiesData ?? []) as CounterpartyRow[];
    const workerCp = counterparties.find((c) => c.id === primary.worker_id);
    const employerCp = counterparties.find((c) => c.id === primary.employer_id);

    const workerName =
      workerCp?.full_name ?? (profile.id === primary.worker_id ? profile.fullName : 'Worker');
    const employerName =
      employerCp?.business_name ||
      employerCp?.full_name ||
      (profile.id === primary.employer_id
        ? profile.businessName || profile.fullName
        : 'Employer');

    const [{ data: wrRows, error: wrError }, { data: txRows, error: txError }] = await Promise.all([
      this.client
        .from('work_records')
        .select('id, agreement_id, worker_id, work_date, day_number, wage, status, reported_at, confirmed_at')
        .eq('agreement_id', primary.id)
        .order('work_date', { ascending: false }),
      this.client
        .from('transactions')
        .select('id, agreement_id, worker_id, employer_id, type, amount, note, status, occurred_at')
        .eq('agreement_id', primary.id)
        .order('occurred_at', { ascending: false }),
    ]);

    if (wrError) throw wrError;
    if (txError) throw txError;

    const rawWorkRecords = (wrRows ?? []) as DbWorkRecordRow[];
    const todayIso = getTodayIsoDate();
    const loggedTodayDate = rawWorkRecords.some((r) => r.work_date === todayIso) ? todayIso : null;

    const mappedAgreement: Agreement = {
      id: primary.reference_code,
      uuid: primary.id,
      referenceCode: primary.reference_code,
      workerId: primary.worker_id,
      employerId: primary.employer_id,
      supersedesAgreementId: primary.supersedes_agreement_id,
      status: primary.status,
      disputeReason: primary.dispute_reason,
      title: primary.title,
      workerName,
      employerName,
      dailyWage: Number(primary.daily_wage),
      employerReportedWage: Number(primary.employer_reported_wage),
      agreedDays: primary.agreed_days,
      paymentSchedule: primary.payment_schedule,
      conditions: primary.conditions ?? '',
      acknowledgedDate: primary.acknowledged_at
        ? formatFullDate(new Date(primary.acknowledged_at))
        : 'Pending',
      workerConfirmed: primary.worker_confirmed,
      employerConfirmed: primary.employer_confirmed,
    };

    // Derive otherWorkers and employerPaidBase from other agreements when acting as employer
    const otherAgreements = agreements.filter((a) => a.id !== primary.id);
    const otherWorkers: OtherWorker[] = [];
    let employerPaidBase = 0;

    if (profile.role === 'employer' && otherAgreements.length > 0) {
      const otherIds = otherAgreements.map((a) => a.id);
      const [{ data: otherWr }, { data: otherTx }] = await Promise.all([
        this.client
          .from('work_records')
          .select('agreement_id, status')
          .in('agreement_id', otherIds),
        this.client
          .from('transactions')
          .select('agreement_id, type, amount')
          .in('agreement_id', otherIds),
      ]);

      for (const ag of otherAgreements) {
        const { data: agCpData } = await this.client.rpc('get_agreement_counterparties', {
          p_agreement_id: ag.id,
        });
        const agCps = (agCpData ?? []) as CounterpartyRow[];
        const w = agCps.find((c) => c.id === ag.worker_id);
        const confirmedDays = (otherWr ?? []).filter(
          (r) => r.agreement_id === ag.id && r.status === 'Employer Confirmed'
        ).length;
        const pendingDays = (otherWr ?? []).filter(
          (r) => r.agreement_id === ag.id && r.status === 'Worker Reported'
        ).length;

        otherWorkers.push({
          id: ag.worker_id,
          name: w?.full_name ?? ag.title,
          dailyWage: Number(ag.daily_wage),
          confirmedDays,
          statusLabel: pendingDays > 0 ? `${pendingDays} pending` : 'Up to date',
        });
      }

      employerPaidBase = (otherTx ?? [])
        .filter((t) => t.type === 'payment' || t.type === 'advance')
        .reduce((sum, t) => sum + Number(t.amount), 0);
    }

    return {
      language: profile.preferredLanguage,
      role: profile.role,
      agreement: mappedAgreement,
      workRecords: rawWorkRecords.map(mapWorkRecord),
      transactions: ((txRows ?? []) as DbTransactionRow[]).map((tx) =>
        mapTransaction(tx, employerName)
      ),
      otherWorkers,
      loggedTodayDate,
      employerPaidBase,
    };
  }

  async save(_snapshot: LedgerSnapshot): Promise<void> {
    // Cloud state uses granular RLS-checked mutations rather than monolithic overwrites.
  }

  async clear(): Promise<void> {
    // Cloud records are never cleared from client-side demo reset.
  }

  async createDraftAgreement(input: CreateDraftAgreementInput): Promise<void> {
    const {
      data: { user },
    } = await this.client.auth.getUser();
    if (!user) throw new Error('Authentication required');

    const refCode = `AH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const { error } = await this.client.from('agreements').insert({
      reference_code: refCode,
      worker_id: input.workerId,
      employer_id: input.employerId,
      created_by: user.id,
      supersedes_agreement_id: input.supersedesAgreementId ?? null,
      title: input.title,
      daily_wage: input.dailyWage,
      employer_reported_wage: input.employerReportedWage,
      agreed_days: input.agreedDays,
      payment_schedule: input.paymentSchedule,
      conditions: input.conditions,
      worker_confirmed: user.id === input.workerId,
      employer_confirmed: user.id === input.employerId,
      status: 'draft',
    });
    if (error) throw error;
  }

  async updateAgreementTerms(agreementUuid: string, updates: Partial<Agreement>): Promise<void> {
    const payload: Record<string, unknown> = {};
    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.dailyWage !== undefined) payload.daily_wage = updates.dailyWage;
    if (updates.employerReportedWage !== undefined) {
      payload.employer_reported_wage = updates.employerReportedWage;
    }
    if (updates.agreedDays !== undefined) payload.agreed_days = updates.agreedDays;
    if (updates.paymentSchedule !== undefined) payload.payment_schedule = updates.paymentSchedule;
    if (updates.conditions !== undefined) payload.conditions = updates.conditions;

    const { error } = await this.client
      .from('agreements')
      .update(payload)
      .eq('id', agreementUuid);
    if (error) throw error;
  }

  async confirmAgreement(
    agreementUuid: string,
    role: UserRole,
    acceptedWage?: number
  ): Promise<void> {
    const payload: Record<string, unknown> =
      role === 'worker' ? { worker_confirmed: true } : { employer_confirmed: true };

    if (acceptedWage !== undefined && acceptedWage > 0) {
      if (role === 'worker') {
        payload.daily_wage = acceptedWage;
      } else {
        payload.employer_reported_wage = acceptedWage;
      }
    }

    const { error } = await this.client
      .from('agreements')
      .update(payload)
      .eq('id', agreementUuid);
    if (error) throw error;
  }

  async raiseDispute(agreementUuid: string, reason: string): Promise<void> {
    const { error } = await this.client
      .from('agreements')
      .update({
        status: 'disputed',
        dispute_reason: reason.trim() || 'Dispute raised',
      })
      .eq('id', agreementUuid);
    if (error) throw error;
  }

  async logWorkRecord(
    agreementUuid: string,
    workerId: string,
    dailyWage: number,
    nextDayNumber: number
  ): Promise<void> {
    const { error } = await this.client.from('work_records').insert({
      agreement_id: agreementUuid,
      worker_id: workerId,
      work_date: getTodayIsoDate(),
      day_number: nextDayNumber,
      wage: dailyWage,
      status: 'Worker Reported',
    });
    if (error) throw error;
  }

  async confirmPendingWorkRecords(agreementUuid: string, recordIds: string[]): Promise<void> {
    if (recordIds.length === 0) return;
    const { error } = await this.client
      .from('work_records')
      .update({ status: 'Employer Confirmed' })
      .eq('agreement_id', agreementUuid)
      .eq('status', 'Worker Reported')
      .in('id', recordIds);
    if (error) throw error;
  }

  async recordTransaction(
    agreementUuid: string,
    workerId: string,
    employerId: string,
    type: 'payment' | 'advance' | 'approved_additional',
    amount: number,
    note?: string
  ): Promise<void> {
    const { error } = await this.client.from('transactions').insert({
      agreement_id: agreementUuid,
      worker_id: workerId,
      employer_id: employerId,
      type,
      amount,
      note: note?.trim() || null,
      status: 'Confirmed',
    });
    if (error) throw error;
  }
}
