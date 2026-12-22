import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ADHKAR_ITEMS } from "@/data/adhkar";
import { useAdhkarProgress } from "@/hooks/useAdhkarProgress";
import { AdhkarHeader } from "@/components/adhkar/AdhkarHeader";
import { AdhkarTabs } from "@/components/adhkar/AdhkarTabs";
import { AdhkarProgress } from "@/components/adhkar/AdhkarProgress";
import { AdhkarFocusMode } from "@/components/adhkar/AdhkarFocusMode";
import { AdhkarCard } from "@/components/adhkar/AdhkarCard";
import { AdhkarCompletion } from "@/components/adhkar/AdhkarCompletion";

export const Route = createFileRoute("/adhkar")({
  head: () => ({
    meta: [
      { title: "أذكار الصباح والمساء — NEWS x UniCourses HTI" },
      {
        name: "description",
        content: "أذكار الصباح والمساء مع عدّاد تفاعلي وحفظ تلقائي لمتابعة وردك اليومي.",
      },
      { property: "og:title", content: "أذكار الصباح والمساء — NEWS x UniCourses HTI" },
      {
        property: "og:description",
        content: "أذكار الصباح والمساء مع عدّاد تفاعلي وحفظ تلقائي لمتابعة وردك اليومي.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: AdhkarPage,
});

function AdhkarPage() {
  const {
    state,
    period,
    activeSession,
    summary,
    morningSummary,
    eveningSummary,
    setPeriod,
    setReadingMode,
    setFontSize,
    setCurrentIndex,
    openItemInFocusMode,
    incrementItem,
    resetItem,
    resetSession,
  } = useAdhkarProgress();

  const [reviewingCompleted, setReviewingCompleted] = useState(false);

  const completedSet = new Set(activeSession.completedIds);
  const hasProgress =
    summary.completedCount > 0 || Object.values(activeSession.counts).some((c) => c > 0);
  const isCompleted = summary.status === "completed";

  const handleSelectPeriod = (nextPeriod: "morning" | "evening") => {
    setReviewingCompleted(false);
    setPeriod(nextPeriod);
  };

  const handleResetSession = () => {
    setReviewingCompleted(false);
    resetSession();
  };

  return (
    <div className="container-page max-w-3xl py-8 pb-24 sm:py-12">
      <AdhkarHeader period={period} />

      <AdhkarTabs
        period={period}
        morningStatus={morningSummary.status}
        eveningStatus={eveningSummary.status}
        readingMode={state.preferences.readingMode}
        fontSize={state.preferences.fontSize}
        hasProgress={hasProgress}
        onSelectPeriod={handleSelectPeriod}
        onSelectMode={(mode) => {
          setReviewingCompleted(mode === "list" && isCompleted);
          setReadingMode(mode);
        }}
        onChangeFontSize={setFontSize}
        onResetSession={handleResetSession}
      />

      <AdhkarProgress
        completedCount={summary.completedCount}
        remainingCount={summary.remainingCount}
        totalCount={summary.totalCount}
        percentage={summary.percentage}
        status={summary.status}
      />

      {state.preferences.readingMode === "focus" ? (
        isCompleted && !reviewingCompleted ? (
          <AdhkarCompletion
            period={period}
            onReviewList={() => setReviewingCompleted(true)}
            onSwitchPeriod={handleSelectPeriod}
          />
        ) : (
          <AdhkarFocusMode
            period={period}
            session={activeSession}
            fontSize={state.preferences.fontSize}
            onChangeIndex={setCurrentIndex}
            onIncrement={incrementItem}
            onResetItem={resetItem}
            onShowCompletion={() => setReviewingCompleted(false)}
            allCompleted={isCompleted}
          />
        )
      ) : (
        <div className="space-y-4">
          {isCompleted && (
            <AdhkarCompletion
              period={period}
              onReviewList={() => {
                setReviewingCompleted(true);
                setReadingMode("focus");
              }}
              onSwitchPeriod={handleSelectPeriod}
            />
          )}

          {ADHKAR_ITEMS.map((item, idx) => (
            <AdhkarCard
              key={item.id}
              item={item}
              index={idx}
              period={period}
              fontSize={state.preferences.fontSize}
              currentCount={activeSession.counts[item.id] ?? 0}
              completed={completedSet.has(item.id)}
              onIncrement={() => incrementItem(item.id)}
              onReset={() => resetItem(item.id)}
              onOpenFocus={() => {
                setReviewingCompleted(true);
                openItemInFocusMode(idx);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
