import React, { useState } from 'react';
import { EmployerBottomNav, WorkerBottomNav } from '../components/BottomNav';
import { ResilientImage } from '../components/ResilientImage';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { ASSETS } from '../data/initialState';
import { speakPhrase } from '../data/localization';

export function MutualAgreementScreen() {
  const {
    copy,
    role,
    language,
    navigate,
    agreement,
    totalExpectedEarnings,
    resolveConflictWage,
    setAgreementModalOpen,
    setShareModalOpen,
  } = useApnaHaq();

  const [conflictMode, setConflictMode] = useState(false);
  const [reading, setReading] = useState(false);

  const handleReadAloud = () => {
    setReading(true);
    const summary = `Digital work agreement between ${agreement.workerName} and ${agreement.employerName}. Daily wage ${agreement.dailyWage} rupees for ${agreement.agreedDays} days, expected earnings ${totalExpectedEarnings} rupees. Payment schedule: ${agreement.paymentSchedule}.`;
    speakPhrase(summary, language);
    setTimeout(() => setReading(false), 2200);
  };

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
              {copy.agreementsHeader} • {copy.demoDataBadge}
            </span>
            <span className="font-headline text-[16px] font-bold text-light-on-surface leading-tight">
              {copy.mutualRecord}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setConflictMode((v) => !v)}
            className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-full bg-light-surface-container-low border border-light-outline-variant/50 text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              compare_arrows
            </span>
            <span className="font-label text-[12px] font-bold">
              {conflictMode ? copy.agreedLabel : copy.compareLabel}
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-4 flex flex-col gap-6">
        {/* Acknowledgement Success Banner OR Conflict Comparison Banner */}
        {!conflictMode ? (
          <section className="p-4 rounded-[16px] bg-success-container text-on-success-container flex flex-col gap-1">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                verified
              </span>
              <span className="font-headline text-[16px] font-bold">
                {copy.agreementAcknowledged}
              </span>
            </div>
            <span className="font-mono text-[12px] font-medium">
              ID: {agreement.id} • {agreement.acknowledgedDate}
            </span>
          </section>
        ) : (
          <section className="p-4 rounded-[16px] bg-light-error-container text-light-on-error-container flex flex-col gap-3">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                warning
              </span>
              <span className="font-headline text-[16px] font-bold">
                {copy.wageDifferenceDetected}
              </span>
            </div>
            <p className="font-body text-[14px]">
              {copy.wageDifferenceBody}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-3 rounded-[12px] bg-light-surface-container-lowest text-light-on-surface flex flex-col gap-2">
                <div>
                  <span className="font-label text-[12px] font-bold text-light-on-surface-variant block">
                    {copy.workerReportedLabel}
                  </span>
                  <span className="font-headline text-[18px] font-semibold tabular-nums">
                    ₹{agreement.dailyWage} {copy.perDay}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resolveConflictWage(agreement.dailyWage);
                    setConflictMode(false);
                  }}
                  className="px-2.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-bold cursor-pointer"
                >
                  {copy.agreeLabel} ₹{agreement.dailyWage}
                </button>
              </div>
              <div className="p-3 rounded-[12px] bg-light-surface-container-lowest text-light-on-surface flex flex-col gap-2">
                <div>
                  <span className="font-label text-[12px] font-bold text-light-on-surface-variant block">
                    {copy.employerReportedLabel}
                  </span>
                  <span className="font-headline text-[18px] font-semibold tabular-nums">
                    ₹{agreement.employerReportedWage} {copy.perDay}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resolveConflictWage(agreement.employerReportedWage);
                    setConflictMode(false);
                  }}
                  className="px-2.5 py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-[12px] font-bold hover:bg-light-surface-container-low cursor-pointer"
                >
                  {copy.agreeLabel} ₹{agreement.employerReportedWage}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Formal Digital Document Card */}
        <article className="p-4 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant/70 flex flex-col gap-4">
          <header className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant/40">
            <div className="flex flex-col">
              <span className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase">
                {copy.digitalWorkAgreement}
              </span>
              <h1 className="font-headline text-[22px] leading-[28px] tracking-[-0.15px] font-semibold text-light-on-surface">
                {agreement.title}
              </h1>
            </div>
            <button
              type="button"
              onClick={handleReadAloud}
              aria-label="Read agreement aloud"
              className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-full bg-light-surface-container-low text-light-primary hover:bg-light-surface-container transition-colors shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                volume_up
              </span>
              <span className="font-label text-[12px] font-bold">
                {reading ? copy.readingAloud : copy.readAloud}
              </span>
            </button>
          </header>

          {/* Editable Terms Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col">
              <span className="font-label text-[12px] font-bold text-light-on-surface-variant">
                {copy.dailyWageLabel}
              </span>
              <span className="font-headline text-[18px] font-semibold text-light-on-surface tabular-nums">
                ₹{agreement.dailyWage.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-[12px] font-bold text-light-on-surface-variant">
                {copy.agreedDaysLabel}
              </span>
              <span className="font-headline text-[18px] font-semibold text-light-on-surface tabular-nums">
                {agreement.agreedDays} {copy.daysLabel}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-[12px] font-bold text-light-on-surface-variant">
                {copy.expectedEarningsLabel}
              </span>
              <span className="font-headline text-[18px] font-semibold text-light-primary tabular-nums">
                ₹{totalExpectedEarnings.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-[12px] font-bold text-light-on-surface-variant">
                {copy.paymentScheduleLabel}
              </span>
              <span className="font-body text-[14px] text-light-on-surface">
                {agreement.paymentSchedule}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-light-outline-variant/40 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-[12px] font-bold text-light-on-surface-variant">
                {copy.conditionsLabel}
              </span>
              <button
                type="button"
                onClick={() => setAgreementModalOpen(true)}
                className="font-label text-[12px] font-bold text-light-primary hover:underline cursor-pointer"
              >
                {copy.editTerms}
              </button>
            </div>
            <p className="font-body text-[14px] text-light-on-surface">
              {agreement.conditions}
            </p>
          </div>
        </article>

        {/* Independent Acknowledgement Records */}
        <section aria-labelledby="ack-heading" className="flex flex-col gap-2">
          <h2
            id="ack-heading"
            className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
          >
            {copy.independentAcknowledgements}
          </h2>

          <div className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant/60 divide-y divide-light-outline-variant/40">
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ResilientImage
                  src={ASSETS.avatarRamesh}
                  alt="Ramesh Kumar"
                  fallbackLabel="RK"
                  className="w-[36px] h-[36px] rounded-full object-cover shrink-0"
                />
                <div className="flex flex-col">
                  <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase">
                    {copy.workerRoleLabel}
                  </span>
                  <span className="font-title text-[16px] font-bold text-light-on-surface">
                    {agreement.workerName}
                  </span>
                </div>
              </div>
              <span
                role="status"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                  agreement.workerConfirmed
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  {agreement.workerConfirmed ? 'check_circle' : 'schedule'}
                </span>
                <span className="font-label text-[12px] font-bold">
                  {agreement.workerConfirmed ? copy.confirmedStatus : copy.pendingStatus}
                </span>
              </span>
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ResilientImage
                  src={ASSETS.avatarSuresh}
                  alt="Suresh Contractors"
                  fallbackLabel="SK"
                  className="w-[36px] h-[36px] rounded-full object-cover shrink-0"
                />
                <div className="flex flex-col">
                  <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase">
                    {copy.employerRoleLabel}
                  </span>
                  <span className="font-title text-[16px] font-bold text-light-on-surface">
                    {agreement.employerName}
                  </span>
                </div>
              </div>
              <span
                role="status"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                  agreement.employerConfirmed
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  {agreement.employerConfirmed ? 'check_circle' : 'schedule'}
                </span>
                <span className="font-label text-[12px] font-bold">
                  {agreement.employerConfirmed ? copy.confirmedStatus : copy.pendingStatus}
                </span>
              </span>
            </div>
          </div>
        </section>

        {/* Actions & Legal Disclaimer */}
        <section className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                share
              </span>
              <span className="font-label text-[14px] font-bold whitespace-nowrap">
                {copy.shareRecord}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('employer-dashboard')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                visibility
              </span>
              <span className="font-label text-[14px] font-bold whitespace-nowrap">
                {copy.employerView}
              </span>
            </button>
          </div>
          <p className="font-body text-[13px] text-light-on-surface-variant text-center text-pretty">
            {copy.legalDisclaimer}
          </p>
        </section>
      </main>

      {role === 'employer' ? (
        <EmployerBottomNav active="agreement" />
      ) : (
        <WorkerBottomNav active="agreement" />
      )}
    </div>
  );
}
