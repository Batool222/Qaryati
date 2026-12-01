
import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import {
  facilityService,
  FacilityChanges
} from "../services/facility.service";

const validId = (value: unknown): number | null => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const validText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

// GET all facilities for a village
export const getFacilitiesByVillage = async (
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

    const facilities = await facilityService.getByVillage(villageId);

    res.status(200).json({
      success: true,
      count: facilities.length,
      data: facilities
    });
  } catch (error) {
    console.error("Get facilities error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch facilities"
    });
  }
};

// GET facility by ID
export const getFacilityById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid facility ID"
      });
      return;
    }

    const facility = await facilityService.getById(id);

    if (!facility) {
      res.status(404).json({
        success: false,
        message: "Facility not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: facility
    });
  } catch (error) {
    console.error("Get facility error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch facility"
    });
  }
};

// POST create facility
export const createFacility = async (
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
    const { name, type, description } = req.body ?? {};

    if (
      !villageId ||
      !validText(name) ||
      !validText(type) ||
      (description !== undefined &&
        (typeof description !== "string" && description !== null))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid facility data"
      });
      return;
    }

    const facility = await facilityService.create(
      villageId,
      name.trim(),
      type.trim(),
      req.user.id,
      description === null ? undefined : description
    );

    res.status(201).json({
      success: true,
      message: "Facility created successfully",
      data: facility
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "VILLAGE_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Village not found"
      });
      return;
    }

    console.error("Create facility error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create facility"
    });
  }
};

// PATCH update facility
export const updateFacility = async (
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
    const { name, type, description } = req.body ?? {};

    if (
      !id ||
      (name === undefined &&
        type === undefined &&
        description === undefined) ||
      (name !== undefined && !validText(name)) ||
      (type !== undefined && !validText(type)) ||
      (description !== undefined &&
        description !== null &&
        typeof description !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid facility data"
      });
      return;
    }

    const changes: FacilityChanges = {
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(type !== undefined ? { type: type.trim() } : {}),
      ...(description !== undefined ? { description } : {})
    };

    const facility = await facilityService.update(
      id,
      changes,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Facility updated successfully",
      data: facility
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "FACILITY_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Facility not found"
      });
      return;
    }

    console.error("Update facility error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update facility"
    });
  }
};

// DELETE facility
export const deleteFacility = async (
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
        message: "Invalid facility ID"
      });
      return;
    }

    await facilityService.delete(id, req.user.id);

    res.status(200).json({
      success: true,
      message: "Facility deleted successfully"
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "FACILITY_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Facility not found"
      });
      return;
    }

    console.error("Delete facility error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete facility"
    });
  }
};
