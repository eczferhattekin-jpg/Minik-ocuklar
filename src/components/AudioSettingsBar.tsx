import React, { useEffect, useState } from 'react';
import { Gauge, Sparkles, Volume2 } from 'lucide-react';
import {
  getAudioPrefs,
  setAudioPrefs,
  speakWithGeminiTTS,
  subscribeAudioPrefs,
  ULTRA_HD_TR_STYLE,
} from '../utils/audio';

const SPEED_OPTIONS = [
  { value: 0.65, label: '0.65×', hint: 'Çok Yavaş' },
  { value: 0.8, label: '0.8×', hint: 'Yavaş' },
  { value: 0.92, label: 'Normal', hint: 'Net' },
  { value: 1.08, label: '1.1×', hint: 'Hızlı' },
  { value: 1.25, label: '1.25×', hint: 'Çok Hızlı' },
];

interface AudioSettingsBarProps {
  compact?: boolean;
  sampleText?: string;
}

export const AudioSettingsBar: React.FC<AudioSettingsBarProps> = ({
  compact = false,
  sampleText = 'Merhaba! Haydi birlikte net ve anlaşılır okuyalım.',
}) => {
  const [prefs, setPrefs] = useState(() => getAudioPrefs());
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    return subscribeAudioPrefs(setPrefs);
  }, []);

  const handleTest = async () => {
    setTesting(true);
    try {
      await speakWithGeminiTTS(sampleText, 'tr-TR', ULTRA_HD_TR_STYLE, undefined, undefined, prefs.hdMode);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border border-[#E5E1D8] bg-white ${
        compact ? 'p-3.5' : 'p-4 md:p-5'
      } flex flex-wrap items-center justify-between gap-3`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F2421] whitespace-nowrap">
          <Gauge className="w-4 h-4 text-[#0F766E]" />
          Ses Hızı:
        </span>
        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#F2EFE9] border border-[#E5E1D8]">
          {SPEED_OPTIONS.map((opt) => {
            const active = Math.abs(prefs.rate - opt.value) < 0.05;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAudioPrefs({ rate: opt.value })}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap min-h-[34px] ${
                  active ? 'bg-white text-[#1F2421] shadow-xs' : 'text-[#5B615E] hover:text-[#1F2421]'
                }`}
                title={opt.hint}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setAudioPrefs({ hdMode: !prefs.hdMode })}
          className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border cursor-pointer min-h-[38px] whitespace-nowrap ${
            prefs.hdMode
              ? 'bg-[#EDF7F5] border-[#0F766E] text-[#0F766E]'
              : 'bg-[#FAF9F6] border-[#E5E1D8] text-[#5B615E]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          {prefs.hdMode ? 'Ultra HD Stüdyo Sesi' : 'Standart Hızlı Ses'}
        </button>

        <button
          type="button"
          disabled={testing}
          onClick={handleTest}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1F2421] rounded-xl hover:opacity-90 disabled:opacity-60 cursor-pointer min-h-[38px] whitespace-nowrap"
        >
          <Volume2 className="w-3.5 h-3.5" />
          {testing ? 'Hazırlanıyor...' : 'Sesi Dene'}
        </button>
      </div>
    </div>
  );
};
