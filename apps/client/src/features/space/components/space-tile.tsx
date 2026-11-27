import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CustomAvatar } from "@/components/ui/custom-avatar.tsx";
import { AvatarIconType } from "@/features/attachments/types/attachment.types.ts";
import StarButton from "@/features/favorite/components/star-button";
import { prefetchSpace } from "@/features/space/queries/space-query.ts";
import { getSpaceUrl } from "@/lib/config.ts";
import { formatMemberCount } from "@/lib";

interface SpaceTileProps {
  space: {
    id: string;
    slug: string;
    name: string;
    logo?: string;
    memberCount?: number;
    archivedAt?: string | Date | null;
  };
  favorited?: boolean;
}

/** Compact clickable space card: icon, name, member count, star on hover. */
export function SpaceTile({ space, favorited }: SpaceTileProps) {
  const { t } = useTranslation();
  return (
    <div className="group/tile relative">
      <Link
        to={getSpaceUrl(space.slug)}
        onMouseEnter={() => prefetchSpace(space.slug, space.id)}
        className="flex h-[60px] items-center gap-3 rounded-xl border border-subtle bg-canvas px-3 text-inherit no-underline shadow-xs transition-[border-color,box-shadow] outline-none hover:border-strong hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring/40 dark:bg-raised"
      >
        <CustomAvatar
          name={space.name}
          avatarUrl={space.logo}
          type={AvatarIconType.SPACE_ICON}
          color="initials"
          variant="filled"
          size={34}
          radius={9}
        />
        <span className="flex min-w-0 flex-1 flex-col pr-6">
          <span className="truncate text-[13.5px] leading-[18px] font-semibold text-foreground">
            {space.name}
          </span>
          <span className="truncate text-[12px] leading-4 text-faint">
            {space.archivedAt
              ? t("Archived")
              : formatMemberCount(space.memberCount ?? 0, t)}
          </span>
        </span>
      </Link>
      <div
        className="absolute top-1/2 right-2 -translate-y-1/2 opacity-0 transition-opacity group-hover/tile:opacity-100 focus-within:opacity-100 data-[on=true]:opacity-100"
        data-on={favorited || undefined}
      >
        <StarButton type="space" spaceId={space.id} name={space.name} size={15} />
      </div>
    </div>
  );
}

export const spaceTileGridClass =
  "grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-2";
