import React, { useState } from 'react';
import { ArrowRight, BookOpen, Camera, CheckCircle2, Moon, Music, Palette, Volume2 } from 'lucide-react';
import type { ChildId, ChildProgress, NavSection } from '../types/app';
import { CHILD_PROFILES, ILLUSTRATION_ASSETS, MINI_QUIZ_QUESTIONS } from '../data/curriculum';
import { playChime, speakBrowser } from '../utils/audio';
import { getTodayStat } from '../utils/storage';

interface HomeHubProps {
  childId: ChildId;
  progress: ChildProgress;
  onNavigate: (section: NavSection, subTab?: string) => void;
  onRecordActivity: (payload: {
    module: string;
    title: string;
    stars: number;
    isQuiz?: boolean;
  }) => void;
}

export const HomeHub: React.FC<HomeHubProps> = ({
  childId,
  progress,
  onNavigate,
  onRecordActivity,
}) => {
  const meta = CHILD_PROFILES[childId];
  const today = getTodayStat(progress);

  // Filter mini quiz suited to age
  const quizPool = MINI_QUIZ_QUESTIONS.filter((q) => q.minAge <= meta.age);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'retry' | null>(null);

  const currentQuestion = quizPool[quizIndex % quizPool.length];
  const goalPct = Math.min(100, Math.round((today.activitiesCompleted / Math.max(1, progress.dailyGoalActivities)) * 100));
  const storyPct = Math.min(100, Math.round((today.storiesRead / Math.max(1, progress.dailyGoalStories)) * 100));

  const handleAnswer = (label: string, isCorrect: boolean) => {
    setSelectedOption(label);
    if (isCorrect) {
      setQuizFeedback('correct');
      playChime('success');
      speakBrowser(`Harikasın ${meta.name}! ${currentQuestion.explanation}`, 'tr-TR', 0.92);
      onRecordActivity({
        module: 'Günlük Mini Test',
        title: currentQuestion.question,
        stars: 2,
        isQuiz: true,
      });
    } else {
      setQuizFeedback('retry');
      playChime('gentle');
      speakBrowser('Çok yaklaştın, bir daha deneyelim!', 'tr-TR', 0.92);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setQuizFeedback(null);
    setQuizIndex((prev) => (prev + 1) % quizPool.length);
  };

  const modules = [
    {
      id: 'elifba',
      section: 'elifba' as NavSection,
      title: 'Elifba & Kur’an Harfleri',
      kicker: 'Üstün · Esre · Ötre · Eşleştirme Oyunu',
      description: '28 Kur’an harfini sesli dinle, üzerinden çiz ve eğlenceli hafıza oyunlarıyla pekiştir.',
      image: ILLUSTRATION_ASSETS.elifbaCrescent,
      icon: Moon,
    },
    {
      id: 'reading',
      section: 'reading' as NavSection,
      subTab: 'syllables',
      title: 'Hece Birleştirme & Telaffuz',
      kicker: 'Harf Sesleri · Mikrofon Kontrolü',
      description: 'Harfleri birleştirerek kelime oku, mikrofonu açıp telaffuz asistanından yıldız kazan.',
      image: ILLUSTRATION_ASSETS.heroGarden,
      icon: BookOpen,
    },
    {
      id: 'english',
      section: 'reading' as NavSection,
      subTab: 'english',
      title: '66 Resimli İngilizce Kart',
      kicker: 'Resimli Kartlar · Şarkılar · Resmi Bul',
      description: 'Hayvanlar, meyveler, renkler, sayılar ve oyuncakları resimli dinleyip oyunla öğren.',
      image: ILLUSTRATION_ASSETS.englishMusic,
      icon: Music,
    },
    {
      id: 'stories',
      section: 'stories' as NavSection,
      title: '16 Masal & Adabı Muaşeret',
      kicker: 'Uyku Masalı · Nezaket Hikayeleri',
      description: 'Mihra ve Meryem Hira’nın adının geçtiği sesli masalları ve nezaket öykülerini dinle.',
      image: ILLUSTRATION_ASSETS.storiesBedtime,
      icon: Palette,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Personalized Greeting Hero */}
      <section className="bg-white rounded-3xl border border-[#E5E1D8] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-7 md:p-10 flex flex-col justify-center gap-5">
            <div className="flex items-center gap-4">
              <img
                src={meta.avatar}
                alt={meta.fullName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 md:w-20 md:h-20 rounded-2xl object-cover border shrink-0"
                style={{ borderColor: meta.borderColor, backgroundColor: meta.softBg }}
              />
              <div>
                <p className="text-xs font-medium text-[#5B615E] tabular-nums">
                  {meta.recommendedFocus}
                </p>
                <h1 className="font-display font-bold text-[clamp(1.75rem,3vw,2.6rem)] leading-tight text-[#1F2421]">
                  {meta.welcomeHeadline}
                </h1>
              </div>
            </div>

            <p className="text-[15px] leading-relaxed text-[#5B615E] max-w-[60ch]">
              {meta.welcomeMessage}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('reading', 'syllables')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-92 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                style={{ backgroundColor: meta.themeColor }}
              >
                Hece &amp; Okuma Başla
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('elifba')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Elifba Aç
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reading', 'numbers')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                1–20 Sayı &amp; Dart
              </button>
              <button
                type="button"
                onClick={() => onNavigate('homework')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#1F2421] bg-[#FEF6E4] border border-[#F3D9A4] rounded-xl hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-4 h-4 text-[#B45309]" />
                Ödev &amp; Zeka Oyunları
              </button>
              <button
                type="button"
                onClick={() => speakBrowser(`${meta.welcomeHeadline} ${meta.welcomeMessage}`, 'tr-TR', 0.94)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#0369A1] bg-[#EEF7FC] rounded-xl hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Dinle
              </button>
            </div>
          </div>

          {/* Daily Goal Summary Panel */}
          <div
            className="lg:col-span-4 p-7 md:p-8 border-t lg:border-t-0 lg:border-l border-[#E5E1D8] flex flex-col justify-between gap-6"
            style={{ backgroundColor: meta.softBg }}
          >
            <div>
              <p className="text-xs font-medium text-[#5B615E]">Günlük Hedeflerin</p>
              <p className="font-display font-bold text-3xl text-[#1F2421] mt-1 tabular-nums">
                {progress.stars} Yıldız
              </p>
              <p className="text-xs text-[#5B615E] mt-1 tabular-nums">
                {progress.badges.length} rozet kazanıldı · Bugün {today.minutes} dk
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-[#1F2421] tabular-nums">
                  <span>Günlük Oyun &amp; Çalışma</span>
                  <span>
                    {today.activitiesCompleted} / {progress.dailyGoalActivities}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/90 overflow-hidden border border-black/5">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${goalPct}%`, backgroundColor: meta.themeColor }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-[#1F2421] tabular-nums">
                  <span>Günlük Masal Hedefi</span>
                  <span>
                    {today.storiesRead} / {progress.dailyGoalStories}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/90 overflow-hidden border border-black/5">
                  <div
                    className="h-full rounded-full transition-all duration-300 bg-[#B45309]"
                    style={{ width: `${storyPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Learning Worlds Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-2xl text-[#1F2421]">
              {meta.name} İçin Seçilen Bölümler
            </h2>
            <p className="text-sm text-[#5B615E] mt-0.5">
              İstediğin kutuya dokun ve hemen oyuna başla.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('atelier')}
            className="text-sm font-semibold text-[#1F2421] underline underline-offset-4 hover:opacity-75 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Resim Atölyesini Aç
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {modules.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => onNavigate(mod.section, mod.subTab)}
              className="group text-left bg-white rounded-2xl border border-[#E5E1D8] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="h-44 w-full bg-[#F2EFE9] overflow-hidden">
                <img
                  src={mod.image}
                  alt={mod.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#5B615E]">{mod.kicker}</p>
                  <h3 className="font-display font-bold text-xl text-[#1F2421]">
                    {mod.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#5B615E]">
                    {mod.description}
                  </p>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 text-sm font-semibold pt-2"
                  style={{ color: meta.themeColor }}
                >
                  Keşfet
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Daily Quick Quiz Card */}
      <section className="bg-white rounded-3xl border border-[#E5E1D8] p-7 md:p-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-medium text-[#5B615E] tabular-nums">
              Günün Mini Oyunu · Soru {(quizIndex % quizPool.length) + 1} / {quizPool.length}
            </p>
            <h2 className="font-display font-bold text-2xl text-[#1F2421]">
              {currentQuestion.question}
            </h2>
            {currentQuestion.visualPrompt && (
              <p className="text-2xl tracking-widest text-[#1F2421] py-2 font-display">
                {currentQuestion.visualPrompt}
              </p>
            )}
            <button
              type="button"
              onClick={() => speakBrowser(currentQuestion.question, 'tr-TR', 0.9)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0369A1] hover:underline cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              Soruyu sesli dinle
            </button>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {currentQuestion.options.map((opt) => {
                const isPicked = selectedOption === opt.label;
                const isRightShown = quizFeedback === 'correct' && opt.isCorrect;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleAnswer(opt.label, opt.isCorrect)}
                    disabled={quizFeedback === 'correct'}
                    className={`min-h-[60px] px-4 py-3 rounded-2xl border text-base font-semibold transition-all cursor-pointer ${
                      isRightShown
                        ? 'bg-[#EDF7F5] border-[#0F766E] text-[#0F766E]'
                        : isPicked && !opt.isCorrect
                          ? 'bg-[#FDF0F2] border-[#C94C5F] text-[#C94C5F]'
                          : 'bg-[#FAF9F6] border-[#E5E1D8] text-[#1F2421] hover:bg-[#F2EFE9]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {quizFeedback === 'correct' && (
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#EDF7F5] border border-[#B8DED8]">
                <div className="flex items-start gap-2.5 text-sm text-[#0F766E]">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>
                    <strong>Harikasın {meta.name}!</strong> {currentQuestion.explanation} (+2 yıldız)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-xl hover:opacity-92 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Sıradaki Soru
                </button>
              </div>
            )}

            {quizFeedback === 'retry' && (
              <p className="text-sm text-[#C94C5F] font-medium">
                Çok yaklaştın {meta.name}, başka bir cevabı deneyebilirsin!
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
