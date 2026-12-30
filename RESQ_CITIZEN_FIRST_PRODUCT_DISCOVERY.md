# RESQ — CITIZEN-FIRST PRODUCT DISCOVERY & TRANSFORMATION BLUEPRINT

**Document Date:** 2026-12-30  
**Repository:** [`https://github.com/25a31a4353/ResQ.git`](https://github.com/25a31a4353/ResQ.git) (`branch: main`, `HEAD: c353dfd`)  
**Live Deployment:** `https://resq-f7ys.onrender.com`  
**Target Transformation:** From Government/Analyst Disaster Intelligence Dashboard → Citizen-First, Offline-Aware Personal Disaster Safety Companion  

---

## 1. Understanding of the New Product Vision

### From Administrative Control Room to Citizen Safety Companion
The existing ResQ (Akashvani) codebase was originally engineered around administrative disaster decision support: hazard scoring pipelines, Census habitation exposure accounting, carrying-capacity audits, 7-tier provenance registries, 8-page official PDF briefs, and historical IoU/F1 dataset benchmarking across 13 Indian states.

The new product direction shifts **who holds the screen and why**:
- **Primary Users:** Ordinary citizens, flood/cyclone-prone rural families, urban residents, students, elderly citizens, caregivers of people with disabilities, low-digital-literacy smartphone users, and local community volunteers.
- **Core Product Promise:** **`ResQ — Know the Risk. Find Safety. Stay Prepared.`**
- **Five Questions Every Screen Must Answer Effortlessly:**
  1. *What risks exist around me?*
  2. *Am I potentially in a dangerous area?*
  3. *What should I do to stay prepared?*
  4. *Where can I find a verified safe place?*
  5. *How can I get essential safety information without internet?*

**Design Imperative:** Retain the authoritative deterministic safety engines already built in the backend—because safety advice must never be invented—while replacing administrative jargon, overloaded 11-tab dashboards, and control-room visuals with calm, plain-language, offline-ready citizen guidance.

---

## 2. Existing Repository Audit

### 2.1 Git & Environment State (Verified Directly)
- **Branch & Remote:** `main`, tracking exclusively `https://github.com/25a31a4353/ResQ.git`.
- **HEAD Commit:** `c353dfd` (`chore(deploy): add Render free Blueprint and /healthz check`) atop clean root snapshot `c2e5da3`. Working tree is completely clean (`git status -s` empty).
- **Repository Footprint:** `298` tracked files (`116` in `client/src/`, `73` non-test files in `server/`, `13` in `shared/`, `48` test files across unit/integration suites).
- **Recent Baseline Verification (observed prior to discovery report):**
  - TypeScript (`tsc --noEmit`): 0 errors.
  - Offline/hybrid Vitest suite (excluding live external OSRM-dependent `spatialMapAccuracy.test.ts` and `decisionValidation.test.ts`): `46` test files passed (`326` tests passing, including `5/5` in `standaloneFallback.test.ts`).
  - Production build (`vite build` + `esbuild`): `dist/public` (`~4.48 MB` JS bundle + CSS/workers) and `dist/index.js` (`1.4 MB`), live-verified on `https://resq-f7ys.onrender.com` (`/healthz` `200`, `/` `200`, `/api/trpc/diva.dashboard` `200`).

### 2.2 Curated & Embedded Data Inventory (Verified Counts)
| Dataset Module | Verified Records / Scope | Real Caveats |
|---|---|---|
| `shared/multiState.ts` (`STATE_CONFIGURATIONS`) | **13** target Indian states (`AS, AP, MH, KA, BR, JH, MZ, OD, CT, UP, RJ, TN, KL`) | Focus states only; other Indian regions resolve via Nominatim/Open-Meteo/Overpass dynamically without deep curated baselines |
| `server/diva/hazards/data/realDistricts.ts` | **22** nationwide geoBoundaries ADM2 polygons + **28** embedded Kerala district polygons | District polygons exist for key districts only; not all ~750+ Indian districts have curated polygons offline |
| `server/diva/hazards/data/habitations.ts` | **30** curated vulnerable habitations (`TARGET_STATE_HABITATIONS`) across 13 states | Focus settlements with Census 2011 counts (or explicit `null` when unverified, e.g., Velachery TN); not universal village coverage |
| `server/diva/hazards/data/cwcHydrology.ts` | **21** CWC stations / flood corridor polygons | Static historical danger/warning/HFL thresholds; **`currentLevelMeters` is `null`** everywhere (no live WRIS river level feed) |
| `server/diva/hazards/data/landslideAtlas.ts` | **10** historical landslide events + ISRO Landslide Atlas district rankings (`1–147`) | Regional ranking + point events; not slope-by-parcel landslide susceptibility rasters |
| `server/diva/hazards/data/cycloneTracks.ts` | **6** historical cyclone track corridors (e.g., Fani, Hudhud) | Historical track proximity (`IBTrACS`); not real-time JTWC/IMD forecast cones |
| `server/diva/hazards/data/coastalErosionDrought.ts` | **9** coastal erosion / drought baselines | Reference corridors & district screening baselines |
| `server/diva/hazards/data/seismicZones.ts` + `gsiGeology.ts` | BIS IS 1893:2016 Zones II–V + live GSI Bhukosh geology/fault queries | Static building-code seismic zoning (explicitly not live earthquakes) |
| `server/diva/hazards/facilityDiscovery.ts` | **126** embedded `OSM-*` baseline facilities + live OSM Overpass queries | **`capacity` is `null` everywhere** (`capacityConfidence: "UNAVAILABLE"`); **no phone/contact/hours fields** exist in `EvacuationFacility` |
| `shared/verifiedRoadCorridors.ts` | **6** verified OSRM street polylines + live OSRM (`routing.openstreetmap.de`, `router.project-osrm.org`) | Outside the 6 cached corridors, offline routing falls back to non-road straight-line notice or unavailable |
| `client/src/contexts/uiTranslations.ts` | **~720** translation entries across **3 languages** (`EN`, `हिन्दी`, `తెలుగు`) | Covers existing technical UI strings; new citizen modules will require matching 3-language coverage |

---

## 3. Current Technical Architecture

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ CLIENT LAYER (React 19, TypeScript 5.9.3, Vite 7, Tailwind CSS 4)         │
│  ├─ Home.tsx (11 workspaces + KPIs + Map + Header Search + SOS + Mobile)  │
│  ├─ MapCommandWorkspace.tsx + DivaMap.tsx (MapLibre GL, Esri/OSM tiles)   │
│  ├─ MobileBottomNav.tsx (5-slot <1024px bottom dock, light/dark modes)    │
│  ├─ NotificationsWorkspace.tsx (Top-20 India alerts + Live GPS check)     │
│  ├─ Standalone Offline Layer: sw.js + offlineCache.ts (localStorage)      │
│  │    + standaloneFallback.ts (client-side execution of V2 engines)       │
│  └─ Capacitor 7.4.4 Android APK shell (in.akashvani.resq via GH Actions)  │
├────────────────────────────────────────────────────────────────────────────┤
│ API & COMPUTATION LAYER (Express 4, tRPC 11 + SuperJSON, Zod)             │
│  ├─ server/routers.ts (/api/trpc/* + /healthz)                            │
│  ├─ server/diva/india.ts → decision/pipeline.ts (computeCanonicalDecision)│
│  │    ├─ hazardEngineV2.ts (hierarchical evidence + deduplication)        │
│  │    ├─ exposureEngine.ts (locality habitation + population resolution)  │
│  │    ├─ vulnerabilityEngine.ts (slope/dispersion, demographic gap aware) │
│  │    ├─ capacityEngine.ts (excludes hospitals, strict null capacity)     │
│  │    ├─ safeHavenEngine.ts (elevated-ground CONDITIONAL vetting)         │
│  │    ├─ routingEngine.ts (OSRM verified road vs straight-line disclaimer)│
│  │    ├─ priorityEngine.ts + explainability.ts + mapState.ts              │
│  ├─ server/diva/notifications.ts (24h IST scheduler + live GPS checker)   │
│  ├─ server/diva/assistant.ts (deterministic explainer + optional LLM)     │
│  └─ server/diva/selectedLocationReport.ts (PDFKit 8-page report generator)│
├────────────────────────────────────────────────────────────────────────────┤
│ PERSISTENCE & EXTERNAL SERVICES                                            │
│  ├─ Drizzle ORM (drizzle/schema.ts, 14 MySQL tables) + memoryStore        │
│  ├─ Storage: Forge S3 optional or ./uploads (/local-storage/*)            │
│  └─ Keyless HTTPS APIs: Open-Meteo, IMD Mausam, GSI Bhukosh, Nominatim,   │
│     OSM Overpass, OSRM, Open-Elevation, geoBoundaries, Esri World Imagery │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Existing Feature Assessment

### 4.1 What Works Reliably Today
- **Canonical V2 Decision Integrity:** A single backend pipeline (`pipeline.ts`) enforces strict missing-data honesty (`capacity: null`, `SAFE` vs `CONDITIONAL` vs `UNSAFE` shelter separation, hospital exclusion from mass shelters, non-road distance disclaimers, and read-only AI explainability).
- **Multi-Hazard Spatial & Weather Grounding:** Combines CWC floodplains, ISRO landslide ranks, IBTrACS cyclone history, BIS seismic zoning, GSI geology, Open-Elevation terrain, IMD district warnings, and Open-Meteo 7-day forecasts without API keys.
- **Responsive Mobile Shell & APK Build:** `MobileBottomNav.tsx`, two-tier mobile header, compact mobile hero card, Capacitor 7.4.4 CI workflow, and `standaloneFallback.ts` allow the app to boot cleanly on mobile browsers and Android APKs even when `/api/trpc` is offline.
- **Daily Top-20 & Live GPS Alerts + SOS Queueing:** Real coordinate matching against curated districts/habitations (`notifications.ts`), browser notifications (`offlineCache.ts`), Web Audio confirmation beep, and offline SOS queueing in `localStorage` (`SosModal.tsx`).
- **Trilingual UI (`EN` / `हिन्दी` / `తెలుగు`):** Working `LanguageContext` across existing cards and panels.

### 4.2 What Is Partially Implemented
- **Offline Capabilities:** Passive caching only (`sw.js` caches visited shell + up to `350` tiles; `localStorage` caches last alerts & visited contexts). There is **no IndexedDB storage**, **no user-controlled "Download Safety Pack" button**, and **no prominent data-freshness disclosure banner** explaining what stops updating offline.
- **Shelter Discovery & Readiness:** Facilities load from `126` baseline entries + live Overpass, **but lack verified capacities (`null` everywhere), lack phone/contact/helpline fields, and lack accessibility tags** (wheelchair/medical/elderly suitability).
- **Coverage Depth:** `11` target states operate with curated baselines; `Kendrapara (OD)` finds 0 shelters in 35 km, and `Aizawl (MZ)` currently blocks routing because available candidates fail direct slope hazard checks (`RESQ_13_STATE_COVERAGE_MATRIX.md`).
- **Dataset Lab Validation:** Supports GeoJSON/CSV/Shapefile parsing and IoU/F1 calculation, but lacks built-in paired external ground-truth disaster polygons.

### 4.3 What Is Overly Complex or Broken for Ordinary Citizens
- **11 Technical Workspaces:** `Dataset Lab`, `Historical Replay`, `What-if simulation`, `Case studies`, `Reports` (8-page PDF audit), `Site capacity` tables, and dual right-hand `SelectedLocationDecisionPanels.tsx` (`1,978` lines) overwhelm ordinary residents.
- **Administrative / GIS Jargon on Primary Screens:** Terms like `Canonical Engine`, `PS191`, `geoBoundaries ADM2`, `Carrying Capacity Deficit`, `Exposure & Habitations`, `Habitation Sum`, `Hospital Excl.`, `HFL Meters`, `Hydrology & Basin`, `7-Tier Provenance`, and `Audit Pending` confuse non-technical families.
- **Map-First Friction:** Opening straight onto dense technical map layers and multi-accordion engineering sidebars forces a terrified resident to decode GIS polygons before learning *what to pack, where to go, and who to call*.
- **Missing Citizen Core Features:** Zero **"What Should I Do?"** disaster action guides (before/during/after floods, cyclones, landslides, earthquakes, heatwaves) and zero **"Prepare My Family"** checklists (emergency bag, documents, children/elderly/disability needs, meeting point, emergency contacts).

---

## 5. Citizen-First Product Positioning

- **Working Product Identity:** **`ResQ — Know the Risk. Find Safety. Stay Prepared.`**
- **Positioning Statement:** For ordinary families and rural or urban communities in hazard-prone regions across India, ResQ is a plain-language, offline-aware personal disaster safety companion that turns multi-agency hazard data into clear local risk awareness, verified nearby shelter options, family emergency readiness checklists, and step-by-step survival actions—without requiring internet during an outage or any technical GIS skill.
- **Tone & Visual Identity Shift:**
  - Move from dark/clinical control-room density to warm, high-legibility daylight cards (`#F7FAFB` canvas, deep slate `#15384F` headings, accessible high-contrast badges).
  - **Responsible Color Semantics (Never Alarmist):**
    - **High Alert (Crimson Amber `#C62828` / `#FFF5F5`):** *"Significant local hazard reported — check safety guidance and nearby shelters."*
    - **Advisory / Caution (Warm Amber `#D97706` / `#FFFBEB`):** *"Conditions need attention — monitor updates and keep your emergency bag ready."*
    - **Lower Assessed Risk (Calm Green `#15803D` / `#F0FDF4`):** *"No severe active trigger detected in current baseline — keep basic family readiness active."*
    - **Info / Unverified (Neutral Slate `#475569` / `#F8FAFC`):** *"Official count or live update unavailable right now — check with local authorities."*

---

## 6. Strongest Selling Point & Differentiation

### Honest Offline-First Citizen Safety Grounded in Verified Data
Most hackathon disaster apps fall into two traps: (1) glossy static mockups with fake shelter numbers and hardcoded alerts, or (2) live-API wrappers that show *"Network Error"* the moment monsoon winds knock out cell towers.

ResQ's unique advantage comes from combining **three real, verified engineering capabilities**:
1. **True Offline Execution:** Because our TypeScript decision engine (`standaloneFallback.ts`), real district/habitation baselines, 6 verified road geometry corridors, and Service Worker tile cache already run client-side, a user can **download an explicit Local Safety Pack before a storm** and still read their area's hazard profile, shelter coordinates, cached road route, family checklist, emergency numbers, and first-aid actions with **zero mobile data**.
2. **Strict Anti-Fabrication Honesty:** Every offline pack and shelter card visibly timestamps its freshness (*"Saved 3 hours ago — live weather and road closures cannot update offline"*) and never invents bed capacities (`Capacity: Not confirmed locally`), phone numbers, or road routes.
3. **Hyper-Local & Multilingual (`EN` / `हिन्दी` / `తెలుగు`):** Switches every safety action, shelter note, and family checklist into regional languages cleanly.

---

## 7. Proposed Simplified Dashboard & Navigation Structure

### Top Header (Minimal Citizen Bar)
- Left: **ResQ** logo + concise tagline (`Know the Risk · Stay Prepared`).
- Center/Full-width Mobile Row: Plain-language location bar (`"Search your village, town, or district..."`) + 1-tap **"Use My Location"** button.
- Right: Language pill (`EN | हिन्दी | తెలుగు`), compact **Emergency SOS** button, and **Offline Status / Freshness pill** (`Online · Live` vs `Offline · Using saved info from ...`).

### Five Primary Citizen Sections (Bottom Navigation on Mobile / Clean Left Rail on Desktop)
| Tab | Citizen Question Answered | Primary Content |
|---|---|---|
| **A. My Safety** *(Home)* | *"What risks exist around me? Am I in danger?"* | Location Safety Card (plain-English status badge, simple weather snapshot marked clearly as forecast vs official IMD alert, top 2–3 local risks such as *Flood / Landslide / Cyclone*, single clear primary CTA: *"Review What To Do"* or *"Find a Safe Place"*), plus local hazard map preview toggle |
| **B. Find a Safe Place** | *"Where can I go and how do I reach it?"* | Verified nearby public shelters (`Emergency Shelters`, `Relief Centres`, `Schools`) sorted cleanly with road distance/time when OSRM-verified (or honest straight-line distance disclosure), field-verification warnings for `CONDITIONAL` sites, separate "Medical Hospitals (Emergency Care Only)" section, contact/helpline notice (`1070 / 1077 / 112` until facility phone data exists), and interactive Map toggle |
| **C. What Should I Do?** | *"What action do I take right now?"* | Plain-language, large-type, icon-driven step-by-step action cards organized by hazard (**Flood, Cyclone, Landslide, Earthquake, Extreme Heat/Storm**) and phase (**Before · During · After**), prioritizing your locality's top hazard first, plus basic emergency first-aid & helpline quick-call buttons |
| **D. Prepare My Family** | *"Are my children, elders, and documents ready?"* | Interactive local-only checklists saved offline: (1) Emergency Go-Bag Kit, (2) Important Documents Pouch, (3) Family Emergency Contacts & Local Meeting Point planner, (4) Dedicated accessibility guidance & toggleable add-ons for **Infants/Children**, **Elderly Members**, and **People with Disabilities** |
| **E. Offline Pack** | *"Will this still open if power and internet fail?"* | Explicit **"Download Offline Safety Pack for [Location]"** card (`Save map tiles + local risks + nearby shelters + route + preparedness guides` into IndexedDB), Pack storage & clear button, explicit **Last Updated Timestamp**, and an honest **"What works offline vs what requires signal"** checklist |

*(Existing technical workspaces — `Dataset Lab`, `Historical Replay`, `What-if simulation`, `Case studies`, `8-page Audit PDF`, `Responder Dispatches` — move neatly behind a subtle **"Responder & Technical Tools"** link in the footer/settings drawer so evaluators or district officials can still inspect them without cluttering citizen screens.)*

### Jargon-to-Citizen Translation Standard
| Existing Technical Term (Retire from Citizen UI) | Citizen-Friendly Replacement |
|---|---|
| `RED (100/100)` / `Hazard classification engine` | **High Alert — Significant Local Flood Risk** *(with "Why?" expandable bullet points)* |
| `CAPACITY_UNAVAILABLE · Hospitals Excluded (3)` | **Bed count not confirmed online — verify locally** + *"3 hospitals nearby are listed separately for medical emergencies, not overnight shelter."* |
| `destinationSafetyStatus: CONDITIONAL` | **Potential Elevated Shelter — Confirm Access Locally** *(with explicit note: not an official open-status guarantee)* |
| `ROAD_ROUTE_VERIFIED (7.2 km)` vs `DIRECT_DISTANCE_FALLBACK` | **Estimated Road Distance: 7.2 km (~18 min drive)** vs **Straight-Line Distance Only: 7.2 km (Road route unavailable — check local roads)** |
| `LIVE MODELLED ENVIRONMENTAL CONTEXT` | **Weather Forecast (Open-Meteo Model — Not an Official Warning)** |
| `exposureAssessment.exposedHabitationsCount` | **Nearby Affected Neighbourhoods** |

---

## 8. Proposed Citizen User Journeys & Personas

### Target Personas
1. **Ramesh (38, Village Farmer & Father in Dibrugarh, Assam):** Low-cost Android phone, weak 4G during monsoon rains, reads Assamese/Hindi/English basic terms. Needs to know if Brahmaputra water threatens Rohmoria, save Dikom shelter directions offline before electricity/data cut out, and track family documents & elders' medicine.
2. **Ananya (22, College Student / Hostel Resident in Wayanad or Kochi, Kerala):** Smartphone-native, helps parents prepare during heavy hillside rain warnings. Uses **"What Should I Do?"** landslide warning cues, checks **Wayanad Relief Centre** distance, shares Offline Safety Pack readiness with family.
3. **Savitri (64, Elderly Resident & Caregiver in Puri Coastal Settlement, Odisha):** Needs large text, minimal taps, 3-language support (`English / हिन्दी / తెలుగు`), clear **Prepare My Family (Elderly & Medication)** checklist, and instant `112 / 1070 / 108` helpline buttons rather than tiny GIS charts.
4. **Karthik (29, Community Volunteer):** Helps elderly neighbours download Offline Safety Packs onto their phones ahead of cyclone landfall and checks verified shelter lists while separating unverified reports from official advisories.

### Core End-to-End Citizen Journey (Online → Blackout → Reconnect)
1. **Discover Locality:** Citizen opens ResQ (web or Android app), taps **"Use My Location"** or searches *"Dibrugarh"* / *"Wayanad"* / *"Puri"*.
2. **Understand Risk Plainly (`My Safety`):** Sees a calm, understandable summary: *"Flood & Riverbank Alert in Rohmoria Area · Forecast expects heavy rain · Check preparedness steps."*
3. **Prepare Ahead (`Prepare My Family` + `What Should I Do?`):** Checks off family go-bag, prescription medicines, Aadhaar/bank papers, saves a family meeting spot, and reads *"During Flood: Turn off main electricity, move to higher ground, avoid walking through moving water."*
4. **Locate a Safe Place (`Find a Safe Place`):** Sees *Dikom Multi-Purpose Relief Shelter* (`7.2 km via road`, *Elevated structure — confirm access locally*, *Capacity unverified online*), with hospitals listed separately below for medical help.
5. **Save Offline (`Offline Pack`):** Taps **"Save [Locality] Offline (~2–4 MB)"** before signal drops.
6. **Survive Network Blackout (Offline Mode):** Turns off mobile data. Reopens ResQ — immediately sees an amber banner: **`Offline Mode · Saved Dec 30, 8:30 PM — Live alerts, weather & road closures cannot update without signal`**. All saved hazard context, local map tiles, shelter coordinates, cached route geometry, family checklist, and disaster guides remain 100% usable. If an emergency occurs, **SOS Queue** stores GPS coordinates ready for one-tap SMS/call fallback or automatic upload upon reconnect.

---

## 9. Offline-First Feasibility & Architecture

### 9.1 Feasibility Based on Verified Codebase
**Feasibility: High (P0/P1 Ready Without Adding Heavy Dependencies).**
- **Already Present:** `standaloneFallback.ts` already computes full location screening client-side; `sw.js` already caches app shell + JSON responses + up to `350` Esri/OSM map tiles; `offlineCache.ts` handles SOS queueing and last-viewed location snapshots.
- **Architectural Upgrade Needed:** Move from passive `localStorage` strings (~5 MB browser cap, synchronous I/O) to a structured **IndexedDB Safety Pack Store** (using native browser `IndexedDB` via a tiny zero-dependency typed wrapper in `client/src/lib/offlineDb.ts`) paired with an explicit `sw.js` tile-prefetch controller.

### 9.2 Proposed Offline Storage & Freshness Architecture
| Data Layer | Storage Mechanism | Freshness & Sync Rule |
|---|---|---|
| **App Shell (`HTML/CSS/JS`, Icons, Translations, Action Guides)** | Service Worker (`CACHE_NAME = "resq-shell-v4"`) + bundled TypeScript static modules | Always available immediately after first visit or APK install (`versioned asset cache`) |
| **Downloaded Offline Safety Packs** *(Location summary, hazard reasons, top 10 shelters, cached route GeoJSON, forecast snapshot at download time, `savedAt` ISO timestamp)* | **IndexedDB (`resq_offline_db` → `safety_packs` objectStore)** | Explicit timestamp displayed everywhere (`"Saved X hours/days ago"`). Packs older than `24h` show `"May be outdated — refresh when online"` |
| **Local Map Tiles Around Saved Location** *(Zooms `11–14`, ~3–5 km radius around selected locality + shelter corridor)* | Service Worker (`resq-tiles-v2` cache, triggered cleanly on user click in `Offline Pack`) | Pre-fetched politely (`concurrency: 4`, Esri/OSM fallback) with live progress bar; renders saved map area with zero network |
| **Family Emergency Plan & Preparedness Checklists** *(Kit items, documents, family phone numbers, meeting point, special-needs notes)* | **IndexedDB (`family_plan` store)** + `localStorage` mirror | **100% local-first privacy**; works completely offline and never requires cloud login or server round-trips |
| **Pending Emergency SOS Queue** | `offlineCache.ts` / IndexedDB (`sos_queue`) | Queues offline; displays offline `112 / 1070 / 108` dial links immediately; auto-flushes to `/api/trpc/diva.sos.create` when back online |

### 9.3 Strict Offline Honesty Disclosures
Whenever `navigator.onLine === false` (or backend is unreachable), ResQ **must** explicitly display:
1. Live government/IMD warnings **cannot update** while offline.
2. Live weather forecasts and river levels **are frozen at the last saved timestamp**.
3. Road closures, bridge washouts, and shelter bed occupancy **cannot be known offline** — verify locally before travelling.

---

## 10. Feature Prioritisation (P0 / P1 / P2 Roadmap)

### P0 — Essential Citizen Experience (Hackathon MVP Core)
| Task | Expected Outcome | Relevant Files / Modules | Dependencies & Risks | Testing Requirements |
|---|---|---|---|---|
| **P0.1: Citizen Navigation & Simplified Home Shell (`My Safety`)** | Default citizen landing view answering *Where am I? What is my risk? What should I do next?* in plain English/Hindi/Telugu, hiding technical/analyst tabs under `"Technical / Responder Tools"` | `client/src/pages/Home.tsx`, `homeUi.ts`, `MobileBottomNav.tsx`, new `CitizenSafetyView.tsx` | Must keep all existing tRPC contracts and `standaloneFallback.ts` intact; **Risk:** accidentally breaking existing tests targeting workspace IDs → keep URL/route compatibility (`?view=technical`) | Unit tests for citizen status translation mapping; Playwright mobile + desktop render checks |
| **P0.2: Citizen Language & Safety Disclaimer Adapter** | Deterministic mapping layer converting `ResQDecisionContext` (`tier`, `primaryHazard`, `capacityAssessment`, `routingAssessment`, `confidence`) into non-jargon citizen summaries with honest caveats | New `client/src/lib/citizenSummary.ts`, `canonicalDecisionUi.ts`, `uiTranslations.ts` | Zero recalculation of backend risk weights; **Risk:** oversimplifying `CONDITIONAL` shelter caveats → enforce explicit *"Verify access locally"* strings | Unit tests verifying `null` capacity never says `"Available"`, `GREEN` never triggers panic alerts, `CONDITIONAL` never reads `"Guaranteed Safe"` |
| **P0.3: Verified `Find a Safe Place` Directory + Citizen Map** | Citizen-friendly shelter cards showing distance, road vs straight-line badge, verification status, separate Hospitals section, missing-contact notice + emergency helplines (`112`, `1070`, `1078`, `108`), and clean map view | New `CitizenSafePlaces.tsx`, `DivaMap.tsx`, `MapCommandWorkspace.tsx`, `facilityDiscovery.ts` | Check `EvacuationFacility` optional `phone`/`address` extraction from Overpass tags (`phone`, `contact:phone`, `addr:full`) cleanly when available (`null` otherwise) | Regression test verifying hospitals stay separate from shelters and missing contacts/capacities stay explicit |
| **P0.4: `What Should I Do?` Disaster Action Guides (3 Languages)** | Offline-bundled, hazard-aware Before / During / After action cards for Flood, Cyclone, Landslide, Earthquake, Extreme Heat, and First Aid, auto-prioritized by selected location's top hazard | New `shared/preparednessGuides.ts`, `CitizenGuides.tsx`, `uiTranslations.ts` | Reviewed against NDMA/SDMA standard public safety practices; zero external API dependency | Unit test validating all hazard categories have Before/During/After steps across `en`, `hi`, `te` |

### P1 — Offline Capabilities & Important Supporting Features
| Task | Expected Outcome | Relevant Files / Modules | Dependencies & Risks | Testing Requirements |
|---|---|---|---|---|
| **P1.1: IndexedDB `Offline Safety Pack` Downloader & Freshness UI** | User taps **"Save This Area Offline"** → downloads & persists full `IndiaLocationContext`, shelters, route geometry, action guides, and local map tiles (`zoom 11–14`) into IndexedDB + SW Cache with timestamp & staleness badges | New `client/src/lib/offlineDb.ts`, `CitizenOfflinePack.tsx`, `client/public/sw.js`, `offlineCache.ts` | Tile servers (Esri/OSM) have rate limits → throttle prefetch (`~20–45` tiles per pack, concurrency `<= 4`); handle Safari/Android storage quota gracefully | Automated unit test for IndexedDB pack save/read/expiry + simulated offline test |
| **P1.2: `Prepare My Family` Interactive Checklists & Planner** | Local-first emergency kit checklist, important documents checklist, family contacts & meeting point card, plus Children / Elderly / Disability toggles stored offline | New `CitizenFamilyPlan.tsx`, `offlineDb.ts`, `uiTranslations.ts` | Pure client-side storage for user privacy; **Risk:** losing data on cache clear → offer one-tap printable/shareable summary card | Unit test verifying checklist persistence & special-needs profile toggling |
| **P1.3: Overpass Contact/Address Enrichment (Zero Fabrication)** | Extract real OSM `phone`, `contact:phone`, and `addr:*` tags in `facilityDiscovery.ts` where OSM actually publishes them (`null` when missing) | `shared/hazards.ts`, `server/diva/hazards/facilityDiscovery.ts` | Live Overpass rate limits (keep 3s timeout + `null` fallback) | Test with mocked Overpass response containing & omitting `phone` tags |

### P2 — Advanced Community Capabilities & Future Improvements
| Task | Expected Outcome | Relevant Files / Modules | Dependencies & Risks | Testing Requirements |
|---|---|---|---|---|
| **P2.1: Community Status Notes (Clearly Separated from Official Data)** | Allow volunteers/citizens to submit local notes (*"Road flooded near bridge"*, *"School shelter gate open"*) visually tagged **`UNVERIFIED COMMUNITY REPORT`** separate from official IMD/CWC/SDMA feeds | `drizzle/schema.ts`, `server/routers.ts`, moderation/rate-limiting | High misinformation risk during disasters → requires strict disclaimer, timestamp expiry (`12h`), and separation from deterministic scoring | Tests proving community reports never modify `ResQDecisionContext` risk/safety status |
| **P2.2: Audited Capacity & Live River Telemetry Integrations** | Connect official DDMA/SDMA bed-count CSV/APIs and CWC/India-WRIS live water levels when authorized feeds exist | `cwcHydrology.ts`, `capacityEngine.ts`, `facilityDiscovery.ts` | Institutional data access / CORS / API availability | Integration tests against real official schema |
| **P2.3: Native Capacitor Local Notifications & SMS SOS Fallback** | Background Android geofence alerts (`@capacitor/local-notifications`) + `tel:` / `sms:` fallback links with GPS coordinates when internet SOS fails | `capacitor.config.ts`, `.github/workflows/build-android-apk.yml`, `SosModal.tsx` | Android permissions (`POST_NOTIFICATIONS`, `ACCESS_FINE_LOCATION`) | Device APK smoke tests |

---

## 11. Technical Migration Plan (`REUSE` / `MODIFY` / `DEFER` / `REMOVE`)

| Module / Capability | Classification | Concrete Action & Justification |
|---|---|---|
| `server/diva/decision/*` (`pipeline.ts`, `hazardEngineV2.ts`, `exposureEngine.ts`, `capacityEngine.ts`, `safeHavenEngine.ts`, `routingEngine.ts`, `priorityEngine.ts`) | **REUSE** | Keep 100% intact as the authoritative safety brain. Never weaken hospital exclusion, `null` capacity, `CONDITIONAL` shelter vetting, or route validation. |
| `server/diva/hazards/*` & `data/*` (`realDistricts`, `habitations`, `cwcHydrology`, `landslideAtlas`, `cycloneTracks`, `seismicZones`, `gsiGeology`) | **REUSE** | Valuable multi-hazard geographic foundation; retain all curated baselines and live API connectors cleanly. |
| `client/src/lib/standaloneFallback.ts` & `client/public/sw.js` | **REUSE + MODIFY** | Retain on-device engine (`REUSE`); upgrade passive cache to explicit IndexedDB Safety Packs + tile prefetch + freshness banners (`MODIFY`). |
| `server/diva/environment.ts` & `weatherPredictiveEngine.ts` | **REUSE + MODIFY** | Reuse Open-Meteo & IMD integration; ensure citizen UI explicitly labels Open-Meteo as *"Forecast Model (Not Official Warning)"*. |
| `server/diva/notifications.ts` & `NotificationsWorkspace.tsx` | **MODIFY** | Reframe Top-20 India alerts and Live GPS checks into plain-language **"Local Warnings & Safety Updates"** instead of technical severity tables. |
| `client/src/pages/Home.tsx` & `SelectedLocationDecisionPanels.tsx` | **MODIFY** | Replace default 11-workspace control-room shell with the 5-tab citizen layout (`My Safety`, `Find a Safe Place`, `What Should I Do?`, `Prepare My Family`, `Offline Pack`). Gate analyst panels behind an optional `"Technical / Responder View"` toggle. |
| `client/src/components/diva/DivaMap.tsx` & `MapCommandWorkspace.tsx` | **MODIFY** | Simplify default citizen map to show user locality, hazard zone clarity (without overwhelming 13-layer toggles on initial open), shelter pins, and verified road routes; move advanced geology/sensitivity overlays to an optional layer drawer. |
| `SosModal.tsx` & `MobileBottomNav.tsx` | **MODIFY** | Update bottom nav tabs to the 5 citizen pillars; enhance `SosModal.tsx` to display instant tap-to-call national emergency helplines (`112`, `1070`, `108`) + offline SMS coordinate copy alongside queued SOS. |
| `HistoricalLab.tsx`, `historical.ts`, `historicalReport.ts`, `selectedLocationReport.ts` (`8-page PDF`), `LocationConsistencyDiagnostics.tsx`, `AssamStateProfile.tsx`, `AssamDisasterHistory.tsx` | **DEFER** | Technically sound and tested, but unnecessary clutter for ordinary citizens during a hackathon MVP demo. Keep accessible under `"Technical / Responder View"` so existing automated tests and official evaluators retain access. |
| Legacy `DIVA DEMO DATA` Kerala fixtures (`fixtures.ts`, `analysis.ts`, `Risk assessment` demo table fallback) & raw jargon cards (`PS191DecisionPanel.tsx` on main citizen view, control-room `ResQ overview` telemetry badges like `Updated geoBoundaries ADM2`) | **REMOVE** *(from Citizen Primary UI)* | Eliminates confusing demonstration data leakage and administrative terminology from citizen flows (retain only cleanly behind legacy/technical route if needed by existing tests until migrated). |

---

## 12. Risks and Data Limitations (Honest Boundaries)

1. **Zero Audited Shelter Capacities (`availableCapacity: null` everywhere):** OSM and the 126 curated baseline shelters do not provide real-time or verified bed capacities. Citizen UI **must** say *"Capacity not confirmed — check locally"* rather than guessing occupancy.
2. **Missing Facility Contacts & Open/Closed Status:** `EvacuationFacility` does not currently store phone numbers, shelter-in-charge names, or operational opening hours. Even with Overpass `phone` extraction, many rural schools/shelters lack OSM phone tags → always pair shelters with official national/state emergency numbers (`112`, `1070`, `1077`, `108`).
3. **Static Hydrological Thresholds (`currentLevelMeters: null`):** CWC stations contain real danger/warning/HFL reference thresholds and floodplain corridors, not live telemetry water heights.
4. **District-vs-Locality Geometry Limits:** Outside curated CWC flood corridors and landslide point datasets, many areas only have ADM2 district boundaries. The UI must explicitly disclose *"District-level hazard overview — check local terrain and neighbourhood elevation."*
5. **Known Facility Coverage Gaps:** `Kendrapara (OD)` has 0 curated shelters within 35 km, and `Aizawl (MZ)` slopes yield no cleared safe haven (`DESTINATION UNAVAILABLE`) — ResQ must show honest `"No verified shelter mapped within 35 km — contact District Emergency Operations Centre (1077)"` rather than defaulting to unsafe sites.
6. **External Free-Tier Infrastructure Limits:** Render Free sleeps after 15 minutes of inactivity (`~30–50s` cold wake), public OSRM/Overpass endpoints occasionally rate-limit or time out (handled safely via timeouts + `standaloneFallback.ts`), and `IndexedDB` tile prefetching must respect browser storage limits and upstream tile servers.
7. **External Ground-Truth Boundary:** Internal validation checks verify deterministic rule consistency, **not** field-surveyed 99%–100% real-world accuracy. ResQ must include clear safety disclaimers that it never issues official evacuation orders or guarantees personal safety.

---

## 13. Hackathon Demonstration Strategy (3–4 Minute Citizen Story)

For college GDG judges, focus **100% on clarity, human impact, and genuine technical reliability under blackout**:

1. **Minute 0:00–0:45 — Instant Citizen Understanding:** Open live site/mobile view (pre-warmed before judging). Search **Dibrugarh (Rohmoria)** or **Wayanad**. Judges immediately see plain-English safety status (*"High Flood Alert — Heavy rain forecast"*), zero confusing GIS tables, and optional **Hindi / Telugu** switch in 1 tap.
2. **Minute 0:45–1:45 — Actionable Preparedness & Verified Shelter Discovery:**
   - Open **What Should I Do?** → crisp Before/During/After steps tailored to flooding/landslides.
   - Open **Prepare My Family** → toggle emergency kit items, documents, and an **Elderly / Medication** profile.
   - Open **Find a Safe Place** → show *Dikom Multi-Purpose Relief Shelter* (`7.2 km road route`, explicit *"Elevated site — confirm access locally"* & *"Bed count not confirmed online"*), visibly proving hospitals are kept separate for medical care.
3. **Minute 1:45–2:45 — The Knockout Demo: Offline Safety Pack During Total Blackout:**
   - Tap **Offline Pack → "Save My Area Offline"** (downloads context, shelters, route geometry, checklists, and local map tiles into IndexedDB/Cache with a live timestamp).
   - **Disable Wi-Fi / Mobile Data (Offline / Airplane Mode)** live in front of judges and reload!
   - Show that ResQ opens instantly with an honest banner (*"Offline Mode · Saved 1 min ago — Live alerts & road closures cannot update without signal"*), displaying the saved map tiles, shelter route, emergency guides, family checklist, and queuing an SOS alert cleanly until signal returns.
4. **Minute 2:45–3:30 — Technical Defensibility:** Briefly open the **"Technical / Responder View"** link to show judges that underneath this friendly citizen UX runs a deterministic multi-agency decision engine (`46` test suites, `326` passing tests, `Capacitor 7` Android APK, and live Render + Open-Meteo/OSRM/GSI integration).

---

## 14. Recommended First Implementation Task (and Why)

### Recommended First Task: **Build the Citizen Translation Layer (`citizenSummary.ts`) + Unified 5-Pillar Citizen Shell (`My Safety`, `Find a Safe Place`, `What Should I Do?`, `Prepare My Family`, `Offline Pack`) with an Opt-In `"Technical / Responder View"`**

**Why this MUST be Task #1 before offline packs or Overpass tweaks:**
1. **Fixes the Core Product Problem Immediately:** Right now, opening ResQ lands users on an 11-workspace administrative dashboard packed with control-room jargon (`Canonical Engine`, `Carrying Capacity Deficit`, `geoBoundaries ADM2`). Without reshaping the primary navigation and translating backend outputs into plain citizen language, extra features like IndexedDB packs or checklists still sit buried inside an intimidating GIS tool.
2. **Zero Risk to Verified Backend Rigor:** All backend engines (`pipeline.ts`, `safeHavenEngine.ts`, `routingEngine.ts`, `notifications.ts`, `standaloneFallback.ts`) already expose clean TypeScript fields. Wrapping them cleanly in `citizenSummary.ts` and a citizen-first `Home.tsx` mode (while preserving existing technical workspaces behind a clean `"Technical / Responder View"` toggle) ensures **zero existing backend tests break** and every single safety invariant (`null` capacity, `CONDITIONAL` shelter disclosure, non-road distance notice) remains intact.
3. **Creates the Exact Surface Where `What Should I Do?`, `Prepare My Family`, and `Offline Pack` Plug In:** Once the 5-tab citizen shell (`My Safety`, `Find a Safe Place`, `What Should I Do?`, `Prepare My Family`, `Offline Pack`) and `MobileBottomNav` are in place, P0 disaster guides, P1 IndexedDB safety packs, and P1 family checklists slot directly into clean dedicated tabs with full English/Hindi/Telugu support.
