import { AppShell, Box, Container } from "@mantine/core";
import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import SettingsSidebar from "@/components/settings/settings-sidebar.tsx";
import { useAtom } from "jotai";
import {
  asideStateAtom,
  desktopSidebarAtom,
  mobileSidebarAtom,
  sidebarWidthAtom,
} from "@/components/layouts/global/hooks/atoms/sidebar-atom.ts";
import { SpaceSidebar } from "@/features/space/components/sidebar/space-sidebar.tsx";
import { lazyWithPrefetch } from "@/lib/lazy-prefetch.ts";

const AiChatSidebar = lazyWithPrefetch(
  () => import("@/ee/ai-chat/components/ai-chat-sidebar.tsx"),
);
import {
  SidebarFooter,
  SidebarHeader,
  SidebarOpenButton,
  SidebarTop,
  useSidebarToggle,
} from "@/components/layouts/global/sidebar/sidebar-chrome.tsx";
import { useDisclosure } from "@mantine/hooks";
import { AddMembersModal } from "@/features/workspace/components/members/components/add-members-modal.tsx";
import AppHeader, {
  APP_HEADER_HEIGHT,
} from "@/components/layouts/global/app-header.tsx";
import Aside from "@/components/layouts/global/aside.tsx";
import classes from "./app-shell.module.css";
import { useTrialEndAction } from "@/ee/hooks/use-trial-end-action.tsx";
import AnnouncementBanners from "@/ee/announcement/components/announcement-banners.tsx";
import { useToggleSidebar } from "@/components/layouts/global/hooks/hooks/use-toggle-sidebar.ts";
import GlobalSidebar from "@/components/layouts/global/global-sidebar.tsx";
import { ASIDE_PANEL_ID } from "@/hooks/use-toggle-aside.tsx";
import { MAIN_CONTENT_ID, SkipToMain } from "@/components/ui/skip-to-main.tsx";

export default function GlobalAppShell({
  children,
  sessionPending = false,
}: {
  children: React.ReactNode;
  sessionPending?: boolean;
}) {
  const { t } = useTranslation();
  useTrialEndAction(!sessionPending);
  const [mobileOpened] = useAtom(mobileSidebarAtom);
  const toggleMobile = useToggleSidebar(mobileSidebarAtom);
  const [desktopOpened] = useAtom(desktopSidebarAtom);
  const [{ isAsideOpen, tab: asideTab }] = useAtom(asideStateAtom);
  const [sidebarWidth, setSidebarWidth] = useAtom(sidebarWidthAtom);
  const [isResizing, setIsResizing] = useState(false);
  const [announcementsHeight, setAnnouncementsHeight] = useState(0);
  const sidebarRef = useRef(null);
  const { opened: sidebarOpened } = useSidebarToggle();
  const [addOpened, { open: openAdd, close: closeAdd }] = useDisclosure(false);

  const startResizing = React.useCallback((mouseDownEvent) => {
    mouseDownEvent.preventDefault();
    setIsResizing(true);
  }, []);

  const stopResizing = React.useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = React.useCallback(
    (mouseMoveEvent) => {
      if (isResizing) {
        const newWidth =
          mouseMoveEvent.clientX -
          sidebarRef.current.getBoundingClientRect().left;
        if (newWidth < 220) {
          setSidebarWidth(220);
          return;
        }
        if (newWidth > 600) {
          setSidebarWidth(600);
          return;
        }
        setSidebarWidth(newWidth);
      }
    },
    [isResizing],
  );

  useEffect(() => {
    //https://codesandbox.io/p/sandbox/kz9de
    window.addEventListener("mousemove", resize);
    window.addEventListener("mouseup", stopResizing);
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [resize, stopResizing]);

  const location = useLocation();
  const isSettingsRoute = location.pathname.startsWith("/settings");
  const isSpaceRoute = location.pathname.startsWith("/s/");
  const isAiRoute = location.pathname.startsWith("/ai");
  const isPageRoute = location.pathname.includes("/p/");
  const showGlobalSidebar = !isSpaceRoute && !isSettingsRoute && !isAiRoute;

  return (
    <>
      <SkipToMain />
      {!sessionPending && isPageRoute && <SidebarOpenButton />}
      <AddMembersModal opened={addOpened} onClose={closeAdd} />
      <AppShell
      // Sidebar runs full height; the top bar sits beside it. Pages have their
      // own header bar, so the app top bar is skipped there.
      layout="alt"
      // Mantine reads numeric sizes as rem; heights here are px
      header={{
        height: `${(isPageRoute ? 0 : APP_HEADER_HEIGHT) + announcementsHeight}px`,
      }}
      style={
        {
          "--sidebar-toggle-space": sidebarOpened ? "0px" : "36px",
        } as React.CSSProperties
      }
      navbar={{
        width: isSpaceRoute ? sidebarWidth : 300,
        breakpoint: "sm",
        collapsed: {
          mobile: !mobileOpened,
          desktop: !desktopOpened,
        },
      }}
      aside={
        isPageRoute && {
          width: 350,
          breakpoint: "sm",
          collapsed: { mobile: !isAsideOpen, desktop: !isAsideOpen },
        }
      }
      padding="md"
    >
      <AppShell.Header className={classes.header} withBorder={false}>
        {!sessionPending && (
          <AnnouncementBanners surface="app" onHeightChange={setAnnouncementsHeight} />
        )}
        {!sessionPending && !isPageRoute && <AppHeader />}
      </AppShell.Header>
      <AppShell.Navbar
        className={classes.navbar}
        withBorder={false}
        ref={sidebarRef}
        aria-label={
          isSpaceRoute
            ? t("Space navigation")
            : isSettingsRoute
              ? t("Settings navigation")
              : isAiRoute
                ? t("AI navigation")
                : t("Main navigation")
        }
      >
        {!sessionPending && (
          <>
            {isSpaceRoute && (
              <div className={classes.resizeHandle} onMouseDown={startResizing} />
            )}
            <SidebarHeader onAddMembers={openAdd} />
            {!isSettingsRoute && <SidebarTop />}
            <div className="flex min-h-0 flex-1 flex-col">
              {isSpaceRoute && <SpaceSidebar />}
              {isSettingsRoute && <SettingsSidebar />}
              {isAiRoute && (
                <React.Suspense fallback={null}>
                  <AiChatSidebar />
                </React.Suspense>
              )}
              {showGlobalSidebar && <GlobalSidebar />}
            </div>
            {!isSettingsRoute && <SidebarFooter onAddMembers={openAdd} />}
          </>
        )}
      </AppShell.Navbar>
      <Box
        hiddenFrom="sm"
        className={classes.navbarOverlay}
        mod={{ opened: mobileOpened }}
        onClick={toggleMobile}
      />
      <AppShell.Main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className={classes.main}
      >
        {isSettingsRoute ? (
          <Container size={900} pb={80}>
            {children}
          </Container>
        ) : (
          children
        )}
      </AppShell.Main>

      {isPageRoute && (
        <AppShell.Aside
          id={ASIDE_PANEL_ID}
          tabIndex={-1}
          className={classes.aside}
          p={0}
          withBorder={false}
          aria-label={
            asideTab === "comments"
              ? t("Comments")
              : asideTab === "toc"
                ? t("Table of contents")
                : asideTab === "chat"
                  ? t("AI Chat")
                  : asideTab === "details"
                    ? t("Details")
                    : undefined
          }
        >
          {!sessionPending && <Aside />}
        </AppShell.Aside>
      )}
    </AppShell>
    </>
  );
}
