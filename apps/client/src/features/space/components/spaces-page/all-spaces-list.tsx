import { ActionIcon, Box, Menu, Tooltip } from "@mantine/core";
import { Users } from "lucide-react";
import { IconDots, IconSettings, IconEye, IconEyeOff } from "@tabler/icons-react";
import StarButton from "@/features/favorite/components/star-button";
import {
  useWatchedSpaceIds,
  useWatchSpaceMutation,
  useUnwatchSpaceMutation,
} from "@/features/space/queries/space-watcher-query";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import React, { useState } from "react";
import { useDisclosure } from "@mantine/hooks";
import { formatMemberCount } from "@/lib";
import { getSpaceUrl } from "@/lib/config";
import { prefetchSpace } from "@/features/space/queries/space-query";
import { SearchInput } from "@/components/common/search-input";
import Paginate from "@/components/common/paginate";
import SpaceSettingsModal from "@/features/space/components/settings-modal";
import SpaceStatusFilter from "@/features/space/components/space-status-filter";
import { SpaceListStatus } from "@/features/space/types/space.types";
import { CustomAvatar } from "@/components/ui/custom-avatar.tsx";
import { AvatarIconType } from "@/features/attachments/types/attachment.types.ts";

function WatchButton({ spaceId, watchedIds, size = 16 }: { spaceId: string; watchedIds: Set<string>; size?: number }) {
  const { t } = useTranslation();
  const watchMutation = useWatchSpaceMutation();
  const unwatchMutation = useUnwatchSpaceMutation();
  const isWatching = watchedIds.has(spaceId);
  const isPending = watchMutation.isPending || unwatchMutation.isPending;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (isWatching) {
      unwatchMutation.mutate(spaceId);
    } else {
      watchMutation.mutate(spaceId);
    }
  };

  const label = isWatching ? t("Stop watching space") : t("Watch space");

  return (
    <Tooltip label={label} openDelay={250} withArrow>
      <ActionIcon
        variant="subtle"
        color={isWatching ? "blue" : "gray"}
        aria-label={label}
        aria-pressed={isWatching}
        onClick={handleToggle}
        loading={isPending}
      >
        {isWatching ? (
          <IconEyeOff size={size} stroke={2} />
        ) : (
          <IconEye size={size} stroke={2} />
        )}
      </ActionIcon>
    </Tooltip>
  );
}

interface AllSpacesListProps {
  spaces: any[];
  status: SpaceListStatus;
  onStatusChange: (status: SpaceListStatus) => void;
  emptyText?: string;
  onSearch: (query: string) => void;
  hasPrevPage?: boolean;
  hasNextPage?: boolean;
  onNext: () => void;
  onPrev: () => void;
}

export default function AllSpacesList({
  spaces,
  status,
  onStatusChange,
  emptyText,
  onSearch,
  hasPrevPage,
  hasNextPage,
  onNext,
  onPrev,
}: AllSpacesListProps) {
  const { t } = useTranslation();
  const watchedIds = useWatchedSpaceIds();
  const [settingsOpened, { open: openSettings, close: closeSettings }] =
    useDisclosure(false);
  const [selectedSpaceId, setSelectedSpaceId] = useState<string | null>(null);

  const handleOpenSettings = (spaceId: string) => {
    setSelectedSpaceId(spaceId);
    openSettings();
  };

  return (
    <Box>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="m-0 mr-auto text-[13px] font-semibold text-muted-foreground">
          {t("All spaces")}
        </h2>
        <SearchInput onSearch={onSearch} />
        <SpaceStatusFilter status={status} onChange={onStatusChange} />
      </div>

      <ul
        aria-label={t("List of spaces in this workspace")}
        className="m-0 list-none overflow-hidden rounded-xl border border-subtle p-0"
      >
        {spaces.length > 0 ? (
          spaces.map((space) => (
            <li
              key={space.id}
              className="group/row relative flex items-center gap-3 border-b border-subtle px-3 py-2.5 transition-colors last:border-b-0 hover:bg-hover"
              onMouseEnter={() => prefetchSpace(space.slug, space.id)}
            >
              <CustomAvatar
                name={space.name}
                avatarUrl={space.logo}
                type={AvatarIconType.SPACE_ICON}
                color="initials"
                variant="filled"
                size={32}
                radius={8}
              />
              <Link
                to={getSpaceUrl(space.slug)}
                className="flex min-w-0 flex-1 flex-col text-inherit no-underline outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring/40"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-[13.5px] font-semibold text-foreground">
                    {space.name}
                  </span>
                  {space.archivedAt && (
                    <span className="shrink-0 rounded-full bg-hover px-1.5 py-px text-[11px] font-medium text-faint">
                      {t("Archived")}
                    </span>
                  )}
                </span>
                {space.description && (
                  <span className="truncate text-[12px] text-faint">
                    {space.description}
                  </span>
                )}
              </Link>
              <span className="hidden shrink-0 items-center gap-1 text-[12.5px] whitespace-nowrap text-faint sm:inline-flex">
                <Users size={13} />
                {formatMemberCount(space.memberCount, t)}
              </span>
              <div className="relative z-[1] flex shrink-0 items-center gap-0.5 opacity-60 transition-opacity group-hover/row:opacity-100 focus-within:opacity-100">
                <StarButton type="space" spaceId={space.id} name={space.name} size={15} />
                <WatchButton spaceId={space.id} watchedIds={watchedIds} size={15} />
                <Menu position="bottom-end">
                  <Menu.Target>
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      aria-label={t("Space menu")}
                    >
                      <IconDots size={15} />
                    </ActionIcon>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item
                      leftSection={<IconSettings size={16} />}
                      onClick={() => handleOpenSettings(space.id)}
                    >
                      {t("Space settings")}
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </div>
            </li>
          ))
        ) : (
          <li className="px-4 py-10 text-center text-[13px] text-faint">
            {emptyText ?? t("No results found...")}
          </li>
        )}
      </ul>

      {spaces.length > 0 && (
        <Paginate
          hasPrevPage={hasPrevPage}
          hasNextPage={hasNextPage}
          onNext={onNext}
          onPrev={onPrev}
        />
      )}

      {selectedSpaceId && (
        <SpaceSettingsModal
          spaceId={selectedSpaceId}
          opened={settingsOpened}
          onClose={closeSettings}
          showOpenSpace
        />
      )}
    </Box>
  );
}
