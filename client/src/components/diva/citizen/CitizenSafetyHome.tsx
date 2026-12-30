import { DivaMap, type MapData } from "@/components/diva/DivaMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import type { CitizenSafetySummary } from "@/lib/citizenSummary";
import { searchStandaloneIndiaLocations } from "@/lib/standaloneFallback";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { CITIZEN_DEFAULT_MAP_LAYERS, type CitizenTabId } from "@/pages/homeUi";
import { STATE_CONFIGURATIONS, stateConfigToLocation, type IndiaLocation } from "@shared/india";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  CloudSun,
  Compass,
  Crosshair,
  HelpCircle,
  Info,
  Loader2,
  MapPin,
  Mountain,
  PhoneCall,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Waves,
  WifiOff,
  Wind,
} from "lucide-react";
import { useMemo, useState } from "react";

export type CitizenLocationAccessMode =
  | "requesting_gps"
  | "current_location"
  | "permission_denied"
  | "browsing_other";

interface CitizenSafetyHomeProps {
  summary: CitizenSafetySummary;
  mapData: MapData;
  selectedAreaId: string;
  isLocatingGps: boolean;
  locationAccessMode?: CitizenLocationAccessMode;
  gpsLocationError?: string | null;
  onSelectArea: (id: string) => void;
  onCheckLiveGps: () => void;
  onOpenBrowseAreas?: () => void;
  onSkipGpsToBrowse?: () => void;
  onChooseManualLocation?: (loc: IndiaLocation) => void;
  onNavigateTab: (tab: CitizenTabId) => void;
  onOpenSos: () => void;
  onExitSavedPack?: () => void;
}

function hazardCardIcon(hazardType: string) {
  const key = hazardType.toUpperCase();
  if (key.includes("FLOOD") || key.includes("RAIN") || key.includes("EROSION")) return Waves;
  if (key.includes("CYCLONE")) return Wind;
  if (key.includes("LANDSLIDE")) return Mountain;
  if (key.includes("SEISMIC")) return Activity;
  if (key.includes("HEAT") || key.includes("DROUGHT")) return Sun;
  return AlertTriangle;
}

export function CitizenSafetyHome({
  summary,
  mapData,
  selectedAreaId,
  isLocatingGps,
  locationAccessMode = "browsing_other",
  gpsLocationError = null,
  onSelectArea,
  onCheckLiveGps,
  onOpenBrowseAreas,
  onSkipGpsToBrowse,
  onChooseManualLocation,
  onNavigateTab,
  onOpenSos,
  onExitSavedPack,
}: CitizenSafetyHomeProps) {
  const { tr, trCategory } = useLanguage();
  const [gateQuery, setGateQuery] = useState("");

  const stateChoices = useMemo(
    () => Object.values(STATE_CONFIGURATIONS).map(stateConfigToLocation),
    []
  );
  const liveGateSearch = trpc.diva.india.search.useQuery(
    { query: gateQuery },
    {
      enabled:
        locationAccessMode === "permission_denied" &&
        gateQuery.trim().length >= 2 &&
        summary.freshness.isOnline,
      staleTime: 10 * 60 * 1000,
      retry: 0,
    }
  );
  const gateMatches = useMemo(() => {
    if (gateQuery.trim().length < 2) return [];
    if (liveGateSearch.data && liveGateSearch.data.length > 0) return liveGateSearch.data;
    return searchStandaloneIndiaLocations(gateQuery);
  }, [gateQuery, liveGateSearch.data]);

  const helplinesSection = (
    <section className="resq-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="resq-display text-lg font-extrabold text-[#0f293a]">
            {tr("Emergency Helplines & Help")}
          </h2>
          <p className="text-xs text-[#5d7684]">
            {tr("Always confirm evacuation directions or shelter availability with local authorities.")}
          </p>
        </div>
        <Button
          type="button"
          onClick={onOpenSos}
          className="h-10 rounded-full bg-[#dc2626] px-5 text-xs font-extrabold text-white shadow-sm hover:bg-[#b91c1c]"
        >
          {tr("Send Emergency SOS")}
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.helplines.map((line) => (
          <a
            key={line.number}
            href={`tel:${line.number}`}
            className="group flex items-start gap-3 rounded-2xl border border-[#0f293a]/8 bg-[#f7fafb] p-4 transition-all hover:border-[#092230]/25 hover:bg-[#092230] hover:text-white"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#0e6d82] shadow-xs group-hover:bg-white/15 group-hover:text-[#5eead4]">
              <PhoneCall className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="resq-num text-xl font-extrabold leading-none text-[#0f293a] group-hover:text-white">
                {line.number}
              </p>
              <p className="mt-1.5 text-xs font-bold text-[#1d4257] group-hover:text-white/95">
                {tr(line.label)}
              </p>
              <p className="text-[10px] leading-snug text-[#5e7784] group-hover:text-white/75">
                {tr(line.detail)}
              </p>
            </div>
          </a>
        ))}
      </div>

      <p className="mt-3.5 text-[11px] text-[#5e7784]">
        <strong>{tr("Uncertainty note:")}</strong> {tr(summary.safetyStatus.uncertaintyNote)}
      </p>
    </section>
  );

  if (locationAccessMode === "requesting_gps") {
    return (
      <div data-testid="citizen-my-safety-view" className="space-y-6">
        <section
          data-testid="location-gate-requesting-card"
          className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#081f2c] via-[#0d2f42] to-[#13465c] p-6 text-white shadow-[0_20px_50px_rgba(8,31,44,0.18)] sm:p-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-inner">
              {isLocatingGps ? (
                <Loader2 className="h-7 w-7 animate-spin text-[#5eead4]" />
              ) : (
                <Crosshair className="h-7 w-7 text-[#5eead4]" />
              )}
            </div>
            <h1 className="resq-display mt-5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {tr("Checking your current location…")}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-white/80">
              {tr("Allow location access in your browser so ResQ shows local risks, weather, and nearby shelters only for your current location.")}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                onClick={onCheckLiveGps}
                disabled={isLocatingGps}
                className="h-11 rounded-full bg-white px-5 text-xs font-extrabold text-[#092230] shadow-md hover:bg-white/90"
              >
                <Crosshair className="mr-2 h-4 w-4 text-[#0e6d82]" />
                {tr("Retry Location Access")}
              </Button>
              {onSkipGpsToBrowse && (
                <Button
                  type="button"
                  variant="outline"
                  data-testid="skip-gps-to-browse-btn"
                  onClick={onSkipGpsToBrowse}
                  className="h-11 rounded-full border-white/25 bg-white/10 px-5 text-xs font-bold text-white hover:bg-white/20 hover:text-white"
                >
                  <Compass className="mr-2 h-4 w-4 text-[#5eead4]" />
                  {tr("Choose State or Area Instead")}
                </Button>
              )}
            </div>
          </div>
        </section>
        {helplinesSection}
      </div>
    );
  }

  if (locationAccessMode === "permission_denied") {
    return (
      <div data-testid="citizen-my-safety-view" className="space-y-6">
        <section
          data-testid="location-gate-denied-card"
          className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#081f2c] via-[#0d2f42] to-[#13465c] p-6 text-white shadow-[0_20px_50px_rgba(8,31,44,0.18)] sm:p-8"
        >
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold text-amber-200">
              <MapPin className="h-3.5 w-3.5" />
              {tr("Location access wasn't allowed")}
            </span>
            <h1 className="resq-display mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {tr("Allow your location or choose any state/area to continue")}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              {tr("Because browser location access is off or unavailable, ResQ does not force a default state. Search your village, city, or district—or pick a state below.")}
            </p>
            {gpsLocationError && (
              <p className="mt-2 text-xs font-medium text-amber-200/90">{gpsLocationError}</p>
            )}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
                <Input
                  data-testid="gate-area-search-input"
                  value={gateQuery}
                  onChange={(e) => setGateQuery(e.target.value)}
                  placeholder={tr("Search your village, town, or district...")}
                  className="h-11 rounded-2xl border-white/20 bg-white pl-10 pr-4 text-sm text-[#0f293a] placeholder:text-[#64748b]"
                />
                {gateMatches.length > 0 && (
                  <div className="mt-2 max-h-60 overflow-y-auto rounded-2xl border border-white/15 bg-white p-1.5 text-[#0f293a] shadow-2xl">
                    {gateMatches.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setGateQuery("");
                          onChooseManualLocation?.(item);
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-[#eff7f8]"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-bold text-[#0f293a]">{item.name}</span>
                          <span className="block truncate text-[11px] text-[#5d7684]">
                            {trCategory(item.category)} · {item.displayName}
                          </span>
                        </span>
                        <ArrowRight className="ml-2 h-3.5 w-3.5 shrink-0 text-[#0e6d82]" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="button"
                data-testid="gate-retry-gps-btn"
                onClick={onCheckLiveGps}
                disabled={isLocatingGps}
                className="h-11 shrink-0 rounded-2xl bg-[#5eead4] px-5 text-xs font-extrabold text-[#06202a] hover:bg-[#2dd4bf]"
              >
                <Crosshair className="mr-2 h-4 w-4" />
                {isLocatingGps ? tr("Checking GPS...") : tr("Allow & Use My Current Location")}
              </Button>
            </div>

            <div className="mt-6">
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                {tr("Or choose a covered state quickly:")}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {stateChoices.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    data-testid={`gate-state-btn-${st.name.toLowerCase().replace(/\s+/g, "-")}`}
                    onClick={() => onChooseManualLocation?.(st)}
                    className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#092230]"
                  >
                    {st.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
        {helplinesSection}
      </div>
    );
  }

  const toneStyles = {
    alert: {
      pill: "bg-[#ef4444] text-white",
      ring: "border-l-4 border-l-[#f87171] bg-white/10",
      dot: "bg-[#f87171]",
      Icon: ShieldAlert,
    },
    caution: {
      pill: "bg-[#f59e0b] text-[#1c1002]",
      ring: "border-l-4 border-l-[#fbbf24] bg-white/10",
      dot: "bg-[#fbbf24]",
      Icon: AlertTriangle,
    },
    calm: {
      pill: "bg-[#22c55e] text-[#052e16]",
      ring: "border-l-4 border-l-[#4ade80] bg-white/10",
      dot: "bg-[#4ade80]",
      Icon: CheckCircle2,
    },
    neutral: {
      pill: "bg-slate-200 text-slate-900",
      ring: "border-l-4 border-l-slate-300 bg-white/10",
      dot: "bg-slate-300",
      Icon: HelpCircle,
    },
  }[summary.safetyStatus.tone];

  const StatusIcon = toneStyles.Icon;

  const hazardGridCols =
    summary.localHazards.length <= 1
      ? "grid-cols-1"
      : summary.localHazards.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-3";

  return (
    <div data-testid="citizen-my-safety-view" className="space-y-6">
      {/* Offline or Saved Snapshot Notice */}
      {(!summary.freshness.isOnline || summary.freshness.isViewingSavedPack) && (
        <div
          role="status"
          data-testid="citizen-saved-snapshot-banner"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 shadow-xs"
        >
          <div className="flex items-start gap-2.5">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-bold">
                {tr(summary.freshness.dataStatusLabel)} · {tr(summary.freshness.lastUpdatedLabel)}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-amber-900">
                {tr(summary.freshness.offlineLimitationNote)}
              </p>
            </div>
          </div>
          {summary.freshness.isOnline && summary.freshness.isViewingSavedPack && onExitSavedPack && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onExitSavedPack}
              className="h-8 rounded-full border-amber-400 bg-white px-3.5 text-xs font-bold text-amber-950"
            >
              {tr("Return to Live Online View")}
            </Button>
          )}
        </div>
      )}

      {/* 1. ATMOSPHERIC COASTAL COMMAND HERO + INTEGRATED MAP */}
      <section
        aria-label={tr("Local safety summary")}
        className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#081f2c] via-[#0d2f42] to-[#13465c] text-white shadow-[0_20px_50px_rgba(8,31,44,0.18)]"
      >
        <div className="grid lg:grid-cols-12">
          {/* Left Column: Location Identity + Safety Tier + Weather + Primary Actions */}
          <div className="flex min-w-0 flex-col justify-between p-5 sm:p-7 lg:col-span-7">
            <div>
              {/* Scope + Freshness + GPS */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {locationAccessMode === "current_location" ? (
                    <span
                      data-testid="current-location-hero-badge"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#5eead4]/20 px-3 py-1 text-[11px] font-bold text-[#99f6e4] ring-1 ring-[#5eead4]/40"
                    >
                      <Crosshair className="h-3 w-3 text-[#5eead4]" />
                      {tr("Your Current Location")}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold text-white/95 backdrop-blur">
                      <MapPin className="h-3 w-3 text-[#5eead4]" />
                      {tr(summary.location.scopeBadge)}
                    </span>
                  )}
                  <span
                    data-testid="citizen-freshness-pill"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold text-[#99f6e4]"
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", toneStyles.dot)} />
                    {tr(summary.freshness.dataStatusLabel)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-white/70">
                    <Clock className="h-3 w-3" />
                    {tr(summary.freshness.lastUpdatedLabel)}
                  </span>
                </div>

                {locationAccessMode === "current_location" && onOpenBrowseAreas ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    data-testid="hero-browse-other-areas-btn"
                    onClick={onOpenBrowseAreas}
                    className="h-8 rounded-full border-white/20 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20 hover:text-white"
                  >
                    <Compass className="mr-1.5 h-3.5 w-3.5 text-[#5eead4]" />
                    {tr("View Other States / Areas")}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onCheckLiveGps}
                    disabled={isLocatingGps}
                    className="h-8 rounded-full border-white/20 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20 hover:text-white"
                  >
                    <Crosshair className="mr-1.5 h-3.5 w-3.5 text-[#5eead4]" />
                    {isLocatingGps ? tr("Checking GPS...") : tr("Back to My Current Location")}
                  </Button>
                )}
              </div>

              {/* Place Headline */}
              <div className="mt-5">
                <h1
                  data-testid="citizen-location-heading"
                  className="resq-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
                >
                  {summary.location.name}
                </h1>
                <p className="mt-1 text-sm font-medium text-white/70">
                  {summary.location.regionLabel}
                </p>
              </div>

              {/* Translucent Safety Signal Glass Box */}
              <div className={cn("mt-5 rounded-2xl p-4 sm:p-5 backdrop-blur-md", toneStyles.ring)}>
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/12 text-white">
                    <StatusIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-md px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider",
                          toneStyles.pill
                        )}
                      >
                        {tr(summary.safetyStatus.tier)}
                      </span>
                      <h2
                        data-testid="citizen-risk-headline"
                        className="text-base font-bold text-white sm:text-lg"
                      >
                        {tr(summary.safetyStatus.headline)}
                      </h2>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                      {tr(summary.safetyStatus.explanation)}
                    </p>
                    <p className="mt-2.5 text-[11px] leading-relaxed text-white/70">
                      <strong className="text-white/90">{tr("Coverage note:")}</strong>{" "}
                      {tr(summary.location.scopeDisclosure)}{" "}
                      {tr(summary.safetyStatus.authorityDisclaimer)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Integrated Weather Tile */}
              <div className="mt-3.5 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <CloudSun className="h-5 w-5 shrink-0 text-[#5eead4]" />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                        {tr("Local Weather Snapshot")}
                      </span>
                      <p className="resq-num text-sm font-bold text-white">
                        {summary.weather.summaryText}
                      </p>
                    </div>
                  </div>
                  {summary.weather.officialWarningHeadline && (
                    <span className="rounded-lg bg-red-500/90 px-2.5 py-1 text-[11px] font-bold text-white">
                      {summary.weather.officialWarningHeadline}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-white/65">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5eead4]" />
                  <span>{tr(summary.weather.modelledDisclaimer)}</span>
                </p>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              <Button
                type="button"
                data-testid="cta-safety-guidance"
                onClick={() => onNavigateTab("what-to-do")}
                className="h-12 justify-between rounded-2xl bg-white px-5 text-sm font-extrabold text-[#092230] shadow-md hover:bg-white/90"
              >
                <span className="flex items-center gap-2">
                  <BookOpenCheck className="h-4 w-4 text-[#0e6d82]" />
                  {tr("What Should I Do?")}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>

              <Button
                type="button"
                variant="outline"
                data-testid="cta-find-safe-place"
                onClick={() => onNavigateTab("safe-places")}
                className="h-12 justify-between rounded-2xl border-white/25 bg-white/12 px-5 text-sm font-extrabold text-white hover:bg-white/20 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#5eead4]" />
                  {tr("Find a Safe Place")}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Right Column: Seamless Dark-Framed Interactive Map */}
          <div className="flex min-w-0 flex-col border-t border-white/10 bg-[#071923] lg:col-span-5 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="min-w-0">
                <h2 className="text-xs font-bold uppercase tracking-wider text-white/90">
                  {tr("Simple Area Map")}
                </h2>
                <p className="truncate text-[11px] text-white/60">
                  {!summary.freshness.isOnline || summary.freshness.isViewingSavedPack
                    ? summary.freshness.cachedTileCount > 0
                      ? `${tr("Saved offline map snapshot")} (${summary.freshness.cachedTileCount} ${tr("map tiles cached")})`
                      : tr("Offline vector boundaries & saved shelters (live satellite tiles unavailable offline).")
                    : tr("Shows selected area, hazard context, mapped shelters, and road routes.")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("safe-places")}
                className="ml-2 shrink-0 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold text-[#99f6e4] hover:bg-white/20"
              >
                {tr("Open Shelter Map")}
              </button>
            </div>

            <div className="flex-1">
              <DivaMap
                data={mapData}
                selectedId={selectedAreaId}
                onSelect={onSelectArea}
                layers={CITIZEN_DEFAULT_MAP_LAYERS}
                opacity={0.85}
                baseStyle="muted"
                simplifiedMode
                className="h-[300px] w-full lg:h-full lg:min-h-[400px]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-white/10 bg-[#05141c] px-4 py-2.5 text-[11px] font-medium text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" /> {tr("Risk screening zone")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" /> {tr("Mapped shelter")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="h-1 w-4 rounded bg-[#38bdf8]" /> {tr("Road route")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LOCAL RISKS + CONNECTED NEXT-STEP TIMELINE */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section
          aria-label={tr("Main local hazards")}
          className="resq-card rounded-3xl p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="resq-display text-lg font-extrabold text-[#0f293a]">
                {tr("Main Risks Around This Area")}
              </h2>
              <p className="mt-0.5 text-xs text-[#5d7684]">
                {tr("Plain summary of hazards found in available records for this location.")}
              </p>
            </div>
          </div>

          {summary.localHazards.length > 0 ? (
            <div className={cn("mt-4 grid gap-3.5", hazardGridCols)}>
              {summary.localHazards.map((card) => {
                const HIcon = hazardCardIcon(card.hazardType);
                return (
                  <article
                    key={card.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#0f293a]/8 bg-[#f7fafb] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-[#0e6d82] shadow-2xs ring-1 ring-black/5">
                          <HIcon className="h-4 w-4" />
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                            card.isHistoricalOrStatic
                              ? "bg-[#e7eef1] text-[#3a5463]"
                              : "bg-[#fef3c7] text-[#92400e]"
                          )}
                        >
                          {tr(card.evidenceNatureLabel)}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-extrabold text-[#0f293a]">
                        {tr(card.title)}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#465f6e]">
                        {card.plainDescription}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-[#0f293a]/15 bg-[#f7fafb] p-4 text-xs text-[#546e7a]">
              {tr("No verified local hazard breakdown is available for this area right now. Rely on local government broadcasts and emergency authorities.")}
            </div>
          )}
        </section>

        {/* Action Timeline & Nearest Shelter Card */}
        <section className="resq-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div>
            <h2 className="resq-display text-lg font-extrabold text-[#0f293a]">
              {tr("What Should You Do Next?")}
            </h2>
            <ol className="relative mt-4 space-y-4 border-l-2 border-[#0e6d82]/20 pl-5">
              {summary.nextSteps.map((step, index) => (
                <li key={index} className="relative text-xs sm:text-sm text-[#1e3d4f]">
                  <span className="resq-num absolute -left-[29px] top-0 flex h-5 w-5 items-center justify-center rounded-full bg-[#092230] text-[10px] font-bold text-white ring-4 ring-white">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed font-medium">{tr(step)}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-5 rounded-2xl bg-[#eef5f7] p-4 text-xs text-[#3b5766]">
            <p className="font-bold uppercase tracking-wider text-[#0e6d82]">
              {tr("Nearest Shelter Status")}
            </p>
            <p className="mt-1 text-sm font-bold text-[#0f293a]">
              {tr(summary.shelters.headline)}
            </p>
            <p className="mt-1 text-[11px] text-[#526b79]">
              {tr(summary.shelters.capacityDisclosure)} · {tr(summary.shelters.routeLabel)}
            </p>
          </div>
        </section>
      </div>

      {/* 3. EMERGENCY HELPLINES STRIP */}
      {helplinesSection}
    </div>
  );
}
