import { ScrollArea } from "@mantine/core";
import { X } from "lucide-react";
import { SidebarIconButton } from "@/components/layouts/global/sidebar/sidebar-ui";
import { CommentErrorBoundary } from "@/features/comment/components/comment-error-boundary.tsx";
import { useAtom } from "jotai";
import { asideStateAtom } from "@/components/layouts/global/hooks/atoms/sidebar-atom.ts";
import React, { lazy, ReactNode, Suspense, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAtomValue } from "jotai";
import { pageEditorAtom } from "@/features/editor/atoms/editor-atoms.ts";
import { ASIDE_PANEL_ID } from "@/hooks/use-toggle-aside.tsx";
import { lazyWithPrefetch } from "@/lib/lazy-prefetch.ts";

const CommentListWithTabs = lazy(
  () => import("@/features/comment/components/comment-list-with-tabs.tsx"),
);
const TableOfContents = lazy(() =>
  import(
    "@/features/editor/components/table-of-contents/table-of-contents.tsx"
  ).then((m) => ({ default: m.TableOfContents })),
);
const AsideChatPanel = lazyWithPrefetch(
  () => import("@/ee/ai-chat/components/aside-chat-panel"),
);
const PageDetailsAside = lazy(() =>
  import("@/features/page-details/components/page-details-aside.tsx").then(
    (m) => ({ default: m.PageDetailsAside }),
  ),
);

export default function Aside() {
  const [{ tab, isAsideOpen }, setAsideState] = useAtom(asideStateAtom);
  const { t } = useTranslation();
  const pageEditor = useAtomValue(pageEditorAtom);
  const closeAside = () => setAsideState((s) => ({ ...s, isAsideOpen: false }));

  useEffect(() => {
    if (!isAsideOpen) return;
    document.getElementById(ASIDE_PANEL_ID)?.focus();
  }, [isAsideOpen, tab]);

  let title: string;
  let component: ReactNode;

  switch (tab) {
    case "comments":
      component = (
        <CommentErrorBoundary>
          <CommentListWithTabs />
        </CommentErrorBoundary>
      );
      title = "Comments";
      break;
    case "toc":
      component = <TableOfContents editor={pageEditor} />;
      title = "Table of contents";
      break;
    case "chat":
      component = <AsideChatPanel />;
      title = "AI Chat";
      break;
    case "details":
      component = <PageDetailsAside />;
      title = "Details";
      break;
    default:
      component = null;
      title = null;
  }

  return (
    <div className="flex h-full flex-col">
      {component && (
        <>
          {tab !== "chat" && (
            <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-4">
              <h2 className="m-0 text-[13.5px] font-semibold text-foreground">
                {t(title)}
              </h2>
              <SidebarIconButton label={t("Close")} onClick={closeAside}>
                <X />
              </SidebarIconButton>
            </div>
          )}

          <Suspense fallback={null}>
            {tab === "comments" ? (
              component
            ) : tab === "chat" ? (
              <div className="flex min-h-0 flex-1 flex-col p-4">{component}</div>
            ) : (
              <ScrollArea
                style={{ flex: 1 }}
                scrollbarSize={5}
                type="scroll"
              >
                <div className="px-4 pb-48">{component}</div>
              </ScrollArea>
            )}
          </Suspense>
        </>
      )}
    </div>
  );
}
