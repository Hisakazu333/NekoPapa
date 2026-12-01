import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { SettingsIcon } from "@/components/foundations/icons/app-icons";
import { cx } from "@/utils/cx";
import { DashboardAccountMenu } from "./dashboard-account-menu";
import { ToolbarIconButton } from "./toolbar-icon-button";
import { useWorkspaceSettings } from "@/components/application/settings/workspace-settings";

/**
 * Notion-style account row: the account button hugs its name, 设置 sits at
 * the right edge (also in the account menu and on ⌘, / Ctrl+,).
 */
export function DashboardSidebarFooter({ collapsed }: {
  collapsed: boolean;
}) {
  const localize = useTemplateCopy();
  const openSettings = useWorkspaceSettings();
  const shortcut = typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform) ? "⌘," : "Ctrl+,";
  return localize((
    <div className={cx("-mx-3 flex shrink-0 items-center border-t border-separator-border px-3 pt-2", collapsed ? "flex-col" : "justify-between gap-1")}>
      <DashboardAccountMenu collapsed={collapsed} onOpenSettings={openSettings} />
      {!collapsed && <ToolbarIconButton icon={SettingsIcon} label="设置" shortcut={shortcut}
        onPress={() => openSettings("general", document.activeElement instanceof HTMLElement ? document.activeElement : null)} />}
    </div>
  ));
}
