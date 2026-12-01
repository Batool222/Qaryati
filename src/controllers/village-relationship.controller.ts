
import { Request, Response } from "express";
import { villageRelationshipService } from "../services/village-relationship.service";
type AuthenticatedRequest = Request & {
  user: {
    id: number;
  };
};

function validId(value: unknown): number | null {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

function handleError(error: unknown, res: Response) {
  const message = error instanceof Error ? error.message : "";

  if (
    message === "VILLAGE_NOT_FOUND" ||
    message === "RELATIONSHIP_NOT_FOUND"
  ) {
    res.status(404).json({
      success: false,
      message
    });
    return;
  }

  if (message === "RELATIONSHIP_ALREADY_EXISTS") {
    res.status(409).json({
      success: false,
      message: "Relationship already exists"
    });
    return;
  }

  if (message === "SAME_VILLAGE") {
    res.status(400).json({
      success: false,
      message: "A village cannot be related to itself"
    });
    return;
  }

  console.error("Village relationship error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
}

// GET /villages/:villageId/relationships
export const getVillageRelationships = async (
  req: Request,
  res: Response
) => {
  const villageId = validId(req.params.villageId);

  if (!villageId) {
    res.status(400).json({
      success: false,
      message: "Invalid village ID"
    });
    return;
  }

  try {
    const data = await villageRelationshipService.getByVillage(villageId);

    res.status(200).json({
      success: true,
      count: data.length,
      data
    });
  } catch (error) {
    handleError(error, res);
  }
};

// GET /village-relationships/:id
export const getVillageRelationshipById = async (
  req: Request,
  res: Response
) => {
  const id = validId(req.params.id);

  if (!id) {
    res.status(400).json({
      success: false,
      message: "Invalid relationship ID"
    });
    return;
  }

  try {
    const data = await villageRelationshipService.getById(id);

    if (!data) {
      res.status(404).json({
        success: false,
        message: "Relationship not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    handleError(error, res);
  }
};

// POST /villages/:villageId/relationships
export const createVillageRelationship = async (
  req: Request,
  res: Response
) => {
  const fromVillageId = validId(req.params.villageId);
  const toVillageId = req.body?.toVillageId;
  const type = req.body?.type;
  const description = req.body?.description;

  if (
    !fromVillageId ||
    !Number.isSafeInteger(toVillageId) ||
    toVillageId <= 0 ||
    typeof type !== "string" ||
    !type.trim() ||
    (description !== undefined && typeof description !== "string")
  ) {
    res.status(400).json({
      success: false,
      message: "Valid toVillageId and type are required"
    });
    return;
  }

  try {
    const data = await villageRelationshipService.create(
      fromVillageId,
      toVillageId,
      type.trim(),
(req as AuthenticatedRequest).user.id,
      description
    );

    res.status(201).json({
      success: true,
      message: "Village relationship created successfully",
      data
    });
  } catch (error) {
    handleError(error, res);
  }
};

// PATCH /village-relationships/:id
export const updateVillageRelationship = async (
  req: Request,
  res: Response
) => {
  const id = validId(req.params.id);
  const type = req.body?.type;
  const description = req.body?.description;

  if (
    !id ||
    typeof type !== "string" ||
    !type.trim() ||
    (description !== undefined && typeof description !== "string")
  ) {
    res.status(400).json({
      success: false,
      message: "Valid relationship ID and type are required"
    });
    return;
  }

  try {
    const data = await villageRelationshipService.update(
      id,
      type.trim(),
    (req as AuthenticatedRequest).user.id,
      description
    );

    res.status(200).json({
      success: true,
      message: "Village relationship updated successfully",
      data
    });
  } catch (error) {
    handleError(error, res);
  }
};

// DELETE /village-relationships/:id
export const deleteVillageRelationship = async (
  req: Request,
  res: Response
) => {
  const id = validId(req.params.id);

  if (!id) {
    res.status(400).json({
      success: false,
      message: "Invalid relationship ID"
    });
    return;
  }

  try {
    await villageRelationshipService.delete(
      id,
(req as AuthenticatedRequest).user.id    );

    res.status(200).json({
      success: true,
      message: "Village relationship deleted successfully"
    });
  } catch (error) {
    handleError(error, res);
  }
};

