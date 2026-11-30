import React, { useEffect, useState } from 'react';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { COPY_BY_LANG, speakPhrase } from '../data/localization';
import { VoiceIntentPayload, VoiceState } from '../types';

type FailureKey = 'noise' | 'mic' | 'offline' | 'date';

const FAILURE_SCENARIOS: Record<
  FailureKey,
  { label: string; icon: string; title: string; body: string }
> = {
  noise: {
    label: 'Noise',
    icon: 'graphic_eq',
    title: 'Too much background noise',
    body: 'I heard construction or traffic noise nearby. Move to a quieter spot or enter the details manually below.',
  },
  mic: {
    label: 'Mic Denied',
    icon: 'mic_off',
    title: 'Microphone permission needed',
    body: 'Apna Haq needs microphone access to listen. Allow permission in your phone settings or enter details manually.',
  },
  offline: {
    label: 'No Internet',
    icon: 'wifi_off',
    title: 'Internet unavailable',
    body: "Voice understanding needs an internet connection. You can still record today's work or type details offline.",
  },
  date: {
    label: 'Date Unclear',
    icon: 'event_busy',
    title: 'Unrecognized date',
    body: "I wasn't sure which date you meant. Please confirm the exact start date manually so your record stays accurate.",
  },
};

const SAMPLE_INTENTS: { chip: string; payload: VoiceIntentPayload }[] = [
  {
    chip: '10 days at ₹850/day',
    payload: {
      type: 'agreement',
      transcript: 'I will work for 10 days at ₹850 per day.',
      summaryHeadline: 'I understood 10 working days at ₹850 per day.',
      summaryDetail: 'Expected total: ₹8,500. Is this correct?',
      amount: 850,
      days: 10,
    },
  },
  {
    chip: 'I worked today',
    payload: {
      type: 'work_today',
      transcript: 'I worked today at the site.',
      summaryHeadline: 'Log today as a completed workday at ₹850.',
      summaryDetail: 'This will be sent to Suresh Contractors for confirmation.',
      amount: 850,
      days: 1,
    },
  },
  {
    chip: 'Received ₹1,000 payment',
    payload: {
      type: 'payment',
      transcript: 'Suresh paid me ₹1,000 today.',
      summaryHeadline: 'Record payment of ₹1,000 from Suresh Contractors.',
      summaryDetail: 'Your outstanding owed balance will update immediately.',
      amount: 1000,
    },
  },
  {
    chip: 'Took ₹500 advance',
    payload: {
      type: 'advance',
      transcript: 'I took ₹500 advance for expenses.',
      summaryHeadline: 'Record advance of ₹500 received today.',
      summaryDetail: 'This will be deducted from your remaining owed balance.',
      amount: 500,
    },
  },
];

export function VoiceExperienceScreen() {
  const {
    copy,
    role,
    language,
    navigate,
    logWorkedToday,
    addPaymentOrAdvance,
    updateAgreement,
    setAgreementModalOpen,
  } = useApnaHaq();

  const [voiceState, setVoiceState] = useState<VoiceState>('listening');
  const [activeFailure, setActiveFailure] = useState<FailureKey>('noise');
  const [selectedIntent, setSelectedIntent] = useState<VoiceIntentPayload>(
    SAMPLE_INTENTS[0].payload
  );
  const [clarifiedAmount, setClarifiedAmount] = useState('850');

  const returnScreen =
    role === 'employer' ? 'employer-dashboard' : 'worker-dashboard';

  useEffect(() => {
    if (voiceState !== 'processing') return;
    const timer = setTimeout(() => {
      setVoiceState('understanding');
    }, 1100);
    return () => clearTimeout(timer);
  }, [voiceState]);

  const startCapture = (intent?: VoiceIntentPayload) => {
    const next = intent || selectedIntent;
    setSelectedIntent(next);
    setVoiceState('processing');
    speakPhrase(next.transcript, language);
  };

  const handleConfirmIntent = () => {
    if (selectedIntent.type === 'work_today') {
      logWorkedToday();
      navigate('work-records');
      return;
    }
    if (selectedIntent.type === 'payment') {
      addPaymentOrAdvance('payment', selectedIntent.amount || 1000, 'Voice entry');
      navigate('payments');
      return;
    }
    if (selectedIntent.type === 'advance') {
      addPaymentOrAdvance('advance', selectedIntent.amount || 500, 'Voice entry');
      navigate('payments');
      return;
    }
    if (selectedIntent.type === 'agreement') {
      updateAgreement({
        dailyWage: selectedIntent.amount || 850,
        agreedDays: selectedIntent.days || 10,
      });
      navigate('agreement');
    }
  };

  const handleApplyClarifiedAmount = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(100, Math.round(Number(clarifiedAmount) || 850));
    const days = selectedIntent.days || 10;
    const total = amt * days;
    setSelectedIntent({
      type: 'agreement',
      transcript: `I will work for ${days} days at ₹${amt} per day.`,
      summaryHeadline: `I understood ${days} working days at ₹${amt.toLocaleString('en-IN')} per day.`,
      summaryDetail: `Expected total: ₹${total.toLocaleString('en-IN')}. Is this correct?`,
      amount: amt,
      days,
    });
    setVoiceState('understanding');
  };

  const tabs: { id: VoiceState; label: string }[] = [
    { id: 'listening', label: copy.voiceTabListening },
    { id: 'processing', label: copy.voiceTabProcessing },
    { id: 'understanding', label: copy.voiceTabConfirm },
    { id: 'clarification', label: copy.voiceTabClarify },
    { id: 'failure', label: copy.voiceTabErrors },
  ];

  const errInfo = FAILURE_SCENARIOS[activeFailure];
  const langName = COPY_BY_LANG[language]?.nativeName || 'हिन्दी';

  return (
    <div className="min-h-full bg-light-surface flex flex-col justify-between">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant/40 px-4 py-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(returnScreen)}
          aria-label="Close voice assistant"
          className="inline-flex items-center justify-center w-[40px] h-[40px] rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            close
          </span>
        </button>

        <div className="flex flex-col items-center">
          <span className="font-headline text-[16px] font-bold text-light-on-surface">
            {copy.talkTitle}
          </span>
          <span className="font-label text-[11px] font-bold text-accent tracking-[0.2px]">
            {copy.simulatedVoiceBadge}
          </span>
        </div>

        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-on-surface font-label text-[12px] font-bold">
          {language === 'en' ? 'हिन्दी' : langName}
        </span>
      </header>

      {/* Prototype State Switcher */}
      <div className="px-4 pt-3">
        <div
          className="p-1 rounded-[12px] bg-light-surface-container-low flex items-center gap-1 overflow-x-auto"
          role="tablist"
          aria-label="Voice states"
        >
          {tabs.map((tab) => {
            const isSelected = voiceState === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setVoiceState(tab.id)}
                className={`px-2.5 py-1.5 min-h-[34px] rounded-[8px] font-label text-[12px] font-bold shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Voice Stage */}
      <main className="flex-1 px-4 py-4 flex flex-col justify-center gap-6">
        {/* STATE 1: LISTENING */}
        {voiceState === 'listening' && (
          <section className="flex flex-col items-center text-center gap-6">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface">
                {copy.listeningTitle}
              </h1>
              <p className="font-body text-[16px] text-light-on-surface-variant">
                {copy.listeningSub}
              </p>
            </div>

            <div className="flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={() => startCapture()}
                aria-label="Simulate speech capture"
                className="w-[96px] h-[96px] rounded-full bg-accent text-on-accent flex items-center justify-center hover:opacity-95 transition-opacity cursor-pointer shadow-md"
              >
                <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
                  mic
                </span>
              </button>

              <div
                className="flex items-center justify-center gap-2 h-[36px]"
                aria-hidden="true"
              >
                <span className="wave-bar w-[4px] h-[32px] rounded-full bg-accent" />
                <span className="wave-bar w-[4px] h-[32px] rounded-full bg-accent" />
                <span className="wave-bar w-[4px] h-[32px] rounded-full bg-accent" />
                <span className="wave-bar w-[4px] h-[32px] rounded-full bg-accent" />
                <span className="wave-bar w-[4px] h-[32px] rounded-full bg-accent" />
              </div>
            </div>

            {/* Live Transcription */}
            <div className="w-full p-4 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant/60 text-left flex flex-col gap-1">
              <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase">
                {copy.liveTranscription}
              </span>
              <p className="font-body text-[16px] text-light-on-surface">
                &ldquo;{selectedIntent.transcript}&rdquo;
              </p>
            </div>

            {/* Quick Voice Intent Presets */}
            <div className="w-full flex flex-col gap-1.5 text-left">
              <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase tracking-wider">
                {copy.tapPhraseToSpeak}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_INTENTS.map((item) => (
                  <button
                    key={item.chip}
                    type="button"
                    onClick={() => startCapture(item.payload)}
                    className="px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 font-label text-[12px] font-bold text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                  >
                    {item.chip}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* STATE 2: PROCESSING */}
        {voiceState === 'processing' && (
          <section className="flex flex-col items-center text-center gap-5">
            <div className="w-[72px] h-[72px] rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
              <span
                className="material-symbols-outlined text-[32px] animate-spin"
                aria-hidden="true"
              >
                progress_activity
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
                {copy.understandingWords}
              </h1>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                {copy.checkingWageAndDays}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setVoiceState('understanding')}
              className="px-5 min-h-[40px] rounded-full bg-light-surface-container-low text-light-primary font-label text-[14px] font-bold hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              {copy.viewResult}
            </button>
          </section>
        )}

        {/* STATE 3: UNDERSTANDING / CONFIRM */}
        {voiceState === 'understanding' && (
          <section className="flex flex-col gap-4">
            <div className="p-4 rounded-[16px] bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-1">
              <span className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase">
                {copy.youSaid}
              </span>
              <p className="font-body text-[16px] text-light-on-surface">
                &ldquo;{selectedIntent.transcript}&rdquo;
              </p>
            </div>

            <div className="p-6 rounded-[16px] bg-light-surface-container-lowest border border-light-primary/30 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-light-primary">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  verified
                </span>
                <span className="font-label text-[12px] font-bold uppercase">
                  {copy.apnaHaqUnderstood}
                </span>
              </div>
              <h1 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface text-balance">
                {selectedIntent.summaryHeadline}
              </h1>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                {selectedIntent.summaryDetail}
              </p>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleConfirmIntent}
                  className="w-full inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-label text-[14px] font-bold cursor-pointer"
                >
                  {copy.yesCorrect}
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceState('clarification')}
                  className="w-full inline-flex items-center justify-center min-h-[48px] px-4 py-3 rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors font-label text-[14px] font-bold cursor-pointer"
                >
                  {copy.changeDetails}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* STATE 4: CLARIFICATION */}
        {voiceState === 'clarification' && (
          <section className="flex flex-col gap-4">
            <div className="p-6 rounded-[16px] bg-warning-container/60 border border-warning/30 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-on-warning-container">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  hearing
                </span>
                <span className="font-label text-[12px] font-bold uppercase">
                  {copy.clarificationNeeded}
                </span>
              </div>
              <h1 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface text-balance">
                {copy.clarificationQuestion}
              </h1>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                {copy.clarificationHint}
              </p>

              <form onSubmit={handleApplyClarifiedAmount} className="flex flex-col gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={100}
                    step={50}
                    aria-label="Daily wage amount in rupees"
                    value={clarifiedAmount}
                    onChange={(e) => setClarifiedAmount(e.target.value)}
                    className="w-28 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-headline text-[16px] font-bold text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] px-4 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-bold cursor-pointer"
                  >
                    {copy.confirmAmount}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setVoiceState('listening')}
                  className="w-full inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 rounded-full bg-accent text-on-accent font-label text-[14px] font-bold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    mic
                  </span>
                  <span>{copy.repeatAmount}</span>
                </button>
              </form>
            </div>
          </section>
        )}

        {/* STATE 5: TECHNICAL FAILURE STATES */}
        {voiceState === 'failure' && (
          <section className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5" aria-label="Failure scenarios">
              {(Object.keys(FAILURE_SCENARIOS) as FailureKey[]).map((key) => {
                const isSelected = activeFailure === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveFailure(key)}
                    className={`px-3 py-1.5 min-h-[36px] rounded-full border font-label text-[12px] font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    {FAILURE_SCENARIOS[key].label}
                  </button>
                );
              })}
            </div>

            <div className="p-6 rounded-[16px] bg-light-error-container/50 border border-light-error/30 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-light-on-error-container">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  {errInfo.icon}
                </span>
                <span className="font-headline text-[18px] font-semibold">
                  {errInfo.title}
                </span>
              </div>
              <p className="font-body text-[14px] text-light-on-surface">{errInfo.body}</p>
              <button
                type="button"
                onClick={() => {
                  navigate('agreement');
                  setAgreementModalOpen(true);
                }}
                className="w-full inline-flex items-center justify-center min-h-[48px] px-4 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-bold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                {copy.enterDetailsManually}
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Bottom Fallback Controls */}
      <footer className="px-4 py-4 border-t border-light-outline-variant/40 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(returnScreen)}
          className="px-4 min-h-[40px] rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container font-label text-[14px] font-bold transition-colors cursor-pointer"
        >
          {copy.cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            navigate('agreement');
            setAgreementModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low font-label text-[14px] font-bold transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            keyboard
          </span>
          <span>{copy.typeManually}</span>
        </button>
      </footer>
    </div>
  );
}
