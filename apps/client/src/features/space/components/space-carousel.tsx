import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import {
  prefetchSpacesPage,
  useGetSpacesQuery,
} from "@/features/space/queries/space-query.ts";
import { useFavoriteIds } from "@/features/favorite/queries/favorite-query";
import { SpaceTile, spaceTileGridClass } from "./space-tile";

const MAX = 6;

/** "Your spaces" section on Home. */
export default function SpaceCarousel() {
  const { t } = useTranslation();
  const { data, isPending } = useGetSpacesQuery({ limit: 20 });
  const favoriteIds = useFavoriteIds("space");
  const spaces = data?.items ?? [];

  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="m-0 text-[13px] font-semibold text-muted-foreground">
          {t("Your spaces")}
        </h2>
        <Link
          to="/spaces"
          onMouseEnter={prefetchSpacesPage}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[12.5px] font-medium text-faint no-underline transition-colors hover:bg-hover hover:text-foreground"
        >
          {t("All spaces")}
          <ArrowRight size={13} />
        </Link>
      </div>

      <div className={spaceTileGridClass}>
        {isPending
          ? Array.from({ length: 3 }, (_, i) => (
              <div
                key={i}
                className="h-[60px] animate-pulse rounded-xl border border-subtle bg-hover"
              />
            ))
          : spaces
              .slice(0, MAX)
              .map((space) => (
                <SpaceTile
                  key={space.id}
                  space={space}
                  favorited={favoriteIds.has(space.id)}
                />
              ))}
      </div>
    </section>
  );
}
