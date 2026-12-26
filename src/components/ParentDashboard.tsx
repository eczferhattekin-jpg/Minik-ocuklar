import React, { useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Copy,
  Download,
  Heart,
  Lock,
  Mic,
  Moon,
  Music,
  Palette,
  RefreshCw,
  RotateCcw,
  Share2,
  Smartphone,
  Star,
  Upload,
} from 'lucide-react';
import type { AppState, BadgeDef, ChildId, ChildProgress } from '../types/app';
import { BADGE_DEFINITIONS, CHILD_PROFILES } from '../data/curriculum';
import { getLastNDaysKeys, getTodayStat } from '../utils/storage';
import { useAppUpdate } from '../hooks/useAppUpdate';
import { PWAInstallButton } from './PWAInstallButton';

interface ParentDashboardProps {
  childrenProgress: Record<ChildId, ChildProgress>;
  fullState: AppState;
  onUpdateGoals: (
    childId: ChildId,
    goals: { dailyGoalActivities: number; dailyGoalStories: number; dailyGoalMinutes: number }
  ) => void;
  onResetChild: (childId: ChildId) => void;
  onImportBackup: (imported: AppState) => boolean;
}

const BADGE_ICON_MAP: Record<BadgeDef['iconName'], React.FC<{ className?: string }>> = {
  star: Star,
  book: BookOpen,
  moon: Moon,
  music: Music,
  palette: Palette,
  heart: Heart,
  mic: Mic,
  award: Award,
};

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  childrenProgress,
  fullState,
  onUpdateGoals,
  onResetChild,
  onImportBackup,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [gateAnswer, setGateAnswer] = useState('');
  const [gateError, setGateError] = useState(false);
  const [focusChild, setFocusChild] = useState<ChildId>('mihra');
  const [copiedLink, setCopiedLink] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const {
    currentVersion,
    serverInfo,
    hasNewVersion,
    checking,
    updating,
    statusMessage,
    checkForUpdate,
    applyUpdate,
  } = useAppUpdate();

  const updateLink =
    typeof window !== 'undefined' ? `${window.location.origin}/?update=latest` : '/?update=latest';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(updateLink);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      setBackupMessage({
        text: 'Link otomatik kopyalanamadı. Kutudaki adresi uzun basıp kopyalayabilirsiniz.',
        isError: true,
      });
    }
  };

  const handleShareLink = async () => {
    const shareText = `Minik Kaşifler (Mihra ve Meryem Hira) uygulamasını telefonunuza kurun veya son güncellemeyi yükleyin: ${updateLink}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Minik Kaşifler Uygulama & Güncelleme Linki',
          text: shareText,
          url: updateLink,
        });
        return;
      } catch {
        return;
      }
    }
    await handleCopyLink();
  };

  const handleExportBackup = () => {
    try {
      const json = JSON.stringify(fullState, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateStr = new Date().toISOString().slice(0, 10);
      a.download = `minik-kasifler-yedek-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupMessage({
        text: 'Gelişim yedeği indirildi. Bu dosyayı diğer telefona gönderip yükleyebilirsiniz.',
        isError: false,
      });
    } catch {
      setBackupMessage({
        text: 'Yedek dosyası oluşturulamadı. Tekrar deneyin.',
        isError: true,
      });
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        const ok = onImportBackup(parsed);
        if (ok) {
          setBackupMessage({
            text: 'Gelişim kayıtları bu telefona başarıyla aktarıldı!',
            isError: false,
          });
        } else {
          setBackupMessage({
            text: 'Geçersiz yedek dosyası. Lütfen Minik Kaşifler yedek dosyasını seçin.',
            isError: true,
          });
        }
      } catch {
        setBackupMessage({
          text: 'Dosya okunamadı. Lütfen geçerli bir JSON yedek dosyası seçin.',
          isError: true,
        });
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (gateAnswer.trim() === '14') {
      setUnlocked(true);
      setGateError(false);
    } else {
      setGateError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto py-16">
        <form
          onSubmit={handleUnlock}
          className="bg-white rounded-3xl border border-[#E5E1D8] p-8 space-y-5 text-center"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#EDF7F5] text-[#0F766E] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display font-bold text-2xl text-[#1F2421]">Ebeveyn Kontrolü</h1>
            <p className="text-sm text-[#5B615E]">
              Panele girmek için lütfen soruyu cevaplayın: <strong>8 + 6 = ?</strong>
            </p>
          </div>
          <input
            type="number"
            value={gateAnswer}
            onChange={(e) => setGateAnswer(e.target.value)}
            placeholder="Cevap"
            className="w-full px-4 py-3 text-center text-lg font-bold rounded-xl border border-[#E5E1D8] bg-[#FAF9F6] tabular-nums"
          />
          {gateError && (
            <p className="text-xs text-[#C94C5F]">Cevap doğru değil, tekrar deneyin.</p>
          )}
          <button
            type="submit"
            className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#1F2421] rounded-xl hover:opacity-92 cursor-pointer"
          >
            Ebeveyn Panelini Aç
          </button>
        </form>
      </div>
    );
  }

  const prog = childrenProgress[focusChild];
  const meta = CHILD_PROFILES[focusChild];
  const today = getTodayStat(prog);
  const last7Days = getLastNDaysKeys(7);
  const maxMinutes = Math.max(
    prog.dailyGoalMinutes,
    ...last7Days.map((d) => prog.dailyStats[d.key]?.minutes ?? 0),
    10
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#5B615E]">
            Aile Gelişim Takibi · Mihra (4 yaş) ve Meryem Hira (5 yaş)
          </p>
          <h1 className="font-display font-bold text-3xl text-[#1F2421] mt-1">
            Ebeveyn Kontrol Paneli
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2EFE9] rounded-xl border border-[#E5E1D8]">
          {(['mihra', 'meryem'] as ChildId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setFocusChild(id)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 ${
                focusChild === id ? 'bg-white text-[#1F2421] shadow-xs' : 'text-[#5B615E]'
              }`}
            >
              {CHILD_PROFILES[id].fullName} ({CHILD_PROFILES[id].age} yaş)
            </button>
          ))}
        </div>
      </div>

      {/* Side-by-side summary metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Toplam Yıldız', value: String(prog.stars), sub: `${prog.badges.length} / ${BADGE_DEFINITIONS.length} rozet` },
          { label: 'Bugünkü Süre', value: `${today.minutes} dk`, sub: `Hedef: ${prog.dailyGoalMinutes} dk` },
          { label: 'Elifba & Türkçe Harf', value: `${prog.learnedElifbaLetters.length} / ${prog.learnedTurkishLetters.length}`, sub: '28 Elifba · 29 Türkçe' },
          { label: 'Dinlenen Masal & Test', value: `${prog.storiesListened.length} / ${prog.completedQuizzes}`, sub: `${prog.pronunciationChecks} telaffuz denemesi` },
        ].map((metric) => (
          <div
            key={metric.label}
            className="bg-white rounded-2xl border border-[#E5E1D8] p-5 space-y-1"
          >
            <p className="text-xs font-medium text-[#5B615E]">{metric.label}</p>
            <p className="font-display font-bold text-2xl md:text-3xl text-[#1F2421] tabular-nums">
              {metric.value}
            </p>
            <p className="text-xs text-[#5B615E] tabular-nums">{metric.sub}</p>
          </div>
        ))}
      </section>

      {/* Weekly Usage Chart + Daily Goal Settings */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-7 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-xl text-[#1F2421]">
                Son 7 Günlük Kullanım Süresi
              </h2>
              <p className="text-xs text-[#5B615E]">
                {meta.fullName} · Günlük aktif öğrenme dakikası
              </p>
            </div>
            <span className="text-xs font-medium text-[#5B615E] tabular-nums">
              Hedef çizgisi: {prog.dailyGoalMinutes} dk
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {last7Days.map((day) => {
              const mins = prog.dailyStats[day.key]?.minutes ?? 0;
              const pct = Math.max(4, Math.round((mins / maxMinutes) * 100));
              return (
                <div key={day.key} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-semibold text-[#5B615E] tabular-nums">
                    {mins} dk
                  </span>
                  <div className="w-full max-w-[40px] flex-1 bg-[#F2EFE9] rounded-xl flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-xl transition-all duration-300"
                      style={{
                        height: `${mins > 0 ? pct : 4}%`,
                        backgroundColor: mins > 0 ? meta.themeColor : '#E5E1D8',
                      }}
                    />
                  </div>
                  <span className="text-[11px] text-[#5B615E]">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Adjustable Daily Goals */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-7 space-y-5">
          <div>
            <h2 className="font-display font-bold text-xl text-[#1F2421]">
              Günlük Hedef Ayarları
            </h2>
            <p className="text-xs text-[#5B615E]">
              {meta.fullName} için günlük okuma ve aktivite hedeflerini belirleyin.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1F2421] tabular-nums">
                <span>Günlük Aktivite / Oyun</span>
                <span>{prog.dailyGoalActivities} adet</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                value={prog.dailyGoalActivities}
                onChange={(e) =>
                  onUpdateGoals(focusChild, {
                    dailyGoalActivities: Number(e.target.value),
                    dailyGoalStories: prog.dailyGoalStories,
                    dailyGoalMinutes: prog.dailyGoalMinutes,
                  })
                }
                className="w-full accent-[#1F2421]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1F2421] tabular-nums">
                <span>Günlük Masal &amp; Okuma</span>
                <span>{prog.dailyGoalStories} hikaye</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={prog.dailyGoalStories}
                onChange={(e) =>
                  onUpdateGoals(focusChild, {
                    dailyGoalActivities: prog.dailyGoalActivities,
                    dailyGoalStories: Number(e.target.value),
                    dailyGoalMinutes: prog.dailyGoalMinutes,
                  })
                }
                className="w-full accent-[#1F2421]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1F2421] tabular-nums">
                <span>Günlük Ekran Süresi Hedefi</span>
                <span>{prog.dailyGoalMinutes} dk</span>
              </div>
              <input
                type="range"
                min={5}
                max={45}
                step={5}
                value={prog.dailyGoalMinutes}
                onChange={(e) =>
                  onUpdateGoals(focusChild, {
                    dailyGoalActivities: prog.dailyGoalActivities,
                    dailyGoalStories: prog.dailyGoalStories,
                    dailyGoalMinutes: Number(e.target.value),
                  })
                }
                className="w-full accent-[#1F2421]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E1D8] flex items-center justify-between">
            <span className="text-xs text-[#5B615E]">Sadece {meta.name} için sıfırla</span>
            <button
              type="button"
              onClick={() => onResetChild(focusChild)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#C94C5F] bg-[#FDF0F2] border border-[#F2CDD3] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              İlerlemeyi Sıfırla
            </button>
          </div>
        </div>
      </section>

      {/* Badges Gallery */}
      <section className="bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-[#1F2421]">
            Başarı Rozetleri ({prog.badges.length} / {BADGE_DEFINITIONS.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGE_DEFINITIONS.map((b) => {
            const earned = prog.badges.includes(b.id);
            const Icon = BADGE_ICON_MAP[b.iconName];
            return (
              <div
                key={b.id}
                className="p-4 rounded-2xl border flex items-start gap-3"
                style={{
                  backgroundColor: earned ? '#FEF6E4' : '#FAF9F6',
                  borderColor: earned ? '#F3D9A4' : '#E5E1D8',
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: earned ? '#B45309' : '#E5E1D8',
                    color: earned ? '#FFFFFF' : '#5B615E',
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-[#1F2421]">{b.title}</p>
                  <p className="text-xs text-[#5B615E] mt-0.5 leading-snug">{b.description}</p>
                  <p className="text-[11px] font-semibold mt-1.5 tabular-nums text-[#B45309]">
                    {earned ? 'Kazanıldı' : b.progressText(prog)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Drawings & Recent Activity Log */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E5E1D8] p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#1F2421]">
            Çizim Galerisi ({prog.drawings.length})
          </h2>
          {prog.drawings.length === 0 ? (
            <p className="text-sm text-[#5B615E] py-6">
              {meta.name} henüz atölyeden resim kaydetmedi.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {prog.drawings.map((d) => (
                <div key={d.id} className="rounded-xl border border-[#E5E1D8] overflow-hidden bg-white">
                  <img src={d.dataUrl} alt={d.title} className="w-full aspect-[3/2] object-cover" />
                  <p className="px-2.5 py-1.5 text-[11px] text-[#5B615E] truncate">
                    {d.templateName} · {d.createdAt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E5E1D8] p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#1F2421]">Son Aktiviteler</h2>
          {prog.activityLog.length === 0 ? (
            <p className="text-sm text-[#5B615E] py-6">Henüz aktivite kaydı yok.</p>
          ) : (
            <ul className="divide-y divide-[#E5E1D8]">
              {prog.activityLog.slice(0, 8).map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1F2421] truncate">{item.title}</p>
                    <p className="text-xs text-[#5B615E] tabular-nums">
                      {item.module} · {item.timestamp}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#B45309] tabular-nums whitespace-nowrap shrink-0">
                    +{item.stars} yıldız
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* App Update Link & Multi-Phone Sharing / Backup Transfer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-7 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#5B615E] tabular-nums">
                Mevcut sürüm: v{currentVersion}
                {serverInfo ? ` · Yayın: ${serverInfo.releasedAt}` : ''}
              </p>
              <h2 className="font-display font-bold text-xl text-[#1F2421]">
                Uygulama Güncelleme &amp; Link Paylaşımı
              </h2>
            </div>
            <PWAInstallButton compact />
          </div>

          {serverInfo?.notes && (
            <p className="text-xs leading-relaxed text-[#5B615E] bg-[#FAF9F6] border border-[#E5E1D8] rounded-2xl p-4">
              <strong className="text-[#1F2421]">Son yenilikler (v{serverInfo.version}):</strong>{' '}
              {serverInfo.notes}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={applyUpdate}
              disabled={updating}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white rounded-xl hover:opacity-92 disabled:opacity-60 cursor-pointer min-h-[44px]"
              style={{ backgroundColor: hasNewVersion ? '#C94C5F' : '#0F766E' }}
            >
              <RefreshCw className={`w-4 h-4 ${updating ? 'animate-spin' : ''}`} />
              {updating ? 'Yükleniyor...' : 'Son Güncellemeyi Yükle ve Kur'}
            </button>

            <button
              type="button"
              onClick={() => checkForUpdate(true)}
              disabled={checking}
              className="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] cursor-pointer min-h-[44px]"
            >
              {checking ? 'Kontrol ediliyor...' : 'Güncellemeyi Kontrol Et'}
            </button>
          </div>

          {statusMessage && (
            <p className="text-xs font-medium text-[#0F766E]">{statusMessage}</p>
          )}

          <div className="pt-4 border-t border-[#E5E1D8] space-y-2.5">
            <label className="text-xs font-semibold text-[#1F2421] flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-[#0F766E]" />
              Diğer Telefonda Açma ve Güncelleme Linki
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={updateLink}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 px-3.5 py-2.5 text-xs font-medium text-[#1F2421] bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl min-h-[44px]"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#1F2421] bg-white border border-[#E5E1D8] rounded-xl hover:bg-[#F2EFE9] cursor-pointer min-h-[44px] whitespace-nowrap shrink-0"
              >
                {copiedLink ? <Check className="w-4 h-4 text-[#0F766E]" /> : <Copy className="w-4 h-4" />}
                {copiedLink ? 'Kopyalandı' : 'Linki Kopyala'}
              </button>
              <button
                type="button"
                onClick={handleShareLink}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1F2421] rounded-xl hover:opacity-90 cursor-pointer min-h-[44px] whitespace-nowrap shrink-0"
              >
                <Share2 className="w-4 h-4" />
                Gönder
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-[#5B615E]">
              Bu linki diğer telefondan açıp ana ekrana eklediğinizde uygulama doğrudan kurulur ve tıklayınca son güncellemeyi yükler.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5E1D8] p-6 md:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <h2 className="font-display font-bold text-xl text-[#1F2421]">
              Diğer Telefona Gelişim Aktar
            </h2>
            <p className="text-xs leading-relaxed text-[#5B615E]">
              Kayıtlar bu cihazın hafızasında tutulur. Mihra ve Meryem Hira’nın yıldızlarını, rozetlerini ve çizimlerini başka bir telefonda görmek için yedeği indirip diğer telefona yükleyebilirsiniz.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleExportBackup}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#1F2421] bg-[#FEF6E4] border border-[#F3D9A4] rounded-xl hover:opacity-90 cursor-pointer min-h-[48px]"
            >
              <Download className="w-4 h-4 text-[#B45309]" />
              Gelişim Yedeğini İndir
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F766E] bg-[#EDF7F5] border border-[#B8DED8] rounded-xl hover:opacity-90 cursor-pointer min-h-[48px]"
            >
              <Upload className="w-4 h-4" />
              Başka Telefondan Yedek Yükle
            </button>

            {backupMessage && (
              <p
                className={`text-xs font-medium leading-relaxed ${
                  backupMessage.isError ? 'text-[#C94C5F]' : 'text-[#0F766E]'
                }`}
              >
                {backupMessage.text}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
