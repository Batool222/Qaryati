
import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { historyService } from "../services/history.service";

const validId = (value: unknown): number | null => {
  const id = Number(value);

  return Number.isSafeInteger(id) && id > 0
    ? id
    : null;
};

// GET historical events for a village
export const getHistoryByVillage = async (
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

    const events = await historyService.getByVillage(villageId);

    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    console.error("Get history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch history"
    });
  }
};

// GET historical event by ID
export const getHistoryById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid history ID"
      });
      return;
    }

    const event = await historyService.getById(id);

    if (!event) {
      res.status(404).json({
        success: false,
        message: "Historical event not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error("Get historical event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch historical event"
    });
  }
};

// POST create historical event
export const createHistory = async (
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
      title,
      description,
      eventYear,
      sourceId
    } = req.body ?? {};

    if (
      !villageId ||
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      (eventYear !== undefined &&
        (!Number.isInteger(eventYear) ||
          eventYear < 1 ||
          eventYear > new Date().getFullYear())) ||
      (sourceId !== undefined && !validId(sourceId))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid historical event data"
      });
      return;
    }

    const event = await historyService.create(
      villageId,
      title.trim(),
      description.trim(),
      req.user.id,
      eventYear,
      sourceId === undefined ? undefined : Number(sourceId)
    );

    res.status(201).json({
      success: true,
      message: "Historical event created successfully",
      data: event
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

    console.error("Create history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create historical event"
    });
  }
};

// PATCH update historical event
export const updateHistory = async (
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
    const { title, description } = req.body ?? {};

    if (
      !id ||
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid history ID or event data"
      });
      return;
    }

    const event = await historyService.update(
      id,
      title.trim(),
      description.trim(),
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Historical event updated successfully",
      data: event
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "HISTORY_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Historical event not found"
      });
      return;
    }

    console.error("Update history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update historical event"
    });
  }
};

// DELETE historical event
export const deleteHistory = async (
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
        message: "Invalid history ID"
      });
      return;
    }

    await historyService.delete(id, req.user.id);

    res.status(200).json({
      success: true,
      message: "Historical event deleted successfully"
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "HISTORY_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Historical event not found"
      });
      return;
    }

    console.error("Delete history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete historical event"
    });
  }
};
