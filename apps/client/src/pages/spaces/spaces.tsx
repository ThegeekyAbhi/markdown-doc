import { useState } from "react";
import { Container, Box } from "@mantine/core";
import { useTranslation } from "react-i18next";
import {
  SPACES_PAGE_SIZE,
  useGetSpacesQuery,
  useHasArchivedSpaces,
} from "@/features/space/queries/space-query";
import CreateSpaceModal from "@/features/space/components/create-space-modal";
import { AllSpacesList } from "@/features/space/components/spaces-page";
import FavoriteSpacesGrid from "@/features/space/components/spaces-page/favorite-spaces-grid";
import { usePaginateAndSearch } from "@/hooks/use-paginate-and-search";
import useUserRole from "@/hooks/use-user-role";
import { DocumentTitle } from "@/components/ui/document-title.tsx";
import { SpaceListStatus } from "@/features/space/types/space.types";

export default function Spaces() {
  const { t } = useTranslation();
  const { isAdmin } = useUserRole();
  const { search, cursor, goNext, goPrev, handleSearch, resetPagination } =
    usePaginateAndSearch();
  const [status, setStatus] = useState<SpaceListStatus>("active");

  const { data, isPlaceholderData } = useGetSpacesQuery({
    cursor,
    limit: SPACES_PAGE_SIZE,
    query: search,
    status,
  });

  const handleStatusChange = (value: SpaceListStatus) => {
    setStatus(value);
    resetPagination();
  };

  const activeListEmpty =
    status === "active" &&
    !search &&
    !isPlaceholderData &&
    data?.items.length === 0;
  const hasArchivedSpaces = useHasArchivedSpaces(activeListEmpty);
  const noActiveSpaces = activeListEmpty && hasArchivedSpaces;

  return (
    <>
      <DocumentTitle title={t("Spaces")} />

      <Container size={"820"} pt={40} pb={80}>
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h1 className="m-0 text-[24px] leading-8 font-semibold tracking-[-0.01em] text-foreground">
              {t("Spaces")}
            </h1>
            <p className="mt-1 mb-0 text-[13px] text-faint">
              {t("Teams, projects and topics — each with its own pages and members.")}
            </p>
          </div>
          {isAdmin && <CreateSpaceModal />}
        </div>

        <FavoriteSpacesGrid />

        <Box>
          <AllSpacesList
            spaces={data?.items || []}
            status={status}
            onStatusChange={handleStatusChange}
            emptyText={
              noActiveSpaces
                ? t("No active spaces. Archived spaces are under Archived.")
                : undefined
            }
            onSearch={handleSearch}
            hasPrevPage={data?.meta?.hasPrevPage}
            hasNextPage={data?.meta?.hasNextPage}
            onNext={() => goNext(data?.meta?.nextCursor)}
            onPrev={goPrev}
          />
        </Box>
      </Container>
    </>
  );
}
