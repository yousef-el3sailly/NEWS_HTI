import { toast } from "sonner";
import type { AdhkarFontSize } from "@/lib/adhkar-storage";

export const ADHKAR_FONT_SIZE_ORDER: AdhkarFontSize[] = ["sm", "md", "lg", "xl"];

export const ADHKAR_FONT_SIZE_CLASSES: Record<AdhkarFontSize, string> = {
  sm: "text-base leading-[2] sm:text-lg",
  md: "text-lg leading-[2.05] sm:text-xl",
  lg: "text-xl leading-[2.1] sm:text-2xl",
  xl: "text-2xl leading-[2.15] sm:text-[1.7rem]",
};

export async function copyAdhkarText(title: string, text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard) {
    toast.error("النسخ غير مدعوم في هذا المتصفح.");
    return false;
  }
  try {
    await navigator.clipboard.writeText(`${title}\n\n${text}`);
    toast.success("تم نسخ الذكر");
    return true;
  } catch {
    toast.error("تعذّر نسخ النص.");
    return false;
  }
}

export async function shareAdhkarText(title: string, text: string): Promise<void> {
  const payload = `${title}\n\n${text}\n\n— أذكار الصباح والمساء | NEWS × UniCourses HTI`;
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({
        title,
        text: payload,
      });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      /* fall back to clipboard below */
    }
  }
  await copyAdhkarText(title, text);
}
