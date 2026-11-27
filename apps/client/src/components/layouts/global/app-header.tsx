import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { PanelLeftOpen, Search } from "lucide-react";
import { CurrentSpaceSwitcher } from "@/features/space/components/sidebar/switch-space.tsx";
import { searchSpotlight } from "@/features/search/constants.ts";
import { platformModifierLabel } from "@/lib";
import { Kbd } from "@/components/ui/kbd";
import { SidebarIconButton } from "./sidebar/sidebar-ui";
import { useSidebarToggle } from "./sidebar/sidebar-chrome";
import { APP_HEADER_HEIGHT } from "./app-header-height";

export { APP_HEADER_HEIGHT };

const TITLES: [string, string][] = [
  ["/home", "Home"],
  ["/spaces", "Spaces"],
  ["/favorites", "Favorites"],
  ["/templates", "Templates"],
  ["/settings", "Settings"],
  ["/ai", "AI Chat"],
];

/** Top bar of the content area: section title · search. */
export default function AppHeader() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { toggle, opened } = useSidebarToggle();
  const title = TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1];

  return (
    <div
      className="flex items-center gap-2 border-b border-subtle bg-canvas px-3"
      style={{ height: APP_HEADER_HEIGHT }}
    >
      {!opened && (
        <SidebarIconButton label={t("Open sidebar")} onClick={toggle}>
          <PanelLeftOpen />
        </SidebarIconButton>
      )}
      <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
        <span className="text-faint">{t("Workspace")}</span>
        {pathname.startsWith("/s/") ? (
          <>
            <span className="text-faint">/</span>
            <CurrentSpaceSwitcher />
          </>
        ) : title && (
          <>
            <span className="text-faint">/</span>
            <span className="truncate font-medium text-foreground">
              {t(title)}
            </span>
          </>
        )}
      </div>

      <div className="flex-1" />

      <button
        type="button"
        onClick={() => searchSpotlight.open()}
        className="flex h-8 w-[min(300px,45vw)] cursor-pointer items-center gap-2 rounded-lg border border-subtle bg-chrome px-2.5 text-[13px] text-faint transition-colors outline-none hover:border-strong hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40 max-sm:w-8 max-sm:justify-center max-sm:px-0"
      >
        <Search size={14} className="shrink-0" />
        <span className="flex-1 text-left max-sm:hidden">{t("Search…")}</span>
        <Kbd className="h-[18px] bg-hover text-[11px] text-faint max-sm:hidden">
          {platformModifierLabel === "Ctrl" ? "Ctrl K" : "⌘K"}
        </Kbd>
      </button>
    </div>
  );
}
