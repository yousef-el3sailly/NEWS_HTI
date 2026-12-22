import { BookOpen, CheckCircle2, Copy, Share2 } from "lucide-react";
import { getAdhkarText, type AdhkarItem, type AdhkarPeriod } from "@/data/adhkar";
import type { AdhkarFontSize } from "@/lib/adhkar-storage";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ADHKAR_FONT_SIZE_CLASSES, copyAdhkarText, shareAdhkarText } from "./adhkar-share";
import { AdhkarCounter } from "./AdhkarCounter";

type AdhkarCardProps = {
  item: AdhkarItem;
  index: number;
  period: AdhkarPeriod;
  fontSize: AdhkarFontSize;
  currentCount: number;
  completed: boolean;
  onIncrement: () => void;
  onReset: () => void;
  onOpenFocus: () => void;
};

export function AdhkarCard({
  item,
  index,
  period,
  fontSize,
  currentCount,
  completed,
  onIncrement,
  onReset,
  onOpenFocus,
}: AdhkarCardProps) {
  const text = getAdhkarText(item, period);

  return (
    <article
      className={cn(
        "surface-card p-5 transition-colors sm:p-6",
        completed && "border-success/40 bg-card",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-extrabold text-primary">
            {index + 1}
          </span>
          <h2 className="text-base font-extrabold text-foreground sm:text-lg">{item.title}</h2>
          {item.repeatCount !== null && (
            <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
              {item.repeatCount} مرات
            </span>
          )}
          {completed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-bold text-success">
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
            className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Copy className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => void shareAdhkarText(item.title, text)}
            aria-label={`مشاركة ${item.title}`}
            title="مشاركة الذكر"
            className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Share2 className="size-4" />
          </button>
        </div>
      </div>

      <p
        className={cn(
          "mt-4 whitespace-pre-line font-medium text-foreground",
          ADHKAR_FONT_SIZE_CLASSES[fontSize],
        )}
      >
        {text}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <AdhkarCounter
          repeatCount={item.repeatCount}
          currentCount={currentCount}
          completed={completed}
          onIncrement={onIncrement}
          onReset={onReset}
          compact
        />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onOpenFocus}
          className="min-h-10 gap-1.5 rounded-xl text-xs font-bold text-primary hover:bg-secondary"
        >
          <BookOpen className="size-3.5" />
          فتح في وضع التركيز
        </Button>
      </div>
    </article>
  );
}
