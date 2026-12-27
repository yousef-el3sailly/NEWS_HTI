import { ArrowLeft, ArrowRight, CheckCircle2, Copy, Share2 } from "lucide-react";
import { ADHKAR_ITEMS, getAdhkarText, type AdhkarPeriod } from "@/data/adhkar";
import type { AdhkarFontSize, AdhkarPeriodProgress } from "@/lib/adhkar-storage";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ADHKAR_FONT_SIZE_CLASSES, copyAdhkarText, shareAdhkarText } from "./adhkar-share";
import { AdhkarCounter } from "./AdhkarCounter";

type AdhkarFocusModeProps = {
  period: AdhkarPeriod;
  session: AdhkarPeriodProgress;
  fontSize: AdhkarFontSize;
  onChangeIndex: (index: number) => void;
  onIncrement: (itemId: string) => void;
  onResetItem: (itemId: string) => void;
  onShowCompletion?: () => void;
  allCompleted: boolean;
};

export function AdhkarFocusMode({
  period,
  session,
  fontSize,
  onChangeIndex,
  onIncrement,
  onResetItem,
  onShowCompletion,
  allCompleted,
}: AdhkarFocusModeProps) {
  const index = Math.max(0, Math.min(ADHKAR_ITEMS.length - 1, session.currentIndex));
  const item = ADHKAR_ITEMS[index]!;
  const text = getAdhkarText(item, period);
  const currentCount = session.counts[item.id] ?? 0;
  const completedSet = new Set(session.completedIds);
  const isCompleted = completedSet.has(item.id);
  const isFirst = index === 0;
  const isLast = index === ADHKAR_ITEMS.length - 1;

  return (
    <div className="space-y-4">
      <article className="surface-card overflow-hidden border-border p-5 sm:p-8">
        {/* Card Top Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
              {index + 1} من {ADHKAR_ITEMS.length}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-bold text-success">
                <CheckCircle2 className="size-3.5" />
                مكتمل
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void copyAdhkarText(item.title, text)}
              aria-label={`نسخ ${item.title}`}
              title="نسخ الذكر"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Copy className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => void shareAdhkarText(item.title, text)}
              aria-label={`مشاركة ${item.title}`}
              title="مشاركة الذكر"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Share2 className="size-4" />
            </button>
          </div>
        </div>

        {/* Title & Arabic Text */}
        <div className="py-6 sm:py-8">
          <h2 className="text-lg font-extrabold text-primary sm:text-xl">{item.title}</h2>
          <p
            className={cn(
              "mt-4 whitespace-pre-line font-medium text-foreground",
              ADHKAR_FONT_SIZE_CLASSES[fontSize],
            )}
          >
            {text}
          </p>
        </div>

        {/* Counter / Read Confirmation */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-5 sm:flex-row">
          <AdhkarCounter
            repeatCount={item.repeatCount}
            currentCount={currentCount}
            completed={isCompleted}
            onIncrement={() => onIncrement(item.id)}
            onReset={() => onResetItem(item.id)}
          />

          {allCompleted && onShowCompletion && (
            <Button
              type="button"
              variant="outline"
              onClick={onShowCompletion}
              className="min-h-11 w-full rounded-xl border-success/40 text-success hover:bg-success/10 sm:w-auto"
            >
              عرض شاشة الإتمام 🤍
            </Button>
          )}
        </div>
      </article>

      {/* Previous / Next Navigation */}
      <nav aria-label="التنقل بين الأذكار" className="flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={isFirst}
          onClick={() => onChangeIndex(index - 1)}
          className="min-h-12 flex-1 gap-2 rounded-xl text-sm font-bold sm:flex-none sm:px-6"
        >
          <ArrowRight className="size-4" />
          السابق
        </Button>

        <div className="hidden items-center gap-1.5 sm:flex" aria-hidden>
          {ADHKAR_ITEMS.map((entry, idx) => {
            const done = completedSet.has(entry.id);
            const active = idx === index;
            return (
              <button
                key={entry.id}
                type="button"
                tabIndex={-1}
                onClick={() => onChangeIndex(idx)}
                className={cn(
                  "h-2.5 rounded-full transition-all",
                  active ? "w-6 bg-primary" : done ? "w-2.5 bg-success" : "w-2.5 bg-border",
                )}
              />
            );
          })}
        </div>

        <Button
          type="button"
          variant={isLast ? "outline" : "default"}
          disabled={isLast}
          onClick={() => onChangeIndex(index + 1)}
          className="min-h-12 flex-1 gap-2 rounded-xl text-sm font-bold sm:flex-none sm:px-6"
        >
          التالي
          <ArrowLeft className="size-4" />
        </Button>
      </nav>
    </div>
  );
}
