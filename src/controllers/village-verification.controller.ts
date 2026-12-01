import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { villageVerificationService } from "../services/village-verification.service";
import { parseVerificationDecision } from "../validation/verification.validation";

export async function verifyVillage(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: "Authentication required" });
    return;
  }
  // Defense-in-depth in addition to route middleware.
  if (req.user.role !== "ADMIN") {
    res.status(403).json({ success: false, message: "Admin permission required" });
    return;
  }
  const rawId = req.params.id;
  if (typeof rawId !== "string" || !/^[1-9]\d*$/.test(rawId)) {
    res.status(400).json({ success: false, message: "Invalid village ID" });
    return;
  }
  const villageId = Number(rawId);
  if (!Number.isSafeInteger(villageId)) {
    res.status(400).json({ success: false, message: "Invalid village ID" });
    return;
  }
  const parsed = parseVerificationDecision(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: parsed.message });
    return;
  }
  try {
    const village = await villageVerificationService.decide(villageId, parsed.data, req.user.id);
    res.status(200).json({ success: true, message: "Verification decision recorded", data: village });
  } catch (error) {
    if (error instanceof Error && error.message === "VILLAGE_NOT_FOUND") {
      res.status(404).json({ success: false, message: "Village not found" });
      return;
    }
    if (error instanceof Error && error.message === "STATUS_UNCHANGED") {
      res.status(409).json({ success: false, message: "Village already has this verification status" });
      return;
    }
    console.error("Village verification failed:", error);
    res.status(500).json({ success: false, message: "Failed to record verification decision" });
  }
}
