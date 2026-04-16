import crypto from "node:crypto";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { Role } from "@prisma/client";

import { authConfig } from "../config/auth";

type TokenPayload = {
  userId: string;
  email: string;
  role: Role;
};

function signToken(payload: TokenPayload, secret: Secret, expiresIn: SignOptions["expiresIn"]) {
  return jwt.sign(payload, secret, { expiresIn });
}

export function generateAccessToken(payload: TokenPayload) {
  return signToken(
    payload,
    authConfig.accessTokenSecret,
    authConfig.accessTokenExpiresIn as SignOptions["expiresIn"]
  );
}

export function generateRefreshToken(payload: TokenPayload) {
  return jwt.sign(payload, authConfig.refreshTokenSecret, {
    expiresIn: authConfig.refreshTokenExpiresIn as SignOptions["expiresIn"],
    jwtid: crypto.randomUUID()
  });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, authConfig.accessTokenSecret) as TokenPayload;
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, authConfig.refreshTokenSecret) as TokenPayload;
}
