import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LanguageProvider, type Language } from "@/contexts/LanguageContext";
import { CitizenPlaybooks } from "@/components/diva/citizen/CitizenPlaybooks";
import type { CitizenSafetySummary } from "@/lib/citizenSummary";
import {
  getAllHazardPlaybooks,
  getHazardPlaybook,
  getPlaybookStage,
  matchSummaryHazardsToPlaybooks,
  PLAYBOOK_HAZARD_IDS,
  PLAYBOOK_STAGE_IDS,
  resolveLocalizedText,
} from "./hazardPlaybooks";

const DEVANAGARI_RE = /[\u0900-\u097F]/;
const TELUGU_RE = /[\u0C00-\u0C7F]/;

function makeMockSummary(): CitizenSafetySummary {
  return {
    location: {
      name: "Dibrugarh",
      regionLabel: "Dibrugarh, Assam",
      scopeType: "DISTRICT",
      scopeBadge: "District-level screening",
      scopeDisclosure: "District-level overview.",
      latitude: 27.4728,
      longitude: 94.912,
    },
    safetyStatus: {
      tier: "RED",
      tone: "alert",
      headline: "High assessed local risk",
      explanation: "Flood and seismic baseline drivers noted.",
      uncertaintyNote: "Capacity unverified.",
      authorityDisclaimer: "Guidance only.",
    },
    localHazards: [
      {
        id: "haz-flood",
        hazardType: "FLOOD",
        title: "Flood & Rising Water",
        plainDescription: "Seasonal flood corridor.",
        evidenceNatureLabel: "Historical record",
        isHistoricalOrStatic: true,
      },
      {
        id: "haz-seismic",
        hazardType: "SEISMIC",
        title: "Earthquake Zone Context",
        plainDescription: "Zone V static seismic zone.",
        evidenceNatureLabel: "Static baseline",
        isHistoricalOrStatic: true,
      },
    ],
    weather: {
      available: true,
      temperatureC: 29,
      precipitationMm: 6,
      description: "Rain",
      summaryText: "29°C · Rain",
      modelledDisclaimer: "Modelled forecast.",
      officialWarningHeadline: null,
    },
    shelters: {
      overallStatus: "CONDITIONAL_ONLY",
      headline: "Potential shelter option",
      primaryRecommendation: null,
      routeLabel: "Verified road route",
      routeDetail: "14.2 km",
      capacityDisclosure: "Capacity unverified",
      contactDisclosure: "Contact unavailable",
      hospitalsNote: null,
      candidates: [],
      hospitals: [],
    },
    freshness: {
      isOnline: false,
      dataStatus: "SAVED_OFFLINE_SNAPSHOT",
      dataStatusLabel: "Saved offline snapshot",
      weatherStatus: "SAVED_OFFLINE_SNAPSHOT",
      isViewingSavedPack: true,
      packDownloadedAt: null,
      cachedTileCount: 0,
      lastUpdatedAt: null,
      lastUpdatedLabel: "Saved snapshot",
      connectionLabel: "Offline · Saved on device",
      offlineLimitationNote: "Cannot fetch new alerts offline.",
    },
    nextSteps: ["Follow local officials."],
    helplines: [{ number: "112", label: "National Emergency", detail: "Rescue" }],
  };
}

describe("hazardPlaybooks (ResQ P0.3 Multi-Hazard Safety Playbooks)", () => {
  it("provides all 6 hazards with Before, During, and After stages in English, Hindi, and Telugu", () => {
    expect(PLAYBOOK_HAZARD_IDS).toEqual([
      "floods",
      "cyclones",
      "landslides",
      "earthquakes",
      "extreme-heat",
      "lightning",
    ]);
    expect(PLAYBOOK_STAGE_IDS).toEqual(["before", "during", "after"]);

    for (const lang of ["en", "hi", "te"] as Language[]) {
      const list = getAllHazardPlaybooks(lang);
      expect(list).toHaveLength(6);

      for (const summary of list) {
        const playbook = getHazardPlaybook(summary.id, lang);
        expect(playbook).not.toBeNull();
        expect(playbook?.title.length).toBeGreaterThan(2);
        expect(playbook?.shortSubtitle.length).toBeGreaterThan(10);

        if (lang === "hi") expect(playbook?.title).toMatch(DEVANAGARI_RE);
        if (lang === "te") expect(playbook?.title).toMatch(TELUGU_RE);

        for (const stageId of PLAYBOOK_STAGE_IDS) {
          const stage = getPlaybookStage(playbook, stageId);
          expect(stage).not.toBeNull();
          expect(stage?.summary.length).toBeGreaterThan(15);
          expect(stage?.actions.length).toBeGreaterThanOrEqual(3);
          expect(stage?.avoidWarnings.length).toBeGreaterThanOrEqual(1);
          expect(stage?.vulnerableCare.length).toBeGreaterThan(20);

          if (lang === "hi") {
            expect(stage?.summary).toMatch(DEVANAGARI_RE);
            expect(stage?.vulnerableCare).toMatch(DEVANAGARI_RE);
          }
          if (lang === "te") {
            expect(stage?.summary).toMatch(TELUGU_RE);
            expect(stage?.vulnerableCare).toMatch(TELUGU_RE);
          }
        }
      }
    }
  });

  it("enforces core life-safety rules across flood, landslide, earthquake, and heat playbooks", () => {
    const floods = getHazardPlaybook("floods", "en")!;
    expect(floods.stages.during.avoidWarnings.join(" ")).toMatch(/never walk, wade, swim, or drive/i);
    expect(floods.stages.after.avoidWarnings.join(" ")).toMatch(/do not re-enter/i);

    const landslides = getHazardPlaybook("landslides", "en")!;
    expect(landslides.stages.during.avoidWarnings.join(" ")).toMatch(/never walk or drive across an active landslide/i);
    expect(landslides.stages.after.avoidWarnings.join(" ")).toMatch(/never re-enter/i);

    const earthquakes = getHazardPlaybook("earthquakes", "en")!;
    expect(earthquakes.stages.during.actions[0].title).toMatch(/Drop, Cover, and Hold On/i);
    expect(earthquakes.stages.during.avoidWarnings.join(" ")).toMatch(/elevators/i);

    const lightning = getHazardPlaybook("lightning", "en")!;
    expect(lightning.stages.after.actions[1].description).toMatch(/holds no electrical charge/i);
  });

  it("handles missing or invalid hazard and stage IDs gracefully without throwing", () => {
    expect(getHazardPlaybook("not-a-hazard", "en")).toBeNull();
    expect(getHazardPlaybook("", "hi")).toBeNull();
    expect(getHazardPlaybook(null, "te")).toBeNull();
    expect(getHazardPlaybook(undefined, "en")).toBeNull();

    const floods = getHazardPlaybook("floods", "en");
    const fallbackStage = getPlaybookStage(floods, "invalid-stage");
    expect(fallbackStage?.stage).toBe("before");
    expect(getPlaybookStage(null, "before")).toBeNull();

    expect(resolveLocalizedText(null, "en")).toContain("unavailable");
    expect(resolveLocalizedText(undefined, "hi")).toMatch(DEVANAGARI_RE);
    expect(resolveLocalizedText({ en: "", hi: "", te: "" }, "te")).toMatch(TELUGU_RE);
  });

  it("matches location summary hazards cleanly and stays functional with network fetch disabled", () => {
    const fetchSpy = vi.fn(() => {
      throw new Error("Offline: live network request attempted");
    });
    vi.stubGlobal("fetch", fetchSpy);

    try {
      const summary = makeMockSummary();
      const matched = matchSummaryHazardsToPlaybooks(summary);
      expect(matched).toEqual(["floods", "earthquakes"]);
      expect(matchSummaryHazardsToPlaybooks(null)).toEqual([]);

      // Render all 6 playbooks + stages in EN/HI/TE completely offline
      for (const lang of ["en", "hi", "te"] as Language[]) {
        const gridHtml = renderToStaticMarkup(
          createElement(LanguageProvider, {
            initialLanguage: lang,
            children: createElement(CitizenPlaybooks, {
              summary,
              onNavigateTab: () => {},
            }),
          })
        );
        expect(gridHtml).toContain("Dibrugarh");
        expect(gridHtml).toContain("112");

        if (lang === "hi") {
          expect(gridHtml).toContain("आपदा सुरक्षा कार्य-पुस्तिकाएँ");
          expect(gridHtml).toContain("बाढ़");
          expect(gridHtml).toContain("भूकंप");
          expect(gridHtml).toContain("आकाशीय बिजली");
        }
        if (lang === "te") {
          expect(gridHtml).toContain("విపత్తు భద్రతా మార్గదర్శకాలు");
          expect(gridHtml).toContain("వరదలు");
          expect(gridHtml).toContain("భూకంపాలు");
          expect(gridHtml).toContain("పిడుగులు");
        }
      }

      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("renders playbook stages (before/during/after) and handles invalid initialHazardId cleanly in SSR", () => {
    for (const hazardId of PLAYBOOK_HAZARD_IDS) {
      for (const stageId of PLAYBOOK_STAGE_IDS) {
        const html = renderToStaticMarkup(
          createElement(LanguageProvider, {
            initialLanguage: "te",
            children: createElement(CitizenPlaybooks, {
              summary: makeMockSummary(),
              onNavigateTab: () => {},
              initialHazardId: hazardId,
              initialStage: stageId,
            }),
          })
        );
        expect(html).toContain("అన్ని విపత్తులకు తిరిగి వెళ్ళండి");
        expect(html).toContain("పిల్లలు, వృద్ధులు &amp; వైద్య అవసరాల రక్షణ");
        expect(html).toContain("112");
      }
    }

    const invalidHtml = renderToStaticMarkup(
      createElement(LanguageProvider, {
        initialLanguage: "hi",
        children: createElement(CitizenPlaybooks, {
          summary: makeMockSummary(),
          onNavigateTab: () => {},
          initialHazardId: "non-existent-hazard",
        }),
      })
    );
    expect(invalidHtml).toContain("चयनित सुरक्षा गाइड नहीं मिली");
    expect(invalidHtml).toContain("बाढ़");
  });
});
