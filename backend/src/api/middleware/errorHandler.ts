import type { ErrorRequestHandler } from "express";
import { AppError } from "../../domain/errors";
import { ZodError } from "zod";

const STATUS_MAP: Record<string, number> = {
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  FORBIDDEN: 403,
  CONFLICT: 409,
  VALIDATION_ERROR: 400,
};

interface ProblemDetail {
  type: string;
  title: string;
  status: number;
  detail: string;
}

// Express requires all 4 params to identify error middleware
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    const status = STATUS_MAP[err.code] ?? 500;
    const body: ProblemDetail = {
      type: err.code,
      title: err.name,
      status,
      detail: err.message,
    };
    res.status(status).json(body);
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      type: "VALIDATION_ERROR",
      title: "Validation Error",
      status: 400,
      detail: "Request validation failed",
      errors: err.issues,
    } satisfies ProblemDetail & { errors: unknown });
    return;
  }

  console.error("Unhandled error:", err);
  const body: ProblemDetail = {
    type: "INTERNAL_ERROR",
    title: "Internal Server Error",
    status: 500,
    detail: "Internal server error",
  };
  res.status(500).json(body);
};
