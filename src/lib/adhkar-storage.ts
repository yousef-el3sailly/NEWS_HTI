import { ADHKAR_ITEMS, getAdhkarPeriodForDate, type AdhkarPeriod } from "../data/adhkar.ts";

export type AdhkarFontSize = "sm" | "md" | "lg" | "xl";
export type AdhkarReadingMode = "focus" | "list";
export type AdhkarSessionStatus = "not_started" | "in_progress" | "completed";

export type AdhkarPeriodProgress = {
  currentIndex: number;
  counts: Record<string, number>;
  completedIds: string[];
  completedAt: string | null;
  reminderDismissed: boolean;
};

export type AdhkarPreferences = {
  fontSize: AdhkarFontSize;
  readingMode: AdhkarReadingMode;
};

export type AdhkarStorageState = {
  version: 1;
  date: string;
  selectedPeriod: AdhkarPeriod;
  preferences: AdhkarPreferences;
  sessions: {
    morning: AdhkarPeriodProgress;
    evening: AdhkarPeriodProgress;
  };
};

export type StorageLike = Pick<Storage, "getItem" | "setItem">;

export const ADHKAR_PROGRESS_EVENT = "adhkar:progress-updated";

const VALID_ITEM_MAP = new Map(ADHKAR_ITEMS.map((item) => [item.id, item]));
const FONT_SIZES: AdhkarFontSize[] = ["sm", "md", "lg", "xl"];

/** Local calendar date key (YYYY-MM-DD) using device timezone. */
export function getLocalDateKey(date = new Date()): string {
  const local = new Date(date);
  local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
  return local.toISOString().slice(0, 10);
}

/** Stable namespace key: `adhkar_progress_guest` or `adhkar_progress_{userId}`. */
export function getAdhkarStorageKey(userId?: string | null): string {
  return userId ? `adhkar_progress_${userId}` : "adhkar_progress_guest";
}

export function createEmptyPeriodProgress(): AdhkarPeriodProgress {
  return {
    currentIndex: 0,
    counts: {},
    completedIds: [],
    completedAt: null,
    reminderDismissed: false,
  };
}

export function createInitialAdhkarState(now = new Date()): AdhkarStorageState {
  return {
    version: 1,
    date: getLocalDateKey(now),
    selectedPeriod: getAdhkarPeriodForDate(now),
    preferences: {
      fontSize: "md",
      readingMode: "focus",
    },
    sessions: {
      morning: createEmptyPeriodProgress(),
      evening: createEmptyPeriodProgress(),
    },
  };
}

function sanitizePeriodProgress(raw: unknown): AdhkarPeriodProgress {
  if (!raw || typeof raw !== "object") return createEmptyPeriodProgress();
  const obj = raw as Record<string, unknown>;

  const rawIndex = typeof obj["currentIndex"] === "number" ? Math.floor(obj["currentIndex"]) : 0;
  const currentIndex = Math.max(0, Math.min(ADHKAR_ITEMS.length - 1, rawIndex));

  const counts: Record<string, number> = {};
  if (obj["counts"] && typeof obj["counts"] === "object") {
    for (const [id, val] of Object.entries(obj["counts"] as Record<string, unknown>)) {
      const item = VALID_ITEM_MAP.get(id);
      if (!item || typeof val !== "number" || !Number.isFinite(val)) continue;
      const maxCount = item.repeatCount ?? 1;
      const clamped = Math.max(0, Math.min(maxCount, Math.floor(val)));
      if (clamped > 0) counts[id] = clamped;
    }
  }

  const completedSet = new Set<string>();
  if (Array.isArray(obj["completedIds"])) {
    for (const id of obj["completedIds"]) {
      if (typeof id === "string" && VALID_ITEM_MAP.has(id)) {
        completedSet.add(id);
      }
    }
  }

  // Keep counts & completedIds consistent
  for (const item of ADHKAR_ITEMS) {
    const target = item.repeatCount ?? 1;
    if ((counts[item.id] ?? 0) >= target) {
      completedSet.add(item.id);
      counts[item.id] = target;
    } else if (completedSet.has(item.id)) {
      counts[item.id] = target;
    }
  }

  const completedIds = ADHKAR_ITEMS.map((item) => item.id).filter((id) => completedSet.has(id));
  const completedAt =
    completedIds.length === ADHKAR_ITEMS.length && typeof obj["completedAt"] === "string"
      ? obj["completedAt"]
      : null;
  const reminderDismissed = obj["reminderDismissed"] === true;

  return { currentIndex, counts, completedIds, completedAt, reminderDismissed };
}

function sanitizePreferences(raw: unknown): AdhkarPreferences {
  if (!raw || typeof raw !== "object") {
    return { fontSize: "md", readingMode: "focus" };
  }
  const obj = raw as Record<string, unknown>;
  const fontSize = FONT_SIZES.includes(obj["fontSize"] as AdhkarFontSize)
    ? (obj["fontSize"] as AdhkarFontSize)
    : "md";
  const readingMode: AdhkarReadingMode = obj["readingMode"] === "list" ? "list" : "focus";
  return { fontSize, readingMode };
}

export function sanitizeAdhkarState(raw: unknown, now = new Date()): AdhkarStorageState {
  const today = getLocalDateKey(now);
  const fallback = createInitialAdhkarState(now);
  if (!raw || typeof raw !== "object") return fallback;

  const obj = raw as Record<string, unknown>;
  const preferences = sanitizePreferences(obj["preferences"]);
  const storedDate = typeof obj["date"] === "string" ? obj["date"] : "";

  // New local calendar day resets daily reading progress while keeping display preferences.
  if (storedDate !== today) {
    return {
      version: 1,
      date: today,
      selectedPeriod: getAdhkarPeriodForDate(now),
      preferences,
      sessions: {
        morning: createEmptyPeriodProgress(),
        evening: createEmptyPeriodProgress(),
      },
    };
  }

  const selectedPeriod: AdhkarPeriod =
    obj["selectedPeriod"] === "morning" || obj["selectedPeriod"] === "evening"
      ? obj["selectedPeriod"]
      : getAdhkarPeriodForDate(now);

  const sessionsObj =
    obj["sessions"] && typeof obj["sessions"] === "object"
      ? (obj["sessions"] as Record<string, unknown>)
      : {};

  return {
    version: 1,
    date: today,
    selectedPeriod,
    preferences,
    sessions: {
      morning: sanitizePeriodProgress(sessionsObj["morning"]),
      evening: sanitizePeriodProgress(sessionsObj["evening"]),
    },
  };
}

function getBrowserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadAdhkarState(
  userId?: string | null,
  storage: StorageLike | null = getBrowserStorage(),
  now = new Date(),
): AdhkarStorageState {
  if (!storage) return createInitialAdhkarState(now);
  try {
    const rawText = storage.getItem(getAdhkarStorageKey(userId));
    if (!rawText) return createInitialAdhkarState(now);
    const parsed: unknown = JSON.parse(rawText);
    return sanitizeAdhkarState(parsed, now);
  } catch {
    return createInitialAdhkarState(now);
  }
}

export function saveAdhkarState(
  userId: string | null | undefined,
  state: AdhkarStorageState,
  storage: StorageLike | null = getBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(getAdhkarStorageKey(userId), JSON.stringify(state));
    if (typeof window !== "undefined" && storage === getBrowserStorage()) {
      window.dispatchEvent(new CustomEvent(ADHKAR_PROGRESS_EVENT));
    }
  } catch {
    /* ignore storage quota or privacy-mode errors */
  }
}

export function getPeriodSummary(progress: AdhkarPeriodProgress): {
  completedCount: number;
  totalCount: number;
  remainingCount: number;
  percentage: number;
  status: AdhkarSessionStatus;
} {
  const totalCount = ADHKAR_ITEMS.length;
  const completedCount = progress.completedIds.length;
  const remainingCount = Math.max(0, totalCount - completedCount);
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const hasPartialCounts = Object.values(progress.counts).some((c) => c > 0);
  let status: AdhkarSessionStatus = "not_started";
  if (completedCount >= totalCount && totalCount > 0) {
    status = "completed";
  } else if (completedCount > 0 || hasPartialCounts) {
    status = "in_progress";
  }

  return { completedCount, totalCount, remainingCount, percentage, status };
}

export type AdhkarAttentionState = "not_started" | "in_progress" | "completed" | "dismissed";

export function getAdhkarAttentionState(progress: AdhkarPeriodProgress): AdhkarAttentionState {
  const { status } = getPeriodSummary(progress);
  if (status === "completed") return "completed";
  if (status === "in_progress") return "in_progress";
  return progress.reminderDismissed ? "dismissed" : "not_started";
}

export function applyItemIncrement(
  progress: AdhkarPeriodProgress,
  itemId: string,
  now = new Date(),
): AdhkarPeriodProgress {
  const item = VALID_ITEM_MAP.get(itemId);
  if (!item) return progress;

  const target = item.repeatCount ?? 1;
  const current = progress.counts[itemId] ?? 0;
  if (current >= target) return progress;

  const nextCount = Math.min(target, current + 1);
  const nextCounts = { ...progress.counts, [itemId]: nextCount };
  const completedSet = new Set(progress.completedIds);
  if (nextCount >= target) {
    completedSet.add(itemId);
  }
  const completedIds = ADHKAR_ITEMS.map((i) => i.id).filter((id) => completedSet.has(id));
  const completedAt =
    completedIds.length === ADHKAR_ITEMS.length
      ? (progress.completedAt ?? now.toISOString())
      : null;

  return {
    ...progress,
    counts: nextCounts,
    completedIds,
    completedAt,
  };
}

export function applyItemReset(
  progress: AdhkarPeriodProgress,
  itemId: string,
): AdhkarPeriodProgress {
  if (!VALID_ITEM_MAP.has(itemId)) return progress;
  const nextCounts = { ...progress.counts };
  delete nextCounts[itemId];
  return {
    ...progress,
    counts: nextCounts,
    completedIds: progress.completedIds.filter((id) => id !== itemId),
    completedAt: null,
  };
}

export function firstUnfinishedIndex(progress: AdhkarPeriodProgress): number {
  const completedSet = new Set(progress.completedIds);
  const idx = ADHKAR_ITEMS.findIndex((item) => !completedSet.has(item.id));
  return idx >= 0 ? idx : Math.min(progress.currentIndex, ADHKAR_ITEMS.length - 1);
}
