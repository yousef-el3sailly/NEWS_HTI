import { createFileRoute } from "@tanstack/react-router";
import { UniCoursesShowcase } from "@/components/unicourses/UniCoursesShowcase";

export const Route = createFileRoute("/unicourses")({
  head: () => ({
    meta: [
      { title: "UniCourses — الخطة الدراسية ومصادر HTI" },
      {
        name: "description",
        content: "بوابة UniCourses: الخطة الدراسية بالعربي والإنجليزي، الفلوchart، واللائحة.",
      },
      { property: "og:title", content: "UniCourses — الخطة الدراسية ومصادر HTI" },
      {
        property: "og:description",
        content: "كل مصادر المواد والخطة الدراسية واللائحة في مكان واحد.",
      },
    ],
  }),
  component: UniCoursesPage,
});

function UniCoursesPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <UniCoursesShowcase asHeading="h1" />
    </div>
  );
}
