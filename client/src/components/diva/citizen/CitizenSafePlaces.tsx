import { DivaMap, type MapData } from "@/components/diva/DivaMap";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import type { CitizenSafetySummary } from "@/lib/citizenSummary";
import { cn } from "@/lib/utils";
import { CITIZEN_DEFAULT_MAP_LAYERS, type CitizenTabId } from "@/pages/homeUi";
import {
  Building2,
  ExternalLink,
  Hospital,
  Info,
  MapPin,
  Navigation,
  PhoneCall,
  Route,
  ShieldCheck,
} from "lucide-react";

interface CitizenSafePlacesProps {
  summary: CitizenSafetySummary;
  mapData: MapData;
  selectedAreaId: string;
  onSelectArea: (id: string) => void;
  hasChosenLocation?: boolean;
  onNavigateTab?: (tab: CitizenTabId) => void;
}

export function CitizenSafePlaces({
  summary,
  mapData,
  selectedAreaId,
  onSelectArea,
  hasChosenLocation = true,
  onNavigateTab,
}: CitizenSafePlacesProps) {
  const { tr } = useLanguage();
  const { shelters } = summary;

  if (!hasChosenLocation) {
    return (
      <div data-testid="citizen-safe-places-view" className="space-y-5">
        <section className="rounded-[28px] bg-gradient-to-br from-[#081f2c] via-[#0d2f42] to-[#13465c] p-6 text-white shadow-[0_18px_40px_rgba(8,31,44,0.16)] sm:p-8">
          <h1 className="resq-display text-2xl font-extrabold text-white">
            {tr("Find a Safe Place")}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">
            {tr("Select an area or allow location access on My Safety to view shelters mapped near you.")}
          </p>
          {onNavigateTab && (
            <Button
              type="button"
              onClick={() => onNavigateTab("my-safety")}
              className="mt-5 h-11 rounded-full bg-white px-5 text-xs font-extrabold text-[#092230] hover:bg-white/90"
            >
              {tr("Go to My Safety")}
            </Button>
          )}
        </section>
      </div>
    );
  }

  return (
    <div data-testid="citizen-safe-places-view" className="space-y-5">
      {/* Top Safe-Place Coastal Banner & Verification Disclosures */}
      <section className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#081f2c] via-[#0d2f42] to-[#13465c] p-5 text-white shadow-[0_18px_40px_rgba(8,31,44,0.16)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#99f6e4]">
                {tr("Find a Safe Place")} · {summary.location.name}
              </p>
              <span
                data-testid="safe-places-freshness-pill"
                className="rounded-full bg-white/14 px-2.5 py-0.5 text-[10px] font-bold text-white"
              >
                {tr(summary.freshness.dataStatusLabel)} · {tr(summary.freshness.lastUpdatedLabel)}
              </span>
            </div>
            <h1 className="resq-display mt-2 text-xl font-extrabold text-white sm:text-2xl">
              {tr(shelters.headline)}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-white/80">
              {tr(shelters.routeLabel)} — {shelters.routeDetail}
            </p>
          </div>
          <a
            href="tel:1077"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-extrabold text-[#092230] shadow-sm hover:bg-white/90"
          >
            <PhoneCall className="h-3.5 w-3.5 text-[#0e6d82]" />
            {tr("Call District Helpline 1077")}
          </a>
        </div>

        {/* Honest Verification Notices */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-2xl border border-white/12 bg-white/10 p-3.5 text-xs text-white/90 backdrop-blur">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5eead4]" />
            <div>
              <p className="font-bold text-white">{tr("Capacity status")}</p>
              <p className="mt-0.5 leading-relaxed text-white/80">{tr(shelters.capacityDisclosure)}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl border border-white/12 bg-white/10 p-3.5 text-xs text-white/90 backdrop-blur">
            <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[#5eead4]" />
            <div>
              <p className="font-bold text-white">{tr("Contact & opening check")}</p>
              <p className="mt-0.5 leading-relaxed text-white/80">{tr(shelters.contactDisclosure)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Map-First Split on Desktop (Sticky Dark-Framed Map + Scrollable Shelter Directory) */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        <section className="overflow-hidden rounded-[26px] bg-[#071923] text-white shadow-[0_14px_34px_rgba(8,31,44,0.14)] lg:sticky lg:top-32 lg:col-span-7">
          <div className="border-b border-white/10 px-4 py-3">
            <h2 className="text-sm font-bold text-white">
              {tr("Shelters & Verified Route Map")}
            </h2>
            <p className="text-[11px] text-white/65">
              {!summary.freshness.isOnline || summary.freshness.isViewingSavedPack
                ? summary.freshness.cachedTileCount > 0
                  ? `${tr("Saved offline map snapshot")} (${summary.freshness.cachedTileCount} ${tr("map tiles cached")})`
                  : tr("Offline vector boundaries & saved shelters (live satellite tiles unavailable offline).")
                : tr("Displays your selected area, mapped public shelters, and road route when verified.")}
            </p>
          </div>
          <DivaMap
            data={mapData}
            selectedId={selectedAreaId}
            onSelect={onSelectArea}
            layers={CITIZEN_DEFAULT_MAP_LAYERS}
            opacity={0.85}
            baseStyle="muted"
            simplifiedMode
            className="h-[320px] lg:h-[480px]"
          />
        </section>

        <div className="space-y-4 lg:col-span-5">
          {/* Public Shelters List */}
          <section className="resq-card rounded-3xl p-4 sm:p-5">
            <h2 className="text-base font-extrabold text-[#0f293a]">
              {tr("Public Evacuation Shelter Candidates")} ({shelters.candidates.length})
            </h2>
            <p className="mt-0.5 text-xs text-[#5e7784]">
              {tr("Shelters are checked against nearby hazard zones. Even elevated shelters should be confirmed locally.")}
            </p>

            {shelters.candidates.length > 0 ? (
              <div className="mt-3.5 space-y-3">
                {shelters.candidates.map((shelter) => (
                  <article
                    key={shelter.id}
                    className="rounded-2xl border border-[#0f293a]/8 bg-[#fafcfd] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f3f6] px-2.5 py-0.5 text-[10px] font-bold text-[#0c5669]">
                          <Building2 className="h-3 w-3" />
                          {tr(shelter.roleLabel)}
                        </span>
                        <h3 className="mt-2 text-sm font-bold text-[#0f293a]">{shelter.name}</h3>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                          shelter.suitabilityStatus === "VERIFIED_CANDIDATE"
                            ? "bg-[#dcfce7] text-[#15803d]"
                            : shelter.suitabilityStatus === "CONDITIONAL"
                            ? "bg-[#fef3c7] text-[#92400e]"
                            : shelter.suitabilityStatus === "NOT_RECOMMENDED"
                            ? "bg-[#fee2e2] text-[#b91c1c]"
                            : "bg-slate-100 text-slate-600"
                        )}
                      >
                        {shelter.suitabilityStatus === "CONDITIONAL"
                          ? tr("Confirm Locally")
                          : shelter.suitabilityStatus === "NOT_RECOMMENDED"
                          ? tr("Not Recommended")
                          : shelter.suitabilityStatus === "VERIFIED_CANDIDATE"
                          ? tr("Screened")
                          : tr("Unverified")}
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#385362]">
                      {tr(shelter.suitabilityText)}
                    </p>

                    <div className="mt-3 space-y-1.5 text-xs text-[#4b6573]">
                      <p className="resq-num flex items-center gap-1.5 font-semibold text-[#0f293a]">
                        <Route className="h-3.5 w-3.5 shrink-0 text-[#0e6d82]" />
                        <span>{shelter.distanceText}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0e6d82]" />
                        <span>{tr(shelter.capacityText)}</span>
                      </p>
                      <p className="resq-num flex items-start gap-1.5 text-[11px] text-[#5e7784]">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          {shelter.latitude.toFixed(4)}, {shelter.longitude.toFixed(4)} · {tr(shelter.contactText)}
                        </span>
                      </p>
                    </div>

                    {summary.freshness.isOnline && (
                      <div className="mt-3 border-t border-[#0f293a]/7 pt-2.5">
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${shelter.latitude},${shelter.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0c5669] hover:underline"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          {tr("Open Directions in Maps")}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-3.5 rounded-2xl border border-dashed border-[#0f293a]/15 bg-[#f8fafb] p-4 text-xs text-[#4e6876]">
                {tr("No verified public shelter candidates were found in the mapped range for this location. Contact local authorities (1077 or 112) for designated safe sites.")}
              </div>
            )}
          </section>

          {/* Medical Hospitals Separated Explicitly */}
          {shelters.hospitals.length > 0 && (
            <section className="resq-card rounded-3xl p-4 sm:p-5">
              <div className="flex items-start gap-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#fef2f2] text-[#b91c1c]">
                  <Hospital className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#0f293a]">
                    {tr("Nearby Medical Hospitals (Medical Care Only)")}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#546e7a]">
                    {tr(shelters.hospitalsNote ?? "Hospitals are kept for medical emergencies and are not mass evacuation shelters.")}
                  </p>
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {shelters.hospitals.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-xl border border-[#0f293a]/7 bg-[#fafcfd] px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0f293a]">{h.name}</p>
                      <p className="resq-num text-[11px] text-[#5e7784]">{h.distanceText}</p>
                    </div>
                    <span className="ml-2 shrink-0 rounded-full bg-[#fef2f2] px-2.5 py-0.5 text-[10px] font-bold text-[#b91c1c]">
                      {tr("Medical")}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
