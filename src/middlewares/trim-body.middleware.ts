import { NextFunction, Request, Response } from "express";

// Guards against stack overflow from maliciously deeply nested request bodies
const MAX_DEPTH = 10;

const trimValues = (value: unknown, depth = 0): unknown => {
  if (depth > MAX_DEPTH) {
    return value;
  }
  if (typeof value === "string") {
    return value.trim();
  }
  if (Array.isArray(value)) {
    return value.map((val) => trimValues(val, depth + 1));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, val]) => [key, trimValues(val, depth + 1)]));
  }
  return value;
};

export const trimBodyMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  if (req.body && typeof req.body === "object") {
    req.body = trimValues(req.body);
  }
  next();
};
