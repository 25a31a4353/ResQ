import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { citizenTabShortLabel, type CitizenTabId, type WorkspaceId } from "@/pages/homeUi";
import { BarChart3, Bell, BookOpenCheck, DownloadCloud, HeartHandshake, MapPin, Menu, ShieldAlert, ShieldCheck } from "lucide-react";

interface MobileBottomNavProps {
  mode?: "citizen" | "technical";
  activeCitizenTab?: CitizenTabId;
  onSelectCitizenTab?: (tab: CitizenTabId) => void;
  activeWorkspace?: WorkspaceId;
  notificationsCount?: number;
  tone?: "light" | "dark";
  onSelectWorkspace?: (workspace: WorkspaceId) => void;
  onOpenMore?: () => void;
}

/**
 * Mobile bottom navigation dock (visible below lg breakpoint).
 * Defaults to the 5-pillar Citizen Safety Companion navigation.
 */
export function MobileBottomNav({
  mode = "technical",
  activeCitizenTab = "my-safety",
  onSelectCitizenTab,
  activeWorkspace = "dashboard",
  notificationsCount = 0,
  tone = "light",
  onSelectWorkspace,
  onOpenMore,
}: MobileBottomNavProps) {
  const { tr } = useLanguage();
  const isDark = tone === "dark";

  if (mode === "citizen" && onSelectCitizenTab) {
    const citizenTabs: Array<{ id: CitizenTabId; icon: typeof ShieldCheck }> = [
      { id: "my-safety", icon: ShieldCheck },
      { id: "safe-places", icon: MapPin },
      { id: "what-to-do", icon: BookOpenCheck },
      { id: "prepare-family", icon: HeartHandshake },
      { id: "offline-pack", icon: DownloadCloud },
    ];

    return (
      <nav
        aria-label={tr("Citizen navigation")}
        data-testid="citizen-mobile-bottom-nav"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#0f293a]/10 bg-white/92 px-1.5 pt-1.5 pb-safe text-[#526b79] shadow-[0_-10px_28px_rgba(15,41,58,0.08)] backdrop-blur-xl lg:hidden"
      >
        {citizenTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeCitizenTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`citizen-mobile-tab-${tab.id}`}
              onClick={() => onSelectCitizenTab(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold transition-colors",
                active ? "text-[#0f293a]" : "text-[#607886] hover:text-[#0f293a]"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-all",
                  active ? "bg-[#0f293a] text-white shadow-sm" : "bg-transparent"
                )}
              >
                <Icon className="h-[17px] w-[17px]" />
              </span>
              <span className="max-w-full truncate px-1">{tr(citizenTabShortLabel(tab.id))}</span>
            </button>
          );
        })}
      </nav>
    );
  }

  const tabs: Array<{ id: WorkspaceId; label: string; icon: typeof BarChart3; badge?: number }> = [
    { id: "dashboard", label: "Home", icon: BarChart3 },
    { id: "map", label: "Map", icon: MapPin },
    { id: "notifications", label: "Alerts", icon: Bell, badge: notificationsCount },
    { id: "risk", label: "Risk", icon: ShieldAlert },
  ];

  const isMoreActive =
    activeWorkspace === "capacity" ||
    activeWorkspace === "relocation" ||
    activeWorkspace === "dataset" ||
    activeWorkspace === "replay" ||
    activeWorkspace === "whatif" ||
    activeWorkspace === "cases" ||
    activeWorkspace === "reports";

  return (
    <nav
      aria-label={tr("Mobile navigation")}
      data-testid="mobile-bottom-nav"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t px-1 pt-1.5 pb-safe backdrop-blur-xl lg:hidden",
        isDark
          ? "border-[#1d3946] bg-[#06141d]/95 text-[#9fb7be] shadow-[0_-8px_24px_rgba(0,0,0,0.45)]"
          : "border-[#dbe6e9] bg-white/95 text-[#526b79] shadow-[0_-8px_24px_rgba(20,52,70,0.08)]"
      )}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeWorkspace === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectWorkspace?.(tab.id)}
            className={cn(
              "relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors",
              active
                ? isDark
                  ? "text-[#38bdf8]"
                  : "text-[#14657c]"
                : isDark
                ? "text-[#8ea8b0] hover:text-white"
                : "text-[#637c88] hover:text-[#15384f]"
            )}
          >
            <span
              className={cn(
                "relative flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                active && (isDark ? "bg-[#0e3244]" : "bg-[#e3f3f6]")
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              {tab.badge && tab.badge > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 min-w-[16px] rounded-full bg-[#e11d48] px-1 text-center text-[9px] font-extrabold leading-4 text-white">
                  {tab.badge > 99 ? "99+" : tab.badge}
                </span>
              ) : null}
            </span>
            <span className="truncate max-w-full px-1">{tr(tab.label)}</span>
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onOpenMore?.()}
        className={cn(
          "relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors",
          isMoreActive
            ? isDark
              ? "text-[#38bdf8]"
              : "text-[#14657c]"
            : isDark
            ? "text-[#8ea8b0] hover:text-white"
            : "text-[#637c88] hover:text-[#15384f]"
        )}
      >
        <span
          className={cn(
            "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
            isMoreActive && (isDark ? "bg-[#0e3244]" : "bg-[#e3f3f6]")
          )}
        >
          <Menu className="h-[18px] w-[18px]" />
        </span>
        <span>{tr("More")}</span>
      </button>
    </nav>
  );
}
