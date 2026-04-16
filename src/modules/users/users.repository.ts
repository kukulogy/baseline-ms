import type { Prisma, User } from "@prisma/client";

import { prisma } from "../../config/prisma";

export class UsersRepository {
  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  findMany() {
    return prisma.user.findMany({
      orderBy: { createdAt: "desc" }
    });
  }

  create(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data });
  }

  update(id: string, data: Prisma.UserUpdateInput) {
    return prisma.user.update({
      where: { id },
      data
    });
  }

  delete(id: string) {
    return prisma.user.delete({
      where: { id }
    });
  }

  async clearRefreshToken(id: string) {
    return this.update(id, { refreshTokenHash: null });
  }

  async setRefreshToken(id: string, refreshTokenHash: string) {
    return this.update(id, { refreshTokenHash });
  }
}

export function toSafeUser(user: User) {
  const { password: _password, refreshTokenHash: _refreshTokenHash, ...safeUser } = user;
  return safeUser;
}
