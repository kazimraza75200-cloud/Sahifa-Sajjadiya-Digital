import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Headphones,
  List,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ALL_PRAYERS, CATEGORY_MAP } from '../data/sahifaCatalog';
import { DisplayMode, DuaItem, ReadingPreferences, VerseBookmark } from '../types/sahifa';
import { HOVER_SPRING, LuminousManuscriptCard } from './HoverMotionPrimitives';
import { PWAInstallButton } from './PWAInstallButton';

interface DuaReaderViewProps {
  dua: DuaItem;
  highlightedVerseNumber: number | null;
  prefs: ReadingPreferences;
  onToggleDarkMode: () => void;
  onAdjustFontSize: (delta: number) => void;
  onResetFontSize: () => void;
  onSetDisplayMode: (mode: DisplayMode) => void;
  onSelectDua: (duaId: string) => void;
  isDuaBookmarked: boolean;
  onToggleDuaBookmark: () => void;
  isVerseBookmarked: (verseNumber: number) => boolean;
  verseBookmarks: VerseBookmark[];
  onToggleVerseBookmark: (verseNumber: number) => void;
  onUpdateVerseNote: (key: string, note: string) => void;
  onPlayFromVerse: (verseIndex: number) => void;
  onToggleAudioPanel: () => void;
  activeAudioVerseIndex: number;
  isAudioPlaying: boolean;
  isAudioOpen: boolean;
}

export const DuaReaderView: React.FC<DuaReaderViewProps> = ({
  dua,
  highlightedVerseNumber,
  prefs,
  onToggleDarkMode,
  onAdjustFontSize,
  onResetFontSize,
  onSetDisplayMode,
  onSelectDua,
  isDuaBookmarked,
  onToggleDuaBookmark,
  isVerseBookmarked,
  verseBookmarks,
  onToggleVerseBookmark,
  onUpdateVerseNote,
  onPlayFromVerse,
  onToggleAudioPanel,
  activeAudioVerseIndex,
  isAudioPlaying,
  isAudioOpen,
}) => {
  const [showMobileIndexDrawer, setShowMobileIndexDrawer] = useState(false);
  const [copiedVerse, setCopiedVerse] = useState<number | null>(null);
  const [editingNoteVerse, setEditingNoteVerse] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [readProgress, setReadProgress] = useState(0);
  const verseRefs = useRef<Record<number, HTMLElement | null>>({});
  const articleRef = useRef<HTMLElement | null>(null);

  const currentIdx = ALL_PRAYERS.findIndex((p) => p.id === dua.id);
  const prevDua = currentIdx > 0 ? ALL_PRAYERS[currentIdx - 1] : null;
  const nextDua =
    currentIdx >= 0 && currentIdx < ALL_PRAYERS.length - 1
      ? ALL_PRAYERS[currentIdx + 1]
      : null;

  const category = CATEGORY_MAP[dua.category];

  // Scroll to highlighted verse (from search or bookmark jump)
  useEffect(() => {
    if (highlightedVerseNumber && verseRefs.current[highlightedVerseNumber]) {
      verseRefs.current[highlightedVerseNumber]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [dua.id, highlightedVerseNumber]);

  // Smoothly keep active audio verse in view while playing
  useEffect(() => {
    if (!isAudioPlaying) return;
    const activeVerse = dua.verses[activeAudioVerseIndex];
    if (activeVerse && verseRefs.current[activeVerse.number]) {
      verseRefs.current[activeVerse.number]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeAudioVerseIndex, isAudioPlaying, dua.verses]);

  // Track reading progress through the current Dua
  useEffect(() => {
    let rafId = 0;

    const calculateProgress = () => {
      const articleEl = articleRef.current;
      if (!articleEl) {
        setReadProgress(0);
        return;
      }

      const rect = articleEl.getBoundingClientRect();
      const articleBottom = rect.bottom + window.scrollY;
      const scrollableDistance = articleBottom - window.innerHeight;

      if (scrollableDistance <= 0) {
        setReadProgress(100);
        return;
      }

      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollableDistance));
      setReadProgress(ratio * 100);
    };

    const scheduleCalculation = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        calculateProgress();
      });
    };

    scheduleCalculation();

    window.addEventListener('scroll', scheduleCalculation, { passive: true });
    window.addEventListener('resize', scheduleCalculation, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && articleRef.current) {
      resizeObserver = new ResizeObserver(scheduleCalculation);
      resizeObserver.observe(articleRef.current);
    }

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleCalculation);
      window.removeEventListener('resize', scheduleCalculation);
      resizeObserver?.disconnect();
    };
  }, [dua.id, prefs.urduFontSize, prefs.arabicFontSize, prefs.displayMode]);

  const handleCopyVerse = async (verseNumber: number, arabic: string, urdu: string) => {
    const formatted = `${arabic}\n\n${urdu}\n— صحیفہ سجادیہ (${dua.urduTitle}، فقرہ ${verseNumber})، ترجمہ: علامہ مفتی جعفر حسینؒ`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedVerse(verseNumber);
      setTimeout(() => setCopiedVerse(null), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const openNoteEditor = (verseNumber: number) => {
    const key = `${dua.id}:${verseNumber}`;
    const existing = verseBookmarks.find((v) => v.key === key);
    if (!existing) {
      onToggleVerseBookmark(verseNumber);
    }
    setNoteDraft(existing?.note ?? '');
    setEditingNoteVerse(verseNumber);
  };

  const saveNote = (verseNumber: number) => {
    const key = `${dua.id}:${verseNumber}`;
    onUpdateVerseNote(key, noteDraft.trim());
    setEditingNoteVerse(null);
  };

  const displayModes: { id: DisplayMode; label: string }[] = [
    { id: 'both', label: 'عربی + اردو' },
    { id: 'urdu', label: 'صرف اردو' },
    { id: 'arabic', label: 'صرف عربی' },
  ];

  return (
    <>
      {/* Subtle Top Reading Progress Indicator */}
      <div
        role="progressbar"
        aria-label="دعا کے مطالعے کی پیش رفت"
        aria-valuenow={Math.round(readProgress)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="sticky top-[54px] md:top-16 z-20 -mb-[3px] h-[3px] w-full bg-blue-200/50 dark:bg-blue-950/60 pointer-events-none"
      >
        <div
          className="h-full w-full origin-right bg-[#1E3A8A] dark:bg-[#C8A25B] transition-transform duration-150 ease-out will-change-transform"
          style={{ transform: `scaleX(${readProgress / 100})` }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 pb-32 md:pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Collapsible Side Index Rail */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto border-l border-blue-200/80 dark:border-blue-900/60 pl-4">
          <div className="pb-3 mb-2 border-b border-blue-200/80 dark:border-blue-900/60 flex items-center justify-between">
            <h2 className="font-nastaleeq-tight text-lg font-bold text-slate-900 dark:text-slate-100">
              فہرستِ دعائیں
            </h2>
            <span className="font-ui tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {ALL_PRAYERS.length}
            </span>
          </div>
          <nav aria-label="دعاؤں کی سائیڈ فہرست" className="space-y-0.5">
            {ALL_PRAYERS.map((item) => {
              const active = item.id === dua.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectDua(item.id)}
                  whileHover={active ? undefined : { x: -3 }}
                  whileTap={{ scale: 0.99 }}
                  transition={HOVER_SPRING}
                  className={`w-full text-right flex items-baseline gap-2.5 rounded-lg px-2.5 py-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E3A8A] dark:bg-[#C8A25B] text-[#F8FAFC] dark:text-[#0B1528] font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-[#DCE8F6] dark:hover:bg-[#12203A]'
                  }`}
                >
                  <span
                    className={`font-ui tabular-nums text-xs shrink-0 ${
                      active
                        ? 'text-blue-200 dark:text-[#0B1528]'
                        : 'text-slate-500 dark:text-slate-500'
                    }`}
                  >
                    {item.section === 'sahifa' ? item.displayNumber : `م${item.number}`}
                  </span>
                  <span className="font-nastaleeq-tight text-base truncate">
                    {item.urduTitle}
                  </span>
                </motion.button>
              );
            })}
          </nav>
        </aside>

        {/* Main Reading Sanctuary */}
        <main className="lg:col-span-9">
          <div className="mx-auto max-w-3xl">
            {/* Workspace Reading Control Toolbar */}
            <div className="mb-8 rounded-xl border border-blue-200/90 dark:border-blue-900/70 bg-[#DCE8F6]/70 dark:bg-[#12203A] p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Left Group: Mobile Index + Display Mode */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMobileIndexDrawer(true)}
                    className="lg:hidden inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-[#F4F8FD] dark:bg-[#0B1528] px-3 text-sm text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <List className="h-4 w-4" aria-hidden="true" />
                    <span className="font-nastaleeq-tight leading-none pb-0.5">فہرست</span>
                  </button>

                  <div
                    role="group"
                    aria-label="متن کی نمائش"
                    className="inline-flex items-center rounded-lg bg-blue-200/60 dark:bg-[#0B1528] p-1"
                  >
                    {displayModes.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSetDisplayMode(m.id)}
                        className={`min-h-[34px] rounded-md px-2.5 sm:px-3 text-xs sm:text-sm font-nastaleeq-tight transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          prefs.displayMode === m.id
                            ? 'bg-[#F4F8FD] dark:bg-[#1B2F54] text-[#1E3A8A] dark:text-[#E5C98B] shadow-xs font-semibold'
                            : 'text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right Group: Font Size, Night Mode, Audio, Bookmark */}
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {/* Adjustable Font Size Controls */}
                  <div
                    role="group"
                    aria-label="فانٹ کا سائز"
                    className="inline-flex items-center rounded-lg border border-blue-200 dark:border-blue-800 bg-[#F4F8FD] dark:bg-[#0B1528]"
                  >
                    <button
                      type="button"
                      onClick={() => onAdjustFontSize(-2)}
                      disabled={prefs.urduFontSize <= 16}
                      aria-label="فانٹ چھوٹا کریں"
                      className="min-h-[40px] min-w-[38px] flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-blue-100 dark:hover:bg-[#192B4D] disabled:opacity-40 rounded-r-lg cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={onResetFontSize}
                      title="اصل سائز بحال کریں"
                      className="min-h-[40px] px-2 font-ui tabular-nums text-xs text-slate-600 dark:text-slate-300 hover:text-[#1E3A8A] dark:hover:text-[#C8A25B] flex items-center gap-1 cursor-pointer"
                    >
                      <span>{prefs.urduFontSize}</span>
                      <RotateCcw className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustFontSize(2)}
                      disabled={prefs.urduFontSize >= 34}
                      aria-label="فانٹ بڑا کریں"
                      className="min-h-[40px] min-w-[38px] flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-blue-100 dark:hover:bg-[#192B4D] disabled:opacity-40 rounded-l-lg cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Night Mode Toggle */}
                  <motion.button
                    type="button"
                    onClick={onToggleDarkMode}
                    aria-label={prefs.darkMode ? 'روشن موڈ' : 'نائٹ موڈ'}
                    whileHover={{ y: -1.5, scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    transition={HOVER_SPRING}
                    className="group min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-blue-200 dark:border-blue-800 bg-[#F4F8FD] dark:bg-[#0B1528] text-slate-700 dark:text-slate-200 hover:bg-blue-100 dark:hover:bg-[#192B4D] transition-colors cursor-pointer"
                  >
                    {prefs.darkMode ? (
                      <Sun className="h-4 w-4 text-[#C8A25B] transition-transform duration-300 ease-out group-hover:rotate-45" />
                    ) : (
                      <Moon className="h-4 w-4 text-[#1E3A8A] transition-transform duration-300 ease-out group-hover:-rotate-12" />
                    )}
                  </motion.button>

                  {/* Listen to Recitation Trigger */}
                  <motion.button
                    type="button"
                    onClick={onToggleAudioPanel}
                    whileHover={{ y: -1.5, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    transition={HOVER_SPRING}
                    className={`hover-shimmer group min-h-[40px] inline-flex items-center gap-1.5 rounded-lg px-3.5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isAudioOpen
                        ? 'bg-[#1E3A8A] dark:bg-[#C8A25B] text-[#F8FAFC] dark:text-[#0B1528]'
                        : 'border border-blue-200 dark:border-blue-800 bg-[#F4F8FD] dark:bg-[#0B1528] text-slate-800 dark:text-slate-200 hover:bg-blue-100 dark:hover:bg-[#192B4D]'
                    }`}
                  >
                    <Headphones
                      className="h-4 w-4 shrink-0 transition-transform duration-200 ease-out group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span className="font-nastaleeq-tight leading-none pb-0.5">آڈیو تلاوت</span>
                  </motion.button>

                  {/* Bookmark Whole Dua */}
                  <motion.button
                    type="button"
                    onClick={onToggleDuaBookmark}
                    aria-label={isDuaBookmarked ? 'دعا بُک مارک سے ہٹائیں' : 'دعا بُک مارک کریں'}
                    aria-pressed={isDuaBookmarked}
                    whileHover={{ y: -1.5, scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    transition={HOVER_SPRING}
                    className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                      isDuaBookmarked
                        ? 'border-[#1E3A8A] dark:border-[#C8A25B] bg-[#1E3A8A]/10 dark:bg-[#C8A25B]/15 text-[#1E3A8A] dark:text-[#C8A25B]'
                        : 'border-blue-200 dark:border-blue-800 bg-[#F4F8FD] dark:bg-[#0B1528] text-slate-600 dark:text-slate-300 hover:bg-blue-100 dark:hover:bg-[#192B4D]'
                    }`}
                  >
                    {isDuaBookmarked ? (
                      <BookmarkCheck className="h-4 w-4" />
                    ) : (
                      <Bookmark className="h-4 w-4" />
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Optional Install PWA Action when available */}
              <div className="mt-2 empty:hidden">
                <PWAInstallButton compact />
              </div>
            </div>

            {/* Archival Dua Title Composition */}
            <header className="text-center pb-8 border-b border-blue-200/80 dark:border-blue-900/60">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-ui text-slate-600 dark:text-slate-400">
                <span className="tabular-nums font-semibold text-[#1E3A8A] dark:text-[#C8A25B]">
                  {dua.section === 'sahifa' ? `دعا نمبر ${dua.displayNumber}` : dua.displayNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span>{category?.urduLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{dua.verses.length} فقرات</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{dua.readMinutes} منٹ</span>
              </div>

              <h1 className="mt-4 font-nastaleeq text-3xl sm:text-4xl font-bold text-slate-900 dark:text-[#F1F5F9] leading-[2.05]">
                {dua.urduTitle}
              </h1>

              <p className="mt-2 font-arabic text-xl sm:text-2xl text-[#1E3A8A] dark:text-[#C8A25B]">
                {dua.arabicTitle}
              </p>

              <p className="mt-1 font-editorial text-base italic text-slate-600 dark:text-slate-400">
                {dua.englishTitle}
              </p>

              <p className="mt-5 mx-auto max-w-2xl font-nastaleeq text-base sm:text-lg text-slate-700 dark:text-slate-300">
                {dua.introUrdu}
              </p>

              {/* Classical Bismillah Ornament */}
              <div className="mt-8 pt-6 border-t border-blue-200/70 dark:border-blue-900/50">
                <p
                  className="font-arabic text-2xl sm:text-3xl text-slate-800 dark:text-[#E5C98B]"
                  lang="ar"
                >
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
              </div>
            </header>

            {/* Verse-by-Verse Reading Column */}
            <article
              ref={articleRef}
              className="divide-y divide-blue-200/80 dark:divide-blue-900/60"
            >
              {dua.verses.map((verse, idx) => {
                const isPlayingThis = isAudioPlaying && activeAudioVerseIndex === idx;
                const isHighlighted = highlightedVerseNumber === verse.number;
                const bookmarked = isVerseBookmarked(verse.number);
                const bookmarkRecord = verseBookmarks.find(
                  (v) => v.key === `${dua.id}:${verse.number}`
                );

                return (
                  <section
                    key={verse.number}
                    ref={(el) => {
                      verseRefs.current[verse.number] = el;
                    }}
                    className={`group/verse py-7 sm:py-9 px-3 sm:px-5 -mx-3 sm:-mx-5 rounded-xl transition-colors duration-200 ${
                      isPlayingThis
                        ? 'bg-[#1E3A8A]/[0.08] dark:bg-[#C8A25B]/[0.12]'
                        : isHighlighted
                        ? 'bg-blue-200/50 dark:bg-blue-800/30'
                        : 'hover:bg-[#DCE8F6]/50 dark:hover:bg-[#12203A]/55'
                    }`}
                  >
                    {/* Quiet Verse Header Row */}
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <span className="font-ui tabular-nums text-xs text-slate-500 dark:text-slate-400 group-hover/verse:text-[#1E3A8A] dark:group-hover/verse:text-[#C8A25B] transition-colors">
                        فقرہ {verse.number} / {dua.verses.length}
                      </span>

                      <div className="flex items-center gap-1">
                        <motion.button
                          type="button"
                          onClick={() => onPlayFromVerse(idx)}
                          aria-label={`فقرہ ${verse.number} سے تلاوت سنیں`}
                          whileHover={{ scale: 1.12 }}
                          whileTap={{ scale: 0.92 }}
                          transition={HOVER_SPRING}
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-[#1E3A8A] dark:hover:text-[#C8A25B] hover:bg-blue-200/50 dark:hover:bg-blue-900/50 transition-colors cursor-pointer"
                        >
                          {isPlayingThis ? (
                            <Pause className="h-4 w-4 text-[#1E3A8A] dark:text-[#C8A25B]" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </motion.button>

                        <motion.button
                          type="button"
                          onClick={() => openNoteEditor(verse.number)}
                          aria-label={
                            bookmarked ? 'فقرہ بُک مارک و نوٹ ترمیم کریں' : 'فقرہ بُک مارک کریں'
                          }
                          aria-pressed={bookmarked}
                          whileHover={{ scale: 1.12 }}
                          whileTap={{ scale: 0.92 }}
                          transition={HOVER_SPRING}
                          className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                            bookmarked
                              ? 'text-[#1E3A8A] dark:text-[#C8A25B] bg-[#1E3A8A]/10 dark:bg-[#C8A25B]/15'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-blue-200/50 dark:hover:bg-blue-900/50'
                          }`}
                        >
                          {bookmarked ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </motion.button>

                        <motion.button
                          type="button"
                          onClick={() =>
                            handleCopyVerse(verse.number, verse.arabic, verse.urdu)
                          }
                          aria-label={`فقرہ ${verse.number} کاپی کریں`}
                          whileHover={{ scale: 1.12 }}
                          whileTap={{ scale: 0.92 }}
                          transition={HOVER_SPRING}
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-blue-200/50 dark:hover:bg-blue-900/50 transition-colors cursor-pointer"
                        >
                          {copiedVerse === verse.number ? (
                            <Check className="h-4 w-4 text-[#1E3A8A] dark:text-[#C8A25B]" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </motion.button>
                      </div>
                    </div>

                    {/* Arabic Supplication Text */}
                    {(prefs.displayMode === 'both' || prefs.displayMode === 'arabic') && (
                      <p
                        lang="ar"
                        style={{ fontSize: `${prefs.arabicFontSize}px` }}
                        className="font-arabic text-slate-900 dark:text-[#F8FAFC] leading-[2.2]"
                      >
                        {verse.arabic}
                      </p>
                    )}

                    {/* Urdu Translation in Jameel Noori Nastaleeq */}
                    {(prefs.displayMode === 'both' || prefs.displayMode === 'urdu') && (
                      <p
                        lang="ur"
                        style={{ fontSize: `${prefs.urduFontSize}px` }}
                        className={`font-nastaleeq text-slate-800 dark:text-slate-200 ${
                          prefs.displayMode === 'both' ? 'mt-5' : ''
                        }`}
                      >
                        {verse.urdu}
                      </p>
                    )}

                    {/* Saved Personal Reflection Note Display */}
                    {bookmarkRecord?.note && editingNoteVerse !== verse.number && (
                      <div className="mt-4 rounded-lg border border-blue-200 dark:border-blue-900/70 bg-[#DCE8F6]/70 dark:bg-[#12203A] px-4 py-2.5 flex items-start justify-between gap-3">
                        <p className="font-nastaleeq-tight text-sm text-slate-700 dark:text-slate-300">
                          <span className="font-semibold text-[#1E3A8A] dark:text-[#C8A25B]">
                            ذاتی نوٹ:{' '}
                          </span>
                          {bookmarkRecord.note}
                        </p>
                        <button
                          type="button"
                          onClick={() => openNoteEditor(verse.number)}
                          className="text-xs font-ui text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 shrink-0 cursor-pointer"
                        >
                          ترمیم
                        </button>
                      </div>
                    )}

                    {/* Inline Note Editor */}
                    {editingNoteVerse === verse.number && (
                      <div className="mt-4 rounded-lg border border-blue-300 dark:border-blue-800 bg-[#DCE8F6]/70 dark:bg-[#12203A] p-3">
                        <label
                          htmlFor={`note-${verse.number}`}
                          className="block font-nastaleeq-tight text-sm text-slate-700 dark:text-slate-300 mb-2"
                        >
                          اس فقرے کے ساتھ ذاتی یادداشت محفوظ کریں (اختیاری):
                        </label>
                        <textarea
                          id={`note-${verse.number}`}
                          rows={2}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="اپنا تاثر یا یادداشت یہاں لکھیں..."
                          className="w-full rounded-md border border-blue-200 dark:border-blue-800 bg-[#F4F8FD] dark:bg-[#0B1528] p-2.5 font-nastaleeq-tight text-base text-slate-900 dark:text-slate-100 focus:border-[#1E3A8A] dark:focus:border-[#C8A25B] focus:outline-none"
                        />
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onToggleVerseBookmark(verse.number);
                              setEditingNoteVerse(null);
                            }}
                            className="text-xs font-nastaleeq-tight text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                          >
                            بُک مارک ہٹائیں
                          </button>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingNoteVerse(null)}
                              className="min-h-[36px] px-3 rounded-md text-xs font-nastaleeq-tight text-slate-600 dark:text-slate-400 hover:bg-blue-200/70 dark:hover:bg-blue-900/50 cursor-pointer"
                            >
                              منسوخ
                            </button>
                            <button
                              type="button"
                              onClick={() => saveNote(verse.number)}
                              className="min-h-[36px] px-4 rounded-md bg-[#1E3A8A] dark:bg-[#C8A25B] text-[#F8FAFC] dark:text-[#0B1528] text-xs font-nastaleeq-tight font-medium cursor-pointer"
                            >
                              محفوظ کریں
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}
            </article>

            {/* Previous / Next Dua Navigation Footer */}
            <nav
              aria-label="گزشتہ اور اگلی دعا"
              className="mt-10 pt-6 border-t border-blue-200/80 dark:border-blue-900/60 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {prevDua ? (
                <LuminousManuscriptCard
                  onClick={() => onSelectDua(prevDua.id)}
                  tiltIntensity={2.2}
                  className="group flex items-center gap-3 rounded-xl border border-blue-200 dark:border-blue-900/70 bg-[#DCE8F6]/50 dark:bg-[#12203A]/80 p-4 text-right hover:bg-[#DCE8F6] dark:hover:bg-[#12203A] hover:border-[#1E3A8A]/50 dark:hover:border-[#C8A25B]/60 transition-colors cursor-pointer"
                >
                  <ArrowRight className="relative z-10 h-5 w-5 shrink-0 text-[#1E3A8A] dark:text-[#C8A25B] transition-transform duration-200 ease-out group-hover:translate-x-1" />
                  <div className="relative z-10 min-w-0">
                    <p className="text-xs font-ui text-slate-500 dark:text-slate-400">
                      پچھلی دعا · {prevDua.displayNumber}
                    </p>
                    <p className="font-nastaleeq-tight text-lg font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C98B] truncate transition-colors">
                      {prevDua.urduTitle}
                    </p>
                  </div>
                </LuminousManuscriptCard>
              ) : (
                <div />
              )}

              {nextDua && (
                <LuminousManuscriptCard
                  onClick={() => onSelectDua(nextDua.id)}
                  tiltIntensity={2.2}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-blue-200 dark:border-blue-900/70 bg-[#DCE8F6]/50 dark:bg-[#12203A]/80 p-4 text-left hover:bg-[#DCE8F6] dark:hover:bg-[#12203A] hover:border-[#1E3A8A]/50 dark:hover:border-[#C8A25B]/60 transition-colors cursor-pointer"
                >
                  <div className="relative z-10 min-w-0 text-right flex-1">
                    <p className="text-xs font-ui text-slate-500 dark:text-slate-400">
                      اگلی دعا · {nextDua.displayNumber}
                    </p>
                    <p className="font-nastaleeq-tight text-lg font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C98B] truncate transition-colors">
                      {nextDua.urduTitle}
                    </p>
                  </div>
                  <ArrowLeft className="relative z-10 h-5 w-5 shrink-0 text-[#1E3A8A] dark:text-[#C8A25B] transition-transform duration-200 ease-out group-hover:-translate-x-1" />
                </LuminousManuscriptCard>
              )}
            </nav>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Sheet Index Drawer */}
      {showMobileIndexDrawer && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end bg-black/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="فہرستِ دعائیں"
          onClick={() => setShowMobileIndexDrawer(false)}
        >
          <div
            className="w-full max-h-[78vh] rounded-t-3xl bg-[#EBF2FA] dark:bg-[#12203A] border-t border-blue-200 dark:border-blue-900/70 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-blue-300 dark:bg-blue-700 rounded-full mx-auto my-3 shrink-0" />
            <div className="px-5 pb-3 border-b border-blue-200 dark:border-blue-900/70 flex items-center justify-between">
              <h2 className="font-nastaleeq-tight text-xl font-bold text-slate-900 dark:text-slate-100">
                دعا منتخب کریں
              </h2>
              <button
                type="button"
                onClick={() => setShowMobileIndexDrawer(false)}
                className="min-h-[40px] px-3 text-sm font-nastaleeq-tight text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                بند کریں
              </button>
            </div>
            <div className="overflow-y-auto p-3 space-y-1 pb-safe">
              {ALL_PRAYERS.map((item) => {
                const active = item.id === dua.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectDua(item.id);
                      setShowMobileIndexDrawer(false);
                    }}
                    className={`w-full min-h-[48px] text-right flex items-center gap-3 rounded-xl px-3.5 py-2 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1E3A8A] dark:bg-[#C8A25B] text-[#F8FAFC] dark:text-[#0B1528] font-semibold'
                        : 'text-slate-800 dark:text-slate-200 hover:bg-[#DCE8F6] dark:hover:bg-[#192B4D]'
                    }`}
                  >
                    <span className="font-ui tabular-nums text-xs w-8 shrink-0 opacity-80">
                      {item.section === 'sahifa' ? item.displayNumber : `م${item.number}`}
                    </span>
                    <span className="font-nastaleeq-tight text-lg truncate">
                      {item.urduTitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
};
