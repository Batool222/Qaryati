
import { Router } from "express";

import {
  getHistoryByVillage,
  getHistoryById,
  createHistory,
  updateHistory,
  deleteHistory
} from "../controllers/history.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Public: View village history
router.get(
  "/villages/:villageId/history",
  getHistoryByVillage
);

// Public: View historical event by ID
router.get(
  "/history/:id",
  getHistoryById
);

// ADMIN and EDITOR: Create historical event
router.post(
  "/villages/:villageId/history",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  createHistory
);

// ADMIN and EDITOR: Update historical event
router.patch(
  "/history/:id",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  updateHistory
);

// ADMIN only: Delete historical event
router.delete(
  "/history/:id",
  authenticate,
  authorize("ADMIN"),
  deleteHistory
);

export default router;
