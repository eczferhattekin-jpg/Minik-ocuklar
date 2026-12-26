import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type { ChildId, ChildProgress, PronunciationFeedback } from '../types/app';
import {
  CHILD_PROFILES,
  TURKISH_ALPHABET,
} from '../data/curriculum';
import {
  EXPANDED_SYLLABLE_WORDS,
  LETTER_DEEP_DATA,
  TURKISH_PHONICS_MAP,
} from '../data/expandedContent';
import { ENGLISH_PICTURE_CARDS } from '../data/englishCards';
import {
  blobToBase64,
  playChime,
  speakBrowser,
  speakWithGeminiTTS,
  stopAllAudio,
} from '../utils/audio';
import { TracingCanvas } from './TracingCanvas';
import { EnglishPictureGallery } from './EnglishPictureGallery';
import { LetterFluencyPanel } from './LetterFluencyPanel';
import { NumbersDartAndQuiz } from './NumbersDartAndQuiz';
import { AudioSettingsBar } from './AudioSettingsBar';
import { SesAviGame } from './SesAviGame';

export type ReadingTab = 'letters' | 'syllables' | 'pronunciation' | 'numbers' | 'english';
type SoundMode = 'blend' | 'name';
type WordFilter = 'all' | 'easy' | 'mid' | 'plus' | 'long';

interface ReadingAndSoundModuleProps {
  childId: ChildId;
  progress: ChildProgress;
  initialTab?: ReadingTab;
  onRecordActivity: (payload: {
    module: string;
    title: string;
    stars: number;
    turkishLetter?: string;
    englishWord?: string;
    syllableWord?: string;
    isPronunciation?: boolean;
    isQuiz?: boolean;
    wordsCount?: number;
  }) => void;
}

export const ReadingAndSoundModule: React.FC<ReadingAndSoundModuleProps> = ({
  childId,
  progress,
  initialTab = 'syllables',
  onRecordActivity,
}) => {
  const meta = CHILD_PROFILES[childId];
  const [activeTab, setActiveTab] = useState<ReadingTab>(initialTab);
  // Default to TRUE Turkish phonics blending sounds (e.g., L -> "lı", B -> "bı", M -> "mı")
  const [soundMode, setSoundMode] = useState<SoundMode>('blend');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [activeTab]);

  const getSpokenLetter = (letterChar: string): string => {
    const key = letterChar.toLocaleUpperCase('tr-TR');
    const info = TURKISH_PHONICS_MAP[key];
    if (!info) return letterChar.toLocaleLowerCase('tr-TR');
    return soundMode === 'blend' ? info.blendPrompt : info.letterName;
  };

  // --- TAB 1: Turkish Letters (Expanded Deep Lab!) ---
  const [selectedLetterIdx, setSelectedLetterIdx] = useState(childId === 'mihra' ? 14 : 15); // L (lı) for demo or M (mı)!
  const currentLetter = TURKISH_ALPHABET[selectedLetterIdx];
  const currentPhonics = TURKISH_PHONICS_MAP[currentLetter.upper];
  const currentDeep = LETTER_DEEP_DATA[currentLetter.upper] ?? {
    examples: [{ word: currentLetter.exampleWord, syllables: currentLetter.syllables, position: 'başta' as const }],
    practiceSyllables: [],
    distractors: ['Top', 'Kuş'],
  };

  // Ses Avı game state inside each letter
  const [huntStatus, setHuntStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const huntOptions = useMemo(() => {
    const correctWord = currentDeep.examples[0]?.word ?? currentLetter.exampleWord;
    const list = [
      { word: correctWord, isCorrect: true },
      ...currentDeep.distractors.slice(0, 2).map((w) => ({ word: w, isCorrect: false })),
    ];
    // Deterministic shuffle per letter so it doesn't jump on unrelated renders
    return list.sort((a, b) => a.word.localeCompare(b.word, 'tr-TR'));
  }, [currentLetter.upper, currentLetter.exampleWord, currentDeep]);

  useEffect(() => {
    setHuntStatus('idle');
  }, [selectedLetterIdx]);

  const handleSelectLetter = (idx: number) => {
    setSelectedLetterIdx(idx);
    const l = TURKISH_ALPHABET[idx];
    playChime('tap');
    speakBrowser(getSpokenLetter(l.upper), 'tr-TR', 0.85);
  };

  const handleLetterAudio = async () => {
    const soundText = getSpokenLetter(currentLetter.upper);
    const sampleWords = currentDeep.examples.slice(0, 3).map((e) => e.word).join(', ');
    await speakWithGeminiTTS(
      `${soundText}! ${soundMode === 'blend' ? 'Birleştirme sesi' : 'Harf adı'} ${soundText}. Örneğin: ${sampleWords}.`,
      'tr-TR',
      'Warm, clear Turkish elementary school reading teacher demonstrating phonics clearly'
    );
    onRecordActivity({
      module: 'Türkçe Harfler',
      title: `${currentLetter.upper} (${soundText}) harfi çalışıldı`,
      stars: 1,
      turkishLetter: currentLetter.upper,
      wordsCount: 3,
    });
  };

  const handleHuntGuess = (word: string, isCorrect: boolean) => {
    if (isCorrect) {
      setHuntStatus('correct');
      playChime('success');
      speakBrowser(
        `Harikasın ${meta.name}! ${word} kelimesinde ${getSpokenLetter(currentLetter.upper)} sesi var!`,
        'tr-TR',
        0.9
      );
      onRecordActivity({
        module: 'Ses Avı',
        title: `${currentLetter.upper} sesini ${word} içinde buldu`,
        stars: 2,
        turkishLetter: currentLetter.upper,
        isQuiz: true,
      });
    } else {
      setHuntStatus('retry');
      playChime('gentle');
      speakBrowser(`${word} kelimesinde bu ses yok, bir daha dinleyelim.`, 'tr-TR', 0.9);
    }
  };

  // --- TAB 2: Expanded Syllable Blending Workbench (48 words!) ---
  const [wordFilter, setWordFilter] = useState<WordFilter>('all');
  const wordPool = useMemo(() => {
    return EXPANDED_SYLLABLE_WORDS.filter((w) => {
      if (wordFilter === 'easy') return w.letters.length <= 3;
      if (wordFilter === 'mid') return w.letters.length === 4;
      if (wordFilter === 'plus') return w.letters.length >= 5 && w.letters.length <= 6;
      if (wordFilter === 'long') return w.letters.length >= 7;
      return true;
    });
  }, [wordFilter]);

  const [wordIdx, setWordIdx] = useState(0);
  const [slowMode, setSlowMode] = useState(true);
  const [activeSyllableIdx, setActiveSyllableIdx] = useState<number>(-1);
  const [activeLetterIdx, setActiveLetterIdx] = useState<number>(-1);
  const [isBlending, setIsBlending] = useState(false);
  const [blendedOnce, setBlendedOnce] = useState(false);
  const currentWord = wordPool[wordIdx % Math.max(1, wordPool.length)] ?? EXPANDED_SYLLABLE_WORDS[0];
  const blendTimerRef = useRef<number[]>([]);

  const clearBlendTimers = () => {
    blendTimerRef.current.forEach((t) => window.clearTimeout(t));
    blendTimerRef.current = [];
    setIsBlending(false);
    setActiveSyllableIdx(-1);
    setActiveLetterIdx(-1);
  };

  useEffect(() => {
    clearBlendTimers();
    setBlendedOnce(false);
  }, [wordIdx, wordFilter]);

  const handlePlayLetterByLetter = () => {
    clearBlendTimers();
    setIsBlending(true);
    const stepMs = slowMode ? 880 : 600;

    currentWord.letters.forEach((ch, idx) => {
      const t = window.setTimeout(() => {
        setActiveLetterIdx(idx);
        speakBrowser(getSpokenLetter(ch), 'tr-TR', slowMode ? 0.8 : 0.95);
      }, idx * stepMs);
      blendTimerRef.current.push(t);
    });

    const endT = window.setTimeout(() => {
      setActiveLetterIdx(-1);
      speakBrowser(currentWord.word.toLocaleLowerCase('tr-TR'), 'tr-TR', slowMode ? 0.82 : 0.96);
      setIsBlending(false);
    }, currentWord.letters.length * stepMs + 360);
    blendTimerRef.current.push(endT);
  };

  const handlePlaySyllableBlend = () => {
    clearBlendTimers();
    setIsBlending(true);
    const stepMs = slowMode ? 1000 : 680;

    currentWord.syllables.forEach((syl, idx) => {
      const t = window.setTimeout(() => {
        setActiveSyllableIdx(idx);
        speakBrowser(syl.toLocaleLowerCase('tr-TR'), 'tr-TR', slowMode ? 0.8 : 0.95);
      }, idx * stepMs);
      blendTimerRef.current.push(t);
    });

    const finishT = window.setTimeout(() => {
      setActiveSyllableIdx(-1);
      speakBrowser(currentWord.word.toLocaleLowerCase('tr-TR'), 'tr-TR', slowMode ? 0.82 : 0.96);
      playChime('success');
      setIsBlending(false);
      if (!blendedOnce) {
        setBlendedOnce(true);
        onRecordActivity({
          module: 'Hece Birleştirme',
          title: `${currentWord.word} kelimesi okundu`,
          stars: 2,
          syllableWord: currentWord.word,
          wordsCount: 1,
        });
      }
    }, currentWord.syllables.length * stepMs + 380);
    blendTimerRef.current.push(finishT);
  };

  // --- TAB 3: Pronunciation Assistant (Gemini Transcribe + Helium Feedback) ---
  const [pronLang, setPronLang] = useState<'tr' | 'en'>('tr');
  const [pronIdx, setPronIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [pronError, setPronError] = useState<string | null>(null);
  const [pronResult, setPronResult] = useState<PronunciationFeedback | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const pronPool =
    pronLang === 'tr'
      ? EXPANDED_SYLLABLE_WORDS.map((w) => ({
          word: w.word,
          displaySyllables: w.syllables.join(' · '),
          syllables: w.syllables,
          hint: w.meaningHint,
        }))
      : ENGLISH_PICTURE_CARDS.map((c) => ({
          word: c.word,
          displaySyllables: c.pronunciation,
          syllables: [c.word],
          hint: `Türkçesi: ${c.turkish}`,
        }));
  const currentPronTarget = pronPool[pronIdx % pronPool.length];

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, []);

  const handleStartRecording = async () => {
    setPronError(null);
    setPronResult(null);
    stopAllAudio();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setPronError('Bu tarayıcıda mikrofon kaydı desteklenmiyor.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stopStream();
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 200) {
          setPronError('Ses kaydı çok kısa oldu. Tekrar deneyip kelimeyi sesli söyle.');
          return;
        }
        setIsChecking(true);
        try {
          const audioBase64 = await blobToBase64(blob);
          const resp = await fetch('/api/pronunciation-check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              targetWord: currentPronTarget.word,
              syllables: currentPronTarget.syllables,
              audioBase64,
              mimeType: blob.type || 'audio/webm',
              childName: meta.name,
              childAge: meta.age,
              language: pronLang,
            }),
          });
          const data = (await resp.json()) as PronunciationFeedback & { error?: string };
          if (!resp.ok) {
            setPronError(data.error || 'Telaffuz kontrolü şu an yapılamadı.');
            return;
          }
          setPronResult(data);
          playChime(data.matchLevel === 'harika' ? 'success' : 'star');
          speakBrowser(`${data.title} ${data.encouragement}`, 'tr-TR', 0.92);
          onRecordActivity({
            module: 'Telaffuz Kontrolü',
            title: `${currentPronTarget.word} telaffuz denemesi`,
            stars: Math.max(1, Math.min(3, data.starsEarned || 1)),
            isPronunciation: true,
            wordsCount: 1,
          });
        } catch {
          setPronError('Bağlantı sırasında bir sorun oluştu. Lütfen tekrar dene.');
        } finally {
          setIsChecking(false);
        }
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      window.setTimeout(() => {
        if (recorderRef.current && recorderRef.current.state === 'recording') {
          recorderRef.current.stop();
          setIsRecording(false);
        }
      }, 6000);
    } catch {
      setPronError('Mikrofon izni verilmedi. Tarayıcıdan mikrofona izin verip tekrar deneyebilirsin.');
    }
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  // --- TAB 4: Numbers & Counting Game ---
  const maxNum = childId === 'mihra' ? 10 : 20;
  const [selectedNumber, setSelectedNumber] = useState(1);
  const [countChallenge, setCountChallenge] = useState(() => Math.floor(Math.random() * (childId === 'mihra' ? 5 : 9)) + 2);
  const [countStatus, setCountStatus] = useState<'idle' | 'correct' | 'retry'>('idle');

  const handleCountGuess = (guess: number) => {
    if (guess === countChallenge) {
      setCountStatus('correct');
      playChime('success');
      speakBrowser(`Doğru bildin ${meta.name}! Burada tam ${countChallenge} tane nokta var.`, 'tr-TR', 0.92);
      onRecordActivity({
        module: 'Sayı Saymaca',
        title: `${countChallenge} sayısını doğru buldu`,
        stars: 2,
        isQuiz: true,
      });
    } else {
      setCountStatus('retry');
      playChime('gentle');
      speakBrowser('Tekrar sayalım mı?', 'tr-TR', 0.92);
    }
  };

  const handleNewCount = () => {
    setCountStatus('idle');
    setCountChallenge(Math.floor(Math.random() * (childId === 'mihra' ? 6 : 10)) + 2);
  };

  const tabs: { id: ReadingTab; label: string }[] = [
    { id: 'letters', label: 'Harfler & Ses Avı' },
    { id: 'syllables', label: `Hece (${EXPANDED_SYLLABLE_WORDS.length})` },
    { id: 'pronunciation', label: 'Telaffuz' },
    { id: 'numbers', label: 'Sayılar' },
    { id: 'english', label: `İngilizce (${ENGLISH_PICTURE_CARDS.length})` },
  ];

  return (
    <div className="space-y-8">
      {/* Header + Segmented Navigation */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <p className="text-xs font-medium text-[#5B615E] tabular-nums">
            {meta.name} · {EXPANDED_SYLLABLE_WORDS.length} hece kelimesi · {ENGLISH_PICTURE_CARDS.length} İngilizce kart · Birleştirme sesli eğitim
          </p>
          <h1 className="font-display font-bold text-3xl text-[#1F2421] mt-1">
            Okuma, Hece &amp; Ses Atölyesi
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE9] rounded-xl border border-[#E5E1D8]">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                activeTab === tab.id
                  ? 'bg-white text-[#1F2421] shadow-xs'
                  : 'text-[#5B615E] hover:text-[#1F2421]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Persistent Speed & Ultra HD Studio Voice Settings Bar */}
      <AudioSettingsBar
        compact
        sampleText={
          activeTab === 'letters'
            ? `${currentPhonics?.blendSound ?? currentLetter.upper}. ${currentDeep.examples.slice(0, 2).map((e) => e.word).join(', ')}.`
            : 'Merhaba! Haydi birlikte net ve anlaşılır okuyalım.'
        }
      />

      {/* 1. HECE HECE BİRLEŞTİRME (48 words + true blending sounds!) */}
      {activeTab === 'syllables' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-9 space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#5B615E]">
                  İnteraktif Hece Birleştirme Aracı
                </p>
                <p className="text-sm text-[#5B615E] mt-0.5">{currentWord.meaningHint}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundMode((m) => (m === 'blend' ? 'name' : 'blend'))}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E5E1D8] bg-[#EDF7F5] text-[#0F766E] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Ses: {soundMode === 'blend' ? 'Birleştirme (lı, mı, bı)' : 'Harf Adı (Le, Me, Be)'}
                </button>
                <button
                  type="button"
                  onClick={() => setSlowMode((s) => !s)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E5E1D8] bg-[#FAF9F6] text-[#1F2421] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Hız: {slowMode ? 'Yavaş' : 'Normal'}
                </button>
              </div>
            </div>

            {/* Big target word display */}
            <div className="text-center py-6 px-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8]">
              <p className="font-display font-bold text-[clamp(2.3rem,6vw,4.3rem)] tracking-wider text-[#1F2421]">
                {currentWord.word}
              </p>
              <p className="text-xs font-medium text-[#5B615E] mt-1 tabular-nums">
                {currentWord.letters.length} harf · {currentWord.syllables.length} hece
              </p>
            </div>

            {/* Letter-by-letter tiles showing TRUE blending sound label underneath */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#5B615E]">
                  1. Harfe dokun ({soundMode === 'blend' ? 'lı, mı, bı birleştirme sesi' : 'harf adı'})
                </span>
                <button
                  type="button"
                  onClick={handlePlayLetterByLetter}
                  disabled={isBlending}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0369A1] hover:underline disabled:opacity-50 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Sırayla Harf Seslerini Oku
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 py-2">
                {currentWord.letters.map((letter, idx) => {
                  const active = activeLetterIdx === idx;
                  const phonicLabel = getSpokenLetter(letter);
                  return (
                    <button
                      key={`${letter}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveLetterIdx(idx);
                        speakBrowser(phonicLabel, 'tr-TR', 0.8);
                        window.setTimeout(() => setActiveLetterIdx(-1), 520);
                      }}
                      className="min-w-[54px] h-[76px] px-2 rounded-2xl border flex flex-col items-center justify-center transition-transform cursor-pointer"
                      style={{
                        backgroundColor: active ? meta.themeColor : '#FFFFFF',
                        borderColor: active ? meta.themeColor : '#E5E1D8',
                        color: active ? '#FFFFFF' : '#1F2421',
                        transform: active ? 'translateY(-4px) scale(1.06)' : 'none',
                      }}
                    >
                      <span className="font-display font-bold text-2xl md:text-3xl leading-none">
                        {letter}
                      </span>
                      <span className="text-[11px] font-medium opacity-75 mt-1 leading-none">
                        {phonicLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Syllable-by-syllable blend row */}
            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-[#5B615E] block">
                2. Hece hece birleştir
              </span>
              <div className="flex flex-wrap items-center justify-center gap-3 py-2">
                {currentWord.syllables.map((syl, idx) => {
                  const active = activeSyllableIdx === idx;
                  return (
                    <React.Fragment key={`${syl}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSyllableIdx(idx);
                          speakBrowser(syl.toLocaleLowerCase('tr-TR'), 'tr-TR', slowMode ? 0.78 : 0.94);
                          window.setTimeout(() => setActiveSyllableIdx(-1), 650);
                        }}
                        className="min-w-[82px] px-5 py-4 rounded-2xl border font-display font-bold text-2xl md:text-3xl transition-transform cursor-pointer"
                        style={{
                          backgroundColor: active ? '#B45309' : meta.softBg,
                          borderColor: active ? '#B45309' : meta.borderColor,
                          color: active ? '#FFFFFF' : '#1F2421',
                          transform: active ? 'scale(1.08)' : 'none',
                        }}
                      >
                        {syl}
                      </button>
                      {idx < currentWord.syllables.length - 1 && (
                        <span className="text-xl font-bold text-[#5B615E]" aria-hidden="true">
                          +
                        </span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Primary blend actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handlePlaySyllableBlend}
                disabled={isBlending}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white rounded-xl transition-opacity hover:opacity-92 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0 min-h-[46px]"
                style={{ backgroundColor: meta.themeColor }}
              >
                <Play className="w-4 h-4" />
                Hece Hece Birleştir ve Oku
              </button>
              <button
                type="button"
                onClick={() =>
                  speakWithGeminiTTS(
                    `${currentWord.syllables.join(' ... ')}. Birlikte okuyalım: ${currentWord.word}!`,
                    'tr-TR'
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] cursor-pointer whitespace-nowrap shrink-0 min-h-[46px]"
              >
                <Volume2 className="w-4 h-4 text-[#0369A1]" />
                Hemen Dinle
              </button>
            </div>
          </div>

          {/* Expanded Word Picker Sidebar */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E5E1D8] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#1F2421]">
                Kelime Haznesi ({wordPool.length})
              </h2>
              <span className="text-xs text-[#5B615E] tabular-nums">
                {progress.completedSyllableWords.length} okundu
              </span>
            </div>

            <div className="flex flex-wrap gap-1 p-1 bg-[#F2EFE9] rounded-xl border border-[#E5E1D8]">
              {[
                { id: 'all' as WordFilter, label: 'Tümü' },
                { id: 'easy' as WordFilter, label: '2–3' },
                { id: 'mid' as WordFilter, label: '4' },
                { id: 'plus' as WordFilter, label: '5–6' },
                { id: 'long' as WordFilter, label: '7+' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setWordFilter(f.id);
                    setWordIdx(0);
                  }}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                    wordFilter === f.id ? 'bg-white text-[#1F2421]' : 'text-[#5B615E]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-[460px] overflow-y-auto pr-1 soft-scroll">
              {wordPool.map((item, idx) => {
                const selected = item.id === currentWord.id;
                const done = progress.completedSyllableWords.includes(item.word);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setWordIdx(idx)}
                    className="px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer"
                    style={{
                      backgroundColor: selected ? meta.softBg : '#FAF9F6',
                      borderColor: selected ? meta.themeColor : '#E5E1D8',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display font-semibold text-xs text-[#1F2421] truncate">
                        {item.word}
                      </span>
                      {done && <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />}
                    </div>
                    <span className="text-[11px] text-[#5B615E] block mt-0.5 truncate">
                      {item.syllables.join('-')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. PRONUNCIATION CHECK & READING ASSISTANT */}
      {activeTab === 'pronunciation' && (
        <div className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#5B615E]">
                    Sesli Kelime Okuma Asistanı · Mikrofon Destekli
                  </p>
                  <h2 className="font-display font-bold text-2xl text-[#1F2421] mt-1">
                    Kelimeyi Dinle ve Mikrofona Oku
                  </h2>
                </div>
                <div className="flex items-center gap-1 p-1 bg-[#F2EFE9] rounded-lg border border-[#E5E1D8]">
                  <button
                    type="button"
                    onClick={() => {
                      setPronLang('tr');
                      setPronIdx(0);
                      setPronResult(null);
                      setPronError(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      pronLang === 'tr' ? 'bg-white text-[#1F2421]' : 'text-[#5B615E]'
                    }`}
                  >
                    Türkçe
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPronLang('en');
                      setPronIdx(0);
                      setPronResult(null);
                      setPronError(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      pronLang === 'en' ? 'bg-white text-[#1F2421]' : 'text-[#5B615E]'
                    }`}
                  >
                    İngilizce
                  </button>
                </div>
              </div>

              <div className="py-10 px-6 rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] text-center space-y-3">
                <p className="text-xs font-medium text-[#5B615E]">Hedef Kelime</p>
                <p className="font-display font-bold text-[clamp(2.4rem,6vw,4.2rem)] text-[#1F2421]">
                  {currentPronTarget.word}
                </p>
                <p className="text-base font-semibold" style={{ color: meta.themeColor }}>
                  {currentPronTarget.displaySyllables}
                </p>
                <p className="text-xs text-[#5B615E]">{currentPronTarget.hint}</p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    speakWithGeminiTTS(
                      currentPronTarget.word,
                      pronLang === 'en' ? 'en-US' : 'tr-TR',
                      'Very clear, slow, friendly pronunciation teacher for a 4 year old'
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0369A1] bg-[#EEF7FC] rounded-xl hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0 min-h-[46px]"
                >
                  <Volume2 className="w-4 h-4" />
                  Önce Dinle
                </button>

                {!isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    disabled={isChecking}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white rounded-xl hover:opacity-92 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0 min-h-[46px]"
                    style={{ backgroundColor: meta.themeColor }}
                  >
                    <Mic className="w-4 h-4" />
                    {isChecking ? 'Değerlendiriliyor...' : 'Mikrofona Oku'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1F2421] rounded-xl cursor-pointer whitespace-nowrap shrink-0 min-h-[46px]"
                  >
                    <Square className="w-4 h-4" />
                    Kaydı Bitir ve Kontrol Et
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setPronIdx((prev) => (prev + 1) % pronPool.length);
                    setPronResult(null);
                    setPronError(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[#1F2421] bg-white border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] cursor-pointer whitespace-nowrap shrink-0 min-h-[46px]"
                >
                  <RotateCcw className="w-4 h-4" />
                  Başka Kelime
                </button>
              </div>

              {isRecording && (
                <p className="text-center text-sm font-medium text-[#C94C5F]">
                  Seni dinliyorum {meta.name}! “{currentPronTarget.word}” kelimesini netçe söyleyip Kaydı Bitir’e dokun.
                </p>
              )}

              {pronError && (
                <div className="p-4 rounded-2xl bg-[#FDF0F2] border border-[#F2CDD3] text-sm text-[#C94C5F]">
                  {pronError}
                </div>
              )}

              {pronResult && (
                <div
                  className="p-5 rounded-2xl border space-y-2"
                  style={{
                    backgroundColor: pronResult.matchLevel === 'harika' ? '#EDF7F5' : '#FEF6E4',
                    borderColor: pronResult.matchLevel === 'harika' ? '#B8DED8' : '#F3D9A4',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-lg text-[#1F2421]">
                      {pronResult.title}
                    </h3>
                    <span className="text-xs font-semibold text-[#B45309] tabular-nums">
                      +{pronResult.starsEarned || 1} yıldız
                    </span>
                  </div>
                  <p className="text-sm text-[#1F2421]">{pronResult.encouragement}</p>
                  <p className="text-xs text-[#5B615E]">
                    Duyulan: <strong>{pronResult.heardText || '(ses çok kısık)'}</strong> · İpucu:{' '}
                    {pronResult.syllableTip}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-[#FAF9F6] rounded-2xl border border-[#E5E1D8] p-5 space-y-4">
              <h3 className="font-display font-bold text-lg text-[#1F2421]">
                Kelime Seç ({pronPool.length})
              </h3>
              <div className="grid grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1 soft-scroll">
                {pronPool.map((item, idx) => (
                  <button
                    key={item.word}
                    type="button"
                    onClick={() => {
                      setPronIdx(idx);
                      setPronResult(null);
                      setPronError(null);
                    }}
                    className={`px-3 py-2 text-left rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      idx === pronIdx % pronPool.length
                        ? 'bg-white border-[#1F2421] text-[#1F2421]'
                        : 'bg-white/60 border-[#E5E1D8] text-[#5B615E] hover:bg-white'
                    }`}
                  >
                    <span className="block text-sm text-[#1F2421] truncate">{item.word}</span>
                    <span className="block font-normal mt-0.5 truncate">{item.displaySyllables}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. TURKISH ALPHABET DEEP LAB (PHONICS "lı", 6 EXAMPLES, SYLLABLE BRIDGE, SES AVI & TRACING!) */}
      {activeTab === 'letters' && (
        <div className="space-y-6">
          {/* Top Alphabet Selector */}
          <div className="bg-white rounded-3xl border border-[#E5E1D8] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[#5B615E] tabular-nums">
                  29 Harf · {progress.learnedTurkishLetters.length} keşfedildi
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSoundMode((m) => (m === 'blend' ? 'name' : 'blend'))}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-[#B8DED8] bg-[#EDF7F5] text-[#0F766E] cursor-pointer whitespace-nowrap shrink-0"
              >
                Harf Sesi: {soundMode === 'blend' ? 'Birleştirme Sesi (L → lı)' : 'Harf Adı (L → Le)'}
              </button>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-10 lg:grid-cols-[repeat(15,minmax(0,1fr))] gap-2">
              {TURKISH_ALPHABET.map((l, idx) => {
                const selected = idx === selectedLetterIdx;
                const learned = progress.learnedTurkishLetters.includes(l.upper);
                return (
                  <button
                    key={l.upper}
                    type="button"
                    onClick={() => handleSelectLetter(idx)}
                    className="h-12 rounded-xl border font-display font-bold text-base flex items-center justify-center transition-colors cursor-pointer"
                    style={{
                      backgroundColor: selected ? meta.themeColor : learned ? meta.softBg : '#FAF9F6',
                      borderColor: selected ? meta.themeColor : learned ? meta.borderColor : '#E5E1D8',
                      color: selected ? '#FFFFFF' : '#1F2421',
                    }}
                  >
                    {l.upper}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Letter Stage + Tracing */}
          <div className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-end gap-4">
                <span
                  className="font-display font-bold text-7xl md:text-8xl leading-none"
                  style={{ color: meta.themeColor }}
                >
                  {currentLetter.upper}
                </span>
                <span className="font-display font-semibold text-5xl text-[#5B615E] leading-none">
                  {currentLetter.lower}
                </span>
                <div className="pb-1">
                  <p className="text-xs text-[#5B615E]">
                    {soundMode === 'blend' ? 'Birleştirme Sesi' : 'Harf Adı'}
                  </p>
                  <p className="font-display font-bold text-2xl text-[#1F2421]">
                    “{currentPhonics ? (soundMode === 'blend' ? currentPhonics.blendSound : currentPhonics.letterName) : currentLetter.phonetic}”
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#5B615E] leading-relaxed">
                {currentLetter.tip}{' '}
                {currentPhonics && !currentPhonics.isVowel && (
                  <strong className="text-[#1F2421]">
                    Okuma birleştirmesinde “{currentPhonics.letterName}” yerine kısa “{currentPhonics.blendSound}” sesi kullanılır.
                  </strong>
                )}
              </p>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleLetterAudio}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-92 cursor-pointer min-h-[44px]"
                  style={{ backgroundColor: meta.themeColor }}
                >
                  <Volume2 className="w-4 h-4" />
                  Sesini Dinle ({currentPhonics?.blendSound ?? currentLetter.phonetic})
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakBrowser(
                      currentDeep.examples.map((e) => e.word).join('. '),
                      'tr-TR',
                      0.88
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] cursor-pointer min-h-[44px]"
                >
                  Tüm Örnekleri Oku
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <TracingCanvas
                glyph={`${currentLetter.upper} ${currentLetter.lower}`}
                accentColor={meta.themeColor}
                label={`“${currentLetter.upper} ${currentLetter.lower}” harfini çizerek yaz`}
                onComplete={() =>
                  onRecordActivity({
                    module: 'Harf Yazma',
                    title: `${currentLetter.upper} harfi çizildi`,
                    stars: 2,
                    turkishLetter: currentLetter.upper,
                  })
                }
              />
            </div>
          </div>

          {/* 2 Rich Per-Letter Activities: 6 Word Examples + Syllable Bridge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 6 Examples (Başta / Ortada / Sonda) */}
            <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E5E1D8] p-6 space-y-4">
              <div>
                <h2 className="font-display font-bold text-lg text-[#1F2421]">
                  “{currentLetter.upper}” Sesi Kelime Örnekleri
                </h2>
                <p className="text-xs text-[#5B615E]">
                  Her kelimeye dokunup sesli dinle.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {currentDeep.examples.map((ex) => (
                  <button
                    key={ex.word}
                    type="button"
                    onClick={() => {
                      speakBrowser(`${ex.word}. ${ex.syllables}`, 'tr-TR', 0.88);
                      onRecordActivity({
                        module: 'Kelime Haznesi',
                        title: `${ex.word} kelimesi dinlendi`,
                        stars: 1,
                        turkishLetter: currentLetter.upper,
                        wordsCount: 1,
                      });
                    }}
                    className="p-3 rounded-2xl border border-[#E5E1D8] bg-[#FAF9F6] hover:bg-[#F2EFE9] text-left cursor-pointer space-y-0.5"
                  >
                    <p className="font-display font-bold text-base text-[#1F2421]">{ex.word}</p>
                    <p className="text-[11px] text-[#5B615E]">
                      {ex.syllables} · {ex.position}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Syllable Bridge for this exact letter */}
            <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E5E1D8] p-6 space-y-4">
              <div>
                <h2 className="font-display font-bold text-lg text-[#1F2421]">
                  Hece Birleştirme Alıştırması
                </h2>
                <p className="text-xs text-[#5B615E]">
                  “{currentPhonics?.blendSound ?? currentLetter.upper}” sesiyle hece kur!
                </p>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {currentDeep.practiceSyllables.map((syl) => (
                  <button
                    key={syl}
                    type="button"
                    onClick={() => {
                      playChime('tap');
                      speakBrowser(syl.toLocaleLowerCase('tr-TR'), 'tr-TR');
                    }}
                    className="h-14 rounded-xl border font-display font-bold text-lg transition-transform active:scale-95 cursor-pointer"
                    style={{
                      backgroundColor: meta.softBg,
                      borderColor: meta.borderColor,
                      color: '#1F2421',
                    }}
                  >
                    {syl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Full 20-Question Ses Avı Game */}
          <SesAviGame
            letter={currentLetter.upper}
            blendSound={currentPhonics?.blendSound ?? currentLetter.phonetic}
            childName={meta.name}
            themeColor={meta.themeColor}
            softBg={meta.softBg}
            borderColor={meta.borderColor}
            onRecordAnswer={(word, isFinished20) =>
              onRecordActivity({
                module: 'Ses Avı (20 Çalışma)',
                title: isFinished20
                  ? `${currentLetter.upper} harfi 20/20 Ses Avı tamamlandı`
                  : `${currentLetter.upper} sesini ${word} içinde buldu`,
                stars: isFinished20 ? 5 : 1,
                turkishLetter: currentLetter.upper,
                isQuiz: true,
              })
            }
          />

          {/* Fast-Reading Pyramids & Boxed Reading Cards for EVERY letter (+ full A-N-E-T-İ-L & "l" packs) */}
          <LetterFluencyPanel
            letter={currentLetter.upper}
            childName={meta.name}
            themeColor={meta.themeColor}
            softBg={meta.softBg}
            borderColor={meta.borderColor}
            onComplete={(title) =>
              onRecordActivity({
                module: 'Hızlı Okuma',
                title,
                stars: 2,
                turkishLetter: currentLetter.upper,
                wordsCount: 4,
              })
            }
          />
        </div>
      )}

      {/* 4. 1-20 NUMBERS WRITING, READING, DARTBOARD & QUIZ */}
      {activeTab === 'numbers' && (
        <NumbersDartAndQuiz
          childName={meta.name}
          themeColor={meta.themeColor}
          onRecordActivity={onRecordActivity}
        />
      )}

      {activeTab === 'english' && (
        <EnglishPictureGallery
          childId={childId}
          progress={progress}
          onRecordActivity={onRecordActivity}
        />
      )}
    </div>
  );
};
