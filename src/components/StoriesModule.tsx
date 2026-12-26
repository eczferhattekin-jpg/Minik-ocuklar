import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Heart, Pause, Play, Plus, Volume2 } from 'lucide-react';
import type { ChildId, ChildProgress, StoryItem } from '../types/app';
import { CHILD_PROFILES, ILLUSTRATION_ASSETS } from '../data/curriculum';
import { EXPANDED_STORIES } from '../data/expandedContent';
import { playChime, prefetchGeminiTTS, speakWithGeminiTTS, stopAllAudio } from '../utils/audio';

interface StoriesModuleProps {
  childId: ChildId;
  progress: ChildProgress;
  customStories: StoryItem[];
  onAddCustomStory: (story: StoryItem) => void;
  onRecordActivity: (payload: {
    module: string;
    title: string;
    stars: number;
    storyId: string;
  }) => void;
}

export const StoriesModule: React.FC<StoriesModuleProps> = ({
  childId,
  progress,
  customStories,
  onAddCustomStory,
  onRecordActivity,
}) => {
  const meta = CHILD_PROFILES[childId];
  const [filter, setFilter] = useState<'all' | 'masal' | 'adab'>('all');
  const allStories = [...customStories, ...EXPANDED_STORIES];
  const masalCount = allStories.filter((s) => s.category === 'masal').length;
  const adabCount = allStories.filter((s) => s.category === 'adab').length;
  const filtered = allStories.filter((s) => filter === 'all' || s.category === filter);

  const [activeStoryId, setActiveStoryId] = useState<string>(allStories[0].id);
  const activeStory = filtered.find((s) => s.id === activeStoryId) ?? filtered[0] ?? allStories[0];

  const [isReading, setIsReading] = useState(false);
  const [activeParaIdx, setActiveParaIdx] = useState<number>(-1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [showCreator, setShowCreator] = useState(false);
  const [newCategory, setNewCategory] = useState<'masal' | 'adab'>('adab');
  const [newTheme, setNewTheme] = useState('Oyuncakları toplamak ve teşekkür etmek');

  const narrationTokenRef = useRef(0);

  useEffect(() => {
    return () => {
      narrationTokenRef.current += 1;
      stopAllAudio();
    };
  }, [activeStoryId]);

  const stopNarration = () => {
    narrationTokenRef.current += 1;
    stopAllAudio();
    setIsReading(false);
    setActiveParaIdx(-1);
  };

  const handleReadParagraph = async (index: number) => {
    const text = activeStory.paragraphs[index];
    if (!text) return;
    const token = narrationTokenRef.current + 1;
    narrationTokenRef.current = token;
    setIsReading(true);
    setActiveParaIdx(index);

    const nextText = activeStory.paragraphs[index + 1];
    if (nextText) {
      prefetchGeminiTTS(
        nextText,
        'tr-TR',
        'Warm, tender, soothing Turkish children storybook narrator'
      );
    }

    await speakWithGeminiTTS(
      text,
      'tr-TR',
      'Warm, tender, soothing Turkish children storybook narrator',
      () => {
        if (narrationTokenRef.current !== token) return;
        if (index + 1 < activeStory.paragraphs.length) {
          handleReadParagraph(index + 1);
        } else {
          setIsReading(false);
          setActiveParaIdx(-1);
          playChime('success');
          onRecordActivity({
            module: activeStory.category === 'adab' ? 'Adabı Muaşeret' : 'Günlük Masal',
            title: `${activeStory.title} dinlendi`,
            stars: 3,
            storyId: activeStory.id,
          });
        }
      }
    );
  };

  const handleToggleFullRead = () => {
    if (isReading) {
      stopNarration();
    } else {
      handleReadParagraph(0);
    }
  };

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenError(null);
    setIsGenerating(true);
    try {
      const resp = await fetch('/api/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childTarget: childId,
          category: newCategory,
          theme: newTheme,
        }),
      });
      const data = (await resp.json()) as StoryItem & { error?: string };
      if (!resp.ok) {
        setGenError(data.error || 'Hikaye şu an oluşturulamadı.');
        return;
      }
      const created: StoryItem = { ...data, isCustom: true };
      onAddCustomStory(created);
      setActiveStoryId(created.id);
      setShowCreator(false);
      playChime('success');
    } catch {
      setGenError('Bağlantı sırasında bir sorun oluştu. Tekrar deneyin.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="bg-white rounded-3xl border border-[#E5E1D8] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-7 md:p-9 flex flex-col justify-center gap-4">
          <p className="text-xs font-medium text-[#5B615E] tabular-nums">
            Sesli Masal Kütüphanesi · {progress.storiesListened.length} hikaye dinlendi
          </p>
          <h1 className="font-display font-bold text-3xl text-[#1F2421]">
            Günlük Masallar &amp; Adabı Muaşeret
          </h1>
          <p className="text-sm leading-relaxed text-[#5B615E] max-w-[54ch]">
            {meta.name} için sesli okunabilen tatlı masallar ve selamlaşma, paylaşma, sofra adabı gibi güzel davranışları eğlenceli dille anlatan öyküler.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#F2EFE9] rounded-xl border border-[#E5E1D8]">
              {[
                { id: 'all' as const, label: `Tümü (${allStories.length})` },
                { id: 'masal' as const, label: `Günlük Masallar (${masalCount})` },
                { id: 'adab' as const, label: `Adabı Muaşeret (${adabCount})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    stopNarration();
                    setFilter(t.id);
                    const nextList = allStories.filter((s) => t.id === 'all' || s.category === t.id);
                    if (nextList.length > 0 && !nextList.some((s) => s.id === activeStoryId)) {
                      setActiveStoryId(nextList[0].id);
                    }
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    filter === t.id ? 'bg-white text-[#1F2421]' : 'text-[#5B615E]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowCreator((s) => !s)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1F2421] bg-white border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Özel Hikaye Yazdır
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 bg-[#F2EFE9] min-h-[200px]">
          <img
            src={ILLUSTRATION_ASSETS.storiesBedtime}
            alt="Masal okuyan tavşan ve baykuş suluboya illüstrasyonu"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Optional custom story form */}
      {showCreator && (
        <form
          onSubmit={handleCreateStory}
          className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-7 space-y-4"
        >
          <h2 className="font-display font-bold text-lg text-[#1F2421]">
            {meta.name} İçin Yeni Bir Hikaye Oluştur
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-semibold text-[#5B615E] block">Hikaye Türü</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as 'masal' | 'adab')}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E1D8] bg-[#FAF9F6]"
              >
                <option value="adab">Adabı Muaşeret</option>
                <option value="masal">Günlük Masal</option>
              </select>
            </div>
            <div className="md:col-span-6 space-y-1.5">
              <label className="text-xs font-semibold text-[#5B615E] block">Konu</label>
              <input
                type="text"
                value={newTheme}
                onChange={(e) => setNewTheme(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E1D8] bg-[#FAF9F6]"
                placeholder="Örn: Büyüklerimizi selamlamak ve yardım etmek"
              />
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full px-5 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-92 disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: meta.themeColor }}
              >
                {isGenerating ? 'Hazırlanıyor...' : 'Hikayeyi Oluştur'}
              </button>
            </div>
          </div>
          {genError && <p className="text-xs text-[#C94C5F]">{genError}</p>}
        </form>
      )}

      {/* Split Library + Active Audio Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2.5 lg:max-h-[580px] lg:overflow-y-auto soft-scroll lg:pr-1">
          {filtered.map((story) => {
            const selected = story.id === activeStory.id;
            const listened = progress.storiesListened.includes(story.id);
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => {
                  stopNarration();
                  setActiveStoryId(story.id);
                }}
                className="w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer space-y-1"
                style={{
                  backgroundColor: selected ? meta.softBg : '#FFFFFF',
                  borderColor: selected ? meta.themeColor : '#E5E1D8',
                }}
              >
                <div className="flex items-center justify-between text-xs text-[#5B615E]">
                  <span>
                    {story.category === 'adab' ? 'Adabı Muaşeret' : 'Günlük Masal'} ·{' '}
                    {story.readMinutes} dk
                  </span>
                  {listened && <Heart className="w-3.5 h-3.5 text-[#C94C5F] fill-[#C94C5F]" />}
                </div>
                <p className="font-display font-bold text-base text-[#1F2421]">{story.title}</p>
              </button>
            );
          })}
        </div>

        <article className="lg:col-span-8 bg-white rounded-3xl border border-[#E5E1D8] p-7 md:p-9 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E1D8] pb-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#5B615E]">
                {activeStory.category === 'adab' ? 'Adabı Muaşeret Hikayesi' : 'Günlük Masal'} ·{' '}
                {activeStory.readMinutes} dk okuma
              </p>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-[#1F2421]">
                {activeStory.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleToggleFullRead}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-92 cursor-pointer whitespace-nowrap shrink-0"
              style={{ backgroundColor: isReading ? '#1F2421' : meta.themeColor }}
            >
              {isReading ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isReading ? 'Okumayı Durdur' : 'Sesli Oku'}
            </button>
          </div>

          <div className="space-y-4">
            {activeStory.paragraphs.map((para, idx) => {
              const active = activeParaIdx === idx;
              return (
                <div
                  key={idx}
                  onClick={() => handleReadParagraph(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') handleReadParagraph(idx);
                  }}
                  className="p-4 rounded-2xl border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? meta.softBg : '#FAF9F6',
                    borderColor: active ? meta.themeColor : 'transparent',
                  }}
                >
                  <p className="text-[16px] leading-relaxed text-[#1F2421]">{para}</p>
                  {active && (
                    <span
                      className="inline-flex items-center gap-1 text-xs font-semibold mt-2"
                      style={{ color: meta.themeColor }}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Sesli okunuyor...
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-5 rounded-2xl bg-[#FEF6E4] border border-[#F3D9A4] flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#B45309]">Günün Güzel Mesajı</p>
              <p className="text-sm text-[#1F2421] mt-0.5">{activeStory.moral}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
