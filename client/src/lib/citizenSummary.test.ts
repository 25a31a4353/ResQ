import { describe, expect, it } from "vitest";
import type { IndiaLocationContext } from "@shared/india";
import { buildCitizenSummary } from "./citizenSummary";

function makeBaseContext(overrides: Partial<IndiaLocationContext> = {}): IndiaLocationContext {
  return {
    location: {
      id: "LOC-1",
      name: "Rohmoria Miripathar",
      displayName: "Rohmoria Miripathar, Dibrugarh, Assam, India",
      category: "Locality",
      latitude: 27.535,
      longitude: 95.125,
      population: 1980,
      populationSource: "Census 2011",
      boundingBox: null,
      boundary: null,
      address: { state: "Assam", district: "Dibrugarh", locality: "Rohmoria Miripathar" },
      source: "Test",
    },
    environment: {
      temperatureC: 28,
      precipitationMm: 12.4,
      usAqi: 42,
      pm25: 10,
      weatherDescription: "Heavy rain",
      observedAt: "2026-12-30T10:00:00Z",
      forecast: [],
      source: "Open-Meteo",
      status: "LIVE MODELLED ENVIRONMENTAL CONTEXT",
    },
    infrastructure: { items: [], source: "OSM", status: "CURATED BASELINE FACILITY REGISTER", observedAt: null },
    screening: {
      riskScore: 100,
      riskLevel: "High",
      priority: "Immediate",
      hazardContext: "Flood",
      populationContext: "1,980",
      status: "OK",
    },
    ...overrides,
  };
}

describe("citizenSummary (ResQ P0.1 Citizen Translation Layer)", () => {
  it("keeps null or UNKNOWN context strictly as UNKNOWN and never converts to GREEN or LOW", () => {
    const empty = buildCitizenSummary(null, { isOnline: false });
    expect(empty.safetyStatus.tier).toBe("UNKNOWN");
    expect(empty.safetyStatus.headline).toContain("Not enough verified information");
    expect(empty.safetyStatus.headline.toLowerCase()).not.toContain("safe");
    expect(empty.safetyStatus.headline.toLowerCase()).not.toContain("low");
    expect(empty.freshness.isOnline).toBe(false);
    expect(empty.freshness.offlineLimitationNote).toContain("cannot update without signal");

    const unknownCtx = makeBaseContext({
      screening: { riskScore: null, riskLevel: "Unavailable", priority: "Unavailable", hazardContext: "Missing", populationContext: "Unavailable", status: "UNAVAILABLE" },
      decision: {
        hazardAssessment: {
          tier: "UNKNOWN",
          compositeHazardScore: 0,
          primaryHazard: "FLOOD",
          primaryDriverReason: "Insufficient evidence",
          secondaryHazards: [],
          supportingEvidence: [],
          triggers: [],
          contributions: [],
          specificExposures: {} as any,
          provenance: { sourceId: "x", sourceName: "x", sourceType: "UNAVAILABLE", confidence: "UNAVAILABLE", lastUpdated: null },
          limitations: [],
        },
      } as any,
    });
    const translated = buildCitizenSummary(unknownCtx);
    expect(translated.safetyStatus.tier).toBe("UNKNOWN");
    expect(translated.localHazards).toHaveLength(0);
    expect(translated.shelters.overallStatus).toBe("UNAVAILABLE");
  });

  it("translates GREEN baseline honestly without guaranteeing personal safety", () => {
    const greenCtx = makeBaseContext({
      location: {
        id: "DIST-RJ-JOD",
        name: "Jodhpur",
        displayName: "Jodhpur, Rajasthan, India",
        category: "District",
        latitude: 26.2389,
        longitude: 73.0243,
        population: 3687165,
        populationSource: "Census 2011",
        boundingBox: null,
        boundary: null,
        address: { state: "Rajasthan", district: "Jodhpur" },
        source: "Test",
      },
      decision: {
        decisionId: "D1",
        decisionSnapshotHash: "h1",
        decisionTimestamp: "2026-12-30T10:00:00Z",
        location: { name: "Jodhpur", category: "District", latitude: 26.23, longitude: 73.02, address: { state: "Rajasthan", district: "Jodhpur" } },
        hazardAssessment: {
          tier: "GREEN",
          compositeHazardScore: 20,
          primaryHazard: "DROUGHT",
          primaryDriverReason: "Arid seasonal baseline",
          secondaryHazards: ["SEISMIC"],
          supportingEvidence: [],
          triggers: [],
          contributions: [
            {
              hazard: "SEISMIC",
              score: 12,
              hierarchyLevel: "STATIC_REGULATORY_REFERENCE",
              evidenceSourceGroup: "seismic",
              reason: "BIS Seismic Zone II reference",
              trigger: "Static map",
              isDeduplicated: false,
              provenance: { sourceId: "bis", sourceName: "BIS", sourceType: "OFFICIAL", confidence: "HIGH", lastUpdated: null },
            },
          ],
          specificExposures: {} as any,
          provenance: { sourceId: "test", sourceName: "test", sourceType: "OFFICIAL", confidence: "HIGH", lastUpdated: null },
          limitations: [],
        },
        capacityAssessment: {
          capacityStatus: "CAPACITY_UNAVAILABLE",
          capacityVerified: false,
          capacitySource: "OSM",
          capacityTimestamp: null,
          totalNearbyFacilities: 3,
          eligibleRelocationShelters: 0,
          hospitalsExcludedFromShelters: 2,
          requiredCapacity: 0,
          availableCapacity: null,
          capacityDeficit: 0,
          notes: "",
        },
        relocationAssessment: {
          candidateStatus: "NO_CANDIDATE",
          bestCandidate: null,
          destinationSafety: {
            destinationName: "Relocation Not Required",
            destinationInsideHazard: false,
            destinationHazardTier: "LOW",
            destinationHazardScore: 20,
            destinationSafetyStatus: "SAFE",
            checkDetails: "GREEN baseline",
          },
          conditionalAlternatives: [],
          facilitiesWithHazardConflict: [],
          nearestFacilities: [],
          rationale: "Baseline",
        },
        routingAssessment: {
          status: "ROAD_ROUTING_UNAVAILABLE",
          origin: { name: "Jodhpur", latitude: 26.23, longitude: 73.02 },
          destination: null,
          isRoadRoute: false,
          routeCoordinates: [],
          distanceKm: null,
          durationMinutes: null,
          validation: { geometryExists: false, originProximityValid: false, destinationProximityValid: false, positiveDistanceDuration: false, coordinatesValid: false },
          displayBadge: "NOT REQUIRED",
          sourceNote: "",
        },
        responsePriority: { priorityLevel: "LOW", priorityScore: 11, criticalDataMissing: false } as any,
        confidence: { level: "HIGH", score: 0.9 } as any,
        uncertainty: { missingDatasets: [] } as any,
      } as any,
    });

    const summary = buildCitizenSummary(greenCtx);
    expect(summary.safetyStatus.tier).toBe("GREEN");
    expect(summary.safetyStatus.tone).toBe("calm");
    expect(summary.safetyStatus.explanation).toContain("not a guarantee of personal safety");
    expect(summary.location.scopeType).toBe("DISTRICT");
    expect(summary.location.scopeDisclosure).toContain("District-level overview");
    expect(summary.weather.modelledDisclaimer).toContain("not an official government warning");
    expect(summary.localHazards[0].isHistoricalOrStatic).toBe(true);
    expect(summary.localHazards[0].evidenceNatureLabel).toContain("not an active event");
  });

  it("translates RED hazard, CONDITIONAL shelter, null capacity, hospital exclusion, and routes accurately", () => {
    const redCtx = makeBaseContext({
      decision: {
        decisionId: "D2",
        decisionSnapshotHash: "h2",
        decisionTimestamp: "2026-12-30T10:00:00Z",
        location: { name: "Rohmoria Miripathar", category: "Locality", latitude: 27.535, longitude: 95.125, address: { state: "Assam", district: "Dibrugarh" } },
        hazardAssessment: {
          tier: "RED",
          compositeHazardScore: 100,
          primaryHazard: "FLOOD",
          primaryDriverReason: "Brahmaputra flood corridor overlap",
          secondaryHazards: ["SEISMIC"],
          supportingEvidence: [],
          triggers: ["CWC flood zone"],
          contributions: [],
          specificExposures: {} as any,
          provenance: { sourceId: "cwc", sourceName: "CWC", sourceType: "OFFICIAL", confidence: "HIGH", lastUpdated: null },
          limitations: [],
        },
        capacityAssessment: {
          capacityStatus: "CAPACITY_UNAVAILABLE",
          capacityVerified: false,
          capacitySource: "OSM",
          capacityTimestamp: null,
          totalNearbyFacilities: 4,
          eligibleRelocationShelters: 1,
          hospitalsExcludedFromShelters: 1,
          requiredCapacity: 1980,
          availableCapacity: null,
          capacityDeficit: null,
          notes: "",
        },
        relocationAssessment: {
          candidateStatus: "CONDITIONAL_FALLBACK",
          bestCandidate: {
            facilityId: "F-1",
            name: "Dikom Multi-Purpose Relief Shelter",
            facilityRole: "EMERGENCY_SHELTER",
            latitude: 27.44,
            longitude: 95.07,
            source: "CURATED_OSM_BASELINE",
            provenance: "OSM",
            lastUpdated: "2026",
            capacity: null,
            capacitySource: "OSM",
            capacityConfidence: "UNAVAILABLE",
            facilityHazardTier: "RED",
            facilityHazardScore: 80,
            relocationSuitability: "CONDITIONAL",
            hazardScreeningNote: "Elevated",
            straightLineDistanceKm: 7.1,
            routeDistanceKm: 7.2,
            distanceType: "ROAD_NETWORK",
            estimatedTravelTimeMinutes: 18,
            accessibilityNote: "",
          },
          destinationSafety: {
            destinationName: "Dikom Multi-Purpose Relief Shelter",
            destinationInsideHazard: false,
            destinationHazardTier: "RED",
            destinationHazardScore: 80,
            destinationSafetyStatus: "CONDITIONAL",
            checkDetails: "Elevated ground",
          },
          conditionalAlternatives: [],
          facilitiesWithHazardConflict: [],
          nearestFacilities: [
            {
              facilityId: "H-1",
              name: "Assam Medical College",
              facilityRole: "HOSPITAL_MEDICAL_SUPPORT",
              latitude: 27.49,
              longitude: 94.91,
              source: "CURATED_OSM_BASELINE",
              provenance: "OSM",
              lastUpdated: "2026",
              capacity: null,
              capacitySource: "OSM",
              capacityConfidence: "UNAVAILABLE",
              facilityHazardTier: "ORANGE",
              facilityHazardScore: 60,
              relocationSuitability: "CONDITIONAL",
              hazardScreeningNote: "",
              straightLineDistanceKm: 14.2,
              routeDistanceKm: null,
              distanceType: "STRAIGHT_LINE",
              estimatedTravelTimeMinutes: null,
              accessibilityNote: "",
            },
          ],
          rationale: "Elevated conditional shelter",
        },
        routingAssessment: {
          status: "ROAD_ROUTE_VERIFIED",
          origin: { name: "Rohmoria", latitude: 27.535, longitude: 95.125 },
          destination: { name: "Dikom", latitude: 27.44, longitude: 95.07, role: "EMERGENCY_SHELTER" },
          isRoadRoute: true,
          routeCoordinates: [[95.125, 27.535], [95.07, 27.44]],
          distanceKm: 7.2,
          durationMinutes: 18,
          validation: { geometryExists: true, originProximityValid: true, destinationProximityValid: true, positiveDistanceDuration: true, coordinatesValid: true },
          displayBadge: "Verified",
          sourceNote: "OSRM",
        },
        responsePriority: { priorityLevel: "UNKNOWN", priorityScore: 48, criticalDataMissing: true } as any,
        confidence: { level: "MEDIUM", score: 0.75 } as any,
        uncertainty: { missingDatasets: ["Shelter bed capacity"] } as any,
      } as any,
    });

    const summary = buildCitizenSummary(redCtx);
    expect(summary.safetyStatus.tier).toBe("RED");
    expect(summary.safetyStatus.headline).toBe("High assessed local risk");
    expect(summary.shelters.capacityDisclosure).toBe("Capacity has not been verified");
    expect(summary.shelters.primaryRecommendation?.suitabilityStatus).toBe("CONDITIONAL");
    expect(summary.shelters.primaryRecommendation?.suitabilityText).toContain("confirm access and availability locally");
    expect(summary.shelters.primaryRecommendation?.suitabilityText.toLowerCase()).not.toContain("guaranteed");
    expect(summary.shelters.routeLabel).toBe("Verified road route");
    expect(summary.shelters.hospitals).toHaveLength(1);
    expect(summary.shelters.hospitalsNote).toContain("medical emergencies only");
  });

  it("translates ORANGE caution and DIRECT_DISTANCE_FALLBACK accurately", () => {
    const orangeCtx = makeBaseContext({
      decision: {
        decisionId: "D3",
        decisionSnapshotHash: "h3",
        decisionTimestamp: "2026-12-30T10:00:00Z",
        location: { name: "Haripur", category: "Locality", latitude: 16.84, longitude: 74.54, address: { state: "Maharashtra", district: "Sangli" } },
        hazardAssessment: {
          tier: "ORANGE",
          compositeHazardScore: 67,
          primaryHazard: "FLOOD",
          primaryDriverReason: "Moderate floodplain proximity",
          secondaryHazards: [],
          supportingEvidence: [],
          triggers: [],
          contributions: [],
          specificExposures: {} as any,
          provenance: { sourceId: "cwc", sourceName: "CWC", sourceType: "OFFICIAL", confidence: "HIGH", lastUpdated: null },
          limitations: [],
        },
        capacityAssessment: {
          capacityStatus: "CAPACITY_UNAVAILABLE",
          capacityVerified: false,
          capacitySource: "OSM",
          capacityTimestamp: null,
          totalNearbyFacilities: 1,
          eligibleRelocationShelters: 1,
          hospitalsExcludedFromShelters: 0,
          requiredCapacity: 500,
          availableCapacity: null,
          capacityDeficit: null,
          notes: "",
        },
        relocationAssessment: {
          candidateStatus: "CONDITIONAL_FALLBACK",
          bestCandidate: null,
          destinationSafety: {
            destinationName: "School",
            destinationInsideHazard: false,
            destinationHazardTier: "ORANGE",
            destinationHazardScore: 60,
            destinationSafetyStatus: "CONDITIONAL",
            checkDetails: "",
          },
          conditionalAlternatives: [],
          facilitiesWithHazardConflict: [],
          nearestFacilities: [],
          rationale: "",
        },
        routingAssessment: {
          status: "DIRECT_DISTANCE_FALLBACK",
          origin: { name: "Haripur", latitude: 16.84, longitude: 74.54 },
          destination: { name: "School", latitude: 16.85, longitude: 74.56, role: "SCHOOL_EVACUATION_SUPPORT" },
          isRoadRoute: false,
          routeCoordinates: [],
          distanceKm: 3.3,
          durationMinutes: null,
          validation: { geometryExists: false, originProximityValid: true, destinationProximityValid: true, positiveDistanceDuration: false, coordinatesValid: false },
          displayBadge: "Direct distance",
          sourceNote: "",
        },
        responsePriority: { priorityLevel: "MEDIUM", priorityScore: 40, criticalDataMissing: true } as any,
        confidence: { level: "MEDIUM", score: 0.7 } as any,
        uncertainty: { missingDatasets: [] } as any,
      } as any,
    });

    const summary = buildCitizenSummary(orangeCtx);
    expect(summary.safetyStatus.tier).toBe("ORANGE");
    expect(summary.safetyStatus.headline).toContain("Caution: conditions require attention");
    expect(summary.shelters.routeLabel).toBe("Straight-line distance only; not a driving route");
  });
});
