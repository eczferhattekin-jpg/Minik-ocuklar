import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Target, Volume2 } from 'lucide-react';
import { NUMBERS_1_TO_20 } from '../data/readingFluency';
import { playChime, speakBrowser } from '../utils/audio';
import { TracingCanvas } from './TracingCanvas';

interface NumbersDartAndQuizProps {
  childName: string;
  themeColor: string;
  onRecordActivity: (payload: {
    module: string;
    title: string;
    stars: number;
    isQuiz?: boolean;
  }) => void;
}

export const NumbersDartAndQuiz: React.FC<NumbersDartAndQuizProps> = ({
  childName,
  themeColor,
  onRecordActivity,
}) => {
  const [selectedNumber, setSelectedNumber] = useState(1);
  const [dartMode, setDartMode] = useState<'trace' | 'dart' | 'quiz'>('trace');

  // Interactive Dartboard state (modeled on s.44 1-20 dartboard wheel)
  const [dartValue, setDartValue] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [dartQuizStatus, setDartQuizStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [dartScoreTotal, setDartScoreTotal] = useState(0);

  // Number counting/spelling quiz state
  const [quizTarget, setQuizTarget] = useState<number>(4);
  const [quizStatus, setQuizStatus] = useState<'idle' | 'correct' | 'retry'>('idle');

  const currentItem = NUMBERS_1_TO_20.find((n) => n.value === selectedNumber) ?? NUMBERS_1_TO_20[0];

  const handleSelectNumber = (num: number) => {
    setSelectedNumber(num);
    const info = NUMBERS_1_TO_20[num - 1];
    playChime('tap');
    speakBrowser(`${num}. ${info.word.toLocaleLowerCase('tr-TR')}`, 'tr-TR', 0.9);
  };

  // Dartboard throw
  const handleThrowDart = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setDartQuizStatus('idle');
    playChime('tap');

    window.setTimeout(() => {
      const landed = Math.floor(Math.random() * 20) + 1;
      const info = NUMBERS_1_TO_20[landed - 1];
      setDartValue(landed);
      setSelectedNumber(landed);
      setIsSpinning(false);
      playChime('star');
      speakBrowser(
        `Dart ${landed} sayısına geldi! ${info.word.toLocaleLowerCase('tr-TR')}!`,
        'tr-TR',
        0.92
      );
    }, 650);
  };

  const dartOptions = useMemo(() => {
    const target = dartValue ?? 1;
    const pool = NUMBERS_1_TO_20.filter((n) => n.value !== target);
    const d1 = pool[(target * 3) % pool.length];
    const d2 = pool[(target * 7 + 4) % pool.length];
    return [NUMBERS_1_TO_20[target - 1], d1, d2].sort((a, b) => a.value - b.value);
  }, [dartValue]);

  const handleDartGuess = (val: number) => {
    if (!dartValue) return;
    if (val === dartValue) {
      setDartQuizStatus('correct');
      setDartScoreTotal((s) => s + dartValue);
      playChime('success');
      speakBrowser(
        `Harikasın ${childName}! ${dartValue} sayısı ${NUMBERS_1_TO_20[dartValue - 1].word.toLocaleLowerCase('tr-TR')} diye yazılır!`,
        'tr-TR',
        0.92
      );
      onRecordActivity({
        module: 'Dart Sayı Oyunu',
        title: `${dartValue} (${NUMBERS_1_TO_20[dartValue - 1].word}) dartta bilindi`,
        stars: 2,
        isQuiz: true,
      });
    } else {
      setDartQuizStatus('retry');
      playChime('gentle');
      speakBrowser('Tekrar bakalım, ok hangi sayının üstünde?', 'tr-TR', 0.92);
    }
  };

  // Spelling/Listening Quiz
  const quizItem = NUMBERS_1_TO_20[quizTarget - 1];
  const quizOptions = useMemo(() => {
    const opts = new Set<number>([quizTarget]);
    let step = 1;
    while (opts.size < 3) {
      const candidate = ((quizTarget + step * 3 - 1) % 20) + 1;
      opts.add(candidate);
      step += 1;
    }
    return Array.from(opts).sort((a, b) => a - b);
  }, [quizTarget]);

  const handleQuizGuess = (num: number) => {
    if (num === quizTarget) {
      setQuizStatus('correct');
      playChime('success');
      speakBrowser(`Doğru bildin ${childName}! ${quizTarget}, ${quizItem.word.toLocaleLowerCase('tr-TR')}!`, 'tr-TR', 0.92);
      onRecordActivity({
        module: 'Sayı Okuma Testi',
        title: `${quizTarget} — ${quizItem.word} eşleştirildi`,
        stars: 2,
        isQuiz: true,
      });
    } else {
      setQuizStatus('retry');
      playChime('gentle');
      speakBrowser('Sayıyı tekrar dinleyip bir daha dene!', 'tr-TR', 0.92);
    }
  };

  const handleNextQuiz = () => {
    const next = Math.floor(Math.random() * 20) + 1;
    setQuizTarget(next);
    setQuizStatus('idle');
    speakBrowser(NUMBERS_1_TO_20[next - 1].word.toLocaleLowerCase('tr-TR'), 'tr-TR', 0.9);
  };

  // Precomputed 20-slice SVG dartboard wheel
  const wheelSlices = useMemo(() => {
    const cx = 160;
    const cy = 160;
    const rOuter = 148;
    const rLabel = 114;
    return NUMBERS_1_TO_20.map((item, idx) => {
      const a0 = ((idx * 18 - 90) * Math.PI) / 180;
      const a1 = (((idx + 1) * 18 - 90) * Math.PI) / 180;
      const mid = ((idx * 18 + 9 - 90) * Math.PI) / 180;
      const x1 = cx + rOuter * Math.cos(a0);
      const y1 = cy + rOuter * Math.sin(a0);
      const x2 = cx + rOuter * Math.cos(a1);
      const y2 = cy + rOuter * Math.sin(a1);
      const lx = cx + rLabel * Math.cos(mid);
      const ly = cy + rLabel * Math.sin(mid);
      const path = `M ${cx} ${cy} L ${x1} ${y1} A ${rOuter} ${rOuter} 0 0 1 ${x2} ${y2} Z`;
      return { item, path, lx, ly };
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#F2EFE9] border border-[#E5E1D8]">
          {[
            { id: 'trace' as const, label: '1–20 Yazılış & Okunuş' },
            { id: 'dart' as const, label: '1–20 Dart Oyunu' },
            { id: 'quiz' as const, label: 'Sayıyı Dinle & Bul' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setDartMode(m.id);
                playChime('tap');
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer min-h-[40px] whitespace-nowrap ${
                dartMode === m.id ? 'bg-white text-[#1F2421] shadow-xs' : 'text-[#5B615E]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {dartMode === 'dart' && (
          <span className="text-xs font-semibold text-[#5B615E] tabular-nums">
            Dart Toplam Puan: <strong className="text-[#1F2421]">{dartScoreTotal}</strong>
          </span>
        )}
      </div>

      {/* 1. 1-20 TRACE + WRITTEN WORD + PRONUNCIATION */}
      {dartMode === 'trace' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E5E1D8] p-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#5B615E]">
                1–20 Sayıların Okunuşu ve Yazılışı
              </p>
              <h2 className="font-display font-bold text-2xl text-[#1F2421] mt-0.5">
                Sayıya Dokun ve Yazılışını Öğren
              </h2>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {NUMBERS_1_TO_20.map((item) => {
                const active = selectedNumber === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleSelectNumber(item.value)}
                    className="py-2.5 px-1 rounded-xl border text-center transition-colors cursor-pointer min-h-[60px]"
                    style={{
                      backgroundColor: active ? themeColor : '#FAF9F6',
                      borderColor: active ? themeColor : '#E5E1D8',
                      color: active ? '#FFFFFF' : '#1F2421',
                    }}
                  >
                    <span className="block font-display font-bold text-lg leading-tight tabular-nums">
                      {item.value}
                    </span>
                    <span
                      className="block text-[10px] font-semibold mt-0.5 truncate"
                      style={{ color: active ? '#FFFFFF' : '#5B615E' }}
                    >
                      {item.word}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E5E1D8] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8]">
              <div className="flex items-center gap-4">
                <span
                  className="font-display font-bold text-6xl leading-none tabular-nums"
                  style={{ color: themeColor }}
                >
                  {currentItem.value}
                </span>
                <div>
                  <p className="text-xs text-[#5B615E]">Türkçe Yazılışı &amp; Hecesi</p>
                  <p className="font-display font-bold text-2xl text-[#1F2421]">
                    {currentItem.word}
                  </p>
                  <p className="text-xs font-semibold text-[#0F766E] mt-0.5">
                    {currentItem.syllables} · {currentItem.exampleLabel}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  speakBrowser(
                    `${currentItem.value}. ${currentItem.word.toLocaleLowerCase('tr-TR')}. ${currentItem.exampleLabel}.`,
                    'tr-TR',
                    0.88
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-92 cursor-pointer min-h-[44px]"
                style={{ backgroundColor: themeColor }}
              >
                <Volume2 className="w-4 h-4" />
                Dinle
              </button>
            </div>

            {/* Visual Dot Counter */}
            <div className="flex flex-wrap gap-1.5 min-h-[36px] items-center">
              {Array.from({ length: currentItem.value }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => speakBrowser(String(idx + 1), 'tr-TR', 0.95)}
                  className="w-7 h-7 rounded-full text-[11px] font-bold text-white tabular-nums cursor-pointer transition-transform hover:scale-110"
                  style={{ backgroundColor: idx % 2 === 0 ? themeColor : '#B45309' }}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <TracingCanvas
              glyph={String(currentItem.value)}
              accentColor={themeColor}
              label={`“${currentItem.value} — ${currentItem.word}” sayısını çizerek yaz`}
              onComplete={() =>
                onRecordActivity({
                  module: 'Sayı Yazma',
                  title: `${currentItem.value} (${currentItem.word}) çizildi`,
                  stars: 2,
                })
              }
            />
          </div>
        </div>
      )}

      {/* 2. INTERACTIVE 1-20 DARTBOARD GAME (inspired by s.44!) */}
      {dartMode === 'dart' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-8">
          <div className="lg:col-span-6 flex flex-col items-center gap-4">
            <div className="relative w-full max-w-[320px] aspect-square">
              <svg
                viewBox="0 0 320 320"
                className={`w-full h-full transition-transform duration-500 ${
                  isSpinning ? 'rotate-180 scale-95' : 'rotate-0 scale-100'
                }`}
              >
                <circle cx="160" cy="160" r="154" fill="#1F2421" />
                {wheelSlices.map(({ item, path, lx, ly }) => {
                  const hit = dartValue === item.value;
                  return (
                    <g
                      key={item.value}
                      onClick={() => {
                        setDartValue(item.value);
                        setSelectedNumber(item.value);
                        setDartQuizStatus('idle');
                        playChime('tap');
                        speakBrowser(
                          `${item.value}. ${item.word.toLocaleLowerCase('tr-TR')}`,
                          'tr-TR',
                          0.92
                        );
                      }}
                      className="cursor-pointer"
                    >
                      <path
                        d={path}
                        fill={hit ? '#FEF08A' : item.value % 2 === 0 ? '#FAF9F6' : item.sliceColor}
                        stroke="#1F2421"
                        strokeWidth="1.5"
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="14"
                        fontWeight="800"
                        fill={hit ? '#1F2421' : item.value % 2 === 0 ? '#1F2421' : '#FFFFFF'}
                      >
                        {item.value}
                      </text>
                    </g>
                  );
                })}
                <circle cx="160" cy="160" r="34" fill="#1F2421" stroke="#FAF9F6" strokeWidth="3" />
                <text
                  x="160"
                  y="160"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#FDE047"
                  fontSize="18"
                  fontWeight="800"
                >
                  {dartValue ?? '?'}
                </text>
              </svg>
            </div>

            <button
              type="button"
              onClick={handleThrowDart}
              disabled={isSpinning}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white rounded-2xl hover:opacity-92 cursor-pointer min-h-[48px]"
              style={{ backgroundColor: themeColor }}
            >
              <Target className="w-5 h-5" />
              {isSpinning ? 'Dart Uçuyor...' : 'Dart At! (1–20)'}
            </button>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#5B615E]">Dart Puanı &amp; Okuma Oyunu</p>
              <h2 className="font-display font-bold text-2xl text-[#1F2421] mt-1">
                {dartValue
                  ? `Dart “${dartValue}” sayısına geldi! Yazılışı hangisi?`
                  : 'İster “Dart At!” butonuna bas, ister çarktaki sayıya dokun!'}
              </h2>
            </div>

            {dartValue ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {dartOptions.map((opt) => {
                    const right = dartQuizStatus === 'correct' && opt.value === dartValue;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={dartQuizStatus === 'correct'}
                        onClick={() => handleDartGuess(opt.value)}
                        className={`min-h-[56px] px-3 py-3 rounded-2xl border font-display font-bold text-base cursor-pointer ${
                          right
                            ? 'bg-[#0F766E] border-[#0F766E] text-white'
                            : 'bg-[#FAF9F6] border-[#E5E1D8] text-[#1F2421] hover:bg-[#F2EFE9]'
                        }`}
                      >
                        {opt.word}
                      </button>
                    );
                  })}
                </div>

                {dartQuizStatus === 'correct' && (
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#EDF7F5] border border-[#B8DED8]">
                    <span className="text-sm font-semibold text-[#0F766E] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Harikasın {childName}! +{dartValue} puan ve +2 yıldız!
                    </span>
                    <button
                      type="button"
                      onClick={handleThrowDart}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-xl cursor-pointer"
                    >
                      Tekrar At
                    </button>
                  </div>
                )}

                {dartQuizStatus === 'retry' && (
                  <p className="text-sm font-medium text-[#C94C5F]">
                    Tekrar dene! Sayıyı sesli dinleyebilirsin.
                  </p>
                )}

                <TracingCanvas
                  glyph={String(dartValue)}
                  accentColor={themeColor}
                  label={`Skoru yazarak pekiştir: ${dartValue}`}
                  onComplete={() =>
                    onRecordActivity({
                      module: 'Dart Yazma',
                      title: `Dartta çıkan ${dartValue} yazıldı`,
                      stars: 1,
                    })
                  }
                />
              </div>
            ) : (
              <p className="text-sm text-[#5B615E] leading-relaxed">
                Gözlerini kapatıp “Dart At!” butonuna bas! Çark dönüp bir sayıya gelecek. Sonra o sayıyı sesli okuyup yazılışını seçeceğiz ve çizerek yazacağız.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 3. NUMBER LISTENING & SPELLING QUIZ */}
      {dartMode === 'quiz' && (
        <div className="bg-white rounded-3xl border border-[#E5E1D8] p-7 md:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-medium text-[#5B615E]">Dinle, Oku ve Bul</p>
            <h2 className="font-display font-bold text-3xl text-[#1F2421]">
              “{quizItem.word}” sayısı hangisi?
            </h2>
            <p className="text-xs text-[#5B615E]">Heceler: {quizItem.syllables}</p>
            <button
              type="button"
              onClick={() => speakBrowser(quizItem.word.toLocaleLowerCase('tr-TR'), 'tr-TR', 0.88)}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white rounded-xl cursor-pointer min-h-[46px]"
              style={{ backgroundColor: themeColor }}
            >
              <Volume2 className="w-4 h-4" />
              Sayıyı Sesli Dinle
            </button>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {quizOptions.map((opt) => {
                const isRight = quizStatus === 'correct' && opt === quizTarget;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={quizStatus === 'correct'}
                    onClick={() => handleQuizGuess(opt)}
                    className={`h-24 rounded-2xl border font-display font-bold text-4xl tabular-nums cursor-pointer transition-colors ${
                      isRight
                        ? 'bg-[#0F766E] border-[#0F766E] text-white'
                        : 'bg-[#FAF9F6] border-[#E5E1D8] text-[#1F2421] hover:bg-[#F2EFE9]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {quizStatus === 'correct' && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#EDF7F5] border border-[#B8DED8]">
                <span className="text-sm font-semibold text-[#0F766E]">
                  Süpersin {childName}! {quizTarget} = {quizItem.word} (+2 yıldız)
                </span>
                <button
                  type="button"
                  onClick={handleNextQuiz}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-xl cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Yeni Sayı
                </button>
              </div>
            )}

            {quizStatus === 'retry' && (
              <p className="text-sm font-medium text-[#C94C5F]">
                Çok yaklaştın! Tekrar dinleyip başka bir sayı dene.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
