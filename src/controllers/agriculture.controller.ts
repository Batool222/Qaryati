
import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import {
  agricultureService,
  AgricultureChanges
} from "../services/agriculture.service";

const validId = (value: unknown): number | null => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

// GET all agricultural products for a village
export const getAgricultureByVillage = async (
  req: Request,
  res: Response
) => {
  try {
    const villageId = validId(req.params.villageId);

    if (!villageId) {
      res.status(400).json({
        success: false,
        message: "Invalid village ID"
      });
      return;
    }

    const products = await agricultureService.getByVillage(villageId);

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error("Get agriculture error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch agricultural products"
    });
  }
};

// GET agricultural product by ID
export const getAgricultureById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid agriculture ID"
      });
      return;
    }

    const product = await agricultureService.getById(id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Agricultural product not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error("Get agriculture by ID error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch agricultural product"
    });
  }
};

// POST create agricultural product
export const createAgriculture = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required"
      });
      return;
    }

    const villageId = validId(req.params.villageId);
    const { productName, category, description } = req.body ?? {};

    if (
      !villageId ||
      typeof productName !== "string" ||
      !productName.trim() ||
      (category !== undefined &&
        (typeof category !== "string" || !category.trim())) ||
      (description !== undefined &&
        typeof description !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid agricultural product data"
      });
      return;
    }

    const product = await agricultureService.create(
      villageId,
      productName.trim(),
      req.user.id,
      category === undefined ? undefined : category.trim(),
      description
    );

    res.status(201).json({
      success: true,
      message: "Agricultural product created successfully",
      data: product
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "VILLAGE_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Village not found"
      });
      return;
    }

    console.error("Create agriculture error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create agricultural product"
    });
  }
};

// PATCH update agricultural product
export const updateAgriculture = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required"
      });
      return;
    }

    const id = validId(req.params.id);
    const { productName, category, description } = req.body ?? {};

    if (
      !id ||
      (productName === undefined &&
        category === undefined &&
        description === undefined) ||
      (productName !== undefined &&
        (typeof productName !== "string" || !productName.trim())) ||
      (category !== undefined &&
        category !== null &&
        (typeof category !== "string" || !category.trim())) ||
      (description !== undefined &&
        description !== null &&
        typeof description !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid agricultural product data"
      });
      return;
    }

    const changes: AgricultureChanges = {
      ...(productName !== undefined
        ? { productName: productName.trim() }
        : {}),
      ...(category !== undefined
        ? {
            category:
              typeof category === "string"
                ? category.trim()
                : null
          }
        : {}),
      ...(description !== undefined
        ? { description }
        : {})
    };

    const product = await agricultureService.update(
      id,
      changes,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Agricultural product updated successfully",
      data: product
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "AGRICULTURE_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Agricultural product not found"
      });
      return;
    }

    console.error("Update agriculture error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update agricultural product"
    });
  }
};

// DELETE agricultural product
export const deleteAgriculture = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required"
      });
      return;
    }

    const id = validId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid agriculture ID"
      });
      return;
    }

    await agricultureService.delete(id, req.user.id);

    res.status(200).json({
      success: true,
      message: "Agricultural product deleted successfully"
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "AGRICULTURE_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Agricultural product not found"
      });
      return;
    }

    console.error("Delete agriculture error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete agricultural product"
    });
  }
};
