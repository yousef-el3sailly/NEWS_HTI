import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useStorageUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";

const SIZE_CLASSES = {
  sm: "size-8",
  md: "size-10",
  lg: "size-14 sm:size-16",
  xl: "size-20",
} as const;

const FALLBACK_TEXT = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-xl",
  xl: "text-2xl font-extrabold",
} as const;

export type UserAvatarProps = {
  /** Storage path in `avatars` bucket or external image URL. */
  src?: string | null | undefined;
  /** Display name or email used to derive the fallback initial. */
  name?: string | null | undefined;
  alt?: string | undefined;
  size?: keyof typeof SIZE_CLASSES | undefined;
  className?: string | undefined;
  fallbackClassName?: string | undefined;
};

/**
 * Shared circular avatar with fixed 1:1 proportions, top-center framing,
 * and automatic Supabase Storage URL resolution.
 */
export function UserAvatar({
  src,
  name,
  alt,
  size = "md",
  className,
  fallbackClassName,
}: UserAvatarProps) {
  const resolvedUrl = useStorageUrl("avatars", src);
  const initial = (name || "؟").trim().charAt(0) || "؟";

  return (
    <Avatar
      className={cn(
        SIZE_CLASSES[size],
        "aspect-square shrink-0 overflow-hidden rounded-full border border-border",
        className,
      )}
    >
      {resolvedUrl && (
        <AvatarImage
          src={resolvedUrl}
          alt={alt ?? (name ? `صورة ${name}` : "الصورة الشخصية")}
          className="h-full w-full object-cover object-top"
        />
      )}
      <AvatarFallback
        className={cn(
          "bg-secondary font-bold text-primary",
          FALLBACK_TEXT[size],
          fallbackClassName,
        )}
      >
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}
