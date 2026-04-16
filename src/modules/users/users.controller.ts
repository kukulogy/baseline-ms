import type { Request, Response } from "express";

import { UsersService } from "./users.service";

export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  createUser = async (req: Request, res: Response) => {
    const user = await this.usersService.createUser(req.body);

    res.status(201).json({
      success: true,
      data: user
    });
  };

  getCurrentUser = async (req: Request, res: Response) => {
    const user = await this.usersService.getCurrentUser(req.user!.userId);

    res.status(200).json({
      success: true,
      data: user
    });
  };

  listUsers = async (_req: Request, res: Response) => {
    const users = await this.usersService.listUsers();

    res.status(200).json({
      success: true,
      data: users
    });
  };

  updateSelf = async (req: Request, res: Response) => {
    const user = await this.usersService.updateSelf(req.user!.userId, req.body);

    res.status(200).json({
      success: true,
      data: user
    });
  };

  deleteUser = async (req: Request, res: Response) => {
    await this.usersService.deleteUser(String(req.params.id));

    res.status(200).json({
      success: true,
      message: "User deleted successfully."
    });
  };
}
