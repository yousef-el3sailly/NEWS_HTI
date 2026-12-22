import { BookOpen, CheckCircle2, Moon, Sun } from "lucide-react";
import { ADHKAR_PERIOD_META, type AdhkarPeriod } from "@/data/adhkar";
import { Button } from "@/components/ui/button";

type AdhkarCompletionProps = {
  period: AdhkarPeriod;
  onReviewList: () => void;
  onSwitchPeriod: (nextPeriod: AdhkarPeriod) => void;
};

export function AdhkarCompletion({ period, onReviewList, onSwitchPeriod }: AdhkarCompletionProps) {
  const otherPeriod: AdhkarPeriod = period === "morning" ? "evening" : "morning";
  const OtherIcon = otherPeriod === "morning" ? Sun : Moon;

  return (
    <section
      aria-label="إتمام الأذكار"
      className="surface-card animate-fade-up border-success/30 px-6 py-10 text-center sm:px-10 sm:py-12"
    >
      <span className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-success/15 text-success">
        <CheckCircle2 className="size-8" />
      </span>

      <h2 className="mt-5 text-2xl font-extrabold text-foreground sm:text-3xl">
        تقبّل الله منك 🤍
      </h2>

      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
        أتممت وردك، نسأل الله أن يجعل ألسنتنا عامرة بذكره.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onReviewList}
          className="min-h-11 gap-2 rounded-xl px-5"
        >
          <BookOpen className="size-4" />
          مراجعة الأذكار
        </Button>

        <Button
          type="button"
          onClick={() => onSwitchPeriod(otherPeriod)}
          className="min-h-11 gap-2 rounded-xl px-5"
        >
          <OtherIcon className="size-4" />
          الانتقال إلى {ADHKAR_PERIOD_META[otherPeriod].label}
        </Button>
      </div>
    </section>
  );
}
