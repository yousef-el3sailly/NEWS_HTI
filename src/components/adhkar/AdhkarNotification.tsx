import { Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Moon, Sun, X } from "lucide-react";
import { ADHKAR_PERIOD_META } from "@/data/adhkar";
import { useAdhkarProgress } from "@/hooks/useAdhkarProgress";
import { getAdhkarAttentionState } from "@/lib/adhkar-storage";
import { cn } from "@/lib/utils";

type AdhkarNotificationProps = {
  onNavigate?: () => void;
};

export function AdhkarNotification({ onNavigate }: AdhkarNotificationProps) {
  const { autoPeriod, autoSession, autoSummary, resumeUnfinished, dismissReminder } =
    useAdhkarProgress();
  const meta = ADHKAR_PERIOD_META[autoPeriod];
  const attentionState = getAdhkarAttentionState(autoSession);
  const PeriodIcon = autoPeriod === "morning" ? Sun : Moon;

  const isNotStarted = attentionState === "not_started";
  const isInProgress = attentionState === "in_progress";
  const isCompleted = attentionState === "completed";
  const isDismissed = attentionState === "dismissed";

  const actionText = isCompleted ? "تم إكمال وردك ✓" : isInProgress ? "استكمل وردك" : "ابدأ الورد";

  const bodyMessage = isCompleted
    ? `تم إكمال ${meta.label} اليوم. تقبّل الله منك.`
    : isInProgress
      ? `${meta.label} — أتممت ${autoSummary.completedCount} من ${autoSummary.totalCount}.`
      : isDismissed
        ? `تم إخفاء تذكير ${meta.label} — يمكنك البدء في أي وقت.`
        : meta.reminderMessage;

  return (
    <div className="border-b border-border p-3">
      <div className="relative">
        <Link
          to="/adhkar"
          data-adhkar-state={attentionState}
          onClick={() => {
            resumeUnfinished(autoPeriod);
            onNavigate?.();
          }}
          className={cn(
            "relative block overflow-hidden rounded-xl border p-3 transition-colors",
            isCompleted
              ? "border-success/30 bg-success/10 hover:bg-success/15"
              : isNotStarted
                ? "border-success/35 bg-success/10 hover:bg-success/15"
                : isInProgress
                  ? "border-success/25 bg-success/5 hover:bg-success/10"
                  : "border-border bg-card hover:bg-secondary/60",
          )}
        >
          {isNotStarted && (
            <span
              aria-hidden
              className="adhkar-shimmer pointer-events-none absolute inset-y-0 start-0 w-1/2 bg-gradient-to-l from-transparent via-success/15 to-transparent"
            />
          )}

          <div className="relative flex items-start gap-2.5">
            <span
              aria-hidden
              className={cn(
                "relative mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                isCompleted
                  ? "bg-success/15 text-success"
                  : isNotStarted || isInProgress
                    ? "bg-success/15 text-success"
                    : "bg-secondary text-muted-foreground",
              )}
            >
              {isNotStarted && (
                <span className="adhkar-icon-glow absolute inset-0 rounded-lg bg-success/30" />
              )}
              {isCompleted ? (
                <CheckCircle2 className="adhkar-check-enter relative size-4" />
              ) : (
                <PeriodIcon className="relative size-4" />
              )}
            </span>

            <div className={cn("min-w-0 flex-1", isNotStarted && "pe-6")}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-foreground">{meta.reminderTitle}</p>
                {isInProgress && (
                  <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-bold text-success">
                    {autoSummary.percentage}%
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{bodyMessage}</p>

              {isInProgress && (
                <div
                  aria-hidden
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary"
                >
                  <div
                    className="h-full rounded-full bg-success transition-all duration-300"
                    style={{ width: `${autoSummary.percentage}%` }}
                  />
                </div>
              )}

              <span
                className={cn(
                  "mt-2.5 inline-flex items-center gap-1 text-xs font-bold",
                  isCompleted ? "text-success" : "text-primary",
                )}
              >
                {actionText}
                {!isCompleted && <ArrowLeft className="size-3.5" />}
              </span>
            </div>
          </div>
        </Link>

        {isNotStarted && (
          <button
            type="button"
            aria-label="إخفاء تذكير الورد اليوم"
            title="إخفاء التذكير"
            onClick={() => dismissReminder(autoPeriod)}
            className="absolute top-2.5 end-2.5 inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background/80 hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
