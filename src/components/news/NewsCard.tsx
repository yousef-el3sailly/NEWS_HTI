import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowLeft, CalendarDays, Check, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/common/SmartImage";
import { formatArabicDate } from "@/lib/format";

export type NewsItem = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  external_url: string | null;
  category: string;
  is_published: boolean;
  published_at: string;
};

export function NewsCard({ item }: { item: NewsItem }) {
  const [copied, setCopied] = useState(false);

  async function handleCopyShareLink() {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/news/${item.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("تم نسخ رابط الخبر للمشاركة");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("تعذّر نسخ الرابط");
    }
  }

  return (
    <article className="surface-card group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lifted)]">
      <Link
        to="/news/$id"
        params={{ id: item.id }}
        className="relative block aspect-[16/10] overflow-hidden bg-secondary"
      >
        <SmartImage
          bucket="news-images"
          path={item.image_url}
          alt={item.title}
          variant="thumb"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <Badge className="absolute top-3 start-3 bg-primary text-primary-foreground">
          {item.category}
        </Badge>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <Link to="/news/$id" params={{ id: item.id }} className="hover:text-primary">
          <h3 className="line-clamp-2 text-lg font-bold text-foreground transition-colors group-hover:text-primary">
            {item.title}
          </h3>
        </Link>
        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>
        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" />
            {formatArabicDate(item.published_at)}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleCopyShareLink()}
              aria-label={`نسخ رابط ${item.title}`}
              title="نسخ رابط الخبر للمشاركة"
              className="inline-flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:bg-secondary hover:text-primary"
            >
              {copied ? (
                <Check className="size-3.5 text-primary" />
              ) : (
                <Share2 className="size-3.5" />
              )}
            </button>
            <Link
              to="/news/$id"
              params={{ id: item.id }}
              className="inline-flex items-center gap-1 text-sm font-bold text-primary transition-colors hover:text-primary-soft"
            >
              اقرأ المزيد <ArrowLeft className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
