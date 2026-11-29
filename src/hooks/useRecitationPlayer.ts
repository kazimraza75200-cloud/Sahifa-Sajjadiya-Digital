import { useCallback, useEffect, useRef, useState } from 'react';
import { DuaItem, RecitationMode } from '../types/sahifa';

function playSoftTransitionTone() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(432, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(324, ctx.currentTime + 0.45);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 700);
  } catch {
    // Web Audio unavailable or blocked
  }
}

export function useRecitationPlayer(activeDua: DuaItem | null) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeVerseIndex, setActiveVerseIndex] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [repeatVerse, setRepeatVerse] = useState(false);
  const [mode, setMode] = useState<RecitationMode>('arabic-voice');
  const [verseProgress, setVerseProgress] = useState(0); // 0 to 100
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const [customDuration, setCustomDuration] = useState(0);
  const [customCurrentTime, setCustomCurrentTime] = useState(0);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const progressIntervalRef = useRef<number | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const stopTimersAndSpeech = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (progressIntervalRef.current) {
      window.clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  // Reset playback cleanly when switching Dua
  useEffect(() => {
    stopTimersAndSpeech();
    setIsPlaying(false);
    setActiveVerseIndex(0);
    setVerseProgress(0);
    setVoiceNotice(null);
  }, [activeDua?.id, stopTimersAndSpeech]);

  // Cleanup custom audio object URL on unmount
  useEffect(() => {
    return () => {
      stopTimersAndSpeech();
      if (customAudioUrl) {
        URL.revokeObjectURL(customAudioUrl);
      }
    };
  }, [customAudioUrl, stopTimersAndSpeech]);

  const scheduleVersePlayback = useCallback(
    (index: number, currentMode: RecitationMode, rate: number, shouldRepeat: boolean) => {
      if (!activeDua || !activeDua.verses[index]) {
        setIsPlaying(false);
        return;
      }

      stopTimersAndSpeech();
      const verse = activeDua.verses[index];
      setActiveVerseIndex(index);
      setVerseProgress(0);
      setVoiceNotice(null);

      // Handle Custom Audio File mode
      if (currentMode === 'custom-audio' && customAudioUrl && audioRef.current) {
        audioRef.current.playbackRate = rate;
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {
            setIsPlaying(false);
            setVoiceNotice('آڈیو فائل چلانے کے لیے پلے بٹن دبائیں۔');
          });
        return;
      }

      const advanceNext = () => {
        if (!isPlayingRef.current) return;
        if (shouldRepeat) {
          scheduleVersePlayback(index, currentMode, rate, shouldRepeat);
        } else if (index + 1 < activeDua.verses.length) {
          playSoftTransitionTone();
          scheduleVersePlayback(index + 1, currentMode, rate, shouldRepeat);
        } else {
          setIsPlaying(false);
          setVerseProgress(100);
        }
      };

      const startGuidedFallback = (notice?: string) => {
        if (notice) setVoiceNotice(notice);
        const textLen =
          currentMode === 'urdu-voice' ? verse.urdu.length : verse.arabic.length;
        const durationMs = Math.max(4500, Math.min(18000, Math.round((textLen * 75) / rate)));
        const startedAt = Date.now();

        progressIntervalRef.current = window.setInterval(() => {
          const pct = Math.min(100, ((Date.now() - startedAt) / durationMs) * 100);
          setVerseProgress(pct);
        }, 120);

        timerRef.current = window.setTimeout(() => {
          if (progressIntervalRef.current) {
            window.clearInterval(progressIntervalRef.current);
          }
          setVerseProgress(100);
          advanceNext();
        }, durationMs);
      };

      if (currentMode === 'guided-cadence') {
        playSoftTransitionTone();
        startGuidedFallback('پرسکون تلاوت موڈ (خودکار رفتار)');
        return;
      }

      // SpeechSynthesis API for Arabic or Urdu recitation
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const voices = window.speechSynthesis.getVoices();
        const targetLang = currentMode === 'urdu-voice' ? 'ur' : 'ar';
        const matchedVoice = voices.find((v) =>
          v.lang.toLowerCase().startsWith(targetLang)
        );

        if (!matchedVoice) {
          playSoftTransitionTone();
          startGuidedFallback(
            targetLang === 'ar'
              ? 'ڈیوائس میں عربی آواز دستیاب نہیں — خودکار مطالعہ موڈ فعال ہے'
              : 'ڈیوائس میں اردو آواز دستیاب نہیں — خودکار مطالعہ موڈ فعال ہے'
          );
          return;
        }

        const utterance = new SpeechSynthesisUtterance(
          currentMode === 'urdu-voice' ? verse.urdu : verse.arabic
        );
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang;
        utterance.rate = Math.max(0.65, Math.min(1.5, rate * 0.9));

        const estDurationMs = Math.max(
          3500,
          Math.round((utterance.text.length * 72) / utterance.rate)
        );
        const startedAt = Date.now();
        let finished = false;

        progressIntervalRef.current = window.setInterval(() => {
          const pct = Math.min(96, ((Date.now() - startedAt) / estDurationMs) * 100);
          setVerseProgress(pct);
        }, 150);

        utterance.onend = () => {
          if (finished) return;
          finished = true;
          if (progressIntervalRef.current) window.clearInterval(progressIntervalRef.current);
          setVerseProgress(100);
          advanceNext();
        };

        utterance.onerror = () => {
          if (finished) return;
          finished = true;
          if (progressIntervalRef.current) window.clearInterval(progressIntervalRef.current);
          startGuidedFallback('خودکار مطالعہ موڈ فعال ہے');
        };

        try {
          window.speechSynthesis.speak(utterance);
        } catch {
          startGuidedFallback('خودکار مطالعہ موڈ فعال ہے');
        }
      } else {
        startGuidedFallback('خودکار مطالعہ موڈ فعال ہے');
      }
    },
    [activeDua, customAudioUrl, stopTimersAndSpeech]
  );

  const play = useCallback(
    (fromIndex?: number) => {
      if (!activeDua) return;
      const targetIndex = fromIndex !== undefined ? fromIndex : activeVerseIndex;
      setIsOpen(true);
      setIsPlaying(true);
      isPlayingRef.current = true;
      scheduleVersePlayback(targetIndex, mode, playbackRate, repeatVerse);
    },
    [activeDua, activeVerseIndex, mode, playbackRate, repeatVerse, scheduleVersePlayback]
  );

  const pause = useCallback(() => {
    setIsPlaying(false);
    isPlayingRef.current = false;
    stopTimersAndSpeech();
  }, [stopTimersAndSpeech]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const nextVerse = useCallback(() => {
    if (!activeDua) return;
    const nextIdx = Math.min(activeDua.verses.length - 1, activeVerseIndex + 1);
    setActiveVerseIndex(nextIdx);
    if (isPlaying) {
      scheduleVersePlayback(nextIdx, mode, playbackRate, repeatVerse);
    } else {
      setVerseProgress(0);
    }
  }, [activeDua, activeVerseIndex, isPlaying, mode, playbackRate, repeatVerse, scheduleVersePlayback]);

  const prevVerse = useCallback(() => {
    if (!activeDua) return;
    const prevIdx = Math.max(0, activeVerseIndex - 1);
    setActiveVerseIndex(prevIdx);
    if (isPlaying) {
      scheduleVersePlayback(prevIdx, mode, playbackRate, repeatVerse);
    } else {
      setVerseProgress(0);
    }
  }, [activeDua, activeVerseIndex, isPlaying, mode, playbackRate, repeatVerse, scheduleVersePlayback]);

  const changeMode = useCallback(
    (newMode: RecitationMode) => {
      setMode(newMode);
      if (isPlaying) {
        scheduleVersePlayback(activeVerseIndex, newMode, playbackRate, repeatVerse);
      }
    },
    [activeVerseIndex, isPlaying, playbackRate, repeatVerse, scheduleVersePlayback]
  );

  const changeRate = useCallback(
    (newRate: number) => {
      setPlaybackRate(newRate);
      if (mode === 'custom-audio' && audioRef.current) {
        audioRef.current.playbackRate = newRate;
      } else if (isPlaying) {
        scheduleVersePlayback(activeVerseIndex, mode, newRate, repeatVerse);
      }
    },
    [activeVerseIndex, isPlaying, mode, repeatVerse, scheduleVersePlayback]
  );

  const toggleRepeat = useCallback(() => {
    setRepeatVerse((prev) => {
      const next = !prev;
      if (mode === 'custom-audio' && audioRef.current) {
        audioRef.current.loop = next;
      }
      return next;
    });
  }, [mode]);

  const loadCustomAudioFile = useCallback(
    (file: File) => {
      stopTimersAndSpeech();
      if (customAudioUrl) {
        URL.revokeObjectURL(customAudioUrl);
      }
      const objectUrl = URL.createObjectURL(file);
      setCustomAudioUrl(objectUrl);
      setCustomAudioName(file.name);
      setMode('custom-audio');
      setIsOpen(true);
      setIsPlaying(false);
      setCustomCurrentTime(0);
      setVoiceNotice(`آڈیو فائل لوڈ ہو گئی: ${file.name}`);
    },
    [customAudioUrl, stopTimersAndSpeech]
  );

  const seekCustomAudio = useCallback((seconds: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = seconds;
    setCustomCurrentTime(seconds);
  }, []);

  const closePlayer = useCallback(() => {
    pause();
    setIsOpen(false);
  }, [pause]);

  return {
    isOpen,
    setIsOpen,
    closePlayer,
    isPlaying,
    activeVerseIndex,
    setActiveVerseIndex,
    playbackRate,
    repeatVerse,
    mode,
    verseProgress,
    voiceNotice,
    customAudioUrl,
    customAudioName,
    customDuration,
    setCustomDuration,
    customCurrentTime,
    setCustomCurrentTime,
    audioRef,
    play,
    pause,
    togglePlay,
    nextVerse,
    prevVerse,
    changeMode,
    changeRate,
    toggleRepeat,
    loadCustomAudioFile,
    seekCustomAudio,
  };
}
