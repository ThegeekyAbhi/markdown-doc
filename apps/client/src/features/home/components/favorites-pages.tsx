import { Text } from "@mantine/core";
import PageListSkeleton from "@/components/ui/page-list-skeleton";
import { buildPageUrl, getPageTitle } from "@/features/page/page.utils";
import { formattedDate, timeAgo } from "@/lib/time";
import {
  PageList,
  PageListLoadMore,
  PageListRow,
} from "@/components/common/page-list";
import { useFavoritesQuery } from "@/features/favorite/queries/favorite-query";
import { usePagePrefetch } from "@/features/page/hooks/use-page-prefetch";
import { PageListIcon } from "@/components/common/page-list-icon";
import { IconStar } from "@tabler/icons-react";
import { EmptyState } from "@/components/ui/empty-state";
import { useTranslation } from "react-i18next";

interface Props {
  spaceId?: string;
}

export default function FavoritesPages({ spaceId }: Props) {
  const { t } = useTranslation();
  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useFavoritesQuery("page", spaceId);
  const { prefetch: prefetchPage, cancel: cancelPagePrefetch } =
    usePagePrefetch();

  const favorites = data?.pages.flatMap((p) => p.items) ?? [];

  if (isLoading) {
    return <PageListSkeleton />;
  }

  if (isError) {
    return <Text>{t("Failed to fetch starred pages")}</Text>;
  }

  return favorites.length > 0 ? (
    <>
      <PageList>
        {favorites.map((fav) =>
          fav.page ? (
            <PageListRow
              key={fav.id}
              to={buildPageUrl(fav.space?.slug, fav.page.slugId, fav.page.title)}
              onMouseEnter={() => prefetchPage(fav.page.id)}
              onMouseLeave={cancelPagePrefetch}
              icon={<PageListIcon icon={fav.page.icon} isBase={fav.page.isBase} />}
              title={getPageTitle(fav.page.title, fav.page.isBase, t)}
              space={spaceId ? null : fav.space}
              metaTitle={formattedDate(new Date(fav.createdAt))}
              meta={timeAgo(new Date(fav.createdAt))}
            />
          ) : null,
        )}
      </PageList>
      {hasNextPage && (
        <PageListLoadMore
          onClick={() => fetchNextPage()}
          loading={isFetchingNextPage}
        />
      )}
    </>
  ) : (
    <EmptyState
      icon={IconStar}
      title={t("No favorites yet")}
      description={t("Pages you star will show up here.")}
    />
  );
}
