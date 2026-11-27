import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import { useFavoritesQuery } from "@/features/favorite/queries/favorite-query";
import { SpaceTile, spaceTileGridClass } from "../space-tile";

const INITIAL_COUNT = 8;

export default function FavoriteSpacesGrid() {
  const { t } = useTranslation();
  const { data } = useFavoritesQuery("space");
  const [expanded, setExpanded] = useState(false);

  const allSpaces = (data?.pages.flatMap((p) => p.items) ?? [])
    .filter((fav) => fav.space)
    .sort((a, b) => a.space!.name.localeCompare(b.space!.name));

  if (allSpaces.length === 0) return null;

  const visibleSpaces = expanded
    ? allSpaces
    : allSpaces.slice(0, INITIAL_COUNT);

  return (
    <section className="mb-8">
      <h2 className="mt-0 mb-2.5 text-[13px] font-semibold text-muted-foreground">
        {t("Favorite spaces")}
      </h2>
      <div className={spaceTileGridClass}>
        {visibleSpaces.map((fav) => (
          <SpaceTile key={fav.id} space={fav.space!} favorited />
        ))}
      </div>
      {!expanded && allSpaces.length > INITIAL_COUNT && (
        <div className="mt-2 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-2 py-1 text-[12.5px] font-medium text-faint hover:bg-hover hover:text-foreground"
          >
            {t("Show more")}
            <ChevronDown size={13} />
          </button>
        </div>
      )}
    </section>
  );
}
