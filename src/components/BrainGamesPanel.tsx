import React, { useMemo, useState } from 'react';
import { CheckCircle2, Heart, RotateCcw, Volume2 } from 'lucide-react';
import { playChime, speakBrowser } from '../utils/audio';

type GameKind = 'dots' | 'flowers' | 'shadows' | 'compare';

interface DotEdge {
  from: number;
  to: number;
  color: string;
}

interface DotLevel {
  id: string;
  title: string;
  prompt: string;
  dotColors: string[]; // 9 dots (0..8)
  targetEdges: DotEdge[];
}

// Modeled directly on workbook pages 12 (X, E, A) and 37 (U, Window Grid, Bowtie) + 2 bonus levels
const DOT_LEVELS: DotLevel[] = [
  {
    id: 'dot-x',
    title: '1. Çapraz Çizgi (X)',
    prompt: 'Köşelerden ortaya çapraz çizgileri birleştir!',
    dotColors: ['#0284C7', '#F59E0B', '#0284C7', '#F59E0B', '#0284C7', '#F59E0B', '#0284C7', '#F59E0B', '#0284C7'],
    targetEdges: [
      { from: 0, to: 4, color: '#0284C7' },
      { from: 4, to: 8, color: '#0284C7' },
      { from: 2, to: 4, color: '#F59E0B' },
      { from: 4, to: 6, color: '#F59E0B' },
    ],
  },
  {
    id: 'dot-e',
    title: '2. E Harfi Deseni',
    prompt: 'Sol çizgiyi indir, üç yatay kol çiz!',
    dotColors: ['#DB2777', '#DB2777', '#DB2777', '#9333EA', '#9333EA', '#9333EA', '#DB2777', '#DB2777', '#DB2777'],
    targetEdges: [
      { from: 0, to: 3, color: '#9333EA' },
      { from: 3, to: 6, color: '#9333EA' },
      { from: 0, to: 1, color: '#DB2777' },
      { from: 1, to: 2, color: '#DB2777' },
      { from: 3, to: 4, color: '#9333EA' },
      { from: 6, to: 7, color: '#DB2777' },
      { from: 7, to: 8, color: '#DB2777' },
    ],
  },
  {
    id: 'dot-a',
    title: '3. Üçgen Çatı (A)',
    prompt: 'Üstteki noktadan yanlara in ve ortadan bağla!',
    dotColors: ['#F97316', '#16A34A', '#F97316', '#16A34A', '#F97316', '#16A34A', '#16A34A', '#F97316', '#16A34A'],
    targetEdges: [
      { from: 1, to: 3, color: '#16A34A' },
      { from: 3, to: 6, color: '#16A34A' },
      { from: 1, to: 5, color: '#16A34A' },
      { from: 5, to: 8, color: '#16A34A' },
      { from: 3, to: 4, color: '#F97316' },
      { from: 4, to: 5, color: '#F97316' },
    ],
  },
  {
    id: 'dot-u',
    title: '4. Kupa Deseni (U)',
    prompt: 'İki kenardan aşağı inip tabanı birleştir!',
    dotColors: ['#0284C7', '#F59E0B', '#0284C7', '#0284C7', '#F59E0B', '#0284C7', '#0284C7', '#0284C7', '#0284C7'],
    targetEdges: [
      { from: 0, to: 3, color: '#0284C7' },
      { from: 3, to: 6, color: '#0284C7' },
      { from: 6, to: 7, color: '#0284C7' },
      { from: 7, to: 8, color: '#0284C7' },
      { from: 8, to: 5, color: '#0284C7' },
      { from: 5, to: 2, color: '#0284C7' },
    ],
  },
  {
    id: 'dot-window',
    title: '5. Pencere Izgarası',
    prompt: 'Dış kareyi ve ortadaki artıyı çiz!',
    dotColors: ['#DB2777', '#9333EA', '#DB2777', '#9333EA', '#DB2777', '#9333EA', '#DB2777', '#9333EA', '#DB2777'],
    targetEdges: [
      { from: 0, to: 1, color: '#DB2777' },
      { from: 1, to: 2, color: '#DB2777' },
      { from: 6, to: 7, color: '#DB2777' },
      { from: 7, to: 8, color: '#DB2777' },
      { from: 0, to: 3, color: '#9333EA' },
      { from: 3, to: 6, color: '#9333EA' },
      { from: 2, to: 5, color: '#9333EA' },
      { from: 5, to: 8, color: '#9333EA' },
      { from: 1, to: 4, color: '#DB2777' },
      { from: 4, to: 7, color: '#DB2777' },
    ],
  },
  {
    id: 'dot-bowtie',
    title: '6. Papyon & Kum Saati',
    prompt: 'Üst ve alt kenarları ortadan çaprazla!',
    dotColors: ['#16A34A', '#DB2777', '#16A34A', '#DB2777', '#16A34A', '#DB2777', '#16A34A', '#DB2777', '#16A34A'],
    targetEdges: [
      { from: 0, to: 1, color: '#16A34A' },
      { from: 1, to: 2, color: '#16A34A' },
      { from: 6, to: 7, color: '#16A34A' },
      { from: 7, to: 8, color: '#16A34A' },
      { from: 0, to: 4, color: '#DB2777' },
      { from: 4, to: 8, color: '#DB2777' },
      { from: 2, to: 4, color: '#DB2777' },
      { from: 4, to: 6, color: '#DB2777' },
    ],
  },
];

const DOT_COORDS = Array.from({ length: 9 }, (_, i) => ({
  x: 42 + (i % 3) * 68,
  y: 42 + Math.floor(i / 3) * 68,
}));

function edgeKey(a: number, b: number) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

// 2) Flower 5-petal color pattern matching (modeled on workbook page 27!)
interface FlowerPatternRound {
  id: string;
  targetPetals: string[];
  choices: { id: string; petals: string[]; rotateDeg: number; isMatch: boolean }[];
}

const FLOWER_ROUNDS: FlowerPatternRound[] = [
  {
    id: 'fl-1',
    targetPetals: ['#0284C7', '#E11D48', '#9333EA', '#E11D48', '#0284C7'],
    choices: [
      { id: 'c1', petals: ['#0284C7', '#E11D48', '#9333EA', '#E11D48', '#0284C7'], rotateDeg: 72, isMatch: true },
      { id: 'c2', petals: ['#0284C7', '#0284C7', '#9333EA', '#E11D48', '#E11D48'], rotateDeg: 0, isMatch: false },
      { id: 'c3', petals: ['#E11D48', '#E11D48', '#0284C7', '#9333EA', '#0284C7'], rotateDeg: 36, isMatch: false },
    ],
  },
  {
    id: 'fl-2',
    targetPetals: ['#16A34A', '#F59E0B', '#F59E0B', '#0284C7', '#9333EA'],
    choices: [
      { id: 'c1', petals: ['#16A34A', '#9333EA', '#F59E0B', '#0284C7', '#F59E0B'], rotateDeg: 0, isMatch: false },
      { id: 'c2', petals: ['#16A34A', '#F59E0B', '#F59E0B', '#0284C7', '#9333EA'], rotateDeg: 144, isMatch: true },
      { id: 'c3', petals: ['#16A34A', '#16A34A', '#F59E0B', '#0284C7', '#9333EA'], rotateDeg: 20, isMatch: false },
    ],
  },
  {
    id: 'fl-3',
    targetPetals: ['#E11D48', '#0284C7', '#E11D48', '#16A34A', '#F59E0B'],
    choices: [
      { id: 'c1', petals: ['#E11D48', '#16A34A', '#0284C7', '#E11D48', '#F59E0B'], rotateDeg: 0, isMatch: false },
      { id: 'c2', petals: ['#E11D48', '#0284C7', '#0284C7', '#16A34A', '#F59E0B'], rotateDeg: 40, isMatch: false },
      { id: 'c3', petals: ['#E11D48', '#0284C7', '#E11D48', '#16A34A', '#F59E0B'], rotateDeg: 216, isMatch: true },
    ],
  },
  {
    id: 'fl-4',
    targetPetals: ['#9333EA', '#9333EA', '#F59E0B', '#0284C7', '#0284C7'],
    choices: [
      { id: 'c1', petals: ['#9333EA', '#9333EA', '#F59E0B', '#0284C7', '#0284C7'], rotateDeg: 288, isMatch: true },
      { id: 'c2', petals: ['#9333EA', '#F59E0B', '#9333EA', '#0284C7', '#0284C7'], rotateDeg: 12, isMatch: false },
      { id: 'c3', petals: ['#9333EA', '#9333EA', '#E11D48', '#0284C7', '#0284C7'], rotateDeg: 0, isMatch: false },
    ],
  },
];

const FlowerSvg: React.FC<{ petals: string[]; rotateDeg?: number }> = ({ petals, rotateDeg = 0 }) => (
  <svg viewBox="0 0 140 140" className="w-28 h-28 mx-auto">
    <g transform={`rotate(${rotateDeg} 70 70)`}>
      {petals.map((fill, i) => {
        const angle = (i * 72 - 90) * (Math.PI / 180);
        const cx = 70 + Math.cos(angle) * 30;
        const cy = 70 + Math.sin(angle) * 30;
        return <circle key={i} cx={cx} cy={cy} r="22" fill={fill} stroke="#1F2421" strokeWidth="2.2" />;
      })}
      <circle cx="70" cy="70" r="18" fill="#FDE047" stroke="#1F2421" strokeWidth="2.2" />
    </g>
  </svg>
);

// 3) Shadow matching game (modeled on workbook page 40!)
type ShapeKind = 'ball' | 'house' | 'rocket' | 'tree' | 'boat';

const SHADOW_ROUNDS: { id: string; label: string; target: ShapeKind; choices: ShapeKind[] }[] = [
  { id: 'sh-1', label: 'Deniz Topu', target: 'ball', choices: ['house', 'ball', 'rocket'] },
  { id: 'sh-2', label: 'Uzay Roketi', target: 'rocket', choices: ['rocket', 'boat', 'tree'] },
  { id: 'sh-3', label: 'Yelkenli Gemi', target: 'boat', choices: ['tree', 'house', 'boat'] },
  { id: 'sh-4', label: 'Güzel Ev', target: 'house', choices: ['ball', 'house', 'tree'] },
  { id: 'sh-5', label: 'Yeşil Ağaç', target: 'tree', choices: ['rocket', 'tree', 'ball'] },
];

const ShapeSvg: React.FC<{ kind: ShapeKind; shadow?: boolean }> = ({ kind, shadow = false }) => {
  const fill = (c: string) => (shadow ? '#1F2421' : c);
  return (
    <svg viewBox="0 0 120 120" className="w-24 h-24 mx-auto">
      {kind === 'ball' && (
        <g>
          <circle cx="60" cy="60" r="42" fill={fill('#F59E0B')} stroke="#1F2421" strokeWidth="3" />
          {!shadow && (
            <>
              <path d="M22 48 Q60 66 98 48" fill="none" stroke="#FFFFFF" strokeWidth="8" />
              <path d="M60 18 Q44 60 60 102" fill="none" stroke="#E11D48" strokeWidth="7" />
              <circle cx="60" cy="60" r="9" fill="#0284C7" />
            </>
          )}
        </g>
      )}
      {kind === 'house' && (
        <g>
          <polygon points="18,56 60,18 102,56" fill={fill('#E11D48')} stroke="#1F2421" strokeWidth="3" />
          <rect x="28" y="56" width="64" height="46" rx="4" fill={fill('#FEF3C7')} stroke="#1F2421" strokeWidth="3" />
          {!shadow && (
            <>
              <rect x="50" y="72" width="20" height="30" rx="2" fill="#8B5E3C" />
              <rect x="34" y="66" width="12" height="12" fill="#0284C7" />
              <rect x="74" y="66" width="12" height="12" fill="#0284C7" />
            </>
          )}
        </g>
      )}
      {kind === 'rocket' && (
        <g>
          <path d="M60 12 C80 34 84 64 78 90 L42 90 C36 64 40 34 60 12 Z" fill={fill('#0284C7')} stroke="#1F2421" strokeWidth="3" />
          <polygon points="42,74 22,94 42,92" fill={fill('#E11D48')} stroke="#1F2421" strokeWidth="2.5" />
          <polygon points="78,74 98,94 78,92" fill={fill('#E11D48')} stroke="#1F2421" strokeWidth="2.5" />
          {!shadow && <circle cx="60" cy="52" r="11" fill="#FDE047" stroke="#1F2421" strokeWidth="2.5" />}
        </g>
      )}
      {kind === 'tree' && (
        <g>
          <rect x="50" y="70" width="20" height="36" rx="3" fill={fill('#8B5E3C')} stroke="#1F2421" strokeWidth="3" />
          <circle cx="60" cy="48" r="28" fill={fill('#16A34A')} stroke="#1F2421" strokeWidth="3" />
          <circle cx="40" cy="60" r="18" fill={fill('#22C55E')} stroke="#1F2421" strokeWidth="2.5" />
          <circle cx="80" cy="60" r="18" fill={fill('#22C55E')} stroke="#1F2421" strokeWidth="2.5" />
        </g>
      )}
      {kind === 'boat' && (
        <g>
          <polygon points="60,18 60,72 96,72" fill={fill('#FFFFFF')} stroke="#1F2421" strokeWidth="3" />
          <polygon points="56,28 56,72 30,72" fill={fill('#FDE047')} stroke="#1F2421" strokeWidth="3" />
          <path d="M18 76 L102 76 L88 100 L32 100 Z" fill={fill('#0284C7')} stroke="#1F2421" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
};

// 4) Az / Çok Comparison Game (modeled on workbook page 25!)
interface CompareRound {
  id: string;
  question: string;
  ask: 'az' | 'cok';
  groupA: { label: string; emoji: string; count: number };
  groupB: { label: string; emoji: string; count: number };
  kindnessTip: string;
}

const COMPARE_ROUNDS: CompareRound[] = [
  {
    id: 'cmp-1',
    question: 'Hangi hayvandan daha AZ var?',
    ask: 'az',
    groupA: { label: 'Kirpi', emoji: '🦔', count: 4 },
    groupB: { label: 'Mavi Kuş', emoji: '🐦', count: 2 },
    kindnessTip: 'Ailemizle sokak hayvanları için mama ve su kapları bırakalım.',
  },
  {
    id: 'cmp-2',
    question: 'Hangi fanusta daha ÇOK balık var?',
    ask: 'cok',
    groupA: { label: '1. Fanus', emoji: '🐟', count: 1 },
    groupB: { label: '2. Fanus', emoji: '🐟', count: 2 },
    kindnessTip: 'Balıkların suyunu temiz tutmayı unutmayalım!',
  },
  {
    id: 'cmp-3',
    question: 'Hangi sepette daha ÇOK elma var?',
    ask: 'cok',
    groupA: { label: 'Kırmızı Elma', emoji: '🍎', count: 5 },
    groupB: { label: 'Yeşil Elma', emoji: '🍏', count: 3 },
    kindnessTip: 'Meyveleri yıkayıp kardeşimizle paylaşmak çok güzeldir.',
  },
  {
    id: 'cmp-4',
    question: 'Hangisi daha AZ?',
    ask: 'az',
    groupA: { label: 'Yıldız', emoji: '⭐', count: 6 },
    groupB: { label: 'Ay', emoji: '🌙', count: 2 },
    kindnessTip: 'Gökyüzüne bakıp yıldızları saymak çok keyifli!',
  },
];

interface BrainGamesPanelProps {
  childName: string;
  themeColor: string;
  onRecordActivity: (payload: {
    module: string;
    title: string;
    stars: number;
    isQuiz?: boolean;
  }) => void;
}

export const BrainGamesPanel: React.FC<BrainGamesPanelProps> = ({
  childName,
  themeColor,
  onRecordActivity,
}) => {
  const [game, setGame] = useState<GameKind>('dots');

  // Dot-grid state
  const [levelIdx, setLevelIdx] = useState(0);
  const [selectedDot, setSelectedDot] = useState<number | null>(null);
  const [drawnEdges, setDrawnEdges] = useState<string[]>([]);
  const [dotComplete, setDotComplete] = useState(false);

  const currentLevel = DOT_LEVELS[levelIdx % DOT_LEVELS.length];
  const targetKeys = useMemo(
    () => new Set(currentLevel.targetEdges.map((e) => edgeKey(e.from, e.to))),
    [currentLevel]
  );

  const handleDotClick = (dotIdx: number) => {
    if (dotComplete) return;
    playChime('tap');
    if (selectedDot === null) {
      setSelectedDot(dotIdx);
      return;
    }
    if (selectedDot === dotIdx) {
      setSelectedDot(null);
      return;
    }
    const key = edgeKey(selectedDot, dotIdx);
    const next = drawnEdges.includes(key)
      ? drawnEdges.filter((k) => k !== key)
      : [...drawnEdges, key];
    setDrawnEdges(next);
    setSelectedDot(null);

    const allMatched =
      targetKeys.size > 0 &&
      next.length === targetKeys.size &&
      Array.from(targetKeys).every((tk) => next.includes(tk));

    if (allMatched) {
      setDotComplete(true);
      playChime('success');
      speakBrowser(`Harikasın ${childName}! Deseni tıpatıp aynısı gibi birleştirdin!`, 'tr-TR', 0.94);
      onRecordActivity({
        module: 'Nokta Birleştirme',
        title: `${currentLevel.title} tamamlandı`,
        stars: 3,
        isQuiz: true,
      });
    }
  };

  const resetLevel = (nextIdx = levelIdx) => {
    setLevelIdx(nextIdx);
    setDrawnEdges([]);
    setSelectedDot(null);
    setDotComplete(false);
  };

  // Flower pattern state
  const [flowerIdx, setFlowerIdx] = useState(0);
  const [flowerStatus, setFlowerStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const currentFlower = FLOWER_ROUNDS[flowerIdx % FLOWER_ROUNDS.length];

  const handleFlowerChoice = (isMatch: boolean) => {
    if (isMatch) {
      setFlowerStatus('correct');
      playChime('success');
      speakBrowser(`Bravo ${childName}! Aynı çiçek desenini buldun!`, 'tr-TR', 0.92);
      onRecordActivity({
        module: 'Desen Eşleştirme',
        title: 'Çiçek deseni eşleştirildi',
        stars: 2,
        isQuiz: true,
      });
    } else {
      setFlowerStatus('retry');
      playChime('gentle');
      speakBrowser('Yaprak renklerine dikkatlice bakalım, tekrar dene!', 'tr-TR', 0.92);
    }
  };

  // Shadow state
  const [shadowIdx, setShadowIdx] = useState(0);
  const [shadowStatus, setShadowStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const currentShadow = SHADOW_ROUNDS[shadowIdx % SHADOW_ROUNDS.length];

  const handleShadowGuess = (choice: ShapeKind) => {
    if (choice === currentShadow.target) {
      setShadowStatus('correct');
      playChime('success');
      speakBrowser(`Harikasın ${childName}! ${currentShadow.label} gölgesini buldun!`, 'tr-TR', 0.92);
      onRecordActivity({
        module: 'Gölge Bulmaca',
        title: `${currentShadow.label} gölgesi bulundu`,
        stars: 2,
        isQuiz: true,
      });
    } else {
      setShadowStatus('retry');
      playChime('gentle');
      speakBrowser('Bu başka bir şeklin gölgesi, tekrar deneyelim!', 'tr-TR', 0.92);
    }
  };

  // Az / Çok state
  const [cmpIdx, setCmpIdx] = useState(0);
  const [cmpStatus, setCmpStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const currentCmp = COMPARE_ROUNDS[cmpIdx % COMPARE_ROUNDS.length];

  const handleComparePick = (picked: 'A' | 'B') => {
    const aWins =
      currentCmp.ask === 'az'
        ? currentCmp.groupA.count < currentCmp.groupB.count
        : currentCmp.groupA.count > currentCmp.groupB.count;
    const isRight = (picked === 'A' && aWins) || (picked === 'B' && !aWins);
    if (isRight) {
      setCmpStatus('correct');
      playChime('success');
      speakBrowser(`Tebrikler ${childName}! ${currentCmp.kindnessTip}`, 'tr-TR', 0.92);
      onRecordActivity({
        module: 'Az / Çok Oyunu',
        title: `${currentCmp.question} çözüldü`,
        stars: 2,
        isQuiz: true,
      });
    } else {
      setCmpStatus('retry');
      playChime('gentle');
      speakBrowser('Tek tek sayarak tekrar bakalım!', 'tr-TR', 0.92);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-game selector */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'dots' as const, label: '3×3 Nokta Birleştir' },
          { id: 'flowers' as const, label: 'Çiçek Desen Eşleştir' },
          { id: 'shadows' as const, label: 'Gölge Bulmaca' },
          { id: 'compare' as const, label: 'Az / Çok Oyunu' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setGame(item.id);
              playChime('tap');
            }}
            className={`px-4 py-2.5 text-xs font-semibold rounded-xl border cursor-pointer min-h-[42px] ${
              game === item.id
                ? 'bg-[#1F2421] text-white border-[#1F2421]'
                : 'bg-white text-[#5B615E] border-[#E5E1D8] hover:bg-[#F2EFE9]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 1. 3x3 DOT-GRID PATTERN COPYING */}
      {game === 'dots' && (
        <div className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#5B615E]">
                Dikkat &amp; El-Göz Koordinasyonu · Seviye {(levelIdx % DOT_LEVELS.length) + 1} / {DOT_LEVELS.length}
              </p>
              <h2 className="font-display font-bold text-2xl text-[#1F2421] mt-0.5">
                {currentLevel.title}
              </h2>
              <p className="text-sm text-[#5B615E]">{currentLevel.prompt}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakBrowser(currentLevel.prompt, 'tr-TR', 0.92)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0369A1] bg-[#EEF7FC] rounded-xl cursor-pointer min-h-[40px]"
              >
                <Volume2 className="w-4 h-4" />
                Dinle
              </button>
              <button
                type="button"
                onClick={() => resetLevel(levelIdx)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl cursor-pointer min-h-[40px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Temizle
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Example Grid */}
            <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] text-center space-y-2">
              <p className="text-xs font-semibold text-[#5B615E]">Örnek Desen</p>
              <svg viewBox="0 0 220 220" className="w-full max-w-[240px] mx-auto">
                {currentLevel.targetEdges.map((edge, idx) => (
                  <line
                    key={idx}
                    x1={DOT_COORDS[edge.from].x}
                    y1={DOT_COORDS[edge.from].y}
                    x2={DOT_COORDS[edge.to].x}
                    y2={DOT_COORDS[edge.to].y}
                    stroke={edge.color}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                ))}
                {DOT_COORDS.map((c, i) => (
                  <circle
                    key={i}
                    cx={c.x}
                    cy={c.y}
                    r="11"
                    fill={currentLevel.dotColors[i]}
                    stroke="#FFFFFF"
                    strokeWidth="3"
                  />
                ))}
              </svg>
            </div>

            {/* Interactive Play Grid */}
            <div className="p-5 rounded-2xl bg-white border-2 border-[#E5E1D8] text-center space-y-2">
              <p className="text-xs font-semibold text-[#1F2421]">
                Senin Alanın (İki noktaya sırayla dokun!)
              </p>
              <svg viewBox="0 0 220 220" className="w-full max-w-[240px] mx-auto touch-manipulation">
                {drawnEdges.map((key) => {
                  const [a, b] = key.split('-').map(Number);
                  const isCorrectEdge = targetKeys.has(key);
                  return (
                    <line
                      key={key}
                      x1={DOT_COORDS[a].x}
                      y1={DOT_COORDS[a].y}
                      x2={DOT_COORDS[b].x}
                      y2={DOT_COORDS[b].y}
                      stroke={isCorrectEdge ? themeColor : '#C94C5F'}
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                  );
                })}
                {DOT_COORDS.map((c, i) => {
                  const picked = selectedDot === i;
                  return (
                    <g key={i} onClick={() => handleDotClick(i)} className="cursor-pointer">
                      <circle cx={c.x} cy={c.y} r="24" fill="transparent" />
                      <circle
                        cx={c.x}
                        cy={c.y}
                        r={picked ? 15 : 12}
                        fill={currentLevel.dotColors[i]}
                        stroke={picked ? '#1F2421' : '#FFFFFF'}
                        strokeWidth={picked ? 4 : 3}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {DOT_LEVELS.map((lvl, idx) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => resetLevel(idx)}
                  className={`w-10 h-10 rounded-xl border text-xs font-bold cursor-pointer ${
                    idx === levelIdx
                      ? 'bg-[#1F2421] text-white border-[#1F2421]'
                      : 'bg-[#FAF9F6] text-[#5B615E] border-[#E5E1D8]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            {dotComplete && (
              <div className="flex items-center gap-3 p-3 px-4 rounded-2xl bg-[#EDF7F5] border border-[#B8DED8]">
                <span className="text-sm font-semibold text-[#0F766E] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Tıpatıp aynısı! (+3 yıldız)
                </span>
                <button
                  type="button"
                  onClick={() => resetLevel((levelIdx + 1) % DOT_LEVELS.length)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-xl cursor-pointer"
                >
                  Sonraki Desen
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. COLOR-PETAL FLOWER PATTERN MATCHING */}
      {game === 'flowers' && (
        <div className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#5B615E]">
              Görsel Dikkat · Desen {(flowerIdx % FLOWER_ROUNDS.length) + 1} / {FLOWER_ROUNDS.length}
            </p>
            <h2 className="font-display font-bold text-2xl text-[#1F2421] mt-1">
              Bu çiçekle aynı renklere sahip eşi hangisi?
            </h2>
            <p className="text-xs text-[#5B615E] mt-0.5">
              İpucu: Çiçek biraz dönmüş olabilir, yaprak sırasına dikkat et!
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="p-6 rounded-3xl bg-[#FEF6E4] border border-[#F3D9A4] text-center space-y-2 shrink-0">
              <p className="text-xs font-semibold text-[#B45309]">Örnek Çiçek</p>
              <FlowerSvg petals={currentFlower.targetPetals} />
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              {currentFlower.choices.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  disabled={flowerStatus === 'correct'}
                  onClick={() => handleFlowerChoice(ch.isMatch)}
                  className={`p-5 rounded-3xl border cursor-pointer transition-colors ${
                    flowerStatus === 'correct' && ch.isMatch
                      ? 'bg-[#EDF7F5] border-[#0F766E]'
                      : 'bg-[#FAF9F6] border-[#E5E1D8] hover:bg-[#F2EFE9]'
                  }`}
                >
                  <FlowerSvg petals={ch.petals} rotateDeg={ch.rotateDeg} />
                </button>
              ))}
            </div>
          </div>

          {flowerStatus === 'correct' && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#EDF7F5] border border-[#B8DED8]">
              <span className="text-sm font-semibold text-[#0F766E]">
                Harikasın {childName}! Aynı çiçeği buldun! (+2 yıldız)
              </span>
              <button
                type="button"
                onClick={() => {
                  setFlowerIdx((i) => (i + 1) % FLOWER_ROUNDS.length);
                  setFlowerStatus('idle');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-xl cursor-pointer"
              >
                Yeni Çiçek
              </button>
            </div>
          )}
          {flowerStatus === 'retry' && (
            <p className="text-sm font-medium text-[#C94C5F]">
              Yaprak renklerinin sırasına tekrar bakıp başka çiçek dene!
            </p>
          )}
        </div>
      )}

      {/* 3. SHADOW MATCHING GAME */}
      {game === 'shadows' && (
        <div className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#5B615E]">
              Gölge Eşleştirme · Soru {(shadowIdx % SHADOW_ROUNDS.length) + 1} / {SHADOW_ROUNDS.length}
            </p>
            <h2 className="font-display font-bold text-2xl text-[#1F2421] mt-1">
              “{currentShadow.label}” gölgesini bul!
            </h2>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="p-6 rounded-3xl bg-[#FAF9F6] border border-[#E5E1D8] text-center space-y-2 shrink-0">
              <p className="text-xs font-semibold text-[#5B615E]">{currentShadow.label}</p>
              <ShapeSvg kind={currentShadow.target} />
            </div>

            <div className="flex-1 grid grid-cols-3 gap-4 w-full">
              {currentShadow.choices.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  disabled={shadowStatus === 'correct'}
                  onClick={() => handleShadowGuess(ch)}
                  className={`p-5 rounded-3xl border cursor-pointer transition-colors ${
                    shadowStatus === 'correct' && ch === currentShadow.target
                      ? 'bg-[#EDF7F5] border-[#0F766E]'
                      : 'bg-[#FAF9F6] border-[#E5E1D8] hover:bg-[#F2EFE9]'
                  }`}
                >
                  <ShapeSvg kind={ch} shadow />
                </button>
              ))}
            </div>
          </div>

          {shadowStatus === 'correct' && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#EDF7F5] border border-[#B8DED8]">
              <span className="text-sm font-semibold text-[#0F766E]">
                Süpersin {childName}! Doğru gölgeyi buldun! (+2 yıldız)
              </span>
              <button
                type="button"
                onClick={() => {
                  setShadowIdx((i) => (i + 1) % SHADOW_ROUNDS.length);
                  setShadowStatus('idle');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-xl cursor-pointer"
              >
                Sıradaki Gölge
              </button>
            </div>
          )}
          {shadowStatus === 'retry' && (
            <p className="text-sm font-medium text-[#C94C5F]">
              Kenar çizgilerine dikkatlice bakıp tekrar deneyelim!
            </p>
          )}
        </div>
      )}

      {/* 4. AZ / ÇOK COMPARISON + KINDNESS NOTE */}
      {game === 'compare' && (
        <div className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#5B615E]">
                Az / Çok Kavramı · Soru {(cmpIdx % COMPARE_ROUNDS.length) + 1} / {COMPARE_ROUNDS.length}
              </p>
              <h2 className="font-display font-bold text-2xl text-[#1F2421] mt-1">
                {currentCmp.question}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => speakBrowser(currentCmp.question, 'tr-TR', 0.92)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0369A1] bg-[#EEF7FC] rounded-xl cursor-pointer min-h-[40px]"
            >
              <Volume2 className="w-4 h-4" />
              Soruyu Dinle
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {(['A', 'B'] as const).map((side) => {
              const group = side === 'A' ? currentCmp.groupA : currentCmp.groupB;
              return (
                <button
                  key={side}
                  type="button"
                  disabled={cmpStatus === 'correct'}
                  onClick={() => handleComparePick(side)}
                  className="p-6 rounded-3xl border-2 border-[#E5E1D8] bg-[#FAF9F6] hover:bg-[#F2EFE9] cursor-pointer space-y-4 text-center"
                >
                  <p className="font-display font-bold text-lg text-[#1F2421]">{group.label}</p>
                  <div className="flex flex-wrap items-center justify-center gap-3 text-4xl min-h-[68px]">
                    {Array.from({ length: group.count }).map((_, i) => (
                      <span key={i}>{group.emoji}</span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {cmpStatus === 'correct' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#EDF7F5] border border-[#B8DED8]">
                <span className="text-sm font-semibold text-[#0F766E]">
                  Harikasın {childName}! Doğru bildin! (+2 yıldız)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCmpIdx((i) => (i + 1) % COMPARE_ROUNDS.length);
                    setCmpStatus('idle');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-xl cursor-pointer"
                >
                  Yeni Karşılaştırma
                </button>
              </div>
              <div className="p-4 rounded-2xl bg-[#FEF6E4] border border-[#F3D9A4] flex items-center gap-3 text-sm text-[#1F2421]">
                <Heart className="w-5 h-5 text-[#C94C5F] shrink-0" />
                <span>{currentCmp.kindnessTip}</span>
              </div>
            </div>
          )}

          {cmpStatus === 'retry' && (
            <p className="text-sm font-medium text-[#C94C5F]">
              Resimleri tek tek sayıp tekrar deneyelim!
            </p>
          )}
        </div>
      )}
    </div>
  );
};
