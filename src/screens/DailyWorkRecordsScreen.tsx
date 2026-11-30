import React from 'react';
import { EmployerBottomNav, WorkerBottomNav } from '../components/BottomNav';
import { ResilientImage } from '../components/ResilientImage';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { ASSETS } from '../data/initialState';
import { formatMonthYear } from '../utils/date';

export function DailyWorkRecordsScreen() {
  const {
    copy,
    role,
    navigate,
    agreement,
    workRecords,
    recordedDaysCount,
    confirmedDaysCount,
    pendingDaysCount,
    loggedTodayDone,
    logWorkedToday,
    confirmPendingDaysForRamesh,
  } = useApnaHaq();

  const currentMonthYear = formatMonthYear();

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
              {currentMonthYear} • {copy.demoDataBadge}
            </span>
            <span className="font-headline text-[16px] font-bold text-light-on-surface leading-tight">
              {copy.workRecordsTitle}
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
            {copy.voiceLog}
          </span>
        </button>
      </header>

      <main className="flex-1 px-4 py-4 flex flex-col gap-6">
        {/* One-Tap Primary CTA */}
        <section className="flex flex-col gap-2">
          {role === 'employer' && pendingDaysCount > 0 ? (
            <button
              type="button"
              onClick={confirmPendingDaysForRamesh}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                fact_check
              </span>
              <span className="font-label text-[14px] font-bold">
                {copy.confirmPendingWork} ({pendingDaysCount})
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={logWorkedToday}
              disabled={loggedTodayDone}
              className={`w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-full transition-colors duration-150 ${
                loggedTodayDone
                  ? 'bg-success text-on-success cursor-default'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-[14px] font-bold">
                {loggedTodayDone
                  ? copy.recordedForTodayAwaiting
                  : `${copy.iWorkedToday} (₹${agreement.dailyWage.toLocaleString('en-IN')})`}
              </span>
            </button>
          )}
          <p className="font-body text-[14px] text-light-on-surface-variant text-center">
            {copy.orSayWorkedToday}
          </p>
        </section>

        {/* Summary Counters */}
        <section className="grid grid-cols-3 gap-2">
          <div className="p-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant/50 flex flex-col">
            <span className="font-label text-[12px] font-bold text-light-on-surface-variant">
              {copy.recordedLabel}
            </span>
            <span className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
              {recordedDaysCount}
            </span>
          </div>
          <div className="p-3 rounded-[12px] bg-success-container/60 border border-success/20 flex flex-col">
            <span className="font-label text-[12px] font-bold text-on-success-container">
              {copy.confirmedLabel}
            </span>
            <span className="font-headline text-[22px] leading-[28px] font-semibold text-on-success-container tabular-nums">
              {confirmedDaysCount}
            </span>
          </div>
          <div className="p-3 rounded-[12px] bg-warning-container/60 border border-warning/20 flex flex-col">
            <span className="font-label text-[12px] font-bold text-on-warning-container">
              {copy.pendingLabel}
            </span>
            <span className="font-headline text-[22px] leading-[28px] font-semibold text-on-warning-container tabular-nums">
              {pendingDaysCount}
            </span>
          </div>
        </section>

        {/* Chronological Attendance List */}
        <section aria-labelledby="records-list-heading" className="flex flex-col gap-2">
          <h2
            id="records-list-heading"
            className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
          >
            {copy.attendanceHistory}
          </h2>

          <ul className="divide-y divide-light-outline-variant/50 bg-light-surface-container-lowest rounded-[12px] border border-light-outline-variant/50">
            {workRecords.map((rec) => {
              const isConfirmed = rec.status === 'Employer Confirmed';
              return (
                <li
                  key={rec.id}
                  className="px-4 py-3 flex items-center justify-between gap-2"
                >
                  <div className="flex flex-col">
                    <span className="font-title text-[15px] font-bold text-light-on-surface">
                      {rec.dateLabel} • {copy.dayLabel} {rec.dayNumber}
                    </span>
                    <span className="font-body text-[13px] text-light-on-surface-variant tabular-nums">
                      {rec.timeLabel} • ₹{rec.wage.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <span
                    role="status"
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full shrink-0 ${
                      isConfirmed
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-[14px]"
                      aria-hidden="true"
                    >
                      {isConfirmed ? 'check_circle' : 'schedule'}
                    </span>
                    <span className="font-label text-[12px] font-bold whitespace-nowrap">
                      {isConfirmed ? copy.statusEmployerConfirmed : copy.statusWorkerReported}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      {role === 'employer' ? (
        <EmployerBottomNav active="work-records" />
      ) : (
        <WorkerBottomNav active="work-records" />
      )}
    </div>
  );
}
