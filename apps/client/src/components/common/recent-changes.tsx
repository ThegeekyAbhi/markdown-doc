import { Text } from "@mantine/core";
import { useAtomValue } from "jotai";
import { CustomAvatar } from "@/components/ui/custom-avatar.tsx";
import PageListSkeleton from "@/components/ui/page-list-skeleton.tsx";
import { buildPageUrl, getPageTitle } from "@/features/page/page.utils.ts";
import { formattedDate, timeAgo } from "@/lib/time.ts";
import {
  PageList,
  PageListLoadMore,
  PageListRow,
} from "@/components/common/page-list";
import { useRecentChangesQuery } from "@/features/page/queries/page-query.ts";
import { usePagePrefetch } from "@/features/page/hooks/use-page-prefetch";
import { PageListIcon } from "@/components/common/page-list-icon";
import { IconFiles } from "@tabler/icons-react";
import { EmptyState } from "@/components/ui/empty-state.tsx";
import { useTranslation } from "react-i18next";
import { userAtom } from "@/features/user/atoms/current-user-atom";

interface Props {
  spaceId?: string;
}

export default function RecentChanges({ spaceId }: Props) {
  const { t } = useTranslation();
  const currentUser = useAtomValue(userAtom);
  const { data, isLoading, isError, hasNextPage, fetchNextPage, isFetchingNextPage } = useRecentChangesQuery(spaceId);
  const { prefetch: prefetchPage, cancel: cancelPagePrefetch } =
    usePagePrefetch();
  const pages = data?.pages.flatMap((p) => p.items) ?? [];

  if (isLoading) {
    return <PageListSkeleton />;
  }

  if (isError) {
    return <Text>{t("Failed to fetch recent pages")}</Text>;
  }

  return pages.length > 0 ? (
    <>
      <PageList>
        {pages.map((page) => {
          const editor = page.lastUpdatedBy;
          return (
            <PageListRow
              key={page.id}
              to={buildPageUrl(page?.space.slug, page.slugId, page.title)}
              onMouseEnter={() => prefetchPage(page.id)}
              onMouseLeave={cancelPagePrefetch}
              icon={<PageListIcon icon={page.icon} isBase={page.isBase} />}
              title={getPageTitle(page.title, page.isBase, t)}
              space={spaceId ? null : page.space}
              metaTitle={formattedDate(page.updatedAt)}
              meta={
                <>
                  {editor && (
                    <>
                      <CustomAvatar
                        name={editor.name}
                        avatarUrl={editor.avatarUrl}
                        size={18}
                        radius="xl"
                        aria-hidden="true"
                      />
                      <span className="hidden max-w-[120px] truncate text-muted-foreground md:inline">
                        {editor.id === currentUser?.id ? t("You") : editor.name}
                      </span>
                      <span aria-hidden>·</span>
                    </>
                  )}
                  <span>{timeAgo(page.updatedAt)}</span>
                </>
              }
            />
          );
        })}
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
