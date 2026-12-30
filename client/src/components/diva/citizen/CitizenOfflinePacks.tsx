import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  buildPackDatasetAudits,
  classifyDatasetFreshness,
  classifyOverallPackFreshness,
  deleteOfflineSafetyPack,
  downloadOfflineSafetyPack,
  estimatePackBeforeDownload,
  getStorageQuotaStatus,
  isOfflinePackStorageSupported,
  listOfflineSafetyPacks,
  makeOfflinePackId,
  type DataFreshnessStatus,
  type OfflineSafetyPackRecord,
  type PackDownloadProgress,
  type StorageQuotaStatus,
} from "@/lib/offlineSafetyPacks";
import {
  buildStandaloneIndiaContext,
  searchStandaloneIndiaLocations,
} from "@/lib/standaloneFallback";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import type { CitizenTabId } from "@/pages/homeUi";
import { resolveIndiaLocationSelection, type IndiaLocation, type IndiaLocationContext } from "@shared/india";
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Database,
  DownloadCloud,
  Eye,
  HardDrive,
  Info,
  Lock,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  WifiOff,
  XCircle,
} from "lucide-react";

interface CitizenOfflinePacksProps {
  currentLocation: IndiaLocation;
  currentLiveContext?: IndiaLocationContext | null;
  isOnline: boolean;
  activeSavedPackId: string | null;
  onOpenSavedPack: (pack: OfflineSafetyPackRecord) => void;
  onExitSavedPack: () => void;
  onNavigateTab: (tab: CitizenTabId) => void;
}

function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes)) return "Unavailable";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function freshnessBadgeLabel(status: DataFreshnessStatus): string {
  switch (status) {
    case "CURRENT_ONLINE_DATA":
      return "Current online data";
    case "SAVED_OFFLINE_SNAPSHOT":
      return "Saved offline snapshot";
    case "OUTDATED_SNAPSHOT":
      return "Outdated snapshot";
    case "UNAVAILABLE_DATA":
    default:
      return "Unavailable data";
  }
}

function freshnessBadgeClass(status: DataFreshnessStatus): string {
  switch (status) {
    case "CURRENT_ONLINE_DATA":
      return "bg-[#e7f6ec] text-[#15803d]";
    case "SAVED_OFFLINE_SNAPSHOT":
      return "bg-[#e6f4f7] text-[#11586d]";
    case "OUTDATED_SNAPSHOT":
      return "bg-amber-100 text-amber-900";
    case "UNAVAILABLE_DATA":
    default:
      return "bg-slate-100 text-slate-700";
  }
}

export function CitizenOfflinePacks({
  currentLocation,
  currentLiveContext = null,
  isOnline,
  activeSavedPackId,
  onOpenSavedPack,
  onExitSavedPack,
  onNavigateTab,
}: CitizenOfflinePacksProps) {
  const { tr } = useLanguage();
  const utils = trpc.useUtils();

  const [storageSupported] = useState<boolean>(() => isOfflinePackStorageSupported());
  const [packs, setPacks] = useState<OfflineSafetyPackRecord[]>([]);
  const [quota, setQuota] = useState<StorageQuotaStatus>({
    supported: false,
    usageBytes: null,
    quotaBytes: null,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArea, setSelectedArea] = useState<IndiaLocation>(currentLocation);
  const [includeTiles, setIncludeTiles] = useState<boolean>(true);

  const [downloadProgress, setDownloadProgress] = useState<PackDownloadProgress | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [confirmDeletePackId, setConfirmDeletePackId] = useState<string | null>(null);
  const [expandedAuditPackId, setExpandedAuditPackId] = useState<string | null>(null);

  const refreshPacksAndQuota = async () => {
    const [loadedPacks, quotaInfo] = await Promise.all([
      listOfflineSafetyPacks(),
      getStorageQuotaStatus(),
    ]);
    setPacks(loadedPacks);
    setQuota(quotaInfo);
  };

  useEffect(() => {
    void refreshPacksAndQuota();
  }, []);

  const searchQueryReq = trpc.diva.india.search.useQuery(
    { query: searchQuery },
    {
      enabled: isOnline && searchQuery.trim().length >= 2,
      staleTime: 10 * 60 * 1000,
      retry: 0,
    }
  );

  const quickPresetLocations = useMemo(() => {
    const picks = ["Rohmoria", "Wayanad", "Puri", "Jodhpur"]
      .map((name) => resolveIndiaLocationSelection(name).location);
    const list: IndiaLocation[] = [currentLocation];
    for (const p of picks) {
      if (!list.some((item) => item.id === p.id || item.name.toLowerCase() === p.name.toLowerCase())) {
        list.push(p);
      }
    }
    return list.slice(0, 5);
  }, [currentLocation]);

  const searchResults = useMemo(() => {
    if (searchQuery.trim().length < 2) return [];
    if (searchQueryReq.data && searchQueryReq.data.length > 0) {
      return searchQueryReq.data.slice(0, 8);
    }
    return searchStandaloneIndiaLocations(searchQuery).slice(0, 8);
  }, [searchQuery, searchQueryReq.data]);

  const previewContextForSelected = useMemo(() => {
    if (
      currentLiveContext &&
      (currentLiveContext.location.id === selectedArea.id ||
        currentLiveContext.location.name.toLowerCase() === selectedArea.name.toLowerCase())
    ) {
      return currentLiveContext;
    }
    const existing = packs.find((p) => p.metadata.areaId === selectedArea.id);
    return existing?.locationContext ?? null;
  }, [currentLiveContext, packs, selectedArea]);

  const preDownloadEstimate = useMemo(
    () => estimatePackBeforeDownload(selectedArea, includeTiles, previewContextForSelected),
    [includeTiles, previewContextForSelected, selectedArea]
  );

  const preDownloadPreviewAudit = useMemo(
    () =>
      buildPackDatasetAudits(
        previewContextForSelected,
        new Date().toISOString(),
        {
          status: includeTiles ? "BOUNDED_CACHE" : "VECTOR_ONLY",
          cachedTileCount: includeTiles ? preDownloadEstimate.estimatedTileCount : 0,
          plannedTileCount: includeTiles ? preDownloadEstimate.estimatedTileCount : 0,
          provider: "Esri ArcGIS World Imagery & Reference",
          attribution: "Tiles © Esri, HERE, Garmin",
        }
      ),
    [includeTiles, preDownloadEstimate.estimatedTileCount, previewContextForSelected]
  );

  const existingPackForSelected = useMemo(
    () => packs.find((p) => p.packId === makeOfflinePackId(selectedArea.id)) ?? null,
    [packs, selectedArea.id]
  );

  const totalPacksBytes = useMemo(
    () =>
      packs.reduce(
        (sum, p) => sum + (p.metadata.payloadBytes ?? 0) + (p.metadata.tileCacheBytes ?? 0),
        0
      ),
    [packs]
  );

  const startDownloadOrUpdate = async (targetLocation: IndiaLocation) => {
    if (isDownloading) return;
    if (!isOnline) {
      setDownloadError(
        tr("Internet connection is needed to download or update an Offline Safety Pack. Your existing saved packs remain usable offline.")
      );
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsDownloading(true);
    setDownloadError(null);

    try {
      const committed = await downloadOfflineSafetyPack({
        location: targetLocation,
        includeTiles,
        signal: controller.signal,
        onProgress: (prog) => setDownloadProgress(prog),
        fetchContext: async (loc, signal) => {
          if (signal.aborted) {
            const err = new Error("Aborted");
            err.name = "AbortError";
            throw err;
          }
          try {
            const liveCtx = await utils.diva.india.context.fetch(loc);
            return {
              context: liveCtx,
              sourceMode: "LIVE_SERVER_AND_CLIENT",
            };
          } catch (fetchErr) {
            if (signal.aborted) throw fetchErr;
            // Only fall back to local baseline engine if network is still reachable cleanly
            if (!navigator.onLine) {
              throw new Error(
                "Connection lost before area snapshot finished downloading. Any previous saved pack remains intact."
              );
            }
            const baseline = await buildStandaloneIndiaContext(loc);
            return {
              context: baseline,
              sourceMode: "ON_DEVICE_BASELINE",
            };
          }
        },
      });

      await refreshPacksAndQuota();
      setSelectedArea(committed.location);
    } catch (err) {
      const isAbort = (err as Error)?.name === "AbortError";
      setDownloadError(
        isAbort
          ? tr("Download cancelled — any previous saved pack remains intact.")
          : err instanceof Error
          ? err.message
          : tr("Offline Safety Pack download failed.")
      );
      await refreshPacksAndQuota();
    } finally {
      abortControllerRef.current = null;
      setIsDownloading(false);
    }
  };

  const handleCancelDownload = () => {
    abortControllerRef.current?.abort();
  };

  const handleDeletePack = async (packId: string) => {
    await deleteOfflineSafetyPack(packId);
    if (activeSavedPackId === packId) {
      onExitSavedPack();
    }
    setConfirmDeletePackId(null);
    await refreshPacksAndQuota();
  };

  return (
    <div data-testid="citizen-offline-pack-view" className="space-y-5">
      {/* 1. HEADER & LIVE vs OFFLINE STATUS */}
      <section className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#081f2c] via-[#0d2f42] to-[#13465c] p-5 text-white shadow-[0_18px_40px_rgba(8,31,44,0.16)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-[#99f6e4]">
            <DownloadCloud className="h-3.5 w-3.5" />
            {tr("Offline Pack")}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold",
              isOnline ? "bg-[#22c55e]/20 text-[#86efac]" : "bg-amber-400/25 text-amber-200"
            )}
          >
            {!isOnline && <WifiOff className="h-3.5 w-3.5" />}
            {isOnline ? tr("Current online data") : tr("Saved offline snapshot")}
          </span>
        </div>

        <h1 className="resq-display mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {tr("Downloadable Offline Safety Packs")}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-white/80">
          {tr(
            "Save essential local hazard context, shelters, saved route geometry, emergency helplines, and all six safety playbooks on this device before signal drops."
          )}
        </p>

        {activeSavedPackId && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-white/12 px-3.5 py-2.5 text-xs text-white backdrop-blur">
            <span className="font-bold">
              {tr("Currently viewing a Saved Offline Snapshot in My Safety and Find a Safe Place.")}
            </span>
            {isOnline && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onExitSavedPack}
                className="h-8 rounded-full border-white/25 bg-white px-3 text-xs font-bold text-[#092230]"
              >
                {tr("Return to Live Online View")}
              </Button>
            )}
          </div>
        )}

        {!storageSupported && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              {tr(
                "Browser IndexedDB storage is unavailable in this session (for example, strict private browsing). Offline Safety Packs cannot be persisted on this device."
              )}
            </span>
          </div>
        )}

        {/* Storage Usage Strip */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/12 bg-white/10 p-3.5 text-xs text-white/90 backdrop-blur">
            <p className="flex items-center gap-1.5 font-bold text-white">
              <HardDrive className="h-4 w-4 text-[#5eead4]" />
              {tr("Storage Usage")}
            </p>
            <p data-testid="pack-storage-usage" className="resq-num mt-1 font-bold text-[#99f6e4]">
              {packs.length} {tr("packs saved")} · {formatBytes(totalPacksBytes)}
            </p>
            <p className="mt-0.5 text-[11px] text-white/70">
              {quota.supported && quota.quotaBytes !== null
                ? `${tr("Browser storage:")} ${formatBytes(quota.usageBytes)} / ${formatBytes(quota.quotaBytes)}`
                : tr("Browser storage quota estimate unavailable here.")}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-300/30 bg-amber-500/15 p-3.5 text-xs text-amber-100">
            <p className="flex items-center gap-1.5 font-bold text-amber-200">
              <WifiOff className="h-4 w-4 text-amber-300" />
              {tr("Offline Limitations")}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-amber-100/90">
              {tr(
                "Offline packs do not receive newly issued IMD warnings, live weather, current road closures, or live shelter occupancy without connectivity."
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 2. SELECT AREA & PRE-DOWNLOAD INSPECTION */}
      <section className="resq-card rounded-3xl p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-[#14374b]">
          {tr("Select Area")}
        </h2>
        <p className="mt-0.5 text-xs text-[#546e7a]">
          {tr("Search a district or supported locality to inspect pack contents and download.")}
        </p>

        {/* Search Input */}
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c929d]" />
          <Input
            data-testid="pack-area-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tr("Search village, district, or state for offline pack...")}
            className="h-10 rounded-xl border-[#d4e3e7] bg-[#f8fbfc] pl-9 text-sm"
          />
          {searchResults.length > 0 && (
            <div className="mt-1.5 max-h-56 overflow-y-auto rounded-xl border border-[#d8e6ea] bg-white p-1.5 shadow-lg">
              {searchResults.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  data-testid={`pack-search-result-${loc.id}`}
                  onClick={() => {
                    setSelectedArea(loc);
                    setSearchQuery("");
                    setDownloadError(null);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-[#eef7f9]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-[#14374b]">{loc.name}</span>
                    <span className="block truncate text-[11px] text-[#5e7784]">
                      {loc.category} · {loc.displayName}
                    </span>
                  </span>
                  <MapPin className="ml-2 h-3.5 w-3.5 shrink-0 text-[#177087]" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Picks */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {quickPresetLocations.map((loc) => {
            const active = selectedArea.id === loc.id;
            return (
              <button
                key={loc.id}
                type="button"
                data-testid={`pack-quick-area-${loc.name.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={() => {
                  setSelectedArea(loc);
                  setDownloadError(null);
                }}
                className={cn(
                  "rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors",
                  active
                    ? "border-[#156d84] bg-[#e6f4f7] text-[#11586d]"
                    : "border-[#dce8ec] bg-[#f8fbfc] text-[#3f5e6e] hover:bg-white"
                )}
              >
                {loc.name}
              </button>
            );
          })}
        </div>

        {/* Available Pack Contents Preview */}
        <div className="mt-4 rounded-2xl border border-[#dce8ec] bg-[#fbfdfe] p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#177087]">
                {tr("Available Pack Contents")}
              </p>
              <h3 data-testid="pack-selected-area-name" className="text-base font-extrabold text-[#123347]">
                {selectedArea.name}
              </h3>
              <p className="text-xs text-[#546e7a]">{selectedArea.displayName}</p>
            </div>
            <div className="text-right text-xs">
              <p className="font-bold text-[#14374b]">
                ~{formatBytes(preDownloadEstimate.estimatedTotalBytes)}
              </p>
              <p className="text-[11px] text-[#5e7784]">
                {includeTiles
                  ? `${preDownloadEstimate.estimatedTileCount} ${tr("bounded map tiles (z9–z11)")}`
                  : tr("Vector boundaries & data only")}
              </p>
            </div>
          </div>

          {preDownloadPreviewAudit.coverageWarning && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>{tr(preDownloadPreviewAudit.coverageWarning)}</span>
            </div>
          )}

          {/* Dataset Availability List */}
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {preDownloadPreviewAudit.datasetAudits.map((item) => (
              <div
                key={item.datasetKey}
                className="flex items-start justify-between gap-2 rounded-xl border border-[#e3edf0] bg-white p-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#15384f]">{tr(item.title)}</p>
                  <p className="mt-0.5 text-[11px] text-[#5e7784]">{item.provenance}</p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                    item.availability === "AVAILABLE"
                      ? "bg-[#dcfce7] text-[#15803d]"
                      : item.availability === "PARTIAL"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  {item.availability === "AVAILABLE"
                    ? tr("Available")
                    : item.availability === "PARTIAL"
                    ? tr("Partial")
                    : tr("Unavailable")}
                </span>
              </div>
            ))}
          </div>

          {/* Bounded Tile Option */}
          <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#e0ebee] bg-white p-3 text-xs">
            <input
              type="checkbox"
              checked={includeTiles}
              onChange={(e) => setIncludeTiles(e.target.checked)}
              data-testid="pack-include-tiles-checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#15728c]"
            />
            <div>
              <span className="font-bold text-[#14374b]">
                {tr("Include bounded offline map tiles (Esri imagery & place labels, zoom 9–11)")}
              </span>
              <span className="mt-0.5 block text-[11px] text-[#5e7784]">
                {tr(
                  "Respects OpenStreetMap usage policy by never bulk-scraping OSM tiles. Uncached zooms fall back cleanly to vector boundaries & shelters."
                )}
              </span>
            </div>
          </label>

          {/* Download Progress */}
          {downloadProgress && (isDownloading || downloadProgress.phase === "completed") && (
            <div
              data-testid="pack-download-progress"
              className="mt-3 rounded-xl border border-[#cce2e8] bg-[#f2f9fb] p-3 text-xs"
            >
              <div className="flex items-center justify-between font-bold text-[#12485c]">
                <span>{tr("Download Progress")}</span>
                <span>{downloadProgress.percent}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#dcecf0]">
                <div
                  className="h-full rounded-full bg-[#15728c] transition-all duration-200"
                  style={{ width: `${downloadProgress.percent}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] text-[#3b5d6d]">
                {downloadProgress.phase === "caching_tiles"
                  ? `${tr("Caching bounded offline map tiles")} (${downloadProgress.tilesCompleted} / ${downloadProgress.tilesTotal})...`
                  : tr(downloadProgress.message)}
              </p>
            </div>
          )}

          {downloadError && (
            <div
              role="alert"
              data-testid="pack-download-error"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f5c2c7] bg-[#fff5f5] p-3 text-xs text-[#7f1d1d]"
            >
              <div className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#dc2626]" />
                <span>{downloadError}</span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void startDownloadOrUpdate(selectedArea)}
                className="h-8 rounded-lg bg-white px-3 text-xs font-bold text-[#991b1b]"
              >
                <RotateCcw className="mr-1 h-3.5 w-3.5" />
                {tr("Retry")}
              </Button>
            </div>
          )}

          {/* Download / Cancel Action Row */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {!isDownloading ? (
              <Button
                type="button"
                disabled={!storageSupported}
                data-testid="pack-download-btn"
                onClick={() => void startDownloadOrUpdate(selectedArea)}
                className="h-10 rounded-xl bg-[#15455d] px-4 text-xs font-bold text-white hover:bg-[#0f3447]"
              >
                <DownloadCloud className="mr-1.5 h-4 w-4" />
                {existingPackForSelected ? tr("Update Pack") : tr("Download Pack")}
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                data-testid="pack-cancel-btn"
                onClick={handleCancelDownload}
                className="h-10 rounded-xl border-[#e5b8bd] bg-[#fff5f5] px-4 text-xs font-bold text-[#991b1b]"
              >
                {tr("Cancel Download")}
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={() => onNavigateTab("what-to-do")}
              className="h-10 rounded-xl border-[#cde0e4] bg-white px-3.5 text-xs font-semibold text-[#155a70]"
            >
              <BookOpenCheck className="mr-1.5 h-3.5 w-3.5" />
              {tr("What Should I Do?")}
            </Button>
          </div>
        </div>
      </section>

      {/* 3. DOWNLOADED PACKS LIST */}
      <section className="resq-card rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#14374b]">
              {tr("Downloaded Packs")} ({packs.length})
            </h2>
            <p className="mt-0.5 text-xs text-[#546e7a]">
              {tr("Open a saved pack anytime to inspect hazard evidence, shelters, routes, and playbooks without signal.")}
            </p>
          </div>
        </div>

        {packs.length === 0 ? (
          <div
            data-testid="pack-empty-state"
            className="mt-3 rounded-2xl border border-dashed border-[#cbdbe0] bg-[#f8fbfc] p-5 text-center text-xs text-[#546e7a]"
          >
            {tr("No Offline Safety Packs downloaded on this device yet. Select an area above to save your first pack.")}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {packs.map((pack) => {
              const overallStatus = classifyOverallPackFreshness(pack);
              const isOpen = activeSavedPackId === pack.packId;
              const isAuditExpanded = expandedAuditPackId === pack.packId;
              const packTotalBytes = pack.metadata.payloadBytes + pack.metadata.tileCacheBytes;

              return (
                <article
                  key={pack.packId}
                  data-testid={`downloaded-pack-card-${pack.packId}`}
                  className={cn(
                    "rounded-2xl border p-4 transition-colors",
                    isOpen
                      ? "border-[#156d84] bg-[#f2f9fb] ring-1 ring-[#156d84]/25"
                      : "border-[#dce8ec] bg-[#fbfdfe]"
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                            freshnessBadgeClass(overallStatus)
                          )}
                        >
                          {tr(freshnessBadgeLabel(overallStatus))}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#475569] ring-1 ring-black/5">
                          <CheckCircle2 className="h-3 w-3 text-[#15803d]" />
                          {tr("Verified")}
                        </span>
                        <span className="text-[11px] font-semibold text-[#546e7a]">
                          {formatBytes(packTotalBytes)}
                        </span>
                      </div>

                      <h3 className="mt-2 text-base font-extrabold text-[#123347]">
                        {pack.metadata.areaName}
                      </h3>
                      <p className="text-xs text-[#546e7a]">{pack.metadata.displayName}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        data-testid={`open-pack-btn-${pack.packId}`}
                        onClick={() => onOpenSavedPack(pack)}
                        className="h-9 rounded-xl bg-[#15455d] px-3.5 text-xs font-bold text-white hover:bg-[#0f3447]"
                      >
                        <Eye className="mr-1.5 h-3.5 w-3.5" />
                        {isOpen ? tr("Viewing Pack") : tr("Open Offline Pack")}
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isDownloading || !isOnline}
                        data-testid={`update-pack-btn-${pack.packId}`}
                        onClick={() => void startDownloadOrUpdate(pack.location)}
                        className="h-9 rounded-xl border-[#cde0e4] bg-white px-3 text-xs font-semibold text-[#155a70]"
                      >
                        <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                        {tr("Update Pack")}
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        data-testid={`delete-pack-btn-${pack.packId}`}
                        onClick={() => setConfirmDeletePackId(pack.packId)}
                        className="h-9 rounded-xl border-[#e5c9cc] bg-white px-3 text-xs font-semibold text-[#991b1b] hover:bg-[#fff5f5]"
                      >
                        <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                        {tr("Delete Pack")}
                      </Button>
                    </div>
                  </div>

                  {confirmDeletePackId === pack.packId && (
                    <div
                      role="alert"
                      data-testid={`confirm-delete-pack-${pack.packId}`}
                      className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f5c2c7] bg-[#fff5f5] p-3 text-xs text-[#7f1d1d]"
                    >
                      <span className="font-semibold">
                        {tr("Delete this Offline Safety Pack and its cached map tiles from this device?")}
                      </span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          data-testid={`confirm-delete-yes-${pack.packId}`}
                          onClick={() => void handleDeletePack(pack.packId)}
                          className="h-8 rounded-lg bg-[#dc2626] px-3 text-xs font-bold text-white"
                        >
                          {tr("Delete Pack")}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setConfirmDeletePackId(null)}
                          className="h-8 rounded-lg bg-white px-3 text-xs"
                        >
                          {tr("Cancel")}
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Timestamps & Tile Summary */}
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#4b6573]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#177087]" />
                      <strong>{tr("Last Updated")}:</strong>{" "}
                      {pack.metadata.downloadedAt.slice(0, 16).replace("T", " ")} UTC
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Database className="h-3.5 w-3.5 text-[#177087]" />
                      {pack.tileSnapshot.cachedTileCount > 0
                        ? `${pack.tileSnapshot.cachedTileCount} ${tr("map tiles cached")} (${pack.tileSnapshot.attribution})`
                        : tr("Vector boundary & shelters saved (no raster tiles)")}
                    </span>
                  </div>

                  {/* Toggle Dataset Provenance & Freshness Breakdown */}
                  <button
                    type="button"
                    data-testid={`toggle-pack-audit-${pack.packId}`}
                    onClick={() =>
                      setExpandedAuditPackId(isAuditExpanded ? null : pack.packId)
                    }
                    className="mt-2.5 text-xs font-bold text-[#14657c] hover:underline"
                  >
                    {isAuditExpanded
                      ? tr("Hide pack datasets & provenance")
                      : tr("Show pack datasets & provenance")}
                  </button>

                  {isAuditExpanded && (
                    <div
                      data-testid={`pack-audit-list-${pack.packId}`}
                      className="mt-3 space-y-2 border-t border-[#e0ebee] pt-3"
                    >
                      {pack.datasetAudits.map((audit) => {
                        const dsStatus = classifyDatasetFreshness(audit);
                        return (
                          <div
                            key={audit.datasetKey}
                            className="rounded-xl border border-[#e3edf0] bg-white p-2.5 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-bold text-[#15384f]">{tr(audit.title)}</span>
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-bold",
                                  freshnessBadgeClass(dsStatus)
                                )}
                              >
                                {tr(freshnessBadgeLabel(dsStatus))}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-[#4b6573]">
                              <strong>{tr("Source:")}</strong> {audit.provenance}
                              {audit.originalTimestamp
                                ? ` · ${tr("Observed:")} ${audit.originalTimestamp.slice(0, 16).replace("T", " ")}`
                                : ""}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#647d88]">{audit.limitationNote}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. PRIVACY SEPARATION DISCLOSURE */}
      <section className="rounded-2xl border border-[#d8e6ea] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-start gap-2.5 text-xs text-[#3b5766]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#15647a]" />
          <div className="space-y-1">
            <p className="font-bold text-[#14374b]">
              {tr("Public Safety Packs & Family Privacy")}
            </p>
            <p className="leading-relaxed">
              {tr(
                "Offline Safety Packs store only public hazard, shelter, route, helpline, and playbook data. Your private Family Emergency Plan, personal notes, and household checklists stay separate in Prepare My Family."
              )}
            </p>
          </div>
        </div>
        <div className="mt-2.5 flex items-start gap-2 text-[11px] text-[#5e7784]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#177087]" />
          <span>
            {tr(
              "Note: ResQ can run offline on this device only after the application shell and chosen Safety Pack have been loaded at least once while online."
            )}
          </span>
        </div>
      </section>
    </div>
  );
}
