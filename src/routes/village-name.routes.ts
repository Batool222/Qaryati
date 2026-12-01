
import { Router } from "express";

import {
  getVillageNames,
  getVillageNameById,
  createVillageName,
  updateVillageName,
  deleteVillageName
} from "../controllers/village-name.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

router.get(
  "/villages/:villageId/names",
  getVillageNames
);

router.get(
  "/village-names/:id",
  getVillageNameById
);

router.post(
  "/villages/:villageId/names",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  createVillageName
);

router.patch(
  "/village-names/:id",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  updateVillageName
);

router.delete(
  "/village-names/:id",
  authenticate,
  authorize("ADMIN"),
  deleteVillageName
);

export default router;
