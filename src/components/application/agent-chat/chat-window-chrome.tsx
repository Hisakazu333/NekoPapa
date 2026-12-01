import type { ReactNode, Ref } from "react";
import { AgentChatActions, type AgentChatActionsProps } from "./agent-chat-actions";
import { ChatWorkspaceHeader } from "./chat-workspace-header";

export function createChatWindowChrome({
  title,
  titleRef,
  navOpen,
  onToggleNavigation,
  hasMessages,
  windowToolbar,
  nativeWindow,
  actions,
  tabs,
}: {
  title: string;
  titleRef: Ref<HTMLElement>;
  navOpen: boolean;
  onToggleNavigation?: () => void;
  hasMessages: boolean;
  windowToolbar: boolean;
  nativeWindow: boolean;
  actions: Omit<AgentChatActionsProps, "className">;
  /** Open-chat tabs for the title bar, after back / forward. */
  tabs?: ReactNode;
}): { workspaceHeader: ReactNode; windowTabs?: ReactNode; windowActions?: ReactNode } {
  const workspaceHeader = (
    <ChatWorkspaceHeader
      title={title}
      titleRef={titleRef}
      navOpen={navOpen}
      onToggleNavigation={onToggleNavigation}
      frosted={hasMessages}
      {...actions}
      showActions={!windowToolbar}
      compact={windowToolbar}
    />
  );
  // Tabs follow back / forward in the title bar; the actions sit at its right.
  const windowTabs = windowToolbar
    ? tabs ?? <div data-tauri-drag-region={nativeWindow ? "" : undefined} className="h-full min-w-4 flex-1" />
    : undefined;
  const windowActions = windowToolbar ? <AgentChatActions {...actions} /> : undefined;

  return { workspaceHeader, windowTabs, windowActions };
}
