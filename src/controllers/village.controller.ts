
import { Request, Response } from "express";
import { villageService } from "../services/village.service";
//import { auditService } from "../services/audit.service";
import { AuthRequest } from "../middleware/auth.middleware";
import { parseVillageChanges } from "../validation/village.validation";

// GET ALL Villages + Search + Filter + Sort + Pagination
export const getAllVillages = async (
  req: Request,
  res: Response
) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search
        : undefined;

    const governorate =
      typeof req.query.governorate === "string"
        ? req.query.governorate
        : undefined;

    const sortBy =
      req.query.sortBy === "nameArabic"
        ? "nameArabic" as const
        : "id" as const;

    const order =
      req.query.order === "desc"
        ? "desc" as const
        : "asc" as const;

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid pagination parameters"
      });
      return;
    }

    const result = await villageService.getAll({
      search,
      governorate,
      sortBy,
      order,
      page,
      limit
    });

    res.status(200).json({
      success: true,
      count: result.data.length,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      data: result.data
    });
  } catch (error) {
    console.error("Get villages error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch villages"
    });
  }
};

// GET Village By ID
export const getVillageById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid village ID"
      });
      return;
    }

    const village = await villageService.getById(id);

    if (!village) {
      res.status(404).json({
        success: false,
        message: "Village not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: village
    });
  } catch (error) {
    console.error("Get village error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch village"
    });
  }
};

// POST Create Village + Audit Log
export const createVillage = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const {
      nameArabic,
      governorate,
      nameEnglish
    } = req.body ?? {};

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required"
      });
      return;
    }

    if (
      typeof nameArabic !== "string" ||
      !nameArabic.trim() ||
      typeof governorate !== "string" ||
      !governorate.trim() ||
      (nameEnglish !== undefined &&
        typeof nameEnglish !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Valid village data is required"
      });
      return;
    }

  
const village = await villageService.create(
  nameArabic.trim(),
  governorate.trim(),
  nameEnglish?.trim(),
  req.user.id
);


    // Record the change in AuditLog
   // await auditService.log({
    //  userId: req.user.id,
    //  villageId: village.id,
     // action: "CREATE",
     // entityType: "Village",
     // entityId: village.id,
     // newValue: village
    //});

    res.status(201).json({
      success: true,
      message: "Village created successfully",
      data: village
    });
  } catch (error) {
    console.error("Create village error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to complete village creation"
    });
  }
};

// PATCH village fields; verificationStatus is NOT editable through this route.
export const updateVillage = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Authentication required" });
      return;
    }
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      res.status(400).json({ success: false, message: "Invalid village ID" });
      return;
    }
    const parsed = parseVillageChanges(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: parsed.message });
      return;
    }
    const village = await villageService.update(id, parsed.data, req.user.id);
    res.status(200).json({
      success: true,
      message: "Village updated successfully",
      data: village
    });
  } catch (error) {
    if (error instanceof Error && error.message === "VILLAGE_NOT_FOUND") {
      res.status(404).json({ success: false, message: "Village not found" });
      return;
    }
    console.error("Update village error:", error);
    res.status(500).json({ success: false, message: "Failed to update village" });
  }
};

// DELETE Village
export const deleteVillage = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required"
      });
      return;
    }

    if (!Number.isSafeInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid village ID"
      });
      return;
    }

    const existing = await villageService.getById(id);

    if (!existing) {
      res.status(404).json({
        success: false,
        message: "Village not found"
      });
      return;
    }


await villageService.delete(id, req.user.id);

    res.status(200).json({
      success: true,
      message: "Village deleted successfully"
    });
  } catch (error) {
    console.error("Delete village error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete village"
    });
  }
};
