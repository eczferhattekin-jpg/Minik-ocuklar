import React, { useEffect, useRef, useState } from 'react';
import { Download, Eraser, Music, Save, Trash2, Undo2 } from 'lucide-react';
import type { ChildId, ChildProgress, SavedDrawing } from '../types/app';
import { CHILD_PROFILES } from '../data/curriculum';
import { COLORING_LINE_ART_ASSETS } from '../data/expandedContent';
import { playChime, speakBrowser } from '../utils/audio';

type TemplateId =
  | 'web'
  | 'waterfall'
  | 'carousel'
  | 'costume'
  | 'mic'
  | 'castle'
  | 'rocket'
  | 'cat'
  | 'sailboat'
  | 'butterfly'
  | 'flower'
  | 'house'
  | 'crescent'
  | 'free';

type StampId = 'star' | 'heart' | 'flower' | 'moon';

const COLORS = [
  '#C94C5F',
  '#E11D48',
  '#F97316',
  '#F59E0B',
  '#EAB308',
  '#84CC16',
  '#16A34A',
  '#0F766E',
  '#06B6D4',
  '#0284C7',
  '#6366F1',
  '#A855F7',
  '#8B5E3C',
  '#1F2421',
];

const TEMPLATES: { id: TemplateId; label: string; image?: string; hint?: string }[] = [
  { id: 'web', label: 'Örümcek Ağı', hint: 'Noktalı ağı çiz, ağa takılan minik böcek veya yaprak ekle!' },
  { id: 'waterfall', label: 'Şelale & Balık', hint: 'Dalgalı şelale çizgilerini takip et ve uzun kuyruklu rengârenk balıklar çiz!' },
  { id: 'carousel', label: 'Atlı Karınca', hint: 'Çadır çizgilerini tamamla ve atlı karıncayı en sevdiğin renklere boya!' },
  { id: 'costume', label: 'Komik Kostüm', hint: 'Çizgili kostümün üzerine yıldız, kalp ve çiçek damgaları ekle!' },
  { id: 'mic', label: 'Mikrofon & Şarkı', hint: 'Mikrofonu çiz, boya ve sonra komik bir şarkı söyle!' },
  { id: 'castle', label: 'Peri Şatosu', image: COLORING_LINE_ART_ASSETS.castle },
  { id: 'rocket', label: 'Uzay Roketi', image: COLORING_LINE_ART_ASSETS.rocket },
  { id: 'cat', label: 'Sevimli Kedi', image: COLORING_LINE_ART_ASSETS.cat },
  { id: 'sailboat', label: 'Yelkenli', image: COLORING_LINE_ART_ASSETS.sailboat },
  { id: 'butterfly', label: 'Kelebek' },
  { id: 'flower', label: 'Çiçek' },
  { id: 'house', label: 'Güneşli Ev' },
  { id: 'crescent', label: 'Hilal & Yıldız' },
  { id: 'free', label: 'Serbest Çizim' },
];

const STAMPS: { id: StampId; label: string }[] = [
  { id: 'star', label: 'Yıldız' },
  { id: 'heart', label: 'Kalp' },
  { id: 'flower', label: 'Çiçek' },
  { id: 'moon', label: 'Hilal' },
];

interface DrawingStudioProps {
  childId: ChildId;
  progress: ChildProgress;
  onSaveDrawing: (drawing: SavedDrawing) => void;
}

export const DrawingStudio: React.FC<DrawingStudioProps> = ({
  childId,
  progress,
  onSaveDrawing,
}) => {
  const meta = CHILD_PROFILES[childId];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [template, setTemplate] = useState<TemplateId>('castle');
  const [color, setColor] = useState(meta.themeColor);
  const [brushSize, setBrushSize] = useState(18);
  const [tool, setTool] = useState<'brush' | 'eraser' | 'stamp'>('brush');
  const [activeStamp, setActiveStamp] = useState<StampId>('star');
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);

  const activeTemplateObj = TEMPLATES.find((t) => t.id === template) ?? TEMPLATES[0];

  useEffect(() => {
    setColor(meta.themeColor);
  }, [meta.themeColor]);

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory((prev) => [...prev.slice(-12), canvas.toDataURL('image/png')]);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = last;
  };

  const drawStampAt = (ctx: CanvasRenderingContext2D, x: number, y: number, kind: StampId, fill: string) => {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = fill;
    ctx.translate(x, y);
    const size = Math.max(16, brushSize * 1.4);

    if (kind === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const angle = (Math.PI / 2) * -1 + (i * 2 * Math.PI) / 5;
        const inner = angle + Math.PI / 5;
        ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
        ctx.lineTo(Math.cos(inner) * (size * 0.45), Math.sin(inner) * (size * 0.45));
      }
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'heart') {
      ctx.beginPath();
      const s = size * 0.65;
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.8, -s * 0.4, -s * 0.9, -s * 1.7, 0, -s * 0.6);
      ctx.bezierCurveTo(s * 0.9, -s * 1.7, s * 1.8, -s * 0.4, 0, s);
      ctx.fill();
    } else if (kind === 'flower') {
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * size * 0.52, Math.sin(a) * size * 0.52, size * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.32, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.78, 0.3, Math.PI * 2 - 0.3);
      ctx.arc(size * 0.34, -size * 0.14, size * 0.62, Math.PI * 2 - 0.5, 0.5, true);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  const drawGuideSvg = () => {
    if (template === 'web') {
      return (
        <svg viewBox="0 0 600 450" className="w-full h-full pointer-events-none select-none">
          <g fill="none" stroke="#1F2421" strokeWidth="3.2" strokeLinecap="round" strokeDasharray="10 8">
            <line x1="300" y1="225" x2="300" y2="35" />
            <line x1="300" y1="225" x2="490" y2="75" />
            <line x1="300" y1="225" x2="535" y2="235" />
            <line x1="300" y1="225" x2="470" y2="395" />
            <line x1="300" y1="225" x2="300" y2="420" />
            <line x1="300" y1="225" x2="125" y2="395" />
            <line x1="300" y1="225" x2="65" y2="235" />
            <line x1="300" y1="225" x2="115" y2="75" />
            <circle cx="300" cy="225" r="55" />
            <circle cx="300" cy="225" r="112" />
            <circle cx="300" cy="225" r="168" />
          </g>
          <circle cx="300" cy="225" r="14" fill="#1F2421" />
          <circle cx="295" cy="221" r="2.5" fill="#FFFFFF" />
          <circle cx="305" cy="221" r="2.5" fill="#FFFFFF" />
          <path d="M286 220 Q272 206 266 218 M286 228 Q272 234 268 244 M314 220 Q328 206 334 218 M314 228 Q328 234 332 244" fill="none" stroke="#1F2421" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }
    if (template === 'waterfall') {
      return (
        <svg viewBox="0 0 600 450" className="w-full h-full pointer-events-none select-none">
          <g fill="none" stroke="#1F2421" strokeWidth="3.2" strokeLinecap="round">
            <path d="M40 120 Q120 90 210 120 L210 290" strokeDasharray="10 8" />
            <path d="M560 120 Q480 90 390 120 L390 290" strokeDasharray="10 8" />
            <path d="M250 110 C235 170 265 220 250 300" strokeDasharray="9 8" />
            <path d="M300 105 C285 165 315 215 300 305" strokeDasharray="9 8" />
            <path d="M350 110 C335 170 365 220 350 300" strokeDasharray="9 8" />
            <ellipse cx="300" cy="350" rx="220" ry="62" strokeDasharray="10 8" />
            <path d="M160 355 Q190 342 220 355 Q250 368 280 355" strokeDasharray="7 7" />
            <path d="M340 345 Q370 332 400 345 Q430 358 460 345" strokeDasharray="7 7" />
          </g>
        </svg>
      );
    }
    if (template === 'carousel') {
      return (
        <svg viewBox="0 0 600 450" className="w-full h-full pointer-events-none select-none">
          <g fill="none" stroke="#1F2421" strokeWidth="3.2" strokeLinecap="round" strokeDasharray="10 8">
            <polygon points="300,48 110,158 490,158" />
            <path d="M300 48 L225 158 M300 48 L375 158 M300 48 L300 158" />
            <rect x="130" y="158" width="340" height="26" rx="10" />
            <line x1="175" y1="184" x2="175" y2="352" />
            <line x1="300" y1="184" x2="300" y2="352" />
            <line x1="425" y1="184" x2="425" y2="352" />
            <ellipse cx="175" cy="272" rx="34" ry="20" />
            <ellipse cx="300" cy="252" rx="36" ry="22" />
            <ellipse cx="425" cy="272" rx="34" ry="20" />
            <rect x="115" y="352" width="370" height="36" rx="14" />
          </g>
        </svg>
      );
    }
    if (template === 'costume') {
      return (
        <svg viewBox="0 0 600 450" className="w-full h-full pointer-events-none select-none">
          <g fill="none" stroke="#1F2421" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="10 8">
            <path d="M235 88 C235 128 365 128 365 88" />
            <path d="M235 88 L130 148 L162 214 L220 184 L205 385 L395 385 L380 184 L438 214 L470 148 L365 88 Z" />
            <circle cx="300" cy="180" r="18" />
            <circle cx="300" cy="240" r="18" />
            <circle cx="300" cy="300" r="18" />
          </g>
        </svg>
      );
    }
    if (template === 'mic') {
      return (
        <svg viewBox="0 0 600 450" className="w-full h-full pointer-events-none select-none">
          <g fill="none" stroke="#1F2421" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="10 8">
            <rect x="242" y="64" width="116" height="162" rx="58" />
            <line x1="242" y1="120" x2="358" y2="120" />
            <line x1="242" y1="150" x2="358" y2="150" />
            <line x1="242" y1="180" x2="358" y2="180" />
            <path d="M210 175 C210 265 390 265 390 175" />
            <line x1="300" y1="242" x2="300" y2="365" />
            <ellipse cx="300" cy="378" rx="84" ry="22" />
            <path d="M135 120 L135 170 A14 10 0 1 1 120 160" />
            <path d="M465 95 L465 150 A14 10 0 1 1 450 140" />
          </g>
        </svg>
      );
    }
    if (template === 'butterfly') {
      return (
        <svg viewBox="0 0 600 450" className="w-full h-full pointer-events-none select-none">
          <g fill="none" stroke="#1F2421" strokeWidth="3.5" strokeLinecap="round">
            <ellipse cx="300" cy="225" rx="18" ry="88" />
            <circle cx="300" cy="122" r="19" />
            <path d="M292 104 Q260 55 238 62" />
            <path d="M308 104 Q340 55 362 62" />
            <path d="M282 178 C150 75 75 170 180 250 C115 310 205 385 284 280" />
            <path d="M318 178 C450 75 525 170 420 250 C485 310 395 385 316 280" />
            <circle cx="205" cy="190" r="26" />
            <circle cx="395" cy="190" r="26" />
            <circle cx="215" cy="300" r="18" />
            <circle cx="385" cy="300" r="18" />
          </g>
        </svg>
      );
    }
    if (template === 'flower') {
      return (
        <svg viewBox="0 0 600 450" className="w-full h-full pointer-events-none select-none">
          <g fill="none" stroke="#1F2421" strokeWidth="3.5" strokeLinecap="round">
            <path d="M300 245 L300 420" />
            <path d="M300 350 Q235 315 215 355 Q260 385 300 350 Z" />
            <path d="M300 330 Q365 295 385 335 Q340 365 300 330 Z" />
            <circle cx="300" cy="175" r="46" />
            <circle cx="300" cy="96" r="42" />
            <circle cx="372" cy="144" r="42" />
            <circle cx="352" cy="230" r="42" />
            <circle cx="248" cy="230" r="42" />
            <circle cx="228" cy="144" r="42" />
          </g>
        </svg>
      );
    }
    if (template === 'house') {
      return (
        <svg viewBox="0 0 600 450" className="w-full h-full pointer-events-none select-none">
          <g fill="none" stroke="#1F2421" strokeWidth="3.5" strokeLinecap="round">
            <circle cx="105" cy="92" r="40" />
            <rect x="195" y="210" width="230" height="180" rx="6" />
            <path d="M168 210 L310 90 L452 210 Z" />
            <rect x="280" y="295" width="60" height="95" rx="6" />
            <rect x="220" y="242" width="46" height="46" rx="4" />
            <rect x="354" y="242" width="46" height="46" rx="4" />
            <path d="M50 390 L550 390" />
            <circle cx="515" cy="260" r="42" />
            <path d="M515 302 L515 390" />
          </g>
        </svg>
      );
    }
    if (template === 'crescent') {
      return (
        <svg viewBox="0 0 600 450" className="w-full h-full pointer-events-none select-none">
          <g fill="none" stroke="#1F2421" strokeWidth="3.5" strokeLinecap="round">
            <path d="M315 88 A130 130 0 1 0 392 310 A104 104 0 1 1 315 88 Z" />
            <polygon points="392,135 406,168 442,171 414,194 422,228 392,210 362,228 370,194 342,171 378,168" />
            <circle cx="145" cy="120" r="14" />
            <circle cx="495" cy="268" r="12" />
            <circle cx="470" cy="100" r="9" />
          </g>
        </svg>
      );
    }
    return null;
  };

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    pushSnapshot();
    const { x, y } = getPoint(e);
    if (tool === 'stamp') {
      playChime('tap');
      drawStampAt(ctx, x, y, activeStamp, color);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = color;
    ctx.lineWidth = tool === 'eraser' ? brushSize * 2 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || tool === 'stamp') return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushSnapshot();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const compositeForExport = (callback: (exportCanvas: HTMLCanvasElement) => void) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const out = document.createElement('canvas');
    out.width = 600;
    out.height = 450;
    const octx = out.getContext('2d');
    if (!octx) return;
    octx.fillStyle = '#FFFFFF';
    octx.fillRect(0, 0, 600, 450);
    octx.drawImage(canvas, 0, 0, 600, 450);

    if (activeTemplateObj.image) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        octx.globalCompositeOperation = 'multiply';
        octx.drawImage(img, 0, 0, 600, 450);
        octx.globalCompositeOperation = 'source-over';
        callback(out);
      };
      img.onerror = () => callback(out);
      img.src = activeTemplateObj.image;
    } else {
      callback(out);
    }
  };

  const handleSave = () => {
    compositeForExport((out) => {
      const thumb = document.createElement('canvas');
      thumb.width = 400;
      thumb.height = 300;
      const tctx = thumb.getContext('2d');
      tctx?.drawImage(out, 0, 0, 400, 300);
      const dataUrl = thumb.toDataURL('image/jpeg', 0.72);
      onSaveDrawing({
        id: `art-${Date.now()}`,
        title: `${meta.name} — ${activeTemplateObj.label}`,
        templateName: activeTemplateObj.label,
        dataUrl,
        createdAt: new Date().toLocaleDateString('tr-TR'),
      });
      playChime('success');
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2600);
    });
  };

  const handleDownload = () => {
    compositeForExport((out) => {
      const link = document.createElement('a');
      link.download = `${meta.name.toLowerCase()}-${activeTemplateObj.id}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div>
          <p className="text-xs font-medium text-[#5B615E]">
            {meta.name} · 14 çizgi tamamlama ve yaratıcı boyama sayfası
          </p>
          <h1 className="font-display font-bold text-3xl text-[#1F2421] mt-1">
            Hayal Et, Çiz ve Boya
          </h1>
          {activeTemplateObj.hint && (
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <p className="text-xs font-medium text-[#0F766E]">{activeTemplateObj.hint}</p>
              {activeTemplateObj.id === 'mic' && (
                <button
                  type="button"
                  onClick={() => {
                    playChime('star');
                    speakBrowser(
                      'La la la! Mini mini yıldızlar parlar, Mihra ve Meryem Hira şarkı söyler!',
                      'tr-TR',
                      0.96
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F766E] rounded-xl cursor-pointer"
                >
                  <Music className="w-3.5 h-3.5" />
                  Şarkı Melodisi Çal
                </button>
              )}
            </div>
          )}
        </div>

        {/* Scrollable template picker */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 soft-scroll">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTemplate(t.id);
                setHistory([]);
                const ctx = canvasRef.current?.getContext('2d');
                ctx?.clearRect(0, 0, 600, 450);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl border cursor-pointer whitespace-nowrap shrink-0 min-h-[40px] ${
                template === t.id
                  ? 'bg-[#1F2421] text-white border-[#1F2421]'
                  : 'bg-white text-[#5B615E] border-[#E5E1D8] hover:bg-[#F2EFE9]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-9 bg-white rounded-3xl border border-[#E5E1D8] p-4 md:p-6 space-y-4">
          <div className="relative rounded-2xl border border-[#E5E1D8] bg-white overflow-hidden touch-none">
            {/* Paint layer underneath */}
            <canvas
              ref={canvasRef}
              width={600}
              height={450}
              onPointerDown={startDraw}
              onPointerMove={moveDraw}
              onPointerUp={endDraw}
              onPointerCancel={endDraw}
              className="relative z-10 w-full aspect-[4/3] block cursor-crosshair"
            />

            {/* Crisp coloring book black lines multiplied ON TOP so colors stay cleanly inside lines */}
            {activeTemplateObj.image ? (
              <img
                src={activeTemplateObj.image}
                alt={activeTemplateObj.label}
                referrerPolicy="no-referrer"
                className="absolute inset-0 z-20 w-full h-full object-contain pointer-events-none select-none mix-blend-multiply"
              />
            ) : (
              <div className="absolute inset-0 z-20 pointer-events-none">{drawGuideSvg()}</div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] cursor-pointer disabled:opacity-40"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Geri Al
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5B615E] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Temizle
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                İndir
              </button>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-92 cursor-pointer min-h-[44px]"
              style={{ backgroundColor: meta.themeColor }}
            >
              <Save className="w-4 h-4" />
              {savedNotice ? 'Galerime Kaydedildi!' : 'Galerime Kaydet (+3 Yıldız)'}
            </button>
          </div>
        </div>

        {/* Rich Tools Sidebar */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-[#E5E1D8] p-5 space-y-5">
          {/* Mode selector */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2EFE9] rounded-xl border border-[#E5E1D8]">
            {[
              { id: 'brush' as const, label: 'Fırça' },
              { id: 'stamp' as const, label: 'Damga' },
              { id: 'eraser' as const, label: 'Silgi' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setTool(m.id)}
                className={`py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                  tool === m.id ? 'bg-white text-[#1F2421]' : 'text-[#5B615E]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {tool === 'stamp' && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#5B615E] block">
                Damga Seç (resme dokun)
              </span>
              <div className="grid grid-cols-2 gap-2">
                {STAMPS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveStamp(st.id)}
                    className={`py-2 px-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      activeStamp === st.id
                        ? 'bg-[#1F2421] text-white border-[#1F2421]'
                        : 'bg-[#FAF9F6] text-[#1F2421] border-[#E5E1D8]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <span className="text-xs font-semibold text-[#5B615E] block">Renk Paleti (14 renk)</span>
            <div className="grid grid-cols-5 gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setColor(c);
                    if (tool === 'eraser') setTool('brush');
                  }}
                  aria-label={`Renk ${c}`}
                  className="h-8 rounded-lg border border-black/10 transition-transform cursor-pointer"
                  style={{
                    backgroundColor: c,
                    transform: tool !== 'eraser' && color === c ? 'scale(1.12)' : 'scale(1)',
                    boxShadow:
                      tool !== 'eraser' && color === c
                        ? '0 0 0 2px #fff, 0 0 0 3.5px #1F2421'
                        : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5B615E]">
              <span>{tool === 'stamp' ? 'Damga Boyutu' : 'Fırça Kalınlığı'}</span>
              <span className="tabular-nums">{brushSize} px</span>
            </div>
            <input
              type="range"
              min={6}
              max={42}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-full accent-[#1F2421]"
            />
          </div>

          <button
            type="button"
            onClick={() => setTool(tool === 'eraser' ? 'brush' : 'eraser')}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border cursor-pointer ${
              tool === 'eraser'
                ? 'bg-[#1F2421] text-white border-[#1F2421]'
                : 'bg-[#FAF9F6] text-[#1F2421] border-[#E5E1D8]'
            }`}
          >
            <Eraser className="w-4 h-4" />
            {tool === 'eraser' ? 'Silgi Açık' : 'Silgi Kullan'}
          </button>

          {progress.drawings.length > 0 && (
            <div className="pt-4 border-t border-[#E5E1D8] space-y-2">
              <span className="text-xs font-semibold text-[#5B615E] block tabular-nums">
                Son Resimlerim ({progress.drawings.length})
              </span>
              <div className="grid grid-cols-2 gap-2">
                {progress.drawings.slice(0, 4).map((d) => (
                  <div key={d.id} className="rounded-lg overflow-hidden border border-[#E5E1D8] bg-white">
                    <img src={d.dataUrl} alt={d.title} className="w-full aspect-[4/3] object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
