import React from 'react';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { COPY_BY_LANG, LANGUAGE_ORDER } from '../data/localization';
import { ScreenId } from '../types';
import { InstallPrompt } from './InstallPrompt';

const SCREEN_LINKS: { id: ScreenId; label: string; subtitle: string; icon: string }[] = [
  {
    id: 'welcome',
    label: 'Welcome & Role Selection',
    subtitle: '5-script language onboarding',
    icon: 'waving_hand',
  },
  {
    id: 'worker-dashboard',
    label: 'Worker Dashboard',
    subtitle: 'Ramesh Kumar • Wages & activity',
    icon: 'home',
  },
  {
    id: 'employer-dashboard',
    label: 'Employer Dashboard',
    subtitle: 'Suresh Contractors • Worker roster',
    icon: 'dashboard',
  },
  {
    id: 'work-records',
    label: 'Daily Work Records',
    subtitle: 'One-tap attendance & history',
    icon: 'event_available',
  },
  {
    id: 'payments',
    label: 'Payments & Outstanding',
    subtitle: 'Earned, paid & owed ledger',
    icon: 'payments',
  },
  {
    id: 'agreement',
    label: 'Mutual Agreement',
    subtitle: 'Digital terms & conflict compare',
    icon: 'handshake',
  },
  {
    id: 'voice',
    label: 'Talk to Apna Haq',
    subtitle: 'Voice states & fallback flows',
    icon: 'mic',
  },
];

export function DesktopShell({ children }: { children: React.ReactNode }) {
  const {
    screen,
    navigate,
    language,
    setLanguage,
    copy,
    role,
    setRole,
    stillOwed,
    pendingDaysCount,
    recordedDaysCount,
    agreement,
    resetDemoData,
    toastMessage,
    isAuthenticated,
    profile,
    setAuthModalOpen,
    signOut,
  } = useApnaHaq();

  return (
    <div className="min-h-screen bg-light-surface lg:bg-[#EAE8EE] text-light-on-surface flex flex-col items-center justify-center lg:py-6 lg:px-8">
      <div className="w-full max-w-[1080px] flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-8">
        {/* Faithful Mobile App Canvas */}
        <div className="w-full max-w-[430px] lg:w-[400px] lg:shrink-0 min-h-screen lg:min-h-[800px] lg:max-h-[860px] bg-light-surface lg:rounded-[28px] lg:border lg:border-light-outline-variant/80 lg:shadow-xl overflow-y-auto flex flex-col relative">
          {children}
          <InstallPrompt />

          {/* Subtle Toast Feedback */}
          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="fixed lg:absolute bottom-20 left-1/2 -translate-x-1/2 z-50 max-w-[340px] w-[calc(100%-32px)] px-4 py-2.5 rounded-full bg-[#1A1B1E] text-[#F1F0F4] font-label text-[13px] font-bold text-center shadow-lg pointer-events-none"
            >
              {toastMessage}
            </div>
          )}
        </div>

        {/* Desktop Companion Panel (Visible on lg+ viewports so 1440px feels grounded & interactive) */}
        <aside className="hidden lg:flex flex-1 flex-col justify-between bg-light-surface-container-lowest rounded-[24px] border border-light-outline-variant/70 p-6 gap-5">
          <div className="flex flex-col gap-5">
            {/* Brand Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-light-outline-variant/40">
              <div>
                <h1 className="font-display text-[22px] font-bold text-light-primary leading-tight">
                  Apna Haq
                </h1>
                <p className="font-body text-[14px] text-light-on-surface-variant mt-0.5">
                  {copy.tagline}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-full bg-light-primary text-light-on-primary hover:opacity-95 font-label text-[12px] font-bold transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {isAuthenticated ? 'verified_user' : 'login'}
                  </span>
                  <span>
                    {isAuthenticated
                      ? `${profile?.fullName ?? 'Account'} (${profile?.role ?? 'worker'})`
                      : 'Sign In'}
                  </span>
                </button>
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container font-label text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resetDemoData}
                    className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container font-label text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      restart_alt
                    </span>
                    <span>{copy.resetDemo}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Live Synced Ledger Summary */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-[14px] bg-light-primary text-light-on-primary">
                <span className="font-label text-[11px] font-bold text-light-on-primary-container uppercase block">
                  {copy.stillOwed}
                </span>
                <span className="font-display text-[20px] font-bold tabular-nums">
                  ₹{stillOwed.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="p-3.5 rounded-[14px] bg-light-surface-container-low border border-light-outline-variant/50">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase block">
                  {copy.recordedDaysShort}
                </span>
                <span className="font-display text-[20px] font-bold text-light-on-surface tabular-nums">
                  {recordedDaysCount} / {agreement.agreedDays}
                </span>
              </div>
              <div className="p-3.5 rounded-[14px] bg-light-surface-container-low border border-light-outline-variant/50">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase block">
                  {copy.pendingReview}
                </span>
                <span className="font-display text-[20px] font-bold text-light-on-surface tabular-nums">
                  {pendingDaysCount}
                </span>
              </div>
            </div>

            {/* Role & Language Switchers */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase tracking-wider">
                  {isAuthenticated ? 'Verified Role' : copy.activePerspective}
                </span>
                {isAuthenticated ? (
                  <div className="px-3 min-h-[44px] rounded-[12px] bg-light-surface-container-low border border-light-outline-variant/50 flex items-center justify-between">
                    <span className="font-label text-[13px] font-bold text-light-on-surface capitalize">
                      {profile?.role ?? 'worker'}
                    </span>
                    <span className="font-label text-[11px] font-bold text-light-primary">
                      DB-Enforced
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-[12px] bg-light-surface-container-low">
                    <button
                      type="button"
                      onClick={() => {
                        setRole('worker');
                        navigate('worker-dashboard');
                      }}
                      className={`min-h-[36px] rounded-[8px] font-label text-[12px] font-bold transition-colors cursor-pointer ${
                        role === 'worker'
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      Ramesh (Worker)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRole('employer');
                        navigate('employer-dashboard');
                      }}
                      className={`min-h-[36px] rounded-[8px] font-label text-[12px] font-bold transition-colors cursor-pointer ${
                        role === 'employer'
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      Suresh (Employer)
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase tracking-wider">
                  {copy.languageScript}
                </span>
                <div className="flex flex-wrap gap-1">
                  {LANGUAGE_ORDER.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLanguage(code)}
                      className={`px-2.5 min-h-[36px] rounded-[8px] border font-label text-[12px] font-bold transition-colors cursor-pointer ${
                        language === code
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-lowest border-light-outline-variant/70 text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      {COPY_BY_LANG[code].nativeName}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 7 Screens Directory */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase tracking-wider">
                {copy.allSevenScreens}
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {SCREEN_LINKS.map((item) => {
                  const active = screen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`px-3.5 py-2.5 rounded-[12px] border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-light-primary/6 border-light-primary text-light-primary'
                          : 'bg-light-surface-container-lowest border-light-outline-variant/50 text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`material-symbols-outlined text-[20px] ${
                            active ? 'icon-filled text-light-primary' : 'text-light-on-surface-variant'
                          }`}
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                        <div className="flex flex-col">
                          <span className="font-title text-[14px] font-bold leading-tight">
                            {item.label}
                          </span>
                          <span className="font-body text-[12px] text-light-on-surface-variant">
                            {item.subtitle}
                          </span>
                        </div>
                      </div>
                      <span
                        className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
                        aria-hidden="true"
                      >
                        chevron_right
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="font-body text-[12px] text-light-on-surface-variant pt-3 border-t border-light-outline-variant/40">
            Changes in any screen (such as logging today&apos;s work, confirming pending
            days, or recording a payment) update the shared ledger across both Worker and
            Employer views.
          </p>
        </aside>
      </div>
    </div>
  );
}
