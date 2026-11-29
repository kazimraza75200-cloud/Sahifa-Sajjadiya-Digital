import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 md:bottom-5 left-4 z-40 flex items-center gap-2.5 rounded-lg border border-amber-700/30 bg-amber-950/95 px-4 py-2.5 text-amber-100 shadow-lg backdrop-blur-md"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
      <span className="font-nastaleeq-tight text-sm leading-none pb-0.5">
        آف لائن موڈ فعال ہے — تمام دعائیں محفوظ شدہ ورژن سے دستیاب ہیں
      </span>
    </div>
  );
};
