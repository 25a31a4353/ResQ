export type CitizenTabId =
  | "my-safety"
  | "safe-places"
  | "what-to-do"
  | "prepare-family"
  | "offline-pack";

export type WorkspaceId =
  | "dashboard"
  | "map"
  | "risk"
  | "capacity"
  | "notifications"
  | "relocation"
  | "reports"
  | "dataset"
  | "replay"
  | "whatif"
  | "cases";

export const CITIZEN_TAB_IDS: CitizenTabId[] = [
  "my-safety",
  "safe-places",
  "what-to-do",
  "prepare-family",
  "offline-pack",
];

export function isCitizenTabId(value?: string | null): value is CitizenTabId {
  return Boolean(value && CITIZEN_TAB_IDS.includes(value as CitizenTabId));
}

export function citizenTabLabel(id: CitizenTabId): string {
  const labels: Record<CitizenTabId, string> = {
    "my-safety": "My Safety",
    "safe-places": "Find a Safe Place",
    "what-to-do": "What Should I Do?",
    "prepare-family": "Prepare My Family",
    "offline-pack": "Offline Pack",
  };
  return labels[id];
}

export function citizenTabShortLabel(id: CitizenTabId): string {
  const labels: Record<CitizenTabId, string> = {
    "my-safety": "My Safety",
    "safe-places": "Safe Place",
    "what-to-do": "What To Do",
    "prepare-family": "Family",
    "offline-pack": "Offline Pack",
  };
  return labels[id];
}

export const CITIZEN_DEFAULT_MAP_LAYERS: Record<string, boolean> = {
  placeLabels: true,
  nationalStates: false,
  boundaries: true,
  population: false,
  terrain: false,
  redZones: true,
  routes: true,
  exposedHabitations: false,
  facilities: true,
  hospitals: false,
  seismicOfficial: false,
  cwcGauges: false,
  floodPlains: false,
  erosionCorridors: false,
  landslideEvents: false,
  cycloneTracks: false,
  liveWeather: false,
  wind: false,
  earthquakeSensitivity: false,
  landslideSensitivity: false,
  floodSensitivity: false,
  infrastructure: false,
  gsiGeology: false,
  gsiTectonics: false,
};

const primaryIds: WorkspaceId[] = ["dashboard", "map", "risk", "capacity", "notifications"];
const historyIds: WorkspaceId[] = ["dataset", "replay", "whatif", "cases"];

export function isPrimaryWorkspace(id: WorkspaceId) {
  return primaryIds.includes(id);
}

export function workspaceSectionLabel(id: WorkspaceId) {
  if (id === "dashboard") return "Overview";
  if (id === "map") return "Map";
  if (id === "notifications") return "Notifications";
  if (historyIds.includes(id)) return "History & data";
  return "Assessment";
}

export function selectedLocationLoadingMessage(displayName: string) {
  return `Loading details for ${displayName}`;
}

export function selectedLocationFallbackMessage(requested: string) {
  return `Location "${requested}" could not be found. Showing the default India context instead.`;
}

export function locationDetailsToggleLabel(isOpen: boolean) {
  return isOpen ? "Hide full location details" : "Show full location details";
}

export function workspaceTitle(id: WorkspaceId) {
  const titles: Record<WorkspaceId, string> = {
    dashboard: "ResQ overview",
    map: "Explore the map",
    risk: "Risk assessment",
    capacity: "Site capacity",
    notifications: "Live High Alerts & Notifications",
    relocation: "Plan relocation",
    reports: "Reports",
    dataset: "Dataset Lab",
    replay: "Historical Replay",
    whatif: "What-if simulation",
    cases: "Case studies",
  };
  return titles[id];
}
