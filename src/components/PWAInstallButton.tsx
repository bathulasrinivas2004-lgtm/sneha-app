import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { triggerHaptic } from '../utils/haptics';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'card' | 'banner';
}

export function PWAInstallButton({ variant = 'sidebar' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(false);

  const handleInstallClick = async () => {
    triggerHaptic('medium');
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const guideModal = (
    <AnimatePresence>
      {showGuide && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#191229] border border-[#6D28D9]/15 dark:border-white/12 p-6 shadow-2xl space-y-5 text-[#14101F] dark:text-[#F4F1FA]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Sneha icon"
                  className="w-11 h-11 rounded-2xl shadow-sm"
                />
                <div>
                  <h3 className="text-base font-bold leading-tight">
                    {isIOS ? 'Install Sneha on iPhone / iPad' : 'Install Sneha App'}
                  </h3>
                  <p className="text-xs text-[#6E6488] dark:text-[#9E94B8] mt-0.5">
                    Free home-screen app · Fullscreen mode
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="p-1.5 rounded-full hover:bg-[#F3EEFC] dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-sm text-[#3F3559] dark:text-[#D5CEE8]">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#EDE9FE] dark:bg-[#2C1E54] text-[#6D28D9] dark:text-[#C4B5FD] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Open Sneha in <strong>Safari</strong> and tap the{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                      <Share className="w-3.5 h-3.5 inline" /> Share
                    </span>{' '}
                    button in the toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#EDE9FE] dark:bg-[#2C1E54] text-[#6D28D9] dark:text-[#C4B5FD] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Scroll down and tap{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                      <PlusSquare className="w-3.5 h-3.5 inline" /> Add to Home Screen
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#EDE9FE] dark:bg-[#2C1E54] text-[#6D28D9] dark:text-[#C4B5FD] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    Tap <strong>Add</strong> in the top-right corner to launch Sneha like a native
                    app.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm text-[#3F3559] dark:text-[#D5CEE8]">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#EDE9FE] dark:bg-[#2C1E54] text-[#6D28D9] dark:text-[#C4B5FD] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Open Sneha directly in <strong>Chrome</strong> (Android or Desktop) or{' '}
                    <strong>Safari</strong> (iPhone).
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#EDE9FE] dark:bg-[#2C1E54] text-[#6D28D9] dark:text-[#C4B5FD] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Tap the browser menu (<strong>⋮</strong> in Chrome or <strong>Share</strong> in
                    Safari) and select <strong>Install app</strong> /{' '}
                    <strong>Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setShowGuide(false);
              }}
              className="w-full min-h-[44px] rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors"
            >
              Got it
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Settings card variant
  if (variant === 'card') {
    if (isInstalled) {
      return (
        <div className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">Sneha App Installed</p>
            <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
              Running in standalone full-screen app mode on this device.
            </p>
          </div>
        </div>
      );
    }

    return (
      <>
        <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/15 dark:border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/pwa-192x192.png"
              alt="Sneha app icon"
              className="w-12 h-12 rounded-2xl shadow-sm shrink-0"
            />
            <div>
              <p className="text-sm font-bold">Install Sneha on Your Phone</p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8] mt-0.5">
                {isInstallable
                  ? 'Add Sneha to your home screen for free — works full-screen like a native app.'
                  : isIOS
                    ? 'Add Sneha to your iPhone Home Screen from Safari for free.'
                    : 'Install via Chrome or Safari to open Sneha full-screen from your home screen.'}
              </p>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleInstallClick}
            className="min-h-[44px] px-5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold flex items-center justify-center gap-2 shrink-0 shadow-sm shadow-[#6D28D9]/25"
          >
            {isIOS ? <Smartphone className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            <span>{isInstallable ? 'Install App' : isIOS ? 'Install on iOS' : 'How to Install'}</span>
          </motion.button>
        </section>
        {guideModal}
      </>
    );
  }

  // Hide sidebar and mobile banner automatically when running in standalone mode
  if (isInstalled) {
    return null;
  }

  // Mobile floating install banner (only shown when native prompt is ready or on iOS)
  if (variant === 'banner') {
    if (dismissedBanner || (!isInstallable && !isIOS)) {
      return null;
    }

    return (
      <>
        <div className="lg:hidden mx-4 mt-3 mb-1 rounded-2xl bg-white/95 dark:bg-[#191229]/95 border border-[#6D28D9]/18 dark:border-white/12 p-3 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Sneha"
              className="w-9 h-9 rounded-xl shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">Install Sneha App</p>
              <p className="text-[11px] text-[#6E6488] dark:text-[#9E94B8] truncate">
                {isIOS ? 'Add to iPhone Home Screen' : 'Free · Opens full-screen'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={handleInstallClick}
              className="min-h-[34px] px-3.5 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold"
            >
              Install
            </motion.button>
            <button
              type="button"
              onClick={() => setDismissedBanner(true)}
              aria-label="Dismiss install banner"
              className="p-1.5 rounded-lg text-[#7C709B] hover:bg-[#F3EEFC] dark:hover:bg-white/10"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        {guideModal}
      </>
    );
  }

  // Desktop sidebar button (only shown when native prompt is available or on iOS)
  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      <motion.button
        whileTap={{ scale: 0.96 }}
        type="button"
        onClick={handleInstallClick}
        className="w-full min-h-[42px] px-4 rounded-2xl bg-[#F4F0FC] dark:bg-[#231B38] hover:bg-[#EDE9FE] dark:hover:bg-[#2E224B] text-[#4C1D95] dark:text-[#DDD6FE] text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{isIOS ? 'Install on iOS' : 'Install Sneha App'}</span>
      </motion.button>
      {guideModal}
    </>
  );
}
