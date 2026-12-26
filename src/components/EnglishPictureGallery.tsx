import React, { useMemo, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import type { ChildId, ChildProgress } from '../types/app';
import { CHILD_PROFILES, ENGLISH_SONGS, ILLUSTRATION_ASSETS } from '../data/curriculum';
import {
  ENGLISH_CATEGORY_ART,
  ENGLISH_PICTURE_CARDS,
  ENGLISH_PICTURE_CATEGORIES,
  type PictureEnglishCard,
} from '../data/englishCards';
import { playChime, playSongSequence, speakBrowser, stopAllAudio } from '../utils/audio';

interface EnglishPictureGalleryProps {
  childId: ChildId;
  progress: ChildProgress;
  onRecordActivity: (payload: {
    module: string;
    title: string;
    stars: number;
    englishWord?: string;
    isQuiz?: boolean;
    wordsCount?: number;
  }) => void;
}

export const EnglishPictureGallery: React.FC<EnglishPictureGalleryProps> = ({
  childId,
  progress,
  onRecordActivity,
}) => {
  const meta = CHILD_PROFILES[childId];
  const [category, setCategory] = useState<'Tümü' | PictureEnglishCard['category']>('Tümü');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);
  const [activeLyricIdx, setActiveLyricIdx] = useState<number>(-1);

  const visibleCards = useMemo(
    () =>
      ENGLISH_PICTURE_CARDS.filter(
        (c) => category === 'Tümü' || c.category === category
      ),
    [category]
  );

  // Interactive "Find the Picture!" English game
  const [gameRound, setGameRound] = useState(0);
  const [gameStatus, setGameStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const gamePool = visibleCards.length >= 4 ? visibleCards : ENGLISH_PICTURE_CARDS;
  const gameTargetIdx = gameRound % gamePool.length;
  const gameTarget = gamePool[gameTargetIdx];
  const gameOptions = useMemo(() => {
    const picks: PictureEnglishCard[] = [gameTarget];
    let step = 1;
    while (picks.length < 4 && step < gamePool.length + 4) {
      const candidate = gamePool[(gameTargetIdx + step * 3) % gamePool.length];
      if (!picks.some((p) => p.id === candidate.id)) {
        picks.push(candidate);
      }
      step += 1;
    }
    return picks.sort((a, b) => a.id.localeCompare(b.id));
  }, [gameTarget, gamePool, gameTargetIdx]);

  const handlePlaySong = (songId: string) => {
    if (playingSongId === songId) {
      stopAllAudio();
      setPlayingSongId(null);
      setActiveLyricIdx(-1);
      return;
    }
    const song = ENGLISH_SONGS.find((s) => s.id === songId);
    if (!song) return;
    setPlayingSongId(songId);
    playSongSequence(
      song.steps,
      (idx) => setActiveLyricIdx(idx),
      () => {
        setPlayingSongId(null);
        setActiveLyricIdx(-1);
        playChime('success');
        onRecordActivity({
          module: 'İngilizce Şarkı',
          title: `${song.title} söylendi`,
          stars: 2,
        });
      }
    );
  };

  const handleFlipCard = (card: PictureEnglishCard) => {
    const nextFlipped = !flippedIds[card.id];
    setFlippedIds((prev) => ({ ...prev, [card.id]: nextFlipped }));
    playChime('tap');
    if (nextFlipped) {
      speakBrowser(card.turkish, 'tr-TR', 0.94);
    } else {
      speakBrowser(card.word, 'en-US', 0.88);
    }
    onRecordActivity({
      module: 'İngilizce Kartlar',
      title: `${card.word} (${card.turkish}) çalışıldı`,
      stars: 1,
      englishWord: card.id,
      wordsCount: 1,
    });
  };

  const handleGameGuess = (picked: PictureEnglishCard) => {
    if (picked.id === gameTarget.id) {
      setGameStatus('correct');
      playChime('success');
      speakBrowser(`Great job ${meta.name}! ${gameTarget.word}!`, 'en-US', 0.9);
      onRecordActivity({
        module: 'İngilizce Oyun',
        title: `${gameTarget.word} resmi bulundu`,
        stars: 2,
        englishWord: gameTarget.id,
        isQuiz: true,
      });
    } else {
      setGameStatus('retry');
      playChime('gentle');
      speakBrowser(`Try again! Find ${gameTarget.word}.`, 'en-US', 0.88);
    }
  };

  const bannerImage =
    category === 'Tümü'
      ? ILLUSTRATION_ASSETS.englishMusic
      : ENGLISH_CATEGORY_ART[category] ?? ILLUSTRATION_ASSETS.englishMusic;

  return (
    <div className="space-y-8">
      {/* Category Watercolor Banner + Sing-Along Songs */}
      <section className="bg-white rounded-3xl border border-[#E5E1D8] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 bg-[#F2EFE9] min-h-[220px]">
          <img
            src={bannerImage}
            alt={category === 'Tümü' ? 'İngilizce resimli kartlar ve şarkılar' : `${category} resimli kartları`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-center gap-4">
          <div>
            <p className="text-xs font-medium text-[#5B615E] tabular-nums">
              {ENGLISH_PICTURE_CARDS.length} Resimli İngilizce Kart · {progress.learnedEnglishWords.length} öğrenildi
            </p>
            <h2 className="font-display font-bold text-2xl text-[#1F2421] mt-1">
              Resimli İngilizce Kartlar &amp; Şarkılar
            </h2>
          </div>

          <div className="space-y-2.5">
            {ENGLISH_SONGS.map((song) => {
              const isPlaying = playingSongId === song.id;
              return (
                <div
                  key={song.id}
                  className="p-3.5 rounded-2xl border border-[#E5E1D8] bg-[#FAF9F6] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-sm text-[#1F2421]">
                        {song.title}
                      </h3>
                      <p className="text-xs text-[#5B615E]">{song.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePlaySong(song.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-xl cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
                      style={{ backgroundColor: isPlaying ? '#1F2421' : meta.themeColor }}
                    >
                      {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isPlaying ? 'Durdur' : 'Şarkıyı Çal'}
                    </button>
                  </div>

                  {isPlaying && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {song.steps.map((st, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors"
                          style={{
                            backgroundColor: activeLyricIdx === idx ? '#B45309' : '#FFFFFF',
                            color: activeLyricIdx === idx ? '#FFFFFF' : '#5B615E',
                          }}
                        >
                          {st.lyric}{' '}
                          <span className="opacity-75 font-normal">({st.turkishHint})</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive "Find the Picture!" English Audio Game */}
      <section className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#5B615E]">Eğlenceli Resimli Oyun</p>
            <h3 className="font-display font-bold text-xl text-[#1F2421]">
              “{gameTarget.word}” ({gameTarget.pronunciation}) resmini bul!
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakBrowser(gameTarget.word, 'en-US', 0.85)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0369A1] bg-[#EEF7FC] rounded-xl cursor-pointer min-h-[42px]"
            >
              <Volume2 className="w-4 h-4" />
              Dinle
            </button>
            <button
              type="button"
              onClick={() => {
                setGameStatus('idle');
                setGameRound((r) => r + 1);
                const next = gamePool[(gameRound + 1) % gamePool.length];
                speakBrowser(next.word, 'en-US', 0.85);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl cursor-pointer min-h-[42px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Sıradaki
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {gameOptions.map((opt) => {
            const isCorrectShown = gameStatus === 'correct' && opt.id === gameTarget.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={gameStatus === 'correct'}
                onClick={() => handleGameGuess(opt)}
                className="rounded-2xl border p-4 flex flex-col items-center justify-center gap-1.5 min-h-[108px] transition-transform hover:-translate-y-0.5 cursor-pointer"
                style={{
                  backgroundColor: isCorrectShown ? '#EDF7F5' : opt.bgTint,
                  borderColor: isCorrectShown ? '#0F766E' : '#E5E1D8',
                }}
              >
                <span className="text-4xl leading-none" role="img" aria-label={opt.turkish}>
                  {opt.picture}
                </span>
                <span className="text-xs font-semibold text-[#1F2421]">{opt.turkish}</span>
              </button>
            );
          })}
        </div>

        {gameStatus === 'correct' && (
          <p className="text-sm font-semibold text-[#0F766E] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Harikasın {meta.name}! “{gameTarget.word}” = {gameTarget.turkish} (+2 yıldız)
          </p>
        )}
        {gameStatus === 'retry' && (
          <p className="text-sm font-medium text-[#C94C5F]">
            Tekrar dinleyip başka bir resme dokunabilirsin!
          </p>
        )}
      </section>

      {/* Category Filter + 66 Illustrated Flip Flashcards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display font-bold text-2xl text-[#1F2421]">
            Kelime Kartları ({visibleCards.length})
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F2EFE9] rounded-xl border border-[#E5E1D8]">
            {ENGLISH_PICTURE_CATEGORIES.map((cat) => {
              const count =
                cat === 'Tümü'
                  ? ENGLISH_PICTURE_CARDS.length
                  : ENGLISH_PICTURE_CARDS.filter((c) => c.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    category === cat ? 'bg-white text-[#1F2421]' : 'text-[#5B615E]'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleCards.map((card) => {
            const flipped = Boolean(flippedIds[card.id]);
            const learned = progress.learnedEnglishWords.includes(card.id);
            return (
              <div key={card.id} className="flip-scene h-56">
                <div
                  onClick={() => handleFlipCard(card)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleFlipCard(card);
                    }
                  }}
                  className={`flip-card w-full h-full cursor-pointer ${flipped ? 'is-flipped' : ''}`}
                >
                  {/* Front: Big fun picture + English word + instant speaker */}
                  <div className="flip-face absolute inset-0 bg-white rounded-2xl border border-[#E5E1D8] p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#5B615E] truncate">
                        {card.category} {learned ? '· Öğrenildi' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playChime('tap');
                          speakBrowser(card.word, 'en-US', 0.86);
                        }}
                        aria-label={`${card.word} dinle`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0369A1] bg-[#EEF7FC] rounded-lg cursor-pointer shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Dinle
                      </button>
                    </div>

                    <div className="flex items-center gap-4 px-1">
                      <div
                        className="w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 border border-black/5 relative"
                        style={{ backgroundColor: card.bgTint }}
                      >
                        <span className="text-5xl leading-none" role="img" aria-label={card.turkish}>
                          {card.picture}
                        </span>
                        {card.swatch && (
                          <span
                            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white shadow-xs"
                            style={{ backgroundColor: card.swatch }}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="min-w-0 text-left">
                        <p className="font-display font-bold text-2xl text-[#1F2421] leading-tight">
                          {card.word}
                        </p>
                        <p className="text-xs text-[#5B615E] mt-1">
                          Okunuşu: <strong className="text-[#1F2421]">{card.pronunciation}</strong>
                        </p>
                        {card.countDots && (
                          <div className="flex flex-wrap gap-1 mt-1.5" aria-hidden="true">
                            {Array.from({ length: card.countDots }).map((_, idx) => (
                              <span
                                key={idx}
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: meta.themeColor }}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="text-[11px] text-center font-semibold" style={{ color: meta.themeColor }}>
                      Türkçesini ve cümleyi görmek için dokun
                    </p>
                  </div>

                  {/* Back: Turkish meaning + example sentence + instant EN speaker */}
                  <div
                    className="flip-face flip-back absolute inset-0 rounded-2xl border p-5 flex flex-col justify-between"
                    style={{ backgroundColor: meta.softBg, borderColor: meta.borderColor }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#5B615E]">Türkçe Anlamı</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakBrowser(card.sentenceEn, 'en-US', 0.86);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#0369A1] bg-white rounded-lg cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Cümle
                      </button>
                    </div>
                    <div className="text-center space-y-1">
                      <p className="text-3xl leading-none" role="img" aria-label={card.turkish}>
                        {card.picture}
                      </p>
                      <p className="font-display font-bold text-2xl text-[#1F2421]">
                        {card.turkish}
                      </p>
                      <p className="text-xs text-[#1F2421] font-medium">
                        “{card.sentenceEn}”
                      </p>
                      <p className="text-[11px] text-[#5B615E]">{card.sentenceTr}</p>
                    </div>
                    <span className="text-[11px] text-center text-[#5B615E]">
                      Tekrar çevirmek için dokun
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
