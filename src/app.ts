import culturalHeritageRoutes from "./routes/cultural-heritage.routes";
import villageNameRoutes from "./routes/village-name.routes";
import villageRelationshipRoutes from "./routes/village-relationship.routes";
import express, {
  Request,
  Response
} from "express";

import cors from "cors";
import { rateLimit } from "express-rate-limit";

import { requestLogger } from "./middleware/request.middleware";
import { errorHandler } from "./middleware/error.middleware";

import villageRoutes from "./routes/village.routes";
import authRoutes from "./routes/auth.routes";
import populationRoutes from "./routes/population.routes";
import historyRoutes from "./routes/history.routes";
import landmarkRoutes from "./routes/landmark.routes";
import agricultureRoutes from "./routes/agriculture.routes";
import facilityRoutes from "./routes/facility.routes";
import sourceRoutes from "./routes/source.routes";
import geoRoutes from "./routes/geo.routes";

const app = express();
app.disable("x-powered-by");

// Allowed browser origins
const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  "http://localhost:3000,http://localhost:3001,http://localhost:3002"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("CORS origin not allowed"));
      }
    },
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    allowedHeaders: [
      "Content-Type",
      "Authorization"
    ],
    exposedHeaders: ["X-Request-ID"]
  })
);

app.use(requestLogger);

app.use(express.json({ limit: "100kb" }));

// General API rate limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

// Stricter limits for authentication
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts."
  }
});

app.use("/api/v1", apiLimiter);

// Health Check
app.get("/api/v1/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Qaryati API is running",
    status: "healthy"
  });
});

// Authentication
app.use("/api/v1/auth", authLimiter, authRoutes);

// Application Routes
app.use("/api/v1/villages", villageRoutes);
app.use("/api/v1", populationRoutes);
app.use("/api/v1", historyRoutes);
app.use("/api/v1", landmarkRoutes);
app.use("/api/v1", agricultureRoutes);
app.use("/api/v1", facilityRoutes);
app.use("/api/v1", sourceRoutes);
app.use("/api/v1", geoRoutes);
app.use("/api/v1", villageNameRoutes);
app.use("/api/v1", villageRelationshipRoutes);
app.use("/api/v1", culturalHeritageRoutes);

// Unknown endpoints
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found"
  });
});

// Centralized error handler
app.use(errorHandler);

export default app;
