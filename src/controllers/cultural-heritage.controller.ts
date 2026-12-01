import { Request, Response } from "express";
import { culturalHeritageService, CulturalHeritageChanges } from "../services/cultural-heritage.service";

type AuthenticatedRequest = Request & { user: { id: number } };
const categories = new Set([
  "TRADITIONAL_FOOD", "TRADITIONAL_CRAFT", "CUSTOM", "FOLKLORE", "CULTURAL_EVENT"
]);

function parseId(value: unknown): number | null {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

function fail(res: Response, error: unknown) {
  const code = error instanceof Error ? error.message : "";
  if (["VILLAGE_NOT_FOUND", "SOURCE_NOT_FOUND", "HERITAGE_NOT_FOUND"].includes(code)) {
    res.status(404).json({ success: false, message: code });
    return;
  }
  console.error("Cultural Heritage error:", error);
  res.status(500).json({ success: false, message: "Internal server error" });
}

function validText(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= 250;
}

export const getCulturalHeritage = async (req: Request, res: Response) => {
  const villageId = parseId(req.params.villageId);
  if (!villageId) { res.status(400).json({ success: false, message: "Invalid village ID" }); return; }
  try {
    const data = await culturalHeritageService.getByVillage(villageId);
    res.status(200).json({ success: true, count: data.length, data });
  } catch (error) { fail(res, error); }
};

export const getCulturalHeritageById = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ success: false, message: "Invalid heritage ID" }); return; }
  try {
    const data = await culturalHeritageService.getById(id);
    if (!data) { res.status(404).json({ success: false, message: "Heritage not found" }); return; }
    res.status(200).json({ success: true, data });
  } catch (error) { fail(res, error); }
};

export const createCulturalHeritage = async (req: Request, res: Response) => {
  const villageId = parseId(req.params.villageId);
  const { name, category, description, sourceId } = req.body ?? {};
  if (!villageId || !validText(name) || !categories.has(category) ||
    (description !== undefined && (typeof description !== "string" || description.length > 5000)) ||
    (sourceId !== undefined && (!Number.isSafeInteger(sourceId) || sourceId < 1))) {
    res.status(400).json({ success: false, message: "Invalid village ID, name, category, description or sourceId" });
    return;
  }
  try {
    const data = await culturalHeritageService.create(
      villageId, name.trim(), category, (req as AuthenticatedRequest).user.id,
      description, sourceId
    );
    res.status(201).json({ success: true, message: "Cultural heritage created successfully", data });
  } catch (error) { fail(res, error); }
};

export const updateCulturalHeritage = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  const body = req.body ?? {};
  const allowed = ["name", "category", "description", "sourceId"];
  const keys = Object.keys(body);
  if (!id || keys.length === 0 || keys.some((key) => !allowed.includes(key)) ||
    (body.name !== undefined && !validText(body.name)) ||
    (body.category !== undefined && !categories.has(body.category)) ||
    (body.description !== undefined && body.description !== null && (typeof body.description !== "string" || body.description.length > 5000)) ||
    (body.sourceId !== undefined && body.sourceId !== null && (!Number.isSafeInteger(body.sourceId) || body.sourceId < 1))) {
    res.status(400).json({ success: false, message: "Invalid heritage update payload" });
    return;
  }
  const changes: CulturalHeritageChanges = {};
  if (body.name !== undefined) changes.name = body.name.trim();
  if (body.category !== undefined) changes.category = body.category;
  if (body.description !== undefined) changes.description = body.description;
  if (body.sourceId !== undefined) changes.sourceId = body.sourceId;
  try {
    const data = await culturalHeritageService.update(id, changes, (req as AuthenticatedRequest).user.id);
    res.status(200).json({ success: true, message: "Cultural heritage updated successfully", data });
  } catch (error) { fail(res, error); }
};

export const deleteCulturalHeritage = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ success: false, message: "Invalid heritage ID" }); return; }
  try {
    await culturalHeritageService.delete(id, (req as AuthenticatedRequest).user.id);
    res.status(200).json({ success: true, message: "Cultural heritage deleted successfully" });
  } catch (error) { fail(res, error); }
};
