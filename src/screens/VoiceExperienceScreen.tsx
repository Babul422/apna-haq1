import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { COPY_BY_LANG, speakPhrase } from '../data/localization';
import {
  parseIntentWithGemini,
  SARVAM_TTS_SUPPORTED_LANGUAGES,
  selectSupportedAudioMimeType,
  speakWithSarvamOrFallback,
  transcribeWithSarvam,
} from '../services/voiceService';
import { VoiceIntentPayload, VoiceState } from '../types';
import { parseVoiceCommand, VoiceMetricsContext } from '../utils/voiceIntentParser';
import { isIntentAuthorizedForRole } from '../utils/voiceIntentSchema';

type FailureKey = 'noise' | 'mic' | 'offline' | 'date';
type PipelineStage =
  | 'idle'
  | 'requesting'
  | 'recording'
  | 'transcribing'
  | 'understanding'
  | 'confirming'
  | 'executing'
  | 'speaking'
  | 'success'
  | 'error';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((this: SpeechRecognitionLike, ev: Event) => unknown) | null;
  onresult: ((this: SpeechRecognitionLike, ev: SpeechRecognitionEventLike) => unknown) | null;
  onerror: ((this: SpeechRecognitionLike, ev: SpeechRecognitionErrorEventLike) => unknown) | null;
  onend: ((this: SpeechRecognitionLike, ev: Event) => unknown) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

const MAX_RECORDING_MS = 28000;
const MIC_PERMISSION_TIMEOUT_MS = 8000;
const STOP_FALLBACK_TIMEOUT_MS = 1500;
const BROWSER_SPEECH_MAX_MS = 12000;

const FAILURE_SCENARIOS: Record<
  FailureKey,
  { label: string; icon: string; title: string; body: string }
> = {
  noise: {
    label: 'Noise',
    icon: 'graphic_eq',
    title: 'Could not hear clearly',
    body: 'No clear speech was detected or background noise interfered. Try speaking closer to the mic, pick a sample command, or type below.',
  },
  mic: {
    label: 'Mic Denied',
    icon: 'mic_off',
    title: 'Microphone permission needed',
    body: 'Apna Haq needs microphone access to listen. Allow permission in your browser settings, or use sample commands / text input in Demo Mode.',
  },
  offline: {
    label: 'AI Unavailable',
    icon: 'wifi_off',
    title: 'Cloud speech service unavailable',
    body: 'Sarvam / Gemini cloud speech is unavailable or requires sign-in. You can continue immediately using Demo Mode sample commands or text input.',
  },
  date: {
    label: 'Unclear Command',
    icon: 'event_busy',
    title: 'Could not match command',
    body: 'Try clear phrases like "I worked today.", "आज मैंने 8 घंटे काम किया।", "Show my wages.", or "Record a payment of 1000 rupees."',
  },
};

const SAMPLE_COMMANDS = [
  'आज मैंने 8 घंटे काम किया।',
  'मुझे मेरी मजदूरी दिखाओ।',
  'आज मैंने काम किया।',
  '500 रुपये एडवांस चाहिए।',
  'I worked today.',
  'Show my wages.',
  'Record a payment of 1000 rupees.',
  'Take 500 advance.',
];

export function VoiceExperienceScreen() {
  const {
    copy,
    role,
    language,
    agreement,
    stillOwed,
    confirmedEarnedToDate,
    pendingDaysCount,
    recordedDaysCount,
    isAuthenticated,
    isSupabaseConfigured,
    navigate,
    logWorkedToday,
    confirmPendingDaysForRamesh,
    addPaymentOrAdvance,
    updateAgreement,
    setAgreementModalOpen,
    showToast,
  } = useApnaHaq();

  const speechCtor = getSpeechRecognitionCtor();
  const canRecordAudio =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  // Real AI Mode is active only when Supabase is configured AND the user is authenticated
  const isRealAiMode = isSupabaseConfigured && isAuthenticated;

  const [voiceState, setVoiceState] = useState<VoiceState>('listening');
  const [stage, setStage] = useState<PipelineStage>('idle');
  const [activeFailure, setActiveFailure] = useState<FailureKey>('noise');
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [detectedLanguage, setDetectedLanguage] = useState<string>(COPY_BY_LANG[language].speechLang);
  const [pipelineSource, setPipelineSource] = useState<string>(
    isRealAiMode ? 'Sarvam + Gemini' : 'Demo Mode'
  );
  const [diagnosticReason, setDiagnosticReason] = useState<string | null>(
    !isSupabaseConfigured
      ? 'Demo Mode: local intent parser active (Supabase not configured).'
      : !isAuthenticated
        ? 'Demo Mode: local intent parser active. Sign in for live Sarvam AI + Gemini.'
        : null
  );
  const [manualInput, setManualInput] = useState<string>('');
  const [clarifiedAmount, setClarifiedAmount] = useState<string>(String(agreement.dailyWage || 850));
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [selectedIntent, setSelectedIntent] = useState<VoiceIntentPayload>({
    type: 'agreement',
    transcript: '10 days at ₹850/day',
    summaryHeadline: 'I understood 10 working days at ₹850 per day.',
    summaryDetail: 'Expected total: ₹8,500. Is this correct?',
    spokenResponse: 'I understood 10 working days at 850 rupees per day.',
    requiresConfirmation: true,
    amount: 850,
    days: 10,
  });

  const isMountedRef = useRef<boolean>(true);
  const micLockRef = useRef<boolean>(false);
  const captureCancelledRef = useRef<boolean>(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const micRequestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalTranscriptRef = useRef<string>('');

  const returnScreen = role === 'employer' ? 'employer-dashboard' : 'worker-dashboard';
  const langName = COPY_BY_LANG[language]?.nativeName || 'हिन्दी';
  const errInfo = FAILURE_SCENARIOS[activeFailure];

  const clearMicTimers = useCallback(() => {
    if (recordTimerRef.current) {
      clearTimeout(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (stopFallbackTimerRef.current) {
      clearTimeout(stopFallbackTimerRef.current);
      stopFallbackTimerRef.current = null;
    }
    if (micRequestTimerRef.current) {
      clearTimeout(micRequestTimerRef.current);
      micRequestTimerRef.current = null;
    }
  }, []);

  const releaseMediaTracks = useCallback(() => {
    clearMicTimers();
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      mediaStreamRef.current = null;
    }
  }, [clearMicTimers]);

  const stopActiveCapture = useCallback(() => {
    captureCancelledRef.current = true;
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
        // Safety net: if onstop never fires in a browser, never leave UI stuck in Recording
        if (stopFallbackTimerRef.current) {
          clearTimeout(stopFallbackTimerRef.current);
        }
        stopFallbackTimerRef.current = setTimeout(() => {
          stopFallbackTimerRef.current = null;
          releaseMediaTracks();
          mediaRecorderRef.current = null;
          micLockRef.current = false;
          if (!isMountedRef.current) return;
          setStage((prev) => {
            if (prev === 'recording' || prev === 'requesting') {
              setActiveFailure('noise');
              setVoiceState('failure');
              setDiagnosticReason('Recording stopped without audio. Pick a sample command or type below.');
              return 'error';
            }
            return prev;
          });
        }, STOP_FALLBACK_TIMEOUT_MS);
      } catch {
        releaseMediaTracks();
        mediaRecorderRef.current = null;
        micLockRef.current = false;
        setStage('error');
        setActiveFailure('noise');
        setVoiceState('failure');
      }
    } else {
      releaseMediaTracks();
      micLockRef.current = false;
      setStage((prev) => (prev === 'requesting' || prev === 'recording' ? 'idle' : prev));
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
  }, [releaseMediaTracks]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      captureCancelledRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
        recognitionRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore
        }
      }
      mediaRecorderRef.current = null;
      releaseMediaTracks();
    };
  }, [releaseMediaTracks]);

  const speakResponse = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      if (!isRealAiMode) {
        speakPhrase(text, language);
        return;
      }
      setStage('speaking');
      await speakWithSarvamOrFallback(text, language);
      if (!isMountedRef.current) return;
      setStage((prev) => (prev === 'speaking' ? 'confirming' : prev));
    },
    [language, isRealAiMode]
  );

  const processTranscript = useCallback(
    async (text: string, sttSource: string) => {
      const trimmed = text.trim();
      if (!trimmed) {
        setActiveFailure('noise');
        setStage('error');
        setVoiceState('failure');
        return;
      }

      setLiveTranscript(trimmed);
      setStage('understanding');
      setVoiceState('processing');

      const ctx: VoiceMetricsContext = {
        role,
        language,
        hasVerifiedAgreement: isAuthenticated ? Boolean(agreement.uuid) : true,
        dailyWage: agreement.dailyWage > 0 ? agreement.dailyWage : null,
        stillOwed,
        confirmedEarnedToDate,
        pendingDaysCount,
        recordedDaysCount,
        employerName: agreement.employerName || null,
        agreedDays: agreement.agreedDays > 0 ? agreement.agreedDays : null,
      };

      try {
        // 1. Fast deterministic rule-based parser first (local & instant)
        let parsed = parseVoiceCommand(trimmed, ctx);
        let nluSource = isRealAiMode ? 'Rules' : 'Demo Local Parser';

        // 2. Fall back to Gemini NLU only in authenticated Real AI Mode
        if (!parsed && isRealAiMode) {
          const geminiResult = await parseIntentWithGemini(trimmed, language, role, ctx);
          if (geminiResult) {
            parsed = geminiResult;
            nluSource = 'Gemini 2.5 Flash';
          }
        }

        if (!isMountedRef.current) return;

        if (!parsed || parsed.type === 'unclear') {
          if (parsed?.type === 'unclear') {
            setSelectedIntent(parsed);
            setPipelineSource(`${sttSource} + ${nluSource}`);
          }
          setDiagnosticReason(
            'Could not match an unambiguous command. Try one of the sample commands or rephrase.'
          );
          setActiveFailure('date');
          setStage('error');
          setVoiceState('failure');
          if (parsed?.spokenResponse) {
            void speakResponse(parsed.spokenResponse);
          }
          return;
        }

        setDiagnosticReason(null);
        setPipelineSource(`${sttSource} + ${nluSource}`);
        setSelectedIntent(parsed);
        setStage('confirming');
        setVoiceState('understanding');
        void speakResponse(parsed.spokenResponse || parsed.summaryHeadline);
      } catch {
        if (!isMountedRef.current) return;
        setDiagnosticReason('Command understanding failed. Please try again or use a sample command.');
        setActiveFailure('offline');
        setStage('error');
        setVoiceState('failure');
      }
    },
    [
      role,
      language,
      isAuthenticated,
      agreement.uuid,
      agreement.dailyWage,
      agreement.employerName,
      agreement.agreedDays,
      stillOwed,
      confirmedEarnedToDate,
      pendingDaysCount,
      recordedDaysCount,
      isRealAiMode,
      speakResponse,
    ]
  );

  const startBrowserSpeechFallback = useCallback(() => {
    if (!speechCtor) {
      setDiagnosticReason('Browser speech recognition is unavailable. Use sample commands or type below.');
      setActiveFailure('mic');
      setStage('error');
      setVoiceState('failure');
      return;
    }

    try {
      const recognition = new speechCtor();
      recognitionRef.current = recognition;
      finalTranscriptRef.current = '';

      recognition.lang = COPY_BY_LANG[language].speechLang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      setStage('requesting');
      setLiveTranscript('');

      let started = false;
      const startTimeout = setTimeout(() => {
        if (!started && isMountedRef.current) {
          try {
            recognition.abort();
          } catch {
            // Ignore
          }
          recognitionRef.current = null;
          setActiveFailure('offline');
          setStage('error');
          setVoiceState('failure');
          setDiagnosticReason(
            'Browser speech recognition did not start. Use Demo Mode sample commands or type below.'
          );
        }
      }, 2500);

      const maxListenTimeout = setTimeout(() => {
        if (recognitionRef.current === recognition && isMountedRef.current) {
          try {
            recognition.stop();
          } catch {
            // Ignore
          }
        }
      }, BROWSER_SPEECH_MAX_MS);

      recognition.onstart = () => {
        started = true;
        clearTimeout(startTimeout);
        if (isMountedRef.current) setStage('recording');
      };

      recognition.onresult = (event) => {
        let interim = '';
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const res = event.results[i];
          const text = res[0]?.transcript ?? '';
          if (res.isFinal) {
            finalText += text;
          } else {
            interim += text;
          }
        }
        if (finalText) {
          finalTranscriptRef.current = `${finalTranscriptRef.current} ${finalText}`.trim();
        }
        const combined = (finalTranscriptRef.current || interim).trim();
        if (combined && isMountedRef.current) setLiveTranscript(combined);
        if (finalText) {
          try {
            recognition.stop();
          } catch {
            // Ignore
          }
        }
      };

      recognition.onerror = (event) => {
        started = true;
        clearTimeout(startTimeout);
        clearTimeout(maxListenTimeout);
        recognitionRef.current = null;
        if (!isMountedRef.current) return;

        if (event.error === 'aborted') {
          setStage('idle');
          return;
        }
        setStage('error');
        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed' ||
          event.error === 'audio-capture'
        ) {
          setDiagnosticReason('Microphone permission was denied. Use sample commands or type below.');
          setActiveFailure('mic');
        } else if (event.error === 'network') {
          setDiagnosticReason('Browser speech service unreachable. Use Demo Mode sample commands or type below.');
          setActiveFailure('offline');
        } else {
          setDiagnosticReason('No clear speech detected. Try again or use a sample command.');
          setActiveFailure('noise');
        }
        setVoiceState('failure');
      };

      recognition.onend = () => {
        started = true;
        clearTimeout(startTimeout);
        clearTimeout(maxListenTimeout);
        recognitionRef.current = null;
        if (!isMountedRef.current) return;

        if (finalTranscriptRef.current) {
          setDetectedLanguage(COPY_BY_LANG[language].speechLang);
          void processTranscript(
            finalTranscriptRef.current,
            isRealAiMode ? 'Browser STT' : 'Browser STT (Demo)'
          );
        } else {
          setDiagnosticReason('No speech was captured. Tap mic to retry, or pick a sample command.');
          setActiveFailure('noise');
          setStage('error');
          setVoiceState('failure');
        }
      };

      recognition.start();
    } catch {
      setStage('error');
      setActiveFailure('mic');
      setVoiceState('failure');
    }
  }, [speechCtor, language, isRealAiMode, processTranscript]);

  const handleMicToggle = async () => {
    if (stage === 'recording' || stage === 'requesting') {
      stopActiveCapture();
      return;
    }

    if (micLockRef.current || stage === 'transcribing' || stage === 'understanding') {
      return;
    }

    captureCancelledRef.current = false;
    setDiagnosticReason(null);

    // Use MediaRecorder in Real AI Mode, or when Browser SpeechRecognition is unsupported
    if (canRecordAudio && (isRealAiMode || !speechCtor)) {
      micLockRef.current = true;
      try {
        setStage('requesting');
        setLiveTranscript('');

        const stream = await new Promise<MediaStream>((resolve, reject) => {
          micRequestTimerRef.current = setTimeout(() => {
            reject(new Error('Microphone permission request timed out'));
          }, MIC_PERMISSION_TIMEOUT_MS);

          navigator.mediaDevices
            .getUserMedia({ audio: true })
            .then((s) => {
              if (micRequestTimerRef.current) {
                clearTimeout(micRequestTimerRef.current);
                micRequestTimerRef.current = null;
              }
              resolve(s);
            })
            .catch((err) => {
              if (micRequestTimerRef.current) {
                clearTimeout(micRequestTimerRef.current);
                micRequestTimerRef.current = null;
              }
              reject(err);
            });
        });

        if (captureCancelledRef.current || !isMountedRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          micLockRef.current = false;
          if (isMountedRef.current) setStage('idle');
          return;
        }

        mediaStreamRef.current = stream;

        const preferredMime = selectSupportedAudioMimeType();
        const recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);

        mediaRecorderRef.current = recorder;
        audioChunksRef.current = [];

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            audioChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = async () => {
          if (stopFallbackTimerRef.current) {
            clearTimeout(stopFallbackTimerRef.current);
            stopFallbackTimerRef.current = null;
          }
          releaseMediaTracks();

          const blob = new Blob(audioChunksRef.current, {
            type: recorder.mimeType || preferredMime || 'audio/webm',
          });
          audioChunksRef.current = [];
          mediaRecorderRef.current = null;
          micLockRef.current = false;

          if (!isMountedRef.current) return;

          if (blob.size < 256) {
            setDiagnosticReason('No audio was captured. Speak closer to the mic or use a sample command.');
            setActiveFailure('noise');
            setStage('error');
            setVoiceState('failure');
            return;
          }

          if (!isRealAiMode) {
            setDiagnosticReason(
              'Audio captured in Demo Mode. Sign in for live Sarvam AI transcription, or use a sample command / type below.'
            );
            setActiveFailure('offline');
            setStage('error');
            setVoiceState('failure');
            return;
          }

          setStage('transcribing');
          setVoiceState('processing');
          try {
            const stt = await transcribeWithSarvam(blob, language);
            if (!isMountedRef.current) return;
            setDetectedLanguage(stt.languageCode);
            if (!stt.transcript) {
              setDiagnosticReason('Sarvam STT returned an empty transcript. Try speaking clearly or type below.');
              setActiveFailure('noise');
              setStage('error');
              setVoiceState('failure');
              return;
            }
            await processTranscript(stt.transcript, 'Sarvam Saaras');
          } catch (err) {
            if (!isMountedRef.current) return;
            const msg = err instanceof Error ? err.message : 'Sarvam STT unavailable';
            setDiagnosticReason(`Sarvam STT failed: ${msg}. You can use Demo Mode sample commands or type below.`);
            showToast(`${msg}. Switched to fallback options.`);
            setActiveFailure('offline');
            setStage('error');
            setVoiceState('failure');
          }
        };

        recorder.onerror = () => {
          if (stopFallbackTimerRef.current) {
            clearTimeout(stopFallbackTimerRef.current);
            stopFallbackTimerRef.current = null;
          }
          releaseMediaTracks();
          mediaRecorderRef.current = null;
          micLockRef.current = false;
          if (!isMountedRef.current) return;
          setDiagnosticReason('Microphone recorder encountered an error. Use sample commands or type below.');
          setActiveFailure('mic');
          setStage('error');
          setVoiceState('failure');
        };

        recorder.start(250);
        micLockRef.current = false;
        setStage('recording');
        recordTimerRef.current = setTimeout(() => {
          if (mediaRecorderRef.current?.state === 'recording') {
            mediaRecorderRef.current.stop();
          }
        }, MAX_RECORDING_MS);
        return;
      } catch (err) {
        releaseMediaTracks();
        micLockRef.current = false;
        if (!isMountedRef.current) return;

        const name = err instanceof Error ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setDiagnosticReason('Microphone permission denied. Allow mic access or use Demo Mode sample commands.');
          setActiveFailure('mic');
          setStage('error');
          setVoiceState('failure');
          return;
        }
        setDiagnosticReason(
          err instanceof Error
            ? `${err.message}. Use Demo Mode sample commands or type below.`
            : 'Microphone unavailable. Use Demo Mode sample commands or type below.'
        );
        setActiveFailure('mic');
        setStage('error');
        setVoiceState('failure');
        return;
      }
    }

    if (speechCtor) {
      startBrowserSpeechFallback();
      return;
    }

    setDiagnosticReason('Microphone capture is unavailable in this browser. Pick a sample command or type below.');
    setActiveFailure('mic');
    setStage('error');
    setVoiceState('failure');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    setDetectedLanguage(COPY_BY_LANG[language].speechLang);
    void processTranscript(manualInput, 'Text Input');
    setManualInput('');
  };

  const handleConfirmIntent = () => {
    if (isExecuting) return;

    if (!isIntentAuthorizedForRole(selectedIntent.type, role)) {
      showToast(
        role === 'worker'
          ? 'This action requires a verified employer account.'
          : 'This action requires a worker account.'
      );
      return;
    }

    setIsExecuting(true);
    setStage('executing');

    try {
      switch (selectedIntent.type) {
        case 'work_today':
          logWorkedToday();
          setStage('success');
          navigate('work-records');
          return;
        case 'confirm_attendance':
          confirmPendingDaysForRamesh();
          setStage('success');
          navigate('work-records');
          return;
        case 'payment':
          addPaymentOrAdvance('payment', selectedIntent.amount || 1000, 'Voice entry');
          setStage('success');
          navigate('payments');
          return;
        case 'advance':
          addPaymentOrAdvance('advance', selectedIntent.amount || 500, 'Voice entry');
          setStage('success');
          navigate('payments');
          return;
        case 'agreement':
          if (isAuthenticated && !agreement.uuid) {
            navigate('agreement');
            setAgreementModalOpen(true);
            return;
          }
          updateAgreement({
            dailyWage: selectedIntent.amount || 850,
            agreedDays: selectedIntent.days || 10,
          });
          setStage('success');
          navigate('agreement');
          return;
        case 'show_wages':
        case 'show_pending_payments':
          navigate('payments');
          return;
        case 'show_work_history':
        case 'show_pending_work':
          navigate('work-records');
          return;
        case 'show_agreement':
          navigate('agreement');
          return;
        case 'unclear':
          setVoiceState('listening');
          return;
      }
    } finally {
      setIsExecuting(false);
    }
  };

  const handleApplyClarifiedAmount = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(100, Math.round(Number(clarifiedAmount) || 850));
    const days = selectedIntent.days || 10;
    const total = amt * days;
    const updated: VoiceIntentPayload = {
      type: 'agreement',
      transcript: `I will work for ${days} days at ₹${amt} per day.`,
      summaryHeadline: `I understood ${days} working days at ₹${amt.toLocaleString('en-IN')} per day.`,
      summaryDetail: `Expected total: ₹${total.toLocaleString('en-IN')}. Is this correct?`,
      spokenResponse: `Updated to ${days} days at ${amt} rupees per day.`,
      requiresConfirmation: true,
      amount: amt,
      days,
    };
    setSelectedIntent(updated);
    setStage('confirming');
    setVoiceState('understanding');
    void speakResponse(updated.spokenResponse || updated.summaryHeadline);
  };

  const tabs: { id: VoiceState; label: string }[] = [
    { id: 'listening', label: copy.voiceTabListening },
    { id: 'processing', label: copy.voiceTabProcessing },
    { id: 'understanding', label: copy.voiceTabConfirm },
    { id: 'clarification', label: copy.voiceTabClarify },
    { id: 'failure', label: copy.voiceTabErrors },
  ];

  const isMutation = selectedIntent.requiresConfirmation !== false;
  const isRoleAuthorized = isIntentAuthorizedForRole(selectedIntent.type, role);
  const isRecording = stage === 'recording';
  const ttsNotice = !isRealAiMode
    ? 'Browser TTS (Demo Mode)'
    : SARVAM_TTS_SUPPORTED_LANGUAGES.has(language)
      ? 'Sarvam Bulbul TTS + Browser fallback'
      : 'Browser TTS (Sarvam TTS does not support Nepali)';

  return (
    <div className="min-h-full bg-light-surface flex flex-col justify-between">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant/40 px-4 py-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            stopActiveCapture();
            navigate(returnScreen);
          }}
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
          <span
            data-testid="voice-status"
            className="font-label text-[11px] font-bold text-accent tracking-[0.2px]"
          >
            {stage === 'recording'
              ? 'Recording (tap to stop)'
              : stage === 'transcribing'
                ? 'Transcribing...'
                : stage === 'understanding'
                  ? 'Understanding command...'
                  : stage === 'confirming'
                    ? 'Awaiting confirmation'
                    : stage === 'success'
                      ? 'Completed'
                      : stage === 'error'
                        ? 'Recoverable error'
                        : stage === 'requesting'
                          ? 'Requesting Mic Permission...'
                          : isRealAiMode
                            ? 'Sarvam AI + Gemini Connected'
                            : 'Demo Mode • Local Parser'}
          </span>
        </div>

        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-on-surface font-label text-[12px] font-bold">
          {langName}
        </span>
      </header>

      {/* State Switcher */}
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
      <main className="flex-1 px-4 py-4 flex flex-col justify-center gap-5">
        {/* STATE 1: LISTENING / READY */}
        {voiceState === 'listening' && (
          <section className="flex flex-col items-center text-center gap-5">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-[26px] leading-[32px] font-semibold text-light-on-surface">
                {isRecording
                  ? copy.listeningTitle
                  : stage === 'requesting'
                    ? 'Allow microphone...'
                    : 'Tap mic to speak'}
              </h1>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                {canRecordAudio || speechCtor
                  ? copy.listeningSub
                  : 'Microphone capture is unavailable in this browser. Type your command below.'}
              </p>
            </div>

            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => void handleMicToggle()}
                aria-label={isRecording ? 'Stop recording' : 'Start voice recording'}
                className={`w-[96px] h-[96px] rounded-full flex items-center justify-center transition-all cursor-pointer shadow-md ${
                  isRecording
                    ? 'bg-light-error text-light-on-error animate-pulse'
                    : 'bg-accent text-on-accent hover:opacity-95'
                }`}
              >
                <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
                  {isRecording ? 'stop' : 'mic'}
                </span>
              </button>

              {isRecording && (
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
              )}
            </div>

            {/* Live Transcription */}
            <div className="w-full p-4 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant/60 text-left flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase">
                  {copy.liveTranscription} ({detectedLanguage})
                </span>
                <span className="font-label text-[10px] font-bold text-light-primary">
                  {pipelineSource}
                </span>
              </div>
              <p className="font-body text-[16px] text-light-on-surface">
                {liveTranscript
                  ? `"${liveTranscript}"`
                  : 'Speak or type a command (e.g. "आज मैंने 8 घंटे काम किया")'}
              </p>
              {diagnosticReason && (
                <p className="font-body text-[11px] text-accent mt-1">
                  Diagnostic: {diagnosticReason}
                </p>
              )}
            </div>

            {/* Text Fallback Input */}
            <form onSubmit={handleManualSubmit} className="w-full flex gap-2">
              <input
                type="text"
                aria-label="Type voice command"
                placeholder="Type a command in any supported language..."
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                className="flex-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
              <button
                type="submit"
                disabled={!manualInput.trim()}
                className="px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[13px] font-bold disabled:opacity-50 cursor-pointer"
              >
                Run
              </button>
            </form>

            {/* Quick Voice Command Presets */}
            <div className="w-full flex flex-col gap-1.5 text-left">
              <span className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase tracking-wider">
                {copy.tapPhraseToSpeak}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_COMMANDS.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => void processTranscript(phrase, 'Preset')}
                    className="px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 font-label text-[12px] font-bold text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                  >
                    {phrase}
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
                {stage === 'transcribing' ? 'Transcribing speech...' : copy.understandingWords}
              </h1>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                {stage === 'transcribing'
                  ? 'Sending audio securely to Sarvam Saaras...'
                  : copy.checkingWageAndDays}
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
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase">
                  {copy.youSaid} ({detectedLanguage})
                </span>
                <span className="font-label text-[11px] font-bold text-light-primary">
                  {pipelineSource}
                </span>
              </div>
              <p className="font-body text-[16px] text-light-on-surface">
                &ldquo;{selectedIntent.transcript}&rdquo;
              </p>
            </div>

            <div className="p-6 rounded-[16px] bg-light-surface-container-lowest border border-light-primary/30 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-light-primary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    verified
                  </span>
                  <span className="font-label text-[12px] font-bold uppercase">
                    {copy.apnaHaqUnderstood}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void speakResponse(
                      selectedIntent.spokenResponse || selectedIntent.summaryHeadline
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-primary font-label text-[11px] font-bold hover:bg-light-surface-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    volume_up
                  </span>
                  <span>{stage === 'speaking' ? 'Speaking...' : 'Repeat'}</span>
                </button>
              </div>

              <h1 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface text-balance">
                {selectedIntent.summaryHeadline}
              </h1>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-[11px] font-bold">
                  Intent: {selectedIntent.type}
                </span>
                {selectedIntent.amount !== undefined && (
                  <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface font-label text-[11px] font-bold">
                    ₹{selectedIntent.amount.toLocaleString('en-IN')}
                  </span>
                )}
                {selectedIntent.hours !== undefined && (
                  <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface font-label text-[11px] font-bold">
                    {selectedIntent.hours} hrs
                  </span>
                )}
                {selectedIntent.days !== undefined && (
                  <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface font-label text-[11px] font-bold">
                    {selectedIntent.days} day(s)
                  </span>
                )}
              </div>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                {selectedIntent.summaryDetail}
              </p>
              {!isRoleAuthorized && (
                <p className="font-body text-[12px] text-light-error font-medium">
                  {role === 'worker'
                    ? 'Role check: This action requires an Employer account.'
                    : 'Role check: This action requires a Worker account.'}
                </p>
              )}
              {selectedIntent.spokenResponse && (
                <p className="font-body text-[12px] text-light-on-surface-variant italic">
                  {ttsNotice}: &ldquo;{selectedIntent.spokenResponse}&rdquo;
                </p>
              )}

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  disabled={isExecuting || !isRoleAuthorized}
                  onClick={handleConfirmIntent}
                  className="w-full inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-label text-[14px] font-bold disabled:opacity-50 cursor-pointer"
                >
                  {isExecuting
                    ? 'Saving...'
                    : isMutation
                      ? copy.yesCorrect
                      : 'Open Screen'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStage('idle');
                    setVoiceState(
                      selectedIntent.type === 'agreement' ? 'clarification' : 'listening'
                    );
                  }}
                  className="w-full inline-flex items-center justify-center min-h-[48px] px-4 py-3 rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors font-label text-[14px] font-bold cursor-pointer"
                >
                  {isMutation ? copy.changeDetails : 'Ask Another Question'}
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

        {/* STATE 5: FAILURE STATES */}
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
              {diagnosticReason && (
                <p className="font-body text-[12px] text-accent font-medium">
                  {diagnosticReason}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStage('idle');
                    setDiagnosticReason(null);
                    setVoiceState('listening');
                  }}
                  className="flex-1 inline-flex items-center justify-center min-h-[48px] px-4 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-[14px] font-bold cursor-pointer"
                >
                  Use Sample / Type
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('agreement');
                    setAgreementModalOpen(true);
                  }}
                  className="flex-1 inline-flex items-center justify-center min-h-[48px] px-4 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-bold hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  {copy.enterDetailsManually}
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Bottom Fallback Controls */}
      <footer className="px-4 py-4 border-t border-light-outline-variant/40 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopActiveCapture();
            navigate(returnScreen);
          }}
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
