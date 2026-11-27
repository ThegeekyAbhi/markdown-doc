import { Clock, Star, UserRound } from "lucide-react";
import { PageListTabs } from "@/components/common/page-list";
import RecentChanges from "@/components/common/recent-changes";
import FavoritesPages from "./favorites-pages";
import CreatedByMe from "./created-by-me";
import { useTranslation } from "react-i18next";
import { useAtom } from "jotai";
import { homeTabAtom } from "@/features/home/atoms/home-tab-atom";
import {
  prefetchCreatedBy,
  prefetchRecentChanges,
} from "@/features/page/queries/page-query";
import { prefetchFavorites } from "@/features/favorite/queries/favorite-query";

export default function HomeTabs() {
  const { t } = useTranslation();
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
            onMouseEnter: () => prefetchRecentChanges(),
          },
          {
            value: "favorites",
            label: t("Favorites"),
            icon: <Star />,
            onMouseEnter: () => prefetchFavorites("page"),
          },
          {
            value: "created",
            label: t("Created by me"),
            icon: <UserRound />,
            onMouseEnter: () => prefetchCreatedBy(),
          },
        ]}
      />
      <div role="tabpanel">
        {activeTab === "favorites" ? (
          <FavoritesPages />
        ) : activeTab === "created" ? (
          <CreatedByMe />
        ) : (
          <RecentChanges />
        )}
      </div>
    </div>
  );
}
