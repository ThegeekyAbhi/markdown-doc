import { useEffect, useState } from "react";
import { ScrollArea, Tooltip } from "@mantine/core";
import { Ellipsis, LayoutGrid, LayoutTemplate, Star } from "lucide-react";
import {
  SidebarRow,
  SidebarSection,
} from "@/components/layouts/global/sidebar/sidebar-ui";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAtom } from "jotai";
import { mobileSidebarAtom } from "@/components/layouts/global/hooks/atoms/sidebar-atom";
import { useToggleSidebar } from "@/components/layouts/global/hooks/hooks/use-toggle-sidebar";
import {
  prefetchFavorites,
  useFavoritesQuery,
} from "@/features/favorite/queries/favorite-query";
import {
  prefetchSpace,
  prefetchSpacesPage,
} from "@/features/space/queries/space-query";
import { prefetchTemplates } from "@/ee/template/queries/template-query";
import { getSpaceUrl } from "@/lib/config";
import { CustomAvatar } from "@/components/ui/custom-avatar";
import { AvatarIconType } from "@/features/attachments/types/attachment.types";
import { useHasFeature } from "@/ee/hooks/use-feature";
import { Feature } from "@/ee/features";
import { useUpgradeLabel } from "@/ee/hooks/use-upgrade-label";

export default function GlobalSidebar() {
  const { t } = useTranslation();
  const location = useLocation();
  const [active, setActive] = useState(location.pathname);
  const [mobileSidebarOpened] = useAtom(mobileSidebarAtom);
  const toggleMobileSidebar = useToggleSidebar(mobileSidebarAtom);
  const hasTemplates = useHasFeature(Feature.TEMPLATES);
  const upgradeLabel = useUpgradeLabel();
  const mainNavItems = [
    {
      label: "Favorites",
      icon: Star,
      path: "/favorites",
      prefetch: () => prefetchFavorites("page"),
    },
    {
      label: "Spaces",
      icon: LayoutGrid,
      path: "/spaces",
      prefetch: () => prefetchSpacesPage(),
    },
    {
      label: "Templates",
      icon: LayoutTemplate,
      path: "/templates",
      disabled: !hasTemplates,
      prefetch: () => prefetchTemplates(),
    },
  ];
  const { data: favoriteSpacesData, isPending: isFavoritesPending } = useFavoritesQuery("space");
  const favoriteSpaces = favoriteSpacesData?.pages.flatMap((p) => p.items) ?? [];
  const sortedFavoriteSpaces = [...favoriteSpaces]
    .filter((fav) => fav.space)
    .sort((a, b) => {
      const cmp = (a.space!.name ?? "").localeCompare(b.space!.name ?? "", undefined, { sensitivity: "base" });
      return cmp !== 0 ? cmp : a.id.localeCompare(b.id);
    });

  useEffect(() => {
    setActive(location.pathname);
  }, [location.pathname]);

  const handleNavClick = () => {
    if (mobileSidebarOpened) {
      toggleMobileSidebar();
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScrollArea w="100%" style={{ flex: 1 }} scrollbarSize={6}>
        <div className="flex flex-col gap-4 px-2 pt-1 pb-4">
          <SidebarSection>
            {mainNavItems.map((item) =>
              item.disabled ? (
                <Tooltip
                  key={item.label}
                  label={upgradeLabel}
                  position="right"
                  withArrow
                >
                  <span>
                    <SidebarRow
                      icon={<item.icon />}
                      label={t(item.label)}
                      disabled
                    />
                  </span>
                </Tooltip>
              ) : (
                <SidebarRow
                  key={item.label}
                  to={item.path}
                  icon={<item.icon />}
                  label={t(item.label)}
                  active={active === item.path}
                  onClick={handleNavClick}
                  onMouseEnter={item.prefetch}
                />
              ),
            )}
          </SidebarSection>

          <SidebarSection label={t("Favorite spaces")}>
            {!isFavoritesPending && sortedFavoriteSpaces.length === 0 ? (
              <p className="m-0 px-2 py-1 text-[12.5px] text-faint">
                {t("Favorite spaces appear here")}
              </p>
            ) : (
              <>
                {sortedFavoriteSpaces.slice(0, 10).map((fav) => (
                  <SidebarRow
                    key={fav.id}
                    to={getSpaceUrl(fav.space!.slug)}
                    onClick={handleNavClick}
                    onMouseEnter={() =>
                      prefetchSpace(fav.space!.slug, fav.space!.id)
                    }
                    icon={
                      <CustomAvatar
                        name={fav.space!.name}
                        avatarUrl={fav.space!.logo}
                        type={AvatarIconType.SPACE_ICON}
                        color="initials"
                        variant="filled"
                        size={18}
                        radius={5}
                      />
                    }
                    label={fav.space!.name}
                    trailing={
                      fav.space!.archivedAt ? t("Archived") : undefined
                    }
                  />
                ))}
                {sortedFavoriteSpaces.length > 10 && (
                  <SidebarRow
                    to="/spaces"
                    onClick={handleNavClick}
                    onMouseEnter={() => prefetchSpacesPage()}
                    icon={<Ellipsis />}
                    label={t("View all")}
                  />
                )}
              </>
            )}
          </SidebarSection>
        </div>
      </ScrollArea>
    </div>
  );
}
