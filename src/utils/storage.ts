import type {
  AppState,
  ChildId,
  ChildProgress,
  DailyStat,
  HomeworkSheet,
  SavedDrawing,
  StoryItem,
} from '../types/app';
import { BADGE_DEFINITIONS } from '../data/curriculum';

const STORAGE_KEY = 'minik_kasifler_family_state_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLastNDaysKeys(n = 7): { key: string; label: string }[] {
  const days = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const list: { key: string; label: string }[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    list.push({ key, label: i === 0 ? 'Bugün' : days[dt.getDay()] });
  }
  return list;
}

export function createDefaultChildProgress(age: number): ChildProgress {
  const today = getTodayKey();
  return {
    stars: 0,
    learnedTurkishLetters: [],
    learnedElifbaLetters: [],
    learnedEnglishWords: [],
    completedSyllableWords: [],
    completedQuizzes: 0,
    pronunciationChecks: 0,
    storiesListened: [],
    dailyGoalActivities: age === 4 ? 3 : 5,
    dailyGoalStories: 1,
    dailyGoalMinutes: age === 4 ? 15 : 20,
    dailyStats: {
      [today]: {
        date: today,
        minutes: 0,
        activitiesCompleted: 0,
        storiesRead: 0,
        wordsPracticed: 0,
      },
    },
    badges: [],
    activityLog: [],
    drawings: [],
    lastPlayedDate: today,
  };
}

export function createInitialState(): AppState {
  return {
    activeChild: null,
    children: {
      mihra: createDefaultChildProgress(4),
      meryem: createDefaultChildProgress(5),
    },
    customStories: [],
    homeworkSheets: [],
  };
}

function sanitizeChildProgress(raw: Partial<ChildProgress> | undefined, age: number): ChildProgress {
  const defaults = createDefaultChildProgress(age);
  if (!raw || typeof raw !== 'object') return defaults;
  return {
    stars: typeof raw.stars === 'number' && Number.isFinite(raw.stars) ? raw.stars : 0,
    learnedTurkishLetters: Array.isArray(raw.learnedTurkishLetters) ? raw.learnedTurkishLetters : [],
    learnedElifbaLetters: Array.isArray(raw.learnedElifbaLetters) ? raw.learnedElifbaLetters : [],
    learnedEnglishWords: Array.isArray(raw.learnedEnglishWords) ? raw.learnedEnglishWords : [],
    completedSyllableWords: Array.isArray(raw.completedSyllableWords) ? raw.completedSyllableWords : [],
    completedQuizzes: typeof raw.completedQuizzes === 'number' ? raw.completedQuizzes : 0,
    pronunciationChecks: typeof raw.pronunciationChecks === 'number' ? raw.pronunciationChecks : 0,
    storiesListened: Array.isArray(raw.storiesListened) ? raw.storiesListened : [],
    dailyGoalActivities:
      typeof raw.dailyGoalActivities === 'number' && raw.dailyGoalActivities > 0
        ? raw.dailyGoalActivities
        : defaults.dailyGoalActivities,
    dailyGoalStories:
      typeof raw.dailyGoalStories === 'number' && raw.dailyGoalStories > 0
        ? raw.dailyGoalStories
        : defaults.dailyGoalStories,
    dailyGoalMinutes:
      typeof raw.dailyGoalMinutes === 'number' && raw.dailyGoalMinutes > 0
        ? raw.dailyGoalMinutes
        : defaults.dailyGoalMinutes,
    dailyStats:
      raw.dailyStats && typeof raw.dailyStats === 'object' && !Array.isArray(raw.dailyStats)
        ? raw.dailyStats
        : defaults.dailyStats,
    badges: Array.isArray(raw.badges) ? raw.badges : [],
    activityLog: Array.isArray(raw.activityLog) ? raw.activityLog : [],
    drawings: Array.isArray(raw.drawings) ? raw.drawings : [],
    lastPlayedDate: typeof raw.lastPlayedDate === 'string' ? raw.lastPlayedDate : defaults.lastPlayedDate,
  };
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      activeChild:
        parsed?.activeChild === 'mihra' || parsed?.activeChild === 'meryem'
          ? parsed.activeChild
          : null,
      children: {
        mihra: sanitizeChildProgress(parsed?.children?.mihra, 4),
        meryem: sanitizeChildProgress(parsed?.children?.meryem, 5),
      },
      customStories: Array.isArray(parsed?.customStories) ? parsed.customStories : [],
      homeworkSheets: Array.isArray(parsed?.homeworkSheets) ? parsed.homeworkSheets : [],
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded — skip silently so UI keeps working
  }
}

export function getTodayStat(progress: ChildProgress): DailyStat {
  const today = getTodayKey();
  const statsMap =
    progress?.dailyStats && typeof progress.dailyStats === 'object' ? progress.dailyStats : {};
  return (
    statsMap[today] ?? {
      date: today,
      minutes: 0,
      activitiesCompleted: 0,
      storiesRead: 0,
      wordsPracticed: 0,
    }
  );
}

export function evaluateBadges(progress: ChildProgress): { updated: ChildProgress; newlyEarned: string[] } {
  const newlyEarned: string[] = [];
  const nextBadges = new Set(progress.badges);
  for (const badge of BADGE_DEFINITIONS) {
    if (!nextBadges.has(badge.id) && badge.check(progress)) {
      nextBadges.add(badge.id);
      newlyEarned.push(badge.title);
    }
  }
  return {
    updated: {
      ...progress,
      badges: Array.from(nextBadges),
    },
    newlyEarned,
  };
}

export function addMinutesToChild(state: AppState, childId: ChildId, minutesToAdd: number): AppState {
  const today = getTodayKey();
  const prev = state.children[childId];
  const stat = getTodayStat(prev);
  const nextChild: ChildProgress = {
    ...prev,
    lastPlayedDate: today,
    dailyStats: {
      ...prev.dailyStats,
      [today]: {
        ...stat,
        minutes: stat.minutes + minutesToAdd,
      },
    },
  };
  return {
    ...state,
    children: {
      ...state.children,
      [childId]: nextChild,
    },
  };
}

export function recordActivity(
  state: AppState,
  childId: ChildId,
  payload: {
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
  }
): { state: AppState; newlyEarnedBadges: string[] } {
  const today = getTodayKey();
  const prev = state.children[childId];
  const stat = getTodayStat(prev);

  const uniquePush = (arr: string[], item?: string) =>
    item && !arr.includes(item) ? [...arr, item] : arr;

  let nextChild: ChildProgress = {
    ...prev,
    stars: prev.stars + payload.stars,
    learnedTurkishLetters: uniquePush(prev.learnedTurkishLetters, payload.turkishLetter),
    learnedElifbaLetters: uniquePush(prev.learnedElifbaLetters, payload.elifbaLetter),
    learnedEnglishWords: uniquePush(prev.learnedEnglishWords, payload.englishWord),
    completedSyllableWords: uniquePush(prev.completedSyllableWords, payload.syllableWord),
    storiesListened: uniquePush(prev.storiesListened, payload.storyId),
    completedQuizzes: prev.completedQuizzes + (payload.isQuiz ? 1 : 0),
    pronunciationChecks: prev.pronunciationChecks + (payload.isPronunciation ? 1 : 0),
    drawings: payload.drawing ? [payload.drawing, ...prev.drawings].slice(0, 12) : prev.drawings,
    lastPlayedDate: today,
    dailyStats: {
      ...prev.dailyStats,
      [today]: {
        ...stat,
        activitiesCompleted: stat.activitiesCompleted + 1,
        storiesRead: stat.storiesRead + (payload.storyId ? 1 : 0),
        wordsPracticed: stat.wordsPracticed + (payload.wordsCount ?? 0),
      },
    },
    activityLog: [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        module: payload.module,
        title: payload.title,
        stars: payload.stars,
      },
      ...prev.activityLog,
    ].slice(0, 25),
  };

  const { updated, newlyEarned } = evaluateBadges(nextChild);
  nextChild = updated;

  return {
    state: {
      ...state,
      children: {
        ...state.children,
        [childId]: nextChild,
      },
    },
    newlyEarnedBadges: newlyEarned,
  };
}

export function addCustomStory(state: AppState, story: StoryItem): AppState {
  return {
    ...state,
    customStories: [story, ...state.customStories].slice(0, 12),
  };
}

export function addHomeworkSheet(state: AppState, sheet: HomeworkSheet): AppState {
  return {
    ...state,
    homeworkSheets: [sheet, ...state.homeworkSheets].slice(0, 15),
  };
}

export function deleteHomeworkSheet(state: AppState, sheetId: string): AppState {
  return {
    ...state,
    homeworkSheets: state.homeworkSheets.filter((s) => s.id !== sheetId),
  };
}

export function markHomeworkExerciseDone(
  state: AppState,
  sheetId: string,
  exerciseId: string
): AppState {
  return {
    ...state,
    homeworkSheets: state.homeworkSheets.map((sheet) =>
      sheet.id !== sheetId
        ? sheet
        : {
            ...sheet,
            exercises: sheet.exercises.map((ex) =>
              ex.id === exerciseId ? { ...ex, completed: true } : ex
            ),
          }
    ),
  };
}
