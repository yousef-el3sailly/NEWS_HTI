import type { AdhkarSessionStatus } from "@/lib/adhkar-storage";
import { cn } from "@/lib/utils";

const STATUS_META: Record<AdhkarSessionStatus, { label: string; className: string }> = {
  not_started: {
    label: "لم يبدأ بعد",
    className: "bg-secondary text-muted-foreground",
  },
  in_progress: {
    label: "قيد القراءة",
    className: "bg-accent text-accent-foreground",
  },
  completed: {
    label: "مكتمل ✓",
    className: "bg-success/15 text-success",
  },
};

type AdhkarProgressProps = {
  completedCount: number;
  remainingCount: number;
  totalCount: number;
  percentage: number;
  status: AdhkarSessionStatus;
};

export function AdhkarProgress({
  completedCount,
  remainingCount,
  totalCount,
  percentage,
  status,
}: AdhkarProgressProps) {
  const statusInfo = STATUS_META[status];

  return (
    <section aria-label="تقدّم قراءة الأذكار" className="surface-card mb-6 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <span className={cn("rounded-full px-3 py-1 text-xs font-bold", statusInfo.className)}>
            {statusInfo.label}
          </span>
          <span className="font-semibold text-foreground">
            المكتمل: <strong className="text-success">{completedCount}</strong> / {totalCount}
          </span>
          <span className="text-muted-foreground">• المتبقي: {remainingCount}</span>
        </div>
        <span className="text-sm font-extrabold text-primary">{percentage}%</span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`نسبة إنجاز الأذكار ${percentage}%`}
        className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          className="h-full rounded-full bg-success transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </section>
  );
}
