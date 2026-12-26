import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

// Only register the offline service worker in production builds, and guard against
// restricted iOS WebView/iframe environments where navigator.serviceWorker can throw.
try {
  if (import.meta.env.PROD) {
    registerSW({
      immediate: true,
      onRegisterError(err) {
        console.debug('SW registration skipped:', err);
      },
    });
  } else if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister().catch(() => false))))
      .catch(() => {});
  }
} catch {
  // Never block app startup if service worker APIs are unavailable
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
