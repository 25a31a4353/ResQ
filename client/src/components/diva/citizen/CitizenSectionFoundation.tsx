import { useLanguage } from "@/contexts/LanguageContext";
import type { CitizenSafetySummary } from "@/lib/citizenSummary";
import type { CitizenTabId } from "@/pages/homeUi";
import {
  DownloadCloud,
  Info,
  WifiOff,
} from "lucide-react";

interface CitizenSectionFoundationProps {
  section: Exclude<CitizenTabId, "my-safety" | "safe-places" | "what-to-do" | "prepare-family">;
  summary: CitizenSafetySummary;
  onNavigateTab: (tab: CitizenTabId) => void;
}

/**
 * Honest introductory state for the Offline Pack section scheduled for dedicated P1 implementation.
 * Provides clear connection status without fabricating incomplete offline pack downloads.
 */
export function CitizenSectionFoundation({
  section: _section,
  summary,
}: CitizenSectionFoundationProps) {
  const { tr } = useLanguage();

  return (
    <div data-testid="citizen-offline-pack-view" className="space-y-4">
      <section className="rounded-3xl border border-[#d6e6ea] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f4f7] px-3 py-1 text-xs font-bold text-[#14657c]">
            <DownloadCloud className="h-3.5 w-3.5" />
            {tr("Offline Pack")}
          </span>
          <span className="rounded-full bg-[#f1f5f9] px-2.5 py-1 text-[11px] font-semibold text-[#475569]">
            {tr("Foundation Preview · Downloadable Safety Packs Planned in P1")}
          </span>
        </div>

        <h1 className="mt-3 text-xl font-extrabold text-[#14374b]">
          {tr("Offline Safety Information Status")}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-[#425d6b]">
          {tr("ResQ currently caches the app shell, recently viewed areas, and on-device district hazard screening automatically in your browser. One-tap downloadable IndexedDB Safety Packs for offline village map tiles and shelter packages will be added in P1.")}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#dce8ec] bg-[#f8fbfc] p-4 text-xs text-[#3b5766]">
            <p className="flex items-center gap-1.5 font-bold text-[#15384f]">
              <Info className="h-4 w-4 text-[#177087]" />
              {tr("Current Connection & Snapshot")}
            </p>
            <p className="mt-1.5 font-semibold">{tr(summary.freshness.connectionLabel)}</p>
            <p className="mt-0.5 text-[#5e7784]">{tr(summary.freshness.lastUpdatedLabel)}</p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <p className="flex items-center gap-1.5 font-bold">
              <WifiOff className="h-4 w-4 text-amber-700" />
              {tr("What Cannot Work Offline")}
            </p>
            <p className="mt-1.5 leading-relaxed text-amber-900">
              {tr(summary.freshness.offlineLimitationNote)}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
