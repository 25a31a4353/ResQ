import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  computePreparednessProgress,
  DOCUMENT_CHECKLIST_ITEMS,
  getActiveSpecialCareItems,
  GO_BAG_GROUPS,
  GO_BAG_ITEMS,
  loadFamilyPreparednessState,
  resetFamilyPreparednessState,
  resolvePrepText,
  saveFamilyPreparednessState,
  SPECIAL_CARE_CATEGORIES,
  type FamilyEmergencyPlan,
  type FamilyPreparednessState,
  type PreparednessModuleId,
  type SpecialCareCategoryId,
} from "@/lib/familyPreparedness";
import { cn } from "@/lib/utils";
import type { CitizenTabId } from "@/pages/homeUi";
import {
  AlertTriangle,
  ArrowRight,
  Backpack,
  BookOpenCheck,
  CheckCircle2,
  FileCheck2,
  HardDrive,
  HeartHandshake,
  Info,
  Lock,
  PhoneCall,
  RotateCcw,
  Save,
  ShieldCheck,
  Users,
} from "lucide-react";

interface CitizenFamilyPreparednessProps {
  onNavigateTab: (tab: CitizenTabId) => void;
  initialModule?: PreparednessModuleId;
}

const MODULE_ORDER: readonly PreparednessModuleId[] = [
  "go-bag",
  "documents",
  "family-plan",
  "special-care",
] as const;

export function CitizenFamilyPreparedness({
  onNavigateTab,
  initialModule = "go-bag",
}: CitizenFamilyPreparednessProps) {
  const { language, tr } = useLanguage();

  const [state, setState] = useState<FamilyPreparednessState>(() =>
    loadFamilyPreparednessState()
  );
  const [planDraft, setPlanDraft] = useState<FamilyEmergencyPlan>(() => state.familyPlan);
  const [activeModule, setActiveModule] = useState<PreparednessModuleId>(initialModule);
  const [planSavedToast, setPlanSavedToast] = useState<boolean>(false);
  const [confirmResetScope, setConfirmResetScope] = useState<
    "all" | PreparednessModuleId | null
  >(null);
  const [expandedNoteIds, setExpandedNoteIds] = useState<Record<string, boolean>>({});

  const progress = useMemo(() => computePreparednessProgress(state), [state]);

  const hasUnsavedPlanChanges = useMemo(() => {
    const a = planDraft;
    const b = state.familyPlan;
    return (
      a.primaryContact !== b.primaryContact ||
      a.secondaryContact !== b.secondaryContact ||
      a.outOfAreaContact !== b.outOfAreaContact ||
      a.primaryMeetingPoint !== b.primaryMeetingPoint ||
      a.alternativeMeetingPoint !== b.alternativeMeetingPoint ||
      a.communicationNotes !== b.communicationNotes
    );
  }, [planDraft, state.familyPlan]);

  const persistUpdate = (updater: (prev: FamilyPreparednessState) => FamilyPreparednessState) => {
    setState((prev) => {
      const next = updater(prev);
      return saveFamilyPreparednessState(next);
    });
  };

  const toggleGoBagItem = (id: string) => {
    persistUpdate((prev) => {
      const exists = prev.goBagCheckedIds.includes(id);
      return {
        ...prev,
        goBagCheckedIds: exists
          ? prev.goBagCheckedIds.filter((item) => item !== id)
          : [...prev.goBagCheckedIds, id],
      };
    });
  };

  const updateGoBagNote = (id: string, note: string) => {
    persistUpdate((prev) => {
      const trimmed = note.slice(0, 80);
      const nextNotes = { ...prev.goBagNotes };
      if (trimmed.trim().length === 0) {
        delete nextNotes[id];
      } else {
        nextNotes[id] = trimmed;
      }
      return { ...prev, goBagNotes: nextNotes };
    });
  };

  const toggleDocumentItem = (id: string) => {
    persistUpdate((prev) => {
      const exists = prev.documentsCheckedIds.includes(id);
      return {
        ...prev,
        documentsCheckedIds: exists
          ? prev.documentsCheckedIds.filter((item) => item !== id)
          : [...prev.documentsCheckedIds, id],
      };
    });
  };

  const toggleSpecialCareCategory = (categoryId: SpecialCareCategoryId) => {
    persistUpdate((prev) => {
      const exists = prev.specialCareCategories.includes(categoryId);
      return {
        ...prev,
        specialCareCategories: exists
          ? prev.specialCareCategories.filter((c) => c !== categoryId)
          : [...prev.specialCareCategories, categoryId],
      };
    });
  };

  const toggleSpecialCareItem = (id: string) => {
    persistUpdate((prev) => {
      const exists = prev.specialCareCheckedIds.includes(id);
      return {
        ...prev,
        specialCareCheckedIds: exists
          ? prev.specialCareCheckedIds.filter((item) => item !== id)
          : [...prev.specialCareCheckedIds, id],
      };
    });
  };

  const handleSaveFamilyPlan = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    persistUpdate((prev) => ({
      ...prev,
      familyPlan: { ...planDraft },
    }));
    setPlanSavedToast(true);
  };

  const handleConfirmReset = (scope: "all" | PreparednessModuleId) => {
    const next = resetFamilyPreparednessState(scope, state);
    setState(next);
    if (scope === "all" || scope === "family-plan") {
      setPlanDraft(next.familyPlan);
      setPlanSavedToast(false);
    }
    setConfirmResetScope(null);
  };

  const activeSpecialCareItems = useMemo(
    () => getActiveSpecialCareItems(state.specialCareCategories),
    [state.specialCareCategories]
  );

  const moduleCards: Record<
    PreparednessModuleId,
    {
      title: string;
      desc: string;
      Icon: typeof Backpack;
      statusText: string;
      percent: number;
    }
  > = {
    "go-bag": {
      title: tr("Emergency Go-Bag"),
      desc: tr("Water, food, medicines, torch & essentials"),
      Icon: Backpack,
      statusText: `${progress.modules["go-bag"].completed} / ${progress.modules["go-bag"].total} ${tr("items ready")}`,
      percent: progress.modules["go-bag"].percent,
    },
    documents: {
      title: tr("Important Documents"),
      desc: tr("Checklist of key records stored waterproof"),
      Icon: FileCheck2,
      statusText: `${progress.modules.documents.completed} / ${progress.modules.documents.total} ${tr("items ready")}`,
      percent: progress.modules.documents.percent,
    },
    "family-plan": {
      title: tr("Family Emergency Plan"),
      desc: tr("Local contacts, safe meeting spots & notes"),
      Icon: Users,
      statusText: `${progress.modules["family-plan"].completed} / ${progress.modules["family-plan"].total} ${tr("fields filled")}`,
      percent: progress.modules["family-plan"].percent,
    },
    "special-care": {
      title: tr("Children, Elderly & Special Care"),
      desc: tr("Tailored readiness for children, elderly & care needs"),
      Icon: HeartHandshake,
      statusText: progress.modules["special-care"].isOptionalAndEmpty
        ? tr("Optional · Not selected")
        : `${progress.modules["special-care"].completed} / ${progress.modules["special-care"].total} ${tr("items ready")}`,
      percent: progress.modules["special-care"].percent,
    },
  };

  return (
    <div data-testid="citizen-prepare-family-view" className="manus-no-record space-y-5">
      {/* 1. ATMOSPHERIC READINESS HERO WITH SVG RING + NEXT ACTION */}
      <section className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#081f2c] via-[#0d2f42] to-[#13465c] p-5 text-white shadow-[0_18px_40px_rgba(8,31,44,0.16)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-[#99f6e4]">
            <HeartHandshake className="h-3.5 w-3.5" />
            {tr("Prepare My Family")}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold text-white/90">
              <HardDrive className="h-3.5 w-3.5 text-[#5eead4]" />
              {tr("Saved on this device only · Works offline")}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-testid="prep-reset-all-btn"
              onClick={() => setConfirmResetScope("all")}
              className="h-8 rounded-full border-white/25 bg-white/10 px-3 text-xs font-bold text-white hover:bg-red-500/80 hover:text-white"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              {tr("Reset All Data")}
            </Button>
          </div>
        </div>

        {confirmResetScope === "all" && (
          <div
            role="alert"
            data-testid="prep-confirm-reset-all"
            className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-950"
          >
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#dc2626]" />
              <span>
                {tr(
                  "Are you sure? This removes your saved checklists and family plan from this device."
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                data-testid="prep-confirm-reset-all-yes"
                onClick={() => handleConfirmReset("all")}
                className="h-8 rounded-lg bg-[#dc2626] px-3 text-xs font-bold text-white hover:bg-[#b91c1c]"
              >
                {tr("Confirm Reset")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setConfirmResetScope(null)}
                className="h-8 rounded-lg bg-white px-3 text-xs font-semibold text-[#092230]"
              >
                {tr("Cancel")}
              </Button>
            </div>
          </div>
        )}

        {/* Radial Ring + Title + Next Action */}
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative grid h-24 w-24 shrink-0 place-items-center">
            <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="9"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#5eead4"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={251.2}
                strokeDashoffset={251.2 - (251.2 * progress.overallPercent) / 100}
              />
            </svg>
            <div className="absolute text-center">
              <span className="resq-num block text-xl font-extrabold leading-none text-white">
                {progress.overallPercent}%
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold text-white/70">
                {tr("prepared")}
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="resq-display text-2xl font-extrabold text-white sm:text-3xl">
                {tr("Household Readiness")}
              </h1>
              <span
                data-testid="prep-overall-percent"
                className="resq-num rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-[#99f6e4]"
              >
                {progress.overallPercent}% {tr("prepared")} ({progress.totalCompletedUnits} / {progress.totalUnits})
              </span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-white/80">
              {tr(
                "Prepare your household before floods, cyclones, landslides, earthquakes, or extreme heat."
              )}
            </p>

            <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-white/12 bg-white/10 p-3 text-xs backdrop-blur">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5eead4]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#99f6e4]">
                  {tr("Next recommended step")}
                </p>
                <p data-testid="prep-next-recommendation" className="mt-0.5 font-semibold text-white">
                  {resolvePrepText(progress.nextRecommendation, language)}
                </p>
              </div>
            </div>

            <p className="mt-2 text-[11px] text-white/65">
              {tr(
                "General preparedness tracker only — not an official government standard, and completing items does not guarantee safety."
              )}
            </p>
          </div>
        </div>

        {/* 2. FOUR MODULE SELECTOR CARDS */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {MODULE_ORDER.map((modId) => {
            const card = moduleCards[modId];
            const Icon = card.Icon;
            const active = activeModule === modId;
            return (
              <button
                key={modId}
                type="button"
                data-testid={`prep-module-card-${modId}`}
                onClick={() => {
                  setActiveModule(modId);
                  setConfirmResetScope(null);
                }}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all",
                  active
                    ? "border-white bg-white text-[#092230] shadow-md"
                    : "border-white/15 bg-white/10 text-white hover:bg-white/16"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "grid h-8 w-8 place-items-center rounded-xl",
                        active ? "bg-[#092230] text-white" : "bg-white/15 text-[#5eead4]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span
                      data-testid={`prep-module-status-${modId}`}
                      className={cn(
                        "resq-num rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                        active ? "bg-[#e6f3f6] text-[#0c5669]" : "bg-white/15 text-white"
                      )}
                    >
                      {card.statusText}
                    </span>
                  </div>
                  <h2 className={cn("mt-2.5 text-sm font-extrabold", active ? "text-[#092230]" : "text-white")}>
                    {card.title}
                  </h2>
                  <p className={cn("mt-0.5 text-[11px] leading-relaxed", active ? "text-[#496473]" : "text-white/75")}>
                    {card.desc}
                  </p>
                </div>

                <div className={cn("mt-3 flex items-center justify-between text-[11px] font-bold", active ? "text-[#0e6d82]" : "text-[#99f6e4]")}>
                  <span>{modId === "family-plan" ? tr("Edit plan") : tr("Open module")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. ACTIVE MODULE WORKSPACE */}
      {activeModule === "go-bag" && (
        <section
          data-testid="prep-panel-go-bag"
          className="resq-card rounded-3xl p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#14374b]">
                {tr("Emergency Go-Bag")}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#4b6573]">
                {tr(
                  "Pack essentials in a sturdy grab bag near your home exit. Adjust quantities for family size and local risks."
                )}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-testid="prep-reset-go-bag-btn"
              onClick={() => setConfirmResetScope("go-bag")}
              className="h-9 rounded-xl border-[#dce8ec] px-3 text-xs font-semibold text-[#5a3b3b] hover:bg-[#fff5f5]"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              {tr("Reset Go-Bag")}
            </Button>
          </div>

          {confirmResetScope === "go-bag" && (
            <div
              role="alert"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f5c2c7] bg-[#fff5f5] p-3 text-xs text-[#7f1d1d]"
            >
              <span className="font-semibold">{tr("Reset Emergency Go-Bag checklist?")}</span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  data-testid="prep-confirm-reset-go-bag-yes"
                  onClick={() => handleConfirmReset("go-bag")}
                  className="h-8 rounded-lg bg-[#dc2626] px-3 text-xs font-bold text-white"
                >
                  {tr("Confirm Reset")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmResetScope(null)}
                  className="h-8 rounded-lg bg-white px-3 text-xs"
                >
                  {tr("Cancel")}
                </Button>
              </div>
            </div>
          )}

          <div className="mt-4 space-y-4">
            {GO_BAG_GROUPS.map((group) => {
              const items = GO_BAG_ITEMS.filter((item) => item.groupId === group.id);
              return (
                <div
                  key={group.id}
                  className="rounded-2xl border border-[#e2edf0] bg-[#fbfdfe] p-3.5 sm:p-4"
                >
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#15647a]">
                    {resolvePrepText(group.title, language)}
                  </h3>
                  <div className="mt-2.5 space-y-2.5">
                    {items.map((item) => {
                      const checked = state.goBagCheckedIds.includes(item.id);
                      const noteValue = state.goBagNotes[item.id] ?? "";
                      const noteOpen = Boolean(expandedNoteIds[item.id]) || noteValue.length > 0;
                      return (
                        <div
                          key={item.id}
                          className={cn(
                            "rounded-2xl border p-3.5 transition-colors",
                            checked
                              ? "border-[#9fd5b3] bg-[#f4fbf6]"
                              : "border-[#0f293a]/8 bg-white"
                          )}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleGoBagItem(item.id)}
                                data-testid={`prep-check-${item.id}`}
                                className="mt-1 h-4 w-4 shrink-0 accent-[#0f293a]"
                              />
                              <div className="min-w-0 flex-1">
                                <span
                                  className={cn(
                                    "block text-sm font-bold text-[#0f293a]",
                                    checked && "text-[#14532d]"
                                  )}
                                >
                                  {resolvePrepText(item.title, language)}
                                </span>
                                <span className="mt-0.5 block text-xs leading-relaxed text-[#4f6977]">
                                  {resolvePrepText(item.description, language)}
                                </span>
                                {item.quantityHint && (
                                  <span className="mt-1.5 inline-block rounded-full bg-[#eef5f7] px-2.5 py-0.5 text-[11px] font-medium text-[#0c5669]">
                                    {resolvePrepText(item.quantityHint, language)}
                                  </span>
                                )}
                              </div>
                            </label>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedNoteIds((prev) => ({
                                  ...prev,
                                  [item.id]: !noteOpen,
                                }))
                              }
                              className="ml-7 shrink-0 rounded-full border border-[#0f293a]/12 bg-[#f6f9fa] px-2.5 py-1 text-[11px] font-semibold text-[#315061] hover:bg-[#eaf1f4] sm:ml-0"
                            >
                              {noteValue.length > 0 ? tr("Edit note") : `+ ${tr("Add note")}`}
                            </button>
                          </div>

                          {noteOpen && (
                            <div className="mt-2.5 pl-7">
                              <Input
                                value={noteValue}
                                onChange={(e) => updateGoBagNote(item.id, e.target.value)}
                                aria-label={tr("Optional note (quantity or shelf location)")}
                                placeholder={tr("e.g., 12L water near main door")}
                                className="h-8 rounded-xl border-[#0f293a]/12 bg-[#f9fcfd] text-xs"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-xs text-[#597380]">
            {tr(
              "A fixed emergency kit supports quick readiness but does not guarantee safety during severe disasters."
            )}
          </p>
        </section>
      )}

      {activeModule === "documents" && (
        <section
          data-testid="prep-panel-documents"
          className="rounded-3xl border border-[#d6e6ea] bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#14374b]">
                {tr("Important Documents")}
              </h2>
              <p className="mt-0.5 text-xs text-[#4b6573]">
                {tr("Checklist of key records stored waterproof")}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmResetScope("documents")}
              className="h-9 rounded-xl border-[#dce8ec] px-3 text-xs font-semibold text-[#5a3b3b] hover:bg-[#fff5f5]"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              {tr("Reset Documents Checklist")}
            </Button>
          </div>

          {/* Mandatory Privacy Callout */}
          <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-[#f5c2c7] bg-[#fff8f8] p-3.5 text-xs text-[#7f1d1d]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#b91c1c]" />
            <div>
              <p className="font-bold">{tr("Privacy Protection — Checklist Only")}</p>
              <p className="mt-0.5 leading-relaxed">
                {tr(
                  "Do NOT enter Aadhaar numbers, bank account details, passwords, or upload personal document scans here. Keep physical documents in a sealed waterproof pouch at home."
                )}
              </p>
            </div>
          </div>

          {confirmResetScope === "documents" && (
            <div
              role="alert"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f5c2c7] bg-[#fff5f5] p-3 text-xs text-[#7f1d1d]"
            >
              <span className="font-semibold">{tr("Reset Important Documents checklist?")}</span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleConfirmReset("documents")}
                  className="h-8 rounded-lg bg-[#dc2626] px-3 text-xs font-bold text-white"
                >
                  {tr("Confirm Reset")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmResetScope(null)}
                  className="h-8 rounded-lg bg-white px-3 text-xs"
                >
                  {tr("Cancel")}
                </Button>
              </div>
            </div>
          )}

          <div className="mt-4 grid gap-2.5 md:grid-cols-2">
            {DOCUMENT_CHECKLIST_ITEMS.map((item) => {
              const checked = state.documentsCheckedIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-colors",
                    checked
                      ? "border-[#9fd5b3] bg-[#f4fbf6]"
                      : "border-[#e2edf0] bg-[#fbfdfe] hover:bg-white"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleDocumentItem(item.id)}
                    data-testid={`prep-check-${item.id}`}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#15728c]"
                  />
                  <div className="min-w-0">
                    <span className="block text-sm font-bold text-[#14374b]">
                      {resolvePrepText(item.title, language)}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-[#4f6977]">
                      {resolvePrepText(item.description, language)}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      )}

      {activeModule === "family-plan" && (
        <section
          data-testid="prep-panel-family-plan"
          className="rounded-3xl border border-[#d6e6ea] bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-[#14374b]">
                  {tr("Family Emergency Plan")}
                </h2>
                <span
                  data-testid="prep-plan-status-badge"
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                    hasUnsavedPlanChanges
                      ? "bg-amber-100 text-amber-900"
                      : state.updatedAt
                      ? "bg-[#e7f6ec] text-[#166534]"
                      : "bg-[#f1f5f9] text-[#475569]"
                  )}
                >
                  {hasUnsavedPlanChanges
                    ? tr("Unsaved changes")
                    : state.updatedAt
                    ? tr("Saved locally")
                    : tr("Not saved yet")}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#4b6573]">
                {tr(
                  "Record your household contacts and meeting points on this device. Discuss and practice this plan together in advance."
                )}
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmResetScope("family-plan")}
              className="h-9 rounded-xl border-[#dce8ec] px-3 text-xs font-semibold text-[#5a3b3b] hover:bg-[#fff5f5]"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              {tr("Clear Family Plan")}
            </Button>
          </div>

          {confirmResetScope === "family-plan" && (
            <div
              role="alert"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f5c2c7] bg-[#fff5f5] p-3 text-xs text-[#7f1d1d]"
            >
              <span className="font-semibold">{tr("Clear saved Family Emergency Plan?")}</span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleConfirmReset("family-plan")}
                  className="h-8 rounded-lg bg-[#dc2626] px-3 text-xs font-bold text-white"
                >
                  {tr("Confirm Reset")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmResetScope(null)}
                  className="h-8 rounded-lg bg-white px-3 text-xs"
                >
                  {tr("Cancel")}
                </Button>
              </div>
            </div>
          )}

          <form onSubmit={handleSaveFamilyPlan} className="mt-4 space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#15384f]">
                  {tr("Primary emergency contact")}
                </label>
                <Input
                  data-testid="plan-input-primary-contact"
                  value={planDraft.primaryContact}
                  onChange={(e) => {
                    setPlanSavedToast(false);
                    setPlanDraft((p) => ({ ...p, primaryContact: e.target.value }));
                  }}
                  placeholder={tr("e.g., Sister / Neighbour name and phone")}
                  className="h-10 rounded-xl border-[#d4e3e7] bg-[#f9fcfd] text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#15384f]">
                  {tr("Secondary emergency contact")}
                </label>
                <Input
                  data-testid="plan-input-secondary-contact"
                  value={planDraft.secondaryContact}
                  onChange={(e) => {
                    setPlanSavedToast(false);
                    setPlanDraft((p) => ({ ...p, secondaryContact: e.target.value }));
                  }}
                  placeholder={tr("e.g., Local ward volunteer or relative nearby")}
                  className="h-10 rounded-xl border-[#d4e3e7] bg-[#f9fcfd] text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#15384f]">
                  {tr("Out-of-area family contact")}
                </label>
                <Input
                  data-testid="plan-input-out-of-area-contact"
                  value={planDraft.outOfAreaContact}
                  onChange={(e) => {
                    setPlanSavedToast(false);
                    setPlanDraft((p) => ({ ...p, outOfAreaContact: e.target.value }));
                  }}
                  placeholder={tr("e.g., Relative in another city if local lines drop")}
                  className="h-10 rounded-xl border-[#d4e3e7] bg-[#f9fcfd] text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#15384f]">
                  {tr("Family meeting point near home")}
                </label>
                <Input
                  data-testid="plan-input-primary-meeting"
                  value={planDraft.primaryMeetingPoint}
                  onChange={(e) => {
                    setPlanSavedToast(false);
                    setPlanDraft((p) => ({ ...p, primaryMeetingPoint: e.target.value }));
                  }}
                  placeholder={tr("e.g., Government Primary School gate (higher ground)")}
                  className="h-10 rounded-xl border-[#d4e3e7] bg-[#f9fcfd] text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#15384f]">
                  {tr("Alternative meeting point")}
                </label>
                <Input
                  data-testid="plan-input-alt-meeting"
                  value={planDraft.alternativeMeetingPoint}
                  onChange={(e) => {
                    setPlanSavedToast(false);
                    setPlanDraft((p) => ({ ...p, alternativeMeetingPoint: e.target.value }));
                  }}
                  placeholder={tr("e.g., Block Panchayat hall outside flood lane")}
                  className="h-10 rounded-xl border-[#d4e3e7] bg-[#f9fcfd] text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#15384f]">
                  {tr("Important communication instructions")}
                </label>
                <textarea
                  rows={3}
                  data-testid="plan-input-comm-notes"
                  value={planDraft.communicationNotes}
                  onChange={(e) => {
                    setPlanSavedToast(false);
                    setPlanDraft((p) => ({ ...p, communicationNotes: e.target.value }));
                  }}
                  placeholder={tr(
                    "e.g., Send SMS if calls fail; carry daily medicines; meet before sunset"
                  )}
                  className="w-full rounded-xl border border-[#d4e3e7] bg-[#f9fcfd] p-3 text-sm text-[#14374b] focus:border-[#156d84] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Button
                type="submit"
                data-testid="prep-save-family-plan-btn"
                className="h-10 rounded-xl bg-[#15455d] px-5 text-xs font-bold text-white hover:bg-[#0f3447]"
              >
                <Save className="mr-1.5 h-4 w-4" />
                {tr("Save Family Plan")}
              </Button>

              <span className="text-xs text-[#546e7a]">
                {tr("ResQ never transmits these contacts or calls anyone automatically.")}
              </span>
            </div>

            {planSavedToast && (
              <div
                role="status"
                data-testid="prep-plan-saved-banner"
                className="flex items-center gap-2 rounded-xl border border-[#a7dfbc] bg-[#f4fbf6] px-3.5 py-2 text-xs font-semibold text-[#14532d]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{tr("Family Emergency Plan saved on this device.")}</span>
              </div>
            )}
          </form>
        </section>
      )}

      {activeModule === "special-care" && (
        <section
          data-testid="prep-panel-special-care"
          className="rounded-3xl border border-[#d6e6ea] bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#14374b]">
                {tr("Children, Elderly & Special Care")}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#4b6573]">
                {tr(
                  "Select only the categories that apply to your household. Do NOT enter private medical diagnoses."
                )}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmResetScope("special-care")}
              className="h-9 rounded-xl border-[#dce8ec] px-3 text-xs font-semibold text-[#5a3b3b] hover:bg-[#fff5f5]"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              {tr("Reset Special Care")}
            </Button>
          </div>

          {confirmResetScope === "special-care" && (
            <div
              role="alert"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f5c2c7] bg-[#fff5f5] p-3 text-xs text-[#7f1d1d]"
            >
              <span className="font-semibold">
                {tr("Reset Children, Elderly & Special Care selections?")}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleConfirmReset("special-care")}
                  className="h-8 rounded-lg bg-[#dc2626] px-3 text-xs font-bold text-white"
                >
                  {tr("Confirm Reset")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmResetScope(null)}
                  className="h-8 rounded-lg bg-white px-3 text-xs"
                >
                  {tr("Cancel")}
                </Button>
              </div>
            </div>
          )}

          {/* Category Toggles */}
          <div className="mt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#15647a]">
              {tr("Applicable Household Categories")} ({tr("Active categories:")} {state.specialCareCategories.length})
            </p>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {SPECIAL_CARE_CATEGORIES.map((cat) => {
                const selected = state.specialCareCategories.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={selected}
                    data-testid={`special-care-cat-${cat.id}`}
                    onClick={() => toggleSpecialCareCategory(cat.id)}
                    className={cn(
                      "rounded-2xl border p-3.5 text-left transition-colors",
                      selected
                        ? "border-[#156d84] bg-[#eef7f9] ring-1 ring-[#156d84]/25"
                        : "border-[#e0ebee] bg-[#fbfdfe] hover:bg-white"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-[#14374b]">
                        {resolvePrepText(cat.title, language)}
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold",
                          selected
                            ? "border-[#15455d] bg-[#15455d] text-white"
                            : "border-[#bfd3d9] bg-white text-transparent"
                        )}
                      >
                        ✓
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#4f6977]">
                      {resolvePrepText(cat.shortDesc, language)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Checklist for Selected Categories */}
          <div className="mt-5">
            <h3 className="text-sm font-extrabold text-[#14374b]">
              {tr("Practical Preparation Checklist")}
            </h3>
            {activeSpecialCareItems.length > 0 ? (
              <div className="mt-2.5 grid gap-2.5 md:grid-cols-2">
                {activeSpecialCareItems.map((item) => {
                  const checked = state.specialCareCheckedIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-colors",
                        checked
                          ? "border-[#9fd5b3] bg-[#f4fbf6]"
                          : "border-[#e2edf0] bg-[#fbfdfe] hover:bg-white"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSpecialCareItem(item.id)}
                        data-testid={`prep-check-${item.id}`}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#15728c]"
                      />
                      <div className="min-w-0">
                        <span className="block text-sm font-bold text-[#14374b]">
                          {resolvePrepText(item.title, language)}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-[#4f6977]">
                          {resolvePrepText(item.description, language)}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            ) : (
              <div className="mt-2.5 rounded-2xl border border-dashed border-[#cbdbe0] bg-[#f8fbfc] p-4 text-xs leading-relaxed text-[#506a77]">
                {tr(
                  "No special-care categories selected right now. Tap any category above if applicable to view and track specific readiness steps."
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. TRANSPARENT LOCAL STORAGE, PRIVACY & RELATED CITIZEN LINKS */}
      <section className="rounded-2xl border border-[#d8e6ea] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-start gap-2.5 text-xs text-[#3b5766]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#177087]" />
          <div className="space-y-1">
            <p className="font-bold text-[#14374b]">{tr("Local Storage & Privacy Notice")}</p>
            <p className="leading-relaxed">
              {tr(
                "Your checklists, notes, and family contacts are saved privately in browser storage on this device only. They work without an internet connection, are never sent to any server, do not sync across devices, and can be lost if browser storage is cleared."
              )}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <Button
            type="button"
            onClick={() => onNavigateTab("what-to-do")}
            className="h-10 rounded-xl bg-[#15455d] px-4 text-xs font-bold text-white hover:bg-[#0f3447]"
          >
            <BookOpenCheck className="mr-1.5 h-4 w-4" />
            {tr("View Disaster Playbooks")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onNavigateTab("safe-places")}
            className="h-10 rounded-xl border-[#cde0e4] bg-white px-4 text-xs font-bold text-[#155a70] hover:bg-[#eef6f8]"
          >
            {tr("Find a Safe Place")}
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
