import React, { useEffect, useState } from 'react';
import { Award, BookOpen, Camera, Home, Moon, Palette, RefreshCw, Volume2, X } from 'lucide-react';
import type {
  AppState,
  ChildId,
  HomeworkSheet,
  NavSection,
  SavedDrawing,
  StoryItem,
} from './types/app';
import { CHILD_PROFILES } from './data/curriculum';
import {
  addCustomStory,
  addHomeworkSheet,
  addMinutesToChild,
  createDefaultChildProgress,
  deleteHomeworkSheet,
  loadAppState,
  markHomeworkExerciseDone,
  recordActivity,
  saveAppState,
} from './utils/storage';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeHub } from './components/HomeHub';
import { ReadingAndSoundModule, type ReadingTab } from './components/ReadingAndSoundModule';
import { ElifbaModule } from './components/ElifbaModule';
import { HomeworkModule } from './components/HomeworkModule';
import { DrawingStudio } from './components/DrawingStudio';
import { StoriesModule } from './components/StoriesModule';
import { ParentDashboard } from './components/ParentDashboard';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useAppUpdate } from './hooks/useAppUpdate';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [section, setSection] = useState<NavSection>('home');
  const [readingTab, setReadingTab] = useState<ReadingTab>('syllables');
  const [toast, setToast] = useState<string | null>(null);
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState(false);
  const [openedViaUpdateLink, setOpenedViaUpdateLink] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('update') === 'latest';
  });
  const { currentVersion, hasNewVersion, updating, applyUpdate } = useAppUpdate();

  // Persist to localStorage on every state update
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Track active minutes gently while a child profile is open
  useEffect(() => {
    if (!state.activeChild || section === 'parent') return;
    const childId = state.activeChild;
    const interval = window.setInterval(() => {
      setState((prev) => addMinutesToChild(prev, childId, 1));
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [state.activeChild, section]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 3400);
  };

  const handleSelectChild = (id: ChildId) => {
    setState((prev) => ({ ...prev, activeChild: id }));
    setSection('home');
  };

  const handleNavigate = (next: NavSection, subTab?: string) => {
    if (next === 'reading' && subTab) {
      setReadingTab(subTab as ReadingTab);
    }
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordActivity = (payload: {
    module: string;
    title: string;
    stars: number;
    turkishLetter?: string;
    elifbaLetter?: string;
    englishWord?: string;
    syllableWord?: string;
    storyId?: string;
    isQuiz?: boolean;
    isPronunciation?: boolean;
    wordsCount?: number;
    drawing?: SavedDrawing;
  }) => {
    const childId = state.activeChild;
    if (!childId) return;
    setState((prev) => {
      const res = recordActivity(prev, childId, payload);
      if (res.newlyEarnedBadges.length > 0) {
        showToast(`Yeni rozet kazanıldı: ${res.newlyEarnedBadges.join(', ')}!`);
      }
      return res.state;
    });
  };

  const handleSaveDrawing = (drawing: SavedDrawing) => {
    handleRecordActivity({
      module: 'Resim Atölyesi',
      title: `${drawing.templateName} çizimi kaydedildi`,
      stars: 3,
      drawing,
    });
  };

  const handleAddCustomStory = (story: StoryItem) => {
    setState((prev) => addCustomStory(prev, story));
  };

  const handleAddHomeworkSheet = (sheet: HomeworkSheet) => {
    setState((prev) => addHomeworkSheet(prev, sheet));
  };

  const handleDeleteHomeworkSheet = (sheetId: string) => {
    setState((prev) => deleteHomeworkSheet(prev, sheetId));
  };

  const handleCompleteHomeworkExercise = (sheetId: string, exerciseId: string, title: string) => {
    const childId = state.activeChild;
    if (!childId) return;
    setState((prev) => {
      const marked = markHomeworkExerciseDone(prev, sheetId, exerciseId);
      const res = recordActivity(marked, childId, {
        module: 'Ödev Asistanı',
        title,
        stars: 2,
        isQuiz: true,
      });
      if (res.newlyEarnedBadges.length > 0) {
        showToast(`Yeni rozet kazanıldı: ${res.newlyEarnedBadges.join(', ')}!`);
      }
      return res.state;
    });
  };

  const handleUpdateGoals = (
    childId: ChildId,
    goals: { dailyGoalActivities: number; dailyGoalStories: number; dailyGoalMinutes: number }
  ) => {
    setState((prev) => ({
      ...prev,
      children: {
        ...prev.children,
        [childId]: {
          ...prev.children[childId],
          ...goals,
        },
      },
    }));
  };

  const handleResetChild = (childId: ChildId) => {
    setState((prev) => ({
      ...prev,
      children: {
        ...prev.children,
        [childId]: createDefaultChildProgress(CHILD_PROFILES[childId].age),
      },
    }));
    showToast(`${CHILD_PROFILES[childId].fullName} ilerleme kayıtları sıfırlandı.`);
  };

  const handleImportBackup = (imported: AppState): boolean => {
    if (
      !imported ||
      typeof imported !== 'object' ||
      !imported.children ||
      !imported.children.mihra ||
      !imported.children.meryem ||
      !Array.isArray(imported.customStories)
    ) {
      return false;
    }
    setState({
      ...imported,
      homeworkSheets: Array.isArray(imported.homeworkSheets) ? imported.homeworkSheets : [],
      activeChild: imported.activeChild === 'mihra' || imported.activeChild === 'meryem' ? imported.activeChild : 'mihra',
    });
    showToast('Gelişim yedeği başarıyla yüklendi!');
    return true;
  };

  const dismissUpdateBanner = () => {
    setUpdateBannerDismissed(true);
    setOpenedViaUpdateLink(false);
    if (typeof window !== 'undefined' && window.location.search.includes('update=')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('update');
      window.history.replaceState({}, '', url.toString());
    }
  };

  const showUpdateBanner = !updateBannerDismissed && (openedViaUpdateLink || hasNewVersion);

  // Profile selection screen when no child is active and not in Parent Dashboard
  if (!state.activeChild && section !== 'parent') {
    return (
      <div className="min-h-dvh bg-[#FAF9F6]">
        {showUpdateBanner && (
          <div className="max-w-[1180px] mx-auto px-5 md:px-6 pt-4">
            <div className="bg-[#EDF7F5] border border-[#B8DED8] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-bold text-[#0F766E]">
                  {hasNewVersion ? 'Yeni güncelleme hazır!' : 'Güncelleme bağlantısı açıldı'}
                </p>
                <p className="text-xs text-[#1F2421]">
                  En yeni kelimeler, masallar ve boyama sayfalarını yüklemek için dokunun.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={applyUpdate}
                  disabled={updating}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-xl hover:opacity-90 disabled:opacity-60 cursor-pointer min-h-[40px]"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${updating ? 'animate-spin' : ''}`} />
                  {updating ? 'Yükleniyor...' : 'Güncellemeyi Yükle'}
                </button>
                <button
                  type="button"
                  onClick={dismissUpdateBanner}
                  aria-label="Kapat"
                  className="p-2 text-[#5B615E] hover:text-[#1F2421] cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
        <WelcomeScreen
          childrenProgress={state.children}
          onSelectChild={handleSelectChild}
          onOpenParent={() => setSection('parent')}
        />
      </div>
    );
  }

  const activeChild: ChildId = state.activeChild ?? 'mihra';
  const childProgress = state.children[activeChild];
  const childMeta = CHILD_PROFILES[activeChild];

  const navItems: { id: NavSection; label: string; shortLabel: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: 'Ana Sayfa', shortLabel: 'Ana Sayfa', icon: Home },
    { id: 'reading', label: 'Okuma & Ses', shortLabel: 'Okuma', icon: Volume2 },
    { id: 'elifba', label: 'Elifba', shortLabel: 'Elifba', icon: Moon },
    { id: 'homework', label: 'Ödevler', shortLabel: 'Ödev', icon: Camera },
    { id: 'atelier', label: 'Atölye', shortLabel: 'Atölye', icon: Palette },
    { id: 'stories', label: 'Masallar', shortLabel: 'Masal', icon: BookOpen },
  ];

  return (
    <div className="min-h-dvh bg-[#FAF9F6] text-[#1F2421] flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E5E1D8] pt-[env(safe-area-inset-top)]">
        <div className="max-w-[1180px] mx-auto px-5 md:px-6 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand wordmark (single text element) */}
          <button
            type="button"
            onClick={() => {
              setState((prev) => ({ ...prev, activeChild: null }));
              setSection('home');
            }}
            className="font-display font-bold text-lg tracking-tight text-[#1F2421] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] flex items-center"
          >
            Minik Kaşifler
          </button>

          {/* Zone 2: 5 concise single-line nav links (desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5B615E]">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  section === item.id
                    ? 'text-[#1F2421] font-semibold border-b-2'
                    : 'hover:text-[#1F2421]'
                }`}
                style={{
                  borderColor: section === item.id ? childMeta.themeColor : 'transparent',
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => setSection(section === 'parent' ? 'home' : 'parent')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1F2421] rounded-xl hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            {section === 'parent' ? `${childMeta.name}’ya Dön` : 'Ebeveyn Paneli'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1180px] mx-auto px-5 md:px-6 py-6 md:py-10 pb-24 md:pb-10">
        {showUpdateBanner && (
          <div className="mb-6 bg-[#EDF7F5] border border-[#B8DED8] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-bold text-[#0F766E]">
                {hasNewVersion ? 'Yeni güncelleme hazır!' : 'Güncelleme bağlantısı açıldı'}
              </p>
              <p className="text-xs text-[#1F2421]">
                En yeni kelimeler, masallar ve boyama sayfalarını yüklemek için dokunun.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={applyUpdate}
                disabled={updating}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-xl hover:opacity-90 disabled:opacity-60 cursor-pointer min-h-[40px]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${updating ? 'animate-spin' : ''}`} />
                {updating ? 'Yükleniyor...' : 'Güncellemeyi Yükle'}
              </button>
              <button
                type="button"
                onClick={dismissUpdateBanner}
                aria-label="Kapat"
                className="p-2 text-[#5B615E] hover:text-[#1F2421] cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {section === 'home' && (
          <HomeHub
            childId={activeChild}
            progress={childProgress}
            onNavigate={handleNavigate}
            onRecordActivity={handleRecordActivity}
          />
        )}

        {section === 'reading' && (
          <ReadingAndSoundModule
            childId={activeChild}
            progress={childProgress}
            initialTab={readingTab}
            onRecordActivity={handleRecordActivity}
          />
        )}

        {section === 'elifba' && (
          <ElifbaModule
            childId={activeChild}
            progress={childProgress}
            onRecordActivity={handleRecordActivity}
          />
        )}

        {section === 'homework' && (
          <HomeworkModule
            childId={activeChild}
            sheets={state.homeworkSheets}
            onAddSheet={handleAddHomeworkSheet}
            onDeleteSheet={handleDeleteHomeworkSheet}
            onCompleteExercise={handleCompleteHomeworkExercise}
            onRecordActivity={handleRecordActivity}
          />
        )}

        {section === 'atelier' && (
          <DrawingStudio
            childId={activeChild}
            progress={childProgress}
            onSaveDrawing={handleSaveDrawing}
          />
        )}

        {section === 'stories' && (
          <StoriesModule
            childId={activeChild}
            progress={childProgress}
            customStories={state.customStories}
            onAddCustomStory={handleAddCustomStory}
            onRecordActivity={handleRecordActivity}
          />
        )}

        {section === 'parent' && (
          <ParentDashboard
            childrenProgress={state.children}
            fullState={state}
            onUpdateGoals={handleUpdateGoals}
            onResetChild={handleResetChild}
            onImportBackup={handleImportBackup}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="border-t border-[#E5E1D8] mt-8 pb-20 md:pb-0">
        <div className="max-w-[1180px] mx-auto px-5 md:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5B615E]">
          <span className="tabular-nums">
            Mihra (4 yaş) ve Meryem Hira (5 yaş) için hazırlandı · v{currentVersion}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={applyUpdate}
              disabled={updating}
              className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E] hover:underline cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${updating ? 'animate-spin' : ''}`} />
              {updating ? 'Yükleniyor...' : 'Güncelle'}
            </button>
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => {
                const other: ChildId = activeChild === 'mihra' ? 'meryem' : 'mihra';
                handleSelectChild(other);
              }}
              className="font-semibold text-[#1F2421] hover:underline cursor-pointer"
            >
              {activeChild === 'mihra' ? 'Meryem Hira profiline geç' : 'Mihra profiline geç'}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (Thumb-zone ergonomic navigation) */}
      <nav
        aria-label="Ana menü"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E1D8] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-6 h-16 items-center px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className="min-h-[48px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
                style={{ color: active ? childMeta.themeColor : '#5B615E' }}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-tight leading-none whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />

      {/* Badge / Notification Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#1F2421] text-white text-sm font-semibold shadow-lg"
        >
          <Award className="w-4 h-4 text-[#FBBF24] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
