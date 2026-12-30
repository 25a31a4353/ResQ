import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LanguageProvider, type Language } from "@/contexts/LanguageContext";
import { CitizenFamilyPreparedness } from "@/components/diva/citizen/CitizenFamilyPreparedness";
import {
  computePreparednessProgress,
  createDefaultFamilyPreparednessState,
  DOCUMENT_CHECKLIST_ITEMS,
  FAMILY_PREPAREDNESS_STORAGE_KEY,
  GO_BAG_GROUPS,
  GO_BAG_ITEMS,
  loadFamilyPreparednessState,
  resetFamilyPreparednessState,
  resolvePrepText,
  sanitizeFamilyPreparednessState,
  saveFamilyPreparednessState,
  SPECIAL_CARE_CATEGORIES,
} from "./familyPreparedness";

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  clear() {
    this.map.clear();
  }
}

const DEVANAGARI_RE = /[\u0900-\u097F]/;
const TELUGU_RE = /[\u0C00-\u0C7F]/;

describe("familyPreparedness (ResQ P0.4 Prepare My Family)", () => {
  beforeEach(() => {
    const store = new MemoryStorage();
    (globalThis as any).window = { localStorage: store };
  });

  it("defines all 6 Go-Bag groups, 6 Important Documents, and 5 Special Care categories in EN, HI, and TE", () => {
    expect(GO_BAG_GROUPS).toHaveLength(6);
    expect(GO_BAG_ITEMS.length).toBeGreaterThanOrEqual(10);
    expect(DOCUMENT_CHECKLIST_ITEMS).toHaveLength(6);
    expect(SPECIAL_CARE_CATEGORIES).toHaveLength(5);

    for (const lang of ["en", "hi", "te"] as Language[]) {
      for (const item of GO_BAG_ITEMS) {
        const title = resolvePrepText(item.title, lang);
        const desc = resolvePrepText(item.description, lang);
        expect(title.length).toBeGreaterThan(4);
        expect(desc.length).toBeGreaterThan(10);
        if (lang === "hi") expect(title).toMatch(DEVANAGARI_RE);
        if (lang === "te") expect(title).toMatch(TELUGU_RE);
      }
      for (const doc of DOCUMENT_CHECKLIST_ITEMS) {
        const title = resolvePrepText(doc.title, lang);
        if (lang === "hi") expect(title).toMatch(DEVANAGARI_RE);
        if (lang === "te") expect(title).toMatch(TELUGU_RE);
      }
      for (const cat of SPECIAL_CARE_CATEGORIES) {
        const title = resolvePrepText(cat.title, lang);
        if (lang === "hi") expect(title).toMatch(DEVANAGARI_RE);
        if (lang === "te") expect(title).toMatch(TELUGU_RE);
      }
    }
  });

  it("calculates checklist completion, module status, overall percentage, and next recommendation accurately", () => {
    const initial = createDefaultFamilyPreparednessState();
    const initProg = computePreparednessProgress(initial);

    expect(initProg.overallPercent).toBe(0);
    expect(initProg.modules["go-bag"].completed).toBe(0);
    expect(initProg.modules["go-bag"].total).toBe(GO_BAG_ITEMS.length);
    expect(initProg.modules.documents.completed).toBe(0);
    expect(initProg.modules.documents.total).toBe(6);
    expect(initProg.modules["family-plan"].completed).toBe(0);
    expect(initProg.modules["special-care"].isOptionalAndEmpty).toBe(true);
    expect(initProg.nextRecommendation.en).toContain("Family Emergency Plan");

    const updated = {
      ...initial,
      goBagCheckedIds: ["bag-drinking-water", "bag-dry-food-ors", "bag-torch-whistle", "bag-regular-meds"],
      documentsCheckedIds: ["doc-identity"],
      familyPlan: {
        ...initial.familyPlan,
        primaryContact: "Ramesh — Neighbour",
        primaryMeetingPoint: "High School Gate",
      },
      specialCareCategories: ["elderly" as const],
      specialCareCheckedIds: ["sc-elder-escort"],
    };

    const nextProg = computePreparednessProgress(updated);
    expect(nextProg.modules["go-bag"].completed).toBe(4);
    expect(nextProg.modules.documents.completed).toBe(1);
    expect(nextProg.modules["family-plan"].completed).toBe(2);
    expect(nextProg.modules["special-care"].isOptionalAndEmpty).toBe(false);
    expect(nextProg.modules["special-care"].total).toBe(2);
    expect(nextProg.modules["special-care"].completed).toBe(1);
    expect(nextProg.overallPercent).toBeGreaterThan(20);
    expect(nextProg.nextRecommendation.en).toContain("Important Documents");
  });

  it("persists checklists, family plan, special care, and notes locally across reloads and offline state with zero API calls", () => {
    const fetchSpy = vi.fn(() => {
      throw new Error("Offline: unexpected network call");
    });
    vi.stubGlobal("fetch", fetchSpy);

    try {
      const draft = createDefaultFamilyPreparednessState();
      draft.goBagCheckedIds = ["bag-drinking-water", "bag-torch-whistle"];
      draft.goBagNotes = { "bag-drinking-water": "15L sealed cans near hallway" };
      draft.documentsCheckedIds = ["doc-identity", "doc-prescriptions"];
      draft.specialCareCategories = ["infants-children", "medical-devices"];
      draft.specialCareCheckedIds = ["sc-child-food", "sc-dev-power"];
      draft.familyPlan = {
        primaryContact: "Lakshmi Devi",
        secondaryContact: "Suresh Rao",
        outOfAreaContact: "Kiran (Hyderabad)",
        primaryMeetingPoint: "ZPHS School Gate",
        alternativeMeetingPoint: "Community Hall Highway",
        communicationNotes: "Send SMS if voice calls jam",
      };

      const saved = saveFamilyPreparednessState(draft);
      expect(saved.updatedAt).not.toBeNull();

      // Simulate full browser reload reading strictly from localStorage offline
      const reloaded = loadFamilyPreparednessState();
      expect(reloaded.goBagCheckedIds).toEqual(["bag-drinking-water", "bag-torch-whistle"]);
      expect(reloaded.goBagNotes["bag-drinking-water"]).toBe("15L sealed cans near hallway");
      expect(reloaded.documentsCheckedIds).toEqual(["doc-identity", "doc-prescriptions"]);
      expect(reloaded.specialCareCategories).toEqual(["infants-children", "medical-devices"]);
      expect(reloaded.specialCareCheckedIds).toEqual(["sc-child-food", "sc-dev-power"]);
      expect(reloaded.familyPlan.primaryContact).toBe("Lakshmi Devi");
      expect(reloaded.familyPlan.outOfAreaContact).toBe("Kiran (Hyderabad)");
      expect(reloaded.familyPlan.communicationNotes).toBe("Send SMS if voice calls jam");

      // Privacy invariant: zero sensitive document-number / bank fields in stored payload
      const rawJson = (globalThis as any).window.localStorage.getItem(FAMILY_PREPAREDNESS_STORAGE_KEY);
      expect(rawJson).toBeTruthy();
      expect(rawJson.toLowerCase()).not.toContain("aadhaar");
      expect(rawJson.toLowerCase()).not.toContain("password");
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("handles malformed, corrupted, or outdated stored data safely without throwing", () => {
    (globalThis as any).window.localStorage.setItem(FAMILY_PREPAREDNESS_STORAGE_KEY, "{bad-json!!!");
    expect(loadFamilyPreparednessState().goBagCheckedIds).toEqual([]);

    (globalThis as any).window.localStorage.setItem(
      FAMILY_PREPAREDNESS_STORAGE_KEY,
      JSON.stringify({ version: 999, goBagCheckedIds: ["bag-drinking-water"] })
    );
    expect(loadFamilyPreparednessState().goBagCheckedIds).toEqual([]);

    const sanitized = sanitizeFamilyPreparednessState({
      version: 1,
      goBagCheckedIds: ["bag-drinking-water", "unknown-fake-id", 123],
      goBagNotes: { "bag-drinking-water": "OK\u0000note", invalid: "drop me" },
      specialCareCategories: ["elderly", "bogus-category"],
      familyPlan: { primaryContact: 42, primaryMeetingPoint: "High ground" },
    });
    expect(sanitized.goBagCheckedIds).toEqual(["bag-drinking-water"]);
    expect(sanitized.goBagNotes).toEqual({ "bag-drinking-water": "OKnote" });
    expect(sanitized.specialCareCategories).toEqual(["elderly"]);
    expect(sanitized.familyPlan.primaryContact).toBe("");
    expect(sanitized.familyPlan.primaryMeetingPoint).toBe("High ground");
  });

  it("supports per-module reset and full reset cleanly", () => {
    const base = saveFamilyPreparednessState({
      ...createDefaultFamilyPreparednessState(),
      goBagCheckedIds: ["bag-drinking-water"],
      documentsCheckedIds: ["doc-identity"],
      specialCareCategories: ["elderly"],
      specialCareCheckedIds: ["sc-elder-escort"],
      familyPlan: {
        ...createDefaultFamilyPreparednessState().familyPlan,
        primaryContact: "Asha",
      },
    });

    const afterBagReset = resetFamilyPreparednessState("go-bag", base);
    expect(afterBagReset.goBagCheckedIds).toEqual([]);
    expect(afterBagReset.documentsCheckedIds).toEqual(["doc-identity"]);
    expect(afterBagReset.familyPlan.primaryContact).toBe("Asha");

    const afterFullReset = resetFamilyPreparednessState("all", afterBagReset);
    expect(afterFullReset.documentsCheckedIds).toEqual([]);
    expect(afterFullReset.familyPlan.primaryContact).toBe("");
    expect(afterFullReset.specialCareCategories).toEqual([]);
    expect(loadFamilyPreparednessState().updatedAt).toBeNull();
  });

  it("renders all 4 modules cleanly across English, Hindi, and Telugu without losing persisted user entries", () => {
    saveFamilyPreparednessState({
      ...createDefaultFamilyPreparednessState(),
      goBagCheckedIds: ["bag-drinking-water"],
      specialCareCategories: ["elderly"],
      familyPlan: {
        ...createDefaultFamilyPreparednessState().familyPlan,
        primaryContact: "Meera +91-90000",
        primaryMeetingPoint: "School Ground",
      },
    });

    for (const lang of ["en", "hi", "te"] as Language[]) {
      for (const mod of ["go-bag", "documents", "family-plan", "special-care"] as const) {
        const html = renderToStaticMarkup(
          createElement(LanguageProvider, {
            initialLanguage: lang,
            children: createElement(CitizenFamilyPreparedness, {
              onNavigateTab: () => {},
              initialModule: mod,
            }),
          })
        );

        if (lang === "hi") {
          expect(html).toContain("परिवार की तैयारी");
          expect(html).toContain("आपातकालीन गो-बैग");
          expect(html).toContain("महत्वपूर्ण दस्तावेज़");
          expect(html).toContain("परिवार आपातकालीन योजना");
        }
        if (lang === "te") {
          expect(html).toContain("కుటుంబ సన్నద్ధత");
          expect(html).toContain("అత్యవసర గో-బ్యాగ్");
          expect(html).toContain("ముఖ్యమైన పత్రాలు");
          expect(html).toContain("కుటుంబ అత్యవసర ప్రణాళిక");
        }
        if (mod === "family-plan") {
          expect(html).toContain("Meera +91-90000");
          expect(html).toContain("School Ground");
        }
      }
    }

    // Stored data remains untouched after switching languages
    const stillSaved = loadFamilyPreparednessState();
    expect(stillSaved.goBagCheckedIds).toEqual(["bag-drinking-water"]);
    expect(stillSaved.familyPlan.primaryContact).toBe("Meera +91-90000");
  });
});
