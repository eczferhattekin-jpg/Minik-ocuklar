import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Beklenmeyen bir hata oluştu.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App error boundary caught:', error);
  }

  handleHardReload = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
      }
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((k) => window.caches.delete(k).catch(() => false)));
      }
    } catch {
      // Ignore cleanup errors and reload anyway
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            backgroundColor: '#FAF9F6',
            color: '#1F2421',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '420px',
              width: '100%',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E1D8',
              borderRadius: '24px',
              padding: '28px',
              textAlign: 'center',
            }}
          >
            <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 10px' }}>
              Minik Kaşifler yenileniyor
            </h1>
            <p style={{ fontSize: '14px', color: '#5B615E', lineHeight: 1.5, margin: '0 0 20px' }}>
              Ekranda geçici bir hata oluştu. Aşağıdaki düğmeyle uygulamayı temizleyip yeniden açabilirsiniz.
            </p>
            <button
              type="button"
              onClick={this.handleHardReload}
              style={{
                backgroundColor: '#0F766E',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '14px',
                padding: '12px 20px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                width: '100%',
              }}
            >
              Uygulamayı Yeniden Başlat
            </button>
            <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '14px', wordBreak: 'break-word' }}>
              {this.state.message}
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
