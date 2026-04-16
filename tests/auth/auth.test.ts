import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { Router } from "express";
import { Role, type User } from "@prisma/client";

import { hashPassword } from "../../src/utils/password";
import { hashToken } from "../../src/utils/token";

type MutableUser = User;

const users = new Map<string, MutableUser>();

function cloneUser(user: MutableUser | null) {
  if (!user) {
    return null;
  }

  return {
    ...user,
    createdAt: new Date(user.createdAt),
    updatedAt: new Date(user.updatedAt)
  };
}

vi.mock("../../src/modules/users/users.routes", () => {
  return {
    usersRouter: Router()
  };
});

vi.mock("../../src/modules/users/users.repository", () => {
  return {
    toSafeUser(user: MutableUser) {
      const { password: _password, refreshTokenHash: _refreshTokenHash, ...safeUser } = user;
      return safeUser;
    }
  };
});

vi.mock("../../src/modules/auth/auth.repository", () => {
  class MockAuthRepository {
    async findUserByEmail(email: string) {
      for (const user of users.values()) {
        if (user.email === email) {
          return cloneUser(user);
        }
      }

      return null;
    }

    async findUserById(id: string) {
      return cloneUser(users.get(id) ?? null);
    }

    async updateRefreshToken(userId: string, refreshTokenHash: string | null) {
      const existingUser = users.get(userId);

      if (!existingUser) {
        throw new Error("User not found.");
      }

      const updatedUser: MutableUser = {
        ...existingUser,
        refreshTokenHash,
        updatedAt: new Date()
      };

      users.set(userId, updatedUser);
      return cloneUser(updatedUser);
    }
  }

  return { AuthRepository: MockAuthRepository };
});

async function seedUser(overrides: Partial<MutableUser> = {}) {
  const password = overrides.password ?? (await hashPassword("Password123!"));
  const now = new Date();

  const user: MutableUser = {
    id: overrides.id ?? "user-1",
    email: overrides.email ?? "user@example.com",
    password,
    firstName: overrides.firstName ?? "Test",
    lastName: overrides.lastName ?? "User",
    role: overrides.role ?? Role.USER,
    refreshTokenHash: overrides.refreshTokenHash ?? null,
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now
  };

  users.set(user.id, user);
  return user;
}

describe("auth endpoints", () => {
  beforeEach(() => {
    users.clear();
    vi.resetModules();
  });

  it("logs in successfully and sets a refresh cookie", async () => {
    await seedUser();
    const { app } = await import("../../src/app");

    const response = await request(app).post("/auth/login").send({
      email: "user@example.com",
      password: "Password123!"
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.accessToken).toEqual(expect.any(String));
    expect(response.body.data.user.email).toBe("user@example.com");
    expect(response.headers["set-cookie"]).toBeDefined();

    const storedUser = users.get("user-1");
    expect(storedUser?.refreshTokenHash).toEqual(expect.any(String));
  });

  it("rejects login with invalid credentials", async () => {
    await seedUser();
    const { app } = await import("../../src/app");

    const response = await request(app).post("/auth/login").send({
      email: "user@example.com",
      password: "WrongPassword123!"
    });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Invalid email or password.");
  });

  it("rotates the refresh token and invalidates the old one", async () => {
    await seedUser();
    const { app } = await import("../../src/app");

    const loginResponse = await request(app).post("/auth/login").send({
      email: "user@example.com",
      password: "Password123!"
    });

    const firstCookie = loginResponse.headers["set-cookie"][0];
    const firstHash = users.get("user-1")?.refreshTokenHash;

    const refreshResponse = await request(app)
      .post("/auth/refresh")
      .set("Cookie", firstCookie)
      .send({});

    expect(refreshResponse.status).toBe(200);
    expect(refreshResponse.body.success).toBe(true);

    const secondCookie = refreshResponse.headers["set-cookie"][0];
    const secondHash = users.get("user-1")?.refreshTokenHash;

    expect(secondHash).toEqual(expect.any(String));
    expect(secondHash).not.toBe(firstHash);

    const reuseOldRefreshToken = await request(app)
      .post("/auth/refresh")
      .set("Cookie", firstCookie)
      .send({});

    expect(reuseOldRefreshToken.status).toBe(401);
    expect(reuseOldRefreshToken.body.message).toBe("Refresh token is not active.");

    const refreshWithNewCookie = await request(app)
      .post("/auth/refresh")
      .set("Cookie", secondCookie)
      .send({});

    expect(refreshWithNewCookie.status).toBe(200);
    expect(refreshWithNewCookie.body.success).toBe(true);
  });

  it("invalidates the refresh token on logout", async () => {
    await seedUser();
    const { app } = await import("../../src/app");

    const loginResponse = await request(app).post("/auth/login").send({
      email: "user@example.com",
      password: "Password123!"
    });

    const cookie = loginResponse.headers["set-cookie"][0];
    const logoutResponse = await request(app).post("/auth/logout").set("Cookie", cookie).send({});

    expect(logoutResponse.status).toBe(200);
    expect(logoutResponse.body.success).toBe(true);
    expect(users.get("user-1")?.refreshTokenHash).toBeNull();

    const refreshAfterLogout = await request(app)
      .post("/auth/refresh")
      .set("Cookie", cookie)
      .send({});

    expect(refreshAfterLogout.status).toBe(401);
    expect(refreshAfterLogout.body.message).toBe("Refresh token is not active.");
  });
});
