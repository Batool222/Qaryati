
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app";

describe("Qaryati API - Automated Tests", () => {

  // TEST 1: Health Check
  it("GET /api/v1/health returns 200", async () => {
    const response = await request(app)
      .get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe("healthy");
  });

  // TEST 2: Unknown Endpoint
  it("Unknown endpoint returns 404", async () => {
    const response = await request(app)
      .get("/api/v1/unknown-endpoint");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "API endpoint not found"
    );
  });

  // TEST 3: Create Village Without Authentication
  it("Creating a village without authentication returns 401", async () => {
    const response = await request(app)
      .post("/api/v1/villages")
      .send({
        nameArabic: "Test Village"
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  // TEST 4: Invalid Village ID
  it("GET village with invalid ID returns 400", async () => {
    const response = await request(app)
      .get("/api/v1/villages/invalid");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // TEST 5: Invalid Source ID
  it("GET source with invalid ID returns 400", async () => {
    const response = await request(app)
      .get("/api/v1/sources/invalid");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // TEST 6: Invalid Facility ID
  it("GET facility with invalid ID returns 400", async () => {
    const response = await request(app)
      .get("/api/v1/facilities/invalid");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // TEST 7: Create Source Without Authentication
  it("POST source without authentication returns 401", async () => {
    const response = await request(app)
      .post("/api/v1/sources")
      .send({
        title: "Unauthorized Source"
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  // TEST 8: Delete Source Without Authentication
  it("DELETE source without authentication returns 401", async () => {
    const response = await request(app)
      .delete("/api/v1/sources/1");

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

});
