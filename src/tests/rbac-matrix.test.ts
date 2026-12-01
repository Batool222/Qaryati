import "dotenv/config";
import { describe, expect, it } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";

// Middleware-only RBAC matrix. Rejected requests never reach the database.
// No production credentials or tokens are saved in the repository.
type Method = "POST" | "PATCH" | "DELETE";
type ProtectedCase = { method: Method; path: string; roles: string[] };

const protectedRoutes: ProtectedCase[] = [
  {
    "method": "POST",
    "path": "/api/v1/villages/:villageId/agriculture",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/agriculture/:id",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api/v1/agriculture/:id",
    "roles": [
      "ADMIN"
    ]
  },
  {
    "method": "POST",
    "path": "/api/v1/villages/:villageId/cultural-heritage",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/cultural-heritage/:id",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api/v1/cultural-heritage/:id",
    "roles": [
      "ADMIN"
    ]
  },
  {
    "method": "POST",
    "path": "/api/v1/villages/:villageId/facilities",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/facilities/:id",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api/v1/facilities/:id",
    "roles": [
      "ADMIN"
    ]
  },
  {
    "method": "POST",
    "path": "/api/v1/villages/:villageId/history",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/history/:id",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api/v1/history/:id",
    "roles": [
      "ADMIN"
    ]
  },
  {
    "method": "POST",
    "path": "/api/v1/villages/:villageId/landmarks",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/landmarks/:id",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api/v1/landmarks/:id",
    "roles": [
      "ADMIN"
    ]
  },
  {
    "method": "POST",
    "path": "/api/v1/villages/:villageId/populations",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/populations/:id",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api/v1/populations/:id",
    "roles": [
      "ADMIN"
    ]
  },
  {
    "method": "POST",
    "path": "/api/v1/sources",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/sources/:id",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api/v1/sources/:id",
    "roles": [
      "ADMIN"
    ]
  },
  {
    "method": "POST",
    "path": "/api/v1/villages/:villageId/names",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/village-names/:id",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api/v1/village-names/:id",
    "roles": [
      "ADMIN"
    ]
  },
  {
    "method": "POST",
    "path": "/api/v1/villages/:villageId/relationships",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/village-relationships/:id",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api/v1/village-relationships/:id",
    "roles": [
      "ADMIN"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/villages/:id/verification",
    "roles": [
      "ADMIN"
    ]
  },
  {
    "method": "POST",
    "path": "/api/v1/villages",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "PATCH",
    "path": "/api/v1/villages/:id",
    "roles": [
      "ADMIN",
      "EDITOR"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api/v1/villages/:id",
    "roles": [
      "ADMIN"
    ]
  }
];

function send(method: Method, path: string, token?: string) {
  const req = method === "POST" ? request(app).post(path)
    : method === "PATCH" ? request(app).patch(path)
    : request(app).delete(path);
  return token ? req.set("Authorization", `Bearer ${token}`).send({}) : req.send({});
}

function signedToken(role: "ADMIN" | "EDITOR" | "VIEWER") {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("Set JWT_SECRET (>=32 characters) in the test environment");
  }
  return jwt.sign({ role }, secret, { subject: "1", expiresIn: "5m", algorithm: "HS256" });
}

describe("RBAC coverage: every protected mutation endpoint", () => {
  it.each(protectedRoutes)("$method $path denies anonymous requests (401)", async ({ method, path }) => {
    const res = await send(method, path.replace(/:[^/]+/g, "not-an-id"));
    expect(res.status).toBe(401);
  });

  it.each(protectedRoutes)("$method $path denies VIEWER role (403)", async ({ method, path }) => {
    const res = await send(method, path.replace(/:[^/]+/g, "not-an-id"), signedToken("VIEWER"));
    expect(res.status).toBe(403);
  });

  it.each(protectedRoutes.filter(route => route.roles.length === 1 && route.roles[0] === "ADMIN"))(
    "$method $path denies EDITOR role (403)", async ({ method, path }) => {
      const res = await send(method, path.replace(/:[^/]+/g, "not-an-id"), signedToken("EDITOR"));
      expect(res.status).toBe(403);
    }
  );

  it("ADMIN is allowed past authorization into verification validation", async () => {
    const res = await send("PATCH", "/api/v1/villages/not-an-id/verification", signedToken("ADMIN"));
    expect(res.status).toBe(400); // Invalid ID, not 401/403; no database access.
  });
});
