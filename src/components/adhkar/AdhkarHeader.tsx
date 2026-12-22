import { Moon, Sun } from "lucide-react";
import type { AdhkarPeriod } from "@/data/adhkar";

export function AdhkarHeader({ period }: { period: AdhkarPeriod }) {
  const Icon = period === "morning" ? Sun : Moon;

  return (
    <header className="mb-6 text-center sm:text-start">
      <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
        أذكار الصباح والمساء
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        لحظات هادئة لذكر الله في بداية يومك ونهايته، مع عدّاد تفاعلي وحفظ تلقائي لتقدّمك اليومي.
      </p>
    </header>
  );
}
