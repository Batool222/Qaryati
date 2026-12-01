import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../app";

describe("Cultural Heritage HTTP validation and access control", () => {
  it("rejects invalid village ID on public collection GET", async () => {
    const res = await request(app).get("/api/v1/villages/invalid/cultural-heritage");
    expect(res.status).toBe(400);
  });
  it("rejects invalid heritage ID on public detail GET", async () => {
    const res = await request(app).get("/api/v1/cultural-heritage/invalid");
    expect(res.status).toBe(400);
  });
  it("requires authentication for create", async () => {
    const res = await request(app).post("/api/v1/villages/1/cultural-heritage")
      .send({ name: "Test", category: "TRADITIONAL_FOOD" });
    expect(res.status).toBe(401);
  });
  it("requires authentication for update", async () => {
    const res = await request(app).patch("/api/v1/cultural-heritage/1").send({ name: "Test" });
    expect(res.status).toBe(401);
  });
  it("requires authentication for delete", async () => {
    const res = await request(app).delete("/api/v1/cultural-heritage/1");
    expect(res.status).toBe(401);
  });
});

describe("Village Relationship HTTP validation and access control", () => {
  it("rejects invalid village ID on public collection GET", async () => {
    const res = await request(app).get("/api/v1/villages/invalid/relationships");
    expect(res.status).toBe(400);
  });
  it("rejects invalid relationship ID on public detail GET", async () => {
    const res = await request(app).get("/api/v1/village-relationships/invalid");
    expect(res.status).toBe(400);
  });
  it("requires authentication for create", async () => {
    const res = await request(app).post("/api/v1/villages/1/relationships")
      .send({ toVillageId: 2, type: "NEARBY" });
    expect(res.status).toBe(401);
  });
  it("requires authentication for update", async () => {
    const res = await request(app).patch("/api/v1/village-relationships/1").send({ type: "NEARBY" });
    expect(res.status).toBe(401);
  });
  it("requires authentication for delete", async () => {
    const res = await request(app).delete("/api/v1/village-relationships/1");
    expect(res.status).toBe(401);
  });
});
