import { EllipsisIcon, MessagesSquareIcon, SettingsIcon } from "@/components/foundations/icons/app-icons";
import type { NavigationLayout } from "@/app/navigation/navigation-layout";
import type { useAgentChatSidebar } from "@/components/application/agent-chat/use-agent-chat-sidebar";
import { DashboardAccountMenu } from "./dashboard-account-menu";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardSidebarDrawer } from "./dashboard-sidebar-drawer";
import { SidebarMoreList } from "./sidebar-more-menu";
import { SidebarPeek, type SidebarPeekController } from "./sidebar-peek";
import { WorkspaceDock } from "./workspace-dock";

/**
 * The workspace's main navigation in the layout chosen under 设置 → 外观:
 * the left sidebar (with its hover peek when hidden, and the narrow-window
 * drawer), or the bottom dock. The dock carries the sidebar's pages and
 * opens 对话 and 更多 as panels above itself. 快速搜索 is one dialog
 * (useQuickSearch): a field at the sidebar's top, or in the title bar with the dock.
 */
export function WorkspaceNavigation({ layout, sidebar, page, preferRail, sidebarHidden, peek, navOpen, setNavOpen, contained, dockPanel, onDockPanelChange, onOpenSettings, onOpenSearch }: {
  layout: NavigationLayout;
  sidebar: ReturnType<typeof useAgentChatSidebar>;
  page: string;
  preferRail: boolean;
  sidebarHidden: boolean;
  peek: SidebarPeekController;
  navOpen: boolean;
  setNavOpen: (open: boolean) => void;
  contained: boolean;
  /** The dock's open panel; finished navigation closes it. */
  dockPanel: string | null;
  onDockPanelChange: (key: string | null) => void;
  onOpenSettings: () => void;
  onOpenSearch: () => void;
}) {
  const dock = layout === "dock";
  const moreSelected = sidebar.more.entries.some((entry) => entry.id === page && !entry.pinned);
  return <>
    {!dock && <>
      {/* The browser and the tool panels (目录 / 终端 / 更改 / 文件) all fold the sidebar to its rail for room. */}
      <DashboardSidebar {...sidebar} onOpenSearch={onOpenSearch} selected={page} preferRail={preferRail} className={sidebarHidden ? "hidden" : "hidden lg:flex"} />
      <SidebarPeek peek={peek}>
        {(close) => <DashboardSidebar mobile {...sidebar} onOpenSearch={onOpenSearch} selected={page} onClose={close} className="flex" />}
      </SidebarPeek>
      <DashboardSidebarDrawer open={navOpen} contained={contained} onClose={() => setNavOpen(false)}>
        <DashboardSidebar mobile {...sidebar} onOpenSearch={onOpenSearch} selected={page} onClose={() => setNavOpen(false)} className="flex" />
      </DashboardSidebarDrawer>
    </>}
    {dock && <WorkspaceDock openPanel={dockPanel} onPanelChange={onDockPanelChange} groups={[
      { key: "pages", label: "主要页面", entries: [
        ...[...sidebar.primaryItems, ...sidebar.pinnedItems].map((item) => ({ ...item, selected: page === item.key })),
        { key: "more", label: "更多", icon: EllipsisIcon, selected: moreSelected, panel: {
          className: "w-[248px]",
          content: (close: () => void) => <SidebarMoreList entries={sidebar.more.entries} notice={sidebar.more.notice}
            onTogglePin={sidebar.more.onTogglePin} onOpened={close} place="悬浮栏" />,
        } },
      ] },
      { key: "tools", label: "工作区工具", entries: [
        { key: "conversations", label: "对话", icon: MessagesSquareIcon, panel: {
          className: "w-[360px]",
          content: () => <div className="p-1.5">{sidebar.conversations()}</div>,
        } },
        { key: "account", label: "账号", renderControl: (open, onOpenChange) => <DashboardAccountMenu collapsed placement="top" offset={10} dockState={{ open, onOpenChange }} /> },
        { key: "settings", label: "设置", icon: SettingsIcon, onSelect: () => { onDockPanelChange(null); onOpenSettings(); } },
      ] },
    ]} />}
  </>;
}
