
import { Router } from "express";
import { searchLocation } from "../controllers/geo.controller";

const router = Router();

// Search geographic locations using Nominatim
router.get("/geo/search", searchLocation);

export default router;
