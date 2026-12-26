import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { ChildId, ChildProgress } from '../types/app';
import { CHILD_PROFILES, ILLUSTRATION_ASSETS } from '../data/curriculum';
import { getTodayStat } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface WelcomeScreenProps {
  childrenProgress: Record<ChildId, ChildProgress>;
  onSelectChild: (id: ChildId) => void;
  onOpenParent: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  childrenProgress,
  onSelectChild,
  onOpenParent,
}) => {
  const profiles: ChildId[] = ['mihra', 'meryem'];

  return (
    <div className="min-h-dvh bg-[#FAF9F6] text-[#1F2421] flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {/* Clean minimalist welcome top bar */}
      <header className="w-full max-w-[1180px] mx-auto px-5 md:px-6 py-4 flex items-center justify-between gap-3">
        <span className="font-display font-bold text-lg md:text-xl tracking-tight text-[#1F2421] whitespace-nowrap shrink-0">
          Minik Kaşifler
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onOpenParent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1F2421] bg-white border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
            <span className="hidden sm:inline">Ebeveyn Paneli</span>
            <span className="sm:hidden">Ebeveyn</span>
          </button>
        </div>
      </header>

      {/* Hero storybook garden band */}
      <main className="flex-1 w-full max-w-[1180px] mx-auto px-6 pb-16 pt-2 flex flex-col justify-center gap-10">
        <section className="relative rounded-3xl overflow-hidden border border-[#E5E1D8] bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[280px]">
            <div className="lg:col-span-6 p-8 md:p-11 flex flex-col justify-center gap-4">
              <p className="text-xs font-medium text-[#5B615E] tracking-wide">
                Mihra · 4 yaş &nbsp;/&nbsp; Meryem Hira · 5 yaş
              </p>
              <h1 className="font-display font-bold text-[clamp(2rem,3.6vw,3.15rem)] leading-[1.08] tracking-tight text-[#1F2421]">
                Bugün hangi kaşifimiz öğrenmeye başlıyor?
              </h1>
              <p className="text-[15px] leading-relaxed text-[#5B615E] max-w-[52ch]">
                Türkçe harfler, hece birleştirme, sesli telaffuz asistanı, İngilizce şarkılı kartlar, Elifba oyunları, resim atölyesi ve sesli masallar her biriniz için özel hazırlandı.
              </p>
            </div>
            <div className="lg:col-span-6 relative min-h-[220px] bg-[#F2EFE9]">
              <img
                src={ILLUSTRATION_ASSETS.heroGarden}
                alt="Güneşli bahçede ahşap harf küpleri ve masal kitabı"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Two personalized profile entry cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {profiles.map((id) => {
            const meta = CHILD_PROFILES[id];
            const prog = childrenProgress[id];
            const today = getTodayStat(prog);
            return (
              <div
                key={id}
                className="group bg-white rounded-3xl border border-[#E5E1D8] p-7 md:p-8 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 border"
                    style={{
                      backgroundColor: meta.softBg,
                      borderColor: meta.borderColor,
                    }}
                  >
                    <img
                      src={meta.avatar}
                      alt={meta.fullName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-2 min-w-0">
                    <p className="text-xs font-medium text-[#5B615E] tabular-nums">
                      {meta.age} yaş · {prog.stars} yıldız · {prog.badges.length} rozet
                    </p>
                    <h2 className="font-display font-bold text-2xl md:text-3xl text-[#1F2421]">
                      {meta.welcomeHeadline}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#5B615E]">
                      {meta.welcomeMessage}
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#E5E1D8] flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-[#5B615E] tabular-nums">
                    Bugün: {today.activitiesCompleted}/{prog.dailyGoalActivities} aktivite · {today.minutes} dk
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectChild(id)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-xl transition-opacity hover:opacity-92 whitespace-nowrap shrink-0 cursor-pointer"
                    style={{ backgroundColor: meta.themeColor }}
                  >
                    {meta.name} ile Başla
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
};
