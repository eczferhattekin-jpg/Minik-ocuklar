import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Play, Sparkles, Square, Volume2 } from 'lucide-react';
import {
  ANETIL_WORKSHEET_BOXES,
  L_SOUND_PYRAMIDS,
  LETTER_FLUENCY_DATA,
  type ReadingBoxCard,
  type ReadingPyramid,
} from '../data/readingFluency';
import {
  buildFourStageAnalysis,
  extractWordsFromLine,
} from '../utils/turkishSyllables';
import {
  getAudioPrefs,
  playChime,
  speakBrowser,
  speakWithGeminiTTS,
  stopAllAudio,
  ULTRA_HD_TR_STYLE,
} from '../utils/audio';

interface LetterFluencyPanelProps {
  letter: string;
  childName: string;
  themeColor: string;
  softBg: string;
  borderColor: string;
  onComplete: (title: string) => void;
}

export const LetterFluencyPanel: React.FC<LetterFluencyPanelProps> = ({
  letter,
  childName,
  themeColor,
  softBg,
  borderColor,
  onComplete,
}) => {
  const [showFullPack, setShowFullPack] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [readingAllId, setReadingAllId] = useState<string | null>(null);
  const [doneIds, setDoneIds] = useState<string[]>([]);

  // 4-Stage Progressive Word Analyzer state
  const pack = LETTER_FLUENCY_DATA[letter.toLocaleUpperCase('tr-TR')] ?? LETTER_FLUENCY_DATA.L;
  const [selectedLine, setSelectedLine] = useState<string>(pack.pyramids[0]?.lines[2] ?? pack.boxes[0]?.lines[0] ?? letter);
  const [selectedWord, setSelectedWord] = useState<string>(() => {
    const words = extractWordsFromLine(pack.pyramids[0]?.lines[2] ?? letter);
    return words[words.length - 1] ?? letter;
  });
  const [activeStageIdx, setActiveStageIdx] = useState<number>(-1);
  const [activeChunkKey, setActiveChunkKey] = useState<string | null>(null);
  const [isAnalyzingAudio, setIsAnalyzingAudio] = useState(false);
  const [loadingHD, setLoadingHD] = useState(false);

  const tokenRef = useRef(0);
  const analyzerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    tokenRef.current += 1;
    setReadingAllId(null);
    setActiveKey(null);
    setActiveStageIdx(-1);
    setActiveChunkKey(null);
    setIsAnalyzingAudio(false);
    stopAllAudio();
    const initialLine = pack.pyramids[0]?.lines[2] ?? pack.boxes[0]?.lines[0] ?? letter;
    setSelectedLine(initialLine);
    const words = extractWordsFromLine(initialLine);
    setSelectedWord(words[words.length - 1] ?? letter);
  }, [letter, showFullPack]);

  useEffect(() => {
    return () => {
      tokenRef.current += 1;
      stopAllAudio();
    };
  }, []);

  const lineWords = useMemo(() => extractWordsFromLine(selectedLine), [selectedLine]);
  const analysis = useMemo(() => buildFourStageAnalysis(selectedWord || letter), [selectedWord, letter]);

  const stopReading = () => {
    tokenRef.current += 1;
    setReadingAllId(null);
    setActiveKey(null);
    setActiveStageIdx(-1);
    setActiveChunkKey(null);
    setIsAnalyzingAudio(false);
    stopAllAudio();
  };

  const handleTapLine = (key: string, line: string) => {
    setActiveKey(key);
    setSelectedLine(line);
    const words = extractWordsFromLine(line);
    if (words.length > 0) {
      // Pick the longest / most interesting word automatically for immediate analysis
      const focus = [...words].sort((a, b) => b.length - a.length)[0];
      setSelectedWord(focus);
    }
    setActiveStageIdx(-1);
    setActiveChunkKey(null);
    playChime('tap');
    speakBrowser(line, 'tr-TR');
  };

  const readSequentially = (id: string, lines: string[]) => {
    if (readingAllId === id) {
      stopReading();
      return;
    }
    stopReading();
    const myToken = tokenRef.current;
    setReadingAllId(id);

    const step = (idx: number) => {
      if (tokenRef.current !== myToken) return;
      if (idx >= lines.length) {
        setReadingAllId(null);
        setActiveKey(null);
        playChime('star');
        return;
      }
      setActiveKey(`${id}-${idx}`);
      const line = lines[idx];
      setSelectedLine(line);
      const words = extractWordsFromLine(line);
      if (words.length > 0) setSelectedWord([...words].sort((a, b) => b.length - a.length)[0]);

      const prefs = getAudioPrefs();
      speakBrowser(line, 'tr-TR');
      const delay = Math.max(1150, (line.length * 105) / Math.max(0.65, prefs.rate));
      window.setTimeout(() => step(idx + 1), delay);
    };
    step(0);
  };

  // Speak Stage 1 (single letter) -> Stage 2 (2 syllable) -> Stage 3 (3 syllable) -> Stage 4 (4 syllable/full word)
  const playFourStageAnalysis = () => {
    if (isAnalyzingAudio) {
      stopReading();
      return;
    }
    stopReading();
    const myToken = tokenRef.current;
    setIsAnalyzingAudio(true);

    const stepList: { stageIdx: number; chunkIdx: number; spoken: string; pauseMs: number }[] = [];
    const prefs = getAudioPrefs();
    const speedFactor = Math.max(0.65, prefs.rate);

    analysis.stages.forEach((stage, sIdx) => {
      stage.chunks.forEach((chunk, cIdx) => {
        stepList.push({
          stageIdx: sIdx,
          chunkIdx: cIdx,
          spoken: chunk.spoken,
          pauseMs: (sIdx === 0 ? 780 : 950) / speedFactor,
        });
      });
    });

    const runStep = (idx: number) => {
      if (tokenRef.current !== myToken) return;
      if (idx >= stepList.length) {
        setActiveStageIdx(-1);
        setActiveChunkKey(null);
        setIsAnalyzingAudio(false);
        playChime('success');
        return;
      }
      const item = stepList[idx];
      setActiveStageIdx(item.stageIdx);
      setActiveChunkKey(`${item.stageIdx}-${item.chunkIdx}`);
      speakBrowser(item.spoken, 'tr-TR');
      window.setTimeout(() => runStep(idx + 1), item.pauseMs);
    };

    runStep(0);
  };

  const playWordUltraHD = async () => {
    setLoadingHD(true);
    try {
      const stagesText = analysis.stages
        .map((st) => st.chunks.map((c) => c.spoken).join(', '))
        .join('. ');
      await speakWithGeminiTTS(
        `${analysis.word}. ${stagesText}. ${analysis.word}!`,
        'tr-TR',
        ULTRA_HD_TR_STYLE,
        undefined,
        undefined,
        true
      );
    } finally {
      setLoadingHD(false);
    }
  };

  const markDone = (id: string, label: string) => {
    if (!doneIds.includes(id)) {
      setDoneIds((prev) => [...prev, id]);
    }
    playChime('success');
    speakBrowser(`Harikasın ${childName}! ${label} okuma çalışmasını bitirdin!`, 'tr-TR');
    onComplete(`${label} okuma çalışması`);
  };

  const boxesToShow: ReadingBoxCard[] = showFullPack ? ANETIL_WORKSHEET_BOXES : pack.boxes;
  const pyramidsToShow: ReadingPyramid[] = showFullPack ? L_SOUND_PYRAMIDS : pack.pyramids;

  return (
    <section className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-8 space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#5B615E] flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            {showFullPack
              ? 'A-N-E-T-İ-L & “l” Sesi Hızlı Okuma Çalışma Kağıdı'
              : `“${letter}” Sesi Hızlı Okuma Piramidi & Metin Kutuları`}
          </p>
          <h2 className="font-display font-bold text-2xl text-[#1F2421]">
            {showFullPack
              ? 'Ödev Kağıdındaki Tüm Okuma Kartları'
              : `Satırlara Dokun, Harf Harf & Hece Hece Analiz Et`}
          </h2>
          <p className="text-xs text-[#5B615E]">
            Herhangi bir satıra dokun; aşağıdaki <strong>4 Aşamalı Kelime Analizi</strong> otomatik olarak açılsın!
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFullPack((v) => !v)}
          className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-[#B8DED8] bg-[#EDF7F5] text-[#0F766E] cursor-pointer min-h-[42px] whitespace-nowrap"
        >
          {showFullPack ? `“${letter}” Harfine Dön` : 'A-N-E-T-İ-L & “l” Kağıtlarını Aç'}
        </button>
      </div>

      {/* Expanding Diamond Fast-Reading Pyramids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {pyramidsToShow.map((pyr) => {
          const isReading = readingAllId === pyr.id;
          const isDone = doneIds.includes(pyr.id);
          return (
            <div
              key={pyr.id}
              className="p-5 rounded-3xl border space-y-4"
              style={{ backgroundColor: softBg, borderColor }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-lg text-[#1F2421]">{pyr.title}</h3>
                <button
                  type="button"
                  onClick={() => readSequentially(pyr.id, pyr.lines)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-xl cursor-pointer min-h-[38px]"
                  style={{ backgroundColor: isReading ? '#1F2421' : themeColor }}
                >
                  {isReading ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      Durdur
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Sırayla Oku
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col items-center gap-1.5 py-2">
                {pyr.lines.map((line, idx) => {
                  const key = `${pyr.id}-${idx}`;
                  const active = activeKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleTapLine(key, line)}
                      className="px-4 py-2 rounded-xl border text-center font-display font-semibold text-base md:text-lg transition-transform active:scale-95 cursor-pointer max-w-full"
                      style={{
                        backgroundColor: active ? themeColor : '#FFFFFF',
                        borderColor: active ? themeColor : borderColor,
                        color: active ? '#FFFFFF' : '#1F2421',
                      }}
                    >
                      {line}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => markDone(pyr.id, pyr.title)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border cursor-pointer min-h-[40px]"
                  style={{
                    backgroundColor: isDone ? '#0F766E' : '#FFFFFF',
                    borderColor: isDone ? '#0F766E' : borderColor,
                    color: isDone ? '#FFFFFF' : '#1F2421',
                  }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isDone ? 'Okundu! (Tekrar Al)' : 'Okudum! (+2 Yıldız)'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive 4-Stage Progressive Word Analyzer (1 Harf -> 2 Hece -> 3 Hece -> 4 Hece / Tam Kelime) */}
      <div
        ref={analyzerRef}
        className="rounded-3xl border-2 p-5 md:p-7 space-y-5"
        style={{ backgroundColor: '#FAF9F6', borderColor: themeColor }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold" style={{ color: themeColor }}>
              4 Aşamalı Kelime Analizi · Seçili Satır: “{selectedLine}”
            </p>
            <h3 className="font-display font-bold text-2xl md:text-3xl text-[#1F2421]">
              {analysis.word}{' '}
              <span className="text-base font-medium text-[#5B615E]">
                ({analysis.syllables.join(' · ')})
              </span>
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={playFourStageAnalysis}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white rounded-xl cursor-pointer min-h-[42px]"
              style={{ backgroundColor: isAnalyzingAudio ? '#1F2421' : themeColor }}
            >
              {isAnalyzingAudio ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Durdur
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Aşama Aşama Sesli Analiz
                </>
              )}
            </button>
            <button
              type="button"
              disabled={loadingHD}
              onClick={playWordUltraHD}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#0F766E] bg-[#EDF7F5] border border-[#B8DED8] rounded-xl cursor-pointer min-h-[42px] disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {loadingHD ? 'HD Hazırlanıyor...' : 'Ultra HD Dinle'}
            </button>
          </div>
        </div>

        {/* Select any word from the tapped line */}
        {lineWords.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#5B615E]">Analiz edilecek kelime:</span>
            {lineWords.map((w, i) => {
              const upper = w.toLocaleUpperCase('tr-TR');
              const picked = upper === analysis.word;
              return (
                <button
                  key={`${w}-${i}`}
                  type="button"
                  onClick={() => {
                    stopReading();
                    setSelectedWord(w);
                    playChime('tap');
                    speakBrowser(w, 'tr-TR');
                  }}
                  className="px-3.5 py-2 text-xs font-bold rounded-xl border cursor-pointer min-h-[38px]"
                  style={{
                    backgroundColor: picked ? '#1F2421' : '#FFFFFF',
                    borderColor: picked ? '#1F2421' : '#E5E1D8',
                    color: picked ? '#FFFFFF' : '#1F2421',
                  }}
                >
                  {upper}
                </button>
              );
            })}
          </div>
        )}

        {/* 4 Stages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {analysis.stages.map((stage, sIdx) => {
            const stageHighlighted = activeStageIdx === sIdx;
            return (
              <div
                key={stage.stageNumber}
                className="p-4 rounded-2xl border space-y-3 transition-colors"
                style={{
                  backgroundColor: stageHighlighted ? softBg : '#FFFFFF',
                  borderColor: stageHighlighted ? themeColor : '#E5E1D8',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display font-bold text-sm text-[#1F2421]">{stage.title}</p>
                    <p className="text-[11px] text-[#5B615E] mt-0.5">{stage.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakBrowser(stage.fullSpoken, 'tr-TR')}
                    aria-label={`${stage.title} sesli dinle`}
                    className="p-2 rounded-lg bg-[#EEF7FC] text-[#0369A1] cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 min-h-[52px] items-center">
                  {stage.chunks.map((chunk, cIdx) => {
                    const chunkActive = activeChunkKey === `${sIdx}-${cIdx}`;
                    return (
                      <button
                        key={`${stage.stageNumber}-${cIdx}-${chunk.text}`}
                        type="button"
                        onClick={() => {
                          setActiveStageIdx(sIdx);
                          setActiveChunkKey(`${sIdx}-${cIdx}`);
                          playChime('tap');
                          speakBrowser(chunk.spoken, 'tr-TR');
                        }}
                        className="px-3 py-2 rounded-xl border font-display font-bold text-base cursor-pointer transition-transform active:scale-95"
                        style={{
                          backgroundColor: chunkActive ? themeColor : '#FAF9F6',
                          borderColor: chunkActive ? themeColor : '#E5E1D8',
                          color: chunkActive ? '#FFFFFF' : '#1F2421',
                        }}
                      >
                        <span className="block leading-tight">{chunk.text}</span>
                        {stage.stageNumber === 1 && (
                          <span
                            className="block text-[10px] font-medium mt-0.5 leading-none"
                            style={{ color: chunkActive ? '#FFFFFF' : '#5B615E' }}
                          >
                            {chunk.spoken}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Boxed Mini Reading Cards */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-lg text-[#1F2421]">
          {showFullPack ? 'A-N-E-T-İ-L Kutulu Okuma Kartları' : `“${letter}” Kutulu Okuma Kartları`}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {boxesToShow.map((box) => {
            const isReading = readingAllId === box.id;
            const isDone = doneIds.includes(box.id);
            return (
              <div
                key={box.id}
                className="rounded-2xl border border-[#E5E1D8] bg-[#FAF9F6] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E1D8]">
                  <span className="font-display font-bold text-base text-[#1F2421]">
                    {box.anchorWord}
                  </span>
                  <button
                    type="button"
                    onClick={() => readSequentially(box.id, box.lines)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0369A1] bg-[#EEF7FC] rounded-lg cursor-pointer"
                  >
                    {isReading ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3 h-3" />}
                    {isReading ? 'Dur' : 'Dinle'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  {box.lines.map((line, idx) => {
                    const key = `${box.id}-${idx}`;
                    const active = activeKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleTapLine(key, line)}
                        className="w-full text-left px-3 py-2 rounded-xl border text-sm font-medium cursor-pointer transition-colors"
                        style={{
                          backgroundColor: active ? themeColor : '#FFFFFF',
                          borderColor: active ? themeColor : '#E5E1D8',
                          color: active ? '#FFFFFF' : '#1F2421',
                        }}
                      >
                        {line}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => markDone(box.id, box.anchorWord)}
                  className="w-full py-2 text-xs font-semibold rounded-xl border cursor-pointer"
                  style={{
                    backgroundColor: isDone ? '#EDF7F5' : '#FFFFFF',
                    borderColor: isDone ? '#0F766E' : '#E5E1D8',
                    color: isDone ? '#0F766E' : '#5B615E',
                  }}
                >
                  {isDone ? 'Okundu (+2 Yıldız)' : 'Bu Kutuyu Okudum'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
