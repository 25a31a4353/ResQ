# RESQ P1 — DOWNLOADABLE OFFLINE SAFETY PACKS REPORT

**Date:** 2026-12-30  
**Repository:** `25a31a4353/ResQ` (`branch: main`, base commit `c644ee1`, uncommitted P1 changes only — not committed, pushed, or deployed per task rules)

---

## 1. Architecture and IndexedDB Schema

### Storage Layer ([`client/src/lib/offlineSafetyPacks.ts`](client/src/lib/offlineSafetyPacks.ts))
- **Database:** IndexedDB `resq-offline-safety-packs` (`schemaVersion = 1`)
- **Object Store:** `packs` (`keyPath: "packId"`, deterministic ID `pack:<location.id>`)
- **Companion CacheStorage:** Reuses `akashvani-tiles-v1` (shared with [`client/public/sw.js`](client/public/sw.js)) for bounded raster map tiles and `akashvani-shell-v4` for application shell assets.

### Record Schema (`OfflineSafetyPackRecord`, v1)
1. `schemaVersion: 1`
2. `packId`: canonical string `pack:<areaId>`
3. `metadata`: `areaId`, `areaName`, `displayName`, `category`, `stateName`, `districtName`, coordinates, `downloadedAt`, `originalObservationAt`, `sourceMode` (`LIVE_SERVER_AND_CLIENT` | `ON_DEVICE_BASELINE`), `payloadBytes`, `tileCacheBytes`, deterministic `integrityChecksum`, `hasAdequateCoverage`, `coverageNotes`.
4. `location`: `IndiaLocation` (with embedded/retrieved `boundary` GeoJSON where available, preserving `null` population).
5. `locationContext`: pruned canonical `IndiaLocationContext` (canonical `decision` snapshot, provenance, hydrology, geology, infrastructure, weather snapshot at download time).
6. `helplines`: public emergency contacts (`112`, `1070`, `1077`, `108`).
7. `playbookIds`: all `6` bundled hazard playbook IDs (rendered offline in English, Hindi, and Telugu from [`hazardPlaybooks.ts`](client/src/lib/hazardPlaybooks.ts)).
8. `datasetAudits`: structured source provenance, original observation timestamps, download timestamps, availability (`AVAILABLE` / `PARTIAL` / `UNAVAILABLE`), and honest citizen limitation notes per dataset.
9. `tileSnapshot`: bounded map tile snapshot metadata (`status`, provider, attribution, zoom range `[9, 11]`, radius `8 km`, `plannedTileCount`, `cachedTileCount`, `tileBytes`, exact `tileUrls` list for safe cleanup, and policy note).

---

## 2. Files Created and Modified

### Created
- [`client/src/lib/offlineSafetyPacks.ts`](client/src/lib/offlineSafetyPacks.ts) — IndexedDB pack engine, integrity verification, 4-state freshness classifier, bounded Esri tile pre-fetcher, atomic updates, partial-download cleanup, quota checking, and privacy leak detection.
- [`client/src/lib/offlineSafetyPacks.test.ts`](client/src/lib/offlineSafetyPacks.test.ts) — Unit tests covering all 20 required P1 verification scenarios.
- [`client/src/components/diva/citizen/CitizenOfflinePacks.tsx`](client/src/components/diva/citizen/CitizenOfflinePacks.tsx) — Mobile-first Offline Pack UI: Area search & quick presets, pre-download dataset & byte estimation preview, download progress bar, cancel & retry actions, storage quota indicator, downloaded packs directory with provenance breakdown, Open/Update/Delete controls, and privacy notices.

### Modified
- [`client/public/sw.js`](client/public/sw.js) — Upgraded shell cache (`akashvani-shell-v4`), added `/assets/maplibre-gl-shared.mjs` precache, removed silent `API_CACHE` fallback for `/api/*` so offline API requests never masquerade as successful cached live data, and preserved `akashvani-tiles-v1` cache-first serving for explicitly downloaded/viewed tiles.
- [`client/src/lib/citizenSummary.ts`](client/src/lib/citizenSummary.ts) — Added explicit 4-state freshness fields (`CURRENT_ONLINE_DATA`, `SAVED_OFFLINE_SNAPSHOT`, `OUTDATED_SNAPSHOT`, `UNAVAILABLE_DATA`), `offlinePackMeta` support, Node `navigator.onLine` guard, stale weather/shelter/route limitations, and `null` capacity preservation.
- [`client/src/components/diva/citizen/CitizenSafetyHome.tsx`](client/src/components/diva/citizen/CitizenSafetyHome.tsx) — Added citizen freshness status pill (`citizen-freshness-pill`), saved-pack banner with `"Return to Live Online View"` button, and offline map snapshot/vector disclosures.
- [`client/src/components/diva/citizen/CitizenSafePlaces.tsx`](client/src/components/diva/citizen/CitizenSafePlaces.tsx) — Added freshness badge (`safe-places-freshness-pill`), offline shelter open-status disclosure, saved-route limitation text, and offline map subtitle.
- [`client/src/pages/Home.tsx`](client/src/pages/Home.tsx) — Integrated `listOfflineSafetyPacks` and `explicitSavedPack` resolution so citizens can open saved packs online or offline, replaced the temporary `"offline-pack"` preview with `<CitizenOfflinePacks />`, and preserved all citizen pillars and `Technical View` workspaces cleanly.
- [`client/src/contexts/uiTranslations.ts`](client/src/contexts/uiTranslations.ts) — Added complete Hindi (`हिन्दी`) and Telugu (`తెలుగు`) strings for all P1 UI labels, freshness states, dataset audits, progress messages, warnings, and privacy notices.
- [`client/src/lib/hazardPlaybooks.test.ts`](client/src/lib/hazardPlaybooks.test.ts) — Updated mock `CitizenSafetySummary.freshness` fixture for the new freshness fields.

---

## 3. Geographic Coverage & Limitations

- **Supported Search & Area Selection:** Users can search supported Indian habitations, districts across the 13 target states (`ALL_REAL_DISTRICTS`, `TARGET_STATE_HABITATIONS`), states (`STATE_CONFIGURATIONS`), and geocoded Indian locations online (`trpc.diva.india.search` + `searchStandaloneIndiaLocations`).
- **Sparse Coverage Honesty:** Pre-download inspection displays per-dataset availability (`Available` / `Partial` / `Unavailable`) and warns explicitly if hazard evidence (`UNKNOWN`), mapped shelters, or verified road routes are missing for the chosen area rather than manufacturing a complete pack.

---

## 4. Map Tile Implementation & Usage Policy Boundaries

- **Provider & Policy Enforcement (`buildBoundedTilePlan`):**
  - OpenStreetMap raster tiles (`tile.openstreetmap.org`) are **excluded** from pack bulk downloads to respect OpenStreetMap's Tile Usage Policy against bulk pre-fetching.
  - Bounded snapshots optionally pre-cache **Esri ArcGIS World Imagery** and **Reference World Boundaries & Places** (`services.arcgisonline.com`, attributed `"Tiles © Esri, HERE, Garmin"`).
- **Hard Bounds:** Restricted to zoom levels `9–11` within an `8 km` radius around the pack center, capped at `MAX_PACK_RASTER_TILES = 36` tiles total (~1.2 MB estimated upper bound).
- **Deduplication & Graceful Degradation:** Tiles already present in `akashvani-tiles-v1` are reused without duplicate network downloads. Failed individual tiles never crash pack creation, and offline MapLibre views continue rendering embedded GeoJSON boundaries, hazard zones, shelter markers, and saved routes cleanly even in `VECTOR_ONLY` or partially tiled areas.

---

## 5. Route Caching & Shelter Safety Behavior

- Only previously retrieved road route coordinates (`routingAssessment.status === "ROAD_ROUTE_VERIFIED"`) are stored as route geometry.
- When routing returns `DIRECT_DISTANCE_FALLBACK` or `ROAD_ROUTING_UNAVAILABLE`, it is never upgraded or labeled as a driving route (`Straight-line distance only; not a driving route`).
- Saved road routes explicitly warn: *"Saved road route geometry only — saved routes do not reflect live road closures, flooding, or active blockages."*
- Saved shelters preserve `null` bed capacities (`"Capacity has not been verified"`) and explicitly warn that current open status and real-time occupancy cannot be verified offline.

---

## 6. Dataset Provenance, Freshness & Citizen Status Labels

Every displayed context and offline pack exposes four clear citizen labels:
- **`CURRENT_ONLINE_DATA`** → `"Current online data"`
- **`SAVED_OFFLINE_SNAPSHOT`** → `"Saved offline snapshot"`
- **`OUTDATED_SNAPSHOT`** → `"Outdated snapshot"` (triggered automatically when weather snapshots exceed **6 hours** or hazard/shelter/route packs exceed **7 days**)
- **`UNAVAILABLE_DATA`** → `"Unavailable data"`

Each stored dataset entry displays its provenance string, original observation timestamp (`observedAt`), pack `downloadedAt` timestamp, availability status, and specific limitation note.

---

## 7. Privacy Guarantees

- Public `OfflineSafetyPackRecord` payloads contain zero personal household inputs (`familyPlan`, `goBagCheckedIds`, `documentsCheckedIds`, `specialCareCategories`, notes, or contacts).
- Enforced at write and read validation via `hasPrivateFamilyDataLeak()`, which rejects any record containing private family keys.
- Existing `localStorage` family preparedness persistence (`resq:family_preparedness:v1`) and `.manus-no-record` DOM privacy protection remain completely isolated from Offline Safety Packs.

---

## 8. Storage Reliability & Recovery

- **Pre-Commit Verification:** A pack update downloads context, verifies privacy & quota (`navigator.storage.estimate()`), fetches bounded tiles, computes checksums, executes IndexedDB `put()`, and reads back the record to verify checksum equality **before** showing `"Offline Safety Pack verified and ready."`
- **Cancellation & Interrupted Updates:** Cancelling via `AbortController` or losing connectivity mid-update removes only newly fetched unreferenced tiles (`cleanupSpecificTiles`) and never writes over the previously committed valid pack in IndexedDB.
- **Malformed Records:** `validateStoredPackRecord()` validates `schemaVersion === 1`, coordinates, and `integrityChecksum`, safely skipping corrupted or incompatible records.
- **Safe Deletion:** Deleting a pack removes its IndexedDB entry and deletes from `akashvani-tiles-v1` only those tile URLs not shared by any other saved pack.

---

## 9. Exact Test, Build & Browser Verification Results

Executed after the final code edits:

1. **TypeScript Validation (`.\node_modules\.bin\tsc.cmd --noEmit`):**
   - **Passed (`0` errors).**
2. **Offline & Hybrid Vitest Suite (`npx vitest run --exclude server/diva/spatialMapAccuracy.test.ts --exclude server/diva/decision/decisionValidation.test.ts --testTimeout=30000`):**
   - **Passed:** **`50` test files passed (`50/50`), `346` tests passed (`346/346`)**, including `5/5` tests in [`offlineSafetyPacks.test.ts`](client/src/lib/offlineSafetyPacks.test.ts), `4/4` in `citizenSummary.test.ts`, `6/6` in `familyPreparedness.test.ts`, and `5/5` in `hazardPlaybooks.test.ts`.
   - **Documented exclusions:** `server/diva/spatialMapAccuracy.test.ts` and `server/diva/decision/decisionValidation.test.ts` were excluded because they perform live external HTTP requests against OSRM servers.
3. **Production Build (`npm run build`):**
   - **Passed:** `vite build` transformed `2,641` modules in `12.21s`; `esbuild` bundled `dist\index.js` (`1.4 MB`) in `120ms`.
4. **Live End-to-End Playwright Browser Verification (`run_p1_browser_check.mjs` against `node dist/index.js` on port `3101`):**
   - Online pack search (`Rohmoria` → `Rohmoria Miripathar`), download, IndexedDB commit & dataset audit verification (`1 packs saved · 247.3 KB` in final run; `251.0 KB` with OSRM road route cached in prior run `task-3615`).
   - Service Worker online shell activation → full browser offline transition (`setOffline(true)`) → `page.reload()` completely offline → IndexedDB pack restored (`pack:HAB-AS-DIB-01`).
   - Opened saved pack offline → verified `My Safety` (`Rohmoria Miripathar`, `Saved offline snapshot`, cached satellite tiles + origin/hazard overlays), `Find a Safe Place` (`Saved offline snapshot`, `Capacity has not been verified`, honest direct-distance fallback disclosure when OSRM wasn't returned / closure warning when saved route present), and Hindi Flood playbook (`बाढ़`) offline.
   - Reconnected online (`setOffline(false)`) → updated pack cleanly → simulated interrupted update mid-flight (delayed tile route + `Cancel Download`) and verified previous valid pack remained openable and intact (`stillExists: true`, `stillOpenable: true`, `unchangedPack: true`).
   - Mobile (`390×844`) pack search (`Wayanad`), download, and Telugu UI localization verified with `0` horizontal overflow (`mobileEnOverflow: false`, `mobileTeOverflow: false`) and `0` page errors.

---

## 10. Desktop & Mobile Screenshots

Captured during `run_p1_browser_check.mjs` (`C:\Users\SHANMUKHESWAR\.gemini\antigravity\brain\a7d1e071-676d-4a3e-991e-a5d16a6cf15c\scratch\p1_screenshots\` — stored outside the Git working tree) and visually verified:
- `p1_desktop_pack_downloaded.png` — Desktop Offline Pack view with downloaded `Rohmoria Miripathar` pack and expanded 6-dataset provenance & limitation audit list.
- `p1_desktop_offline_my_safety.png` — Offline Desktop `My Safety` loaded from saved pack showing cached Esri imagery tiles (`12 map tiles cached`), Brahmaputra riverbanks, and verified corridor overlay while offline.
- `p1_desktop_offline_safe_places.png` — Offline Desktop `Find a Safe Place` displaying `Saved offline snapshot` pill, capacity/contact offline disclosures, and honest route limitation state.
- `p1_mobile_offline_packs.png` — Mobile (`390×844`) Offline Pack download progress (`100%`), bounded-tile option, and Downloaded Packs section.
- `p1_mobile_telugu_pack.png` — Mobile (`390×844`) Telugu Offline Pack screen (`ఆఫ్‌లైన్ భద్రతా ప్యాక్ తనిఖీ చేయబడి సిద్ధంగా ఉంది.`) with zero overflow.

---

## 11. Known Limitations
1. Offline reloads and pack access require the user to have visited ResQ and completed at least one online load/download so `sw.js` caches the app shell and IndexedDB holds the selected pack.
2. Live OSRM road route availability depends on the external OSRM service responding during pack download; if OSRM is unreachable at download time, the pack records direct-distance fallback honestly rather than inventing turn-by-turn geometry.
3. Bounded raster map tiles cover zoom levels `9–11` (`8 km` radius, up to `36` tiles); zooming deeper offline outside previously viewed areas renders embedded vector district boundaries, shelters, and route corridors cleanly without high-zoom satellite imagery.

---

## 12. Recommended Next Phase
- **End-to-End Hackathon Polish & Live Demo Script Verification (P2):** Run a user-acceptance walkthrough validating the complete Citizen Safety Companion journey (`My Safety` → `What Should I Do?` → `Find a Safe Place` → `Prepare My Family` → `Offline Pack`) across desktop and mobile, refine Capacitor/PWA build parity if packaging updated APKs, and synchronize repository `README.md` with the new citizen-first product flow.
