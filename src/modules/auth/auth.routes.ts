import { Router } from "express";

import { asyncHandler } from "../../utils/async-handler";
import { validate } from "../../middleware/validate.middleware";
import { AuthController } from "./auth.controller";
import { AuthRepository } from "./auth.repository";
import { emptyRequestSchema, loginSchema } from "./auth.schema";
import { AuthService } from "./auth.service";

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
const authController = new AuthController(authService);

export const authRouter = Router();

authRouter.post("/login", validate(loginSchema), asyncHandler(authController.login));
authRouter.post("/refresh", validate(emptyRequestSchema), asyncHandler(authController.refresh));
authRouter.post("/logout", validate(emptyRequestSchema), asyncHandler(authController.logout));
