import { useEffect, useState } from 'react';

export const LOCAL_APP_VERSION = '2.4.0';

interface AppVersionInfo {
  version: string;
  releasedAt: string;
  notes: string;
}

export function useAppUpdate() {
  const [serverInfo, setServerInfo] = useState<AppVersionInfo | null>(null);
  const [checking, setChecking] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const checkForUpdate = async (manual = false) => {
    if (manual) {
      setChecking(true);
      setStatusMessage(null);
    }
    try {
      const resp = await fetch(`/api/app-version?t=${Date.now()}`, { cache: 'no-store' });
      if (resp.ok) {
        const data = (await resp.json()) as AppVersionInfo;
        setServerInfo(data);
        if (manual) {
          if (data.version !== LOCAL_APP_VERSION) {
            setStatusMessage(`Yeni sürüm hazır (v${data.version})! Yüklemek için dokunun.`);
          } else {
            setStatusMessage(`Güncel sürümdesiniz (v${data.version}). Yenilemek isterseniz tekrar yükleyebilirsiniz.`);
          }
        }
      } else if (manual) {
        setStatusMessage('Sürüm kontrolü şu an yapılamadı. İnternet bağlantınızı kontrol edin.');
      }
    } catch {
      if (manual) {
        setStatusMessage('Bağlantı sağlanamadı. Lütfen daha sonra tekrar deneyin.');
      }
    } finally {
      if (manual) setChecking(false);
    }
  };

  useEffect(() => {
    checkForUpdate(false);
  }, []);

  // Force check SW, clear old caches, and reload latest version cleanly
  const applyUpdate = async () => {
    setUpdating(true);
    setStatusMessage('Son sürüm yükleniyor...');
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
        await Promise.all(regs.map((r) => r.unregister().catch(() => {})));
      }
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((k) => window.caches.delete(k)));
      }
    } catch {
      // Proceed to reload anyway
    }
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
  };

  const hasNewVersion = Boolean(serverInfo && serverInfo.version !== LOCAL_APP_VERSION);

  return {
    currentVersion: LOCAL_APP_VERSION,
    serverInfo,
    hasNewVersion,
    checking,
    updating,
    statusMessage,
    checkForUpdate,
    applyUpdate,
  };
}
