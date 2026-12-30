import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import type { CitizenSafetySummary } from "@/lib/citizenSummary";
import {
  getAllHazardPlaybooks,
  getHazardPlaybook,
  getPlaybookStage,
  isPlaybookHazardId,
  matchSummaryHazardsToPlaybooks,
  PLAYBOOK_STAGE_IDS,
  type PlaybookHazardId,
  type PlaybookIconKey,
  type PlaybookStageId,
} from "@/lib/hazardPlaybooks";
import { cn } from "@/lib/utils";
import type { CitizenTabId } from "@/pages/homeUi";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CloudLightning,
  HardDriveDownload,
  HeartHandshake,
  Info,
  MapPin,
  Mountain,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Waves,
  Wind,
} from "lucide-react";

interface CitizenPlaybooksProps {
  summary?: CitizenSafetySummary | null;
  onNavigateTab: (tab: CitizenTabId) => void;
  initialHazardId?: string | null;
  initialStage?: PlaybookStageId;
}

const HAZARD_VISUALS: Record<
  PlaybookIconKey,
  {
    Icon: typeof Waves;
    badgeBg: string;
    iconColor: string;
    borderHover: string;
    activePill: string;
  }
> = {
  floods: {
    Icon: Waves,
    badgeBg: "bg-[#e3f3fa]",
    iconColor: "text-[#0e6b8e]",
    borderHover: "hover:border-[#6eb6d1]",
    activePill: "border-[#0e6b8e] bg-[#e3f3fa] text-[#0b4f69]",
  },
  cyclones: {
    Icon: Wind,
    badgeBg: "bg-[#e6f4f1]",
    iconColor: "text-[#0f766e]",
    borderHover: "hover:border-[#66b8af]",
    activePill: "border-[#0f766e] bg-[#e6f4f1] text-[#0b5650]",
  },
  landslides: {
    Icon: Mountain,
    badgeBg: "bg-[#fef3e2]",
    iconColor: "text-[#b45309]",
    borderHover: "hover:border-[#e3a85b]",
    activePill: "border-[#b45309] bg-[#fef3e2] text-[#7c3705]",
  },
  earthquakes: {
    Icon: Activity,
    badgeBg: "bg-[#f3ecfa]",
    iconColor: "text-[#6d28d9]",
    borderHover: "hover:border-[#b18ce9]",
    activePill: "border-[#6d28d9] bg-[#f3ecfa] text-[#4c1d95]",
  },
  "extreme-heat": {
    Icon: Sun,
    badgeBg: "bg-[#fff1e6]",
    iconColor: "text-[#c2410c]",
    borderHover: "hover:border-[#eb9768]",
    activePill: "border-[#c2410c] bg-[#fff1e6] text-[#9a3412]",
  },
  lightning: {
    Icon: CloudLightning,
    badgeBg: "bg-[#eef2ff]",
    iconColor: "text-[#3730a3]",
    borderHover: "hover:border-[#94a0eb]",
    activePill: "border-[#3730a3] bg-[#eef2ff] text-[#312e81]",
  },
};

const STAGE_META: Record<
  PlaybookStageId,
  { label: string; subLabel: string; activeStyle: string }
> = {
  before: {
    label: "Before",
    subLabel: "Prepare early",
    activeStyle: "border-[#15455d] bg-[#15455d] text-white shadow-sm",
  },
  during: {
    label: "During",
    subLabel: "Protect life now",
    activeStyle: "border-[#b45309] bg-[#b45309] text-white shadow-sm",
  },
  after: {
    label: "After",
    subLabel: "Safe recovery",
    activeStyle: "border-[#0f766e] bg-[#0f766e] text-white shadow-sm",
  },
};

export function CitizenPlaybooks({
  summary = null,
  onNavigateTab,
  initialHazardId = null,
  initialStage = "before",
}: CitizenPlaybooksProps) {
  const { language, tr } = useLanguage();

  const [selectedHazardId, setSelectedHazardId] = useState<PlaybookHazardId | null>(() =>
    isPlaybookHazardId(initialHazardId) ? initialHazardId : null
  );
  const [activeStage, setActiveStage] = useState<PlaybookStageId>(initialStage);
  const [invalidHazardRequested, setInvalidHazardRequested] = useState<boolean>(() =>
    Boolean(initialHazardId && !isPlaybookHazardId(initialHazardId))
  );

  useEffect(() => {
    if (!initialHazardId) {
      return;
    }
    if (isPlaybookHazardId(initialHazardId)) {
      setSelectedHazardId(initialHazardId);
      setInvalidHazardRequested(false);
    } else {
      setSelectedHazardId(null);
      setInvalidHazardRequested(true);
    }
  }, [initialHazardId]);

  const allPlaybooks = useMemo(() => getAllHazardPlaybooks(language), [language]);
  const matchedHazardIds = useMemo(
    () => matchSummaryHazardsToPlaybooks(summary),
    [summary]
  );

  const activePlaybook = useMemo(
    () => (selectedHazardId ? getHazardPlaybook(selectedHazardId, language) : null),
    [selectedHazardId, language]
  );
  const stageContent = useMemo(
    () => getPlaybookStage(activePlaybook, activeStage),
    [activePlaybook, activeStage]
  );

  const handleOpenHazard = (id: PlaybookHazardId) => {
    setSelectedHazardId(id);
    setActiveStage("before");
    setInvalidHazardRequested(false);
  };

  if (activePlaybook && stageContent) {
    const visual = HAZARD_VISUALS[activePlaybook.icon];
    const HazardIcon = visual.Icon;
    const isMatchedToArea = matchedHazardIds.includes(activePlaybook.id);

    return (
      <div data-testid="citizen-playbook-detail" className="space-y-4">
        {/* Back + Quick Switch Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="playbook-back-btn"
            onClick={() => setSelectedHazardId(null)}
            className="h-10 rounded-xl border-[#cde0e4] bg-white px-3.5 text-xs font-bold text-[#144a60] hover:bg-[#edf6f8]"
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            {tr("Back to all disasters")}
          </Button>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f5f8] px-3 py-1.5 text-[11px] font-semibold text-[#135c72]">
            <HardDriveDownload className="h-3.5 w-3.5" />
            {tr("Bundled on device · Opens without internet")}
          </span>
        </div>

        {/* Playbook Hero Card */}
        <section className="resq-card rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <span
                className={cn(
                  "grid h-12 w-12 shrink-0 place-items-center rounded-2xl",
                  visual.badgeBg
                )}
              >
                <HazardIcon className={cn("h-6 w-6", visual.iconColor)} />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#177087]">
                    {tr("What Should I Do?")}
                  </span>
                  {isMatchedToArea && summary && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#fff3d6] px-2.5 py-0.5 text-[11px] font-bold text-[#8b4c00]">
                      <MapPin className="h-3 w-3" />
                      {tr("Relevant to")} {summary.location.name}
                    </span>
                  )}
                </div>
                <h1
                  data-testid="playbook-detail-title"
                  className="mt-1 text-xl font-extrabold tracking-tight text-[#123347] sm:text-2xl"
                >
                  {activePlaybook.title}
                </h1>
                <p className="mt-1 text-sm text-[#425d6b]">{activePlaybook.shortSubtitle}</p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigateTab("my-safety")}
              className="h-9 rounded-xl border-[#cde0e4] bg-[#f7fbfc] px-3 text-xs font-semibold text-[#155a70] hover:bg-[#eaf4f7]"
            >
              {tr("Check Local Area Risk")}
            </Button>
          </div>

          <p className="mt-3 rounded-xl border border-[#e3edf0] bg-[#f8fbfc] px-3.5 py-2 text-xs text-[#4b6573]">
            {activePlaybook.localContextHint}
          </p>

          {/* Before / During / After Stage Switcher */}
          <div
            role="tablist"
            aria-label={tr("Playbook stages")}
            className="mt-5 grid grid-cols-3 gap-1.5 rounded-2xl bg-[#eef3f5] p-1.5"
          >
            {PLAYBOOK_STAGE_IDS.map((stageId) => {
              const meta = STAGE_META[stageId];
              const isSelected = activeStage === stageId;
              return (
                <button
                  key={stageId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`playbook-stage-${stageId}`}
                  onClick={() => setActiveStage(stageId)}
                  className={cn(
                    "min-h-[50px] rounded-xl px-2.5 py-2 text-center transition-all sm:px-4",
                    isSelected
                      ? meta.activeStyle
                      : "bg-transparent text-[#2a4a5b] hover:bg-white/75"
                  )}
                >
                  <span className="block text-sm font-extrabold">{tr(meta.label)}</span>
                  <span
                    className={cn(
                      "block text-[10px] font-medium",
                      isSelected ? "text-white/90" : "text-[#5f7986]"
                    )}
                  >
                    {tr(meta.subLabel)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Stage Summary & Action Cards */}
        <section
          data-testid={`playbook-stage-panel-${activeStage}`}
          className="resq-card rounded-3xl p-5 sm:p-6"
        >
          <div className="rounded-2xl border border-[#dcebef] bg-[#f2f9fb] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#15647a]">
              {tr(STAGE_META[activeStage].label)} · {tr(STAGE_META[activeStage].subLabel)}
            </p>
            <p
              data-testid="playbook-stage-summary"
              className="mt-1 text-sm font-bold leading-relaxed text-[#123347]"
            >
              {stageContent.summary}
            </p>
          </div>

          <h2 className="mt-5 text-base font-extrabold text-[#14374b]">
            {tr("Recommended Actions")}
          </h2>

          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {stageContent.actions.map((action, idx) => (
              <article
                key={action.id}
                className="flex flex-col rounded-2xl border border-[#dfeaee] bg-[#fbfdfe] p-4"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#15455d] text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <h3 className="text-sm font-bold leading-snug text-[#15384f]">
                    {action.title}
                  </h3>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#425d6b]">
                  {action.description}
                </p>
              </article>
            ))}
          </div>

          {/* What to Avoid / Critical Warnings + Vulnerable Care */}
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#f5c2c7] bg-[#fff6f6] p-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#b91c1c]">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{tr("What to Avoid & Critical Warnings")}</span>
              </div>
              <ul className="mt-2.5 space-y-2">
                {stageContent.avoidWarnings.map((warning, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#7f1d1d]"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#dc2626]" />
                    <span>{warning}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#bddae2] bg-[#f3fafc] p-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#135c72]">
                <HeartHandshake className="h-4 w-4 shrink-0" />
                <span>{tr("Care for Children, Elderly & Medical Needs")}</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#24495b]">
                {stageContent.vulnerableCare}
              </p>
            </div>
          </div>

          {/* Helpline + Official Disclaimer + Next Action */}
          <div className="mt-4 space-y-3 rounded-2xl border border-[#e3edf0] bg-[#f8fbfc] p-4">
            <div className="flex items-start gap-2 text-xs text-[#3b5766]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#177087]" />
              <div className="space-y-1">
                <p className="font-bold text-[#14374b]">{tr("General Safety Guidance Notice")}</p>
                <p className="leading-relaxed">
                  {tr(
                    "These playbooks provide general public-safety preparedness guidance bundled inside ResQ. They do not issue government evacuation orders or replace official District Administration, DDMA, IMD, or emergency responders."
                  )}
                </p>
                <p className="leading-relaxed text-[#4e6875]">
                  {tr(
                    "If connectivity works, call 112 (Emergency) or 1077 (District Control Room). Mobile networks may fail during severe disasters—stay calm and follow official local authorities."
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button
                type="button"
                onClick={() => onNavigateTab("safe-places")}
                className="h-10 rounded-xl bg-[#15455d] px-4 text-xs font-bold text-white hover:bg-[#0f3447]"
              >
                <ShieldCheck className="mr-1.5 h-4 w-4" />
                {tr("Find a Safe Place")}
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
              <a
                href="tel:112"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#f5c2c7] bg-[#fff5f5] px-4 text-xs font-bold text-[#b91c1c]"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                {tr("Emergency Call 112")}
              </a>
            </div>
          </div>
        </section>

        {/* Quick Switch Across All Six Hazards */}
        <section
          aria-label={tr("All six disaster playbooks")}
          className="rounded-2xl border border-[#dce8ec] bg-white p-3.5 shadow-sm"
        >
          <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#5a7684]">
            {tr("Quick Switch")}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {allPlaybooks.map((item) => {
              const itemVisual = HAZARD_VISUALS[item.icon];
              const ItemIcon = itemVisual.Icon;
              const active = item.id === activePlaybook.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenHazard(item.id)}
                  className={cn(
                    "inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? itemVisual.activePill
                      : "border-[#dfeaee] bg-[#f8fbfc] text-[#335160] hover:bg-[#edf6f8]"
                  )}
                >
                  <ItemIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.title}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div data-testid="citizen-what-to-do-view" className="space-y-5">
      {/* Intro Coastal Banner */}
      <section className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#081f2c] via-[#0d2f42] to-[#13465c] p-5 text-white shadow-[0_18px_40px_rgba(8,31,44,0.16)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-[#99f6e4]">
            <BookOpenCheck className="h-3.5 w-3.5" />
            {tr("What Should I Do?")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22c55e]/20 px-3 py-1 text-[11px] font-semibold text-[#86efac]">
            <HardDriveDownload className="h-3.5 w-3.5" />
            {tr("Bundled on device · Opens without internet")}
          </span>
        </div>

        <h1 className="resq-display mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {tr("Disaster Safety Playbooks")}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-white/80">
          {tr(
            "Practical step-by-step actions for before, during, and after six common disasters. Choose any hazard below to read clear steps."
          )}
        </p>

        {invalidHazardRequested && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-950"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              {tr(
                "Requested safety guide could not be found. Select one of the six disaster guides below."
              )}
            </span>
          </div>
        )}

        {summary && matchedHazardIds.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white backdrop-blur">
            <MapPin className="h-4 w-4 shrink-0 text-[#5eead4]" />
            <span className="font-semibold">
              {tr("Related to your selected area")} ({summary.location.name}):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {matchedHazardIds.map((hid) => {
                const matchedPb = allPlaybooks.find((item) => item.id === hid);
                if (!matchedPb) return null;
                return (
                  <button
                    key={hid}
                    type="button"
                    onClick={() => handleOpenHazard(hid)}
                    className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#092230] hover:bg-white/90"
                  >
                    {matchedPb.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Six Hazard Categories */}
      <section className="resq-card rounded-3xl p-5 sm:p-6">
        <div
          aria-label={tr("All six disaster playbooks")}
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {allPlaybooks.map((playbook) => {
            const visual = HAZARD_VISUALS[playbook.icon];
            const Icon = visual.Icon;
            const relevant = matchedHazardIds.includes(playbook.id);

            return (
              <button
                key={playbook.id}
                type="button"
                data-testid={`playbook-card-${playbook.id}`}
                onClick={() => handleOpenHazard(playbook.id)}
                className={cn(
                  "group flex min-h-[152px] flex-col justify-between rounded-2xl border border-[#dce8ec] bg-[#fbfdfe] p-4 text-left transition-all hover:bg-white hover:shadow-md",
                  visual.borderHover
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        "grid h-11 w-11 shrink-0 place-items-center rounded-2xl",
                        visual.badgeBg
                      )}
                    >
                      <Icon className={cn("h-5 w-5", visual.iconColor)} />
                    </span>
                    {relevant && summary && (
                      <span className="rounded-full bg-[#fff3d6] px-2.5 py-0.5 text-[10px] font-bold text-[#8b4c00]">
                        {tr("Relevant to")} {summary.location.name}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 text-base font-extrabold text-[#14374b]">
                    {playbook.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#4f6977]">
                    {playbook.shortSubtitle}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-bold text-[#14657c]">
                  <span>{tr("Open guide")}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Honest General Guidance Disclaimer + Helplines */}
      <section className="rounded-2xl border border-[#d8e6ea] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-start gap-2.5 text-xs text-[#3b5766]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#177087]" />
          <div className="space-y-1">
            <p className="font-bold text-[#14374b]">{tr("General Safety Guidance Notice")}</p>
            <p className="leading-relaxed">
              {tr(
                "These playbooks provide general public-safety preparedness guidance bundled inside ResQ. They do not issue government evacuation orders or replace official District Administration, DDMA, IMD, or emergency responders."
              )}
            </p>
            <p className="leading-relaxed text-[#526c79]">
              {tr(
                "If connectivity works, call 112 (Emergency) or 1077 (District Control Room). Mobile networks may fail during severe disasters—stay calm and follow official local authorities."
              )}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <Button
            type="button"
            onClick={() => onNavigateTab("safe-places")}
            className="h-10 rounded-xl bg-[#15455d] px-4 text-xs font-bold text-white hover:bg-[#0f3447]"
          >
            {tr("Find a Safe Place")}
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onNavigateTab("my-safety")}
            className="h-10 rounded-xl border-[#cde0e4] bg-white px-4 text-xs font-bold text-[#155a70] hover:bg-[#eef6f8]"
          >
            {tr("Check Local Area Risk")}
          </Button>
          <a
            href="tel:112"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#f5c2c7] bg-[#fff5f5] px-4 text-xs font-bold text-[#b91c1c]"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            {tr("Emergency Call 112")}
          </a>
        </div>
      </section>
    </div>
  );
}
