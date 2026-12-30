import { resolveCanonicalDecisionState } from "@/components/diva/canonicalDecisionUi";
import { PUBLIC_EMERGENCY_HELPLINES, type CitizenHelpline } from "@/lib/citizenSummary";
import { PLAYBOOK_HAZARD_IDS, type PlaybookHazardId } from "@/lib/hazardPlaybooks";
import type { IndiaLocation, IndiaLocationContext } from "@shared/india";

export const OFFLINE_PACK_DB_NAME = "resq-offline-safety-packs";
export const OFFLINE_PACK_DB_VERSION = 1;
export const OFFLINE_PACK_STORE_NAME = "packs";
export const OFFLINE_TILE_CACHE_NAME = "akashvani-tiles-v1";

export const PACK_TILE_MIN_ZOOM = 9;
export const PACK_TILE_MAX_ZOOM = 11;
export const PACK_TILE_RADIUS_KM = 8;
export const MAX_PACK_RASTER_TILES = 36;
const ESTIMATED_BYTES_PER_TILE = 34 * 1024;

export const WEATHER_OUTDATED_THRESHOLD_MS = 6 * 60 * 60 * 1000;
export const SNAPSHOT_OUTDATED_THRESHOLD_MS = 7 * 24 * 60 * 60 * 1000;

export type DataFreshnessStatus =
  | "CURRENT_ONLINE_DATA"
  | "SAVED_OFFLINE_SNAPSHOT"
  | "OUTDATED_SNAPSHOT"
  | "UNAVAILABLE_DATA";

export type DatasetAvailability = "AVAILABLE" | "PARTIAL" | "UNAVAILABLE";

export type PackDatasetKey =
  | "hazard_assessment"
  | "shelters"
  | "road_route"
  | "weather_snapshot"
  | "playbooks"
  | "map_tiles";

export interface PackDatasetAudit {
  datasetKey: PackDatasetKey;
  title: string;
  provenance: string;
  originalTimestamp: string | null;
  downloadedAt: string;
  availability: DatasetAvailability;
  limitationNote: string;
}

export interface PackTileSnapshot {
  status: "BOUNDED_CACHE" | "PARTIAL" | "VECTOR_ONLY" | "UNAVAILABLE" | "CANCELLED";
  provider: string;
  attribution: string;
  zoomRange: [number, number];
  radiusKm: number;
  plannedTileCount: number;
  cachedTileCount: number;
  tileBytes: number;
  tileUrls: string[];
  policyNote: string;
}

export interface OfflineSafetyPackMetadata {
  packId: string;
  areaId: string;
  areaName: string;
  displayName: string;
  category: IndiaLocation["category"];
  stateName: string | null;
  districtName: string | null;
  latitude: number;
  longitude: number;
  downloadedAt: string;
  originalObservationAt: string | null;
  sourceMode: "LIVE_SERVER_AND_CLIENT" | "ON_DEVICE_BASELINE";
  payloadBytes: number;
  tileCacheBytes: number;
  integrityChecksum: string;
  hasAdequateCoverage: boolean;
  coverageNotes: string[];
}

export interface OfflineSafetyPackRecord {
  schemaVersion: 1;
  packId: string;
  metadata: OfflineSafetyPackMetadata;
  location: IndiaLocation;
  locationContext: IndiaLocationContext;
  helplines: CitizenHelpline[];
  playbookIds: readonly PlaybookHazardId[];
  datasetAudits: PackDatasetAudit[];
  tileSnapshot: PackTileSnapshot;
}

export interface PackDownloadProgress {
  phase:
    | "preparing"
    | "fetching_context"
    | "verifying_integrity"
    | "caching_tiles"
    | "committing_pack"
    | "completed"
    | "cancelled"
    | "failed";
  percent: number;
  message: string;
  tilesCompleted: number;
  tilesTotal: number;
}

export interface PackPreDownloadEstimate {
  packId: string;
  location: IndiaLocation;
  estimatedContextBytes: number;
  estimatedTileCount: number;
  estimatedTileBytes: number;
  estimatedTotalBytes: number;
  zoomRange: [number, number];
  radiusKm: number;
  tileUrls: string[];
}

export interface PackPreviewSummary {
  datasetAudits: Array<{
    datasetKey: PackDatasetKey;
    title: string;
    provenance: string;
    originalTimestamp: string | null;
    availability: DatasetAvailability;
    limitationNote: string;
  }>;
  hasAdequateCoverage: boolean;
  coverageWarning: string | null;
}

export interface StorageQuotaStatus {
  supported: boolean;
  usageBytes: number | null;
  quotaBytes: number | null;
}

export interface OfflinePackEnv {
  indexedDB?: IDBFactory;
  caches?: CacheStorage;
  fetch?: typeof fetch;
  storageManager?: StorageManager;
}

const PRIVATE_FAMILY_KEYS = new Set([
  "goBagCheckedIds",
  "goBagNotes",
  "documentsCheckedIds",
  "familyPlan",
  "specialCareCategories",
  "specialCareCheckedIds",
  "primaryContact",
  "secondaryContact",
  "outOfAreaContact",
  "primaryMeetingPoint",
  "alternativeMeetingPoint",
  "communicationNotes",
]);

function getEnv(override?: OfflinePackEnv): OfflinePackEnv {
  if (typeof window === "undefined") {
    return override ?? {};
  }
  return {
    indexedDB: override?.indexedDB ?? window.indexedDB,
    caches: override?.caches ?? (typeof window.caches !== "undefined" ? window.caches : undefined),
    fetch: override?.fetch ?? (typeof globalThis.fetch === "function" ? globalThis.fetch.bind(globalThis) : undefined),
    storageManager: override?.storageManager ?? navigator?.storage,
  };
}

export function isOfflinePackStorageSupported(envOverride?: OfflinePackEnv): boolean {
  const env = getEnv(envOverride);
  return Boolean(env.indexedDB);
}

export function makeOfflinePackId(locationId: string): string {
  return `pack:${locationId}`;
}

export function computePackChecksum(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

function estimateUtf8Bytes(str: string): number {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(str).length;
  }
  return str.length * 2;
}

export function hasPrivateFamilyDataLeak(payload: unknown): boolean {
  const visited = new Set<unknown>();
  const inspect = (node: unknown): boolean => {
    if (!node || typeof node !== "object") return false;
    if (visited.has(node)) return false;
    visited.add(node);
    if (Array.isArray(node)) {
      return node.some(inspect);
    }
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (PRIVATE_FAMILY_KEYS.has(k)) return true;
      if (inspect(v)) return true;
    }
    return false;
  };
  return inspect(payload);
}

function latLonToTileXY(lat: number, lon: number, zoom: number): { x: number; y: number } {
  const latRad = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  const n = Math.pow(2, zoom);
  const x = Math.floor(((lon + 180) / 360) * n);
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  );
  return {
    x: Math.max(0, Math.min(n - 1, x)),
    y: Math.max(0, Math.min(n - 1, y)),
  };
}

const ESRI_SATELLITE_TEMPLATE =
  "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const ESRI_LABEL_TEMPLATE =
  "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";

/**
 * Generates a strictly bounded Esri raster tile URL list around a pack's center.
 * Respects OpenStreetMap Tile Usage Policy by never bulk-downloading tile.openstreetmap.org.
 */
export function buildBoundedTilePlan(
  latitude: number,
  longitude: number,
  options?: { radiusKm?: number; minZoom?: number; maxZoom?: number; maxTiles?: number }
): {
  tileUrls: string[];
  zoomRange: [number, number];
  radiusKm: number;
  estimatedTileBytes: number;
} {
  const radiusKm = Math.min(Math.max(options?.radiusKm ?? PACK_TILE_RADIUS_KM, 2), 15);
  const minZoom = Math.max(PACK_TILE_MIN_ZOOM, Math.min(options?.minZoom ?? PACK_TILE_MIN_ZOOM, PACK_TILE_MAX_ZOOM));
  const maxZoom = Math.min(PACK_TILE_MAX_ZOOM, Math.max(minZoom, options?.maxZoom ?? PACK_TILE_MAX_ZOOM));
  const maxTiles = Math.min(options?.maxTiles ?? MAX_PACK_RASTER_TILES, MAX_PACK_RASTER_TILES);

  const dLat = radiusKm / 111.32;
  const dLon = radiusKm / (111.32 * Math.max(0.2, Math.cos((latitude * Math.PI) / 180)));

  const urls: string[] = [];
  const seen = new Set<string>();

  for (let z = minZoom; z <= maxZoom; z++) {
    const topLeft = latLonToTileXY(latitude + dLat, longitude - dLon, z);
    const bottomRight = latLonToTileXY(latitude - dLat, longitude + dLon, z);

    const xMin = Math.min(topLeft.x, bottomRight.x);
    const xMax = Math.max(topLeft.x, bottomRight.x);
    const yMin = Math.min(topLeft.y, bottomRight.y);
    const yMax = Math.max(topLeft.y, bottomRight.y);

    for (let x = xMin; x <= xMax; x++) {
      for (let y = yMin; y <= yMax; y++) {
        if (urls.length >= maxTiles) break;
        const satUrl = ESRI_SATELLITE_TEMPLATE.replace("{z}", String(z))
          .replace("{y}", String(y))
          .replace("{x}", String(x));
        if (!seen.has(satUrl)) {
          seen.add(satUrl);
          urls.push(satUrl);
        }
        if (urls.length >= maxTiles) break;
        const lblUrl = ESRI_LABEL_TEMPLATE.replace("{z}", String(z))
          .replace("{y}", String(y))
          .replace("{x}", String(x));
        if (!seen.has(lblUrl)) {
          seen.add(lblUrl);
          urls.push(lblUrl);
        }
      }
      if (urls.length >= maxTiles) break;
    }
    if (urls.length >= maxTiles) break;
  }

  return {
    tileUrls: urls,
    zoomRange: [minZoom, maxZoom],
    radiusKm,
    estimatedTileBytes: urls.length * ESTIMATED_BYTES_PER_TILE,
  };
}

export function estimatePackBeforeDownload(
  location: IndiaLocation,
  includeTiles = true,
  previewContext?: IndiaLocationContext | null
): PackPreDownloadEstimate {
  const tilePlan = includeTiles
    ? buildBoundedTilePlan(location.latitude, location.longitude)
    : {
        tileUrls: [],
        zoomRange: [PACK_TILE_MIN_ZOOM, PACK_TILE_MAX_ZOOM] as [number, number],
        radiusKm: PACK_TILE_RADIUS_KM,
        estimatedTileBytes: 0,
      };

  const estimatedContextBytes = previewContext
    ? Math.max(12 * 1024, estimateUtf8Bytes(JSON.stringify(previewContext)))
    : 48 * 1024;

  return {
    packId: makeOfflinePackId(location.id),
    location,
    estimatedContextBytes,
    estimatedTileCount: tilePlan.tileUrls.length,
    estimatedTileBytes: tilePlan.estimatedTileBytes,
    estimatedTotalBytes: estimatedContextBytes + tilePlan.estimatedTileBytes,
    zoomRange: tilePlan.zoomRange,
    radiusKm: tilePlan.radiusKm,
    tileUrls: tilePlan.tileUrls,
  };
}

export function buildPackDatasetAudits(
  context: IndiaLocationContext | null | undefined,
  downloadedAt: string,
  tileSnapshot: Pick<PackTileSnapshot, "status" | "cachedTileCount" | "plannedTileCount" | "provider" | "attribution">
): PackPreviewSummary & { datasetAudits: PackDatasetAudit[]; coverageNotes: string[] } {
  const canonical = resolveCanonicalDecisionState(context);
  const env = context?.environment;
  const reloc = context?.decision?.relocationAssessment;
  const cap = context?.decision?.capacityAssessment;
  const route = context?.decision?.routingAssessment;
  const hazProv = context?.decision?.hazardAssessment?.provenance;

  const hasHazard = Boolean(context && canonical.hazardTier !== "UNKNOWN");
  const eligibleShelters = (reloc?.nearestFacilities ?? []).filter(
    (f) => f.facilityRole !== "HOSPITAL_MEDICAL_SUPPORT"
  );
  const hasShelters = eligibleShelters.length > 0;
  const hasVerifiedRoadRoute = Boolean(
    route?.status === "ROAD_ROUTE_VERIFIED" && route.isRoadRoute && (route.routeCoordinates?.length ?? 0) >= 2
  );
  const hasWeather = Boolean(env && (env.temperatureC !== null || env.precipitationMm !== null));

  const audits: PackDatasetAudit[] = [
    {
      datasetKey: "hazard_assessment",
      title: "Local Hazard Assessment & Provenance",
      provenance: hazProv?.sourceName ?? context?.provenance?.provenanceLabel ?? "Multi-source screening register",
      originalTimestamp:
        hazProv?.observedAt ?? context?.provenance?.observedAt ?? context?.decision?.decisionTimestamp ?? null,
      downloadedAt,
      availability: hasHazard ? "AVAILABLE" : "UNAVAILABLE",
      limitationNote: hasHazard
        ? context?.location.category === "District" || context?.location.category === "State"
          ? "Area screening snapshot — street-level flooding or slope instability varies locally."
          : "Saved hazard snapshot from download time; does not reflect live post-download events."
        : "Verified hazard evidence is unavailable for this location.",
    },
    {
      datasetKey: "shelters",
      title: "Mapped Shelters & Emergency Facilities",
      provenance: cap?.capacitySource ?? context?.infrastructure?.source ?? "OpenStreetMap / SDMA Baseline",
      originalTimestamp: context?.infrastructure?.observedAt ?? context?.decision?.decisionTimestamp ?? null,
      downloadedAt,
      availability: hasShelters ? (canonical.capacityVerified ? "AVAILABLE" : "PARTIAL") : "UNAVAILABLE",
      limitationNote: hasShelters
        ? canonical.capacityVerified
          ? "Saved shelter list only — current open status and real-time occupancy require local confirmation (1077)."
          : "Shelter locations mapped, but bed capacity is unverified and current open status is unavailable offline."
        : "No mapped evacuation shelters within search radius.",
    },
    {
      datasetKey: "road_route",
      title: "Saved Road Route Geometry",
      provenance: route?.isRoadRoute ? "OSRM / Verified Road Network" : "Route geometry status",
      originalTimestamp: context?.decision?.decisionTimestamp ?? null,
      downloadedAt,
      availability: hasVerifiedRoadRoute ? "AVAILABLE" : "UNAVAILABLE",
      limitationNote: hasVerifiedRoadRoute
        ? "Saved route geometry only — does not account for live floodwater, landslides, or road closures."
        : canonical.routingStatus === "DIRECT_DISTANCE_FALLBACK"
        ? "Verified driving route unavailable; only straight-line distance exists (not a road route)."
        : "No verified evacuation road route saved for this pack.",
    },
    {
      datasetKey: "weather_snapshot",
      title: "Saved Weather Context Snapshot",
      provenance: env?.source ?? "Open-Meteo Forecast Model",
      originalTimestamp: env?.observedAt ?? null,
      downloadedAt,
      availability: hasWeather ? "AVAILABLE" : "UNAVAILABLE",
      limitationNote: hasWeather
        ? "Modelled snapshot from pack download time — not a current observation or official IMD warning."
        : "Weather snapshot unavailable at download time.",
    },
    {
      datasetKey: "playbooks",
      title: "Six Hazard Playbooks (EN / HI / TE) & Helplines",
      provenance: "ResQ Bundled Public Preparedness Guidance",
      originalTimestamp: null,
      downloadedAt,
      availability: "AVAILABLE",
      limitationNote: "General safety guidance bundled on-device; does not replace official local directives.",
    },
    {
      datasetKey: "map_tiles",
      title: "Bounded Offline Map Tiles",
      provenance: `${tileSnapshot.provider} (${tileSnapshot.attribution})`,
      originalTimestamp: downloadedAt,
      downloadedAt,
      availability:
        tileSnapshot.status === "BOUNDED_CACHE"
          ? "AVAILABLE"
          : tileSnapshot.status === "PARTIAL"
          ? "PARTIAL"
          : tileSnapshot.plannedTileCount === 0
          ? "UNAVAILABLE"
          : "PARTIAL",
      limitationNote:
        tileSnapshot.cachedTileCount > 0
          ? `${tileSnapshot.cachedTileCount} bounded raster tiles cached (vector district/shelter layers stay available offline).`
          : "Raster tiles unavailable or skipped; vector boundary, shelter markers, and saved routes render without external tiles.",
    },
  ];

  const coverageNotes: string[] = [];
  if (!hasHazard) coverageNotes.push("Hazard classification is UNKNOWN due to sparse local evidence.");
  if (!hasShelters) coverageNotes.push("No public evacuation shelter records available in mapped dataset.");
  if (!canonical.capacityVerified) coverageNotes.push("Shelter bed capacities are unverified.");
  if (!hasVerifiedRoadRoute) coverageNotes.push("Verified OSRM road route geometry unavailable.");

  const hasAdequateCoverage = hasHazard || hasShelters;
  const coverageWarning = !hasAdequateCoverage
    ? "Source coverage is limited for this location: both local hazard evidence and shelter records are currently unavailable."
    : !hasVerifiedRoadRoute || !hasShelters
    ? "Partial coverage: some datasets (such as road routing or shelters) are unavailable and will remain marked unavailable offline."
    : null;

  return {
    datasetAudits: audits.map(({ datasetKey, title, provenance, originalTimestamp, availability, limitationNote }) => ({
      datasetKey,
      title,
      provenance,
      originalTimestamp,
      downloadedAt,
      availability,
      limitationNote,
    })),
    hasAdequateCoverage,
    coverageWarning,
    coverageNotes,
  };
}

export function classifyDatasetFreshness(
  audit: Pick<PackDatasetAudit, "datasetKey" | "availability" | "originalTimestamp" | "downloadedAt">,
  nowMs: number = Date.now()
): DataFreshnessStatus {
  if (audit.availability === "UNAVAILABLE") {
    return "UNAVAILABLE_DATA";
  }
  if (audit.datasetKey === "playbooks") {
    return "SAVED_OFFLINE_SNAPSHOT";
  }
  if (audit.datasetKey === "weather_snapshot") {
    const refIso = audit.originalTimestamp ?? audit.downloadedAt;
    const refMs = Date.parse(refIso);
    if (!Number.isFinite(refMs) || nowMs - refMs > WEATHER_OUTDATED_THRESHOLD_MS) {
      return "OUTDATED_SNAPSHOT";
    }
    return "SAVED_OFFLINE_SNAPSHOT";
  }
  const dlMs = Date.parse(audit.downloadedAt);
  if (!Number.isFinite(dlMs) || nowMs - dlMs > SNAPSHOT_OUTDATED_THRESHOLD_MS) {
    return "OUTDATED_SNAPSHOT";
  }
  return "SAVED_OFFLINE_SNAPSHOT";
}

export function classifyOverallPackFreshness(
  pack: OfflineSafetyPackRecord | null | undefined,
  nowMs: number = Date.now()
): DataFreshnessStatus {
  if (!pack) return "UNAVAILABLE_DATA";
  if (!pack.metadata.hasAdequateCoverage) return "UNAVAILABLE_DATA";
  const dlMs = Date.parse(pack.metadata.downloadedAt);
  if (!Number.isFinite(dlMs) || nowMs - dlMs > SNAPSHOT_OUTDATED_THRESHOLD_MS) {
    return "OUTDATED_SNAPSHOT";
  }
  return "SAVED_OFFLINE_SNAPSHOT";
}

function openPackDb(envOverride?: OfflinePackEnv): Promise<IDBDatabase> {
  const env = getEnv(envOverride);
  if (!env.indexedDB) {
    return Promise.reject(new Error("IndexedDB is unavailable in this browser environment."));
  }
  return new Promise((resolve, reject) => {
    try {
      const request = env.indexedDB!.open(OFFLINE_PACK_DB_NAME, OFFLINE_PACK_DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(OFFLINE_PACK_STORE_NAME)) {
          db.createObjectStore(OFFLINE_PACK_STORE_NAME, { keyPath: "packId" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error("Failed to open Offline Safety Pack store."));
    } catch (err) {
      reject(err instanceof Error ? err : new Error("Failed to access IndexedDB."));
    }
  });
}

function runIdbTransaction<T>(
  db: IDBDatabase,
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(OFFLINE_PACK_STORE_NAME, mode);
      const store = tx.objectStore(OFFLINE_PACK_STORE_NAME);
      const req = executor(store);
      let resultValue: T;
      req.onsuccess = () => {
        resultValue = req.result;
      };
      req.onerror = () => reject(req.error ?? new Error("IndexedDB request error."));
      tx.oncomplete = () => resolve(resultValue);
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed."));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted."));
    } catch (err) {
      reject(err);
    }
  });
}

export function validateStoredPackRecord(raw: unknown): OfflineSafetyPackRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Record<string, unknown>;
  if (candidate.schemaVersion !== 1) return null;
  if (typeof candidate.packId !== "string" || !candidate.packId.startsWith("pack:")) return null;
  const meta = candidate.metadata as Record<string, unknown> | undefined;
  const loc = candidate.location as Record<string, unknown> | undefined;
  const ctx = candidate.locationContext as Record<string, unknown> | undefined;
  if (!meta || !loc || !ctx) return null;
  if (typeof meta.downloadedAt !== "string" || typeof meta.integrityChecksum !== "string") return null;
  if (typeof loc.id !== "string" || typeof loc.latitude !== "number" || typeof loc.longitude !== "number") {
    return null;
  }
  if (hasPrivateFamilyDataLeak(candidate)) {
    return null;
  }

  const expectedChecksum = computePackChecksum(
    JSON.stringify({
      packId: candidate.packId,
      locationId: loc.id,
      downloadedAt: meta.downloadedAt,
      decisionHash: (ctx.decision as any)?.decisionSnapshotHash ?? null,
    })
  );
  if (meta.integrityChecksum !== expectedChecksum) {
    return null;
  }

  return candidate as unknown as OfflineSafetyPackRecord;
}

export async function listOfflineSafetyPacks(
  envOverride?: OfflinePackEnv
): Promise<OfflineSafetyPackRecord[]> {
  if (!isOfflinePackStorageSupported(envOverride)) return [];
  let db: IDBDatabase | null = null;
  try {
    db = await openPackDb(envOverride);
    const rawRows = await runIdbTransaction<unknown[]>(db, "readonly", (store) => store.getAll());
    const valid: OfflineSafetyPackRecord[] = [];
    for (const row of rawRows ?? []) {
      const checked = validateStoredPackRecord(row);
      if (checked) valid.push(checked);
    }
    valid.sort((a, b) => Date.parse(b.metadata.downloadedAt) - Date.parse(a.metadata.downloadedAt));
    return valid;
  } catch {
    return [];
  } finally {
    db?.close();
  }
}

export async function getOfflineSafetyPack(
  packId: string,
  envOverride?: OfflinePackEnv
): Promise<OfflineSafetyPackRecord | null> {
  if (!isOfflinePackStorageSupported(envOverride)) return null;
  let db: IDBDatabase | null = null;
  try {
    db = await openPackDb(envOverride);
    const raw = await runIdbTransaction<unknown>(db, "readonly", (store) => store.get(packId));
    return validateStoredPackRecord(raw);
  } catch {
    return null;
  } finally {
    db?.close();
  }
}

export async function getStorageQuotaStatus(
  envOverride?: OfflinePackEnv
): Promise<StorageQuotaStatus> {
  const env = getEnv(envOverride);
  if (!env.storageManager || typeof env.storageManager.estimate !== "function") {
    return { supported: false, usageBytes: null, quotaBytes: null };
  }
  try {
    const est = await env.storageManager.estimate();
    return {
      supported: true,
      usageBytes: typeof est.usage === "number" ? est.usage : null,
      quotaBytes: typeof est.quota === "number" ? est.quota : null,
    };
  } catch {
    return { supported: false, usageBytes: null, quotaBytes: null };
  }
}

async function cleanupSpecificTiles(
  urls: string[],
  env: OfflinePackEnv
): Promise<void> {
  if (!env.caches || urls.length === 0) return;
  try {
    const cache = await env.caches.open(OFFLINE_TILE_CACHE_NAME);
    await Promise.all(urls.map((url) => cache.delete(url).catch(() => false)));
  } catch {
    // Ignore cleanup errors
  }
}

export async function deleteOfflineSafetyPack(
  packId: string,
  envOverride?: OfflinePackEnv
): Promise<{ deleted: boolean; cleanedTileCount: number }> {
  const env = getEnv(envOverride);
  if (!env.indexedDB) {
    return { deleted: false, cleanedTileCount: 0 };
  }
  let db: IDBDatabase | null = null;
  try {
    db = await openPackDb(env);
    const existingRows = await runIdbTransaction<unknown[]>(db, "readonly", (store) => store.getAll());
    const existingValid = (existingRows ?? [])
      .map(validateStoredPackRecord)
      .filter((r): r is OfflineSafetyPackRecord => Boolean(r));
    const target = existingValid.find((r) => r.packId === packId);

    await runIdbTransaction(db, "readwrite", (store) => store.delete(packId));

    // Only delete raster tiles not referenced by any remaining saved pack
    let cleanedTileCount = 0;
    if (target && target.tileSnapshot.tileUrls.length > 0 && env.caches) {
      const remainingUrls = new Set<string>();
      for (const other of existingValid) {
        if (other.packId === packId) continue;
        for (const u of other.tileSnapshot.tileUrls) remainingUrls.add(u);
      }
      const unreferenced = target.tileSnapshot.tileUrls.filter((u) => !remainingUrls.has(u));
      await cleanupSpecificTiles(unreferenced, env);
      cleanedTileCount = unreferenced.length;
    }

    return { deleted: true, cleanedTileCount };
  } finally {
    db?.close();
  }
}

export interface DownloadPackParams {
  location: IndiaLocation;
  fetchContext: (location: IndiaLocation, signal: AbortSignal) => Promise<{
    context: IndiaLocationContext;
    sourceMode: "LIVE_SERVER_AND_CLIENT" | "ON_DEVICE_BASELINE";
  }>;
  includeTiles?: boolean;
  signal?: AbortSignal;
  onProgress?: (progress: PackDownloadProgress) => void;
  env?: OfflinePackEnv;
}

export async function downloadOfflineSafetyPack(
  params: DownloadPackParams
): Promise<OfflineSafetyPackRecord> {
  const env = getEnv(params.env);
  if (!env.indexedDB) {
    throw new Error("Offline storage (IndexedDB) is unavailable in this browser.");
  }

  const controller = new AbortController();
  const externalSignal = params.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  const checkAborted = () => {
    if (controller.signal.aborted) {
      const err = new Error("Offline pack download cancelled by user.");
      err.name = "AbortError";
      throw err;
    }
  };

  const newlyCachedUrls: string[] = [];

  try {
    params.onProgress?.({
      phase: "fetching_context",
      percent: 15,
      message: "Downloading local hazard, shelter & route records...",
      tilesCompleted: 0,
      tilesTotal: 0,
    });
    checkAborted();

    const { context, sourceMode } = await params.fetchContext(params.location, controller.signal);
    checkAborted();

    if (hasPrivateFamilyDataLeak(context)) {
      throw new Error("Privacy violation blocked: private family fields cannot be stored in public packs.");
    }

    params.onProgress?.({
      phase: "verifying_integrity",
      percent: 32,
      message: "Checking data provenance and storage quota...",
      tilesCompleted: 0,
      tilesTotal: 0,
    });

    const includeTiles = params.includeTiles !== false;
    const tilePlan = includeTiles
      ? buildBoundedTilePlan(context.location.latitude, context.location.longitude)
      : {
          tileUrls: [],
          zoomRange: [PACK_TILE_MIN_ZOOM, PACK_TILE_MAX_ZOOM] as [number, number],
          radiusKm: PACK_TILE_RADIUS_KM,
          estimatedTileBytes: 0,
        };

    const quota = await getStorageQuotaStatus(env);
    if (
      quota.supported &&
      quota.quotaBytes !== null &&
      quota.usageBytes !== null &&
      quota.quotaBytes - quota.usageBytes < 256 * 1024
    ) {
      const qErr = new Error("Insufficient browser storage quota available for Offline Safety Pack.");
      qErr.name = "QuotaExceededError";
      throw qErr;
    }

    let cachedUrls: string[] = [];
    let tileBytes = 0;

    if (includeTiles && tilePlan.tileUrls.length > 0 && env.caches && env.fetch) {
      const cache = await env.caches.open(OFFLINE_TILE_CACHE_NAME);
      const totalTiles = tilePlan.tileUrls.length;

      for (let i = 0; i < totalTiles; i++) {
        checkAborted();
        const url = tilePlan.tileUrls[i];

        const existingMatch = await cache.match(url);
        if (existingMatch) {
          cachedUrls.push(url);
        } else {
          try {
            const res = await env.fetch(url, { signal: controller.signal, mode: "cors" });
            if (res.ok) {
              const cloned = typeof res.clone === "function" ? res.clone() : res;
              const blob = typeof cloned.blob === "function" ? await cloned.blob().catch(() => null) : null;
              tileBytes += blob?.size ?? 1024;
              await cache.put(url, res);
              newlyCachedUrls.push(url);
              cachedUrls.push(url);
            }
          } catch (err) {
            if ((err as Error)?.name === "AbortError") throw err;
            // Missing single tile is handled gracefully; continue with remaining tiles
          }
        }

        const tilePct = 35 + Math.round(((i + 1) / totalTiles) * 50);
        params.onProgress?.({
          phase: "caching_tiles",
          percent: tilePct,
          message: `Caching bounded offline map tiles (${i + 1} / ${totalTiles})...`,
          tilesCompleted: i + 1,
          tilesTotal: totalTiles,
        });
      }
    }

    checkAborted();

    const downloadedAt = new Date().toISOString();
    const tileSnapshot: PackTileSnapshot = {
      status:
        !includeTiles || tilePlan.tileUrls.length === 0
          ? "VECTOR_ONLY"
          : cachedUrls.length === tilePlan.tileUrls.length
          ? "BOUNDED_CACHE"
          : cachedUrls.length > 0
          ? "PARTIAL"
          : "UNAVAILABLE",
      provider: "Esri ArcGIS World Imagery & Reference (OSM bulk scraping disabled)",
      attribution: "Tiles © Esri, HERE, Garmin",
      zoomRange: tilePlan.zoomRange,
      radiusKm: tilePlan.radiusKm,
      plannedTileCount: tilePlan.tileUrls.length,
      cachedTileCount: cachedUrls.length,
      tileBytes,
      tileUrls: cachedUrls,
      policyNote:
        "Bounded local snapshot only (max zoom 11). OpenStreetMap bulk tile downloading is disabled per OSM policy; vector boundaries & shelters still render offline.",
    };

    const previewAudit = buildPackDatasetAudits(context, downloadedAt, tileSnapshot);
    const packId = makeOfflinePackId(context.location.id);
    const originalObservationAt =
      context.environment.observedAt ?? context.decision?.decisionTimestamp ?? null;

    const integrityChecksum = computePackChecksum(
      JSON.stringify({
        packId,
        locationId: context.location.id,
        downloadedAt,
        decisionHash: context.decision?.decisionSnapshotHash ?? null,
      })
    );

    const clonedContext = JSON.parse(JSON.stringify(context)) as IndiaLocationContext;
    const payloadBytes = estimateUtf8Bytes(JSON.stringify(clonedContext));

    const record: OfflineSafetyPackRecord = {
      schemaVersion: 1,
      packId,
      metadata: {
        packId,
        areaId: context.location.id,
        areaName: context.location.name,
        displayName: context.location.displayName,
        category: context.location.category,
        stateName: context.location.address?.state ?? null,
        districtName: context.location.address?.district ?? context.location.address?.city ?? null,
        latitude: context.location.latitude,
        longitude: context.location.longitude,
        downloadedAt,
        originalObservationAt,
        sourceMode,
        payloadBytes,
        tileCacheBytes: tileBytes,
        integrityChecksum,
        hasAdequateCoverage: previewAudit.hasAdequateCoverage,
        coverageNotes: previewAudit.coverageNotes,
      },
      location: clonedContext.location,
      locationContext: clonedContext,
      helplines: PUBLIC_EMERGENCY_HELPLINES,
      playbookIds: PLAYBOOK_HAZARD_IDS,
      datasetAudits: previewAudit.datasetAudits,
      tileSnapshot,
    };

    params.onProgress?.({
      phase: "committing_pack",
      percent: 94,
      message: "Saving and verifying Offline Safety Pack in IndexedDB...",
      tilesCompleted: cachedUrls.length,
      tilesTotal: tilePlan.tileUrls.length,
    });

    checkAborted();

    let db: IDBDatabase | null = null;
    try {
      db = await openPackDb(env);
      const prevRaw = await runIdbTransaction<unknown>(db, "readonly", (store) => store.get(packId));
      const prevValid = validateStoredPackRecord(prevRaw);

      await runIdbTransaction(db, "readwrite", (store) => store.put(record));

      // Verify committed pack readback integrity before reporting success
      const readbackRaw = await runIdbTransaction<unknown>(db, "readonly", (store) => store.get(packId));
      const verified = validateStoredPackRecord(readbackRaw);
      if (!verified || verified.metadata.integrityChecksum !== record.metadata.integrityChecksum) {
        throw new Error("IndexedDB commit verification failed.");
      }

      // If updating, clean up tiles exclusively used by old pack version
      if (prevValid && prevValid.tileSnapshot.tileUrls.length > 0) {
        const newSet = new Set(cachedUrls);
        const obsoleteTiles = prevValid.tileSnapshot.tileUrls.filter((u) => !newSet.has(u));
        if (obsoleteTiles.length > 0) {
          const allPacks = await runIdbTransaction<unknown[]>(db, "readonly", (store) => store.getAll());
          const usedElsewhere = new Set<string>();
          for (const row of allPacks ?? []) {
            const p = validateStoredPackRecord(row);
            if (!p || p.packId === packId) continue;
            for (const u of p.tileSnapshot.tileUrls) usedElsewhere.add(u);
          }
          await cleanupSpecificTiles(
            obsoleteTiles.filter((u) => !usedElsewhere.has(u)),
            env
          );
        }
      }

      params.onProgress?.({
        phase: "completed",
        percent: 100,
        message: "Offline Safety Pack verified and ready.",
        tilesCompleted: cachedUrls.length,
        tilesTotal: tilePlan.tileUrls.length,
      });

      return verified;
    } finally {
      db?.close();
    }
  } catch (err) {
    // Partial-download cleanup: remove ONLY newly added tiles from this aborted/failed run
    // while leaving any existing committed pack in IndexedDB 100% untouched.
    if (newlyCachedUrls.length > 0) {
      try {
        const existingPacks = await listOfflineSafetyPacks(env);
        const stillNeeded = new Set<string>();
        for (const p of existingPacks) {
          for (const u of p.tileSnapshot.tileUrls) stillNeeded.add(u);
        }
        await cleanupSpecificTiles(
          newlyCachedUrls.filter((u) => !stillNeeded.has(u)),
          env
        );
      } catch {
        // Ignore cleanup failure
      }
    }

    const cancelled = (err as Error)?.name === "AbortError";
    params.onProgress?.({
      phase: cancelled ? "cancelled" : "failed",
      percent: 0,
      message: cancelled
        ? "Download cancelled — any previous saved pack remains intact."
        : err instanceof Error
        ? err.message
        : "Offline Safety Pack download failed.",
      tilesCompleted: 0,
      tilesTotal: 0,
    });
    throw err;
  } finally {
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}
