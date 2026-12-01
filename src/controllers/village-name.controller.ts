
import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { villageNameService } from "../services/village-name.service";

const validId = (value: unknown): number | null => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

export const getVillageNames = async (
  req: Request,
  res: Response
) => {
  try {
    const villageId = validId(req.params.villageId);

    if (!villageId) {
      res.status(400).json({
        success: false,
        message: "Invalid village ID"
      });
      return;
    }

    const records = await villageNameService.getByVillage(villageId);

    res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    console.error("Get village names error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch village names"
    });
  }
};

export const getVillageNameById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid village name ID"
      });
      return;
    }

    const record = await villageNameService.getById(id);

    if (!record) {
      res.status(404).json({
        success: false,
        message: "Village name not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error("Get village name error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch village name"
    });
  }
};

export const createVillageName = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required"
      });
      return;
    }

    const villageId = validId(req.params.villageId);
    const { name, type, language, sourceId } = req.body ?? {};

    if (
      !villageId ||
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 200 ||
      typeof type !== "string" ||
      !type.trim() ||
      type.trim().length > 50 ||
      (language !== undefined &&
        (typeof language !== "string" ||
          !language.trim() ||
          language.length > 30)) ||
      (sourceId !== undefined && !validId(sourceId))
    ) {
      res.status(400).json({
        success: false,
        message: "Valid villageId, name, type, language and sourceId are required where applicable"
      });
      return;
    }

    const record = await villageNameService.create(
      villageId,
      name.trim(),
      type.trim(),
      req.user.id,
      language?.trim(),
      sourceId !== undefined ? Number(sourceId) : undefined
    );

    res.status(201).json({
      success: true,
      message: "Village name created successfully",
      data: record
    });
  } catch (error) {
    if (
      error instanceof Error &&
      ["VILLAGE_NOT_FOUND", "SOURCE_NOT_FOUND"]
        .includes(error.message)
    ) {
      res.status(404).json({
        success: false,
        message: error.message
      });
      return;
    }

    console.error("Create village name error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create village name"
    });
  }
};

export const updateVillageName = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required"
      });
      return;
    }

    const id = validId(req.params.id);
    const { name } = req.body ?? {};

    if (
      !id ||
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 200
    ) {
      res.status(400).json({
        success: false,
        message: "Valid ID and name are required"
      });
      return;
    }

    const record = await villageNameService.update(
      id,
      name.trim(),
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Village name updated successfully",
      data: record
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "VILLAGE_NAME_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Village name not found"
      });
      return;
    }

    console.error("Update village name error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update village name"
    });
  }
};

export const deleteVillageName = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required"
      });
      return;
    }

    const id = validId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid village name ID"
      });
      return;
    }

    await villageNameService.delete(id, req.user.id);

    res.status(200).json({
      success: true,
      message: "Village name deleted successfully"
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "VILLAGE_NAME_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Village name not found"
      });
      return;
    }

    console.error("Delete village name error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete village name"
    });
  }
};
