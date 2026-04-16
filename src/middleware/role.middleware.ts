import type { NextFunction, Request, Response } from "express";
import type { Role } from "@prisma/client";

import { AppError } from "../utils/app-error";

export function requireRole(role: Role) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required."));
    }

    if (req.user.role !== role) {
      return next(new AppError(403, "Insufficient permissions."));
    }

    next();
  };
}
