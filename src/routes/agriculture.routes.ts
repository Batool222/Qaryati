
import { Router } from "express";

import {
  getAgricultureByVillage,
  getAgricultureById,
  createAgriculture,
  updateAgriculture,
  deleteAgriculture
} from "../controllers/agriculture.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Public: Get all agricultural products for a village
router.get(
  "/villages/:villageId/agriculture",
  getAgricultureByVillage
);

// Public: Get agricultural product by ID
router.get(
  "/agriculture/:id",
  getAgricultureById
);

// ADMIN and EDITOR: Create agricultural product
router.post(
  "/villages/:villageId/agriculture",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  createAgriculture
);

// ADMIN and EDITOR: Update agricultural product
router.patch(
  "/agriculture/:id",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  updateAgriculture
);

// ADMIN only: Delete agricultural product
router.delete(
  "/agriculture/:id",
  authenticate,
  authorize("ADMIN"),
  deleteAgriculture
);

export default router;
