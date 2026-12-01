
import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { landmarkService } from "../services/landmark.service";

const validId = (value: unknown): number | null => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

// GET all landmarks for a village
export const getLandmarksByVillage = async (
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

    const landmarks = await landmarkService.getByVillage(villageId);

    res.status(200).json({
      success: true,
      count: landmarks.length,
      data: landmarks
    });
  } catch (error) {
    console.error("Get landmarks error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch landmarks"
    });
  }
};

// GET landmark by ID
export const getLandmarkById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid landmark ID"
      });
      return;
    }

    const landmark = await landmarkService.getById(id);

    if (!landmark) {
      res.status(404).json({
        success: false,
        message: "Landmark not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: landmark
    });
  } catch (error) {
    console.error("Get landmark error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch landmark"
    });
  }
};

// POST create landmark
export const createLandmark = async (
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
    const {
      name,
      type,
      description,
      latitude,
      longitude,
      sourceId
    } = req.body ?? {};

    if (
      !villageId ||
      typeof name !== "string" ||
      !name.trim() ||
      typeof type !== "string" ||
      !type.trim() ||
      (description !== undefined &&
        typeof description !== "string") ||
      (latitude !== undefined &&
        (typeof latitude !== "number" ||
          !Number.isFinite(latitude) ||
          latitude < -90 ||
          latitude > 90)) ||
      (longitude !== undefined &&
        (typeof longitude !== "number" ||
          !Number.isFinite(longitude) ||
          longitude < -180 ||
          longitude > 180)) ||
      (sourceId !== undefined && !validId(sourceId))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid landmark data"
      });
      return;
    }

    const landmark = await landmarkService.create(
      villageId,
      name.trim(),
      type.trim(),
      req.user.id,
      description,
      latitude,
      longitude,
      sourceId === undefined ? undefined : Number(sourceId)
    );

    res.status(201).json({
      success: true,
      message: "Landmark created successfully",
      data: landmark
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

    console.error("Create landmark error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create landmark"
    });
  }
};

// PATCH update landmark
export const updateLandmark = async (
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
      typeof name !== "string" ||
      !name.trim() ||
      typeof type !== "string" ||
      !type.trim() ||
      (description !== undefined &&
        typeof description !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid landmark data"
      });
      return;
    }

    const landmark = await landmarkService.update(
      id,
      name.trim(),
      type.trim(),
      req.user.id,
      description
    );

    res.status(200).json({
      success: true,
      message: "Landmark updated successfully",
      data: landmark
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "LANDMARK_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Landmark not found"
      });
      return;
    }

    console.error("Update landmark error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update landmark"
    });
  }
};

// DELETE landmark
export const deleteLandmark = async (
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
        message: "Invalid landmark ID"
      });
      return;
    }

    await landmarkService.delete(id, req.user.id);

    res.status(200).json({
      success: true,
      message: "Landmark deleted successfully"
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "LANDMARK_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Landmark not found"
      });
      return;
    }

    console.error("Delete landmark error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete landmark"
    });
  }
};
