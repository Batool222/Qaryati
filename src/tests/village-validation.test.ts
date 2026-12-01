import { describe, it, expect } from "vitest";
import { parseVillageChanges } from "../validation/village.validation";

describe("Village PATCH validation", () => {
  it("accepts several fields and trims strings", () => {
    expect(parseVillageChanges({ nameArabic: "  بيتا  ", latitude: 32.1, longitude: 35.2, areaKm2: 4.5 }))
      .toEqual({ success: true, data: { nameArabic: "بيتا", latitude: 32.1, longitude: 35.2, areaKm2: 4.5 } });
  });
  it("accepts null for nullable fields", () => {
    expect(parseVillageChanges({ nameEnglish: null, municipality: null })).toEqual({ success: true, data: { nameEnglish: null, municipality: null } });
  });
  it("rejects verification changes through normal edit route", () => {
    expect(parseVillageChanges({ verificationStatus: "VERIFIED" }).success).toBe(false);
  });
  it("rejects arbitrary fields / mass assignment", () => {
    expect(parseVillageChanges({ role: "ADMIN" }).success).toBe(false);
  });
  it("rejects empty updates", () => {
    expect(parseVillageChanges({}).success).toBe(false);
  });
  it("rejects latitude outside the globe", () => {
    expect(parseVillageChanges({ latitude: 91 }).success).toBe(false);
  });
  it("rejects longitude outside the globe", () => {
    expect(parseVillageChanges({ longitude: -181 }).success).toBe(false);
  });
  it("rejects negative area and non-finite numbers", () => {
    expect(parseVillageChanges({ areaKm2: -1 }).success).toBe(false);
    expect(parseVillageChanges({ elevationMeters: Infinity }).success).toBe(false);
  });
  it("rejects blank required values", () => {
    expect(parseVillageChanges({ governorate: " " }).success).toBe(false);
    expect(parseVillageChanges({ nameArabic: null }).success).toBe(false);
  });
  it("rejects nonobjects and arrays", () => {
    expect(parseVillageChanges(null).success).toBe(false);
    expect(parseVillageChanges([]).success).toBe(false);
  });
});
