import { useCallback, useEffect, useState } from "react";
import { ADHKAR_ITEMS, getAdhkarPeriodForDate, type AdhkarPeriod } from "@/data/adhkar";
import { useAuth } from "@/hooks/useAuth";
import {
  ADHKAR_PROGRESS_EVENT,
  applyItemIncrement,
  applyItemReset,
  createEmptyPeriodProgress,
  firstUnfinishedIndex,
  getAdhkarStorageKey,
  getPeriodSummary,
  loadAdhkarState,
  saveAdhkarState,
  type AdhkarFontSize,
  type AdhkarReadingMode,
  type AdhkarStorageState,
} from "@/lib/adhkar-storage";

function triggerSubtleHaptic() {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(10);
    } catch {
      /* ignore unsupported environments */
    }
  }
}

const SSR_SAFE_STATE: AdhkarStorageState = {
  version: 1,
  date: "",
  selectedPeriod: "morning",
  preferences: {
    fontSize: "md",
    readingMode: "focus",
  },
  sessions: {
    morning: createEmptyPeriodProgress(),
    evening: createEmptyPeriodProgress(),
  },
};

export function useAdhkarProgress() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<AdhkarStorageState>(SSR_SAFE_STATE);

  // Hydrate from Local Storage after mount to avoid SSR/timezone hydration mismatches,
  // and switch active namespace cleanly when auth user changes without merging guest & user data.
  useEffect(() => {
    setMounted(true);
    setState(loadAdhkarState(userId));
  }, [userId]);

  // Keep multiple consumers (e.g. /adhkar page and Navbar NotificationBell) in sync.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const refresh = () => {
      setState(loadAdhkarState(userId));
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === getAdhkarStorageKey(userId)) {
        refresh();
      }
    };

    window.addEventListener(ADHKAR_PROGRESS_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(ADHKAR_PROGRESS_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, [userId]);

  const updateAndPersist = useCallback(
    (updater: (prev: AdhkarStorageState) => AdhkarStorageState) => {
      setState((prev) => {
        const freshBase = loadAdhkarState(userId);
        // If calendar date rolled over since last render, start from freshBase
        const base = prev.date === freshBase.date ? prev : freshBase;
        const next = updater(base);
        saveAdhkarState(userId, next);
        return next;
      });
    },
    [userId],
  );

  const period = state.selectedPeriod;
  const activeSession = state.sessions[period];
  const summary = getPeriodSummary(activeSession);

  const autoPeriod = mounted ? getAdhkarPeriodForDate() : "morning";
  const autoSession = state.sessions[autoPeriod];
  const autoSummary = getPeriodSummary(autoSession);

  const setPeriod = useCallback(
    (nextPeriod: AdhkarPeriod) => {
      updateAndPersist((prev) => ({
        ...prev,
        selectedPeriod: nextPeriod,
      }));
    },
    [updateAndPersist],
  );

  const setReadingMode = useCallback(
    (readingMode: AdhkarReadingMode) => {
      updateAndPersist((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, readingMode },
      }));
    },
    [updateAndPersist],
  );

  const setFontSize = useCallback(
    (fontSize: AdhkarFontSize) => {
      updateAndPersist((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, fontSize },
      }));
    },
    [updateAndPersist],
  );

  const setCurrentIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(ADHKAR_ITEMS.length - 1, index));
      updateAndPersist((prev) => ({
        ...prev,
        sessions: {
          ...prev.sessions,
          [prev.selectedPeriod]: {
            ...prev.sessions[prev.selectedPeriod],
            currentIndex: clamped,
          },
        },
      }));
    },
    [updateAndPersist],
  );

  const openItemInFocusMode = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(ADHKAR_ITEMS.length - 1, index));
      updateAndPersist((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, readingMode: "focus" },
        sessions: {
          ...prev.sessions,
          [prev.selectedPeriod]: {
            ...prev.sessions[prev.selectedPeriod],
            currentIndex: clamped,
          },
        },
      }));
    },
    [updateAndPersist],
  );

  const incrementItem = useCallback(
    (itemId: string) => {
      triggerSubtleHaptic();
      updateAndPersist((prev) => {
        const currentSession = prev.sessions[prev.selectedPeriod];
        const nextSession = applyItemIncrement(currentSession, itemId);
        return {
          ...prev,
          sessions: {
            ...prev.sessions,
            [prev.selectedPeriod]: nextSession,
          },
        };
      });
    },
    [updateAndPersist],
  );

  const resetItem = useCallback(
    (itemId: string) => {
      updateAndPersist((prev) => {
        const currentSession = prev.sessions[prev.selectedPeriod];
        return {
          ...prev,
          sessions: {
            ...prev.sessions,
            [prev.selectedPeriod]: applyItemReset(currentSession, itemId),
          },
        };
      });
    },
    [updateAndPersist],
  );

  const resetSession = useCallback(() => {
    updateAndPersist((prev) => ({
      ...prev,
      sessions: {
        ...prev.sessions,
        [prev.selectedPeriod]: createEmptyPeriodProgress(),
      },
    }));
  }, [updateAndPersist]);

  const resumeUnfinished = useCallback(
    (targetPeriod?: AdhkarPeriod) => {
      updateAndPersist((prev) => {
        const p = targetPeriod ?? prev.selectedPeriod;
        const idx = firstUnfinishedIndex(prev.sessions[p]);
        return {
          ...prev,
          selectedPeriod: p,
          preferences: { ...prev.preferences, readingMode: "focus" },
          sessions: {
            ...prev.sessions,
            [p]: { ...prev.sessions[p], currentIndex: idx },
          },
        };
      });
    },
    [updateAndPersist],
  );

  const dismissReminder = useCallback(
    (targetPeriod?: AdhkarPeriod) => {
      updateAndPersist((prev) => {
        const p = targetPeriod ?? getAdhkarPeriodForDate();
        return {
          ...prev,
          sessions: {
            ...prev.sessions,
            [p]: { ...prev.sessions[p], reminderDismissed: true },
          },
        };
      });
    },
    [updateAndPersist],
  );

  return {
    mounted,
    userId,
    state,
    period,
    activeSession,
    summary,
    morningSummary: getPeriodSummary(state.sessions.morning),
    eveningSummary: getPeriodSummary(state.sessions.evening),
    autoPeriod,
    autoSession,
    autoSummary,
    setPeriod,
    setReadingMode,
    setFontSize,
    setCurrentIndex,
    openItemInFocusMode,
    incrementItem,
    resetItem,
    resetSession,
    resumeUnfinished,
    dismissReminder,
  };
}
