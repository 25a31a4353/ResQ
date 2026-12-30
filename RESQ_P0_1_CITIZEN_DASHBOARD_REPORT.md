# RESQ — P0.1: CITIZEN-FIRST DASHBOARD FOUNDATION REPORT

**Date:** 2026-12-30  
**Repository:** `25a31a4353/ResQ` (`branch: main`, base commit `c353dfd`, uncommitted P0.1 changes only — not committed/pushed/deployed per task rules)  

---

## 1. Files Created and Modified

### Created
- [`client/src/lib/citizenSummary.ts`](client/src/lib/citizenSummary.ts) — Pure citizen translation adapter consuming canonical `IndiaLocationContext` / `ResQDecisionContext` outputs into plain-language status, local hazards, weather disclaimers, shelter/route translations, freshness notes, and emergency helplines.
- [`client/src/lib/citizenSummary.test.ts`](client/src/lib/citizenSummary.test.ts) — Unit tests validating `UNKNOWN`, `GREEN`, `ORANGE`, and `RED` translations, `null` capacity disclosure, `CONDITIONAL` shelter language, hospital separation, static/historical hazard distinction, and `DIRECT_DISTANCE_FALLBACK` vs `ROAD_ROUTE_VERIFIED`.
- [`client/src/components/diva/citizen/CitizenSafetyHome.tsx`](client/src/components/diva/citizen/CitizenSafetyHome.tsx) — New default `My Safety` citizen landing experience answering all five core citizen questions.
- [`client/src/components/diva/citizen/CitizenSafePlaces.tsx`](client/src/components/diva/citizen/CitizenSafePlaces.tsx) — Citizen `Find a Safe Place` view with simplified map, verified/conditional shelter cards, route clarity, and separate Medical Hospitals section.
- [`client/src/components/diva/citizen/CitizenSectionFoundation.tsx`](client/src/components/diva/citizen/CitizenSectionFoundation.tsx) — Honest foundation views for `What Should I Do?`, `Prepare My Family`, and `Offline Pack`.

### Modified
- [`client/src/pages/homeUi.ts`](client/src/pages/homeUi.ts) — Added `CitizenTabId`, `CITIZEN_TAB_IDS`, `citizenTabLabel`, `citizenTabShortLabel`, `isCitizenTabId`, and `CITIZEN_DEFAULT_MAP_LAYERS` while preserving all existing `WorkspaceId` exports cleanly.
- [`client/src/components/diva/MobileBottomNav.tsx`](client/src/components/diva/MobileBottomNav.tsx) — Added `mode?: "citizen" | "technical"` supporting the 5-tab citizen mobile bottom dock while retaining technical mobile nav cleanly.
- [`client/src/components/diva/DivaMap.tsx`](client/src/components/diva/DivaMap.tsx) — Added `simplifiedMode?: boolean` prop so Citizen views display clean satellite/boundary/shelter/route visuals without control-room legend/3D/provenance overlays.
- [`client/src/contexts/uiTranslations.ts`](client/src/contexts/uiTranslations.ts) — Added English, Hindi (`हिन्दी`), and Telugu (`తెలుగు`) translations for citizen navigation, status headlines, disclaimers, and action buttons.
- [`client/src/pages/Home.tsx`](client/src/pages/Home.tsx) — Made the 5-pillar Citizen Companion (`My Safety` landing) the default view at `/`, preserved all 11 technical workspaces + `MapCommandWorkspace` behind `?view=technical` / `Technical View` button, and kept existing URL deep links (`?workspace=...`) and `standaloneFallback.ts` working cleanly.

*(Zero backend scoring, decision engine, database schema, or deployment files were altered.)*

---

## 2. New Navigation Structure

### Citizen Mode (Default at `/`)
- **Desktop Left Sidebar & Mobile Bottom Dock (`MobileBottomNav`):**
  1. **`My Safety`** (`my-safety`) — Default landing page
  2. **`Find a Safe Place`** (`safe-places`)
  3. **`What Should I Do?`** (`what-to-do`)
  4. **`Prepare My Family`** (`prepare-family`)
  5. **`Offline Pack`** (`offline-pack`)
- **Header Controls:** `ResQ` logo + tagline (`Know the Risk. Find Safety. Stay Prepared.`), plain location search (`Search your village, town, or district...`) + mobile 1-tap GPS locate button, Online/Offline sync indicator, `EN | हिन्दी | తెలుగు` language selector, `Technical View` button (desktop header & bottom link on mobile), and `EMERGENCY SOS`.

### Preserved Technical / Responder Mode
- Clicking **`Technical View`** (or opening `?view=technical` / `?workspace=dashboard|map|risk|capacity|notifications|relocation|dataset|replay|whatif|cases|reports`) opens the full pre-existing technical workspace suite with a **`Citizen View`** button in the header to switch back anytime.

---

## 3. Citizen Translation Implementation (`citizenSummary.ts`)

`buildCitizenSummary(context, { isOnline, lastUpdatedAt })` reads `resolveCanonicalDecisionState(context)` and `context.decision` directly without recalculating risk weights:

| Backend State | Citizen Output | Safety Invariant Enforced |
|---|---|---|
| `RED` | `"High assessed local risk"` | Plain hazard/trigger summary + guidance-only disclaimer |
| `ORANGE` | `"Caution: conditions require attention"` | Moderate elevated warning + readiness prompt |
| `GREEN` | `"No severe trigger detected in the available assessment"` | Explicitly states *"This is not a guarantee of personal safety."* |
| `UNKNOWN` / `null` | `"Not enough verified information to assess this area"` | Never turns into `GREEN` or `LOW RISK`; `localHazards` stays empty |
| `CONDITIONAL` shelter | `"Potential shelter option — confirm access and availability locally"` | Never labeled `"Guaranteed Safe"` or `"SAFE"` |
| `capacityVerified: false` | `"Capacity has not been verified"` | `null` never defaults to `0` |
| `HOSPITAL_MEDICAL_SUPPORT` | Separated into *Nearby Medical Hospitals (Medical Care Only)* | Never counted as overnight evacuation shelter |
| `ROAD_ROUTE_VERIFIED` | `"Verified road route"` | Displays OSRM km & travel minutes |
| `DIRECT_DISTANCE_FALLBACK` | `"Straight-line distance only; not a driving route"` | Explicitly forbids road travel-time estimates |
| Open-Meteo weather | `"Weather comes from the Open-Meteo forecast model — not an official government warning."` | Modelled weather separated from IMD official warnings |
| `District` / `State` location | `"District-level screening"` / `"State-wide overview"` | Explicitly clarifies street-level variation |

---

## 4. Screens and Components Implemented

1. **`My Safety` ([CitizenSafetyHome.tsx](client/src/components/diva/citizen/CitizenSafetyHome.tsx)):**
   - Displays current location, scope pill, freshness timestamp, calm/caution/alert safety card, Weather Snapshot with modelled disclaimer, up to 3 local hazard cards labeled with historical/static vs active nature, numbered next-step guidance, two prominent action buttons (`What Should I Do?`, `Find a Safe Place`), simplified MapLibre preview, and clickable `112 / 1070 / 1077 / 108` emergency helplines + `Send Emergency SOS`.
2. **`Find a Safe Place` ([CitizenSafePlaces.tsx](client/src/components/diva/citizen/CitizenSafePlaces.tsx)):**
   - Shows plain-language shelter summary, capacity & missing-contact disclosures, `Call District Helpline 1077` action, clean simplified MapLibre map (`simplifiedMode`), public shelter cards with suitability & route type badges + Maps link when online, and separate Medical Hospitals card.
3. **Honest Foundations ([CitizenSectionFoundation.tsx](client/src/components/diva/citizen/CitizenSectionFoundation.tsx)):**
   - **`What Should I Do?`:** Local risk next steps + transparent `"Foundation Preview · Full Hazard Playbooks Coming Soon"` status.
   - **`Prepare My Family`:** 4 household readiness pillars preview + `"Foundation Preview · Interactive Checklists Coming Soon"` status (no fake non-persistent checkboxes).
   - **`Offline Pack`:** Honest connection/snapshot status + offline limitation disclosure + `"Foundation Preview · Downloadable Safety Packs Planned in P1"` notice.

---

## 5. Desktop and Mobile Layout Verification

Verified visually in headless Chromium (`1440×900` desktop and `390×844` mobile) against the production build (`NODE_ENV=production node dist/index.js` on temporary port `3098`) with `0` page errors (`scratch/p01_screenshots/`):
- Desktop `My Safety` (`Rohmoria Miripathar` -> `RED High assessed local risk`, historical flood + static seismic badges, Open-Meteo disclaimer).
- Desktop `Find a Safe Place` (`Dikom Multi-Purpose Relief Shelter`, `7.2 km verified road route (~18 min drive)`, unverified capacity & missing phone notices, clean simplified map with blue OSRM corridor).
- Mobile (`390×844`) `My Safety` and `Find a Safe Place` rendering cleanly with 2-row citizen header, uncluttered simplified map, and 5-tab mobile bottom dock (`My Safety`, `Safe Place`, `What To Do`, `Family`, `Offline Pack`).

*(Screenshots were stored outside the Git working tree in the conversation `scratch/p01_screenshots/` directory so no untracked test images are added to the repository.)*

---

## 6. Tests Executed and Results

Ran after the final code edit:
1. **TypeScript Validation (`.\node_modules\.bin\tsc.cmd --noEmit`):** **Passed (`0` errors)**.
2. **Offline & Hybrid Vitest Suite (`npx vitest run --exclude server/diva/spatialMapAccuracy.test.ts --exclude server/diva/decision/decisionValidation.test.ts --testTimeout=30000`):**
   - **47 test files passed (`47/47`), 330 tests passed (`330/330`)**, including all `4` new unit tests in [`citizenSummary.test.ts`](client/src/lib/citizenSummary.test.ts), `4/4` tests in `homeUi.test.ts`, `5/5` tests in `standaloneFallback.test.ts`, and `3/3` tests in `languageSwitching.test.ts`.
   - *(Note: `spatialMapAccuracy.test.ts` and `decisionValidation.test.ts` were excluded from this offline batch because they make live external OSRM requests.)*
3. **Production Build (`npm run build`):** **Passed** (`vite build`: `2,636` modules transformed in `21.82s`; `esbuild`: `dist\index.js` `1.4 MB`).
4. **Live Browser End-to-End Check (`run_p01_browser_check.mjs`):**
   - Verified default Citizen Mode boot (`My Safety`), interactive search (`Rohmoria Miripathar` -> `High assessed local risk`), all 5 Citizen tabs on Desktop & Mobile, Hindi (`हिन्दी`) translation switch (`सुरक्षित स्थान खोजें`), Technical View round-trip (`Technical View` → `Citizen View`), and `0` console/page errors.

---

## 7. Existing Functionality Preserved
- Canonical V2 backend pipeline (`pipeline.ts`, `hazardEngineV2.ts`, `exposureEngine.ts`, `vulnerabilityEngine.ts`, `capacityEngine.ts`, `safeHavenEngine.ts`, `routingEngine.ts`, `priorityEngine.ts`, `explainability.ts`).
- Strict `null` capacity invariants, hospital exclusion rules, `CONDITIONAL` elevated shelter handling, OSRM vs straight-line separation, and client `standaloneFallback.ts`.
- All 11 pre-existing technical workspaces, 8-page PDF exports, Dataset Lab, Historical Replay, What-if simulation, Top-20 Notifications, `MapCommandWorkspace`, SOS modal, and Responder drawer remain completely intact under Technical View.

---

## 8. Known Limitations
1. Shelter bed capacities remain unverified (`capacity: null`) and facility phone numbers / open hours are absent from the OSM/curated dataset.
2. In the desktop left citizen sidebar, secondary hint subtitles under the 5 navigation titles (`"Local risks & next steps"`, `"Shelters & directions"`, etc.) do not yet have Hindi/Telugu translations in `uiTranslations.ts` (noticed during live Hindi browser check: `"सुरक्षित स्थान खोजेंShelters & directions"`).
3. Offline Safety Pack downloads (IndexedDB bundles + explicit map tile caching), interactive Family Checklists, and full multi-phase Disaster Action Playbooks are intentionally foundation previews in P0.1 rather than active features.

---

## 9. Remaining P0 Tasks & Recommended Next Phase
- **Remaining P0 Tasks:**
  - **P0.2 Polish:** Add Hindi/Telugu subtitle translations for the 5 citizen sidebar hints cleanly into `uiTranslations.ts`.
  - **P0.3 (`What Should I Do?` Full Action Guides):** Build comprehensive offline-bundled Before / During / After action cards across Flood, Cyclone, Landslide, Earthquake, Extreme Heat, and Basic First Aid in English, Hindi, and Telugu (`shared/preparednessGuides.ts`).
  - **P0.4 (`Prepare My Family` Checklists):** Implement local-first interactive Emergency Go-Bag, Important Documents, Family Meeting Point, and Children/Elderly/Disability care checklists persisted offline.
  - **P0.5 (Real OSM Contact Enrichment):** Optionally extract verified `phone`, `contact:phone`, and `addr:*` tags from Overpass responses cleanly when published (`null` when missing).
- **Recommended Next Implementation Phase:** **P0.3 + P0.4 (Offline-Bundled Disaster Action Playbooks + Local-First Family Emergency Checklists)** so every primary navigation tab in the Citizen Safety Companion delivers immediate day-to-day usefulness before layering in **P1 IndexedDB Offline Safety Pack downloads** (explicit tile caching + snapshot bundles).
