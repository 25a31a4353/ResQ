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
}: CitizenSafetyHomeProps) {
  const { tr } = useLanguage();

  const toneStyles = {
    alert: {
      card: "border-[#f3b6b6] bg-[#fff7f7]",
      badge: "bg-[#c62828] text-white",
      iconWrap: "bg-[#fde8e8] text-[#b91c1c]",
      Icon: ShieldAlert,
    },
    caution: {
      card: "border-[#f4cf96] bg-[#fffaf0]",
      badge: "bg-[#d97706] text-white",
      iconWrap: "bg-[#fef3c7] text-[#b45309]",
      Icon: AlertTriangle,
    },
    calm: {
      card: "border-[#a7dfbc] bg-[#f4fbf6]",
      badge: "bg-[#15803d] text-white",
      iconWrap: "bg-[#dcfce7] text-[#15803d]",
      Icon: CheckCircle2,
    },
    neutral: {
      card: "border-[#cbd5e1] bg-[#f8fafc]",
      badge: "bg-[#475569] text-white",
      iconWrap: "bg-[#e2e8f0] text-[#334155]",
      Icon: HelpCircle,
    },
  }[summary.safetyStatus.tone];

  const StatusIcon = toneStyles.Icon;

  return (
    <div data-testid="citizen-my-safety-view" className="space-y-4">
      {/* Offline Banner (Honest limitation notice when disconnected) */}
      {!summary.freshness.isOnline && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
        >
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">{tr(summary.freshness.connectionLabel)}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-amber-900">
              {tr(summary.freshness.offlineLimitationNote)}
            </p>
          </div>
        </div>
      )}

      {/* 1. WHERE AM I? + WHAT IS THE RISK? */}
      <section
        aria-label={tr("Local safety summary")}
        className={cn(
          "rounded-3xl border p-4 shadow-[0_10px_28px_rgba(20,50,70,0.06)] sm:p-6",
          toneStyles.card
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#1b495e] ring-1 ring-black/8">
                <MapPin className="h-3.5 w-3.5 text-[#177087]" />
                {tr(summary.location.scopeBadge)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-medium text-[#4e6773] ring-1 ring-black/5">
                <Clock className="h-3 w-3" />
                {tr(summary.freshness.lastUpdatedLabel)}
              </span>
            </div>

            <h1
              data-testid="citizen-location-heading"
              className="mt-2.5 text-xl font-extrabold tracking-tight text-[#123347] sm:text-2xl"
            >
              {summary.location.name}
            </h1>
            <p className="text-xs font-medium text-[#496370]">{summary.location.regionLabel}</p>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onCheckLiveGps}
            disabled={isLocatingGps}
            className="h-9 rounded-xl border-[#bdd7de] bg-white px-3 text-xs font-bold text-[#14556a] hover:bg-[#edf6f8]"
          >
            <Crosshair className="mr-1.5 h-3.5 w-3.5" />
            {isLocatingGps ? tr("Checking GPS...") : tr("Use My Location")}
          </Button>
        </div>

        {/* Plain-Language Risk Status Box */}
        <div className="mt-4 rounded-2xl border border-black/8 bg-white/90 p-4">
          <div className="flex items-start gap-3">
            <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-2xl", toneStyles.iconWrap)}>
              <StatusIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide", toneStyles.badge)}>
                  {tr(summary.safetyStatus.tier)}
                </span>
                <h2
                  data-testid="citizen-risk-headline"
                  className="text-base font-bold text-[#14374b] sm:text-lg"
                >
                  {tr(summary.safetyStatus.headline)}
                </h2>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#35515f]">
                {tr(summary.safetyStatus.explanation)}
              </p>
              <p className="mt-2 text-xs text-[#5d7683]">
                <strong>{tr("Coverage note:")}</strong> {tr(summary.location.scopeDisclosure)}
              </p>
              <p className="mt-1 text-[11px] text-[#667f8c]">
                {tr(summary.safetyStatus.authorityDisclaimer)}
              </p>
            </div>
          </div>

          {/* Primary Citizen Action Buttons */}
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <Button
              type="button"
              data-testid="cta-safety-guidance"
              onClick={() => onNavigateTab("what-to-do")}
              className="h-11 justify-between rounded-xl bg-[#15455d] px-4 text-sm font-bold text-white hover:bg-[#0f3447]"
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
              className="h-11 justify-between rounded-xl border-[#96c4cf] bg-[#eef8fa] px-4 text-sm font-bold text-[#125268] hover:bg-[#dff1f5]"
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

      {/* 2. WEATHER SNAPSHOT & OFFICIAL WARNING DISTINCTION */}
      <section className="rounded-2xl border border-[#d8e6ea] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e9f5f8] text-[#177087]">
              <CloudSun className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#5a7684]">
                {tr("Local Weather Snapshot")}
              </p>
              <p className="text-sm font-bold text-[#15384f]">{summary.weather.summaryText}</p>
            </div>
          </div>
          {summary.weather.officialWarningHeadline && (
            <span className="rounded-lg bg-[#fef2f2] px-2.5 py-1 text-xs font-bold text-[#b91c1c] ring-1 ring-[#fecaca]">
              {summary.weather.officialWarningHeadline}
            </span>
          )}
        </div>
        <p className="mt-2 flex items-start gap-1.5 text-[11px] text-[#5e7784]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1d7a8e]" />
          <span>{tr(summary.weather.modelledDisclaimer)}</span>
        </p>
      </section>

      {/* 3. MAIN LOCAL HAZARDS (2-3 plain cards when evidence exists) */}
      <section aria-label={tr("Main local hazards")} className="rounded-2xl border border-[#d8e6ea] bg-white p-4 shadow-sm sm:p-5">
        <h2 className="text-base font-bold text-[#15384f]">{tr("Main Risks Around This Area")}</h2>
        <p className="mt-0.5 text-xs text-[#607986]">
          {tr("Plain summary of hazards found in available records for this location.")}
        </p>

        {summary.localHazards.length > 0 ? (
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {summary.localHazards.map((card) => (
              <article
                key={card.id}
                className="rounded-2xl border border-[#e0ebee] bg-[#f9fcfd] p-3.5"
              >
                <span
                  className={cn(
                    "inline-block rounded-full px-2 py-0.5 text-[10px] font-bold",
                    card.isHistoricalOrStatic
                      ? "bg-[#edf2f7] text-[#475569]"
                      : "bg-[#fef3c7] text-[#92400e]"
                  )}
                >
                  {tr(card.evidenceNatureLabel)}
                </span>
                <h3 className="mt-2 text-sm font-bold text-[#15384f]">{tr(card.title)}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4b6573]">
                  {card.plainDescription}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-3 rounded-xl border border-dashed border-[#cbdbe0] bg-[#f8fbfc] p-4 text-xs text-[#546e7a]">
            {tr("No verified local hazard breakdown is available for this area right now. Rely on local government broadcasts and emergency authorities.")}
          </div>
        )}
      </section>

      {/* 4. WHAT TO DO NEXT + SIMPLIFIED LOCAL MAP */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#d8e6ea] bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-base font-bold text-[#15384f]">{tr("What Should You Do Next?")}</h2>
          <ul className="mt-3 space-y-2.5">
            {summary.nextSteps.map((step, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm text-[#314e5d]">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e4f3f6] text-[11px] font-bold text-[#14657c]">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{tr(step)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 rounded-xl border border-[#e3edf0] bg-[#f7fbfc] p-3 text-xs text-[#4b6573]">
            <p className="font-bold text-[#15384f]">{tr("Nearest Shelter Status")}</p>
            <p className="mt-1">{tr(summary.shelters.headline)}</p>
            <p className="mt-1 text-[11px] text-[#647d88]">
              {tr(summary.shelters.capacityDisclosure)} · {tr(summary.shelters.routeLabel)}
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#d8e6ea] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#e8f0f2] px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-[#15384f]">{tr("Simple Area Map")}</h2>
              <p className="text-[11px] text-[#637c88]">
                {tr("Shows selected area, hazard context, mapped shelters, and road routes.")}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onNavigateTab("safe-places")}
              className="h-8 rounded-lg border-[#cde0e4] text-xs font-semibold text-[#155a70]"
            >
              {tr("Open Shelter Map")}
            </Button>
          </div>
          <DivaMap
            data={mapData}
            selectedId={selectedAreaId}
            onSelect={onSelectArea}
            layers={CITIZEN_DEFAULT_MAP_LAYERS}
            opacity={0.85}
            baseStyle="muted"
            simplifiedMode
            className="h-[260px] sm:h-[300px]"
          />
          <div className="flex flex-wrap items-center gap-3 border-t border-[#e8f0f2] bg-[#fbfdfe] px-4 py-2 text-[11px] text-[#58727e]">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#c62828]" /> {tr("Risk screening zone")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#15803d]" /> {tr("Mapped shelter")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-1 w-4 rounded bg-[#1d788d]" /> {tr("Road route")}
            </span>
          </div>
        </section>
      </div>

      {/* 5. WHERE TO FIND FURTHER HELP (Emergency Helplines + SOS) */}
      <section className="rounded-2xl border border-[#d8e6ea] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#15384f]">{tr("Emergency Helplines & Help")}</h2>
            <p className="text-xs text-[#607986]">
              {tr("Always confirm evacuation directions or shelter availability with local authorities.")}
            </p>
          </div>
          <Button
            type="button"
            onClick={onOpenSos}
            className="h-9 rounded-xl bg-[#dc2626] px-4 text-xs font-bold text-white hover:bg-[#b91c1c]"
          >
            {tr("Send Emergency SOS")}
          </Button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {summary.helplines.map((line) => (
            <a
              key={line.number}
              href={`tel:${line.number}`}
              className="flex items-start gap-2.5 rounded-xl border border-[#e0ebee] bg-[#f8fbfc] p-3 transition hover:border-[#8cc2cf] hover:bg-[#eef7f9]"
            >
              <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[#0f6b82]" />
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#12374c]">{line.number}</p>
                <p className="text-xs font-semibold text-[#2d5364]">{tr(line.label)}</p>
                <p className="text-[10px] text-[#667f8c]">{tr(line.detail)}</p>
              </div>
            </a>
          ))}
        </div>

        <p className="mt-3 text-[11px] text-[#647d88]">
          <strong>{tr("Uncertainty note:")}</strong> {tr(summary.safetyStatus.uncertaintyNote)}
        </p>
      </section>
    </div>
  );
}
