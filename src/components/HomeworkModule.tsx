import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { ChildId, HomeworkExercise, HomeworkSheet } from '../types/app';
import { CHILD_PROFILES } from '../data/curriculum';
import { playChime, speakBrowser } from '../utils/audio';
import { BrainGamesPanel } from './BrainGamesPanel';

interface HomeworkModuleProps {
  childId: ChildId;
  sheets: HomeworkSheet[];
  onAddSheet: (sheet: HomeworkSheet) => void;
  onDeleteSheet: (sheetId: string) => void;
  onCompleteExercise: (sheetId: string, exerciseId: string, title: string) => void;
  onRecordActivity?: (payload: {
    module: string;
    title: string;
    stars: number;
    isQuiz?: boolean;
  }) => void;
}

async function compressImageFile(
  file: File
): Promise<{ base64: string; mimeType: string; thumbnailDataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Görsel okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Görsel açılamadı.'));
      img.onload = () => {
        const maxSide = 1280;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Görsel hazırlanamadı.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const fullUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = fullUrl.split(',')[1] || '';

        const thumbMax = 360;
        const tScale = Math.min(1, thumbMax / Math.max(img.width, img.height));
        const tCanvas = document.createElement('canvas');
        tCanvas.width = Math.max(1, Math.round(img.width * tScale));
        tCanvas.height = Math.max(1, Math.round(img.height * tScale));
        const tCtx = tCanvas.getContext('2d');
        tCtx?.drawImage(img, 0, 0, tCanvas.width, tCanvas.height);
        const thumbnailDataUrl = tCanvas.toDataURL('image/jpeg', 0.72);

        resolve({ base64, mimeType: 'image/jpeg', thumbnailDataUrl });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const HomeworkModule: React.FC<HomeworkModuleProps> = ({
  childId,
  sheets,
  onAddSheet,
  onDeleteSheet,
  onCompleteExercise,
  onRecordActivity,
}) => {
  const meta = CHILD_PROFILES[childId];
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<'games' | 'upload'>('games');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [preparedImage, setPreparedImage] = useState<{
    base64: string;
    mimeType: string;
    thumbnailDataUrl: string;
  } | null>(null);
  const [parentNote, setParentNote] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeSheetId, setActiveSheetId] = useState<string | null>(sheets[0]?.id ?? null);
  const [pickedAnswers, setPickedAnswers] = useState<Record<string, string>>({});
  const [retryIds, setRetryIds] = useState<Record<string, boolean>>({});

  const activeSheet = sheets.find((s) => s.id === activeSheetId) ?? sheets[0] ?? null;

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const prepared = await compressImageFile(file);
      setPreparedImage(prepared);
      setPreviewUrl(prepared.thumbnailDataUrl);
      playChime('tap');
    } catch {
      setErrorMsg('Fotoğraf hazırlanamadı. Lütfen başka bir görsel seçin.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!preparedImage) {
      setErrorMsg('Önce bir ödev fotoğrafı çekin veya galeriden seçin.');
      return;
    }
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const resp = await fetch('/api/analyze-homework', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: preparedImage.base64,
          mimeType: preparedImage.mimeType,
          childId,
          parentNote,
        }),
      });
      const data = (await resp.json()) as HomeworkSheet & { error?: string };
      if (!resp.ok) {
        setErrorMsg(data.error || 'Ödev analizi şu an yapılamadı. Tekrar deneyin.');
        return;
      }
      const saved: HomeworkSheet = {
        ...data,
        imageThumbnail: preparedImage.thumbnailDataUrl,
      };
      onAddSheet(saved);
      setActiveSheetId(saved.id);
      setPreviewUrl(null);
      setPreparedImage(null);
      setParentNote('');
      playChime('success');
      speakBrowser(
        `${saved.title} hazırlandı! ${saved.encouragement}`,
        'tr-TR',
        0.95
      );
    } catch {
      setErrorMsg('Bağlantı sırasında bir sorun oluştu. İnternetinizi kontrol edip tekrar deneyin.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleOptionClick = (sheet: HomeworkSheet, ex: HomeworkExercise, label: string, isCorrect: boolean) => {
    setPickedAnswers((prev) => ({ ...prev, [ex.id]: label }));
    if (isCorrect) {
      setRetryIds((prev) => ({ ...prev, [ex.id]: false }));
      playChime('success');
      speakBrowser(`Aferin ${meta.name}! ${ex.explanation}`, 'tr-TR', 0.94);
      if (!ex.completed) {
        onCompleteExercise(sheet.id, ex.id, `${sheet.title} - soru çözüldü`);
      }
    } else {
      setRetryIds((prev) => ({ ...prev, [ex.id]: true }));
      playChime('gentle');
      speakBrowser('Çok yaklaştın! İpucuna bakalım ve tekrar deneyelim.', 'tr-TR', 0.94);
    }
  };

  const handleMarkTaskDone = (sheet: HomeworkSheet, ex: HomeworkExercise) => {
    if (ex.completed) return;
    playChime('star');
    speakBrowser(`Harikasın ${meta.name}! Ödev çalışmasından 2 yıldız kazandın.`, 'tr-TR', 0.94);
    onCompleteExercise(sheet.id, ex.id, `${sheet.title} - etkinlik tamamlandı`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#5B615E]">
            Ödev &amp; Zeka Oyunları · {meta.fullName} ({meta.age} yaş)
          </p>
          <h1 className="font-display font-bold text-3xl text-[#1F2421] mt-0.5">
            {mode === 'games' ? 'Çalışma Kağıdı Oyunları' : 'Ödev Fotoğrafı Analizi'}
          </h1>
        </div>
        <div className="inline-flex p-1.5 rounded-2xl bg-[#F2EFE9] border border-[#E5E1D8] gap-1">
          <button
            type="button"
            onClick={() => setMode('games')}
            className={`px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer min-h-[40px] ${
              mode === 'games' ? 'bg-white text-[#1F2421] shadow-xs' : 'text-[#5B615E]'
            }`}
          >
            Zeka &amp; Nokta Oyunları
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer min-h-[40px] ${
              mode === 'upload' ? 'bg-white text-[#1F2421] shadow-xs' : 'text-[#5B615E]'
            }`}
          >
            Ödev Fotoğrafı Yükle
          </button>
        </div>
      </div>

      {mode === 'games' && (
        <BrainGamesPanel
          childName={meta.name}
          themeColor={meta.themeColor}
          onRecordActivity={(payload) => onRecordActivity?.(payload)}
        />
      )}

      {mode === 'upload' && (
      <div className="space-y-8">
      <section className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-9 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#5B615E]">
            Günlük Ödev Asistanı · {meta.fullName} ({meta.age} yaş)
          </p>
          <h2 className="font-display font-bold text-2xl text-[#1F2421]">
            Ödev Fotoğrafını Yükle, Çalışmaları Hazırlayalım
          </h2>
          <p className="text-sm leading-relaxed text-[#5B615E] max-w-[64ch]">
            Okuldan verilen günlük ödev veya çalışma kağıdının fotoğrafını çekin ya da galeriden seçin. Görsel incelenip {meta.name}’nın seviyesine göre sesli ve oyunlu alıştırmalar hemen oluşturulsun.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileSelected}
              className="hidden"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelected}
              className="hidden"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-5 py-4 text-sm font-semibold text-white rounded-2xl hover:opacity-92 cursor-pointer min-h-[54px]"
                style={{ backgroundColor: meta.themeColor }}
              >
                <Camera className="w-5 h-5" />
                Kameradan Fotoğraf Çek
              </button>

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-5 py-4 text-sm font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-2xl hover:bg-[#F2EFE9] cursor-pointer min-h-[54px]"
              >
                <ImageIcon className="w-5 h-5 text-[#0F766E]" />
                Galeriden Ödev Seç
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#5B615E] block">
                Ebeveyn Notu (İsteğe bağlı)
              </label>
              <input
                type="text"
                value={parentNote}
                onChange={(e) => setParentNote(e.target.value)}
                placeholder="Örn: L sesi birleştirme çalışması veya sayıları tanıma"
                className="w-full px-4 py-3 text-sm rounded-xl border border-[#E5E1D8] bg-[#FAF9F6] min-h-[46px]"
              />
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!preparedImage || analyzing}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#1F2421] rounded-2xl hover:opacity-92 disabled:opacity-45 cursor-pointer min-h-[50px]"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Ödev inceleniyor, çalışmalar hazırlanıyor...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#FBBF24]" />
                  Ödevi Analiz Et ve Çalışma Hazırla
                </>
              )}
            </button>

            {errorMsg && (
              <p className="text-xs font-medium text-[#C94C5F] leading-relaxed">{errorMsg}</p>
            )}
          </div>

          <div className="lg:col-span-5">
            {previewUrl ? (
              <div className="rounded-2xl border border-[#E5E1D8] bg-[#FAF9F6] p-3 space-y-2">
                <img
                  src={previewUrl}
                  alt="Yüklenen ödev önizlemesi"
                  className="w-full max-h-60 object-contain rounded-xl bg-white"
                />
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs text-[#5B615E]">Ödev fotoğrafı hazır</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewUrl(null);
                      setPreparedImage(null);
                    }}
                    className="text-xs font-semibold text-[#C94C5F] cursor-pointer"
                  >
                    Kaldır
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#D6D0C4] bg-[#FAF9F6] p-8 text-center space-y-2 min-h-[180px] flex flex-col items-center justify-center">
                <Camera className="w-8 h-8 text-[#9CA3AF]" />
                <p className="text-sm font-semibold text-[#1F2421]">Önizleme Alanı</p>
                <p className="text-xs text-[#5B615E] max-w-[26ch]">
                  Fotoğrafı seçtiğinizde burada görünür; ardından tek dokunuşla alıştırmalar üretilir.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {sheets.length > 0 && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2.5 lg:max-h-[580px] lg:overflow-y-auto soft-scroll lg:pr-1">
            <h2 className="font-display font-bold text-lg text-[#1F2421] px-1">
              Hazırlanan Ödevler ({sheets.length})
            </h2>
            {sheets.map((sheet) => {
              const selected = activeSheet?.id === sheet.id;
              const doneCount = sheet.exercises.filter((ex) => ex.completed).length;
              return (
                <div
                  key={sheet.id}
                  onClick={() => setActiveSheetId(sheet.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setActiveSheetId(sheet.id);
                  }}
                  className="p-4 rounded-2xl border cursor-pointer transition-colors space-y-1.5"
                  style={{
                    backgroundColor: selected ? meta.softBg : '#FFFFFF',
                    borderColor: selected ? meta.themeColor : '#E5E1D8',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] font-medium text-[#5B615E] tabular-nums">
                      {sheet.subject} · {doneCount}/{sheet.exercises.length} tamam
                    </p>
                    <button
                      type="button"
                      aria-label="Ödevi sil"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSheet(sheet.id);
                        if (activeSheetId === sheet.id) {
                          setActiveSheetId(sheets.find((s) => s.id !== sheet.id)?.id ?? null);
                        }
                      }}
                      className="p-1 text-[#9CA3AF] hover:text-[#C94C5F] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="font-display font-bold text-base text-[#1F2421]">{sheet.title}</p>
                  <p className="text-[11px] text-[#5B615E] tabular-nums">{sheet.createdAt}</p>
                </div>
              );
            })}
          </div>

          {activeSheet && (
            <article className="lg:col-span-8 bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E1D8] pb-5">
                <div className="space-y-1.5 max-w-[54ch]">
                  <p className="text-xs font-medium text-[#5B615E] tabular-nums">
                    {activeSheet.subject} · {activeSheet.createdAt}
                  </p>
                  <h2 className="font-display font-bold text-2xl text-[#1F2421]">
                    {activeSheet.title}
                  </h2>
                  <p className="text-sm text-[#5B615E] leading-relaxed">{activeSheet.summary}</p>
                </div>
                {activeSheet.imageThumbnail && (
                  <img
                    src={activeSheet.imageThumbnail}
                    alt={activeSheet.title}
                    className="w-24 h-24 rounded-2xl object-cover border border-[#E5E1D8] shrink-0"
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#FEF6E4] border border-[#F3D9A4]">
                <p className="text-sm font-medium text-[#1F2421]">{activeSheet.encouragement}</p>
                <button
                  type="button"
                  onClick={() => speakBrowser(activeSheet.encouragement, 'tr-TR', 0.94)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#B45309] bg-white border border-[#F3D9A4] rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  Dinle
                </button>
              </div>

              {activeSheet.vocabulary.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="font-display font-bold text-base text-[#1F2421]">
                    Ödevdeki Sesler &amp; Kelimeler (Dokun ve Dinle)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {activeSheet.vocabulary.map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => {
                          playChime('tap');
                          speakBrowser(word, 'tr-TR', 0.9);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl hover:bg-[#EDF7F5] hover:border-[#0F766E] cursor-pointer min-h-[44px]"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#0369A1]" />
                        {word}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <h3 className="font-display font-bold text-lg text-[#1F2421]">
                  Hazırlanan Etkileşimli Çalışmalar
                </h3>
                {activeSheet.exercises.map((ex, idx) => {
                  const picked = pickedAnswers[ex.id];
                  const isRetry = retryIds[ex.id];
                  return (
                    <div
                      key={ex.id}
                      className="p-5 rounded-2xl border space-y-4"
                      style={{
                        backgroundColor: ex.completed ? '#EDF7F5' : '#FAF9F6',
                        borderColor: ex.completed ? '#B8DED8' : '#E5E1D8',
                      }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-[11px] font-semibold text-[#5B615E] tabular-nums">
                            Çalışma {idx + 1} ·{' '}
                            {ex.type === 'multiple_choice'
                              ? 'Soruyu Bul'
                              : ex.type === 'read_aloud'
                                ? 'Sesli Tekrar Et'
                                : 'Eğlenceli Görev'}
                          </p>
                          <p className="font-display font-bold text-lg text-[#1F2421]">
                            {ex.question}
                          </p>
                          {ex.hint && <p className="text-xs text-[#5B615E]">İpucu: {ex.hint}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakBrowser(ex.spokenText || ex.question, 'tr-TR', 0.92)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0369A1] bg-[#EEF7FC] rounded-xl cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
                        >
                          <Volume2 className="w-4 h-4" />
                          Dinle
                        </button>
                      </div>

                      {ex.type === 'multiple_choice' && ex.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {ex.options.map((opt) => {
                            const selectedOpt = picked === opt.label;
                            const showRight = ex.completed && opt.isCorrect;
                            return (
                              <button
                                key={opt.label}
                                type="button"
                                disabled={ex.completed}
                                onClick={() => handleOptionClick(activeSheet, ex, opt.label, opt.isCorrect)}
                                className={`min-h-[50px] px-4 py-2.5 rounded-xl border text-sm font-semibold cursor-pointer transition-colors ${
                                  showRight
                                    ? 'bg-[#0F766E] border-[#0F766E] text-white'
                                    : selectedOpt && !opt.isCorrect
                                      ? 'bg-[#FDF0F2] border-[#C94C5F] text-[#C94C5F]'
                                      : 'bg-white border-[#E5E1D8] text-[#1F2421] hover:bg-[#F2EFE9]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {ex.type !== 'multiple_choice' && !ex.completed && (
                        <button
                          type="button"
                          onClick={() => handleMarkTaskDone(activeSheet, ex)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-92 cursor-pointer min-h-[44px]"
                          style={{ backgroundColor: meta.themeColor }}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Yaptım! (+2 Yıldız)
                        </button>
                      )}

                      {ex.completed && (
                        <p className="text-xs font-semibold text-[#0F766E] flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          Tamamlandı! {ex.explanation}
                        </p>
                      )}

                      {!ex.completed && isRetry && (
                        <p className="text-xs font-semibold text-[#C94C5F]">
                          Çok yaklaştın! İpucunu okuyup tekrar deneyebilirsin.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          )}
        </section>
      )}
      </div>
      )}
    </div>
  );
};
