import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app";
import { parseVerificationDecision } from "../validation/verification.validation";

describe("Village verification validation and access control", () => {
  it("requires a JWT for verification", async () => {
    const result = await request(app).patch("/api/v1/villages/1/verification")
      .send({ status: "VERIFIED", reason: "Reviewed against the supplied source" });
    expect(result.status).toBe(401);
  });
  it("rejects missing reason", () => {
    expect(parseVerificationDecision({ status: "VERIFIED" }).success).toBe(false);
  });
  it("rejects unknown status", () => {
    expect(parseVerificationDecision({ status: "APPROVED", reason: "Not valid" }).success).toBe(false);
  });
  it("rejects unknown properties", () => {
    expect(parseVerificationDecision({ status: "VERIFIED", reason: "Source checked", userId: 99 }).success).toBe(false);
  });
  it("accepts a reasoned verification decision", () => {
    expect(parseVerificationDecision({ status: "VERIFIED", reason: " Verified against references " }))
      .toEqual({ success: true, data: { status: "VERIFIED", reason: "Verified against references" } });
  });
  it("accepts a reasoned rejection", () => {
    expect(parseVerificationDecision({ status: "REJECTED", reason: "Conflicting population sources" }).success).toBe(true);
  });
  it("rejects empty values", () => {
    expect(parseVerificationDecision(null).success).toBe(false);
    expect(parseVerificationDecision({ status: "DRAFT", reason: "  " }).success).toBe(false);
  });
});
