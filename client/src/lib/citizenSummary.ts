import type { DecisionTier, EvidenceHierarchyLevel, ResQDecisionContext } from "@shared/decisionEngine";
import type { EvacuationFacility, HazardType } from "@shared/hazards";
import type { IndiaLocationContext } from "@shared/india";
import { resolveCanonicalDecisionState } from "@/components/diva/canonicalDecisionUi";

export type CitizenRiskTone = "alert" | "caution" | "calm" | "neutral";

export type CitizenScopeType = "LOCALITY" | "DISTRICT" | "STATE" | "UNSPECIFIED";

export type CitizenDataFreshnessStatus =
  | "CURRENT_ONLINE_DATA"
  | "SAVED_OFFLINE_SNAPSHOT"
  | "OUTDATED_SNAPSHOT"
  | "UNAVAILABLE_DATA";

export interface CitizenOfflinePackContextMeta {
  packId: string;
  downloadedAt: string;
  cachedTileCount: number;
  isViewingSavedPack: boolean;
}

export interface CitizenHazardCard {
  id: string;
  hazardType: string;
  title: string;
  plainDescription: string;
  evidenceNatureLabel: string;
  isHistoricalOrStatic: boolean;
}

export interface CitizenShelterOption {
  id: string;
  name: string;
  roleLabel: string;
  suitabilityStatus: "VERIFIED_CANDIDATE" | "CONDITIONAL" | "NOT_RECOMMENDED" | "UNKNOWN";
  suitabilityText: string;
  capacityText: string;
  distanceText: string;
  isRoadRoute: boolean;
  contactText: string;
  latitude: number;
  longitude: number;
}

export interface CitizenHospitalInfo {
  id: string;
  name: string;
  distanceText: string;
  note: string;
  latitude: number;
  longitude: number;
}

export interface CitizenHelpline {
  number: string;
  label: string;
  detail: string;
}

export interface CitizenSafetySummary {
  location: {
    name: string;
    regionLabel: string;
    scopeType: CitizenScopeType;
    scopeBadge: string;
    scopeDisclosure: string;
    latitude: number;
    longitude: number;
  };
  safetyStatus: {
    tier: DecisionTier;
    tone: CitizenRiskTone;
    headline: string;
    explanation: string;
    uncertaintyNote: string;
    authorityDisclaimer: string;
  };
  localHazards: CitizenHazardCard[];
  weather: {
    available: boolean;
    temperatureC: number | null;
    precipitationMm: number | null;
    description: string | null;
    summaryText: string;
    modelledDisclaimer: string;
    officialWarningHeadline: string | null;
  };
  shelters: {
    overallStatus:
      | "CANDIDATE_AVAILABLE"
      | "CONDITIONAL_ONLY"
      | "UNSAFE_CONFLICT"
      | "NONE_MAPPED"
      | "BASELINE_NOT_REQUIRED"
      | "UNAVAILABLE";
    headline: string;
    primaryRecommendation: CitizenShelterOption | null;
    routeLabel: string;
    routeDetail: string;
    capacityDisclosure: string;
    contactDisclosure: string;
    hospitalsNote: string | null;
    candidates: CitizenShelterOption[];
    hospitals: CitizenHospitalInfo[];
  };
  freshness: {
    isOnline: boolean;
    dataStatus: CitizenDataFreshnessStatus;
    dataStatusLabel: string;
    weatherStatus: CitizenDataFreshnessStatus;
    isViewingSavedPack: boolean;
    packDownloadedAt: string | null;
    cachedTileCount: number;
    lastUpdatedAt: string | null;
    lastUpdatedLabel: string;
    connectionLabel: string;
    offlineLimitationNote: string;
  };
  nextSteps: string[];
  helplines: CitizenHelpline[];
}

export const PUBLIC_EMERGENCY_HELPLINES: CitizenHelpline[] = [
  { number: "112", label: "National Emergency", detail: "Police, Fire & Immediate Rescue" },
  { number: "1070", label: "State Disaster Helpline", detail: "State Emergency Operations Centre" },
  { number: "1077", label: "District Control Room", detail: "Local shelter open status & evacuations" },
  { number: "108", label: "Medical Ambulance", detail: "Emergency medical transport" },
];

const HAZARD_TITLES: Record<string, string> = {
  FLOOD: "Flood & Rising Water",
  LANDSLIDE: "Landslide & Hillslope Slip",
  CYCLONE: "Cyclone & Coastal Winds",
  EXTREME_RAINFALL: "Heavy Rainfall",
  SEISMIC: "Earthquake Zone Context",
  DROUGHT: "Dry Spell & Water Scarcity",
  EXTREME_HEAT: "Extreme Heat",
  RIVERBANK_EROSION: "Riverbank Erosion",
  WILDFIRE: "Forest & Brush Fire",
};

function plainHazardTitle(hazard?: string | null): string {
  if (!hazard) return "Local Hazard Information";
  const key = hazard.toUpperCase();
  return HAZARD_TITLES[key] ?? hazard.replace(/_/g, " ");
}

function classifyEvidenceNature(level?: EvidenceHierarchyLevel, hazard?: HazardType): {
  label: string;
  isHistoricalOrStatic: boolean;
} {
  if (hazard === "SEISMIC" || level === "STATIC_REGULATORY_REFERENCE") {
    return {
      label: "Static seismic/zone baseline — not an active event",
      isHistoricalOrStatic: true,
    };
  }
  switch (level) {
    case "ACTIVE_OFFICIAL_WARNING":
      return { label: "Official advisory feed", isHistoricalOrStatic: false };
    case "ACTIVE_OBSERVED_HAZARD":
    case "RECENT_OBSERVED_EVENT":
      return { label: "Observed hazard indicator", isHistoricalOrStatic: false };
    case "CURRENT_OFFICIAL_FORECAST":
      return { label: "Short-range forecast context", isHistoricalOrStatic: false };
    case "HISTORICAL_EVENT":
      return { label: "Historical record — not an active warning", isHistoricalOrStatic: true };
    case "SUSCEPTIBILITY_SCREENING":
    default:
      return { label: "Area susceptibility screening", isHistoricalOrStatic: true };
  }
}

export function translateFacilityRole(role?: string | null): string {
  switch (role) {
    case "EMERGENCY_SHELTER":
      return "Emergency Shelter";
    case "RELIEF_CENTRE":
      return "Relief Centre";
    case "SCHOOL_EVACUATION_SUPPORT":
      return "School Support Shelter";
    case "COMMUNITY_FACILITY":
      return "Community Hall";
    case "HOSPITAL_MEDICAL_SUPPORT":
      return "Medical Hospital";
    default:
      return "Public Facility";
  }
}

export function translateSuitabilityToCitizen(
  suitability?: string | null,
  destinationSafetyStatus?: string | null
): { status: CitizenShelterOption["suitabilityStatus"]; text: string } {
  const effective = destinationSafetyStatus ?? suitability;
  if (effective === "SAFE" || effective === "PREFERRED") {
    return {
      status: "VERIFIED_CANDIDATE",
      text: "Screened public shelter option — confirm open status locally",
    };
  }
  if (effective === "CONDITIONAL") {
    return {
      status: "CONDITIONAL",
      text: "Potential shelter option — confirm access and availability locally",
    };
  }
  if (effective === "UNSAFE" || effective === "UNSUITABLE") {
    return {
      status: "NOT_RECOMMENDED",
      text: "Located inside an assessed hazard area — not recommended as a shelter",
    };
  }
  return {
    status: "UNKNOWN",
    text: "Safety clearance unverified — confirm with local authorities before going",
  };
}

function formatCitizenScope(category?: string | null): {
  scopeType: CitizenScopeType;
  scopeBadge: string;
  scopeDisclosure: string;
} {
  if (category === "State") {
    return {
      scopeType: "STATE",
      scopeBadge: "State-wide overview",
      scopeDisclosure: "Broad state-level summary only. Search your district, town, or village for closer local guidance.",
    };
  }
  if (category === "District") {
    return {
      scopeType: "DISTRICT",
      scopeBadge: "District-level screening",
      scopeDisclosure: "District-level overview, not a street-by-street map. Flood or slope danger varies by local ground height.",
    };
  }
  if (category === "Locality" || category === "City" || category === "Place") {
    return {
      scopeType: "LOCALITY",
      scopeBadge: "Local area context",
      scopeDisclosure: "Shows available hazard information around your chosen locality; always check street conditions locally.",
    };
  }
  return {
    scopeType: "UNSPECIFIED",
    scopeBadge: "Area information limited",
    scopeDisclosure: "Select a district, town, or village to view local safety guidance.",
  };
}

function buildLocalHazardCards(
  context: IndiaLocationContext | null | undefined,
  decision: ResQDecisionContext | undefined,
  tier: DecisionTier,
  primaryHazard: string | null,
  secondaryHazards: string[],
  primaryDriverReason: string
): CitizenHazardCard[] {
  if (!context || tier === "UNKNOWN") return [];

  const cards: CitizenHazardCard[] = [];
  const contributions = decision?.hazardAssessment?.contributions ?? [];

  if (contributions.length > 0) {
    const seen = new Set<string>();
    const ranked = [...contributions]
      .filter(c => c.score > 0)
      .sort((a, b) => b.score - a.score);

    for (const c of ranked) {
      if (seen.has(c.hazard)) continue;
      seen.add(c.hazard);
      const nature = classifyEvidenceNature(c.hierarchyLevel, c.hazard);
      cards.push({
        id: `haz-${c.hazard}`,
        hazardType: c.hazard,
        title: plainHazardTitle(c.hazard),
        plainDescription: c.reason || c.trigger || "Detected in regional safety records.",
        evidenceNatureLabel: nature.label,
        isHistoricalOrStatic: nature.isHistoricalOrStatic,
      });
      if (cards.length >= 3) break;
    }
  }

  if (cards.length === 0 && primaryHazard) {
    const pHazard = primaryHazard.toUpperCase() as HazardType;
    const nature = classifyEvidenceNature(undefined, pHazard);
    cards.push({
      id: `haz-${pHazard}`,
      hazardType: pHazard,
      title: plainHazardTitle(pHazard),
      plainDescription: primaryDriverReason,
      evidenceNatureLabel: nature.label,
      isHistoricalOrStatic: nature.isHistoricalOrStatic,
    });
    for (const sec of secondaryHazards.slice(0, 2)) {
      const sHazard = sec.toUpperCase() as HazardType;
      const sNature = classifyEvidenceNature(undefined, sHazard);
      cards.push({
        id: `haz-${sHazard}`,
        hazardType: sHazard,
        title: plainHazardTitle(sHazard),
        plainDescription: `${plainHazardTitle(sHazard)} noted in regional reference records.`,
        evidenceNatureLabel: sNature.label,
        isHistoricalOrStatic: sNature.isHistoricalOrStatic,
      });
    }
  }

  return cards.slice(0, 3);
}

function buildNextSteps(
  tier: DecisionTier,
  primaryHazard: string | null,
  hasShelterCandidate: boolean
): string[] {
  if (tier === "UNKNOWN") {
    return [
      "Verified hazard assessment is unavailable for this area right now.",
      "Follow local Panchayat, Municipality, or District Control Room (1077) updates.",
      "Keep a basic emergency kit and important identity papers ready.",
    ];
  }
  if (tier === "RED") {
    return [
      primaryHazard === "LANDSLIDE"
        ? "Stay alert during heavy rain and avoid steep slopes, retaining walls, and drainage paths."
        : primaryHazard === "CYCLONE"
        ? "Secure loose roof sheets/items outdoors, charge phones, and follow coastal advisories."
        : "Keep essential medicines, documents, and clean water packed for quick movement to higher ground.",
      hasShelterCandidate
        ? "Check the nearby shelter options in Find a Safe Place and confirm road passability before travelling."
        : "No mapped shelter is confirmed nearby — contact local authorities (1077 or 112) for safe higher ground.",
      "Do not walk or drive through fast-moving floodwater or fallen power lines.",
    ];
  }
  if (tier === "ORANGE") {
    return [
      "Monitor local weather and official government announcements closely over the next 24–48 hours.",
      "Review your emergency bag, flashlights, drinking water, and charged backup batteries.",
      "Know the nearest safer shelter route in case conditions worsen.",
    ];
  }
  return [
    "No severe trigger was found in the available data, though sudden local weather can still change quickly.",
    "Use Prepare My Family to keep emergency numbers and household documents organized.",
    "Verify official local advisories before travel during heavy rain or storms.",
  ];
}

/**
 * Pure translation adapter converting ResQ's canonical backend/offline decision
 * into plain citizen-facing safety information without altering scores or hiding uncertainty.
 */
export function buildCitizenSummary(
  context?: IndiaLocationContext | null,
  options?: {
    isOnline?: boolean;
    lastUpdatedAt?: string | null;
    offlinePackMeta?: CitizenOfflinePackContextMeta | null;
    nowMs?: number;
  }
): CitizenSafetySummary {
  const isOnline =
    options?.isOnline ??
    (typeof navigator !== "undefined" && typeof navigator.onLine === "boolean"
      ? navigator.onLine
      : true);
  const canonical = resolveCanonicalDecisionState(context);
  const decision = context?.decision;
  const loc = context?.location;

  const rawTier = canonical.hazardTier;
  const tier: DecisionTier =
    rawTier === "RED" || rawTier === "ORANGE" || rawTier === "GREEN" ? rawTier : "UNKNOWN";

  const scope = formatCitizenScope(loc?.category);
  const regionParts = [loc?.address?.district ?? loc?.address?.city, loc?.address?.state].filter(
    (part): part is string => Boolean(part && part.trim())
  );
  const regionLabel = regionParts.length > 0 ? regionParts.join(", ") : "India";

  // Risk headline & tone (never convert UNKNOWN -> GREEN)
  let tone: CitizenRiskTone = "neutral";
  let headline = "Not enough verified information to assess this area";
  let explanation =
    "Sufficient local hazard data is unavailable right now. Please rely on local authorities and official weather updates.";

  if (tier === "RED") {
    tone = "alert";
    headline = "High assessed local risk";
    explanation = `${plainHazardTitle(canonical.primaryHazard)} indicators show elevated local concern (${canonical.primaryDriverReason}).`;
  } else if (tier === "ORANGE") {
    tone = "caution";
    headline = "Caution: conditions require attention";
    explanation = `Elevated ${plainHazardTitle(canonical.primaryHazard).toLowerCase()} indicators (${canonical.primaryDriverReason}). Stay alert for local updates.`;
  } else if (tier === "GREEN") {
    tone = "calm";
    headline = "No severe trigger detected in the available assessment";
    explanation =
      "Available baseline records do not show a severe active trigger here. This is not a guarantee of personal safety.";
  }

  const missingSummary =
    canonical.missingDataSummary && canonical.missingDataSummary !== "Primary datasets unavailable"
      ? canonical.missingDataSummary
      : "Real-time shelter occupancy and street-level closures are not verified automatically.";

  const localHazards = buildLocalHazardCards(
    context,
    decision,
    tier,
    canonical.primaryHazard,
    canonical.secondaryHazards,
    canonical.primaryDriverReason
  );

  // Weather summary (explicitly distinguishes modelled forecast from official warnings)
  const env = context?.environment;
  const imd = env?.imdWarning;
  const hasRealImdWarning =
    Boolean(imd && imd.warningLevel && imd.warningLevel !== "NO_WARNING" && imd.headline);

  const weatherAvailable =
    Boolean(env && (env.temperatureC !== null || env.precipitationMm !== null));
  const weatherSummaryParts: string[] = [];
  if (env?.temperatureC != null) weatherSummaryParts.push(`${Math.round(env.temperatureC)}°C`);
  if (env?.weatherDescription) weatherSummaryParts.push(env.weatherDescription);
  if (env?.precipitationMm != null) weatherSummaryParts.push(`${env.precipitationMm.toFixed(1)} mm current rain`);

  // Shelters & hospitals
  const reloc = decision?.relocationAssessment;
  const rawNearest: EvacuationFacility[] = reloc?.nearestFacilities ?? [];
  const rawCandidates = rawNearest.filter(f => f.facilityRole !== "HOSPITAL_MEDICAL_SUPPORT");
  const rawHospitals = rawNearest.filter(f => f.facilityRole === "HOSPITAL_MEDICAL_SUPPORT");

  const toShelterOption = (
    f: EvacuationFacility,
    overrideSafety?: string | null
  ): CitizenShelterOption => {
    const suit = translateSuitabilityToCitizen(f.relocationSuitability, overrideSafety);
    const hasVerifiedRoad = f.distanceType === "ROAD_NETWORK" && f.routeDistanceKm != null;
    const distanceText = hasVerifiedRoad
      ? `${f.routeDistanceKm!.toFixed(1)} km verified road route${f.estimatedTravelTimeMinutes ? ` (~${f.estimatedTravelTimeMinutes} min)` : ""}`
      : `${f.straightLineDistanceKm.toFixed(1)} km straight-line distance only (not a driving route)`;
    return {
      id: f.facilityId,
      name: f.name,
      roleLabel: translateFacilityRole(f.facilityRole),
      suitabilityStatus: suit.status,
      suitabilityText: suit.text,
      capacityText:
        f.capacity != null ? `${f.capacity} capacity reported` : "Capacity has not been verified",
      distanceText,
      isRoadRoute: hasVerifiedRoad,
      contactText: "Phone not available in open map data — call 1077 or 112 to confirm access",
      latitude: f.latitude,
      longitude: f.longitude,
    };
  };

  let primaryRecommendation: CitizenShelterOption | null = null;
  if (reloc?.bestCandidate) {
    const candidate = toShelterOption(
      reloc.bestCandidate,
      reloc.destinationSafety?.destinationSafetyStatus
    );
    if (canonical.routingStatus === "ROAD_ROUTE_VERIFIED" && canonical.routeDistanceKm != null) {
      candidate.isRoadRoute = true;
      candidate.distanceText = `${canonical.routeDistanceKm} km verified road route${
        canonical.routeDurationMinutes ? ` (~${canonical.routeDurationMinutes} min)` : ""
      }`;
    } else if (canonical.routingStatus === "DIRECT_DISTANCE_FALLBACK" && canonical.routeDistanceKm != null) {
      candidate.isRoadRoute = false;
      candidate.distanceText = `${canonical.routeDistanceKm} km straight-line distance only (not a driving route)`;
    }
    primaryRecommendation = candidate;
  }

  const candidates: CitizenShelterOption[] = rawCandidates.map(f =>
    primaryRecommendation && f.facilityId === primaryRecommendation.id
      ? primaryRecommendation
      : toShelterOption(f)
  );
  if (primaryRecommendation && !candidates.some(c => c.id === primaryRecommendation!.id)) {
    candidates.unshift(primaryRecommendation);
  }

  const hospitals: CitizenHospitalInfo[] = rawHospitals.map(h => ({
    id: h.facilityId,
    name: h.name,
    distanceText: `${h.straightLineDistanceKm.toFixed(1)} km away`,
    note: "Medical care facility only — not an overnight mass evacuation shelter.",
    latitude: h.latitude,
    longitude: h.longitude,
  }));

  let overallStatus: CitizenSafetySummary["shelters"]["overallStatus"] = "UNAVAILABLE";
  let shelterHeadline = "Check with local authorities for designated shelters";

  if (!context || tier === "UNKNOWN") {
    overallStatus = "UNAVAILABLE";
    shelterHeadline = "Shelter information unavailable for this location right now";
  } else if (canonical.isGreenBaseline) {
    overallStatus = "BASELINE_NOT_REQUIRED";
    shelterHeadline = "Evacuation shelter is not indicated under baseline conditions";
  } else if (primaryRecommendation) {
    if (primaryRecommendation.suitabilityStatus === "VERIFIED_CANDIDATE") {
      overallStatus = "CANDIDATE_AVAILABLE";
      shelterHeadline = `${primaryRecommendation.name} identified nearby`;
    } else if (primaryRecommendation.suitabilityStatus === "CONDITIONAL") {
      overallStatus = "CONDITIONAL_ONLY";
      shelterHeadline = `Potential shelter option: ${primaryRecommendation.name} — confirm locally`;
    } else {
      overallStatus = "UNSAFE_CONFLICT";
      shelterHeadline = "Nearest facility sits inside hazard zone — check safe alternatives with 1077";
    }
  } else if (reloc?.candidateStatus === "NO_PREFERRED_CANDIDATE" || (reloc?.facilitiesWithHazardConflict?.length ?? 0) > 0) {
    overallStatus = "UNSAFE_CONFLICT";
    shelterHeadline = "Mapped sites nearby are inside hazard-affected terrain — contact 1077";
  } else {
    overallStatus = "NONE_MAPPED";
    shelterHeadline = "No evacuation shelter mapped within 35 km — contact District Control Room (1077)";
  }

  let routeLabel = "Road route unavailable right now";
  let routeDetail = "Check passable roads with neighbours or local officials before moving.";
  if (canonical.routingStatus === "GREEN_NOT_REQUIRED") {
    routeLabel = "No evacuation travel indicated";
    routeDetail = "Area is in baseline status.";
  } else if (canonical.routingStatus === "ROAD_ROUTE_VERIFIED" && canonical.routeDistanceKm != null) {
    routeLabel = "Verified road route";
    routeDetail = `${canonical.routeDistanceKm} km road distance${
      canonical.routeDurationMinutes ? ` (~${canonical.routeDurationMinutes} min drive)` : ""
    }. Still verify floodwater or roadblocks locally.`;
  } else if (canonical.routingStatus === "DIRECT_DISTANCE_FALLBACK" && canonical.routeDistanceKm != null) {
    routeLabel = "Straight-line distance only; not a driving route";
    routeDetail = `${canonical.routeDistanceKm} km direct distance. Road network route is unavailable right now.`;
  }

  const rawTs =
    options?.offlinePackMeta?.downloadedAt ??
    options?.lastUpdatedAt ??
    env?.observedAt ??
    decision?.decisionTimestamp ??
    null;

  const isViewingSavedPack = Boolean(options?.offlinePackMeta?.isViewingSavedPack);
  const nowMs = options?.nowMs ?? Date.now();
  const packDownloadedAt = options?.offlinePackMeta?.downloadedAt ?? null;
  const cachedTileCount = options?.offlinePackMeta?.cachedTileCount ?? 0;

  let dataStatus: CitizenDataFreshnessStatus = "CURRENT_ONLINE_DATA";
  if (!context || tier === "UNKNOWN") {
    dataStatus = !isOnline || isViewingSavedPack ? "UNAVAILABLE_DATA" : "UNAVAILABLE_DATA";
  } else if (isViewingSavedPack || !isOnline) {
    const refMs = Date.parse(packDownloadedAt ?? rawTs ?? "");
    const threshold = 7 * 24 * 60 * 60 * 1000;
    dataStatus =
      Number.isFinite(refMs) && nowMs - refMs > threshold
        ? "OUTDATED_SNAPSHOT"
        : "SAVED_OFFLINE_SNAPSHOT";
  }

  let weatherStatus: CitizenDataFreshnessStatus = "CURRENT_ONLINE_DATA";
  if (!weatherAvailable) {
    weatherStatus = "UNAVAILABLE_DATA";
  } else if (isViewingSavedPack || !isOnline) {
    const wRefMs = Date.parse(env?.observedAt ?? packDownloadedAt ?? rawTs ?? "");
    weatherStatus =
      !Number.isFinite(wRefMs) || nowMs - wRefMs > 6 * 60 * 60 * 1000
        ? "OUTDATED_SNAPSHOT"
        : "SAVED_OFFLINE_SNAPSHOT";
  }

  const dataStatusLabel =
    dataStatus === "CURRENT_ONLINE_DATA"
      ? "Current online data"
      : dataStatus === "SAVED_OFFLINE_SNAPSHOT"
      ? "Saved offline snapshot"
      : dataStatus === "OUTDATED_SNAPSHOT"
      ? "Outdated snapshot"
      : "Unavailable data";

  if ((isViewingSavedPack || !isOnline) && canonical.routingStatus === "ROAD_ROUTE_VERIFIED" && canonical.routeDistanceKm != null) {
    routeDetail = `${canonical.routeDistanceKm} km saved road route geometry only${
      canonical.routeDurationMinutes ? ` (~${canonical.routeDurationMinutes} min typical drive)` : ""
    }. Saved routes do not reflect live road closures, flooding, or active blockages.`;
  }

  return {
    location: {
      name: loc?.name ?? "Select a Location",
      regionLabel,
      scopeType: scope.scopeType,
      scopeBadge: scope.scopeBadge,
      scopeDisclosure: scope.scopeDisclosure,
      latitude: loc?.latitude ?? 15.9129,
      longitude: loc?.longitude ?? 79.74,
    },
    safetyStatus: {
      tier,
      tone,
      headline,
      explanation,
      uncertaintyNote: missingSummary,
      authorityDisclaimer:
        "Guidance only: ResQ does not issue government evacuation orders or guarantee personal safety.",
    },
    localHazards,
    weather: {
      available: weatherAvailable,
      temperatureC: env?.temperatureC ?? null,
      precipitationMm: env?.precipitationMm ?? null,
      description: env?.weatherDescription ?? null,
      summaryText: !weatherAvailable
        ? "Live weather data unavailable right now"
        : weatherStatus === "OUTDATED_SNAPSHOT"
        ? `Saved weather snapshot (${weatherSummaryParts.join(" · ")}) — outdated`
        : isViewingSavedPack || !isOnline
        ? `Saved weather snapshot (${weatherSummaryParts.join(" · ")})`
        : weatherSummaryParts.join(" · "),
      modelledDisclaimer:
        isViewingSavedPack || !isOnline
          ? "Saved Open-Meteo forecast snapshot from download time — not current weather and not an official government warning."
          : "Weather comes from the Open-Meteo forecast model — not an official government warning.",
      officialWarningHeadline: hasRealImdWarning ? imd!.headline : null,
    },
    shelters: {
      overallStatus,
      headline: shelterHeadline,
      primaryRecommendation,
      routeLabel,
      routeDetail,
      capacityDisclosure: canonical.capacityVerified
        ? `${canonical.availableCapacity?.toLocaleString("en-IN")} spaces reported`
        : "Capacity has not been verified",
      contactDisclosure:
        isViewingSavedPack || !isOnline
          ? "Saved shelter list only — current open status and occupancy cannot be confirmed offline. Call 1077 or 112 if signal returns."
          : "Direct shelter phone numbers are not listed in open map sources. Call 1077 or 112 before leaving.",
      hospitalsNote:
        canonical.hospitalsExcludedFromShelters > 0
          ? `${canonical.hospitalsExcludedFromShelters} nearby hospital(s) are listed separately for medical emergencies only, not overnight mass shelter.`
          : null,
      candidates,
      hospitals,
    },
    freshness: {
      isOnline,
      dataStatus,
      dataStatusLabel,
      weatherStatus,
      isViewingSavedPack,
      packDownloadedAt,
      cachedTileCount,
      lastUpdatedAt: rawTs,
      lastUpdatedLabel: rawTs ? `Updated ${rawTs.slice(0, 16).replace("T", " ")}` : "Update time unavailable",
      connectionLabel: isOnline ? "Online · Synced" : "Offline · Saved on device",
      offlineLimitationNote:
        "Offline mode shows saved safety context only. Live warnings, weather, road closures, and occupancy cannot update without signal.",
    },
    nextSteps: buildNextSteps(tier, canonical.primaryHazard, Boolean(primaryRecommendation)),
    helplines: PUBLIC_EMERGENCY_HELPLINES,
  };
}
