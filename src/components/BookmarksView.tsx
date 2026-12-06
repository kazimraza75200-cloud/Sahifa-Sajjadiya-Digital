import React, { useState } from 'react';
import { ArrowLeft, Bookmark, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { ALL_PRAYERS, CATEGORY_MAP } from '../data/sahifaCatalog';
import { VerseBookmark } from '../types/sahifa';
import { HOVER_SPRING } from './HoverMotionPrimitives';

interface BookmarksViewProps {
  duaBookmarks: string[];
  verseBookmarks: VerseBookmark[];
  onSelectDua: (duaId: string, verseNumber?: number) => void;
  onRemoveDuaBookmark: (duaId: string) => void;
  onRemoveVerseBookmark: (duaId: string, verseNumber: number) => void;
  onBrowseIndex: () => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  duaBookmarks,
  verseBookmarks,
  onSelectDua,
  onRemoveDuaBookmark,
  onRemoveVerseBookmark,
  onBrowseIndex,
}) => {
  const [section, setSection] = useState<'duas' | 'verses'>('duas');

  const savedDuas = duaBookmarks
    .map((id) => ALL_PRAYERS.find((p) => p.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-blue-200/80 dark:border-blue-900/60">
        <div>
          <p className="text-xs font-ui text-[#1E3A8A] dark:text-[#C8A25B]">
            ذاتی محفوظ شدہ فہرست (ڈیوائس میں آف لائن محفوظ)
          </p>
          <h1 className="mt-1 font-nastaleeq-tight text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100">
            پسندیدہ دعائیں اور نشانات
          </h1>
        </div>

        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="بُک مارکس کی اقسام"
          className="inline-flex items-center rounded-lg bg-[#DCE8F6] dark:bg-[#12203A] p-1 border border-blue-200 dark:border-blue-900/70 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={section === 'duas'}
            onClick={() => setSection('duas')}
            className={`min-h-[38px] inline-flex items-center gap-2 rounded-md px-4 text-sm transition-colors cursor-pointer ${
              section === 'duas'
                ? 'bg-[#1E3A8A] dark:bg-[#C8A25B] text-[#F8FAFC] dark:text-[#0B1528] font-medium'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            <span className="font-nastaleeq-tight text-base leading-none pb-0.5">
              پسندیدہ دعائیں
            </span>
            <span className="font-ui tabular-nums text-xs opacity-80">
              {savedDuas.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={section === 'verses'}
            onClick={() => setSection('verses')}
            className={`min-h-[38px] inline-flex items-center gap-2 rounded-md px-4 text-sm transition-colors cursor-pointer ${
              section === 'verses'
                ? 'bg-[#1E3A8A] dark:bg-[#C8A25B] text-[#F8FAFC] dark:text-[#0B1528] font-medium'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            <span className="font-nastaleeq-tight text-base leading-none pb-0.5">
              محفوظ فقرات و نوٹس
            </span>
            <span className="font-ui tabular-nums text-xs opacity-80">
              {verseBookmarks.length}
            </span>
          </button>
        </div>
      </div>

      {/* Saved Duas Section */}
      {section === 'duas' && (
        <div className="mt-6">
          {savedDuas.length === 0 ? (
            <div className="py-16 text-center rounded-xl border border-dashed border-blue-300 dark:border-blue-800">
              <Bookmark
                className="h-8 w-8 mx-auto text-slate-400"
                aria-hidden="true"
              />
              <p className="mt-3 font-nastaleeq text-xl text-slate-700 dark:text-slate-300">
                ابھی تک کوئی دعا پسندیدہ فہرست میں محفوظ نہیں کی گئی۔
              </p>
              <button
                type="button"
                onClick={onBrowseIndex}
                className="mt-5 min-h-[44px] rounded-lg bg-[#1E3A8A] dark:bg-[#C8A25B] px-5 text-[#F8FAFC] dark:text-[#0B1528] font-nastaleeq-tight text-base cursor-pointer"
              >
                فہرستِ دعا دیکھیں
              </button>
            </div>
          ) : (
            <div className="divide-y divide-blue-200/80 dark:divide-blue-900/60 border-b border-blue-200/80 dark:border-blue-900/60">
              {savedDuas.map((dua) => {
                const cat = CATEGORY_MAP[dua.category];
                return (
                  <motion.div
                    key={dua.id}
                    whileHover={{ x: -4 }}
                    transition={HOVER_SPRING}
                    className="group hover-rtl-hairline py-4 flex items-center justify-between gap-4 hover:bg-[#DCE8F6]/70 dark:hover:bg-[#12203A] px-2 rounded-lg transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDua(dua.id)}
                      className="flex-1 min-w-0 text-right cursor-pointer"
                    >
                      <div className="flex items-center gap-2 text-xs font-ui text-slate-600 dark:text-slate-400">
                        <span className="tabular-nums font-semibold text-[#1E3A8A] dark:text-[#C8A25B]">
                          {dua.section === 'sahifa'
                            ? `دعا ${dua.displayNumber}`
                            : dua.displayNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{cat?.urduLabel}</span>
                      </div>
                      <h2 className="mt-1 font-nastaleeq-tight text-xl font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C98B] transition-colors">
                        {dua.urduTitle}
                      </h2>
                      <p className="font-arabic text-base text-slate-600 dark:text-slate-400 truncate">
                        {dua.arabicTitle}
                      </p>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <motion.button
                        type="button"
                        onClick={() => onSelectDua(dua.id)}
                        aria-label={`${dua.urduTitle} کھولیں`}
                        whileHover={{ scale: 1.1, x: -2 }}
                        whileTap={{ scale: 0.94 }}
                        transition={HOVER_SPRING}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#1E3A8A] dark:text-[#C8A25B] hover:bg-blue-200/60 dark:hover:bg-blue-900/50 cursor-pointer"
                      >
                        <ArrowLeft className="h-5 w-5" />
                      </motion.button>
                      <motion.button
                        type="button"
                        onClick={() => onRemoveDuaBookmark(dua.id)}
                        aria-label="پسندیدہ سے ہٹائیں"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.92 }}
                        transition={HOVER_SPRING}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-blue-200/60 dark:hover:bg-blue-900/50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Saved Verses & Personal Notes Section */}
      {section === 'verses' && (
        <div className="mt-6">
          {verseBookmarks.length === 0 ? (
            <div className="py-16 text-center rounded-xl border border-dashed border-blue-300 dark:border-blue-800">
              <p className="font-nastaleeq text-xl text-slate-700 dark:text-slate-300">
                ابھی تک کوئی مخصوص فقرہ یا ذاتی نوٹ محفوظ نہیں کیا گیا۔
              </p>
              <p className="mt-2 font-nastaleeq-tight text-base text-slate-500 dark:text-slate-400">
                تلاوت کے دوران کسی بھی فقرے کے ساتھ بُک مارک آئیکن دبا کر اسے محفوظ کریں۔
              </p>
            </div>
          ) : (
            <div className="divide-y divide-blue-200/80 dark:divide-blue-900/60 border-b border-blue-200/80 dark:border-blue-900/60">
              {verseBookmarks.map((vb) => {
                const dua = ALL_PRAYERS.find((p) => p.id === vb.duaId);
                const verse = dua?.verses.find((v) => v.number === vb.verseNumber);
                if (!dua || !verse) return null;

                return (
                  <div key={vb.key} className="py-6 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => onSelectDua(dua.id, verse.number)}
                        className="text-right hover:underline cursor-pointer"
                      >
                        <span className="font-ui tabular-nums text-xs font-semibold text-[#1E3A8A] dark:text-[#C8A25B]">
                          {dua.section === 'sahifa'
                            ? `دعا ${dua.displayNumber}`
                            : dua.displayNumber}{' '}
                          · فقرہ {verse.number}
                        </span>
                        <h3 className="font-nastaleeq-tight text-lg font-bold text-slate-900 dark:text-slate-100">
                          {dua.urduTitle}
                        </h3>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveVerseBookmark(dua.id, verse.number)}
                        aria-label="محفوظ فقرہ ہٹائیں"
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p lang="ar" className="font-arabic text-xl text-slate-900 dark:text-slate-100">
                      {verse.arabic}
                    </p>
                    <p lang="ur" className="font-nastaleeq text-lg text-slate-700 dark:text-slate-300">
                      {verse.urdu}
                    </p>

                    {vb.note && (
                      <p className="rounded-lg bg-[#DCE8F6] dark:bg-[#12203A] border border-blue-200 dark:border-blue-900/70 px-3.5 py-2 font-nastaleeq-tight text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-[#1E3A8A] dark:text-[#C8A25B]">
                          ذاتی نوٹ:{' '}
                        </span>
                        {vb.note}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
