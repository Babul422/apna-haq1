import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type AppLanguage = "en" | "hi" | "kn" | "bn" | "ne";
type UserRole = "worker" | "employer";

const ALLOWED_INTENTS = [
  "work_today",
  "show_wages",
  "show_work_history",
  "show_agreement",
  "confirm_attendance",
  "show_pending_work",
  "show_pending_payments",
  "payment",
  "advance",
  "agreement",
  "unclear",
] as const;

type AllowedIntent = (typeof ALLOWED_INTENTS)[number];

const MUTATION_INTENTS = new Set<AllowedIntent>([
  "work_today",
  "confirm_attendance",
  "payment",
  "advance",
  "agreement",
]);

const SARVAM_STT_LANG: Record<AppLanguage, string> = {
  en: "en-IN",
  hi: "hi-IN",
  kn: "kn-IN",
  bn: "bn-IN",
  ne: "ne-IN",
};

// Sarvam Bulbul TTS supports 11 Indian languages; Nepali (ne) is NOT supported.
const SARVAM_TTS_LANG: Partial<Record<AppLanguage, string>> = {
  en: "en-IN",
  hi: "hi-IN",
  kn: "kn-IN",
  bn: "bn-IN",
};

const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB (~30s compressed)
const MAX_TRANSCRIPT_LEN = 500;
const MAX_TTS_TEXT_LEN = 1000;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function normalizeLanguage(lang: unknown): AppLanguage {
  if (lang === "en" || lang === "hi" || lang === "kn" || lang === "bn" || lang === "ne") {
    return lang;
  }
  return "en";
}

function validateGeminiPayload(raw: unknown, fallbackLang: AppLanguage) {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const intent = obj.intent;
  if (typeof intent !== "string" || !ALLOWED_INTENTS.includes(intent as AllowedIntent)) {
    return null;
  }

  const typedIntent = intent as AllowedIntent;
  const confidence =
    typeof obj.confidence === "number" && Number.isFinite(obj.confidence)
      ? Math.max(0, Math.min(1, obj.confidence))
      : 0;

  const effectiveIntent: AllowedIntent = confidence < 0.65 ? "unclear" : typedIntent;

  const rawEntities =
    obj.entities && typeof obj.entities === "object"
      ? (obj.entities as Record<string, unknown>)
      : {};

  const amount =
    typeof rawEntities.amount === "number" &&
    Number.isFinite(rawEntities.amount) &&
    rawEntities.amount > 0 &&
    rawEntities.amount <= 1_000_000
      ? Math.round(rawEntities.amount)
      : undefined;

  const days =
    typeof rawEntities.days === "number" &&
    Number.isFinite(rawEntities.days) &&
    rawEntities.days >= 1 &&
    rawEntities.days <= 365
      ? Math.round(rawEntities.days)
      : undefined;

  const hours =
    typeof rawEntities.hours === "number" &&
    Number.isFinite(rawEntities.hours) &&
    rawEntities.hours >= 1 &&
    rawEntities.hours <= 16
      ? Math.round(rawEntities.hours)
      : undefined;

  const spokenResponse =
    typeof obj.spokenResponse === "string" && obj.spokenResponse.trim().length > 0
      ? obj.spokenResponse.trim().slice(0, 400)
      : effectiveIntent === "unclear"
        ? "I could not understand clearly. Please repeat or clarify."
        : "Please review the details below.";

  const language = normalizeLanguage(obj.language ?? fallbackLang);

  return {
    intent: effectiveIntent,
    entities: {
      ...(amount !== undefined ? { amount } : {}),
      ...(days !== undefined ? { days } : {}),
      ...(hours !== undefined ? { hours } : {}),
    },
    language,
    spokenResponse,
    // Always force confirmation for any mutation intent regardless of model output
    requiresConfirmation: MUTATION_INTENTS.has(effectiveIntent),
    confidence,
  };
}

async function handleStt(req: Request) {
  const sarvamKey = Deno.env.get("SARVAM_API_KEY")?.trim();
  if (!sarvamKey) {
    return jsonResponse({ error: "SARVAM_API_KEY is not configured on the server" }, 503);
  }

  const formData = await req.formData();
  const audio = formData.get("audio");
  const lang = normalizeLanguage(formData.get("language"));

  if (!(audio instanceof File)) {
    return jsonResponse({ error: "Missing audio file" }, 400);
  }
  if (audio.size === 0) {
    return jsonResponse({ error: "Recorded audio is empty" }, 400);
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return jsonResponse({ error: "Audio exceeds 5 MB limit (max 30 seconds)" }, 413);
  }

  const upstreamForm = new FormData();
  upstreamForm.append("file", audio, audio.name || "recording.webm");
  upstreamForm.append("model", "saaras:v4");
  upstreamForm.append("mode", "transcribe");
  upstreamForm.append("language_code", SARVAM_STT_LANG[lang] ?? "auto");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: {
        "api-subscription-key": sarvamKey,
      },
      body: upstreamForm,
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return jsonResponse(
        { error: (data as Record<string, string>)?.message || "Sarvam STT request failed" },
        res.status
      );
    }

    const transcript =
      typeof (data as Record<string, unknown>).transcript === "string"
        ? ((data as Record<string, unknown>).transcript as string).trim()
        : "";

    return jsonResponse({
      transcript,
      language_code: (data as Record<string, unknown>).language_code ?? SARVAM_STT_LANG[lang],
      provider: "sarvam",
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function handleIntent(req: Request) {
  const geminiKey = Deno.env.get("GEMINI_API_KEY")?.trim();
  if (!geminiKey) {
    return jsonResponse({ error: "GEMINI_API_KEY is not configured on the server" }, 503);
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.transcript !== "string") {
    return jsonResponse({ error: "Missing transcript" }, 400);
  }

  const transcript = body.transcript.trim().slice(0, MAX_TRANSCRIPT_LEN);
  if (!transcript) {
    return jsonResponse({ error: "Empty transcript" }, 400);
  }

  const language = normalizeLanguage(body.language);
  const role: UserRole = body.role === "employer" ? "employer" : "worker";
  const contextSummary =
    body.context && typeof body.context === "object" ? JSON.stringify(body.context).slice(0, 600) : "{}";

  const systemInstruction = `You are the NLU intent parser for Apna Haq, a daily-wage work agreement and wage-ledger app in India.
Classify the user's utterance into ONLY ONE of these allowed intents:
${ALLOWED_INTENTS.join(", ")}.

Rules:
- Never invent wages, hours, attendance counts, or payment balances.
- Never assume an arbitrary number in speech is working hours or wages unless clearly stated (e.g. "8 hours" or "1000 rupees").
- If the transcript contains garbled words, unclear numbers (like "आईएफएस 100"), or ambiguous intent, return intent "unclear" with confidence < 0.5 and ask the user to repeat or clarify in ${language}.
- For spokenResponse, reply concisely in the user's language (${language}) and never claim a database mutation has already occurred; ask for confirmation on mutations.
- Current user role: ${role}. Context: ${contextSummary}.`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts: [{ text: transcript }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                intent: { type: "STRING", enum: [...ALLOWED_INTENTS] },
                entities: {
                  type: "OBJECT",
                  properties: {
                    amount: { type: "NUMBER" },
                    days: { type: "INTEGER" },
                    hours: { type: "INTEGER" },
                  },
                },
                language: { type: "STRING", enum: ["en", "hi", "kn", "bn", "ne"] },
                spokenResponse: { type: "STRING" },
                requiresConfirmation: { type: "BOOLEAN" },
                confidence: { type: "NUMBER" },
              },
              required: ["intent", "language", "spokenResponse", "requiresConfirmation", "confidence"],
            },
          },
        }),
      }
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return jsonResponse({ error: "Gemini NLU request failed" }, res.status);
    }

    const text = (data as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> })
      ?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return jsonResponse({ error: "Empty Gemini response" }, 502);
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(text);
    } catch {
      return jsonResponse({ error: "Invalid JSON returned by Gemini" }, 502);
    }

    const validated = validateGeminiPayload(parsedJson, language);
    if (!validated) {
      return jsonResponse({ error: "Gemini response failed strict schema validation" }, 422);
    }

    return jsonResponse({ ...validated, provider: "gemini" });
  } finally {
    clearTimeout(timeout);
  }
}

async function handleTts(req: Request) {
  const sarvamKey = Deno.env.get("SARVAM_API_KEY")?.trim();
  if (!sarvamKey) {
    return jsonResponse({ error: "SARVAM_API_KEY is not configured on the server" }, 503);
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.text !== "string") {
    return jsonResponse({ error: "Missing text for TTS" }, 400);
  }

  const text = body.text.trim().slice(0, MAX_TTS_TEXT_LEN);
  if (!text) {
    return jsonResponse({ error: "Empty text for TTS" }, 400);
  }

  const language = normalizeLanguage(body.language);
  const targetLang = SARVAM_TTS_LANG[language];
  if (!targetLang) {
    return jsonResponse({
      unsupported: true,
      reason: `Sarvam Bulbul TTS does not support language '${language}'`,
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": sarvamKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        text,
        target_language_code: targetLang,
        model: "bulbul:v3",
        speaker: "shubh",
        pace: 1.0,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as { audios?: string[]; message?: string };
    if (!res.ok) {
      return jsonResponse({ error: data.message || "Sarvam TTS request failed" }, res.status);
    }

    const audioBase64 = Array.isArray(data.audios) ? data.audios[0] : null;
    if (!audioBase64) {
      return jsonResponse({ error: "Sarvam TTS returned no audio" }, 502);
    }

    return jsonResponse({
      audioBase64,
      mimeType: "audio/wav",
      provider: "sarvam",
    });
  } finally {
    clearTimeout(timeout);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      return await handleStt(req);
    }

    const cloned = req.clone();
    const peek = (await cloned.json().catch(() => null)) as { action?: string } | null;
    if (peek?.action === "intent") {
      return await handleIntent(req);
    }
    if (peek?.action === "tts") {
      return await handleTts(req);
    }

    return jsonResponse({ error: "Invalid action. Expected multipart STT or JSON action intent/tts" }, 400);
  } catch (err) {
    const message = err instanceof Error && err.name === "AbortError"
      ? "Upstream AI request timed out"
      : "Voice assistant proxy error";
    return jsonResponse({ error: message }, 500);
  }
});
