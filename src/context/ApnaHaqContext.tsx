import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  INITIAL_AGREEMENT,
  INITIAL_OTHER_WORKERS,
  INITIAL_TRANSACTIONS,
  INITIAL_WORK_RECORDS,
} from '../data/initialState';
import { COPY_BY_LANG, LANGUAGE_ORDER } from '../data/localization';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  CreateDraftAgreementInput,
  LedgerSnapshot,
} from '../services/ledgerRepository';
import { localLedgerRepository } from '../services/localLedgerRepository';
import { SupabaseLedgerRepository } from '../services/supabaseLedgerRepository';
import {
  Agreement,
  LanguageCode,
  OtherWorker,
  PaymentTransaction,
  ScreenId,
  UserProfile,
  UserRole,
  WorkRecord,
} from '../types';
import {
  formatFullDate,
  formatShortDate,
  formatTimeLabel,
  getTodayIsoDate,
} from '../utils/date';
import { calculateWageMetrics } from '../utils/wageCalculations';

const DEFAULT_DEMO_STATE: LedgerSnapshot = {
  language: 'en',
  role: 'worker',
  agreement: INITIAL_AGREEMENT,
  workRecords: INITIAL_WORK_RECORDS,
  transactions: INITIAL_TRANSACTIONS,
  otherWorkers: INITIAL_OTHER_WORKERS,
  loggedTodayDate: null,
  employerPaidBase: 5000,
};

function loadDemoStateSync(): LedgerSnapshot {
  try {
    const raw = localStorage.getItem('apna_haq_state_v1');
    if (!raw) return DEFAULT_DEMO_STATE;
    const parsed = JSON.parse(raw) as Partial<LedgerSnapshot>;
    return { ...DEFAULT_DEMO_STATE, ...parsed };
  } catch {
    return DEFAULT_DEMO_STATE;
  }
}

interface ApnaHaqContextValue {
  screen: ScreenId;
  navigate: (screen: ScreenId) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  cycleLanguage: () => void;
  copy: (typeof COPY_BY_LANG)['en'];
  role: UserRole;
  setRole: (role: UserRole) => void;
  agreement: Agreement;
  workRecords: WorkRecord[];
  transactions: PaymentTransaction[];
  otherWorkers: OtherWorker[];
  loggedTodayDone: boolean;
  // Auth & Cloud state
  isSupabaseConfigured: boolean;
  isAuthenticated: boolean;
  authLoading: boolean;
  authUser: User | null;
  profile: UserProfile | null;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  signOut: () => Promise<void>;
  redeemEmployerInvite: (code: string) => Promise<void>;
  refreshCloudLedger: () => Promise<void>;
  // Computed financials
  totalExpectedEarnings: number;
  confirmedEarnedToDate: number;
  pendingEarnings: number;
  totalEarnedToDate: number;
  paymentsReceived: number;
  advancesReceived: number;
  stillOwed: number;
  recordedDaysCount: number;
  confirmedDaysCount: number;
  pendingDaysCount: number;
  employerTotalPaidOut: number;
  // Actions
  logWorkedToday: () => void;
  confirmPendingDaysForRamesh: () => void;
  addPaymentOrAdvance: (type: 'payment' | 'advance', amount: number, note?: string) => void;
  createDraftAgreement: (input: CreateDraftAgreementInput) => Promise<void>;
  updateAgreement: (updates: Partial<Agreement>) => void;
  resolveConflictWage: (acceptedWage: number) => void;
  raiseDispute: (reason: string) => Promise<void>;
  resetDemoData: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  // Modal states
  paymentModal: { open: boolean; type: 'payment' | 'advance' };
  openPaymentModal: (type: 'payment' | 'advance') => void;
  closePaymentModal: () => void;
  agreementModalOpen: boolean;
  setAgreementModalOpen: (open: boolean) => void;
  shareModalOpen: boolean;
  setShareModalOpen: (open: boolean) => void;
}

const ApnaHaqContext = createContext<ApnaHaqContextValue | null>(null);

export function ApnaHaqProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [state, setState] = useState<LedgerSnapshot>(loadDemoStateSync);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [paymentModal, setPaymentModal] = useState<{ open: boolean; type: 'payment' | 'advance' }>({
    open: false,
    type: 'payment',
  });
  const [agreementModalOpen, setAgreementModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const supabaseRepo = useMemo(
    () => (supabase ? new SupabaseLedgerRepository(supabase) : null),
    []
  );

  // Only full (non-anonymous) accounts can mutate cloud Postgres tables
  const isAuthenticated = Boolean(authUser && !authUser.is_anonymous && supabaseRepo);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const loadCloudState = useCallback(
    async (user: User) => {
      if (!supabaseRepo) return;
      try {
        const userProfile = await supabaseRepo.loadProfile(user.id);
        setProfile(userProfile);

        const cloudSnapshot = await supabaseRepo.load();
        if (cloudSnapshot) {
          setState(cloudSnapshot);
        } else if (userProfile) {
          setState((prev) => ({
            ...prev,
            role: userProfile.role,
            language: userProfile.preferredLanguage,
          }));
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load cloud ledger';
        showToast(message);
      }
    },
    [supabaseRepo, showToast]
  );

  // Supabase Auth session restoration & subscription
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (!mounted) return;
        const user = session?.user ?? null;
        setAuthUser(user);
        if (user && !user.is_anonymous) {
          await loadCloudState(user);
        }
      })
      .finally(() => {
        if (mounted) setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const user = session?.user ?? null;
      setAuthUser(user);

      if (user && !user.is_anonymous) {
        void loadCloudState(user);
      } else if (!user) {
        setProfile(null);
        setState(loadDemoStateSync());
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadCloudState]);

  // Persist to localStorage ONLY in unauthenticated demo mode
  useEffect(() => {
    if (isAuthenticated) return;
    void localLedgerRepository.save(state);
  }, [state, isAuthenticated]);

  const refreshCloudLedger = useCallback(async () => {
    if (!authUser) return;
    await loadCloudState(authUser);
  }, [authUser, loadCloudState]);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      showToast(error.message);
      return;
    }
    setAuthUser(null);
    setProfile(null);
    setState(loadDemoStateSync());
    setScreen('welcome');
    showToast('Signed out. Switched to local demo mode.');
  }, [showToast]);

  const redeemEmployerInvite = useCallback(
    async (code: string) => {
      if (!supabaseRepo || !authUser) {
        throw new Error('Sign in first to redeem an employer invitation.');
      }
      const updatedProfile = await supabaseRepo.redeemEmployerInvitation(code);
      setProfile(updatedProfile);
      await loadCloudState(authUser);
      setScreen('employer-dashboard');
      showToast('Employer access verified.');
    },
    [supabaseRepo, authUser, loadCloudState, showToast]
  );

  // Authoritative role: DB profile role when authenticated, demo role otherwise
  const effectiveRole: UserRole = isAuthenticated && profile ? profile.role : state.role;

  const navigate = (next: ScreenId) => {
    if (isAuthenticated && profile) {
      if (next === 'employer-dashboard' && profile.role !== 'employer') {
        showToast('Employer dashboard requires verified employer access.');
        setScreen('worker-dashboard');
        return;
      }
      setScreen(next);
      return;
    }

    setScreen(next);
    if (next === 'worker-dashboard') {
      setState((prev) => ({ ...prev, role: 'worker' }));
    } else if (next === 'employer-dashboard') {
      setState((prev) => ({ ...prev, role: 'employer' }));
    }
  };

  const setLanguage = (language: LanguageCode) => {
    setState((prev) => ({ ...prev, language }));
    if (isAuthenticated && supabase && authUser) {
      void supabase
        .from('profiles')
        .update({ preferred_language: language })
        .eq('id', authUser.id);
    }
  };

  const cycleLanguage = () => {
    const idx = LANGUAGE_ORDER.indexOf(state.language);
    const next = LANGUAGE_ORDER[(idx + 1) % LANGUAGE_ORDER.length];
    setLanguage(next);
  };

  const setRole = (role: UserRole) => {
    if (isAuthenticated) {
      showToast('Role is managed by your verified account.');
      return;
    }
    setState((prev) => ({ ...prev, role }));
  };

  const logWorkedToday = () => {
    if (isAuthenticated && supabaseRepo && authUser) {
      if (effectiveRole !== 'worker') {
        showToast('Only workers can log daily attendance.');
        return;
      }
      if (!state.agreement.uuid || state.agreement.status !== 'active') {
        showToast('An active, mutually confirmed agreement is required.');
        return;
      }
      if (state.loggedTodayDate === getTodayIsoDate()) {
        showToast('Today’s work is already logged.');
        return;
      }
      const nextDay = state.workRecords.length + 1;
      void supabaseRepo
        .logWorkRecord(state.agreement.uuid, authUser.id, state.agreement.dailyWage, nextDay)
        .then(async () => {
          await refreshCloudLedger();
          showToast(`Today’s work recorded. Sent to ${state.agreement.employerName}.`);
        })
        .catch((err) => {
          showToast(err instanceof Error ? err.message : 'Unable to log work record.');
        });
      return;
    }

    const todayIso = getTodayIsoDate();
    if (state.loggedTodayDate === todayIso) {
      showToast('Today’s work is already logged.');
      return;
    }
    const now = new Date();
    const fullDate = formatFullDate(now);
    const shortDate = formatShortDate(now);
    const timeLabel = formatTimeLabel('Logged', now);

    setState((prev) => {
      if (prev.loggedTodayDate === todayIso) return prev;
      const nextDay = prev.workRecords.length + 1;
      const newRec: WorkRecord = {
        id: `rec-${nextDay}-${Date.now()}`,
        dayNumber: nextDay,
        dateLabel: fullDate,
        timeLabel,
        wage: prev.agreement.dailyWage,
        status: 'Worker Reported',
      };
      const newTx: PaymentTransaction = {
        id: `tx-wage-${Date.now()}`,
        title: 'Daily wage recorded',
        subtitle: `${shortDate} • Day ${nextDay}`,
        amount: prev.agreement.dailyWage,
        type: 'wage',
        status: 'Worker Reported',
        dateLabel: shortDate,
      };
      return {
        ...prev,
        loggedTodayDate: todayIso,
        workRecords: [newRec, ...prev.workRecords],
        transactions: [newTx, ...prev.transactions],
      };
    });
    showToast(`Today’s work recorded. Sent to ${state.agreement.employerName}.`);
  };

  const confirmPendingDaysForRamesh = () => {
    if (isAuthenticated && supabaseRepo) {
      if (effectiveRole !== 'employer') {
        showToast('Only employers can confirm work records.');
        return;
      }
      if (!state.agreement.uuid) {
        showToast('No agreement found.');
        return;
      }
      const pendingIds = state.workRecords
        .filter((r) => r.status === 'Worker Reported')
        .map((r) => r.id);
      if (pendingIds.length === 0) {
        showToast('No pending work records to confirm.');
        return;
      }
      void supabaseRepo
        .confirmPendingWorkRecords(state.agreement.uuid, pendingIds)
        .then(async () => {
          await refreshCloudLedger();
          showToast(`Work record confirmed by ${state.agreement.employerName}.`);
        })
        .catch((err) => {
          showToast(err instanceof Error ? err.message : 'Unable to confirm work records.');
        });
      return;
    }

    setState((prev) => ({
      ...prev,
      workRecords: prev.workRecords.map((r) =>
        r.status === 'Worker Reported'
          ? {
              ...r,
              status: 'Employer Confirmed',
              timeLabel: r.timeLabel.replace('Logged', 'Confirmed'),
            }
          : r
      ),
      transactions: prev.transactions.map((t) =>
        t.type === 'wage' && t.status === 'Worker Reported'
          ? { ...t, status: 'Confirmed' }
          : t
      ),
    }));
    showToast('Work record confirmed by Suresh Contractors.');
  };

  const addPaymentOrAdvance = (type: 'payment' | 'advance', amount: number, note?: string) => {
    if (!amount || amount <= 0) return;

    if (isAuthenticated && supabaseRepo) {
      if (effectiveRole !== 'employer') {
        showToast('Only employers can record payments or advances.');
        return;
      }
      if (!state.agreement.uuid || !state.agreement.workerId || !state.agreement.employerId) {
        showToast('An active agreement is required before recording payments.');
        return;
      }
      void supabaseRepo
        .recordTransaction(
          state.agreement.uuid,
          state.agreement.workerId,
          state.agreement.employerId,
          type,
          amount,
          note
        )
        .then(async () => {
          await refreshCloudLedger();
          showToast(
            type === 'payment'
              ? `Payment of ₹${amount.toLocaleString('en-IN')} recorded.`
              : `Advance of ₹${amount.toLocaleString('en-IN')} recorded.`
          );
        })
        .catch((err) => {
          showToast(err instanceof Error ? err.message : 'Unable to record transaction.');
        });
      return;
    }

    const shortDate = formatShortDate(new Date());
    setState((prev) => {
      const title = type === 'payment' ? 'Payment received' : 'Advance received';
      const newTx: PaymentTransaction = {
        id: `tx-${Date.now()}`,
        title,
        subtitle: note?.trim()
          ? `${shortDate} • ${note.trim()}`
          : `${shortDate} • ${prev.agreement.employerName}`,
        amount,
        type,
        status: 'Confirmed',
        dateLabel: shortDate,
      };
      return {
        ...prev,
        transactions: [newTx, ...prev.transactions],
      };
    });
    showToast(
      type === 'payment'
        ? `Payment of ₹${amount.toLocaleString('en-IN')} recorded.`
        : `Advance of ₹${amount.toLocaleString('en-IN')} recorded.`
    );
  };

  const createDraftAgreement = async (input: CreateDraftAgreementInput) => {
    if (!isAuthenticated || !supabaseRepo) {
      showToast('Sign in to create a cloud agreement.');
      return;
    }
    await supabaseRepo.createDraftAgreement(input);
    await refreshCloudLedger();
    showToast('Draft agreement created.');
  };

  const raiseDispute = async (reason: string) => {
    if (!isAuthenticated || !supabaseRepo || !state.agreement.uuid) {
      showToast('An active cloud agreement is required to raise a dispute.');
      return;
    }
    await supabaseRepo.raiseDispute(state.agreement.uuid, reason);
    await refreshCloudLedger();
    showToast('Agreement marked as disputed.');
  };

  const updateAgreement = (updates: Partial<Agreement>) => {
    if (isAuthenticated && supabaseRepo) {
      if (!state.agreement.uuid) {
        showToast('No agreement found to update.');
        return;
      }
      const roleSafeUpdates: Partial<Agreement> = { ...updates };
      if (effectiveRole === 'worker') {
        delete roleSafeUpdates.employerReportedWage;
      }
      void supabaseRepo
        .updateAgreementTerms(state.agreement.uuid, roleSafeUpdates)
        .then(async () => {
          await refreshCloudLedger();
          showToast('Agreement details updated.');
        })
        .catch((err) => {
          showToast(err instanceof Error ? err.message : 'Unable to update agreement.');
        });
      return;
    }

    setState((prev) => ({
      ...prev,
      agreement: {
        ...prev.agreement,
        ...updates,
      },
    }));
    showToast('Agreement details updated.');
  };

  const resolveConflictWage = (acceptedWage: number) => {
    if (isAuthenticated && supabaseRepo) {
      if (!state.agreement.uuid) {
        showToast('No agreement found.');
        return;
      }
      void supabaseRepo
        .confirmAgreement(state.agreement.uuid, effectiveRole, acceptedWage)
        .then(async () => {
          await refreshCloudLedger();
          showToast(`Confirmed your side at ₹${acceptedWage.toLocaleString('en-IN')} / day.`);
        })
        .catch((err) => {
          showToast(err instanceof Error ? err.message : 'Unable to confirm agreement wage.');
        });
      return;
    }

    setState((prev) => ({
      ...prev,
      agreement: {
        ...prev.agreement,
        dailyWage: acceptedWage,
        employerReportedWage: acceptedWage,
        workerConfirmed: true,
        employerConfirmed: true,
      },
    }));
    showToast(`Mutually agreed at ₹${acceptedWage.toLocaleString('en-IN')} / day.`);
  };

  const resetDemoData = () => {
    if (isAuthenticated) {
      showToast('Demo reset is disabled while signed in.');
      return;
    }
    setState(DEFAULT_DEMO_STATE);
    void localLedgerRepository.clear();
    showToast('Demo data restored to original state.');
  };

  const metrics = useMemo(
    () =>
      calculateWageMetrics({
        agreement: state.agreement,
        workRecords: state.workRecords,
        transactions: state.transactions,
        employerPaidBase: state.employerPaidBase,
      }),
    [state]
  );

  const loggedTodayDone = state.loggedTodayDate === getTodayIsoDate();

  const value: ApnaHaqContextValue = {
    screen,
    navigate,
    language: state.language,
    setLanguage,
    cycleLanguage,
    copy: COPY_BY_LANG[state.language],
    role: effectiveRole,
    setRole,
    agreement: state.agreement,
    workRecords: state.workRecords,
    transactions: state.transactions,
    otherWorkers: state.otherWorkers,
    loggedTodayDone,
    isSupabaseConfigured,
    isAuthenticated,
    authLoading,
    authUser,
    profile,
    authModalOpen,
    setAuthModalOpen,
    signOut,
    redeemEmployerInvite,
    refreshCloudLedger,
    ...metrics,
    logWorkedToday,
    confirmPendingDaysForRamesh,
    addPaymentOrAdvance,
    createDraftAgreement,
    updateAgreement,
    resolveConflictWage,
    raiseDispute,
    resetDemoData,
    toastMessage,
    showToast,
    paymentModal,
    openPaymentModal: (type) => setPaymentModal({ open: true, type }),
    closePaymentModal: () => setPaymentModal((prev) => ({ ...prev, open: false })),
    agreementModalOpen,
    setAgreementModalOpen,
    shareModalOpen,
    setShareModalOpen,
  };

  return <ApnaHaqContext.Provider value={value}>{children}</ApnaHaqContext.Provider>;
}

export function useApnaHaq() {
  const ctx = useContext(ApnaHaqContext);
  if (!ctx) {
    throw new Error('useApnaHaq must be used within ApnaHaqProvider');
  }
  return ctx;
}
