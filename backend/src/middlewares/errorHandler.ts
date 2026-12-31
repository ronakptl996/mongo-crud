import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import type { FieldError } from "../utils/ApiError.js";

interface HttpLikeError {
  statusCode?: number;
  message?: string;
  errors?: FieldError[] | null;
  type?: string;
  code?: number;
  stack?: string;
}

export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  const httpErr = (typeof err === "object" && err !== null ? err : {}) as HttpLikeError;
  let statusCode = httpErr.statusCode || 500;
  let message = httpErr.message || "Internal server error";
  let errors: FieldError[] | null = httpErr.errors || null;

  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path}: ${String(err.value)}`;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (httpErr.code === 11000) {
    statusCode = 409;
    message = "A record with this unique value already exists.";
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
    errors = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
  } else if (httpErr.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON payload.";
  }

  if (statusCode >= 500) {
    console.error("[Server Error]", err);
    if (!env.isDev) {
      message = "Internal server error";
    }
  }

  const response: {
    success: false;
    message: string;
    errors?: FieldError[];
    stack?: string;
  } = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  if (env.isDev && statusCode >= 500 && httpErr.stack) {
    response.stack = httpErr.stack;
  }

  return res.status(statusCode).json(response);
};
