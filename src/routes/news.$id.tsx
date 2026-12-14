import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  ImageOff,
  Share2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SmartImage } from "@/components/common/SmartImage";
import { formatArabicDate } from "@/lib/format";
import { isExternal } from "@/lib/storage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { NewsItem } from "@/components/news/NewsCard";

type NewsDetailItem = NewsItem & { content: string | null };

type NewsLoaderData = {
  news: NewsDetailItem | null;
  ogImage: string | null;
  pageUrl: string | null;
};

const NEWS_DETAIL_SELECT =
  "id, title, description, content, image_url, external_url, category, is_published, published_at";

const OG_SIGNED_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days so social crawlers can fetch reliably

async function fetchNewsDetailById(id: string): Promise<NewsDetailItem | null> {
  const { data, error } = await supabase
    .from("news")
    .select(NEWS_DETAIL_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as NewsDetailItem | null) ?? null;
}

async function resolveOgImageUrl(
  imageUrl: string | null | undefined,
  origin: string | null,
): Promise<string | null> {
  if (imageUrl) {
    if (isExternal(imageUrl)) return imageUrl;
    try {
      const { data } = await supabase.storage
        .from("news-images")
        .createSignedUrl(imageUrl, OG_SIGNED_TTL_SECONDS);
      if (data?.signedUrl) return data.signedUrl;
    } catch {
      /* fall through to site fallback */
    }
  }
  return origin ? `${origin}/favicon.png` : null;
}

const loadNewsDetailServer = createServerFn({ method: "GET" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }): Promise<NewsLoaderData> => {
    let origin: string | null = null;
    try {
      const { getRequestUrl } = await import("@tanstack/react-start/server");
      origin = getRequestUrl().origin;
    } catch {
      origin = null;
    }

    const pageUrl = origin ? `${origin}/news/${encodeURIComponent(id)}` : null;

    try {
      const news = await fetchNewsDetailById(id);
      const ogImage = await resolveOgImageUrl(news?.image_url, origin);
      return { news, ogImage, pageUrl };
    } catch {
      return {
        news: null,
        ogImage: origin ? `${origin}/favicon.png` : null,
        pageUrl,
      };
    }
  });

function cleanMetaText(value: string | null | undefined, fallback: string): string {
  const cleaned = (value ?? "").replace(/\s+/g, " ").trim();
  return cleaned || fallback;
}

export const Route = createFileRoute("/news/$id")({
  loader: async ({ params }): Promise<NewsLoaderData> => {
    if (typeof window === "undefined") {
      return await loadNewsDetailServer({ data: params.id });
    }

    const origin = window.location.origin;
    const pageUrl = `${origin}/news/${encodeURIComponent(params.id)}`;
    try {
      const news = await fetchNewsDetailById(params.id);
      const ogImage = await resolveOgImageUrl(news?.image_url, origin);
      return { news, ogImage, pageUrl };
    } catch {
      return { news: null, ogImage: `${origin}/favicon.png`, pageUrl };
    }
  },
  head: ({ loaderData }) => {
    const news = loaderData?.news;
    const title = news
      ? cleanMetaText(news.title, "تفاصيل الخبر — NEWS x UniCourses HTI")
      : "تفاصيل الخبر — NEWS x UniCourses HTI";
    const fullTitle = news ? `${title} — NEWS x UniCourses HTI` : title;
    const description = news
      ? cleanMetaText(
          news.description,
          cleanMetaText(news.content, "تفاصيل الخبر من مجتمع طلاب HTI."),
        )
      : "تفاصيل الخبر أو الفعالية من مجتمع طلاب HTI.";
    const ogImage = loaderData?.ogImage;
    const pageUrl = loaderData?.pageUrl;

    return {
      meta: [
        { title: fullTitle },
        { name: "description", content: description },
        { property: "og:site_name", content: "NEWS x UniCourses HTI" },
        { property: "og:locale", content: "ar_EG" },
        { property: "og:type", content: "article" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        ...(pageUrl ? [{ property: "og:url", content: pageUrl }] : []),
        ...(ogImage
          ? [
              { property: "og:image", content: ogImage },
              { property: "og:image:alt", content: title },
            ]
          : []),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        ...(ogImage ? [{ name: "twitter:image", content: ogImage }] : []),
      ],
    };
  },
  component: NewsDetail,
});

function NewsDetail() {
  const { id } = Route.useParams();
  const loaderData = Route.useLoaderData();
  const [copied, setCopied] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["news", id],
    queryFn: () => fetchNewsDetailById(id),
    initialData: loaderData?.news ?? undefined,
    staleTime: 10 * 60 * 1000,
  });

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/news/${id}`
      : (loaderData?.pageUrl ?? "");

  async function handleCopyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("تم نسخ رابط الخبر");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("تعذّر نسخ الرابط، انسخه من شريط العنوان.");
    }
  }

  function handleWhatsAppShare() {
    if (!shareUrl || !data) return;
    const text = `${data.title}\n${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  if (isLoading) {
    return (
      <div className="container-page max-w-3xl space-y-4 py-12">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="aspect-video w-full rounded-2xl" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="container-page max-w-3xl py-24 text-center">
        <span className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-secondary text-primary">
          <ImageOff className="size-7" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-foreground">الخبر غير متاح</h1>
        <p className="mt-3 text-muted-foreground">ربما تم حذفه أو لم يُنشر بعد.</p>
        <Link
          to="/news"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          <ArrowRight className="size-4" /> كل الأخبار
        </Link>
      </div>
    );
  }

  return (
    <article className="container-page max-w-3xl py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/news"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-soft"
        >
          <ArrowRight className="size-4" /> رجوع للأخبار
        </Link>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleWhatsAppShare}
            className="gap-1.5 rounded-full text-xs"
          >
            <Share2 className="size-3.5" />
            مشاركة على واتساب
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleCopyLink()}
            className="gap-1.5 rounded-full text-xs"
          >
            {copied ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
            {copied ? "تم النسخ" : "نسخ الرابط"}
          </Button>
        </div>
      </div>

      <Badge className="mb-3 bg-primary text-primary-foreground">{data.category}</Badge>
      <h1 className="text-3xl font-extrabold leading-snug text-foreground sm:text-4xl">
        {data.title}
      </h1>
      <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
        <CalendarDays className="size-4" />
        {formatArabicDate(data.published_at)}
      </p>

      {data.image_url && (
        <div className="relative mt-8 overflow-hidden rounded-2xl border border-border shadow-[var(--shadow-soft)]">
          <SmartImage
            bucket="news-images"
            path={data.image_url}
            alt={data.title}
            eager
            className="w-full object-cover"
          />
        </div>
      )}

      <p className="mt-8 text-lg font-semibold leading-loose text-foreground/90">
        {data.description}
      </p>

      {data.content && (
        <div className="mt-6 whitespace-pre-line border-t border-border pt-6 text-base leading-loose text-foreground/80">
          {data.content}
        </div>
      )}

      {data.external_url && (
        <a
          href={data.external_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-soft"
        >
          فتح الرابط <ExternalLink className="size-4" />
        </a>
      )}
    </article>
  );
}
