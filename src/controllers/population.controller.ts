
import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { populationService } from "../services/population.service";

const validId = (value: unknown): number | null => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

// GET population history for a village
export const getPopulationHistory = async (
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

    const records = await populationService.getByVillage(villageId);

    res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    console.error("Population history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch population history"
    });
  }
};

// POST create population record
export const createPopulation = async (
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
    const { year, population, sourceId, notes } = req.body ?? {};
    const currentYear = new Date().getFullYear();

    if (
      !villageId ||
      !Number.isInteger(year) ||
      year < 1800 ||
      year > currentYear ||
      !Number.isSafeInteger(population) ||
      population < 0 ||
      !validId(sourceId) ||
      (notes !== undefined && typeof notes !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid population data. Valid year, non-negative population and sourceId are required."
      });
      return;
    }

    const record = await populationService.create(
      villageId,
      year,
      population,
      Number(sourceId),
      req.user.id,
      notes
    );

    res.status(201).json({
      success: true,
      message: "Population record created successfully",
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

    console.error("Create population error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create population record"
    });
  }
};

// PATCH update population record
export const updatePopulation = async (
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
    const { population } = req.body ?? {};

    if (
      !id ||
      !Number.isSafeInteger(population) ||
      population < 0
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid population record ID or population"
      });
      return;
    }

    const record = await populationService.update(
      id,
      population,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Population record updated successfully",
      data: record
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "POPULATION_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Population record not found"
      });
      return;
    }

    console.error("Update population error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update population record"
    });
  }
};

// DELETE population record
export const deletePopulation = async (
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
        message: "Invalid population record ID"
      });
      return;
    }

    await populationService.delete(id, req.user.id);

    res.status(200).json({
      success: true,
      message: "Population record deleted successfully"
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "POPULATION_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Population record not found"
      });
      return;
    }

    console.error("Delete population error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete population record"
    });
  }
};
