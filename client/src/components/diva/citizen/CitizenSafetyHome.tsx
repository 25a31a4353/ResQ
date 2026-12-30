import { DivaMap, type MapData } from "@/components/diva/DivaMap";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import type { CitizenSafetySummary } from "@/lib/citizenSummary";
import { cn } from "@/lib/utils";
import { CITIZEN_DEFAULT_MAP_LAYERS, type CitizenTabId } from "@/pages/homeUi";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  CloudSun,
  Crosshair,
  HelpCircle,
  Info,
  MapPin,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  WifiOff,
} from "lucide-react";

interface CitizenSafetyHomeProps {
  summary: CitizenSafetySummary;
  mapData: MapData;
  selectedAreaId: string;
  isLocatingGps: boolean;
  onSelectArea: (id: string) => void;
  onCheckLiveGps: () => void;
  onNavigateTab: (tab: CitizenTabId) => void;
  onOpenSos: () => void;
  onExitSavedPack?: () => void;
}

export function CitizenSafetyHome({
  summary,
  mapData,
  selectedAreaId,
  isLocatingGps,
  onSelectArea,
  onCheckLiveGps,
  onNavigateTab,
  onOpenSos,
  onExitSavedPack,
}: CitizenSafetyHomeProps) {
  const { tr } = useLanguage();

  const toneStyles = {
    alert: {
      topBar: "bg-[#c62828]",
      accentBox: "border-l-4 border-l-[#c62828] bg-[#fff6f6]",
      badge: "bg-[#c62828] text-white",
      iconWrap: "bg-[#fee2e2] text-[#b91c1c]",
      Icon: ShieldAlert,
    },
    caution: {
      topBar: "bg-[#d97706]",
      accentBox: "border-l-4 border-l-[#d97706] bg-[#fffaf0]",
      badge: "bg-[#d97706] text-white",
      iconWrap: "bg-[#fef3c7] text-[#b45309]",
      Icon: AlertTriangle,
    },
    calm: {
      topBar: "bg-[#15803d]",
      accentBox: "border-l-4 border-l-[#15803d] bg-[#f3fbf6]",
      badge: "bg-[#15803d] text-white",
      iconWrap: "bg-[#dcfce7] text-[#15803d]",
      Icon: CheckCircle2,
    },
    neutral: {
      topBar: "bg-[#475569]",
      accentBox: "border-l-4 border-l-[#64748b] bg-[#f5f7f9]",
      badge: "bg-[#475569] text-white",
      iconWrap: "bg-[#e2e8f0] text-[#334155]",
      Icon: HelpCircle,
    },
  }[summary.safetyStatus.tone];

  const StatusIcon = toneStyles.Icon;

  const hazardGridCols =
    summary.localHazards.length <= 1
      ? "grid-cols-1"
      : summary.localHazards.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3";

  return (
    <div data-testid="citizen-my-safety-view" className="space-y-5">
      {/* Offline or Saved Snapshot Notice */}
      {(!summary.freshness.isOnline || summary.freshness.isViewingSavedPack) && (
        <div
          role="status"
          data-testid="citizen-saved-snapshot-banner"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/80 bg-amber-50/95 px-4 py-3 text-xs text-amber-950 shadow-xs"
        >
          <div className="flex items-start gap-2.5">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-bold">
                {tr(summary.freshness.dataStatusLabel)} · {tr(summary.freshness.lastUpdatedLabel)}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-amber-900/90">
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
              className="h-8 rounded-xl border-amber-400 bg-white px-3 text-xs font-bold text-amber-950"
            >
              {tr("Return to Live Online View")}
            </Button>
          )}
        </div>
      )}

      {/* ROW 1 — ABOVE-THE-FOLD HERO: LOCATION STATUS + INTERACTIVE MAP */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section
          aria-label={tr("Local safety summary")}
          className="resq-card relative overflow-hidden rounded-3xl lg:col-span-7"
        >
          <div className={cn("h-1.5 w-full", toneStyles.topBar)} />
          <div className="p-5 sm:p-6">
            {/* Scope + Timestamp + Freshness + GPS */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#eef4f6] px-2.5 py-1 text-[11px] font-semibold text-[#184459]">
                  <MapPin className="h-3 w-3 text-[#0e6d82]" />
                  {tr(summary.location.scopeBadge)}
                </span>
                <span
                  data-testid="citizen-freshness-pill"
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-bold",
                    summary.freshness.dataStatus === "CURRENT_ONLINE_DATA"
                      ? "bg-[#e7f6ec] text-[#15803d]"
                      : summary.freshness.dataStatus === "SAVED_OFFLINE_SNAPSHOT"
                      ? "bg-[#e4f2f5] text-[#0c5669]"
                      : summary.freshness.dataStatus === "OUTDATED_SNAPSHOT"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-slate-200 text-slate-700"
                  )}
                >
                  {tr(summary.freshness.dataStatusLabel)}
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 text-[11px] font-medium text-[#5f7886]">
                  <Clock className="h-3 w-3" />
                  {tr(summary.freshness.lastUpdatedLabel)}
                </span>
              </div>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onCheckLiveGps}
                disabled={isLocatingGps}
                className="h-8 rounded-full border-[#0f293a]/15 bg-[#f8fbfc] px-3 text-xs font-semibold text-[#0f293a] hover:bg-[#eaf2f5]"
              >
                <Crosshair className="mr-1.5 h-3.5 w-3.5 text-[#0e6d82]" />
                {isLocatingGps ? tr("Checking GPS...") : tr("Use My Location")}
              </Button>
            </div>

            {/* Area Heading */}
            <div className="mt-4">
              <h1
                data-testid="citizen-location-heading"
                className="resq-display text-2xl font-extrabold text-[#0f293a] sm:text-[28px] sm:leading-tight"
              >
                {summary.location.name}
              </h1>
              <p className="mt-0.5 text-xs font-medium text-[#546d7b]">
                {summary.location.regionLabel}
              </p>
            </div>

            {/* Calm Authoritative Status Strip */}
            <div className={cn("mt-4 rounded-2xl p-4", toneStyles.accentBox)}>
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                    toneStyles.iconWrap
                  )}
                >
                  <StatusIcon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                        toneStyles.badge
                      )}
                    >
                      {tr(summary.safetyStatus.tier)}
                    </span>
                    <h2
                      data-testid="citizen-risk-headline"
                      className="text-base font-bold text-[#0f293a]"
                    >
                      {tr(summary.safetyStatus.headline)}
                    </h2>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#2c4858]">
                    {tr(summary.safetyStatus.explanation)}
                  </p>
                  <p className="mt-2 text-[11px] leading-relaxed text-[#526b79]">
                    <strong>{tr("Coverage note:")}</strong> {tr(summary.location.scopeDisclosure)}{" "}
                    {tr(summary.safetyStatus.authorityDisclaimer)}
                  </p>
                </div>
              </div>
            </div>

            {/* Inline Weather Context Strip */}
            <div className="mt-3.5 rounded-2xl border border-[#0f293a]/7 bg-[#f6f9fa] px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <CloudSun className="h-4 w-4 shrink-0 text-[#0e6d82]" />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#587280]">
                      {tr("Local Weather Snapshot")}
                    </span>
                    <p className="resq-num text-xs font-bold text-[#0f293a]">
                      {summary.weather.summaryText}
                    </p>
                  </div>
                </div>
                {summary.weather.officialWarningHeadline && (
                  <span className="rounded-lg bg-[#fef2f2] px-2.5 py-1 text-[11px] font-bold text-[#b91c1c] ring-1 ring-[#fecaca]">
                    {summary.weather.officialWarningHeadline}
                  </span>
                )}
              </div>
              <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-[#5e7784]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0e6d82]" />
                <span>{tr(summary.weather.modelledDisclaimer)}</span>
              </p>
            </div>

            {/* Primary Actions */}
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <Button
                type="button"
                data-testid="cta-safety-guidance"
                onClick={() => onNavigateTab("what-to-do")}
                className="h-11 justify-between rounded-2xl bg-[#0f293a] px-4 text-sm font-bold text-white shadow-sm hover:bg-[#173a52]"
              >
                <span className="flex items-center gap-2">
                  <BookOpenCheck className="h-4 w-4" />
                  {tr("What Should I Do?")}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>

              <Button
                type="button"
                variant="outline"
                data-testid="cta-find-safe-place"
                onClick={() => onNavigateTab("safe-places")}
                className="h-11 justify-between rounded-2xl border-[#0e6d82]/25 bg-[#ecf6f8] px-4 text-sm font-bold text-[#0c5669] hover:bg-[#dff0f4]"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  {tr("Find a Safe Place")}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>

        {/* Interactive Local Map Card Right Beside Status on Desktop */}
        <section className="resq-card flex flex-col overflow-hidden rounded-3xl lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#0f293a]/7 px-4 py-3">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#0f293a]">{tr("Simple Area Map")}</h2>
              <p className="truncate text-[11px] text-[#5c7583]">
                {!summary.freshness.isOnline || summary.freshness.isViewingSavedPack
                  ? summary.freshness.cachedTileCount > 0
                    ? `${tr("Saved offline map snapshot")} (${summary.freshness.cachedTileCount} ${tr("map tiles cached")})`
                    : tr("Offline vector boundaries & saved shelters (live satellite tiles unavailable offline).")
                  : tr("Shows selected area, hazard context, mapped shelters, and road routes.")}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onNavigateTab("safe-places")}
              className="ml-2 h-8 shrink-0 rounded-full border-[#0f293a]/15 text-xs font-semibold text-[#0c5669]"
            >
              {tr("Open Shelter Map")}
            </Button>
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
              className="h-[290px] w-full lg:h-full lg:min-h-[360px]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3.5 border-t border-[#0f293a]/7 bg-[#fafbfc] px-4 py-2.5 text-[11px] font-medium text-[#546d7b]">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#c62828]" /> {tr("Risk screening zone")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#15803d]" /> {tr("Mapped shelter")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-1 w-4 rounded bg-[#0e6d82]" /> {tr("Road route")}
            </span>
          </div>
        </section>
      </div>

      {/* ROW 2 — LOCAL HAZARDS + NEXT STEPS & NEAREST SHELTER */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section
          aria-label={tr("Main local hazards")}
          className="resq-card rounded-3xl p-5 sm:p-6 lg:col-span-7"
        >
          <h2 className="text-base font-extrabold text-[#0f293a]">
            {tr("Main Risks Around This Area")}
          </h2>
          <p className="mt-0.5 text-xs text-[#5d7684]">
            {tr("Plain summary of hazards found in available records for this location.")}
          </p>

          {summary.localHazards.length > 0 ? (
            <div className={cn("mt-3.5 grid gap-3", hazardGridCols)}>
              {summary.localHazards.map((card) => (
                <article
                  key={card.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#0f293a]/8 bg-[#f9fbfb] p-4"
                >
                  <div>
                    <span
                      className={cn(
                        "inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                        card.isHistoricalOrStatic
                          ? "bg-[#eaf0f3] text-[#425b69]"
                          : "bg-[#fef3c7] text-[#92400e]"
                      )}
                    >
                      {tr(card.evidenceNatureLabel)}
                    </span>
                    <h3 className="mt-2.5 text-sm font-bold text-[#0f293a]">
                      {tr(card.title)}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#4b6573]">
                      {card.plainDescription}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-3.5 rounded-2xl border border-dashed border-[#0f293a]/15 bg-[#f8fafb] p-4 text-xs text-[#546e7a]">
              {tr("No verified local hazard breakdown is available for this area right now. Rely on local government broadcasts and emergency authorities.")}
            </div>
          )}
        </section>

        <section className="resq-card rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <h2 className="text-base font-extrabold text-[#0f293a]">
            {tr("What Should You Do Next?")}
          </h2>
          <ul className="mt-3.5 space-y-2.5">
            {summary.nextSteps.map((step, index) => (
              <li key={index} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#274353]">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0f293a] text-[11px] font-bold text-white">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{tr(step)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 rounded-2xl border border-[#0f293a]/8 bg-[#f4f8fa] p-3.5 text-xs text-[#4b6573]">
            <p className="font-bold text-[#0f293a]">{tr("Nearest Shelter Status")}</p>
            <p className="mt-1 font-medium text-[#274353]">{tr(summary.shelters.headline)}</p>
            <p className="mt-1 text-[11px] text-[#5e7784]">
              {tr(summary.shelters.capacityDisclosure)} · {tr(summary.shelters.routeLabel)}
            </p>
          </div>
        </section>
      </div>

      {/* ROW 3 — HELPLINES & SOS */}
      <section className="resq-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#0f293a]">
              {tr("Emergency Helplines & Help")}
            </h2>
            <p className="text-xs text-[#5d7684]">
              {tr("Always confirm evacuation directions or shelter availability with local authorities.")}
            </p>
          </div>
          <Button
            type="button"
            onClick={onOpenSos}
            className="h-9 rounded-full bg-[#dc2626] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#b91c1c]"
          >
            {tr("Send Emergency SOS")}
          </Button>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {summary.helplines.map((line) => (
            <a
              key={line.number}
              href={`tel:${line.number}`}
              className="group flex items-start gap-2.5 rounded-2xl border border-[#0f293a]/8 bg-[#f8fafb] p-3.5 transition hover:border-[#0e6d82]/40 hover:bg-[#eef6f8]"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white text-[#0e6d82] shadow-2xs ring-1 ring-black/5">
                <PhoneCall className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="resq-num text-base font-extrabold leading-none text-[#0f293a]">
                  {line.number}
                </p>
                <p className="mt-1 text-xs font-bold text-[#1e4356]">{tr(line.label)}</p>
                <p className="text-[10px] leading-snug text-[#5e7784]">{tr(line.detail)}</p>
              </div>
            </a>
          ))}
        </div>

        <p className="mt-3 text-[11px] text-[#5e7784]">
          <strong>{tr("Uncertainty note:")}</strong> {tr(summary.safetyStatus.uncertaintyNote)}
        </p>
      </section>
    </div>
  );
}
