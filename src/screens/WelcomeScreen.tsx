import React, { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { ASSETS } from '../data/initialState';
import { COPY_BY_LANG, LANGUAGE_ORDER, speakPhrase } from '../data/localization';
import { LanguageCode } from '../types';

export function WelcomeScreen() {
  const {
    language,
    setLanguage,
    copy,
    navigate,
    setRole,
    isAuthenticated,
    profile,
    setAuthModalOpen,
  } = useApnaHaq();
  const [previewing, setPreviewing] = useState(false);

  const handleSelectLanguage = (code: LanguageCode) => {
    setLanguage(code);
  };

  const handleListen = () => {
    setPreviewing(true);
    speakPhrase(`${copy.welcomeTitle} ${copy.welcomeSub}`, language);
    setTimeout(() => setPreviewing(false), 2200);
  };

  return (
    <div className="min-h-full bg-light-surface flex flex-col justify-between px-4 py-4 gap-6">
      {/* Top Brand Bar & Demo Indicator */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className="w-[36px] h-[36px] rounded-[12px] bg-light-primary flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5 13.5C5 9.91 7.91 7 11.5 7H14.5C16.98 7 19 9.02 19 11.5C19 13.98 16.98 16 14.5 16H10L6.5 18.5V15.5C5.56 14.95 5 14.27 5 13.5Z"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M9.5 11.5L11.2 13.2L14.8 9.6"
                stroke="#FEF3C7"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-[16px] font-bold text-light-primary tracking-tight leading-none">
              APNA HAQ
            </span>
            <span className="font-label text-[11px] font-bold text-light-on-surface-variant tracking-[0.25px] mt-0.5">
              {isAuthenticated
                ? `${profile?.fullName ?? 'Signed In'} • ${profile?.role ?? 'worker'}`
                : copy.demoDataBadge}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[40px] rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {isAuthenticated ? 'verified_user' : 'login'}
            </span>
            <span className="font-label text-[12px] font-bold whitespace-nowrap">
              {isAuthenticated ? 'Account' : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('voice')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-full bg-accent-container text-on-accent-container hover:opacity-90 transition-opacity duration-150 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              graphic_eq
            </span>
            <span className="font-label text-[12px] font-bold whitespace-nowrap">
              {copy.voiceGuide}
            </span>
          </button>
        </div>
      </header>

      {/* Main Editorial Welcome Composition */}
      <main className="flex-1 flex flex-col gap-6">
        {/* Human-Centered Editorial Hero */}
        <section className="flex flex-col gap-3">
          <div className="relative rounded-[16px] overflow-hidden bg-light-surface-container-low border border-light-outline-variant/50">
            <ResilientImage
              src={ASSETS.welcomeHero}
              alt="Skilled Indian worker in warm morning light"
              className="w-full h-[180px] object-cover object-top"
              fallbackIcon="engineering"
            />
            <div className="px-4 py-3 bg-light-surface-container-lowest border-t border-light-outline-variant/40 flex items-center justify-between gap-2">
              <span className="font-label text-[11px] font-bold text-accent uppercase tracking-wider">
                {copy.tagline}
              </span>
              <span
                className="material-symbols-outlined text-[18px] text-light-primary shrink-0"
                aria-hidden="true"
              >
                verified_user
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 pt-1">
            <h1 className="font-display text-[32px] leading-[36px] tracking-[-0.5px] font-bold text-light-on-surface text-balance">
              {copy.welcomeTitle}
            </h1>
            <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
              {copy.welcomeSub}
            </p>
          </div>
        </section>

        {/* Language Selection (5 Scripts + Audio Preview) */}
        <section className="flex flex-col gap-2" aria-labelledby="lang-heading">
          <div className="flex items-center justify-between">
            <h2
              id="lang-heading"
              className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
            >
              {copy.chooseLang}
            </h2>
            <button
              type="button"
              onClick={handleListen}
              className="inline-flex items-center gap-1 text-light-primary hover:underline min-h-[36px] px-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                volume_up
              </span>
              <span className="font-label text-[12px] font-bold">
                {previewing ? copy.preview : copy.listen}
              </span>
            </button>
          </div>

          <div
            className="grid grid-cols-3 gap-2"
            role="radiogroup"
            aria-label="Language selection"
          >
            {LANGUAGE_ORDER.map((code) => {
              const langItem = COPY_BY_LANG[code];
              const isSelected = language === code;
              return (
                <button
                  key={code}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectLanguage(code)}
                  className={`px-2 py-2.5 min-h-[44px] rounded-[12px] border text-center transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="font-label text-[14px] font-bold block">
                    {langItem.nativeName}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Equal-Weight Role Entry */}
        <section className="flex flex-col gap-2" aria-labelledby="role-heading">
          <h2
            id="role-heading"
            className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
          >
            {copy.continueAs}
          </h2>

          <div className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant/70 divide-y divide-light-outline-variant/50 overflow-hidden">
            {/* Worker Entry */}
            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) setRole('worker');
                navigate('worker-dashboard');
              }}
              className="w-full p-4 flex items-center justify-between gap-3 hover:bg-light-surface-container-low transition-colors duration-150 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <ResilientImage
                  src={ASSETS.avatarRamesh}
                  alt="Worker Ramesh Kumar"
                  fallbackLabel="RK"
                  className="w-[44px] h-[44px] rounded-full object-cover border border-light-outline-variant/50 shrink-0"
                />
                <div className="flex flex-col">
                  <span className="font-title text-[16px] font-bold leading-[22px] text-light-on-surface">
                    {copy.workerTitle}
                  </span>
                  <span className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                    {copy.workerSub}
                  </span>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-[22px] text-light-primary shrink-0"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>

            {/* Employer Entry */}
            {(!isAuthenticated || profile?.role === 'employer') && (
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) setRole('employer');
                  navigate('employer-dashboard');
                }}
                className="w-full p-4 flex items-center justify-between gap-3 hover:bg-light-surface-container-low transition-colors duration-150 text-left cursor-pointer"
              >
              <div className="flex items-center gap-3">
                <ResilientImage
                  src={ASSETS.avatarSuresh}
                  alt="Contractor Suresh Kumar"
                  fallbackLabel="SK"
                  className="w-[44px] h-[44px] rounded-full object-cover border border-light-outline-variant/50 shrink-0"
                />
                <div className="flex flex-col">
                  <span className="font-title text-[16px] font-bold leading-[22px] text-light-on-surface">
                    {copy.empTitle}
                  </span>
                  <span className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                    {copy.empSub}
                  </span>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-[22px] text-light-primary shrink-0"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>
            )}
          </div>
        </section>
      </main>

      {/* Voice-Guided Onboarding Footer */}
      <footer className="pt-1">
        <button
          type="button"
          onClick={() => navigate('voice')}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            mic
          </span>
          <span className="font-label text-[14px] font-bold">{copy.voiceCta}</span>
        </button>
      </footer>
    </div>
  );
}
