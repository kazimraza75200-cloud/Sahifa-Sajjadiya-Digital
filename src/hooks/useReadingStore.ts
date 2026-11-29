import { useCallback, useEffect, useState } from 'react';
import {
  DisplayMode,
  LastReadState,
  ReadingPreferences,
  VerseBookmark,
} from '../types/sahifa';

const STORAGE_KEYS = {
  PREFS: 'sahifa_sajjadiya_prefs_v1',
  DUA_BOOKMARKS: 'sahifa_sajjadiya_dua_bookmarks_v1',
  VERSE_BOOKMARKS: 'sahifa_sajjadiya_verse_bookmarks_v1',
  LAST_READ: 'sahifa_sajjadiya_last_read_v1',
};

const DEFAULT_PREFS: ReadingPreferences = {
  darkMode: false,
  urduFontSize: 22,
  arabicFontSize: 28,
  displayMode: 'both',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useReadingStore() {
  const [prefs, setPrefs] = useState<ReadingPreferences>(() => {
    const stored = readStorage<Partial<ReadingPreferences>>(STORAGE_KEYS.PREFS, {});
    return { ...DEFAULT_PREFS, ...stored };
  });

  const [duaBookmarks, setDuaBookmarks] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.DUA_BOOKMARKS, ['dua-1', 'dua-20', 'dua-24'])
  );

  const [verseBookmarks, setVerseBookmarks] = useState<VerseBookmark[]>(() =>
    readStorage<VerseBookmark[]>(STORAGE_KEYS.VERSE_BOOKMARKS, [])
  );

  const [lastRead, setLastRead] = useState<LastReadState | null>(() =>
    readStorage<LastReadState | null>(STORAGE_KEYS.LAST_READ, null)
  );

  // Sync dark mode class on <html> and theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', prefs.darkMode);

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', prefs.darkMode ? '#111312' : '#14532D');
    }

    try {
      window.localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.DUA_BOOKMARKS, JSON.stringify(duaBookmarks));
    } catch {
      // Ignore
    }
  }, [duaBookmarks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.VERSE_BOOKMARKS, JSON.stringify(verseBookmarks));
    } catch {
      // Ignore
    }
  }, [verseBookmarks]);

  useEffect(() => {
    if (!lastRead) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.LAST_READ, JSON.stringify(lastRead));
    } catch {
      // Ignore
    }
  }, [lastRead]);

  const toggleDarkMode = useCallback(() => {
    setPrefs((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const adjustFontSize = useCallback((delta: number) => {
    setPrefs((prev) => ({
      ...prev,
      urduFontSize: Math.min(34, Math.max(16, prev.urduFontSize + delta)),
      arabicFontSize: Math.min(44, Math.max(20, prev.arabicFontSize + delta)),
    }));
  }, []);

  const resetFontSize = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      urduFontSize: DEFAULT_PREFS.urduFontSize,
      arabicFontSize: DEFAULT_PREFS.arabicFontSize,
    }));
  }, []);

  const setDisplayMode = useCallback((displayMode: DisplayMode) => {
    setPrefs((prev) => ({ ...prev, displayMode }));
  }, []);

  const toggleDuaBookmark = useCallback((duaId: string) => {
    setDuaBookmarks((prev) =>
      prev.includes(duaId) ? prev.filter((id) => id !== duaId) : [duaId, ...prev]
    );
  }, []);

  const isDuaBookmarked = useCallback(
    (duaId: string) => duaBookmarks.includes(duaId),
    [duaBookmarks]
  );

  const toggleVerseBookmark = useCallback((duaId: string, verseNumber: number, note = '') => {
    const key = `${duaId}:${verseNumber}`;
    setVerseBookmarks((prev) => {
      const exists = prev.some((v) => v.key === key);
      if (exists) {
        return prev.filter((v) => v.key !== key);
      }
      return [{ key, duaId, verseNumber, note, savedAt: Date.now() }, ...prev];
    });
  }, []);

  const updateVerseBookmarkNote = useCallback((key: string, note: string) => {
    setVerseBookmarks((prev) =>
      prev.map((item) => (item.key === key ? { ...item, note } : item))
    );
  }, []);

  const isVerseBookmarked = useCallback(
    (duaId: string, verseNumber: number) =>
      verseBookmarks.some((v) => v.key === `${duaId}:${verseNumber}`),
    [verseBookmarks]
  );

  const recordLastRead = useCallback((duaId: string, verseNumber = 1) => {
    setLastRead({ duaId, verseNumber, timestamp: Date.now() });
  }, []);

  return {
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
  };
}
