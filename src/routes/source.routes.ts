
import { Router } from "express";

import {
  getSources,
  getSourceById,
  createSource,
  updateSource,
  deleteSource
} from "../controllers/source.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Public: Get all sources
router.get("/sources", getSources);

// Public: Get source by ID
router.get("/sources/:id", getSourceById);

// ADMIN and EDITOR: Create source
router.post(
  "/sources",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  createSource
);

// ADMIN and EDITOR: Update source
router.patch(
  "/sources/:id",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  updateSource
);

// ADMIN only: Delete source
router.delete(
  "/sources/:id",
  authenticate,
  authorize("ADMIN"),
  deleteSource
);

export default router;
