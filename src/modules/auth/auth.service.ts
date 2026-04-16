import { AppError } from "../../utils/app-error";
import { comparePassword } from "../../utils/password";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken
} from "../../utils/jwt";
import { hashToken } from "../../utils/token";
import { toSafeUser } from "../users/users.repository";
import { AuthRepository } from "./auth.repository";
import type { LoginInput } from "./auth.types";

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async login(input: LoginInput) {
    const email = input.email.toLowerCase();
    const user = await this.authRepository.findUserByEmail(email);

    if (!user) {
      throw new AppError(401, "Invalid email or password.");
    }

    const passwordMatches = await comparePassword(input.password, user.password);

    if (!passwordMatches) {
      throw new AppError(401, "Invalid email or password.");
    }

    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await this.authRepository.updateRefreshToken(user.id, hashToken(refreshToken));

    return {
      accessToken,
      refreshToken,
      user: toSafeUser(user)
    };
  }

  async refresh(refreshToken: string) {
    let payload: ReturnType<typeof verifyRefreshToken>;

    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (_error) {
      throw new AppError(401, "Invalid or expired refresh token.");
    }

    const user = await this.authRepository.findUserById(payload.userId);

    if (!user || !user.refreshTokenHash) {
      throw new AppError(401, "Refresh token is not active.");
    }

    const incomingRefreshTokenHash = hashToken(refreshToken);

    if (user.refreshTokenHash !== incomingRefreshTokenHash) {
      throw new AppError(401, "Refresh token is not active.");
    }

    const nextPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const nextAccessToken = generateAccessToken(nextPayload);
    const nextRefreshToken = generateRefreshToken(nextPayload);

    await this.authRepository.updateRefreshToken(user.id, hashToken(nextRefreshToken));

    return {
      accessToken: nextAccessToken,
      refreshToken: nextRefreshToken,
      user: toSafeUser(user)
    };
  }

  async logout(refreshToken?: string) {
    if (!refreshToken) {
      return;
    }

    try {
      const payload = verifyRefreshToken(refreshToken);
      await this.authRepository.updateRefreshToken(payload.userId, null);
    } catch (_error) {
      return;
    }
  }
}
