import { Router } from "express";
import {
  getCulturalHeritage, getCulturalHeritageById,
  createCulturalHeritage, updateCulturalHeritage, deleteCulturalHeritage
} from "../controllers/cultural-heritage.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();
router.get("/villages/:villageId/cultural-heritage", getCulturalHeritage);
router.get("/cultural-heritage/:id", getCulturalHeritageById);
router.post("/villages/:villageId/cultural-heritage", authenticate, authorize("ADMIN", "EDITOR"), createCulturalHeritage);
router.patch("/cultural-heritage/:id", authenticate, authorize("ADMIN", "EDITOR"), updateCulturalHeritage);
router.delete("/cultural-heritage/:id", authenticate, authorize("ADMIN"), deleteCulturalHeritage);
export default router;
