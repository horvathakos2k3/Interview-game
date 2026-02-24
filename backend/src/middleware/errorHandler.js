import { env } from "../config/env.js";

export const errorHandler = (err, req, res, next) => {
  console.error("❌ Unhandled error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: env.NODE_ENV === "development" ? err.message : "Something went wrong",
  });
};