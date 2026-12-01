
import { Router } from "express";

import {
  getPopulationHistory,
  createPopulation,
  updatePopulation,
  deletePopulation
} from "../controllers/population.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Public: Get village population history
router.get(
  "/villages/:villageId/populations",
  getPopulationHistory
);

// ADMIN and EDITOR: Add population record
router.post(
  "/villages/:villageId/populations",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  createPopulation
);

// ADMIN and EDITOR: Update population record
router.patch(
  "/populations/:id",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  updatePopulation
);

// ADMIN only: Delete population record
router.delete(
  "/populations/:id",
  authenticate,
  authorize("ADMIN"),
  deletePopulation
);

export default router;
