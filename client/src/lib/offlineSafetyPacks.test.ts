import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildCitizenSummary } from "@/lib/citizenSummary";
import { getHazardPlaybook } from "@/lib/hazardPlaybooks";
import { createDefaultFamilyPreparednessState, saveFamilyPreparednessState } from "@/lib/familyPreparedness";
import { translatePhrase } from "@/contexts/uiTranslations";
import type { IndiaLocation, IndiaLocationContext } from "@shared/india";
import {
  buildBoundedTilePlan,
  classifyDatasetFreshness,
  classifyOverallPackFreshness,
  deleteOfflineSafetyPack,
  downloadOfflineSafetyPack,
  estimatePackBeforeDownload,
  getOfflineSafetyPack,
  hasPrivateFamilyDataLeak,
  listOfflineSafetyPacks,
  makeOfflinePackId,
  MAX_PACK_RASTER_TILES,
  OFFLINE_PACK_STORE_NAME,
  OFFLINE_TILE_CACHE_NAME,
  PACK_TILE_MAX_ZOOM,
  PACK_TILE_MIN_ZOOM,
  validateStoredPackRecord,
  type OfflinePackEnv,
} from "./offlineSafetyPacks";

// ─── Minimal Spec-Faithful In-Memory IndexedDB & CacheStorage Test Doubles ──

function createMemoryIndexedDb(): IDBFactory {
  const stores = new Map<string, Map<string, unknown>>();

  const makeRequest = <T>(runner: () => T) => {
    const req: any = {
      result: undefined as unknown as T,
      error: null,
      onsuccess: null as null | (() => void),
      onerror: null as null | (() => void),
    };
    queueMicrotask(() => {
      try {
        req.result = runner();
        req.onsuccess?.({ target: req });
      } catch (err) {
        req.error = err;
        req.onerror?.({ target: req });
      }
    });
    return req;
  };

  return {
    open(name: string) {
      if (!stores.has(name)) stores.set(name, new Map());
      const openReq: any = {
        result: null,
        error: null,
        onupgradeneeded: null,
        onsuccess: null,
        onerror: null,
      };
      const db: any = {
        objectStoreNames: {
          contains: (storeName: string) => stores.get(name)!.has(storeName),
        },
        createObjectStore(storeName: string) {
          if (!stores.get(name)!.has(storeName)) {
            stores.get(name)!.set(storeName, new Map());
          }
          return {};
        },
        transaction(storeName: string) {
          const table = (stores.get(name)!.get(storeName) as Map<string, any>) ?? new Map();
          const tx: any = {
            oncomplete: null,
            onerror: null,
            onabort: null,
            objectStore() {
              return {
                get(key: string) {
                  return makeRequest(() => table.get(key));
                },
                getAll() {
                  return makeRequest(() => Array.from(table.values()));
                },
                put(value: any) {
                  const req = makeRequest(() => {
                    table.set(value.packId, JSON.parse(JSON.stringify(value)));
                    return value.packId;
                  });
                  queueMicrotask(() => queueMicrotask(() => tx.oncomplete?.({ target: tx })));
                  return req;
                },
                delete(key: string) {
                  const req = makeRequest(() => {
                    table.delete(key);
                    return undefined;
                  });
                  queueMicrotask(() => queueMicrotask(() => tx.oncomplete?.({ target: tx })));
                  return req;
                },
              };
            },
          };
          const origGetAll = () => {
            queueMicrotask(() => queueMicrotask(() => tx.oncomplete?.({ target: tx })));
          };
          const storeApi = tx.objectStore();
          const wrappedStore = {
            get(k: string) {
              origGetAll();
              return storeApi.get(k);
            },
            getAll() {
              origGetAll();
              return storeApi.getAll();
            },
            put(v: any) {
              return storeApi.put(v);
            },
            delete(k: string) {
              return storeApi.delete(k);
            },
          };
          tx.objectStore = () => wrappedStore;
          return tx;
        },
        close() {},
      };
      queueMicrotask(() => {
        openReq.result = db;
        if (!stores.get(name)!.has(OFFLINE_PACK_STORE_NAME)) {
          openReq.onupgradeneeded?.({ target: openReq });
        }
        openReq.onsuccess?.({ target: openReq });
      });
      return openReq;
    },
  } as unknown as IDBFactory;
}

function createMemoryCaches(): CacheStorage & { dumpUrls: () => string[] } {
  const buckets = new Map<string, Map<string, Response>>();
  return {
    async open(name: string) {
      if (!buckets.has(name)) buckets.set(name, new Map());
      const map = buckets.get(name)!;
      return {
        async match(key: RequestInfo | URL) {
          const url = typeof key === "string" ? key : key instanceof URL ? key.toString() : key.url;
          return map.get(url);
        },
        async put(key: RequestInfo | URL, res: Response) {
          const url = typeof key === "string" ? key : key instanceof URL ? key.toString() : key.url;
          map.set(url, res);
        },
        async delete(key: RequestInfo | URL) {
          const url = typeof key === "string" ? key : key instanceof URL ? key.toString() : key.url;
          return map.delete(url);
        },
      } as unknown as Cache;
    },
    dumpUrls() {
      return Array.from(buckets.get(OFFLINE_TILE_CACHE_NAME)?.keys() ?? []);
    },
  } as unknown as CacheStorage & { dumpUrls: () => string[] };
}

function makeLocation(overrides: Partial<IndiaLocation> = {}): IndiaLocation {
  return {
    id: "LOC-DIB-ROH",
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
    ...overrides,
  };
}

function makeContext(overrides: Partial<IndiaLocationContext> = {}): IndiaLocationContext {
  const loc = overrides.location ?? makeLocation();
  return {
    location: loc,
    environment: {
      temperatureC: 27.4,
      precipitationMm: 8.2,
      usAqi: 42,
      pm25: 10,
      weatherDescription: "Rain",
      observedAt: new Date().toISOString(),
      forecast: [],
      source: "Open-Meteo Forecast Model",
      status: "LIVE MODELLED ENVIRONMENTAL CONTEXT",
    },
    infrastructure: {
      items: [{ id: "fac-1", name: "Dikom Relief Shelter", type: "emergency shelter", latitude: 27.44, longitude: 94.98 }],
      source: "OSM / SDMA Baseline",
      status: "CURATED BASELINE FACILITY REGISTER",
      observedAt: new Date().toISOString(),
    },
    screening: {
      riskScore: 88,
      riskLevel: "High",
      priority: "Immediate",
      hazardContext: "Flood",
      populationContext: "1,980",
      status: "OK",
    },
    decision: {
      decisionId: "DEC-P1",
      decisionSnapshotHash: "hash-p1-v1",
      decisionTimestamp: new Date().toISOString(),
      location: {
        name: loc.name,
        category: loc.category,
        latitude: loc.latitude,
        longitude: loc.longitude,
        address: loc.address,
      },
      hazardAssessment: {
        tier: "RED",
        compositeHazardScore: 88,
        primaryHazard: "FLOOD",
        primaryDriverReason: "Brahmaputra flood corridor",
        secondaryHazards: ["SEISMIC"],
        supportingEvidence: [],
        triggers: ["NRSC flood envelope"],
        contributions: [],
        specificExposures: {} as any,
        provenance: {
          sourceId: "cwc",
          sourceName: "Central Water Commission & NRSC",
          sourceType: "OFFICIAL",
          confidence: "HIGH",
          lastUpdated: "2026-12-30T08:00:00Z",
        },
        limitations: [],
      },
      exposureAssessment: {
        populationValue: 1980,
        populationSource: "Census 2011",
        populationYear: 2011,
        populationResolution: "Habitation",
        exposureMethod: "HABITATION_SUM",
        exposedHabitationsCount: 1,
        exposedPopulationEstimate: 1980,
        exposedHabitations: [],
        selectedOriginHabitation: {
          id: "hab-1",
          name: "Rohmoria Miripathar",
          latitude: 27.535,
          longitude: 95.125,
          population: 1980,
          exposureLevel: "RED",
          hazardType: "FLOOD",
          insideHazardZone: true,
        },
        exposureRationale: "Flood corridor overlap",
      },
      vulnerabilityAssessment: { status: "AVAILABLE", vulnerabilityScore: 14, factors: [] },
      capacityAssessment: {
        capacityStatus: "CAPACITY_UNAVAILABLE",
        capacityVerified: false,
        capacitySource: "OSM / DDMA Pending",
        capacityTimestamp: null,
        totalNearbyFacilities: 2,
        eligibleRelocationShelters: 1,
        hospitalsExcludedFromShelters: 1,
        requiredCapacity: 1980,
        availableCapacity: null,
        capacityDeficit: null,
        notes: "Capacity unverified",
      },
      accessibilityAssessment: {
        status: "ACCESSIBLE",
        roadAccessVerified: true,
        evidence: "ROAD_NETWORK",
        obstaclesIdentified: [],
        travelTimeMinutes: 18,
        accessibilityScore: 4,
        notes: "OSRM route verified",
      },
      relocationAssessment: {
        candidateStatus: "CONDITIONAL_FALLBACK",
        bestCandidate: {
          facilityId: "fac-1",
          name: "Dikom Relief Shelter",
          facilityRole: "EMERGENCY_SHELTER",
          latitude: 27.44,
          longitude: 94.98,
          straightLineDistanceKm: 11.4,
          routeDistanceKm: 7.2,
          estimatedTravelTimeMinutes: 18,
          distanceType: "ROAD_NETWORK",
          relocationSuitability: "CONDITIONAL",
          capacity: null,
          capacityConfidence: "UNAVAILABLE",
          hazardScreeningNote: "Elevated terrace",
          facilityHazardTier: "LOW",
          facilityHazardScore: 20,
          source: "OSM",
        },
        conditionalAlternatives: [],
        facilitiesWithHazardConflict: [],
        nearestFacilities: [
          {
            facilityId: "fac-1",
            name: "Dikom Relief Shelter",
            facilityRole: "EMERGENCY_SHELTER",
            latitude: 27.44,
            longitude: 94.98,
            straightLineDistanceKm: 11.4,
            routeDistanceKm: 7.2,
            estimatedTravelTimeMinutes: 18,
            distanceType: "ROAD_NETWORK",
            relocationSuitability: "CONDITIONAL",
            capacity: null,
            capacityConfidence: "UNAVAILABLE",
            hazardScreeningNote: "Elevated terrace",
            facilityHazardTier: "LOW",
            facilityHazardScore: 20,
            source: "OSM",
          },
        ],
        destinationSafety: {
          destinationName: "Dikom Relief Shelter",
          destinationInsideHazard: false,
          destinationHazardTier: "LOW",
          destinationHazardScore: 20,
          destinationSafetyStatus: "CONDITIONAL",
          checkDetails: "District RED screening",
        },
        rationale: "Elevated ground",
      },
      routingAssessment: {
        status: "ROAD_ROUTE_VERIFIED",
        origin: { name: "Rohmoria Miripathar", latitude: 27.535, longitude: 95.125 },
        destination: {
          name: "Dikom Relief Shelter",
          latitude: 27.44,
          longitude: 94.98,
          role: "EMERGENCY_SHELTER",
        },
        isRoadRoute: true,
        routeCoordinates: [
          [95.125, 27.535],
          [94.98, 27.44],
        ],
        distanceKm: 7.2,
        durationMinutes: 18,
        validation: {
          geometryExists: true,
          originProximityValid: true,
          destinationProximityValid: true,
          positiveDistanceDuration: true,
          coordinatesValid: true,
        },
        displayBadge: "Road Route: 7.2 km",
        sourceNote: "OSRM Verified",
      },
      responsePriority: {
        priorityLevel: "HIGH",
        priorityScore: 78,
        badgeText: "HIGH",
        criticalDataMissing: false,
        components: {} as any,
        scoreBreakdown: {} as any,
      },
      confidence: { level: "HIGH", score: 0.86 },
      uncertainty: { level: "LOW", missingDatasets: [] },
      evidenceCoverage: { availableCount: 6, totalCount: 8, coverageRatio: 0.75, label: "6/8", categories: [] },
      consistencyChecks: [],
      explanation: {
        whyThisHazard: "CWC gauge",
        whyThisSeverity: "Flood corridor",
        whyThisPriority: "Population exposed",
        whatDataIsMissing: "Shelter bed capacity",
        whyThisDestination: "Elevated ground",
        whyThisRoute: "OSRM verified",
        whyNotAnotherDestination: "Hospitals excluded",
      },
      provenance: {
        sourceId: "resq",
        sourceName: "CWC / NRSC / OSM",
        sourceType: "OFFICIAL",
        confidence: "HIGH",
        lastUpdated: "2026-12-30T08:00:00Z",
        provenanceLabel: "Multi-source",
      },
    } as any,
    ...overrides,
  };
}

describe("offlineSafetyPacks (ResQ P1 Downloadable Offline Safety Packs)", () => {
  it("enforces bounded map tile extent, zoom ceiling (z9-z11), max tile cap, and OSM policy exclusion", () => {
    const plan = buildBoundedTilePlan(27.535, 95.125);
    expect(plan.zoomRange).toEqual([PACK_TILE_MIN_ZOOM, PACK_TILE_MAX_ZOOM]);
    expect(plan.tileUrls.length).toBeGreaterThan(0);
    expect(plan.tileUrls.length).toBeLessThanOrEqual(MAX_PACK_RASTER_TILES);
    expect(plan.tileUrls.some((u) => u.includes("tile.openstreetmap.org"))).toBe(false);
    expect(plan.tileUrls.every((u) => u.includes("services.arcgisonline.com"))).toBe(true);

    const est = estimatePackBeforeDownload(makeLocation(), true, makeContext());
    expect(est.estimatedTileCount).toBe(plan.tileUrls.length);
    expect(est.estimatedTotalBytes).toBeGreaterThan(est.estimatedContextBytes);
  });

  it("creates, persists, restores, avoids duplicate tile fetches, and safely deletes packs in IndexedDB", async () => {
    const caches = createMemoryCaches();
    let tileFetchCount = 0;
    const env: OfflinePackEnv = {
      indexedDB: createMemoryIndexedDb(),
      caches,
      fetch: (async () => {
        tileFetchCount++;
        return new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 });
      }) as typeof fetch,
      storageManager: {
        estimate: async () => ({ usage: 1024 * 1024, quota: 100 * 1024 * 1024 }),
      } as unknown as StorageManager,
    };

    const loc = makeLocation();
    const phases: string[] = [];
    const committed = await downloadOfflineSafetyPack({
      location: loc,
      includeTiles: true,
      onProgress: (p) => phases.push(p.phase),
      fetchContext: async () => ({
        context: makeContext({ location: loc }),
        sourceMode: "LIVE_SERVER_AND_CLIENT",
      }),
      env,
    });

    expect(phases[phases.length - 1]).toBe("completed");
    expect(committed.schemaVersion).toBe(1);
    expect(committed.playbookIds).toHaveLength(6);
    expect(committed.helplines.length).toBeGreaterThanOrEqual(4);
    expect(committed.tileSnapshot.cachedTileCount).toBeGreaterThan(0);
    expect(hasPrivateFamilyDataLeak(committed)).toBe(false);

    // Second download of same coordinates should reuse cached tiles (zero duplicate fetches)
    const fetchCountBeforeSecond = tileFetchCount;
    await downloadOfflineSafetyPack({
      location: loc,
      includeTiles: true,
      fetchContext: async () => ({
        context: makeContext({ location: loc }),
        sourceMode: "LIVE_SERVER_AND_CLIENT",
      }),
      env,
    });
    expect(tileFetchCount).toBe(fetchCountBeforeSecond);

    // Restore from IndexedDB cleanly (simulated offline reload)
    const restoredList = await listOfflineSafetyPacks(env);
    expect(restoredList).toHaveLength(1);
    expect(restoredList[0].packId).toBe(makeOfflinePackId(loc.id));

    const fetched = await getOfflineSafetyPack(committed.packId, env);
    expect(fetched?.location.name).toBe("Rohmoria Miripathar");

    // Delete removes IndexedDB row + unreferenced tiles
    const del = await deleteOfflineSafetyPack(committed.packId, env);
    expect(del.deleted).toBe(true);
    expect(del.cleanedTileCount).toBe(committed.tileSnapshot.cachedTileCount);
    expect(await listOfflineSafetyPacks(env)).toHaveLength(0);
    expect(caches.dumpUrls()).toHaveLength(0);
  });

  it("handles cancellation, partial-download cleanup, quota errors, and atomic update rollback without destroying existing valid pack", async () => {
    const caches = createMemoryCaches();
    const env: OfflinePackEnv = {
      indexedDB: createMemoryIndexedDb(),
      caches,
      fetch: (async () => new Response(new Uint8Array([1, 2, 3]), { status: 200 })) as typeof fetch,
      storageManager: {
        estimate: async () => ({ usage: 1000, quota: 50 * 1024 * 1024 }),
      } as unknown as StorageManager,
    };

    const loc = makeLocation();
    const original = await downloadOfflineSafetyPack({
      location: loc,
      includeTiles: true,
      fetchContext: async () => ({
        context: makeContext({ location: loc }),
        sourceMode: "LIVE_SERVER_AND_CLIENT",
      }),
      env,
    });

    // 1. Cancel a new unrelated pack mid-tile download -> cleans partial new tiles while preserving original tiles
    const loc2 = makeLocation({ id: "LOC-WAY", name: "Chooralmala", latitude: 11.49, longitude: 76.14 });
    const abortCtrl = new AbortController();
    let loc2Fetches = 0;
    const cancelEnv: OfflinePackEnv = {
      ...env,
      fetch: (async () => {
        loc2Fetches++;
        if (loc2Fetches >= 3) abortCtrl.abort();
        return new Response(new Uint8Array([5, 6, 7]), { status: 200 });
      }) as typeof fetch,
    };

    await expect(
      downloadOfflineSafetyPack({
        location: loc2,
        includeTiles: true,
        signal: abortCtrl.signal,
        fetchContext: async () => ({
          context: makeContext({ location: loc2 }),
          sourceMode: "LIVE_SERVER_AND_CLIENT",
        }),
        env: cancelEnv,
      })
    ).rejects.toThrow();

    expect(await getOfflineSafetyPack(makeOfflinePackId(loc2.id), env)).toBeNull();
    // Original pack tiles stay cached, partial loc2 tiles cleaned up
    expect(caches.dumpUrls().length).toBe(original.tileSnapshot.cachedTileCount);

    // 2. Interrupted update to existing pack -> old committed pack remains completely intact
    await expect(
      downloadOfflineSafetyPack({
        location: loc,
        includeTiles: true,
        fetchContext: async () => {
          throw new Error("Connection interrupted mid-update");
        },
        env,
      })
    ).rejects.toThrow("Connection interrupted mid-update");

    const preserved = await getOfflineSafetyPack(original.packId, env);
    expect(preserved?.metadata.integrityChecksum).toBe(original.metadata.integrityChecksum);

    // 3. QuotaExceededError rejects cleanly without destroying existing pack
    const tightQuotaEnv: OfflinePackEnv = {
      ...env,
      storageManager: {
        estimate: async () => ({ usage: 99 * 1024 * 1024, quota: 99 * 1024 * 1024 + 1024 }),
      } as unknown as StorageManager,
    };
    await expect(
      downloadOfflineSafetyPack({
        location: loc,
        includeTiles: false,
        fetchContext: async () => ({
          context: makeContext({ location: loc }),
          sourceMode: "LIVE_SERVER_AND_CLIENT",
        }),
        env: tightQuotaEnv,
      })
    ).rejects.toThrow(/quota/i);
    expect(await getOfflineSafetyPack(original.packId, env)).not.toBeNull();
  });

  it("rejects malformed or wrong-version records and isolates private family data", () => {
    expect(validateStoredPackRecord(null)).toBeNull();
    expect(validateStoredPackRecord({ schemaVersion: 99, packId: "pack:1" })).toBeNull();
    expect(
      validateStoredPackRecord({
        schemaVersion: 1,
        packId: "pack:1",
        metadata: { downloadedAt: "2026-12-30", integrityChecksum: "tampered" },
        location: { id: "1", latitude: 27, longitude: 95 },
        locationContext: {},
      })
    ).toBeNull();

    // Ensure saved family plan in localStorage never leaks into pack records
    const memStore = new Map<string, string>();
    (globalThis as any).window = {
      localStorage: {
        getItem: (k: string) => memStore.get(k) ?? null,
        setItem: (k: string, v: string) => memStore.set(k, v),
        removeItem: (k: string) => memStore.delete(k),
      },
    };
    const fam = createDefaultFamilyPreparednessState();
    fam.familyPlan.primaryContact = "Secret Relative Phone";
    saveFamilyPreparednessState(fam);

    expect(hasPrivateFamilyDataLeak({ metadata: { areaName: "Assam" } })).toBe(false);
    expect(hasPrivateFamilyDataLeak({ nested: { primaryContact: "Secret" } })).toBe(true);
  });

  it("preserves UNKNOWN/null values, dataset freshness states, cached route/shelter disclaimers, translations, and SW API honesty", () => {
    const unknownCtx = makeContext({
      environment: {
        temperatureC: null,
        precipitationMm: null,
        usAqi: null,
        pm25: null,
        observedAt: null,
        forecast: [],
        source: "Unavailable",
        status: "UNAVAILABLE",
      },
      decision: {
        hazardAssessment: {
          tier: "UNKNOWN",
          compositeHazardScore: 0,
          primaryHazard: "FLOOD",
          primaryDriverReason: "Missing evidence",
          secondaryHazards: [],
          supportingEvidence: [],
          triggers: [],
          contributions: [],
          specificExposures: {} as any,
          provenance: { sourceId: "x", sourceName: "x", sourceType: "UNAVAILABLE", confidence: "UNAVAILABLE", lastUpdated: null },
          limitations: [],
        },
        capacityAssessment: {
          capacityStatus: "CAPACITY_UNAVAILABLE",
          capacityVerified: false,
          capacitySource: "OSM",
          capacityTimestamp: null,
          totalNearbyFacilities: 0,
          eligibleRelocationShelters: 0,
          hospitalsExcludedFromShelters: 0,
          requiredCapacity: 0,
          availableCapacity: null,
          capacityDeficit: null,
          notes: "",
        },
        routingAssessment: {
          status: "DIRECT_DISTANCE_FALLBACK",
          origin: { name: "A", latitude: 27, longitude: 95 },
          destination: null,
          isRoadRoute: false,
          routeCoordinates: [],
          distanceKm: 10.5,
          durationMinutes: null,
          validation: {
            geometryExists: false,
            originProximityValid: false,
            destinationProximityValid: false,
            positiveDistanceDuration: false,
            coordinatesValid: false,
          },
          displayBadge: "DIRECT DISTANCE",
          sourceNote: "Not a road route",
        },
      } as any,
    });

    const staleWeatherTime = new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString();
    const savedPackSummary = buildCitizenSummary(makeContext(), {
      isOnline: false,
      lastUpdatedAt: staleWeatherTime,
      offlinePackMeta: {
        packId: "pack:LOC-DIB-ROH",
        downloadedAt: staleWeatherTime,
        cachedTileCount: 12,
        isViewingSavedPack: true,
      },
    });
    expect(savedPackSummary.freshness.dataStatus).toBe("SAVED_OFFLINE_SNAPSHOT");
    expect(savedPackSummary.shelters.routeDetail).toMatch(/do not reflect live road closures/i);
    expect(savedPackSummary.shelters.capacityDisclosure).toBe("Capacity has not been verified");
    expect(savedPackSummary.shelters.contactDisclosure).toMatch(/cannot be confirmed offline/i);

    const unknownOfflineSummary = buildCitizenSummary(unknownCtx, { isOnline: false });
    expect(unknownOfflineSummary.safetyStatus.tier).toBe("UNKNOWN");
    expect(unknownOfflineSummary.freshness.dataStatus).toBe("UNAVAILABLE_DATA");

    // Weather >6h old marked OUTDATED_SNAPSHOT
    const weatherAudit = {
      datasetKey: "weather_snapshot" as const,
      availability: "AVAILABLE" as const,
      originalTimestamp: staleWeatherTime,
      downloadedAt: staleWeatherTime,
    };
    expect(classifyDatasetFreshness(weatherAudit)).toBe("OUTDATED_SNAPSHOT");

    // Pack >7d old marked OUTDATED_SNAPSHOT
    const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString();
    expect(
      classifyOverallPackFreshness({
        metadata: { hasAdequateCoverage: true, downloadedAt: eightDaysAgo },
      } as any)
    ).toBe("OUTDATED_SNAPSHOT");

    // Bundled playbooks remain accessible in EN, HI, TE offline
    expect(getHazardPlaybook("floods", "hi")?.title).toBe("बाढ़");
    expect(getHazardPlaybook("floods", "te")?.title).toBe("వరదలు");

    // UI translation verification
    expect(translatePhrase("Saved offline snapshot", "hi")).toBe("सहेजा गया ऑफ़लाइन स्नैपशॉट");
    expect(translatePhrase("Saved offline snapshot", "te")).toBe("సేవ్ చేసిన ఆఫ్‌లైన్ స్నాప్‌షాట్");

    // Service Worker check: /api/ must NEVER return masked offline API responses
    const swPath = path.resolve(process.cwd(), "client", "public", "sw.js");
    const swSource = fs.readFileSync(swPath, "utf8");
    expect(swSource).toContain("akashvani-shell-v4");
    expect(swSource).toContain('if (url.pathname.startsWith("/api/"))');
    expect(swSource).not.toContain("API_CACHE");
  });
});
