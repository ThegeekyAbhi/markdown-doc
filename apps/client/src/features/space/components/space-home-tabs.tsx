import { Clock, Star, UserRound } from "lucide-react";
import { PageListTabs } from "@/components/common/page-list";
import RecentChanges from "@/components/common/recent-changes";
import FavoritesPages from "@/features/home/components/favorites-pages";
import CreatedByMe from "@/features/home/components/created-by-me";
import { useParams } from "react-router-dom";
import { useGetSpaceBySlugQuery } from "@/features/space/queries/space-query";
import { useTranslation } from "react-i18next";
import { useAtom } from "jotai";
import { homeTabAtom } from "@/features/home/atoms/home-tab-atom";
import {
  prefetchCreatedBy,
  prefetchRecentChanges,
} from "@/features/page/queries/page-query";
import { prefetchFavorites } from "@/features/favorite/queries/favorite-query";

export default function SpaceHomeTabs() {
  const { t } = useTranslation();
  const { spaceSlug } = useParams();
  const { data: space } = useGetSpaceBySlugQuery(spaceSlug);
  const [activeTab, setActiveTab] = useAtom(homeTabAtom);

  return (
    <div className="flex flex-col gap-4">
      <PageListTabs
        value={activeTab}
        onChange={setActiveTab}
        tabs={[
          {
            value: "recent",
            label: t("Recently updated"),
            icon: <Clock />,
            onMouseEnter: () => space?.id && prefetchRecentChanges(space.id),
          },
          {
            value: "favorites",
            label: t("Favorites"),
            icon: <Star />,
            onMouseEnter: () => space?.id && prefetchFavorites("page", space.id),
          },
          {
            value: "created",
            label: t("Created by me"),
            icon: <UserRound />,
            onMouseEnter: () => space?.id && prefetchCreatedBy({ spaceId: space.id }),
          },
        ]}
      />
      <div role="tabpanel">
        {activeTab === "favorites" ? (
          space?.id && <FavoritesPages spaceId={space.id} />
        ) : activeTab === "created" ? (
          space?.id && <CreatedByMe spaceId={space.id} />
        ) : (
          space?.id && <RecentChanges spaceId={space.id} />
        )}
      </div>
    </div>
  );
}
