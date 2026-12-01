
import { Router } from "express";

import {
  getVillageRelationships,
  getVillageRelationshipById,
  createVillageRelationship,
  updateVillageRelationship,
  deleteVillageRelationship
} from "../controllers/village-relationship.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

router.get(
  "/villages/:villageId/relationships",
  getVillageRelationships
);

router.get(
  "/village-relationships/:id",
  getVillageRelationshipById
);

router.post(
  "/villages/:villageId/relationships",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  createVillageRelationship
);

router.patch(
  "/village-relationships/:id",
  authenticate,
  authorize("ADMIN", "EDITOR"),
  updateVillageRelationship
);

router.delete(
  "/village-relationships/:id",
  authenticate,
  authorize("ADMIN"),
  deleteVillageRelationship
);

export default router;
