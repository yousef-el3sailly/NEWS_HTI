import { BookOpen, List, Minus, Moon, Plus, RotateCcw, Sun } from "lucide-react";
import { ADHKAR_PERIOD_META, type AdhkarPeriod } from "@/data/adhkar";
import type { AdhkarFontSize, AdhkarReadingMode, AdhkarSessionStatus } from "@/lib/adhkar-storage";
import { ADHKAR_FONT_SIZE_ORDER } from "./adhkar-share";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AdhkarTabsProps = {
  period: AdhkarPeriod;
  morningStatus: AdhkarSessionStatus;
  eveningStatus: AdhkarSessionStatus;
  readingMode: AdhkarReadingMode;
  fontSize: AdhkarFontSize;
  hasProgress: boolean;
  onSelectPeriod: (period: AdhkarPeriod) => void;
  onSelectMode: (mode: AdhkarReadingMode) => void;
  onChangeFontSize: (size: AdhkarFontSize) => void;
  onResetSession: () => void;
};

export function AdhkarTabs({
  period,
  morningStatus,
  eveningStatus,
  readingMode,
  fontSize,
  hasProgress,
  onSelectPeriod,
  onSelectMode,
  onChangeFontSize,
  onResetSession,
}: AdhkarTabsProps) {
  const fontIndex = ADHKAR_FONT_SIZE_ORDER.indexOf(fontSize);
  const canDecreaseFont = fontIndex > 0;
  const canIncreaseFont = fontIndex < ADHKAR_FONT_SIZE_ORDER.length - 1;

  const periodStatus = (p: AdhkarPeriod) => (p === "morning" ? morningStatus : eveningStatus);

  return (
    <div className="mb-6 space-y-3">
      {/* Morning / Evening Selector */}
      <div
        role="tablist"
        aria-label="اختيار فترة الأذكار"
        className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-[var(--shadow-soft)]"
      >
        {(["morning", "evening"] as const).map((p) => {
          const active = period === p;
          const status = periodStatus(p);
          const Icon = p === "morning" ? Sun : Moon;
          return (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectPeriod(p)}
              className={cn(
                "flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition-all",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-foreground/75 hover:bg-secondary hover:text-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{ADHKAR_PERIOD_META[p].label}</span>
              {status === "completed" && (
                <span
                  aria-label="مكتمل"
                  className={cn(
                    "inline-flex size-5 items-center justify-center rounded-full text-[11px]",
                    active ? "bg-success text-success-foreground" : "bg-success/15 text-success",
                  )}
                >
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Mode Toggle, Font Size & Reset Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="وضع القراءة"
          className="inline-flex rounded-xl border border-border bg-card p-1"
        >
          <button
            type="button"
            onClick={() => onSelectMode("focus")}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm",
              readingMode === "focus"
                ? "bg-secondary text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <BookOpen className="size-3.5" />
            وضع التركيز
          </button>
          <button
            type="button"
            onClick={() => onSelectMode("list")}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm",
              readingMode === "list"
                ? "bg-secondary text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <List className="size-3.5" />
            القائمة الكاملة
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="التحكم في حجم الخط"
            className="inline-flex items-center rounded-xl border border-border bg-card p-1"
          >
            <button
              type="button"
              aria-label="تصغير الخط"
              disabled={!canDecreaseFont}
              onClick={() => {
                const prev = ADHKAR_FONT_SIZE_ORDER[fontIndex - 1];
                if (prev) onChangeFontSize(prev);
              }}
              className="inline-flex size-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="px-2 text-xs font-bold text-muted-foreground">الخط</span>
            <button
              type="button"
              aria-label="تكبير الخط"
              disabled={!canIncreaseFont}
              onClick={() => {
                const next = ADHKAR_FONT_SIZE_ORDER[fontIndex + 1];
                if (next) onChangeFontSize(next);
              }}
              className="inline-flex size-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
            >
              <Plus className="size-3.5" />
            </button>
          </div>

          {hasProgress && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 gap-1.5 rounded-xl px-3 text-xs font-bold"
                >
                  <RotateCcw className="size-3.5" />
                  <span>إعادة ضبط</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent dir="rtl">
                <AlertDialogHeader className="text-start sm:text-start">
                  <AlertDialogTitle>
                    إعادة ضبط جلسة {ADHKAR_PERIOD_META[period].label}؟
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    سيتم تصفير عدّاد التكرار وحالة الإكمال لـ {ADHKAR_PERIOD_META[period].label}{" "}
                    اليوم فقط، دون التأثير على الفترة الأخرى.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="gap-2 sm:justify-start">
                  <AlertDialogAction onClick={onResetSession}>تأكيد إعادة الضبط</AlertDialogAction>
                  <AlertDialogCancel>إلغاء</AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </div>
  );
}
