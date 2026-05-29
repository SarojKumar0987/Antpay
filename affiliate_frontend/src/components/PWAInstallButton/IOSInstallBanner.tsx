import { useEffect, useState } from 'react';

const IOSInstallBanner = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const isIos = /iphone|ipad|ipod/.test(
      window.navigator.userAgent.toLowerCase(),
    );
    const isInStandaloneMode =
      'standalone' in window.navigator && (window.navigator as any).standalone;

    if (isIos && !isInStandaloneMode) {
      setShowBanner(true);
    }
  }, []);

  const hideBanner = () => {
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        width: '100%',
        background: '#1976d2',
        color: 'white',
        padding: '12px',
        textAlign: 'center',
        zIndex: 9999,
      }}
    >
      <p style={{ margin: 0 }}>
        Install <strong>Antpay Affiliate</strong> on your iPhone:
        <br />
        Tap <span style={{ fontWeight: 'bold' }}>Share</span> then{' '}
        <span style={{ fontWeight: 'bold' }}>“Add to Home Screen”</span>.
      </p>
      <button
        onClick={hideBanner}
        style={{
          marginTop: '10px',
          background: 'white',
          color: '#1976d2',
          border: 'none',
          padding: '6px 12px',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        Dismiss
      </button>
    </div>
  );
};

export default IOSInstallBanner;
