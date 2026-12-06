import React, { useRef } from 'react';
import {
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { DuaItem, RecitationMode } from '../types/sahifa';
import { HOVER_SPRING } from './HoverMotionPrimitives';

interface AudioRecitationBarProps {
  dua: DuaItem;
  isOpen: boolean;
  isPlaying: boolean;
  activeVerseIndex: number;
  playbackRate: number;
  repeatVerse: boolean;
  mode: RecitationMode;
  verseProgress: number;
  voiceNotice: string | null;
  customAudioUrl: string | null;
  customAudioName: string | null;
  customDuration: number;
  customCurrentTime: number;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  onTogglePlay: () => void;
  onNextVerse: () => void;
  onPrevVerse: () => void;
  onChangeMode: (mode: RecitationMode) => void;
  onChangeRate: (rate: number) => void;
  onToggleRepeat: () => void;
  onLoadCustomAudio: (file: File) => void;
  onSeekCustomAudio: (sec: number) => void;
  onAudioTimeUpdate: (time: number) => void;
  onAudioLoadedMetadata: (duration: number) => void;
  onAudioEnded: () => void;
  onClose: () => void;
}

function formatSeconds(sec: number): string {
  if (!isFinite(sec) || sec < 0) return '0:00';
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export const AudioRecitationBar: React.FC<AudioRecitationBarProps> = ({
  dua,
  isOpen,
  isPlaying,
  activeVerseIndex,
  playbackRate,
  repeatVerse,
  mode,
  verseProgress,
  voiceNotice,
  customAudioUrl,
  customAudioName,
  customDuration,
  customCurrentTime,
  audioRef,
  onTogglePlay,
  onNextVerse,
  onPrevVerse,
  onChangeMode,
  onChangeRate,
  onToggleRepeat,
  onLoadCustomAudio,
  onSeekCustomAudio,
  onAudioTimeUpdate,
  onAudioLoadedMetadata,
  onAudioEnded,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const rates = [0.75, 1, 1.25, 1.5];
  const modes: { id: RecitationMode; label: string }[] = [
    { id: 'arabic-voice', label: 'عربی تلاوت' },
    { id: 'urdu-voice', label: 'اردو ترجمہ' },
    { id: 'guided-cadence', label: 'خودکار رفتار' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLoadCustomAudio(file);
    }
    e.target.value = '';
  };

  return (
    <div
      role="region"
      aria-label="آڈیو تلاوت پلیئر"
      className="fixed bottom-14 md:bottom-4 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto max-w-3xl rounded-2xl border border-blue-200 dark:border-blue-800 bg-[#EBF2FA]/95 dark:bg-[#12203A]/95 shadow-2xl backdrop-blur-md p-4">
        {/* Hidden HTML5 Audio Element for Custom Local MP3 Recitations */}
        {customAudioUrl && (
          <audio
            ref={audioRef}
            src={customAudioUrl}
            onTimeUpdate={(e) => onAudioTimeUpdate(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => onAudioLoadedMetadata(e.currentTarget.duration)}
            onEnded={onAudioEnded}
            className="hidden"
          />
        )}

        {/* Top Row: Active Dua & Close */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Volume2
              className="h-4 w-4 shrink-0 text-[#1E3A8A] dark:text-[#C8A25B]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-nastaleeq-tight text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {dua.urduTitle}
              </p>
              <p className="font-ui tabular-nums text-xs text-slate-600 dark:text-slate-400 truncate">
                {mode === 'custom-audio' && customAudioName
                  ? customAudioName
                  : `فقرہ ${activeVerseIndex + 1} از ${dua.verses.length}`}
                {voiceNotice ? ` · ${voiceNotice}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="آڈیو پلیئر بند کریں"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-blue-200/60 dark:hover:bg-blue-900/50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-3">
          {mode === 'custom-audio' && customAudioUrl ? (
            <div className="flex items-center gap-3" dir="ltr">
              <span className="font-ui tabular-nums text-xs text-slate-500 dark:text-slate-400 w-10">
                {formatSeconds(customCurrentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={customDuration || 100}
                value={customCurrentTime}
                onChange={(e) => onSeekCustomAudio(Number(e.target.value))}
                aria-label="آڈیو ٹائم لائن"
                className="flex-1 accent-[#1E3A8A] dark:accent-[#C8A25B] cursor-pointer"
              />
              <span className="font-ui tabular-nums text-xs text-slate-500 dark:text-slate-400 w-10 text-right">
                {formatSeconds(customDuration)}
              </span>
            </div>
          ) : (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-blue-200 dark:bg-blue-950">
              <div
                className="h-full bg-[#1E3A8A] dark:bg-[#C8A25B] transition-all duration-150"
                style={{ width: `${verseProgress}%` }}
              />
            </div>
          )}
        </div>

        {/* Controls Row */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          {/* Transport Buttons */}
          <div className="flex items-center gap-1.5">
            <motion.button
              type="button"
              onClick={onPrevVerse}
              disabled={mode === 'custom-audio' || activeVerseIndex === 0}
              aria-label="پچھلا فقرہ"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.92 }}
              transition={HOVER_SPRING}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-blue-200/70 dark:hover:bg-blue-900/50 disabled:opacity-35 cursor-pointer"
            >
              <SkipForward className="h-4 w-4" />
            </motion.button>

            <motion.button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'روکیں' : 'چلائیں'}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.93 }}
              transition={HOVER_SPRING}
              className="hover-shimmer min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-[#1E3A8A] dark:bg-[#C8A25B] text-[#F8FAFC] dark:text-[#0B1528] hover:bg-[#172E6E] dark:hover:bg-[#D7B56F] transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5 fill-current" />
              )}
            </motion.button>

            <motion.button
              type="button"
              onClick={onNextVerse}
              disabled={
                mode === 'custom-audio' || activeVerseIndex >= dua.verses.length - 1
              }
              aria-label="اگلا فقرہ"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.92 }}
              transition={HOVER_SPRING}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-blue-200/70 dark:hover:bg-blue-900/50 disabled:opacity-35 cursor-pointer"
            >
              <SkipBack className="h-4 w-4" />
            </motion.button>

            <motion.button
              type="button"
              onClick={onToggleRepeat}
              aria-label="فقرہ دہرائیں"
              aria-pressed={repeatVerse}
              whileHover={{ scale: 1.1, rotate: -15 }}
              whileTap={{ scale: 0.92 }}
              transition={HOVER_SPRING}
              className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                repeatVerse
                  ? 'bg-[#1E3A8A]/15 dark:bg-[#C8A25B]/20 text-[#1E3A8A] dark:text-[#C8A25B]'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-blue-200/60 dark:hover:bg-blue-900/50'
              }`}
            >
              <Repeat className="h-4 w-4" />
            </motion.button>
          </div>

          {/* Mode & Speed Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-lg bg-blue-200/70 dark:bg-[#0B1528] p-0.5">
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeMode(m.id)}
                  className={`min-h-[34px] rounded-md px-2.5 text-xs font-nastaleeq-tight transition-colors whitespace-nowrap cursor-pointer ${
                    mode === m.id
                      ? 'bg-[#F4F8FD] dark:bg-[#1B2F54] text-[#1E3A8A] dark:text-[#E5C98B] font-semibold'
                      : 'text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
                onChangeRate(rates[nextIdx]);
              }}
              aria-label="رفتار تبدیل کریں"
              className="min-h-[36px] rounded-lg border border-blue-200 dark:border-blue-800 bg-[#F4F8FD] dark:bg-[#0B1528] px-2.5 font-ui tabular-nums text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-blue-100 dark:hover:bg-[#192B4D] cursor-pointer"
            >
              {playbackRate}x
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="اپنی ڈیوائس سے MP3 تلاوت لوڈ کریں"
              className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border px-2.5 text-xs font-nastaleeq-tight transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'custom-audio'
                  ? 'border-[#1E3A8A] dark:border-[#C8A25B] text-[#1E3A8A] dark:text-[#C8A25B] bg-[#1E3A8A]/10 dark:bg-[#C8A25B]/15'
                  : 'border-blue-200 dark:border-blue-800 bg-[#F4F8FD] dark:bg-[#0B1528] text-slate-700 dark:text-slate-300 hover:bg-blue-100 dark:hover:bg-[#192B4D]'
              }`}
            >
              <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>آڈیو فائل</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
