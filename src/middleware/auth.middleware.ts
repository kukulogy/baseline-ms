import type { NextFunction, Request, Response } from "express";

import { AppError } from "../utils/app-error";
import { verifyAccessToken } from "../utils/jwt";

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication required."));
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch (_error) {
    next(new AppError(401, "Invalid or expired access token."));
  }
}
