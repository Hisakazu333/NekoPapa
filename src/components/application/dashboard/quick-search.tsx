import { useCallback, useEffect, useRef, useState } from "react";
import { SearchIcon } from "@/components/foundations/icons/app-icons";
import { Kbd } from "@/components/base/kbd/kbd";
import { cx } from "@/utils/cx";
import { isSidebarQuickSearchShortcut, sidebarQuickSearchShortcut, type SidebarSearchEntry } from "./sidebar-search";
import { WorkspaceSearchDialog } from "./workspace-search-dialog";

/** ⌘L / Ctrl+K anywhere outside a text field; registered once, by `useQuickSearch`. */
export function useQuickSearchShortcut(enabled: boolean, open: () => void) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (!isSidebarQuickSearchShortcut(event, navigator.platform)) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [contenteditable='true']"))) return;
      event.preventDefault();
      open();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, open]);
}

/**
 * The one 快速搜索 dialog of the window and its shortcut. Every field that
 * opens it (sidebar copies, the dock layout's title bar) shares this state, so
 * the shortcut never opens two. Closing returns focus to where it was.
 */
export function useQuickSearch(entries: SidebarSearchEntry[], onSelect?: (entry: SidebarSearchEntry) => boolean | void) {
  const [isOpen, setOpen] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const open = useCallback(() => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(true);
  }, []);
  useQuickSearchShortcut(true, open);
  const dialog = <WorkspaceSearchDialog open={isOpen} entries={entries}
    // A chosen result moves focus to where it leads, not back to the field.
    onSelect={(entry) => { if (onSelect?.(entry) !== false) setOpen(false); return false; }}
    onClose={() => {
      setOpen(false);
      const target = returnFocus.current;
      window.requestAnimationFrame(() => { if (target?.isConnected) target.focus(); });
    }} />;
  return { open, dialog };
}

/**
 * A field-shaped button that reads as search at a glance (border, placeholder,
 * shortcut), as in Notion's sidebar. `collapsed` leaves a 36px icon square.
 */
export function QuickSearchField({ onOpen, collapsed = false, placeholder = "搜索聊天、联系人和设置", className }: {
  onOpen: () => void;
  collapsed?: boolean;
  placeholder?: string;
  className?: string;
}) {
  const shortcut = sidebarQuickSearchShortcut(typeof navigator === "undefined" ? "" : navigator.platform);
  return <button type="button" aria-label="快速搜索" title={collapsed ? `快速搜索 ${shortcut}` : undefined}
    aria-keyshortcuts={shortcut === "⌘L" ? "Meta+L" : "Control+K"} onClick={onOpen}
    className={cx(
      "flex h-9 min-w-0 shrink-0 cursor-pointer items-center gap-2 rounded-2lg border border-border-button-default bg-background-primary-default shadow-xs transition-colors",
      "outline-none hover:border-border-button-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
      collapsed ? "w-9 justify-center px-0" : "w-full px-2.5",
      className,
    )}>
    <SearchIcon className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
    {!collapsed && <>
      <span className="min-w-0 flex-1 truncate text-start text-body-2-regular text-text-tertiary">{placeholder}</span>
      <Kbd className="shrink-0">{shortcut}</Kbd>
    </>}
  </button>;
}
