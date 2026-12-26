import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { generate20SesAviQuestions } from '../utils/turkishSyllables';
import { playChime, speakBrowser, speakWithGeminiTTS, ULTRA_HD_TR_STYLE } from '../utils/audio';

interface SesAviGameProps {
  letter: string;
  blendSound: string;
  childName: string;
  themeColor: string;
  softBg: string;
  borderColor: string;
  onRecordAnswer: (word: string, isFinished20: boolean) => void;
}

export const SesAviGame: React.FC<SesAviGameProps> = ({
  letter,
  blendSound,
  childName,
  themeColor,
  softBg,
  borderColor,
  onRecordAnswer,
}) => {
  const questions = useMemo(() => generate20SesAviQuestions(letter), [letter]);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [pickedWord, setPickedWord] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setQIdx(0);
    setScore(0);
    setPickedWord(null);
    setStatus('idle');
    setFinished(false);
  }, [letter]);

  const current = questions[qIdx] ?? questions[0];
  const progressPct = Math.round(((finished ? 20 : qIdx) / 20) * 100);

  const handleGuess = (word: string, isCorrect: boolean) => {
    if (status === 'correct' || finished) return;
    setPickedWord(word);
    if (isCorrect) {
      const nextScore = score + 1;
      setScore(nextScore);
      setStatus('correct');
      playChime('success');
      speakBrowser(
        `Harikasın ${childName}! ${word} kelimesinde ${blendSound} sesi ${current.positionLabel} var!`,
        'tr-TR'
      );
      const isLast = qIdx === 19;
      onRecordAnswer(word, isLast);
    } else {
      setStatus('retry');
      playChime('gentle');
      speakBrowser(`${word} kelimesinde ${blendSound} sesi yok, diğerine bakalım!`, 'tr-TR');
    }
  };

  const handleNext = () => {
    if (qIdx >= 19) {
      setFinished(true);
      playChime('star');
      speakWithGeminiTTS(
        `Tebrikler ${childName}! ${letter} harfi için yirmi ses avı çalışmasını bitirdin!`,
        'tr-TR',
        ULTRA_HD_TR_STYLE
      );
      return;
    }
    setQIdx((i) => i + 1);
    setPickedWord(null);
    setStatus('idle');
  };

  const handleRestart = () => {
    setQIdx(0);
    setScore(0);
    setPickedWord(null);
    setStatus('idle');
    setFinished(false);
  };

  return (
    <section className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#5B615E] tabular-nums">
            Ses Avı Oyunu · 20 Çalışma ({finished ? '20 / 20 Tamam' : `Soru ${qIdx + 1} / 20`})
          </p>
          <h2 className="font-display font-bold text-2xl text-[#1F2421] mt-0.5">
            Hangisinde “{letter}” ({blendSound}) sesi var?
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[#0F766E] bg-[#EDF7F5] border border-[#B8DED8] px-3 py-1.5 rounded-xl tabular-nums">
            Doğru: {score} / 20
          </span>
          <button
            type="button"
            onClick={() =>
              speakWithGeminiTTS(
                `Hangisinde ${blendSound} sesi var?`,
                'tr-TR',
                ULTRA_HD_TR_STYLE
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0369A1] bg-[#EEF7FC] rounded-xl cursor-pointer min-h-[38px]"
          >
            <Volume2 className="w-4 h-4" />
            Soruyu Dinle
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2.5 rounded-full bg-[#F2EFE9] overflow-hidden border border-[#E5E1D8]">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${progressPct}%`, backgroundColor: themeColor }}
        />
      </div>

      {finished ? (
        <div
          className="rounded-3xl border p-8 text-center space-y-4"
          style={{ backgroundColor: softBg, borderColor }}
        >
          <Trophy className="w-12 h-12 mx-auto text-[#B45309]" />
          <h3 className="font-display font-bold text-2xl text-[#1F2421]">
            Harikasın {childName}! 20 / 20 Ses Avı Bitti!
          </h3>
          <p className="text-sm text-[#5B615E]">
            “{letter}” ({blendSound}) sesini tüm kelimelerde süper buldun ve bonus +5 yıldız kazandın!
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white rounded-xl cursor-pointer"
            style={{ backgroundColor: themeColor }}
          >
            <RotateCcw className="w-4 h-4" />
            20 Çalışmayı Yeniden Oyna
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {current.options.map((opt) => {
              const isPicked = pickedWord === opt.word;
              const isRightShown = status === 'correct' && opt.isCorrect;
              return (
                <div
                  key={opt.word}
                  className="rounded-2xl border p-4 flex flex-col gap-2.5 transition-colors"
                  style={{
                    backgroundColor: isRightShown
                      ? '#EDF7F5'
                      : isPicked && !opt.isCorrect
                        ? '#FDF0F2'
                        : '#FAF9F6',
                    borderColor: isRightShown
                      ? '#0F766E'
                      : isPicked && !opt.isCorrect
                        ? '#C94C5F'
                        : '#E5E1D8',
                  }}
                >
                  <button
                    type="button"
                    disabled={status === 'correct'}
                    onClick={() => handleGuess(opt.word, opt.isCorrect)}
                    className="w-full py-3 font-display font-bold text-xl text-[#1F2421] cursor-pointer text-center min-h-[52px]"
                  >
                    {opt.word}
                  </button>
                  <button
                    type="button"
                    onClick={() => speakBrowser(opt.word, 'tr-TR')}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-[#0369A1] bg-white border border-[#E5E1D8] rounded-xl cursor-pointer hover:bg-[#EEF7FC]"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Dinle
                  </button>
                </div>
              );
            })}
          </div>

          {status === 'correct' && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#EDF7F5] border border-[#B8DED8]">
              <span className="text-sm font-semibold text-[#0F766E] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                Doğru! “{current.correctWord}” kelimesinde “{letter}” sesi{' '}
                <strong>{current.positionLabel}</strong> var. (+1 yıldız)
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F766E] rounded-xl cursor-pointer min-h-[40px]"
              >
                {qIdx >= 19 ? 'Sonucu Gör' : `Sıradaki Soru (${qIdx + 2}/20)`}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {status === 'retry' && (
            <p className="text-sm font-medium text-[#C94C5F]">
              Bu kelimede “{letter}” ({blendSound}) sesi yok. Seçenekleri dinleyip tekrar dene!
            </p>
          )}
        </div>
      )}
    </section>
  );
};
