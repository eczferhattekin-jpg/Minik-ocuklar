import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Volume2 } from 'lucide-react';
import type { ChildId, ChildProgress } from '../types/app';
import {
  CHILD_PROFILES,
  ELIFBA_JOINED_WORDS,
  ELIFBA_LETTERS,
  ILLUSTRATION_ASSETS,
} from '../data/curriculum';
import { playChime, speakBrowser, speakWithGeminiTTS, stopAllAudio } from '../utils/audio';
import { TracingCanvas } from './TracingCanvas';

type ElifbaTab = 'explore' | 'joined' | 'quiz' | 'memory';
type HarekeMode = 'plain' | 'fetha' | 'kesra' | 'damme';

interface ElifbaModuleProps {
  childId: ChildId;
  progress: ChildProgress;
  onRecordActivity: (payload: {
    module: string;
    title: string;
    stars: number;
    elifbaLetter?: string;
    isQuiz?: boolean;
  }) => void;
}

interface MemoryCard {
  uid: string;
  letterId: string;
  arabic: string;
  name: string;
  flipped: boolean;
  matched: boolean;
}

function buildMemoryDeck(): MemoryCard[] {
  const pool = [...ELIFBA_LETTERS].sort(() => Math.random() - 0.5).slice(0, 4);
  const pairs: MemoryCard[] = [];
  pool.forEach((l) => {
    pairs.push({ uid: `${l.id}-a`, letterId: l.id, arabic: l.arabic, name: l.name, flipped: false, matched: false });
    pairs.push({ uid: `${l.id}-b`, letterId: l.id, arabic: l.arabic, name: l.name, flipped: false, matched: false });
  });
  return pairs.sort(() => Math.random() - 0.5);
}

export const ElifbaModule: React.FC<ElifbaModuleProps> = ({
  childId,
  progress,
  onRecordActivity,
}) => {
  const meta = CHILD_PROFILES[childId];
  const [tab, setTab] = useState<ElifbaTab>('explore');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [hareke, setHareke] = useState<HarekeMode>('plain');

  const letter = ELIFBA_LETTERS[selectedIdx];

  useEffect(() => {
    return () => stopAllAudio();
  }, [tab]);

  const currentGlyph =
    hareke === 'fetha'
      ? letter.fetha
      : hareke === 'kesra'
        ? letter.kesra
        : hareke === 'damme'
          ? letter.damme
          : letter.arabic;

  const currentRead =
    hareke === 'fetha'
      ? `Üstün: ${letter.fethaRead}`
      : hareke === 'kesra'
        ? `Esre: ${letter.kesraRead}`
        : hareke === 'damme'
          ? `Ötre: ${letter.dammeRead}`
          : `${letter.name} (${letter.latin})`;

  const speakLetter = async (mode: HarekeMode = hareke) => {
    const label =
      mode === 'fetha'
        ? `${letter.name} üstün: ${letter.fethaRead}`
        : mode === 'kesra'
          ? `${letter.name} esre: ${letter.kesraRead}`
          : mode === 'damme'
            ? `${letter.name} ötre: ${letter.dammeRead}`
            : `${letter.name} harfi.`;
    playChime('tap');
    await speakWithGeminiTTS(label, 'tr-TR', 'Calm, warm, respectful Elifba teacher for young children');
    onRecordActivity({
      module: 'Elifba',
      title: `${letter.name} harfi öğrenildi`,
      stars: 1,
      elifbaLetter: letter.id,
    });
  };

  // --- Audio Quiz Game ---
  const [quizTargetIdx, setQuizTargetIdx] = useState(0);
  const [quizOptions, setQuizOptions] = useState<number[]>([0, 1, 2, 3]);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');

  const setupNewQuiz = () => {
    const target = Math.floor(Math.random() * Math.min(ELIFBA_LETTERS.length, childId === 'mihra' ? 12 : 28));
    const opts = new Set<number>([target]);
    while (opts.size < 4) {
      opts.add(Math.floor(Math.random() * Math.min(ELIFBA_LETTERS.length, childId === 'mihra' ? 12 : 28)));
    }
    setQuizTargetIdx(target);
    setQuizOptions(Array.from(opts).sort(() => Math.random() - 0.5));
    setQuizFeedback('idle');
    const tLetter = ELIFBA_LETTERS[target];
    speakBrowser(`${tLetter.name} harfini bulabilir misin?`, 'tr-TR', 0.9);
  };

  const handleQuizAnswer = (pickedIdx: number) => {
    const target = ELIFBA_LETTERS[quizTargetIdx];
    if (pickedIdx === quizTargetIdx) {
      setQuizFeedback('correct');
      playChime('success');
      speakBrowser(`Maşallah ${meta.name}! Doğru bildin, bu ${target.name} harfi!`, 'tr-TR', 0.92);
      onRecordActivity({
        module: 'Elifba Oyunu',
        title: `${target.name} harfini sesten buldu`,
        stars: 2,
        elifbaLetter: target.id,
        isQuiz: true,
      });
    } else {
      setQuizFeedback('retry');
      playChime('gentle');
      speakBrowser('Tekrar dinleyip deneyelim!', 'tr-TR', 0.92);
    }
  };

  // --- Memory Matching Game ---
  const [deck, setDeck] = useState<MemoryCard[]>(() => buildMemoryDeck());
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [memoryWon, setMemoryWon] = useState(false);

  const handleCardClick = (uid: string) => {
    if (flippedUids.length === 2) return;
    const clicked = deck.find((c) => c.uid === uid);
    if (!clicked || clicked.flipped || clicked.matched) return;

    playChime('tap');
    speakBrowser(clicked.name, 'tr-TR', 0.9);

    const updated = deck.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextFlipped = [...flippedUids, uid];
    setDeck(updated);
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstUid, secondUid] = nextFlipped;
      const first = updated.find((c) => c.uid === firstUid);
      const second = updated.find((c) => c.uid === secondUid);
      if (first && second && first.letterId === second.letterId) {
        window.setTimeout(() => {
          setDeck((prev) => {
            const matchedDeck = prev.map((c) =>
              c.letterId === first.letterId ? { ...c, matched: true } : c
            );
            if (matchedDeck.every((c) => c.matched)) {
              setMemoryWon(true);
              playChime('success');
              onRecordActivity({
                module: 'Elifba Hafıza',
                title: 'Harf eşleştirme oyununu tamamladı',
                stars: 3,
                isQuiz: true,
              });
            }
            return matchedDeck;
          });
          setFlippedUids([]);
        }, 420);
      } else {
        window.setTimeout(() => {
          setDeck((prev) =>
            prev.map((c) =>
              c.uid === firstUid || c.uid === secondUid ? { ...c, flipped: false } : c
            )
          );
          setFlippedUids([]);
        }, 850);
      }
    }
  };

  const resetMemory = () => {
    setDeck(buildMemoryDeck());
    setFlippedUids([]);
    setMoves(0);
    setMemoryWon(false);
  };

  return (
    <div className="space-y-8">
      {/* Serene Elifba Banner */}
      <section className="bg-white rounded-3xl border border-[#E5E1D8] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-7 md:p-9 flex flex-col justify-center gap-4">
          <p className="text-xs font-medium text-[#5B615E] tabular-nums">
            Kur’an Harfleri · {progress.learnedElifbaLetters.length} / 28 harf keşfedildi
          </p>
          <h1 className="font-display font-bold text-3xl text-[#1F2421]">
            Elifba Öğrenme Bahçesi
          </h1>
          <p className="text-sm leading-relaxed text-[#5B615E] max-w-[56ch]">
            {meta.name} için özel hazırlanan bu bölümde 28 Kur’an harfini sesli dinleyebilir, Üstün–Esre–Ötre harekelerini deneyebilir, harflerin üzerinden çizip oyunlarla pekiştirebilirsin.
          </p>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE9] rounded-xl border border-[#E5E1D8] w-fit">
            {[
              { id: 'explore' as ElifbaTab, label: 'Harfleri Keşfet' },
              { id: 'joined' as ElifbaTab, label: 'Birleşik Okuma' },
              { id: 'quiz' as ElifbaTab, label: 'Dinle & Bul' },
              { id: 'memory' as ElifbaTab, label: 'Hafıza Oyunu' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  if (item.id === 'quiz') setupNewQuiz();
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === item.id ? 'bg-white text-[#1F2421] shadow-xs' : 'text-[#5B615E]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 bg-[#F2EFE9] min-h-[200px]">
          <img
            src={ILLUSTRATION_ASSETS.elifbaCrescent}
            alt="Ahşap rahle ve hilal feneri suluboya illüstrasyon"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* TAB 1: EXPLORE 28 LETTERS + HAREKE + TRACING */}
      {tab === 'explore' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#E5E1D8] p-7 md:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="p-6 rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] text-center space-y-2">
                <p
                  dir="rtl"
                  className="font-arabic text-[110px] leading-none text-[#1F2421] py-2"
                >
                  {currentGlyph}
                </p>
                <p className="font-display font-bold text-2xl" style={{ color: meta.themeColor }}>
                  {currentRead}
                </p>
                <p className="text-xs text-[#5B615E]">
                  Özellik: {letter.soundType === 'kalin' ? 'Kalın okunur' : letter.soundType === 'peltek' ? 'Peltek okunur' : 'İnce okunur'}
                </p>
              </div>

              <p className="text-sm text-[#5B615E] leading-relaxed">{letter.tip}</p>

              {/* Hareke selector */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#5B615E] block">
                  Hareke seçip okunuşunu dinle
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'plain' as HarekeMode, label: 'Yalın', read: letter.name },
                    { id: 'fetha' as HarekeMode, label: 'Üstün', read: letter.fethaRead },
                    { id: 'kesra' as HarekeMode, label: 'Esre', read: letter.kesraRead },
                    { id: 'damme' as HarekeMode, label: 'Ötre', read: letter.dammeRead },
                  ].map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => {
                        setHareke(h.id);
                        speakLetter(h.id);
                      }}
                      className="px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer"
                      style={{
                        backgroundColor: hareke === h.id ? meta.themeColor : '#FAF9F6',
                        borderColor: hareke === h.id ? meta.themeColor : '#E5E1D8',
                        color: hareke === h.id ? '#FFFFFF' : '#1F2421',
                      }}
                    >
                      <span className="block">{h.label}</span>
                      <span className="block text-[11px] opacity-80 mt-0.5">{h.read}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakLetter(hareke)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-92 cursor-pointer whitespace-nowrap shrink-0"
                style={{ backgroundColor: meta.themeColor }}
              >
                <Volume2 className="w-4 h-4" />
                Harfi Sesli Dinle
              </button>
            </div>

            <div className="lg:col-span-7">
              <TracingCanvas
                glyph={letter.arabic}
                isArabic
                accentColor={meta.themeColor}
                label={`“${letter.name}” harfinin üzerinden çizerek öğren`}
                onComplete={() =>
                  onRecordActivity({
                    module: 'Elifba Yazma',
                    title: `${letter.name} harfi çizildi`,
                    stars: 2,
                    elifbaLetter: letter.id,
                  })
                }
              />
            </div>
          </div>

          {/* 28 Arabic Letters Grid (Right-to-left traditional order) */}
          <div className="bg-white rounded-3xl border border-[#E5E1D8] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#1F2421]">
                Tüm Kur’an Harfleri (Sağdan Sola)
              </h2>
              <span className="text-xs text-[#5B615E]">Bir harfe dokun</span>
            </div>

            <div dir="rtl" className="grid grid-cols-4 sm:grid-cols-7 gap-3">
              {ELIFBA_LETTERS.map((item, idx) => {
                const selected = idx === selectedIdx;
                const learned = progress.learnedElifbaLetters.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedIdx(idx);
                      setHareke('plain');
                      playChime('tap');
                      speakBrowser(item.name, 'tr-TR', 0.9);
                    }}
                    className="p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: selected ? meta.themeColor : learned ? meta.softBg : '#FAF9F6',
                      borderColor: selected ? meta.themeColor : learned ? meta.borderColor : '#E5E1D8',
                      color: selected ? '#FFFFFF' : '#1F2421',
                    }}
                  >
                    <span className="font-arabic text-4xl leading-tight">{item.arabic}</span>
                    <span dir="ltr" className="text-[11px] font-semibold opacity-85">
                      {item.name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: JOINED HAREKELİ WORDS */}
      {tab === 'joined' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ELIFBA_JOINED_WORDS.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-[#E5E1D8] p-6 flex flex-col justify-between gap-4"
            >
              <div className="text-center py-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8]">
                <p dir="rtl" className="font-arabic text-5xl text-[#1F2421]">
                  {item.arabic}
                </p>
              </div>
              <div className="space-y-1 text-center">
                <p className="font-display font-bold text-xl" style={{ color: meta.themeColor }}>
                  {item.read}
                </p>
                <p className="text-xs text-[#5B615E]">{item.meaning}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  speakWithGeminiTTS(`${item.read.replaceAll('-', ' ')}. ${item.full}.`, 'tr-TR');
                  onRecordActivity({
                    module: 'Elifba Birleşik',
                    title: `${item.full} kelimesi okundu`,
                    stars: 2,
                  });
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white rounded-xl hover:opacity-92 cursor-pointer"
                style={{ backgroundColor: meta.themeColor }}
              >
                <Volume2 className="w-4 h-4" />
                Hece Hece Dinle
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: AUDIO QUIZ GAME */}
      {tab === 'quiz' && (
        <div className="bg-white rounded-3xl border border-[#E5E1D8] p-8 md:p-10 text-center space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#5B615E]">Elifba Sesli Bulmaca</p>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-[#1F2421]">
              “{ELIFBA_LETTERS[quizTargetIdx].name}” harfi hangisi?
            </h2>
            <button
              type="button"
              onClick={() => speakBrowser(`${ELIFBA_LETTERS[quizTargetIdx].name} harfi`, 'tr-TR', 0.88)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0369A1] bg-[#EEF7FC] rounded-xl cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              Harfi Tekrar Dinle
            </button>
          </div>

          <div dir="rtl" className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {quizOptions.map((idx) => {
              const opt = ELIFBA_LETTERS[idx];
              const isCorrectShown = quizFeedback === 'correct' && idx === quizTargetIdx;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={quizFeedback === 'correct'}
                  onClick={() => handleQuizAnswer(idx)}
                  className={`h-32 rounded-2xl border font-arabic text-6xl flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer ${
                    isCorrectShown
                      ? 'bg-[#EDF7F5] border-[#0F766E] text-[#0F766E]'
                      : 'bg-[#FAF9F6] border-[#E5E1D8] text-[#1F2421] hover:bg-[#F2EFE9]'
                  }`}
                >
                  {opt.arabic}
                </button>
              );
            })}
          </div>

          {quizFeedback === 'correct' && (
            <div className="inline-flex flex-wrap items-center justify-center gap-4 px-5 py-3 rounded-2xl bg-[#EDF7F5] border border-[#B8DED8]">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F766E]">
                <CheckCircle2 className="w-5 h-5" />
                Maşallah {meta.name}! Doğru bildin! (+2 yıldız)
              </span>
              <button
                type="button"
                onClick={setupNewQuiz}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-xl cursor-pointer"
              >
                Yeni Harf
              </button>
            </div>
          )}
          {quizFeedback === 'retry' && (
            <p className="text-sm text-[#C94C5F] font-medium">
              Çok yaklaştın {meta.name}, tekrar dene!
            </p>
          )}
        </div>
      )}

      {/* TAB 4: MEMORY MATCHING GAME */}
      {tab === 'memory' && (
        <div className="bg-white rounded-3xl border border-[#E5E1D8] p-7 md:p-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-2xl text-[#1F2421]">
                Elifba Hafıza Eşleştirme
              </h2>
              <p className="text-xs text-[#5B615E] tabular-nums mt-0.5">
                Aynı Kur’an harflerinin eşini bul · Deneme: {moves}
              </p>
            </div>
            <button
              type="button"
              onClick={resetMemory}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Yeniden Karıştır
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {deck.map((card) => {
              const showFront = card.flipped || card.matched;
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardClick(card.uid)}
                  className="h-28 sm:h-32 rounded-2xl border flex flex-col items-center justify-center transition-all cursor-pointer"
                  style={{
                    backgroundColor: card.matched
                      ? '#EDF7F5'
                      : showFront
                        ? '#FFFFFF'
                        : meta.softBg,
                    borderColor: card.matched
                      ? '#0F766E'
                      : showFront
                        ? meta.themeColor
                        : meta.borderColor,
                  }}
                >
                  {showFront ? (
                    <>
                      <span className="font-arabic text-5xl text-[#1F2421] leading-none">
                        {card.arabic}
                      </span>
                      <span className="text-[11px] font-semibold text-[#5B615E] mt-1">
                        {card.name.split(' ')[0]}
                      </span>
                    </>
                  ) : (
                    <span className="font-display font-bold text-2xl" style={{ color: meta.themeColor }}>
                      ?
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {memoryWon && (
            <div className="text-center p-4 rounded-2xl bg-[#EDF7F5] border border-[#B8DED8] max-w-md mx-auto">
              <p className="font-display font-bold text-lg text-[#0F766E]">
                Tebrikler {meta.name}! Tüm eşleri buldun (+3 yıldız)
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
