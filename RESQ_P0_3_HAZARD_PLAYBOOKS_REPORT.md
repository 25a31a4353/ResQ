# RESQ — P0.3: MULTI-HAZARD CITIZEN SAFETY PLAYBOOKS REPORT

**Date:** 2026-12-30  
**Repository:** `25a31a4353/ResQ` (`branch: main`, base commit `c353dfd`, uncommitted changes only — not committed, pushed, or deployed per task rules)

---

## 1. Files Created and Modified in P0.3

### Created
- [`client/src/lib/hazardPlaybooks.ts`](client/src/lib/hazardPlaybooks.ts) — Typed, bundled multi-hazard citizen safety playbook dataset (`HAZARD_PLAYBOOKS`) and offline lookup helpers (`getAllHazardPlaybooks`, `getHazardPlaybook`, `getPlaybookStage`, `resolveLocalizedText`, `matchSummaryHazardsToPlaybooks`) kept separate from UI components.
- [`client/src/lib/hazardPlaybooks.test.ts`](client/src/lib/hazardPlaybooks.test.ts) — Unit and SSR component tests validating all 6 hazards × 3 stages across English, Hindi, and Telugu, life-safety rules, invalid/missing ID fallbacks, hazard relevance matching, and zero live-API dependency.
- [`client/src/components/diva/citizen/CitizenPlaybooks.tsx`](client/src/components/diva/citizen/CitizenPlaybooks.tsx) — Citizen UI for **"What Should I Do?"** (`what-to-do` pillar) featuring the 6-hazard selector, area-relevance context badges, Before/During/After stage switcher, numbered action cards, critical avoidance warnings, vulnerable-care guidance, clear back navigation, and quick-switch pills.

### Modified
- [`client/src/contexts/uiTranslations.ts`](client/src/contexts/uiTranslations.ts) — Added Hindi (`हिन्दी`) and Telugu (`తెలుగు`) translations for all P0.3 playbook UI chrome, stage labels, warnings, helpline callouts, plus the remaining citizen desktop sidebar hint subtitles (`"Local risks & next steps"`, `"Shelters & directions"`, `"Safety guidance"`, `"Home & family readiness"`, `"Offline safety status"`).
- [`client/src/components/diva/citizen/CitizenSectionFoundation.tsx`](client/src/components/diva/citizen/CitizenSectionFoundation.tsx) — Narrowed honest foundation previews to `"prepare-family"` and `"offline-pack"` after replacing the `"what-to-do"` preview with the live `CitizenPlaybooks` experience.
- [`client/src/pages/Home.tsx`](client/src/pages/Home.tsx) — Wired `citizenTab === "what-to-do"` to `<CitizenPlaybooks summary={citizenSummary} onNavigateTab={selectCitizenTab} />` while preserving all five citizen pillars and all eleven technical workspaces (`Technical View` + deep links).

*(No backend scoring, exposure, capacity, routing engines, dependencies, or deployment files were changed.)*

---

## 2. Implemented Disaster Playbooks

All six requested categories are implemented in [`hazardPlaybooks.ts`](client/src/lib/hazardPlaybooks.ts), each structured into **Before** (`before`), **During** (`during`), and **After** (`after`) stages containing:
- Concise stage summary
- Three plain-language numbered action cards
- Explicit **What to Avoid & Critical Warnings** callouts
- Dedicated **Care for Children, Elderly & Medical Needs** guidance
- General guidance vs. official authority disclaimer and `112` / `1077` / `108` helpline guidance with explicit notice that mobile networks may fail during severe disasters

| Playbook ID | Hazard Category | Stage Focus Covered | Key Life-Safety Invariants Verified |
|---|---|---|---|
| `floods` | Floods | Go-bag & power/gas prep (`Before`), moving early to high ground (`During`), building/water hygiene checks (`After`) | Explicitly forbids walking, wading, swimming, or driving through moving floodwater or re-entering damaged homes. |
| `cyclones` | Cyclones & Severe Storms | IMD monitoring & anchoring roof sheets (`Before`), inner concrete room shelter (`During`), waiting for all-clear (`After`) | Explicitly warns never to go outside during the deceptive calm eye of a storm or touch fallen wires. |
| `landslides` | Landslides | Ground-crack & muddy-spring signs (`Before`), sideways escape away from valley gullies (`During`), secondary slide caution (`After`) | Explicitly forbids crossing active mudflows/debris or re-entering hillside homes with cracked floors or leaning pillars. |
| `earthquakes` | Earthquakes | Anchoring furniture & bedside shoes (`Before`), **Drop, Cover, and Hold On** (`During`), calm stair exit & gas safety (`After`) | Explicitly prohibits running down staircases or using elevators during shaking and entering cracked structures afterward. |
| `extreme-heat` | Extreme Heat | ORS/hydration & shading rooms (`Before`), midday shade & active cooling (`During`), evening rehydration & spoilage check (`After`) | Explicitly warns against leaving children, elderly people, or animals in parked vehicles or forcing fluids into unconscious/vomiting patients. |
| `lightning` | Lightning & Thunderstorms | Identifying enclosed concrete/hard-top shelters (`Before`), avoiding trees, water & wired plumbing (`During`), 30-minute wait rule (`After`) | Clarifies that lightning victims retain no electrical charge and are safe to touch immediately for CPR/first aid (`108`/`112`). |

---

## 3. Multilingual Coverage (`EN | हिन्दी | తెలుగు`)

- Reuses the existing `LanguageContext` (`useLanguage()` / `"en" | "hi" | "te"`) and `uiTranslations.ts` (`tr(...)`) — zero parallel language system introduced.
- Every structural playbook entry exists once (`HAZARD_PLAYBOOKS`) with inline `LocalizedPlaybookText` (`Record<Language, string>`) rather than duplicating stage/action trees per language.
- Verified in unit tests (`hazardPlaybooks.test.ts`), SSR markup, and Chromium desktop/mobile browser checks:
  - Hazard names, subtitles, stage tabs (`Before`/`During`/`After`), stage sub-labels, summaries, numbered actions, critical warnings, vulnerable-care cards, disclaimer notices, and back buttons all switch cleanly between English, Hindi (Devanagari), and Telugu.
  - Known P0.1 limitation resolved: all 5 citizen desktop sidebar secondary subtitles (`"Local risks & next steps"`, `"Shelters & directions"`, `"Safety guidance"`, `"Home & family readiness"`, `"Offline safety status"`) now switch cleanly into Hindi and Telugu.

---

## 4. Offline Behavior Verified

- **Data independence:** All 6 playbooks and all translations are statically bundled inside Vite's client bundle (`client/src/lib/hazardPlaybooks.ts` and `client/src/contexts/uiTranslations.ts`).
- **Automated unit verification (`hazardPlaybooks.test.ts`):** Stubbing global `fetch` to throw on any network call confirms all lookup functions and SSR renders succeed with `0` network invocations.
- **Browser offline verification (`run_p03_browser_check.mjs`):** After loading the production build in Chromium, `desktopCtx.setOffline(true)` was enabled while navigating back to the grid, opening `cyclones`, switching through `During` / `After`, and switching languages (`हिन्दी`, `తెలుగు`). Recorded `/api/` and `/trpc` requests while offline: **`0`**.
- **Scope boundary preserved:** Offline playbook access does not claim full-app offline capabilities (live alerts, live weather, and map tile downloads still depend on connectivity until P1 Offline Safety Packs).

---

## 5. Tests and Build Verification

Executed after all final code edits:

1. **TypeScript Check (`.\node_modules\.bin\tsc.cmd --noEmit`):**
   - **Passed (`0` errors).**
2. **Offline & Hybrid Vitest Suite (`npx vitest run --exclude server/diva/spatialMapAccuracy.test.ts --exclude server/diva/decision/decisionValidation.test.ts --testTimeout=30000`):**
   - **Passed:** **`48` test files passed (`48/48`), `335` tests passed (`335/335`)**, including all `5` new tests in [`hazardPlaybooks.test.ts`](client/src/lib/hazardPlaybooks.test.ts), `4/4` in `citizenSummary.test.ts`, `3/3` in `languageSwitching.test.ts`, `4/4` in `homeUi.test.ts`, and `5/5` in `standaloneFallback.test.ts`.
   - **Documented exclusions:** `server/diva/spatialMapAccuracy.test.ts` and `server/diva/decision/decisionValidation.test.ts` were excluded because they execute live HTTP road-routing calls against the external public OSRM API, making them network-dependent and unsuitable for deterministic offline suite gating.
3. **Production Build (`npm run build`):**
   - **Passed:** `vite build` transformed `2,638` modules in `11.86s` and `esbuild` bundled `dist\index.js` (`1.4 MB`) in `69ms`.
4. **Live Browser End-to-End Check (`run_p03_browser_check.mjs` against `node dist/index.js` on temporary port `3099`):**
   - Navigated all `6` hazards × `3` stages (`before`, `during`, `after`) and `"Back to all disasters"` cleanly in Desktop Chromium.
   - Verified Hindi and Telugu switching on both desktop (`1440×900`) and mobile (`390×844`) viewports with `0` horizontal overflow (`scrollWidth <= innerWidth` = `true`) and `0` page errors.
   - Verified `0` `/api/` or `/trpc` requests while offline (`setOffline(true)`).

---

## 6. Desktop & Mobile Visual Inspection

Screenshots were generated against the production Express server and visually inspected (`C:\Users\SHANMUKHESWAR\.gemini\antigravity\brain\a7d1e071-676d-4a3e-991e-a5d16a6cf15c\scratch\p03_screenshots\` — kept outside the Git repository):
- `p03_desktop_playbooks_grid.png` — Desktop `What Should I Do?` 6-hazard selector grid with area relevance highlight (`Earthquakes`), bundled-offline badge, and general-guidance disclaimer.
- `p03_desktop_playbooks_hindi.png` — Complete Hindi localization including left sidebar subtitles and all 6 hazard cards.
- `p03_desktop_floods_during.png` — `Floods` playbook (`During` active stage) showing numbered actions, red critical warnings (`Never walk, wade, swim, or drive...`), vulnerable-care card, and `Back to all disasters` button.
- `p03_mobile_playbooks_grid.png` — Mobile (`390×844`) responsive card layout above the 5-tab citizen mobile bottom dock with `0` horizontal overflow.
- `p03_mobile_landslides_telugu.png` — Mobile (`390×844`) `Landslides` (`కొండచరియలు విరిగిపడటం`) `During` (`సమయంలో`) stage in Telugu rendering cleanly with legible buttons and cards.

---

## 7. Remaining Limitations
1. The context-matching chip (`Related to your selected area`) derives from currently loaded assessment data; when offline without a fresh area fetch, it only matches whatever area context was previously cached.
2. Dynamic location-name badges (e.g., `"Assam"`) rely on `summary.location.name`; some place names returned by geocoders remain in Latin script when switching to Hindi or Telugu.
3. `"Prepare My Family"` (`P0.4`) and downloadable IndexedDB `"Offline Pack"` bundles (`P1`) remain honest foundation previews until their respective phases are implemented.

---

## 8. Recommended Next Implementation Phase
- **P0.4 — Household & Family Readiness (`Prepare My Family`):** Replace the `"prepare-family"` foundation preview with offline-persisted (`localStorage` / IndexedDB) interactive Go-Bag, Important Documents, Family Meeting Point, and Children/Elderly/Special Care checklists in English, Hindi, and Telugu, before implementing **P1 Downloadable Offline Safety Packs**.
