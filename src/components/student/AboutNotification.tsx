import { Link } from "@tanstack/react-router";
import { ArrowLeft, Users } from "lucide-react";

type AboutNotificationProps = {
  onNavigate?: () => void;
};

export function AboutNotification({ onNavigate }: AboutNotificationProps) {
  return (
    <div className="border-b border-border p-3">
      <Link
        to="/about"
        onClick={() => onNavigate?.()}
        className="relative block overflow-hidden rounded-xl border border-primary/25 bg-primary/5 p-3 transition-colors hover:bg-primary/10"
      >
        <div className="relative flex items-start gap-2.5">
          <span
            aria-hidden
            className="relative mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary"
          >
            <Users className="relative size-4" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-foreground">اتعرفت علينا؟</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              شوف مين ورا NEWS × UniCourses وإزاي بدأت الحكاية.
            </p>
            <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-primary">
              اعرفنا
              <ArrowLeft className="size-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
