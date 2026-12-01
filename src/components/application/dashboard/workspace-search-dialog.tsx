import { useState, type KeyboardEvent } from "react";
import { SearchIcon } from "@/components/foundations/icons/app-icons";
import { Kbd } from "@/components/base/kbd/kbd";
import { Modal } from "@/components/base/modal/modal";
import { DashboardSidebarSearchResults } from "./dashboard-sidebar-search-results";
import { filterSidebarSearch, mergeChatTextHits, sidebarSearchOptionId, type SidebarSearchEntry } from "./sidebar-search";
import { useChatTextSearch } from "./use-chat-text-search";

/** With nothing typed: recent chats, or the workspace pages when there are none. */
function startingEntries(entries: SidebarSearchEntry[]) {
  const threads = entries.filter((entry) => entry.target.type === "thread").slice(0, 6);
  return threads.length ? threads : entries.filter((entry) => entry.target.type === "page").slice(0, 6);
}

/**
 * 快速搜索 as a centred dialog (sidebar row, ⌘L / Ctrl+K): one wide field over
 * chats and their text, contacts, pages and settings, with arrow / Enter keys.
 * Escape or a click outside closes it and focus returns to the trigger.
 */
export function WorkspaceSearchDialog({ open, entries, onSelect, onClose }: {
  open: boolean;
  entries: SidebarSearchEntry[];
  onSelect?: (entry: SidebarSearchEntry) => boolean | void;
  onClose: () => void;
}) {
  return <Modal isOpen={open} onOpenChange={(next) => { if (!next) onClose(); }} size="lg" aria-label="快速搜索"
    overlayClassName="items-start pt-[12dvh]" className="gap-0 p-0">
    {open && <SearchBody entries={entries} onSelect={onSelect} onClose={onClose} />}
  </Modal>;
}

function SearchBody({ entries, onSelect, onClose }: {
  entries: SidebarSearchEntry[];
  onSelect?: (entry: SidebarSearchEntry) => boolean | void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const chatTextHits = useChatTextSearch(query);
  const searching = Boolean(query.trim());
  const results = searching ? mergeChatTextHits(filterSidebarSearch(entries, query), entries, chatTextHits) : startingEntries(entries);
  const choose = (entry: SidebarSearchEntry) => { if (onSelect?.(entry) !== false) onClose(); };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && results.length) {
      event.preventDefault();
      setActive((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp" && results.length) {
      event.preventDefault();
      setActive((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      choose(results[active]);
    }
  };

  return <div className="flex flex-col">
    <div className="flex items-center gap-3 border-b border-separator-border px-5 py-4">
      <SearchIcon className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
      <input type="search" role="combobox" aria-label="快速搜索" aria-autocomplete="list" aria-controls="sidebar-search-results"
        aria-expanded={results.length > 0} autoFocus value={query} placeholder="搜索聊天、联系人、页面和设置"
        aria-activedescendant={results[active] ? sidebarSearchOptionId(results[active].id) : undefined}
        onChange={(event) => { setQuery(event.target.value); setActive(0); }} onKeyDown={onKeyDown}
        className="min-w-0 flex-1 bg-transparent text-headline-regular text-text-primary outline-none placeholder:text-text-tertiary [&::-webkit-search-cancel-button]:hidden" />
      <Kbd>Esc</Kbd>
    </div>
    <div className="p-2">
      {searching || results.length
        ? <DashboardSidebarSearchResults entries={results} activeIndex={active} onSelect={choose} />
        : <p className="px-2 py-6 text-center text-body-2-regular text-text-tertiary">输入关键词，搜索会话内容、联系人名称和设置。</p>}
    </div>
  </div>;
}
