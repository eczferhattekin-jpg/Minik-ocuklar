export type ChildId = 'mihra' | 'meryem';

export type NavSection =
  | 'home'
  | 'reading'
  | 'elifba'
  | 'homework'
  | 'atelier'
  | 'stories'
  | 'parent';

export interface ChildProfileMeta {
  id: ChildId;
  name: string;
  fullName: string;
  age: number;
  avatar: string;
  themeColor: string;
  softBg: string;
  borderColor: string;
  welcomeHeadline: string;
  welcomeMessage: string;
  recommendedFocus: string;
}

export interface DailyStat {
  date: string;
  minutes: number;
  activitiesCompleted: number;
  storiesRead: number;
  wordsPracticed: number;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  module: string;
  title: string;
  stars: number;
}

export interface SavedDrawing {
  id: string;
  title: string;
  templateName: string;
  dataUrl: string;
  createdAt: string;
}

export interface ChildProgress {
  stars: number;
  learnedTurkishLetters: string[];
  learnedElifbaLetters: string[];
  learnedEnglishWords: string[];
  completedSyllableWords: string[];
  completedQuizzes: number;
  pronunciationChecks: number;
  storiesListened: string[];
  dailyGoalActivities: number;
  dailyGoalStories: number;
  dailyGoalMinutes: number;
  dailyStats: Record<string, DailyStat>;
  badges: string[];
  activityLog: ActivityLogItem[];
  drawings: SavedDrawing[];
  lastPlayedDate: string;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  iconName: 'star' | 'book' | 'moon' | 'music' | 'palette' | 'heart' | 'mic' | 'award';
  check: (p: ChildProgress) => boolean;
  progressText: (p: ChildProgress) => string;
}

export interface StoryItem {
  id: string;
  title: string;
  category: 'masal' | 'adab';
  forChild: 'mihra' | 'meryem' | 'both';
  readMinutes: number;
  moral: string;
  paragraphs: string[];
  isCustom?: boolean;
}

export interface HomeworkExerciseOption {
  label: string;
  isCorrect: boolean;
}

export interface HomeworkExercise {
  id: string;
  type: 'multiple_choice' | 'read_aloud' | 'practice_task';
  question: string;
  hint: string;
  spokenText: string;
  options: HomeworkExerciseOption[];
  explanation: string;
  completed?: boolean;
}

export interface HomeworkSheet {
  id: string;
  childId: ChildId;
  createdAt: string;
  title: string;
  subject: string;
  summary: string;
  encouragement: string;
  vocabulary: string[];
  exercises: HomeworkExercise[];
  imageThumbnail?: string;
}

export interface PronunciationFeedback {
  heardText: string;
  matchLevel: 'harika' | 'cok_yakin' | 'tekrar_deneyelim';
  starsEarned: number;
  title: string;
  encouragement: string;
  syllableTip: string;
}

export interface AppState {
  activeChild: ChildId | null;
  children: Record<ChildId, ChildProgress>;
  customStories: StoryItem[];
  homeworkSheets: HomeworkSheet[];
}
