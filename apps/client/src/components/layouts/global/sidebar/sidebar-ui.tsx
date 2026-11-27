import * as React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/*
 * Notion-style sidebar primitives (Tailwind + shadcn). Rows are 30px,
 * 13.5px text, muted icons, quiet hover; actions appear on hover.
 */

export const sidebarRowClass = cn(
  "group/row relative flex h-[30px] w-full min-w-0 items-center gap-2 rounded-md px-2",
  "text-[13.5px] font-[450] text-muted-foreground no-underline select-none",
  "transition-colors duration-100 outline-none",
  "hover:bg-hover hover:text-foreground",
  "focus-visible:ring-2 focus-visible:ring-ring/40",
  "data-[active=true]:bg-selection data-[active=true]:font-medium data-[active=true]:text-foreground",
  "data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50 data-[disabled=true]:hover:bg-transparent",
);

type RowBaseProps = {
  icon?: React.ReactNode;
  label: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  trailing?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  onMouseEnter?: React.MouseEventHandler;
};

type SidebarRowProps = RowBaseProps &
  (
    | { to: string; onClick?: React.MouseEventHandler<HTMLAnchorElement> }
    | { to?: undefined; onClick?: React.MouseEventHandler<HTMLButtonElement> }
  );

function RowContent({ icon, label, trailing, actions }: RowBaseProps) {
  return (
    <>
      {icon && (
        <span className="flex size-[18px] shrink-0 items-center justify-center text-faint group-hover/row:text-muted-foreground group-data-[active=true]/row:text-foreground [&_svg]:size-[17px]">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate text-left">{label}</span>
      {trailing && (
        <span className="ml-auto flex shrink-0 items-center text-[12px] text-faint">
          {trailing}
        </span>
      )}
      {actions && (
        <span
          className="ml-auto flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover/row:opacity-100 group-focus-within/row:opacity-100"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {actions}
        </span>
      )}
    </>
  );
}

export function SidebarRow(props: SidebarRowProps) {
  const { active, disabled, className, onMouseEnter } = props;
  const dataProps = {
    "data-active": active ? "true" : undefined,
    "data-disabled": disabled ? "true" : undefined,
  };

  if (props.to && !disabled) {
    return (
      <Link
        to={props.to}
        className={cn(sidebarRowClass, className)}
        aria-current={active ? "page" : undefined}
        onClick={props.onClick as React.MouseEventHandler<HTMLAnchorElement>}
        onMouseEnter={onMouseEnter}
        {...dataProps}
      >
        <RowContent {...props} />
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={cn(sidebarRowClass, "cursor-pointer border-0 bg-transparent", className)}
      onClick={
        disabled
          ? undefined
          : (props.onClick as React.MouseEventHandler<HTMLButtonElement>)
      }
      onMouseEnter={onMouseEnter}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      {...dataProps}
    >
      <RowContent {...props} />
    </button>
  );
}

export function SidebarSection({
  label,
  actions,
  children,
  className,
}: {
  label?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-px", className)}>
      {label && (
        <div className="group/section flex h-[26px] items-center justify-between px-2 pt-1">
          <h2 className="m-0 truncate text-[12px] font-medium text-faint">
            {label}
          </h2>
          {actions && (
            <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover/section:opacity-100 group-focus-within/section:opacity-100">
              {actions}
            </div>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

export const SidebarIconButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<"button"> & { label: string; size?: "sm" | "md" }
>(function SidebarIconButton(
  { label, className, children, size = "md", ...props },
  ref,
) {
  return (
    <SidebarTooltip label={label}>
      <button
        ref={ref}
        type="button"
        aria-label={label}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors",
          "hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 outline-none",
          size === "md" ? "size-7 [&_svg]:size-[17px]" : "size-5 [&_svg]:size-[14px]",
          className,
        )}
        {...props}
      >
        {children}
      </button>
    </SidebarTooltip>
  );
});

export function SidebarTooltip({
  label,
  side = "bottom",
  children,
}: {
  label: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  children: React.ReactElement;
}) {
  return (
    <Tooltip delayDuration={400}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        sideOffset={6}
        className="z-[1000] rounded-md px-2 py-1 text-[12px]"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
