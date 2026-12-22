import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { describe, it } from "node:test";
import { ADHKAR_ITEMS, getAdhkarPeriodForDate, getAdhkarText } from "../data/adhkar.ts";
import {
  applyItemIncrement,
  applyItemReset,
  getAdhkarAttentionState,
  getAdhkarStorageKey,
  getLocalDateKey,
  getPeriodSummary,
  loadAdhkarState,
  saveAdhkarState,
  type StorageLike,
} from "./adhkar-storage.ts";

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  raw(key: string): string | null {
    return this.map.get(key) ?? null;
  }
}

describe("Adhkar Data & Time Period Configuration", () => {
  it("contains all 10 Adhkar items plus the closing Dua with exact repeat counts", () => {
    strictEqual(ADHKAR_ITEMS.length, 11);
    const countsById = Object.fromEntries(ADHKAR_ITEMS.map((i) => [i.id, i.repeatCount]));
    strictEqual(countsById["shahada-witness"], 4);
    strictEqual(countsById["hasbi-allah"], 7);
    strictEqual(countsById["protection-from-harm"], 3);
    strictEqual(countsById["rida-billah"], 3);
    strictEqual(countsById["tasbeeh-azeem"], 3);
    strictEqual(countsById["morning-evening-dua"], null);
    strictEqual(countsById["sayyid-al-istighfar"], null);
    strictEqual(countsById["salawat-ibrahimiyyah"], null);
    strictEqual(countsById["closing-dua"], null);

    // Every item must have null source (not invented) and valid morning/evening text
    for (const item of ADHKAR_ITEMS) {
      strictEqual(item.source, null);
      ok(getAdhkarText(item, "morning").length > 10);
      ok(getAdhkarText(item, "evening").length > 10);
    }
  });

  it("determines morning and evening periods from local device hours", () => {
    strictEqual(getAdhkarPeriodForDate(new Date(2026, 11, 22, 4, 0, 0)), "morning");
    strictEqual(getAdhkarPeriodForDate(new Date(2026, 11, 22, 10, 30, 0)), "morning");
    strictEqual(getAdhkarPeriodForDate(new Date(2026, 11, 22, 14, 59, 0)), "morning");
    strictEqual(getAdhkarPeriodForDate(new Date(2026, 11, 22, 15, 0, 0)), "evening");
    strictEqual(getAdhkarPeriodForDate(new Date(2026, 11, 22, 23, 30, 0)), "evening");
    strictEqual(getAdhkarPeriodForDate(new Date(2026, 11, 22, 2, 0, 0)), "evening");
  });
});

describe("Adhkar Progress Persistence & Isolation", () => {
  it("uses separate namespaces for guest and authenticated user IDs", () => {
    strictEqual(getAdhkarStorageKey(null), "adhkar_progress_guest");
    strictEqual(getAdhkarStorageKey(undefined), "adhkar_progress_guest");
    strictEqual(getAdhkarStorageKey("user-123"), "adhkar_progress_user-123");
  });

  it("does not overwrite or merge authenticated progress with guest progress", () => {
    const storage = new MemoryStorage();
    const now = new Date(2026, 11, 22, 10, 0, 0);

    const guestState = loadAdhkarState(null, storage, now);
    guestState.sessions.morning = applyItemIncrement(
      guestState.sessions.morning,
      "hasbi-allah",
      now,
    );
    saveAdhkarState(null, guestState, storage);

    const userState = loadAdhkarState("user-abc", storage, now);
    userState.sessions.morning = applyItemIncrement(
      userState.sessions.morning,
      "tasbeeh-azeem",
      now,
    );
    userState.sessions.morning = applyItemIncrement(
      userState.sessions.morning,
      "tasbeeh-azeem",
      now,
    );
    saveAdhkarState("user-abc", userState, storage);

    const reloadedGuest = loadAdhkarState(null, storage, now);
    const reloadedUser = loadAdhkarState("user-abc", storage, now);
    strictEqual(reloadedGuest.sessions.morning.counts["hasbi-allah"], 1);
    strictEqual(reloadedGuest.sessions.morning.counts["tasbeeh-azeem"], undefined);
    strictEqual(reloadedUser.sessions.morning.counts["tasbeeh-azeem"], 2);
    strictEqual(reloadedUser.sessions.morning.counts["hasbi-allah"], undefined);
  });

  it("keeps morning and evening progress strictly separate", () => {
    const storage = new MemoryStorage();
    const now = new Date(2026, 11, 22, 10, 0, 0);
    const state = loadAdhkarState(null, storage, now);

    state.sessions.morning = applyItemIncrement(state.sessions.morning, "hasbi-allah", now);
    saveAdhkarState(null, state, storage);

    const reloaded = loadAdhkarState(null, storage, now);
    strictEqual(reloaded.sessions.morning.counts["hasbi-allah"], 1);
    strictEqual(reloaded.sessions.evening.counts["hasbi-allah"], undefined);
  });

  it("clamps repetition counters to target and auto-completes items", () => {
    const now = new Date(2026, 11, 22, 10, 0, 0);
    const storage = new MemoryStorage();
    let progress = loadAdhkarState(null, storage, now).sessions.morning;

    for (let i = 0; i < 6; i += 1) {
      progress = applyItemIncrement(progress, "tasbeeh-azeem", now);
    }

    strictEqual(progress.counts["tasbeeh-azeem"], 3);
    ok(progress.completedIds.includes("tasbeeh-azeem"));

    progress = applyItemReset(progress, "tasbeeh-azeem");
    strictEqual(progress.counts["tasbeeh-azeem"], undefined);
    ok(!progress.completedIds.includes("tasbeeh-azeem"));
  });

  it("resets daily progress on a new calendar day while keeping display preferences", () => {
    const storage = new MemoryStorage();
    const day1 = new Date(2026, 11, 22, 10, 0, 0);
    const day2 = new Date(2026, 11, 23, 8, 0, 0);

    const state1 = loadAdhkarState(null, storage, day1);
    state1.preferences.fontSize = "xl";
    state1.preferences.readingMode = "list";
    state1.sessions.morning = applyItemIncrement(state1.sessions.morning, "hasbi-allah", day1);
    saveAdhkarState(null, state1, storage);

    const state2 = loadAdhkarState(null, storage, day2);
    strictEqual(state2.date, getLocalDateKey(day2));
    strictEqual(state2.preferences.fontSize, "xl");
    strictEqual(state2.preferences.readingMode, "list");
    deepStrictEqual(state2.sessions.morning.completedIds, []);
    strictEqual(state2.sessions.morning.counts["hasbi-allah"], undefined);
  });

  it("recovers safely from corrupted or out-of-range Local Storage data", () => {
    const storage = new MemoryStorage();
    const now = new Date(2026, 11, 22, 10, 0, 0);
    storage.setItem(getAdhkarStorageKey(null), "{broken-json");

    const recovered = loadAdhkarState(null, storage, now);
    strictEqual(recovered.date, getLocalDateKey(now));
    deepStrictEqual(recovered.sessions.morning.completedIds, []);

    storage.setItem(
      getAdhkarStorageKey(null),
      JSON.stringify({
        version: 1,
        date: getLocalDateKey(now),
        selectedPeriod: "morning",
        preferences: { fontSize: "huge", readingMode: "invalid" },
        sessions: {
          morning: {
            currentIndex: 999,
            counts: { "tasbeeh-azeem": 99, "fake-id": 5 },
            completedIds: ["fake-id"],
          },
        },
      }),
    );

    const sanitized = loadAdhkarState(null, storage, now);
    strictEqual(sanitized.preferences.fontSize, "md");
    strictEqual(sanitized.preferences.readingMode, "focus");
    strictEqual(sanitized.sessions.morning.currentIndex, ADHKAR_ITEMS.length - 1);
    strictEqual(sanitized.sessions.morning.counts["tasbeeh-azeem"], 3);
    strictEqual(sanitized.sessions.morning.counts["fake-id"], undefined);
    deepStrictEqual(sanitized.sessions.morning.completedIds, ["tasbeeh-azeem"]);

    const summary = getPeriodSummary(sanitized.sessions.morning);
    strictEqual(summary.status, "in_progress");
    strictEqual(summary.completedCount, 1);
    strictEqual(summary.remainingCount, 10);
  });

  it("computes the four attention states (not_started, dismissed, in_progress, completed)", () => {
    const storage = new MemoryStorage();
    const now = new Date(2026, 11, 22, 10, 0, 0);
    const state = loadAdhkarState(null, storage, now);

    // 1. Not started
    strictEqual(getAdhkarAttentionState(state.sessions.morning), "not_started");

    // 2. Dismissed (while still not started)
    state.sessions.morning.reminderDismissed = true;
    saveAdhkarState(null, state, storage);
    const reloadedDismissed = loadAdhkarState(null, storage, now);
    strictEqual(getAdhkarAttentionState(reloadedDismissed.sessions.morning), "dismissed");

    // Next day clears dismissal
    const tomorrow = new Date(2026, 11, 23, 9, 0, 0);
    const nextDayState = loadAdhkarState(null, storage, tomorrow);
    strictEqual(getAdhkarAttentionState(nextDayState.sessions.morning), "not_started");

    // 3. In progress
    let progress = reloadedDismissed.sessions.morning;
    progress = applyItemIncrement(progress, "hasbi-allah", now);
    strictEqual(getAdhkarAttentionState(progress), "in_progress");

    // 4. Completed
    for (const item of ADHKAR_ITEMS) {
      const target = item.repeatCount ?? 1;
      for (let i = 0; i < target; i += 1) {
        progress = applyItemIncrement(progress, item.id, now);
      }
    }
    strictEqual(getAdhkarAttentionState(progress), "completed");
  });
});
