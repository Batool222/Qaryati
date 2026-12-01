/** Allowed fields for ordinary village edits. Verification is deliberately separate. */
export type VillageChanges = {
  nameArabic?: string;
  governorate?: string;
  nameEnglish?: string | null;
  nameOrigin?: string | null;
  municipality?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  locationDetails?: string | null;
  areaKm2?: number | null;
  elevationMeters?: number | null;
  historicalOverview?: string | null;
};

type FieldRule = { kind: "text" | "number"; nullable: boolean; min?: number; max?: number; limit?: number };
const rules: Record<keyof VillageChanges, FieldRule> = {
  nameArabic: { kind: "text", nullable: false, limit: 200 },
  governorate: { kind: "text", nullable: false, limit: 200 },
  nameEnglish: { kind: "text", nullable: true, limit: 200 },
  nameOrigin: { kind: "text", nullable: true, limit: 2000 },
  municipality: { kind: "text", nullable: true, limit: 200 },
  latitude: { kind: "number", nullable: true, min: -90, max: 90 },
  longitude: { kind: "number", nullable: true, min: -180, max: 180 },
  locationDetails: { kind: "text", nullable: true, limit: 2000 },
  areaKm2: { kind: "number", nullable: true, min: 0 },
  elevationMeters: { kind: "number", nullable: true },
  historicalOverview: { kind: "text", nullable: true, limit: 10000 }
};

export function parseVillageChanges(value: unknown):
  | { success: true; data: VillageChanges }
  | { success: false; message: string } {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return { success: false, message: "Expected a JSON object" };
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length === 0) return { success: false, message: "At least one field is required" };
  const result: Record<string, string | number | null> = {};
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(rules, key)) {
      return { success: false, message: `Field '${key}' is not editable here` };
    }
    const rule = rules[key as keyof VillageChanges];
    const entry = record[key];
    if (entry === null) {
      if (!rule.nullable) return { success: false, message: `${key} cannot be null` };
      result[key] = null;
    } else if (rule.kind === "text") {
      if (typeof entry !== "string") return { success: false, message: `${key} must be a string` };
      const clean = entry.trim();
      if (!clean) return { success: false, message: `${key} cannot be blank` };
      if (clean.length > (rule.limit ?? 1000)) return { success: false, message: `${key} is too long` };
      result[key] = clean;
    } else {
      if (typeof entry !== "number" || !Number.isFinite(entry)) {
        return { success: false, message: `${key} must be a finite number` };
      }
      if ((rule.min !== undefined && entry < rule.min) || (rule.max !== undefined && entry > rule.max)) {
        return { success: false, message: `${key} is outside its allowed range` };
      }
      result[key] = entry;
    }
  }
  return { success: true, data: result as VillageChanges };
}
