import { Router } from "express";
import { Role } from "@prisma/client";

import { asyncHandler } from "../../utils/async-handler";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { UsersController } from "./users.controller";
import { UsersRepository } from "./users.repository";
import { deleteUserSchema, updateSelfSchema, createUserSchema } from "./users.schema";
import { UsersService } from "./users.service";

const usersRepository = new UsersRepository();
const usersService = new UsersService(usersRepository);
const usersController = new UsersController(usersService);

export const usersRouter = Router();

usersRouter.use(authenticate);

usersRouter.get("/me", asyncHandler(usersController.getCurrentUser));
usersRouter.put("/me", validate(updateSelfSchema), asyncHandler(usersController.updateSelf));

usersRouter.get("/", requireRole(Role.ADMIN), asyncHandler(usersController.listUsers));
usersRouter.post(
  "/",
  requireRole(Role.ADMIN),
  validate(createUserSchema),
  asyncHandler(usersController.createUser)
);
usersRouter.delete(
  "/:id",
  requireRole(Role.ADMIN),
  validate(deleteUserSchema),
  asyncHandler(usersController.deleteUser)
);
