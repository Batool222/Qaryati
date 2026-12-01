
import { Router } from "express";

import {
  getFacilitiesByVillage,
  getFacilityById,
  createFacility,
  updateFacility,
  deleteFacility
} from "../controllers/facility.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Public: Get all facilities for a village
router.get(
  "/villages/:villageId/facilities",
  getFacilitiesByVillage
);

// Public: Get facility by ID
router.get(
  "/facilities/:id",
  getFacilityById
);

// ADMIN and EDITOR: Create facility
router.post(
  "/villages/:villageId/facilities",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  createFacility
);

// ADMIN and EDITOR: Update facility
router.patch(
  "/facilities/:id",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  updateFacility
);

// ADMIN only: Delete facility
router.delete(
  "/facilities/:id",
  authenticate,
  authorize("ADMIN"),
  deleteFacility
);

export default router;
