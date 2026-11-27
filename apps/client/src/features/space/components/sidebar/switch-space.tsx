import { useLocation, useNavigate } from "react-router-dom";
import { useGetSpaceBySlugQuery } from "@/features/space/queries/space-query";
import { SpaceSwitcherList } from "./space-switcher-list";
import { CustomAvatar } from "@/components/ui/custom-avatar";
import { AvatarIconType } from "@/features/attachments/types/attachment.types";
import { getSpaceUrl, isBetaPublicSpaces } from "@/lib/config";
import { Popover, Tooltip } from "@mantine/core";
import { IconWorld } from "@tabler/icons-react";
import { ChevronDown, ChevronsUpDown } from "lucide-react";
import { useDisclosure } from "@mantine/hooks";
import { useTranslation } from "react-i18next";

interface SwitchSpaceProps {
  /** "card": big bordered card; "inline": compact breadcrumb-style trigger. */
  variant?: "card" | "inline";
  memberCount?: number;
  spaceName: string;
  spaceSlug: string;
  spaceIcon?: string;
  isPublished?: boolean;
  isArchived?: boolean;
}

export function SwitchSpace({
  variant = "card",
  memberCount,
  spaceName,
  spaceSlug,
  spaceIcon,
  isPublished,
  isArchived,
}: SwitchSpaceProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [opened, { close, toggle }] = useDisclosure(false);

  const handleSelect = (value: string) => {
    if (value) {
      navigate(getSpaceUrl(value));
      close();
    }
  };

  return (
    <Popover
      width={280}
      position="bottom-start"
      offset={4}
      shadow="lg"
      opened={opened}
      onChange={toggle}
      trapFocus
      returnFocus
    >
      <Popover.Target>
        {variant === "inline" ? (
          <button
            type="button"
            onClick={toggle}
            aria-expanded={opened}
            data-open={opened || undefined}
            className="group/space flex h-7 max-w-[240px] min-w-0 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 text-left transition-colors outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring/40 data-[open]:bg-hover"
          >
            <CustomAvatar
              component="span"
              name={spaceName}
              avatarUrl={spaceIcon}
              type={AvatarIconType.SPACE_ICON}
              color="initials"
              variant="filled"
              size={18}
              radius={5}
              aria-hidden
            />
            <span className="truncate text-[13px] font-medium text-foreground">
              {spaceName}
            </span>
            {isPublished && (
              <IconWorld
                size={12}
                aria-label={t("This space is public")}
                className="shrink-0 text-faint"
              />
            )}
            <ChevronDown
              size={13}
              className="shrink-0 text-faint transition-transform group-hover/space:text-muted-foreground group-data-[open]/space:rotate-180"
            />
          </button>
        ) : (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={opened}
          data-open={opened || undefined}
          className="group/space flex h-12 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border border-subtle bg-canvas px-2 text-left shadow-xs transition-[border-color,box-shadow] outline-none hover:border-strong hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring/40 data-[open]:border-strong data-[open]:shadow-sm dark:bg-raised"
        >
          <CustomAvatar
            component="span"
            name={spaceName}
            avatarUrl={spaceIcon}
            type={AvatarIconType.SPACE_ICON}
            color="initials"
            variant="filled"
            size={28}
            radius={7}
            aria-hidden
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[13.5px] leading-[18px] font-semibold text-foreground">
                {spaceName}
              </span>
              {isPublished && (
                <Tooltip label={t("This space is public")}>
                  <IconWorld
                    size={13}
                    aria-label={t("This space is public")}
                    className="shrink-0 text-faint"
                  />
                </Tooltip>
              )}
            </span>
            <span className="truncate text-[11.5px] leading-4 text-faint">
              {isArchived
                ? t("Archived space")
                : memberCount != null
                  ? t("Space · {{count}} members", { count: memberCount })
                  : t("Space")}
            </span>
          </span>
          <ChevronsUpDown
            size={14}
            className="shrink-0 text-faint group-hover/space:text-muted-foreground"
          />
        </button>
        )}
      </Popover.Target>
      <Popover.Dropdown p={0}>
        <SpaceSwitcherList
          currentSlug={spaceSlug}
          onSelect={handleSelect}
          onNavigateAll={() => {
            navigate("/spaces");
            close();
          }}
        />
      </Popover.Dropdown>
    </Popover>
  );
}

/** Inline switcher for the space in the current URL (/s/:slug/...). */
export function CurrentSpaceSwitcher() {
  const { pathname } = useLocation();
  const slug = pathname.startsWith("/s/") ? pathname.split("/")[2] : undefined;
  const { data: space } = useGetSpaceBySlugQuery(slug, {});
  if (!slug || !space) return null;
  return (
    <SwitchSpace
      variant="inline"
      spaceName={space.name}
      spaceSlug={space.slug}
      spaceIcon={space.logo}
      memberCount={space.memberCount}
      isPublished={isBetaPublicSpaces() && space.isPublished}
      isArchived={!!space.archivedAt}
    />
  );
}
