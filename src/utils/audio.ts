export interface AudioPrefs {
  rate: number; // 0.65 .. 1.25
  hdMode: boolean; // true = Ultra HD Gemini TTS studio voice prioritized
}

const AUDIO_PREFS_KEY = 'minik_kasifler_audio_prefs_v1';
const DEFAULT_AUDIO_PREFS: AudioPrefs = {
  rate: 0.92,
  hdMode: true,
};

let currentPrefs: AudioPrefs = loadAudioPrefs();
const prefsListeners = new Set<(prefs: AudioPrefs) => void>();

function loadAudioPrefs(): AudioPrefs {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIO_PREFS };
  try {
    const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_PREFS };
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    const rate =
      typeof parsed.rate === 'number' && parsed.rate >= 0.55 && parsed.rate <= 1.5
        ? parsed.rate
        : DEFAULT_AUDIO_PREFS.rate;
    const hdMode = typeof parsed.hdMode === 'boolean' ? parsed.hdMode : DEFAULT_AUDIO_PREFS.hdMode;
    return { rate, hdMode };
  } catch {
    return { ...DEFAULT_AUDIO_PREFS };
  }
}

export function getAudioPrefs(): AudioPrefs {
  return { ...currentPrefs };
}

export function setAudioPrefs(patch: Partial<AudioPrefs>): AudioPrefs {
  currentPrefs = {
    rate:
      typeof patch.rate === 'number'
        ? Math.min(1.4, Math.max(0.55, patch.rate))
        : currentPrefs.rate,
    hdMode: typeof patch.hdMode === 'boolean' ? patch.hdMode : currentPrefs.hdMode,
  };
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify(currentPrefs));
    }
  } catch {
    // Ignore storage quota errors
  }
  prefsListeners.forEach((cb) => cb(getAudioPrefs()));
  return getAudioPrefs();
}

export function subscribeAudioPrefs(cb: (prefs: AudioPrefs) => void): () => void {
  prefsListeners.add(cb);
  return () => {
    prefsListeners.delete(cb);
  };
}

let currentAudioEl: HTMLAudioElement | null = null;
let sharedAudioCtx: AudioContext | null = null;
let activeSongTimer: number | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
const selectedVoiceCache = new Map<string, SpeechSynthesisVoice | null>();

const clientTtsCache = new Map<string, string>();
const inFlightPrefetches = new Map<string, Promise<string | null>>();
const MAX_CLIENT_TTS_CACHE = 100;

export const ULTRA_HD_TR_STYLE =
  'Ultra clear, studio-quality Turkish children reading teacher. Crisp consonant and vowel articulation, warm, natural, calm, friendly pronunciation ideal for 4-5 year olds.';

function refreshVoices() {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) {
      return;
    }
    const list = window.speechSynthesis.getVoices();
    if (Array.isArray(list) && list.length > 0) {
      cachedVoices = list;
      selectedVoiceCache.clear();
    }
  } catch {
    // Ignore restricted WebView speech synthesis access errors
  }
}

try {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
    refreshVoices();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    } else {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
  }
} catch {
  // Never block startup
}

function scoreVoiceQuality(v: SpeechSynthesisVoice, lang: string): number {
  const name = v.name.toLowerCase();
  const vLang = v.lang.toLowerCase();
  const prefix = lang.toLowerCase().slice(0, 2);
  if (!vLang.startsWith(prefix)) return -1;

  let score = vLang === lang.toLowerCase() ? 20 : 10;
  // Prioritize enhanced / neural / clear studio voices on iOS, Android, macOS, Chrome
  if (/enhanced|premium|neural|natural|studio|hd/.test(name)) score += 35;
  if (/yelda|emel|filiz|tolga|ahmet|google/.test(name)) score += 20;
  if (/samantha|ava|allison|karen|daniel/.test(name) && prefix === 'en') score += 18;
  if (v.localService) score += 8;
  return score;
}

function getPreferredVoice(lang: 'tr-TR' | 'en-US' | 'ar-SA'): SpeechSynthesisVoice | null {
  if (selectedVoiceCache.has(lang)) {
    return selectedVoiceCache.get(lang) ?? null;
  }
  if (cachedVoices.length === 0) refreshVoices();
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of cachedVoices) {
    const s = scoreVoiceQuality(v, lang);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  if (cachedVoices.length > 0) {
    selectedVoiceCache.set(lang, best);
  }
  return best;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function stopAllAudio() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    }
  } catch {
    // Ignore restricted WebView error
  }
  if (currentAudioEl) {
    try {
      currentAudioEl.pause();
      currentAudioEl.currentTime = 0;
    } catch {
      // Ignore
    }
    currentAudioEl = null;
  }
  if (activeSongTimer !== null) {
    window.clearTimeout(activeSongTimer);
    activeSongTimer = null;
  }
}

export function playChime(type: 'success' | 'tap' | 'star' | 'gentle') {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes =
    type === 'success'
      ? [523.25, 659.25, 783.99, 1046.5]
      : type === 'star'
        ? [587.33, 880]
        : type === 'gentle'
          ? [392, 349.23]
          : [523.25];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type === 'gentle' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.08);

    gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
    gain.gain.exponentialRampToValueAtTime(type === 'tap' ? 0.06 : 0.12, now + idx * 0.08 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.08);
    osc.stop(now + idx * 0.08 + 0.24);
  });
}

function playWavBase64(base64: string, onEnd?: () => void, onError?: () => void): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      stopAllAudio();
      const audio = new Audio(`data:audio/wav;base64,${base64}`);
      audio.playbackRate = Math.min(1.4, Math.max(0.55, currentPrefs.rate));
      try {
        (audio as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
      } catch {
        // Older Safari fallback
      }
      currentAudioEl = audio;
      audio.onended = () => {
        if (currentAudioEl === audio) currentAudioEl = null;
        onEnd?.();
      };
      audio.onerror = () => {
        if (currentAudioEl === audio) currentAudioEl = null;
        onError?.();
      };
      audio
        .play()
        .then(() => resolve(true))
        .catch(() => {
          if (currentAudioEl === audio) currentAudioEl = null;
          onError?.();
          resolve(false);
        });
    } catch {
      onError?.();
      resolve(false);
    }
  });
}

export function fetchGeminiTTS(
  text: string,
  language: 'tr-TR' | 'en-US' = 'tr-TR',
  style = ULTRA_HD_TR_STYLE
): Promise<string | null> {
  const clean = text.trim();
  if (!clean || clean.length > 600) return Promise.resolve(null);
  const key = `${language}:${clean}`;
  const cached = clientTtsCache.get(key);
  if (cached) return Promise.resolve(cached);

  const pending = inFlightPrefetches.get(key);
  if (pending) return pending;

  const promise = fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: clean, language, style }),
  })
    .then((resp) => (resp.ok ? resp.json() : null))
    .then((data: { audioBase64?: string } | null) => {
      if (data?.audioBase64) {
        if (clientTtsCache.size >= MAX_CLIENT_TTS_CACHE) {
          const first = clientTtsCache.keys().next().value;
          if (first) clientTtsCache.delete(first);
        }
        clientTtsCache.set(key, data.audioBase64);
        return data.audioBase64;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      inFlightPrefetches.delete(key);
    });

  inFlightPrefetches.set(key, promise);
  return promise;
}

export function prefetchGeminiTTS(
  text: string,
  language: 'tr-TR' | 'en-US' = 'tr-TR',
  style = ULTRA_HD_TR_STYLE
) {
  void fetchGeminiTTS(text, language, style);
}

function speakSystemVoice(
  text: string,
  lang: 'tr-TR' | 'en-US' | 'ar-SA',
  rateOverride: number | undefined,
  onEnd?: () => void
) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
      onEnd?.();
      return;
    }
    stopAllAudio();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    // Scale caller's relative rate around the user's chosen global audioPrefs.rate
    const baseRate = currentPrefs.rate;
    const effective =
      rateOverride !== undefined ? (rateOverride / 0.94) * baseRate : baseRate;
    utter.rate = Math.min(1.4, Math.max(0.55, effective));
    utter.pitch = lang === 'tr-TR' ? 1.03 : 1.02;

    const matched = getPreferredVoice(lang);
    if (matched) {
      utter.voice = matched;
    }

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      onEnd?.();
    };

    utter.onend = done;
    utter.onerror = done;
    window.speechSynthesis.speak(utter);
  } catch {
    onEnd?.();
  }
}

export function speakBrowser(
  text: string,
  lang: 'tr-TR' | 'en-US' | 'ar-SA' = 'tr-TR',
  rateOverride?: number,
  onEnd?: () => void
) {
  const clean = text.trim();
  if (!clean) {
    onEnd?.();
    return;
  }
  // If Ultra HD Studio mode is enabled and audio is already cached, play HD WAV instantaneously!
  if (currentPrefs.hdMode && (lang === 'tr-TR' || lang === 'en-US')) {
    const cached = clientTtsCache.get(`${lang}:${clean}`);
    if (cached) {
      void playWavBase64(cached, onEnd, () => speakSystemVoice(clean, lang, rateOverride, onEnd));
      return;
    }
    // Otherwise speak immediately with clearest system voice & cache Ultra HD WAV for next tap
    speakSystemVoice(clean, lang, rateOverride, onEnd);
    if (clean.length <= 260) {
      prefetchGeminiTTS(clean, lang, ULTRA_HD_TR_STYLE);
    }
    return;
  }
  speakSystemVoice(clean, lang, rateOverride, onEnd);
}

export async function speakWithGeminiTTS(
  text: string,
  language: 'tr-TR' | 'en-US' = 'tr-TR',
  style = ULTRA_HD_TR_STYLE,
  onEnd?: () => void,
  onFallback?: () => void,
  waitForHD = false
): Promise<{ usedFallback: boolean; error?: string }> {
  const clean = text.trim();
  if (!clean) {
    onEnd?.();
    return { usedFallback: false };
  }

  const key = `${language}:${clean}`;
  const cachedBase64 = clientTtsCache.get(key);
  if (cachedBase64) {
    const played = await playWavBase64(cachedBase64, onEnd, () => {
      onFallback?.();
      speakSystemVoice(clean, language, undefined, onEnd);
    });
    return { usedFallback: !played };
  }

  if (waitForHD && currentPrefs.hdMode) {
    const fetched = await fetchGeminiTTS(clean, language, style);
    if (fetched) {
      const played = await playWavBase64(fetched, onEnd, () => {
        onFallback?.();
        speakSystemVoice(clean, language, undefined, onEnd);
      });
      return { usedFallback: !played };
    }
    onFallback?.();
    speakSystemVoice(clean, language, undefined, onEnd);
    return { usedFallback: true };
  }

  // Instant-first: speak cleanly now, prefetch Ultra HD studio voice silently
  speakSystemVoice(clean, language, undefined, onEnd);
  if (currentPrefs.hdMode) {
    prefetchGeminiTTS(clean, language, style);
  }
  return { usedFallback: false };
}

export interface SongStep {
  lyric: string;
  turkishHint: string;
  freq: number;
  durationMs: number;
}

export function playSongSequence(
  steps: SongStep[],
  onStep: (idx: number) => void,
  onDone: () => void
) {
  stopAllAudio();
  const ctx = getAudioContext();
  let idx = 0;

  const tick = () => {
    if (idx >= steps.length) {
      onStep(-1);
      onDone();
      return;
    }
    const step = steps[idx];
    onStep(idx);

    if (ctx) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(step.freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + Math.max(0.25, step.durationMs / 1000 - 0.05)
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + Math.max(0.28, step.durationMs / 1000));
    }

    idx += 1;
    activeSongTimer = window.setTimeout(tick, step.durationMs);
  };

  tick();
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        const commaIdx = result.indexOf(',');
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      } else {
        reject(new Error('Ses okunamadı.'));
      }
    };
    reader.onerror = () => reject(new Error('Ses dönüştürme hatası.'));
    reader.readAsDataURL(blob);
  });
}
