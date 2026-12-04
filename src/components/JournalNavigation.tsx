import type { KeyboardEvent } from "react";
import type { CSSProperties } from "react";
import { Glass, type GlassOptics } from "@samasante/liquid-glass";
import { cx, tw } from "../lib/tw";

const TAB_BAR_OPTICS: Partial<GlassOptics> = {
  frost: 18,
  saturate: 1.85,
  brightness: 0.14,
  specular: 1.15,
  bend: 0.24,
  depth: 0.35,
  curvature: 0.22,
};

const TAB_INDICATOR_OPTICS: Partial<GlassOptics> = {
  frost: 8,
  brightness: 0.24,
  specular: 1.25,
  bend: 0.2,
  depth: 0.45,
  curvature: 0.32,
};

export type TabKey = "today" | "calendar" | "custom" | "profile";

export const tabs: { id: TabKey; label: string; icon: TabKey }[] = [
  { id: "today", label: "Today", icon: "today" },
  { id: "calendar", label: "Calendar", icon: "calendar" },
  { id: "custom", label: "Custom", icon: "custom" },
  { id: "profile", label: "Profile", icon: "profile" },
];

export function FloatingTabs({
  activeTab,
  onSelect,
}: {
  activeTab: TabKey;
  onSelect: (tab: TabKey) => void;
}) {
  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab);
  return (
    <Glass
      className={tw.app.floatingTabs}
      optics={TAB_BAR_OPTICS}
      role="tablist"
      aria-label="Journal sections"
      style={{ display: "flex" }}
    >
      <Glass
        className={tw.app.tabIndicator}
        optics={TAB_INDICATOR_OPTICS}
        aria-hidden="true"
        style={{ transform: `translateX(${activeIndex * 100}%)` } as CSSProperties}
      />
      <span className={tw.app.tabSpecular} aria-hidden="true" />
      {tabs.map((tab) => (
        <TabButton
          key={tab.id}
          tab={tab}
          active={activeTab === tab.id}
          onSelect={onSelect}
        />
      ))}
    </Glass>
  );
}

function TabButton({
  tab,
  active,
  onSelect,
}: {
  tab: (typeof tabs)[number];
  active: boolean;
  onSelect: (tab: TabKey) => void;
}) {
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = tabs.findIndex((item) => item.id === tab.id);
    let nextIndex: number;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = (currentIndex + 1) % tabs.length;
        break;
      case "ArrowLeft":
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    onSelect(nextTab.id);
    document.getElementById(`nav-${nextTab.id}`)?.focus();
  }

  return (
    <button
      id={`nav-${tab.id}`}
      className={cx(
        tw.app.tabButton,
        active && tw.app.tabActive,
      )}
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={`tabpanel-${tab.id}`}
      tabIndex={active ? 0 : -1}
      onClick={() => onSelect(tab.id)}
      onKeyDown={handleKeyDown}
    >
      <TabIcon name={tab.icon} />
      <span>{tab.label}</span>
    </button>
  );
}

function TabIcon({ name }: { name: TabKey }) {
  const common = {
    "aria-hidden": true as const,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.7,
    viewBox: "0 0 24 24",
  };

  switch (name) {
    case "today":
      return (
        <svg {...common} className={tw.app.tabIcon}>
          <circle cx="12" cy="12" r="3.5" />
          <path d="M12 2.5v2m0 15v2m9.5-9.5h-2m-15 0h-2m16.2-6.7-1.4 1.4M6.7 17.3l-1.4 1.4m13.4 0-1.4-1.4M6.7 6.7 5.3 5.3" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common} className={tw.app.tabIcon}>
          <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
          <path d="M7.5 3.5v3m9-3v3M4 9.5h16M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01" />
        </svg>
      );
    case "custom":
      return (
        <svg {...common} className={tw.app.tabIcon}>
          <path d="M12 3.5a8.5 8.5 0 1 0 0 17h1.2a2 2 0 0 0 1.5-3.3 1.8 1.8 0 0 1 1.3-3h1.1A3.4 3.4 0 0 0 20.5 11 8.5 8.5 0 0 0 12 3.5Z" />
          <circle cx="7.5" cy="11" r=".8" />
          <circle cx="10" cy="7.5" r=".8" />
          <circle cx="15" cy="7.5" r=".8" />
        </svg>
      );
    case "profile":
      return (
        <svg {...common} className={tw.app.tabIcon}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
      );
  }
}
