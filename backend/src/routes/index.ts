import { Router } from "express";
import mongoose from "mongoose";
import taskRoutes from "../modules/task/task.routes.js";
import { sendResponse } from "../utils/ApiResponse.js";

const router = Router();

router.get("/health", async (_req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  if (!isConnected) {
    return res.status(503).json({
      success: false,
      message: "Database connection failed.",
      data: {
        status: "error",
        database: "disconnected",
        timestamp: new Date().toISOString(),
      },
    });
  }

  try {
    await mongoose.connection.db?.admin().ping();
    return sendResponse(res, {
      message: "API and MongoDB database are healthy.",
      data: {
        status: "ok",
        database: "connected",
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    return res.status(503).json({
      success: false,
      message: "Database connection failed.",
      data: {
        status: "error",
        database: "disconnected",
        timestamp: new Date().toISOString(),
      },
    });
  }
});

// Register feature module routes here
router.use("/tasks", taskRoutes);

export default router;
