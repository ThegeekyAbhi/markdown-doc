import * as React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { CustomAvatar } from "@/components/ui/custom-avatar.tsx";
import { AvatarIconType } from "@/features/attachments/types/attachment.types.ts";

/*
 * Linear/Notion-style page lists: quiet segmented tabs, compact one-line rows,
 * hover highlight instead of table dividers.
 */

export interface PageListTab {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  onMouseEnter?: () => void;
}

export function PageListTabs({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: PageListTab[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-hover p-0.5",
        className,
      )}
    >
      {tabs.map((tab) => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.value)}
            onMouseEnter={tab.onMouseEnter}
            className={cn(
              "flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-2.5 text-[13px] font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none",
              "hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 [&_svg]:size-[14px]",
              selected && "bg-canvas text-foreground shadow-sm dark:bg-raised",
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function PageList({ children }: { children: React.ReactNode }) {
  return <ul className="m-0 flex list-none flex-col gap-px p-0">{children}</ul>;
}

export interface PageListSpace {
  name?: string;
  logo?: string | null;
  archivedAt?: Date | string | null;
}

export function PageListRow({
  to,
  icon,
  title,
  space,
  meta,
  metaTitle,
  onMouseEnter,
  onMouseLeave,
}: {
  to: string;
  icon: React.ReactNode;
  title: React.ReactNode;
  space?: PageListSpace | null;
  meta?: React.ReactNode;
  metaTitle?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <li>
      <Link
        to={to}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        className="group/page flex h-10 min-w-0 items-center gap-3 rounded-lg px-2.5 text-foreground no-underline transition-colors outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <span className="flex size-5 shrink-0 items-center justify-center text-[16px] leading-none text-faint [&_svg]:size-[17px]">
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className="truncate text-[14px] font-medium">{title}</span>
          {space?.name && (
            <span className="hidden min-w-0 shrink items-center gap-1.5 self-center text-[12.5px] text-faint sm:flex">
              <CustomAvatar
                component="span"
                name={space.name}
                avatarUrl={space.logo}
                type={AvatarIconType.SPACE_ICON}
                color="initials"
                variant="filled"
                size={14}
                radius={4}
                aria-hidden
              />
              <span className="truncate">{space.name}</span>
              {space.archivedAt && <span>· {t("Archived")}</span>}
            </span>
          )}
        </span>
        {meta && (
          <span
            data-slot="page-list-meta"
            title={metaTitle}
            className="flex shrink-0 items-center gap-1.5 text-[12.5px] whitespace-nowrap text-faint"
          >
            {meta}
          </span>
        )}
      </Link>
    </li>
  );
}

export function PageListLoadMore({
  onClick,
  loading,
}: {
  onClick: () => void;
  loading?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="mt-2 mb-6 flex h-8 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-transparent text-[13px] text-muted-foreground transition-colors hover:bg-hover hover:text-foreground disabled:opacity-60"
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {t("Load more")}
    </button>
  );
}
