import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ message: "Not Found" });
}

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  // Duplicate key error (e.g., unique email/phone)
  if (err && err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    const message = fields.length
      ? `${fields.join(", ")} already exists`
      : "Duplicate value already exists";
    return res.status(409).json({ message });
  }

  if (err instanceof ZodError) {
    return res
      .status(400)
      .json({ message: "Validation error", errors: err.flatten() });
  }

  console.error(err);
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  res.status(status).json({ message });
}
