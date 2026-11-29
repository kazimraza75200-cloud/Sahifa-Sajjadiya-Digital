import React, { useState } from 'react';
import { ArrowLeft, Bookmark, Trash2 } from 'lucide-react';
import { ALL_PRAYERS, CATEGORY_MAP } from '../data/sahifaCatalog';
import { VerseBookmark } from '../types/sahifa';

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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200 dark:border-stone-800">
        <div>
          <p className="text-xs font-ui text-[#8C6239] dark:text-[#C8A25B]">
            ذاتی محفوظ شدہ فہرست (ڈیوائس میں آف لائن محفوظ)
          </p>
          <h1 className="mt-1 font-nastaleeq-tight text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
            پسندیدہ دعائیں اور نشانات
          </h1>
        </div>

        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="بُک مارکس کی اقسام"
          className="inline-flex items-center rounded-lg bg-[#F3EFE6] dark:bg-[#181B19] p-1 border border-stone-200 dark:border-stone-800 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={section === 'duas'}
            onClick={() => setSection('duas')}
            className={`min-h-[38px] inline-flex items-center gap-2 rounded-md px-4 text-sm transition-colors cursor-pointer ${
              section === 'duas'
                ? 'bg-[#14532D] dark:bg-[#C8A25B] text-[#FBF9F5] dark:text-[#111312] font-medium'
                : 'text-stone-700 dark:text-stone-300'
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
                ? 'bg-[#14532D] dark:bg-[#C8A25B] text-[#FBF9F5] dark:text-[#111312] font-medium'
                : 'text-stone-700 dark:text-stone-300'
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
            <div className="py-16 text-center rounded-xl border border-dashed border-stone-300 dark:border-stone-700">
              <Bookmark
                className="h-8 w-8 mx-auto text-stone-400"
                aria-hidden="true"
              />
              <p className="mt-3 font-nastaleeq text-xl text-stone-700 dark:text-stone-300">
                ابھی تک کوئی دعا پسندیدہ فہرست میں محفوظ نہیں کی گئی۔
              </p>
              <button
                type="button"
                onClick={onBrowseIndex}
                className="mt-5 min-h-[44px] rounded-lg bg-[#14532D] dark:bg-[#C8A25B] px-5 text-[#FBF9F5] dark:text-[#111312] font-nastaleeq-tight text-base cursor-pointer"
              >
                فہرستِ دعا دیکھیں
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-200 dark:divide-stone-800 border-b border-stone-200 dark:border-stone-800">
              {savedDuas.map((dua) => {
                const cat = CATEGORY_MAP[dua.category];
                return (
                  <div
                    key={dua.id}
                    className="py-4 flex items-center justify-between gap-4 hover:bg-[#F3EFE6]/50 dark:hover:bg-[#181B19] px-2 rounded-lg transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDua(dua.id)}
                      className="flex-1 min-w-0 text-right cursor-pointer"
                    >
                      <div className="flex items-center gap-2 text-xs font-ui text-stone-500 dark:text-stone-400">
                        <span className="tabular-nums font-semibold text-[#14532D] dark:text-[#C8A25B]">
                          {dua.section === 'sahifa'
                            ? `دعا ${dua.displayNumber}`
                            : dua.displayNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{cat?.urduLabel}</span>
                      </div>
                      <h2 className="mt-1 font-nastaleeq-tight text-xl font-bold text-stone-900 dark:text-stone-100">
                        {dua.urduTitle}
                      </h2>
                      <p className="font-arabic text-base text-stone-500 dark:text-stone-400 truncate">
                        {dua.arabicTitle}
                      </p>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectDua(dua.id)}
                        aria-label={`${dua.urduTitle} کھولیں`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#14532D] dark:text-[#C8A25B] hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
                      >
                        <ArrowLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveDuaBookmark(dua.id)}
                        aria-label="پسندیدہ سے ہٹائیں"
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-stone-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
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
            <div className="py-16 text-center rounded-xl border border-dashed border-stone-300 dark:border-stone-700">
              <p className="font-nastaleeq text-xl text-stone-700 dark:text-stone-300">
                ابھی تک کوئی مخصوص فقرہ یا ذاتی نوٹ محفوظ نہیں کیا گیا۔
              </p>
              <p className="mt-2 font-nastaleeq-tight text-base text-stone-500 dark:text-stone-400">
                تلاوت کے دوران کسی بھی فقرے کے ساتھ بُک مارک آئیکن دبا کر اسے محفوظ کریں۔
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-200 dark:divide-stone-800 border-b border-stone-200 dark:border-stone-800">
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
                        <span className="font-ui tabular-nums text-xs font-semibold text-[#14532D] dark:text-[#C8A25B]">
                          {dua.section === 'sahifa'
                            ? `دعا ${dua.displayNumber}`
                            : dua.displayNumber}{' '}
                          · فقرہ {verse.number}
                        </span>
                        <h3 className="font-nastaleeq-tight text-lg font-bold text-stone-900 dark:text-stone-100">
                          {dua.urduTitle}
                        </h3>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveVerseBookmark(dua.id, verse.number)}
                        aria-label="محفوظ فقرہ ہٹائیں"
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-stone-400 hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p lang="ar" className="font-arabic text-xl text-stone-900 dark:text-stone-100">
                      {verse.arabic}
                    </p>
                    <p lang="ur" className="font-nastaleeq text-lg text-stone-700 dark:text-stone-300">
                      {verse.urdu}
                    </p>

                    {vb.note && (
                      <p className="rounded-lg bg-[#F3EFE6] dark:bg-[#181B19] border border-stone-200 dark:border-stone-800 px-3.5 py-2 font-nastaleeq-tight text-sm text-stone-700 dark:text-stone-300">
                        <span className="font-semibold text-[#14532D] dark:text-[#C8A25B]">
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
