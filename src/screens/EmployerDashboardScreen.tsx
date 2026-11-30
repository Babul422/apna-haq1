import React from 'react';
import { EmployerBottomNav } from '../components/BottomNav';
import { ResilientImage } from '../components/ResilientImage';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { ASSETS } from '../data/initialState';

export function EmployerDashboardScreen() {
  const {
    copy,
    navigate,
    agreement,
    otherWorkers,
    recordedDaysCount,
    pendingDaysCount,
    employerTotalPaidOut,
    confirmPendingDaysForRamesh,
    openPaymentModal,
    setAgreementModalOpen,
    isAuthenticated,
    resetDemoData,
  } = useApnaHaq();

  const latestDay = recordedDaysCount;
  const allConfirmed = pendingDaysCount === 0;

  return (
    <div className="min-h-full bg-light-surface flex flex-col">
      {/* Employer Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant/40 px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <ResilientImage
            src={ASSETS.avatarSuresh}
            alt="Suresh Kumar"
            fallbackLabel="SK"
            className="w-[40px] h-[40px] rounded-full object-cover border border-light-outline-variant/60 shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-label text-[12px] font-bold text-light-on-surface-variant">
              {agreement.employerName} • {copy.demoDataBadge}
            </span>
            <span className="font-headline text-[16px] font-bold text-light-on-surface leading-tight">
              {copy.goodMorningSuresh}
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
              className="inline-flex items-center justify-center w-[36px] h-[36px] rounded-full bg-light-surface-container-low border border-light-outline-variant/50 text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                restart_alt
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('welcome')}
            className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-full bg-light-surface-container-low border border-light-outline-variant/50 text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              swap_horiz
            </span>
            <span className="font-label text-[12px] font-bold">{copy.switchRole}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-4 flex flex-col gap-6">
        {/* Overview Grid */}
        <section aria-label="Contractor overview" className="grid grid-cols-2 gap-2">
          <div className="p-4 rounded-[16px] bg-light-primary text-light-on-primary flex flex-col gap-1">
            <span className="font-label text-[12px] font-bold text-light-on-primary-container uppercase">
              {copy.pendingReview}
            </span>
            <span className="font-display text-[32px] leading-[36px] font-bold tabular-nums">
              {pendingDaysCount}
            </span>
          </div>
          <div className="p-4 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant/60 flex flex-col gap-1">
            <span className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase">
              {copy.activeWorkers}
            </span>
            <span className="font-display text-[32px] leading-[36px] font-bold text-light-on-surface tabular-nums">
              {1 + otherWorkers.length}
            </span>
          </div>
          <div className="p-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant/60 flex items-center justify-between">
            <span className="font-body text-[14px] text-light-on-surface-variant">
              {copy.agreementsCountLabel}
            </span>
            <span className="font-headline text-[16px] font-bold text-light-on-surface tabular-nums">
              {1 + otherWorkers.length}
            </span>
          </div>
          <div className="p-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant/60 flex items-center justify-between">
            <span className="font-body text-[14px] text-light-on-surface-variant">
              {copy.paidOut}
            </span>
            <span className="font-headline text-[16px] font-bold text-light-on-surface tabular-nums">
              ₹{employerTotalPaidOut.toLocaleString('en-IN')}
            </span>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setAgreementModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-[14px] font-bold whitespace-nowrap">
              {copy.createAgreement}
            </span>
          </button>
          <button
            type="button"
            onClick={() => openPaymentModal('payment')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              payments
            </span>
            <span className="font-label text-[14px] font-bold whitespace-nowrap">
              {copy.recordPayment}
            </span>
          </button>
        </section>

        {/* Worker Roster */}
        <section aria-labelledby="workers-heading" className="flex flex-col gap-2">
          <h2
            id="workers-heading"
            className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
          >
            {copy.activeWorkers}
          </h2>

          <div className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant/60 divide-y divide-light-outline-variant/40">
            {/* Ramesh Kumar (Confirmation Pending) */}
            <div className="p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <ResilientImage
                    src={ASSETS.avatarRamesh}
                    alt="Ramesh Kumar"
                    fallbackLabel="RK"
                    className="w-[40px] h-[40px] rounded-full object-cover shrink-0"
                  />
                  <div className="flex flex-col">
                    <span className="font-title text-[16px] font-bold text-light-on-surface">
                      {agreement.workerName}
                    </span>
                    <span className="font-body text-[14px] text-light-on-surface-variant tabular-nums">
                      ₹{agreement.dailyWage.toLocaleString('en-IN')}{copy.perDay} •{' '}
                      {recordedDaysCount} {copy.daysRecorded}
                    </span>
                  </div>
                </div>
                <span
                  role="status"
                  className={`px-2.5 py-1 rounded-full font-label text-[12px] font-bold ${
                    allConfirmed
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  {allConfirmed ? copy.confirmedStatus : copy.pendingStatus}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={confirmPendingDaysForRamesh}
                  disabled={allConfirmed}
                  className={`flex-1 min-h-[44px] px-4 rounded-full font-label text-[14px] font-bold transition-colors cursor-pointer ${
                    allConfirmed
                      ? 'bg-success text-on-success cursor-default'
                      : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  }`}
                >
                  {allConfirmed
                    ? `${copy.dayLabel} ${latestDay} ${copy.dayConfirmed}`
                    : `${copy.confirmDay} ${latestDay}`}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('agreement')}
                  className="px-4 min-h-[44px] inline-flex items-center justify-center rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <span className="font-label text-[14px] font-bold">{copy.reviewAction}</span>
                </button>
              </div>
            </div>

            {/* Other Sample Workers */}
            {otherWorkers.map((worker) => (
              <div
                key={worker.id}
                className="p-4 flex items-center justify-between gap-2"
              >
                <div className="flex flex-col">
                  <span className="font-title text-[16px] font-bold text-light-on-surface">
                    {worker.name}
                  </span>
                  <span className="font-body text-[14px] text-light-on-surface-variant tabular-nums">
                    ₹{worker.dailyWage.toLocaleString('en-IN')}{copy.perDay} •{' '}
                    {worker.confirmedDays} {copy.daysConfirmed}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-[12px] font-bold">
                  {worker.statusLabel}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <EmployerBottomNav active="employer-dashboard" />
    </div>
  );
}
