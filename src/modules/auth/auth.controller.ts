import type { Request, Response } from "express";

import { authConfig } from "../../config/auth";
import { AppError } from "../../utils/app-error";
import { AuthService } from "./auth.service";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  login = async (req: Request, res: Response) => {
    const result = await this.authService.login(req.body);

    res.cookie(authConfig.refreshCookieName, result.refreshToken, authConfig.refreshCookieOptions);
    res.status(200).json({
      success: true,
      data: {
        accessToken: result.accessToken,
        user: result.user
      }
    });
  };

  refresh = async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[authConfig.refreshCookieName];

    if (!refreshToken) {
      throw new AppError(401, "Refresh token cookie is missing.");
    }

    const result = await this.authService.refresh(refreshToken);

    res.cookie(authConfig.refreshCookieName, result.refreshToken, authConfig.refreshCookieOptions);
    res.status(200).json({
      success: true,
      data: {
        accessToken: result.accessToken,
        user: result.user
      }
    });
  };

  logout = async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[authConfig.refreshCookieName];

    await this.authService.logout(refreshToken);

    res.clearCookie(authConfig.refreshCookieName, authConfig.refreshCookieClearOptions);
    res.status(200).json({
      success: true,
      message: "Logged out successfully."
    });
  };
}
