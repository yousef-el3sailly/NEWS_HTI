import { Check, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

type AdhkarCounterProps = {
  repeatCount: number | null;
  currentCount: number;
  completed: boolean;
  onIncrement: () => void;
  onReset: () => void;
  compact?: boolean;
};

export function AdhkarCounter({
  repeatCount,
  currentCount,
  completed,
  onIncrement,
  onReset,
  compact = false,
}: AdhkarCounterProps) {
  const hasCounter = repeatCount !== null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onIncrement}
        disabled={completed}
        aria-label={
          hasCounter
            ? `عدّاد الذكر ${currentCount} من ${repeatCount}`
            : completed
              ? "تمت القراءة"
              : "تأكيد قراءة الذكر"
        }
        className={cn(
          "inline-flex select-none items-center justify-center gap-2.5 rounded-xl font-bold transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          compact
            ? "min-h-11 px-4 py-2 text-sm"
            : "min-h-14 w-full px-6 py-3 text-base sm:w-auto sm:min-w-56",
          completed
            ? "cursor-default border border-success/30 bg-success text-success-foreground"
            : "bg-primary text-primary-foreground shadow-[var(--shadow-soft)] hover:bg-primary-soft",
        )}
      >
        {hasCounter ? (
          <>
            <span className="tabular-nums text-base font-extrabold sm:text-lg" dir="ltr">
              {currentCount} / {repeatCount}
            </span>
            <span className="text-xs opacity-90 sm:text-sm">
              {completed ? "اكتمل ✓" : "• اضغط للتكرار"}
            </span>
          </>
        ) : (
          <>
            <Check className="size-4" />
            <span>{completed ? "تمت القراءة ✓" : "تمت القراءة"}</span>
          </>
        )}
      </button>

      {currentCount > 0 && (
        <button
          type="button"
          onClick={onReset}
          aria-label="إعادة عدّاد هذا الذكر"
          title="تصفير هذا الذكر"
          className={cn(
            "inline-flex items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
            compact ? "size-11" : "size-14 sm:size-12",
          )}
        >
          <RotateCcw className="size-4" />
        </button>
      )}
    </div>
  );
}
