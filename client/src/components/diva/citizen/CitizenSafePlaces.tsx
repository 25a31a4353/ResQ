import { DivaMap, type MapData } from "@/components/diva/DivaMap";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import type { CitizenSafetySummary } from "@/lib/citizenSummary";
import { cn } from "@/lib/utils";
import { CITIZEN_DEFAULT_MAP_LAYERS } from "@/pages/homeUi";
import {
  AlertTriangle,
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
}

export function CitizenSafePlaces({
  summary,
  mapData,
  selectedAreaId,
  onSelectArea,
}: CitizenSafePlacesProps) {
  const { tr } = useLanguage();
  const { shelters } = summary;

  return (
    <div data-testid="citizen-safe-places-view" className="space-y-4">
      {/* Top Safe-Place Summary Card */}
      <section className="rounded-3xl border border-[#d6e6ea] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#177087]">
              {tr("Find a Safe Place")} · {summary.location.name}
            </p>
            <h1 className="mt-1 text-xl font-extrabold text-[#14374b]">
              {tr(shelters.headline)}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[#4f6977]">
              {tr(shelters.routeLabel)} — {tr(shelters.routeDetail)}
            </p>
          </div>
          <a
            href="tel:1077"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#b7d9e2] bg-[#eef8fa] px-3 py-2 text-xs font-bold text-[#14586d] hover:bg-[#dff1f5]"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            {tr("Call District Helpline 1077")}
          </a>
        </div>

        {/* Honest Verification Notices */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <div className="flex items-start gap-2 rounded-xl border border-[#e3edf0] bg-[#f8fbfc] p-3 text-xs text-[#3b5766]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#177087]" />
            <div>
              <p className="font-bold text-[#15384f]">{tr("Capacity status")}</p>
              <p className="mt-0.5">{tr(shelters.capacityDisclosure)}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-[#e3edf0] bg-[#f8fbfc] p-3 text-xs text-[#3b5766]">
            <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[#177087]" />
            <div>
              <p className="font-bold text-[#15384f]">{tr("Contact & opening check")}</p>
              <p className="mt-0.5">{tr(shelters.contactDisclosure)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Simplified Interactive Map */}
      <section className="overflow-hidden rounded-2xl border border-[#d8e6ea] bg-white shadow-sm">
        <div className="border-b border-[#e8f0f2] px-4 py-3">
          <h2 className="text-sm font-bold text-[#15384f]">
            {tr("Shelters & Verified Route Map")}
          </h2>
          <p className="text-[11px] text-[#637c88]">
            {tr("Displays your selected area, mapped public shelters, and road route when verified.")}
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
          className="h-[320px] sm:h-[420px]"
        />
      </section>

      {/* Public Shelters List */}
      <section className="rounded-2xl border border-[#d8e6ea] bg-white p-4 shadow-sm sm:p-5">
        <h2 className="text-base font-bold text-[#15384f]">
          {tr("Public Evacuation Shelter Candidates")} ({shelters.candidates.length})
        </h2>
        <p className="mt-0.5 text-xs text-[#607986]">
          {tr("Shelters are checked against nearby hazard zones. Even elevated shelters should be confirmed locally.")}
        </p>

        {shelters.candidates.length > 0 ? (
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {shelters.candidates.map((shelter) => (
              <article
                key={shelter.id}
                className="flex flex-col justify-between rounded-2xl border border-[#dce8ec] bg-[#fbfdfe] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f4f7] px-2.5 py-0.5 text-[10px] font-bold text-[#15647a]">
                        <Building2 className="h-3 w-3" />
                        {tr(shelter.roleLabel)}
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-[#14374b]">{shelter.name}</h3>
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
                          : "bg-[#f1f5f9] text-[#475569]"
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
                    <p className="flex items-center gap-1.5">
                      <Route className="h-3.5 w-3.5 shrink-0 text-[#177087]" />
                      <span className="font-semibold">{shelter.distanceText}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#177087]" />
                      <span>{tr(shelter.capacityText)}</span>
                    </p>
                    <p className="flex items-start gap-1.5 text-[11px] text-[#647d88]">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        {shelter.latitude.toFixed(4)}, {shelter.longitude.toFixed(4)} · {tr(shelter.contactText)}
                      </span>
                    </p>
                  </div>
                </div>

                {summary.freshness.isOnline && (
                  <div className="mt-3 border-t border-[#e7f0f2] pt-2.5">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${shelter.latitude},${shelter.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14657c] hover:underline"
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
          <div className="mt-3 rounded-xl border border-dashed border-[#cbdbe0] bg-[#f8fbfc] p-4 text-xs text-[#4e6876]">
            {tr("No verified public shelter candidates were found in the mapped range for this location. Contact local authorities (1077 or 112) for designated safe sites.")}
          </div>
        )}
      </section>

      {/* Hospitals Separated Explicitly */}
      {shelters.hospitals.length > 0 && (
        <section className="rounded-2xl border border-[#e5eaee] bg-[#fafcfd] p-4 sm:p-5">
          <div className="flex items-start gap-2.5">
            <Hospital className="mt-0.5 h-5 w-5 shrink-0 text-[#b91c1c]" />
            <div>
              <h2 className="text-sm font-bold text-[#15384f]">
                {tr("Nearby Medical Hospitals (Medical Care Only)")}
              </h2>
              <p className="mt-0.5 text-xs text-[#546e7a]">
                {tr(shelters.hospitalsNote ?? "Hospitals are kept for medical emergencies and are not mass evacuation shelters.")}
              </p>
            </div>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {shelters.hospitals.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between rounded-xl border border-[#e2eaee] bg-white px-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#15384f]">{h.name}</p>
                  <p className="text-[11px] text-[#647d88]">{h.distanceText}</p>
                </div>
                <span className="ml-2 shrink-0 rounded bg-[#fef2f2] px-2 py-0.5 text-[10px] font-bold text-[#b91c1c]">
                  {tr("Medical")}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
