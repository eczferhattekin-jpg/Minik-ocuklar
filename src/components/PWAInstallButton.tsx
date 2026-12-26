import React, { useState } from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Already running as an installed iPhone/Android home-screen app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F766E] bg-[#EDF7F5] border border-[#B8DED8] rounded-xl hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]'
            : 'inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F766E] bg-[#EDF7F5] border border-[#B8DED8] rounded-xl hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]'
        }
      >
        {isInstallable ? <Download className="w-4 h-4 shrink-0" /> : <Smartphone className="w-4 h-4 shrink-0" />}
        <span>{isInstallable ? 'Uygulamayı Yükle' : 'Telefona Ekle'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white border border-[#E5E1D8] p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile grab bar */}
            <div className="sm:hidden w-10 h-1.5 rounded-full bg-[#E5E1D8] mx-auto -mt-2" aria-hidden="true" />

            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-xl text-[#1F2421]">
                  Minik Kaşifler’i Telefona Ekle
                </h3>
                <p className="text-xs text-[#5B615E] mt-1">
                  Tam ekran uygulama gibi ana ekranınızdan açın.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Kapat"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] flex items-center justify-center text-[#5B615E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#1F2421]">
              <div
                className="p-4 rounded-2xl border space-y-1.5"
                style={{
                  backgroundColor: isIOS ? '#EDF7F5' : '#FAF9F6',
                  borderColor: isIOS ? '#B8DED8' : '#E5E1D8',
                }}
              >
                <p className="font-display font-bold text-sm flex items-center gap-2">
                  <Share className="w-4 h-4 text-[#0F766E]" />
                  iPhone / iPad (Safari)
                </p>
                <ol className="text-xs text-[#5B615E] space-y-1 list-decimal list-inside leading-relaxed">
                  <li>
                    Uygulamayı <strong>Safari</strong> ile açın.
                  </li>
                  <li>
                    Alttaki <strong>Paylaş</strong> simgesine dokunun.
                  </li>
                  <li>
                    <strong>“Ana Ekrana Ekle”</strong> seçeneğine dokunup onaylayın.
                  </li>
                </ol>
              </div>

              <div
                className="p-4 rounded-2xl border space-y-1.5"
                style={{
                  backgroundColor: isAndroid ? '#EDF7F5' : '#FAF9F6',
                  borderColor: isAndroid ? '#B8DED8' : '#E5E1D8',
                }}
              >
                <p className="font-display font-bold text-sm flex items-center gap-2">
                  <MoreVertical className="w-4 h-4 text-[#0F766E]" />
                  Android (Chrome)
                </p>
                <ol className="text-xs text-[#5B615E] space-y-1 list-decimal list-inside leading-relaxed">
                  <li>
                    Uygulamayı <strong>Chrome</strong> tarayıcıda açın.
                  </li>
                  <li>
                    Sağ üstteki <strong>⋮ menü</strong> düğmesine dokunun.
                  </li>
                  <li>
                    <strong>“Uygulamayı yükle”</strong> veya <strong>“Ana ekrana ekle”</strong> seçeneğini seçin.
                  </li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[46px] rounded-xl bg-[#1F2421] text-white text-sm font-semibold cursor-pointer"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </>
  );
};
