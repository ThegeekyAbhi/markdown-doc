import React, { useState } from "react";
import { Dialog } from "@mantine/core";
import { useClickOutside } from "@mantine/hooks";
import { useAtom, useSetAtom } from "jotai";
import {
  activeCommentIdAtom,
  commentPanelTabAtom,
  draftCommentIdAtom,
  showCommentPopupAtom,
  showReadOnlyCommentPopupAtom,
  readOnlyCommentDataAtom,
} from "@/features/comment/atoms/comment-atom";
import CommentEditor from "@/features/comment/components/comment-editor";
import { ArrowUp, Loader2, X } from "lucide-react";
import { platformModifierLabel } from "@/lib";
import { CommentErrorBoundary } from "@/features/comment/components/comment-error-boundary";
import { currentUserAtom } from "@/features/user/atoms/current-user-atom";
import { useCreateCommentMutation } from "@/features/comment/queries/comment-query";
import { asideStateAtom } from "@/components/layouts/global/hooks/atoms/sidebar-atom";
import { useEditor } from "@tiptap/react";
import { isEditorReady } from "@docmost/editor-ext";
import { CustomAvatar } from "@/components/ui/custom-avatar.tsx";
import { useTranslation } from "react-i18next";

interface CommentDialogProps {
  editor: ReturnType<typeof useEditor>;
  pageId: string;
  readOnly?: boolean;
}

function CommentDialog({ editor, pageId, readOnly }: CommentDialogProps) {
  const { t } = useTranslation();
  const [comment, setComment] = useState("");
  const [, setShowCommentPopup] = useAtom(showCommentPopupAtom);
  const [, setShowReadOnlyCommentPopup] = useAtom(showReadOnlyCommentPopupAtom);
  const [readOnlyCommentData, setReadOnlyCommentData] = useAtom(readOnlyCommentDataAtom);
  const [, setActiveCommentId] = useAtom(activeCommentIdAtom);
  const setCommentPanelTab = useSetAtom(commentPanelTabAtom);
  const [draftCommentId, setDraftCommentId] = useAtom(draftCommentIdAtom);
  const [currentUser] = useAtom(currentUserAtom);
  const [, setAsideState] = useAtom(asideStateAtom);
  const useClickOutsideRef = useClickOutside(() => {
    if (document.querySelector("#mention")) return;
    handleDialogClose();
  });
  const createCommentMutation = useCreateCommentMutation();
  const isPending = createCommentMutation.isPending;

  const handleDialogClose = () => {
    if (readOnly) {
      setShowReadOnlyCommentPopup(false);
      // @ts-ignore
      setReadOnlyCommentData(null);
    } else {
      setShowCommentPopup(false);
      if (isEditorReady(editor)) {
        editor.chain().focus().unsetCommentDecoration().run();
      }
    }
  };

  const getSelectedText = () => {
    if (!isEditorReady(editor)) return "";
    const { from, to } = editor.state.selection;
    return editor.state.doc.textBetween(from, to);
  };

  const handleAddComment = async () => {
    if (readOnly) {
      await handleAddReadOnlyComment();
      return;
    }

    try {
      const selectedText = getSelectedText();
      const commentData = {
        pageId: pageId,
        content: JSON.stringify(comment),
        selection: selectedText,
        type: "inline",
      };

      const createdComment =
        await createCommentMutation.mutateAsync(commentData);
      if (isEditorReady(editor)) {
        editor
          .chain()
          .setComment(createdComment.id)
          .unsetCommentDecoration()
          .run();
        editor.commands.setTextSelection({
          from: editor.view.state.selection.from,
          to: editor.view.state.selection.from,
        });
      }
      setActiveCommentId(createdComment.id);
      setCommentPanelTab("open");

      setAsideState({ tab: "comments", isAsideOpen: true });
      setTimeout(() => {
        const selector = `div[data-comment-id="${createdComment.id}"]`;
        const commentElement = document.querySelector(selector);
        commentElement?.scrollIntoView({ behavior: "smooth", block: "center" });

        if (isEditorReady(editor)) {
          editor.view.dispatch(editor.state.tr.scrollIntoView());
        }
      }, 400);

    } finally {
      setShowCommentPopup(false);
      setDraftCommentId("");
    }
  };

  const handleAddReadOnlyComment = async () => {
    if (!readOnlyCommentData) return;

    try {
      const createdComment = await createCommentMutation.mutateAsync({
        pageId,
        content: JSON.stringify(comment),
        selection: readOnlyCommentData.selectedText,
        type: "inline",
        yjsSelection: readOnlyCommentData.yjsSelection,
      });

      setActiveCommentId(createdComment.id);
      setCommentPanelTab("open");
      setAsideState({ tab: "comments", isAsideOpen: true });

      setTimeout(() => {
        const selector = `div[data-comment-id="${createdComment.id}"]`;
        const commentElement = document.querySelector(selector);
        commentElement?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 400);
    } finally {
      setShowReadOnlyCommentPopup(false);
      // @ts-ignore
      setReadOnlyCommentData(null);
    }
  };

  const handleCommentEditorChange = (newContent: any) => {
    setComment(newContent);
  };

  const isEmpty = !comment || !(comment as any)?.content?.some?.(
    (node: any) => (node.content && node.content.length > 0) || node.type === "image",
  );

  return (
    <Dialog
      opened={true}
      onClose={handleDialogClose}
      ref={useClickOutsideRef}
      size="lg"
      radius={14}
      w={340}
      p={0}
      zIndex={180}
      position={{ bottom: 500, right: 50 }}
      withBorder
      shadow="lg"
      data-comment-dialog
      aria-label={t("Add comment")}
      styles={{
        root: {
          background: "var(--overlay)",
          borderColor: "var(--border)",
        },
      }}
    >
      <div className="flex items-center gap-2 px-3 pt-3">
        <CustomAvatar
          size={22}
          avatarUrl={currentUser.user.avatarUrl}
          name={currentUser.user.name}
        />
        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-foreground">
          {currentUser.user.name}
        </span>
        <button
          type="button"
          onClick={handleDialogClose}
          aria-label={t("Close")}
          className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-faint hover:bg-hover hover:text-foreground"
        >
          <X size={14} />
        </button>
      </div>

      <CommentErrorBoundary>
        <div className="px-3 pt-1 pl-[42px]">
          <CommentEditor
            onUpdate={handleCommentEditorChange}
            onSave={handleAddComment}
            placeholder={t("Add a comment…")}
            editable={true}
            autofocus={true}
            surface="inline"
          />
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 border-t border-subtle px-3 py-2">
          <span className="text-[11.5px] text-faint">
            {t("{{key}}+Enter to send", { key: platformModifierLabel })}
          </span>
          <button
            type="button"
            onClick={handleAddComment}
            onMouseDown={(e) => e.preventDefault()}
            disabled={isPending || isEmpty}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-[12.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-40"
          >
            {isPending ? <Loader2 size={13} className="animate-spin" /> : <ArrowUp size={13} strokeWidth={2.25} />}
            {t("Comment")}
          </button>
        </div>
      </CommentErrorBoundary>
    </Dialog>
  );
}

export default CommentDialog;
