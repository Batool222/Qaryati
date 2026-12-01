export type VerificationStatus = "DRAFT" | "VERIFIED" | "REJECTED";
export interface VerificationDecision { status: VerificationStatus; reason: string; }

/** Review decisions require an attributable reason; all other fields are rejected. */
export function parseVerificationDecision(value: unknown):
  | { success: true; data: VerificationDecision }
  | { success: false; message: string } {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { success: false, message: "Expected a JSON object" };
  }
  const body = value as Record<string, unknown>;
  const allowed = ["status", "reason"];
  if (Object.keys(body).some((key) => !allowed.includes(key))) {
    return { success: false, message: "Only status and reason are allowed" };
  }
  if (body.status !== "DRAFT" && body.status !== "VERIFIED" && body.status !== "REJECTED") {
    return { success: false, message: "status must be DRAFT, VERIFIED, or REJECTED" };
  }
  if (typeof body.reason !== "string" || !body.reason.trim() || body.reason.trim().length > 2000) {
    return { success: false, message: "A non-empty reason of at most 2000 characters is required" };
  }
  return { success: true, data: { status: body.status, reason: body.reason.trim() } };
}
