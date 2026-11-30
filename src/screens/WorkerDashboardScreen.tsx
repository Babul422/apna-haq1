import React from 'react';
import { WorkerBottomNav } from '../components/BottomNav';
import { ResilientImage } from '../components/ResilientImage';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { ASSETS } from '../data/initialState';

export function WorkerDashboardScreen() {
  const {
    copy,
    cycleLanguage,
    navigate,
    agreement,
    stillOwed,
    confirmedEarnedToDate,
    paymentsReceived,
    recordedDaysCount,
    pendingDaysCount,
    workRecords,
    transactions,
    logWorkedToday,
    loggedTodayDone,
    isAuthenticated,
    resetDemoData,
  } = useApnaHaq();

  const progressPct = Math.min(
    100,
    Math.round((recordedDaysCount / Math.max(1, agreement.agreedDays)) * 100)
  );

  const latestRecord = workRecords[0];
  const paymentTx = transactions.find((t) => t.type === 'payment');
  const advanceTx = transactions.find((t) => t.type === 'advance');

  return (
    <div className="min-h-full bg-light-surface flex flex-col">
      {/* Shared Worker App Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant/40 px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <ResilientImage
            src={ASSETS.avatarRamesh}
            alt="Ramesh Kumar"
            fallbackLabel="RK"
            className="w-[40px] h-[40px] rounded-full object-cover border border-light-outline-variant/60 shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-label text-[12px] font-bold text-light-on-surface-variant">
              {copy.greeting} • {copy.demoDataBadge}
            </span>
            <span className="font-headline text-[16px] font-bold text-light-on-surface leading-tight">
              {agreement.workerName}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isAuthenticated && (
            <button
              type="button"
              onClick={resetDemoData}
              aria-label={copy.resetDemo}
              title={copy.resetDemo}
              className="inline-flex items-center justify-center w-[40px] h-[40px] rounded-full bg-light-surface-container-low border border-light-outline-variant/50 text-light-on-surface hover:bg-light-surface-container transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                restart_alt
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={cycleLanguage}
            aria-label="Change language"
            className="inline-flex items-center gap-1 px-2.5 min-h-[40px] rounded-full bg-light-surface-container-low border border-light-outline-variant/50 text-light-on-surface hover:bg-light-surface-container transition-colors duration-150 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              translate
            </span>
            <span className="font-label text-[12px] font-bold">{copy.shortBadge}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('work-records')}
            aria-label="Notifications"
            className="relative inline-flex items-center justify-center w-[40px] h-[40px] rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors duration-150 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              notifications
            </span>
            {pendingDaysCount > 0 && (
              <span
                role="status"
                aria-label={`${pendingDaysCount} pending confirmation`}
                className="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent"
              />
            )}
          </button>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="flex-1 px-4 py-4 flex flex-col gap-6">
        {/* Financial Overview: Still Owed is the Strongest Focal Point */}
        <section
          aria-labelledby="finance-heading"
          className="rounded-[16px] bg-light-primary text-light-on-primary p-6 flex flex-col gap-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span
                id="finance-heading"
                className="font-label text-[12px] font-bold text-light-on-primary-container uppercase tracking-wider"
              >
                {copy.stillOwed}
              </span>
              <p className="font-display text-[32px] leading-[36px] tracking-[-0.5px] font-bold text-light-on-primary tabular-nums">
                ₹{stillOwed.toLocaleString('en-IN')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('payments')}
              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full bg-light-primary-container text-light-on-primary-container hover:opacity-90 transition-opacity duration-150 cursor-pointer"
            >
              <span className="font-label text-[12px] font-bold">{copy.breakdown}</span>
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          <div className="pt-3 border-t border-white/15 grid grid-cols-2 gap-3">
            <div className="flex flex-col">
              <span className="font-label text-[11px] font-bold text-light-on-primary-container uppercase">
                {copy.earnedToDate}
              </span>
              <span className="font-headline text-[18px] font-semibold text-light-on-primary tabular-nums">
                ₹{confirmedEarnedToDate.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-[11px] font-bold text-light-on-primary-container uppercase">
                {copy.received}
              </span>
              <span className="font-headline text-[18px] font-semibold text-light-on-primary tabular-nums">
                ₹{paymentsReceived.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </section>

        {/* Signature Voice Interaction: Talk to Apna Haq */}
        <section aria-label="Voice assistant">
          <button
            type="button"
            onClick={() => navigate('voice')}
            className="w-full p-4 rounded-[16px] bg-accent-container border border-accent/25 flex items-center justify-between gap-3 hover:opacity-95 transition-opacity duration-150 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center w-[48px] h-[48px] shrink-0">
                <span
                  className="voice-pulse absolute inset-0 rounded-full bg-accent"
                  aria-hidden="true"
                />
                <span className="relative inline-flex items-center justify-center w-[48px] h-[48px] rounded-full bg-accent text-on-accent">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    mic
                  </span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-[16px] font-bold text-on-accent-container">
                  {copy.talkTitle}
                </span>
                <span className="font-body text-[14px] leading-[20px] text-on-accent-container/85">
                  {copy.talkSub}
                </span>
              </div>
            </div>
            <span
              className="material-symbols-outlined text-[20px] text-on-accent-container shrink-0"
              aria-hidden="true"
            >
              graphic_eq
            </span>
          </button>
        </section>

        {/* Active Agreement */}
        <section aria-labelledby="agreement-heading" className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2
              id="agreement-heading"
              className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
            >
              {copy.activeAgreement}
            </h2>
            <span
              role="status"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-[12px] font-bold">{copy.activeStatus}</span>
            </span>
          </div>

          <article className="p-4 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant/60 flex flex-col gap-3">
            <header className="flex items-start justify-between gap-2">
              <div className="flex flex-col">
                <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  {agreement.employerName}
                </h3>
                <p className="font-body text-[14px] text-light-on-surface-variant tabular-nums">
                  ₹{agreement.dailyWage.toLocaleString('en-IN')} {copy.perDay} •{' '}
                  {agreement.agreedDays} {copy.agreedWorkingDays}
                </p>
              </div>
            </header>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-body text-[14px] text-light-on-surface">
                  {recordedDaysCount} {copy.daysRecorded}
                </span>
                <span className="font-label text-[12px] font-bold text-light-on-surface-variant tabular-nums">
                  {recordedDaysCount} / {agreement.agreedDays} {copy.daysLabel}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-primary transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <footer className="pt-2 border-t border-light-outline-variant/40 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!loggedTodayDone) {
                    logWorkedToday();
                  } else {
                    navigate('work-records');
                  }
                }}
                className="inline-flex items-center gap-1.5 text-light-primary hover:underline min-h-[40px] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {loggedTodayDone ? 'check_circle' : 'today'}
                </span>
                <span className="font-label text-[14px] font-bold whitespace-nowrap">
                  {loggedTodayDone ? copy.recordedToday : copy.iWorkedToday}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('agreement')}
                className="inline-flex items-center justify-center px-4 min-h-[40px] rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
              >
                <span className="font-label text-[14px] font-bold whitespace-nowrap">
                  {copy.viewAgreement}
                </span>
              </button>
            </footer>
          </article>
        </section>

        {/* Recent Activity Timeline */}
        <section aria-labelledby="activity-heading" className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2
              id="activity-heading"
              className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
            >
              {copy.recentActivity}
            </h2>
            <button
              type="button"
              onClick={() => navigate('work-records')}
              className="font-label text-[12px] font-bold text-light-primary hover:underline cursor-pointer"
            >
              {copy.seeAll}
            </button>
          </div>

          <ul className="divide-y divide-light-outline-variant/50 bg-light-surface-container-lowest rounded-[12px] border border-light-outline-variant/50">
            {latestRecord && (
              <li className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      latestRecord.status === 'Employer Confirmed'
                        ? 'text-success'
                        : 'text-warning'
                    }`}
                    aria-hidden="true"
                  >
                    {latestRecord.status === 'Employer Confirmed'
                      ? 'check_circle'
                      : 'schedule'}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-title text-[15px] font-bold text-light-on-surface">
                      {copy.workRecorded}
                    </span>
                    <span className="font-body text-[13px] text-light-on-surface-variant">
                      {latestRecord.dayNumber >= 5 ? copy.todayLabel : latestRecord.dateLabel} •{' '}
                      {latestRecord.status === 'Employer Confirmed'
                        ? copy.employerConfirmed
                        : copy.awaitingConfirmation}
                    </span>
                  </div>
                </div>
                <span className="font-label text-[14px] font-bold text-light-on-surface tabular-nums">
                  ₹{latestRecord.wage.toLocaleString('en-IN')}
                </span>
              </li>
            )}

            {paymentTx && (
              <li className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="material-symbols-outlined text-[20px] text-success"
                    aria-hidden="true"
                  >
                    payments
                  </span>
                  <div className="flex flex-col">
                    <span className="font-title text-[15px] font-bold text-light-on-surface">
                      {copy.paymentRecorded}
                    </span>
                    <span className="font-body text-[13px] text-light-on-surface-variant">
                      {paymentTx.dateLabel} • {copy.employerConfirmed}
                    </span>
                  </div>
                </div>
                <span className="font-label text-[14px] font-bold text-success tabular-nums">
                  +₹{paymentTx.amount.toLocaleString('en-IN')}
                </span>
              </li>
            )}

            {advanceTx && (
              <li className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="material-symbols-outlined text-[20px] text-light-primary"
                    aria-hidden="true"
                  >
                    account_balance_wallet
                  </span>
                  <div className="flex flex-col">
                    <span className="font-title text-[15px] font-bold text-light-on-surface">
                      {copy.advanceReceived}
                    </span>
                    <span className="font-body text-[13px] text-light-on-surface-variant">
                      {advanceTx.dateLabel} • {copy.employerConfirmed}
                    </span>
                  </div>
                </div>
                <span className="font-label text-[14px] font-bold text-light-on-surface tabular-nums">
                  ₹{advanceTx.amount.toLocaleString('en-IN')}
                </span>
              </li>
            )}

            <li className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="material-symbols-outlined text-[20px] text-success"
                  aria-hidden="true"
                >
                  verified
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-[15px] font-bold text-light-on-surface">
                    {copy.agreementConfirmed}
                  </span>
                  <span className="font-body text-[13px] text-light-on-surface-variant">
                    {agreement.acknowledgedDate} • {agreement.employerName}
                  </span>
                </div>
              </div>
              <span className="font-label text-[12px] font-bold text-light-on-surface-variant tabular-nums">
                {agreement.agreedDays} {copy.daysLabel}
              </span>
            </li>
          </ul>
        </section>
      </main>

      <WorkerBottomNav active="worker-dashboard" />
    </div>
  );
}
