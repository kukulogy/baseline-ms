import { env } from "./env";

const isProduction = env.NODE_ENV === "production";

export const authConfig = {
  accessTokenSecret: env.JWT_ACCESS_SECRET,
  refreshTokenSecret: env.JWT_REFRESH_SECRET,
  accessTokenExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
  refreshTokenExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  refreshCookieName: "refreshToken",
  refreshCookieOptions: {
    httpOnly: true,
    secure: isProduction,
    sameSite: "strict" as const,
    path: "/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000
  },
  refreshCookieClearOptions: {
    httpOnly: true,
    secure: isProduction,
    sameSite: "strict" as const,
    path: "/auth"
  }
};
