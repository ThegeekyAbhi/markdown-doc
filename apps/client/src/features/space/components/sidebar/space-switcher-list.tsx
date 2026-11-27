import { useEffect, useMemo, useRef, useState } from "react";
import { useDebouncedValue } from "@mantine/hooks";
import { useTranslation } from "react-i18next";
import { Check, LayoutGrid, Search } from "lucide-react";
import { useGetSpacesQuery } from "@/features/space/queries/space-query";
import { SpaceAvatar } from "../space-avatar";
import { cn } from "@/lib/cn";

interface Props {
  currentSlug: string;
  onSelect: (slug: string) => void;
  onNavigateAll: () => void;
}

/** Command-palette style space switcher: search field, list, footer link. */
export function SpaceSwitcherList({ currentSlug, onSelect, onNavigateAll }: Props) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [debounced] = useDebouncedValue(query.trim(), 200);
  const { data, isFetching } = useGetSpacesQuery({ query: debounced, limit: 50 });
  const spaces = useMemo(() => data?.items ?? [], [data]);
  const [highlight, setHighlight] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => setHighlight(0), [debounced]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${highlight}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [highlight]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!spaces.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((i) => (i + 1) % spaces.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((i) => (i - 1 + spaces.length) % spaces.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const space = spaces[highlight];
      if (space) onSelect(space.slug);
    }
  };

  return (
    <div className="flex flex-col">
      <label className="flex items-center gap-2 border-b border-subtle px-3">
        <Search size={14} className="shrink-0 text-faint" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          onKeyDown={onKeyDown}
          placeholder={t("Search spaces")}
          aria-label={t("Search spaces")}
          className="h-10 w-full min-w-0 border-0 bg-transparent text-[13.5px] text-foreground outline-none placeholder:text-faint"
        />
      </label>

      <div
        ref={listRef}
        role="listbox"
        aria-label={t("Spaces")}
        className="flex max-h-[280px] flex-col gap-px overflow-y-auto p-1"
      >
        <div className="px-2 pt-1.5 pb-1 text-[11.5px] font-medium text-faint">
          {t("Spaces")}
        </div>
        {spaces.length === 0 && (
          <div className="px-2 py-3 text-[13px] text-faint">
            {isFetching ? t("Loading…") : t("No space found")}
          </div>
        )}
        {spaces.map((space, index) => {
          const current = space.slug === currentSlug;
          return (
            <button
              key={space.id}
              type="button"
              role="option"
              aria-selected={current}
              data-index={index}
              onMouseEnter={() => setHighlight(index)}
              onClick={() => onSelect(space.slug)}
              className={cn(
                "flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-md border-0 bg-transparent px-2 text-left text-[13.5px] text-foreground outline-none",
                index === highlight && "bg-hover",
              )}
            >
              <SpaceAvatar name={space.name} logo={space.logo} />
              <span className="min-w-0 flex-1 truncate">{space.name}</span>
              {space.archivedAt && (
                <span className="shrink-0 text-[11.5px] text-faint">
                  {t("Archived")}
                </span>
              )}
              {current && <Check size={14} className="shrink-0 text-muted-foreground" />}
            </button>
          );
        })}
      </div>

      <div className="border-t border-subtle p-1">
        <button
          type="button"
          onClick={onNavigateAll}
          className="flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-md border-0 bg-transparent px-2 text-left text-[13px] text-muted-foreground outline-none hover:bg-hover hover:text-foreground"
        >
          <LayoutGrid size={15} className="shrink-0" />
          {t("All spaces")}
        </button>
      </div>
    </div>
  );
}
