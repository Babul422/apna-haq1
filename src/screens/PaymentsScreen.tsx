import React from 'react';
import { EmployerBottomNav, WorkerBottomNav } from '../components/BottomNav';
import { ResilientImage } from '../components/ResilientImage';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { ASSETS } from '../data/initialState';

export function PaymentsScreen() {
  const {
    copy,
    role,
    navigate,
    confirmedDaysCount,
    stillOwed,
    confirmedEarnedToDate,
    pendingEarnings,
    paymentsReceived,
    advancesReceived,
    transactions,
    openPaymentModal,
  } = useApnaHaq();

  return (
    <div className="min-h-full bg-light-surface flex flex-col">
      {/* Shared App Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant/40 px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <ResilientImage
            src={role === 'employer' ? ASSETS.avatarSuresh : ASSETS.avatarRamesh}
            alt={role === 'employer' ? 'Suresh Kumar' : 'Ramesh Kumar'}
            fallbackLabel={role === 'employer' ? 'SK' : 'RK'}
            className="w-[40px] h-[40px] rounded-full object-cover border border-light-outline-variant/60 shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-label text-[12px] font-bold text-light-on-surface-variant">
              {copy.wagesAndLedger} • {copy.demoDataBadge}
            </span>
            <span className="font-headline text-[16px] font-bold text-light-on-surface leading-tight">
              {copy.paymentsAndOwed}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('voice')}
          className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-full bg-accent-container text-on-accent-container hover:opacity-90 transition-opacity cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            mic
          </span>
          <span className="font-label text-[12px] font-bold whitespace-nowrap">
            {copy.askApnaHaq}
          </span>
        </button>
      </header>

      <main className="flex-1 px-4 py-4 flex flex-col gap-6">
        {/* Outstanding Wages Transparent Breakdown */}
        <section
          aria-labelledby="owed-question"
          className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant/70 p-6 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <span
              id="owed-question"
              className="font-body text-[14px] text-light-on-surface-variant"
            >
              {copy.howMuchOwedQuestion}
            </span>
            <p className="font-display text-[32px] leading-[36px] tracking-[-0.5px] font-bold text-light-on-surface tabular-nums">
              ₹{stillOwed.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="pt-3 border-t border-light-outline-variant/40 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-body text-[14px] text-light-on-surface-variant">
                {copy.earnedToDate} ({confirmedDaysCount} {copy.confirmedDaysLabel})
              </span>
              <span className="font-title text-[16px] font-bold text-light-on-surface tabular-nums">
                ₹{confirmedEarnedToDate.toLocaleString('en-IN')}
              </span>
            </div>
            {pendingEarnings > 0 && (
              <div className="flex items-center justify-between">
                <span className="font-body text-[14px] text-warning">
                  {copy.pendingVerification}
                </span>
                <span className="font-title text-[15px] font-bold text-warning tabular-nums">
                  +₹{pendingEarnings.toLocaleString('en-IN')}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="font-body text-[14px] text-light-on-surface-variant">
                {copy.paymentsReceivedLabel}
              </span>
              <span className="font-title text-[16px] font-bold text-success tabular-nums">
                - ₹{paymentsReceived.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-[14px] text-light-on-surface-variant">
                {copy.advancesLabel}
              </span>
              <span className="font-title text-[16px] font-bold text-light-on-surface tabular-nums">
                - ₹{advancesReceived.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-[12px] bg-light-surface-container-low flex items-start gap-2">
            <span
              className="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5"
              aria-hidden="true"
            >
              info
            </span>
            <p className="font-body text-[14px] text-light-on-surface-variant text-pretty">
              &ldquo;{copy.owedNotePrefix} ₹
              {stillOwed.toLocaleString('en-IN')} {copy.owedNoteSuffix}&rdquo;
            </p>
          </div>
        </section>

        {/* Primary Payment Actions */}
        <section className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => openPaymentModal('payment')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_card
            </span>
            <span className="font-label text-[14px] font-bold whitespace-nowrap">
              {copy.recordPayment}
            </span>
          </button>
          <button
            type="button"
            onClick={() => openPaymentModal('advance')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              payments
            </span>
            <span className="font-label text-[14px] font-bold whitespace-nowrap">
              {copy.recordAdvance}
            </span>
          </button>
        </section>

        {/* Chronological Payment History */}
        <section aria-labelledby="tx-heading" className="flex flex-col gap-2">
          <h2
            id="tx-heading"
            className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
          >
            {copy.paymentHistory}
          </h2>

          <ul className="divide-y divide-light-outline-variant/50 bg-light-surface-container-lowest rounded-[12px] border border-light-outline-variant/50">
            {transactions.map((tx) => {
              const isConfirmed = tx.status === 'Confirmed';
              const isPayment = tx.type === 'payment';
              return (
                <li
                  key={tx.id}
                  className="px-4 py-3 flex items-center justify-between gap-2"
                >
                  <div className="flex flex-col">
                    <span className="font-title text-[15px] font-bold text-light-on-surface">
                      {tx.title}
                    </span>
                    <span className="font-body text-[13px] text-light-on-surface-variant">
                      {tx.subtitle}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`font-headline text-[16px] font-bold tabular-nums ${
                        isPayment ? 'text-success' : 'text-light-on-surface'
                      }`}
                    >
                      ₹{tx.amount.toLocaleString('en-IN')}
                    </span>
                    <span
                      className={`font-label text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        isConfirmed
                          ? 'text-on-success-container bg-success-container'
                          : 'text-on-warning-container bg-warning-container'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      {role === 'employer' ? (
        <EmployerBottomNav active="payments" />
      ) : (
        <WorkerBottomNav active="payments" />
      )}
    </div>
  );
}
