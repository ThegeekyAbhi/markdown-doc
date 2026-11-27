import React, { useState, useRef, useCallback, memo, useMemo } from "react";
import { useParams } from "react-router-dom";
import { ScrollArea } from "@mantine/core";
import CommentListItem from "@/features/comment/components/comment-list-item";
import {
  useCommentsQuery,
  useCreateCommentMutation,
} from "@/features/comment/queries/comment-query";
import CommentEditor from "@/features/comment/components/comment-editor";
import { useFocusWithin } from "@mantine/hooks";
import { IComment } from "@/features/comment/types/comment.types.ts";
import { usePageQuery } from "@/features/page/queries/page-query.ts";
import { IPagination } from "@/lib/types.ts";
import { extractPageSlugId, platformModifierLabel } from "@/lib";
import { useTranslation } from "react-i18next";
import { useGetSpaceBySlugQuery } from "@/features/space/queries/space-query.ts";
import { ArrowUp, CircleCheck, Loader2, MessageCircle } from "lucide-react";
import { PageListTabs } from "@/components/common/page-list";
import { useAtom } from "jotai";
import { commentPanelTabAtom } from "@/features/comment/atoms/comment-atom";
import { currentUserAtom } from "@/features/user/atoms/current-user-atom";
import { CustomAvatar } from "@/components/ui/custom-avatar.tsx";

function CommentListWithTabs() {
  const { t } = useTranslation();
  const { pageSlug } = useParams();
  const [activeTab, setActiveTab] = useAtom(commentPanelTabAtom);
  const { data: page } = usePageQuery({ pageId: extractPageSlugId(pageSlug) });
  const {
    data: comments,
    isLoading: isCommentsLoading,
    isError,
  } = useCommentsQuery({ pageId: page?.id });
  const createCommentMutation = useCreateCommentMutation();
  const [isLoading, setIsLoading] = useState(false);
  const { data: space } = useGetSpaceBySlugQuery(page?.space?.slug);

  const canComment =
    (page?.permissions?.canEdit ?? false) ||
    (space?.settings?.comments?.allowViewerComments === true);

  // Separate active and resolved comments
  const { activeComments, resolvedComments } = useMemo(() => {
    if (!comments?.items) {
      return { activeComments: [], resolvedComments: [] };
    }

    const parentComments = comments.items.filter(
      (comment: IComment) => comment.parentCommentId === null,
    );

    const active = parentComments.filter(
      (comment: IComment) => !comment.resolvedAt,
    );
    const resolved = parentComments.filter(
      (comment: IComment) => comment.resolvedAt,
    );

    return { activeComments: active, resolvedComments: resolved };
  }, [comments]);

  const [isPageCommentLoading, setIsPageCommentLoading] = useState(false);

  const handleAddPageComment = useCallback(
    async (_commentId: string, content: string) => {
      try {
        setIsPageCommentLoading(true);
        const createdComment = await createCommentMutation.mutateAsync({
          pageId: page?.id,
          content: JSON.stringify(content),
        });

        setTimeout(() => {
          const selector = `div[data-comment-id="${createdComment.id}"]`;
          const commentElement = document.querySelector(selector);
          commentElement?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }, 400);
      } catch (error) {
        console.error("Failed to post comment:", error);
      } finally {
        setIsPageCommentLoading(false);
      }
    },
    [createCommentMutation, page?.id],
  );

  const handleAddReply = useCallback(
    async (commentId: string, content: string) => {
      try {
        setIsLoading(true);
        const commentData = {
          pageId: page?.id,
          parentCommentId: commentId,
          content: JSON.stringify(content),
        };

        await createCommentMutation.mutateAsync(commentData);
      } catch (error) {
        console.error("Failed to post comment:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [createCommentMutation, page?.id],
  );

  const renderComments = useCallback(
    (comment: IComment) => (
      <div
        key={comment.id}
        data-comment-id={comment.id}
        className="group/thread mb-2.5 rounded-xl border border-subtle bg-canvas transition-colors hover:border-strong data-[resolved=true]:opacity-80"
        data-resolved={comment.resolvedAt ? "true" : undefined}
      >
        <div className="px-3 pt-3 pb-0">
          <CommentListItem
            comment={comment}
            pageId={page?.id}
            canComment={canComment}
            userSpaceRole={space?.membership?.role}
          />
          <MemoizedChildComments
            comments={comments}
            parentId={comment.id}
            pageId={page?.id}
            canComment={canComment}
            userSpaceRole={space?.membership?.role}
          />
        </div>

        {!comment.resolvedAt && canComment && (
          <div className="border-t border-subtle px-3 py-2">
            <CommentEditorWithActions
              commentId={comment.id}
              onSave={handleAddReply}
              isLoading={isLoading}
            />
          </div>
        )}
      </div>
    ),
    [comments, handleAddReply, isLoading, space?.membership?.role, canComment],
  );

  if (isCommentsLoading) {
    return <></>;
  }

  if (isError) {
    return <div>{t("Error loading comments.")}</div>;
  }

  const pageCommentInput = canComment ? (
    <PageCommentInput
      onSave={handleAddPageComment}
      isLoading={isPageCommentLoading}
    />
  ) : null;

  const visible = activeTab === "resolved" ? resolvedComments : activeComments;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 pb-3">
        <PageListTabs
          className="w-full [&>button]:flex-1 [&>button]:justify-center"
          value={activeTab}
          onChange={(value) =>
            setActiveTab(value === "resolved" ? "resolved" : "open")
          }
          tabs={[
            {
              value: "open",
              label: (
                <>
                  {t("Open")}
                  <CountPill count={activeComments.length} />
                </>
              ),
              icon: <MessageCircle />,
            },
            {
              value: "resolved",
              label: (
                <>
                  {t("Resolved")}
                  <CountPill count={resolvedComments.length} />
                </>
              ),
              icon: <CircleCheck />,
            },
          ]}
        />
      </div>

      <ScrollArea style={{ flex: "1 1 auto" }} scrollbarSize={5} type="scroll">
        <div className="px-4 pb-4" role="tabpanel">
          {visible.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
              <div className="flex size-10 items-center justify-center rounded-full bg-hover text-faint">
                <MessageCircle size={18} />
              </div>
              <p className="m-0 text-[13.5px] font-medium text-foreground">
                {activeTab === "resolved"
                  ? t("No resolved comments.")
                  : t("No open comments.")}
              </p>
              {activeTab !== "resolved" && (
                <p className="m-0 max-w-[220px] text-[12.5px] leading-5 text-faint">
                  {t(
                    "Select text in the page to comment on it, or leave a note for the whole page below.",
                  )}
                </p>
              )}
            </div>
          ) : (
            visible.map(renderComments)
          )}
        </div>
      </ScrollArea>
      {pageCommentInput}
    </div>
  );
}

interface ChildCommentsProps {
  comments: IPagination<IComment>;
  parentId: string;
  pageId: string;
  canComment: boolean;
  userSpaceRole?: string;
}
const ChildComments = ({
  comments,
  parentId,
  pageId,
  canComment,
  userSpaceRole,
}: ChildCommentsProps) => {
  const getChildComments = useCallback(
    (parentId: string) =>
      comments.items.filter(
        (comment: IComment) => comment.parentCommentId === parentId,
      ),
    [comments.items],
  );

  return (
    <div>
      {getChildComments(parentId).map((childComment) => (
        <div key={childComment.id}>
          <CommentListItem
            comment={childComment}
            pageId={pageId}
            canComment={canComment}
            userSpaceRole={userSpaceRole}
          />
          <MemoizedChildComments
            comments={comments}
            parentId={childComment.id}
            pageId={pageId}
            canComment={canComment}
            userSpaceRole={userSpaceRole}
          />
        </div>
      ))}
    </div>
  );
};

const MemoizedChildComments = memo(ChildComments);

function CountPill({ count }: { count: number }) {
  return (
    <span className="ml-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-hover px-1.5 text-[11px] font-semibold text-muted-foreground tabular-nums">
      {count}
    </span>
  );
}

function SendButton({
  onClick,
  isLoading,
  disabled,
  size = "md",
}: {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  size?: "sm" | "md";
}) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      aria-label={t("Send comment")}
      onClick={onClick}
      onMouseDown={(e) => e.preventDefault()}
      disabled={disabled || isLoading}
      className={`inline-flex ${size === "sm" ? "size-6" : "size-7"} shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-25`}
    >
      {isLoading ? (
        <Loader2 size={14} className="animate-spin" />
      ) : (
        <ArrowUp size={size === "sm" ? 13 : 15} strokeWidth={2.25} />
      )}
    </button>
  );
}

function isEmptyContent(content: any) {
  if (!content) return true;
  if (typeof content === "string") return content.trim() === "";
  const blocks = content?.content ?? [];
  return !blocks.some(
    (node: any) => (node.content && node.content.length > 0) || node.type === "image",
  );
}

const CommentEditorWithActions = ({
  commentId,
  onSave,
  isLoading,
  placeholder = undefined,
}) => {
  const [content, setContent] = useState<any>("");
  const { ref, focused } = useFocusWithin();
  const commentEditorRef = useRef(null);
  const [currentUser] = useAtom(currentUserAtom);
  const empty = isEmptyContent(content);

  const handleSave = useCallback(() => {
    if (isEmptyContent(content)) return;
    onSave(commentId, content);
    setContent("");
    commentEditorRef.current?.clearContent();
  }, [commentId, content, onSave]);

  return (
    <div ref={ref} className="flex items-start gap-2">
      <CustomAvatar
        size={22}
        avatarUrl={currentUser?.user?.avatarUrl}
        name={currentUser?.user?.name}
        style={{ flexShrink: 0, marginTop: 1 }}
      />
      <div className="min-w-0 flex-1">
        <CommentEditor
          ref={commentEditorRef}
          onUpdate={setContent}
          onSave={handleSave}
          editable={true}
          placeholder={placeholder}
          surface="inline"
        />
      </div>
      {(focused || !empty) && (
        <SendButton
          size="sm"
          onClick={handleSave}
          isLoading={isLoading}
          disabled={empty}
        />
      )}
    </div>
  );
};

const PageCommentInput = ({ onSave, isLoading }) => {
  const { t } = useTranslation();
  const [content, setContent] = useState<any>("");
  const { ref, focused } = useFocusWithin();
  const commentEditorRef = useRef(null);
  const empty = isEmptyContent(content);

  const handleSave = useCallback(() => {
    if (isEmptyContent(content)) return;
    onSave(null, content);
    setContent("");
    commentEditorRef.current?.clearContent();
  }, [content, onSave]);

  return (
    <div className="shrink-0 px-4 pt-2 pb-4">
      <div
        ref={ref}
        data-focused={focused || undefined}
        className="rounded-xl border border-subtle bg-canvas px-3 pt-1.5 pb-2 shadow-sm transition-[border-color,box-shadow] data-[focused]:border-strong data-[focused]:shadow-md"
      >
        <CommentEditor
          ref={commentEditorRef}
          onUpdate={setContent}
          onSave={handleSave}
          editable={true}
          placeholder={t("Comment on this page…")}
          surface="inline"
        />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="text-[11.5px] text-faint">
            {focused ? t("{{key}}+Enter to send", { key: platformModifierLabel }) : ""}
          </span>
          <SendButton onClick={handleSave} isLoading={isLoading} disabled={empty} />
        </div>
      </div>
    </div>
  );
};

export default CommentListWithTabs;
