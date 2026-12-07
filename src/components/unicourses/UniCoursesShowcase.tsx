import { ExternalLink, GraduationCap } from "lucide-react";
import yousefImage from "@/assets/founders/yousef.jpg";

type UniCoursesShowcaseProps = {
  /** Semantic heading level ("h1" on the dedicated /unicourses page, "h2" on the home page). */
  asHeading?: "h1" | "h2";
};

/**
 * Shared UniCourses showcase banner with founder portrait, brand gradient, and external CTA.
 */
export function UniCoursesShowcase({ asHeading = "h2" }: UniCoursesShowcaseProps) {
  const Heading = asHeading;

  return (
    <div className="unicourses-showcase relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12 lg:px-16 lg:py-20">
      <span
        aria-hidden
        className="unicourses-orb-blue pointer-events-none absolute -top-24 start-1/4 size-72 rounded-full blur-3xl"
      />
      <span
        aria-hidden
        className="unicourses-orb-purple pointer-events-none absolute -bottom-24 end-1/4 size-80 rounded-full blur-3xl"
      />

      <div className="relative mx-auto max-w-2xl">
        <div className="relative mx-auto w-fit">
          <div className="unicourses-avatar-ring rounded-full p-[3px]">
            <div className="unicourses-avatar-inner rounded-full p-[3px]">
              <img
                src={yousefImage}
                alt="يوسف العسيلي — مؤسس UniCourses"
                className="size-24 rounded-full object-cover object-top sm:size-28"
              />
            </div>
          </div>
          <div className="unicourses-logo-frame absolute -bottom-1 -end-1 flex size-10 items-center justify-center rounded-full p-1.5">
            <img
              src="/unicourses-logo.png"
              alt="شعار UniCourses"
              className="size-full object-contain"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-center">
          <span className="unicourses-badge inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold">
            <GraduationCap className="size-4" />
            <span dir="ltr">UniCourses | HTI</span>
          </span>
        </div>

        <Heading className="unicourses-heading mt-6 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
          رحلتك الأكاديمية <span className="unicourses-gradient-text">تبدأ من هنا.</span>
        </Heading>

        <p className="unicourses-copy mx-auto mt-4 max-w-xl text-base leading-loose sm:text-lg">
          بدأت UniCourses وتطورت بشكل مستقل على يد يوسف العسيلي، قبل الشراكة الحالية مع NEWS
          Community منصتك الأكاديمية لاستكشاف الخطط الدراسية والمقررات والمخططات والمصادر التعليمية
          لطلاب HTI — كل شيء في مكان واحد.
        </p>

        <div className="mt-8 flex justify-center">
          <a
            href="https://yousef-el3sailly.github.io/UniCourses/home.html"
            target="_blank"
            rel="noopener noreferrer"
            className="unicourses-cta inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-bold transition-all duration-300 hover:-translate-y-0.5 sm:text-base"
          >
            جرب UniCourses من هنا
            <ExternalLink className="size-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
