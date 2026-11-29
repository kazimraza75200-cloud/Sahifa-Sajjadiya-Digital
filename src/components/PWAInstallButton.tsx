import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#14532D]/30 dark:border-[#C8A25B]/40 bg-[#14532D]/5 dark:bg-[#C8A25B]/10 text-[#14532D] dark:text-[#E5C98B] hover:bg-[#14532D]/10 dark:hover:bg-[#C8A25B]/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'min-h-[40px] px-3 py-1.5 text-sm' : 'min-h-[44px] px-4 py-2 text-base'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="font-nastaleeq-tight leading-none pb-0.5">آف لائن ایپ انسٹال کریں</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'min-h-[40px] px-3 py-1.5 text-sm' : 'min-h-[44px] px-4 py-2 text-base'
          }`}
        >
          <Share className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="font-nastaleeq-tight leading-none pb-0.5">آئی فون پر محفوظ کریں</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-[#181B19] p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-3">
                <h3
                  id="ios-install-title"
                  className="font-nastaleeq-tight text-xl font-bold text-stone-900 dark:text-stone-100"
                >
                  آئی فون / آئی پیڈ پر انسٹال کریں
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                  aria-label="بند کریں"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 font-nastaleeq text-lg text-stone-700 dark:text-stone-300">
                <li>۱۔ سفاری براؤزر کے نیچے موجود <strong>Share</strong> بٹن پر ٹیپ کریں۔</li>
                <li>۲۔ فہرست میں نیچے جائیں اور <strong>Add to Home Screen</strong> منتخب کریں۔</li>
                <li>۳۔ اب آپ انٹرنیٹ کے بغیر بھی تمام دعائیں پڑھ سکتے ہیں۔</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-lg bg-[#14532D] dark:bg-[#C8A25B] text-[#FBF9F5] dark:text-[#111312] font-nastaleeq-tight text-lg font-medium cursor-pointer"
              >
                سمجھ گیا
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
