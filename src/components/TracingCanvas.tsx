import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser } from 'lucide-react';
import { playChime } from '../utils/audio';

interface TracingCanvasProps {
  glyph: string;
  isArabic?: boolean;
  accentColor: string;
  label?: string;
  onComplete?: () => void;
}

export const TracingCanvas: React.FC<TracingCanvasProps> = ({
  glyph,
  isArabic = false,
  accentColor,
  label = 'Harfin üzerinden çizerek yaz',
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);
  const [penColor, setPenColor] = useState(accentColor);

  useEffect(() => {
    setPenColor(accentColor);
  }, [accentColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCount(0);
  }, [glyph]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleStart = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
    setStrokeCount((prev) => prev + 1);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleEnd = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCount(0);
  };

  const handleDone = () => {
    playChime('success');
    onComplete?.();
  };

  const palette = [accentColor, '#0369A1', '#B45309', '#1F2421'];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#5B615E]">{label}</span>
        <div className="flex items-center gap-2">
          {palette.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setPenColor(color)}
              aria-label={`Kalem rengi ${color}`}
              className="w-6 h-6 rounded-full transition-transform cursor-pointer border border-black/10"
              style={{
                backgroundColor: color,
                transform: penColor === color ? 'scale(1.18)' : 'scale(1)',
                boxShadow: penColor === color ? '0 0 0 2px #fff, 0 0 0 3px #1F2421' : 'none',
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative rounded-2xl border border-[#E5E1D8] bg-[#FAF9F6] overflow-hidden select-none touch-none">
        {/* Soft notebook guideline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#D8D2C7] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-8 border-t border-[#E5E1D8] pointer-events-none"
        />

        {/* Guide glyph */}
        <div
          aria-hidden="true"
          dir={isArabic ? 'rtl' : 'ltr'}
          className={`absolute inset-0 flex items-center justify-center pointer-events-none select-none text-[#1F2421]/12 ${
            isArabic ? 'font-arabic text-[138px]' : 'font-display font-bold text-[128px]'
          }`}
        >
          {glyph}
        </div>

        <canvas
          ref={canvasRef}
          width={420}
          height={210}
          onPointerDown={handleStart}
          onPointerMove={handleMove}
          onPointerUp={handleEnd}
          onPointerCancel={handleEnd}
          className="relative z-10 w-full h-[210px] cursor-crosshair block"
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#5B615E] bg-white border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Eraser className="w-3.5 h-3.5" />
          Temizle
        </button>

        <button
          type="button"
          onClick={handleDone}
          disabled={strokeCount === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-xl transition-opacity whitespace-nowrap shrink-0 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
          style={{ backgroundColor: accentColor }}
        >
          <Check className="w-3.5 h-3.5" />
          Yazdım, Yıldız Al
        </button>
      </div>
    </div>
  );
};
