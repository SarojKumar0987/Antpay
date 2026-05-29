import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => void;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const PWAInstallButton = () => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia(
      '(display-mode: standalone)',
    ).matches;
    setIsInstalled(isStandalone);

    // Browser and Device Info
    const ua = navigator.userAgent.toLowerCase();
    const isAndroid = ua.includes('android');
    const isIOS = /iphone|ipad|ipod/.test(ua);
    const isWindows = ua.includes('windows');
    const browser = navigator.userAgent;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      setDeferredPrompt(promptEvent);
      setShowInstallBanner(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowInstallBanner(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt,
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const choiceResult = await deferredPrompt.userChoice;

    if (choiceResult.outcome === 'accepted') {
    } else {
    }

    setDeferredPrompt(null);
    setShowInstallBanner(false);
  };

  const handleDismiss = () => {
    setShowInstallBanner(false);
  };

  const handleOpenApp = () => {
    window.location.href = window.location.origin;
  };

  // if (isInstalled) {
  //   return (
  //     <div className="fixed bottom-0 w-full bg-blue-600 text-white p-4 flex justify-between items-center z-[10000] shadow-md">
  //       <span className="text-sm sm:text-base">
  //         <strong>Antpay Affiliate</strong> is already installed.
  //       </span>
  //       <button
  //         onClick={handleOpenApp}
  //         className="bg-white text-blue-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-100"
  //       >
  //         Open App
  //       </button>
  //     </div>
  //   );
  // }

  if (!showInstallBanner) return null;

  return (
    <div className="fixed bottom-0 w-full bg-blue-600 text-white p-4 flex flex-col sm:flex-row justify-between items-center z-[10000] shadow-md gap-3 sm:gap-0">
      <span className="text-sm sm:text-base">
        Install <strong>Antpay Affiliate</strong> on your device.
      </span>
      <div className="flex gap-2">
        <button
          onClick={handleInstall}
          className="bg-white text-blue-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-100"
        >
          Install
        </button>
        <button
          onClick={handleDismiss}
          className="border border-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};

export default PWAInstallButton;
