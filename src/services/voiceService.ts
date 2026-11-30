import { COPY_BY_LANG, speakPhrase } from '../data/localization';
import { supabase } from '../lib/supabaseClient';
import { LanguageCode, UserRole, VoiceIntentPayload } from '../types';
import { VoiceMetricsContext } from '../utils/voiceIntentParser';
import {
  buildIntentPayloadFromGemini,
  validateGeminiIntentResponse,
} from '../utils/voiceIntentSchema';

export interface SarvamSttResult {
  transcript: string;
  languageCode: string;
  provider: 'sarvam';
}

export interface SarvamTtsResult {
  audioBase64?: string;
  mimeType?: string;
  unsupported?: boolean;
  reason?: string;
  provider?: 'sarvam';
}

export const SARVAM_TTS_SUPPORTED_LANGUAGES = new Set<LanguageCode>(['en', 'hi', 'kn', 'bn']);

const PREFERRED_AUDIO_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
  'audio/ogg',
];

export function selectSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  for (const mime of PREFERRED_AUDIO_MIME_TYPES) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    } catch {
      // Ignore unsupported check errors
    }
  }
  return '';
}

function getFunctionEndpoint(): string | null {
  const url = import.meta.env?.VITE_SUPABASE_URL?.trim();
  if (!url) return null;
  return `${url.replace(/\/$/, '')}/functions/v1/voice-assistant`;
}

let anonAuthUnavailable = false;

async function getAuthHeaders(): Promise<Record<string, string>> {
  const publishableKey = import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
  let accessToken: string | null = null;

  if (supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    accessToken = session?.access_token ?? null;

    // If no session exists yet, try anonymous auth once (if enabled on the project)
    if (!accessToken && !anonAuthUnavailable) {
      const { data: anonData, error: anonError } = await supabase.auth
        .signInAnonymously()
        .catch(() => ({ data: { session: null }, error: { message: 'disabled' } }));
      if (anonError || !anonData?.session?.access_token) {
        anonAuthUnavailable = true;
      } else {
        accessToken = anonData.session.access_token;
      }
    }
  }

  if (!accessToken) {
    throw new Error('Sign in required for cloud Sarvam/Gemini voice proxy');
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
  };
  if (publishableKey) headers.apikey = publishableKey;
  return headers;
}

export async function transcribeWithSarvam(
  audioBlob: Blob,
  language: LanguageCode,
  fetchImpl: typeof fetch = fetch
): Promise<SarvamSttResult> {
  const endpoint = getFunctionEndpoint();
  if (!endpoint) {
    throw new Error('Supabase URL is not configured for Sarvam STT');
  }
  if (audioBlob.size === 0) {
    throw new Error('No audio captured');
  }

  const headers = await getAuthHeaders();
  const formData = new FormData();
  const ext = audioBlob.type.includes('ogg') ? 'ogg' : audioBlob.type.includes('mp4') ? 'm4a' : 'webm';
  formData.append('audio', audioBlob, `recording.${ext}`);
  formData.append('language', language);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers,
      body: formData,
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      throw new Error(
        typeof data.error === 'string' ? data.error : `Sarvam STT failed (${res.status})`
      );
    }
    const transcript = typeof data.transcript === 'string' ? data.transcript.trim() : '';
    return {
      transcript,
      languageCode:
        typeof data.language_code === 'string'
          ? data.language_code
          : COPY_BY_LANG[language].speechLang,
      provider: 'sarvam',
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Speech upload timed out. Please try again or use Demo Mode.');
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export async function parseIntentWithGemini(
  transcript: string,
  language: LanguageCode,
  role: UserRole,
  ctx: VoiceMetricsContext,
  fetchImpl: typeof fetch = fetch
): Promise<VoiceIntentPayload | null> {
  const endpoint = getFunctionEndpoint();
  if (!endpoint) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const headers = await getAuthHeaders();
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        action: 'intent',
        transcript,
        language,
        role,
        context: {
          dailyWage: ctx.dailyWage,
          agreedDays: ctx.agreedDays,
          pendingDaysCount: ctx.pendingDaysCount,
          recordedDaysCount: ctx.recordedDaysCount,
        },
      }),
    });

    if (!res.ok) return null;
    const raw = await res.json().catch(() => null);
    const validated = validateGeminiIntentResponse(raw, language);
    if (!validated) return null;

    return buildIntentPayloadFromGemini(validated, transcript, ctx);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function synthesizeWithSarvam(
  text: string,
  language: LanguageCode,
  fetchImpl: typeof fetch = fetch
): Promise<SarvamTtsResult> {
  if (!SARVAM_TTS_SUPPORTED_LANGUAGES.has(language)) {
    return {
      unsupported: true,
      reason: `Sarvam Bulbul TTS does not support '${language}'`,
    };
  }

  const endpoint = getFunctionEndpoint();
  if (!endpoint) {
    return { unsupported: true, reason: 'Supabase endpoint unavailable' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const headers = await getAuthHeaders();
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        action: 'tts',
        text,
        language,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as SarvamTtsResult & { error?: string };
    if (!res.ok) {
      return { unsupported: true, reason: data.error || `Sarvam TTS failed (${res.status})` };
    }
    return data;
  } catch {
    return { unsupported: true, reason: 'Sarvam TTS request failed' };
  } finally {
    clearTimeout(timeout);
  }
}

export async function playBase64Audio(audioBase64: string, mimeType = 'audio/wav'): Promise<void> {
  const binary = atob(audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  const url = URL.createObjectURL(blob);

  await new Promise<void>((resolve, reject) => {
    const audio = new Audio(url);
    audio.onended = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Audio playback failed'));
    };
    void audio.play().catch((err) => {
      URL.revokeObjectURL(url);
      reject(err);
    });
  });
}

export async function speakWithSarvamOrFallback(
  text: string,
  language: LanguageCode
): Promise<'sarvam' | 'browser'> {
  if (!text.trim()) return 'browser';
  const tts = await synthesizeWithSarvam(text, language);
  if (tts.audioBase64 && !tts.unsupported) {
    try {
      await playBase64Audio(tts.audioBase64, tts.mimeType || 'audio/wav');
      return 'sarvam';
    } catch {
      // Fall back to browser SpeechSynthesis below
    }
  }
  speakPhrase(text, language);
  return 'browser';
}
