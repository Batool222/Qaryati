
import { Request, Response } from "express";
import { geoService } from "../services/geo.service";

export const searchLocation = async (
  req: Request,
  res: Response
) => {
  try {
    const query = req.query.q;

    if (
      typeof query !== "string" ||
      !query.trim() ||
      query.trim().length > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Query parameter q is required (max 100 characters)"
      });
      return;
    }

    const results = await geoService.search(query);

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "GEOCODING_UNAVAILABLE"
    ) {
      res.status(503).json({
        success: false,
        message: "External geocoding service is temporarily unavailable"
      });
      return;
    }

    console.error("Geocoding error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to search locations"
    });
  }
};
