
import { Router } from "express";

import {
  getAllVillages,
  getVillageById,
  createVillage,
  updateVillage,
  deleteVillage
} from "../controllers/village.controller";
import { verifyVillage } from "../controllers/village-verification.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Public routes
router.get("/", getAllVillages);
router.get("/:id", getVillageById);

// Village verification is a distinct admin-only review action.
router.patch("/:id/verification", authenticate, authorize("ADMIN"), verifyVillage);

// Protected routes
router.post(
  "/",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  createVillage
);

router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  updateVillage
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  deleteVillage
);

export default router;
