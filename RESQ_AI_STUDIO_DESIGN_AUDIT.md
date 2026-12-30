# RESQ — PHASE 2A: GOOGLE AI STUDIO DASHBOARD DESIGN AUDIT

**Date:** 2026-12-30  
**Reference URL:** `https://aistudio.google.com/apps/9bb20444-4ed3-4090-a901-4c49552758a6?showAssistant=true&showPreview=true`  
**Audit Status:** **BLOCKED BY AUTHENTICATION / BROWSER ACCESS RESTRICTION**  
**Code Modifications:** **None** (zero source, route, API, schema, or offline storage files modified).

---

## 1. Access & Inspection Findings (Task 1 & Task 2)

- **Was the dashboard accessible?** **No.**
- **What actually happened during inspection:**
  1. **Authenticated Browser Subagent (`browser` agent via Chrome DevTools):** Could not attach to the local Google Chrome session because remote debugging is not active (`C:\Users\SHANMUKHESWAR\AppData\Local\Google\Chrome\User Data\DevToolsActivePort` does not exist; error prompts enabling `chrome://inspect/#remote-debugging`).
  2. **Isolated Headless Chromium Verification (`check_aistudio_access.mjs`):** Navigating directly to the Google AI Studio URL immediately redirected to Google authentication:
     - **Final URL:** `https://accounts.google.com/v3/signin/identifier?continue=https://aistudio.google.com/apps/9bb20444-4ed3-4090-a901-4c49552758a6?...`
     - **Page Title:** `Sign in - Google Accounts`
     - **Visible Prompt:** `"Sign in to continue to Google AI Studio"`
     - **Captured Evidence:** `scratch/p2a_screenshots/aistudio_initial.png` (saved outside the Git repository).
- **Design Specification Status (Task 2):** Cannot be produced truthfully because no Google AI Studio preview screens, color tokens, typography, navigation chrome, maps, charts, or interactive controls are publicly accessible without signing in. Per strict audit rules, zero unviewed visual details are assumed or fabricated.

### How to Unblock Task 1 & Task 2
Any of these options will allow full visual and interactive inspection:
1. **Screenshots or Video:** Share desktop and mobile screenshots of the Google AI Studio preview screens directly in chat.
2. **Code / Export Archive:** Export or download the Google AI Studio app project (ZIP or source folder) and share its path/files.
3. **Public Unauthenticated Preview URL:** Deploy or publish the AI Studio app to a public URL (e.g., Cloud Run / Vercel / GitHub Pages) that does not require Google sign-in.
4. **Enable Chrome Remote Debugging:** Open Chrome while signed into Google AI Studio, visit `chrome://inspect/#remote-debugging`, and enable remote debugging so the browser agent can attach cleanly.

---

## 2. Verified Current ResQ Architecture Ready for Mapping (Task 3 Baseline)

Although the target UI could not be inspected yet, the existing ResQ Citizen Safety Companion architecture is audited below so any future Phase 2B UI adoption preserves all working modules and data contracts:

| Capability | Existing Component & File | Required Data & APIs | Functionality That Must Be Preserved | Missing UI/Design Mapping |
|---|---|---|---|---|
| **1. My Safety** (Landing) | [`CitizenSafetyHome.tsx`](client/src/components/diva/citizen/CitizenSafetyHome.tsx), [`citizenSummary.ts`](client/src/lib/citizenSummary.ts) | `trpc.diva.india.context`, `buildStandaloneIndiaContext`, `buildCitizenSummary`, `activeSavedPack`, `trpc.diva.notifications.forLiveCoordinates`, `DivaMap` (`simplifiedMode`) | Plain-language translation of canonical `RED` / `ORANGE` / `GREEN` / `UNKNOWN` tiers, 4-state freshness pill (`CURRENT_ONLINE_DATA`, `SAVED_OFFLINE_SNAPSHOT`, `OUTDATED_SNAPSHOT`, `UNAVAILABLE_DATA`), Open-Meteo modelled weather disclaimer, 112/1070/1077/108 helplines, SOS trigger, Exit Saved Pack action | Pending visual inspection of AI Studio landing layout, hierarchy, and placement |
| **2. Find a Safe Place** | [`CitizenSafePlaces.tsx`](client/src/components/diva/citizen/CitizenSafePlaces.tsx), [`DivaMap.tsx`](client/src/components/diva/DivaMap.tsx), [`citizenSummary.ts`](client/src/lib/citizenSummary.ts) | Canonical `decision.relocationAssessment`, `decision.routingAssessment`, `decision.capacityAssessment`, `DivaMap` (`CITIZEN_DEFAULT_MAP_LAYERS`, `simplifiedMode`) | `CONDITIONAL` ("Confirm Locally") vs `UNSAFE` distinction, `null` capacity preservation ("Capacity has not been verified"), strict separation of hospitals into Medical Care Only, `ROAD_ROUTE_VERIFIED` vs `DIRECT_DISTANCE_FALLBACK` distinction, offline saved-route closure disclaimer | Pending visual inspection of AI Studio shelter/map cards & split layout |
| **3. What Should I Do?** | [`CitizenPlaybooks.tsx`](client/src/components/diva/citizen/CitizenPlaybooks.tsx), [`hazardPlaybooks.ts`](client/src/lib/hazardPlaybooks.ts) | Static bundled `HAZARD_PLAYBOOKS` (zero live API required) + `summary` hazard context hint | 6 hazards (`floods`, `cyclones`, `landslides`, `earthquakes`, `extreme-heat`, `lightning`) × 3 stages (`before`, `during`, `after`), life-safety warnings, vulnerable-care blocks, EN/HI/TE bundled offline switching | Pending visual inspection of AI Studio guidance/playbook presentation |
| **4. Prepare My Family** | [`CitizenFamilyPreparedness.tsx`](client/src/components/diva/citizen/CitizenFamilyPreparedness.tsx), [`familyPreparedness.ts`](client/src/lib/familyPreparedness.ts) | Local `localStorage` key `resq:family_preparedness:v1` (zero server transmission) | Overall readiness %, next-action banner, 4 modules (Go-Bag 6 groups, Documents privacy-only checklist, 6-field Family Plan, 5 optional Special Care categories), two-step resets, `.manus-no-record` privacy isolation | Pending visual inspection of AI Studio checklist/form presentation |
| **5. Offline Pack** | [`CitizenOfflinePacks.tsx`](client/src/components/diva/citizen/CitizenOfflinePacks.tsx), [`offlineSafetyPacks.ts`](client/src/lib/offlineSafetyPacks.ts), [`sw.js`](client/public/sw.js) | IndexedDB `resq-offline-safety-packs` v1, CacheStorage `akashvani-tiles-v1` / `akashvani-shell-v4`, `trpc.diva.india.search`, `utils.diva.india.context.fetch` | Bounded Esri raster tile caching (`z9–z11`, <=36 tiles; OSM bulk scraping disabled), pre-download byte estimate & sparse-coverage disclosure, progress/cancel/retry, atomic updates, checksum integrity verification, Open/Update/Delete pack | Pending visual inspection of AI Studio offline/pack controls |
| **Technical View & Workspaces** | [`Home.tsx`](client/src/pages/Home.tsx), [`homeUi.ts`](client/src/pages/homeUi.ts), [`MapCommandWorkspace.tsx`](client/src/components/diva/MapCommandWorkspace.tsx) | `trpc.diva.*` endpoints + `?view=technical` / `?workspace=` URL params | Secondary `Technical View` / `Technical / Responder View` toggle preserving all 11 workspaces, `?workspace=` deep links, Dataset Lab, Historical Replay, What-If, Top-20 Notifications, PDF export, and ResQ AI assistant | Must remain cleanly reachable via secondary toggle regardless of Citizen UI redesign |

---

## 3. Non-Negotiable Architecture & Safety Assessment (Task 4)

Any Phase 2B UI adoption from the Google AI Studio reference **must not** alter or bypass these verified ResQ guarantees:

1. **Canonical Deterministic Risk & Decision Logic:** UI components may only consume `resolveCanonicalDecisionState(context)` and `context.decision` via `buildCitizenSummary()`; no frontend risk recalculation or AI overrides of deterministic tiers.
2. **UNKNOWN vs. GREEN Distinction:** `UNKNOWN` / missing hazard contexts (`tone: "neutral"`, `"Not enough verified information..."`) must never fall back to `GREEN` (`"No severe trigger detected..."`), and `GREEN` must retain `"This is not a guarantee of personal safety."`
3. **Provenance & Freshness Labels:** Preserve `CURRENT_ONLINE_DATA`, `SAVED_OFFLINE_SNAPSHOT`, `OUTDATED_SNAPSHOT` (>6h weather / >7d snapshot), and `UNAVAILABLE_DATA`, plus Open-Meteo modelled vs. IMD official warning distinctions.
4. **Shelter Suitability & Capacity Uncertainty:** Never label `CONDITIONAL` shelters as guaranteed safe, never convert `capacity: null` into `0`, and never group hospitals (`HOSPITAL_MEDICAL_SUPPORT`) with mass evacuation shelters.
5. **Route vs. Straight-Line Honesty:** Only `ROAD_ROUTE_VERIFIED` renders driving distance/minutes; `DIRECT_DISTANCE_FALLBACK` must keep straight-line disclaimers; saved offline routes must warn against live closures.
6. **Offline Packs, IndexedDB & Service Worker:** Keep [`offlineSafetyPacks.ts`](client/src/lib/offlineSafetyPacks.ts) (atomic commits, bounded Esri tiles, checksum checks) and [`sw.js`](client/public/sw.js) (`akashvani-shell-v4`, `/api/*` network-only so cached API data never impersonates live online responses).
7. **Trilingual Support (`EN`, `हिन्दी`, `తెలుగు`):** Reuse [`LanguageContext.tsx`](client/src/contexts/LanguageContext.tsx) and [`uiTranslations.ts`](client/src/contexts/uiTranslations.ts) cleanly without introducing a parallel i18n framework.
8. **Family Data Privacy:** Keep `resq:family_preparedness:v1` local-only, excluded from `OfflineSafetyPackRecord` (`hasPrivateFamilyDataLeak`), and wrapped in `.manus-no-record`.

---

## 4. Recommended Next Phases (Pending Visual Unblock)

1. **Phase 2A-Completion (Visual Inspection & Final Design Mapping):** Once screenshots, exported code, a public URL, or an attached signed-in Chrome tab is provided, inspect every screen desktop & mobile, extract the exact design tokens/components, and complete the visual Component-to-AI-Studio Mapping table.
2. **Phase 2B (Visual Theme & Layout Adoption — Non-Destructive UI Pass):** Apply approved visual design tokens, typography, spacing, and card/navigation hierarchy onto the existing 5 Citizen components (`CitizenSafetyHome`, `CitizenSafePlaces`, `CitizenPlaybooks`, `CitizenFamilyPreparedness`, `CitizenOfflinePacks`) without modifying backend engines, IndexedDB schemas, or privacy/safety invariants.
3. **Phase 2C (Regression & Multi-Viewport Verification):** Run full TypeScript, Vitest (`50`+ files), Service Worker offline E2E, privacy checks, and desktop/mobile visual comparisons across English, Hindi, and Telugu.
