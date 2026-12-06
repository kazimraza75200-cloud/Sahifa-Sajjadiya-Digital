/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AudioRecitationBar } from './components/AudioRecitationBar';
import { BookmarksView } from './components/BookmarksView';
import { DuaIndexView } from './components/DuaIndexView';
import { DuaReaderView } from './components/DuaReaderView';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OverviewHero } from './components/OverviewHero';
import { SearchModal } from './components/SearchModal';
import { ALL_PRAYERS, INTERNET_ARCHIVE_SOURCE_URL } from './data/sahifaCatalog';
import { useReadingStore } from './hooks/useReadingStore';
import { useRecitationPlayer } from './hooks/useRecitationPlayer';
import { ActiveTab, DuaCategoryId } from './types/sahifa';

export default function App() {
  const {
    prefs,
    toggleDarkMode,
    adjustFontSize,
    resetFontSize,
    setDisplayMode,
    duaBookmarks,
    toggleDuaBookmark,
    isDuaBookmarked,
    verseBookmarks,
    toggleVerseBookmark,
    updateVerseBookmarkNote,
    isVerseBookmarked,
    lastRead,
    recordLastRead,
  } = useReadingStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedCategory, setSelectedCategory] = useState<DuaCategoryId>('all');
  const [activeDuaId, setActiveDuaId] = useState<string>(() => lastRead?.duaId ?? 'dua-1');
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const activeDua = ALL_PRAYERS.find((p) => p.id === activeDuaId) ?? ALL_PRAYERS[0];

  const player = useRecitationPlayer(activeDua);

  // Global keyboard shortcut (Ctrl+K or /) for quick search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectDua = useCallback(
    (duaId: string, verseNumber?: number) => {
      setActiveDuaId(duaId);
      setHighlightedVerse(verseNumber ?? null);
      setActiveTab('reader');
      recordLastRead(duaId, verseNumber ?? 1);
    },
    [recordLastRead]
  );

  const handleBrowseCategory = useCallback((categoryId: DuaCategoryId) => {
    if (categoryId === 'munajat') {
      setActiveTab('munajat');
    } else {
      setSelectedCategory(categoryId);
      setActiveTab('index');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === 'index') {
      setSelectedCategory('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const totalBookmarks = duaBookmarks.length + verseBookmarks.length;

  return (
    <MotionConfig reducedMotion="user">
    <div
      dir="rtl"
      lang="ur"
      className="min-h-screen flex flex-col bg-[#EBF2FA] text-[#0F172A] dark:bg-[#0B1528] dark:text-[#F1F5F9] transition-colors duration-200"
    >
      <Header
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <div className="flex-1">
        {activeTab === 'overview' && (
          <OverviewHero
            lastRead={lastRead}
            darkMode={prefs.darkMode}
            onToggleDarkMode={toggleDarkMode}
            onSelectDua={handleSelectDua}
            onBrowseCategory={handleBrowseCategory}
            onOpenIndex={() => handleNavigate('index')}
          />
        )}

        {activeTab === 'index' && (
          <DuaIndexView
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectDua={(id) => handleSelectDua(id)}
            isDuaBookmarked={isDuaBookmarked}
            onToggleDuaBookmark={toggleDuaBookmark}
            mode="all"
          />
        )}

        {activeTab === 'munajat' && (
          <DuaIndexView
            selectedCategory="munajat"
            onSelectCategory={setSelectedCategory}
            onSelectDua={(id) => handleSelectDua(id)}
            isDuaBookmarked={isDuaBookmarked}
            onToggleDuaBookmark={toggleDuaBookmark}
            mode="munajat"
          />
        )}

        {activeTab === 'reader' && (
          <DuaReaderView
            dua={activeDua}
            highlightedVerseNumber={highlightedVerse}
            prefs={prefs}
            onToggleDarkMode={toggleDarkMode}
            onAdjustFontSize={adjustFontSize}
            onResetFontSize={resetFontSize}
            onSetDisplayMode={setDisplayMode}
            onSelectDua={(id) => handleSelectDua(id)}
            isDuaBookmarked={isDuaBookmarked(activeDua.id)}
            onToggleDuaBookmark={() => toggleDuaBookmark(activeDua.id)}
            isVerseBookmarked={(vNum) => isVerseBookmarked(activeDua.id, vNum)}
            verseBookmarks={verseBookmarks}
            onToggleVerseBookmark={(vNum) => toggleVerseBookmark(activeDua.id, vNum)}
            onUpdateVerseNote={updateVerseBookmarkNote}
            onPlayFromVerse={(idx) => {
              if (player.isPlaying && player.activeVerseIndex === idx) {
                player.pause();
              } else {
                player.play(idx);
              }
            }}
            onToggleAudioPanel={() => {
              if (player.isOpen) {
                player.closePlayer();
              } else {
                player.setIsOpen(true);
              }
            }}
            activeAudioVerseIndex={player.activeVerseIndex}
            isAudioPlaying={player.isPlaying}
            isAudioOpen={player.isOpen}
          />
        )}

        {activeTab === 'bookmarks' && (
          <BookmarksView
            duaBookmarks={duaBookmarks}
            verseBookmarks={verseBookmarks}
            onSelectDua={handleSelectDua}
            onRemoveDuaBookmark={toggleDuaBookmark}
            onRemoveVerseBookmark={(duaId, vNum) => toggleVerseBookmark(duaId, vNum)}
            onBrowseIndex={() => handleNavigate('index')}
          />
        )}
      </div>

      {/* Quiet Archival Footer */}
      <footer className="hidden md:block border-t border-blue-200/80 dark:border-blue-900/60 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs font-ui text-slate-600 dark:text-slate-400">
          <p className="font-nastaleeq-tight text-sm text-slate-700 dark:text-slate-300">
            الصحیفۃ السجادیۃ الکاملہ — ترجمہ: علامہ مفتی جعفر حسین اعلیٰ اللہ مقامہ
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('index')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              فہرستِ دعا
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNavigate('munajat')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              مناجاتِ خمسہ عشرہ
            </button>
            <span aria-hidden="true">·</span>
            <a
              href={INTERNET_ARCHIVE_SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1E3A8A] dark:hover:text-[#C8A25B] underline underline-offset-4"
            >
              Internet Archive Reference
            </a>
          </div>
        </div>
      </footer>

      <AudioRecitationBar
        dua={activeDua}
        isOpen={player.isOpen}
        isPlaying={player.isPlaying}
        activeVerseIndex={player.activeVerseIndex}
        playbackRate={player.playbackRate}
        repeatVerse={player.repeatVerse}
        mode={player.mode}
        verseProgress={player.verseProgress}
        voiceNotice={player.voiceNotice}
        customAudioUrl={player.customAudioUrl}
        customAudioName={player.customAudioName}
        customDuration={player.customDuration}
        customCurrentTime={player.customCurrentTime}
        audioRef={player.audioRef}
        onTogglePlay={player.togglePlay}
        onNextVerse={player.nextVerse}
        onPrevVerse={player.prevVerse}
        onChangeMode={player.changeMode}
        onChangeRate={player.changeRate}
        onToggleRepeat={player.toggleRepeat}
        onLoadCustomAudio={player.loadCustomAudioFile}
        onSeekCustomAudio={player.seekCustomAudio}
        onAudioTimeUpdate={player.setCustomCurrentTime}
        onAudioLoadedMetadata={player.setCustomDuration}
        onAudioEnded={() => player.pause()}
        onClose={player.closePlayer}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectResult={handleSelectDua}
      />

      <MobileBottomNav
        activeTab={activeTab}
        onNavigate={handleNavigate}
        bookmarkCount={totalBookmarks}
      />

      <OfflineIndicator />
    </div>
    </MotionConfig>
  );
}
