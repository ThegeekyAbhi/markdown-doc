import { useLocation } from "react-router-dom";
import { useAtom } from "jotai";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "@mantine/hooks";
import {
  House,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  UserPlus,
} from "lucide-react";
import TopMenu, { WorkspaceMenu } from "@/components/layouts/global/top-menu.tsx";
import { NotificationPopover } from "@/features/notification/components/notification-popover.tsx";
import { APP_HEADER_HEIGHT } from "@/components/layouts/global/app-header-height.ts";
import {
  desktopSidebarAtom,
  mobileSidebarAtom,
} from "@/components/layouts/global/hooks/atoms/sidebar-atom.ts";
import {
  currentUserAtom,
  workspaceAtom,
} from "@/features/user/atoms/current-user-atom.ts";
import useToggleAside from "@/hooks/use-toggle-aside.tsx";
import {
  SidebarIconButton,
  SidebarRow,
  SidebarSection,
  SidebarTooltip,
} from "./sidebar-ui";

/** Matches Mantine's `sm` breakpoint used by the AppShell navbar. */
export function useIsMobileLayout() {
  return useMediaQuery("(max-width: 48em)") ?? false;
}

/** Toggles the sidebar for the current layout (mobile drawer or desktop panel). */
export function useSidebarToggle() {
  const isMobile = useIsMobileLayout();
  const [mobileOpened, setMobileOpened] = useAtom(mobileSidebarAtom);
  const [desktopOpened, setDesktopOpened] = useAtom(desktopSidebarAtom);
  const opened = isMobile ? mobileOpened : desktopOpened;
  const toggle = () =>
    isMobile ? setMobileOpened(!mobileOpened) : setDesktopOpened(!desktopOpened);
  return { isMobile, opened, toggle };
}

export function SidebarTop() {
  const { t } = useTranslation();
  const location = useLocation();
  const { isMobile } = useSidebarToggle();
  const [mobileOpened, setMobileOpened] = useAtom(mobileSidebarAtom);
  const [workspace] = useAtom(workspaceAtom);
  const toggleAside = useToggleAside();
  const aiChatEnabled = workspace?.settings?.ai?.chat === true;
  const isPageRoute = location.pathname.includes("/p/");

  const closeOnMobile = () => {
    if (isMobile && mobileOpened) setMobileOpened(false);
  };

  return (
    <div className="flex shrink-0 flex-col px-2 pt-2 pb-1">
      <SidebarSection>
        <SidebarRow
          to="/home"
          icon={<House />}
          label={t("Home")}
          active={location.pathname === "/home"}
          onClick={closeOnMobile}
        />
        {aiChatEnabled && (
          <SidebarRow
            to="/ai"
            icon={<Sparkles />}
            label={t("AI Chat")}
            active={location.pathname.startsWith("/ai")}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
              if (isPageRoute) {
                e.preventDefault();
                toggleAside("chat");
              }
              closeOnMobile();
            }}
          />
        )}
      </SidebarSection>
    </div>
  );
}

/** Top of the sidebar: workspace card + collapse button. */
export function SidebarHeader({ onAddMembers }: { onAddMembers: () => void }) {
  const { t } = useTranslation();
  const { toggle } = useSidebarToggle();
  return (
    <div
      className="flex shrink-0 items-center gap-1.5 border-b border-subtle px-2"
      style={{ height: APP_HEADER_HEIGHT }}
    >
      <div className="min-w-0 flex-1">
        <WorkspaceMenu onAddMembers={onAddMembers} />
      </div>
      <SidebarTooltip label={t("Close sidebar")}>
        <button
          type="button"
          onClick={toggle}
          aria-label={t("Close sidebar")}
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-faint transition-colors hover:bg-hover hover:text-foreground"
        >
          <PanelLeftClose size={17} />
        </button>
      </SidebarTooltip>
    </div>
  );
}

/** Bottom of the sidebar: add members, settings, account + notifications. */
export function SidebarFooter({ onAddMembers }: { onAddMembers: () => void }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [currentUser] = useAtom(currentUserAtom);
  const isAdmin = ["owner", "admin"].includes(currentUser?.user?.role ?? "");

  return (
    <div className="shrink-0 px-2 pb-2">
      <SidebarSection className="border-t border-subtle pt-2">
        {isAdmin && (
          <SidebarRow
            icon={<UserPlus />}
            label={t("Add members")}
            onClick={onAddMembers}
          />
        )}
        <SidebarRow
          to="/settings/account/profile"
          icon={<Settings />}
          label={t("Settings")}
          active={location.pathname.startsWith("/settings")}
        />
      </SidebarSection>
      <div className="mt-1.5 flex items-center gap-1 rounded-xl border border-subtle bg-canvas p-1 shadow-xs dark:bg-raised">
        <TopMenu />
        <NotificationPopover position="right-end" />
      </div>
    </div>
  );
}

/** Floating "open sidebar" button for routes without the top bar (pages). */
export function SidebarOpenButton() {
  const { t } = useTranslation();
  const { opened, toggle } = useSidebarToggle();
  if (opened) return null;
  return (
    <div className="fixed top-2 left-2 z-[150] print:hidden">
      <SidebarIconButton label={t("Open sidebar")} onClick={toggle}>
        <PanelLeftOpen />
      </SidebarIconButton>
    </div>
  );
}
