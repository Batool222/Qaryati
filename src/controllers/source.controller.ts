
import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import {
  sourceService,
  SourceChanges
} from "../services/source.service";

const validId = (value: unknown): number | null => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return (
      ["http:", "https:"].includes(parsed.protocol) &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
};

const isValidSource = (
  body: any,
  requireTitle: boolean
): boolean => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return false;
  }

  const { title, url, author, publisher, publishedYear } = body;

  if (requireTitle) {
    if (typeof title !== "string" || !title.trim()) {
      return false;
    }
  } else if (
    title !== undefined &&
    (typeof title !== "string" || !title.trim())
  ) {
    return false;
  }

  if (
    url !== undefined &&
    url !== null &&
    (typeof url !== "string" ||
      !url.trim() ||
      !/^https?:\/\//i.test(url) ||
      !isValidHttpUrl(url))
  ) {
    return false;
  }

  if (
    (author !== undefined &&
      author !== null &&
      typeof author !== "string") ||
    (publisher !== undefined &&
      publisher !== null &&
      typeof publisher !== "string")
  ) {
    return false;
  }

  if (
    publishedYear !== undefined &&
    publishedYear !== null &&
    (!Number.isInteger(publishedYear) ||
      publishedYear < 1000 ||
      publishedYear > new Date().getFullYear() + 1)
  ) {
    return false;
  }

  return true;
};

// GET all sources
export const getSources = async (
  _req: Request,
  res: Response
) => {
  try {
    const sources = await sourceService.getAll();

    res.status(200).json({
      success: true,
      count: sources.length,
      data: sources
    });
  } catch (error) {
    console.error("Get sources error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch sources"
    });
  }
};

// GET source by ID
export const getSourceById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid source ID"
      });
      return;
    }

    const source = await sourceService.getById(id);

    if (!source) {
      res.status(404).json({
        success: false,
        message: "Source not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: source
    });
  } catch (error) {
    console.error("Get source error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch source"
    });
  }
};

// POST create source
export const createSource = async (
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

    if (!isValidSource(req.body, true)) {
      res.status(400).json({
        success: false,
        message: "Invalid source data"
      });
      return;
    }

    const {
      title,
      url,
      author,
      publisher,
      publishedYear
    } = req.body;

    const source = await sourceService.create(
      title.trim(),
      req.user.id,
      url ?? undefined,
      author ?? undefined,
      publisher ?? undefined,
      publishedYear ?? undefined
    );

    res.status(201).json({
      success: true,
      message: "Source created successfully",
      data: source
    });
  } catch (error) {
    console.error("Create source error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create source"
    });
  }
};

// PATCH update source
export const updateSource = async (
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

    if (
      !id ||
      !isValidSource(req.body, false) ||
      !Object.keys(req.body).some(
        (key) =>
          ["title", "url", "author", "publisher", "publishedYear"]
            .includes(key)
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid source data"
      });
      return;
    }

    const changes: SourceChanges = {};

    for (const key of [
      "title",
      "url",
      "author",
      "publisher",
      "publishedYear"
    ] as const) {
      if (req.body[key] !== undefined) {
        (changes as any)[key] =
          key === "title"
            ? req.body[key].trim()
            : req.body[key];
      }
    }

    const source = await sourceService.update(
      id,
      changes,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Source updated successfully",
      data: source
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "SOURCE_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Source not found"
      });
      return;
    }

    console.error("Update source error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update source"
    });
  }
};

// DELETE source
export const deleteSource = async (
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
        message: "Invalid source ID"
      });
      return;
    }

    await sourceService.delete(id, req.user.id);

    res.status(200).json({
      success: true,
      message: "Source deleted successfully"
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "SOURCE_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Source not found"
      });
      return;
    }

    console.error("Delete source error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete source"
    });
  }
};
