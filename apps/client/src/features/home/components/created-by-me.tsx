import { Text } from "@mantine/core";
import PageListSkeleton from "@/components/ui/page-list-skeleton";
import { buildPageUrl, getPageTitle } from "@/features/page/page.utils";
import { formattedDate, timeAgo } from "@/lib/time";
import {
  PageList,
  PageListLoadMore,
  PageListRow,
} from "@/components/common/page-list";
import { useCreatedByQuery } from "@/features/page/queries/page-query";
import { usePagePrefetch } from "@/features/page/hooks/use-page-prefetch";
import { PageListIcon } from "@/components/common/page-list-icon";
import { IconFiles } from "@tabler/icons-react";
import { EmptyState } from "@/components/ui/empty-state";
import { useTranslation } from "react-i18next";

type Props = {
  spaceId?: string;
};

export default function CreatedByMe({ spaceId }: Props) {
  const { t } = useTranslation();
  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useCreatedByQuery({ spaceId });
  const { prefetch: prefetchPage, cancel: cancelPagePrefetch } =
    usePagePrefetch();

  const pages = data?.pages.flatMap((p) => p.items) ?? [];

  if (isLoading) {
    return <PageListSkeleton />;
  }

  if (isError) {
    return <Text>{t("Failed to fetch pages")}</Text>;
  }

  return pages.length > 0 ? (
    <>
      <PageList>
        {pages.map((page) => (
          <PageListRow
            key={page.id}
            to={buildPageUrl(page?.space.slug, page.slugId, page.title)}
            onMouseEnter={() => prefetchPage(page.id)}
            onMouseLeave={cancelPagePrefetch}
            icon={<PageListIcon icon={page.icon} isBase={page.isBase} />}
            title={getPageTitle(page.title, page.isBase, t)}
            space={spaceId ? null : page.space}
            metaTitle={formattedDate(page.createdAt)}
            meta={timeAgo(page.createdAt)}
          />
        ))}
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
      icon={IconFiles}
      title={t("No pages yet")}
      description={t("Pages you create will show up here.")}
    />
  );
}
