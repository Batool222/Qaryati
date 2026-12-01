
import { Router } from "express";

import {
  getLandmarksByVillage,
  getLandmarkById,
  createLandmark,
  updateLandmark,
  deleteLandmark
} from "../controllers/landmark.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Public: Get landmarks for a village
router.get(
  "/villages/:villageId/landmarks",
  getLandmarksByVillage
);

// Public: Get landmark by ID
router.get(
  "/landmarks/:id",
  getLandmarkById
);

// ADMIN and EDITOR: Create landmark
router.post(
  "/villages/:villageId/landmarks",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  createLandmark
);

// ADMIN and EDITOR: Update landmark
router.patch(
  "/landmarks/:id",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  updateLandmark
);

// ADMIN only: Delete landmark
router.delete(
  "/landmarks/:id",
  authenticate,
  authorize("ADMIN"),
  deleteLandmark
);

export default router;
